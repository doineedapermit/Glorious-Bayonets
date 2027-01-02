// The test page of the lessons. The map, the orders and the news are those of war/play.js, unchanged; this file shows the list, the words before, the hints and the words after.
// Address: test.html            the list
//          test.html?lesson=order                       the words before the lesson
//          test.html?battle=lesson-order&side=A&foe=plan&go=1&mode=clock|turns&seed=1&view=land      straight into it
(() => {
const $ = id => document.getElementById(id), query = new URLSearchParams(location.search), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const page = (html, over) => { $('school').className = over ? 'over' : ''; $('school').firstElementChild.innerHTML = html; $('school').hidden = false; $('school').scrollTop = 0; };
const go = address => { location.search = address; }, play = (key, mode, view) => go(`?battle=${key}&side=${LESSONS.get(key).side}&foe=${LESSONS.get(key).foe || 'plan'}&go=1&mode=${mode}&seed=${1 + Math.floor(Math.random() * 1e6)}${view ? '&view=land' : ''}`);

const list = () => page(`<h1>Practice</h1><p>Six small battles, each with one idea. Ten to twenty minutes each.</p>${LESSONS.list().map(l => `<button class="lesson${l.next ? ' next' : ''}" data-lesson="${l.key}"><span class="n name">${l.number}</span><b class="name">${esc(l.title)}</b><span class="done">${l.won ? 'Won' : l.played ? 'Tried' : ''}</span><small>${esc(l.idea)}</small></button>`).join('')}`);
const before = key => { const l = LESSONS.get(key); page(`<p class="small">Practice ${l.number}: ${esc(l.idea)}</p><h1>${esc(l.title)}</h1>${l.before.map(t => `<p>${esc(t)}</p>`).join('')}<h3>What you have to do</h3><p class="goal">${esc(l.goal)}</p><div class="bar"><button class="main" data-play="clock">Begin</button><button data-play="turns">Play in turns</button><button data-play="land">Begin on the 3D field</button><button data-list="1">All lessons</button></div><p class="small">${esc(l.invented)}</p>`); page.key = l.key; };
const after = (l, v) => page(`<p class="small">${esc(l.title)}, ${LESSONS.words.clock(v.t)}</p><h1>${esc(v.title)}</h1>${v.well.length ? `<h3>Good</h3><ul class="well">${v.well.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${v.badly.length ? `<h3>Not so good</h3><ul class="bad">${v.badly.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<h3>Why it matters</h3><p>${esc(v.why)}</p><h3>It really happened</h3><p>${esc(v.history.text)}</p><p class="small">Source: <a href="${esc(v.history.url)}" target="_blank" rel="noopener">${esc(v.history.source)}</a></p><div class="bar">${v.won && LESSONS.list()[l.number] ? `<button class="main" data-lesson="${LESSONS.list()[l.number].key}">Next lesson</button><button data-lesson="${l.key}">Once more</button>` : `<button class="main" data-lesson="${l.key}">Once more</button>`}<button data-shut="1">Look at the field</button><button data-list="1">All lessons</button></div>`, true);
$('school').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.lesson) go(`?lesson=${d.lesson}`); else if (d.play) play(page.key, d.play === 'turns' ? 'turns' : 'clock', d.play === 'land'); else if (d.list) go(''); else if (d.shut) $('school').hidden = true; };

let game = null, told = false, tip = '', advice = '', stopped = 0;
const look = () => {
  const G = globalThis.TABLE && TABLE.game; if (!G) return; const b = G.battle, l = LESSONS.of(b); if (!l) return;
  if (G !== game) { game = G; told = false; G.speed = l.speed; $('goal').textContent = l.goal; $('lesson').hidden = false; for (const s of $('speeds').children) s.classList.toggle('on', Math.abs(s.dataset.x - l.speed) <= 5); }
  const h = told ? null : LESSONS.hints(b, G.side)[0], ready = h && G.desk.length && !G.running, how = ready ? `Your order to ${G.desk.map(o => TABLE.short(TABLE.view.own.find(c => c.id === o.to).name)).join(' and ')} is ready. When you have given all you want, let time run.` : h && h.how || '', html = h ? h.text + how : '';      // the engine has not seen an order yet that lies on the desk
  if (html !== tip) { tip = html; if (h && h.id !== advice) { advice = h.id; if (G.running && G.battle.now - Math.max(stopped, G.battle.start) > 90) { stopped = G.battle.now; G.running = G.skip = false; G.until = null; G.why = 'Time has stopped: a word of advice.'; G.stale = true; } } $('tip').hidden = !h; if (h) { $('tip').children[0].textContent = h.text; $('tip').children[1].textContent = how; if (h.at && !TABLE.draft && !ready) { $('whole').click(); G.point = { x: h.at.x, y: h.at.y }; } } }
  if (told) return; const v = LESSONS.verdict(b, G.side); if (v && v.done) { told = true; G.running = false; G.told = true; $('sheet').hidden = true; after(l, v); }
};
// time runs fast while a turn or a skip is played: then look in every frame, or a hint comes and goes unseen
let last = 0; const often = t => { requestAnimationFrame(often); const G = globalThis.TABLE && TABLE.game; if (t - last > 200 || G && G.running && (G.skip || G.pace)) { last = t; look(); } };
if (query.get('battle')) requestAnimationFrame(often); else { $('sheet').hidden = true; try { query.get('lesson') ? before(query.get('lesson')) : list(); } catch (e) { list(); } }
globalThis.SCHOOL = { look };
})();
