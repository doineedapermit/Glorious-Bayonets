// Morale and the bayonet: what losses, fear, neighbours and leaders do to a unit, and what broken units do to an army.
// A unit has two stocks (blind/14 1): men, which only fall, and heart, which can go in a minute and come back in ten.
// nerve = 1 - loss / limit - fright. The limit is no fixed number: training, support behind, flanks, cover, hunger for cartridges move it.
(() => {
const V = WAR.values, M = WAR.math, { min, max, abs, sqrt, floor } = Math, { clamp } = M;
const P = V.morale, A = V.assault, R = V.army;
const around = [], look = [];
const formed = u => WAR.isSteady(u) && u.form !== 'crowd';
const lossOf = u => (u.killed + u.wounded) / u.start;
const mindOf = u => u.mind.morale || (u.mind.morale = fresh(1));
const fresh = day => ({
  day,                       // this unit today: factor on its limit
  from: 0, share: 1,         // loss already paid for by a rally; share of the limit left since
  fright: 0, fast: 0, scare: 0,                              // fear; loss of the last minutes; fear caught from neighbours lately
  help: 1, why: null, limit: P.breakAt, near: 1e9, foe: null,           // circumstances and the worst of them, limit, nearest formed enemy
  fought: 0, spent: false, until: 0, orderly: false,         // s in close fight; fit to hold only; not to attack before; left in good order
  safe: false, charge: null, again: 0,
});

// ---------- who stands beside, behind and before him ----------
const circumstances = (battle, u, m) => {
  const near = battle.near(u.x, u.y, max(P.support, 450), -1, around), half = u.front / 2;
  let behind = 0, left = 0, right = 0, leftFoe = 0, rightFoe = 0, rear = 0, upper = 0, mine = u.men, his = 0;
  m.near = 1e9; m.foe = null;
  for (const o of near) {
    if (o === u) continue;
    const dx = o.x - u.x, dy = o.y - u.y, ahead = dx * u.fx + dy * u.fy, aside = dx * u.fy - dy * u.fx, d = sqrt(dx * dx + dy * dy) || 1;
    if (o.side === u.side) {
      if (!formed(o)) continue;
      mine += o.men;
      if (ahead < -15 && ahead > -P.support && abs(aside) < half + o.front / 2 + 60) behind = max(behind, o.nerve);
      else if (abs(ahead) <= 120 && abs(aside) - half - o.front / 2 < 120) { if (aside > 0) right = 1; else left = 1; }
      continue;
    }
    if (o.state === 'routing') { if (d < 300 && ahead > 0) upper = 1; continue; }
    if (!formed(o)) continue;
    his += o.men;
    if (d < m.near) { m.near = d; m.foe = o; }
    if (o.arm === 'guns' || d > (o.arm === 'horse' ? 450 : 250)) continue;
    const arc = ahead / d;
    if (arc <= 0.5 && abs(aside) >= half && -(dx * o.fx + dy * o.fy) / d < 0.5) continue;     // beside him, but busy with somebody else
    if (arc > 0.5 || abs(aside) < half) { if (ahead > 0) { if (o.state === 'shaken') upper = max(upper, 0.5); } else rear = 1; }
    else if (arc < -0.3) rear = 1; else if (aside > 0) rightFoe = 1; else leftFoe = 1;
  }
  let worst = 0, others = 0, why = null;                                                     // the worst trouble counts whole, each other half
  const bad = key => { const v = P[key]; if (v > worst) { others += worst; worst = v; why = key; } else others += v; };
  let help = 1 + P.behind * behind + (left && right ? P.beside : 0) + P.upper * upper;
  if (u.form !== 'square' && u.form !== 'open') {
    if (rear && !behind && !(u.want.act === 'go' && u.speed > 0.1)) bad('rear');   // on the march back they are behind him of course: see below
    else if (leftFoe && !left || rightFoe && !right) bad('turned');
  }
  if (his > 2 * mine) bad('many');
  const c = battle.commanders.get(u.commander), chief = WAR.chief(battle, u.side);
  if (c.state === 'ready' && M.dist(c, u) < P.leaderNear || chief && chief.state === 'ready' && M.dist(chief, u) < P.leaderNear) help += P.leader;
  const cover = battle.ground.cover(u.x, u.y);
  help += cover === 'village' || cover === 'works' ? P.cover : cover === 'wood' ? P.wood : 0;
  if (m.near < 250) {
    if (u.arm === 'foot' && (u.form === 'march' || u.was && u.form !== 'square' && m.near < 120)) bad('caught');
    if (u.arm === 'foot' && u.rounds < P.dry[0]) { const v = P.dry[1] * (1 - u.rounds / P.dry[0]); if (v > worst) { others += worst; worst = v; why = 'dry'; } else others += v; };
  }
  if (m.fought > P.wornAfter) bad('worn');
  // going back with the enemy behind him, in order or not
  if (m.foe && m.near < 300 && u.want.act === 'go' && u.speed > 0.1
    && (u.want.x - u.x) * (m.foe.x - u.x) + (u.want.y - u.y) * (m.foe.y - u.y) < 0) bad('retreating');
  m.why = why;
  m.help = clamp(help - worst - others / 2, 0.2, 2);
};
const limitOf = (battle, u, m) => P.breakAt * V.grade[u.grade].nerve * m.day * m.share * m.help * (1 - P.tired * u.fatigue)
  * (1 - P.disorder * u.disorder) * (battle.sides[u.side].state === 'broken' ? R.dissolve : 1);

// ---------- where a broken unit runs: behind the nearest friends who stand, away from the enemy; else off the field ----------
const refuge = (battle, u, m) => {
  const base = battle.sides[u.side].base;
  let ax = base.x - u.x, ay = base.y - u.y;                                     // away from
  if (m.foe) { ax = u.x - m.foe.x; ay = u.y - m.foe.y; }
  const a = M.len(ax, ay) || 1; ax /= a; ay /= a;
  let best = 1500, to = null;
  for (const o of battle.near(u.x, u.y, best, u.side, look)) {
    if (o === u || !formed(o) || o.nerve < P.shaken) continue;
    const dx = o.x - u.x, dy = o.y - u.y, d = M.len(dx, dy);
    if (d < 120 || d >= best || (dx * ax + dy * ay) / d < 0.3 || mindOf(o).near < P.press) continue;
    best = d; to = { x: o.x + ax * 120, y: o.y + ay * 120 };
  }
  m.safe = !!to;
  return to || { x: base.x, y: base.y };
};
const tell = (battle, u, kind, text, needs = false) => WAR.report(battle, { side: u.side, from: u.id, kind, text, needs });
const breaks = (battle, u, m) => {
  const near = m.near;
  WAR.setState(battle, u, 'routing'); WAR.setForm(u, 'crowd');
  u.routs++; u.disorder = 1; u.nerve = 0; m.charge = null; u.flee = refuge(battle, u, m);
  if (u.arm === 'guns' && near < 150) WAR.loseGuns(u, u.guns);                  // no time to limber
  for (const o of battle.near(u.x, u.y, P.panicFar, u.side, look)) if (o !== u && WAR.isSteady(o)) battle.mind.morale.scared.push(o);
  const c = battle.commanders.get(u.commander), b = battle.mind.morale.groups[c.index];
  if (!b.told) tell(battle, u, 'broken', `${u.name} has broken and is going back.`);
};
// may a running unit be stopped here?
const canRally = (battle, u, m) => {
  const s = battle.sides[u.side];
  if (s.state === 'broken' || u.routs > (lossOf(u) < P.panicLoss ? 2 : 1)) return 0;
  const ran = battle.now - u.stateSince; if (ran < P.runLeast[0]) return 0;
  let friends = false;
  for (const o of battle.near(u.x, u.y, P.pressHorse, -1, look)) {
    if (!formed(o)) continue;
    const d = M.dist(o, u);
    if (o.side !== u.side) { if (o.arm === 'horse' || o.arm === 'foot' && d < P.press) return 0; }
    else if (d < 400 && o.nerve >= P.shaken) friends = true;
  }
  if (!friends && ran < P.runLeast[1]) return 0;
  const c = battle.commanders.get(u.commander), chief = WAR.chief(battle, u.side);
  const led = c.state === 'ready' && M.dist(c, u) < P.leaderNear || chief && chief.state === 'ready' && M.dist(chief, u) < P.leaderNear;
  return V.grade[u.grade].rally * (friends ? P.rallyBehind : 1) * (led ? P.rallyLeader : 1);
};
// men who cannot get away give themselves up
const caught = (battle, u, m) => {
  const way = M.len(u.flee.x - u.x, u.flee.y - u.y) || 1, hx = (u.flee.x - u.x) / way, hy = (u.flee.y - u.y) / way;
  let heels = 0, shut = 0;
  for (const o of battle.near(u.x, u.y, 250, 1 - u.side, look)) {
    if (!formed(o) || o.arm === 'guns') continue;
    const dx = o.x - u.x, dy = o.y - u.y, d = M.len(dx, dy) || 1;
    if (o.arm === 'foot' && d < 80) heels = 1;
    if ((dx * hx + dy * hy) / d > 0.6) shut += o.men;
  }
  const closed = clamp(shut / max(1, u.men));
  return heels * P.caughtFoot + closed * P.trapped;
};

const unitStep = (battle, u) => {
  const m = mindOf(u), b = u.blow, dt = battle.dt, minute = dt / 60, dice = battle.dice.morale;
  const touched = b.hit > 0 || b.shock > 0;
  if (!touched && !u.sees.length && m.fright === 0 && u.state === 'steady' && battle.now - u.hitAt > 300 && u.nerve >= 1 - lossOf(u)) return;
  if (WAR.due(battle, u.index, P.lookEvery) || b.shock > 0) circumstances(battle, u, m);
  const limit = m.limit = max(0.01, limitOf(battle, u, m)), calm = battle.now - u.hitAt > 60;
  if (m.near < 250 && (battle.now - u.firedAt < 60 || !calm)) m.fought += dt; else if (calm) m.fought = max(0, m.fought - dt / 2);
  m.fast = m.fast * (1 - dt / P.fastFor) + b.hit / u.start;
  m.scare = max(0, m.scare - P.panicMost * dt / 600);
  m.fright = clamp(m.fright - P.settle[calm && m.near > P.press ? 1 : 0] * minute, 0, 2)
    + b.shock * P.breakAt / limit + b.flank / u.start * P.flank / limit;
  const loss = lossOf(u);
  if (u.state === 'routing') {
    WAR.stray(u, u.men * P.strayed * minute);
    if (!WAR.due(battle, u.index, 15)) return;
    const taken = caught(battle, u, m); if (taken) WAR.take(u, u.men * taken / 4);
    const way = M.dist(u, u.flee);
    if (way < 60) {
      if (m.safe) { if (battle.now - u.stateSince > 900) { m.safe = false; u.flee = { ...battle.sides[u.side].base }; } }
      else { WAR.setState(battle, u, 'left'); return; }
    }
    const p = canRally(battle, u, m);
    if (p && dice.chance(p / 4)) { WAR.setState(battle, u, 'rallying'); m.fright = 0; }
    return;
  }
  if (u.state === 'rallying') {
    WAR.stray(u, -u.strayed * P.back * minute);
    if (m.near < P.press && !calm || b.shock > 0.2) { breaks(battle, u, m); return; }
    u.nerve = 0.3;
    if (battle.now - u.stateSince < P.rallyFor / V.grade[u.grade].drill) return;
    WAR.setState(battle, u, 'shaken'); WAR.setForm(u, u.arm === 'guns' ? 'limbered' : u.arm === 'horse' ? 'line' : 'column');
    u.disorder = 0.3; m.from = loss; m.share = P.rallied; m.fright = 0.45; m.fast = 0; m.until = battle.now + P.rest;
    const e = m.foe || WAR.enemy(battle, u.side).base;
    u.duty = { do: 'hold', x: u.x, y: u.y, facing: M.atan2(e.y - u.y, e.x - u.x), line: 3, role: 'reserve' };
    tell(battle, u, 'rallied', `${u.name} is in order again, about ${max(50, Math.round(u.men / 50) * 50)} men.`);
    return;
  }
  if (u.strayed && calm && m.near > P.press) WAR.stray(u, -u.strayed * P.back * minute);
  u.nerve = clamp(1 - (loss - m.from) / limit - m.fright - P.fast * max(0, m.fast - P.fastFree) / limit);
  m.spent = loss > P.spent || m.fought > P.wornAfter || battle.now < m.until || u.routs > 1;
  const threat = !calm || m.near < 250;
  if (u.nerve <= 0 || threat && u.nerve < P.wavering && dice.chance(WAR.perStep(P.go * (1 - u.nerve / P.wavering)))) { m.goes = true; return; }
  WAR.setState(battle, u, u.nerve < P.shaken ? 'shaken' : 'steady');
};

// ---------- generals under fire: danger adds up, and each has his own luck, drawn in the morning ----------
const leaders = battle => {
  const mind = battle.mind.morale;
  for (const c of battle.chain) {
    const g = mind.groups[c.index];
    if (c.state === 'hit') { if (!g.hit) fallen(battle, c, g); continue; }
    g.hit = false;
    if (battle.mods.orders.hitsLeaders) continue;
    let hits = 0, men = 0;
    for (const u of battle.near(c.x, c.y, 300, c.side, look)) { hits += u.blow.hit; men += u.men; }
    if (!hits) continue;
    g.danger += hits / (men + hits) * P.leaderRisk;
    c.mind.danger = min(1, g.danger / g.luck);
    if (g.danger >= g.luck) { c.state = 'hit'; fallen(battle, c, g); }
  }
};
const fallen = (battle, c, g) => {
  g.hit = true; g.danger = 0; g.luck = luck(battle.dice.morale());               // his successor has luck of his own
  for (const id of c.units) { const u = battle.byId.get(id); if (WAR.isSteady(u) && M.dist(u, c) < 600) WAR.shock(u, P.leaderHit); }
  if (battle.sides[c.side].chief === c.id) battle.mind.morale.armies[c.side].chiefHit = battle.now;
  if (!battle.mods.orders.hitsLeaders) WAR.report(battle, { side: c.side, from: c.id, kind: 'commander-hit', text: `${c.name} is hit.`,
    needs: c.rank !== 'brigade' });
};
// x with exp(-x) = p, by halving: no logarithm of the machine's own
const luck = p => { let a = 0, b = 12; for (let i = 0; i < 40; i++) { const q = (a + b) / 2; if (M.exp(-q) > p) a = q; else b = q; } return (a + b) / 2; };

// ---------- the army ----------
// Weighs each unit by its men of the morning. W as in values.js; the parts are kept so that the general's panel can say why.
WAR.armyParts = (battle, s) => {
  const p = { broken: 0, spent: 0, shaken: 0, fresh: 0, road: 0, chief: 0, W: 0 }, own = { x: 0, y: 0, men: 0 };
  for (const u of battle.units) {
    if (u.side !== s.index) continue;
    const m = mindOf(u), w = u.start / s.start;
    if (u.state === 'away') { if (u.arrives.t - battle.now < R.expect) p.fresh += w; continue; }
    if (u.state === 'left' && m.orderly) continue;
    if (WAR.isOut(u) || u.state === 'routing') { p.broken += w; continue; }
    own.x += u.x * u.men; own.y += u.y * u.men; own.men += u.men;
    if (u.state === 'rallying') p.broken += w * R.rallying;
    else if (m.spent) p.spent += w;
    else if (u.state === 'shaken') p.shaken += w;
    else if (lossOf(u) < R.freshLoss && m.fought < 300) p.fresh += w;
  }
  if (own.men) p.road = roadClosed(battle, s, own.x / own.men, own.y / own.men, own.men);
  const hit = battle.mind.morale.armies[s.index].chiefHit;
  p.chief = hit === null ? 0 : clamp(1 - (battle.now - hit) / 3600);
  p.W = p.broken + R.spent * p.spent + R.shaken * p.shaken - R.fresh * p.fresh + R.road * p.road + R.chief * p.chief;
  return p;
};
// formed enemies on the way from the middle of the army to where its road leaves the field, 0 none .. 1 closed
const roadClosed = (battle, s, x, y, men) => {
  let least = 1;
  const ways = [[[x, y], [s.base.x, s.base.y]]];
  for (const r of s.roads) if (r.length) ways.push([[x, y], ...r]);
  for (const way of ways) {
    let there = 0;
    for (const e of battle.live) {
      if (e.side === s.index || !formed(e) || e.arm === 'guns') continue;
      for (let i = 1; i < way.length; i++) {
        const [ax, ay] = way[i - 1], dx = way[i][0] - ax, dy = way[i][1] - ay, q = dx * dx + dy * dy; if (!q) continue;
        const t = clamp(((e.x - ax) * dx + (e.y - ay) * dy) / q);
        if (i === 1 && t * sqrt(q) < 800) continue;                             // beside the army itself: that is its front
        if (M.len(ax + dx * t - e.x, ay + dy * t - e.y) < R.roadNear) { there += e.men; break; }
      }
    }
    least = min(least, clamp(there / (R.roadShare * men)));
  }
  return least;
};
const armies = battle => {
  const mind = battle.mind.morale, states = battle.sides.map(s => s.state), parts = battle.sides.map(s => WAR.armyParts(battle, s));
  for (const s of battle.sides) {
    const a = mind.armies[s.index], p = a.parts = parts[s.index];
    s.will = clamp(1 - max(0, p.W) / R.breakAt);
    if (s.state === 'broken' || states[1 - s.index] === 'broken') continue;      // an army that sees the other run stands
    if (p.W >= R.breakAt) {
      const sudden = s.state === 'fighting'; s.state = 'broken';
      if (sudden) { s.since = battle.now; WAR.order(battle, s.index, { to: s.chief, task: { do: 'withdraw', x: s.base.x, y: s.base.y } }); }
      continue;                                                                  // one that was withdrawing had given way before
    }
    if (p.W >= R.lost && s.state === 'fighting' && battle.now - a.warned > 1800) {
      a.warned = battle.now;
      const why = p.road > 0.5 ? 'The enemy is near our road.' : p.fresh < 0.05 ? 'There is no fresh reserve left.' : 'Too much has broken.';
      WAR.report(battle, { side: s.index, from: s.chief, kind: 'wavering', needs: true,
        text: `The army will not stand much longer. ${why} If it is to be saved, it must break off now.` });
    }
  }
};
// a division of which half has gone: its general says so himself
const groups = battle => {
  for (const c of battle.chain) {
    const g = battle.mind.morale.groups[c.index]; if (g.told || !c.units.length) continue;
    let n = 0, ran = 0;
    for (const id of c.units) { const u = battle.byId.get(id); n += u.start; if (!WAR.isSteady(u) && u.state !== 'away' && !mindOf(u).orderly) ran += u.start; }
    if (ran * 2 <= n || n < 1500) continue;
    g.told = true;
    WAR.report(battle, { side: c.side, from: c.id, kind: 'help', needs: true, text: `More than half of ${c.name}'s men have given way. He cannot hold without help.` });
  }
};

WAR.module('morale', {
  init(battle) {
    const dice = battle.dice.morale;
    battle.mind.morale = { scared: [], armies: [0, 1].map(() => ({ chiefHit: null, warned: -1e9, parts: null })),
      groups: battle.chain.map(() => ({ danger: 0, luck: luck(dice()), hit: false, told: false })) };
    for (const u of battle.units) u.mind.morale = fresh(dice.spread(P.day));
  },
  step(battle) {
    const mind = battle.mind.morale;
    for (const u of battle.live) if (u.state !== 'gone') unitStep(battle, u);
    for (const u of battle.live) {                                               // all who go, go at the same moment
      const m = mindOf(u); if (!m.goes) continue;
      m.goes = false; breaks(battle, u, m);
    }
    for (const u of mind.scared) {
      const m = mindOf(u), add = min(P.panic, P.panicMost - m.scare); if (add <= 0) continue;
      m.scare += add; WAR.shock(u, add);
    }
    mind.scared.length = 0;
    leaders(battle);
    if (battle.tick % 12) return;
    for (const u of battle.live) {                                               // those who march off in order are not lost
      const s = battle.sides[u.side];
      if (WAR.isSteady(u) && (s.state !== 'fighting' || u.duty && u.duty.do === 'withdraw') && M.dist(u, s.base) < 150) {
        mindOf(u).orderly = true; WAR.setState(battle, u, 'left');
      }
    }
    groups(battle); armies(battle);
  },
});

// For colonels and deputies about their own men: fit to hold only. Not for judging an enemy.
WAR.isSpent = u => !!(u.mind.morale && u.mind.morale.spent);

// ---------- foot with the bayonet: a test of will, hardly ever a fight, except among houses ----------
const flankOf = (from, u) => { const dx = from.x - u.x, dy = from.y - u.y, d = M.len(dx, dy) || 1;     // 0 in front .. 1 behind
  return clamp(0.5 - (dx * u.fx + dy * u.fy) / d); };
const stop = (battle, u, m, wait) => { m.charge = null; m.again = battle.now + wait; Object.assign(u.want, { act: 'hold', x: u.x, y: u.y, target: null }); };
const wins = (loser, winner) => {
  WAR.hit(loser, loser.men * A.bayonet, { close: true });
  WAR.shock(loser, 2 * max(1, mindOf(loser).limit / P.breakAt));
  WAR.take(loser, loser.men * A.quarter);
  winner.disorder = clamp(winner.disorder + A.disorder);
};
// How the two sides stand round the point of a charge: a battalion does not run from one enemy but from all it sees coming, and takes heart from
// all it has beside it. Root of the formed foot there, within bounds
const mates = [], oddsAt = (battle, u, foe) => {
  let a = 0, b = 0; for (const o of battle.near((u.x + foe.x) / 2, (u.y + foe.y) / 2, A.round, -1, mates)) if (o.arm === 'foot' && formed(o)) { if (o.side === u.side) a += o.men * (o.nerve + 1) / 2; else b += o.men * (o.nerve + 1) / 2; }
  return clamp(sqrt(max(a, u.men) / max(1, b)), 1 / A.odds, A.odds);
};
WAR.oddsAt = oddsAt;
// What a charge comes to is judged for all from the same moment; only then does anything change.
const judge = (battle, u, acts) => {
  const dice = battle.dice.assault, foe = battle.byId.get(u.want.target), m = mindOf(u);
  if (!foe || WAR.isOut(foe) || foe.state === 'routing' || foe.state === 'rallying') return;
  if (battle.now < m.again) { acts.push(() => stop(battle, u, m, m.again - battle.now)); return; }
  const d = M.dist(u, foe); if (d > A.from) { m.charge = null; return; }
  if (!m.charge || m.charge.at !== foe.id) m.charge = { at: foe.id, since: battle.now, where: M.lerp(A.decides[0], A.decides[1], dice()) };
  if (foe.arm === 'guns') {                                                      // gunners serve to the last, then run
    if (d <= A.contact + 10) acts.push(() => { touch(battle, u, foe); WAR.loseGuns(foe, foe.guns); wins(foe, u); m.charge = null; });
    return;
  }
  const cover = battle.ground.cover(foe.x, foe.y), village = cover === 'village' || cover === 'works';
  const meets = foe.arm === 'foot' && foe.want.act === 'charge' && foe.want.target === u.id && WAR.isSteady(foe);
  if (meets && foe.index < u.index) return;                                      // one meeting, judged once
  if (village && foe.arm === 'foot') {                                           // house by house until one side has had enough
    if (d > A.streetFar) return;
    const k = battle.dt / 60, a = min(foe.men, u.men * 1.5) * k * dice.spread(0.5), b = min(u.men, foe.men * 1.5) * k * dice.spread(0.5);
    const even = (A.street[0] + A.street[1]) / 2;
    acts.push(() => {
      touch(battle, u, foe);
      WAR.hit(u, a * (meets ? even : A.street[0]), { close: true }); WAR.hit(foe, b * (meets ? even : A.street[1]), { close: true });
      if (battle.now - m.charge.since > A.lasts || u.nerve < A.enough) {
        stop(battle, u, m, A.again[0]);                                          // back to where they formed up
        u.want.x = u.x + (u.x - foe.x) / (d || 1) * 150; u.want.y = u.y + (u.y - foe.y) / (d || 1) * 150;
      }
    });
    return;
  }
  if (d > max(A.contact, m.charge.where)) return;
  const will = a => sqrt(a.men) * a.nerve * V.grade[a.grade].nerve * sqrt(mindOf(a).help) * (1 - a.disorder * A.loose) * dice.spread(0.35);
  const turned = flankOf(u, foe), ready = foe.form === 'line' && !foe.was;
  const mine = will(u) * (1 + 2 * turned) * oddsAt(battle, u, foe), his = will(foe) * (meets ? 1 + 2 * flankOf(foe, u) : A.stands) * (village ? A.cover : 1)
    * (ready && foe.rounds >= 1 && turned < 0.3 && !meets ? A.loaded : 1) * (ready || foe.form === 'square' || meets ? 1 : A.surprised);
  const share = mine / (mine + his + 1e-9);
  acts.push(() => {
    if (meets) {
      if (share > A.goes) { touch(battle, u, foe); wins(foe, u); m.charge = null; }
      else if (share < 1 - A.goes) { touch(battle, u, foe); wins(u, foe); mindOf(foe).charge = null; }
      else { stop(battle, u, m, A.again[1]); stop(battle, foe, mindOf(foe), A.again[1]); }
    } else if (share > A.goes) { touch(battle, u, foe); wins(foe, u); m.charge = null; }
    else if (share < A.fails) { WAR.shock(u, A.recoil); stop(battle, u, m, A.again[0]); u.disorder = clamp(u.disorder + 0.2); }
    else stop(battle, u, m, A.again[1]);                                         // both stand at forty paces and fire
  });
};
const touch = (battle, a, b) => { a.meleeAt = b.meleeAt = battle.now; };
WAR.module('assault', { step(battle) {
  let acts = null;
  for (const u of battle.live) if (u.arm === 'foot' && u.want.act === 'charge' && WAR.isSteady(u)) judge(battle, u, acts ||= []);
  if (acts) for (const act of acts) act();
} });
})();
