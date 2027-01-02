// The ground: heights, what covers them, what stops whom, what hides whom, and the way from here to there. SPEC.md sections 3 and 6.
// Two grids: 25 m for what lies underfoot, 100 m (with the roads and bridges as extra points) for finding a way.
// Lines that hinder (streams, banks of works) are kept as lines, so nobody slips between two cells of a grid.
(() => {
const M = WAR.math, { floor, ceil, sqrt, min, max, abs, round } = Math;
const FINE = 25, WAY = 100, BIN = 200, FAR = 1e9;
const OPEN = 0, CROPS = 1, MARSH = 2, WOOD = 3, VILLAGE = 4, WORKS = 5;
const DRY = 1, WADE = 2, FORD = 3, DEEP = 4, RIDE = 5;           // RIDE: too deep for foot, not for horse
const armOf = arm => arm === 'horse' ? 1 : arm === 'guns' || arm === 'train' ? 2 : 0;
const narrow = form => form === 'march' || form === 'limbered';

const unpack = h => {                                            // n x n little-endian Uint16, south-west first
  const b = WAR.bytes(h.z), z = new Float64Array(h.n * h.n);
  for (let i = 0; i < z.length; i++) z[i] = (b[2 * i] + 256 * b[2 * i + 1] + h.low) * h.unit;
  return z;
};
// where two stretches of line cross: share of the way along the first, or -1
const meet = (ax, ay, bx, by, cx, cy, dx, dy) => {
  const rx = bx - ax, ry = by - ay, sx = dx - cx, sy = dy - cy, k = rx * sy - ry * sx;
  if (k === 0) return -1;
  const t = ((cx - ax) * sy - (cy - ay) * sx) / k, u = ((cx - ax) * ry - (cy - ay) * rx) / k;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : -1;
};
const apart = (ax, ay, bx, by, x, y) => {                         // distance from a point to a stretch of line
  const dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy, t = q ? M.clamp(((x - ax) * dx + (y - ay) * dy) / q) : 0;
  return M.len(x - ax - dx * t, y - ay - dy * t);
};
// what water it is. ford: true = good for all, false = nowhere, a number = metres deep, a list = the places. Fords: foot 0.9 m, horse 1.2, guns 0.75; blind/15 2
const waterKind = w => {
  if (typeof w.ford === 'number') return w.ford <= 0.75 ? FORD : w.ford <= 0.9 ? WADE : w.ford <= 1.2 ? RIDE : DEEP;
  if (w.ford === true) return FORD;
  if (w.dry) return DRY;
  if (w.ford === false || w.poly || w.kind === 'pond' || w.kind === 'river' || w.width >= 12) return DEEP;
  return w.width < 2 ? FORD : WADE;
};

WAR.module('ground', { make(data = {}, battle = null) {
  const V = WAR.values, G = V.ground, P = V.pace, C = V.climb, O = V.order;
  const data_ = k => data[k] || [], air = battle && battle.weather || {};
  const size = data.size || 12800, half = size / 2;

  // ---------- heights ----------
  let n = 2, z = null; const hills = data_('hills'), level = data.level ?? 100;
  const hill = (x, y) => { let h = 0; for (const a of hills) { const d = M.len(x - a.x, y - a.y) / a.r, q = 1 - d * d; if (q > 0) h += a.h * q * q; } return h; };
  if (data.heights) { n = data.heights.n; z = unpack(data.heights); } else if (hills.length) { n = min(513, ceil(size / FINE) + 1); z = new Float64Array(n * n).fill(level); }
  if (z && hills.length) for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) z[i] += hill(k / (n - 1) * size - half, j / (n - 1) * size - half);
  const far = data.far && data.far.z ? { n: data.far.n, size: data.far.size, z: unpack(data.far) } : null;
  const read = (a, n, size, x, y) => {
    const s = (n - 1) / size, u = M.clamp((x + size / 2) * s, 0, n - 1.0001), v = M.clamp((y + size / 2) * s, 0, n - 1.0001);
    const i = floor(u), j = floor(v), p = u - i, q = v - j, k = j * n + i;
    return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + n] * (1 - p) + a[k + n + 1] * p) * q;
  };
  const fit = (n - 1) / size, top = n - 1.0001;
  const height = (x, y) => {
    if (!z) return level; if (far && (x > half || x < -half || y > half || y < -half)) return read(far.z, far.n, far.size, x, y);
    let u = (x + half) * fit, v = (y + half) * fit; u = u < 0 ? 0 : u > top ? top : u; v = v < 0 ? 0 : v > top ? top : v;
    const i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * n + i;
    return (z[k] * (1 - p) + z[k + 1] * p) * (1 - q) + (z[k + n] * (1 - p) + z[k + n + 1] * p) * q;
  };
  const slope = (x, y, dx, dy) => z ? (height(x + dx * 25, y + dy * 25) - height(x - dx * 25, y - dy * 25)) / 50 : 0;
  // factor on pace from the slope, uphill as in the table, downhill half of it
  const incline = (a, s) => s === 0 ? 1 : M.table(a === 0 ? C.foot : a === 1 ? C.horse : C.guns, s > 0 ? s : -s / 2);

  // ---------- what lies underfoot ----------
  const m = ceil(size / FINE), what = new Uint8Array(m * m), thick = new Uint8Array(m * m), wet = new Uint8Array(m * m), road = new Uint8Array(m * m),
    bridged = new Uint8Array(m * m), banks = new Uint8Array(m * m);
  const mid = i => (i + 0.5) * FINE - half, cellOf = (x, y) => {
    const i = floor((x + half) / FINE), j = floor((y + half) / FINE); return i < 0 || j < 0 || i >= m || j >= m ? -1 : j * m + i; };
  const box = (x0, y0, x1, y1, fn) => {
    const a = max(0, floor((x0 + half) / FINE)), b = min(m - 1, floor((x1 + half) / FINE)), c = max(0, floor((y0 + half) / FINE)), d = min(m - 1, floor((y1 + half) / FINE));
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) fn(j * m + i, mid(i), mid(j));
  };
  const area = (poly, fn) => {
    let x0 = FAR, y0 = FAR, x1 = -FAR, y1 = -FAR; for (const [x, y] of poly) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
    box(x0, y0, x1, y1, (i, x, y) => { if (M.inside(poly, x, y)) fn(i); });
  };
  const along = (pts, r, fn) => { for (let k = 1; k < pts.length; k++) { const [ax, ay] = pts[k - 1], [bx, by] = pts[k];
    box(min(ax, bx) - r, min(ay, by) - r, max(ax, bx) + r, max(ay, by) + r, (i, x, y) => { if (apart(ax, ay, bx, by, x, y) <= r) fn(i); }); } };
  for (const a of data_('crops')) area(a.poly, i => { what[i] = CROPS; thick[i] = (a.height || 0) >= 1.5 ? 40 : 0; });   // maize and weeds hid columns at Rymnik, blind/15 3
  for (const a of data_('marsh')) area(a.poly, i => { what[i] = MARSH; });
  for (const a of data_('woods')) area(a.poly, i => { what[i] = WOOD; thick[i] = round(100 * min(1, (a.density ?? 1) / G.thick)); });
  const villages = data_('villages').map(v => ({ ...v, id: v.id ?? v.name, r: v.r || 150 }));
  for (const v of villages) box(v.x - v.r, v.y - v.r, v.x + v.r, v.y + v.r, (i, x, y) => { if (M.len(x - v.x, y - v.y) <= v.r) { what[i] = VILLAGE; thick[i] = 100; } });
  // the houses round (x, y), or null: { id, x, y, r, walls }. walls 1 = houses and hedges, 2 = a walled farm or stone building with loopholes, 3 = the wall of a town
  const strong = (x, y) => { for (const v of villages) if (M.len(x - v.x, y - v.y) <= v.r) return v; return null; };
  for (const v of villages) v.walls = v.walls ?? 1;

  // ---------- lines that hinder ----------
  const bars = [], bins = new Map(), bin = (x, y) => floor(y / BIN) * 4096 + floor(x / BIN);
  const bar = (ax, ay, bx, by, kind, work, water = null) => {
    const b = { ax, ay, bx, by, kind, work, water, seen: 0 }; bars.push(b);
    for (let j = floor(min(ay, by) / BIN); j <= floor(max(ay, by) / BIN); j++) for (let i = floor(min(ax, bx) / BIN); i <= floor(max(ax, bx) / BIN); i++) {
      const k = j * 4096 + i; if (bins.has(k)) bins.get(k).push(b); else bins.set(k, [b]); }
  };
  const crossings = [];                                           // bridges and fords: { x, y, ford, dx, dy } with the direction of the way over it
  const waters = data_('water').filter(w => (w.pts || w.poly || []).length > 1).map(w => ({ w, kind: waterKind(w), line: w.poly ? [...w.poly, w.poly[0]] : w.pts }));
  for (const { w, kind, line } of waters) {
    if (w.poly) area(w.poly, i => { wet[i] = max(wet[i], kind); });
    along(line, w.poly ? G.bank : max((w.width || 4) / 2 + 4, G.bank), i => { if (!w.poly) wet[i] = wet[i] === DEEP ? DEEP : kind; });
    for (let k = 1; k < line.length; k++) bar(line[k - 1][0], line[k - 1][1], line[k][0], line[k][1], kind, null, w);
    if (Array.isArray(w.ford)) for (const f of w.ford) crossings.push({ x: f.x ?? f[0], y: f.y ?? f[1], ford: true });
  }
  const broken = data_('bridges').filter(b => b.broken);
  for (const b of data_('bridges')) if (!b.broken) crossings.push({ id: b.id, name: b.name, x: b.x ?? b[0], y: b.y ?? b[1], ford: false });
  const close = (x, y, r, water) => crossings.find(c => M.len(c.x - x, c.y - y) < r && (!water || c.over.includes(water)));
  for (const r of data_('roads')) for (let k = 1; k < r.pts.length; k++) for (const b of bars) {   // a road that crosses water has a bridge there
    const [ax, ay] = r.pts[k - 1], [cx, cy] = r.pts[k], t = meet(ax, ay, cx, cy, b.ax, b.ay, b.bx, b.by); if (t < 0 || b.kind === DRY) continue;
    const x = ax + (cx - ax) * t, y = ay + (cy - ay) * t; if (broken.some(q => M.len(q.x - x, q.y - y) < 80)) continue;
    const old = close(x, y, 40); if (old) (old.over ||= []).push(b.water); else crossings.push({ x, y, ford: false, over: [b.water] });
  }
  for (const c of crossings) {
    let near = null, d = 120; for (const b of bars) { const q = apart(b.ax, b.ay, b.bx, b.by, c.x, c.y); if (q < d) { d = q; near = b; } }
    c.over = c.over || []; if (near && !c.over.includes(near.water)) c.over.push(near.water);       // which waters one gets over here: not the pond beside the bridge
    const l = near ? M.len(near.bx - near.ax, near.by - near.ay) || 1 : 1; c.dx = near ? -(near.by - near.ay) / l : 1; c.dy = near ? (near.bx - near.ax) / l : 0;
    box(c.x - 42, c.y - 42, c.x + 42, c.y + 42, (i, x, y) => { if (M.len(x - c.x, y - c.y) <= 42) { if (c.ford) { if (wet[i]) wet[i] = FORD; } else bridged[i] = 1; } });
  }
  const works = data_('works').filter(w => w.pts && w.pts.length > 1);
  for (const w of works) {
    w.pts.forEach((p, k) => { if (k) bar(w.pts[k - 1][0], w.pts[k - 1][1], p[0], p[1], 0, w); });
    along(w.pts, 75, i => { banks[i] = 1; }); if (w.pts.length > 2) area(w.pts, i => { what[i] = WORKS; banks[i] = 1; });
  }
  const roads = data_('roads').filter(r => r.pts && r.pts.length > 1);
  for (const r of roads) along(r.pts, 18, i => { road[i] = r.kind === 'high' ? 2 : max(road[i], 1); });

  const COVER = ['open', 'crops', 'marsh', 'wood', 'village', 'works'];
  const cover = (x, y) => {
    const i = cellOf(x, y); if (i < 0) return 'open';
    const c = what[i]; if (c === WORKS || c === VILLAGE || c === WOOD && thick[i] >= 40) return COVER[c];
    if (wet[i] && !bridged[i]) return 'water';
    return road[i] || bridged[i] ? 'road' : c === WOOD ? 'open' : COVER[c];                   // single trees on a plain are no wood
  };
  const wetPace = (k, a) => k === DRY ? G.dry : k === FORD ? G.ford : k === WADE ? (a === 2 ? 0 : G.stream) : k === RIDE ? (a === 1 ? G.stream : 0) : 0;
  const coverPace = (i, a, open) => {                            // factor off the road
    const c = what[i], t = thick[i] / 100;
    if (c === WOOD) return 1 - t * (1 - (a === 1 ? G.woodHorse : a === 2 ? G.woodGuns : open ? G.woodLoose : G.wood));
    if (c === VILLAGE) return G.village;
    return c === MARSH ? (a === 1 ? G.marshHorse : a === 2 ? G.marshGuns : G.marsh) : 1;
  };
  const pace = (x, y, arm, form, dx, dy) => {
    const a = armOf(arm), i = cellOf(x, y), thin = narrow(form), on = i >= 0 && thin && (road[i] || bridged[i]);
    let f = on ? (form === 'march' ? P.road : 1) : 1;
    if (i >= 0) {
      if ((bridged[i] || road[i]) && wet[i]) f *= thin ? 1 : G.bridge;            // a road through water lies on a dam
      else if (wet[i]) { f *= wetPace(wet[i], a); if (f === 0) return 0; }
      else if (!on) f *= coverPace(i, a, form === 'open');
    }
    if (air.wet) f *= 1 - air.wet * (1 - (on ? G.mudRoad : a === 1 ? G.mudHorse : a === 2 ? G.mudGuns : G.mud));
    if (air.snowcover && !on) f *= 1 - air.snowcover * (1 - G.snow);
    if (form === 'line' && a === 0) f *= P.lineFoot; else if (form === 'square') f *= P.square; else if (form === 'open') f *= P.open;
    return z ? f * incline(a, slope(x, y, dx, dy)) : f;
  };
  const rough = (x, y, arm, form) => {
    const a = armOf(arm), i = cellOf(x, y), thin = narrow(form); let r = a === 1 ? O.horseWalk : form === 'line' ? O.line : O.column, more = 0;
    if (i >= 0 && !(thin && (road[i] || bridged[i]))) {
      const c = what[i]; if (c === WOOD) more += O.wood * thick[i] / 100; else if (c === VILLAGE) more += O.village; else if (c === MARSH) more += O.marsh;
      if (wet[i]) more += O.stream;
    }
    if (z) { const gx = slope(x, y, 1, 0), gy = slope(x, y, 0, 1), s = sqrt(gx * gx + gy * gy); if (s > 0.09) more += O.steep * (s - 0.09); }
    if (form === 'open') return (r + more) * O.loose;
    return r + more * (form === 'line' ? O.lineBroken : 1);
  };
  // may horse gallop here in this direction? Not through a wood, houses, a marsh, a stream, nor on a steep slope
  const gallop = (x, y, dx, dy) => {
    const i = cellOf(x, y); if (i >= 0 && (wet[i] && wet[i] !== DRY || what[i] >= MARSH && what[i] !== WORKS && !(what[i] === WOOD && thick[i] < 40))) return false;
    if (!z) return true; const s = slope(x, y, dx, dy); return s < C.gallopUp && s > -C.gallopDown;
  };

  // ---------- crossing a line ----------
  let stamp = 0, dense = null;
  const lay = () => {                                             // the bins as a plain list, once all lines are in
    let x0 = FAR, y0 = FAR, x1 = -FAR, y1 = -FAR; for (const b of bars) { x0 = min(x0, b.ax, b.bx); x1 = max(x1, b.ax, b.bx); y0 = min(y0, b.ay, b.by); y1 = max(y1, b.ay, b.by); }
    x0 = floor(x0 / BIN); x1 = floor(x1 / BIN); y0 = floor(y0 / BIN); y1 = floor(y1 / BIN); const wide = x1 - x0 + 1, at = new Array(wide * (y1 - y0 + 1)).fill(null);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) at[(j - y0) * wide + i - x0] = bins.get(j * 4096 + i) || null; dense = { x0, y0, x1, y1, wide, at };
  };
  const each = (ax, ay, bx, by, fn) => {                          // every hindering line crossed on the way, once; fn(line, share of the way)
    if (!bars.length) return;
    if (!dense) lay(); stamp++; const parts = max(1, ceil(M.len(bx - ax, by - ay) / BIN)), ux = (bx - ax) / parts, uy = (by - ay) / parts;
    for (let p = 0; p < parts; p++) {
      const x0 = ax + ux * p, y0 = ay + uy * p, x1 = x0 + ux, y1 = y0 + uy;
      const i0 = floor(min(x0, x1) / BIN), i1 = floor(max(x0, x1) / BIN), j0 = floor(min(y0, y1) / BIN), j1 = floor(max(y0, y1) / BIN);
      for (let j = max(j0, dense.y0); j <= j1 && j <= dense.y1; j++) for (let i = max(i0, dense.x0); i <= i1 && i <= dense.x1; i++) { const list = dense.at[(j - dense.y0) * dense.wide + i - dense.x0]; if (list) for (const b of list) if (b.seen !== stamp) {
        const t = meet(ax, ay, bx, by, b.ax, b.ay, b.bx, b.by); if (t >= 0) { b.seen = stamp; fn(b, t); } } }
    }
  };
  // what crossing costs on a route, in metres of good road; FAR = no way
  const toll = (b, a) => b.work ? (a === 0 ? 60 : a === 1 && (b.work.height || 0) < G.workHigh ? 80 : FAR)
    : b.kind === DRY ? 20 : b.kind === FORD ? 40 : b.kind === WADE ? (a === 2 ? FAR : 80) : b.kind === RIDE ? (a === 1 ? 80 : FAR) : FAR;
  const tolls = (ax, ay, bx, by, a) => {
    let sum = 0; each(ax, ay, bx, by, (b, t) => { if (!b.work && b.kind !== DRY && close(ax + (bx - ax) * t, ay + (by - ay) * t, 24, b.water)) return; sum += toll(b, a); });
    return min(sum, FAR);
  };
  // the bridge within 80 m, or null
  const bridge = (x, y) => { for (const c of crossings) if (!c.ford && abs(c.x - x) < 80 && abs(c.y - y) < 80) return c; return null; };
  // the field work whose bank lies across this step, or null
  const bank = (ax, ay, bx, by) => {
    const i = cellOf(ax, ay), k = cellOf(bx, by); if ((i < 0 || !banks[i]) && (k < 0 || !banks[k])) return null;
    let w = null; each(ax, ay, bx, by, b => { if (b.work) w = b.work; }); return w;
  };

  // ---------- shelter: share of hits that still tell ----------
  const houses = (x, y, gun) => { const S = V.shelter, v = strong(x, y), w = v && v.walls > 1 ? gun ? G.wallGun : G.wallMusket : 1; return (gun ? S.villageGun : S.villageMusket) * w; };
  const shelter = (x, y, gun, fromX, fromY) => {
    const S = V.shelter, i = cellOf(x, y); if (i < 0) return 1;
    let s = what[i] === VILLAGE ? houses(x, y, gun) : what[i] === WOOD ? 1 - (1 - S.wood) * thick[i] / 100 : 1;
    if (banks[i] && fromX !== undefined) {                        // only a bank between him and the shot helps; through the open side nothing does
      const d = M.len(fromX - x, fromY - y) || 1, k = min(1, 60 / d), bx = x - (fromX - x) / d * 3, by = y - (fromY - y) / d * 3;
      each(bx, by, x + (fromX - x) * k, y + (fromY - y) * k, b => { if (b.work) s = min(s, 1 - (1 - S.works) * M.clamp((b.work.height ?? 2) / 1.2)); });   // 0.9-1.2 m of earth stops a ball from a musket, blind/15 2
    }
    return s;
  };

  // ---------- sight ----------
  const shut = bars.length || villages.length || data_('woods').length || data_('crops').length;
  const sees = (ax, ay, ah, bx, by, bh) => {
    const dx = bx - ax, dy = by - ay, d = sqrt(dx * dx + dy * dy), k = ceil(d / 40); if (k < 2 || !z && !shut) return true;
    const a = height(ax, ay) + ah, b = height(bx, by) + bh, step = d / k; let veil = 0;
    for (let q = 1; q < k; q++) {
      const f = q / k, x = ax + dx * f, y = ay + dy * f, h = height(x, y), ray = a + (b - a) * f;
      if (h > ray) return false;
      if (shut) { const i = floor((x + half) / FINE), j = floor((y + half) / FINE); if (i >= 0 && j >= 0 && i < m && j < m) { const o = j * m + i, t = thick[o]; if (t) { const c = what[o];
        if (ray < h + (c === WOOD ? G.treeHigh : c === VILLAGE ? G.houseHigh : 2.2)) { veil += step * t / 100 / (c === VILLAGE ? G.villageSight : G.woodSight); if (veil >= 1) return false; } } } }
    }
    return true;
  };
  // the nearest place behind (x, y), going away from the watcher, where a standing man is out of his sight; null if there is none within `within` metres
  const behind = (x, y, fromX, fromY, within = 300) => {
    const d = M.len(x - fromX, y - fromY) || 1, dx = (x - fromX) / d, dy = (y - fromY) / d;
    for (let s = 0; s <= within; s += 20) if (!sees(fromX, fromY, 2, x + dx * s, y + dy * s, 1.8)) return { x: x + dx * s, y: y + dy * s, back: s };
    return null;
  };

  // ---------- finding a way ----------
  const g = ceil(size / WAY), cells = g * g, wx = i => (i % g + 0.5) * WAY - half, wy = i => (floor(i / g) + 0.5) * WAY - half;
  let net = null;
  const fine = (i, a) => i < 0 ? G.offRoad : road[i] || bridged[i] ? 1.03 : wet[i] && wetPace(wet[i], a) === 0 ? 50 : wet[i] ? G.offRoad : G.offRoad / coverPace(i, a, false);
  // cost of going straight, in metres of good level road
  const leg = (ax, ay, bx, by, a) => {
    const dx = bx - ax, dy = by - ay, d = sqrt(dx * dx + dy * dy); if (d === 0) return 0;
    const t = tolls(ax, ay, bx, by, a); if (t >= FAR) return FAR;
    const k = min(2000, ceil(d / 50)), ux = dx / d, uy = dy / d; let sum = 0;
    for (let q = 0; q < k; q++) { const f = (q + 0.5) / k, x = ax + dx * f, y = ay + dy * f; sum += fine(cellOf(x, y), a) / max(0.02, z ? incline(a, slope(x, y, ux, uy)) : 1); }
    return min(FAR, sum * d / k + t);
  };
  const build = () => {                                           // on first use
    net = { cost: [0, 1, 2].map(() => new Float64Array(cells)), h: new Float64Array(cells), near: new Uint8Array(cells), x: [], y: [], links: [], at: new Map(), road: [] };
    for (let i = 0; i < cells; i++) {
      const x = wx(i), y = wy(i); net.h[i] = height(x, y);
      for (let a = 0; a < 3; a++) { let s = 0; for (let v = -37.5; v < 50; v += 25) for (let u = -37.5; u < 50; u += 25) { const c = cellOf(x + u, y + v);
        s += c >= 0 && road[c] ? G.offRoad / coverPace(c, a, false) : fine(c, a); } net.cost[a][i] = s / 16; }
    }
    for (const b of bars) for (let j = max(0, floor((min(b.ay, b.by) + half) / WAY - 1.5)); j <= min(g - 1, floor((max(b.ay, b.by) + half) / WAY + 1)); j++)
      for (let i = max(0, floor((min(b.ax, b.bx) + half) / WAY - 1.5)); i <= min(g - 1, floor((max(b.ax, b.bx) + half) / WAY + 1)); i++) net.near[j * g + i] = 1;
    const add = (x, y, isRoad) => { net.x.push(x); net.y.push(y); net.links.push([]); net.road.push(isRoad); return cells + net.x.length - 1; };
    const link = (p, q, c) => { net.links[p - cells].push([q, c]); if (q >= cells) net.links[q - cells].push([p, c]); else { if (!net.at.has(q)) net.at.set(q, []); net.at.get(q).push([p, c]); } };
    const tie = p => { const x = net.x[p - cells], y = net.y[p - cells]; for (const q of around(x, y)) { const c = [0, 1, 2].map(a => leg(x, y, wx(q), wy(q), a)); if (min(...c) < FAR) link(p, q, c); } };
    const way = (p, q) => {                                       // along a road
      const ax = net.x[p - cells], ay = net.y[p - cells], bx = net.x[q - cells], by = net.y[q - cells], d = M.len(bx - ax, by - ay), s = d ? (height(bx, by) - height(ax, ay)) / d : 0;
      const shut = broken.some(b => apart(ax, ay, bx, by, b.x, b.y) < 60);
      link(p, q, [0, 1, 2].map(a => shut ? FAR : d / max(0.05, incline(a, abs(s))))); };
    for (const r of roads) { let last = -1, run = 0; r.pts.forEach(([x, y], k) => {
      if (k) run += M.len(x - r.pts[k - 1][0], y - r.pts[k - 1][1]);
      const bridge = crossings.some(c => M.len(c.x - x, c.y - y) < 60);
      if (last >= 0 && run < 80 && k < r.pts.length - 1 && !bridge) return;
      const same = net.x.findIndex((v, i) => net.road[i] && M.len(v - x, net.y[i] - y) < 12);       // junctions
      const p = same >= 0 ? cells + same : add(x, y, true); if (same < 0) tie(p);
      if (last >= 0 && last !== p) {                             // long straight stretches get points between, so that one can join anywhere
        const ax = net.x[last - cells], ay = net.y[last - cells], parts = ceil(M.len(x - ax, y - ay) / 130); let prev = last;
        for (let q = 1; q < parts; q++) { const e = add(ax + (x - ax) * q / parts, ay + (y - ay) * q / parts, true); tie(e); way(prev, e); prev = e; }
        way(prev, p); }
      last = p; run = 0; }); }
    for (const c of crossings) { const a = add(c.x + c.dx * 42, c.y + c.dy * 42, false), b = add(c.x - c.dx * 42, c.y - c.dy * 42, false); tie(a); tie(b); link(a, b, c.ford ? [150, 150, 170] : [95, 95, 95]); }
    const all = cells + net.x.length; net.g = new Float64Array(all); net.from = new Int32Array(all); net.mark = new Int32Array(all); net.end = new Float64Array(all); net.ends = new Int32Array(all); net.run = 0;
    net.px = new Float64Array(all); net.py = new Float64Array(all); for (let p = 0; p < all; p++) { net.px[p] = p < cells ? wx(p) : net.x[p - cells]; net.py[p] = p < cells ? wy(p) : net.y[p - cells]; }
    net.step = [0, 1, 2].map(() => new Float64Array(cells * 9).fill(-1));      // cost from a cell to its neighbour, worked out when first asked for
    net.hf = new Float64Array(4096); net.hp = new Int32Array(4096); net.hd = new Float64Array(4096);      // the heap: cost with the rest of the way, number of the point, cost so far
    net.extra = (x, y) => { const l = []; for (let p = cells; p < all; p++) { const dx = net.px[p] - x, dy = net.py[p] - y; if (dx < 160 && dx > -160 && dy < 160 && dy > -160) l.push(p); } return l; };
  };
  const around = (x, y) => {                                      // the four cells round a point, and the next ring where something is in the way
    const i = M.clamp(floor((x + half) / WAY - 0.5), 0, g - 2), j = M.clamp(floor((y + half) / WAY - 0.5), 0, g - 2), l = [j * g + i, j * g + i + 1, (j + 1) * g + i, (j + 1) * g + i + 1];
    if (net.near[l[0]] || net.near[l[3]] || net.near[l[1]] || net.near[l[2]]) for (let v = max(0, j - 1); v <= min(g - 1, j + 2); v++) for (let u = max(0, i - 1); u <= min(g - 1, i + 2); u++) if (v < j || v > j + 1 || u < i || u > i + 1) l.push(v * g + u);
    return l;
  };
  const search = (ax, ay, bx, by, a) => {                         // A*; equal costs are decided by the number of the point, so every machine finds the same way
    if (!net) build();
    const N = net, cost = N.cost[a], run = ++N.run, { px, py, mark, g: G, from: F } = N, step = N.step[a]; let hf = N.hf, hp = N.hp, hd = N.hd, size = 0;
    const push = (p, d, from) => {
      if (mark[p] === run && G[p] <= d) return; mark[p] = run; G[p] = d; F[p] = from;
      if (size === hf.length) { const more = (Kind, old) => { const q = new Kind(old.length * 2); q.set(old); return q; }; hf = N.hf = more(Float64Array, hf); hp = N.hp = more(Int32Array, hp); hd = N.hd = more(Float64Array, hd); }
      const X = bx - px[p], Y = by - py[p], f = d + sqrt(X * X + Y * Y); let i = size++;
      while (i) { const u = (i - 1) >> 1; if (!(f < hf[u] || f === hf[u] && p < hp[u])) break; hf[i] = hf[u]; hp[i] = hp[u]; hd[i] = hd[u]; i = u; } hf[i] = f; hp[i] = p; hd[i] = d;
    };
    const drop = () => {                                            // takes the first away
      const f = hf[--size], p = hp[size], d = hd[size]; if (!size) return; let i = 0;
      for (;;) { let c = 2 * i + 1; if (c >= size) break; if (c + 1 < size && (hf[c + 1] < hf[c] || hf[c + 1] === hf[c] && hp[c + 1] < hp[c])) c++; if (!(hf[c] < f || hf[c] === f && hp[c] < p)) break; hf[i] = hf[c]; hp[i] = hp[c]; hd[i] = hd[c]; i = c; }
      hf[i] = f; hp[i] = p; hd[i] = d;
    };
    for (const q of around(bx, by).concat(N.extra(bx, by))) { const c = leg(px[q], py[q], bx, by, a); if (c < FAR) { N.end[q] = c; N.ends[q] = run; } }
    for (const q of around(ax, ay).concat(N.extra(ax, ay))) { const c = leg(ax, ay, px[q], py[q], a); if (c < FAR) push(q, c, -1); }
    let best = FAR, last = -1, close = FAR, closest = -1;
    while (size) {
      const f = hf[0], p = hp[0], d = hd[0]; drop(); if (f >= best) break; if (d > G[p]) continue;
      if (N.ends[p] === run && d + N.end[p] < best) { best = d + N.end[p]; last = p; }
      const left = f - d; if (left < close) { close = left; closest = p; }
      if (p < cells) {
        const x = p % g, y = floor(p / g);
        for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const X = x + u, Y = y + v; if (!u && !v || X < 0 || Y < 0 || X >= g || Y >= g) continue;
          const q = Y * g + X, k = p * 9 + v * 3 + u + 4; let c = step[k];
          if (c < 0) { const w = u && v ? 141.4213562373095 : 100, s = (N.h[q] - N.h[p]) / w; c = (cost[p] + cost[q]) / 2 * w / (s > 0.02 || s < -0.02 ? max(0.02, incline(a, s)) : 1);
            if (N.near[p] && N.near[q]) { c += tolls(px[p], py[p], px[q], py[q], a); if (c >= FAR) c = FAR; } step[k] = c; }
          if (c < FAR) push(q, d + c, p); }
        const l = N.at.get(p); if (l) for (const [q, c] of l) if (c[a] < FAR) push(q, d + c[a], p);
      } else for (const [q, c] of N.links[p - cells]) if (c[a] < FAR) push(q, d + c[a], p);
    }
    const short = last < 0; if (short) { last = closest; best = FAR; } if (last < 0) return { cost: FAR, pts: null };
    const list = []; for (let p = last; p >= 0; p = F[p]) list.push(p); list.reverse();
    return { cost: best, list, g: list.map(p => N.g[p]), short };
  };
  // points of the way, the last one the goal. way.road = share of it on roads; way.short = the goal cannot be reached, this is as near as he gets
  const route = (ax, ay, bx, by, arm) => {
    const a = armOf(arm), d = M.len(bx - ax, by - ay), direct = leg(ax, ay, bx, by, a), plain = [[bx, by]]; plain.road = 0;
    if (direct < FAR && (d < 150 || direct <= d * 1.3 && (d < V.way.march || !roads.length))) return plain;
    const found = search(ax, ay, bx, by, a); if (!found.list || !found.short && found.cost > direct * 0.97) return plain;
    const X = [ax, ...found.list.map(p => net.px[p])], Y = [ay, ...found.list.map(p => net.py[p])], D = [0, ...found.g], on = found.list.map(p => p >= cells && net.road[p - cells]), out = [];
    if (!found.short) { X.push(bx); Y.push(by); D.push(found.cost); }
    let length = 0, onRoad = 0; for (let i = 1; i < X.length; i++) { const w = M.len(X[i] - X[i - 1], Y[i] - Y[i - 1]); length += w; if (i > 1 && on[i - 1] && on[i - 2]) onRoad += w; }
    for (let i = 0; i < X.length - 1;) {                          // leave out points that only follow the grid
      let j = i + 1; for (let k = i + 2, misses = 0; k < X.length && misses < 3; k++) if (leg(X[i], Y[i], X[k], Y[k], a) <= (D[k] - D[i]) * 1.005 + 2) { j = k; misses = 0; } else misses++;
      out.push([X[j], Y[j]]); i = j;
    }
    out.road = length ? onRoad / length : 0; if (found.short) out.short = true;
    return out;
  };

  const places = data_('places').map(p => ({ ...p, id: p.id ?? p.name, r: p.r || 150 }));
  for (const v of villages) if (!places.some(p => p.id === v.id)) places.push(v);
  works.forEach((w, k) => { const id = w.id ?? w.name ?? `work${k + 1}`; if (places.some(p => p.id === id)) return;
    let x = 0, y = 0; for (const p of w.pts) { x += p[0] / w.pts.length; y += p[1] / w.pts.length; } places.push({ id, name: w.name || id, x, y, r: 80 }); });
  crossings.forEach((c, k) => { if (c.id === undefined) c.id = `${c.ford ? 'ford' : 'bridge'}${k + 1}`; if (!places.some(p => p.id === c.id)) places.push({ id: c.id, name: c.name || (c.ford ? 'the ford' : 'the bridge'), x: c.x, y: c.y, r: 60 }); });
  return { size, places, crossings, ready: () => { if (!net) build(); }, villages, strong, height, slope, cover, pace, rough, gallop, shelter, sees, behind, bank, bridge, route, cost: (ax, ay, bx, by, arm) => leg(ax, ay, bx, by, armOf(arm)),
    place: id => places.find(p => p.id === id) || null, onRoad: (x, y) => { const i = cellOf(x, y); return i >= 0 && road[i] > 0; } };
} });
})();
