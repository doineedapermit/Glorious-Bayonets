#!/usr/bin/env node
// The real battles, side by side with history: node war/tools/real.js [battle=austerlitz] [A=plan|general|led] [B=plan|general|led] [seeds=20] [seconds=55]
// plan = the historical orders and nobody who thinks afterwards; general = the computer general with no historical orders; led = the historical orders, and the general goes on from there.
// A game of a great battle takes some 5-20 s of work: for 20 seeds give one battle and seconds=300; what was not played is counted.
// plan = the orders really given; general = the computer general with the profile of the man. Without A and B: both follow history.
// PLAN 6 row 1: the real winner in 80 of 100 or more, lower where historians call it close. Nothing here is fed back into the engine.
const bench = require('./bench.js'), { pc, pad, clock } = bench;
const h = (hour, minute = 0) => hour * 3600 + minute * 60;
// Record. nation: which side is meant ('fr' = the side with that nation). losses: [low, high]. decided: when the loser's army gave way.
// held: [what, x, y, r, by whom, from, till]: the first moment when he, and no formed enemy, stands there and stays ten minutes;
// true at the end = the last such moment, after which he never lost it. Places: research json minus origin.
const HISTORY = {
  austerlitz: { winner: 'fr', share: 0.8, decided: [h(12, 30), h(15, 30)], source: 'battles/austerlitz-1805; upper French loss Bodart, blind/14 2a',
    fr: { hurt: [6000, 10000], taken: [573, 760] }, foe: { hurt: [7300, 16000], taken: [12000, 19600], guns: [176, 197] },
    held: [['Pratzeberg French', -472, -1340, 500, 'fr', h(10), h(11, 45)], ['Stare Vinohrady French', 1166, 945, 500, 'fr', h(10), h(11, 45)], ['Telnitz allied', -3803, -4234, 250, 'foe', h(8), h(9, 30)], ['Blasowitz French', 1154, 2859, 220, 'fr', h(10), h(12)]] },
  salamanca: { winner: 'uk', share: 0.8, decided: [h(18, 30), h(20, 30)], source: 'battles/salamanca-1812; killed and wounded of the French: those left behind count in both columns',
    uk: { hurt: [4602, 4964], taken: [160, 256], guns: [0, 0] }, foe: { hurt: [7000, 12560], taken: [6000, 7137], guns: [9, 20] },
    held: [['Arapil Grande allied', 1759, 125, 250, 'uk', h(18, 30), h(19, 30)]] },
  borodino: { winner: 'fr', share: 0.5, close: true, decided: null, source: 'battles/borodino-1812; the Russians stood till night and then left: undecided by evening is right too',
    fr: { hurt: [28000, 40000], taken: [0, 1500], guns: [13, 15] }, foe: { hurt: [39300, 53000], taken: [700, 1500], guns: [13, 21] },
    held: [['Borodino village French', -134, 1227, 250, 'fr', h(6), h(7)], ['fleches French for good', 430, -1400, 250, 'fr', h(10, 30), h(13), true], ['central battery French', 339, 215, 250, 'fr', h(14), h(16)]] },
};
const data = (WAR, job) => {
  const plans = {}, control = {}; for (const s of ['A', 'B']) { control[s] = job[s] === 'led' ? 'general' : job[s]; plans[s] = job[s] === 'general' ? 'none' : 'historical'; }
  const d = WAR.prepare ? WAR.prepare(job.battle, { plans, control }) : WAR.scenes[job.battle](); for (const s of d.sides) if (job[s.id] === 'general' && !WAR.prepare) s.plan = []; return { d, control };
};
const run = (job, WAR) => {
  const { d, control } = data(WAR, job), battle = WAR.open(d, { seed: job.seed, control, quiet: true }), H = HISTORY[job.battle], t = bench.work();
  const mine = H ? battle.sides.findIndex(s => s.nation === H.winner || battle.units.some(u => u.side === s.index && u.nation === H.winner && s.nation === u.nation)) : 0, out = [];
  const held = (H && H.held || []).map(([what, x, y, r, who, from, till, good]) => ({ good, what, x, y, r, side: who === 'foe' ? 1 - mine : mine, from, till, since: null, first: null })), near = [];
  WAR.run(battle, Infinity, () => { if (battle.tick % 12 === 0) for (const p of held) { if (p.first !== null && !p.good) continue; let us = 0, them = 0;
    for (const u of battle.near(p.x, p.y, p.r, -1, near)) if (WAR.isSteady(u) && u.arm !== 'guns') u.side === p.side ? us++ : them++;
    if (us && !them) { p.since ??= battle.now; if (battle.now - p.since >= 600) p.first = p.since; } else if (p.first === null || them && !us) p.since = p.first = null; } return false; });
  return { ...bench.sum(battle), mine, held: held.map(p => p.first), took: bench.work() - t, orders: battle.orders.length, units: battle.units.length };
};
module.exports = { run, HISTORY };

if (require.main === module) (async () => {
  const { args } = bench, WAR = bench.engine(), all = Object.keys(WAR.scenes || {}), names = args.battle ? bench.list(args.battle) : all; bench.header(WAR);
  if (!all.length) { console.log('There is no battle yet (WAR.scenes is empty): nothing tested.'); process.exit(2); }
  for (const n of names) if (!all.includes(n)) throw Error(`no battle ${n}; there are ${all.join(' ')}`);
  const how = { A: args.A || 'plan', B: args.B || 'plan' }, jobs = []; for (let seed = 1; seed <= (+args.seeds || 20); seed++) for (const battle of names) jobs.push({ battle, seed, ...how });
  const done = await bench.main(__filename, jobs, { seconds: +args.seconds || 55 }); let bad = 0;
  for (const name of names) {
    const games = done.results.filter((r, i) => r && jobs[i].battle === name), n = games.length, H = HISTORY[name], d = data(WAR, { battle: name, ...how }).d; if (!n) { console.log(`\n${name}: not one game finished`); bad++; continue; }
    const distinct = new Set(games.map(g => g.digest)).size, me = games[0].mine, title = i => d.sides[i].name;
    console.log(`\n===== ${name}: ${d.sides.map(s => `${s.name} by ${how[s.id]}`).join(', ')}. ${n} games, ${distinct} DISTINCT; ${games[0].units} units, ${bench.mean(games.map(g => g.took)).toFixed(1)} s of work a game`);
    if (distinct < n * 0.9) console.log(`     only ${distinct} different games: read the shares as ${distinct} tries, not ${n}`);
    const won = i => games.filter(g => g.over.winner === d.sides[i].id).length, draws = n - won(0) - won(1);
    console.log(`     won: ${title(0)} ${won(0)}, ${title(1)} ${won(1)}, undecided ${draws}`);
    const ends = new Map(); for (const g of games) { const k = `${g.over.how}: ${g.over.why}`; ends.set(k, (ends.get(k) || 0) + 1); } console.log(`     ${[...ends].map(([k, v]) => `${v} x ${k}`).join('; ')}`);
    if (!H) { console.log('     no record entered for this battle'); continue; }
    const right = won(me) + (H.close ? draws : 0), [lo, hi] = bench.share(right, n), ok = right / n >= H.share; if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} real result (${title(me)}${H.close ? ', or undecided at dark' : ''}) in ${pc(right / n)} (95%: ${pc(lo)}-${pc(hi)}), wanted ${pc(H.share)}`);
    console.log(`     ${pad('', 62)}${pad('history', 18)}game: median (10th-90th of 100)`);
    const row = (what, range, values, show = v => String(Math.round(v))) => { const v = values.filter(x => x !== null && Number.isFinite(x)), m = bench.quantile(v, 0.5), none = values.length - v.length, fits = range && v.length > values.length / 2 && m >= range[0] && m <= range[1]; if (range && !fits) bad++;
      console.log(`${!range ? '    ' : fits ? 'ok  ' : 'MISS'} ${pad(what, 62)}${pad(range ? `${show(range[0])}-${show(range[1])}` : '-', 18)}${v.length ? `${show(m)} (${show(bench.quantile(v, 0.1))}-${show(bench.quantile(v, 0.9))})` : 'never'}${none && v.length ? `, never in ${none} of ${values.length}` : ''}`); };
    for (const [who, i] of [[H.winner, me], ['foe', 1 - me]]) { const R = H[who], t = k => games.map(g => k(g.tally[i]));
      row(`${title(i)}: killed and wounded`, R.hurt, t(x => x.killed + x.wounded)); row(`${title(i)}: prisoners`, R.taken, t(x => x.taken)); if (R.guns) row(`${title(i)}: guns lost`, R.guns, t(x => x.gunsLost));
      row(`${title(i)}: units never in the fight`, null, t(x => x.unfired)); row(`${title(i)}: strayed`, null, t(x => x.strayed)); }
    if (H.decided) row(`${title(1 - me)} gives way`, H.decided, games.map(g => g.tally[1 - me].since), clock);
    H.held.forEach(([what, , , , , from, till], k) => row(what, [from, till], games.map(g => g.held[k]), clock)); console.log(`     record: ${H.source}`);
  }
  const wrong = bench.troubles(done.errors); console.log(`\n${done.ran} games, ${done.left} not played for lack of time, ${done.took.toFixed(0)} s; ${bad} figures outside the record`); process.exit(bad || wrong ? 1 : 0);
})();
