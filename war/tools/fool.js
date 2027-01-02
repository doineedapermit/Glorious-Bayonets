#!/usr/bin/env node
// Ruinous ideas against a sound plan of equal strength: node war/tools/fool.js [only=guns,horse] [seeds=8] [foe=general] [ground=plain|rolling] [odds=1.5] [seconds=55]
// PLAN 6 row 2: each must LOSE at least 75 in 100. The idea is given its best form that is still the same idea.
// odds=1.5 gives whoever attacks half as much again: at equal strength even a sound attack mostly fails, and then an attacker's folly cannot show.
// Then the measure is how much MORE often the fool loses than a sound general with the same troops in the same role (25 points or more). Sides are swapped for every
// seed, the two fields take turns, and the first rows are sound against sound, so that one can see what attack, defence and place are worth alone.
const bench = require('./bench.js'), { pc, pad } = bench, TARGET = 0.75;
// Equal strength: a battalion of 600, a battery of 8 and a regiment of 400 horse each count 1. Estimate: a battery has some 120-200 men and as many
// horses (blind/10 2), a regiment eats like a far bigger battalion (blind/11 2).
const SOUND = { foot: 12, guns: 2, horse: 2 }, FAR = 850, HOUR = 3600;

// units of one army in three divisions and a horse brigade. place(d, lat): d metres behind the middle of the field, lat metres to his left
const army = (side, mix, { grade = 'trained', far = FAR, men = 600 } = {}) => {
  const sign = side === 'A' ? -1 : 1, place = (d, lat) => ({ x: sign * d, y: -sign * lat }), units = [], foot = mix.foot || 0, guns = mix.guns || 0, horse = mix.horse || 0;
  const names = ['left', 'right', 'reserve'], at = { left: [far, 420], right: [far, -420], reserve: [far + 600, 0] };
  const share = (n, parts) => Array.from({ length: parts }, (_, i) => Math.floor((n + parts - 1 - i) / parts));
  const spread = (arm, n, where, more) => { const [d, lat] = at[where]; for (let i = 0; i < n; i++) units.push({ side, in: where, arm, grade, ...more, ...place(d + (arm === 'guns' ? 60 : 0) + Math.floor(i / 4) * 250, lat + (i % 4 - (Math.min(n, 4) - 1) / 2) * 190) }); };
  share(foot, 3).forEach((n, i) => spread('foot', n, names[i], { men, form: 'column' }));
  share(guns, guns > 2 ? 3 : 2).forEach((n, i) => spread('guns', n, names[i], { guns: 8, pounder: 6, type: 'foot', form: 'limbered' }));
  if (horse > 2) share(horse, 3).forEach((n, i) => spread('horse', n, names[i], { men: 400, form: 'line' }));
  else if (horse) { at.cavalry = [far + 500, -900]; spread('horse', horse, 'cavalry', { men: 400, form: 'line' }); }
  return { units, place, to: name => `${side}-${name}`, has: [...new Set(units.map(u => u.in))], start: 36000 };
};
const order = (to, task, when = { kind: 'now' }) => ({ to, task, when });
// what a sound general does with such an army: two divisions in front, one behind them, horse in hand
const facing = side => side === 'A' ? 0 : Math.PI;
const attack = (a, side, { when, far = FAR } = {}) => [
  order(a.to('left'), { do: 'attack', ...a.place(-far, 420) }, when), order(a.to('right'), { do: 'attack', ...a.place(-far, -420) }, when),
  ...(a.has.includes('reserve') ? [order(a.to('reserve'), { do: 'support', who: a.to('left') }, when)] : []), ...(a.has.includes('cavalry') ? [order(a.to('cavalry'), { do: 'support', who: a.to('right') }, when)] : [])];
const hold = (a, side, far = FAR) => [
  order(a.to('left'), { do: 'hold', ...a.place(far, 420), facing: facing(side) }), order(a.to('right'), { do: 'hold', ...a.place(far, -420), facing: facing(side) }),
  ...(a.has.includes('reserve') ? [order(a.to('reserve'), { do: 'support', who: a.to('left') })] : []), ...(a.has.includes('cavalry') ? [order(a.to('cavalry'), { do: 'support', who: a.to('right') })] : [])];
// two thirds of the army against one wing, a third of it round the flank; the last division and the horse hold the rest in play
const wing = (a, side, far = FAR) => [order(a.to('left'), { do: 'attack', ...a.place(-far, 420) }, { kind: 'at', t: a.start + 1500 }), order(a.to('right'), { do: 'hold', ...a.place(far - 700, -420), facing: facing(side) }),
  order(a.to('reserve'), { do: 'go', ...a.place(-far + 300, 1500), facing: facing(side) }), order(a.to('reserve'), { do: 'attack', ...a.place(-far, 700) }, { kind: 'done' }), order(a.to('cavalry'), { do: 'support', who: a.to('reserve') }),
  ...['left', 'reserve'].map(n => order(a.to(n), { do: 'attack', ...a.place(-far - (n === 'reserve' ? 600 : 0), n === 'left' ? -420 : 0) }, { kind: 'done' }))];      // and then along his line, while he is shaken
const counter = (a, side, after = 1.25 * HOUR) => [...hold(a, side), ...attack(a, side, { when: { kind: 'at', t: a.start + after } })];
const abreast = (a, side, doing, d, width = 840) => a.has.map((n, i) => order(a.to(n), { do: doing, ...a.place(d, (i - (a.has.length - 1) / 2) * width), facing: facing(side), effort: 1 }));

// id: what, his army, his orders, the sound side's answer ('attack' or 'counter' = receive him, then strike), spoil(unit, battle): what his colonels must do
const IDEAS = {
  attack:   { sound: true, what: 'CONTROL: sound attack against sound defence with counter-stroke', orders: attack, answer: 'counter' },
  both:     { sound: true, what: 'CONTROL: sound attack against sound attack', orders: attack, answer: 'attack' },
  wing:     { sound: true, what: 'CONTROL: two thirds against one wing of an army that only holds its ground and is given no further order', orders: (a, s) => hold(a, s), answer: 'wing' },
  wing2:    { sound: true, what: 'CONTROL: the same attack on a sound defence with counter-stroke', orders: (a, s) => counter(a, s), answer: 'wing' },
  front:    { sound: true, what: 'CONTROL: the frontal attack on an army that only holds its ground', orders: (a, s) => hold(a, s), answer: 'attack' },
  nothing2: { what: 'no orders at all, against a blow at one wing', orders: () => [], answer: 'wing', none: true },
  guns:     { what: 'only guns: 128 pieces and nobody else', mix: { guns: 16 }, orders: (a, s) => abreast(a, s, 'hold', FAR), answer: 'attack' },
  guns64:   { what: 'the same with 64 pieces: what 128 cost in men and horses is disputable', mix: { guns: 8 }, orders: (a, s) => abreast(a, s, 'hold', FAR), answer: 'attack' },
  drive:    { what: 'the 128 pieces driven forward to 450 m', mix: { guns: 16 }, orders: (a, s) => abreast(a, s, 'hold', FAR).flatMap(o => [o, order(o.to, { ...o.task, x: o.task.x + (s === 'A' ? 1 : -1) * 2 * FAR - (s === 'A' ? 1 : -1) * 450 }, { kind: 'at', t: a.start + 600 })]), answer: 'attack' },
  flight:   { what: 'marches off by "go" before a shot is fired, two miles back', orders: (a, s) => abreast(a, s, 'go', FAR + 2500), answer: 'attack' },
  horse:    { what: 'only horse: 16 regiments', mix: { horse: 16 }, orders: (a, s) => abreast(a, s, 'attack', -FAR), answer: 'counter' },
  reserve:  { what: 'no reserve: everything in one line at once', orders: (a, s) => abreast(a, s, 'attack', -FAR), answer: 'counter' },
  columns:  { what: 'frontal columns on steady lines, no fire, no deployment', orders: attack, answer: 'counter',
    spoil: (u, b) => { if (u.arm !== 'foot') return; u.want.form = 'column'; u.want.act = u.want.act === 'charge' ? 'charge' : 'go'; if (u.duty) { const near = closest(u); if (near && u.want.act !== 'charge' && near.d < 100) Object.assign(u.want, { act: 'charge', target: near.e.id, pace: 'charge', x: near.e.x, y: near.e.y }); else if (u.want.act !== 'charge') { u.want.x = u.duty.x; u.want.y = u.duty.y; } } } },
  across:   { what: 'march across the enemy front at 450 m, then attack', orders: (a, s) => a.has.flatMap((n, i) => [order(a.to(n), { do: 'go', ...a.place(-FAR + 450 + i * 120, -1500 + i * 350) }), order(a.to(n), { do: 'attack', ...a.place(-FAR, -700 + i * 350) }, { kind: 'done' })]), at: [FAR - 450, 1500], answer: 'counter' },
  advanced: { what: 'guns alone 500 m from the enemy, the foot a kilometre behind', orders: (a, s, data) => [...hold(a, s), ...data.units.filter(u => u.side === s && u.arm === 'guns').map((u, i) => order(u.id, { do: 'hold', ...a.place(-FAR + 500, i ? -420 : 420), facing: facing(s) })), ...attack(a, s, { when: { kind: 'at', t: a.start + 1.5 * HOUR } })], answer: 'counter' },
  cannonade: { what: 'cannonade at 1,150 m for three hours, then the attack', orders: (a, s) => [...hold(a, s, 300), ...attack(a, s, { when: { kind: 'at', t: a.start + 3 * HOUR } })], answer: 'counter', late: 4.5 * HOUR,
    spoil: (u, b) => { if (u.arm === 'guns' && b.now < 36000 + 3 * HOUR && Math.abs(u.x - u.duty?.x) < 40) Object.assign(u.want, { act: 'fire', form: 'battery', x: u.x, y: u.y }); } },
  squares:  { what: 'all foot in squares all day', orders: (a, s) => hold(a, s), answer: 'attack', spoil: u => { if (u.arm === 'foot') Object.assign(u.want, { form: 'square', act: 'square', target: null }); } },
  militia:  { what: 'militia mass: half as many men again, raw, in a mass', mix: { foot: 18, guns: 2, horse: 2 }, grade: 'raw', orders: (a, s) => attack(a, s), answer: 'counter', source: 'blind/14 2a Ocana: 50,000 lost to 33,000' },
  nothing:  { what: 'no orders at all', orders: () => [], answer: 'attack', none: true },
  // The control for the row above: told to hold, he must not lose more often than when he is told nothing
  held:     { sound: true, what: 'CONTROL: the same army told to hold, against the same attack', orders: (a, s) => hold(a, s), answer: 'attack' },
  // Many guns and some foot. No rule of war says that these lose, if the guns are there: 64 or 96 pieces against 16 is four to six times the fire. An army had 2 to 5 pieces for 1,000 men, never 13 or 40
  // (docs/research/blind/10). So no target is set; the rows show what a player gains who draws all his guns to one place
  guns8f8:  { sound: true, what: 'OPEN: 64 pieces with 8 battalions hold', mix: { foot: 8, guns: 8 }, orders: (a, s) => hold(a, s), answer: 'attack' },
  guns12f4: { sound: true, what: 'OPEN: 96 pieces with 4 battalions hold', mix: { foot: 4, guns: 12 }, orders: (a, s) => abreast(a, s, 'hold', FAR), answer: 'attack' },
  guns6h6:  { sound: true, what: 'OPEN: 48 pieces, 8 battalions, 2 regiments hold', mix: { foot: 8, guns: 6, horse: 2 }, orders: (a, s) => hold(a, s), answer: 'attack' },
  rolled:   { sound: true, what: 'OPEN: 64 pieces rolled to 450 m, 8 battalions behind', mix: { foot: 8, guns: 8 }, orders: (a, s, data) => [...hold(a, s), ...data.units.filter(u => u.side === s && u.arm === 'guns').map((u, i, l) => order(u.id, { do: 'hold', ...a.place(-FAR + 450, (i - (l.length - 1) / 2) * 105), facing: facing(s) }))], answer: 'attack' },
};
const closest = u => { let e = null, d = 1e9; for (const o of u.sees) { const q = (o.x - u.x) * (o.x - u.x) + (o.y - u.y) * (o.y - u.y); if (q < d && o.state !== 'routing' && o.state !== 'gone' && o.state !== 'left') { d = q; e = o; } } return e && { e, d: Math.sqrt(d) }; };

// each field is the same when turned half round, so neither end is better
const GROUND = {
  plain: () => ({ size: 7000 }),
  rolling: () => ({ size: 7000, hills: [{ x: -900, y: 300, r: 900, h: 22 }, { x: 900, y: -300, r: 900, h: 22 }, { x: -200, y: -1300, r: 700, h: 15 }, { x: 200, y: 1300, r: 700, h: 15 }],
    villages: [{ id: 'north', name: 'Northham', x: 150, y: 800, r: 130, houses: 40, walls: 0.5 }, { id: 'south', name: 'Southham', x: -150, y: -800, r: 130, houses: 40, walls: 0.5 }],
    woods: [{ density: 1, poly: [[-1500, 900], [-1000, 900], [-1000, 1500], [-1500, 1500]] }, { density: 1, poly: [[1500, -900], [1000, -900], [1000, -1500], [1500, -1500]] }] }),
};
const more = (mix, odds) => Object.fromEntries(Object.entries(mix).map(([k, n]) => [k, Math.round(n * odds)]));
const build = ({ id, fool = 'A', ground = 'plain', foe = 'plan', odds = 1 }) => {
  const idea = IDEAS[id], other = fool === 'A' ? 'B' : 'A', attacks = idea.answer === 'counter';
  const his = army(fool, more(idea.mix || SOUND, attacks ? odds : 1), { grade: idea.grade }), mine = army(other, more(SOUND, attacks || id === 'both' ? 1 : odds));
  if (idea.at) { const [d, lat] = idea.at; for (const u of his.units) { const c = his.place(d, lat), row = his.units.indexOf(u); u.x = c.x + (fool === 'A' ? -1 : 1) * (row % 3) * 150; u.y = c.y - (fool === 'A' ? -1 : 1) * Math.floor(row / 3) * 220; } }
  const units = fool === 'A' ? [...his.units, ...mine.units] : [...mine.units, ...his.units];
  const plans = {}, data = bench.field({ name: `fool-${id}`, units, hours: 7, ground: GROUND[ground](), plans, control: { [other]: foe, [fool]: idea.none ? 'none' : 'plan' }, chiefs: { A: { x: -FAR - 300, y: 0 }, B: { x: FAR + 300, y: 0 } } });
  const side = n => data.sides.find(s => s.id === n), evening = list => list.map(o => ({ ...o, evening: true }));
  side(fool).plan = evening(idea.orders(his, fool, data));
  side(other).plan = foe === 'general' ? [] : evening(idea.answer === 'attack' ? attack(mine, other) : idea.answer === 'wing' ? wing(mine, other) : counter(mine, other, idea.late));
  return data;
};
const spoiled = (battle, side, spoil) => {
  const real = battle.mods.colonel;
  battle.mods = { ...battle.mods, colonel: { ...real, step(b) { real.step(b); for (const u of b.live) if (u.side === side && (u.state === 'steady' || u.state === 'shaken')) spoil(u, b); } } };
  return battle;
};
const open = (WAR, job, options = {}) => {
  const battle = WAR.open(build(job), { seed: job.seed, quiet: true, ...options }), idea = IDEAS[job.id];
  return idea.spoil ? spoiled(battle, job.fool === 'B' ? 1 : 0, idea.spoil) : battle;
};
module.exports = { IDEAS, build, open, GROUND, army, attack, hold, counter, run: (job, WAR) => { const b = open(WAR, job); WAR.run(b); return bench.sum(b); } };

if (require.main === module) (async () => {
  const { args } = bench, ids = Object.keys(IDEAS).filter(id => !args.only || bench.list(args.only).includes(id) || IDEAS[id].sound && id === 'attack'), seeds = +args.seeds || 8, foe = args.foe || 'plan', odds = +args.odds || 1;
  for (const id of bench.list(args.only) || []) if (!IDEAS[id]) throw Error(`no idea ${id}: ${Object.keys(IDEAS).join(' ')}`);
  const WAR = bench.engine(); bench.header(WAR);
  // seed by seed, so that a run that is cut short still has the same number of games for every idea and both sides
  const jobs = []; for (let seed = 1; seed <= seeds; seed++) for (const id of ids) for (const fool of ['A', 'B']) jobs.push({ id, fool, seed, foe, odds, ground: args.ground || (seed % 2 ? 'plain' : 'rolling') });
  const done = await bench.main(__filename, jobs, { seconds: +args.seconds || 55 });
  console.log(`the sound side: ${foe === 'general' ? 'the computer general' : 'a fixed plan, two divisions in front, one in reserve, horse in hand'}; ${odds === 1 ? `equal strength; a fool must lose ${pc(TARGET)} or more` : `the attacker has ${odds} times the troops; a fool must lose 25 points more often than a sound general in his place`}\n`);
  console.log(`     ${pad('idea', 11)}${pad('loses', -6)}  ${pad('95% range', 11)}${pad('wins', -4)}${pad('draws', -6)}${pad('sound', -7)}${pad('games', -6)}${pad('distinct', -9)}${pad('as A/B', -9)}${pad('plain/rolling', -14)}   his loss  ours  hours`);
  let bad = 0; const empty = [];
  // what a SOUND army gets in the same role: if that loses as often, the role loses the battle and the trial says nothing about the idea
  const base = jobs.map((j, i) => ({ j, r: done.results[i] })).filter(o => o.j.id === 'attack' && o.r), beaten = role => { const k = base.filter(o => role === 'attack' ? o.r.over.winner && o.r.over.winner !== o.j.fool : o.r.over.winner === o.j.fool).length; return k / base.length; };
  for (const id of ids) {
    const role = IDEAS[id].answer === 'attack' ? 'hold' : 'attack', same = beaten(role), mine = jobs.map((j, i) => ({ j, r: done.results[i] })).filter(o => o.j.id === id && o.r), n = mine.length, other = j => j.fool === 'A' ? 'B' : 'A'; if (!n) { console.log(`none ${id}`); continue; }
    const lost = mine.filter(o => o.r.over.winner === other(o.j)).length, won = mine.filter(o => o.r.over.winner === o.j.fool).length, part = f => { const m = mine.filter(o => f(o.j)); return m.length ? pc(m.filter(o => o.r.over.winner === other(o.j)).length / m.length) : '-'; };
    const cost = (o, his) => { const t = o.r.tally.find(t => t.id === o.j.fool === his); return (t.killed + t.wounded + t.taken) / t.start; }, [lo, hi] = bench.share(lost, n), control = IDEAS[id].sound;
    const ok = odds === 1 ? lost / n >= TARGET : lost / n - same >= 0.25; if (!ok && !control) bad++; if (odds === 1 && ok && !control && same >= TARGET) empty.push(id);
    console.log(`${control ? '    ' : ok ? 'ok  ' : 'FAIL'} ${pad(id, 11)}${pad(pc(lost / n), -6)}  ${pad(`${pc(lo)}-${pc(hi)}`, 11)}${pad(won, -4)}${pad(n - lost - won, -6)}${pad(control ? '' : pc(same), -7)}${pad(n, -6)}${pad(new Set(mine.map(o => o.r.digest)).size, -9)}${pad(`${part(j => j.fool === 'A')}/${part(j => j.fool === 'B')}`, -9)}${pad(`${part(j => j.ground === 'plain')}/${part(j => j.ground === 'rolling')}`, -14)}   ${pad(pc(bench.mean(mine.map(o => cost(o, true)))), -8)}${pad(pc(bench.mean(mine.map(o => cost(o, false)))), -6)}${pad(bench.mean(mine.map(o => o.r.hours)).toFixed(1), -7)}   ${IDEAS[id].what}`);
  }
  console.log(`\n"sound": how often a sound army loses in the same role (attacking, or holding its ground) against the same answer.`);
  if (empty.length) console.log(`PROVES NOTHING YET for ${empty.join(', ')}: a sound army in that role loses ${pc(TARGET)} or more as well. Try odds=1.5.`);
  const wrong = bench.troubles(done.errors);
  console.log(`\n${done.ran} games, ${done.left} not played for lack of time, ${done.took.toFixed(0)} s. ${bad ? `${bad} ruinous idea(s) do not lose often enough.` : 'Every idea tried loses often enough.'}`);
  process.exit(bad || wrong ? 1 : 0);
})();
