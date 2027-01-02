// Colonels and the generals above them, from corps to brigade. Registers `colonel` and `deputy`.
// A colonel looks at his own unit and what it sees, and decides what a colonel decided: pace, column, line or square, when to fire, when to charge,
// when to lie down, when to go back. He judges an enemy by what an eye can judge: form, numbers, wavering, where he is going.
// A deputy turns a task (SPEC 4) into places for his men: who is in front, what stands behind, where the guns go; he relieves a spent line, spends
// his own reserve, asks for help, and tells his general. How much he keeps back and how soon he acts comes from his profile.
(() => {
const V = WAR.values, M = WAR.math, { min, max, abs, floor, round } = Math, clamp = M.clamp;
const around = [], friends = [];
const mind = u => u.mind.colonel || (u.mind.colonel = { square: -1e9, fire: 0, foe: null, charge: 0, lost: 0, back: null });
const fights = u => WAR.isSteady(u) && u.form !== 'crowd';
const along = (u, e) => { const dx = e.x - u.x, dy = e.y - u.y, d = M.len(dx, dy) || 1; return (dx * u.fx + dy * u.fy) / d; };
const comes = (e, u) => e.speed > V.colonel.trots && along(e, u) > 0.75;                            // he is moving, and towards us
const SAFE = { village: 1, wood: 1, works: 1, marsh: 1, water: 1 }, COLUMN = { column: 1, mass: 1, march: 1 };
const looksWeak = e => e.state === 'shaken' || e.disorder > 0.5 || e.men < e.start * 0.55;   // an eye sees wavering, disorder, thin ranks
const ok = u => u && WAR.isSteady(u);
const tired = u => WAR.isSpent && WAR.isSpent(u);

// what one colonel sees that matters to him, gathered in one pass; the object is used again for the next
const S = { foe: null, d: 0, horse: null, dh: 0, riders: 0, dr: 0, front: null, df: 0, weak: null, dw: 0, foes: 0 };
const survey = (battle, u) => {
  S.foe = S.horse = S.front = S.weak = null; S.d = S.dh = S.df = S.dw = 1e9; S.foes = S.riders = 0; S.dr = 1e9;
  const C = V.colonel; let best = 1e9;
  for (const e of u.sees) {
    if (WAR.isOut(e)) continue;
    const dx = e.x - u.x, dy = e.y - u.y; let d = M.len(dx, dy);
    if (e.state === 'routing' || e.state === 'rallying') { if (d < S.dw) { S.weak = e; S.dw = d; } continue; }
    if (e.arm === 'horse') {
      if (u.arm === 'foot' && e.form !== 'crowd') { if (d < C.massFrom) S.riders += e.men; if (d < S.dr) S.dr = d; }
      if (d < (u.form === 'square' ? C.squareStay : C.squareNear) && along(e, u) > 0.5 || d < C.squareAt / min(1, V.grade[u.grade].drill) && comes(e, u)) { if (d < S.dh) { S.horse = e; S.dh = d; } }
      if (d < S.d && u.arm !== 'foot') { S.foe = e; S.d = d; }
      continue;
    }
    if (e.arm === 'foot' && d < 350) S.foes += e.men;
    if (d < S.d) { S.foe = e; S.d = d; }
    const near = e.arm === 'guns' && u.arm === 'foot' && e.form === 'battery' ? d * C.gunsFirst : d;      // a battery hurts more than a battalion: him first, if it is much the same way
    if (near < best && along(u, e) > 0.35) { S.front = e; S.df = d; best = near; }
  }
};
// a formed friend standing in the way between us and (x, y), nearer than `far`
const masked = (battle, u, x, y, far) => {
  const dx = x - u.x, dy = y - u.y, d = M.len(dx, dy); if (d < 20) return null;
  const ax = dx / d, ay = dy / d, reach = min(far, d);
  for (const f of battle.near(u.x + ax * reach / 2, u.y + ay * reach / 2, reach / 2 + 60, u.side, around)) {
    if (f === u || !WAR.isSteady(f) || f.arm === 'horse' && f.speed > 1) continue;
    const fx = f.x - u.x, fy = f.y - u.y, a = fx * ax + fy * ay; if (a < 15 || a > reach) continue;
    if (abs(fy * ax - fx * ay) < (f.front + min(u.front, 80)) / 2 - 15) return f;
  }
  return null;
};
// men of ours on foot, in order, close enough to go in with us
const beside = (battle, u) => { let n = 0; for (const f of battle.near(u.x, u.y, 300, u.side, around)) if (f.arm === 'foot' && fights(f)) n += f.men; return n; };
const alone_ = (u, far) => { for (const e of u.sees) if (e.arm === 'foot' && WAR.isSteady(e) && M.dist(u, e) < far) return false; return true; };      // no enemy battalion in order so near
const fit1 = u => u.state === 'steady' && u.rounds > 5;
// a friend is at him already: a free place beside that friend, on the nearer side first, from where one fires at the same enemy's corner
const beyond = (battle, u, friend, foe, close) => {
  const dx = foe.x - friend.x, dy = foe.y - friend.y, d = M.len(dx, dy) || 1, ax = dx / d, ay = dy / d, side = (u.x - friend.x) * ay - (u.y - friend.y) * ax >= 0 ? 1 : -1;
  for (const k of [side, -side]) {
    const off = (friend.front / 2 + WAR.shape(u, 'line').front / 2 + V.space.interval) * k, x = friend.x + ay * off + ax * (d - min(d, close)), y = friend.y - ax * off + ay * (d - min(d, close));
    let free = true; for (const f of battle.near(x, y, 110, u.side, friends)) if (f !== u && f.arm !== 'horse' && WAR.isSteady(f) && M.len(f.x - x, f.y - y) < f.front / 2 + 40) { free = false; break; }
    if (free && battle.ground.pace(x, y, 'foot', 'line', ax, ay) > 0) return { x, y };
  }
  return null;
};
// who will give way if we run at him with the bayonet? By eye: numbers, order, wavering, the side he shows us. 0..1, more than half = he
const oddsSeen = (battle, u, e) => {
  let a = 0, b = 0; for (const f of battle.near(e.x, e.y, V.assault.round, u.side, around)) if (f.arm === 'foot' && fights(f)) a += f.men * (f.state === 'shaken' ? 0.6 : 1);
  for (const o of u.sees) if (o.arm === 'foot' && WAR.isSteady(o) && M.dist(o, e) < V.assault.round) b += o.men * (looksWeak(o) ? 0.6 : 1);
  return clamp(Math.sqrt(max(a, u.men) / max(1, b)), 1 / V.assault.odds, V.assault.odds);
};
const hope = (battle, u, e, walls) => {
  const A = V.assault, dx = u.x - e.x, dy = u.y - e.y, q = M.len(dx, dy) || 1, turned = clamp(0.5 - (dx * e.fx + dy * e.fy) / q), ready = e.form === 'line' && !e.was;
  const mine = Math.sqrt(u.men) * V.grade[u.grade].nerve * (1 - u.disorder * V.assault.loose) * (u.state === 'shaken' ? 0.35 : 0.9) * (1 + 2 * turned) * oddsSeen(battle, u, e);
  const his = Math.sqrt(e.men) * clamp(1 - 2 * (1 - e.men / e.start), 0.35, 1) * (1 - e.disorder * V.assault.loose) * (looksWeak(e) ? 0.35 : 0.9) * A.stands * (walls ? A.cover : 1) * (ready && turned < 0.3 ? A.loaded : 1) * (ready || e.form === 'square' ? 1 : A.surprised);
  // what he knows of his own men's support and flanks, and what he sees behind and beside the other
  let backed = 0, sides = 0; for (const o of u.sees) { if (o === e || o.arm !== 'foot' || !WAR.isSteady(o) || M.dist(o, e) > V.morale.support) continue; const a = (o.x - e.x) * e.fx + (o.y - e.y) * e.fy; if (a < -40) backed = 1; else if (abs(a) < 120) sides++; }
  const own = u.mind.morale ? u.mind.morale.help : 1, other = 1 + V.morale.behind * backed + (sides > 1 ? V.morale.beside : 0) - (turned > 0.4 ? V.morale.turned : 0);
  const p = mine * Math.sqrt(own), q1 = his * Math.sqrt(other); return p / (p + q1);
};
// the nearest enemy in the way of a battalion that goes straight to its goal: he stands in the strip it marches over
const P = { foe: null, d: 0 };
const inWay = (u, ax, ay, far) => {
  P.foe = null; P.d = far;
  for (const e of u.sees) {
    if (!WAR.isSteady(e) || e.arm === 'horse') continue;
    const dx = e.x - u.x, dy = e.y - u.y, a = dx * ax + dy * ay; if (a < 10 || a >= P.d) continue;
    if (abs(dx * ay - dy * ax) < u.front / 2 + e.front / 4 + 10) { P.d = a; P.foe = e; }
  }
  return P.foe;
};
const want = (u, x, y, facing, form, pace, act, target = null) => { const w = u.want; w.x = x; w.y = y; w.facing = facing; w.form = form; w.pace = pace; w.act = act; w.target = target; };
const to = (u, e) => M.atan2(e.y - u.y, e.x - u.x);

// horse of ours near enough to answer theirs
const rides = (battle, u) => { let n = 0; for (const f of battle.near(u.x, u.y, V.colonel.massOwn, u.side, around)) if (f.arm === 'horse' && WAR.isSteady(f)) n += f.men; return n > S.riders * V.colonel.massShare; };
// ---------- foot ----------
const LIGHT = { light: 1, rifle: 1, jager: 1 };
const foot = (battle, u, d, m) => {
  // his general has ordered squares: while horse is about the battalion marches, stands and fights in square, and halts only when they really come
  const C = V.colonel, squares = d.squares && !SAFE[battle.ground.cover(u.x, u.y)] && (S.riders > C.massIf * u.men || S.dr < C.squareSees);
  if (!squares) { battalion(battle, u, d, m); return; }
  const halt = S.horse && (S.dh < C.squareHalt || S.dh < C.squareAt && S.horse.speed > C.trots); u.screen = 0; u.lying = false;
  if (halt) { want(u, u.x, u.y, u.facing, 'square', 'march', 'square'); return; }
  S.horse = null; S.riders = 0; m.square = -1e9; battalion(battle, u, d, m); u.screen = 0; u.lying = false; u.want.form = 'square';
};
const battalion = (battle, u, d, m) => {
  const C = V.colonel, now = battle.now, way = M.len(d.x - u.x, d.y - u.y), closed = SAFE[battle.ground.cover(u.x, u.y)];
  // enemy horse about and none of ours near: foot that is not yet at grips stands in close column, from which a square is made at once. That is what horse
  // beside foot is for: it keeps the enemy out of line until it is late
  const massed = !closed && S.riders > C.massIf * u.men && S.df > (S.dr < C.massClose ? C.massTo : C.deployAt) && !rides(battle, u);
  const attack = d.do === 'attack' || d.do === 'pursue', away = d.do === 'withdraw', line1 = d.line === 1 || !d.line, raw = V.grade[u.grade].drill;
  const openAt = C.fireAt[u.grade];
  u.lying = false;
  // guns before him and nobody to guard them, no horse about: the whole battalion goes at them in open order. Balls and canister find little in it, and there is nobody who could make it pay for that
  const loose = attack && line1 && u.state === 'steady' && raw >= C.looseDrill && S.foe && S.foe.arm === 'guns' && S.d < C.openGuns && !S.foes && S.dr > C.looseHorse && alone_(u, C.looseFoot);
  // horse: square if there is time for it, else stand as we are and fire. Houses, woods and works need no square
  if (S.horse && !closed) {
    const time = S.dh / 5, needs = V.form.square / raw * C.squareHaste;                    // 5 m/s: between trot and gallop
    const guard = S.front && S.df < 150 && S.front.arm === 'foot' && S.dh > 250;           // foot at pistol shot is the nearer danger
    if (!guard && (u.form === 'square' || time > needs)) { m.square = now; }
    else if (u.form !== 'square') { u.screen = 0; want(u, u.x, u.y, S.dh < 150 && u.form !== 'line' ? u.facing : S.front ? to(u, S.front) : to(u, S.horse), u.form === 'march' ? 'column' : u.form, 'march', 'fire'); return; }
  }
  if (now - m.square < C.squareKeep && !closed) { u.screen = 0; want(u, u.x, u.y, u.facing, 'square', 'march', 'square'); return; }
  let foe = S.front && (S.df < S.d * 2 || S.df < 150) ? S.front : S.d < (attack ? 250 : 150) ? S.foe : S.front, df = foe === S.front ? S.df : S.d;
  // a battalion of an attacking line goes straight on, with its neighbours, and fights what stands in its way; it does not run together with them at the nearest gun
  let ax = 0, ay = 0, straight = false;
  if (attack && line1 && way > 60) { ax = (d.x - u.x) / way; ay = (d.y - u.y) / way; if (inWay(u, ax, ay, 900)) { foe = P.foe; df = P.d; straight = true; } else if (S.df > 150) { foe = null; df = 1e9; } }
  // skirmishers out while an enemy is near; more of them from light troops
  u.screen = !away && u.state === 'steady' && S.d < C.screenFrom && u.men > 150 ? (LIGHT[u.type] || u.rifles > 0.5 ? C.screenLight : C.screen) * (line1 ? 1 : 0) : 0;
  if (away) {
    if (foe && df < 120 && u.state === 'steady' && u.rounds > 2) { want(u, u.x, u.y, to(u, foe), 'line', 'march', 'fire'); return; }   // face about and fire, then on
    want(u, d.x, d.y, way < 30 ? d.facing : to(u, d), 'column', S.d < 400 ? 'quick' : 'march', 'go'); return;
  }
  // spent or without cartridges and not under the enemy's hand: wait for the relief that his general sends, do not go forward
  const empty = u.rounds < 1;
  if (line1 && foe && df < C.deployAt) {
    // the fight
    const walls = SAFE[battle.ground.cover(foe.x, foe.y)], close = min(openAt, V.musket.good);
    const at0 = to(u, foe), ahead = straight ? M.atan2(ay, ax) : at0, fx = straight && abs(M.turn(ahead, at0)) < 0.5 ? ahead : at0;
    if (foe !== m.foe) { m.foe = foe; m.fire = now; }
    const friend = masked(battle, u, foe.x, foe.y, df);
    if (friend) {                                                                          // somebody is before us: close up behind him, ready to go in
      m.fire = now; const q = M.dist(u, friend), stay = q < C.behind || d.garrison;
      if (attack && fit1(u)) { const p = beyond(battle, u, friend, foe, close); if (p) { want(u, p.x, p.y, M.atan2(foe.y - p.y, foe.x - p.x), M.len(p.x - u.x, p.y - u.y) > 60 ? 'column' : 'line', 'march', 'go'); return; } }
      want(u, stay ? u.x : d.x, stay ? u.y : d.y, fx, stay ? 'column' : u.form, 'march', stay ? 'hold' : 'go'); return;
    }
    const again = now > m.charge, mine = beside(battle, u), strong = mine > S.foes * C.chargeOdds;
    const ready = u.state === 'steady' && u.disorder < 0.5 && again && !u.was;
    const shot = now - u.firedAt < 60 ? now - m.fire : 0;
    // the charge: into wavering men, into guns, or after the fire has had its time and we are the more; among houses only so
    const weak = looksWeak(foe) && along(foe, u) > -0.5, guns = foe.arm === 'guns';
    const on = m.lost && u.want.act === 'charge' && u.want.target === foe.id;               // once begun it goes on, though nobody fires now
    const go = on || (attack ? weak || guns && (shot > C.gunsAfter || df < C.gunsRush && !S.foes) || strong && (walls && shot > C.stormAfter || (shot > C.chargeAfter || empty) && hope(battle, u, foe, walls) > C.chargeLeast) || !guns && shot >= C.volleyFirst && hope(battle, u, foe, walls) > C.chargeHope
      : (weak || !guns && shot >= C.volleyFirst && hope(battle, u, foe, walls) > C.counterHope) && df < C.counterFrom && M.len(foe.x - d.x, foe.y - d.y) < 200 && (!d.garrison || battle.ground.strong(foe.x, foe.y)));      // a garrison drives out who has got in, and does not run out after him
    if (ready && go && df < V.assault.from * 1.2 && !(u.mind.move && now - (u.mind.move.walled ?? -1e9) < 120)) {
      m.lost = m.lost || now; if (now - m.lost < C.chargeFor) { want(u, foe.x, foe.y, fx, u.form === 'line' || u.form === 'open' && loose || df < 60 ? u.form : 'column', 'charge', 'charge', foe.id); return; }
      m.charge = now + C.chargeAgain; m.lost = 0;
    } else if (m.lost) { m.charge = now + C.chargeAgain; m.lost = 0; m.fire = now; }
    if (attack) {
      const stop = now - (u.mind.move ? u.mind.move.walled ?? -1e9 : -1e9) < 60 ? df : walls ? min(close, 70) : close;      // before a wall he cannot climb he stands and fires at the loopholes
      if (df > stop && u.state === 'steady' && !(u.was && df < 200)) {                     // forward; in line from deployAt on
        const shape = loose ? 'open' : walls ? 'column' : 'line', pace = guns && !S.foes ? 'quick' : 'march';                            // under their shot every minute costs men, and no musket waits before them
        if (straight) { want(u, u.x + ax * (df - stop + 2), u.y + ay * (df - stop + 2), ahead, shape, pace, 'go'); return; }
        const q = max(1, df), go1 = df - stop + 2; want(u, u.x + (foe.x - u.x) / q * go1, u.y + (foe.y - u.y) / q * go1, fx, shape, pace, 'go'); return;
      }
      want(u, u.x, u.y, fx, loose ? 'open' : 'line', 'march', 'fire', guns ? foe.id : null); return;
    }
    if (massed && !attack) { want(u, u.x, u.y, fx, 'mass', 'march', 'hold'); return; }        // their horse is as near as their foot: he dares not deploy yet
    // holding: stay on the spot given, turn to him, hold the first volley
    const off = way > 40 && df > 180;
    want(u, off ? d.x : u.x, off ? d.y : u.y, df < 250 || abs(M.turn(d.facing, fx)) < 0.6 ? fx : d.facing, 'line', 'march', df < openAt * 1.1 ? 'fire' : 'hold'); return;
  }
  m.foe = null; m.lost = 0;
  if (attack && line1 && S.weak && S.dw < 150 && d.do === 'pursue' && u.state === 'steady') { want(u, S.weak.x, S.weak.y, to(u, S.weak), 'column', 'quick', 'go'); return; }
  // no enemy at hand: go to the place, or stand in it. Near it, with friends on the spot, he takes the ground beside them
  const beside1 = way > 25 && way < 90 && u.mind.move && now - (u.mind.move.crowded ?? -1e9) < 300 && !d.garrison;
  if (way > 25 && !beside1) {
    const friend = way > 60 ? masked(battle, u, d.x, d.y, 90) : null;
    const near = S.d < C.deployAt + 150 && line1, form = loose ? 'open' : massed && way < C.formAt && !(d.formed && S.d < C.formedFrom) ? 'mass' : way < C.formAt && line1 || near || d.formed && S.d < C.formedFrom ? 'line' : way > C.roadAt && S.d > 1200 && S.dr > C.roadHorse ? 'march' : 'column';
    if (friend && friend.speed < 0.3 && way > 120 && friend.side === u.side && S.d < 600) { want(u, u.x, u.y, d.facing, 'column', 'march', 'hold'); return; }
    want(u, d.x, d.y, way > 60 ? to(u, d) : d.facing, form, attack && (S.d < 200 || S.foe && S.foe.arm === 'guns' && S.d < C.openGuns) ? 'quick' : 'march', 'go'); return;
  }
  // standing: under guns with nobody near to close with, lie down if they know how
  if (u.blow.gun > 0) m.back = now;
  u.lying = m.back !== null && now - m.back < 180 && S.d > 350 && u.speed < 0.1 && (raw >= C.liesDown && u.form === 'line' || d.down && raw >= C.liesToo && S.dr > C.squareAt);
  want(u, beside1 ? u.x : d.x, beside1 ? u.y : d.y, d.facing, massed ? 'mass' : line1 ? 'line' : 'column', 'march', 'hold');
};

// ---------- guns ----------
// silent with the enemy before him: the captain rides round his battery for a place from which it can see one and no friend stands before it, the nearest first
const sights = (battle, u, foe) => {
  const G = battle.ground, a = to(u, foe);
  for (const r of [70, 130, 200]) for (const k of [0, 1, -1, 2, -2, 3, -3, 4]) {
    const b = a + k * M.PI / 4, x = u.x + M.cos(b) * r, y = u.y + M.sin(b) * r, q = M.len(foe.x - x, foe.y - y);
    if (q < V.colonel.gunsFlee * 1.3 || G.pace(x, y, 'guns', 'limbered', M.cos(b), M.sin(b)) < 0.3 || !G.sees(x, y, 2, foe.x, foe.y, 1.7)) continue;
    let free = true; const ax = (foe.x - x) / q, ay = (foe.y - y) / q;
    for (const f of battle.near(x, y, 400, u.side, around)) { if (f === u || !WAR.isSteady(f)) continue; const w = (f.x - x) * ax + (f.y - y) * ay, c = abs((f.x - x) * ay - (f.y - y) * ax); if (M.len(f.x - x, f.y - y) < 60 || w > 0 && w < q && c < (f.front + u.front) / 2) { free = false; break; } }
    if (free) return { x, y };
  }
  return null;
};
const guns = (battle, u, d, m) => {
  const C = V.colonel, now = battle.now, away = d.do === 'withdraw', over = u.mind.fire && u.mind.fire.over; let way = M.len(d.x - u.x, d.y - u.y);
  if (over) { want(u, u.x, u.y, u.facing, 'battery', 'march', 'hold'); return; }
  const foe = S.foe, set = u.form === 'battery' && !u.was;
  if (u.rounds < 1) { want(u, d.x - M.cos(d.facing) * 300, d.y - M.sin(d.facing) * 300, d.facing, 'limbered', 'march', 'rest'); return; }
  // nobody of ours near, the enemy's foot or horse is: a battery does not wait for it, it goes back to its own foot and works from there
  if (m.home) {
    const f = battle.byId.get(m.home.id), x = f && ok(f) ? f.x - f.fx * 60 : m.home.x, y = f && ok(f) ? f.y - f.fy * 60 : m.home.y, q = M.len(x - u.x, y - u.y);
    if (d.own && (d.x !== m.home.dx || d.y !== m.home.dy)) m.home.till = 0;                                          // a new order from the chief himself
    else if (now > m.home.till && !away && M.len(m.home.ex - d.x, m.home.ey - d.y) < C.gunsAlone[1] && !battle.near(d.x, d.y, C.gunsAlone[0], u.side, around).some(f => f.arm !== 'guns' && fights(f))) m.home.till = now + C.gunsStay / 2;
    if (now > m.home.till || away) m.home = null;
    else if (q > C.gunsHome && !m.home.in) { want(u, x, y, m.home.facing, 'limbered', u.type === 'horse' ? 'trot' : 'march', 'go'); return; }
    else { m.home.in = true; d = { ...d, x: u.x, y: u.y, own: false, push: false }; way = 0; }
  } else if (!away && foe && WAR.due(battle, u.index, 30)) {
    let e = null, q = C.gunsAlone[1]; for (const o of u.sees) if (o.arm !== 'guns' && WAR.isSteady(o)) { const w = M.dist(u, o); if (w < q) { q = w; e = o; } }
    if (e && q > C.gunsFlee && !battle.near(u.x, u.y, C.gunsAlone[0], u.side, around).some(f => f.arm !== 'guns' && fights(f))) {
      let f = null, far = C.gunsAlone[2]; for (const o of battle.near(u.x, u.y, far, u.side, around)) if (o.arm === 'foot' && fights(o)) { const w = M.dist(u, o); if (w < far && M.dist(o, e) > q * 0.7) { far = w; f = o; } }
      if (f || q < C.gunsAlone[1] * 0.7) { m.home = { id: f && f.id, x: u.x + (u.x - e.x) / q * 500, y: u.y + (u.y - e.y) / q * 500, facing: to(u, e), till: now + C.gunsStay, in: false, dx: d.x, dy: d.y, ex: e.x, ey: e.y }; m.back = now; return; }
    }
  }
  // in danger of being taken with nobody beside them: off in time, or canister to the last
  const close = foe && foe.arm !== 'guns' && S.d < C.gunsFlee || S.horse && S.dh < 400;
  if (close && !away) {
    let help = 0; for (const f of battle.near(u.x, u.y, 220, u.side, around)) if (f !== u && f.arm === 'foot' && fights(f)) help += f.men;
    const e = S.horse && S.dh < S.d ? S.horse : foe, q = M.dist(u, e), time = (q - 60) / (e.arm === 'horse' ? 5 : 1.2);
    if (!help && time > V.form.limbered / V.grade[u.grade].drill && !set) { want(u, u.x + (u.x - e.x) / q * 500, u.y + (u.y - e.y) / q * 500, to(e, u), 'limbered', 'trot', 'go'); return; }
    want(u, u.x, u.y, to(u, e), 'battery', 'march', 'fire', e.id); return;
  }
  if (away) { want(u, d.x, d.y, way < 40 ? d.facing : to(u, d), way < 40 ? 'battery' : 'limbered', S.d < 600 && u.type === 'horse' ? 'trot' : 'march', 'go'); return; }
  const range = d.do === 'attack' ? min(C.openGuns, d.range || C.attackGuns) : C.openGuns;
  // stay in action while there is something to hit; move up only when the work here is done or the general has moved the place well forward
  const works = foe && S.d < (set ? C.openGuns * 1.15 : range) && u.sees.length;
  const shooting = now - u.firedAt < 120, blocked = set && foe && S.d < range && now - u.stateSince > 120 && now - max(u.firedAt, m.fire) > 240;
  // the chief has named this very battery its ground: it goes there before it opens fire
  if (d.own && d.do !== 'attack' && way > 40 && m.named !== d) { if (!(foe && S.d < C.gunsFlee * 1.3)) { want(u, d.x, d.y, to(u, d), 'limbered', u.type === 'horse' ? 'trot' : 'march', 'go'); return; } m.named = d; }
  if (d.push && m.went !== d.moved) {                                                      // his general wants him nearer: limber up and go, unless he would be alone there
    if (way < 40 || foe && S.d < C.gunsFlee * 1.3 || now - d.moved > 900) m.went = d.moved;
    else { want(u, d.x, d.y, to(u, d), 'limbered', u.type === 'horse' ? 'trot' : 'march', 'go'); return; }
  }
  if (set && shooting && way > 40 && !(d.moved > m.back)) { want(u, u.x, u.y, foe ? to(u, foe) : u.facing, 'battery', 'march', 'fire'); return; }
  if (works && !blocked && (way < 400 || S.d < range) && !masked(battle, u, foe.x, foe.y, min(S.d, 300))) {
    if (!set) m.fire = now; m.back = now; want(u, u.x, u.y, abs(M.turn(u.facing, to(u, foe))) > 0.35 || !set ? to(u, foe) : u.facing, 'battery', 'march', 'fire'); return;
  }
  if (blocked) { m.fire = now; const p = sights(battle, u, foe); if (p) { d.x = p.x; d.y = p.y; d.facing = M.atan2(foe.y - p.y, foe.x - p.x); way = M.len(p.x - u.x, p.y - u.y); } }
  want(u, d.x, d.y, way < 40 ? d.facing : to(u, d), way < 40 ? 'battery' : 'limbered', u.type === 'horse' && way > 200 ? 'trot' : 'march', way < 40 ? 'fire' : 'go');
};

// ---------- horse ----------
// where the horsemen are needed: how good a mark e is for us now; 0 = leave it alone
const mark = (battle, u, e, d) => {
  const C = V.colonel, H = battle.mods.horse, reserve = d.role === 'reserve' || d.line === 3, q = M.dist(u, e);
  let good;
  if (H.hopeful) good = H.hopeful(battle, u, e);
  else good = e.state === 'routing' ? 1 : e.form === 'square' ? 0.05 : e.state === 'shaken' ? 0.8 : e.arm === 'horse' ? 0.5 * u.men / (e.men + 1) + 0.1 : along(e, u) < 0 ? 0.8 : COLUMN[e.form] || e.was ? 0.5 : 0.2;
  if (e.form === 'square' && e.state !== 'shaken') return 0;
  const least = (d.do === 'attack' || d.do === 'pursue' ? C.chargeIf - 0.1 : C.chargeIf) + (reserve ? 0.1 : 0);
  if (good < least) return 0;
  let value = good * (e.arm === 'guns' ? 1.3 : e.state === 'routing' ? (d.do === 'pursue' ? 1.2 : 0.7) : 1) * (1 - q / (C.chargeSee * 2));
  if (e.arm === 'horse' && comes(e, u)) value *= 1.4;                                      // never wait for it at the halt, blind/11 5
  return value;
};
const horse = (battle, u, d, m) => {
  const C = V.colonel, now = battle.now, H = battle.mods.horse;
  if (H.busy && H.busy(u) || (u.mind.tired || 0) > now) { u.screen = 0; return; }
  const way = M.len(d.x - u.x, d.y - u.y), away = d.do === 'withdraw', can = u.wind > C.windFor && u.disorder < 0.4 && u.state === 'steady' && now > m.charge;
  if (u.want.act === 'charge' && u.want.target && can && now - m.lost < 90) {              // once started, ride it home unless he has formed square
    const e = battle.byId.get(u.want.target);
    if (e && !WAR.isOut(e) && e.form !== 'square' && u.sees.includes(e) && M.dist(u, e) < C.chargeSee) { charge(u, e); return; }
    m.charge = now + 60;
  }
  if (can && u.sees.length) {
    let best = null, value = 0.12;
    for (const e of u.sees) {
      if (WAR.isOut(e)) continue;
      const q = M.dist(u, e), seen = away ? 200 : d.do === 'pursue' ? C.chargeSee * 1.5 : C.chargeSee; if (q > seen) continue;
      if (e.state === 'routing' && d.do !== 'pursue' && M.len(e.x - d.x, e.y - d.y) > 900) continue;   // not away from the post after runaways
      const v = mark(battle, u, e, d); if (v > value) { value = v; best = e; }
    }
    if (best && best.arm === 'foot' && best.state !== 'routing') {                         // one regiment in hand for each that goes in; and not into friends already among them
      let going = 0; for (const f of battle.near(u.x, u.y, 400, u.side, around)) if (f !== u && f.arm === 'horse' && f.want.act === 'charge' && f.want.target === best.id) going++;
      if (going > 1) best = null;
    }
    if (best && masked(battle, u, best.x, best.y, M.dist(u, best) - 20)) best = null;      // never through our own ranks
    if (best) { m.lost = now; charge(u, best); return; }
  }
  // keep out of musket and canister range of men who stand firm
  const e = S.foe, risk = e && e.arm !== 'horse' && S.d < (e.arm === 'guns' ? C.horseFromGuns : C.horseFromFoot) && way < 250 && !away;
  if (m.keep && (S.d > (e && e.arm === 'guns' ? C.horseFromGuns : C.horseFromFoot) + 150 || M.len(d.x - m.keep.x, d.y - m.keep.y) > 60 || away)) m.keep = null;
  if (m.keep && !risk) { want(u, u.x, u.y, e ? to(u, e) : d.facing, 'line', 'march', u.wind < 0.7 ? 'rest' : 'hold'); return; }      // he stays where he is out of reach, and does not ride up and down
  if (risk) { m.keep = { x: d.x, y: d.y }; const q = S.d || 1, back = (e.arm === 'guns' ? C.horseFromGuns : C.horseFromFoot) - S.d + 40;
    want(u, u.x - (e.x - u.x) / q * back, u.y - (e.y - u.y) / q * back, to(u, e), 'line', 'trot', 'go'); return; }
  const ahead = d.do !== 'withdraw' && way > 60 ? masked(battle, u, d.x, d.y, 80) : null;
  if (ahead && ahead.speed < 0.3 && way > 150 && S.d < 800) { want(u, u.x, u.y, d.facing, 'line', 'march', 'hold'); return; }
  want(u, d.x, d.y, way > 60 ? to(u, d) : d.facing, way > 400 ? 'column' : 'line', way > 300 && u.wind > 0.5 ? 'trot' : 'march', way < 40 ? u.wind < 0.7 ? 'rest' : 'hold' : 'go');
};
const charge = (u, e) => { const q = M.dist(u, e); want(u, e.x, e.y, to(u, e), 'line', q < V.horse.fullFrom ? 'charge' : q < V.horse.gallopFrom + 60 ? 'gallop' : 'trot', 'charge', e.id); };

WAR.module('colonel', { step(battle) {
  const every = V.core.thinkEvery, hands = { foot, guns, horse };
  for (const u of battle.live) {
    if (!WAR.isSteady(u)) { u.screen = 0; u.lying = false; continue; }
    // a good colonel sees it sooner: every 8 s instead of 10 or 15; in a charge or among the enemy, every step
    if (u.want.act !== 'charge' && !WAR.due(battle, u.index, every / V.grade[u.grade].drill)) continue;
    survey(battle, u);
    const m = mind(u); if (!u.duty && m.post && M.len(m.post.x - u.x, m.post.y - u.y) > 20) { m.post.x = u.x; m.post.y = u.y; }      // pushed aside by friends: no reason to push back
    const d = u.duty || (m.post ||= { do: 'hold', x: u.x, y: u.y, facing: u.facing, line: u.form === 'line' ? 1 : 2 });
    hands[u.arm](battle, u, d, m);
    // once in line near the enemy he stays in line: a change of form takes minutes in which nobody can fire
    if (u.arm === 'foot' && u.form === 'line' && u.want.form === 'column' && u.want.act !== 'charge' && S.d < V.colonel.keepLine && d.do !== 'withdraw' && (d.line === 1 || !d.line) && !SAFE[battle.ground.cover(u.x, u.y)]) u.want.form = 'line';
  }
} });

// ========================================================= deputies =========================================================
const profileOf = (battle, c) => WAR.profile(c.profile || (battle.sides[c.side].chief === c.id ? battle.sides[c.side].profile : null), battle.data.year);
const memo = c => c.mind.deputy || (c.mind.deputy = { task: null, front: [], second: [], wings: [], kept: [], guns: [], horse: [], phase: '', since: 0, f: 0, spent: new Map(), asked: -1e9, told: {}, saved: null, step: 0 });
const spentUnit = (u, now = 1e9) => !ok(u) || u.state === 'shaken' && now - u.stateSince > V.deputy.shaken || u.arm !== 'horse' && u.rounds < V.deputy.rounds * (u.arm === 'guns' ? 0.5 : 1) || tired(u) || u.men < u.start * V.deputy.spent;
const fit = u => ok(u) && u.state === 'steady' && !(u.arm === 'foot' && u.rounds < V.deputy.fresh) && !tired(u) && u.men > u.start * 0.6;
const widthOf = u => WAR.shape(u, u.arm === 'guns' ? 'battery' : 'line').front + V.space.interval;
const lists = (battle, c) => { const out = []; for (const id of c.units) { const u = battle.byId.get(id); if (!WAR.isOut(u) && !(u.duty && u.duty.own)) out.push(u); } return out; };
// share of a command still fit to fight, by men of the morning
const strength = (battle, c) => { let a = 0, b = 0; for (const u of WAR.under(battle, c)) { if (u.state === 'away' || u.arm === 'guns') continue; b += u.start; if (ok(u) && !spentUnit(u)) a += u.men; } return b ? a / b : 0; };
const isHorse = (battle, c) => { let h = 0, n = 0; for (const u of WAR.under(battle, c)) { if (u.arm === 'guns') continue; n += u.start; if (u.arm === 'horse') h += u.start; } return h > n * 0.6; };
// enemies his own men see within r of a place: men in order, and where their middle is
const E = { men: 0, x: 0, y: 0, near: 1e9, run: 0, rx: 0, ry: 0 };
const enemies = (battle, units, x, y, r) => {
  E.men = E.x = E.y = E.run = E.rx = E.ry = 0; E.near = 1e9; const stamp = battle.mind.looked = (battle.mind.looked || 0) + 1;
  for (const u of units) if (!WAR.isOut(u)) for (const e of u.sees) {
    if (e.mind.looked === stamp || WAR.isOut(e)) continue; e.mind.looked = stamp;
    const d = M.len(e.x - x, e.y - y); if (d > r) continue;
    if (e.state === 'routing') { E.run += e.men; E.rx += e.x * e.men; E.ry += e.y * e.men; continue; }
    const w = e.arm === 'guns' ? e.guns * 60 : e.men; E.men += w; E.x += e.x * w; E.y += e.y * w; if (d < E.near) E.near = d;
  }
  if (E.men) { E.x /= E.men; E.y /= E.men; } if (E.run) { E.rx /= E.run; E.ry /= E.run; }
  return E;
};
const tell = (battle, c, kind, text, needs = false, every = 1200) => {
  const m = memo(c); if (battle.now - (m.told[kind] ?? -1e9) < every) return; m.told[kind] = battle.now;
  WAR.report(battle, { side: c.side, from: c.id, kind, text, needs });
};
const assign = (u, duty) => {
  if (u.duty && u.duty.back && u.arm === 'horse' && duty.do !== 'withdraw') { u.duty.back = duty; return; }   // he is riding at somebody: that is his place afterwards                            // a new object only when something changed: colonels keep what they hold
  const d = u.duty; if (d && !d.own && d.do === duty.do && d.line === duty.line && abs(d.x - duty.x) + abs(d.y - duty.y) < 30 && abs(M.turn(d.facing, duty.facing)) < 0.15) return;
  u.duty = duty;
};
// puts units side by side across the line of march, each on the side where it already stands, so that none crosses another
const row = (units, x, y, f, back, duty, stretch = 1) => {
  const rx = M.sin(f), ry = -M.cos(f), cx = M.cos(f), cy = M.sin(f);
  const order = units.map(u => ({ u, a: u.x * rx + u.y * ry })).sort((p, q) => p.a - q.a || p.u.index - q.u.index);
  let total = 0; for (const o of order) total += widthOf(o.u) * stretch; let at = -total / 2;
  for (const { u } of order) { const w = widthOf(u) * stretch; at += w / 2; assign(u, { ...duty, x: x + rx * at - cx * back, y: y + ry * at - cy * back, facing: f }); at += w / 2; }
};
// horse behind the two ends of a line of foot, so that it can go forward past it; the half that stands on the right goes right
const wings = (units, x, y, f, back, wide, duty) => {
  const rx = M.sin(f), ry = -M.cos(f), cx = M.cos(f), cy = M.sin(f), order = units.map(u => ({ u, a: (u.x - x) * rx + (u.y - y) * ry })).sort((p, q) => p.a - q.a || p.u.index - q.u.index);
  const left = order.length === 1 ? (order[0].a < 0 ? 1 : 0) : order.length >> 1; let a = wide / 2, b = wide / 2;
  order.forEach(({ u }, i) => { const w = widthOf(u), l = i < left, at = l ? -(a += w) + w / 2 : (b += w) - w / 2; assign(u, { ...duty, x: x + rx * at - cx * back, y: y + ry * at - cy * back, facing: f }); });
};
// a place for a battery: near (x, y) along the line, where it sees the ground in front best, higher before lower
const site = (battle, x, y, f, aimX, aimY, used) => {
  const G = battle.ground, rx = M.sin(f), ry = -M.cos(f); let best = null, value = -1e9;
  for (const a of [0, 120, -120, 240, -240]) for (const b of [0, 120]) {
    const px = x + rx * a - M.cos(f) * b, py = y + ry * a - M.sin(f) * b, c = G.cover(px, py); if (c === 'wood' || c === 'village' || c === 'water' || c === 'marsh') continue;
    let v = (G.height(px, py) - G.height(x, y)) * 0.06 - abs(a) / 400 - b / 300;
    for (const t of [0.5, 0.8, 1]) if (G.sees(px, py, 2, px + (aimX - px) * t, py + (aimY - py) * t, 1.7)) v += 1;
    for (const p of used) if (M.len(p.x - px, p.y - py) < 110) v -= 2;
    if (v > value) { value = v; best = { x: px, y: py }; }
  }
  if (!best) best = { x, y }; used.push(best); return best;
};

// ---------- a corps or an army: tasks for the divisions ----------
const pass = (battle, c, m, t, x, y, f) => {
  const p = profileOf(battle, c), subs = c.subs.map(id => battle.commanders.get(id)).filter(s => s.state !== 'gone' && (!s.task || s.task.by === c.id || (s.task.since ?? 0) < (t.since ?? 0) && (t.order || !s.task.order) || s.task.done));      // what he decides without an order does not undo an order the chief gave to his division directly
  if (!subs.length) return;
  const rx = M.sin(f), ry = -M.cos(f), cx = M.cos(f), cy = M.sin(f), list = subs.map(s => ({ s, a: s.x * rx + s.y * ry, d: (x - s.x) * cx + (y - s.y) * cy, horse: isHorse(battle, s) }));
  // a division general who leads battalions of his own fights with them; a brigadier under him stands behind unless he has an order of his own
  const own = c.units.some(id => { const u = battle.byId.get(id); return u.arm === 'foot' && ok(u); });
  if (own && t.do !== 'withdraw' && t.do !== 'pursue') { m.wings = []; m.kept = [];
    for (const o of list) o.s.task = { do: 'support', who: c.id, role: o.horse ? 'flank' : undefined, x: o.s.x, y: o.s.y, by: c.id, order: t.order, since: battle.now, done: false }; return; }
  const foot = list.filter(o => !o.horse), horse = list.filter(o => o.horse); let keep = [];
  const share = p.traits.reserveShare * (1.4 - 0.8 * (t.effort ?? 0.5));
  if (foot.length > 1 && t.do !== 'withdraw') { const n = min(foot.length - 1, floor(foot.length * share + 0.5)); keep = foot.slice().sort((a, b) => b.d - a.d || a.s.index - b.s.index).slice(0, n); }
  const front = foot.filter(o => !keep.includes(o)).sort((a, b) => a.a - b.a || a.s.index - b.s.index);
  const width = o => { let w = 0; for (const u of WAR.under(battle, o.s)) if ((!WAR.isOut(u) || u.state === 'away') && u.arm !== 'horse') w += widthOf(u); return max(150, w * (1 - V.deputy.reserve)); };
  const widths = front.map(width), sum = widths.reduce((a, b) => a + b, 0), k = t.width ? clamp(t.width / sum, 0.5, 2) : 1; let at = -sum * k / 2;
  const give = (s, task) => { s.task = { ...task, by: c.id, order: t.order, since: battle.now, done: false }; };
  const only = ({ do: kind, place, target, road, effort }) => ({ do: kind, target, road, effort, place: front.length === 1 ? place : undefined });
  front.forEach((o, i) => { at += widths[i] * k / 2; give(o.s, { ...only(t), x: x + rx * at, y: y + ry * at, facing: f, width: widths[i] * k }); at += widths[i] * k / 2; });
  m.wings = front.map(o => o.s.id); m.kept = keep.map(o => o.s.id);
  const middle = front[front.length >> 1] || null;
  keep.forEach((o, i) => give(o.s, middle ? { do: 'support', who: front[min(front.length - 1, round((i + 0.5) * front.length / keep.length - 0.5))].s.id, x: o.s.x, y: o.s.y } : { ...t, x, y, facing: f }));
  horse.forEach((o, i) => { const side = o.a >= x * rx + y * ry ? 1 : -1, out = sum * k / 2 + 150;
    give(o.s, t.do === 'pursue' || t.do === 'screen' || !front.length ? { ...t, x, y, facing: f } : t.do === 'withdraw' ? { ...t, x, y, facing: f }
      : middle ? { do: 'support', who: (i % 2 ? front[0] : front[front.length - 1]).s.id, role: 'flank', x: x + rx * side * out - cx * 400, y: y + ry * side * out - cy * 400, facing: f } : { ...t, x, y, facing: f }); });
};
// he looks at his divisions: one is used up, or has done it, or is stuck. Then the reserve goes in, once
const watch = (battle, c, m, t) => {
  if (!m.kept.length || battle.now - m.since < V.deputy.settle) return;
  let worst = null, low = V.deputy.weak;
  for (const id of m.wings) { const s = battle.commanders.get(id), v = strength(battle, s); if (v < low) { low = v; worst = s; } }
  const stuck = t.do === 'attack' && battle.now - m.since > V.deputy.stuck / (0.6 + profileOf(battle, c).traits.aggression * 0.08) && m.wings.every(id => { const s = battle.commanders.get(id); return !s.task || !s.task.done; })
    && enemies(battle, WAR.under(battle, c), t.x ?? c.x, t.y ?? c.y, 900).men > 0 && m.wings.some(id => battle.commanders.get(id).mind.deputy && battle.commanders.get(id).mind.deputy.near < 300);
  const where = worst || (stuck ? battle.commanders.get(m.wings[m.wings.length >> 1]) : null); if (!where || !where.task) return;
  const r = battle.commanders.get(m.kept.shift());
  r.task = { ...where.task, by: c.id, since: battle.now, done: false }; m.wings.push(r.id);
  if (worst) { m.wings.splice(m.wings.indexOf(worst.id), 1); worst.task = { do: 'support', who: r.id, x: worst.x, y: worst.y, by: c.id, since: battle.now, done: false }; }
  tell(battle, c, 'engaged', `I have sent in ${r.name}${worst ? `, ${worst.name}'s men are spent` : ''}.`, false, 0);
};

// ---------- a division or brigade: places for the battalions ----------
const place = (battle, c, m, t, x, y, f, units) => {
  const p = profileOf(battle, c), D = V.deputy, cx = M.cos(f), cy = M.sin(f), foot = units.filter(u => u.arm === 'foot' && ok(u)), guns = units.filter(u => u.arm === 'guns' && ok(u)), horse = units.filter(u => u.arm === 'horse' && ok(u));
  const away = t.do === 'withdraw', chase = t.do === 'pursue', mixed = foot.length > 0;
  let n = floor(foot.length * clamp(D.reserve + p.traits.reserveShare - V.general.reserve - ((t.effort ?? 0.5) - 0.5) * 0.3, 0, 0.6) + 0.4); if (foot.length < 2) n = 0;
  if (t.width) { let w = 0, k = 0; for (const u of foot) { w += widthOf(u); if (w <= t.width * 1.15) k++; } n = max(n, foot.length - max(1, k)); }
  // in front: those most fit, and among them those already nearest the front
  const order = foot.map(u => ({ u, v: (fit(u) ? 0 : 1e5) - (u.x * cx + u.y * cy) })).sort((a, b) => a.v - b.v || a.u.index - b.u.index).map(o => o.u);
  m.front = order.slice(0, foot.length - n).map(u => u.id); m.second = order.slice(foot.length - n).map(u => u.id);
  const back = 0, home = t.do === 'hold' && foot.length ? battle.ground.strong(x, y) : null;
  m.posts = null;
  if (home && M.len(home.x - x, home.y - y) < home.r * 0.8) {                               // he holds houses: as many as have room go in and stay in, the others stand beside and behind
    let room = M.PI * home.r * home.r / D.room, k = 0; const most = foot.length > 3 ? floor(foot.length * 0.6) : foot.length; while (k < most && (k === 0 || room - order[k].men > -order[k].men * 0.5)) room -= order[k++].men;
    const inside = order.slice(0, k), rest = order.slice(k); n = min(n, rest.length); m.front = order.slice(0, foot.length - n).map(u => u.id); m.second = order.slice(foot.length - n).map(u => u.id);
    const line = { do: 'hold', line: 1, role: 'front', at: battle.now }, rx = M.sin(f), ry = -M.cos(f), by = inside.map(u => ({ u, a: u.x * rx + u.y * ry })).sort((a, b) => a.a - b.a || a.u.index - b.u.index);
    by.forEach(({ u }, i) => { const a = k > 1 ? (i / (k - 1) - 0.5) * home.r : 0; assign(u, { ...line, x: home.x + rx * a + cx * home.r * 0.2, y: home.y + ry * a + cy * home.r * 0.2, facing: f, garrison: true }); });
    const beside = rest.slice(0, rest.length - n), left = [], right = []; for (const u of beside) { const r = (u.x - home.x) * rx + (u.y - home.y) * ry > 0; (r ? right.length <= left.length + 1 ? right : left : left.length <= right.length + 1 ? left : right).push(u); }
    for (const [list, side] of [[left, -1], [right, 1]]) { let a = home.r + 20; for (const u of list) { const w = widthOf(u); a += w / 2; assign(u, { ...line, x: home.x + rx * a * side, y: home.y + ry * a * side, facing: f }); a += w / 2; } }
  } else row(order.slice(0, foot.length - n), x, y, f, back, { do: t.do === 'support' ? 'go' : t.do, line: t.do === 'support' ? 2 : 1, role: t.do === 'support' ? 'reserve' : 'front', at: battle.now, formed: t.do === 'attack' && m.phase === 'go' });
  row(order.slice(foot.length - n), x, y, f, V.space.between + back, { do: t.do === 'attack' || chase ? 'go' : t.do === 'support' ? 'go' : t.do, line: 2, role: 'support', at: battle.now }, 1.3);
  gunsTo(battle, c, m, t, x, y, f, guns, mixed);
  if (horse.length && mixed && !away && t.do !== 'support') wings(horse, x, y, f, D.horseBehind, m.front.reduce((w, id) => w + widthOf(battle.byId.get(id)), 0), { do: 'support', line: 3, role: 'support', at: battle.now });
  else if (horse.length) row(horse, x, y, f, mixed ? away ? -150 : D.horseBehind : t.do === 'support' ? 300 : 0, { do: mixed && t.do === 'attack' ? 'support' : t.do === 'support' ? 'support' : t.do, line: mixed ? 3 : 1, role: mixed ? 'support' : t.role || 'front', at: battle.now }, mixed ? 1.5 : 1.1);
};
const gunsTo = (battle, c, m, t, x, y, f, guns, mixed, push = false) => {
  if (!guns.length) return;
  const D = V.deputy, cx = M.cos(f), cy = M.sin(f), rx = M.sin(f), ry = -M.cos(f), used = [];
  const away = t.do === 'withdraw', attack = t.do === 'attack' || t.do === 'pursue';
  // attacking: to within good range of what is attacked, short of it on our side; holding: in the line, a little before the foot
  const have = (guns[0].x - x) * cx + (guns[0].y - y) * cy, stand = attack ? -clamp(-have, D.gunsNear, push ? D.gunsNear + 50 : D.gunsFar) : away ? -100 : t.do === 'support' ? -120 : 25;
  const order = guns.map(u => ({ u, a: u.x * rx + u.y * ry })).sort((p, q) => p.a - q.a || p.u.index - q.u.index), n = order.length, w = max(t.width || 0, n * 200);
  order.forEach(({ u }, i) => {
    // going up with the foot they keep to its ends, where nobody stands before them
    const edge = push ? m.front.reduce((q, id) => q + widthOf(battle.byId.get(id)), 0) / 2 + 60 : 0, side = n > 1 ? (i < n / 2 ? -1 : 1) : order[0].a >= x * rx + y * ry ? 1 : -1;
    const a = push ? side * (edge + (n > 1 ? floor(i < n / 2 ? n / 2 - 1 - i : i - n / 2) * 110 : 0)) : n === 1 ? 0 : (i + 0.5) / n * w - w / 2, px = x + rx * a + cx * stand, py = y + ry * a + cy * stand;
    const s = away ? { x: px, y: py } : site(battle, px, py, f, px + cx * (attack ? -stand : 800), py + cy * (attack ? -stand : 800), used);
    assign(u, { do: t.do === 'support' ? 'go' : t.do, x: s.x, y: s.y, facing: f, line: 1, role: 'battery', range: D.gunsFar, moved: battle.now, push });
  });
};
// the line is relieved man by man, never all at once: fresh battalion forward, spent one back through the gap
const relieve = (battle, c, m, t, units) => {
  const D = V.deputy; let moved = 0;
  for (let i = 0; i < m.front.length; i++) {
    const u = battle.byId.get(m.front[i]); if (!spentUnit(u, battle.now)) continue;
    if (m.front.includes(u.id) && ok(u) && u.state === 'steady' && u.rounds >= D.rounds && u.men > u.start * D.spent && !m.second.length) continue;
    let best = null, far = 1e9; for (const id of m.second) { const r = battle.byId.get(id); if (!fit(r)) continue; const d = M.dist(r, u); if (d < far) { far = d; best = r; } }
    if (!best) break;
    const d = u.duty && u.duty.line === 1 ? u.duty : { do: t.do, x: u.x, y: u.y, facing: m.f };
    assign(best, { ...d, line: 1, role: 'front', at: battle.now }); best.mind.relieves = battle.now;
    if (t.do === 'attack' && ok(u)) best.duty = { ...best.duty, x: d.x, y: d.y };
    if (ok(u)) assign(u, { do: 'go', x: u.x - M.cos(m.f) * D.back, y: u.y - M.sin(m.f) * D.back, facing: m.f, line: 3, role: 'reserve', at: battle.now });
    m.front[i] = best.id; m.second.splice(m.second.indexOf(best.id), 1); if (!WAR.isOut(u)) m.second.push(u.id);
    if (++moved >= max(1, floor(m.front.length / 2))) break;
  }
  if (moved) tell(battle, c, 'engaged', `I am relieving my first line.`, false, 1800);
};
// somebody is coming round the side: a battalion of the second line turns to face him
const flanks = (battle, c, m, units) => {
  const f = m.f, cx = M.cos(f), cy = M.sin(f);
  for (const id of m.second) { const u = battle.byId.get(id); if (ok(u) && u.duty && u.duty.role === 'flank') return; }
  for (const id of m.front) {
    const u = battle.byId.get(id); if (!ok(u)) continue;
    for (const e of u.sees) {
      if (e.arm !== 'foot' || !WAR.isSteady(e)) continue; const dx = e.x - c.x, dy = e.y - c.y, d = M.len(dx, dy) || 1; if (d > 700 || M.dist(u, e) > 500) continue;
      const a = (dx * cx + dy * cy) / d; if (a > 0.3) continue;
      let covered = false; for (const o of battle.near(e.x, e.y, 300, c.side, friends)) if (o.arm === 'foot' && fights(o) && along(o, e) > 0.5) covered = true; if (covered) continue;
      let best = null, far = 1e9; for (const k of m.second) { const r = battle.byId.get(k); if (fit(r) && M.dist(r, e) < far) { far = M.dist(r, e); best = r; } }
      if (best) { const g = M.atan2(dy, dx), h = min(d - 120, 220); assign(best, { do: 'hold', x: c.x + M.cos(g) * h, y: c.y + M.sin(g) * h, facing: g, line: 1, role: 'flank', at: battle.now });
        tell(battle, c, 'contact', `The enemy is coming round my ${dx * cy - dy * cx > 0 ? 'right' : 'left'}.`, false, 1200); }
      else tell(battle, c, 'help', `The enemy is coming round my ${dx * cy - dy * cx > 0 ? 'right' : 'left'} and I have nobody to send against him.`, true, 1800);
      return;
    }
  }
};

// a battery with nobody to guard it
const lone = (battle, e) => WAR.guarded(battle, e, V.deputy.guard) < 0.5;
// horse in hand: is there something to ride at? He looks farther than the colonel, sends one or two regiments with a third behind, and has them back afterwards
const chances = (battle, c, m, riders, p) => {
  const C = V.colonel, D = V.deputy, H = battle.mods.horse, now = battle.now; if (!riders.length || !H.hopeful) return;
  const free = [];
  for (const u of riders) {
    if (!ok(u) || H.busy(u)) continue;
    if (u.duty && u.duty.back) { const e = battle.byId.get(u.duty.prey); if (now - u.duty.at > D.rideFor || !e || WAR.isOut(e) || e.form === 'square' && e.state !== 'shaken' || u.wind < 0.4) u.duty = { ...u.duty.back, at: now }; else { u.duty.x = e.x; u.duty.y = e.y; } continue; }
    if (u.state === 'steady' && u.wind > D.windFor && u.disorder < 0.3) free.push(u);
  }
  if (!free.length || riders.length > 2 && free.length * 3 < riders.length) return;         // the last third stays in hand
  // on the march to his place, or with an order to attack still to come, he spares his horses: only what comes near him
  const saves = c.task && c.task.do === 'go' && !c.task.done || (c.waiting || []).some(o => o.task && o.task.do === 'attack');
  let best = null, value = D.rideIf + (5 - p.traits.aggression) * 0.02, rider = null;
  for (const u of free) for (const e of u.sees) {
    const d = M.dist(u, e), bare = e.arm === 'guns' && !saves && d > C.chargeSee && lone(battle, e), to = bare ? D.rideGuns : D.rideTo; if (d > (saves ? D.rideSaved : to) || WAR.isOut(e) || e.form === 'square' && e.state !== 'shaken' || e.state === 'routing' && d > 700) continue;
    let v = H.hopeful(battle, u, e); if (v < C.chargeIf - 0.05) continue;
    v *= (1 - d / (to * 2)) * (e.arm === 'guns' ? 1.2 : e.state === 'shaken' ? 1.15 : e.state === 'routing' ? 0.7 : 1);
    if (v > value) { value = v; best = e; rider = u; }
  }
  if (!best) return;
  const go = [rider]; if (best.arm !== 'guns' && best.state !== 'routing' && free.length > 2) { let o = null, q = 500; for (const u of free) if (u !== rider && M.dist(u, rider) < q) { q = M.dist(u, rider); o = u; } if (o) go.push(o); }
  for (const u of go) u.duty = { do: 'attack', x: best.x, y: best.y, facing: to(u, best), line: 1, role: 'charge', prey: best.id, back: u.duty || { do: 'hold', x: u.x, y: u.y, facing: u.facing, line: 3, role: 'support' }, at: now };
};

// ---------- what each task needs, looked at once a minute ----------
const goalOf = (battle, c, t) => {
  const P = t.place ? battle.ground.place(t.place) : null, base = battle.sides[c.side].base;
  let x = t.x ?? (P ? P.x : null), y = t.y ?? (P ? P.y : null);
  if (x === null && t.target && !battle.byId.has(t.target)) { const e = battle.sides[c.side].contacts.get(t.target); if (e) { x = e.x; y = e.y; } }
  if (x === null) { if (t.do === 'withdraw') { x = base.x; y = base.y; } else { x = c.x; y = c.y; } }
  return { x, y, r: P ? P.r : 250 };
};
const facingOf = (battle, c, t, g, units) => {
  if (t.facing !== undefined && t.facing !== null) return t.facing;
  const base = battle.sides[c.side].base;
  if (t.do === 'withdraw') return M.atan2(c.y - g.y, c.x - g.x);                            // he goes back with his face to the enemy
  if (t.do === 'attack' || t.do === 'pursue') if (M.len(g.x - c.x, g.y - c.y) > 80) return M.atan2(g.y - c.y, g.x - c.x);
  enemies(battle, units, g.x, g.y, 2500); if (E.men) return M.atan2(E.y - g.y, E.x - g.x);
  const e = WAR.enemy(battle, c.side).base; return M.atan2(e.y - base.y, e.x - base.x);
};
const command = (battle, c) => {
  const m = memo(c), D = V.deputy, p = profileOf(battle, c), chief = battle.sides[c.side].chief === c.id, now = battle.now;
  const t = c.task && c.task.do !== 'rally' && !(chief && c.task.do === 'go') ? c.task : null;            // the chief's own ride is not an order to his army
  const all = WAR.under(battle, c).filter(u => !WAR.isOut(u)); if (!all.length) return;
  if (!t) return alone(battle, c, m, all);
  const mine = lists(battle, c), first = m.task !== t;

  if (first) { m.task = t; m.since = now; m.phase = ''; m.step = 0; m.near = 1e9; const g = goalOf(battle, c, t); m.x = g.x; m.y = g.y; m.r = g.r; m.f = facingOf(battle, c, t, g, all); m.at = now; m.ready = null; if (mine.length) apart(battle, c, m, t, c.subs.length ? all : mine); }
  release(battle, c, t);
  squares(battle, c, m, all);
  if (!first) chances(battle, c, m, mine.filter(u => u.arm === 'horse'), p);
  if (t.do === 'support') return follow(battle, c, m, t, mine, first, p);
  if (t.do === 'withdraw') return goBack(battle, c, m, t, mine, first);
  const see = enemies(battle, all, c.x, c.y, 2000); m.near = see.near; const beaten = see.run, men = see.men, ex = see.x, ey = see.y, rx = see.rx, ry = see.ry;
  if (first && men) tell(battle, c, 'contact', `I see about ${max(100, round(men / 500) * 500)} of the enemy before me.`);
  if (c.subs.length) { if (first) pass(battle, c, m, t, m.x, m.y, m.f); else { watch(battle, c, m, t); } }
  if (mine.length) {
    const joined = first ? [] : mine.filter(u => ok(u) && (!u.duty || (u.duty.at ?? u.duty.moved ?? 0) < m.since));
    if (joined.length && t.do === 'attack') late(battle, c, m, t, joined, mine);
    if (t.do === 'attack') attack(battle, c, m, t, mine, first, men, p);
    else if (first || joined.length) place(battle, c, m, t, m.x, m.y, m.f, mine.filter(ok));
    if (t.do === 'hold' && !first) crest(battle, c, m, t, p);
    if (!first) { relieve(battle, c, m, t, mine); flanks(battle, c, m, mine); escort(battle, c, m, t, mine); }
    hide(battle, c, m, mine);
  }
  if (t.do === 'pursue') hunt(battle, c, m, t, mine, beaten, rx, ry, men, ex, ey);
  if (t.do === 'screen') lurk(battle, c, m, t, mine, men, ex, ey);
  finish(battle, c, m, t, all, men, p);
  presses(battle, c, m, t, mine, men, ex, ey, p); sally(battle, c, m, t, mine);
};
// a unit the chief has sent for himself goes back to its general when its work is done, when he calls it back, or when its corps marches off
const release = (battle, c, t) => {
  for (const id of c.units) {
    const u = battle.byId.get(id), d = u.duty; if (!d || !d.own || d.sally || WAR.isOut(u)) continue;
    const o = battle.mind.orders && battle.mind.orders.byId && battle.mind.orders.byId.get(d.order), a = o && o.task; let free = t.do === 'withdraw' && (t.since ?? 0) > (o && o.began || 0) || d.do === 'return' || a && a.till !== undefined && battle.now >= a.till;
    if (!free && u.arm !== 'guns' && (d.do === 'attack' || d.do === 'pursue' || d.do === 'support')) {
      let near = false; for (const e of u.sees) if (WAR.isSteady(e) && M.dist(u, e) < V.deputy.press) { near = true; break; }
      if (near || M.len(u.x - d.x, u.y - d.y) > 150) d.calm = null; else if (battle.now - (d.calm ??= battle.now) > V.deputy.calm) free = true; }
    if (free) { u.duty = null; if (o && o.state === 'acting') o.state = 'done'; }
  }
};
// open country and far more horse than foot about him, none of his own to keep it off: all his battalions go in squares. Or because he was told so
const squares = (battle, c, m, all) => {
  const D = V.deputy; let foot = 0, riders = 0; if (!c.units.length) return; const stamp = battle.mind.looked = (battle.mind.looked || 0) + 1, told = c.task && c.task.form === 'squares';
  for (const u of all) { if (u.arm === 'foot' && ok(u)) foot += u.men; for (const e of u.sees) if (e.arm === 'horse' && e.mind.looked !== stamp && WAR.isSteady(e) && M.dist(u, e) < D.squaresSee) { e.mind.looked = stamp; riders += e.men; } }
  if (!foot) return; let on = m.squares;
  if (told) on = true; else if (riders < foot * D.squaresIf * 0.5) { m.clear = m.clear || battle.now; if (battle.now - m.clear > D.calm * 2) on = false; }
  else { m.clear = 0; if (riders > foot * D.squaresIf) { let own = 0; for (const f of battle.near(c.x, c.y, D.squaresSee * 0.6, c.side, friends)) if (f.arm === 'horse' && ok(f)) own += f.men; on = on || own < riders * V.colonel.massShare; } }
  if (on && !m.squares && !told) tell(battle, c, 'contact', 'Their horse is all round me. I am going on in squares.', false, 3600);
  m.squares = on; for (const id of c.units) { const u = battle.byId.get(id); if (u.arm === 'foot' && u.duty && !!u.duty.squares !== !!on) u.duty.squares = !!on; }
};
// behind the crest: the line stands where the guns before it cannot see it, its guns and skirmishers on the height; it comes up when their foot is near
// An order to hold behind: true comes with the place already behind the height and the height itself in t.crest: then he comes up to that
const crest = (battle, c, m, t, p) => {
  if (!t.behind && !(p.reverse && t.do === 'hold')) return; const D = V.deputy, cx = M.cos(m.f), cy = M.sin(m.f), G = battle.ground; m.posts ||= {};
  for (const id of m.front) {
    const u = battle.byId.get(id), d = u && u.duty; if (!ok(u) || !d || d.own || d.garrison || d.line !== 1 || d.role !== 'front') continue;
    let q = m.posts[id]; if (t.behind && t.crest && (!q || M.len(d.x - q.x, d.y - q.y) > 30 && M.len(d.x - q.bx, d.y - q.by) > 30)) q = m.posts[id] = { x: d.x + t.crest[0] - m.x, y: d.y + t.crest[1] - m.y, bx: d.x, by: d.y, up: false };
    else if (!q || M.len(d.x - q.x, d.y - q.y) > 30 && M.len(d.x - q.bx, d.y - q.by) > 30) { let far = 0; for (const a of D.crestFrom) { const s = G.behind(d.x, d.y, d.x + cx * a, d.y + cy * a, D.crestBack); if (s && s.back > far) far = s.back; } q = m.posts[id] = { x: d.x, y: d.y, bx: d.x - cx * far, by: d.y - cy * far, up: false }; }
    let foe = 1e9; for (const o of m.front) { const v = battle.byId.get(o); if (ok(v)) for (const e of v.sees) if (e.arm === 'foot' && WAR.isSteady(e)) foe = min(foe, M.len(e.x - q.x, e.y - q.y)); } for (const v of mineGuns(battle, c)) for (const e of v.sees) if (e.arm === 'foot' && WAR.isSteady(e)) foe = min(foe, M.len(e.x - q.x, e.y - q.y));
    q.up = foe < (q.up ? D.crestUp * 1.5 : D.crestUp); const k = D.crestStep, x = q.up ? M.lerp(q.bx, q.x, k) : q.bx, y = q.up ? M.lerp(q.by, q.y, k) : q.by; if (M.len(d.x - x, d.y - y) > 5) u.duty = { ...d, x, y, at: battle.now };
  }
};
const mineGuns = (battle, c) => { const out = []; for (const id of c.units) { const u = battle.byId.get(id); if (u.arm === 'guns' && ok(u)) out.push(u); } return out; };
// reserves and men who have just come to their senses do not stand in the path of the balls: behind the next fold of the ground, or lying down, or some way back
const hide = (battle, c, m, mine) => {
  const D = V.deputy, now = battle.now;
  for (const u of mine) {
    const d = u.duty; if (!d || u.arm === 'guns' || !ok(u) || d.own || d.back || d.line === 1 || d.role === 'flank' || d.role === 'escort' || u.speed > 0.05) continue;
    const q = u.mind.hide || (u.mind.hide = { n: 0, at: -1e9 }), rallied = d.at === undefined; q.n = now - u.hitAt < 60 ? q.n + 1 : max(0, q.n - 0.5);
    if (!rallied && (q.n < D.hideAfter || now - q.at < D.hidFor)) continue; if (rallied && u.men >= u.start * D.spent && fit(u)) continue;
    let g = null, far = 1500; for (const e of u.sees) { const w = M.dist(u, e) * (e.arm === 'guns' && now - e.firedAt < 120 ? 0.5 : 1); if (ok(e) && w < far) { far = w; g = e; } }
    const gx = g ? g.x : u.x + M.cos(m.f) * 800, gy = g ? g.y : u.y + M.sin(m.f) * 800, w = M.len(u.x - gx, u.y - gy) || 1, ax = (u.x - gx) / w, ay = (u.y - gy) / w; q.n = 0; q.at = now;
    if (rallied && !g && now - u.hitAt > 120) { u.duty = { ...d, at: now, role: 'reserve' }; continue; }
    const least = rallied ? min(D.back, max(0, D.safe - w)) : 0, s = battle.ground.behind(u.x + ax * least, u.y + ay * least, gx, gy, 300), back = s ? 0 : rallied ? least : D.hideBack;
    u.duty = s && M.len(s.x - u.x, s.y - u.y) > 20 || back > 20 ? { ...d, do: 'go', x: s ? s.x : u.x + ax * back, y: s ? s.y : u.y + ay * back, at: now, hid: true, down: true, role: rallied ? 'reserve' : d.role } : { ...d, at: now, hid: true, down: true };
  }
};
// guns in action far from any foot of ours get a battalion of the second line for their guard
const escort = (battle, c, m, t, mine) => {
  const D = V.deputy, now = battle.now; if (t.do === 'withdraw') return;
  for (const id of m.second) { const u = battle.byId.get(id), d = u && u.duty; if (!d || d.role !== 'escort') continue; const g = battle.byId.get(d.with);
    if (!ok(g) || M.len(g.x - d.gx, g.y - d.gy) > 150 || now - d.at > D.hidFor * 2) { u.duty = { ...d, role: 'support' }; } return; }
  let free = null; for (const g of mineGuns(battle, c)) {
    if (g.form !== 'battery' || M.dist(g, c) > 2000 || battle.near(g.x, g.y, D.guard, c.side, friends).some(f => f.arm !== 'guns' && fights(f))) continue;
    if (!g.sees.some(e => e.arm !== 'guns' && ok(e) && M.dist(e, g) < D.guardFrom)) continue;
    let far = 2000; for (const id of m.second) { const u = battle.byId.get(id); if (fit(u) && !(u.duty && u.duty.role === 'flank') && M.dist(u, g) < far) { far = M.dist(u, g); free = u; } }
    if (free) { const s = (free.x - g.x) * g.fy - (free.y - g.y) * g.fx > 0 ? 1 : -1, a = (g.front + widthOf(free)) / 2 + 10; free.duty = { do: 'go', x: g.x + g.fy * a * s - g.fx * 60, y: g.y - g.fx * a * s - g.fy * 60, facing: g.facing, line: 2, role: 'escort', with: g.id, gx: g.x, gy: g.y, at: now }; }
    return;
  }
};
// foot that marches across his front shows him its side: what he can spare of his battalions, and no less than half of them, falls on the nearest and comes back
const strike = (battle, c, m, t, mine) => {
  const D = V.deputy, now = battle.now, free = mine.filter(u => u.arm === 'foot' && fit(u) && u.duty && !u.duty.garrison && !u.duty.own); if (free.length < 2) return false;
  let e = null, q = D.strikeTo; for (const u of free) for (const o of u.sees) { if (o.arm !== 'foot' || !ok(o) || o.speed < 0.5 || !COLUMN[o.form] && o.form !== 'line') continue; const w = M.dist(u, o); if (w < q && abs(along(o, u)) < D.strikeSide && along(u, o) > 0) { q = w; e = o; } } if (!e) return false;
  let own = 0, his = 0; for (const u of free) own += u.men; const seen = new Set(); for (const u of free) for (const o of u.sees) if (o.arm === 'foot' && ok(o) && !seen.has(o) && M.dist(o, e) < D.strikeNear) { seen.add(o); his += o.men; if (o.speed > 0.5 && along(o, u) > D.strikeSide) { m.sides = 0; return false; } }      // somebody comes straight at him: he has that to think of
  if (own < his * D.strikeIf) return false; m.sides = now - (m.sideAt ?? -1e9) < 200 ? (m.sides || 0) + 1 : 1; m.sideAt = now; if (m.sides < 2) return false;      // one look may deceive
  const go = free.map(u => ({ u, v: M.dist(u, e) })).filter(o => o.v < D.strikeTo * 1.6).sort((a, b) => a.v - b.v || a.u.index - b.u.index).slice(0, max(2, (free.length * 2 + 2) / 3 | 0)).map(o => o.u); if (go.length < 2) return false;
  m.sally = { foe: e.id, flank: true, x: e.x, y: e.y, ids: go.map(u => u.id), until: now + D.sallyFor, back: Object.fromEntries(go.map(u => [u.id, u.duty])) };
  const f = M.atan2(e.y - go[0].y, e.x - go[0].x); row(go, e.x, e.y, f, 0, { do: 'attack', line: 1, role: 'front', at: now }); for (const u of go) u.duty = { ...u.duty, own: true, sally: true };
  tell(battle, c, 'engaged', 'They march across my front and show me their side. I am falling on them.', false, 1800); return true;
};
// guns that play on him with nobody near to guard them: two battalions go and take them, the second line before the first, and come back
const sally = (battle, c, m, t, mine) => {
  const D = V.deputy, now = battle.now, s = m.sally;
  if (s) {
    const e = battle.byId.get(s.foe), go = s.ids.map(id => battle.byId.get(id)).filter(ok);
    if (go.length && now < s.until && ok(e) && t.do !== 'withdraw' && (s.flank ? M.dist(go[0], e) < D.strikeTo * 1.4 : lone(battle, e))) { if (s.flank) for (const u of go) if (u.duty && u.duty.sally) { u.duty.x += e.x - s.x; u.duty.y += e.y - s.y; } s.x = e.x; s.y = e.y; return; }
    for (const u of go) if (u.duty && u.duty.sally) u.duty = { ...s.back[u.id] }; m.sally = null; m.sallied = now; return; }
  if (t.do !== 'hold' && t.do !== 'support' && !t.done || battle.light < 0.3 || now - (m.sallied ?? -1e9) < D.sallyAgain) return;
  const mo = c.mind.orders; if (mo && mo.freedom === 'letter') return;
  if (strike(battle, c, m, t, mine)) return;
  let e = null, q = D.sallyTo; for (const u of mine) if (ok(u)) for (const o of u.sees) { if (o.arm !== 'guns' || !ok(o)) continue; const w = M.dist(u, o); if (w < q && lone(battle, o)) { q = w; e = o; } } if (!e) return;
  const go = mine.filter(u => u.arm === 'foot' && fit(u) && u.duty).map(u => ({ u, v: M.dist(u, e) + (u.duty.line === 1 ? D.sallyTo / 2 : 0) })).filter(o => o.v < D.sallyTo * 1.5).sort((a, b) => a.v - b.v || a.u.index - b.u.index).slice(0, 2).map(o => o.u); if (go.length < 2) return;
  m.sally = { foe: e.id, ids: go.map(u => u.id), until: now + D.sallyFor, back: Object.fromEntries(go.map(u => [u.id, u.duty])) };
  const f = M.atan2(e.y - go[0].y, e.x - go[0].x), rx = M.sin(f), ry = -M.cos(f), side = (go[0].x - go[1].x) * rx + (go[0].y - go[1].y) * ry > 0 ? 1 : -1;
  go.forEach((u, i) => { const a = (i ? -1 : 1) * side * widthOf(u) / 2; u.duty = { do: 'attack', x: e.x + rx * a, y: e.y + ry * a, facing: f, line: 1, role: 'front', at: now, own: true, sally: true }; });
  tell(battle, c, 'engaged', 'Their guns stand alone before me. I am sending two battalions to take them.', false, 1800);
};
// he stands where he was sent, and before him are enemies clearly weaker than he: a general does not look on, he goes for them.
// Not one told to hold or to keep to the letter
const presses = (battle, c, m, t, mine, men, ex, ey, p) => {
  const D = V.deputy, now = battle.now;
  if (t.own && !t.done) {                                                                   // his own venture, and now he sees more of them than he thought: he stands and receives them
    let fitMen = 0; for (const u of mine) if (u.arm !== 'guns' && ok(u)) fitMen += u.men * V.grade[u.grade].nerve;
    if (men > fitMen) c.task = { do: 'hold', x: c.x, y: c.y, facing: M.atan2(ey - c.y, ex - c.x), order: t.order, by: t.by, since: now, done: false };
    return; }
  if (!t.done || t.do !== 'go' && t.do !== 'attack') { m.idle = now; return; }
  // his first goal is reached and his corps is still at its own: there he is needed
  const g = !isHorse(battle, c) && now - (m.idle ?? now) > D.pressAfter && !(c.waiting || []).length && !(c.mind.orders && c.mind.orders.freedom === 'letter') && mainGoal(battle, c); if (g && M.len(g.x - c.x, g.y - c.y) < D.mainFar && strength(battle, c) > D.weak) { c.task = { ...g, since: now }; tell(battle, c, 'engaged', `I am going on to help ${battle.commanders.get(c.boss).name}.`, false, 1800); return; }
  const mo = c.mind.orders; if (mo && mo.freedom === 'letter' || !men || m.near > D.pressFar || now - (m.idle ?? now) < D.pressAfter || battle.light < 0.3) return;
  let own = 0; for (const u of mine) if (u.arm !== 'guns' && fit(u)) own += u.men * V.grade[u.grade].nerve; if (own < men * (D.pressIf - 0.06 * (p.traits.aggression - 5))) return;
  let e = null, q = D.pressFar; for (const u of mine) if (fit(u)) for (const o of u.sees) { const w = M.dist(u, o); if (w < q && WAR.isSteady(o)) { q = w; e = o; } } if (!e) return;
  c.task = { do: 'attack', x: (e.x + ex) / 2, y: (e.y + ey) / 2, order: t.order, by: t.by, since: now, done: false, own: true };
  tell(battle, c, 'engaged', 'The enemy before me is weak. I am attacking him.', false, 1800);
};
// how many of their pieces can reach his men, for one of his own: then a cannonade before the attack is theirs, not his
const outgunned = (battle, mine) => {
  let own = 0, his = 0; const stamp = battle.mind.looked = (battle.mind.looked || 0) + 1;
  for (const u of mine) { if (!ok(u)) continue; if (u.arm === 'guns') { own += u.guns * u.pounder; continue; }
    for (const e of u.sees) if (e.arm === 'guns' && e.mind.looked !== stamp) { e.mind.looked = stamp; if (ok(e) && M.dist(u, e) < V.colonel.openGuns * 1.2) his += e.guns * e.pounder; } }
  return his > max(V.deputy.outLeast, own * V.deputy.outgunned);
};
// attack: the guns first, the foot waits out of musket range; then forward; then the next hundred metres until the place is ours
const attack = (battle, c, m, t, mine, first, men, p) => {
  const D = V.deputy, now = battle.now, cx = M.cos(m.f), cy = M.sin(m.f), d = (m.x - c.x) * cx + (m.y - c.y) * cy, hasGuns = mine.some(u => u.arm === 'guns' && ok(u) && u.rounds > 5);
  const near = m.near;
  if (first) { place(battle, c, m, t, m.x, m.y, m.f, mine.filter(ok)); m.phase = 'march'; }
  // his battalions are still coming up the road: he collects them near the head of the column and goes when the greater part is there
  if ((first || m.phase === 'gather') && (t.effort ?? 0.5) < 0.9) {
    let up = 0, all = 0; for (const id of c.units) { const u = battle.byId.get(id); if (u.arm !== 'foot') continue; if (u.state === 'away') { if (u.arrives && u.arrives.t < now + D.gather) all += u.start; } else if (ok(u)) { up += u.men; all += u.men; } }
    if (up < all * D.up && now - m.since < D.gather && near > D.prepareFrom) {
      if (first) { const h = mine[0]; m.gx = h.x + cx * D.clear; m.gy = h.y + cy * D.clear; }
      m.phase = 'gather'; const here = mine.filter(u => u.arm === 'foot' && ok(u)), half = (here.length + 1) >> 1, go = { do: 'go', line: 2, role: 'support', at: now };
      row(here.slice(0, half), m.gx, m.gy, m.f, 0, go); row(here.slice(half), m.gx, m.gy, m.f, V.space.between / 2, go); return; }
    if (m.phase === 'gather') { m.phase = 'march'; place(battle, c, m, t, m.x, m.y, m.f, mine.filter(ok)); tell(battle, c, 'engaged', 'My men are up. I am going forward.', false, 1800); }
  }
  // within reach of the enemy the division first forms: first line side by side across the way it will go, second behind, out of musket range.
  // The guns work meanwhile. Then all go forward together, each straight before him
  if (m.phase === 'march' && men && near < D.prepareFrom) {
    m.worse = outgunned(battle, mine); m.at = now; m.wait = hasGuns && !m.worse && (t.effort ?? 0.5) < 0.9 ? D.prepare * (0.4 + 0.08 * p.traits.artilleryMassing + 0.04 * p.traits.patience) * (1.5 - (t.effort ?? 0.5)) : 0;
    if (near < D.formLeast && !m.wait) m.phase = 'go';
    else {
      m.phase = 'guns'; const on = min(max(0, near - (m.worse ? D.formFar : D.formFrom)), max(0, d)), fx = m.x - cx * (d - on), fy = m.y - cy * (d - on), line = ids => ids.map(id => battle.byId.get(id)).filter(ok);
      row(line(m.front), fx, fy, m.f, 0, { do: 'hold', line: 1, role: 'front', at: now }); row(line(m.second), fx, fy, m.f, V.space.between, { do: 'go', line: 2, role: 'support', at: now }, 1.3);
    }
  }
  if (m.phase === 'guns') {
    if (m.wait && !m.worse && outgunned(battle, mine)) { m.worse = true; m.wait = 0; }      // longer here costs more than the way through it
    const fired = mine.some(u => u.arm === 'guns' && now - u.firedAt < 120); if (m.wait && !fired && now - m.at < 600) m.wait += V.core.deputyEvery / 2;   // it counts from the first shot, or nearly
    let n = 0, set = 0; for (const id of m.front) { const u = battle.byId.get(id); if (!ok(u) || !u.duty) continue; n++; if (M.dist(u, u.duty) < 50 && (u.form === 'line' || u.form === 'square') && !u.was) set++; }
    const formed = set >= n * D.formed || now - m.at > D.formFor;
    const ready = now - m.at >= min(m.wait, D.prepare * 2) && formed; if (ready && !m.ready) m.ready = now;
    if (ready && !(now - m.ready < D.waits && (t.effort ?? 0.5) < 0.9 && near > 250 && alongside(battle, c, m)) || near < 250 || near > D.prepareFrom * 1.6) {
      m.phase = 'go'; m.at = now; place(battle, c, m, t, m.x, m.y, m.f, mine.filter(ok));
      m.pushed = false; tell(battle, c, 'engaged', 'I am going forward to the attack.', false, 1800);
    }
    return;
  }
  // at the goal, but formed enemies still stand close by: on against the nearest of them, each from where he is
  const onto = new Map();                                                                   // several against the same man: side by side, not all on his spot
  for (const id of m.front) {
    const u = battle.byId.get(id); if (!ok(u) || !u.duty || u.duty.do !== 'attack' || M.len(u.x - u.duty.x, u.y - u.duty.y) > 80 || spentUnit(u) || u.arm !== "foot") continue;
    let e = null, q = D.press; for (const o of u.sees) { const w = M.dist(u, o); if (w < q && WAR.isSteady(o) && M.len(o.x - m.x, o.y - m.y) < D.press * 1.4) { q = w; e = o; } }
    if (e) { if (onto.has(e)) onto.get(e).push(u); else onto.set(e, [u]); }
  }
  for (const [e, list] of onto) {
    if (list.length === 1) { const u = list[0]; u.duty = { ...u.duty, x: e.x, y: e.y, facing: to(u, e), at: now }; continue; }
    let x = 0, y = 0; for (const u of list) { x += u.x / list.length; y += u.y / list.length; }
    row(list, e.x, e.y, M.atan2(e.y - y, e.x - x), 0, { do: 'attack', line: 1, role: 'front', at: now });
  }
  // the fight stands and he is the stronger: now the second line goes in beside the first, round the enemy's ends, and one battalion stays back
  if (!first && m.phase !== 'guns' && near < 250) m.hot = m.hot || now; else if (near > 400) m.hot = 0;
  if (m.hot && now - m.hot > D.commit * (1.5 - p.traits.aggression * 0.1) && men) {
    let own = 0; const fresh = []; for (const u of mine) if (u.arm === 'foot' && fit(u)) { own += u.men; if (m.second.includes(u.id)) fresh.push(u); }
    if (own > men * D.superior) for (const u of fresh.slice(0, max(fresh.length > 1 ? 0 : 1, fresh.length - 1))) { m.second.splice(m.second.indexOf(u.id), 1); atEnd(battle, m, u, now); }
  }
  // the second line follows the first at its distance, not to the goal by itself; the guns come up when the line has passed them
  const deep = []; for (const id of m.front) { const u = battle.byId.get(id); if (ok(u) && u.duty && u.duty.line === 1) deep.push((u.x - m.x) * cx + (u.y - m.y) * cy); }
  deep.sort((a, b) => a - b); const lead = deep.length ? deep[deep.length - 1] : -1e9, lag = deep.length ? deep[(deep.length - 1) >> 1] : 1e9;     // the middle one: not every straggler holds up the rest
  if (lead > -1e9) for (const id of m.second) {
    const u = battle.byId.get(id); if (!ok(u) || u.duty && (u.duty.role === 'flank' || u.duty.role === 'escort' || u.duty.role === 'reserve' && !fit(u))) continue;
    const q = (u.x - m.x) * cx + (u.y - m.y) * cy, goal = min(0, lag) - V.space.between, s = q - goal, d = u.duty;
    if (d && d.hid && now - d.at < D.hidFor && abs(s) < 400) continue;
    if (abs(s) > 60) { const a = d && d.role === 'support' ? (d.x - m.x) * cy - (d.y - m.y) * cx : (u.x - m.x) * cy - (u.y - m.y) * cx; assign(u, { do: 'go', x: m.x + cx * goal + cy * a, y: m.y + cy * goal - cx * a, facing: m.f, line: 2, role: 'support', at: now }); }
  }
  // when the foot has passed the guns these go up to canister range of the goal, half of them while the others fire
  if (!first && hasGuns && !m.pushed && lead > -D.gunsFar + 200) { const up = mine.filter(u => u.arm === 'guns' && ok(u)); m.pushed = now; gunsTo(battle, c, m, t, m.x, m.y, m.f, up.slice(0, (up.length + 1) >> 1), true, true); }
  else if (!first && m.pushed && m.pushed !== true && now - m.pushed > 480 && hasGuns) { const up = mine.filter(u => u.arm === 'guns' && ok(u)); m.pushed = true; gunsTo(battle, c, m, t, m.x, m.y, m.f, up.slice((up.length + 1) >> 1), true, true); }
  if (!first && now - m.at > 600 && lead > -400 && hasGuns && mine.some(u => u.arm === 'guns' && now - u.firedAt > 240)) { m.at = now; gunsTo(battle, c, m, t, m.x, m.y, m.f, mine.filter(u => u.arm === 'guns' && ok(u)), true); }
  for (const u of mine) if (u.arm === 'horse' && ok(u) && !(u.duty && u.duty.back) && lead > -1e9 && m.front.length) { const q = (u.x - m.x) * cx + (u.y - m.y) * cy, s = q - (min(0, lag) - D.horseBehind); if (abs(s) > 120) assign(u, { do: 'support', x: u.x - cx * s, y: u.y - cy * s, facing: m.f, line: 3, role: 'support', at: now }); }
};
// a place for one more battalion at the end of the first line, on the side where it stands
const atEnd = (battle, m, u, now) => {
  const rx = M.sin(m.f), ry = -M.cos(m.f), w = widthOf(u); let lo = 0, hi = 0, n = 0;
  for (const id of m.front) { const o = battle.byId.get(id), d = o.duty; if (!ok(o) || o === u || !d || d.line !== 1) continue; const a = (d.x - m.x) * rx + (d.y - m.y) * ry, h = widthOf(o) / 2; lo = n ? min(lo, a - h) : a - h; hi = n ? max(hi, a + h) : a + h; n++; }
  const right = (u.x - m.x) * rx + (u.y - m.y) * ry > (lo + hi) / 2, off = n ? right ? hi + w / 2 : lo - w / 2 : 0;
  if (!m.front.includes(u.id)) m.front.push(u.id);
  assign(u, { do: 'attack', x: m.x + rx * off, y: m.y + ry * off, facing: m.f, line: 1, role: 'front', at: now, formed: true });
};
// men who came on the field, or to their senses, after the places were given: they go to those who are engaged, not stand where they are all day
const late = (battle, c, m, t, units, mine) => {
  const now = battle.now, foot = units.filter(u => u.arm === 'foot'), guns = units.filter(u => u.arm === 'guns'), horse = units.filter(u => u.arm === 'horse');
  if (!m.front.length || m.phase === 'march' || m.phase === 'gather' || foot.length * 2 > mine.filter(u => u.arm === 'foot' && ok(u)).length) {      // no line yet, or most of it is new: places for all
    if (m.phase === 'gather') return; const all = mine.filter(ok); place(battle, c, m, t, m.x, m.y, m.f, all); return; }
  let ahead = 0; for (const id of m.front) { const u = battle.byId.get(id); if (ok(u) && u.duty && u.duty.line === 1) ahead++; }
  const all = mine.filter(u => u.arm === 'foot' && ok(u)).length, should = all * (1 - V.deputy.reserve);
  for (const u of foot) { if (!fit(u) || ahead + 1 > should || m.phase === 'guns') { if (m.front.includes(u.id)) m.front.splice(m.front.indexOf(u.id), 1); if (!m.second.includes(u.id)) m.second.push(u.id); u.duty = { do: 'go', x: u.x, y: u.y, facing: m.f, line: 2, role: 'support', at: now }; } else { ahead++; atEnd(battle, m, u, now); } }
  const cx = M.cos(m.f), cy = M.sin(m.f), h = head(battle, c), q = min(0, (h.x - m.x) * cx + (h.y - m.y) * cy), x = m.x + cx * q, y = m.y + cy * q;
  const second = m.second.map(id => battle.byId.get(id)).filter(u => ok(u) && !(u.duty && (u.duty.role === 'flank' || u.duty.role === 'escort' || u.duty.role === 'reserve'))); if (foot.length && second.length) row(second, x, y, m.f, V.space.between, { do: 'go', line: 2, role: 'support', at: now }, 1.3);
  if (guns.length) gunsTo(battle, c, m, t, m.x, m.y, m.f, guns, true);
  for (const u of horse) u.duty = { do: 'support', x: x - cx * V.deputy.horseBehind, y: y - cy * V.deputy.horseBehind, facing: m.f, line: 3, role: 'support', at: now };
};
// two generals sent to one spot: the one who comes second goes beside the other, on the side from which he comes, not on top of him
const apart = (battle, c, m, t, units) => {
  const wide = list => { let w = 0; for (const u of list) if (u.arm === 'foot' && (ok(u) || u.state === 'away')) w += widthOf(u); return w * (1 - V.deputy.reserve); };
  const kin = (a, b) => { for (let o = a; o; o = o.boss && battle.commanders.get(o.boss)) if (o === b) return true; return false; };
  const w = wide(units); if (!w || t.do !== 'attack' && t.do !== 'go') return; const rx = M.sin(m.f), ry = -M.cos(m.f), cx = M.cos(m.f), cy = M.sin(m.f);
  for (let pass = 0; pass < 2; pass++) for (const o of battle.chain) {
    const q = o.mind.deputy; if (o === c || o.side !== c.side || !o.task || !q || q.task !== o.task || !['attack', 'go', 'hold'].includes(o.task.do) || !o.units.length || kin(o, c) || kin(c, o)) continue;
    if (o.task.done && M.len(o.x - q.x, o.y - q.y) > 500 || abs(M.turn(q.f, m.f)) > 0.9 && o.task.do !== 'hold') continue;
    const dx = m.x - q.x, dy = m.y - q.y, a = dx * rx + dy * ry, b = dx * cx + dy * cy, v = (w + wide(WAR.under(battle, o))) / 2; if (abs(b) > V.space.between || abs(a) > v * 0.6) continue;
    const s = ((c.x - o.x) * rx + (c.y - o.y) * ry || c.index - o.index) > 0 ? 1 : -1, go = min(v, V.deputy.apart) * s - a; m.x += rx * go; m.y += ry * go;
  }
};
// attacks of neighbours are made together: who is ready waits some minutes for the other who is nearly there
const alongside = (battle, c, m) => {
  const D = V.deputy, now = battle.now;
  for (const o of battle.chain) {
    const q = o.mind.deputy; if (o === c || o.side !== c.side || !o.task || !q || q.task !== o.task || o.task.do !== 'attack' || o.task.done || !o.units.length || o.state === 'gone') continue;
    if (M.len(q.x - m.x, q.y - m.y) > D.together || M.cos(q.f - m.f) < 0.5 || isHorse(battle, o)) continue;
    if (q.phase === 'guns' && !q.ready) return true;
    if (q.phase !== 'march' && q.phase !== 'gather') continue;
    const left = (max(0, M.len(o.x - q.x, o.y - q.y) - D.formFrom) / 50) * 60; if (left < D.waits - (now - m.ready)) return true;
  }
  return false;
};
// where several support one man: 0 the one most straight behind him, +-1, +-2 the others, each on the side where he stands (right positive)
const slot = (battle, c, w, f) => {
  const rx = M.sin(f), ry = -M.cos(f), aside = o => (o.x - w.x) * rx + (o.y - w.y) * ry, all = [];
  for (const o of battle.commanders.values()) if (o.side === c.side && o.task && o.task.do === 'support' && o.task.who === w.id && o.task.role !== 'flank' && !isHorse(battle, o) && o.state !== 'gone') all.push({ o, a: aside(o) });
  if (all.length < 2) return 0; let mid = all[0]; for (const q of all) if (abs(q.a) < abs(mid.a) - 1) mid = q; if (mid.o === c) return 0;
  const mine = all.find(q => q.o === c); if (!mine) return 0; let n = 1;
  const right = mine.a >= mid.a; for (const q of all) if (q !== mid && q !== mine && (q.a >= mid.a) === right && (abs(q.a - mid.a) < abs(mine.a - mid.a) || q.a === mine.a && q.o.index < c.index)) n++;
  return right ? n : -n;
};
// the middle of a man's first line, where he has one: not of all who are under him, for those behind would then hold themselves back
const head = (battle, w) => {
  const q = w.mind.deputy; let x = 0, y = 0, n = 0; if (q) for (const id of q.front) { const u = battle.byId.get(id); if (ok(u)) { x += u.x; y += u.y; n++; } }
  return n ? { x: x / n, y: y / n } : w;
};
// behind another, and in when he weakens
const mainGoal = (battle, c) => { const b = c.boss && battle.commanders.get(c.boss), t = b && b.task; if (!b || battle.sides[c.side].chief === b.id) return null;
  if (!t || t.do !== 'attack' || t.done) {                                                // the corps itself has no such order: then the attack that one of its divisions is still fighting is its main attack
    let s = null, d = V.deputy.mainFar; for (const id of b.subs) { const o = battle.commanders.get(id), q = o.task; if (o === c || o.state === 'gone' || !q || q.do !== 'attack' || q.done || isHorse(battle, o)) continue; const h = goalOf(battle, o, q), w = M.len(h.x - c.x, h.y - c.y); if (w < d) { d = w; s = { do: 'attack', x: h.x, y: h.y, place: q.place, effort: q.effort, by: b.id, order: c.task && c.task.order, done: false }; } }
    return s; }
  const g = goalOf(battle, b, t); return { do: 'attack', x: g.x, y: g.y, place: t.place, effort: t.effort, by: b.id, order: t.order, done: false }; };
const follow = (battle, c, m, t, mine, first, p) => {
  const D = V.deputy, w = battle.commanders.get(t.who), now = battle.now; if (!w) { if (first) place(battle, c, m, { do: 'hold' }, m.x, m.y, m.f, mine.filter(ok)); return; }
  // he whom he follows was himself relieved and now follows another: then he follows that one; and two never follow each other
  if (w.task && w.task.do === 'support' && w.task.who) {
    let v = w, k = 0; while (v && v !== c && v.task && v.task.do === 'support' && k++ < 8) v = battle.commanders.get(v.task.who);
    const g = (!v || v === c || k > 8) && mainGoal(battle, c); if (g) { c.task = { ...g, since: now }; return; }
    if (!v || v === c || k > 8) { c.task = { do: 'hold', x: c.x, y: c.y, facing: m.f, by: t.by, order: t.order, since: now, done: false }; return; }
    if (w.task.relieved && v !== w && !w.subs.includes(c.id)) { c.task = { ...t, who: v.id, since: now }; return; }
  }
  const wm = w.mind.deputy, f = wm && wm.task ? wm.f : t.facing ?? m.f, cx = M.cos(f), cy = M.sin(f), horse = isHorse(battle, c), far = horse ? D.horseFar : D.behind;
  const h = head(battle, w); let x = h.x - cx * far, y = h.y - cy * far;
  // several behind one man do not stand on one spot: the nearest straight behind him, the next to his right and left rear
  if (!horse && t.role !== 'flank') { const out = slot(battle, c, w, f) * D.beside; if (out) { x += M.sin(f) * out - cx * 100; y += -M.cos(f) * out - cy * 100; } }
  if (t.role === 'flank') { const rx = M.sin(f), ry = -M.cos(f), side = m.side = first || !m.side ? (c.x - w.x) * rx + (c.y - w.y) * ry >= 0 ? 1 : -1 : m.side; x += rx * side * 450; y += ry * side * 450; }
  const weak = strength(battle, w);
  const stands = wm && w.task && w.task.do === 'attack' && !w.task.done && wm.hot && now - wm.hot > D.joins * (1.5 - p.traits.aggression * 0.1) && now - (wm.joined ?? -1e9) > D.joinNext && M.dist(w, c) < 1500;      // the attack he is to support stands and fires: he adds his weight, one division after another
  if (!horse && !t.relieved && (!t.by || t.by === t.who) && (stands || weak < D.weak && now - m.since > 300) && w.task && w.task.do !== 'support' && w.task.do !== 'withdraw') {        // or the other weakens: he was sent for that, no need to ask
    wm.joined = now;
    const old = w.task, mine1 = w.subs.includes(c.id) || c.subs.includes(w.id);               // a brigade in support of its own division comes up beside it: the command does not change
    if (weak < D.weak && !mine1) w.task = { do: 'support', who: c.id, x: w.x, y: w.y, by: old.by, order: old.order, since: now, done: false, relieved: true };      // and the other goes back behind him
    c.task = { ...old, by: undefined, order: t.order, since: now, done: false }; tell(battle, c, 'engaged', `${w.name} is giving way; I am taking his place.`, false, 0); return; }
  if (first || M.len(m.x - x, m.y - y) > 200 || mine.some(u => ok(u) && !u.duty)) { m.x = x; m.y = y; m.f = f; if (c.subs.length) pass(battle, c, m, { do: 'go', order: t.order, since: now }, x, y, f); place(battle, c, m, { ...t, do: 'support' }, x, y, f, mine.filter(ok)); }
};
// by halves: one half stands while the other goes
const goBack = (battle, c, m, t, mine, first) => {
  const now = battle.now, D = V.deputy; if (first && c.subs.length) {
    const n = c.subs.length; c.subs.forEach((id, i) => { const s = battle.commanders.get(id); if (!s.task || s.task.by === c.id || (s.task.since ?? 0) <= (t.since ?? 0)) s.task = { ...t, x: m.x, y: m.y, by: c.id, since: now, done: false }; }); }
  const left = mine.filter(ok); if (!left.length) return;
  const d = M.len(m.x - c.x, m.y - c.y) || 1, ax = (m.x - c.x) / d, ay = (m.y - c.y) / d, f = M.atan2(-ay, -ax);
  const near = enemies(battle, mine, c.x, c.y, 1500).near, foot = left.filter(u => u.arm === 'foot'), rest = left.filter(u => u.arm !== 'foot');
  m.near = near; m.f = f;
  if (!first && now - m.at < D.bound) return; m.at = now;
  if (d < 250) { if (!t.done) { t.done = true; tell(battle, c, 'done', 'My men are back where you ordered.'); } place(battle, c, m, { do: 'hold' }, m.x, m.y, f, left); return; }
  const go = (u, way, line, kind) => { u.duty = { do: kind, x: u.x + ax * min(way, d), y: u.y + ay * min(way, d), facing: f, line, role: line === 1 ? 'front' : 'support', at: now }; };
  if (near > 900 || foot.length < 2) { for (const u of left) go(u, 800, 2, 'withdraw'); return; }
  m.step++;
  // the half nearer the enemy stands the first time, then they change; guns with those who stand but leave first
  const order = foot.map(u => ({ u, v: u.x * ax + u.y * ay })).sort((a, b) => a.v - b.v || a.u.index - b.u.index).map(o => o.u), half = order.length >> 1;
  order.forEach((u, i) => i < half === (m.step % 2 === 0) ? go(u, D.boundWay * (i < half ? 2 : 1), 2, 'withdraw') : go(u, 0, 1, 'hold'));
  for (const u of rest) if (u.arm === 'guns') go(u, D.boundWay * 1.5, 1, 'withdraw'); else go(u, near < 500 ? D.boundWay : D.boundWay * 0.6, 3, 'hold');
};
const hunt = (battle, c, m, t, mine, beaten, rx, ry, men, ex, ey) => {
  let own = 0; for (const u of mine) if (ok(u)) own += u.men;
  const now = battle.now; if (now - m.at < 120) return; m.at = now;
  if (men > own * 1.3 && m.near < 700) { for (const u of mine) if (ok(u)) u.duty = { do: 'hold', x: u.x, y: u.y, facing: M.atan2(ey - c.y, ex - c.x), line: 1, role: 'front', at: now }; tell(battle, c, 'contact', 'A formed rearguard stands before me; I have stopped the pursuit.'); return; }
  let x = m.x, y = m.y; if (beaten) { x = rx; y = ry; } else if (men) { x = ex; y = ey; }
  const f = M.atan2(y - c.y, x - c.x); if (mine.length) place(battle, c, m, { ...t, do: 'pursue' }, x, y, f, mine.filter(ok)); m.f = f;
};
const lurk = (battle, c, m, t, mine, men, ex, ey) => {
  let own = 0; for (const u of mine) if (ok(u)) own += u.men; const now = battle.now;
  if (men) tell(battle, c, 'strength', `About ${max(100, round(men / 500) * 500)} of the enemy, ${round(m.near / 100) * 100} metres from me.`, false, 900);
  if (men > own * 1.2 && m.near < V.deputy.screenFar && now - m.at > 120) { m.at = now; const d = M.len(c.x - ex, c.y - ey) || 1, x = c.x + (c.x - ex) / d * 400, y = c.y + (c.y - ey) / d * 400; if (mine.length) place(battle, c, m, { ...t, do: 'hold' }, x, y, M.atan2(ey - y, ex - x), mine.filter(ok)); tell(battle, c, 'contact', 'They are too many for me. I am falling back before them.'); }
};
const finish = (battle, c, m, t, all, men, p) => {
  const now = battle.now, D = V.deputy; let here = 0, n = 0, front = 0; const fx = M.cos(m.f), fy = M.sin(m.f); for (const id of m.front) { const u = battle.byId.get(id); if (ok(u)) front += widthOf(u); }
  const wide = max(m.r, (t.width || 400) * 0.7, front * 0.55); for (const u of all) if (ok(u)) { n += u.men; const a = u.x - m.x, b = u.y - m.y; if (M.len(a, b) < m.r || abs(a * fx + b * fy) < m.r && abs(a * fy - b * fx) < wide) here += u.men; }      // as deep as the place, as wide as his line
  const left = strength(battle, c);
  if (!t.done && n) {
    const close = enemies(battle, all, m.x, m.y, t.do === 'attack' ? max(D.press, m.r) : 350).men;
    if (t.do === 'go' && here > n * 0.6) { t.done = true; tell(battle, c, 'arrived', 'I have reached the place you gave me.', false, 0); }
    // the place is his when his men stand on it; or when he is there himself, a few lag behind, and no enemy is in sight any more
    if (!men && M.len(c.x - m.x, c.y - m.y) < max(m.r, 300)) m.calm = m.calm || now; else m.calm = 0;
    if (t.do === 'attack' && !close && (here > n * 0.35 || m.calm && now - m.calm > D.calm)) { t.done = true; tell(battle, c, 'taken', 'The ground is ours.', false, 0);   // and he stays there
      for (const u of all) if (u.duty && u.duty.do === 'attack' && !u.duty.own) u.duty = { ...u.duty, do: 'hold' };
      if (c.units.length && battle.ground.strong(m.x, m.y)) { const mine = lists(battle, c).filter(ok); if (mine.length) place(battle, c, m, { do: 'hold' }, m.x, m.y, m.f, mine); } }
  } else if (t.done && (t.do === 'attack' || t.do === 'hold') && enemies(battle, all, m.x, m.y, max(200, m.r * 0.8)).men > n && here < n * 0.3) tell(battle, c, 'lost', 'I have been driven from the place.', true, 3600);
  // help: when his own second line is used up and the first is going. Patient men ask later
  const line = c.subs.length ? m.kept.length : m.second.filter(id => fit(battle.byId.get(id))).length;
  if (!chiefOf(battle, c) && men > 0 && m.near < 800 && !line && left < D.help - 0.02 * (p.traits.patience - 5) && left > 0) tell(battle, c, 'help', `I have ${round(left * 10) * 10 || 5} in a hundred of my men fit to fight and no reserve left.`, true, D.askEvery);
  let low = 0, sum = 0; for (const u of all) if (u.arm === 'foot' && ok(u)) { sum++; if (u.rounds < D.rounds) low++; } if (sum && low > sum * 0.5) tell(battle, c, 'ammo', 'Most of my battalions have few cartridges left.', false, 3600);
};
const chiefOf = (battle, c) => battle.sides[c.side].chief === c.id;
// no orders: hold where he stands, and if his profile lets him, go to a neighbour in trouble
const alone = (battle, c, m, all) => {
  if (chiefOf(battle, c) && !c.units.length) return; const mine = lists(battle, c);
  if (c.boss && !c.task && !m.task && mine.length === 0) return;
  if (m.task !== 'post') { m.task = 'post'; m.since = battle.now; m.x = c.x; m.y = c.y; m.r = 250; m.f = mine.length ? mine[0].facing : 0; for (const u of mine) if (!u.duty) u.duty = { do: 'hold', x: u.x, y: u.y, facing: u.facing, line: u.arm === 'horse' ? 3 : 1, role: 'front', at: battle.now };
    m.front = mine.filter(u => u.arm === 'foot').map(u => u.id); m.second = []; m.gate = null; }
  const come = mine.filter(u => ok(u) && !u.duty);                                            // men who come on the field and find no order: clear of the road, side by side
  if (come.length) { const h = come[0]; m.gate ||= { x: h.x + h.fx * V.deputy.clear, y: h.y + h.fy * V.deputy.clear, f: h.facing }; m.x = m.gate.x; m.y = m.gate.y; m.f = m.gate.f; place(battle, c, m, { do: 'hold' }, m.x, m.y, m.f, mine.filter(ok)); }
  const see = enemies(battle, mine, c.x, c.y, 2000); m.near = see.near; const p = profileOf(battle, c);
  if (see.men && m.near < 700 && mine.length && battle.now - m.since > 60 && !m.drawn) { m.drawn = true; m.f = M.atan2(see.y - c.y, see.x - c.x); m.since = battle.now; place(battle, c, m, { do: 'hold' }, c.x, c.y, m.f, mine.filter(ok)); }
  if (m.drawn) relieve(battle, c, m, { do: 'hold' }, mine); if (mine.length) sally(battle, c, m, { do: 'hold' }, mine);
  if (see.near < 1200 || p.traits.delegation < V.deputy.freeHand || chiefOf(battle, c) || battle.now - battle.start < 1800) return;
  for (const o of battle.chain) {                                                          // 'march to the guns'
    if (o === c || o.side !== c.side || chiefOf(battle, o) || !o.units.length || !o.mind.deputy || M.dist(o, c) > V.deputy.neighbour) continue;
    if (o.mind.deputy.near < 500 && strength(battle, o) < V.deputy.help) { c.task = { do: 'support', who: o.id, since: battle.now, done: false }; tell(battle, c, 'engaged', `${o.name} is in trouble; I am going to him.`, false, 0); return; }
  }
};

WAR.module('deputy', { step(battle) {
  const chain = battle.live.length && battle.live[0].index > battle.live[battle.live.length - 1].index ? battle.chain.slice().reverse() : battle.chain;
  for (const c of chain) {
    const chief = battle.sides[c.side].chief === c.id;
    if (battle.tick % 6 === 0 && !chief) { const q = WAR.middle(battle, c); if (q) { c.x = q.x; c.y = q.y; } }
    if (c.state === 'hit') continue;
    const m = memo(c); if (c.task && c.task !== m.task && c.task.do !== 'rally' || WAR.due(battle, c.index, V.core.deputyEvery)) command(battle, c);
  }
} });
WAR.fitness = strength;
})();
