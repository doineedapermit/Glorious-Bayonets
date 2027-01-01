// Shared by the test tools: starting the engine honestly, two workers, statistics, small armies built by hand.
// A tool is a file that exports run(job, WAR) and calls bench.main(...) when it is started by hand.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const HOME = path.join(__dirname, '..'), load = require('../load.js');
const WORKERS = 2;                                       // the machine is shared; never more

// --key=value or key=value or a bare word
const args = (() => {
  const a = {}; for (const word of process.argv.slice(2)) { const [k, ...v] = word.replace(/^--/, '').split('='); a[k] = v.length ? v.join('=') : true; }
  return a;
})();
const list = v => typeof v === 'string' ? v.split(',').filter(Boolean) : null;

// what code is being tested: changes when anybody saves a file of the engine
const fingerprint = WAR => {
  const h = crypto.createHash('sha1');
  for (const file of WAR.files.concat((WAR.battles || []).map(b => b.file))) { const full = path.join(HOME, file); if (fs.existsSync(full)) h.update(file).update(fs.readFileSync(full)); }
  return h.digest('hex').slice(0, 10);
};
// options: { only: [...], values: {...} }. Stops if a file of the engine does not load: a stand-in would quietly take its place.
const engine = (options = {}) => {
  const WAR = load(options);
  // standin=general,move on the command line: use these stand-ins although a real module exists (to see whose fault a thing is)
  const off = options.off || list(args.standin); if (off) WAR.only = Object.keys(WAR.NEEDS).filter(n => (!WAR.only || WAR.only.includes(n)) && !off.includes(n));
  if (WAR.problems.length) throw Error(`the engine does not load, so nothing was tested:\n  ${WAR.problems.join('\n  ')}`);
  WAR.print = fingerprint(WAR); return WAR;
};
const real = (WAR, name) => !!WAR.modules[name] && (!WAR.only || WAR.only.includes(name));
const header = WAR => {
  const names = Object.keys(WAR.NEEDS), yes = names.filter(n => real(WAR, n)), no = names.filter(n => !real(WAR, n));
  console.log(`engine ${WAR.print}; real: ${yes.join(' ') || 'none'}; STAND-INS: ${no.join(' ') || 'none'}`);
  if (no.length) console.log('  Stand-ins are not history. Results below judge the whole as it is now, not the finished game.');
};

// ---------- work: jobs over two workers, in order, with a limit in seconds. Jobs not run are counted, never hidden ----------
const main = async (file, jobs, { options = {}, seconds = 55, progress = false } = {}) => {
  const results = new Array(jobs.length), began = Date.now(), errors = [];
  let next = 0, prints = new Set();
  await Promise.all(Array.from({ length: Math.min(WORKERS, jobs.length) }, () => new Promise(done => {
    const w = new Worker(__filename, { workerData: { file, options: { off: list(args.standin), ...options } } });
    const give = () => { if (next >= jobs.length || (Date.now() - began) / 1000 > seconds) { w.terminate().then(done); return; }
      const i = next++; w.postMessage({ i, job: jobs[i] }); };
    w.on('message', m => {
      if (m.print) { prints.add(m.print); return give(); }
      if (m.error) errors.push({ job: jobs[m.i], error: m.error }); else results[m.i] = m.result;
      if (progress) process.stderr.write('.');
      give();
    });
    // a game still running well after the limit is cut off and counted as not played
    const axe = setInterval(() => { if ((Date.now() - began) / 1000 > seconds * 1.15) { clearInterval(axe); w.terminate().then(done); } }, 500); w.on('exit', () => { clearInterval(axe); done(); });
    w.on('error', e => { errors.push({ job: null, error: e.stack || String(e) }); done(); });
  })));
  const ran = results.filter(r => r !== undefined).length;
  if (prints.size > 1) errors.push({ job: null, error: `the engine changed while the test ran (${[...prints].join(', ')}): run it again` });
  return { results, errors, ran, left: jobs.length - ran - errors.filter(e => e.job).length, took: (Date.now() - began) / 1000 };
};
const troubles = errors => {
  const groups = new Map(); for (const e of errors) { const k = e.error; (groups.get(k) || groups.set(k, []).get(k)).push(e.job); }
  for (const [error, jobs] of groups) console.log(`ERROR in ${jobs.length} game(s), first ${JSON.stringify(jobs[0])}:\n  ${error.replace(/\n/g, '\n  ')}`);
  return errors.length;
};

// ---------- statistics ----------
const mean = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN;
const quantile = (a, q) => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y), i = (s.length - 1) * q, k = Math.floor(i);
  return s[k] + (s[Math.min(k + 1, s.length - 1)] - s[k]) * (i - k); };
const error = a => { const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1) / a.length) : NaN; };
// 95 per cent interval of a share (Wilson)
const share = (k, n) => { if (!n) return [0, 1]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / 2 / n, r = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n);
  return [Math.max(0, (c - r) / d), Math.min(1, (c + r) / d)]; };
const pc = v => Number.isFinite(v) ? `${Math.round(v * 100)}%` : '-';
const clock = s => { if (!Number.isFinite(s)) return '-'; const m = Math.round(s / 60), h = Math.floor(m / 60); return `${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const pad = (v, n) => { const s = String(v); return n < 0 ? s.padStart(-n) : s.padEnd(n); };

// seconds of work of this thread, not disturbed by what else the machine does
const work = () => { if (process.threadCpuUsage) { const c = process.threadCpuUsage(); return (c.user + c.system) / 1e6; } return Number(process.hrtime.bigint()) / 1e9; };

// every number that makes up a unit's state, so that two games count as the same only if they are
const digest = battle => {
  let h = 2166136261; const f = new Float64Array(1), w = new Uint32Array(f.buffer), add = v => { f[0] = v; h = Math.imul(h ^ w[0], 16777619); h = Math.imul(h ^ w[1], 16777619); };
  for (const u of battle.units) for (const k of ['x', 'y', 'facing', 'men', 'killed', 'wounded', 'taken', 'strayed', 'guns', 'nerve', 'disorder', 'fatigue', 'wind', 'rounds', 'routs']) add(u[k]);
  for (const s of battle.sides) add(s.will); add(battle.tick); add(battle.orders.length); return h >>> 0;
};
// the lasting part of a battle's result, small enough to send between workers
const sum = battle => ({ over: battle.over, now: battle.now, hours: (battle.now - battle.start) / 3600, tally: bench.tally(battle), digest: digest(battle) });

// ---------- two armies by hand ----------
// units: [{ side: 'A', arm, men, x, y, facing, ... , in: 'name of his division' }]; facing in radians or 'E' 'W'
const field = ({ name = 'bench', units, divisions = {}, hours = 3, ground = { size: 6000 }, plans = {}, control = 'plan', chiefs = {}, weather, base = 3000 }) => {
  const out = [], commanders = [];
  for (const side of ['A', 'B']) {
    const c = chiefs[side] || { x: side === 'A' ? -1500 : 1500, y: 0 };
    commanders.push({ id: `${side}-army`, side, name: `General ${side}`, rank: 'army', ...c });
    for (const d of new Set(units.filter(u => u.side === side && u.in).map(u => u.in))) commanders.push({ id: `${side}-${d}`, side, name: `${side} ${d}`, rank: 'division', boss: `${side}-army`, ...divisions[`${side}-${d}`] });
  }
  units.forEach((u, i) => {
    const { in: division, ...rest } = u, guns = u.arm === 'guns';
    out.push({ id: `${u.side}${i}`, commander: division ? `${u.side}-${division}` : `${u.side}-army`, nation: u.side === 'A' ? 'fr' : 'ru', type: u.arm === 'horse' ? 'dragoon' : u.arm === 'guns' ? 'foot' : 'line',
      grade: 'trained', men: guns ? (u.guns || 8) * 15 : 600, ...(guns ? { guns: 8, pounder: 6 } : {}), ...rest,
      facing: u.facing === 'W' ? 3.141592653589793 : u.facing === 'E' ? 0 : u.facing ?? (u.side === 'A' ? 0 : 3.141592653589793) });
  });
  return { name, start: 36000, end: 36000 + hours * 3600, day: 170, sun: { rise: 14400, set: 75600 }, weather: weather || [{ t: 0, cloud: 0.3, wind: [2, 1] }], ground,
    sides: ['A', 'B'].map(id => ({ id, name: id === 'A' ? 'Blue' : 'Green', nation: id === 'A' ? 'fr' : 'ru', chief: `${id}-army`, control: control[id] || control, base: { x: id === 'A' ? -base : base, y: 0 }, plan: plans[id] || [] })),
    commanders, units: out };
};
const idle = { step() {} };
// A unit does exactly what `pins` says: { unitId: { form, act, pace, x, y, facing, target } or a function of the unit }. For measuring one module
// without the judgment of colonels and generals in between.
const pin = (WAR, battle, pins, { morale = true } = {}) => {
  battle.mods = { ...battle.mods, general: idle, deputy: idle, colonel: { step(b) {
    for (const u of b.live) { if (!WAR.isSteady(u)) continue; const p = pins[u.id], w = typeof p === 'function' ? p(u, b) : p; if (w === false) continue;
      u.want = { x: u.x, y: u.y, facing: u.facing, form: u.form, pace: 'march', act: 'hold', target: null, ...w }; }
  } } };
  if (!morale) battle.mods.morale = idle;
  return battle;
};

const bench = module.exports = { args, list, engine, real, header, main, troubles, mean, quantile, error, share, pc, clock, pad, digest, sum, work, field, pin, idle, HOME,
  tally: battle => battle.sides.map((s, i) => { const t = { id: s.id, start: 0, men: 0, killed: 0, wounded: 0, taken: 0, strayed: 0, guns: 0, gunsLost: 0, gunsStart: 0, broken: 0, gone: 0, units: 0, unhurt: 0, unfired: 0, will: s.will, state: s.state, since: s.state === 'fighting' ? null : s.since };
    for (const u of battle.units) if (u.side === i) { t.units++; t.start += u.start; t.gunsStart += u.gunsStart; for (const k of ['men', 'killed', 'wounded', 'taken', 'strayed', 'guns', 'gunsLost']) t[k] += u[k];
      if (u.routs) t.broken++; if (u.state === 'gone') t.gone++; if (u.men === u.start) t.unhurt++; if (u.firedAt < 0 && u.meleeAt < 0) t.unfired++; }
    return t; }) };

// a worker: loads the tool and plays the jobs it is given
if (!isMainThread && workerData && workerData.file) {
  const tool = require(workerData.file); let WAR;
  try { WAR = engine(workerData.options); } catch (e) { throw e; }
  parentPort.on('message', ({ i, job }) => {
    try { parentPort.postMessage({ i, result: tool.run(job, WAR) }); } catch (e) { parentPort.postMessage({ i, error: e.stack.split('\n').slice(0, 4).join('\n') }); }
  });
  parentPort.postMessage({ print: WAR.print });
}
