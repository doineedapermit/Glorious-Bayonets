// Loads the engine. Browser: <script src="war/load.js"></script> gives the global WAR.
// Node: const WAR = require('.../war/load.js')({ only: ['fire'] }). Each call gives a fresh, independent engine.
(() => {
const FILES = ['core.js', 'values.js', 'show.js', 'drive.js', 'standin.js',
  'ground.js', 'move.js', 'fire.js', 'horse.js', 'morale.js', 'know.js', 'orders.js',
  'profiles.js', 'colonel.js', 'general.js', 'armies.js', 'battle.js',
  'battles/austerlitz.js', 'battles/salamanca.js', 'battles/borodino.js'];

if (typeof document !== 'undefined') {
  const here = document.currentScript.src.replace(/[^/]*$/, '');
  globalThis.WAR = { files: FILES, problems: [] };
  globalThis.addEventListener('error', e => WAR.problems.push(`${e.filename}: ${e.message}`));
  for (const file of FILES) document.write(`<script src="${here}${file}"></script>`);
  return;
}

const fs = require('fs'), path = require('path'), vm = require('vm');
const cache = new Map();
module.exports = (options = {}) => {
  const WAR = { files: FILES, problems: [] };
  for (const file of FILES.concat(options.more || [])) {
    const full = path.resolve(__dirname, file);
    if (!fs.existsSync(full)) continue;                 // not written yet: its stand-in works
    try {
      if (!cache.has(full)) cache.set(full, vm.compileFunction(fs.readFileSync(full, 'utf8'), ['WAR'], { filename: full }));
      cache.get(full)(WAR);
    } catch (error) {
      if (['core.js', 'values.js', 'standin.js'].includes(file)) throw error;
      WAR.problems.push(`${file}: ${error.stack.split('\n').slice(0, 3).join(' | ')}`);
    }
  }
  if (options.values) WAR.tune(options.values);
  WAR.only = options.only || null;                      // use these modules, and stand-ins for all others
  return WAR;
};
})();
