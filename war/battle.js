// Turns the record of a battle into what WAR.open takes (SPEC.md section 3): who stood where, who commanded whom, what was ordered, and what really happened.
// WAR.prepare('austerlitz', { plans: { A: 'historical', B: 'none' }, control: { A: 'human' }, post: { A: { x, y } }, deploy: { soult: { x, y, facing } }, detail })
// WAR.scenes.austerlitz() = the same with the historical plans. WAR.watch(battle) compares a game with history. WAR.rough(json) makes a first draft of any researched battle.
(() => {
const M = WAR.math, { abs, max, min, round, floor, ceil, sqrt } = Math;
WAR.scenes = {};

// ---------- small helpers ----------
// '09:30' -> seconds since midnight
const clock = WAR.clockTime = t => { if (typeof t === 'number') return t; const p = /^(\d+):(\d+)$/.exec(t); if (!p) throw Error(`no time: ${t}`); return p[1] * 3600 + p[2] * 60; };
const degrees = d => d * M.PI / 180;
// 'F-S1 F-V*' names F-S1 and all that begin with F-V; '-F-V3' takes one out again
const matches = (pattern, id) => { let is = false; for (const p of pattern.split(/\s+/)) { const no = p[0] === '-', q = no ? p.slice(1) : p;
  if (q && (q.endsWith('*') ? id.startsWith(q.slice(0, -1)) : q === id)) is = !no; } return is; };
const lookUp = (rules, id) => { let found = null; for (const r of rules || []) if (matches(r[1], id)) found = r; return found; };   // the last rule that fits
const nth = n => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');
const share = (n, parts) => { const sum = parts.reduce((a, b) => a + b, 0), out = []; let done = 0, at = 0;       // whole men, nobody lost
  for (const p of parts) { at += p; const upTo = round(n * at / sum); out.push(upTo - done); done = upTo; } return out; };

// ---------- the record: lines from a battle file, or units as in docs/research/battles/*.json ----------
const FIELDS = ['id', 'name', 'corps', 'kind', 'bodies', 'men', 'guns', 'x', 'y', 'facing'], NUMBERS = new Set(['bodies', 'men', 'guns', 'x', 'y', 'facing']);
const COMPASS = { E: 0, ENE: 22.5, NE: 45, NNE: 67.5, N: 90, NNW: 112.5, NW: 135, WNW: 157.5, W: 180, WSW: 202.5, SW: 225, SSW: 247.5, S: 270, SSE: 292.5, SE: 315, ESE: 337.5 };
const read = (units, origin = [0, 0]) => typeof units === 'string'
  ? units.trim().split('\n').map(line => { const v = line.split('|'), u = {}; FIELDS.forEach((f, i) => { u[f] = NUMBERS.has(f) ? (v[i] === '' ? null : +v[i]) : v[i]; }); return u; })
  : units.map(u => ({ id: u.id, name: u.name || u.id, corps: u.corps || '', kind: u.kind, bodies: u.battalionsOrSquadrons ?? null, men: u.men || null, guns: u.guns || null,
    x: u.xM == null || !u.xM && !u.yM ? null : u.xM - origin[0], y: u.yM == null || !u.xM && !u.yM ? null : u.yM - origin[1],
    facing: COMPASS[(/^[NESW]{1,3}(?![a-z])/.exec(u.facing || '') || [])[0]] ?? null }));

// what a kind of the research files is in the words of the battlefield, and which row of the army list it belongs to
const kindOf = (kind, name) => {
  if (kind === 'heavyCav') return /cuirass|carabin|horse guard|chevalier|garde du corps|a cheval|life guard/i.test(name) ? ['horse', 'cuirassier', 'cuirassier'] : ['horse', 'dragoon', 'dragoon'];
  if (kind === 'lightCav') return /uhlan|lanc/i.test(name) ? ['horse', 'lancer', 'lancer'] : /chass|chev|light dragoon|jager|jäger/i.test(name) ? ['horse', 'chasseur', 'hussar'] : ['horse', 'hussar', 'hussar'];
  if (kind === 'lancer') return ['horse', 'lancer', 'lancer'];
  if (kind === 'irregularCav') return ['horse', 'cossack', 'cossack'];
  if (kind === 'footGun') return ['guns', 'foot', 'foot'];
  if (kind === 'heavyGun') return ['guns', 'foot', 'heavy'];
  if (kind === 'horseGun') return ['guns', 'horse', 'mounted'];
  return ['foot', kind, kind];
};

// ---------- ground nobody may be put on ----------
const near = (pts, x, y) => {                      // distance to a line of points
  let best = 1e18;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay, t = M.clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), ex = x - ax - dx * t, ey = y - ay - dy * t;
    best = min(best, ex * ex + ey * ey);
  }
  return sqrt(best);
};
const crosses = (pts, ax, ay, bx, by) => {
  for (let i = 1; i < pts.length; i++) {
    const [cx, cy] = pts[i - 1], ex = pts[i][0] - cx, ey = pts[i][1] - cy, dx = bx - ax, dy = by - ay, n = dx * ey - dy * ex; if (!n) continue;
    const t = ((cx - ax) * ey - (cy - ay) * ex) / n, u = ((cx - ax) * dy - (cy - ay) * dx) / n; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return true;
  }
  return false;
};
const WET = 10, GUNS_WET = 25, DENSE = 0.5;         // m from the edge of a stream, the same for guns; a wood no battery drives into. Geometry, not tuning
const forbidden = WAR.forbidden = (ground, arm, x, y) => {
  for (const w of ground.water || []) {
    if (w.poly) { if (M.inside(w.poly, x, y) || near(w.poly.concat([w.poly[0]]), x, y) < WET) return 'pond'; }
    else if (!w.dry && near(w.pts, x, y) < (w.width || 4) / 2 + (arm === 'guns' ? GUNS_WET : WET)) return 'stream';
  }
  for (const m of ground.marsh || []) if (M.inside(m.poly, x, y)) return 'marsh';
  if (arm !== 'foot') for (const w of ground.woods || []) if (w.density > DENSE && M.inside(w.poly, x, y)) return 'wood';
  if (arm !== 'foot') for (const v of ground.villages || []) if (M.len(x - v.x, y - v.y) < v.r * 0.6) return 'village';
  return null;
};
// the nearest good place, on the same bank if there is one within 600 m
const free = (ground, arm, x, y) => {
  if (!forbidden(ground, arm, x, y)) return [x, y];
  let other = null;
  for (let r = 10; r <= 2500; r += r < 200 ? 10 : 40) for (let k = 0; k < 24; k++) {
    const a = k * M.PI / 12, px = round(x + M.cos(a) * r), py = round(y + M.sin(a) * r);
    if (forbidden(ground, arm, px, py)) continue;
    if (!(ground.water || []).some(w => w.pts && !w.dry && crosses(w.pts, x, y, px, py)) || r > 600 && other) return r > 600 && other ? other : [px, py];
    other = other || [px, py];
  }
  return other || [x, y];
};
// nobody stands inside another body: push apart, then off bad ground, a few rounds
const settle = (units, ground) => {
  const here = units.filter(u => u.x !== null), size = u => { const s = WAR.shape(u, u.form); return min(60, max(s.front, s.depth) / 2) + 6; }, r = here.map(size), from = here.map(u => [u.x, u.y]);
  for (let round_ = 0; round_ < 40; round_++) {
    let moved = false;
    for (let i = 0; i < here.length; i++) for (let j = i + 1; j < here.length; j++) {
      const a = here[i], b = here[j]; if (a.side !== b.side || a.arrives || b.arrives || abs(a.x - b.x) > 140 || abs(a.y - b.y) > 140) continue;
      let dx = b.x - a.x, dy = b.y - a.y, d = M.len(dx, dy); const want = r[i] + r[j]; if (d >= want - 0.5) continue;
      if (d < 1) { const k = (i * 7 + j) % 12; dx = M.cos(k * M.PI / 6); dy = M.sin(k * M.PI / 6); d = 1; }
      const push = min(30, (want - d) / 2 + 0.5); a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push; moved = true;
    }
    for (const u of here) { const [x, y] = free(ground, u.arm, u.x, u.y); if (x !== u.x || y !== u.y) { u.x = x; u.y = y; moved = true; } }
    if (!moved) break;
  }
  for (const u of here) [u.x, u.y] = free(ground, u.arm, round(u.x), round(u.y));
  return here.map((u, i) => { const bad = forbidden(ground, u.arm, u.x, u.y); return { id: u.id, way: M.len(u.x - from[i][0], u.y - from[i][1]), bad }; });
};

// ---------- units: one line of the record becomes battalions, regiments of horse, batteries ----------
const bodies = (spec, u, fix, arm, row) => {          // -> [{ name, share, ...own }]
  const by = fix.parts; if (by) return by.map(p => typeof p === 'string' ? { name: p.replace(/:\d+$/, ''), share: +(/:(\d+)$/.exec(p) || [0, 1])[1] } : { share: 1, ...p });
  let n = 1; const most = spec.detail;
  if (arm === 'foot') n = most === 'battalion' ? max(1, round(u.bodies || u.men / row.men)) : min(u.bodies ? max(1, floor(u.bodies)) : 1e9, ceil(u.men / most));
  if (arm === 'horse') { const names = u.name.replace(/\s*\(.*$/, '').split(/,\s*|\s+and\s+/); n = u.men > 1100 ? ceil(u.men / 1000) : 1;          // a front one voice can command, 300-500 m: blind/11 2
    if (n > 1 && names.length >= n && /\D{4}/.test(names[0])) { const rest = /(\s\w+)$/.exec(names[names.length - 1]); return names.map((m, i) => ({ name: i < names.length - 1 && rest && !m.endsWith(rest[0]) ? m + rest[0] : m, share: 1 })); } }
  if (arm === 'guns') n = u.guns > 12 || u.guns > row.guns * 1.5 ? round(u.guns / row.guns) || 1 : 1;
  const base = u.name.replace(/\s*\(.*$/, '').replace(/,\s*\d bns? .*$/, ''), word = arm === 'guns' ? 'battery' : arm === 'horse' ? 'wing' : (u.bodies || n) > n ? 'part' : 'battalion';
  return n === 1 ? [{ name: base, share: 1 }] : Array.from({ length: n }, (_, i) => ({ name: `${base}, ${nth(i + 1)} ${word}`, share: 1 }));
};
// seconds a body takes to come in by road, head to tail: blind/13 2, as WAR.arrivals reckons
const passing = u => { const V = WAR.values, P = V.pace[u.arm === 'horse' ? 'horse' : u.arm === 'guns' ? 'guns' : 'foot'].march * V.pace.road / 60; return round((WAR.shape(u, 'march').depth * V.way.stretch + V.way.gap) / P); };
// The light guns that marched with the battalions, where the record gives only their number: battalionGuns: [[94, 3, 'ids of the foot', source]] = how many, what pounder.
// Light foot had none (estimate). They stand with their division in bodies of about eight battalions' guns, and their crews come out of the battalions. No brigade ever fought them as one battery:
// that is the coarse part. Few sources count them among the guns lost, so WAR.watch does not either (light: true).
const battalionGuns = (side, rules, out) => {
  for (const [n, pounder, ids] of rules.battalionGuns || []) {
    const foot = out.filter(u => u.side === side.id && u.arm === 'foot' && u.type !== 'light' && matches(ids, u.mark)), groups = [];
    for (const boss of new Set(foot.map(u => u.commander))) { const own = foot.filter(u => u.commander === boss), parts = ceil(own.length / WAR.values.battalionGuns.most); for (let i = 0; i < parts; i++) groups.push(own.filter((_, k) => floor(k * parts / own.length) === i)); }
    share(n, groups.map(g => g.length)).forEach((guns, i) => {
      const g = groups[i]; if (!guns) return; const crew = share(guns * WAR.values.battalionGuns.crew, g.map(u => u.men)), mid = g[g.length >> 1]; g.forEach((u, k) => { u.men -= crew[k]; });
      const x = round(g.reduce((a, u) => a + u.x, 0) / g.length + M.cos(mid.facing) * WAR.values.battalionGuns.before), y = round(g.reduce((a, u) => a + u.y, 0) / g.length + M.sin(mid.facing) * WAR.values.battalionGuns.before);
      const unit = { id: `${mid.commander}-bg${i + 1}`, side: side.id, commander: mid.commander, nation: mid.nation, name: `Battalion guns with the ${mid.regiment}`, regiment: 'Battalion guns', arm: 'guns', type: 'foot', grade: mid.grade === 'raw' || mid.grade === 'young' ? mid.grade : 'trained', men: guns * WAR.values.battalionGuns.crew, x, y, facing: mid.facing, form: 'limbered',
        guns, pounder, howitzers: 0, rounds: WAR.values.battalionGuns.rounds, fatigue: mid.fatigue, mark: `bg-${mid.commander}`, light: true };
      const come = g.filter(u => u.arrives); if (come.length) { const last = come[come.length >> 1]; unit.arrives = { ...last.arrives, t: last.arrives.t + passing(last) }; unit.x = unit.arrives.x; unit.y = unit.arrives.y; }
      out.push(unit);
    });
  }
};
const unitsOf = (spec, side, index, out) => {
  const rec = read(spec.record.sides[index].units, spec.record.origin), rules = side.units || {}, left = [], year = spec.year;
  const merged = new Map((rules.merge || []).flatMap(([into, from]) => from.split(' ').map(id => [id, into])));
  const list = rec.filter(u => { const a = lookUp(rules.absent, u.id); if (a) left.push({ id: u.id, name: u.name, men: u.men || 0, guns: u.guns || 0, why: a[0] }); return !a; });
  for (const [dx, dy, ids] of rules.shift || []) for (const u of list) if (matches(ids, u.id)) { u.x += dx; u.y += dy; }
  for (const u of list) Object.assign(u, (rules.set || {})[u.id]);
  for (const [id, into] of merged) { const a = list.find(u => u.id === into), b = list.find(u => u.id === id); if (!a || !b) throw Error(`merge ${id} into ${into}?`); a.men += b.men; a.men = a.men || null; a.guns = (a.guns || 0) + (b.guns || 0) || null; list.splice(list.indexOf(b), 1); }
  for (const u of list) {
    const [arm, type, kind] = kindOf(u.kind, u.name), nation = (lookUp(rules.nation, u.id) || [side.nation])[0];
    Object.assign(u, { arm, type: u.type || type, nation, row: WAR.armies.find(nation, year, u.list || kind) });
    u.crew = arm === 'guns' && u.men == null ? u.guns * u.row.crew : 0; if (arm === 'guns' && u.men == null) u.men = u.crew;
    if (u.men == null) u.men = (u.bodies || 1) * u.row.men;
  }
  for (const [n, ids] of rules.lost || []) { const hit = list.filter(u => matches(ids, u.id)), all = share(n, hit.map(u => u.men)); hit.forEach((u, i) => { u.men -= all[i]; }); left.push({ id: ids, name: 'lost before', men: n, guns: 0, why: 'fell before this day' }); }
  // where the record counts the gunners among the corps, they are taken from its other men, not added
  for (const pattern of rules.gunnersInside || []) {
    const corps = list.filter(u => matches(pattern, u.id)), crew = corps.reduce((n, u) => n + u.crew, 0), men = corps.reduce((n, u) => n + (u.arm === 'guns' ? 0 : u.men), 0);
    let at = 0, done = 0; for (const u of corps) if (u.arm !== 'guns') { at += u.men; const upTo = round(crew * at / men); u.men -= upTo - done; done = upTo; }
  }
  for (const u of list) {
    const parts = bodies(spec, u, u, u.arm, u.row), men = share(u.men, parts.map(p => p.share)), guns = u.arm === 'guns' ? share(u.guns, parts.map(p => p.share)) : null, f = degrees(u.facing ?? side.facing ?? 0);
    const leader = id => { let c = side.commanders.filter(c => c[4] && c[4].split(/\s+/).includes(id)); if (!c.length) c = side.commanders.filter(c => c[4] && matches(c[4], u.id));   // named himself, or with his regiment
      if (c.length !== 1) throw Error(`${id} ${u.name} has ${c.length} commanders`); return c[0][0]; };
    const grade = lookUp(rules.grade, u.id), tired = lookUp(rules.fatigue, u.id), come = (rules.arrives || {})[u.id], row = u.row;
    let road = 0;                                                // s behind the head of his column
    const wide = u.arm === 'guns' ? 90 : u.arm === 'horse' ? 75 : 62, deep = 90, across = parts.length > 3 ? ceil(parts.length / 2) : parts.length;
    parts.forEach((p, i) => {
      const off = (i % across - (across - 1) / 2) * wide, back = floor(i / across) * deep, px = p.x ?? u.x, py = p.y ?? u.y, x = px === null ? null : p.x !== undefined ? px : px + M.sin(f) * off - M.cos(f) * back, y = py === null ? null : p.x !== undefined ? py : py - M.cos(f) * off - M.sin(f) * back;
      const id = parts.length > 1 ? `${u.id}.${i + 1}` : u.id, unit = { id, side: side.id, commander: leader(id), nation: p.nation || u.nation, name: p.name, regiment: p.regiment || u.regiment || p.name.replace(/,? *\d+(st|nd|rd|th) (battalion|battery|part|wing)$/, ''),
        arm: u.arm, type: p.type || u.type, grade: p.grade || (grade ? grade[0] : row.grade || 'trained'), men: men[i], x, y, facing: f, form: u.form || (u.arm === 'guns' ? 'limbered' : 'column') };
      if (u.arm === 'foot') { unit.ranks = p.ranks || u.ranks || row.ranks; unit.rifles = p.rifles ?? u.rifles ?? row.rifles; } else if (u.arm === 'horse') unit.ranks = row.ranks;
      else Object.assign(unit, { guns: guns[i], pounder: u.pounder || row.pounder, howitzers: min(guns[i], u.howitzers ?? round(row.howitzers * guns[i] / row.guns)), rounds: u.rounds || row.rounds });
      unit.fatigue = p.fatigue ?? (tired ? tired[0] : 0);
      if (come) { const t = clock(come.t) + road; road += passing(unit); unit.arrives = { t, x: round(come.x ?? x), y: round(come.y ?? y), facing: degrees(come.facing ?? u.facing ?? 0) }; unit.x = unit.arrives.x; unit.y = unit.arrives.y; }
      if (!(unit.men > 0)) throw Error(`${unit.id} has no men`);
      if (unit.x === null) throw Error(`${unit.id} has no place`);
      unit.mark = u.id; out.push(unit);
    });
  }
  battalionGuns(side, rules, out);
  return left;
};

// ---------- orders ----------
const DO = ['go', 'attack', 'hold', 'support', 'screen', 'pursue', 'withdraw', 'rally'], WHEN = ['now', 'at', 'guns', 'falls', 'lost', 'arrives', 'done', 'signal', 'enemy', 'gone'];
// one order of a plan: times as text become seconds, places become metres, and every name must exist
const makeOrder = (data, side, o) => {
  const order = JSON.parse(JSON.stringify(o)), places = data.ground.places, know = id => places.find(p => p.id === id), who = id => data.commanders.some(c => c.id === id && c.side === side.id), t = order.task, w = order.when = order.when || { kind: 'now' };
  const fail = text => { throw Error(`${data.name}, order to ${o.to}: ${text}`); };
  if (!who(order.to) && !data.units.some(u => u.id === order.to && u.side === side.id)) fail('nobody of that name');
  if (!DO.includes(t.do)) fail(`cannot do "${t.do}"`); if (!WHEN.includes(w.kind)) fail(`no condition "${w.kind}"`);
  for (const a of [t, w]) if (a.place) { const p = know(a.place); if (!p) fail(`no place ${a.place}`); a.x = a.x ?? p.x; a.y = a.y ?? p.y; if (a === w) a.r = a.r ?? p.r; }
  for (const id of [t.who, w.who, w.near]) if (id && !who(id)) fail(`no ${id}`);
  if (w.t) w.t = clock(w.t); if (w.till) { w.till = clock(w.till); w.else = w.else || 'drop'; }
  if (t.facing !== undefined) t.facing = degrees(t.facing); if (t.till !== undefined) t.till = clock(t.till);
  if (t.x === undefined && !t.who && t.do !== 'withdraw') fail('no place to go to');
  if (order.then) order.then = [].concat(order.then).map(n => { const q = makeOrder(data, side, { to: o.to, task: n.task || n, when: n.when || { kind: 'done' } }); return n.task || n.when ? { task: q.task, when: q.when } : q.task; });      // what follows is read in the same way
  order.evening = true; return order;
};

// ---------- a battle ----------
WAR.build = (source, options = {}) => {
  const spec = { detail: 'battalion', ...source, ...(options.detail ? { detail: options.detail } : {}) }, ground = { ...spec.ground };
  for (const k of ['bridges', 'marsh', 'works', 'water', 'woods', 'hills']) ground[k] = (ground[k] || []).concat((spec.also || {})[k] || []);
  const villages = spec.villages || {}; ground.villages = (ground.villages || []).map(v => ({ id: villages[v.name] || v.name.toLowerCase().replace(/[^a-z]+/g, '-'), walls: (spec.walls || {})[villages[v.name]] || 1, ...v }));   // spec.walls: { id: 2 } a walled farm, 3 the wall of a town
  const extra = (spec.places || []).map(([id, name, x, y, r]) => ({ id, name, x, y, r }));
  ground.places = extra.concat(ground.villages.filter(v => !extra.some(p => p.id === v.id)).map(({ id, name, x, y, r }) => ({ id, name, x, y, r })));
  const data = { key: spec.key, name: spec.name, year: spec.year, day: spec.day, start: clock(options.start || spec.start), end: clock(spec.end), sun: { rise: clock(spec.sun[0]), set: clock(spec.sun[1]) },
    weather: spec.weather.map(w => ({ ...w, t: clock(w.t) })), ground, sides: [], commanders: [], units: [], absent: [], history: spec.history || null, about: spec.about || null };
  spec.sides.forEach((s, i) => {
    for (const [id, rank, boss, name, , own = {}] of s.commanders) data.commanders.push({ id, side: s.id, name, rank, boss, profile: own.profile || null, ...(own.at ? { x: own.at[0], y: own.at[1] } : {}) });
    data.absent.push(...unitsOf(spec, s, i, data.units).map(a => ({ side: s.id, ...a })));
  });
  // the evening before: a body or a general placed elsewhere on his own side of the field
  const picked = s => (s.plans || {})[(options.plans || {})[s.id] ?? 'historical'] || {};
  for (const [id, to] of Object.entries({ ...picked(spec.sides[0]).deploy, ...picked(spec.sides[1]).deploy, ...options.deploy })) {
    const under = new Set([id]); for (const c of data.commanders) if (under.has(c.boss)) under.add(c.id);
    const own = data.units.filter(u => under.has(u.commander) && !u.arrives); if (!own.length) throw Error(`nobody to place under ${id}`);
    const n = own.reduce((a, u) => a + u.men, 0), cx = own.reduce((a, u) => a + u.x * u.men, 0) / n, cy = own.reduce((a, u) => a + u.y * u.men, 0) / n, foes = data.units.filter(u => u.side !== own[0].side && !u.arrives);
    const turn = to.facing === undefined ? 0 : to.facing - own[0].facing, c = M.cos(turn), s = M.sin(turn);
    for (const u of own) { const x = u.x - cx, y = u.y - cy; u.x = to.x + x * c - y * s; u.y = to.y + x * s + y * c; u.facing += turn;
      if (foes.some(e => M.dist(e, u) < 800)) throw Error(`${id}: too near the enemy`); }                     // m; estimate, outside canister and the reach of a night alarm
    for (const q of data.commanders) if (under.has(q.id)) { delete q.x; delete q.y; }
  }
  data.moved = settle(data.units, ground); for (const u of data.units) if (u.arrives) Object.assign(u.arrives, { x: u.x, y: u.y });
  const bad = data.moved.find(m => m.bad); if (bad) throw Error(`${bad.id} stands in a ${bad.bad}`);
  spec.sides.forEach((s, i) => {
    const side = { id: s.id, name: s.name, nation: s.nation, chief: s.commanders[0][0], control: (options.control || {})[s.id] || s.control || 'general', profile: s.commanders[0][5] && s.commanders[0][5].profile || null,
      base: s.base, roads: s.roads || [], aim: s.aim || null, plan: [], knows: (s.knows || []).map(k => { const p = k.place && ground.places.find(q => q.id === k.place); if (k.place && !p) throw Error(`${s.name} knows of no place ${k.place}`); return { ...(p ? { x: p.x, y: p.y } : {}), ...k, ...(k.at === undefined ? {} : { at: clock(k.at) }) }; }), record: { men: spec.record.sides[i].men, guns: spec.record.sides[i].guns } };
    const choice = (options.plans || {})[s.id] ?? 'historical', plans = s.plans || {};
    const plan = Array.isArray(choice) ? choice : choice === 'none' ? [] : plans[choice] && (plans[choice].orders || plans[choice].change(plans.historical.orders)); if (!plan) { if (choice !== 'historical') throw Error(`${s.name} has no plan ${choice}`); }
    side.planName = Array.isArray(choice) ? 'own' : choice; side.plan = (plan || []).map(o => makeOrder(data, side, o));
    side.plans = Object.entries(plans).map(([id, p]) => ({ id, name: p.name, text: p.text }));
    const post = (options.post || {})[s.id]; if (post) Object.assign(data.commanders.find(c => c.id === side.chief), { x: post.x, y: post.y });
    data.sides.push(side);
  });
  return data;
};
// changes to a plan that is there: drop the orders to some men, add others
WAR.replan = (orders, { drop = [], add = [] }) => orders.filter(o => !drop.includes(o.to)).concat(add);
WAR.scene = (key, spec) => { WAR.scenes[key] = options => WAR.build({ key, ...spec() }, options); };
WAR.prepare = (name, options = {}) => { const make = WAR.scenes[name]; if (!make) throw Error(`no battle ${name}`); return make(options); };

// ---------- history against the game: const w = WAR.watch(battle); WAR.run(battle, Infinity, w.look); w.compare() ----------
// Looks on from outside and changes nothing. A place belongs to the side that has formed men in it while the other has none.
const hhmm = t => t === null || t === undefined ? 'never' : `${floor(t / 3600)}:${String(floor(t / 60) % 60).padStart(2, '0')}`;
WAR.watch = battle => {
  const H = battle.data.history || {}, moments = H.moments || [], ids = [...new Set(moments.map(m => m.place).filter(Boolean))], log = new Map(ids.map(id => [id, []])), near_ = [], reach = id => { const p = battle.ground.place(id); return p; };
  const holder = id => { const p = reach(id), has = [0, 0]; if (!p) return null; for (const u of battle.near(p.x, p.y, max(150, p.r), -1, near_)) if (WAR.isSteady(u) && u.arm !== 'guns') has[u.side] += u.men; return has[0] && !has[1] ? 0 : has[1] && !has[0] ? 1 : null; };
  const note = () => { for (const id of ids) { const h = holder(id), l = log.get(id); if (h !== null && (!l.length || l[l.length - 1].side !== h)) l.push({ t: battle.now, side: h }); } };
  note();
  const data_ = battle.data.units, index = id => battle.sides.findIndex(s => s.id === id), lost = (who, side) => {
    const c = who && battle.commanders.get(who), all = c ? WAR.under(battle, c) : battle.units.filter(u => u.side === side), sum = { start: 0, killedWounded: 0, prisoners: 0, strayed: 0, guns: 0 };
    for (const u of all) { sum.start += u.start; sum.killedWounded += u.killed + u.wounded; sum.prisoners += u.taken; sum.strayed += u.strayed; if (!data_[u.index].light) sum.guns += u.gunsLost; } return sum; };
  return {
    log, look: () => { if (battle.tick % 12 === 0) note(); return false; },
    compare() {
      const rows = [], row = (what, wanted, got, ok, source) => rows.push({ what, wanted, got, ok, source }), within = (v, [a, b]) => v >= a && v <= b;
      if ('winner' in H) row('winner', H.winner || 'undecided', battle.over ? battle.over.winner || 'undecided' : 'not over', !!battle.over && battle.over.winner === H.winner, H.source);
      if (H.ends) row('the fighting ends', H.ends.map(t => hhmm(clock(t))).join('-'), hhmm(battle.now), within(battle.now, H.ends.map(clock)), H.source);
      for (const [id, want] of Object.entries(H.losses || {})) { const got = lost(null, index(id)); for (const k of ['killedWounded', 'prisoners', 'guns']) if (want[k] && want[k][0] !== null) row(`${id} ${k}`, want[k].join('-'), got[k], within(got[k], want[k]), want.source); }
      for (const m of moments) {
        if (m.kind === 'loses') { const l = lost(m.who), v = (l.killedWounded + (m.all ? l.prisoners + l.strayed : 0)) / l.start; row(m.what, m.share.map(s => round(s * 100) + '%').join('-'), round(v * 100) + '%', within(v, m.share), m.source); continue; }
        const l = log.get(m.place), side = index(m.side);
        // taken = the enemy had it before, or nobody had and he came to it later than the first minutes: who happens to stand near a place at the start has not taken it
        if (m.kind === 'takes') { const e = l.find((q, i) => q.side === side && (i || q.t > battle.start + WAR.values.watch.atFirst)); row(m.what, m.between.map(t => hhmm(clock(t))).join('-'), hhmm(e && e.t), !!e && within(e.t, m.between.map(clock)), m.source); }
        if (m.kind === 'keeps') { const e = l.find(q => q.side !== side), till = clock(m.till); row(m.what, `to ${hhmm(till)}`, e ? `lost ${hhmm(e.t)}` : 'kept', !e || e.t >= till, m.source); }
      }
      return rows;
    } };
};

// ---------- a first draft of any battle in docs/research/battles: right numbers, right places, rough ground without streams, no plan ----------
const WORDS = [['tr', /ottoman|mamluk|pasha|bey/i], ['ru', /russia/i], ['at', /austria/i], ['pr', /prussia/i], ['es', /spain|spanish/i], ['uk', /anglo|allied army|british/i], ['fr', /franc|french/i]];
const THREE = { waterloo: [0, 1, 0], rymnik: [0, 0, 1] };                                   // a third record belongs to which side
const firstTime = (text, or) => { const t = /(\d{1,2}):(\d\d)/.exec(String(text || '').replace(/^.*?;\s*(main|second)/, '$1')); return t ? t[1] * 3600 + t[2] * 60 : or; };
WAR.rough = json => {
  const F = json.field, origin = [F.widthM / 2, F.depthM / 2], [y, mo, d] = (/(\d{4})-(\d\d)-(\d\d)/.exec(json.date) || [0, 0, 6, 21]).slice(1).map(Number), key = Object.keys(THREE).find(k => json.battle.toLowerCase().includes(k)), to = THREE[key] || json.sides.map((_, i) => min(1, i));
  const at = f => [f.xM - origin[0], f.yM - origin[1]], known = F.features.filter(f => f.xM != null && f.yM != null), low = known.map(f => f.heightM).filter(Boolean).sort((a, b) => a - b), level = low.length ? low[floor(low.length / 4)] : 100;
  const box = f => { const [x, q] = at(f), w = (f.wM || 300) / 2, h = (f.hM || 300) / 2; return [[x - w, q - h], [x + w, q - h], [x + w, q + h], [x - w, q + h]]; };
  const ground = { size: max(F.widthM, F.depthM), level, hills: known.filter(f => f.type === 'hill' && f.heightM > level).map(f => ({ x: at(f)[0], y: at(f)[1], r: max(f.wM || 300, f.hM || 300) / 2 + 150, h: f.heightM - level })),
    woods: known.filter(f => f.type === 'wood').map(f => ({ name: f.name, density: 0.4, poly: box(f) })), villages: known.filter(f => f.type === 'village').map(f => ({ name: f.name, x: at(f)[0], y: at(f)[1], r: max(60, min(f.wM || 300, f.hM || 300) / 2), houses: 20 })) };
  const sides = [0, 1].map(i => ({ id: 'AB'[i], recs: json.sides.filter((_, k) => to[k] === i) })), record = { origin, sides: [] };
  const made = sides.map(s => {
    const first = s.recs[0], nation = (WORDS.find(w => w[1].test(first.name)) || ['fr'])[0], units = [], commanders = [[`${s.id}-chief`, 'army', null, first.commander || 'The general', '']], absent = [], nations = [];
    for (const rec of s.recs) {
      const own = (WORDS.find(w => w[1].test(rec.name)) || [nation])[0], list = read(rec.units, origin);
      for (const u of list) if (u.x === null || !u.men && !u.guns) absent.push([u.x === null ? 'no place known' : 'no strength known', u.id]);
      const groups = new Map(); for (const u of list) { u.id = `${u.id}`.replace(/\s+/g, '_'); if (!groups.has(u.corps)) groups.set(u.corps, []); groups.get(u.corps).push(u.id); units.push(u); nations.push([own, u.id]); }
      for (const [corps, ids] of groups) commanders.push([`${s.id}-${commanders.length}`, 'corps', `${s.id}-chief`, corps || rec.name, ids.join(' ')]);
    }
    absent.forEach(a => { a[1] = a[1].replace(/\s+/g, '_'); });
    record.sides.push({ units, men: s.recs.reduce((n, r) => n + (r.men || 0), 0), guns: s.recs.reduce((n, r) => n + (r.guns || 0), 0) });
    const p = units.filter(u => u.x !== null); return { id: s.id, name: s.recs.map(r => r.name).join(' and '), nation, commanders, units: { absent, nation: nations }, mid: [p.reduce((n, u) => n + u.x, 0) / p.length, p.reduce((n, u) => n + u.y, 0) / p.length] };
  });
  const [a, b] = made.map(s => s.mid), gap = M.len(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / gap, uy = (b[1] - a[1]) / gap;
  made.forEach((s, i) => { const k = i ? 1 : -1; s.base = { x: round(s.mid[0] + ux * k * 4000), y: round(s.mid[1] + uy * k * 4000) }; s.facing = M.atan2(uy * -k, ux * -k) * 180 / M.PI; });
  // the record's own origin is taken off already
  const start = firstTime(json.start, 8 * 3600); let end = firstTime(json.end, start + 9 * 3600); if (end <= start + 3600) end = start + 9 * 3600;
  return WAR.build({ key: 'rough', name: json.battle, year: y || +(/1[78]\d\d/.exec(`${json.date} ${json.battle}`) || [1805])[0], day: round((mo - 1) * 30.44 + d), start, end, sun: [firstTime(json.sunrise, 6 * 3600), firstTime(json.sunset, 18 * 3600)], weather: [{ t: start, cloud: 0.4, wind: [2, 0] }], ground, detail: 1300,
    record: { ...record, origin: [0, 0], sides: record.sides.map(s => ({ ...s, units: s.units.map(u => [u.id, u.name.replace(/\|/g, '/'), u.corps.replace(/\|/g, '/'), u.kind, u.bodies ?? '', u.men ?? '', u.guns ?? '', u.x ?? '', u.y ?? '', u.facing ?? ''].join('|')).join('\n') })) }, sides: made });
};
})();
