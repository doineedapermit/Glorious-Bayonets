// The textbook of the game: loader and small API. One global, STUDY. No module, no build; works from file:// too.
//   STUDY.load(key, (error, chapter) => ...)   fetch study/KEY.js once; KEY is the key of WAR.battles
//   STUDY.view(chapter, { side: 'A'|'B'|null, after: false })   a copy with only what may be shown: before the battle, or all of it
//   STUDY.terms(error => ...)                  fetch study/terms.js once; then STUDY.term('Column') -> { id, word, kind, text, also, see } or null
//   STUDY.find(text)                           words in a text that have an entry: [{ at, length, id }]
(() => {
const here = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : '', chapters = Object.create(null), waiting = Object.create(null);
const LISTS = ['setting', 'hours', 'why', 'decisions', 'disputes', 'numbers', 'questions'];
let words = null, byName = null, pattern = null;

const fetchFile = (name, ready, done) => {             // one script tag for each file, however often it is asked for
  if (ready()) return done(null);
  if (waiting[name]) { waiting[name].push(done); return; }
  waiting[name] = [done];
  const end = error => { const all = waiting[name]; delete waiting[name]; for (const f of all) try { f(error); } catch (e) { setTimeout(() => { throw e; }); } };      // one caller's fault does not keep the others waiting
  const s = document.createElement('script'); s.charset = 'utf-8'; s.src = here + name + '.js';
  s.onload = () => end(ready() ? null : Error(`${name} did not load`)); s.onerror = () => { s.remove(); end(Error(`${name} could not be fetched`)); };
  document.head.appendChild(s);
};
const clock = t => { const p = /^(\d+):(\d\d)$/.exec(t); return p ? p[1] * 3600 + p[2] * 60 : NaN; };
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").trim();
const sourcesOf = e => [e, ...(e.options || []), ...(e.views || []), ...(e.values || [])].flatMap(x => x.src || []).map(r => String(r).split(':')[0]);
// who may read an entry: 'all' before the battle; 'A' or 'B' = only that side before the battle; 'after' = it tells what happened
const seeOf = (list, e) => e.see || (list === 'numbers' && (e.what === 'men' || e.what === 'guns') ? e.side : 'after');

const view = (chapter, { side = null, after = false } = {}) => {
  const out = Object.assign({}, chapter);
  for (const list of LISTS) out[list] = (chapter[list] || []).filter(e => { const see = seeOf(list, e); return after || see === 'all' || side !== null && see === side; })
    .map(e => { e = Object.assign({}, e); if (!after && list === 'decisions') { delete e.notKnew; delete e.lesson; } if (!after && list === 'numbers') delete e.note; return e; });
  if (!after) { const used = new Set(LISTS.flatMap(list => out[list].flatMap(sourcesOf))); out.sources = {};      // only the books behind what is shown, and no title that tells the end
    for (const [id, s] of Object.entries(chapter.sources)) if (used.has(id)) out.sources[id] = s.before ? { author: s.author, title: s.before, year: s.year } : s; }
  return out;
};
const index = () => { if (byName) return; byName = new Map(); for (const t of words) for (const n of [t.id, t.word, ...(t.forms || [])]) byName.set(plain(n), t);
  const names = [...new Set(words.flatMap(t => [t.word, ...t.forms].filter(n => !t.quiet.includes(n))))].sort((a, b) => b.length - a.length || (a < b ? -1 : 1)).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  pattern = new RegExp(`(^|[^\\p{L}\\p{N}-])((?:${names.join('|')})(?:s|es)?)(?![\\p{L}\\p{N}-])`, 'giu'); };
const term = word => { if (!words) return null; index(); const w = plain(word); return byName.get(w) || byName.get(w.replace(/s$/, '')) || byName.get(w.replace(/ies$/, 'y')) || byName.get(w.replace(/es$/, '')) || null; };

globalThis.STUDY = {
  chapters, clock, seeOf, view, term,
  add: (key, data) => { data.key = key; chapters[key] = data; },
  load: (key, done = () => {}) => /^[\w-]+$/.test(key) ? fetchFile(key, () => !!chapters[key], error => done(error, chapters[key])) : done(Error(`${key} is not the key of a battle`)),
  addTerms: list => { const clean = n => n.replace(/^~/, ''); words = list.map(t => ({ ...t, word: clean(t.word), forms: (t.forms || []).map(clean), quiet: [t.word, ...(t.forms || [])].filter(n => n[0] === '~').map(clean) })); byName = null; },
  terms: done => fetchFile('terms', () => !!words, done || (() => {})),
  allTerms: () => words || [],
  find: text => { if (!words) return []; index(); const out = []; for (const m of text.matchAll(pattern)) { const t = term(m[2]); if (t) out.push({ at: m.index + m[1].length, length: m[2].length, id: t.id }); } return out; },
  names: {},                                            // filled by names.js: names for the ids used in the chapters, for a page without the engine
};
})();
