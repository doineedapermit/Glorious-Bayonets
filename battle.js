// Joins the engine (war/) to the 3D field (field/). The flat map and its panels stay as they are (war/play.js); this file shows the same moment as a landscape.
// It decides nothing: it hands TABLE.picture, which is WAR.show in the words of field/CONTRACT.md, to FIELD, and hands taps on the ground back to the map.
(() => {
const $ = id => document.getElementById(id), query = new URLSearchParams(location.search), here = document.currentScript.src.replace(/[^/]*$/, '');
const FILES = ['lib/three', 'shared', 'maps', 'places', 'core', 'standin', 'land', 'sky', 'water', 'weather', 'plants', 'buildings', 'uniforms', 'men', 'horses', 'guns', 'formations', 'crowd', 'smoke', 'fire', 'camera', 'picture'];
let field = null, scene = '', busy = null, on = false, want = query.get('view') !== 'map', known = null, tags = new Map();

const script = src => new Promise((done, fail) => { const s = document.createElement('script'); s.src = src; s.charset = 'utf-8'; s.onload = done; s.onerror = () => fail(Error(`${src.split('/').pop()} could not be fetched`)); document.head.append(s); });
const files = async () => { if (typeof FIELD === 'undefined' || !FIELD.open) for (const f of FILES) await script(`${here}field/${f}.js`); };
const key = () => TABLE.game && TABLE.game.options.battle, side = () => TABLE.game.battle.sides[TABLE.game.side].id;
const say = text => { $('wait').hidden = !text; $('wait').textContent = text || ''; };

const open = async name => {
  say('Laying out the field'); await files(); if (!FIELD.PLACE[name]) throw Error('This battle has no landscape yet. Play it on the map.');
  if (field) { field.close(); field = null; }
  field = await FIELD.open($('land'), { scene: name, look: query.get('look') || 'living', level: query.get('level3d') || (matchMedia('(pointer: coarse)').matches ? 'low' : 'high') });
  scene = name; await field.prepare(TABLE.picture); field.show(TABLE.picture); stand(0); say('');
};
// the general's own place on the field: from there he sees what he can see
const stand = seconds => { if (field.camera && field.camera.vantage) field.camera.go(field.camera.vantage({ side: side(), state: TABLE.picture }), seconds); };
const turn = async to => {
  want = to; on = false; const name = key();
  if (to && name) try { $('land').hidden = false; if (scene !== name || !field) await (busy ||= open(name).finally(() => { busy = null; })); on = want; } catch (e) { say(e.message); setTimeout(() => say(''), 4000); want = false; known = name; }
  $('map').classList.toggle('land', on); $('land').hidden = !on; $('names').hidden = !on;
  for (const b of document.querySelectorAll('[data-eye]')) b.classList.toggle('on', (b.dataset.eye === 'land') === on);
};

// names of the generals over their troops, the higher first, no two on one place
const RANK = ['army', 'wing', 'corps', 'division'];
const plates = () => {
  const v = TABLE.view, G = TABLE.game, chosen = TABLE.draft && TABLE.draft.who, used = [], W = $('land').clientWidth, H = $('land').clientHeight, seen = new Set();
  const all = v.own.filter(c => Number.isFinite(c.x) && (c.men || c.id === G.chief) && (RANK.includes(c.rank) || c.id === chosen)).sort((a, b) => (b.id === chosen) - (a.id === chosen) || (b.id === G.chief) - (a.id === G.chief) || RANK.indexOf(a.rank) - RANK.indexOf(b.rank));
  for (const c of all) {
    const far = field.reach(c.x, c.y, field.land.height(c.x, c.y)); if (c.rank === 'division' && far > 3500 && c.id !== chosen) continue;
    const p = field.screen(c.x, c.y, field.land.height(c.x, c.y) + 9 + far * .012); if (!p.front || p.x < 0 || p.x > W || p.y < 24 || p.y > H) continue;
    const text = TABLE.short(c.name) + (c.id === G.chief ? ' (you)' : ''), w = text.length * 7.5 + 18, box = [p.x - w / 2, p.y - 24, w, 24]; if (used.some(u => box[0] < u[0] + u[2] && u[0] < box[0] + box[2] && box[1] < u[1] + u[3] && u[1] < box[1] + box[3])) continue;
    used.push(box); seen.add(c.id); let b = tags.get(c.id); if (!b) { b = document.createElement('button'); b.onclick = () => TABLE.choose(c.id); tags.set(c.id, b); $('names').append(b); }
    if (b.textContent !== text) b.textContent = text; b.hidden = false; b.className = c.id === chosen ? 'on' : c.id === G.chief ? 'chief' : ''; b.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -100%)`;
  }
  for (const [id, b] of tags) if (!seen.has(id)) b.hidden = true;
};

// a tap on the ground is a tap on the map at the same place
let down = null; $('land').addEventListener('pointerdown', e => { down = [e.offsetX, e.offsetY]; });
$('land').addEventListener('pointerup', e => { const d = down; down = null; if (!on || !d || e.button || Math.hypot(e.offsetX - d[0], e.offsetY - d[1]) > 6) return; const g = field.ground(e.offsetX, e.offsetY); if (g) TABLE.tap(g[0], g[1]); });
for (const b of document.querySelectorAll('[data-eye]')) b.onclick = () => { known = key(); turn(b.dataset.eye === 'land'); };
$('whole').addEventListener('click', () => { if (on) stand(1.2); });

let last = 0, game = null, slow = 0; const loop = t => {
  const dt = last ? Math.min(.1, (t - last) / 1000) : 1 / 60; last = t; requestAnimationFrame(loop);
  const G = TABLE.game; $('eyes').hidden = !G || !$('sheet').hidden; if (!G) return;
  if (G !== game) { game = G; for (const b of tags.values()) b.remove(); tags.clear(); if (want || on) turn(true); return; }
  if (!on || !field || !$('sheet').hidden) return;
  try { field.show(TABLE.picture); field.frame(dt); if (slow++ % 2 === 0) plates(); } catch (e) { console.error(e); on = false; turn(false); say('The landscape stopped: ' + e.message); }
};
requestAnimationFrame(loop); globalThis.LAND = { get field() { return field; }, get on() { return on; }, turn, stand };
})();
