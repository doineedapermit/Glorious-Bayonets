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
      if (u.arm === 'foot' && d < C.massFrom && e.form !== 'crowd') { S.riders += e.men; if (d < S.dr) S.dr = d; }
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
  const C = V.colonel, now = battle.now, way = M.len(d.x - u.x, d.y - u.y), closed = SAFE[battle.ground.cover(u.x, u.y)];
  // enemy horse about and none of ours near: foot that is not yet at grips stands in close column, from which a square is made at once. That is what horse
  // beside foot is for: it keeps the enemy out of line until it is late
  const massed = !closed && S.riders > C.massIf * u.men && S.df > (S.dr < C.massClose ? C.massTo : C.deployAt) && !rides(battle, u);
  const attack = d.do === 'attack' || d.do === 'pursue', away = d.do === 'withdraw', line1 = d.line === 1 || !d.line, raw = V.grade[u.grade].drill;
  const openAt = C.fireAt[u.grade];
  u.lying = false;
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
      m.fire = now; const q = M.dist(u, friend), stay = q < C.behind;
      if (attack && fit1(u)) { const p = beyond(battle, u, friend, foe, close); if (p) { want(u, p.x, p.y, M.atan2(foe.y - p.y, foe.x - p.x), M.len(p.x - u.x, p.y - u.y) > 60 ? 'column' : 'line', 'march', 'go'); return; } }
      want(u, stay ? u.x : d.x, stay ? u.y : d.y, fx, stay ? 'column' : u.form, 'march', stay ? 'hold' : 'go'); return;
    }
    const again = now > m.charge, mine = beside(battle, u), strong = mine > S.foes * C.chargeOdds;
    const ready = u.state === 'steady' && u.disorder < 0.5 && again && !u.was;
    const shot = now - u.firedAt < 60 ? now - m.fire : 0;
    // the charge: into wavering men, into guns, or after the fire has had its time and we are the more; among houses only so
    const weak = looksWeak(foe) && along(foe, u) > -0.5, guns = foe.arm === 'guns';
    const on = m.lost && u.want.act === 'charge' && u.want.target === foe.id;               // once begun it goes on, though nobody fires now
    const go = on || (attack ? weak || guns && shot > C.gunsAfter || strong && (shot > C.chargeAfter || walls && shot > C.stormAfter || empty) || !guns && shot >= C.volleyFirst && hope(battle, u, foe, walls) > C.chargeHope
      : weak && df < C.counterFrom && M.len(foe.x - d.x, foe.y - d.y) < 200);
    if (ready && go && df < V.assault.from * 1.2) {
      m.lost = m.lost || now; if (now - m.lost < C.chargeFor) { want(u, foe.x, foe.y, fx, u.form === 'line' || df < 60 ? u.form : 'column', 'charge', 'charge', foe.id); return; }
      m.charge = now + C.chargeAgain; m.lost = 0;
    } else if (m.lost) { m.charge = now + C.chargeAgain; m.lost = 0; m.fire = now; }
    if (attack) {
      const stop = walls ? min(close, 70) : close;
      if (df > stop && u.state === 'steady' && !(u.was && df < 200)) {                     // forward; in line from deployAt on
        if (straight) { want(u, u.x + ax * (df - stop + 2), u.y + ay * (df - stop + 2), ahead, walls ? 'column' : 'line', 'march', 'go'); return; }
        const q = max(1, df), go1 = df - stop + 2; want(u, u.x + (foe.x - u.x) / q * go1, u.y + (foe.y - u.y) / q * go1, fx, walls ? 'column' : 'line', 'march', 'go'); return;
      }
      want(u, u.x, u.y, fx, 'line', 'march', 'fire', guns ? foe.id : null); return;
    }
    if (massed && !attack) { want(u, u.x, u.y, fx, 'mass', 'march', 'hold'); return; }        // their horse is as near as their foot: he dares not deploy yet
    // holding: stay on the spot given, turn to him, hold the first volley
    const off = way > 40 && df > 180;
    want(u, off ? d.x : u.x, off ? d.y : u.y, df < 250 || abs(M.turn(d.facing, fx)) < 0.6 ? fx : d.facing, 'line', 'march', df < openAt * 1.1 ? 'fire' : 'hold'); return;
  }
  m.foe = null; m.lost = 0;
  if (attack && line1 && S.weak && S.dw < 150 && d.do === 'pursue' && u.state === 'steady') { want(u, S.weak.x, S.weak.y, to(u, S.weak), 'column', 'quick', 'go'); return; }
  // no enemy at hand: go to the place, or stand in it
  if (way > 25) {
    const friend = way > 60 ? masked(battle, u, d.x, d.y, 90) : null;
    const near = S.d < C.deployAt + 150 && line1, form = massed && way < C.formAt && !(d.formed && S.d < C.formedFrom) ? 'mass' : way < C.formAt && line1 || near || d.formed && S.d < C.formedFrom ? 'line' : way > C.roadAt && S.d > 1200 ? 'march' : 'column';
    if (friend && friend.speed < 0.3 && way > 120 && friend.side === u.side && S.d < 600) { want(u, u.x, u.y, d.facing, 'column', 'march', 'hold'); return; }
    want(u, d.x, d.y, way > 60 ? to(u, d) : d.facing, form, attack && S.d < 200 ? 'quick' : 'march', 'go'); return;
  }
  // standing: under guns with nobody near to close with, lie down if they know how
  if (u.blow.gun > 0) m.back = now;
  u.lying = m.back !== null && now - m.back < 180 && S.d > 350 && raw >= C.liesDown && u.speed < 0.1 && u.form === 'line';
  want(u, d.x, d.y, d.facing, massed ? 'mass' : line1 ? 'line' : 'column', 'march', 'hold');
};

// ---------- guns ----------
const guns = (battle, u, d, m) => {
  const C = V.colonel, now = battle.now, way = M.len(d.x - u.x, d.y - u.y), away = d.do === 'withdraw', over = u.mind.fire && u.mind.fire.over;
  if (over) { want(u, u.x, u.y, u.facing, 'battery', 'march', 'hold'); return; }
  const foe = S.foe, set = u.form === 'battery' && !u.was;
  if (u.rounds < 1) { want(u, d.x - M.cos(d.facing) * 300, d.y - M.sin(d.facing) * 300, d.facing, 'limbered', 'march', 'rest'); return; }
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
  if (blocked) { m.fire = now; m.side = (m.side || (u.index % 2 ? 1 : -1)) * -1; d.x += -M.sin(d.facing) * 90 * m.side; d.y += M.cos(d.facing) * 90 * m.side; }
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
    const m = mind(u), d = u.duty || (m.post ||= { do: 'hold', x: u.x, y: u.y, facing: u.facing, line: 1 });
    hands[u.arm](battle, u, d, m);
    // once in line near the enemy he stays in line: a change of form takes minutes in which nobody can fire
    if (u.arm === 'foot' && u.form === 'line' && u.want.form === 'column' && u.want.act !== 'charge' && S.d < V.colonel.keepLine && d.do !== 'withdraw' && (d.line === 1 || !d.line) && !SAFE[battle.ground.cover(u.x, u.y)]) u.want.form = 'line';
  }
} });

// ========================================================= deputies =========================================================
const profileOf = (battle, c) => WAR.profile(c.profile || (battle.sides[c.side].chief === c.id ? battle.sides[c.side].profile : null), battle.data.year);
const memo = c => c.mind.deputy || (c.mind.deputy = { task: null, front: [], second: [], wings: [], kept: [], guns: [], horse: [], phase: '', since: 0, f: 0, spent: new Map(), asked: -1e9, told: {}, saved: null, step: 0 });
const ok = u => u && WAR.isSteady(u);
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
  const width = o => { let w = 0; for (const u of WAR.under(battle, o.s)) if (!WAR.isOut(u) && u.arm !== 'horse') w += widthOf(u); return max(150, w * (1 - V.deputy.reserve)); };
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
  const back = t.do === 'support' ? 0 : t.do === 'hold' && p.reverse ? p.reverse : 0;
  row(order.slice(0, foot.length - n), x, y, f, back, { do: t.do === 'support' ? 'go' : t.do, line: t.do === 'support' ? 2 : 1, role: t.do === 'support' ? 'reserve' : 'front', at: battle.now, formed: t.do === 'attack' && m.phase === 'go' });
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
    const d = M.dist(u, e); if (d > (saves ? D.rideSaved : D.rideTo) || WAR.isOut(e) || e.form === 'square' && e.state !== 'shaken' || e.state === 'routing' && d > 700) continue;
    let v = H.hopeful(battle, u, e); if (v < C.chargeIf - 0.05) continue;
    v *= (1 - d / (D.rideTo * 2)) * (e.arm === 'guns' ? 1.2 : e.state === 'shaken' ? 1.15 : e.state === 'routing' ? 0.7 : 1);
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
  const t = c.task && c.task.do !== 'rally' ? c.task : null;
  const all = WAR.under(battle, c).filter(u => !WAR.isOut(u)); if (!all.length) return;
  if (!t) return alone(battle, c, m, all);
  const mine = lists(battle, c), first = m.task !== t;

  if (first) { m.task = t; m.since = now; m.phase = ''; m.step = 0; m.near = 1e9; const g = goalOf(battle, c, t); m.x = g.x; m.y = g.y; m.r = g.r; m.f = facingOf(battle, c, t, g, all); m.at = now; }
  if (!first) chances(battle, c, m, mine.filter(u => u.arm === 'horse'), p);
  if (t.do === 'support') return follow(battle, c, m, t, mine, first, p);
  if (t.do === 'withdraw') return goBack(battle, c, m, t, mine, first);
  const see = enemies(battle, all, c.x, c.y, 2000); m.near = see.near; const beaten = see.run, men = see.men, ex = see.x, ey = see.y, rx = see.rx, ry = see.ry;
  if (first && men) tell(battle, c, 'contact', `I see about ${max(100, round(men / 500) * 500)} of the enemy before me.`);
  if (c.subs.length) { if (first) pass(battle, c, m, t, m.x, m.y, m.f); else { watch(battle, c, m, t); } }
  if (mine.length) {
    const joined = mine.some(u => ok(u) && (!u.duty || (u.duty.at ?? u.duty.moved ?? 0) < m.since && !u.duty.own) && now - m.since > 30);
    if (t.do === 'attack') attack(battle, c, m, t, mine, first, men, p);
    else if (first || joined) place(battle, c, m, t, m.x, m.y, m.f, mine.filter(ok));
    if (!first) { relieve(battle, c, m, t, mine); flanks(battle, c, m, mine); }
  }
  if (t.do === 'pursue') hunt(battle, c, m, t, mine, beaten, rx, ry, men, ex, ey);
  if (t.do === 'screen') lurk(battle, c, m, t, mine, men, ex, ey);
  finish(battle, c, m, t, all, men, p);
  presses(battle, c, m, t, mine, men, ex, ey, p); sally(battle, c, m, t, mine);
};
// guns that play on him with nobody near to guard them: two battalions go and take them, the second line before the first, and come back
const sally = (battle, c, m, t, mine) => {
  const D = V.deputy, now = battle.now, s = m.sally;
  const lone = e => { for (const o of battle.near(e.x, e.y, D.guard, e.side, around)) if (o.arm !== 'guns' && WAR.isSteady(o)) return false; return true; };
  if (s) {
    const e = battle.byId.get(s.foe), go = s.ids.map(id => battle.byId.get(id)).filter(ok);
    if (go.length && now < s.until && ok(e) && lone(e) && t.do !== 'withdraw') return;
    for (const u of go) if (u.duty && u.duty.sally) u.duty = { ...s.back[u.id] }; m.sally = null; m.sallied = now; return; }
  if (t.do !== 'hold' && t.do !== 'support' && !t.done || battle.light < 0.3 || now - (m.sallied ?? -1e9) < D.sallyAgain) return;
  const mo = c.mind.orders; if (mo && mo.freedom === 'letter') return;
  let e = null, q = D.sallyTo; for (const u of mine) if (ok(u)) for (const o of u.sees) { if (o.arm !== 'guns' || !ok(o)) continue; const w = M.dist(u, o); if (w < q && lone(o)) { q = w; e = o; } } if (!e) return;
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
  const mo = c.mind.orders; if (mo && mo.freedom === 'letter' || !men || m.near > D.pressFar || now - (m.idle ?? now) < D.pressAfter || battle.light < 0.3) return;
  let own = 0; for (const u of mine) if (u.arm !== 'guns' && fit(u)) own += u.men * V.grade[u.grade].nerve; if (own < men * (D.pressIf - 0.06 * (p.traits.aggression - 5))) return;
  let e = null, q = D.pressFar; for (const u of mine) if (fit(u)) for (const o of u.sees) { const w = M.dist(u, o); if (w < q && WAR.isSteady(o)) { q = w; e = o; } } if (!e) return;
  c.task = { do: 'attack', x: (e.x + ex) / 2, y: (e.y + ey) / 2, order: t.order, by: t.by, since: now, done: false, own: true };
  tell(battle, c, 'engaged', 'The enemy before me is weak. I am attacking him.', false, 1800);
};
// attack: the guns first, the foot waits out of musket range; then forward; then the next hundred metres until the place is ours
const attack = (battle, c, m, t, mine, first, men, p) => {
  const D = V.deputy, now = battle.now, cx = M.cos(m.f), cy = M.sin(m.f), d = (m.x - c.x) * cx + (m.y - c.y) * cy, hasGuns = mine.some(u => u.arm === 'guns' && ok(u) && u.rounds > 5);
  const near = m.near;
  if (first) { place(battle, c, m, t, m.x, m.y, m.f, mine.filter(ok)); m.phase = 'march'; }
  // within reach of the enemy the division first forms: first line side by side across the way it will go, second behind, out of musket range.
  // The guns work meanwhile. Then all go forward together, each straight before him
  if (m.phase === 'march' && men && near < D.prepareFrom) {
    m.at = now; m.wait = hasGuns && (t.effort ?? 0.5) < 0.9 ? D.prepare * (0.4 + 0.08 * p.traits.artilleryMassing + 0.04 * p.traits.patience) * (1.5 - (t.effort ?? 0.5)) : 0;
    if (near < D.formLeast && !m.wait) m.phase = 'go';
    else {
      m.phase = 'guns'; const on = min(max(0, near - D.formFrom), max(0, d)), fx = m.x - cx * (d - on), fy = m.y - cy * (d - on), line = ids => ids.map(id => battle.byId.get(id)).filter(ok);
      row(line(m.front), fx, fy, m.f, 0, { do: 'hold', line: 1, role: 'front', at: now }); row(line(m.second), fx, fy, m.f, V.space.between, { do: 'go', line: 2, role: 'support', at: now }, 1.3);
    }
  }
  if (m.phase === 'guns') {
    const fired = mine.some(u => u.arm === 'guns' && now - u.firedAt < 120); if (m.wait && !fired && now - m.at < 600) m.wait += V.core.deputyEvery / 2;   // it counts from the first shot, or nearly
    let n = 0, set = 0; for (const id of m.front) { const u = battle.byId.get(id); if (!ok(u) || !u.duty) continue; n++; if (M.dist(u, u.duty) < 50 && u.form === 'line' && !u.was) set++; }
    const formed = set >= n * D.formed || now - m.at > D.formFor;
    if (now - m.at >= min(m.wait, D.prepare * 2) && formed || near < 250 || near > D.prepareFrom * 1.6) {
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
    if (own > men * D.superior) fresh.slice(0, max(fresh.length > 1 ? 0 : 1, fresh.length - 1)).forEach((u, i) => {
      const k = i % 2 ? -1 : 1, off = (m.front.length / 2 + 0.5) * (WAR.shape(u, 'line').front + V.space.interval) * k; m.front.push(u.id); m.second.splice(m.second.indexOf(u.id), 1);
      assign(u, { do: 'attack', x: m.x + cy * off, y: m.y - cx * off, facing: m.f, line: 1, role: 'front', at: now }); });
  }
  // the second line follows the first at its distance, not to the goal by itself; the guns come up when the line has passed them
  const deep = []; for (const id of m.front) { const u = battle.byId.get(id); if (ok(u) && u.duty && u.duty.line === 1) deep.push((u.x - m.x) * cx + (u.y - m.y) * cy); }
  deep.sort((a, b) => a - b); const lead = deep.length ? deep[deep.length - 1] : -1e9, lag = deep.length ? deep[(deep.length - 1) >> 1] : 1e9;     // the middle one: not every straggler holds up the rest
  if (lead > -1e9) for (const id of m.second) {
    const u = battle.byId.get(id); if (!ok(u) || u.duty && (u.duty.role === 'flank' || u.duty.role === 'reserve' && !fit(u))) continue;
    const q = (u.x - m.x) * cx + (u.y - m.y) * cy, goal = min(0, lag) - V.space.between, s = q - goal;
    if (abs(s) > 60) assign(u, { do: 'go', x: u.x - cx * s, y: u.y - cy * s, facing: m.f, line: 2, role: 'support', at: now });
  }
  // when the foot has passed the guns these go up to canister range of the goal, half of them while the others fire
  if (!first && hasGuns && !m.pushed && lead > -D.gunsFar + 200) { const up = mine.filter(u => u.arm === 'guns' && ok(u)); m.pushed = now; gunsTo(battle, c, m, t, m.x, m.y, m.f, up.slice(0, (up.length + 1) >> 1), true, true); }
  else if (!first && m.pushed && m.pushed !== true && now - m.pushed > 480 && hasGuns) { const up = mine.filter(u => u.arm === 'guns' && ok(u)); m.pushed = true; gunsTo(battle, c, m, t, m.x, m.y, m.f, up.slice((up.length + 1) >> 1), true, true); }
  if (!first && now - m.at > 600 && lead > -400 && hasGuns && mine.some(u => u.arm === 'guns' && now - u.firedAt > 240)) { m.at = now; gunsTo(battle, c, m, t, m.x, m.y, m.f, mine.filter(u => u.arm === 'guns' && ok(u)), true); }
  for (const u of mine) if (u.arm === 'horse' && ok(u) && !u.duty.back && lead > -1e9 && m.front.length) { const q = (u.x - m.x) * cx + (u.y - m.y) * cy, s = q - (min(0, lag) - D.horseBehind); if (abs(s) > 120) assign(u, { do: 'support', x: u.x - cx * s, y: u.y - cy * s, facing: m.f, line: 3, role: 'support', at: now }); }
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
const follow = (battle, c, m, t, mine, first, p) => {
  const D = V.deputy, w = battle.commanders.get(t.who), now = battle.now; if (!w) { if (first) place(battle, c, m, { do: 'hold' }, m.x, m.y, m.f, mine.filter(ok)); return; }
  const wm = w.mind.deputy, f = wm && wm.task ? wm.f : t.facing ?? m.f, cx = M.cos(f), cy = M.sin(f), horse = isHorse(battle, c), far = horse ? D.horseFar : D.behind;
  const h = head(battle, w); let x = h.x - cx * far, y = h.y - cy * far;
  // several behind one man do not stand on one spot: the nearest straight behind him, the next to his right and left rear
  if (!horse && t.role !== 'flank') { const out = slot(battle, c, w, f) * D.beside; if (out) { x += M.sin(f) * out - cx * 100; y += -M.cos(f) * out - cy * 100; } }
  if (t.role === 'flank') { const rx = M.sin(f), ry = -M.cos(f), side = m.side = first || !m.side ? (c.x - w.x) * rx + (c.y - w.y) * ry >= 0 ? 1 : -1 : m.side; x += rx * side * 450; y += ry * side * 450; }
  const weak = strength(battle, w);
  const stands = wm && w.task && w.task.do === 'attack' && !w.task.done && wm.hot && now - wm.hot > D.joins * (1.5 - p.traits.aggression * 0.1) && now - (wm.joined ?? -1e9) > D.joinNext && M.dist(w, c) < 1500;      // the attack he is to support stands and fires: he adds his weight, one division after another
  if (!horse && (!t.by || t.by === t.who) && (stands || weak < D.weak && now - m.since > 300) && w.task) {        // or the other weakens: he was sent for that, no need to ask
    wm.joined = now;
    c.task = { ...w.task, by: undefined, order: t.order, since: now, done: false }; tell(battle, c, 'engaged', `${w.name} is giving way; I am taking his place.`, false, 0); return; }
  if (first || M.len(m.x - x, m.y - y) > 200) { m.x = x; m.y = y; m.f = f; if (c.subs.length) pass(battle, c, m, { do: 'go', order: t.order, since: now }, x, y, f); place(battle, c, m, { ...t, do: 'support' }, x, y, f, mine.filter(ok)); }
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
  const now = battle.now, D = V.deputy; let here = 0, n = 0; for (const u of all) if (ok(u)) { n += u.men; if (M.len(u.x - m.x, u.y - m.y) < max(m.r, (t.width || 400) * 0.7)) here += u.men; }
  const left = strength(battle, c);
  if (!t.done && n) {
    const close = enemies(battle, all, m.x, m.y, t.do === 'attack' ? max(D.press, m.r) : 350).men;
    if (t.do === 'go' && here > n * 0.6) { t.done = true; tell(battle, c, 'arrived', 'I have reached the place you gave me.', false, 0); }
    // the place is his when his men stand on it; or when he is there himself, a few lag behind, and no enemy is in sight any more
    if (!men && M.len(c.x - m.x, c.y - m.y) < max(m.r, 300)) m.calm = m.calm || now; else m.calm = 0;
    if (t.do === 'attack' && !close && (here > n * 0.35 || m.calm && now - m.calm > D.calm)) { t.done = true; tell(battle, c, 'taken', 'The ground is ours.', false, 0);   // and he stays there
      for (const u of all) if (u.duty && u.duty.do === 'attack' && !u.duty.own) u.duty = { ...u.duty, do: 'hold' }; }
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
    m.front = mine.filter(u => u.arm === 'foot').map(u => u.id); m.second = []; }
  const see = enemies(battle, mine, c.x, c.y, 2000); m.near = see.near; const p = profileOf(battle, c);
  if (see.men && m.near < 700 && mine.length && battle.now - m.since > 60 && !m.drawn) { m.drawn = true; m.f = M.atan2(see.y - c.y, see.x - c.x); m.since = battle.now; place(battle, c, m, { do: 'hold' }, c.x, c.y, m.f, mine.filter(ok)); }
  if (m.drawn) relieve(battle, c, m, { do: 'hold' }, mine);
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
