// Opens the textbook and the engine in node, for the tools here.
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..');
require('../study.js');
const WAR = require('../../war/load.js')();
const run = file => { const full = path.join(dir, file); if (!fs.existsSync(full)) return false; vm.runInThisContext(fs.readFileSync(full, 'utf8'), { filename: full }); return true; };
const scene = key => { const s = WAR.prepare(key), marks = new Map(); for (const u of s.units) if (!marks.has(u.mark)) marks.set(u.mark, u);
  return { data: s, places: new Map(s.ground.places.map(p => [p.id, p])), chiefs: new Map(s.commanders.map(c => [c.id, c])), units: new Map(s.units.map(u => [u.id, u])), marks, absent: new Map((s.absent || []).map(a => [a.id, a])) }; };
module.exports = { WAR, STUDY: globalThis.STUDY, run, scene, dir };
