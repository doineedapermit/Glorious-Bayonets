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

// 40 seeds of two equal armies, both attacking
const SEEDS = 40, hurt = [0, 0];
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
  WAR.tally(b).forEach((t, i) => { hurt[i] += t.killed + t.wounded; });
  reports += b.sides[0].reports.length + b.sides[1].reports.length;
}
check('numbers stay numbers', sane);
check('no man is lost from the books', counted);
check('armies march, fire, break and report', marched && fired && broke && reports,
  `in ${SEEDS} games: ${marched} marched, ${fired} fired, ${broke} broke, ${reports} reports`);
// equal armies, mirrored: neither side may gain from its place in the list. 3 standard deviations on the wins, 5% on the losses
const decided = wins.A + wins.B, tilt = Math.abs(wins.A - wins.B) / Math.sqrt(decided || 1), gap = Math.abs(hurt[0] - hurt[1]) / (hurt[0]
  + hurt[1]) * 2;
check('neither side is favoured', tilt < 3 && gap < 0.05, `killed and wounded a game: A ${Math.round(hurt[0] / SEEDS)}, B ${Math.round(hurt[1] / SEEDS)}`);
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

// the picture has what the battlefield asks for
const KINDS = ['line', 'column', 'mass', 'march', 'square', 'open', 'crowd', 'battery', 'limbered'],
  ACTS = ['stand', 'march', 'quick', 'run', 'charge', 'present', 'fire', 'melee', 'rout', 'walk', 'trot', 'gallop', 'limber', 'unlimber'];
const lacking = middle.units.filter(u => !u.id || !u.side || !KINDS.includes(u.form.kind) || !ACTS.includes(u.act)
  || ![u.x, u.y, u.facing, u.men, u.since, u.gone].every(Number.isFinite));
check('the state fits the field contract', film.frames.length > 1 && !lacking.length && middle.weather.wind.length === 2,
  `${middle.units.length} units, ${middle.events.length} events, ${middle.fallen.length} fallen; ${JSON.stringify(lacking[0] || '')}`);

// speed: about 200 units, 10 hours, one army holding
const big = WAR.sample({ battalions: 84, squadrons: 12, hours: 10, attack: 'B' }), start = process.hrtime.bigint(),
  long = WAR.open(big, { quiet: true });
big.sides.forEach(s => s.plan); while (long.tick < 7200) { long.over = null; WAR.step(long); }
const s = Number(process.hrtime.bigint() - start) / 1e9;
check('10 hours with 200 units under 10 s', s < 10, `${long.units.length} units, ${long.tick} steps in ${s.toFixed(1)} s`);
process.exit(bad ? 1 : 0);
