// Horse: charges on foot, guns and horse, pursuit and prisoners, rally, breath. The bayonet and the fight for villages are `assault` in morale.js.
// A charge is a contest of nerve settled in one moment, mostly before bodies meet; killing and prisoners come from the chase after it.
// Both sides of the contest are sums of plain reasons (values.horse), after the sums of aware/11 5.1.
// State: unit.mind.horse { busy, phase, charges, ... }. While busy is true the regiment is out of its colonel's hand: he must leave `want` alone.
// Phases: '' | pursue | guns | back | rally | counter | evade.
(() => {
const V = WAR.values, M = WAR.math, { min, max, abs } = Math, clamp = M.clamp;
const HEAVY = { cuirassier: 1, guard: 1, carabinier: 1 }, LANCE = { lancer: 1, cossack: 1 }, LOOSE = { cossack: 1 };
const ROUT = 6;                                                                              // breaks anybody, guards with support too
const around = [], chargers = [], foes = [], group = [], hunted = new Map();

const odds = (d, steep) => 1 / (1 + M.exp(-d * steep));
// metres from a unit's leader to the nearest edge of the ground another unit covers
const gap = (u, e) => {
  const dx = u.x - e.x, dy = u.y - e.y, ahead = dx * e.fx + dy * e.fy, aside = abs(dx * e.fy - dy * e.fx) - e.front / 2;
  return M.len(ahead > 0 ? ahead : ahead < -e.depth ? -e.depth - ahead : 0, aside > 0 ? aside : 0);
};
// the same from the nearest of five points along the charger's own front
const edge = (u, e) => {
  const x = u.x, y = u.y; let d = 1e9;
  for (let k = -2; k <= 2; k++) { at.x = x + u.fy * k * u.front / 4; at.y = y - u.fx * k * u.front / 4; d = min(d, gap(at, e)); }
  return d;
};
const at = { x: 0, y: 0 };
// 0 struck in front, 1 from the side, 2 from behind; (dx, dy) = direction of the blow, length 1
const side = (e, dx, dy) => { const front = -(dx * e.fx + dy * e.fy); return clamp((0.7 - front) / 0.7) + clamp(-front); };
const formed = u => WAR.isSteady(u) && u.form !== 'march' && u.form !== 'limbered' && u.disorder < 0.6;
const memory = u => u.mind.horse || (u.mind.horse = { busy: false, phase: '', until: 0, charges: 0, lungs: 1, blown: false, px: u.x, py: u.y, dx: u.fx, dy: u.fy,
  x0: u.x, y0: u.y, run: 0, seen: null, on: null, far: 0, next: 0, guard: 0, lost: 0, struck: -1e9, since: 0, near: 0 });
const skill = u => V.grade[u.grade].nerve - 1;
const isOn = u => u.want.act === 'charge' && WAR.isSteady(u);

// ---------- what surrounds the man who is charged ----------
const scene = { cover: 0, panic: false, busy: false, support: false };
const survey = (battle, e) => {
  const now = battle.now; let left = false, right = false; scene.panic = scene.busy = scene.support = false;
  for (const f of battle.near(e.x, e.y, 420, -1, around)) {
    if (f === e) continue;
    const dx = f.x - e.x, dy = f.y - e.y, d = M.len(dx, dy), across = dx * e.fy - dy * e.fx, ahead = dx * e.fx + dy * e.fy;
    if (f.side === e.side) {
      if (f.state === 'routing') { if (d < 250 && now - f.stateSince < 120) scene.panic = true; continue; }
      if (!formed(f) || f.arm === 'guns') continue;
      if (abs(across) - e.front / 2 - f.front / 2 < 60 && abs(across) > e.front / 3 && abs(ahead) < 90) { if (across > 0) right = true; else left = true; }
      if (ahead < -60) scene.support = true;
    } else if (f.arm === 'foot' && d < 170 && WAR.isSteady(f)) scene.busy = true;
  }
  const away = e.front / 2 + 25, closed = s => battle.ground.cover(e.x + e.fy * away * s, e.y - e.fx * away * s) !== 'open'
    && battle.ground.cover(e.x + e.fy * away * s, e.y - e.fx * away * s) !== 'crops' && battle.ground.cover(e.x + e.fy * away * s, e.y - e.fx * away * s) !== 'road';
  scene.cover = (left || closed(-1) ? 1 : 0) + (right || closed(1) ? 1 : 0);
  return scene;
};

// ---------- the two sums ----------
const breath = wind => M.table(V.horse.wind, wind);
const gait = u => { const s = u.speed * 60, P = V.pace.horse; return s > P.gallop * 0.85 ? V.horse.gallop : s > P.trot * 0.8 ? V.horse.trot : 0; };
// foot (or a battery) against horse
const firm = (battle, e, blow, warned) => {
  const H = V.horse, s = survey(battle, e), rain = clamp(((battle.weather.rain || 0) - 0.1) / 0.4);
  let f = H.nerve * e.nerve + H.skill * skill(e) - H.disorder * e.disorder;
  const shape = e.was ? (e.form === 'square' && e.mix > 0.85 ? 'square' : 'changing') : e.form;
  f += H.form[shape] ?? 0;
  if (shape === 'line') f += s.cover * H.covered;
  if (shape !== 'square') f -= (blow > 1 ? H.flank + (blow - 1) * H.rear : blow * H.flank) + clamp(1 - warned / H.warning) * H.surprise;
  if (e.arm === 'foot' && e.rounds >= 1) f += H.loaded * (1 - rain) * (shape === 'square' || battle.now - e.firedAt > 15 ? 1 : 0.5);   // a square never empties all its muskets
  f -= H.rain * rain + H.gunned * clamp(battle.mind.horse.gunned[e.index] / H.gunnedFull) + (s.panic ? H.panic : 0) + (s.busy && shape !== 'square' ? H.busy : 0);
  return f;
};
// horse against foot and guns
const dash = (battle, u, e, riders) => {
  const H = V.horse, m = memory(u), rain = clamp(((battle.weather.rain || 0) - 0.1) / 0.4), many = riders / max(1, e.men);
  let c = H.base + H.own * u.nerve + 0.5 * H.skill * skill(u) + H.order * (1 - 2 * u.disorder) + breath(u.wind) + (gait(u) - H.gallop);
  if (HEAVY[u.type]) c += H.heavy;
  if (LANCE[u.type]) c += e.form === 'square' ? H.lanceRain * rain : H.lance;
  if (battle.now - memory(e).struck < 300) c += H.wave;
  return c + (many < 0.3 ? (many / 0.3 - 1) * H.few : min(1, (many - 0.3) * 0.5));
};
// horse against horse
const press = (battle, u, blow, moving) => {
  const H = V.horse, m = memory(u);
  let c = H.own * 1.5 * u.nerve + 0.6 * H.skill * skill(u) + H.orderHorse * (1 - 2 * u.disorder) + breath(u.wind) + (moving ? gait(u) : 0) - min(2, blow) * H.flankHorse;
  if (HEAVY[u.type] && m.run < 450) c += H.heavy;                                            // the light horse is the better beyond that, blind/11 1
  if (LANCE[u.type] && u.disorder < 0.3) c += H.lance;
  return c + (behind(battle, u) ? H.support : 0);
};
const pressed = (battle, u) => { for (const e of battle.near(u.x, u.y, 250, 1 - u.side, around)) if (formed(e)) return true; return false; };
// a formed regiment of ours some way back that has not been let go
const behind = (battle, u) => {
  const m = memory(u);
  for (const f of battle.near(u.x, u.y, V.horse.supportFar, u.side, around)) if (f !== u && f.arm === 'horse' && formed(f) && f.want.act !== 'charge' && !memory(f).busy
    && f.wind > 0.5 && (f.x - u.x) * m.dx + (f.y - u.y) * m.dy < 0) return true;
  return false;
};

// ---------- phases ----------
const hold = u => { const w = u.want; u.want = { x: u.x, y: u.y, facing: u.facing, form: w.form || 'line', pace: 'march', act: 'hold', target: null }; };
const ride = (u, x, y, pace, act = 'go', target = null) => { u.want = { x, y, facing: M.atan2(y - u.y, x - u.x), form: 'line', pace, act, target }; };
const enter = (battle, u, phase, seconds) => { const m = memory(u); m.phase = phase; m.busy = phase !== ''; m.until = battle.now + seconds; m.since = battle.now;
  u.mind.tired = m.busy ? m.until : battle.now; };
const retire = (battle, u) => {                                                                // back towards where the charge began, then rally
  const m = memory(u), d = M.len(m.x0 - u.x, m.y0 - u.y) || 1, way = min(V.horse.back, d);
  m.x = u.x + (m.x0 - u.x) / d * way; m.y = u.y + (m.y0 - u.y) / d * way; m.on = null;
  enter(battle, u, 'back', 150); ride(u, m.x, m.y, 'trot', 'hold');
};
const rally = (battle, u) => { enter(battle, u, 'rally', V.horse.rally / V.grade[u.grade].drill); hold(u); };
const chase = (battle, u, foe) => { const m = memory(u); m.on = foe.id; m.far = u.gone + (behind(battle, u) ? V.horse.chaseShort : V.horse.chaseLong) / V.grade[u.grade].drill;
  if (u.duty && u.duty.do === 'pursue') m.far = Infinity;
  m.next = battle.now + 15; enter(battle, u, 'pursue', 1200); ride(u, foe.x, foe.y, 'gallop', 'charge', foe.id); };
const mess = (u, n) => { u.disorder = clamp(u.disorder + n); };

// ---------- the moment of contact: everybody who reaches the same enemy in the same step counts together ----------
const shock = (battle, e, list) => {
  const H = V.horse, dice = battle.dice.horse, now = battle.now, first = list[0];
  let riders = 0, blow = 0, best = -1e9, warned = 1e9;
  for (const u of list) { const m = memory(u); riders += u.men; blow = max(blow, side(e, m.dx, m.dy)); warned = min(warned, m.seen === null ? 0 : now - m.seen); u.meleeAt = now; m.charges++;
    m.lungs = max(0.4, m.lungs - H.wear); u.wind = clamp(u.wind - H.melee); }
  e.meleeAt = now;
  if (e.arm === 'horse') return clash(battle, e, list, riders, blow);
  for (const u of list) best = max(best, dash(battle, u, e, riders));
  const edge = best - firm(battle, e, blow, warned), wins = dice.chance(odds(edge, H.steep));
  memory(e).struck = now;
  if (!wins) {
    const square = e.form === 'square', hurt = square ? H.heldSquare : H.heldLine;
    WAR.hit(e, min(e.men, riders) * (square ? H.hurtSquare : H.hurtLine), { close: true }); mess(e, square ? 0.04 : 0.12);
    for (const u of list) { WAR.hit(u, u.men * hurt * dice.spread(0.5), { close: true }); WAR.shock(u, H.repulse); mess(u, 0.5); retire(battle, u); }
    return;
  }
  if (e.arm === 'guns') {                                                                     // with foot near the crews run there and come back; else the guns are lost
    const safe = sheltered(battle, e), fire = battle.mods.fire;
    WAR.hit(e, e.men * (safe ? 0.05 : 0.2), { close: true, flank: 1 }); mess(e, 0.6);
    if (!safe && lonely(battle, e) || !fire.overrun) { WAR.loseGuns(e, e.guns); WAR.shock(e, ROUT); } else fire.overrun(battle, e, first);   // nobody near: the drivers are turned about at sword point, blind/10 5.6, blind/11
    for (const u of list) { mess(u, H.won); enter(battle, u, 'guns', safe ? H.onGuns : 2 * H.onGuns); memory(u).on = e.id; hold(u); }
    return;
  }
  const rout = clamp(edge / 5), caught = clamp(blow) * 0.35 + clamp(1 - warned / H.warning) * 0.25 + (e.state === 'shaken' ? 0.6 : 0);
  WAR.hit(e, min(e.men * M.lerp(0.04, 0.15, rout), riders * 0.3) * dice.spread(0.4), { close: true, flank: 1 });
  WAR.take(e, min(e.men * 0.5, riders) * H.yield * min(1, caught) * dice.spread(0.5));
  WAR.shock(e, ROUT);
  for (const u of list) { mess(u, H.won); chase(battle, u, e); }
};
const clash = (battle, e, list, riders, blow) => {                                           // horse against horse
  const H = V.horse, dice = battle.dice.horse, met = isOn(e) && e.speed * 60 > V.pace.horse.trot * 0.8;
  let mine = -1e9, turned = 0, sabres = 0;                                                    // scattered men hardly count
  for (const u of list) { sabres += u.men * (1 - 0.9 * u.disorder); const m = memory(u), n = memory(e); mine = max(mine, press(battle, u, 0, true)); turned = max(turned, side(e, m.dx, m.dy)); }
  const his = press(battle, e, turned, met), here = e.men * (1 - 0.9 * e.disorder), edge = mine - his + (sabres - here) / (sabres + here) * H.numbers;
  if (met) { const m = memory(e); m.charges++; m.lungs = max(0.4, m.lungs - H.wear); e.wind = clamp(e.wind - H.melee); m.met = battle.tick; }
  const p = odds(edge, H.steepHorse), roll = dice(), through = met && turned < 0.5 ? H.through * 4 * p * (1 - p) : 0;
  if (roll < through) {                                                                       // they open their files and ride through each other
    for (const u of list) { WAR.hit(u, u.men * H.passed * dice.spread(0.5), { close: true }); mess(u, 0.6); rally(battle, u); }
    WAR.hit(e, e.men * H.passed * dice.spread(0.5), { close: true }); mess(e, 0.6); rally(battle, e); return;
  }
  if (roll < through + (1 - through) * p) { beat(battle, e, riders, list[0]); for (const u of list) { scratch(battle, u); chase(battle, u, e); } }
  else { for (const u of list) { beat(battle, u, e.men, e); } scratch(battle, e); if (met) chase(battle, e, nearest(e, list)); }
};
const nearest = (e, list) => { let b = list[0]; for (const u of list) if (M.dist(u, e) < M.dist(b, e)) b = u; return b; };
const scratch = (battle, u) => { WAR.hit(u, u.men * V.horse.passed * battle.dice.horse.spread(0.5), { close: true }); mess(u, V.horse.won); };
const beat = (battle, u, riders, by) => {                                                    // turned about; behind a formed support he rallies, else he runs
  const H = V.horse, m = memory(u), held = behind(battle, u); m.lost++;
  WAR.hit(u, min(u.men, riders) * H.beaten * battle.dice.horse.spread(0.5), { close: true, flank: 1 }); mess(u, 0.7);
  WAR.shock(u, held ? H.turned : ROUT);
  if (held) { const d = M.len(u.x - by.x, u.y - by.y) || 1; if (m.charges < 1) { m.x0 = u.x + (u.x - by.x) / d * H.back; m.y0 = u.y + (u.y - by.y) / d * H.back; } retire(battle, u); u.want.pace = 'gallop'; }
  else { m.busy = false; m.phase = ''; }
};
const sheltered = (battle, e) => { for (const f of battle.near(e.x, e.y, V.horse.shelter + 100, e.side, around)) if (f.arm === 'foot' && formed(f) && gap(e, f) < V.horse.shelter) return true; return false; };

// ---------- among running men ----------
const sabre = (battle, u, e) => {
  const H = V.horse, m = memory(u), minutes = battle.dt / 60, hands = max(0, u.men - m.guard) * (1 - 0.5 * u.disorder) * M.lerp(0.4, 1, clamp(u.wind * 2)),
    c = battle.ground.cover(e.x, e.y), hard = c === 'open' || c === 'crops' || c === 'road' ? 1 : 0.5, slow = e.arm === 'horse' ? M.lerp(1, 0.2, e.wind) : 1, alone = m.alone ? H.alone : 1;      // fresh horses get away, blown ones do not
  const cut = min(hands * H.sabre, e.men * H.sabreMost) * minutes * hard * slow, took = min(hands * H.taken, e.men * H.takenMost) * (e.arm === 'horse' ? V.morale.caughtRider : 1) * alone * minutes * hard * slow;
  WAR.hit(e, cut, { flank: 1, close: true }); WAR.take(e, took); if (e.arm === 'guns') WAR.loseGuns(e, e.gunsStart * H.takeGuns * minutes * alone); m.guard += took / H.guard; e.meleeAt = u.meleeAt = battle.now;
};
// is there something formed ahead that ends the chase, or another weak target the rush carries on to?
const look = (battle, u) => {
  const m = memory(u), H = V.horse; let next = null, d = 1e9;
  for (const e of battle.near(u.x, u.y, H.stopFar, 1 - u.side, around)) {
    const q = gap(u, e), ahead = (e.x - u.x) * m.dx + (e.y - u.y) * m.dy; if (ahead < 0 && q > 90 || e.id === m.on || q > 150 && !u.sees.includes(e)) continue;
    const weak = e.state === 'routing' || WAR.isSteady(e) && e.arm !== 'horse' && e.form !== 'square' && !e.was && (e.state === 'shaken' || e.form === 'march' || e.form === 'limbered'
      || e.form === 'battery' && side(e, m.dx, m.dy) > 0.5 || side(e, m.dx, m.dy) > 0.9
      || e.arm === 'foot' && e.form !== 'mass' && q < H.stopFoot);                     // the rush carries on into men who have just seen the others go
    if (!weak && formed(e) && e.arm !== 'guns' && q < (e.arm === 'horse' ? H.stopFar : H.stopFoot)) return e;
    if (weak && q < d) { d = q; next = e; }
  }
  m.weak = next; return null;
};

// no formed friend within reach: nowhere to run, so they give themselves up
const lonely = (battle, e) => e.arm === 'guns' ? WAR.guarded(battle, e, V.horse.aloneFar) < 0.5 : !battle.near(e.x, e.y, V.horse.aloneFar, e.side, around).some(f => f !== e && f.arm !== 'guns' && formed(f));
const pursue = (battle, u) => {
  const H = V.horse, m = memory(u), now = battle.now; let e = battle.byId.get(m.on);
  if (now >= m.next || WAR.isOut(e) || e.state === 'rallying') {
    m.next = now + 15; m.weak = null; m.alone = lonely(battle, e);
    if (look(battle, u) && !(u.duty && u.duty.do === 'pursue' && u.wind > 0.6)) return retire(battle, u);
    if (m.weak && m.weak.state !== 'routing' && u.wind > H.again) { m.on = m.weak.id; e = m.weak; m.seen = e.sees.includes(u) ? now - 30 : null; m.run = 0; }
    else if (m.weak && (WAR.isOut(e) || gap(u, e) > H.stopFar || m.weak.men > 2 * e.men)) { m.on = m.weak.id; e = m.weak; }
  }
  if (WAR.isOut(e) || e.state === 'rallying' || u.wind < H.stopWind || u.gone > m.far || now >= m.until) return pressed(battle, u) ? retire(battle, u) : rally(battle, u);
  if (e.state !== 'routing') {
    if (now - m.since < 2 * battle.dt) return ride(u, e.x, e.y, 'gallop', 'charge', e.id);
    if (e.arm === 'horse' || gap(u, e) > H.stopFar) return rally(battle, u);
    ride(u, e.x, e.y, 'gallop', 'charge', e.id); return;                                     // the next one: met as in any charge
  }
  const near = gap(u, e); if (near < H.contact + 15) sabre(battle, u, e);
  ride(u, e.x, e.y, near < 60 ? 'trot' : 'gallop', 'charge', e.id);
};
const atGuns = (battle, u) => {
  const e = battle.byId.get(memory(u).on); u.meleeAt = battle.now; hold(u);
  if (!WAR.isOut(e)) { e.meleeAt = battle.now; e.disorder = max(e.disorder, 0.6); }
  if (battle.now >= memory(u).until) retire(battle, u);
};

// ---------- one regiment, one step ----------
const breathe = (battle, u) => {
  const H = V.horse, m = memory(u), pace = u.state === 'routing' ? 'gallop' : u.want.pace, moved = u.speed > 1, minutes = battle.dt / 60;
  const best = m.lungs * (1 - 0.4 * u.fatigue);
  if (moved && (pace === 'gallop' || pace === 'charge' || pace === 'trot')) {
    const use = pace === 'charge' ? H.windCharge : pace === 'gallop' ? H.windGallop : H.windTrot;
    u.wind = clamp(u.wind - use * minutes * (1 + 0.7 * (battle.weather.wet || 0)) * (HEAVY[u.type] && m.run > 450 ? 1.5 : 1));
  } else if (u.wind < best) u.wind = min(best, u.wind + (m.blown ? H.windBlown : H.windBack) * (moved ? 0.5 : 1) * minutes);
  if (u.wind < H.blown) m.blown = true; else if (u.wind > 0.5) m.blown = false;
  m.guard = max(0, m.guard - u.men * 0.05 * minutes);                                        // prisoners are handed on in some 20 minutes; estimate
};
const along = (battle, u) => {                                                                // direction of the ride, and where a charge began
  const m = memory(u), dx = u.x - m.px, dy = u.y - m.py, d = M.len(dx, dy);
  if (d > 2) { m.dx = dx / d; m.dy = dy / d; } else if (u.want.act !== 'charge') { m.dx = u.fx; m.dy = u.fy; }
  m.px = u.x; m.py = u.y;
  if (u.want.act !== 'charge' || !WAR.isSteady(u)) { m.run = 0; m.seen = null; m.target = null; return; }
  if (m.target !== u.want.target) { m.target = u.want.target; if (!m.busy) { m.x0 = u.x; m.y0 = u.y; } m.run = 0; m.seen = null; }
  m.run += d;
};
const phases = (battle, u) => {
  const m = memory(u), now = battle.now;
  if (!WAR.isSteady(u)) { m.busy = false; m.phase = ''; return; }
  if (m.phase === 'pursue') pursue(battle, u);
  else if (m.phase === 'guns') atGuns(battle, u);
  else if (m.phase === 'back') { if (now >= m.until || M.len(u.x - m.x, u.y - m.y) < 15) rally(battle, u); else ride(u, m.x, m.y, 'trot', 'hold'); }
  else if (m.phase === 'rally') { if (now >= m.until && u.disorder < 0.25 || now >= m.until + 600) { m.phase = ''; m.busy = false; } hold(u); }
  else if (m.phase === 'counter') { const e = battle.byId.get(m.on);
    if (!WAR.isSteady(e) || e.want.act !== 'charge' || now >= m.until) { m.phase = ''; m.busy = false; hold(u); } else ride(u, e.x, e.y, gap(u, e) < V.horse.fullFrom ? 'charge' : 'gallop', 'charge', e.id); }
  else if (m.phase === 'evade') { if (now >= m.until) { m.phase = ''; m.busy = false; hold(u); } else ride(u, m.x, m.y, 'gallop'); }
};
// a formed support rides at the enemy who charges the regiment before it
const rescue = u => { for (const [index, e] of hunted) { const f = memory(e).prey; if (f && f.index === index && f.side === u.side && M.dist(f, u) < V.horse.supportFar && gap(e, u) < V.horse.supportFar) return e; } return null; };
// what a squadron leader does by himself when horse comes at him: ride to meet it, or, if he only screens, draw it after him
const answer = (battle, u) => {
  const m = memory(u), e = hunted.get(u.index) || (m.busy || u.disorder > 0.3 || u.wind < 0.5 ? null : rescue(u)); if (!e || m.busy && m.phase !== 'rally' || u.want.act === 'charge' || !WAR.isSteady(u) || !u.sees.includes(e)) return;
  const d = gap(e, u), H = V.horse; if (d > (hunted.get(u.index) ? H.meetFrom : H.supportFar) || m.phase === 'rally' && u.disorder > 0.4) return;
  if (LOOSE[u.type] || u.form === 'open' || u.duty && (u.duty.do === 'screen' || u.duty.role === 'screen')) {
    const q = M.dist(u, e) || 1; m.x = u.x + (u.x - e.x) / q * H.evade; m.y = u.y + (u.y - e.y) / q * H.evade; enter(battle, u, 'evade', 90); ride(u, m.x, m.y, 'gallop'); return;
  }
  if (u.wind < H.stopWind || !battle.dice.horse.chance(WAR.perStep(H.meets * V.grade[u.grade].drill))) return;
  m.x0 = u.x; m.y0 = u.y; m.on = e.id; enter(battle, u, 'counter', 60); ride(u, e.x, e.y, 'gallop', 'charge', e.id);
};
// the first formed body in the way takes the charge instead of the man it was meant for; a square is ridden round if there is room
const barrier = (battle, u, foe) => {
  const m = memory(u), stuck = u.speed < 0.5 && m.run > 20; let best = foe, d = edge(u, foe);
  for (const e of battle.near(u.x, u.y, 240, 1 - u.side, around)) {
    if (e === foe || e.form === 'square' && !stuck || !WAR.isSteady(e)) continue;
    const q = edge(u, e); if (q < d && q < 30 && (e.x - u.x) * m.dx + (e.y - u.y) * m.dy > -e.depth - 5) { best = e; d = q; }
  }
  m.near = d; return best;
};
const closedGround = { village: 1, wood: 1, marsh: 1, water: 1 };

WAR.module('horse', {
  // for colonels: is he out of hand, and how would a charge go as an eye can judge it (form, flank, wavering, numbers), 0..1
  busy: u => !!(u.mind.horse && u.mind.horse.busy),
  hopeful(battle, u, e) {
    const H = V.horse, d = M.dist(u, e) || 1, blow = side(e, (e.x - u.x) / d, (e.y - u.y) / d), look = e.state === 'routing' ? 0 : e.state === 'shaken' ? 0.4 : 0.9;
    if (closedGround[battle.ground.cover(e.x, e.y)]) return 0;
    if (e.arm === 'horse') return odds((u.men - e.men) / (u.men + e.men) * H.numbers + breath(u.wind) + blow * H.flankHorse - (look - 0.9) * 3 - (HEAVY[e.type] ? H.heavy : 0) + (HEAVY[u.type] ? H.heavy : 0), H.steepHorse);
    return odds(H.base + H.own * u.nerve + H.order + breath(u.wind) + (HEAVY[u.type] ? H.heavy : 0) - H.nerve * look - (H.form[e.form] ?? 0) - H.loaded + (e.form === 'square' ? 0 : min(1, blow) * H.flank), H.steep);
  },
  init(battle) { battle.mind.horse = { riders: battle.units.filter(u => u.arm === 'horse'), gunned: new Float64Array(battle.units.length) }; },   // gunned: share of men lost to guns of late
  step(battle) {
    const now = battle.now, H = V.horse, dt = battle.dt; chargers.length = foes.length = 0; hunted.clear();
    const { gunned, riders } = battle.mind.horse, fade = 1 - dt / 240, live = battle.live;
    for (let i = 0; i < live.length; i++) { const u = live[i], k = u.index, g = u.blow.gun; if (g > 0 || gunned[k] > 1e-4) gunned[k] = gunned[k] * fade + g / max(1, u.men); }
    for (const u of riders) {
      if (WAR.isOut(u)) continue;
      breathe(battle, u); along(battle, u);
      if (!isOn(u)) continue;
      const foe = battle.byId.get(u.want.target); if (!foe || WAR.isOut(foe)) continue;
      if (foe.arm === 'horse' && (!hunted.has(foe.index) || gap(u, foe) < gap(hunted.get(foe.index), foe))) { hunted.set(foe.index, u); memory(u).prey = foe; }
      chargers.push(u);
    }
    for (const u of chargers) {
      const m = memory(u); let foe = battle.byId.get(u.want.target); m.hits = null;
      if (foe.state === 'routing' || m.phase === 'pursue' && now - m.since < 10) { if (!m.busy && gap(u, foe) < H.contact + 15) { mess(u, 0.1); m.startChase = true; } continue; }
      if (foe.arm !== 'horse' && closedGround[battle.ground.cover(foe.x, foe.y)]) { if (gap(u, foe) < 120) { mess(u, 0.1); m.refuse = true; } continue; }
      if (foe.sees.includes(u) && m.seen === null) m.seen = now;
      foe = barrier(battle, u, foe);
      if (m.near > H.contact + u.speed * dt / 2) continue;
      m.hits = foe; if (!foes.includes(foe)) foes.push(foe);
    }
    // the same pair may appear twice, each charging the other: fight it once, the larger group first
    const size = e => { let n = 0; for (const u of chargers) if (memory(u).hits === e) n++; return n; };
    if (foes.length > 1) { for (const e of foes) memory(e).size = size(e); foes.sort((a, b) => memory(b).size - memory(a).size || a.index - b.index); }
    for (const e of foes) {
      if (memory(e).met === battle.tick) continue;
      group.length = 0; for (const u of chargers) if (memory(u).hits === e && memory(u).met !== battle.tick) group.push(u);
      if (!group.length) continue;
      shock(battle, e, group); for (const u of group) memory(u).met = battle.tick;
    }
    for (const u of riders) {
      if (WAR.isOut(u)) continue;
      const m = memory(u);
      if (m.startChase) { m.startChase = false; const prey = battle.byId.get(u.want.target); if (prey && WAR.isSteady(u)) chase(battle, u, prey); }        // he may have been struck himself in between
      if (m.refuse) { m.refuse = false; retire(battle, u); }
      if (m.busy) phases(battle, u);
      if (hunted.size) answer(battle, u);
    }
  },
});
})();
