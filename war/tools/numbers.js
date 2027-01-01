#!/usr/bin/env node
// The numbers we aim for, each as a small trial: node war/tools/numbers.js [only=fire,horse] [trial=musket] [seeds=12] [list]
// Written from the evidence BEFORE the engine existed; change a target only when the evidence changes, never because the engine misses it.
// Each row: low, likely, high of the source; the mean over the seeds must lie between low and high. Trials marked "free" let colonels and
// morale act; all others pin both units in place to measure one thing. Sources: blind/NN = docs/research/blind, PLAN = docs/PLAN.md 4.
const bench = require('./bench.js');
const MIN = 60;

// two units facing each other `d` metres apart; A stands at x = 0; B has no cartridges, so that A's fire alone is measured
const pair = (WAR, seed, a, b, d, pins, { minutes = 10, morale = false, ground, weather, stop } = {}) => {
  const data = bench.field({ units: [{ side: 'A', x: 0, y: 0, form: 'line', ...a }, { side: 'B', x: d, y: 0, form: 'line', rounds: 0, ...b }], ground, weather, chiefs: { A: { x: -900, y: 0 }, B: { x: d + 900, y: 0 } } });
  const battle = bench.pin(WAR, WAR.open(data, { seed, quiet: true }), pins(WAR), { morale });
  WAR.run(battle, battle.start + minutes * MIN, stop);
  return { battle, a: battle.units[0], b: battle.units[1] };
};
const hurt = u => u.killed + u.wounded;
const shoot = { act: 'fire', form: 'line' }, still = { act: 'hold' }, guns = { act: 'fire', form: 'battery' };
const at = (foe, far) => () => ({ A0: { ...far }, B1: { ...foe } });
const foot = { arm: 'foot' }, battery = { arm: 'guns', guns: 8, pounder: 6, form: 'battery' };
const musket = (d, minutes) => (WAR, seed) => hurt(pair(WAR, seed, foot, foot, d, at(still, shoot), { minutes }).b);
const cannon = (d, minutes, more = {}, target = {}) => (WAR, seed) => hurt(pair(WAR, seed, { ...battery, ...more }, { ...foot, ...target }, d, at({ act: 'hold', form: target.form || 'line' }, guns), { minutes }).b);
// how much more or less than the plain case, same seed
const ratio = (one, other) => (WAR, seed) => one(WAR, seed) / Math.max(1, other(WAR, seed));
const walk = (arm, pace, form, more = {}, ground) => (WAR, seed) => {           // metres a minute over 10 minutes on flat ground
  const { a } = pair(WAR, seed, { arm, form, ...more }, { ...foot, y: 2500 }, 2500, () => ({ A0: { x: 0, y: -2500, facing: -1.5707963, form, pace, act: 'go' }, B1: still }), { ground });
  return Math.abs(a.y) / 10;
};
// a regiment of horse rides at a battalion; 1 if the foot breaks within 10 minutes
const ride = (foe, { from = [400, 0], men = 400, report = 'broke' } = {}) => (WAR, seed) => {
  const data = bench.field({ units: [{ side: 'A', arm: 'horse', men, form: 'line', x: -from[0], y: from[1], facing: from[1] ? -1.5707963 : 0 }, { side: 'B', x: 0, y: 0, form: 'line', ...foe }], chiefs: { A: { x: -900, y: 0 }, B: { x: 900, y: 0 } } });
  let spent = false;
  const battle = bench.pin(WAR, WAR.open(data, { seed, quiet: true }), {
    A0: (u, b) => { const e = b.units[1], far = WAR.math.dist(u, e);
      if (spent || b.tick > 2 && u.want.act === 'hold' || u.meleeAt > 0) { spent = true; return { act: 'hold' }; }
      return { x: e.x, y: e.y, facing: WAR.math.atan2(e.y - u.y, e.x - u.x), form: 'line', act: 'charge', target: e.id, pace: far > 180 ? 'trot' : far > 60 ? 'gallop' : 'charge' }; },
    B1: { act: foe.form === 'square' ? 'square' : 'fire', form: foe.form || 'line' } });
  WAR.run(battle, battle.start + 10 * MIN);
  const [u, e] = battle.units, broke = e.routs > 0 || e.state === 'gone' ? 1 : 0;
  return report === 'broke' ? broke : report === 'riders' ? hurt(u) + u.taken : (hurt(e) + e.taken) / e.start;
};
// one division of six battalions attacks an equal one that holds its ground; colonels and morale free
const fight = (WAR, seed, more = {}) => {
  const line = (side, x, form) => Array.from({ length: 6 }, (_, i) => ({ side, in: 'div', arm: 'foot', x: x + (i > 3 ? (side === 'A' ? -250 : 250) : 0), y: (i > 3 ? i - 4.5 : i - 1.5) * 200, form, ...more[side] }));
  const data = bench.field({ units: [...line('A', -500, 'column'), ...line('B', 500, 'line')], control: 'plan', hours: 3, ground: more.ground,
    plans: { A: [{ to: 'A-div', task: { do: 'attack', x: 500, y: 0 } }], B: [{ to: 'B-div', task: { do: 'hold', x: 500, y: 0, facing: Math.PI } }] } });
  const battle = WAR.open(data, { seed, quiet: true }), first = [], was = new Map(battle.units.map(u => [u.id, 0])); let shot = null, broke = null;
  WAR.run(battle, Infinity, () => { for (const u of battle.units) {
    if (shot === null && u.firedAt > 0) shot = battle.now;
    if (u.routs > was.get(u.id)) { if (!was.get(u.id)) { first.push(hurt(u) / u.start); broke = broke ?? battle.now; } was.set(u.id, u.routs); } } return false; });
  return { battle, first, minutes: broke === null || shot === null ? NaN : (broke - shot) / MIN };
};
// a brigade of nine battalions, standing crowded, is sent 2 km forward with no enemy in sight: minutes until it reports, and how it looks then
const brigade = report => (WAR, seed) => {
  const data = bench.field({ units: [...Array.from({ length: 9 }, (_, i) => ({ side: 'A', in: 'brig', arm: 'foot', x: -1000 - Math.floor(i / 3) * 60, y: (i % 3 - 1) * 70, form: 'column' })), { side: 'B', arm: 'foot', x: 6000, y: 2500 }], hours: 3, ground: { size: 12800 },
    plans: { A: [{ to: 'A-brig', task: { do: 'attack', x: 1000, y: 0 } }] } }), battle = WAR.open(data, { seed, quiet: true }), c = battle.commanders.get('A-brig'), mine = battle.units.slice(0, 9);
  const there = () => mine.filter(u => Math.abs(u.x - 1000) < 350 && Math.abs(u.y) < 1000).length >= 8; WAR.run(battle, battle.start + 2 * 3600, there);
  let close = 0; for (const u of mine) if (mine.some(v => v !== u && Math.hypot(u.x - v.x, u.y - v.y) < 30)) close++;
  return !there() ? NaN : report === 'time' ? (battle.now - battle.start) / MIN : report === 'order' ? bench.mean(mine.map(u => u.disorder)) : close;
};
const ordered = km => (WAR, seed) => {                                            // minutes from the order to its arrival
  const data = bench.field({ units: [{ side: 'A', in: 'div', arm: 'foot', x: 0, y: 0 }, { side: 'B', arm: 'foot', x: 9000, y: 0 }], chiefs: { A: { x: -km * 1000, y: 0 }, B: { x: 9000, y: 500 } }, control: 'none', ground: { size: 12800 } });
  const battle = WAR.open(data, { seed, quiet: true }), o = WAR.command(battle, 0, { to: 'A-div', task: { do: 'hold', x: 0, y: 0 } });
  WAR.run(battle, battle.start + 2 * 3600, () => o.delivered !== null);
  return o.delivered === null ? NaN : (o.delivered - o.given) / MIN;
};

const village = { size: 6000, villages: [{ id: 'v', name: 'Village', x: 100, y: 0, r: 120, houses: 40, walls: 1 }] };
const wood = { size: 6000, woods: [{ density: 1, poly: [[-400, -2900], [400, -2900], [400, 400], [-400, 400]] }] };
const S = {                                                                        // id: [what, unit, low, likely, high, source, trial, parts it judges]
  musket30:  ['600 in two-deep line on 600 at 30 m, 1 minute', 'men', 34, 78, 156, 'blind/09 2.6: first volley 60 (25-120) + 18 (9-36) a minute', musket(30, 1), 'fire'],
  musket60:  ['same at 60 m, 5 minutes', 'men', 32, 75, 150, 'blind/09 2.6: 30 (12-60) + 9 (4-18) a minute', musket(60, 5), 'fire'],
  musket100: ['same at 100 m, 10 minutes', 'men', 21, 58, 130, 'blind/09 2.6: 18 (6-40) + 4 (1.5-9) a minute', musket(92, 10), 'fire'],
  musket150: ['same at 150 m, 10 minutes', 'men', 7, 23, 60, 'blind/09 2.6: 8 (2-20) + 1.5 (.5-4) a minute', musket(150, 10), 'fire'],
  musket225: ['same at 225 m, 10 minutes', 'men', 0, 7, 19, 'blind/09 2.6: 3 (0-9) + .4 (.1-1) a minute', musket(225, 10), 'fire'],
  three:     ['three ranks against two, same men', 'x', 0.7, 0.8, 0.9, 'blind/09 2.6', ratio((W, s) => hurt(pair(W, s, { ...foot, ranks: 3 }, foot, 92, at(still, shoot)).b), (W, s) => hurt(pair(W, s, { ...foot, ranks: 2 }, foot, 92, at(still, shoot)).b)), 'fire'],
  column:    ['fire from a column of divisions against a line', 'x', 0.18, 0.22, 0.28, 'blind/09 2.6 (0.2-0.25)', ratio((W, s) => hurt(pair(W, s, { ...foot, form: 'column' }, foot, 92, at(still, { act: 'fire', form: 'column' })).b), (W, s) => hurt(pair(W, s, { ...foot, ranks: 2 }, foot, 92, at(still, shoot)).b)), 'fire'],
  house:     ['musketry into a village against the open', 'x', 0.1, 0.3, 0.5, 'PLAN 4, open question: blind .1-.3, aware .5', ratio((W, s) => hurt(pair(W, s, foot, foot, 92, at(still, shoot), { ground: village }).b), musket(92, 10)), 'fire ground'],
  rounds:    ['minutes until 60 rounds are gone', 'min', 30, 45, 60, 'blind/09 2.4', (W, s) => { let t = NaN; const r = pair(W, s, foot, { ...foot, men: 3000 }, 92, at(still, shoot), { minutes: 90, stop: b => b.units[0].rounds < 1 && (t = (b.now - b.start) / MIN, true) }); return Number.isNaN(t) ? 90 : t; }, 'fire'],
  gun300:    ['8 six-pounders on a line at 300 m, 5 minutes', 'men', 53, 80, 200, 'PLAN 4: 80; blind/10 2: 75-200 at 250-300 m (x 2/3 at 300)', cannon(300, 5), 'fire'],
  gun525:    ['same at 525 m, 5 minutes', 'men', 10, 25, 36, 'PLAN 4: 36 to 16 over 450-600 m; blind/10 2: 10-25 by shot', cannon(525, 5), 'fire'],
  gun900:    ['same at 900 m, 5 minutes', 'men', 4, 8, 12, 'PLAN 4: 8; blind/10 2: 5-10', cannon(900, 5), 'fire'],
  gun1200:   ['same at 1,200 m, one hour: the long cannonade', 'men', 3, 20, 60, 'blind/10 2: .1-1 a minute; Polotsk 3 men in several hours', cannon(1190, 60), 'fire'],
  gunDeep:   ['guns on a column against a line, 525 m', 'x', 1.5, 2.5, 4, 'blind/10 2: 5-15 against 2-5', ratio(cannon(525, 10, {}, { form: 'column' }), cannon(525, 10)), 'fire'],
  gun12:     ['12-pounders against 6-pounders, 600 m', 'x', 1.2, 1.6, 2, 'blind/10 2', ratio(cannon(600, 10, { pounder: 12 }), cannon(600, 10)), 'fire'],
  duel:      ['8 guns on 8 guns in battery at 800 m, 30 minutes', 'men', 6, 11, 20, 'blind/10 2: .2-.5 a minute at 700-900 m', cannon(800, 30, {}, { ...battery }), 'fire'],
  foot:      ['foot in column on firm ground', 'm/min', 58, 65, 72, 'PLAN 4, blind/03 2', walk('foot', 'march', 'column'), 'move'],
  footWood:  ['foot in a wood against the open', 'x', 0.4, 0.58, 0.7, 'PLAN 4: half to two thirds on broken ground', ratio(walk('foot', 'march', 'column', {}, wood), walk('foot', 'march', 'column')), 'move ground'],
  trot:      ['horse at the trot', 'm/min', 180, 220, 245, 'PLAN 4; blind/11 2: 240', walk('horse', 'trot', 'line'), 'move'],
  horseWalk: ['horse at the walk', 'm/min', 85, 100, 110, 'PLAN 4', walk('horse', 'march', 'line'), 'move'],
  brigade:   ['free: a brigade of 9 battalions goes 2 km, no enemy in sight', 'min', 30, 38, 50, 'PLAN 4: 65 m a minute is 31; blind/09 4, blind/13 2: forming and the tail; upper end estimate', brigade('time'), 'move colonel', 4],
  brigadeIn: ['free: its disorder on arrival', 'share', 0, 0.2, 0.4, 'blind/03 4: small columns cross ground in order; number estimate', brigade('order'), 'move colonel', 4],
  brigadeOn: ['free: battalions of it that stand in one another then', 'of 9', 0, 0, 1, 'every battalion has its interval, blind/03 2', brigade('pile'), 'move colonel', 4],
  square:    ['400 horse break a steady, loaded square', 'share', 0, 0.03, 0.1, 'blind/11 6: one corner in up to 40 charges', ride({ form: 'square' }), 'horse morale', 60],
  squareCost: ['riders lost in that charge', 'men', 10, 50, 130, 'blind/11 6, El: Krasnoi 500 in 40 charges up to Garcia Hernandez 110 of 650', ride({ form: 'square' }, { report: 'riders' }), 'horse fire'],
  flank:     ['400 horse take a battalion in line in the flank: it breaks', 'share', 0.8, 0.95, 1, 'blind/11 6: in line, flank open: usually destroyed in minutes (Colborne)', ride({}, { from: [0, 400] }), 'horse morale', 30],
  flankCost: ['its men hit or taken within 10 minutes', 'share', 0.25, 0.6, 0.85, 'blind/14 2b: Colborne 76% in 5 minutes, the worst case', ride({}, { from: [0, 400], report: 'lost' }), 'horse'],
  breaks:    ['free: share lost when a battalion first breaks, frontal fight', 'share', 0.15, 0.25, 0.35, 'PLAN 4, blind/14 2b', (W, s) => bench.quantile(fight(W, s).first, 0.5), 'morale fire colonel', 12],
  lasts:     ['free: first shot to first battalion broken', 'min', 10, 25, 60, 'PLAN 5 row 2: 20-30 minutes; blind/14 2d', (W, s) => fight(W, s).minutes, 'morale fire colonel', 12],
  columns:   ['free: equal division beats a steady line in front', 'share', 0, 0.2, 0.4, 'blind/09 5: fails against an unshaken line; estimate of the share', (W, s) => fight(W, s).battle.over.winner === 'A' ? 1 : 0, 'colonel assault morale', 20],
  villageAt: ['free: attacker loses n men for one of the defender, village', 'x', 1.3, 2, 3, 'blind/09 6: Fuentes 652 against 259', (W, s) => { const t = W.tally(fight(W, s, { ground: { size: 6000, villages: [{ id: 'v', name: 'Village', x: 500, y: 0, r: 250, houses: 90, walls: 1 }] } }).battle); return (t[0].killed + t[0].wounded) / Math.max(1, t[1].killed + t[1].wounded); }, 'assault fire ground', 12],
  rider1:    ['an order over 1 km, until it is in his hands', 'min', 4, 10, 25, 'PLAN 4: 5 min a km + writing, finding; blind/12 2.2 best 3 min a km', ordered(1), 'orders'],
  rider3:    ['same over 3 km', 'min', 11, 22, 45, 'same', ordered(3), 'orders'],
};
module.exports = { run: ({ id, seed }, WAR) => S[id][6](WAR, seed), S };

if (require.main === module) (async () => {
  const { args } = bench, parts = bench.list(args.only), named = bench.list(args.trial);
  const ids = Object.keys(S).filter(id => (!parts || S[id][7].split(' ').some(p => parts.includes(p))) && (!named || named.some(n => id.startsWith(n))));
  if (args.list) { for (const id of ids) console.log(bench.pad(id, 11), bench.pad(S[id][2], -6), bench.pad(S[id][3], -6), bench.pad(S[id][4], -6), bench.pad(S[id][1], 6), S[id][0], ' [', S[id][5], ']'); return; }
  const WAR = bench.engine(); bench.header(WAR);
  const jobs = ids.flatMap(id => Array.from({ length: +args.seeds || S[id][8] || 8 }, (_, i) => ({ id, seed: i + 1 })));
  const done = await bench.main(__filename, jobs, { seconds: +args.seconds || 55 });
  console.log(`\n     ${bench.pad('trial', 11)}${bench.pad('mean', -8)}  (+-se)  low  likely  high          n distinct`);
  let bad = 0, unknown = 0;
  for (const id of ids) {
    const [what, unit, low, likely, high, source] = S[id], all = done.results.filter((r, i) => jobs[i].id === id && r !== undefined), v = all.filter(Number.isFinite), m = bench.mean(v);
    const ok = v.length ? m >= low && m <= high : null; if (ok === false) bad++; if (ok === null) unknown++;
    const f = x => Math.abs(x) >= 20 ? x.toFixed(0) : Math.abs(x) >= 2 ? x.toFixed(1) : x.toFixed(2);
    console.log(`${ok === null ? 'none' : ok ? 'ok  ' : 'MISS'} ${bench.pad(id, 11)}${bench.pad(v.length ? f(m) : '-', -8)} ${bench.pad(v.length > 1 ? `+-${f(bench.error(v))}` : '', 8)}${bench.pad(f(low), -5)}${bench.pad(f(likely), -7)}${bench.pad(f(high), -6)} ${bench.pad(unit, 6)}${bench.pad(v.length, -4)}${bench.pad(new Set(v).size, -5)}   ${what}${all.length > v.length ? ` (${all.length - v.length} without a result)` : ''}`);
    if (!ok) console.log(`                 source: ${source}`);
  }
  const wrong = bench.troubles(done.errors);
  console.log(`\n${ids.length - bad - unknown} of ${ids.length} trials inside the range of their source, ${bad} outside, ${unknown} without a result; ${done.ran} runs, ${done.left} not run for lack of time, ${done.took.toFixed(0)} s`);
  process.exit(bad || wrong || unknown ? 1 : 0);
})();
