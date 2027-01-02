// The ground of the lessons for the 3D field (field/CONTRACT.md): the same heights, water, woods, villages and roads that the engine uses, in the words of field/maps.js.
// Load it after field/maps.js and after lessons.js. (FIELD is a const of its own script; putting it on globalThis also tells battle.js that the field is there already.) It adds the scenes to FIELD.PLACE and answers FIELD.map for them; all other scenes go to the field's own map.
(() => {
const F = globalThis.FIELD = FIELD, LOOK = {      // country, season and the trees that belong there
  order: ['saxony', 48.8, 12, 'spring', 'mixed'], ridge: ['castile', 40.4, -7.5, 'high summer', 'holm oak'], relief: ['saxony', 54.2, 20.5, 'summer', 'mixed'],
  horse: ['russia', 54.6, 31.4, 'high summer', 'mixed'], reserve: ['saxony', 51.2, 16, 'high summer', 'mixed'], flank: ['saxony', 48.3, 16, 'spring', 'oak'] };
const made = new Map(), SIZE = 12800, N = 513;
const make = key => {
  const [style, lat, lon, season, tree] = LOOK[key.replace('lesson-', '')], data = LESSONS.data(key), g = data.ground, G = WAR.modules.ground.make(g), h = (x, y) => G.height(x, y), M = WAR.math;
  const grid = (n, size) => { const z = new Float32Array(n * n); for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) z[i] = h((k / (n - 1) - 0.5) * size, (j / (n - 1) - 0.5) * size); return { n, size, z }; };
  const near = (pts, x, y) => { let best = 1e9; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay, t = M.clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)); best = Math.min(best, M.len(x - ax - dx * t, y - ay - dy * t)); } return best; };
  const m = { ...F.PLACE[key], year: data.year, season, ...grid(N, SIZE), far: grid(151, 40000), lanes: [], fields: [], works: (g.works || []).map(w => ({ kind: 'battery', guns: 0, ...w })),
    roads: (g.roads || []).map(r => ({ ...r, pts: F.curve ? F.curve(r.pts) : r.pts })), woods: (g.woods || []).map(w => ({ kind: tree, ...w })), villages: (g.villages || []).map(v => ({ style, ...v })) };
  m.water = (g.water || []).map(w => { const pts = F.curve ? F.curve(w.pts, 60) : w.pts; let low = 1e9; for (const p of pts) low = Math.min(low, h(p[0], p[1]) - 1);      // one level, as a river in a flat valley has it, and a bed cut for it
    for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i++) { const x = (k / (N - 1) - 0.5) * SIZE, y = (j / (N - 1) - 0.5) * SIZE, d = near(w.pts, x, y); if (d < 90) m.z[i] = Math.min(m.z[i], low - 1.5 + M.clamp((d - w.width) / 50) * 5); }
    return { ...w, pts: pts.map(p => [p[0], p[1], low]) }; });
  return m;
};
for (const l of LESSONS.list()) { const d = LESSONS.data(l.key), [, lat, lon] = LOOK[l.key.replace('lesson-', '')]; F.PLACE[l.key] = { name: l.title, lat, lon, day: d.day, start: d.start }; }
const real = F.map; F.map = async scene => LOOK[String(scene).replace('lesson-', '')] && F.PLACE[scene] ? (made.has(scene) || made.set(scene, make(scene)), made.get(scene)) : real(scene);
})();
