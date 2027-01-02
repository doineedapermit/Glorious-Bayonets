#!/usr/bin/env node
// Do the lessons still teach what they say? To be run after every change of the engine.
// node lessons/tools/check.js [lesson,lesson|all] [seeds=20] [war=path of another war folder] [from=1]
// One lesson with 20 seeds takes about half a minute. In parts: check.js order,ridge & check.js relief,horse & check.js reserve,flank
// Each line of fault says which lesson no longer works and how. Ends with 1 if there is any.
const path = require('path'), args = process.argv.slice(2), option = (k, d) => { const a = args.find(a => a.startsWith(k + '=')); return a ? a.slice(k.length + 1) : d; };
const WAR = require(path.join(path.resolve(option('war', path.join(__dirname, '../../war'))), 'load.js'))(); if (WAR.problems.length) { console.error('The engine itself is broken:\n' + WAR.problems.join('\n')); process.exit(2); }
const L = require('../lessons.js')(WAR), { ways, play } = require('./ways.js')(WAR, L), SEEDS = +option('seeds', 20), FROM = +option('from', 1), which = (args.find(a => !a.includes('=')) || 'all').split(',');
const LEAST = { sound: 0.8, helped: 0.8, hints: 0.8, slow: 0.6 }, MOST = 0.45, MEAN = 0.3;      // each sensible way wins at least so often; one foolish way wins at most so often, and all of them together on average
const PAUSE = { order: 12, hint: 9, stop: 8 };      // s a beginner thinks with the clock stopped: to give an order, to read a hint, to read a letter that stops the clock; estimates
let faults = 0; const fault = (key, text) => { faults++; console.log(`  FAULT ${key}: ${text}`); };

const once = (key, way, seed, { watch = true, save = false } = {}) => {
  let b = watch ? L.start(key, { seed, quiet: true }) : WAR.open(L.data(key), { seed, quiet: true }); const l = L.get(key), side = b.sides.findIndex(s => s.id === l.side), mem = {}, seen = {}; let refused = [], stops = 0, orders = 0, most = 0, near = false, busy = [];
  if (!watch) for (const o of b.sides[side].plan) WAR.command(b, side, { evening: true, ...o });
  const end = watch ? () => L.verdict(b, side).done : () => b.over || b.now >= save;      // without a judge: as far as the other one came
  while (!end()) {
    if (b.tick % 12 === 0) play(WAR, L, b, side, way, mem, (kind, to, text) => { if (/REFUSED/.test(kind)) refused.push(`${to}: ${text}`); else { orders++; busy.push(b.now); } });
    WAR.step(b); { const n = b.fresh.filter(r => r.side === side && r.needs).length; if (n) { stops += n; busy.push(b.now); } }
    if (save === true && b.tick === 600) { const was = b; b = L.attach(WAR.load(JSON.parse(JSON.stringify(WAR.save(was))))); }
    if (watch && b.tick % 6 === 0) { const h = L.hints(b, side); most = Math.max(most, h.length); if (h[0] && !seen[h[0].id]) { seen[h[0].id] = h[0].text; busy.push(b.now); } }
    if (!near && b.tick % 24 === 0) near = b.live.some(u => u.side !== side && u.sees.some(e => WAR.math.dist(u, e) < 300));
  }
  const T = WAR.tally(b), v = watch ? L.verdict(b, side) : null, past = watch ? b.mind.lesson.past : {}; busy.sort((x, y) => x - y); let gap = 0; busy.reduce((x, y) => { gap = Math.max(gap, y - x); return y; }, b.start); gap = Math.max(gap, b.now - (busy.at(-1) || b.start)) / l.speed / 60;
  return { b, v, now: b.now, hints: seen, past, refused, orders, stops, most, near, gap, tally: JSON.stringify(T), lost: T.map(t => (t.killed + t.wounded + t.taken) / b.sides[t.side ?? T.indexOf(t)].start),
    real: (b.now - b.start) / l.speed / 60 + (orders * PAUSE.order + Object.keys(seen).length * PAUSE.hint + stops * PAUSE.stop) / 60 };
};
const pc = x => `${Math.round(x * 100)}%`, mean = a => a.reduce((x, y) => x + y, 0) / a.length;

if (L.missing.length) fault('files', `missing: ${L.missing.join(', ')}`);
for (const { key, number, title, minutes, side: me } of L.list()) {
  const short = key.replace('lesson-', ''); if (!which.includes('all') && !which.includes(short)) continue; console.log(`${number}. ${title} (${short})`); const before = faults, started = Date.now(), set = ways[short];
  if (!set) { fault(short, 'nobody plays it in ways.js'); continue; }
  const shown = new Set(), rates = []; let first = null;
  try {
    for (const [name, way] of Object.entries(set)) {
      const good = name in LEAST, games = Array.from({ length: SEEDS }, (_, i) => once(short, way, FROM + i)), won = games.filter(g => g.v.won).length / SEEDS; if (name === 'sound') first = games; else if (good) ; else rates.push(won);
      for (const g of games) for (const id of Object.keys(g.hints)) shown.add(id);
      console.log(`  ${good ? 'sensible' : 'foolish '} ${name.padEnd(11)} wins ${pc(won).padStart(4)}   lost ${pc(mean(games.map(g => g.lost[0])))} against ${pc(mean(games.map(g => g.lost[1])))}   real play about ${mean(games.map(g => g.real)).toFixed(0)} min   orders ${mean(games.map(g => g.orders)).toFixed(1)}, stops ${mean(games.map(g => g.stops)).toFixed(1)}, hints ${mean(games.map(g => Object.keys(g.hints).length)).toFixed(1)}`);
      if (good && won < LEAST[name]) fault(short, `"${name}", a sensible way, wins only ${pc(won)} of ${SEEDS} games (should be ${pc(LEAST[name])} or more): what the hints advise no longer works`);
      if (!good && won > MOST) fault(short, `"${name}" wins ${pc(won)} (should be ${pc(MOST)} or less): a player can win without what the lesson teaches`);
      if (games.some(g => g.refused.length)) fault(short, `"${name}": an order is refused: ${games.find(g => g.refused.length).refused[0]}`);
      if (games.some(g => g.most > 1)) fault(short, 'two hints at the same time');
      for (const g of games) { if (!g.v.title || !g.v.well.length && !g.v.badly.length) { fault(short, `"${name}": no word after the battle`); break; } if (/undefined|NaN|null|\[object/.test(JSON.stringify([g.v.title, g.v.well, g.v.badly, Object.values(g.hints)]))) { fault(short, `"${name}": a broken sentence: ${JSON.stringify(g.v.badly.concat(g.v.well, Object.values(g.hints)).find(t => /undefined|NaN|null|\[object/.test(t)))}`); break; } }
      if (name === 'nothing') { const l = L.get(short), id = l.hints[0].id, p = games[0].past[id]; if (!p) fault(short, `who does nothing never sees the first hint "${id}"`); else if (p.how !== 'late') fault(short, `who does nothing: the first hint "${id}" should go by itself after a while, but it is ${p.how || 'still there'}`); }
    }
    if (mean(rates) > MEAN) fault(short, `the foolish ways win ${pc(mean(rates))} on average (should be ${pc(MEAN)} or less)`);
    // hints: every one is seen by somebody; the sensible player makes them go by what he does
    for (const h of L.get(short).hints) if (!shown.has(h.id)) console.log(`  note: nobody in this check saw the hint "${h.id}"`);
    const all = first.flatMap(g => Object.values(g.past)).filter(p => p.how !== 'known'), understood = all.filter(p => p.how === 'understood').length / all.length; if (understood < 0.5) fault(short, `only ${pc(understood)} of the hints go away when the sensible player does what they say`);
    const wait = mean(first.map(g => g.gap)); console.log(`  longest quiet time for the sensible player: ${wait.toFixed(1)} min`); if (wait > 4) fault(short, `${wait.toFixed(1)} minutes with nothing to decide or to read: too long`);
    const real = mean(first.map(g => g.real)); if (real < minutes[0] - 0.5 || real > minutes[1] + 2) fault(short, `real play takes about ${real.toFixed(0)} minutes, the lesson promises ${minutes.join(' to ')}`);
    if (mean(first.map(g => +g.near)) < 0.9) fault(short, 'the enemy never comes to close quarters: where is he?');
    const his = mean(first.map(g => g.lost[1])); if (his < 0.03 || his > 0.7) fault(short, `the enemy loses ${pc(his)} of his men against the sensible way: not plausible`);
    // the observer changes nothing in the battle, the same seed gives the same battle, and a saved battle goes on with its hints
    const a = first[0], plain = once(short, set.sound, FROM, { watch: false, save: a.now }); if (plain.tally !== a.tally) fault(short, 'the lesson changes the battle it watches');
    const saved = once(short, set.sound, FROM, { save: true }); if (saved.tally !== a.tally || JSON.stringify(saved.past) !== JSON.stringify(a.past) || JSON.stringify(saved.v) !== JSON.stringify(a.v)) fault(short, 'a saved and loaded lesson goes on differently');
    const state = WAR.show(L.start(short), { side: 0, level: 'reports' }); if (!state.units.length || state.units.some(u => ![u.x, u.y, u.facing].every(Number.isFinite))) fault(short, 'WAR.show gives no picture');
  } catch (e) { fault(short, `it stops with an error: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
  console.log(`  ${faults === before ? 'works' : 'DOES NOT WORK ANY MORE'}   (${((Date.now() - started) / 1000).toFixed(0)} s)`); void me;
}
console.log(faults ? `\n${faults} fault${faults > 1 ? 's' : ''}.` : '\nAll lessons asked for work.'); process.exit(faults ? 1 : 0);
