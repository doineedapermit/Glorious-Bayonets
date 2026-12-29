// Everything on paper: emblems, unit cards, the title page and the page where the army is chosen.
// The battle itself is in main.js. This file never changes a running battle.
(() => {
const S = RULES, { NATIONS, TYPES, FORMS, TRAITS } = S, $ = q => document.querySelector(q), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- emblems: solid shapes, like stamps on a printed map ----------
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const Y = window.SYMBOLS, big = d => `<svg viewBox="0 0 512 512" aria-hidden="true">${d}</svg>`;
const ICON = {
  inf: big(`<g transform="translate(26 26) scale(.9)">${Y.musket}</g><g transform="matrix(-.9 0 0 .9 486 26)">${Y.musket}</g>`),
  ...Object.fromEntries(Object.keys(Y).map(k => [k, big(Y[k])])),
  form: svg('<path d="M3 5h3v3H3zM8 5h3v3H8zM13 5h3v3h-3zM18 5h3v3h-3zM3 10.500h3v3H3zM8 10.500h3v3H8zM13 10.500h3v3h-3zM18 10.500h3v3h-3zM3 16h3v3H3zM8 16h3v3H8zM13 16h3v3h-3zM18 16h3v3h-3z"/>'),
  x: svg('<path d="m5.500 3.300 6.500 6.500 6.500-6.500 2.200 2.200-6.500 6.500 6.500 6.500-2.200 2.200-6.500-6.500-6.500 6.500-2.200-2.200 6.500-6.500-6.500-6.500z"/>'),
  ok: svg('<path d="m3 12.500 3-3 4 4L18.500 4l3 2.700L10.200 19.800z"/>'), up: svg('<path d="M12 5 21 17H3z"/>'), face: svg('<path d="M12 2.500 22 19l-10-4.200L2 19z"/>'),
  back: svg('<path d="M10 3 1.500 12 10 21v-5.500h12v-7H10z"/>'), still: svg('<path d="M5 3h5v18H5zM14 3h5v18h-5z"/>'), once: svg('<path d="M9 2h6v20h-5V8L6 9.500V5z"/>'), bars: svg('<path d="M3 5h18v2.600H3zM3 10.700h18v2.600H3zM3 16.400h18V19H3z"/>') };
const picture = {}; // the same emblems for the canvas above the field
for (const [k, c] of [...['inf', 'heavy', 'cav', 'light', 'mil', 'gun', 'fire', 'man', 'charge', 'hold', 'swap', 'form', 'right', 'ok', 'halt', 'behind', 'hills', 'x'].map(k => [k, '#fbf3df'])]) { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(ICON[k].replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" fill="${c}"`)); picture[k] = i; }
const FLAG = {}, FLAGPIC = {}; for (const n in ART.FLAGS) { const w = 132, h = 88, q = 3, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const s = [0, 0, 0]; for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) { const p = ART.FLAGS[n]((i + a / q) / w, (j + b / q) / h); for (let k = 0; k < 3; k++) s[k] += p[k] / q / q; } const l = 1 + Math.sin(i / w * 9 - .6) * .075; d.data.set([s[0] * l, s[1] * l, s[2] * l * .98, 255], (j * w + i) * 4); } x.putImageData(d, 0, 0); FLAG[n] = c.toDataURL(); FLAGPIC[n] = c; }
const flag = n => `<i class="flag" style="background-image:url(${FLAG[n]})"></i>`;

// ---------- words ----------
const LORE = {
  fr: { who: 'The Grande Armée', text: 'Columns strike hard and fast. The first charge of each line regiment costs no order, so spend yours on the guns and the cavalry that open the way.' },
  gb: { who: 'Wellington’s army', text: 'Few regiments, the best shots in Europe. Pick good ground, stand still and let them come: a red line that has not moved hits harder.' },
  ru: { who: 'The Tsar’s army', text: 'Cheap, deep and stubborn. Regiments that break find their feet again, brigades of four move as one, and the heavy guns do the killing.' },
  ot: { who: 'The Sultan’s army', text: 'Everything goes into the first rush. Four regiments can charge on a single order, and a first charge does two more damage. Be quick: they tire.' } };
const KIND = { inf: 'Infantry', light: 'Light infantry', mil: 'Militia', cav: 'Light cavalry', heavy: 'Heavy cavalry', gun: 'Artillery' }, ARMY = { fr: 'French', gb: 'British', ru: 'Russian', ot: 'Ottoman' }, SHORT = { ...Object.fromEntries(Object.keys(NATIONS).map(k => [k, NATIONS[k].name])), ot: 'Ottomans' };
const face = k => `pictures/${k}.webp`, reachOf = t => t.range + (t.has.rifle ? 1 : 0);
// what a regiment does at its best, before ground and flank: hits of a volley and hits of a charge
const best = t => { const l = S.formsOf(t).map(f => FORMS[f]); return { fire: t.range ? Math.max(...l.map(f => f.shot)) + (t.has.aim ? 1 : 0) : 0, charge: t.gun ? 0 : 1 + Math.max(...l.map(f => f.push)) + (t.has.shock ? 2 : 0), reach: reachOf(t), move: t.horse ? t.speed : t.gun ? 1 : 2 }; };
// a trait as a seal: symbol, how much, a small mark for when, and the shortest words for it. Red ones are weaknesses
const SEAL = { steady: ['fire', '+1', 'still', 'Has not moved: +1 damage when it shoots'], stubborn: ['drum', '+2', 'once', 'The first time it breaks, 2 morale comes back'], rush: ['charge', '+2', 'once', 'First charge: +2 damage'], elan: ['charge', 'free', 'once', 'First charge from a column costs no order'], aim: ['fire', '+1', '', '+1 damage when it shoots'], melee: ['blade', '+1', '', '+1 damage in melee, takes 1 less when charged'], shock: ['horse', '+2', '', '+2 damage on every charge'], skirm: ['diag', '', '', 'Moves diagonally in open order'], rugged: ['tree', '', '', 'Woods and streams do not stop it'], rifle: ['reach', '+1', '', 'Shoots 1 tile farther'], canister: ['canister', '+2', '', '+2 damage to enemies right in front'], disorg: ['drum', '½', '', 'Gets back only half its morale', 1], breaks: ['crack', '−1', '', 'Without morale it loses men every turn', 1], cumber: ['man', 'or', '', 'Moves or fires in a turn, not both', 1] };
const seal = r => { const [i, n, w, , bad] = SEAL[r]; return `<span class="seal ${bad ? 'bad' : ''}">${ICON[i]}${n ? `<b>${n}</b>` : ''}${w ? `<i>${ICON[w]}</i>` : ''}</span>`; };
const seals = t => `<div class="seals">${t.tr.map(seal).join('')}</div>`, traits = t => `<div class="told">${t.tr.map(r => `<div>${seal(r)}<p><b>${TRAITS[r][0]}</b>${SEAL[r][3]}</p></div>`).join('')}</div>`;
// the strengths as bars. u is a regiment in battle: then health and morale show what is left of them
const line = (c, i, n, m, name) => `<div class="ln ${c} ${n ? '' : 'nil'}">${ICON[i]}<u>${name}</u><span>${Array.from({ length: m }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span><b>${n || '–'}</b></div>`;
const bars = (t, u) => { const b = best(t); return `<div class="lines">${line(u && u.hp <= t.hp / 3 ? 'c1 low' : 'c1', 'heart', u ? u.hp : t.hp, u ? t.hp : 6, 'Health')}${line('c2', 'drum', u ? u.coh : t.coh, u ? t.coh : 6, 'Morale')}${line('c3', 'fire', b.fire, 6, 'Shooting')}${line('c4', 'charge', b.charge, 6, 'Charge')}<div class="two">${line('c5', 'reach', b.reach, 3, 'Range')}${line('c6', 'man', b.move, 3, 'Moves')}</div></div>`; };
// the picture suffers with the regiment: worn, then bloodied, then a skull
const hurt = (hp, m) => hp <= 0 ? 'w4' : hp <= m / 3 ? 'w3' : hp <= m * .6 ? 'w2' : hp < m ? 'w1' : '', WOUND = `<i class="wound"></i><i class="bones">${ICON.skull}</i>`;
// what the ground does. go: foot, horse, guns, Rugged troops: 1 passes freely, 0 stops there, -1 cannot enter. The facts are [symbol, good/slow/bad/plain, words]
const GROUND = {
  '.': { i: 'grass', go: [1, 1, 1, 1], f: [['man', 'good', 'Easy to cross'], ['behind', 'plain', 'No cover']] },
  R: { i: 'road', go: [1, 1, 1, 1], f: [['man', 'good', '<b>+1 tile</b> in march column and for limbered guns'], ['behind', 'plain', 'No cover']] },
  B: { i: 'bridge', go: [1, 1, 1, 1], f: [['man', 'good', 'Crosses the stream without stopping'], ['behind', 'plain', 'No cover']] },
  C: { i: 'crops', go: [1, 1, 1, 1], f: [['man', 'good', 'Easy to cross'], ['behind', 'good', 'Soft cover: <b>1 less damage</b>'], ['blind', 'slow', 'Blocks the view to what is behind']] },
  H: { i: 'hills', go: [1, 1, 1, 1], f: [['man', 'good', 'Easy to cross'], ['reach', 'good', '<b>+1 range</b> shooting down, sees over everything'], ['charge', 'good', 'Charges from below do <b>1 less</b>'], ['blind', 'slow', 'Blocks the view to what is behind']] },
  W: { i: 'woods', go: [0, 0, 0, 1], f: [['halt', 'slow', '<b>Slow:</b> the move ends here'], ['behind', 'good', 'Soft cover: <b>1 less damage</b>'], ['blind', 'slow', 'Blocks the view to what is behind']] },
  S: { i: 'stream', go: [0, 0, 0, 1], f: [['halt', 'slow', '<b>Slow:</b> the move ends here'], ['behind', 'plain', 'No cover']] },
  V: { i: 'village', go: [1, -1, -1, 1], f: [['x', 'bad', '<b>No horses or guns</b>'], ['behind', 'good', 'Hard cover: <b>2 less damage</b>'], ['blind', 'slow', 'Blocks the view to what is behind']] } };
const WHO = [['inf', 'Foot'], ['cav', 'Horse'], ['gun', 'Guns'], ['tree', 'Rugged']], WAY = { '1': ['good', 'ok', 'passes'], '0': ['slow', 'halt', 'stops there'], '-1': ['bad', 'x', 'cannot enter'] };
const passes = c => `<div class="passes">${GROUND[c].go.map((v, i) => i === 3 && v === GROUND[c].go[0] ? '' : `<span class="${WAY[v][0]}" title="${WHO[i][1]} ${WAY[v][2]}"><i>${ICON[WHO[i][0]]}<em>${ICON[WAY[v][1]]}</em></i>${WHO[i][1]}</span>`).join('')}</div>`;
// town: what is left of a village's walls, 3 when whole
const ground = (c, { name, worth, town = 3 } = {}) => { const G = GROUND[c], wreck = c === 'V' && !town; return `<div class="earth"><h4>${ICON[wreck ? 'ruin' : G.i]}${name || S.LAND[c]}</h4>${worth ? `<div class="fact gold">${ICON.flag}<span><b>${worth === 1 ? '1 point' : `${worth} points`}</b> each turn you hold it</span></div>` : ''}${G.f.map(([i, k, s]) => `<div class="fact ${k}">${ICON[i]}<span>${wreck && i === 'behind' ? 'Wrecked: only <b>1 less damage</b>' : s}</span></div>`).join('')}${c === 'V' && town > 0 && town < 3 ? `<div class="fact slow">${ICON.canister}<span>Walls damaged: ${town} of 3 left</span></div>` : ''}${c === '.' ? '' : passes(c)}</div>`; };
const atlas = () => `<div class="atlas">${'WSCHVRB'.split('').map(c => ground(c)).join('')}</div>`;
const about = t => `<h4>${t.name}</h4><p class="kind">${KIND[t.cls]}, ${t.cost} points</p>${bars(t)}${t.tr.length ? traits(t) : ''}`;

// ---------- the small slip of paper that follows the mouse ----------
const tip = (html, x, y, above) => { const t = $('#tip'); t.hidden = !html; if (!html) return; t.innerHTML = html; const w = t.offsetWidth, h = t.offsetHeight; t.style.left = clamp(x + 18, 8, innerWidth - w - 8) + 'px'; t.style.top = clamp(above && y - h - 14 > 8 || y + 18 + h > innerHeight - 8 ? y - h - 14 : y + 18, 8, innerHeight - h - 8) + 'px'; };
const tipOn = (el, html, side) => { el.onpointerenter = e => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(), s = typeof html === 'function' ? html() : html; if (!s) return; if (side === 'up') { tip(s, 0, 0); const t = $('#tip'); t.style.left = clamp(r.left + r.width / 2 - t.offsetWidth / 2, 8, innerWidth - t.offsetWidth - 8) + 'px'; t.style.top = Math.max(8, r.top - t.offsetHeight - 8) + 'px'; } else if (side === 'side') { tip(s, 0, 0); const t = $('#tip'), right = r.right + 8 + t.offsetWidth < innerWidth - 8; t.style.left = (right ? r.right + 8 : r.left - 8 - t.offsetWidth) + 'px'; t.style.top = clamp(r.top, 8, innerHeight - t.offsetHeight - 8) + 'px'; } else tip(s, r.right - 10, r.top - 10); }; el.onpointerleave = () => tip(''); };
const modal = (html, cls = '') => { const m = $('#modal'); m.hidden = !html; m.innerHTML = html ? `<div class="box paper ${cls}" role="dialog">${html}</div>` : ''; };

// ---------- the title page ----------
const total = l => l.reduce((n, k) => n + TYPES[k].cost, 0), kinds = n => Object.keys(TYPES).filter(k => TYPES[k].n === n);
let opts, go, page = 'title', taught = () => true;
function setup(o, start, isTaught, to) { opts = o; go = start; taught = isTaught; if (to) page = to; check(); $('#setup').hidden = false; draw(); for (const k of kinds(opts.me)) new Image().src = face(k); }
const check = () => { if (!opts.list || !opts.list.every(k => TYPES[k] && TYPES[k].n === opts.me) || total(opts.list) > opts.gold) opts.list = AI.army(opts.me, opts.gold); };
const keep = () => { try { localStorage.setItem('gb-opts', JSON.stringify(opts)); } catch { /* private window */ } tip(''); draw(); };
const draw = () => page === 'title' ? title() : muster();
const pick = (w, k) => { if (opts[w] === k) return; opts[w] = k; if (w === 'me') { opts.list = AI.army(k, opts.gold); if (opts.foe === k) opts.foe = Object.keys(NATIONS).find(q => q !== k); } keep(); };
function title() { const el = $('#setup'); el.className = 'title'; const old = el.querySelector('.scene'), was = old && old.dataset.n;
  el.innerHTML = `${was && was !== opts.me ? `<div class="scene" style="background-image:url(pictures/scene-${was}.webp)"></div>` : ''}<div class="scene ${was && was !== opts.me ? 'new' : ''}" data-n="${opts.me}" style="background-image:url(pictures/scene-${opts.me}.webp)"></div><div class="shade"></div>
  <header><h1>Glorious Bayonets</h1><p>Give your orders in secret. Then both armies move at once.</p></header>
  <section class="choose"><h2>Choose your army</h2><div class="nations">${Object.keys(NATIONS).map(k => `<button data-n="${k}" class="nation ${opts.me === k ? 'on' : ''}" aria-pressed="${opts.me === k}">${flag(k)}<b>${NATIONS[k].name}</b><span>${NATIONS[k].motto}</span></button>`).join('')}</div>
  <div class="lore"><div><h3>${LORE[opts.me].who}</h3><p>${LORE[opts.me].text}</p></div><div class="go">${taught() ? '' : '<button id="tGuide" class="quiet">First battle with a guide</button>'}<button id="tGo" class="main">Raise the army</button></div></div></section>`;
  el.querySelectorAll('.nation').forEach(b => b.onclick = () => pick('me', b.dataset.n)); $('#tGo').onclick = () => { page = 'army'; draw(); }; if ($('#tGuide')) $('#tGuide').onclick = () => { opts.level = .3; opts.list = AI.army(opts.me, opts.gold); keep(); go(true); }; }

// ---------- the page where the army is bought ----------
const CLOCK = [0, 30, 60, 90, 120, 180], clockText = n => n ? n % 60 ? `${n} sec` : `${n / 60} min` : 'Off';
function muster() { const el = $('#setup'), n = k => opts.list.filter(q => q === k).length, used = total(opts.list), left = opts.gold - used; const row = el.querySelector('.ranks'), sx = row ? row.scrollLeft : 0; el.className = 'muster';
  const seg = (w, l) => `<div class="seg">${l.map(([v, s]) => `<button data-o="${w}:${v}" class="${opts[w] === v ? 'on' : ''}" aria-pressed="${opts[w] === v}">${s}</button>`).join('')}</div>`, order = kinds(opts.me), can = k => used + TYPES[k].cost <= opts.gold && n(k) < TYPES[k].max && opts.list.length < 24;
  el.innerHTML = `<header class="paper"><button id="sBack" class="plain" aria-label="Back to the title page">${ICON.back}</button>${flag(opts.me)}<div class="who"><h1>${LORE[opts.me].who}</h1><p>${NATIONS[opts.me].motto}</p></div>
   <div class="field"><label>Against</label><div class="foes">${Object.keys(NATIONS).map(k => `<button data-f="${k}" class="${opts.foe === k ? 'on' : ''}" aria-label="${NATIONS[k].name}" aria-pressed="${opts.foe === k}">${flag(k)}<span>${SHORT[k]}</span></button>`).join('')}</div></div>
   <div class="field"><label>Opponent</label>${seg('level', [[.3, 'Easy'], [.7, 'Normal'], [1, 'Hard']])}</div><div class="field"><label>Battle</label>${seg('gold', [[1200, 'Small'], [1600, 'Normal'], [2000, 'Large']])}</div><div class="field timer"><label>Turn timer</label><button id="sClock" class="${opts.clock ? 'set' : ''}" aria-label="Turn timer: ${clockText(opts.clock)}">${ICON.clock}<span>${clockText(opts.clock)}</span></button></div></header>
  <div class="cards">${order.map(k => { const t = TYPES[k], c = n(k); return `<article class="unit ${c ? 'has' : ''} ${can(k) ? '' : 'full'}" data-u="${k}"><button class="pic" data-add="${k}" ${can(k) ? '' : 'disabled'} aria-label="Add ${t.name}" style="background-image:url(${face(k)})"><i class="emblem">${ICON[t.cls]}</i><i class="price">${t.cost}</i></button><div class="txt"><h3 style="--c:${t.name.length}">${t.name}</h3>${bars(t)}${seals(t)}</div><div class="count"><button data-d="-1:${k}" ${c ? '' : 'disabled'} aria-label="One fewer ${t.name}">−</button><b>${c}<small> of ${t.max}</small></b><button data-d="1:${k}" ${can(k) ? '' : 'disabled'} aria-label="One more ${t.name}">+</button></div></article>`; }).join('')}</div>
  <footer class="paper"><div class="sum"><h2><b>${left}</b> <span>points left of ${opts.gold}</span></h2><div class="purse"><s style="width:${used / opts.gold * 100}%"></s></div><p>${opts.list.length} ${opts.list.length === 1 ? 'regiment' : 'regiments'}<span class="more">. Click one to dismiss it.</span></p></div>
   <div class="ranks">${opts.list.map((k, i) => [k, i]).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([k, i]) => `<button class="mini" data-i="${i}" aria-label="Dismiss ${TYPES[k].name}" style="background-image:url(${face(k)})"><i>${ICON.x}</i></button>`).join('')}${opts.list.length ? '' : '<p class="none">No regiments yet. Click a portrait to raise one.</p>'}</div>
   <div class="go"><button id="sAuto">Suggest army</button><button id="sClear" ${opts.list.length ? '' : 'disabled'}>Clear</button><button id="sGo" class="main" ${opts.list.length ? '' : 'disabled'}>To the field</button></div></footer>`;
  const all = (q, f) => el.querySelectorAll(q).forEach(f), add = k => { opts.list.push(k); keep(); }; el.querySelector('.ranks').scrollLeft = sx;
  all('[data-f]', b => b.onclick = () => pick('foe', b.dataset.f)); all('[data-add]', b => b.onclick = () => add(b.dataset.add)); all('[data-o]', b => b.onclick = () => { const [w, v] = b.dataset.o.split(':'); if (opts[w] === +v) return; opts[w] = +v; if (w === 'gold') opts.list = AI.army(opts.me, opts.gold); keep(); });
  all('[data-d]', b => b.onclick = () => { const [d, k] = b.dataset.d.split(':'); if (d > 0) return add(k); opts.list.splice(opts.list.lastIndexOf(k), 1); keep(); }); all('.mini', b => { b.onclick = () => { opts.list.splice(+b.dataset.i, 1); keep(); }; tipOn(b, `<h4>${TYPES[opts.list[+b.dataset.i]].name}</h4>Click to dismiss it and get ${TYPES[opts.list[+b.dataset.i]].cost} points back.`, 'up'); }); all('.unit .pic,.unit .txt', q => { const s = about(TYPES[q.parentNode.dataset.u]); tipOn(q, s, 'side'); if (q.className === 'txt') q.onclick = e => { e.stopPropagation(); tip(s, e.clientX, e.clientY); }; }); el.onclick = () => tip('');
  $('#sClock').onclick = () => { opts.clock = CLOCK[(CLOCK.indexOf(opts.clock || 0) + 1) % CLOCK.length]; keep(); }; tipOn($('#sClock'), 'How long you have to give orders each turn. When the time is up, the battle starts with the orders you have given. Click to change it.');
  $('#sBack').onclick = () => { page = 'title'; draw(); }; $('#sAuto').onclick = () => { opts.pick = (opts.pick || 0) + 1; opts.list = AI.army(opts.me, opts.gold, opts.pick); keep(); }; $('#sClear').onclick = () => { opts.list = []; keep(); }; $('#sGo').onclick = () => go(false); }

window.DESK = { ICON, picture, FLAG, FLAGPIC, flag, LORE, KIND, ARMY, face, about, ground, atlas, GROUND, traits, seals, bars, hurt, WOUND, CLOCK, clockText, tip, tipOn, modal, setup, clamp };
})();
