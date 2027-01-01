#!/usr/bin/env node
// The four battles of Rumyantsev and Suvorov against history: node war/tools/suvorov.js battle=novi-1799 [A=plan|led|general] [B=...] [planB=name of another plan in the file] [seeds=12] [seconds=110] [from=1] [save=FILE] [sum=FILE,FILE]
// plan = the historical orders and nobody who thinks afterwards; led = the same orders, and the computer general goes on from there; general = no historical orders.
// What was not played is counted. `save` keeps the games, `sum` prints saved games without playing. Nothing here is fed back into the engine.
const bench = require('./bench.js'), fs = require('fs'), { pc, pad, clock } = bench;
const mine = ['kagul-1770', 'rymnik-1789', 'trebbia-1799', 'novi-1799'];
const load = WAR => {             // these battles may not be in the list of load.js yet
  for (const name of mine) if (!WAR.scenes[name]) require('vm').compileFunction(fs.readFileSync(`${bench.HOME}/battles/${name}.js`, 'utf8'), ['WAR'], { filename: name })(WAR);
};
const run = (job, WAR) => {
  load(WAR); const plans = {}, control = {}; for (const s of ['A', 'B']) { control[s] = job[s] === 'led' ? 'general' : job[s]; plans[s] = job[s] === 'general' ? 'none' : job['plan' + s] || 'historical'; }
  const d = WAR.prepare(job.battle, { plans, control }), battle = WAR.open(d, { seed: job.seed, control, quiet: true }), w = WAR.watch(battle), t = bench.work();
  WAR.run(battle, Infinity, w.look);
  return { ...bench.sum(battle), rows: w.compare(), took: bench.work() - t, units: battle.units.length, names: d.sides.map(s => s.name),
    log: [...w.log].map(([id, l]) => [id, l.map(e => [e.t, e.side])]) };
};
module.exports = { run };

if (require.main === module) (async () => {
  const { args } = bench, WAR = bench.engine(); load(WAR); if (WAR.problems.length) throw Error(WAR.problems.join('\n')); bench.header(WAR);
  const A = args.A || 'plan', B = args.B || 'plan', from = +args.from || 1, battle = args.battle; let games, text = '', wrong = 0;
  if (args.sum) { const all = args.sum.split(',').map(f => JSON.parse(fs.readFileSync(f, 'utf8'))); if (new Set(all.map(a => a.print + a.battle + a.A + a.B)).size > 1) throw Error('these games come from different engines, battles or plans'); games = all.flatMap(a => a.games); text = `${all[0].battle}, A ${all[0].A}, B ${all[0].B}, engine ${all[0].print}`; }
  else {
    const jobs = []; for (let seed = from; seed < from + (+args.seeds || 12); seed++) jobs.push({ battle, seed, A, B, planA: args.planA, planB: args.planB });
    const done = await bench.main(__filename, jobs, { seconds: +args.seconds || 110 }); games = done.results.filter(Boolean); wrong = bench.troubles(done.errors);
    text = `${battle}, A ${A}${args.planA ? ' ' + args.planA : ''}, B ${B}${args.planB ? ' ' + args.planB : ''}, engine ${WAR.print}: ${done.ran} games, ${done.left} NOT played for lack of time, ${done.took.toFixed(0)} s`;
    if (args.save) fs.writeFileSync(args.save, JSON.stringify({ print: WAR.print, battle, A, B, games }));
  }
  console.log(`\n===== ${text}`); if (!games.length) { console.log('not one game finished'); process.exit(1); }
  const n = games.length, mid = v => bench.quantile(v, 0.5), span = (v, show = x => String(Math.round(x))) => `${show(mid(v))} (${show(Math.min(...v))} to ${show(Math.max(...v))})`, count = list => { const m = new Map(); for (const k of list) m.set(k, (m.get(k) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} x ${k}`).join('; '); };
  console.log(`${n} games, ${new Set(games.map(g => g.digest)).size} DISTINCT, ${games[0].units} units, ${bench.mean(games.map(g => g.took)).toFixed(1)} s of work a game; A = ${games[0].names[0]}, B = ${games[0].names[1]}`);
  console.log(`winner: ${count(games.map(g => g.over.winner || 'undecided'))}`); console.log(`how: ${count(games.map(g => `${g.over.how}: ${g.over.why}`))}`);
  console.log(`end: ${span(games.map(g => g.now), clock)}; length ${span(games.map(g => g.hours), x => x.toFixed(1))} h`);
  for (const i of [0, 1]) { const t = games.map(g => g.tally[i]); console.log(`${t[0].id}: of ${t[0].start}: killed ${span(t.map(x => x.killed))}, wounded ${span(t.map(x => x.wounded))}, taken ${span(t.map(x => x.taken))}, strayed ${span(t.map(x => x.strayed))}, guns lost ${span(t.map(x => x.gunsLost))} of ${t[0].gunsStart}, units never in the fight ${span(t.map(x => x.unfired))} of ${t[0].units}, broken once ${span(t.map(x => x.broken))}, gives way ${count(t.map(x => x.since === null ? 'never' : clock(x.since)))}`); }
  console.log(`${pad('', 52)}${pad('history', 14)}${pad('right in', 10)}games`);
  games[0].rows.forEach((r, k) => { const got = games.map(g => g.rows[k]); console.log(`${pad(r.what, 52)}${pad(r.wanted, 14)}${pad(`${got.filter(g => g.ok).length} of ${n}`, 10)}${typeof r.got === 'number' ? span(got.map(g => g.got)) : count(got.map(g => g.got)).slice(0, 220)}`); });
  if (args.log) for (const [id, l] of games[0].log) console.log(`  seed ${from}: ${pad(id, 14)}${l.map(([t, s]) => `${clock(t)} ${'AB'[s]}`).join(', ').slice(0, 300)}`);
  process.exit(wrong ? 1 : 0);
})();
