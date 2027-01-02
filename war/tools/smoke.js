// The smoke test: node war/tools/smoke.js [only=fire,move]. Does the engine run, is it repeatable, do both modes agree, how fast is it?
// It proves nothing about history. Ends with code 1 if anything fails.
const load = require('../load.js'), fs = require('fs'), path = require('path');
const only = (process.argv.find(a => a.startsWith('only=')) || '').slice(5).split(',').filter(Boolean);
const standins = process.argv.includes('standins');
const WAR = load({ only: standins ? [] : only.length ? only : null });
let bad = 0;
const check = (name, ok, detail = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); };

const active = Object.keys(WAR.NEEDS).map(n => `${n}:${WAR.modules[n] && (!WAR.only || WAR.only.includes(n)) ? 'real' : 'stand-in'}`);
console.log(active.join(' '));
check('all files load', !WAR.problems.length, WAR.problems.join('\n     '));

// every line with a number in the table names its source
const table = fs.readFileSync(path.join(__dirname, '../values.js'), 'utf8').split('\n');
const naked = table.filter((l, i) => /:\s*[-\[{].*\d|:\s*-?\d/.test(l.replace(/\/\/.*/, '')) && !/\/\/.*\S/.test(l)
  && !/^\s*\/\//.test(table[i + 1] || ''));
check('every value has a source', !naked.length, naked.join(' | '));

// nothing that differs from machine to machine, in the files of the engine
const wild = [];
for (const file of WAR.files) {
  const full = path.join(__dirname, '..', file); if (!fs.existsSync(full)) continue;
  fs.readFileSync(full, 'utf8').split('\n').forEach((line, i) => {
    const code = line.replace(/\/\/.*/, '');
    if (/\*\*/.test(code) && !/^\s*\*/.test(code)) wild.push(`${file}:${i + 1}`);
    if (/Math\.(random|sin|cos|tan|a?sinh?|acos|atan2?|exp|log\w*|pow|hypot|cbrt)\b|\bDate\b|toLocale/.test(code)
      || /=\s*Math\b/.test(code) && /\{[^}]*\b(random|sin|cos|atan2?|exp|log|pow|hypot)\b[^}]*\}\s*=\s*Math\b/.test(code)) wild.push(`${file}:${i + 1}`);
  });
}
check('no forbidden maths', !wild.length, wild.join(' '));

// maths without the machine's own functions
const M = WAR.math; let worst = 0;
for (let a = -7; a < 7; a += 0.013) worst = Math.max(worst, Math.abs(M.sin(a) - Math.sin(a)), Math.abs(M.cos(a) - Math.cos(a)),
  Math.abs(M.atan2(Math.sin(a), Math.cos(a)) - Math.atan2(Math.sin(a), Math.cos(a))), Math.abs(M.exp(a) - Math.exp(a)) / Math.exp(a));
check('own maths', worst < 1e-6, `worst error ${worst.toExponential(1)}`);

// 120 seeds of two equal armies, both attacking
const SEEDS = 120, hurt = [0, 0], gaps = [];
const seen = new Set(), wins = { A: 0, B: 0, none: 0 }; let fired = 0, broke = 0, reports = 0, marched = 0, sane = true, longest = 0,
  counted = true;
for (let seed = 1; seed <= SEEDS; seed++) {
  const b = WAR.open(WAR.sample(), { seed, quiet: true }), at = b.units.map(u => [u.x, u.y]);
  WAR.run(b, Infinity, () => { for (const u of b.units) if (!(u.x === u.x && u.y === u.y && u.nerve === u.nerve
    && u.men >= 0)) sane = false; return !sane; });
  seen.add(WAR.digest(b)); wins[b.over && b.over.winner || 'none']++; longest = Math.max(longest, b.now - b.start);
  b.units.forEach((u, i) => { if (u.firedAt > 0) fired++; if (u.routs) broke++;
    if (Math.hypot(u.x - at[i][0], u.y - at[i][1]) > 300) marched++; if (u.men + u.killed + u.wounded + u.taken
      + u.strayed !== u.start) counted = false; });
  const lost = WAR.tally(b).map(t => t.killed + t.wounded); lost.forEach((n, i) => { hurt[i] += n; }); gaps.push(lost[0] - lost[1]);
  reports += b.sides[0].reports.length + b.sides[1].reports.length;
}
check('numbers stay numbers', sane);
check('no man is lost from the books', counted);
check('armies march, fire, break and report', marched && fired && broke && reports,
  `in ${SEEDS} games: ${marched} marched, ${fired} fired, ${broke} broke, ${reports} reports`);
// equal armies, mirrored: neither side may gain from its place in the list. 3 standard errors on the wins and on the losses
// (a fixed 5% on the losses stood here; the standard error of 40 games is 5.6%, so it failed fair builds by chance: 520 other seeds gave 12 +-9 men of 620)
const decided = wins.A + wins.B, tilt = Math.abs(wins.A - wins.B) / Math.sqrt(decided || 1), mean = (hurt[0] - hurt[1]) / SEEDS,
  error = Math.sqrt(gaps.reduce((s, g) => s + (g - mean) ** 2, 0) / (SEEDS - 1) / SEEDS);
check('neither side is favoured', tilt < 3 && Math.abs(mean) < 3 * error, `killed and wounded a game: A ${Math.round(hurt[0] / SEEDS)}, B ${Math.round(hurt[1] / SEEDS)}, apart ${mean.toFixed(0)} +-${error.toFixed(0)}`);
console.log(`     ${SEEDS} seeds, ${seen.size} distinct games, wins A ${wins.A} B ${wins.B} undecided ${wins.none}, longest ${Math.round(longest / 60)} min`);

// twice the foot should win, whichever side has it
const strong = { A: 0, B: 0 }, N = 20;
for (const side of ['A', 'B']) for (let seed = 1; seed <= N; seed++) {
  const b = WAR.run(WAR.open(WAR.sample({ battalions: { A: side === 'A' ? 8 : 4, B: side === 'B' ? 8 : 4 } }), { seed, quiet: true }));
  if (b.over.winner === side) strong[side]++;
}
check('double numbers win on either side', strong.A > N / 2 && strong.B > N / 2 && Math.abs(strong.A - strong.B) <= 7,
  `A ${strong.A}, B ${strong.B} of ${N} each`);

// repeatable, silent or not, and after replay
const play = o => WAR.digest(WAR.run(WAR.open(WAR.sample(), { seed: 7, ...o })));
check('same seed, same game', play({}) === play({ quiet: true }));

// both modes: the same order at the same time gives the same battle
const data = WAR.sample(), human = { seed: 3, control: { A: 'human' } },
  order = h => ({ to: `A-div${h}`, task: { do: 'attack', x: 900, y: h === 1 ? 450 : -450 } });
const one = WAR.open(data, human), turns = WAR.turns(one, { side: 0, minutes: 10 });
turns.order(order(1)); let film = turns.end(); turns.order(order(2)); while (one.now < one.start + 7200 && !one.over) film = turns.end();
const two = WAR.open(data, human), clock = WAR.clock(two, { side: 0, speed: 60 });
clock.order(order(1)); let second = false, picture, middle = null;
for (let i = 0; i < 20000 && !two.over && two.now < one.now; i++) {
  if (!second && two.now >= two.start + 600) { second = true; clock.order(order(2)); }
  clock.paused = false; picture = clock.advance(1 / 12);       // one step at 60x
  if (!middle && two.now >= two.start + 1260) middle = picture;
}
check('clock and turns give the same battle', WAR.digest(one) === WAR.digest(two) && one.now === two.now);
check('replay gives the same battle', WAR.digest(WAR.replay(data, human, one.inputs, one.now)) === WAR.digest(one));

// put away in the middle, through text, and taken up in another engine: everything is there, and the rest of the battle is the same
const whole = b => JSON.stringify(WAR.save(b).nodes), first = WAR.open(data, human); WAR.command(first, 0, order(1)); WAR.run(first, first.start + 2400);
const text = JSON.stringify(WAR.save(first)), later = load({ only: WAR.only }).load(JSON.parse(text)), same = whole(first) === whole(later);
WAR.run(first, first.start + 5400); WAR.run(later, first.now);
check('a battle saved and loaded goes on the same', same && whole(first) === whole(later) && WAR.digest(first) === WAR.digest(later), `${Math.round(text.length / 1000)} KB`);

// two devices, both commanders human: orders in the same step, heard in a different sequence, and a slow wire
const both = { seed: 5, control: { A: 'human', B: 'human' } }, wires = [[], []], war = [0, 1].map(() => WAR.open(data, both)),
  links = [0, 1].map(side => WAR.link(war[side], { side, send: m => wires[1 - side].push(JSON.parse(JSON.stringify(m))) })), clocks = [0, 1].map(side => WAR.clock(war[side], { side, speed: 60, link: links[side] }));
links.forEach(l => { l.hello(); l.promise(); }); const meant = [[0, 1, 0], [0, 2, 0], [300, 1, 1], [300, 2, 1], [900, 1, 0]];
for (let i = 0; i < 3000 && (war[0].tick < 720 || war[1].tick < 720); i++) for (const side of [0, 1]) {
  if (i % (side ? 3 : 2) === 0) for (const m of wires[side].splice(0)) links[side].take(m);
  while (meant.length && war[side].tick * 5 >= meant[0][0] && war[1 - side].tick * 5 >= meant[0][0]) { const [, h, d] = meant.shift();      // both press at the same moment
    for (const s of side ? [1, 0] : [0, 1]) links[s].order({ to: `${'AB'[s]}-div${h}`, task: { do: d ? 'attack' : 'go', x: s ? -300 : 300, y: h === 1 ? 450 : -450 } }); }
  if (war[side].tick < 720) { clocks[side].paused = false; clocks[side].advance(1 / 12); }
}
check('two devices play the same battle', war.every(b => b.tick === 720) && WAR.digest(war[0]) === WAR.digest(war[1]) && whole(war[0]).length > 1000 && links.every(l => l.parted === null && !l.strange)
  && war[0].inputs.filter(i => i.human).length === 10, `at step ${war.map(b => b.tick)}, ${war[0].inputs.filter(i => i.human).length} orders, parted ${links.map(l => l.parted)}`);
WAR.command(war[1], 1, { to: 'B-div1', task: { do: 'go', x: 500, y: 0 } }); check('the check number sees an order at once', WAR.digest(war[0]) !== WAR.digest(war[1]));

// orders: copied, and nonsense refused before it can do harm
const mine = order(1); mine.when = { kind: 'at', t: two.now + 600 }; const t9 = WAR.open(data, human), got = WAR.command(t9, 0, mine); mine.when.t = 5; mine.task.x = 1e9; const held = got.when.t !== 5 && t9.inputs[0].order.when.t !== 5; let no = 0;
const silly = [{ x: Infinity, y: 0 }, { x: 1e300, y: 0 }, { x: NaN, y: 0 }, { x: '5', y: 0 }, { x: 0, y: 0, effort: NaN }, { x: 0, y: 0, facing: 1e300 }]; for (const task of silly) try { WAR.command(t9, 0, { to: 'A-div1', task: { do: 'go', ...task } }); } catch (e) { no++; }
WAR.run(t9, t9.start + 600); const late = WAR.command(t9, 0, { to: 'A-div2', evening: true, state: 'done', id: 77, task: { do: 'go', x: 0, y: 0, effort: 9 } });
{ // what the last trials broke: riders on the road, orders of another name, waiting orders, works of the night
  const t = WAR.open(data, human), now = k => ({ kind: 'at', t: t.start + k }), act = (to, task, more) => WAR.command(t, 0, { to, task, ...more }), refused = f => { try { f(); return false; } catch (e) { return !!e.refused || /would not know/.test(e.message); } };
  const names = refused(() => act('A-div1', { do: 'constructor' })) && refused(() => act('A-div1', { do: 'go', x: 0, y: 0 }, { when: { kind: 'toString' } }));
  const a = act('A-div1', { do: 'attack', x: 0, y: 0 }, { when: now(7200) }), b = act('A-div2', { do: 'attack', x: 0, y: 0 }, { when: now(7200) }), d = act('A-div2', { do: 'attack', x: 0, y: 200 }, { when: now(9000) }); WAR.run(t, t.start + 1800); const lay = [a, b, d].every(o => o.state === 'waiting');
  act('A-div1', { do: 'hold' }); act('A-div2', { do: 'hold' }, { keep: true }); act('A-div2', { do: 'strike', order: d.id }); for (let i = 0; i < 40; i++) act('A-div1', { do: 'report' });
  let out = 0; WAR.run(t, t.start + 5400, () => { const n = t.riders.filter(r => r.side === 0 && !!r.order && !r.back && r.phase !== 'desk').length; if (!(n <= out)) out = n; return false; });
  check('a new order does away with the waiting ones, unless they are kept', lay && a.state === 'replaced' && b.state !== 'replaced' && d.state === 'replaced', `${a.state}, kept ${b.state}, struck ${d.state}`);
  check('no order of an unknown name', names); check('the chief has no more riders than he has', out > 3 && out <= WAR.values.rider.pool, `${out} out`);
}
{ // work of the night before: where he lies, once, and not under the enemy's eyes
  const t = WAR.open(data, human), u = t.units.find(u => u.side === 0 && u.arm === 'foot'), dig = (x, y) => { try { WAR.command(t, 0, { to: u.commander, evening: true, task: { do: 'fortify', x, y } }); return true; } catch (e) { return !e.refused; } }, x = Math.round(u.x), y = Math.round(u.y), e = t.units.find(u => u.side === 1);
  const far = dig(x - 2500, y), there = dig(Math.round(e.x), Math.round(e.y)), own = dig(x, y), twice = dig(x + 20, y); check('a division digs once in a night, and where it lies', !far && !there && own && !twice, [far, there, own, twice].join(' '));
}
{ // the wire may bring messages late and out of order
  const two = [0, 1].map(() => WAR.open(data, { ...human, control: { A: 'human', B: 'human' } })), post = [[], []], ends = two.map((b, i) => WAR.link(b, { side: i, send: m => post[1 - i].push(JSON.stringify(m)) })); let r = 7, n = 0; const any = k => { r = (r * 16807) % 2147483647; return r % k; };
  while (n++ < 9000 && two.some(b => b.tick < 400)) for (const i of [0, 1]) { for (let k = 0; k < 3; k++) if (post[i].length && any(5)) ends[i].take(JSON.parse(post[i].splice(any(Math.min(4, post[i].length)), 1)[0])); ends[i].take(null);
    if (two[i].tick >= 400) continue; if (two[i].tick % 90 === 5) ends[i].order({ to: `${'AB'[i]}-div1`, task: { do: 'go', x: 0, y: two[i].tick } }); ends[i].promise(); if (ends[i].may()) WAR.step(two[i]); }
  check('two devices over a bad wire', two.every(b => b.tick === 400) && WAR.digest(two[0]) === WAR.digest(two[1]) && ends.every(l => l.parted === null), `at step ${two.map(b => b.tick)}`);
}
check('orders are copied and judged', held && no === silly.length && t9.inputs.filter(i => i.human).length === 2 && !late.evening && late.id !== 77 && late.task.effort === 1, `${no} of ${silly.length} refused`);

// the picture has what the battlefield asks for
const KINDS = ['line', 'column', 'mass', 'march', 'square', 'open', 'crowd', 'battery', 'limbered'],
  ACTS = ['stand', 'march', 'quick', 'run', 'charge', 'present', 'fire', 'melee', 'rout', 'walk', 'trot', 'gallop', 'limber', 'unlimber'];
const lacking = middle.units.filter(u => !u.id || !u.side || !KINDS.includes(u.form.kind) || !ACTS.includes(u.act)
  || ![u.x, u.y, u.facing, u.men, u.since, u.gone].every(Number.isFinite));
check('the state fits the field contract', film.frames.length > 1 && !lacking.length && middle.weather.wind.length === 2,
  `${middle.units.length} units, ${middle.events.length} events, ${middle.fallen.length} fallen; ${JSON.stringify(lacking[0] || '')}`);

// speed: about 200 units, 10 hours, one army holding; and a real battle where one is at hand. Seconds of work of this process, for the machine is shared
const work = () => { const c = process.cpuUsage(); return (c.user + c.system) / 1e6; };
const yard = () => { const t = work(); let h = 0, f = 0; const a = new Float64Array(4096); for (let i = 0; i < 3e7; i++) { h = Math.imul(h ^ i, 16777619); f += a[h & 4095] = Math.sqrt(f + i); } return work() - t; };      // the same sum every time: tells how busy the machine is
const big = WAR.sample({ battalions: 84, squadrons: 12, hours: 10, attack: 'B' }), long = WAR.open(big, { quiet: true }), t0 = work();
while (long.tick < 7200) { long.over = null; WAR.step(long); }
const s = work() - t0; check('10 hours with 200 units under 10 s', s < 10, `${long.units.length} units, ${long.tick} steps in ${s.toFixed(1)} s of work; the yardstick took ${yard().toFixed(2)} s`);
if (!standins && WAR.scenes && WAR.scenes.salamanca) {
  const b = WAR.open(WAR.prepare('salamanca'), { quiet: true }), t = work(); let worst = 0; while (!b.over && b.tick < 2880) { const q = work(); WAR.step(b); if (b.tick < 120) worst = Math.max(worst, work() - q); }
  const n = work() - t, scaled = n / b.tick * 7200 * 200 / b.units.length; check('a real battle as fast', scaled < 10, `Salamanca, ${b.units.length} units, ${b.tick} steps in ${n.toFixed(1)} s, for 200 units and 10 hours ${scaled.toFixed(1)} s`);
  check('no pause in the first ten minutes', worst < 0.12, `longest step ${Math.round(worst * 1000)} ms`);
}
process.exit(bad ? 1 : 0);
