// Checks the textbook against the engine: node study/tools/check.js [key ...]   Ends with code 1 if anything is wrong.
const fs = require('fs'), path = require('path'), { WAR, STUDY, run, scene, dir } = require('./open.js');
const only = process.argv.slice(2), MOST = 28, bad = [], count = {}, say = (where, what) => bad.push(`${where}: ${what}`);
const LISTS = ['setting', 'hours', 'why', 'decisions', 'disputes', 'numbers', 'questions'], LEAST = { setting: 3, hours: 8, why: 3, decisions: 5, disputes: 3, numbers: 6, questions: 5 };
const sentences = (where, text) => { if (typeof text !== 'string' || !text.trim()) return say(where, 'no text');
  if (!/[.?!:']$/.test(text.trim())) say(where, `no end: ${text.slice(-30)}`);
  if (/[—–“”]/.test(text)) say(where, `long dash or curly quotes: ${text.slice(0, 40)}`);
  for (const s of text.split(/(?<=[.?!])\s+/)) { const n = s.split(/\s+/).length; if (n > MOST) say(where, `${n} words: ${s}`); } };
const hhmm = t => `${String(Math.floor(t / 3600)).padStart(2, '0')}:${String(Math.floor(t % 3600 / 60)).padStart(2, '0')}`;

for (const b of WAR.battles) {
  if (only.length && !only.includes(b.key)) continue;
  if (!run(`${b.key}.js`) || !STUDY.chapters[b.key]) { say(b.key, 'no chapter'); continue; }
  const c = STUDY.chapters[b.key], s = scene(b.key), d = s.data, used = new Set(), start = STUDY.clock(c.start), end = STUDY.clock(c.end), at = (list, i) => `${b.key} ${list}[${i}]`;
  const refs = (where, src) => { if (!Array.isArray(src) || !src.length) return say(where, 'no source'); for (const r of src) { const id = String(r).split(':')[0]; used.add(id); if (!(c.sources || {})[id]) say(where, `source ${r} is not in the list`); } };
  if (Math.abs(start - d.start) > 1) say(b.key, `starts ${c.start}, engine ${hhmm(d.start)}`); if (Math.abs(end - d.end) > 1) say(b.key, `ends ${c.end}, engine ${hhmm(d.end)}`);
  if (!String(c.date).includes(String(d.year))) say(b.key, `date ${c.date}`); sentences(`${b.key} clock`, c.clock); if (!c.title || !c.names || !c.names.A || !c.names.B) say(b.key, 'title or names');
  for (const list of LISTS) if (!Array.isArray(c[list]) || c[list].length < LEAST[list]) say(b.key, `${list}: ${(c[list] || []).length}, at least ${LEAST[list]} wanted`);
  if (c.questions.length !== 5) say(b.key, `${c.questions.length} questions`);
  const whoIs = (where, id, side) => { const x = s.chiefs.get(id); if (!x) say(where, `no commander ${id}`); else if (side && x.side !== side) say(where, `${id} is on side ${x.side}`); };
  for (const list of LISTS) (c[list] || []).forEach((e, i) => { const w = at(list, i), see = STUDY.seeOf(list, e);
    if (!['all', 'A', 'B', 'after'].includes(see)) say(w, `see: ${see}`);
    for (const id of e.places || []) if (!s.places.has(id)) say(w, `no place ${id}`);
    if (list !== 'decisions') for (const id of e.who || []) whoIs(w, id);
    for (const id of e.units || []) if (!s.units.has(id) && !s.marks.has(id)) say(w, `no unit ${id}`);
    for (const k of ['text', 'chose', 'why', 'lesson', 'q', 'hint']) if (e[k] !== undefined) sentences(`${w}.${k}`, e[k]);
    if (e.sure && !['fair', 'doubt'].includes(e.sure)) say(w, `sure: ${e.sure}`);
    if (!['numbers', 'disputes'].includes(list)) refs(w, e.src); });
  let last = -1e9; c.hours.forEach((e, i) => { const w = at('hours', i), t = STUDY.clock(e.t) + (e.day || 0) * 86400;
    if (Number(e.t.slice(3)) % 15 && !e.about) say(w, `${e.t} is more exact than any watch of the time: about: true`);
    if (!(t >= last)) say(w, `${e.day || 0} ${e.t} is out of order`); last = t; if (!e.text) say(w, 'no text');
    if (e.till && !(STUDY.clock(e.till) + (e.day || 0) * 86400 > t)) say(w, `till ${e.till}`);
    if (t < start && !e.see) say(w, 'before the start, but not said who may see it'); if (t >= start && e.see && e.see !== 'after') say(w, 'after the start, but shown before');
    if (!(t >= -60 * 86400 && t <= start + 4 * 86400)) say(w, 'time far away'); });
  c.decisions.forEach((e, i) => { const w = at('decisions', i), t = STUDY.clock(e.t) + (e.day || 0) * 86400; whoIs(w, e.who, e.side); if (!e.title) say(w, 'no title');
    if (!(t <= start + 2 * 86400)) say(w, `time ${e.t}`); if (t > start && e.see && e.see !== 'after') say(w, 'after the start, but shown before'); if (e.see === 'all' || e.see && e.see !== 'after' && e.see !== e.side) say(w, 'the other side would see it');
    for (const k of ['knew', 'notKnew']) { if (!(e[k] || []).length) say(w, `no ${k}`); for (const x of e[k] || []) sentences(`${w}.${k}`, x); } for (const k of ['chose', 'why', 'lesson']) if (!e[k]) say(w, `no ${k}`);
    if ((e.options || []).length < 2) say(w, 'fewer than two options'); for (const o of e.options || []) { for (const k of ['what', 'for', 'against']) sentences(`${w}.options.${k}`, o[k]); if (o.src) refs(w, o.src); } });
  for (const side of ['A', 'B']) { let last = -1e9; for (const e of c.decisions.filter(x => x.side === side)) { const t = STUDY.clock(e.t) + (e.day || 0) * 86400; if (t < last) say(b.key, `decision "${e.title}" stands after a later one`); last = t; } }
  for (const side of ['A', 'B']) if (c.decisions.filter(e => e.side === side).length < 2) say(b.key, `fewer than two decisions of side ${side}`);
  c.disputes.forEach((e, i) => { if ((e.views || []).length < 2) say(at('disputes', i), 'one view is no dispute'); for (const v of e.views || []) { if (!v.who) say(at('disputes', i), 'who?'); sentences(at('disputes', i), v.says); refs(at('disputes', i), v.src); } });
  const sum = (side, what, marks) => d.units.filter(u => u.side === side && (!marks || marks.split(' ').some(m => m.endsWith('*') ? u.mark.startsWith(m.slice(0, -1)) : u.mark === m))).reduce((a, u) => a + (u[what] || 0), 0);
  c.numbers.forEach((e, i) => { const w = at('numbers', i), is = JSON.stringify(e.engine); if (!['A', 'B'].includes(e.side)) say(w, 'side'); if (!(e.values || []).length) say(w, 'no values'); for (const v of e.values || []) { refs(w, v.src); if (typeof v.n !== 'number' && !(Array.isArray(v.n) && v.n.length === 2 && v.n[0] <= v.n[1])) say(w, `n: ${JSON.stringify(v.n)}`); }
    if (e.engine === undefined) return; let want = null; const h = d.history && d.history.losses && d.history.losses[e.side];
    if (e.what === 'men' || e.what === 'guns') want = sum(e.side, e.what, e.marks); else if (h) want = { 'killed and wounded': h.killedWounded, prisoners: h.prisoners, missing: h.prisoners, 'guns lost': h.guns, 'all losses': h.all }[e.what];
    if (JSON.stringify(want) !== is) say(w, `${e.what} of ${e.side}: engine has ${JSON.stringify(want)}, chapter says ${is}`); });
  for (const side of ['A', 'B']) for (const what of ['men', 'guns', 'killed and wounded']) if (!c.numbers.some(e => e.side === side && e.what === what)) { if (what !== 'killed and wounded' || !c.numbers.some(e => e.side === side && e.what === 'all losses')) say(b.key, `no ${what} of side ${side}`); }
  for (const [id, r] of Object.entries(c.sources || {})) { if (!r.author || !r.title || !r.year) say(b.key, `source ${id}: author, title, year`); if (r.url && !/^https?:\/\/\S+$/.test(r.url)) say(b.key, `source ${id}: url`); if (!r.url && !r.file) say(b.key, `source ${id}: no url or file`); if (!used.has(id)) say(b.key, `source ${id} is never used`); }
  // faults that were found by hand once: the book speaks to 'you' where both sides read, an argument that is none, knowledge from later, a title that tells the end
  for (const list of ['setting', 'hours', 'why']) c[list].forEach((e, i) => { if (/\b(you|your)\b/i.test(e.text.replace(/"[^"]*"/g, ''))) say(at(list, i), 'says "you": name the man, for after the battle both sides stand here'); });
  c.decisions.forEach((e, i) => { const w = at('decisions', i); for (const o of e.options) if (/\bas he (did|ordered|chose)\b/.test(o.what)) say(w, `the option tells what he chose: ${o.what}`);
    for (const o of e.options) for (const k of ['for', 'against']) if (/^(Nothing|Little|It costs nothing)[,.]/.test(o[k])) say(w, `no real argument ${k}: ${o[k]}`);
    for (const x of e.knew) if (/\b(later|afterwards|turned out|in truth|in fact|by evening)\b/i.test(x)) say(w, `known too early: ${x}`); if (e.notKnew.some(x => e.knew.includes(x))) say(w, 'known and not known'); if (!e.options.some(o => o.what) || new Set(e.options.map(o => o.what)).size < e.options.length) say(w, 'an option twice'); });
  for (const side of ['A', 'B', null]) { const v = STUDY.view(c, { side }), shown = JSON.stringify(v.sources); if (/capitul|perfect|conquest|napoleons untergang|downfall|destroy|last campaign/i.test(shown)) say(b.key, `a source tells side ${side} the end: ${shown.match(/[^"]*(?:capitul|perfect|conquest|napoleons untergang|downfall|destroy|last campaign)[^"]*/i)[0]}`);
    for (const list of ['setting', 'hours', 'decisions', 'numbers']) for (const e of v[list]) { const wrong = STUDY.seeOf(list, c[list].find(x => (x.text || x.title || x.what) === (e.text || e.title || e.what) && x.side === e.side)); if (wrong !== 'all' && wrong !== side) say(b.key, `side ${side} sees: ${e.text || e.title}`); if (e.notKnew || e.lesson) say(b.key, 'hindsight before the battle'); }
    if (v.questions.length || v.why.length || v.disputes.length) say(b.key, `the view of side ${side} tells too much`); }
  const before = STUDY.view(c, { side: 'A' }), other = STUDY.view(c, { side: 'B' }); if (before.why.length || before.disputes.length || other.decisions.some(e => e.side === 'A') || before.hours.some(e => STUDY.clock(e.t) + (e.day || 0) * 86400 >= start)) say(b.key, 'the view before the battle tells too much');
  count[b.key] = LISTS.map(l => `${l} ${c[l].length}`).join(', ');
}

// the terms
if (!only.length || only.includes('terms')) { if (!run('terms.js')) say('terms', 'no file'); else { const list = STUDY.allTerms(), ids = new Set(), names = new Map();
  for (const t of list) { if (ids.has(t.id)) say(`terms ${t.id}`, 'twice'); ids.add(t.id); for (const n of new Set([t.word, ...(t.forms || [])].map(x => x.toLowerCase()))) { if (names.has(n)) say(`terms ${t.id}`, `${n} also names ${names.get(n)}`); names.set(n, t.id); } }
  for (const t of list) { const w = `terms ${t.id}`; if (!t.word || !t.kind) say(w, 'word or kind'); sentences(w, t.text); if ((t.text || '').split(/(?<=[.?!])\s+/).length > 2) say(w, 'more than two sentences'); if (!(t.also || []).length) say(w, 'no links'); for (const a of t.also || []) { if (!ids.has(a)) say(w, `link to ${a}`); if (a === t.id) say(w, 'links to itself'); } if (STUDY.term(t.word) !== t) say(w, 'is not found by its word'); }
  count.terms = `${list.length} in ${new Set(list.map(t => t.kind)).size} kinds`; } }
if (!only.length) { const file = path.join(dir, 'names.js'); if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== require('./names.js')()) say('names.js', 'is old: run node study/tools/names.js'); }
if (WAR.problems.length) say('engine', WAR.problems.join('; '));
for (const [k, v] of Object.entries(count)) console.log(`${k}: ${v}`);
console.log(bad.length ? `\n${bad.length} faults\n${bad.join('\n')}` : '\nno faults'); process.exitCode = bad.length ? 1 : 0;
