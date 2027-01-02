// The practice battles: small battles of one idea each, with hints while they run and a word afterwards on what the player did. See README.md.
// Browser: <script src="lessons/lessons.js"></script> after war/load.js and before the page that opens battles. Node: require('.../lessons/lessons.js')(WAR) -> LESSONS.
// LESSONS.list() · start(key, options) -> battle · hints(battle, side) -> [{ id, text }] · verdict(battle, side) -> { done, won, ... } · progress() · join()
// A lesson is one file in lessons/battles: a battle as in war/battles, hints, and its judge. Three things are kept apart:
//   hints read only WAR's know.view at level 'reports', what the player himself could know; `watch`, `ends` and `judge` read the true battle, for the word afterwards alone;
//   nothing here gives an order, touches a unit or spends dice. The memory lies on battle.mind.lesson, so it is saved and loaded with the battle.
(() => {
const FILES = ['1-order', '2-ridge', '3-relief', '4-horse', '5-reserve', '6-flank'];
const MINUTE = 60, LOOK = 15, KEEP = 'gb-lessons';      // s between two notes for the judge, s between two looks at the hints, name in localStorage

const make = WAR => {
  const M = WAR.math, { abs, min, max, round } = Math, books = new Map();

  // ---------- ground from a few lines: ridges, hills and a gentle roll. Heights in metres, on a grid as in the battle files ----------
  // ridges: { pts, h, top, front, back }: h above the plain along the line, flat for `top` m to each side, falling over `front` m on the left hand of the line and `back` m on the right hand
  // hills: { x, y, h, top, side }. dips: the same with h below nothing. They do not add up where they meet: the highest counts, so a spur joins its ridge cleanly
  const fall = d => d <= 0 ? 1 : d >= 1 ? 0 : 1 - d * d * (3 - 2 * d);
  const toLine = (pts, x, y) => { let best = 1e9, left = 0.5; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay, t = M.clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), d = M.len(x - ax - dx * t, y - ay - dy * t); if (d < best) { best = d; left = 0.5 + 0.5 * M.clamp((dx * (y - ay) - dy * (x - ax)) / (M.len(dx, dy) * d || 1), -1, 1); } } return [best, left]; };
  const land = ({ size = 8000, level = 200, ridges = [], hills = [], roll = 3, n = 257 }) => {
    const low = Math.floor((level - 60) * 10), bytes = new Uint8Array(n * n * 2);
    for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i += 2) {
      const x = (k / (n - 1) - 0.5) * size, y = (j / (n - 1) - 0.5) * size; let up = 0, down = 0;
      const put = h => { if (h > up) up = h; if (h < down) down = h; };
      for (const r of ridges) { const [d, left] = toLine(r.pts, x, y); put(r.h * fall((d - (r.top || 0)) / (r.back + (r.front - r.back) * left))); }
      for (const q of hills) put(q.h * fall((M.len(x - q.x, y - q.y) - (q.top || 0)) / q.side));
      const z = level + up + down + roll * (M.sin(x / 530 + 1) * M.sin(y / 610) + 0.5 * M.sin(x / 270 - y / 330 + 2)), v = round(z * 10) - low;
      bytes[i] = v & 255; bytes[i + 1] = v >> 8;
    }
    let s = ''; for (let i = 0; i < bytes.length; i += 4096) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 4096));
    return { size, level, heights: { n, low, unit: 0.1, z: btoa(s) }, lesson: true };
  };

  // ---------- small words for the lesson files ----------
  // what hints may ask of a view. `v` is know.view and nothing else
  const ask = (v, start = 0) => {
    const own = id => v.own.find(c => c.id === id), rest = o => !o.evening && !['strike', 'report', 'look', 'signal', 'back'].includes(o.task.do);
    return {
      v, t: v.now, v0: start, own,
      orders: (to, ...does) => v.orders.filter(o => rest(o) && (!to || [].concat(to).includes(o.to)) && (!does.length || does.includes(o.task.do))),
      near: (o, x, y, r) => !!o && M.len((o.x ?? 1e9) - x, (o.y ?? 1e9) - y) < r,
      // enemy bodies he knows of within r of a place and not older than `age` s; his own belief, right or wrong
      foes: (x, y, r, { arm, age = 900 } = {}) => v.contacts.filter(c => c.x !== null && c.x !== undefined && M.len(c.x - x, c.y - y) < r && v.now - c.at < age && (!arm || !c.arm || c.arm === arm) && c.state !== 'routing'),
      told: (kind, from, since = 0) => v.reports.filter(r => [].concat(kind).includes(r.kind) && (!from || [].concat(from).includes(r.from)) && r.arrived >= since),
      aim: o => { const t = o && o.task; return t && t.x !== undefined ? t : null; },
    };
  };
  // what the judge may ask of the battle itself
  const look = (b, side) => {
    const near = [], units = id => WAR.under(b, b.commanders.get(id));
    const count = (x, y, r, s, arm) => { let n = 0; for (const u of b.near(x, y, r, s, near)) if (WAR.isSteady(u) && (arm ? u.arm === arm : u.arm !== 'guns')) n += u.men; return n; };
    return {
      b, side, foe: 1 - side, units, count,
      lost: (id, all = false) => { let n = 0, a = 0; for (const u of typeof id === 'number' ? b.units.filter(u => u.side === id) : units(id)) { a += u.start; n += u.killed + u.wounded + (all ? u.taken : 0); } return { n, of: a, share: a ? n / a : 0 }; },
      // formed men of a division as a share of the morning: what is still good for something
      firm: id => { let n = 0, a = 0; for (const u of typeof id === 'number' ? b.units.filter(u => u.side === id) : units(id)) if (u.arm !== 'guns') { a += u.start; if (WAR.isSteady(u)) n += u.men; } return a ? n / a : 0; },
      // who has a place: formed foot or horse in it, the other has none or hardly any. 0, 1 or null
      holds: (x, y, r) => { const a = count(x, y, r, 0), c = count(x, y, r, 1); return a > c * 4 && a > 100 ? 0 : c > a * 4 && c > 100 ? 1 : null; },
      // he keeps a height: more of his formed men at it than of the enemy on top of it
      keeps: (x, y, r) => count(x, y, r, side) > count(x, y, r * 0.5, 1 - side),
      // the orders the player gave: read from the record, which holds what was really sent
      orders: (to, ...does) => b.orders.filter(o => o.side === side && !o.evening && (!to || [].concat(to).includes(o.to)) && (!does.length || does.includes(o.task.do))),
      middle: id => WAR.middle(b, b.commanders.get(id)),
      // his army has given way and ours has not: after a quarter of an hour the player has the news, and the lesson need not wait for its hour
      decided: () => { const his = b.sides[1 - side]; return his.state !== 'fighting' && b.now - his.since > 900 && b.sides[side].state === 'fighting'; },
    };
  };
  // where a hint points: the middle of some enemy bodies, as far as he knows them
  const middle = list => { let x = 0, y = 0, n = 0; for (const c of list) { const w = c.men || 300; x += c.x * w; y += c.y * w; n += w; } return n ? { x: round(x / n), y: round(y / n) } : null; };
  const words = {
    clock: t => `${String(Math.floor(t / 3600)).padStart(2, '0')}:${String(Math.floor(t / 60 + 1e-6) % 60).padStart(2, '0')}`,
    men: n => n < 1 ? 'no' : n >= 950 ? `${Math.floor(round(n / 100) / 10)},${String(round(n / 100) % 10)}00` : String(n >= 100 ? round(n / 50) * 50 : n >= 20 ? round(n / 10) * 10 : n),
    above: (n, most) => round(n / 50) * 50 > most ? words.men(n) : `a few more than ${most}`,
    unlucky: 'You did what could be done, and still it went wrong this time. That happens in war, and the same plan wins more often than not. Try it once more.',
    minutes: s => { const n = max(1, round(s / 60)); return n === 1 ? 'one minute' : `${n} minutes`; },
    share: q => q < 0.05 ? 'hardly anybody' : q < 0.15 ? 'one man in ten' : q < 0.225 ? 'one man in five' : q < 0.29 ? 'one man in four' : q < 0.4 ? 'one man in three' : 'about half of his men',
  };

  // for every lesson: one rider in thirty does not arrive, and nobody tells the sender. Not so if the man is seen or heard to be at it: then only his answer is late, as it is when the general has ridden elsewhere
  const silent = a => a.orders().find(o => o.overdue && o.to !== (a.v.own.find(c => c.rank === 'army') || {}).id && ((a.own(o.to) || {}).task || {}).order !== o.id && !['replaced', 'refused', 'done', 'acting'].includes(o.state) && !a.orders(o.to).some(q => q.given > o.given));
  const COMMON = [{ id: 'silent', when: a => !!silent(a), done: a => !silent(a), most: 900, text: a => `${(a.own((silent(a) || {}).to) || { name: 'He' }).name} has not answered your order, and it is long overdue. Riders fall, lose their way or are caught. Send it once more.` }];

  const add = (key, lesson) => {
    const full = `lesson-${key}`; books.set(full, { key: full, side: 'A', speed: 10, ...lesson });
    WAR.scene(full, lesson.battle); const build = WAR.scenes[full];
    WAR.scenes[full] = options => { const data = build(options); if (lesson.trim) lesson.trim(data); return data; };      // what a battle file has no word for: cartridges already fired

  };
  const of = b => b && b.data && books.get(b.data.key) || null;
  const need = key => { const l = books.get(key) || books.get(`lesson-${key}`); if (!l) throw Error(`no lesson ${key}`); return l; };

  // ---------- while it runs ----------
  const sideOf = (b, l) => b.sides.findIndex(s => s.id === l.side);
  const memory = b => b.mind.lesson ||= { on: null, past: {}, free: b.start, facts: {}, end: null, kept: false };
  const think = (b, l, m, side) => {                         // one hint at a time; what has gone does not come back, unless only its moment had passed (`off`); what he has understood by himself is never said
    const a = ask(b.mods.know.view(b, side, 'reports'), b.start), now = b.now, all = l.hints.concat(COMMON), h = all.find(q => q.id === m.on);
    if (h) { const from = m.past[h.id].from; if (h.done(a, from)) { m.past[h.id].how = 'understood'; m.on = null; m.free = now + 30; } else if (h.off && h.off(a)) { m.past[h.id].how = 'passed'; m.on = null; m.free = now + 60; } else if (now - from >= (h.most || 900)) { m.past[h.id].how = 'late'; m.on = null; m.free = now + 120; } if (m.on) return; m.past[h.id].to = now; }
    if (now < m.free) return;
    for (const q of all) { const old = m.past[q.id]; if (old && !(old.how === 'passed' && old.times < 3) || !q.when(a) || q.off && q.off(a)) continue; if (q.done(a, now)) { m.past[q.id] = { from: now, to: now, how: 'known' }; continue; } m.past[q.id] = { from: now, times: (old ? old.times : 0) + 1 }; m.on = q.id; return; }
  };
  const observe = (b, l) => {
    const m = memory(b), side = sideOf(b, l), tick = s => b.tick % max(1, round(s / b.dt)) === 0;
    if (m.end) return;
    if (tick(MINUTE) || b.over) { const k = look(b, side); l.watch(k, m.facts, (b.now - b.start) / 60); const e = l.ends(k, m.facts) || (b.over ? l.ends(k, m.facts, true) || { won: false } : null); if (e) { m.end = { t: b.now, ...e }; m.on = null; return; } }
    if (tick(LOOK)) think(b, l, m, side);
  };
  // the observer stands behind the last module of the step; it is fitted again after WAR.load, since functions are not saved
  const attach = b => {
    const l = of(b); if (!l || b.mods.morale.lesson) return b; const real = b.mods.morale;
    b.mods.morale = { ...real, lesson: true, step(battle) { real.step(battle); observe(battle, l); } };
    if (!b.mind.lesson) observe(b, l); return b;
  };
  const hints = (b, side) => {
    const l = of(b); if (!l || side !== undefined && side !== sideOf(b, l)) return []; const m = memory(b), h = !m.end && l.hints.concat(COMMON).find(q => q.id === m.on); if (!h) return [];
    const a = ask(b.mods.know.view(b, sideOf(b, l), 'reports'), b.start); return h.done(a, m.past[h.id].from) || h.off && h.off(a) ? [] : [{ id: h.id, text: typeof h.text === 'function' ? h.text(a) : h.text, how: typeof h.how === 'function' ? h.how(a) : h.how || null, at: h.at ? h.at(a) : null, since: m.past[h.id].from }];
  };
  const verdict = (b, side) => {
    const l = of(b); if (!l) return null; const m = memory(b), me = sideOf(b, l); if (side !== undefined && side !== me) return null;
    if (!m.end && b.over) observe(b, l);                      // the battle ends after the last module has run
    if (!m.end) return { done: false, won: null };
    const j = l.judge(look(b, me), m.facts, m.end, words); if (!m.end.won && !j.badly.some(Boolean)) j.badly.push(words.unlucky); const out = { done: true, won: !!m.end.won, t: m.end.t, title: j.title, well: j.well.filter(Boolean), badly: j.badly.filter(Boolean), why: l.why, history: l.history };
    if (!m.kept) { m.kept = true; keep(l.key, out.won); } return out;
  };

  // ---------- what he has done so far: a few words in localStorage, and nothing breaks without it ----------
  const store = () => { try { return globalThis.localStorage || null; } catch (e) { return null; } };
  const progress = () => { const out = {}; try { const p = JSON.parse(store()?.getItem(KEEP) || '{}'); for (const k of books.keys()) { const q = p && p[k]; if (q && typeof q === 'object') out[k] = { played: max(0, q.played | 0), won: max(0, q.won | 0) }; } } catch (e) { /* spoiled or forbidden: as if new */ } return out; };
  const keep = (key, won) => { try { const s = store(); if (!s) return; const p = progress(), q = p[key] || { played: 0, won: 0 }; p[key] = { played: q.played + 1, won: q.won + (won ? 1 : 0) }; s.setItem(KEEP, JSON.stringify(p)); } catch (e) { /* full or forbidden */ } };
  const forget = () => { try { store()?.removeItem(KEEP); } catch (e) { /* forbidden */ } };

  const ready = () => [...books.values()].sort((a, b) => a.number - b.number);
  const L = {
    add, land, middle, words, attach, hints, verdict, progress, forget, of,
    get: need, ask,
    list: () => { const p = progress(); let open = true; return ready().map(l => { const q = p[l.key] || { played: 0, won: 0 }, o = { key: l.key, number: l.number, title: l.title, idea: l.idea, invented: l.invented, before: l.before, goal: l.goal, side: l.side, speed: l.speed, minutes: l.minutes, history: l.history, played: q.played, won: q.won, next: open && !q.won }; if (!q.won) open = false; return o; }); },
    data: (key, options = {}) => { const l = need(key), foe = l.side === 'A' ? 'B' : 'A'; return WAR.prepare(l.key, { control: { [l.side]: 'human', [foe]: l.foe || 'plan' }, ...options }); },
    start: (key, { seed = 1, level, quiet } = {}) => { const l = need(key), b = WAR.open(L.data(key), { seed, level, quiet }); for (const o of b.sides[sideOf(b, l)].plan) WAR.command(b, sideOf(b, l), { evening: true, ...o }); return attach(b); },
    // for a page that opens battles by itself: the lessons stand in WAR.battles, and every battle that is opened or loaded and is a lesson gets its observer
    join: () => { if (L.joined) return L; L.joined = true; for (const l of ready()) if (!WAR.battles.some(x => x.key === l.key)) WAR.battles.push({ key: l.key, name: l.title, year: l.year, file: null, lesson: true }); for (const f of ['open', 'load']) { const real = WAR[f]; if (real) WAR[f] = (...a) => attach(real(...a)); } return L; },
  };
  return L;
};

if (typeof document !== 'undefined') {
  const here = document.currentScript.src.replace(/[^/]*$/, ''); globalThis.LESSONS = make(globalThis.WAR);
  for (const f of FILES) document.write(`<script charset="utf-8" src="${here}battles/${f}.js"></script>`);
} else module.exports = WAR => {
  const fs = require('fs'), path = require('path'), vm = require('vm'), L = make(WAR); L.missing = [];
  for (const f of FILES) { const full = path.join(__dirname, 'battles', `${f}.js`); if (!fs.existsSync(full)) { L.missing.push(f); continue; } vm.compileFunction(fs.readFileSync(full, 'utf8'), ['WAR', 'LESSONS'], { filename: full })(WAR, L); }
  return L;
};
})();
