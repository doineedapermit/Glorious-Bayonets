// Writes study/names.js: the names that belong to the ids used in the chapters. Run again after a change: node study/tools/names.js
const fs = require('fs'), path = require('path'), { WAR, STUDY, run, scene, dir } = require('./open.js');
const make = () => { const all = {};
  for (const b of WAR.battles) { if (!STUDY.chapters[b.key] && !run(`${b.key}.js`)) continue;
    const c = STUDY.chapters[b.key], s = scene(b.key), out = all[b.key] = { places: {}, who: {}, units: {} }, record = new Map([...fs.readFileSync(path.join(dir, '../war', b.file), 'utf8').matchAll(/^([\w-]+)\|([^|]+)\|/gm)].map(m => [m[1], m[2].replace(/\s*\(.*$/, '')]));
    for (const e of [...c.hours, ...c.decisions]) {
      for (const id of e.places || []) if (s.places.has(id)) out.places[id] = s.places.get(id).name;
      for (const id of [].concat(e.who || [])) if (s.chiefs.has(id)) out.who[id] = s.chiefs.get(id).name;
      for (const id of e.units || []) { const u = s.units.get(id) || s.marks.get(id); if (u) out.units[id] = s.units.has(id) ? u.name : record.get(id) || u.name; } } }
  return `// Written by tools/names.js from the engine's battles: do not edit by hand.\nSTUDY.names = {\n${Object.entries(all).map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`).join('\n')}\n};\n`; };
module.exports = make;
if (require.main === module) fs.writeFileSync(path.join(dir, 'names.js'), make());
