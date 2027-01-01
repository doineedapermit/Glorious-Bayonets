#!/usr/bin/env node
// What must be true in every step of every battle, whatever anybody orders: node war/tools/check.js [battle=austerlitz [hours=3] [whole]] [seeds=3] [seconds=55]
// Plays hand-made armies, the ruinous ideas and every battle there is, with both sides commanded by a dice-throwing madman or by their plans.
// check.js lists [battle=...]: every unit whose grade differs from most others of its arm, type and nation in the same corps, to be looked at by eye: a star in a pattern may have caught the wrong one.
// Each broken rule is printed with the first game, unit and time, so that its owner can repeat it: repeat=<game as printed>.
const bench = require('./bench.js'), fool = require('./fool.js');
const TASKS = ['go', 'attack', 'hold', 'support', 'screen', 'pursue', 'withdraw', 'rally'], STATES = ['away', 'steady', 'shaken', 'routing', 'rallying', 'gone', 'left'],
  FORMS = ['line', 'column', 'mass', 'march', 'square', 'open', 'crowd', 'battery', 'limbered'], TALLY = ['men', 'killed', 'wounded', 'taken', 'strayed', 'guns', 'gunsLost'];

// a river with one bridge and one ford between the armies, a pond, a wood, a village on the water
const RIVER = () => ({ size: 7000, villages: [{ id: 'mill', name: 'Mill', x: 0, y: 700, r: 140, houses: 30, walls: 0.5 }], woods: [{ density: 1, poly: [[300, -1400], [900, -1400], [900, -800], [300, -800]] }],
  water: [{ kind: 'river', width: 60, pts: [[150, 3400], [0, 700], [-50, -600], [100, -3400]], ford: false }, { kind: 'pond', poly: [[-700, 900], [-400, 900], [-400, 1200], [-700, 1200]] }],
  bridges: [{ x: 0, y: 700 }], roads: [{ kind: 'road', width: 6, pts: [[-3000, 700], [3000, 700]] }], marsh: [{ poly: [[-400, -1200], [-150, -1200], [-150, -700], [-400, -700]] }] });
const data = (WAR, job) => {
  if (job.kind === 'scene') { const d = WAR.prepare ? WAR.prepare(job.name, { plans: { A: 'historical', B: 'historical' } }) : WAR.scenes[job.name](); if (job.hours) d.end = Math.min(d.end, d.start + job.hours * 3600); return d; }
  if (job.kind === 'sample') return WAR.sample({ attack: 'AB' });
  const d = fool.build({ id: job.name, fool: 'A', ground: 'rolling' }); if (job.river) d.ground = RIVER(); d.end = d.start + (job.hours || 4) * 3600; return d;
};

// ---------- a madman's orders, always the same for the same seed ----------
const madman = (WAR, battle, seed) => {
  const roll = WAR.dice(seed * 7919 + 13), pick = a => a[Math.floor(roll() * a.length)], near = battle.units.map(u => ({ x: u.x, y: u.y })), places = battle.ground.places || [];
  return side => {
    const mine = battle.chain.filter(c => c.side === side), c = pick(mine), p = pick(near), x = p.x + (roll() - 0.5) * 1500, y = p.y + (roll() - 0.5) * 1500, far = roll() < 0.05 ? 20 : 1;
    const contacts = battle.mods.know.view(battle, side, 'reports').contacts, place = places.length && roll() < 0.3 ? pick(places).id : undefined;
    const task = { do: pick(TASKS), x: x * far, y: y * far, effort: roll() }; if (roll() < 0.3) task.facing = (roll() - 0.5) * 6; if (place) { task.place = place; if (roll() < 0.5) { delete task.x; delete task.y; } }
    if (contacts.length && (task.do === 'attack' || task.do === 'pursue') && roll() < 0.5) task.target = pick(contacts).id; if (task.do === 'support') { const who = pick(mine); if (who === c) return null; task.who = who.id; }
    if (task.do === 'rally' && c.id !== battle.sides[side].chief) task.do = 'go';
    const kinds = [{ kind: 'now' }, { kind: 'now' }, { kind: 'now' }, { kind: 'at', t: battle.now + roll() * 3600 }, { kind: 'done' }, { kind: 'guns', near: pick(mine).id }, { kind: 'arrives', who: pick(mine).id, x, y }, { kind: 'enemy', x, y, r: 600 }, { kind: 'gone', x, y, r: 600 }];
    if (places.length) kinds.push({ kind: 'falls', place: pick(places).id }, { kind: 'lost', place: pick(places).id });
    const when = pick(kinds); if (when.kind !== 'now' && roll() < 0.3) { when.till = battle.now + 1800; when.else = roll() < 0.5 ? 'act' : 'drop'; }
    const own = WAR.under(battle, c).filter(u => !WAR.isOut(u)), unit = own.length && roll() < 0.1 ? pick(own) : null;
    return { to: unit ? unit.id : c.id, task: unit ? { do: pick(['go', 'hold', 'attack']), x, y } : task, when };
  };
};

// ---------- the rules ----------
const watch = (WAR, battle, job) => {
  const broken = new Map(), fail = (rule, detail) => { const b = broken.get(rule); if (b) b.n++; else broken.set(rule, { n: 1, first: `${bench.clock(battle.now)} ${detail}` }); };
  const whole = v => Number.isInteger(v) && v >= 0, S = battle.units.map(u => ({ men: u.men, strayed: u.strayed, rounds: u.rounds, killed: u.killed, wounded: u.wounded, taken: u.taken, guns: u.guns, x: u.x, y: u.y, state: u.state, rested: 0 }));
  const start = battle.units.map(u => u.rounds), top = {}, kinds = new Set(), counts = { crowded: 0, steps: 0, ford: 0 }, fastest = battle.units.map(u => Math.max(...Object.values(WAR.values.pace[u.arm]).filter(v => typeof v === 'number')) / 60 * 1.4);
  const heads = battle.sides.map((s, i) => battle.units.reduce((n, u) => n + (u.side === i ? u.start : 0), 0));
  const passable = u => { for (let k = 0; k < 8; k++) { const a = k * 0.7853981633974483; if (battle.ground.pace(u.x, u.y, u.arm, u.form, Math.cos(a), Math.sin(a)) > 0) return true; } return false; };
  const start0 = battle.units.map(u => WAR.isOut(u) || battle.ground.cover(u.x, u.y) !== 'water');
  const step = () => {
    counts.steps++;
    battle.units.forEach((u, i) => {
      const o = S[i], is = `${u.id} (${u.arm}, ${u.state}, ${u.form})`;
      for (const k of ['men', 'killed', 'wounded', 'taken', 'strayed', 'guns', 'gunsLost']) if (!whole(u[k])) fail(`${k} is a whole number, never negative`, `${is}: ${u[k]}`);
      if (u.men + u.killed + u.wounded + u.taken + u.strayed !== u.start) fail('every man is accounted for', `${is}: ${u.men}+${u.killed}+${u.wounded}+${u.taken}+${u.strayed} is not ${u.start}`);
      if (u.men > o.men + Math.max(0, o.strayed - u.strayed)) fail('men never appear', `${is}: ${o.men} to ${u.men}`);
      if (u.killed < o.killed || u.wounded < o.wounded || u.taken < o.taken) fail('the dead stay dead, the taken stay taken', is);
      if (u.guns + u.gunsLost !== u.gunsStart) fail('every gun is accounted for', `${is}: ${u.guns}+${u.gunsLost} is not ${u.gunsStart}`);
      for (const k of ['x', 'y', 'facing', 'fx', 'fy', 'nerve', 'disorder', 'fatigue', 'wind', 'rounds', 'speed', 'gone', 'front', 'depth', 'mix', 'screen']) if (!Number.isFinite(u[k])) fail('numbers stay numbers', `${is}: ${k} ${u[k]}`);
      for (const k of ['disorder', 'fatigue', 'wind', 'mix', 'screen']) if (u[k] < -1e-9 || u[k] > 1 + 1e-9) fail(`${k} stays between 0 and 1`, `${is}: ${u[k]}`);
      if (u.nerve > 1 + 1e-9) fail('nerve never above 1', `${is}: ${u.nerve}`);
      if (u.rounds < -0.5 || u.rounds > Math.max(start[i], u.arm === 'guns' ? WAR.values.gun.rounds : WAR.values.musket.rounds) + 1e-6) fail('rounds between none and a full pouch', `${is}: ${u.rounds} of ${start[i]}`);
      if (!STATES.includes(u.state)) fail('a state that exists', is); if (!FORMS.includes(u.form)) fail('a form that exists', is);
      if (Math.abs(u.fx * u.fx + u.fy * u.fy - 1) > 1e-5) fail('facing has length 1', is);
      if ((o.state === 'gone' || o.state === 'left') && u.state !== o.state) fail('who is gone stays gone', `${is} was ${o.state}`);
      if (o.state !== 'away' && u.state === 'away') fail('nobody goes back to not having come', is);
      const way = Math.hypot(u.x - o.x, u.y - o.y); if (o.state !== 'away' && way > fastest[i] * battle.dt) fail('nobody jumps', `${is}: ${way.toFixed(0)} m in one step`);
      if (!WAR.isOut(u)) {
        if (Math.abs(u.x) > 30000 || Math.abs(u.y) > 30000) fail('nobody leaves the world', `${is} at ${u.x.toFixed(0)}, ${u.y.toFixed(0)}`);
        if (start0[i] && battle.ground.cover(u.x, u.y) === 'water') { if (passable(u)) counts.ford++; else fail('nobody stands in deep water', `${is} at ${u.x.toFixed(0)}, ${u.y.toFixed(0)}`); }
        const d = u.duty, w = u.want; if (w && !(Number.isFinite(w.x) && Number.isFinite(w.y) && Number.isFinite(w.facing))) fail('a colonel wishes for a real place', `${is}: ${JSON.stringify(w)}`);
        if (w && w.pace && !(w.pace in WAR.values.pace[u.arm])) fail('a pace that exists for the arm', `${is}: ${w.pace}`); if (d && !(Number.isFinite(d.x) && Number.isFinite(d.y))) fail('a duty has a real place', `${is}: ${JSON.stringify(d)}`);
        if (u.arm === 'guns' ? !['battery', 'limbered', 'march', 'crowd'].includes(u.form) : ['battery', 'limbered'].includes(u.form)) fail('a form fit for the arm', is);
        if (u.form === 'square' && u.arm === 'horse') fail('horse forms no square', is);
      }
      for (const k in o) if (k in u) o[k] = u[k];
    });
    for (const c of battle.chain) if (!Number.isFinite(c.x) || !Number.isFinite(c.y)) fail('commanders are somewhere', `${c.id}: ${c.x}, ${c.y}`);
    for (const s of battle.sides) if (!(s.will >= 0 && s.will <= 1)) fail('will stays between 0 and 1', `${s.id}: ${s.will}`);
    for (let i = 1; i < battle.events.length; i++) if (battle.events[i].t < battle.events[i - 1].t) { fail('events in order of time', battle.events[i].kind); break; }
    for (const r of battle.fresh) { if (!r.text || /undefined|NaN|null|\[object/.test(r.text)) fail('a report is a plain sentence', `"${r.text}"`); if (!Number.isFinite(r.seen) || r.arrived !== null && r.arrived < r.seen) fail('a report arrives after it was seen', r.text); }
    // orders ride: no faster than a picked horse over good ground (3 minutes a kilometre, blind/12 2.2), unless given by voice or the evening before
    for (const o of battle.orders) if (o.delivered !== null && o.delivered !== undefined && !kinds.has(o.id)) { kinds.add(o.id); const from = job.sent.get(o.id), man = battle.commanders.get(o.to) || battle.byId.get(o.to), way = from ? Math.hypot(from.x - man.x, from.y - man.y) : 0; if (way && o.delivered - o.given < way / 1000 * 180 - battle.dt && way > 300) fail('no order flies', `order ${o.id} to ${o.to}: ${way.toFixed(0)} m in ${o.delivered - o.given} s`); }
    if (battle.tick % 60 === 0) { view(); let n = 0, all = 0; for (const u of battle.live) if (u.arm === 'foot' && WAR.isSteady(u)) { all++; for (const v of battle.live) if (v !== u && v.arm === 'foot' && v.side === u.side && WAR.isSteady(v) && Math.hypot(u.x - v.x, u.y - v.y) < 20) { n++; break; } } counts.crowded += n; counts.all = (counts.all || 0) + all; }
  };
  const view = () => { for (const side of [0, 1]) for (const level of ['clear', 'reports', 'eye']) {
    const v = battle.mods.know.view(battle, side, level), foe = new Set(battle.units.filter(u => u.side !== side).map(u => u.id));
    for (const k of ['now', 'chief', 'own', 'contacts', 'sounds', 'orders', 'riders', 'reports', 'inSight']) if (v[k] === undefined) fail('the view has all its parts', `${level}: ${k}`);
    if (level === 'clear') continue;
    for (const c of v.contacts) { if (foe.has(c.id)) fail('a contact does not say which unit it is', `${level}: ${c.id}`); if (c.at > battle.now) fail('nothing is known before it happens', `contact ${c.id}`); if (c.x !== null && !Number.isFinite(c.x)) fail('numbers stay numbers', `contact ${c.id}`); }
    for (const o of v.own) { if (o.at > battle.now) fail('nothing is known before it happens', `own ${o.id}`); if (o.x !== undefined && !Number.isFinite(o.x)) fail('numbers stay numbers', `own ${o.id}`); }
    for (const r of v.riders) if (r.side !== undefined && r.side !== side) fail('nobody sees the other side\'s riders', r.order || 'report');
  } };
  const end = () => {
    WAR.tally(battle).forEach((t, i) => { if (t.start !== heads[i] || t.men + t.killed + t.wounded + t.taken + t.strayed !== heads[i]) fail('the army adds up at the end', t.id); });
    if (!battle.over) fail('every battle ends', `still going at ${bench.clock(battle.now)}`); else if (battle.over.winner !== null && !battle.sides.some(s => s.id === battle.over.winner)) fail('a winner who was there', battle.over.winner);
  };
  return { step, end, fail, broken, counts };
};

// plays one game; how: what differs from the plain way and must not matter
const play = (WAR, job, { watched = false, quiet = true, level, looking = false } = {}) => {
  const control = job.mad ? { A: 'human', B: 'human' } : undefined, d = data(WAR, job), battle = WAR.open(d, { seed: job.seed, control, quiet, level }), mad = job.mad && madman(WAR, battle, job.seed);
  job = { ...job, sent: new Map() }; const w = watched ? watch(WAR, battle, job) : null, trouble = [];
  WAR.run(battle, battle.start); let acted = 0, refused = 0;
  const give = () => { if (!mad || battle.tick % 72) return; for (const side of [0, 1]) { const o = mad(side); if (!o) continue;
    const chief = WAR.chief(battle, side), place = { x: chief.x, y: chief.y };
    let sent = null; try { sent = WAR.command(battle, side, o); } catch (e) { if (!e.refused && !/^order|beyond the field|not one of ours/.test(e.message)) throw e; refused++; continue; } acted++; if (sent && sent.id) job.sent.set(sent.id, place); } };
  give(); WAR.run(battle, Infinity, () => { if (w) w.step(); if (looking) { WAR.show(battle, { side: 0, level: 'reports' }); WAR.show(battle, { side: 1, level: 'eye' }); battle.mods.know.view(battle, 0, 'eye'); } give(); return false; });
  if (w) w.end();
  return { battle, w, orders: acted, data: d };
};
const run = (job, WAR) => {
  const t = bench.work(), one = play(WAR, job, { watched: true }), took = bench.work() - t, first = bench.digest(one.battle), { w } = one;
  // once more with pictures, events and eyes open: looking must not change anything
  if (!job.once) { const two = play(WAR, job, { quiet: false, level: 'eye', looking: job.seed % 2 === 1 }); const p = WAR.digests(one.battle), q = WAR.digests(two.battle), parts = Object.keys(p).filter(k => p[k] !== q[k]); if (parts.length || bench.digest(two.battle) !== first) w.fail('same seed and orders, same battle, looked at or not', `differs in ${parts.join(' ')}`); }
  // put away in the middle and taken up again in a fresh engine: the same battle to the last bit
  if (!job.once && !job.mad) { const tick = Math.floor(one.battle.tick * (0.2 + 0.1 * (job.seed % 6))), at = WAR.open(one.data, { seed: job.seed, quiet: true }); WAR.run(at, Infinity, () => at.tick >= tick);
    const back = bench.engine().load(JSON.parse(JSON.stringify(WAR.save(at)))); WAR.run(back); if (WAR.digest(back) !== WAR.digest(one.battle)) w.fail('a saved battle goes on as if nothing had happened', `saved at step ${tick}`); }
  if (job.fresh) { const three = play(bench.engine(), job); if (bench.digest(three.battle) !== first) w.fail('same battle in a fresh engine', job.kind); }
  if (job.mad && !job.once) { const back = WAR.replay(data(WAR, job), { seed: job.seed, control: { A: 'human', B: 'human' }, quiet: true }, JSON.parse(JSON.stringify(one.battle.inputs))); if (bench.digest(back) !== first) w.fail('the record of orders gives the same battle', job.kind); }
  return { broken: [...w.broken], counts: w.counts, digest: first, orders: one.orders, took, units: one.battle.units.length, steps: one.battle.tick };
};
// ---------- the army lists ----------
const lists = (WAR, names) => {
  let odd = 0;
  for (const name of names) {
    const d = WAR.prepare(name), man = new Map(d.commanders.map(c => [c.id, c])), groups = new Map();
    for (const u of d.units) { let c = man.get(u.commander); while (c.boss && man.get(c.boss).boss) c = man.get(c.boss); const k = `${c.name}, ${u.nation} ${u.type} ${u.arm}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(u); }
    for (const [k, all] of groups) { const n = {}; for (const u of all) n[u.grade] = (n[u.grade] || 0) + 1; const grades = Object.keys(n).sort((a, b) => n[b] - n[a]); if (grades.length < 2) continue;
      for (const g of grades.slice(1)) { odd += n[g]; console.log(`${name}: ${k}: ${n[grades[0]]} ${grades[0]}, but ${g}: ${[...new Set(all.filter(u => u.grade === g).map(u => `${u.mark} ${u.regiment}`))].join('; ')}`); } }
  }
  console.log(`${odd} units in ${names.length} battles stand out; each should be one the record names.`);
};
module.exports = { run };

if (require.main === module) (async () => {
  const { args } = bench, WAR = bench.engine(), scenes = Object.keys(WAR.scenes || {}).filter(s => !args.battle || s === args.battle); if (args.lists) { lists(WAR, scenes); return; } bench.header(WAR);
  let jobs = []; const seeds = +args.seeds || 3;
  if (args.repeat) jobs = [JSON.parse(args.repeat)];
  else { for (const name of scenes) for (const mad of [false, true]) jobs.push({ kind: 'scene', name, seed: 1, mad, hours: +args.hours || (mad ? 1.5 : 3) });
    if (args.battle && args.whole) for (const name of scenes) jobs.push({ kind: 'scene', name, seed: 2, mad: false, once: true });
    if (!args.battle) for (let seed = 1; seed <= seeds; seed++) { jobs.push({ kind: 'sample', seed, mad: true, fresh: seed === 1 }, { kind: 'idea', name: 'attack', seed, mad: true, river: true }, { kind: 'idea', name: 'attack', seed, mad: false, river: true }, { kind: 'idea', name: 'horse', seed, mad: true, river: true });
      const ids = Object.keys(fool.IDEAS); jobs.push({ kind: 'idea', name: ids[seed % ids.length], seed, mad: seed % 2 === 0 }); } }
  jobs.sort((a, b) => (a.kind === 'scene') - (b.kind === 'scene'));
  const done = await bench.main(__filename, jobs, { seconds: +args.seconds || 55 }), rules = new Map(); let orders = 0, steps = 0, crowded = 0, all = 0, ford = 0;
  done.results.forEach((r, i) => { if (!r) return; orders += r.orders; steps += r.steps; crowded += r.counts.crowded; all += r.counts.all || 0; ford += r.counts.ford; for (const [rule, b] of r.broken) { const o = rules.get(rule) || { games: 0, n: 0, first: b.first, job: jobs[i] }; o.games++; o.n += b.n; rules.set(rule, o); } });
  for (const [rule, o] of [...rules].sort((a, b) => b[1].games - a[1].games)) console.log(`FAIL ${rule}: ${o.n} times in ${o.games} of ${done.ran} games\n       first ${o.first}\n       repeat='${JSON.stringify(o.job)}'`);
  if (!rules.size) console.log('ok   no rule broken');
  const wrong = bench.troubles(done.errors), slow = done.results.filter(r => r && r.units > 100).map(r => `${r.units} units, ${r.steps} steps, ${r.took.toFixed(1)} s of work with all checks`);
  console.log(`\n${done.ran} games, ${new Set(done.results.filter(Boolean).map(r => r.digest)).size} distinct, ${steps} steps, ${orders} orders of a madman, battles: ${scenes.join(' ') || 'none yet'}; ${done.left} not played for lack of time; ${done.took.toFixed(0)} s`);
  console.log(`for information: steady battalions standing within 20 m of another: ${bench.pc(crowded / all)}; unit-steps in a ford or on a bridge: ${ford}`); if (slow.length) console.log(slow.join('\n'));
  process.exit(rules.size || wrong ? 1 : 0);
})();
