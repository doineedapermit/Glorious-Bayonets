// Fire: muskets, rifles, skirmishers, guns, ammunition and its resupply, smoke. Everything in men hit, from the tables in values.js.
// How a shot is judged: what part of the front has the target before it, how many men stand behind each other along the line of fire,
// what shelters them, who stands in the way. All units fire at the same moment; smoke made in a step is seen from the next.
//
// A unit's memory is unit.mind.fire. Others may read: `over` (guns lie abandoned, see overrun), `store` (rounds a man left in the wagons).
// For horse and assault: battle.mods.fire.overrun(battle, battery, by) when they ride or run over guns in action: the crews shelter, the
//   guns are silent; if the enemy stays long enough they are spiked and lost (WAR.loseGuns), if he leaves the crews come back.
// For move: battle.mods.fire.teams(unit) 0..1, the share of its horses a battery still has: a factor on the pace of limbered guns.
(() => {
const V = WAR.values, M = WAR.math, { min, max, sqrt, abs, floor } = Math, table = M.table, clamp = M.clamp;
const LOOK = 10;                                          // s between two choices of target
const FILES = { line: 1, column: 1, square: 1, open: 1 }; // forms in which foot can fire
const around = [];

const fresh = u => u.mind.fire = {
  n: 0, at: [null, null, null], shelter: [1, 1, 1], clear: [1, 1, 1], smoke: [0, 0, 0],    // up to three targets and what lies between
  seen: -1e9, full: u.rounds, luck: 1, lucky: -1e9, hot: 0, last: -1e9, calm: 0, store: u.arm === 'guns' ? V.cartridges.gunStore : V.cartridges.store,
  ground: 1, laid: 0, back: null, backShare: 0, shots: 0, horses: 1, broken: 0, over: null,
};

// ---------- geometry: the target as seen from the shooter along the axis (ax, ay) ----------
const g = { along: 0, across: 0, half: 0, deep: 0, d: 0, end: 0 };
const look = (x, y, ax, ay, e) => {
  const bx = e.x - e.fx * e.depth / 2 - x, by = e.y - e.fy * e.depth / 2 - y, c = abs(ax * e.fx + ay * e.fy), s = abs(ax * e.fy - ay * e.fx);
  g.along = bx * ax + by * ay; g.across = by * ax - bx * ay;
  g.half = (c * e.front + s * e.depth) / 2; g.deep = c * e.depth + s * e.front;
  g.d = max(5, g.along - g.deep / 2);
  g.end = c;                                              // 1 face to face or from behind, 0 from the side
};
const lap = (a0, a1, b0, b1) => max(0, min(a1, b1) - max(a0, b0));
// how far a shooter stands from the front of his target: 0 before it, 1 in the flank behind the line of the front or in the rear
const flankOf = (e, x, y) => {
  if (e.form === 'square') return 0;
  const dx = x - e.x, dy = y - e.y, c = (dx * e.fx + dy * e.fy) / (M.len(dx, dy) || 1);
  return clamp(0.7 - 1.4 * c);
};
// share of the front (half wide) not masked by friends between the shooter and his target
const clearOf = (battle, u, ax, ay, half, d) => {
  let open = 1;
  for (const f of battle.near(u.x + ax * d / 2, u.y + ay * d / 2, d / 2 + 120, u.side, around)) {
    if (f === u || f.state === 'routing') continue;
    const fx = f.x - u.x, fy = f.y - u.y, along = fx * ax + fy * ay; if (along < 12 || along > d + 30) continue;
    const across = fy * ax - fx * ay, c = abs(ax * f.fx + ay * f.fy), w = (c * f.front + sqrt(max(0, 1 - c * c)) * f.depth) / 2;
    open -= lap(across - w, across + w, -half, half) / (2 * half);
  }
  return max(0, open);
};

// ---------- smoke: a wide grid that travels with the air. Each cell holds kg of powder smoke and the clock of its last change ----------
const CELL = 100, SIDE = 256, WRAP = 4096 * SIDE;
const cloudsOf = battle => battle.mind.fire || (battle.mind.fire = { kg: new Float64Array(SIDE * SIDE), at: new Float64Array(SIDE * SIDE),
  clock: 0, dx: 0, dy: 0, any: false, blazes: 0, cell: [], more: [] });
const cellAt = (S, x, y) => (floor((y - S.dy) / CELL) + WRAP) % SIDE * SIDE + (floor((x - S.dx) / CELL) + WRAP) % SIDE;
const puff = (battle, u, kg) => {                         // along the front, a little before it
  const S = cloudsOf(battle), n = max(1, M.clamp(floor(u.front / 40), 1, 12));
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n - 0.5) * u.front;
    S.cell.push(cellAt(S, u.x + u.fx * 15 - u.fy * a, u.y + u.fy * 15 + u.fx * a)); S.more.push(kg / n);
  }
};
const air = battle => {
  const S = cloudsOf(battle), w = battle.weather.wind || [0, 0], F = V.smoke;
  for (let i = 0; i < S.cell.length; i++) {
    const c = S.cell[i]; S.kg[c] = S.kg[c] * M.exp(S.at[c] - S.clock) + S.more[i]; S.at[c] = S.clock; S.any = true;
  }
  S.cell.length = S.more.length = 0;
  S.clock += battle.dt / F.life * (1 + M.len(w[0], w[1]) / F.windLife);
  S.dx += w[0] * F.drift * battle.dt; S.dy += w[1] * F.drift * battle.dt;
};
let aged = -1, thinned = 1;                                        // cells filled in the same step have thinned alike: one exponential for all of them
const smoke = (battle, x1, y1, x2, y2) => {
  const S = cloudsOf(battle); if (!S.any) return 0;
  const dx = x2 - x1, dy = y2 - y1, way = M.len(dx, dy), n = max(1, Math.ceil(way / CELL)); let kg = 0;
  for (let i = 0; i < n; i++) {
    const c = cellAt(S, x1 + dx * (i + 0.5) / n, y1 + dy * (i + 0.5) / n);
    if (S.kg[c] > 0.01) { const old = S.clock - S.at[c]; if (old < 8) kg += S.kg[c] * (old === aged ? thinned : (aged = old, thinned = M.exp(-old))); }
  }
  return 1 - M.exp(-kg * V.smoke.thick / (CELL * CELL) * way / n);
};

// ---------- foot ----------
const axis = [1, 0];
const aimAxis = (u, e) => {                               // squares and guns fire to where the target is, lines to their front
  if (u.form !== 'square' && u.arm !== 'guns') { axis[0] = u.fx; axis[1] = u.fy; return; }
  const dx = e.x - e.fx * e.depth / 2 - u.x, dy = e.y - e.fy * e.depth / 2 - u.y, l = M.len(dx, dy) || 1; axis[0] = dx / l; axis[1] = dy / l;
};
// share of the front that has the target before it
const share = (u, d) => {
  if (u.form === 'square') return 1;
  if (g.along < -5) return 0;
  const half = u.front / 2, side = V.musket.oblique * d + 3;
  return lap(-half, half, g.across - g.half - side, g.across + g.half + side) / (2 * half);
};
const chooseFoot = (battle, u, m, reach) => {
  let n = 0; const ds = chooseFoot.ds;
  for (const e of u.sees) {
    if (WAR.isOut(e) || e.arm === 'guns' && e.state === 'rallying') continue;
    const dx = e.x - u.x, dy = e.y - u.y, far = reach + (e.front + e.depth) / 2; if (dx * dx + dy * dy > far * far) continue;
    aimAxis(u, e); look(u.x, u.y, axis[0], axis[1], e);
    if (g.d > reach || share(u, g.d) < 0.05) continue;
    const key = g.d + (e.state === 'routing' ? 150 : 0) - (e.id === u.want.target ? 60 : 0);
    let i = min(n, 3); while (i > 0 && (ds[i - 1] > key || ds[i - 1] === key && m.at[i - 1].index > e.index)) i--;
    if (i > 2) continue;
    for (let k = min(n, 2); k > i; k--) { m.at[k] = m.at[k - 1]; ds[k] = ds[k - 1]; }
    m.at[i] = e; ds[i] = key; n = min(3, n + 1);
  }
  if (!n && m.n && battle.now - m.seen < 60) n = m.n;     // lost in the smoke: they go on firing where he was
  else if (n) m.seen = battle.now;
  m.n = n;
  for (let i = 0; i < n; i++) {
    const e = m.at[i]; aimAxis(u, e); look(u.x, u.y, axis[0], axis[1], e);
    m.shelter[i] = homely(battle, e, battle.ground.shelter(e.x, e.y, false, u.x, u.y));
    m.clear[i] = clearOf(battle, u, axis[0], axis[1], u.front / 2, g.d);
    m.smoke[i] = smoke(battle, u.x, u.y, e.x, e.y);
  }
};
chooseFoot.ds = [0, 0, 0, 0];
// hits by rifles and muskets mixed, from one of the two tables, 600 men
const mixed = (rows, d, rifles) => {
  const musket = d > 300 ? 0 : table(rows, d); if (!rifles) return musket;
  return musket * (1 - rifles) + (d > V.rifle.reach ? 0 : table(rows, d * V.rifle.far) * V.rifle.rate * rifles);
};
const bodyFoot = e => {                                   // what sort of mark a formed body is for a musket
  const P = V.musket, f = e.form;
  let k = e.arm === 'guns' ? (f === 'battery' ? P.atGuns * min(1, e.men / max(1, e.start)) : 1) : e.arm === 'horse' ? P.atHorse
    : f === 'open' ? P.atOpen : f === 'line' ? 1 : P.atColumn;
  if (e.lying) k *= P.atLying;
  return k;
};
const stepFoot = (battle, u, m, dt) => {
  const P = V.musket, Q = V.screen, w = u.want, now = battle.now, reach = u.rifles > 0 ? max(P.reach, V.rifle.reach) : P.reach;
  const screened = u.screen > 0 && u.form !== 'square' && u.form !== 'open' && u.form !== 'march';
  const free = u.rounds > 0 && WAR.isSteady(u) && now - u.meleeAt > dt * 1.5 && w.act !== 'rest' && w.act !== 'charge';
  const formed = free && FILES[u.form] && !u.was && (u.speed < 0.3 || u.form === 'open');
  u.volley = false;
  if (!free || !formed && !screened || !u.sees.length && !m.n) return false;
  if (!m.n || WAR.due(battle, u.index, LOOK)) chooseFoot(battle, u, m, reach + (screened ? Q.out : 0));
  if (!m.n) return false;
  if (now - m.lucky > P.burst) { m.lucky = now; m.luck = battle.dice.fire.spread(P.spread); }
  const near = w.act === 'fire' ? reach : P.good * 1.2;   // without leave to fire, only at what comes close
  const tire = table(P.tire, m.hot), calm = now - m.last > P.loaded, rain = table(P.rain, max(battle.weather.rain || 0,
    (battle.weather.snow || 0) * 0.3));
  const able = V.grade[u.grade].fire * m.luck * rain * (0.4 + 0.6 * battle.light) * (1 - P.disorder * u.disorder)
    * (1 - P.fatigue * u.fatigue) * (u.state === 'shaken' ? P.shaken : 1);
  let left = 1, used = 0, out = 0, first = false;
  for (let i = 0; i < m.n && left > 0.02; i++) {
    const e = m.at[i]; if (WAR.isOut(e)) continue;
    aimAxis(u, e); look(u.x, u.y, axis[0], axis[1], e);
    const d = g.d, flank = flankOf(e, u.x, u.y), cover = m.shelter[i] * (1 - P.smoke * m.smoke[i]) * able, body = bodyFoot(e);
    const turned = 1 + (P.atFlank - 1) * (1 - g.end), veil = d > Q.least && e.form !== 'open' && e.form !== 'square'
      ? min(1, e.screen / Q.full) : 0;
    let hits = 0;
    if (formed && d <= near) {
      const part = min(left, share(u, d)) * m.clear[i]; left -= part;
      const men = u.men * (screened && d > Q.least ? 1 - u.screen : 1) / P.men;
      const way = u.form === 'column' ? P.column : u.form === 'square' ? P.square : u.form === 'open' ? P.open * (u.speed > 0.3 ? 0.5 : 1)
        : u.ranks > 2 ? P.threeDeep : 1;
      let base = mixed(P.steady, d, u.rifles) * tire * dt / 60;
      if (calm && u.form !== 'open' && part > 0.05) { base += mixed(P.volley, d, u.rifles); first = true; }
      hits += base * part * men * way * body * turned * (1 - (1 - Q.hides) * veil);
      if (veil) hits += mixed(P.steady, max(50, d - Q.out), u.rifles) * dt / 60 * part * men * way * P.atOpen * e.screen;
      used += part;
    }
    if (screened && !out && d > Q.least && d <= reach + Q.out) {     // the skirmishers, at the nearest body only
      const close = max(60, d - Q.out), men = u.men * u.screen / P.men, base = mixed(P.steady, close, u.rifles) * P.open * men * dt / 60;
      hits += base * (body * turned * (1 - 0.6 * veil) + P.atOpen * 0.6 * veil); out = 1;
    }
    if (hits > 0) WAR.hit(e, hits * cover, { flank });
  }
  if (!used && !out) return false;
  const gone = (used * (first ? 1 + P.shots * dt / 60 : P.shots * tire * dt / 60) + out * u.screen * Q.rate * dt / 60)
    * (1 - u.rifles * (1 - V.rifle.rate)) * max(0.3, rain);
  u.rounds = max(0, u.rounds - gone);
  puff(battle, u, gone * u.men * V.smoke.musket);
  if (used) {
    m.hot += dt; m.last = u.firedAt = now; u.volley = first;
    if (first || (battle.tick + u.index) % 4 === 0) WAR.event(battle, { kind: 'volley', unit: u.id, x: u.x, y: u.y, facing: u.facing,
      front: u.front, shots: u.form === 'open' ? 2 : floor(u.men * used / (first ? 1 : 3)) + 1, lasts: first ? 0.4 : 3 });
  }
  if (out && (battle.tick + u.index) % 3 === 0) WAR.event(battle, { kind: 'volley', unit: u.id, x: u.x + u.fx * Q.out / 2,
    y: u.y + u.fy * Q.out / 2, facing: u.facing, front: u.front, shots: 2, lasts: 3 });
  m.calm = 0;
  return used > 0;
};

// ---------- guns ----------
const heavy = u => u.pounder >= 11, light = u => u.pounder <= 4;
// walls shelter those who have made them ready (morale.js, housed); who has just come in from the field stands in lanes and gardens
const homely = (battle, e, s) => {
  const q = e.mind.morale; if (!q || q.housed === null || q.housed >= V.assault.housedIn || battle.ground.cover(e.x, e.y) !== 'village') return s;
  return max(s, V.shelter.villageNew + (s - V.shelter.villageNew) * q.housed / V.assault.housedIn);
};
const canisterOf = u => heavy(u) ? V.gun.canisterHeavy : light(u) ? V.gun.canisterLight : V.gun.canister;
const calibre = (u, d) => {
  const G = V.gun; if (light(u)) return table(G.light, d);
  return heavy(u) ? table(G.heavy, d) : u.pounder >= 8 ? (1 + table(G.heavy, d)) / 2 : 1;     // 8 and 9 pounds: half way, estimate
};
// how much better or worse than a line of foot three deep the target is for a battery at distance d; look() must have been called
const bodyGun = (e, d, canister) => {
  const G = V.gun, f = e.form, horse = e.arm === 'horse';
  if (e.arm === 'guns' && f === 'battery') return G.atGuns * min(1, e.men / max(1, e.start));
  let k = horse ? G.atHorse : 1;
  const apparent = max(1, g.half * 2);
  if (f === 'open') k *= G.atOpen;
  else k *= table(canister ? G.depthCanister : G.depth, e.men * (horse ? 1.5 : V.space.fileFoot) / apparent);
  // balls pass beside a small mark: the cone of canister is about a tenth of the way wide, and a long target catches more of it
  k *= min(1, (apparent + g.deep * 0.1) / (canister ? d * 0.06 : d * 0.01));
  if (e.lying) k *= G.atLying[canister ? 1 : 0];
  return k;
};
const groundFor = (battle, u, e, d, canister) => {
  const G = V.gun, land = battle.ground, rise = (land.height(e.x, e.y) - land.height(u.x, u.y)) / max(50, d) / 0.1;
  const wet = land.cover(e.x, e.y) === 'marsh' ? 1 : battle.weather.wet || 0;
  return (rise > 0 ? 1 - (1 - G.uphill) * min(1, rise) : canister ? 1 - (1 - G.downhill) * min(1, -rise) : 1) * (1 - wet * table(G.wet, d));
};
const chooseGuns = (battle, u, m, reach) => {
  const G = V.gun, old = m.n ? m.at[0] : null, canister = canisterOf(u), tried = chooseGuns.tried; tried.length = 0;
  const short = u.rounds < V.gun.rounds * G.spare;
  for (const e of u.sees) {
    if (WAR.isOut(e) || e.arm === 'guns' && e.state === 'rallying') continue;
    const dx = e.x - u.x, dy = e.y - u.y, q = M.len(dx, dy); if (q > reach + 150 || (dx * u.fx + dy * u.fy) < G.arc * q) continue;
    aimAxis(u, e); look(u.x, u.y, axis[0], axis[1], e); const d = g.d; if (d > reach || short && d > 600) continue;
    let v = table(G.hits, g.along) * bodyGun(e, d, d < canister) * battle.ground.shelter(e.x, e.y, true, u.x, u.y);
    if (e === old) v *= 1.3; if (e.id === u.want.target) v *= 3; if (e.state === 'routing') v *= 0.2;
    let i = tried.length; while (i > 0 && (tried[i - 1].v < v)) i--;       // equal worth: the first seen stays first
    if (i < 3) { tried.splice(i, 0, { e, v }); if (tried.length > 3) tried.length = 3; }
  }
  for (const { e } of tried) {
    aimAxis(u, e); look(u.x, u.y, axis[0], axis[1], e); const d = g.d, ax = axis[0], ay = axis[1], tail = g.along + g.deep / 2;
    const clear = clearOf(battle, u, ax, ay, u.front / 2, d); if (clear < 0.3) continue;
    if (e !== old) m.laid = 0;
    m.n = 1; m.at[0] = e; m.seen = battle.now; m.clear[0] = clear; m.shelter[0] = homely(battle, e, battle.ground.shelter(e.x, e.y, true, u.x, u.y));
    m.smoke[0] = smoke(battle, u.x, u.y, e.x, e.y); m.ground = groundFor(battle, u, e, d, d < canister);
    m.back = null;
    if (d >= canister) {                                  // whoever stands behind him in the path of the balls
      const far = G.behindFar; let best = 1e9;
      for (const b of battle.near(u.x + ax * (tail + far / 2), u.y + ay * (tail + far / 2), far / 2 + 60, 1 - u.side, around)) {
        if (b === e) continue;
        const bx = b.x - u.x, by = b.y - u.y, along = bx * ax + by * ay, across = by * ax - bx * ay;
        if (along > tail && along < tail + far && along < best && abs(across) < (b.front + u.front) / 2) { best = along; m.back = b; }
      }
      if (m.back) m.backShare = G.behind * battle.ground.shelter(m.back.x, m.back.y, true, u.x, u.y)
        * (battle.ground.sees(e.x, e.y, 2, m.back.x, m.back.y, 1) ? 1 : 0.2);
    }
    return;
  }
  if (!(m.n && battle.now - m.seen < 60)) m.n = 0;
};
chooseGuns.tried = [];
const stepGuns = (battle, u, m, dt) => {
  const G = V.gun, now = battle.now;
  if (u.blow.gun > 0) {                                   // what the last step did to horses and carriages
    m.horses = max(0, m.horses - u.blow.gun * G.teams / (u.gunsStart * G.horses)); m.broken += u.blow.gun * G.dismount;
    if (battle.dice.fire.chance(u.blow.gun * G.caisson)) {
      WAR.hit(u, G.caissonHits, { gun: true }); m.horses = max(0, m.horses - 0.05); u.rounds *= 0.9;
      WAR.event(battle, { kind: 'explosion', x: u.x - u.fx * 35, y: u.y - u.fy * 35, size: 1 });
    }
  }
  if (m.over) { guarded(battle, u, m, dt); return false; }
  if (m.silent > now || u.form !== 'battery' || u.was || u.rounds <= 0 || !WAR.isSteady(u) || u.want.act === 'rest' || now - u.meleeAt < dt * 1.5
    || !u.sees.length && !m.n) { m.n = 0; return false; }
  const reach = heavy(u) ? G.reachHeavy : light(u) ? G.reachLight : G.reach;
  if (WAR.due(battle, u.index, LOOK) || m.n && WAR.isOut(m.at[0])) chooseGuns(battle, u, m, reach);
  if (!m.n || WAR.isOut(m.at[0])) { m.n = 0; return false; }
  const e = m.at[0]; aimAxis(u, e); look(u.x, u.y, axis[0], axis[1], e);
  const d = g.d, canister = d < canisterOf(u); if (d > reach * 1.1 || !canister && u.rounds <= G.last) return false;
  if (now - m.lucky > V.musket.burst) { m.lucky = now; m.luck = battle.dice.fire.spread(V.musket.spread); }
  // men who are shot at, or see the bayonets coming, lay and load worse: part of what keeps battle so far below the practice ground
  if (WAR.due(battle, u.index, LOOK)) { m.pressed = now - u.hitAt < 60; if (!m.pressed) for (const o of u.sees) if (WAR.isSteady(o) && o.arm !== 'guns' && M.dist(o, u) < G.pressedFrom) { m.pressed = true; break; } }
  const pieces = max(0, u.guns - floor(m.broken)), manned = min(1, u.men / max(1, u.start * u.guns / max(1, u.gunsStart) * G.crew));
  const tempo = table(G.tire, m.hot) * (d > G.far ? G.farRate : 1) * manned * m.clear[0] * (u.state === 'shaken' ? V.musket.shaken : 1);
  const able = (m.pressed ? G.pressed : table(G.field, m.hot)) * V.grade[u.grade].fire * m.luck * (0.3 + 0.7 * battle.light) * (1 - V.musket.fatigue * u.fatigue)
    * (canister ? 1 - G.smokeCanister * m.smoke[0] : table(G.laying, m.laid) * (1 - G.smoke * m.smoke[0]));
  const how = min(1, u.howitzers / max(1, u.gunsStart)), shell = canister ? m.shelter[0] : max(m.shelter[0], V.shelter.shell);
  const mid = g.along;                                    // the hits fall on the whole depth of the body, not on its first rank
  const base = table(G.hits, mid) * calibre(u, mid) * pieces / G.guns * tempo * able * m.ground * dt / 60;
  const hits = base * bodyGun(e, d, canister) * (m.shelter[0] * (1 - how) + shell * G.howitzer * how);
  if (hits > 0) WAR.hit(e, hits, { gun: true, flank: flankOf(e, u.x, u.y) });
  const b = m.back; if (b && !canister && !WAR.isOut(b)) {
    look(u.x, u.y, axis[0], axis[1], b); WAR.hit(b, base * (1 - how) * m.backShare * bodyGun(b, max(5, g.d), false),
      { gun: true, flank: flankOf(b, u.x, u.y) });
  }
  const gone = G.rate[canister ? 1 : 0] * (heavy(u) ? G.rateHeavy : 1) * tempo * dt / 60 * pieces / max(1, u.guns);
  u.rounds = max(0, u.rounds - gone); u.firedAt = now; m.hot += dt; m.laid += dt; m.calm = 0;
  puff(battle, u, gone * u.guns * u.pounder * V.smoke.gun * V.smoke.rises);
  m.shots += gone * u.guns; while (m.shots >= 1) { m.shots--; picture(battle, u, e, m, d, canister); }
  if (how && !canister && e.arm === 'foot' && battle.ground.cover(e.x, e.y) === 'village'
    && battle.dice.fire.chance(V.blaze.chance * u.howitzers * tempo * dt / 60)) {
    const a = battle.dice.fire() * 2 * M.PI, r = battle.dice.fire() * 60;
    battle.fires.push({ id: ++cloudsOf(battle).blazes, x: e.x + M.cos(a) * r, y: e.y + M.sin(a) * r, size: 8, since: now,
      until: now + V.blaze.lasts });
  }
  return true;
};
// one shot for the eye; spends no dice
const picture = (battle, u, e, m, d, canister) => {
  const gun = m.shown = ((m.shown ?? -1) + 1) % max(1, u.guns); if (battle.quiet) return;
  const side = (gun + 0.5) * V.space.gun - u.front / 2, shell = !canister && gun >= u.guns - u.howitzers, flight = d / (shell ? 150 : 300);
  const off = (gun * 37 + battle.tick * 13) % 21 - 10, tx = e.x - e.fy * off * 2, ty = e.y + e.fx * off * 2;
  WAR.event(battle, { kind: 'gun', unit: u.id, gun, x: u.x - u.fy * side, y: u.y + u.fx * side, facing: u.facing, pounder: u.pounder,
    shot: canister ? 'canister' : shell ? 'shell' : 'ball', to: [tx, ty], flight });
  if (shell) WAR.event(battle, { kind: 'burst', x: tx, y: ty, h: off > 4 ? 6 : 0 });
};

// ---------- guns whose crews have run to shelter ----------
// The pieces stand where they stood, silent, and nobody serves them; the unit is neither target nor obstacle. What becomes of them depends on who is there afterwards:
// foot that stays spikes them, and with more time drags them away; if the enemy goes and friends are at hand the crews come back; left behind they are lost.
const overrun = (battle, u, by = null) => {
  const m = u.mind.fire || fresh(u); if (u.arm !== 'guns' || m.over) return;
  m.over = { since: battle.now, left: battle.now, spiked: 0, held: 0, by: by && by.id }; m.n = 0; u.screen = 0; u.lying = false;
  WAR.setState(battle, u, 'rallying'); WAR.setForm(u, 'crowd'); u.was = null;
};
const guarded = (battle, u, m, dt) => {
  const G = V.gun, o = m.over; let foot = false, horse = false, near = 1e9, ours = 1e9;
  if (!WAR.due(battle, u.index, 15)) return; dt = 15;
  for (const e of battle.near(u.x, u.y, G.crewFar, -1, around)) {
    if (e === u || !WAR.isSteady(e) || e.arm === 'guns') continue;
    const d = M.dist(e, u) - e.front / 2; if (e.side === u.side) { if (d < ours) ours = d; continue; }
    if (d < near) near = d; if (d < 60) { if (e.arm === 'foot') foot = true; else horse = true; }
  }
  if (foot || horse) { o.left = battle.now; o.spiked += dt / (foot ? G.spikeFoot : G.spikeHorse); if (ours > 150) o.held += dt / (foot ? G.carryFoot : G.carryHorse); }
  else if (near < ours && near < G.crewFar / 2 || ours >= G.crewFar) { if (battle.sides[u.side].state !== 'fighting' || near < 1e9) o.held += dt / G.carryLeft; }       // beyond the enemy's line, or left behind
  if (o.held >= 1) { WAR.loseGuns(u, u.guns); return; }
  if (battle.now - o.left < G.shelter || ours >= G.crewFar || near < G.crewBack) return;
  m.silent = o.spiked >= 1 ? battle.now + G.unspike : 0; m.over = null; m.hot = 0; u.disorder = 0.4;
  if (u.mind.morale) u.mind.morale.fright = max(u.mind.morale.fright, 0.3); u.nerve = 0.5;
  WAR.setState(battle, u, 'shaken'); WAR.setForm(u, 'battery');
};
const teams = u => u.mind.fire ? u.mind.fire.horses : 1;

// ---------- cartridges: only behind the fight, from the wagons of the division ----------
const supply = (battle, u, m, dt) => {
  const C = V.cartridges, guns = u.arm === 'guns', full = guns ? m.full : V.musket.rounds;
  m.calm = u.speed < 0.3 && battle.now - u.hitAt > C.quiet && battle.now - u.firedAt > C.quiet && !m.over && !WAR.isOut(u)
    && u.state !== 'routing' ? m.calm + dt : 0;
  if (!m.calm || m.store <= 0 || u.rounds >= full || m.calm < (guns ? C.gunWait : C.wait)) return;
  if (WAR.due(battle, u.index, 60) || m.calm - dt < (guns ? C.gunWait : C.wait)) { const far = guns ? C.gunFoe : C.foe; for (const e of u.sees) if (!WAR.isOut(e) && e.state !== 'routing'
    && M.dist(u, e) < far) { m.calm = 0; return; } }
  const n = min(m.store, full - u.rounds, (guns ? C.gunRate : C.rate) * dt / 60); u.rounds += n; m.store -= n;
};

WAR.module('fire', {
  smoke, overrun, teams,
  step(battle) {
    const dt = battle.dt;
    for (const u of battle.live) {
      if (u.arm === 'horse') continue;
      const m = u.mind.fire || fresh(u), busy = u.arm === 'guns' ? stepGuns(battle, u, m, dt) : stepFoot(battle, u, m, dt);
      if (!busy) { if (m.hot > 0) m.hot = max(0, m.hot - dt / 2); supply(battle, u, m, dt); }
    }
    air(battle);
    if (battle.fires.length && battle.fires[0].until < battle.now) battle.fires.shift();
  },
});
})();
