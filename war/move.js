// Movement: what a body of men really does with the wish of its colonel. Sets unit.to, form, trail, disorder, fatigue. SPEC.md section 6, row 7.
// Every unit looks only at where the others stood when the step began, so the order of the list does not matter.
(() => {
const M = WAR.math, { min, max, abs, ceil } = Math, HALF = M.PI / 2;
// Whoever stands within r metres to each side, in the order of the list. A plain scan is quicker here than the grid of the core.
const around = [], X = new Float64Array(4096), Y = new Float64Array(4096), scan = (battle, x, y, r, side) => {
  let k = 0; const live = battle.live, n = live.length, a = x - r, b = x + r, c = y - r, d = y + r;
  for (let i = 0; i < n; i++) if (X[i] > a && X[i] < b && Y[i] > c && Y[i] < d && (side < 0 || live[i].side === side)) around[k++] = live[i];
  around.length = k;
  return around;
};

// ---------- footprints: a rectangle, x and y the middle of its front rank; a road column is the line of its trail ----------
const long = u => u.form === 'march' || u.form === 'limbered';
// do the rectangle (x, y, direction fx fy, front, from `back` metres behind to `fore` metres before the front rank) and the body of e touch, kept `gap` apart?
const touch = (x, y, fx, fy, front, back, fore, e, gap) => {
  const dx = e.x - x, dy = e.y - y, hw = front / 2 + gap;
  if (long(e) && e.trail && e.trail.length > 1) {
    const reach = front + back + fore + e.depth * 1.3 + gap; if (dx * dx + dy * dy > reach * reach) return false;
    const w = e.front / 2 + hw, lo = -back - gap, hi = fore + gap; let pa = dx * fx + dy * fy, ps = dx * fy - dy * fx;       // along and across my direction
    for (const p of e.trail) {
      const qa = (p[0] - x) * fx + (p[1] - y) * fy, qs = (p[0] - x) * fy - (p[1] - y) * fx; let t0 = 0, t1 = 1;
      for (let k = 0; k < 2; k++) {                              // the stretch from the last point to this one, cut by the two pairs of sides
        const o = k ? ps : pa, d = (k ? qs : qa) - o, a = k ? -w : lo, b = k ? w : hi;
        if (d === 0) { if (o < a || o > b) t1 = -1; } else { const u = (a - o) / d, v = (b - o) / d; t0 = max(t0, min(u, v)); t1 = min(t1, max(u, v)); }
      }
      if (t0 <= t1) return true; pa = qa; ps = qs;
    }
    return false;
  }
  const la = (back + fore) / 2 + gap, lb = e.depth / 2, wb = e.front / 2, ca = (fore - back) / 2;
  const cx = dx - e.fx * lb - fx * ca, cy = dy - e.fy * lb - fy * ca, c = abs(fx * e.fx + fy * e.fy), s = abs(fx * e.fy - fy * e.fx);   // centre to centre; angle between them
  if (abs(cx * fx + cy * fy) > la + lb * c + wb * s || abs(cx * fy - cy * fx) > hw + lb * s + wb * c) return false;
  return !(abs(cx * e.fx + cy * e.fy) > lb + la * c + hw * s || abs(cx * e.fy - cy * e.fx) > wb + la * s + hw * c);
};
const overlap = (u, e, gap) => touch(u.x, u.y, u.fx, u.fy, u.front, u.depth, 0, e, gap);

// ---------- changing form ----------
// seconds this unit needs from form a to form b
const needs = (battle, u, a, b) => {
  const F = WAR.values.form, drill = WAR.values.grade[u.grade].drill;
  let s = u.arm === 'guns' ? F[b] || F.limbered : u.arm === 'horse' ? F.horse
    : (b === 'square' ? (a === 'column' || a === 'mass' ? F.squareClosed : F.square) : F[b] || F.column) * M.clamp(u.men / 600, 0.6, 1.5);
  if (a === 'march') s += WAR.shape(u, 'march').depth / (WAR.values.pace[u.arm].march / 60);   // the tail must come up first
  if (battle.now - u.hitAt < 60) s *= F.underFire;
  return s * (1 + u.disorder * 0.5) / drill;
};
const reform = (battle, u, form) => {
  if (form === u.form) return;
  if (u.was) {                                                   // in the middle of a change: back the way he came, or into square at once; anything else when he is done
    if (form === u.was) { const mix = 1 - u.mix; WAR.setForm(u, form); u.mix = mix; return; }
    if (form !== 'square') return;
  }
  WAR.setForm(u, form);
};
const foeNear = (u, far) => { for (const e of u.sees) if (!WAR.isOut(e) && e.state !== 'routing' && M.dist(u, e) < (e.arm === 'horse' && u.arm === 'foot' ? max(far, WAR.values.colonel.roadHorse) : far)) return true; return false; };
// the form he should be in now: what his colonel wants, but guns travel limbered, and a long way far from the enemy is made by fours on the road
const wished = (battle, u, m, way) => {
  const V = WAR.values, w = u.want.form;
  if (u.arm === 'guns') return way <= (u.form === 'battery' ? 25 : 6) ? w || u.form : w === 'march' ? w : 'limbered';
  if (w === 'square' || w === 'march' || w === 'open' || w === 'mass') return w;
  if (m.road) { if (way < 250 + u.depth || !m.path || m.path.road < 0.5 || foeNear(u, V.way.marchSees)) m.road = false; }
  else if (way > V.way.roadFrom && m.path && m.path.road > 0.6 && u.want.act !== 'charge' && !foeNear(u, V.way.marchSees * 1.3)) m.road = true;
  return m.road ? 'march' : w || (u.form === 'march' || u.form === 'crowd' ? 'column' : u.form);
};

// ---------- turning ----------
// radians a second
const swing = u => {
  const F = WAR.values.form, drill = WAR.values.grade[u.grade].drill;
  if (long(u)) return 0.3; if (u.form === 'crowd') return 3;
  return HALF / F.turn * drill / max(0.2, u.front / F.turnFront) / (u.arm === 'horse' ? F.turnHorse : 1);
};

// ---------- one unit ----------
const gait = (battle, u, w, x, y, dx, dy) => {
  const P = WAR.values.pace;
  if (u.state === 'routing') return 'rout';
  if (u.arm === 'foot') return P.foot[w.pace] && w.pace !== 'rout' ? w.pace : 'march';
  if (u.arm !== 'horse') return w.pace !== 'march' && u.type === 'horse' ? 'trot' : 'march';
  let g = P.horse[w.pace] && w.pace !== 'rout' ? w.pace : 'march';
  if ((g === 'gallop' || g === 'charge') && (u.wind < P.blown || !battle.ground.gallop(x, y, dx, dy))) g = 'trot';
  return g === 'trot' && u.wind < P.blown / 2 ? 'march' : g;
};
const trail = (u, x, y) => {                                     // the way the column has come, newest first
  if (!long(u)) { u.trail = null; return; }
  const far = u.depth * WAR.values.way.stretch; let t = u.trail;
  if (!t || !t.length) { t = u.trail = []; for (let s = 0; s < far + 15; s += 15) t.push([u.x - u.fx * s, u.y - u.fy * s]); }
  if (M.len(t[0][0] - x, t[0][1] - y) < 15) return;
  t.unshift([x, y]); let run = 0;
  for (let i = 1; i < t.length; i++) { run += M.len(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (run > far) { t.length = i + 1; break; } }
};

const begin = (battle, u) => {                                    // first for all: the way, and the form
  const V = WAR.values, dt = battle.dt, now = battle.now, land = battle.ground, w = u.want, run = u.state === 'routing', stay = u.state === 'rallying';
  const m = u.mind.move || (u.mind.move = { way: 0, path: null, k: 0, gx: 0, gy: 0, at: -1e9, wait: 0, about: 0, hold: 0, over: null, road: false, stuck: 0, px: 0, py: 0, mixed: 0 });
  const goal = run && u.flee ? u.flee : w, way = m.way = stay ? 0 : M.len(goal.x - u.x, goal.y - u.y);
  if (way > 5) {
    const off = M.len(goal.x - m.gx, goal.y - m.gy);
    if (!m.path || off > max(40, way * 0.1) && now - m.at >= (w.act === 'charge' ? dt : 20) || m.stuck > 30 && now - m.at > 30) {
      m.path = land.route(u.x, u.y, goal.x, goal.y, u.arm); m.k = 0; m.gx = goal.x; m.gy = goal.y; m.at = now; m.stuck = 0;
    }
    while (m.k < m.path.length - 1 && M.len(m.path[m.k][0] - u.x, m.path[m.k][1] - u.y) < 15) m.k++;
  } else { m.path = null; m.road = false; m.wait = m.stuck = 0; }
  m.cross = null;                                                // the bridge he is about to use or still stands on
  if (way > 5 && !run && u.form !== 'battery') {
    const c = land.bridge(u.x, u.y);
    if (c) {
      const [tx, ty] = m.path[m.k], l = M.len(tx - u.x, ty - u.y) || 1, dx = (tx - u.x) / l, dy = (ty - u.y) / l, ahead = (c.x - u.x) * dx + (c.y - u.y) * dy, off = abs((c.x - u.x) * dy - (c.y - u.y) * dx);
      if (off < 25 && ahead < l && ahead > -(long(u) ? 5 : u.depth)) { m.cross = c; m.near = ahead > 0 ? ahead : 0; }
    }
  }
  if (u.was) { u.mix = min(1, u.mix + dt / needs(battle, u, u.was, u.form)); if (u.mix >= 1) u.was = null; else if (now - u.hitAt < 60) u.disorder += V.order.change * dt / V.grade[u.grade].drill; }
  if (!run && !stay) { const f = wished(battle, u, m, way); if (f) reform(battle, u, f); }
};

const go = (battle, u, columns) => {
  const V = WAR.values, P = V.pace, O = V.order, T = V.tired, G = V.ground, dt = battle.dt, now = battle.now, land = battle.ground;
  const w = u.want, run = u.state === 'routing', stay = u.state === 'rallying', drill = V.grade[u.grade].drill, hot = now - u.hitAt < 60;
  const m = u.mind.move, way = m.way, goal = run && u.flee ? u.flee : w;

  let x = u.x, y = u.y, facing = u.facing, moved = 0, pace = 'march', up = 0, through = false;
  const fixed = u.form === 'battery' || u.arm === 'guns' && u.was || u.form === 'square' && (u.was || w.act === 'square') || stay;
  if (m.hold > 0) m.hold -= dt;
  else if (way > 5 && !fixed) {
    const last = m.k >= m.path.length - 1, tx = last && !m.path.short ? goal.x : m.path[m.k][0], ty = last && !m.path.short ? goal.y : m.path[m.k][1];
    let dx = tx - x, dy = ty - y; const d = M.len(dx, dy), loose = long(u) || u.form === 'crowd';
    if (d > 1) {
      dx /= d; dy /= d;
      const far = loose || !last || way > max(40, u.front * 0.4) || w.act === 'charge', toward = M.atan2(dy, dx), a = M.turn(facing, far ? toward : w.facing ?? facing), skew = abs(M.turn(facing, toward));
      // turning: a little by wheeling, right about by facing about
      let k = 1;
      if (abs(a) > 2.3 && !loose && u.form !== 'square') { m.about += dt; k = 0; if (m.about >= V.form.about) { facing += M.PI; m.about = 0; } }
      else { const most = swing(u) * dt; facing += M.clamp(a, -most, most); m.about = 0;
        if (!loose && u.form !== 'square' && skew > 0.6) k = far ? (skew > 1.2 ? 0 : 0.5) : P.shuffle; }
      // pace
      pace = gait(battle, u, w, x, y, dx, dy);
      let f = land.pace(x, y, u.arm, u.form, dx, dy); const inside = f === 0; if (inside) f = 0.2;      // he stands where nobody can: let him out
      let speed = P[u.arm === 'horse' || u.arm === 'guns' ? u.arm : 'foot'][pace] / 60 * k * (1 - P.limp * u.fatigue) * (u.was ? P.change : 1) * (u.disorder > 0.6 && !run ? 0.8 : 1);
      let step = min(d, speed * f * dt), tried = step;
      if (step > 0) {
        let f2 = land.pace(x + dx * step, y + dy * step, u.arm, u.form, dx, dy);
        if (f2 === 0 && !inside) {                               // something he cannot pass: feel for a way beside it
          m.stuck += dt; let found = false;
          for (const [c, s] of [[0.7, 0.714], [0.7, -0.714], [0, 1], [0, -1]]) { const ex = dx * c - dy * s, ey = dy * c + dx * s; if (land.pace(x + ex * step * 0.7, y + ey * step * 0.7, u.arm, u.form, ex, ey) > 0) { dx = ex; dy = ey; found = true; break; } }
          step = found ? step * 0.7 : 0;     // tried where he will really stand
          tried = step;
        } else if (step > 12) step = min(d, speed * (f + max(f2, 0.05)) / 2 * dt);
      }
      if (step > 0 && m.cross) for (const e of scan(battle, m.cross.x, m.cross.y, 130, u.side)) {   // one body at a time on a bridge, the nearest first
        const q = e.mind.move; if (e !== u && q && q.cross === m.cross && (q.near < m.near || q.near === m.near && e.index < u.index)) { step = 0; break; } }
      if (step > 0 && !run && u.arm !== 'guns' && battle.mind.walls) { const v = shut(battle, u, x, y, x + dx * step, y + dy * step); if (v) { step = 0; m.walled = now; } }
      if (step > 0 && !run) step = crowd(battle, u, m, dx, dy, step, columns, w, goal, way);
      if (step < 0) { step = -step; through = true; }
      if (step > 0) {
        const work = land.bank(x, y, x + dx * step, y + dy * step);
        if (work && m.over !== work) {
          if (u.arm === 'guns' || u.arm === 'horse' && (work.height ?? 2) >= G.workHigh) { step = 0; m.stuck += dt; }
          else if (!run) { m.over = work; m.hold = u.arm === 'horse' ? G.workHorse : G.workFoot; u.disorder += G.workOrder * (u.arm === 'horse' ? 2 : 1) / drill; step = 0; }
        } else if (!work && m.over && way > 0 && !land.bank(x - dx * 30, y - dy * 30, x, y)) m.over = null;
      }
      if (step > 0 && step !== tried && !inside && land.pace(x + dx * step, y + dy * step, u.arm, u.form, dx, dy) === 0) step = 0;      // others held him back: not in the middle of the water
      if (step > 0) { x += dx * step; y += dy * step; moved = step; up = max(0, land.slope(x, y, dx, dy)); }
    }
  } else if (!stay && !(u.form === 'square' && w.act === 'square') && !(u.form === 'battery' && u.was)) {
    const a = M.turn(facing, w.facing ?? facing);
    if (abs(a) > 0.01) { if (abs(a) > 2.3 && u.form !== 'battery' && !long(u)) { m.about += dt; if (m.about >= V.form.about) { facing += M.PI; m.about = 0; } }
      else { const most = swing(u) * dt; facing += M.clamp(a, -most, most); m.about = 0; } }
  }

  // those who stand in one another give way to the side; friends filing through disorder those they pass
  if (!run && !long(u) && WAR.due(battle, 0, 30)) {                           // all in the same step, so that none has the first turn
    m.px = m.py = 0; m.mixed = 0;
    for (const e of scan(battle, u.x, u.y, 260, u.side)) if (e !== u && e.state !== 'routing' && e.form !== 'crowd' && overlap(u, e, -2)) {
      const beside = e.fx * u.fx + e.fy * u.fy > 0.5 && !long(e);                // on the same way, or both at the halt: they draw apart
      if (moved ? !beside : e.speed > 0.05 && !beside) { if (!moved) m.mixed++; continue; }
      if (fixed && u.form !== 'battery' || u.form === 'square' || u.duty && u.duty.garrison && way < 30) continue;
      if (!moved && (e.form === 'battery') !== (u.form === 'battery')) continue;      // guns stand in the intervals of the foot, and the foot behind its guns
      let s = (u.x - e.x) * u.fy - (u.y - e.y) * u.fx; if (abs(s) < 0.5) s = u.index - e.index; s = s > 0 ? 1 : -1;
      m.px += u.fy * s; m.py -= u.fx * s;
    }
    const l = M.len(m.px, m.py); if (l > 0) { const q = P.shuffle * P.foot.march / 60 / l * (u.form === 'battery' ? 0.3 : 1); m.px *= q; m.py *= q; if (way < 100) m.crowded = now; }
  }
  if (long(u)) m.px = m.py = 0;
  else if ((m.px || m.py) && land.pace(x + m.px * dt, y + m.py * dt, u.arm, u.form, 1, 0) > 0) { x += m.px * dt; y += m.py * dt; }

  // order
  if (run) u.disorder = 1;
  else {
    let more = (through || m.mixed ? O.through * (through && m.soft && !m.mixed ? O.pastGuns : 1) * max(0, 1 - u.disorder / O.mostThrough) : 0) * dt;
    if (moved) {
      let r = land.rough(u.x, u.y, u.arm, u.form);
      if (u.arm === 'horse') r += (pace === 'trot' ? O.horseTrot : pace === 'gallop' ? O.horseGallop : pace === 'charge' ? O.horseCharge : O.horseWalk) - O.horseWalk;
      else if (pace === 'quick') r *= O.quick; else if (pace === 'charge') r *= O.charge;
      const most = r > O.line * 1.01 ? 1 : long(u) ? O.mostRoad : u.form === 'line' ? O.mostLine : O.mostColumn;   // on easy ground officers keep it within bounds
      more += r * dt * max(0, 1 - u.disorder / most);
      if (u.disorder > most && !through && !u.was && now - u.hitAt > 120 && now - u.meleeAt > 120) more -= V.form.dress * O.dressMarch * drill * drill * dt;      // out of fire the sergeants dress the ranks on the march
    } else if (!more && !u.was && now - u.meleeAt > 30) more -= V.form.dress * drill * drill * dt * (hot || stay ? O.dress : 1);
    u.disorder = M.clamp(u.disorder + (more > 0 ? more / drill : more));
  }
  // tiredness
  const A = (u.arm === 'horse' ? T.horse : u.arm === 'guns' ? T.guns : T.foot) * dt / 60;
  if (moved) {
    const off = long(u) && land.onRoad(u.x, u.y) ? 1 : T.offRoad * (1 + (battle.weather.wet || 0));
    u.fatigue += A * off * (pace === 'march' ? 1 : pace === 'quick' || pace === 'trot' ? T.quick : T.fast) * (1 + T.climb * up);
  }
  if (now - u.firedAt < 30 && u.arm === 'foot' || now - u.meleeAt < 30) u.fatigue += T.fight * dt / 60;
  else if (!moved && !hot) u.fatigue -= T.rest * dt / 60;
  u.fatigue = M.clamp(u.fatigue);

  if (x !== u.x || y !== u.y || facing !== u.facing) u.to = { x, y, facing };
};

// walls with men behind them: nobody gets in while there are enough to man them and no breach is made. Battle.mind.walls holds what is known of each place, looked at once a minute
const walls = battle => {
  const G = WAR.values.ground, list = battle.ground.villages, old = battle.mind.walls; if (old !== undefined && !WAR.due(battle, 0, 30)) return;
  // made anew each time: houses can be made ready for defence during the battle
  const now = list ? list.filter(v => v.walls > 1).map(v => { const w = old && old.find(o => o.v.id === v.id); if (w) { w.v = v; return w; } return { v, side: -1, men: 0, breach: 0, open: true }; }) : [];
  battle.mind.walls = now.length ? now : null; if (!now.length) return;
  for (const w of battle.mind.walls) {
    const { v } = w, men = [0, 0]; for (const u of battle.live) if (u.arm === 'foot' && WAR.isSteady(u) && M.len(u.x - v.x, u.y - v.y) <= v.r) men[u.side] += u.men;
    w.side = men[0] === men[1] ? -1 : men[0] > men[1] ? 0 : 1; w.men = max(men[0], men[1]);
    if (v.walls < 3 && w.side >= 0) for (const g of battle.live) { const f = g.mind.fire; if (g.arm !== 'guns' || g.side === w.side || battle.now - g.firedAt > 30 || !f || !f.n || !f.at[0]) continue;
      const e = f.at[0]; if (M.len(e.x - v.x, e.y - v.y) <= v.r && M.dist(g, v) < G.breachFrom) w.breach += g.guns * g.pounder / 12 / 2; }
    w.open = w.side < 0 || w.men < 2 * M.PI * v.r * G.wallMen || w.breach > G.breach;
  }
};
const shut = (battle, u, ax, ay, bx, by) => {
  for (const w of battle.mind.walls) { if (w.open || w.side === u.side) continue; const v = w.v; if (M.len(bx - v.x, by - v.y) <= v.r && M.len(ax - v.x, ay - v.y) > v.r) return v; }
  return null;
};
// how far he gets before he meets others: less than `step` behind friends on the same way, 0 when he must wait or stands before an enemy,
// a negative number when he files through friends (that far, and slower)
const crowd = (battle, u, m, dx, dy, step, columns, w, goal, way) => {
  const W = WAR.values.way, road = long(u), gap = road ? 3 : 1; let best = step, pass = false, wait = false, queue = false, guns = true;
  const look = e => {
    if (e === u || e.state === 'routing' || e.form === 'crowd') return;
    const foe = e.side !== u.side, ahead = (e.x - u.x) * dx + (e.y - u.y) * dy;
    if (foe) {
      if (w.act === 'charge' && w.target === e.id) return;
      if (!touch(u.x, u.y, dx, dy, u.front * 0.8, 0, step + W.enemy, e, 0) || ahead < 0) return;
      if (touch(u.x, u.y, dx, dy, u.front * 0.8, 0, W.enemy, e, 0)) { best = 0; return; }
      let a = 0, b = step; for (let i = 0; i < 5; i++) { const c = (a + b) / 2; if (touch(u.x, u.y, dx, dy, u.front * 0.8, 0, c + W.enemy, e, 0)) b = c; else a = c; } best = min(best, a); return;
    }
    const left = M.dist(e.want, e), open = left <= 5 && !long(e) && e.form !== 'column' && e.form !== 'mass' ? W.file : 0;   // a deployed body: files are opened some metres before and closed some metres after
    const fore = step + open + (road && long(e) ? W.gap : 0);
    if (!touch(u.x, u.y, dx, dy, u.front, (road ? 0 : u.depth) + open, fore, e, gap)) return;
    const same = e.fx * dx + e.fy * dy;
    if (overlap(u, e, gap)) {                                    // already in one another: the one behind lets the other go first
      const first = ahead > 0.01 || ahead > -0.01 && e.index < u.index;
      if (!road && !long(e) && left > 5 && e.speed > 0.05 && same > 0.5) { if (first) best = min(best, step * 0.5); return; }      // side by side on the same way: they draw apart, see go()
      if (left > 5 && same > 0.5 && first && road && long(e)) { if (e.speed > 0.05) best = 0; else queue = true; }
      else if (left > 5 && e.speed > 0.05 && same > 0.5 && first) best = min(best, step * 0.5);
      else if (way < 400 && w.act === 'go' && e.want.act !== 'charge' && M.len(e.want.x - goal.x, e.want.y - goal.y) < 15 && (left < way || left === way && e.index < u.index)) best = 0;     // two sent to one place: the nearer has it
      else { pass = true; if (e.form !== 'battery') guns = false; }
      return;
    }
    if (ahead < 0 && !(long(e) && e.trail)) { if (open) { pass = true; if (e.form !== 'battery') guns = false; } return; }
    if (left > 5 && same > 0.5 && !(e.form === 'battery')) {     // going the same way: follow, and wait behind him if he is held up
      if (e.speed > 0.05) { best = min(best, e.speed * battle.dt); return; }
      if (road && long(e)) queue = true; else wait = true; return;
    }
    if (e.speed > 0.05) { if (long(e)) queue = true; else wait = true; return; }                 // crossing my way
    if (!road && way < 400 && touch(goal.x, goal.y, M.cos(w.facing ?? u.facing), M.sin(w.facing ?? u.facing), u.front * 0.8, u.depth, 5, e, 0)) { best = 0; return; }   // he stands where I want to be
    pass = true; if (e.form !== 'battery') guns = false;
  };
  for (const e of scan(battle, u.x, u.y, 260, -1)) if (!(long(e) && e.trail)) look(e);
  for (const e of columns) if (abs(e.x - u.x) < 1500 && abs(e.y - u.y) < 1500) look(e);
  if (wait || queue) { m.wait += battle.dt; if (m.wait < (queue ? W.queue : W.wait)) return 0; pass = true; guns = false; } else if (!pass) m.wait = max(0, m.wait - battle.dt);
  if (best <= 0) return 0;
  m.soft = pass && guns;                                          // past the pieces of a battery a few files fall out and come up again
  return pass ? -min(best, step * (m.soft ? W.throughGuns : u.form === 'line' ? W.throughLine : W.through)) : best;
};

const PLAIN = { bank: () => null, slope: () => 0, rough: () => 0.0005, gallop: () => true, bridge: () => null, onRoad: () => false };   // for a ground that has not these, such as the stand-in
WAR.module('move', {
  init(battle) { for (const k of Object.keys(PLAIN)) if (!battle.ground[k]) battle.ground[k] = PLAIN[k]; },
  step(battle) {
    battle.live.forEach((u, i) => { X[i] = u.x; Y[i] = u.y; });
    walls(battle);
    for (const u of battle.live) begin(battle, u);
    const columns = battle.live.filter(u => long(u) && u.trail && u.state !== 'routing');
    for (const u of battle.live) go(battle, u, columns);
    for (const u of battle.live) trail(u, u.to ? u.to.x : u.x, u.to ? u.to.y : u.y);
  },
});

// Hours of arrival for bodies coming up one road, head first: data.units in marching order, sets `arrives` and `form` of each. For battle data.
// { t: when the head reaches the field, x, y, facing, stretch }. A division of 8,000 with its guns takes about an hour to pass, blind/13 2.
WAR.arrivals = (units, { t, x, y, facing, stretch = WAR.values.way.stretch }) => {
  const P = WAR.values.pace, slow = units.reduce((v, u) => min(v, (u.arm === 'horse' ? P.horse : u.arm === 'guns' ? P.guns : P.foot).march), 1e9) * P.road / 60; let at = t;
  for (const u of units) {
    const body = { ...u, ranks: u.ranks, men: u.men, guns: u.guns || 0 }, form = u.arm === 'guns' ? 'limbered' : 'march';
    u.form = form; u.arrives = { t: at, x, y, facing }; u.x = x; u.y = y; u.facing = facing;
    at += (WAR.shape(body, 'march').depth * stretch + WAR.values.way.gap) / slow;
  }
  return at;                                                     // when the tail is in
};
})();
