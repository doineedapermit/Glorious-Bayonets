#!/usr/bin/env node
// Six late battles against history, none of them used to fit the engine: node war/tools/late.js battle=waterloo-1815 [mode=plan|led|general] [seeds=12] [seconds=55] [save=FILE]
// plan = the historical orders and nobody who thinks afterwards; led = the same orders, and the computer general goes on from there; general = no historical orders.
// With `save` a run that ran out of time goes on where it stopped, as long as engine and battle file are the same. Games that crash are counted and shown, never left out.
const bench = require('./bench.js'), fs = require('fs'), crypto = require('crypto'), { pad, clock } = bench;
const NAMES = ['pyramids-1798', 'bailen-1808', 'aspern-1809', 'wagram-1809', 'katzbach-1813', 'waterloo-1815'], fileOf = n => `${bench.HOME}/battles/${n}.js`;
const load = (WAR, name) => { if (!WAR.scenes[name]) require('vm').compileFunction(fs.readFileSync(fileOf(name), 'utf8'), ['WAR'], { filename: name })(WAR); };      // not in the list of load.js yet
const run = ({ battle: name, seed, mode }, WAR) => {
  load(WAR, name); const c = mode === 'plan' ? 'plan' : 'general', p = mode === 'general' ? 'none' : 'historical', control = { A: c, B: c };
  const d = WAR.prepare(name, { plans: { A: p, B: p }, control }), battle = WAR.open(d, { seed, control, quiet: true }), w = WAR.watch(battle), t = bench.work();
  try { WAR.run(battle, Infinity, w.look); } catch (e) { return { seed, crash: `${clock(battle.now)} ${e.message} ${(/at .*?\(?([^/()]+:\d+):\d+/.exec(e.stack) || [])[1]}` }; }
  return { seed, ...bench.sum(battle), rows: w.compare(), took: bench.work() - t, units: battle.units.length, names: d.sides.map(s => s.name), log: [...w.log].map(([id, l]) => [id, l.map(e => [e.t, e.side])]) };
};
module.exports = { run };

if (require.main === module) (async () => {
  const { args } = bench, WAR = bench.engine(), name = args.battle, mode = args.mode || 'plan', seeds = +args.seeds || 12; if (!NAMES.includes(name)) throw Error(`battle=${NAMES.join('|')}`);
  bench.header(WAR); const print = `${WAR.print}, battle file ${crypto.createHash('sha1').update(fs.readFileSync(fileOf(name))).digest('hex').slice(0, 8)}`; let games = [], wrong = 0;
  if (args.save && fs.existsSync(args.save)) { const s = JSON.parse(fs.readFileSync(args.save, 'utf8')); if (s.print === print && s.name === name && s.mode === mode) games = s.games; }
  const jobs = []; for (let seed = 1; seed <= seeds; seed++) if (!games.some(g => g.seed === seed)) jobs.push({ battle: name, seed, mode });
  if (jobs.length) { const done = await bench.main(__filename, jobs, { seconds: +args.seconds || 55 }); games = games.concat(done.results.filter(Boolean)).sort((a, b) => a.seed - b.seed); wrong = bench.troubles(done.errors); if (args.save && !wrong) fs.writeFileSync(args.save, JSON.stringify({ print, name, mode, games })); }
  const crashed = games.filter(g => g.crash), all = games; games = games.filter(g => !g.crash); const n = games.length;
  console.log(`\n===== ${name}, ${mode}, engine ${print}: ${all.length} of ${seeds} games played, ${crashed.length} crashed`); for (const g of crashed) console.log(`  CRASH seed ${g.seed}: ${g.crash}`);
  if (!n) process.exit(1);
  const mid = v => bench.quantile(v, 0.5), span = (v, show = x => String(Math.round(x))) => `${show(mid(v))} (${show(Math.min(...v))} to ${show(Math.max(...v))})`, count = list => { const m = new Map(); for (const k of list) m.set(k, (m.get(k) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} x ${k}`).join('; '); };
  console.log(`${n} games, ${new Set(games.map(g => g.digest)).size} DISTINCT, ${games[0].units} units, ${bench.mean(games.map(g => g.took)).toFixed(1)} s of work a game; A = ${games[0].names[0]}, B = ${games[0].names[1]}`);
  console.log(`winner: ${count(games.map(g => g.over.winner || 'undecided'))}; how: ${count(games.map(g => `${g.over.how}: ${g.over.why}`))}`);
  console.log(`end: ${span(games.map(g => g.now), clock)}; length ${span(games.map(g => g.hours), x => x.toFixed(1))} h`);
  for (const i of [0, 1]) { const t = games.map(g => g.tally[i]), s = f => span(t.map(f)); console.log(`${'AB'[i]}: of ${t[0].start}: killed+wounded ${s(x => x.killed + x.wounded)}, taken ${s(x => x.taken)}, strayed ${s(x => x.strayed)}, guns lost ${s(x => x.gunsLost)} of ${t[0].gunsStart}, units never in the fight ${s(x => x.unfired)} of ${t[0].units}, gives way ${count(t.map(x => x.since === null ? 'never' : clock(x.since)))}`); }
  console.log(`${pad('', 52)}${pad('history', 14)}${pad('right in', 10)}games`);
  games[0].rows.forEach((r, k) => { const got = games.map(g => g.rows[k]); console.log(`${pad(r.what, 52)}${pad(r.wanted, 14)}${pad(`${got.filter(g => g.ok).length} of ${n}`, 10)}${typeof r.got === 'number' ? span(got.map(g => g.got)) : count(got.map(g => g.got)).slice(0, 230)}`); });
  if (args.log) for (const g of games.slice(0, +args.log || 1)) for (const [id, l] of g.log) console.log(`  seed ${g.seed}: ${pad(id, 16)}${l.map(([t, s]) => `${clock(t)} ${'AB'[s]}`).join(', ').slice(0, 300)}`);
  process.exit(wrong || all.length < seeds ? 1 : 0);
})();
