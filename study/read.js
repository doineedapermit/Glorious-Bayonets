// The plain page for the textbook: read.html#waterloo-1815. Without the engine: names of places and people come from names.js.
(() => {
const $ = s => document.querySelector(s), page = $('#page'), word = $('#word'), LIST = [['kagul-1770', 'Kagul, 1770'], ['rymnik-1789', 'Rymnik, 1789'], ['pyramids-1798', 'The Pyramids, 1798'], ['trebbia-1799', 'The Trebbia, 1799'], ['novi-1799', 'Novi, 1799'], ['marengo-1800', 'Marengo, 1800'], ['austerlitz', 'Austerlitz, 1805'], ['jena-1806', 'Jena, 1806'], ['auerstedt-1806', 'Auerstedt, 1806'], ['eylau-1807', 'Eylau, 1807'], ['friedland-1807', 'Friedland, 1807'], ['bailen-1808', 'Bailén, 1808'], ['aspern-1809', 'Aspern-Essling, 1809'], ['wagram-1809', 'Wagram, 1809'], ['salamanca', 'Salamanca, 1812'], ['borodino', 'Borodino, 1812'], ['katzbach-1813', 'The Katzbach, 1813'], ['waterloo-1815', 'Waterloo, 1815']];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), number = n => String(n).replace(/\B(?=(\d{3})+$)/g, ','), range = n => Array.isArray(n) ? n.map(number).join(' to ') : number(n);
let chapter = null, side = 'A', after = false, told = new Set();

const text = s => { let out = '', from = 0; for (const t of STUDY.find(s)) { if (told.has(t.id)) continue; told.add(t.id); out += esc(s.slice(from, t.at)) + `<button class="term" data-term="${esc(t.id)}">${esc(s.slice(t.at, t.at + t.length))}</button>`; from = t.at + t.length; } return out + esc(s.slice(from)); };
const sure = e => e.sure ? ` <span class="doubt">${e.sure === 'doubt' ? 'uncertain' : 'not quite certain'}</span>` : '';
const refs = src => { const ids = Object.keys(chapter.sources); return `<span class="ref">${(src || []).map(r => { const id = String(r).split(':')[0], s = chapter.sources[id]; return `<a href="#s-${id}" title="${esc(`${s.author}, ${s.title}`)}">${ids.indexOf(id) + 1}</a>`; }).join(' ')}</span>`; };
const day = e => !e.day ? '' : e.day === -1 ? 'the day before' : e.day === 1 ? 'the next day' : e.day < 0 ? `${-e.day} days before` : `${e.day} days later`;
const section = (id, title, body) => body ? { id, title, html: `<section id="${id}"><h2>${title}</h2>${body}</section>` } : null;

const draw = () => {
  const c = STUDY.view(chapter, { side, after }), names = STUDY.names[chapter.key] || { places: {}, who: {}, units: {} }, start = STUDY.clock(chapter.start); told = new Set();
  const names_ = e => [...(e.places || []).map(id => names.places[id] || id), ...(e.who || []).map(id => names.who[id] || id), ...(e.units || []).map(id => names.units[id] || id)].map(esc).join(' · ');
  let begun = false;
  const hours = c.hours.map(e => { const now = (e.day || 0) * 86400 + STUDY.clock(e.t) >= start, mark = now && !begun ? '<p class="start">The game begins here.</p>' : ''; begun = begun || now;
    return `${mark}<div class="hour"><time>${esc(e.t)}${e.till ? `<small>to ${esc(e.till)}</small>` : ''}${day(e) ? `<small>${day(e)}</small>` : ''}</time><div><p>${text(e.text)}${refs(e.src)}${sure(e)}</p><div class="tags">${names_(e)}</div></div></div>`; }).join('');
  const decisions = c.decisions.map(e => `<article class="choice ${e.side}"><div class="who">${esc(names.who[e.who] || e.who)}, ${esc(e.t)}${day(e) ? `, ${day(e)}` : ''}</div><h3>${esc(e.title)}</h3><div class="know"><div><h4>What he knew</h4><ul>${e.knew.map(x => `<li>${text(x)}</li>`).join('')}</ul></div>${e.notKnew ? `<div><h4>What he did not know</h4><ul>${e.notKnew.map(x => `<li>${text(x)}</li>`).join('')}</ul></div>` : ''}</div>
    <h4>What he could do</h4><div class="wide"><table><tr><th>Choice</th><th>For it</th><th>Against it</th></tr>${e.options.map(o => `<tr><td>${text(o.what)}</td><td>${text(o.for)}</td><td>${text(o.against)}</td></tr>`).join('')}</table></div>
    <details${after ? ' open' : ''}><summary>What he chose, and why</summary><p>${text(e.chose)} ${text(e.why)}${refs(e.src)}${sure(e)}</p>${e.lesson ? `<h4>Looking back</h4><p>${text(e.lesson)}</p>` : ''}</details></article>`).join('');
  const numbers = c.numbers.length ? `<div class="wide"><table><tr><th>Side</th><th>What</th><th>The sources</th><th>In the game</th></tr>${c.numbers.map(e => `<tr class="${e.side}"><td class="who">${esc(e.name || chapter.names[e.side])}</td><td>${esc(e.what)}</td><td class="n">${e.values.map(v => `<p>${range(v.n)}${v.note ? `, ${esc(v.note)}` : ''}${refs(v.src)}</p>`).join('')}</td><td class="n">${e.engine === undefined || e.engine === null ? 'not counted apart' : range(e.engine)}${e.note ? `<p class="note">${esc(e.note)}</p>` : ''}</td></tr>`).join('')}</table></div><p class="note">In the game, strengths are what it sets up. Losses are the range against which its results are measured.</p>` : '';
  const parts = [
    section('setting', 'How things stand', c.setting.map(e => `<p>${text(e.text)}${refs(e.src)}${sure(e)}</p>`).join('')),
    section('hours', after ? 'Hour by hour' : 'Before the battle', hours),
    section('decisions', after ? 'The decisions of both sides' : 'Your decisions before the battle', decisions && `<p class="note">For and against are the judgement of this book, made from what the man could know at that hour.</p>${decisions}`),
    section('why', 'Why it was decided so', c.why.map(e => `<p>${text(e.text)}${refs(e.src)}${sure(e)}</p>`).join('')),
    section('disputes', 'What historians dispute', c.disputes.map(e => `<h3>${esc(e.text)}</h3><ul>${e.views.map(v => `<li><b>${esc(v.who)}:</b> ${text(v.says)}${refs(v.src)}</li>`).join('')}</ul>`).join('')),
    section('numbers', 'Numbers', numbers),
    section('questions', 'Questions to think about', c.questions.length ? `<ol class="q">${c.questions.map(e => `<li>${text(e.q)}<details><summary>A hint</summary><p>${text(e.hint)}${refs(e.src)}</p></details></li>`).join('')}</ol>` : ''),
    section('sources', 'Sources', `<ol class="src">${Object.entries(chapter.sources).map(([id, s]) => `<li id="s-${id}">${esc(s.author)}, <i>${esc(s.title)}</i>, ${esc(s.year)}. ${s.url ? `<a href="${esc(s.url)}" rel="noopener">${esc(decodeURI(s.url).replace(/^https?:\/\/(www\.)?/, ''))}</a>` : esc(s.file)}</li>`).join('')}</ol>`)].filter(Boolean);
  document.title = `${chapter.title}: the textbook`;
  page.innerHTML = `<h1>${esc(chapter.title)}</h1><p class="sub">${esc(chapter.date)}${chapter.oldDate ? `, ${esc(chapter.oldDate)} by the old calendar` : ''}. <span class="A who">${esc(chapter.names.A)}</span> against <span class="B who">${esc(chapter.names.B)}</span></p>${after ? '' : '<p class="note">You see only what your side knew before the battle. Tick “Show what happened” to read the whole chapter.</p>'}<nav>${parts.map(p => `<a href="#${p.id}">${p.title}</a>`).join('')}</nav>${parts.map(p => p.html).join('')}`;
};
const choose = () => { const key = $('#battle').value; page.innerHTML = '<p class="wait">Opening the chapter.</p>'; STUDY.load(key, (error, c) => { if (error) { page.innerHTML = '<p class="wait">This chapter could not be opened. Choose it again, or choose another battle.</p>'; return; }
  if ($('#battle').value !== key) return; chapter = c; $('#side').innerHTML = ['A', 'B'].map(s => `<option value="${s}">${esc(c.names[s])}</option>`).join(''); $('#side').value = side; draw(); window.scrollTo(0, 0); }); };
const entry = t => `<h3>${esc(t.word)}</h3><p class="note">${esc(t.kind)}</p><p>${esc(t.text)}</p>${t.also && t.also.length ? `<h4>See also</h4><div class="links">${t.also.map(a => `<button data-term="${esc(a)}">${esc(STUDY.term(a).word)}</button>`).join('')}</div>` : ''}`;
const show = html => { word.innerHTML = `${html}<div class="links"><button data-all>All words</button><button data-close>Close</button></div>`; if (!word.open) word.showModal(); word.scrollTop = 0; };
const all = () => { const kinds = [...new Set(STUDY.allTerms().map(t => t.kind))]; show(`<h3>Words of war</h3><input type="search" aria-label="Find a word" placeholder="Find a word"><div id="found"></div>`); const input = word.querySelector('input'), found = word.querySelector('#found');
  const list = () => { const q = input.value.trim().toLowerCase(), hit = STUDY.allTerms().filter(t => !q || [t.word, ...(t.forms || [])].some(w => w.toLowerCase().includes(q))); found.innerHTML = hit.length ? kinds.map(k => { const own = hit.filter(t => t.kind === k); return own.length ? `<h4>${esc(k)}</h4><dl>${own.map(t => `<dt>${esc(t.word)}</dt><dd>${esc(t.text)}</dd>`).join('')}</dl>` : ''; }).join('') : '<p class="note">No such word here. Try a shorter piece of it.</p>'; }; input.oninput = list; list(); };

document.addEventListener('click', e => { const t = e.target.closest('[data-term]'); if (t) { const x = STUDY.term(t.dataset.term); if (x) show(entry(x)); } else if (e.target.closest('[data-all]') || e.target.id === 'words') all(); else if (e.target.closest('[data-close]') || e.target === word) word.close(); });
$('#battle').innerHTML = LIST.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
const [key, sideHere, open] = location.hash.slice(1).split('/'); $('#battle').value = LIST.some(l => l[0] === key) ? key : 'waterloo-1815'; if (sideHere === 'B') side = 'B'; if (open === 'after') $('#after').checked = after = true;
$('#battle').onchange = choose; $('#side').onchange = e => { side = e.target.value; draw(); }; $('#after').onchange = e => { after = e.target.checked; if (chapter) draw(); };
STUDY.terms(() => choose());
})();
