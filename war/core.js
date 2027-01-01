// The battle engine: what a battle is, how one step runs, and the few things every module needs. See SPEC.md.
// Positions in metres (x east, y north), time in seconds since midnight, men as whole numbers, angles in radians from east.
(() => {
// ---------- maths that gives the same bits on every machine: only + - * / and Math.sqrt, floor, abs, min, max, round ----------
const PI = 3.141592653589793, { abs, sqrt, floor, min, max, round } = Math;
const sin = a => {
  a -= 2 * PI * round(a / (2 * PI));
  if (a > PI / 2) a = PI - a; else if (a < -PI / 2) a = -PI - a;
  const q = a * a;
  return a * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156))))));
};
const atan = v => {                                     // |v| <= 1; halved once, then the series
  const t = v / (1 + sqrt(1 + v * v)), q = t * t;
  let s = 0;
  for (let k = 21; k >= 1; k -= 2) s = 1 / k - q * s;
  return 2 * t * s;
};
const M = {
  PI, sin, cos: a => sin(a + PI / 2),
  atan2: (y, x) => {
    if (x === 0 && y === 0) return 0;
    if (abs(x) >= abs(y)) return atan(y / x) + (x < 0 ? (y < 0 ? -PI : PI) : 0);
    return (y > 0 ? PI / 2 : -PI / 2) - atan(x / y);
  },
  exp: x => {
    if (x < -700) return 0;
    let n = round(x / 0.6931471805599453), r = x - n * 0.6931471805599453, s = 1;
    for (let k = 12; k >= 1; k--) s = 1 + r / k * s;
    for (; n > 0; n--) s *= 2;
    for (; n < 0; n++) s /= 2;
    return s;
  },
  clamp: (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v,
  lerp: (a, b, t) => a + (b - a) * t,
  len: (x, y) => sqrt(x * x + y * y),
  dist: (a, b) => sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)),
  turn: (from, to) => { const d = to - from; return d - 2 * PI * round(d / (2 * PI)); },   // shortest way, -PI..PI
  // value of a table [[x, y], ...] at x, straight between its points, flat outside
  table: (rows, x) => {
    if (x <= rows[0][0]) return rows[0][1];
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i];
      if (x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
    return rows[rows.length - 1][1];
  },
  inside: (poly, x, y) => {
    let is = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [ax, ay] = poly[i], [bx, by] = poly[j];
      if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) is = !is;
    }
    return is;
  },
};
WAR.math = M;

// ---------- random numbers: mulberry32, one stream per module so that a change in one does not reshuffle the others ----------
const hash = text => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0; };
WAR.dice = seed => {
  let s = seed >>> 0;
  const roll = () => {
    s = s + 0x6D2B79F5 >>> 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  roll.spread = share => 1 + (roll() + roll() - 1) * share;     // about 1, never beyond 1 +- share
  roll.chance = p => roll() < p;
  return roll;
};
// chance per step that equals a chance per minute
WAR.perStep = perMinute => perMinute * WAR.values.core.dt / 60;
// true once every `every` seconds, spread over the units so that they do not all think in the same step
// whose turn it is to think: each has his own rhythm, and another in every game, so that no chance of the list repeats itself in all of them
WAR.due = (battle, index, every) => (battle.tick + (Math.imul(index * 2 + 1 + battle.seed * 4099, 2654435761) >>> 20)) % max(1, round(every / battle.dt)) === 0;

// ---------- modules and stand-ins ----------
WAR.NEEDS = {                   // what each module must offer, see SPEC.md section 6
  ground: ['make'], move: ['step'], fire: ['step', 'smoke'], horse: ['step'], assault: ['step'], morale: ['step'],
  know: ['step', 'view'], orders: ['send', 'report', 'step'], deputy: ['step'], colonel: ['step'], general: ['step'],
};
WAR.modules = {}; WAR.standins = {};
WAR.module = (name, parts) => {
  const missing = (WAR.NEEDS[name] || [name]).filter(part => typeof parts[part] !== 'function');
  if (missing.length) throw Error(`module ${name} lacks ${missing.join(', ')}`);
  WAR.modules[name] = parts;
};
WAR.standin = (name, parts) => { WAR.standins[name] = parts; };
WAR.tune = changes => {
  for (const [path, value] of Object.entries(changes)) {
    const keys = path.split('.'), last = keys.pop();
    const at = keys.reduce((o, k) => o && o[k], WAR.values);
    if (!at || !(last in at)) throw Error(`no such value: ${path}`);
    at[last] = value;
  }
};
// binary data kept as text in a .js file
WAR.bytes = text => { const s = atob(text), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a; };

// ---------- the shape a unit takes on the ground ----------
WAR.ranks = unit => unit.ranks || (unit.arm === 'horse' ? 2 : 3);
WAR.shape = (unit, form = unit.form) => {
  const S = WAR.values.space, men = max(1, unit.men), ranks = WAR.ranks(unit), horse = unit.arm === 'horse';
  const file = horse ? S.fileHorse : S.fileFoot, rank = horse ? S.rankHorse : S.rankFoot;
  if (form === 'battery') return { front: max(1, unit.guns) * S.gun, depth: S.batteryDepth };
  if (form === 'limbered') return { front: 12, depth: max(1, unit.guns) * S.gunRoad / 2 };
  if (form === 'march') return { front: S.marchFiles * file, depth: unit.arm === 'guns'
    ? unit.guns * S.gunRoad : men / S.marchFiles * (horse ? 3 : 1) };
  if (form === 'crowd') { const side = sqrt(men) * 1.2 * file / S.fileFoot; return { front: side, depth: side }; }
  if (form === 'square') { const side = men / (4 * ranks) * file; return { front: side, depth: side }; }
  if (form === 'open') return { front: men / 2 * file * 2, depth: 60 };
  if (form === 'column' || form === 'mass') {
    const files = min(horse ? 60 : S.columnFiles, men / ranks), rows = men / files;
    return { front: files * file, depth: form === 'mass' ? rows * rank * 1.4 : max(1, rows / ranks) * files * file * 0.5 };
  }
  const front = men / ranks * file;                                                          // line
  return { front: horse ? front + floor(men / 130) * S.squadronGap : front, depth: ranks * rank };
};

// ---------- a battle from data (SPEC.md section 3) ----------
const makeUnit = (battle, data, index) => {
  const arm = data.arm, unit = {
    id: data.id, index, side: battle.sides.findIndex(s => s.id === data.side), nation: data.nation,
    name: data.name || data.id, regiment: data.regiment, type: data.type, arm, commander: data.commander,
    grade: data.grade || 'trained', ranks: data.ranks || (arm === 'horse' ? 2 : 3), rifles: data.rifles || 0,
    men: data.men, start: data.men, guns: data.guns || 0, gunsStart: data.guns || 0,
    pounder: data.pounder || 6, howitzers: data.howitzers || 0,
    x: data.x, y: data.y, facing: data.facing || 0, fx: 1, fy: 0,
    form: data.form || (arm === 'guns' ? 'limbered' : arm === 'horse' ? 'line' : 'column'), was: null, mix: 1,
    front: 0, depth: 0, speed: 0, gone: 0, lying: false, screen: 0, trail: null,
    disorder: 0, fatigue: data.fatigue || 0, wind: 1,
    rounds: data.rounds ?? (arm === 'guns' ? WAR.values.gun.rounds : arm === 'foot' ? WAR.values.musket.rounds : 0),
    nerve: 1, state: data.arrives ? 'away' : 'steady', routs: 0, arrives: data.arrives || null,
    killed: 0, wounded: 0, taken: 0, strayed: 0, gunsLost: 0,
    owe: { hit: 0, flank: 0, gun: 0, close: 0, shock: 0, taken: 0, strayed: 0, guns: 0 }, blow: { hit: 0, flank: 0, gun: 0, close: 0,
      shock: 0 }, rest: 0,
    duty: null, want: { x: data.x, y: data.y, facing: data.facing || 0, form: null, pace: 'march', act: 'hold', target: null },
    to: null, sees: [], firedAt: -1e9, hitAt: -1e9, act: 'stand', since: battle.now, patch: null, mind: {},
    flee: null, stateSince: battle.now, meleeAt: -1e9, volley: false, restTaken: 0, restStray: 0, restGuns: 0, shaped: -1, shapedAs: null,
      shapedGuns: -1,
  };
  if (unit.side < 0) throw Error(`${unit.id}: no side ${data.side}`);
  if (!battle.commanders.has(unit.commander)) throw Error(`${unit.id}: no commander ${unit.commander}`);
  if (!WAR.values.grade[unit.grade]) throw Error(`${unit.id}: no grade ${unit.grade}`);
  return unit;
};
const face = (unit, facing) => { unit.facing = facing; unit.fx = M.cos(facing); unit.fy = M.sin(facing); };
const reshape = unit => {
  if (unit.shaped === unit.men && unit.shapedAs === unit.form && unit.shapedGuns === unit.guns) return;
  const s = WAR.shape(unit); unit.front = s.front; unit.depth = s.depth;
  unit.shaped = unit.men; unit.shapedAs = unit.form; unit.shapedGuns = unit.guns;
};

WAR.open = (data, options = {}) => {
  const only = options.only || WAR.only, V = WAR.values.core;
  const battle = {
    name: data.name, data, seed: options.seed ?? 1, dt: V.dt, tick: 0, now: data.start, start: data.start, end: data.end,
    day: data.day || 180, sun: data.sun || { rise: 6 * 3600, set: 18 * 3600 }, light: 1, weather: {},
    sides: [], units: [], byId: new Map(), live: [], commanders: new Map(), chain: [], ground: null,
    orders: [], riders: [], events: [], fallen: [], fires: [], inputs: [], fresh: [], over: null,
    quiet: !!options.quiet, level: options.level || 'reports', mods: {}, dice: {}, mind: {}, next: { order: 1, report: 1, fallen: 1 },
  };
  for (const name of Object.keys(WAR.NEEDS)) {
    battle.mods[name] = !only || only.includes(name) ? WAR.modules[name] || WAR.standins[name] : WAR.standins[name];
    battle.dice[name] = WAR.dice(hash(name) ^ Math.imul(battle.seed, 2654435761));
  }
  battle.ground = battle.mods.ground.make(data.ground, battle);
  data.sides.forEach((s, index) => battle.sides.push({
    id: s.id, index, name: s.name, nation: s.nation, chief: s.chief, control: (options.control && options.control[s.id]) || s.control
      || 'general',
    profile: s.profile || null, plan: s.plan || [], aim: s.aim || null, base: s.base, roads: s.roads || [], start: 0,
    will: 1, state: 'fighting', since: data.start, contacts: new Map(), news: new Map(), sounds: [], reports: [],
  }));
  for (const c of data.commanders) battle.commanders.set(c.id, {
    id: c.id, side: battle.sides.findIndex(s => s.id === c.side), name: c.name, rank: c.rank, boss: c.boss || null, profile: c.profile
      || null,
    x: c.x ?? null, y: c.y ?? null, state: 'ready', task: null, waiting: [], subs: [], units: [], mind: {},
  });
  for (const c of battle.commanders.values()) {
    if (c.boss) battle.commanders.get(c.boss).subs.push(c.id);
    c.index = battle.chain.length; battle.chain.push(c);
  }
  data.units.forEach((d, i) => {
    const unit = makeUnit(battle, d, i);
    if (battle.byId.has(unit.id)) throw Error(`two units ${unit.id}`);
    battle.units.push(unit); battle.byId.set(unit.id, unit);
    battle.commanders.get(unit.commander).units.push(unit.id);
    battle.sides[unit.side].start += unit.men;
    face(unit, unit.facing); reshape(unit);
  });
  for (const c of battle.chain) if (c.x === null) Object.assign(c, WAR.middle(battle, c) || { x: 0, y: 0 });
  battle.near = (x, y, r, side, out) => near(battle, x, y, r, side, out);
  air(battle); muster(battle);
  for (const name of Object.keys(WAR.NEEDS)) if (battle.mods[name].init) battle.mods[name].init(battle);
  return battle;
};

// ---------- finding people ----------
WAR.enemy = (battle, side) => battle.sides[1 - side];
WAR.chief = (battle, side) => battle.commanders.get(battle.sides[side].chief);
// every unit under a commander, his subordinates' included
WAR.under = (battle, commander, out = []) => {
  for (const id of commander.units) out.push(battle.byId.get(id));
  for (const id of commander.subs) WAR.under(battle, battle.commanders.get(id), out);
  return out;
};
WAR.isOut = unit => unit.state === 'away' || unit.state === 'gone' || unit.state === 'left';
WAR.isSteady = unit => unit.state === 'steady' || unit.state === 'shaken';
WAR.middle = (battle, commander) => {
  let x = 0, y = 0, n = 0;
  for (const u of WAR.under(battle, commander)) if (!WAR.isOut(u)) { x += u.x * u.men; y += u.y * u.men; n += u.men; }
  return n ? { x: x / n, y: y / n } : null;
};
// live units within r metres; side 0 or 1, or -1 for both; always in the same order
const near = (battle, x, y, r, side, out = []) => {
  out.length = 0;
  const { cells, size } = battle.grid, x0 = floor((x - r) / size), x1 = floor((x + r) / size), y1 = floor((y + r) / size);
  for (let cy = floor((y - r) / size); cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
    const cell = cells.get(cy * 4096 + cx);
    if (cell) for (const u of cell) {
      const dx = u.x - x, dy = u.y - y;
      if ((side < 0 || u.side === side) && dx * dx + dy * dy <= r * r) out.push(u);
    }
  }
  return out;
};
const muster = battle => {
  const size = WAR.values.core.cell, cells = new Map();
  battle.live = battle.units.filter(u => !WAR.isOut(u));
  // who acts first within a step changes from step to step: first on the list is no advantage
  if (Math.imul(battle.tick + battle.seed * 7919, 2654435761) >>> 16 & 1) battle.live.reverse();
  for (const u of battle.live) {
    const key = floor(u.y / size) * 4096 + floor(u.x / size), cell = cells.get(key);
    if (cell) cell.push(u); else cells.set(key, [u]);
  }
  battle.grid = { size, cells };
};

// ---------- what modules say to the core. Nobody else changes men, guns or the lists of dead ----------
WAR.hit = (unit, n, { flank = 0, gun = false, close = false } = {}) => {     // n may be a fraction; flank 0..1 how far from the side or rear
  const o = unit.owe; o.hit += n; o.flank += n * flank; if (gun) o.gun += n; if (close) o.close += n;
};
WAR.take = (unit, n) => { unit.owe.taken += n; };                           // prisoners
WAR.stray = (unit, n) => { unit.owe.strayed += n; };                        // negative: stragglers come back
WAR.shock = (unit, force) => { unit.owe.shock += force; };                   // a blow to the nerve alone; 1 breaks an unhurt ordinary unit
WAR.loseGuns = (unit, n) => { unit.owe.guns += n; };
WAR.event = (battle, event) => { if (!battle.quiet) { event.t ??= battle.now; battle.events.push(event); } };
WAR.setForm = (unit, form) => { if (unit.form !== form) { unit.was = unit.form; unit.form = form; unit.mix = 0; } };
WAR.setState = (battle, unit, state) => { if (unit.state !== state) { unit.state = state; unit.stateSince = battle.now; } };
// orders and reports go through the one module that carries them
WAR.order = (battle, side, order) => {
  battle.inputs.push({ tick: battle.tick, side, order: JSON.parse(JSON.stringify(order)) });
  return battle.mods.orders.send(battle, side, order);
};
WAR.report = (battle, report) => battle.mods.orders.report(battle, report);

// ---------- the step ----------
const WEATHER = ['cloud', 'fog', 'haze', 'rain', 'snow', 'wet', 'snowcover', 'fogtop'];
const air = battle => {
  const keys = battle.data.weather || [{ t: battle.start }], now = battle.now, W = battle.weather, V = WAR.values.core;
  let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= now) i++;
  const a = keys[i], b = keys[i + 1] || a, f = b === a ? 0 : M.clamp((now - a.t) / (b.t - a.t));
  for (const k of WEATHER) W[k] = M.lerp(a[k] || 0, b[k] || 0, f);
  const wa = a.wind || [0, 0], wb = b.wind || wa; W.wind = [M.lerp(wa[0], wb[0], f), M.lerp(wa[1], wb[1], f)];
  battle.light = M.clamp(min(now - battle.sun.rise, battle.sun.set - now) / V.twilight + 1);
};
const arrive = battle => {
  for (const u of battle.units) if (u.state === 'away' && battle.now >= u.arrives.t) {
    u.x = u.arrives.x ?? u.x; u.y = u.arrives.y ?? u.y; face(u, u.arrives.facing ?? u.facing);
    Object.assign(u.want, { x: u.x, y: u.y, facing: u.facing });
    WAR.setState(battle, u, 'steady');
  }
};
// all places change at once, so that no side gains by its place in the list
const settle = battle => {
  for (const u of battle.live) {
    if (u.to) {
      const way = M.len(u.to.x - u.x, u.to.y - u.y);
      u.x = u.to.x; u.y = u.to.y; u.gone += way; u.speed = way / battle.dt;
      if (u.to.facing !== u.facing) face(u, u.to.facing);
      u.to = null;
    } else u.speed = 0;
    reshape(u);
  }
};
const lay = (battle, u, n) => {                                               // the fallen, for the picture
  let p = u.patch; const far = WAR.values.core.fallenPatch;
  if (!p || M.len(p.x - u.x, p.y - u.y) > far) {
    p = u.patch = { id: battle.next.fallen++, nation: u.nation, type: u.type, arm: u.arm, x: u.x, y: u.y, facing: u.facing, wide: u.front,
      deep: max(10, u.depth), n: 0 };
    battle.fallen.push(p);
  }
  p.n += n;
};
const losses = battle => {
  const V = WAR.values.core;
  for (const u of battle.live) {
    const o = u.owe, b = u.blow;
    b.hit = o.hit; b.flank = o.flank; b.gun = o.gun; b.close = o.close; b.shock = o.shock;
    if (o.hit > 0) {
      u.rest += o.hit; const n = min(u.men, floor(u.rest)); u.rest -= n;
      if (n) {
        const before = u.killed + u.wounded, dead = floor((before + n) * V.killedShare) - u.killed;
        u.killed += dead; u.wounded += n - dead; u.men -= n; u.hitAt = battle.now;
        if (!battle.quiet) lay(battle, u, n);
      }
    }
    if (o.taken > 0) { u.restTaken += o.taken; const n = min(u.men, floor(u.restTaken)); u.restTaken -= n; u.taken += n; u.men -= n; }
    if (o.strayed) {
      u.restStray += o.strayed; let n = floor(u.restStray); u.restStray -= n;
      n = M.clamp(n, -u.strayed, u.men); u.strayed += n; u.men -= n;
    }
    if (o.guns > 0) { u.restGuns += o.guns; const n = min(u.guns, floor(u.restGuns)); u.restGuns -= n; u.guns -= n; u.gunsLost += n; }
    o.hit = o.flank = o.gun = o.close = o.shock = o.taken = o.strayed = o.guns = 0;
    if (u.men < V.unitLeast && u.start >= V.unitLeast || u.men < u.start * V.unitGone || u.arm === 'guns'
      && u.guns < 1) WAR.setState(battle, u, 'gone');
  }
};
// what the picture shows a unit doing; words of the field contract
const ACTS = { foot: { march: 'march', quick: 'quick', charge: 'charge', rout: 'rout' },
  horse: { march: 'walk', trot: 'trot', gallop: 'gallop', charge: 'charge', rout: 'rout' } };
const acting = (battle, u) => {
  if (u.state === 'routing') return 'rout';
  if (u.meleeAt === battle.now) return 'melee';
  if (u.arm === 'guns') {
    if (u.was && u.mix < 1) return u.form === 'battery' ? 'unlimber' : 'limber';
    return u.speed > 0.05 ? 'march' : battle.now - u.firedAt < 60 ? 'fire' : 'stand';
  }
  if (u.speed > 0.05) return (ACTS[u.arm] || ACTS.foot)[u.want.pace] || 'march';
  return battle.now - u.firedAt < 30 ? 'fire' : 'stand';
};
const close = battle => {
  const V = WAR.values.core;
  for (const u of battle.live) { const act = acting(battle, u); if (act !== u.act) { u.act = act; u.since = battle.now; } }
  let old = 0; while (old < battle.events.length && battle.events[old].t < battle.now - V.eventsKept) old++;
  if (old) battle.events.splice(0, old);
  if (battle.over) return;
  const standing = battle.sides.map(s => battle.units.some(u => u.side === s.index
    && (u.state === 'away' || !WAR.isOut(u) && u.state !== 'routing')));
  const beaten = battle.sides.filter(s => s.state !== 'fighting').sort((a, b) => a.since - b.since);
  let why = null;
  if (beaten.length && battle.now - beaten[0].since >= V.pursuit) why = 'the beaten army is off the field';
  else if (!standing[0] || !standing[1]) why = 'one army has nothing left in order';
  else if (battle.now >= battle.end) why = 'the day is over';
  if (why) battle.over = { t: battle.now, why, ...WAR.verdict(battle, standing) };
};
// Who won, from what happened: the army that gave way first, by break or by order, lost. Both standing at the end, or both
// spent at nearly the same time: undecided. Ground held and losses are for the reader to weigh (WAR.tally), not for the verdict.
WAR.verdict = (battle, standing = [true, true]) => {
  const first = battle.sides.filter(s => s.state !== 'fighting').sort((a, b) => a.since - b.since);
  const loser = first[0] || (standing[0] !== standing[1] ? battle.sides[standing[0] ? 1 : 0] : null);
  if (!loser || first[1] && first[1].since - first[0].since < WAR.values.core.bothSpent) return { winner: null, how: 'undecided' };
  return { winner: WAR.enemy(battle, loser.index).id, how: loser.state === 'fighting' ? 'destroyed' : loser.state };
};
WAR.step = battle => {
  const on = battle.mods;
  battle.fresh.length = 0;                               // reports delivered in this step
  air(battle); arrive(battle); muster(battle);
  on.orders.step(battle);                                // riders ride; orders and reports arrive; conditions come true
  on.know.step(battle);                                  // who sees whom; what the generals believe
  on.general.step(battle);                               // computer generals give orders
  on.deputy.step(battle);                                // corps and division commanders turn tasks into duties
  on.colonel.step(battle);                               // colonels turn duties and what they see into wishes
  on.move.step(battle); settle(battle); muster(battle);
  on.fire.step(battle); on.horse.step(battle); on.assault.step(battle);
  losses(battle);                                        // all hits of this step fall together
  on.morale.step(battle);
  battle.tick++; battle.now = battle.start + battle.tick * battle.dt;
  close(battle);
  return battle;
};
// runs until time `until` (or the end); stops earlier after the step in which stop(battle) is true
WAR.run = (battle, until = Infinity, stop = null) => {
  while (!battle.over && battle.now < until) { WAR.step(battle); if (stop && stop(battle)) break; }
  return battle;
};

// ---------- counting ----------
WAR.tally = battle => battle.sides.map(s => {
  const t = { id: s.id, start: s.start, men: 0, killed: 0, wounded: 0, taken: 0, strayed: 0, guns: 0, gunsLost: 0, broken: 0, gone: 0,
    will: s.will, state: s.state };
  for (const u of battle.units) if (u.side === s.index) {
    for (const k of ['men', 'killed', 'wounded', 'taken', 'strayed', 'guns', 'gunsLost']) t[k] += u[k];
    if (u.routs) t.broken++; if (u.state === 'gone') t.gone++;
  }
  return t;
});
// a number that differs when two games differ: count distinct games with it
WAR.digest = battle => {
  let h = battle.tick;
  for (const u of battle.units) for (const v of [round(u.x * 10), round(u.y * 10), u.men, u.guns,
    round(u.nerve * 1000)]) h = Math.imul(h ^ v, 16777619) + 1 >>> 0;
  return h;
};
// the same battle again from its seed and the orders given by people
WAR.replay = (data, options, inputs, until = Infinity) => {
  const battle = WAR.open(data, options), mine = inputs.filter(i => i.human);
  for (const i of mine) { WAR.run(battle, battle.start + i.tick * battle.dt); WAR.command(battle, i.side, i.order); }
  return WAR.run(battle, until);
};
// an order from a person at the table; recorded for replay and for the other player
WAR.command = (battle, side, order) => { const o = WAR.order(battle, side, order); battle.inputs[battle.inputs.length - 1].human = true;
  return o; };
})();
