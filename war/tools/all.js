#!/usr/bin/env node
// Every battle against history, one line each or in full: node war/tools/all.js [battle=waterloo-1815,eylau-1807] [A=plan|led|general] [B=...] [mode=plan|led|general] [planA=name] [planB=name] [seeds=4] [from=1] [seconds=300] [full] [log] [save=FILE]
// plan = the historical orders and nobody who thinks afterwards; led = the same orders, and the computer general goes on from there; general = no historical orders.
// Only Austerlitz, Salamanca and Borodino were used to fit values: the others are the test. Nothing here is fed back into the engine.
// Games that crash or were not played for lack of time are counted and shown. With `save` a run goes on where it stopped, as long as the engine and the battle files are the same.
const bench = require('./bench.js'), fs = require('fs'), { pad, clock } = bench;
const run = (job, WAR) => {
  const plans = {}, control = {}; for (const s of ['A', 'B']) { control[s] = job[s] === 'plan' ? 'plan' : 'general'; plans[s] = job[s] === 'general' ? 'none' : job['plan' + s] || 'historical'; }
  const d = WAR.prepare(job.battle, { plans, control }), battle = WAR.open(d, { seed: job.seed, control, quiet: true }), w = WAR.watch(battle), t = bench.work();
  try { WAR.run(battle, Infinity, w.look); } catch (e) { return { ...job, crash: `${clock(battle.now)} ${e.message} ${(/at .*?\(?([^/()]+:\d+):\d+/.exec(e.stack) || [])[1]}` }; }
  return { ...job, ...bench.sum(battle), rows: w.compare(), took: bench.work() - t, units: battle.units.length, names: d.sides.map(s => s.name), refused: (battle.mind.refused || []).length, log: [...w.log].map(([id, l]) => [id, l.map(e => [e.t, e.side])]),
    hurt: bench.tally(battle).map((t, i) => ({ kw: t.killed + t.wounded, taken: t.taken, strayed: t.strayed, guns: battle.units.reduce((n, u) => n + (u.side === i && !d.units[u.index].light ? u.gunsLost : 0), 0) })) };      // light battalion guns apart, as in the records
};
module.exports = { run };

if (require.main === module) (async () => {
  const { args } = bench, WAR = bench.engine(), A = args.A || args.mode || 'plan', B = args.B || args.mode || 'plan', from = +args.from || 1, seeds = +args.seeds || 4;
  const names = bench.list(args.battle) || WAR.battles.map(b => b.key); for (const n of names) if (!WAR.battles.some(b => b.key === n)) throw Error(`no battle ${n}: ${WAR.battles.map(b => b.key).join(' ')}`);
  bench.header(WAR); let games = [], wrong = 0; const same = (g, j) => ['battle', 'seed', 'A', 'B', 'planA', 'planB'].every(k => g[k] === j[k]);
  if (args.save && fs.existsSync(args.save)) { const s = JSON.parse(fs.readFileSync(args.save, 'utf8')); if (s.print === WAR.print) games = s.games; else console.log('the saved games come from another engine and are left aside'); }
  const all = []; for (let seed = from; seed < from + seeds; seed++) for (const battle of names) all.push({ battle, seed, A, B, planA: args.planA, planB: args.planB });
  const jobs = all.filter(j => !games.some(g => same(g, j)));
  if (jobs.length) { const done = await bench.main(__filename, jobs, { seconds: +args.seconds || 300 }); games = games.concat(done.results.filter(Boolean)); wrong = bench.troubles(done.errors); if (args.save && !wrong) fs.writeFileSync(args.save, JSON.stringify({ print: WAR.print, games })); }
  const mid = v => bench.quantile(v, 0.5), span = (v, show = x => String(Math.round(x))) => `${show(mid(v))} (${show(Math.min(...v))} to ${show(Math.max(...v))})`, count = list => { const m = new Map(); for (const k of list) m.set(k, (m.get(k) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} x ${k}`).join('; '); };
  const k1 = v => v >= 9950 ? `${Math.round(v / 1000)}k` : v >= 950 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v)), want = (rows, what) => { const r = rows.find(q => q.what === what); return r ? `[${r.wanted.split('-').map(Number).map(k1).join('-')}]` : ''; };
  console.log(`\nA ${A}, B ${B}, seeds ${from} to ${from + seeds - 1}, engine ${WAR.print}. hit = killed and wounded, median, [record]; checks = lines of the record met; right = games with the winner of history`);
  let right = 0, sum = 0;
  for (const name of names) {
    const mine = games.filter(g => all.some(j => j.battle === name && same(g, j))).sort((a, b) => a.seed - b.seed), crashed = mine.filter(g => g.crash), ok = mine.filter(g => !g.crash), n = ok.length, missing = seeds - mine.length;
    const note = `${crashed.length ? `  CRASHED ${crashed.length}: seed ${crashed[0].seed} ${crashed[0].crash}` : ''}${missing ? `  NOT PLAYED ${missing}` : ''}`; if (!n) { console.log(`${pad(name, 16)}${note}`); wrong++; continue; }
    const rows = ok[0].rows, hist = rows[0].wanted, won = ok.filter(g => g.rows[0].ok).length, checks = bench.mean(ok.map(g => g.rows.filter(r => r.ok).length)); right += won; sum += n;
    console.log(`${pad(name, 16)}${pad(WAR.battles.find(b => b.key === name).fitted ? 'fitted' : '', 7)}history ${pad(hist, 10)}right ${pad(`${won}/${n}`, 6)}${pad(count(ok.map(g => g.over.winner || 'undecided')), 34)}ends ${clock(mid(ok.map(g => g.now)))}  A hit ${pad(k1(mid(ok.map(g => g.hurt[0].kw))) + want(rows, 'A killedWounded'), 17)}taken ${pad(k1(mid(ok.map(g => g.hurt[0].taken))) + want(rows, 'A prisoners'), 15)}guns ${pad(k1(mid(ok.map(g => g.hurt[0].guns))) + want(rows, 'A guns'), 12)} B hit ${pad(k1(mid(ok.map(g => g.hurt[1].kw))) + want(rows, 'B killedWounded'), 17)}taken ${pad(k1(mid(ok.map(g => g.hurt[1].taken))) + want(rows, 'B prisoners'), 15)}guns ${pad(k1(mid(ok.map(g => g.hurt[1].guns))) + want(rows, 'B guns'), 13)}checks ${checks.toFixed(1)}/${rows.length}  ${bench.mean(ok.map(g => g.took)).toFixed(0)} s${new Set(ok.map(g => g.digest)).size < n ? `  only ${new Set(ok.map(g => g.digest)).size} distinct` : ''}${note}`);
    if (!args.full) continue;
    console.log(`    how: ${count(ok.map(g => `${g.over.how}: ${g.over.why}`))}; end ${span(ok.map(g => g.now), clock)}; orders refused ${ok.reduce((q, g) => q + g.refused, 0)}`);
    for (const i of [0, 1]) { const t = ok.map(g => g.tally[i]), s = f => span(t.map(f)); console.log(`    ${'AB'[i]} ${ok[0].names[i]}: of ${t[0].start}: killed+wounded ${s(x => x.killed + x.wounded)}, taken ${s(x => x.taken)}, strayed ${s(x => x.strayed)}, guns lost ${s(x => x.gunsLost)} of ${t[0].gunsStart}, never in the fight ${s(x => x.unfired)} of ${t[0].units} units, gives way ${count(t.map(x => x.since === null ? 'never' : clock(x.since)))}`); }
    rows.forEach((r, k) => { const got = ok.map(g => g.rows[k]); console.log(`    ${pad(r.what, 52)}${pad(r.wanted, 14)}${pad(`${got.filter(g => g.ok).length} of ${n}`, 10)}${typeof r.got === 'number' ? span(got.map(g => g.got)) : count(got.map(g => g.got)).slice(0, 230)}`); });
    if (args.log) for (const g of ok.slice(0, 1)) for (const [id, l] of g.log) console.log(`      seed ${g.seed}: ${pad(id, 16)}${l.map(([t, s]) => `${clock(t)} ${'AB'[s]}`).join(', ').slice(0, 300)}`);
  }
  console.log(`\n${sum} games played of ${all.length}, ${new Set(games.filter(g => !g.crash && all.some(j => same(g, j))).map(g => g.digest)).size} distinct; winner of history in ${right}`);
  process.exit(wrong || sum < all.length ? 1 : 0);
})();
