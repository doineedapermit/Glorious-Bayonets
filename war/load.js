// Loads the engine. Browser: <script src="war/load.js"></script> gives the global WAR; a battle is fetched when it is chosen: await WAR.fetch('austerlitz').
// Node: const WAR = require('.../war/load.js')({ only: ['fire'] }). Each call gives a fresh, independent engine; battle files are read when first asked for.
// WAR.battles lists every battle there is: { key, name, year, file }. The first three are those the values were fitted on.
(() => {
const FILES = ['core.js', 'save.js', 'values.js', 'show.js', 'drive.js', 'standin.js',
  'ground.js', 'move.js', 'fire.js', 'horse.js', 'morale.js', 'know.js', 'orders.js',
  'profiles.js', 'colonel.js', 'general.js', 'armies.js', 'battle.js'];
const BATTLES = [['austerlitz', 'Austerlitz', 1805], ['salamanca', 'Salamanca', 1812], ['borodino', 'Borodino', 1812],
  ['kagul-1770', 'Kagul', 1770], ['rymnik-1789', 'Rymnik', 1789], ['pyramids-1798', 'The Pyramids', 1798], ['trebbia-1799', 'The Trebbia', 1799], ['novi-1799', 'Novi', 1799],
  ['marengo-1800', 'Marengo', 1800], ['jena-1806', 'Jena', 1806], ['auerstedt-1806', 'Auerstedt', 1806], ['eylau-1807', 'Eylau', 1807], ['friedland-1807', 'Friedland', 1807],
  ['bailen-1808', 'Bailén', 1808], ['aspern-1809', 'Aspern-Essling', 1809], ['wagram-1809', 'Wagram', 1809], ['katzbach-1813', 'The Katzbach', 1813],
  ['waterloo-1815', 'Waterloo', 1815]].map(([key, name, year], i) => ({ key, name, year, file: `battles/${key}.js`, fitted: i < 3 }));

if (typeof document !== 'undefined') {
  const here = document.currentScript.src.replace(/[^/]*$/, ''), coming = new Map();
  globalThis.WAR = { files: FILES, battles: BATTLES, problems: [] };
  globalThis.addEventListener('error', e => { if (e.filename && e.filename.startsWith(here)) WAR.problems.push(`${e.filename}: ${e.message}`); });
  for (const file of FILES) document.write(`<script charset="utf-8" src="${here}${file}"></script>`);
  WAR.fetch = key => {
    const b = BATTLES.find(x => x.key === key); if (!b) return Promise.reject(Error(`no battle ${key}`)); if (WAR.scenes[key]) return Promise.resolve();
    if (!coming.has(key)) coming.set(key, new Promise((done, fail) => { const s = document.createElement('script'); s.charset = 'utf-8'; s.src = here + b.file;
      s.onload = () => WAR.scenes[key] ? done() : fail(Error(`${b.name} did not load`)); s.onerror = () => { coming.delete(key); fail(Error(`${b.name} could not be fetched`)); }; document.head.appendChild(s); }));
    return coming.get(key);
  };
  return;
}

const fs = require('fs'), path = require('path'), vm = require('vm');
const cache = new Map();
const play = (WAR, file) => {
  const full = path.resolve(__dirname, file);
  if (!fs.existsSync(full)) return false;
  if (!cache.has(full)) cache.set(full, vm.compileFunction(fs.readFileSync(full, 'utf8'), ['WAR'], { filename: full }));
  cache.get(full)(WAR); return true;
};
module.exports = (options = {}) => {
  const WAR = { files: FILES, battles: BATTLES, problems: [] };
  for (const file of FILES.concat(options.more || [])) {
    try { play(WAR, file); }                            // not written yet: its stand-in works
    catch (error) {
      if (['core.js', 'values.js', 'standin.js'].includes(file)) throw error;
      WAR.problems.push(`${file}: ${error.stack.split('\n').slice(0, 3).join(' | ')}`);
    }
  }
  if (WAR.scenes) for (const b of BATTLES) if (!WAR.scenes[b.key] && fs.existsSync(path.resolve(__dirname, b.file)))
    WAR.scenes[b.key] = (...args) => { play(WAR, b.file); return WAR.scenes[b.key](...args); };      // the file puts the real one in this place
  WAR.fetch = key => WAR.scenes[key] ? Promise.resolve() : Promise.reject(Error(`no battle ${key}`));
  if (options.values) WAR.tune(options.values);
  WAR.only = options.only || null;                      // use these modules, and stand-ins for all others
  return WAR;
};
})();
