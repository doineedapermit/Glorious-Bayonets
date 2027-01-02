// Joins the ears to battle.html without a change in battle.js: it looks at what battle.js and war/play.js show to everybody (TABLE.picture, LAND.field.camera) and hands it on, once a frame.
// On the flat map one hears from above the middle of the map: the closer the map, the nearer the sound. Away from the battle (menu, a page over the table) it is silent.
(() => {
const view = { x: 0, y: 0, h: 100, yaw: Math.PI / 2, pitch: -1.2 }; let game = null;
// the sliders stand in the page behind the Menu button, above its buttons
const sliders = sheet => { const choice = sheet.querySelector('select[data-live]'), bar = choice && sheet.querySelector('.bar'); if (!bar || sheet.querySelector('.ears')) return; const h = document.createElement('h3'); h.textContent = 'Sound'; bar.before(h, EARS.panel()); };
const loop = () => {
  requestAnimationFrame(loop); const T = globalThis.TABLE, L = globalThis.LAND, s = T && T.game && T.picture; if (!s) return EARS.quiet();
  if (T.game !== game) { game = T.game; EARS.quiet(); EARS.ground = game.battle && game.battle.ground || null; }      // another battle: nothing of the last one is heard, and the hills are others
  const sheet = document.getElementById('sheet'); if (sheet && !sheet.hidden) { sliders(sheet); return; }      // not called, so it falls asleep by itself
  if (L && L.on && L.field && L.field.camera) return EARS.hear(s, L.field.camera.view);
  const m = T.look; view.x = m.x; view.y = m.y; view.h = Math.max(20, m.m * 90); EARS.hear(s, view);
};
requestAnimationFrame(loop); EARS.load();
})();
