// All art is folded and cut paper, drawn in code. Light comes from the upper left.
function P(c, p, fill) { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[0], p[1]); c.closePath(); c.fillStyle = fill; c.fill(); }
function O(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill(); }
function S(c, x, y, X, Y, w, col) { c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }
const INK = '#2b1d22', EDGE = '#fff8e6', SH = 'rgba(6,26,36,.3)';

// ---------- folded sprites: drawn once with a soft shadow, then reused ----------
const sprites = new Map(), SC = 2.6;
function sprite(c, k, box, fn, white) {
  const id = k + (white ? '!' : ''); let s = sprites.get(id);
  if (!s) {
    const [x, y, w, h] = box, mk = () => { const v = document.createElement('canvas'); v.width = w * SC; v.height = h * SC; return v; };
    const a = mk(), ac = a.getContext('2d'); ac.scale(SC, SC); ac.translate(-x, -y); fn(ac);
    s = mk(); const sc = s.getContext('2d'); if (white) { ac.setTransform(1, 0, 0, 1, 0, 0); ac.globalCompositeOperation = 'source-atop'; ac.fillStyle = 'rgba(255,255,255,.8)'; ac.fillRect(0, 0, a.width, a.height); }
    sc.shadowColor = 'rgba(8,24,34,.5)'; sc.shadowBlur = 2.2 * SC; sc.shadowOffsetX = SC * .5; sc.shadowOffsetY = SC * .9; sc.drawImage(a, 0, 0); sprites.set(id, s);
  }
  c.drawImage(s, box[0], box[1], box[2], box[3]);
}

// ---------- maps ----------
const LOOK = {
  poppy: { base: '#0f535c', hills: ['#15656c', '#1b757b', '#238689'], terrace: ['#2c9490', '#46aa9c'], side: '#0d454e', road: ['#c98d58', '#f6dfb8', '#fdeed3'], trees: [['#ff8b6b', '#e0573f'], ['#ffc45c', '#e79a2f'], ['#ff9fb4', '#df6c8b'], ['#6fd0b4', '#2f9a8a']], peak: ['#5cc0b0', '#1c6f78', '#fdf3df'], water: ['#1d6f95', '#123f63', '#0e3254'], glow: '255,226,160' },
  bridge: { base: '#1f4a35', hills: ['#275a3d', '#326c45', '#417e4c'], terrace: ['#5d9853', '#82b15f'], side: '#173a2b', road: ['#b9824e', '#f3dcb2', '#fcecd0'], trees: [['#ffb84d', '#e08a26'], ['#ff8a4f', '#d85a2b'], ['#ffd977', '#e5ac3a'], ['#a5cf6a', '#5f9a45']], peak: ['#a9cc7a', '#3b7148', '#fff3d6'], water: ['#4fb3c4', '#23809c', '#176581'], glow: '255,214,130' },
  ridge: { base: '#2d5f8a', hills: ['#3a739f', '#4d89b3', '#669fc4'], terrace: ['#9cc6de', '#d3e8f2'], side: '#21496e', road: ['#a98f86', '#efe0cf', '#fbf1e4'], trees: [['#ffffff', '#b9d3e6'], ['#e3f1f8', '#93b9d4'], ['#4f9fa8', '#2b6f7e'], ['#ffb3a0', '#de7c70']], peak: ['#e8f3f9', '#6f9fc2', '#ffffff'], water: ['#a9d9ee', '#5fa6cc', '#488fb8'], glow: '255,240,220' },
  night: { base: '#1a1f4b', hills: ['#22295c', '#2c3570', '#384385'], terrace: ['#4a55a0', '#6470b8'], side: '#12163a', road: ['#8d78a8', '#d9cbe4', '#ebe0f0'], trees: [['#7f8fe0', '#4a57a8'], ['#b98ae6', '#7a4fb0'], ['#58b0c9', '#2f7894'], ['#ff9fc0', '#c85f8c']], peak: ['#8a97e0', '#343f86', '#fff1c4'], water: ['#3f62b8', '#1c2f78', '#14235e'], glow: '190,200,255' },
  salient: { base: '#571f3f', hills: ['#6a294a', '#7f3555', '#97435f'], terrace: ['#c2606a', '#e58a78'], side: '#401530', road: ['#b87650', '#f7dcb6', '#feedd2'], trees: [['#ffc45c', '#e08f2c'], ['#ff7d6b', '#c9414a'], ['#8f5aa0', '#5f3577'], ['#ffb0a8', '#dc7480']], peak: ['#f29a86', '#8a3a58', '#fff0d6'], water: ['#c56b86', '#6b2a58', '#4e1c44'], glow: '255,190,130' },
};
function paintMap(c, m) {
  const L = LOOK[m.id], r = rngOf(m.id.length * 13 + 7), z = c.getTransform().a, lift = (b, y, a) => { c.shadowColor = `rgba(4,14,30,${a})`; c.shadowBlur = b * z; c.shadowOffsetX = y * .7 * z; c.shadowOffsetY = y * z; }, flat = () => { c.shadowColor = 'transparent'; };
  c.fillStyle = L.base; c.fillRect(0, 0, W, H);
  // every layer of land is a sheet of card: shadow, cut side, lit edge, then its face
  const shape = (x, y, rad, sq, seed) => { const q = rngOf(seed), n = 12, p = [], h = new Path2D(); for (let i = 0; i < n; i++) { const a = i / n * TAU, k = rad * (.78 + q() * .4); p.push([x + Math.cos(a) * k, y + Math.sin(a) * k * sq]); } for (let i = 0; i <= n; i++) { const a = p[i % n], b = p[(i + 1) % n], X = (a[0] + b[0]) / 2, Y = (a[1] + b[1]) / 2; i ? h.quadraticCurveTo(a[0], a[1], X, Y) : h.moveTo(X, Y); } h.closePath(); return h; };
  const at = (dx, dy, f) => { c.save(); c.translate(dx, dy); f(); c.restore(); }, fill = (h, col) => { c.fillStyle = col; c.fill(h); };
  const sheet = (x, y, rad, sq, seed, col, t = 3) => { const h = shape(x, y, rad, sq, seed); lift(14, 6, .42); at(0, t, () => fill(h, L.side)); flat(); at(-.7, -1, () => fill(h, 'rgba(255,255,255,.22)')); fill(h, col); };
  sheet(470, 290, 640, .62, 3, L.hills[0]);
  [[40, 500, 230], [330, 40, 260], [850, 50, 240], [560, 430, 290], [950, 530, 210]].forEach((b, i) => sheet(b[0], b[1], b[2], .68, 20 + i, L.hills[1]));
  [[20, 520, 140], [310, 10, 165], [880, 20, 150], [570, 450, 180], [960, 550, 130]].forEach((b, i) => sheet(b[0], b[1], b[2], .66, 40 + i, L.hills[2]));
  const line = (pts, w, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); }, all = (w, col) => m.paths.forEach(p => line(p.pts, w, col));
  const step = (w, side, col, t, b, y, a) => { lift(b, y, a); at(0, t, () => all(w, side)); flat(); at(-.6, -1, () => all(w, 'rgba(255,255,255,.35)')); all(w, col); };
  const mix = L.terrace; step(122, L.side, mix[0], 4, 12, 5, .4); step(90, mix[0], mix[1], 3, 9, 4, .3);
  const river = m.river && curve(m.river).pts; if (river) { lift(10, 4, .4); line(river, 100, mix[1]); flat(); line(river, 86, L.water[2]); at(2, 5, () => line(river, 74, L.water[1])); at(2, 6, () => line(river, 46, L.water[0])); c.setLineDash([20, 34]); at(-10, 0, () => line(river, 2.4, 'rgba(255,255,255,.5)')); c.setLineDash([16, 48]); at(14, 0, () => line(river, 2, 'rgba(255,255,255,.35)')); c.setLineDash([]); }
  step(60, L.road[0], L.road[1], 3.5, 8, 4, .45); all(44, L.road[2]);
  c.setLineDash([10, 12]); all(1.8, 'rgba(178,120,70,.5)'); c.setLineDash([]);
  if (river) for (const p of m.paths) { const on = p.pts.filter(q => river.some(v => Math.hypot(v.x - q.x, v.y - q.y) < 46)); if (on.length < 2) continue; const a = on[0], b = on[on.length - 1], g = Math.atan2(b.y - a.y, b.x - a.x), n = Math.hypot(b.x - a.x, b.y - a.y) + 26; c.save(); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2); c.rotate(g); lift(12, 8, .55); P(c, [-n / 2, -31, n / 2, -31, n / 2, 35, -n / 2, 35], '#8a4a35'); flat(); P(c, [-n / 2, -31, n / 2, -31, n / 2, 31, -n / 2, 31], '#c9804f'); for (let x = -n / 2, i = 0; x < n / 2 - 3; x += 12, i++) P(c, [x + .8, -27, x + 11.2, -27, x + 11.2, 27, x + .8, 27], i % 2 ? '#f0b57c' : '#e8a56a'); for (const q of [-31, 31]) { S(c, -n / 2, q + 2, n / 2, q + 2, 6, '#8a4a35'); S(c, -n / 2, q, n / 2, q, 6, '#f4614a'); } c.restore(); }
  const road = m.paths.flatMap(p => p.pts), hq = m.hq, wet = q => river && river.some(v => Math.hypot(v.x - q[0], v.y - q[1]) < 66);
  const free = (x, y, d) => road.every(p => Math.hypot(p.x - x, p.y - y) > d) && m.pads.every(p => Math.hypot(p[0] - x, p[1] - 14 - y) > Math.max(48, d - 12)) && Math.hypot(x - hq[0], y - hq[1] + 40) > 104 && !wet([x, y]);
  // ponds, folded peaks and a few signs of the war, each where there is room
  const things = [], put = (n, room, gap, f, lo = 20) => { for (let i = 0, k = 0; i < 900 && k < n; i++) { const x = 20 + r() * (W - 40), y = lo + r() * (H - lo - 12); if (free(x, y, room) && things.every(t => Math.hypot(t.x - x, t.y - y) > gap + t.g)) { things.push({ x, y, g: gap * .5, f, k: r(), s: .8 + r() * .45 }); k++; } } };
  put(2, 82, 90, null); for (const t of things) { [[58, mix[0]], [50, L.water[2]], [40, L.water[1]], [26, L.water[0]]].forEach(([k, col], i) => { const h = shape(t.x + (i > 1 ? 2 : 0), t.y + (i > 1 ? 3 : 0), k, .52, 77); if (!i) lift(8, 3, .35); fill(h, col); flat(); }); c.lineCap = 'round'; for (const [a, b] of [[-12, -3], [10, 6]]) { c.beginPath(); c.moveTo(t.x + a - 9, t.y + b); c.quadraticCurveTo(t.x + a, t.y + b - 4, t.x + a + 9, t.y + b); c.lineWidth = 1.8; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); } t.g = 40; }
  put(4, 74, 62, (t) => paintPeak(c, t.x, t.y + 14, t.s, L.peak), 60); put(2, 58, 80, t => paintRuin(c, t.x, t.y)); put(2, 56, 80, t => paintTrench(c, t.x, t.y));
  // trees stand in groves, mostly one color each
  const groves = []; for (let i = 0; i < 500 && groves.length < 20; i++) { const x = r() * W, y = r() * H; if (free(x, y, 46) && groves.every(q => Math.hypot(q[0] - x, q[1] - y) > 78)) groves.push([x, y, Math.floor(r() * 4)]); }
  let trees = 0; for (const [gx, gy, hue] of groves) for (let i = 0, n = 0; i < 26 && n < 6; i++) { const a = r() * TAU, d = 10 + r() * 48, x = gx + Math.cos(a) * d, y = gy + Math.sin(a) * d * .75; if (y < 12 || y > H + 6 || !free(x, y, 47) || !things.every(t => Math.hypot(t.x - x, t.y - y) > (t.f === null ? 48 : t.g > 25 ? 34 : 17))) continue; n++; trees++; const q = r() < .78 ? hue : Math.floor(r() * 4), kk = r(); things.push({ x, y, g: 0, k: kk, s: .7 + r() * .6, f: t => paintTree(c, t.x, t.y, t.s, t.k, L.trees[q]) }); }
  things.filter(t => t.f).sort((a, b) => a.y - b.y).forEach(t => t.f(t));
  m.pads.forEach((p, i) => paintGround(c, p[0], p[1], m.ground[i]));
  // paper fibers, then light from the upper left
  for (let i = 0; i < 7000; i++) { c.fillStyle = r() > .5 ? 'rgba(255,255,255,.055)' : 'rgba(0,10,30,.06)'; c.fillRect(r() * W, r() * H, 1 + r() * 2.4, .8); }
  const sun = c.createRadialGradient(W * .2, -40, 20, W * .2, -40, W * .75); sun.addColorStop(0, `rgba(${L.glow},.34)`); sun.addColorStop(1, `rgba(${L.glow},0)`); c.fillStyle = sun; c.fillRect(0, 0, W, H);
  const v = c.createRadialGradient(W * .45, H * .4, H * .5, W / 2, H / 2, W * .68); v.addColorStop(0, 'rgba(6,12,34,0)'); v.addColorStop(1, 'rgba(6,12,34,.42)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
}
function paintTree(c, x, y, s, k, q) {
  c.save(); c.translate(x, y); c.scale(s, s); P(c, [-10, 3, 12, 3, 38, 15, 8, 13], SH); P(c, [-2.6, 6, 0, 7, 0, -8, -2.6, -8], '#8a5640'); P(c, [2.6, 6, 0, 7, 0, -8, 2.6, -8], '#5f3630');
  if (k > .84) { O(c, 0, -19, 14, 16, q[1]); c.beginPath(); c.ellipse(0, -19, 14, 16, 0, Math.PI / 2, Math.PI * 1.5); c.fillStyle = q[0]; c.fill(); P(c, [0, -35, -6, -20, 0, -3], 'rgba(255,255,255,.25)'); }
  else for (let i = 0; i < 3; i++) { const w = 17 - i * 3.8, b = -3 - i * 10; P(c, [-w, b, 0, b + 4.5, 0, b - 18], q[0]); P(c, [w, b, 0, b + 4.5, 0, b - 18], q[1]); P(c, [-w, b, -w * .45, b + 2.4, 0, b - 18], 'rgba(255,255,255,.28)'); P(c, [-w, b, 0, b + 4.5, w, b, 0, b + 7], 'rgba(30,10,30,.22)'); }
  c.restore();
}
function paintPeak(c, x, y, s, q) { // a folded mountain: lit face, shaded face, paper snow
  c.save(); c.translate(x, y); c.scale(s, s); P(c, [-34, 4, 34, 6, 84, 26, 0, 24], SH);
  const one = (x, w, h) => { P(c, [x - w, 0, x - w * .1, 9, x, -h], q[0]); P(c, [x + w, 1, x - w * .1, 9, x, -h], q[1]); P(c, [x - w, 0, x - w * .52, 4.6, x, -h], 'rgba(255,255,255,.2)'); P(c, [x + w, 1, x + w * .42, 5.4, x, -h], 'rgba(10,10,40,.14)'); const k = .36; P(c, [x, -h, x - w * k, -h * (1 - k), x - w * .2, -h * .72, x - w * .12, -h * .58, x - w * .04, -h * .7], q[2]); P(c, [x, -h, x - w * .04, -h * .7, x + w * .14, -h * .62, x + w * .2, -h * .73, x + w * k, -h * (1 - k)], 'rgba(255,255,255,.55)'); };
  one(19, 25, 40); one(-9, 33, 62); c.restore();
}
function paintRuin(c, x, y) { c.save(); c.translate(x, y); P(c, [-26, 4, 28, 4, 44, 16, -8, 16], SH); P(c, [-28, 4, -28, -24, -20, -33, -13, -25, -5, -28, -2, -14, 4, 8], '#f3e3c4'); P(c, [4, 8, -2, -14, 10, -18, 14, -36, 24, -30, 30, -12, 30, 2], '#c7a67e'); P(c, [-22, -6, -22, -17, -14, -16, -14, -5], '#5a4038'); P(c, [15, -8, 15, -21, 23, -20, 23, -8], '#43302c'); P(c, [-10, 9, -4, 1, 4, 3, 10, 10], '#d9bc94'); c.restore(); }
function paintTrench(c, x, y) { c.save(); c.translate(x, y); const z = [-34, 0, -18, -9, -4, 3, 12, -8, 30, 0]; for (const [w, col, o] of [[17, 'rgba(20,16,24,.35)', 3], [15, '#8f6a45', 0], [8, '#3d2a24', 1]]) { c.beginPath(); for (let i = 0; i < z.length; i += 2) i ? c.lineTo(z[i], z[i + 1] + o) : c.moveTo(z[i], z[i + 1] + o); c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); } for (let i = 0; i < 6; i++) O(c, -28 + i * 11, -13 + (i % 2) * 4, 5.5, 3.6, i % 2 ? '#e8d3a6' : '#d2b884'); c.restore(); }
const grounds = new Map();
function ground(px, map) { const k = map + '.' + px; let v = grounds.get(k); if (!v) { if (px > 400) for (const o of grounds.keys()) if (grounds.get(o).width > 400) grounds.delete(o); v = document.createElement('canvas'); v.width = px; v.height = Math.round(px * H / W); const c = v.getContext('2d'); c.scale(px / W, px / W); paintMap(c, MAPS[map]); grounds.set(k, v); } return v; }

// ---------- headquarters, with its health on it ----------
function hqShape(c) {
  const wall = (x, y, w, h, roof) => { P(c, [x - w, y, x, y + 6, x, y - h, x - w, y - h - 4], '#fff5e0'); P(c, [x + w, y, x, y + 6, x, y - h, x + w, y - h - 4], '#dfb98f'); P(c, [x - w, y - 5, x, y + 1, x, y - 4, x - w, y - 10], '#f7b9a0'); P(c, [x + w, y - 5, x, y + 1, x, y - 4, x + w, y - 10], '#cf8a72'); P(c, [x - w - 7, y - h, x, y - h + 6, x, y - h - roof], '#ff7259'); P(c, [x + w + 7, y - h, x, y - h + 6, x, y - h - roof], '#c03a34'); P(c, [x - w - 7, y - h, x - w * .5, y - h + 3, x, y - h - roof], 'rgba(255,255,255,.22)'); P(c, [x - w * .66, y - h + 14, x - w * .3, y - h + 16, x - w * .3, y - h + 27, x - w * .66, y - h + 25], '#27566a'); P(c, [x + w * .66, y - h + 14, x + w * .3, y - h + 16, x + w * .3, y - h + 27, x + w * .66, y - h + 25], '#1c4254'); };
  P(c, [-54, 6, 0, 20, 0, 12, -48, 0], '#f0d3a4'); P(c, [54, 6, 0, 20, 0, 12, 48, 0], '#b98a5a'); P(c, [-48, 0, 0, 12, 48, 0, 0, -12], '#fbe6c0');
  wall(0, -6, 17, 78, 34); wall(-29, 0, 15, 44, 28); wall(29, 0, 15, 44, 28); wall(0, 6, 20, 40, 22);
  P(c, [-9, 9, 0, 12, 0, -16, -6, -13, -9, -6], '#5b3140'); P(c, [9, 9, 0, 12, 0, -16, 6, -13, 9, -6], '#3d1d2b'); S(c, 0, -117, 0, -136, 2.2, '#5b3140');
  for (let i = 0; i < 4; i++) for (const q of [-1, 1]) O(c, q * (47 - i * 9), 6 + i * 2.6, 6.6, 4.4, (i + (q > 0)) % 2 ? '#f0dcb0' : '#d8be88');
}
function drawHQ(c, m, lives, t, hit) {
  const [x, y] = m.hq; c.save(); c.translate(x + (hit ? Math.sin(t * 70) * 3 : 0), y); c.scale(.94, .94); P(c, [-46, 8, 46, 10, 98, 34, -4, 34], SH); sprite(c, 'hq', [-60, -142, 122, 168], hqShape);
  const f = Math.sin(t * 3) * 3; P(c, [1, -136, 15, -132 + f * .5, 15, -121 + f * .5, 1, -123], '#ffd66e'); P(c, [15, -132 + f * .5, 29, -135 + f, 24, -128 + f, 29, -120 + f, 15, -121 + f * .5], '#eda92f'); c.restore();
}
function health(c, x, y, w, k, label) { // the big bar: headquarters and bosses
  k = Math.max(0, k); c.fillStyle = 'rgba(4,20,30,.35)'; c.beginPath(); c.roundRect(x - w / 2 - 1, y + 1, w + 6, 23, 11); c.fill(); c.fillStyle = '#fff5e0'; c.beginPath(); c.roundRect(x - w / 2 - 4, y - 4, w + 8, 23, 11); c.fill(); c.fillStyle = '#5a3040'; c.beginPath(); c.roundRect(x - w / 2, y, w, 15, 7); c.fill();
  if (k) { c.fillStyle = k > .6 ? '#3fae62' : k > .3 ? '#f09a24' : '#e8402c'; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(12, w * k), 15, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.roundRect(x - w / 2 + 3, y + 2, Math.max(6, w * k - 6), 4, 2); c.fill(); }
  c.font = '800 13px Grandstander, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(43,20,32,.75)'; c.lineJoin = 'round'; c.strokeText(label, x, y + 12.5); c.fillStyle = '#fff'; c.fillText(label, x, y + 12.5);
}
function bar(c, x, y, w, k, good) { k = Math.max(0, k); c.fillStyle = '#10313a'; c.beginPath(); c.roundRect(x - w / 2 - 1.5, y - 1.5, w + 3, 7.5, 3.5); c.fill(); if (!k) return; c.fillStyle = good ? '#6cc4ff' : k > .6 ? '#6fdc7a' : k > .3 ? '#ffc04a' : '#ff5a48'; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(3, w * k), 4.5, 2.2); c.fill(); }

// ---------- people ----------
function man(c, o) {
  const w = o.step || 0; P(c, [-6, 0, -1, 1, -2 - w, 7, -7 - w, 7], '#4a3530'); P(c, [6, 0, 1, 1, 3 + w, 7, 8 + w, 7], '#38282a');
  if (o.cape) P(c, [-6, -12, -13, 2, -4, 1], o.cape);
  P(c, [-9, 2, 0, 5, 0, -14, -6, -13], o.a[0]); P(c, [9, 2, 0, 5, 0, -14, 6, -13], o.a[1]); P(c, [-8, -3, 0, -1, 0, -4, -8, -6], '#5b3a28'); P(c, [8, -3, 0, -1, 0, -4, 8, -6], '#43291f');
  if (o.plate) { P(c, [-8, -13, 0, -11, 0, 0, -7, -2], '#e3eaee'); P(c, [8, -13, 0, -11, 0, 0, 7, -2], '#9caab4'); }
  O(c, 0, -18, 5.4, 5.4, o.mask ? '#8d8a5c' : '#ffdfba'); if (o.mask) { O(c, 2.6, -18.5, 2, 2, '#e8f4f4'); P(c, [1, -15, 6, -15, 5, -10, 2, -10], '#5f5c3c'); } else O(c, 2.8, -17.5, 1, 1.4, INK);
  const [h, k] = o.hat;
  if (o.top === 'spike') { P(c, [-7, -19, 0, -18, 0, -27, -5, -25], h); P(c, [8, -19, 0, -18, 0, -27, 5, -25], k); P(c, [-2, -26, 2, -26, 0, -34], '#ffc94d'); }
  else if (o.top === 'cap') { P(c, [-7, -20, 0, -19, 0, -26, -8, -27], h); P(c, [7, -20, 0, -19, 0, -26, 9, -28], k); P(c, [0, -19, 11, -18, 7, -21], INK); }
  else { P(c, [-10, -19, 0, -17, 0, -27, -6, -25], h); P(c, [10, -19, 0, -17, 0, -27, 6, -25], k); }
  c.save(); c.translate(5, -7); c.rotate(o.gun || 0);
  if (o.prop === 'nade') { S(c, 0, 0, 7, -8, 2.6, '#a8743f'); O(c, 8, -10, 3.4, 4, '#4a5a4a'); } else if (o.prop === 'spade') { S(c, -4, 4, 9, -9, 2.4, '#a8743f'); P(c, [7, -8, 11, -16, 16, -11, 11, -6], '#aab6bd'); } else if (o.prop === 'baton') { S(c, 0, 0, 9, -11, 2.2, '#5b3a28'); O(c, 10, -12, 2.2, 2.2, '#ffc94d'); } else if (o.prop === 'flag') { S(c, 0, 2, 5, -24, 2, '#5b3a28'); P(c, [5, -24, 19, -21, 4, -13], '#e8402c'); } else if (o.prop !== 'none') { S(c, -6, 3, 9, -2, 3, '#a8743f'); S(c, 7, -1.4, 18, -5, 1.8, '#56616b'); }
  c.restore();
  if (o.cross) { P(c, [-7, -11, 6, -11, 6, 0, -7, 0], '#fff'); P(c, [-2.4, -10.5, 1.6, -10.5, 1.6, -.5, -2.4, -.5], '#e8402c'); P(c, [-6, -7.5, 5, -7.5, 5, -3.6, -6, -3.6], '#e8402c'); }
}
const SLATE = ['#a77bc9', '#6f3f96'];
function foeShape(c, type, fr) {
  const a = fr * TAU / 6, st = Math.sin(a) * 3, hop = -Math.abs(Math.sin(a)) * 3;
  const wheel = (x, y, r) => { O(c, x, y, r, r, '#3a2c30'); O(c, x, y, r * .5, r * .5, '#d8b48a'); c.save(); c.translate(x, y); c.rotate(a); S(c, -r * .8, 0, r * .8, 0, 1.4, '#8a6a50'); c.restore(); };
  if (type === 'plane') { c.rotate(.1); P(c, [-28, -5, 14, -9, 20, -3, -4, 0], '#e8573f'); P(c, [-28, -5, 20, -3, 14, 4, -18, 1], '#a83226'); P(c, [-28, -5, -30, -16, -22, -14, -18, -6], '#ffc94d'); O(c, 0, -9, 4, 4, '#ffdfba'); P(c, [-5, -9, 5, -9, 3, -15, -3, -15], '#5b3a28'); S(c, -7, -21, -5, 5, 1.6, '#fff1d8'); S(c, 9, -21, 9, 5, 1.6, '#fff1d8'); P(c, [-14, -21, 16, -25, 18, -20, -11, -16], '#ff8064'); P(c, [-12, 3, 14, 1, 18, 6, -8, 9], '#c94432'); P(c, [19, -3 - 13 * Math.cos(a), 22, -3 - 13 * Math.cos(a), 22, -3 + 13 * Math.cos(a), 19, -3 + 13 * Math.cos(a)], '#d8b48a'); return; }
  if (type === 'bomber') { P(c, [-40, -6, 20, -12, 30, -4, -6, 2], '#7d8fa8'); P(c, [-40, -6, 30, -4, 22, 6, -26, 3], '#4f607a'); P(c, [-40, -6, -45, -24, -32, -20, -26, -7], '#ffc94d'); for (const y of [-32, 6]) { P(c, [-20, y, 22, y - 6, 26, y + 1, -15, y + 7], y < 0 ? '#a7b6ca' : '#66788f'); } S(c, -10, -27, -9, 9, 1.8, '#fff1d8'); S(c, 14, -30, 14, 7, 1.8, '#fff1d8'); O(c, 2, -12, 4.4, 4.4, '#ffdfba'); P(c, [-3, -13, 7, -13, 5, -18, -1, -18], '#5b3a28'); for (const x of [-4, 6]) P(c, [x - 3, 14, x + 3, 14, x + 2, 22, x - 2, 22], INK); P(c, [29, -4 - 15 * Math.cos(a), 32, -4 - 15 * Math.cos(a), 32, -4 + 15 * Math.cos(a), 29, -4 + 15 * Math.cos(a)], '#d8b48a'); return; }
  if (type === 'airship') { P(c, [-64, -12, -44, -30, 0, -36, 44, -30, 66, -12], '#ffd98a'); P(c, [-64, -12, 66, -12, 44, 5, 0, 11, -44, 5], '#cf8f3a'); for (const x of [-30, 0, 30]) P(c, [x, -35 + Math.abs(x) * .1, x + 13, -34 + Math.abs(x) * .12, x + 14, -12, x, -12], '#ffeab8'); P(c, [-50, -20, -76, -38, -70, -14], '#e8573f'); P(c, [-50, -4, -76, 12, -70, -10], '#a83226'); P(c, [-16, 12, 24, 11, 18, 24, -10, 24], '#6b4630'); for (const x of [-6, 4, 14]) P(c, [x, 14, x + 6, 14, x + 6, 19, x, 19], '#ffeab8'); return; }
  if (type === 'cavalry') { const j = Math.sin(a) * 5; for (const [x, k] of [[-14, 1], [-9, -1], [7, -1], [12, 1]]) P(c, [x - 2, 0, x + 3, 0, x + k * j + 2, 11, x + k * j - 1, 11], '#5b3326'); P(c, [-19, -10, 12, -13, 14, 2, -15, 3], '#b5703f'); P(c, [-19, -10, -4, -4, 14, 2, -15, 3], '#8a4d2a'); P(c, [8, -12, 17, -27, 27, -20, 24, -15, 16, -14, 13, -3], '#b5703f'); P(c, [8, -12, 17, -27, 12, -28, 4, -13], '#4a2a20'); P(c, [-19, -10, -27, -4, -24, 4, -16, -4], '#4a2a20'); O(c, 21, -20, 1.2, 1.2, INK); c.save(); c.translate(-2, -12); c.scale(.9, .9); man(c, { a: SLATE, hat: ['#a898d2', '#6a5a98'], top: 'spike', prop: 'none' }); S(c, 4, -8, 24, -20, 2.4, '#e3eaee'); c.restore(); return; }
  if (type === 'biker') { wheel(-12, 3, 7.5); wheel(13, 3, 7.5); P(c, [-14, -3, 0, -10, 13, -6, 5, 3, -7, 3], '#ffb52e'); P(c, [-7, 3, 5, 3, 13, -6, 0, -4], '#c97f12'); S(c, 12, 2, 8, -14, 2.2, '#56616b'); c.save(); c.translate(-3, -9); c.rotate(.25); man(c, { a: ['#c98a5a', '#94592f'], hat: ['#7a5038', '#573626'], prop: 'none' }); c.restore(); return; }
  if (type === 'truck') { P(c, [-26, 2, -26, -8, 24, -8, 24, 2], '#4f5c3f'); P(c, [-27, -7, -23, -30, 4, -31, 6, -7], '#cfc08c'); P(c, [-27, -7, -10, -10, 6, -7, 4, -31, -10, -26], '#a89660'); P(c, [6, -6, 6, -22, 16, -22, 19, -12, 27, -10, 27, 0, 6, 1], '#7d8a5c'); P(c, [9, -12, 9, -19, 14, -19, 16, -12], '#d8f0f0'); O(c, 26, -5, 2.2, 2.6, '#ffe08a'); wheel(-16, 4, 7.5); wheel(17, 4, 7.5); return; }
  if (type === 'car') { P(c, [-23, 3, -22, -12, -12, -20, 7, -20, 13, -10, 25, -7, 25, 3], '#93a4b8'); P(c, [-23, 3, -22, -5, 25, -4, 25, 3], '#5d6f86'); P(c, [-9, -19, -7, -30, 6, -30, 8, -19], '#b6c4d4'); P(c, [0, -19, 0, -30, 6, -30, 8, -19], '#76889e'); S(c, 5, -25, 20, -26, 3.4, '#3a2c30'); P(c, [1, -11, 9, -11, 8, -15, 1, -15], INK); wheel(-13, 4, 7.5); wheel(15, 4, 7.5); return; }
  if (type === 'tank' || type === 'landship') {
    const L2 = type === 'landship', A = L2 ? ['#d98a5a', '#a8583a', '#f0ae7c'] : ['#a9b39a', '#717c64', '#c8d0b8']; if (L2) c.scale(1.55, 1.55);
    P(c, [-31, 6, -33, -6, -19, -21, 21, -21, 34, -9, 28, 7, 19, 11, -22, 11], '#3a2c30'); for (let i = 0; i < 9; i++) { const x = -27 + (i * 6.4 + fr * 1.07) % 55; P(c, [x, 6, x + 3.4, 6, x + 3.4, 10, x, 10], '#93765c'); P(c, [-x, -20.5, -x + 3.4, -20.5, -x + 3.4, -17.5, -x, -17.5], '#93765c'); }
    P(c, [-24, 3, -26, -5, -15, -16, 17, -16, 27, -7, 22, 4], A[0]); P(c, [-24, 3, -26, -5, 27, -7, 22, 4], A[1]); P(c, [-9, -16, -7, -31, 9, -31, 12, -16], A[2]); P(c, [1, -16, 1, -31, 9, -31, 12, -16], A[1]); P(c, [-4, -23, 5, -23, 5, -27, -4, -27], INK); P(c, [0, -13, 13, -13, 13, -1, 0, -1], A[1]); S(c, 11, -7, 35, -8, 5, '#3a2c30'); if (L2) { S(c, 9, -26, 29, -28, 4, '#3a2c30'); P(c, [-21, -16, -20, -38, -13, -38, -12, -16], '#6b4630'); O(c, -17, -44, 6, 4.5, '#b8aaa2'); } return;
  }
  if (type === 'train') { for (const [x, k] of [[-62, 0], [-24, 1]]) { P(c, [x - 17, 2, x - 17, -22, x + 17, -22, x + 17, 2], k ? '#8f9aa6' : '#7d8a5c'); P(c, [x - 17, 2, x - 17, -8, x + 17, -8, x + 17, 2], k ? '#5d6874' : '#566340'); P(c, [x - 8, -22, x - 5, -33, x + 7, -33, x + 9, -22], '#b6c4d4'); S(c, x + 5, -28, x + 20, -30, 4, '#3a2c30'); wheel(x - 9, 4, 6); wheel(x + 9, 4, 6); } P(c, [-4, 2, -4, -24, 12, -32, 12, 2], '#c94432'); P(c, [12, 2, 12, -20, 42, -20, 48, 4], '#e8573f'); P(c, [12, 2, 12, -9, 45, -9, 48, 4], '#a83226'); P(c, [28, -20, 26, -36, 38, -36, 36, -20], '#3a2c30'); P(c, [0, -14, 0, -23, 8, -26, 8, -14], '#ffe08a'); O(c, 46, -12, 3.4, 4, '#ffe08a'); wheel(4, 4, 8); wheel(20, 5, 6); wheel(34, 5, 6); return; }
  c.translate(0, hop);
  const o = { infantry: { a: SLATE, hat: ['#a898d2', '#6a5a98'], top: 'spike' }, runner: { a: ['#ff8a5a', '#cf5230'], hat: ['#7a4030', '#5a2c22'], gun: -.6, cape: '#ffc94d' }, plate: { a: ['#7d8fa8', '#52647e'], hat: ['#e3eaee', '#9caab4'], plate: 1 }, medic: { a: ['#fff', '#dcd2c2'], hat: ['#fff', '#cfc4b2'], cross: 1, prop: 'none' }, grenadier: { a: ['#8f9a4a', '#656f2e'], hat: ['#70783a', '#4d5426'], prop: 'nade' }, officer: { a: ['#d8415a', '#9c2440'], hat: ['#3f3050', '#2a1f38'], top: 'cap', prop: 'flag', cape: '#3f3050' }, sapper: { a: ['#c9a05a', '#94703a'], hat: ['#8a6a40', '#624a2c'], mask: 1, prop: 'spade' }, unit: {} }[type];
  if (type === 'plate') c.scale(1.2, 1.2); if (type === 'runner') c.rotate(.14); man(c, { ...o, step: st });
}
const BOX = { bomber: [-54, -46, 96, 78], airship: [-84, -48, 160, 82], landship: [-62, -86, 126, 110], train: [-88, -46, 146, 64] };
function drawFoe(c, f, t, icon) {
  const F = FOES[f.type], face = Math.cos(f.a) < -.15 ? -1 : 1, moving = !f.held && !(f.stun > 0), fr = icon ? 1 : ((t * F.sp * (F.fly ? .5 : .15) + f.id * 2) % 6 | 0);
  if (f.under) { c.save(); c.translate(f.x, f.y); P(c, [-13, 5, -5, -7, 2, -3, 7, -9, 14, 5], '#8f6a45'); P(c, [2, 5, 2, -3, 7, -9, 14, 5], '#6b4a30'); O(c, -15 + Math.sin(t * 9) * 2, 3, 3, 2, '#a8805a'); c.restore(); return; }
  if (!icon) O(c, f.x + (F.fly ? 12 : 3), f.y + (F.fly ? (F.boss ? 74 : 46) : 8), F.r * 1.05, F.r * .36, SH);
  c.save(); c.translate(f.x, f.y + (F.fly ? Math.sin(t * 2 + f.id) * 2.5 : f.held ? Math.sin(t * 14) : 0)); c.scale(face, 1); sprite(c, 'f' + f.type + (moving || icon ? fr : 1), BOX[f.type] || [-36, -46, 72, 66], k => foeShape(k, f.type, fr), f.flash > .03); c.restore();
  if (icon) return;
  if (f.burnT > 0) for (const s of [-5, 5]) { const k = Math.sin(t * 16 + f.id + s) * 2; P(c, [f.x + s - 5, f.y + 3, f.x + s + 5, f.y + 3, f.x + s + k, f.y - 13], s > 0 ? '#ffc94d' : '#f4614a'); }
  if (f.slowed) { c.strokeStyle = '#a8dcff'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(f.x, f.y + 7, F.r + 3, 6, 0, 0, TAU); c.stroke(); }
  if (f.fast) for (const s of [-1, 1]) S(c, f.x - 17 * face, f.y - 8 + s * 5, f.x - 26 * face, f.y - 8 + s * 5, 2.4, '#ffe08a');
  if (f.stun > 0) for (let i = 0; i < 3; i++) O(c, f.x + Math.cos(t * 5 + i * 2.1) * 11, f.y - 38 + Math.sin(t * 5 + i * 2.1) * 4, 2.6, 2.6, '#ffe08a');
  if (!F.boss) bar(c, f.x, f.y - (F.wheels ? 44 : F.fly ? (f.type === 'bomber' ? 50 : 40) : f.type === 'cavalry' ? 58 : 44), 20 + F.r * .8, f.hp / f.max);
}
function drawUnit(c, u, t) {
  if (u.dead > 0) return; const tw = u.tower, v = tw && tw.lv === 4, kind = u.temp != null ? 'help' : v ? (tw.br ? 'raid' : 'vet') : 'reg', fr = u.walk ? (t * 9 + u.id) % 6 | 0 : 0, up = u.foe && u.sw > .55;
  O(c, u.x + 2, u.y + 7, 9, 3.4, SH); c.save(); c.translate(u.x, u.y - (u.walk ? Math.abs(Math.sin(fr * TAU / 6)) * 2.5 : 0)); c.scale(u.face || 1, 1);
  sprite(c, 'u' + kind + fr + (up ? 'a' : ''), [-36, -46, 72, 66], k => man(k, { a: { help: ['#ffd06a', '#d8952b'], raid: ['#4d7a8a', '#2f5565'], vet: ['#8aa04a', '#5f7430'], reg: ['#8aa04a', '#5f7430'] }[kind], hat: { help: ['#e8b84a', '#b5852a'], raid: ['#2f4a55', '#1f343d'], vet: ['#6f8238', '#4e5d26'], reg: ['#6f8238', '#4e5d26'] }[kind], plate: kind === 'vet', step: Math.sin(fr * TAU / 6) * 3, gun: up ? .5 : -.1 }), u.hit > 0); c.restore();
  bar(c, u.x, u.y - 40, 22, u.hp / u.max, true);
}

// ---------- towers ----------
const bag = (c, x, y, i) => { O(c, x, y, 7.4, 5, i % 2 ? '#f0dcb0' : '#d8be88'); P(c, [x - 6, y + 2, x + 6, y + 2, x + 4, y + 4.6, x - 4, y + 4.6], 'rgba(90,55,30,.25)'); };
const bagRing = (c, a0, a1, n) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); bag(c, Math.cos(a) * 21, 5 + Math.sin(a) * 10, i); } };
const crew = (c, x, y) => { P(c, [x - 7, y + 10, x, y + 12, x, y + 2, x - 5, y + 2], '#8aa04a'); P(c, [x + 7, y + 10, x, y + 12, x, y + 2, x + 5, y + 2], '#5f7430'); O(c, x, y, 5, 5, '#ffdfba'); P(c, [x - 10, y - 1, x, y + 1, x, y - 9, x - 6, y - 7], '#8aa04a'); P(c, [x + 10, y - 1, x, y + 1, x, y - 9, x + 6, y - 7], '#5f7430'); };
const tube = (c, x, X, w, a, b) => { P(c, [x, -w, X, -w * .85, X, 0, x, 0], a); P(c, [x, w, X, w * .85, X, 0, x, 0], b); };
const AIM = { mg: [0, -8], gun: [0, -8], sniper: [0, -48], flak: [0, -6], flame: [0, -5] };
function baseShape(c, kind, lv, br) {
  const top = lv === 4; O(c, 0, 8, 27, 13, '#b98a5a'); O(c, 0, 6, 26, 12, top ? '#ffd15e' : '#f3d9ae');
  if (kind === 'mg') { bagRing(c, Math.PI, TAU, 6); crew(c, 0, -12); }
  else if (kind === 'gun') { for (const s of [-15, 15]) { O(c, s, 7, 10, 11, '#6b4630'); O(c, s, 7, 6.6, 7.4, '#d8a56a'); S(c, s, -2, s, 16, 1.8, '#6b4630'); S(c, s - 9, 7, s + 9, 7, 1.8, '#6b4630'); O(c, s, 7, 2.6, 2.6, '#3a2c30'); } P(c, [-13, 4, 0, 8, 0, -6, -13, -8], '#8aa04a'); P(c, [13, 4, 0, 8, 0, -6, 13, -8], '#5f7430'); }
  else if (kind === 'sniper') { const h = 42; for (const s of [-1, 1]) P(c, [s * 18, 12, s * 13, 12, s * 7, -h + 6, s * 11, -h + 6], s < 0 ? '#c98f56' : '#94613a'); S(c, -15, 6, 10, -14, 3, '#c98f56'); S(c, 15, 6, -10, -14, 3, '#94613a'); S(c, -11, -16, 9, -30, 2.6, '#c98f56'); P(c, [-20, -h + 8, 0, -h + 12, 0, -h - 2, -20, -h - 5], '#e8b578'); P(c, [20, -h + 8, 0, -h + 12, 0, -h - 2, 20, -h - 5], '#b07a48'); crew(c, 0, -h - 11); if (top && !br) crew(c, -12, -h - 10); }
  else if (kind === 'flak') { P(c, [-20, 12, 0, 17, 0, -4, -13, -8], '#6fa6de'); P(c, [20, 12, 0, 17, 0, -4, 13, -8], '#2b6cb0'); if (top && br) { P(c, [-19, 8, 0, 12, 0, 8, -18, 4], '#ffd15e'); P(c, [19, 8, 0, 12, 0, 8, 18, 4], '#d8952b'); } crew(c, -17, -5); }
  else if (kind === 'flame') { bagRing(c, Math.PI, TAU, 6); for (const s of [-1, 1]) { P(c, [s * 11 - 5, 2, s * 11, 4, s * 11, -24, s * 11 - 5, -20], '#f4614a'); P(c, [s * 11 + 5, 2, s * 11, 4, s * 11, -24, s * 11 + 5, -20], '#b23428'); P(c, [s * 11 - 5, -8, s * 11 + 5, -8, s * 11 + 5, -12, s * 11 - 5, -12], '#ffd15e'); } crew(c, 0, -14); }
  else if (kind === 'dugout') { P(c, [-27, 12, 0, 18, 0, -14, -20, -16], '#c98f56'); P(c, [27, 12, 0, 18, 0, -14, 20, -16], '#8a5a34'); P(c, [-13, 14, 0, 18, 0, -5, -11, -7], '#43222f'); P(c, [13, 14, 0, 18, 0, -5, 11, -7], '#2f1822'); S(c, -15, -8, 15, -8, 4.6, '#e8b578'); S(c, -14, -7, -15, 13, 3.6, '#e8b578'); S(c, 14, -7, 15, 13, 3.6, '#b07a48'); for (let i = 0; i < 5; i++) bag(c, -21 + i * 10.5, -16, i); for (let i = 0; i < 4; i++) bag(c, -16 + i * 10.5, -23, i + 1); S(c, 19, -22, 19, -48, 2.6, '#6b4630'); P(c, [20, -48, 37, -44, 20, -34], top ? (br ? '#4d7a8a' : '#ffd15e') : '#8aa04a'); }
  else if (kind === 'wire') { crew(c, -8, -14); P(c, [-22, 10, -5, 14, -5, -1, -20, -4], '#c98f56'); P(c, [6, 12, 24, 7, 22, -8, 6, -4], '#94613a'); O(c, 14, 0, 11, 11, '#8a98a4'); O(c, 14, 0, 7.4, 7.4, '#dfe8ee'); O(c, 14, 0, 4, 4, '#6b4630'); for (let i = 0; i < 8; i++) { const q = i * TAU / 8; S(c, 14 + Math.cos(q) * 9, Math.sin(q) * 9, 14 + Math.cos(q + .3) * 13.5, Math.sin(q + .3) * 13.5, 1.8, '#56616b'); } if (top) for (const s of [-1, 1]) S(c, -13 - s * 7, 16, -13 + s * 7, -4, 4, br ? '#76889e' : '#dfe8ee'); }
  else { P(c, [-27, 12, 0, 18, 0, -30], '#ffe6a8'); P(c, [27, 12, 0, 18, 0, -30], '#c9963a'); P(c, [-9, 16, 0, 18, 0, -12], '#5b3140'); P(c, [8, 16, 0, 18, 0, -12], '#43222f'); S(c, 0, -28, 0, -60, 2.8, '#6b4630'); S(c, -11, -48, 11, -48, 2.4, '#76889e'); S(c, -7, -54, 7, -54, 2.4, '#76889e'); O(c, 0, -60, 4, 4, '#f4614a'); if (top) P(c, [-26, -22, -6, -28, -10, -14, -24, -9], br ? '#a8dcff' : '#ffd15e'); }
}
function turretShape(c, kind, lv, br) {
  const top = lv === 4;
  if (kind === 'mg') for (const s of top && !br ? [-5.5, 5.5] : [0]) { c.save(); c.translate(0, s); tube(c, -9, 6, 3.4, '#8a98a4', '#56616b'); tube(c, 2, 21 + lv, 5, br && top ? '#ffd15e' : '#c3ced6', br && top ? '#c98a22' : '#7d8a95'); tube(c, 20 + lv, 29 + lv, 2, '#56616b', '#3a2c30'); for (const q of [7, 12, 17]) S(c, q, -4, q, 4, 1.2, '#56616b'); c.restore(); }
  if (kind === 'gun') { const w = top && !br ? 1.4 : 1; tube(c, -12, 28, 5.4 * w, '#a3b85c', '#66782f'); tube(c, 25, 32, 7 * w, br && top ? '#f4614a' : '#8aa04a', br && top ? '#b23428' : '#4e5d26'); P(c, [-3, -17, 4, -14, 4, 0, -3, 0], '#b9cc74'); P(c, [-3, 17, 4, 14, 4, 0, -3, 0], '#66782f'); }
  if (kind === 'sniper') { tube(c, -10, 8, 2.8, '#c98f56', '#8a5a34'); tube(c, 6, top && br ? 36 : 29, top && br ? 2.8 : 1.8, '#76889e', '#3a2c30'); tube(c, -1, 9, 1.8, '#ffd15e', '#c98a22'); }
  if (kind === 'flak') { for (const s of top && !br ? [-6, 6] : [0]) { c.save(); c.translate(0, s); tube(c, -10, 38, 3.8, '#a9cdf0', '#4f86c0'); tube(c, 36, 43, 5.4, '#4f86c0', '#24558c'); c.restore(); } P(c, [-11, -10, 8, -8, 8, 0, -11, 0], '#6fa6de'); P(c, [-11, 10, 8, 8, 8, 0, -11, 0], '#24558c'); }
  if (kind === 'flame') { tube(c, -4, top && br ? 34 : 23, 2.8, '#8a98a4', '#56616b'); tube(c, 20, 26, 5, '#ffd15e', '#c98a22'); }
}
function frontShape(c, kind, br) { if (kind === 'mg' || kind === 'flame') { bagRing(c, .1, Math.PI - .1, 6); if (kind === 'mg') { P(c, [6, 0, 17, 1, 17, 10, 6, 10], '#8aa04a'); P(c, [6, 3, 17, 4, 17, 6, 6, 5], '#ffd15e'); } } if (kind === 'sniper') { P(c, [-24, -64, 0, -58, 0, -80], '#4fa36a'); P(c, [24, -64, 0, -58, 0, -80], '#2d7d46'); P(c, [-20, -43, 0, -39, 0, -34, -20, -37], '#e8b578'); P(c, [20, -43, 0, -39, 0, -34, 20, -37], '#b07a48'); } }
function drawTower(c, x, y, kind, lv, br, t, o = {}) {
  c.save(); c.translate(x, y); if (!o.icon) P(c, [-24, 8, 22, 8, 50, 23, 0, 22], SH); const g = 1.04 + lv * .035 + (o.pop || 0); c.scale(g, g); const k = kind + (lv === 4 ? '4' + br : ''), box = [-44, -92, 92, 122];
  sprite(c, 'b' + k, box, q => baseShape(q, kind, lv, br)); const kick = o.kick || 0;
  if (AIM[kind]) {
    let a = o.aim == null ? (o.icon ? -.35 : Math.PI) : o.aim; if (kind === 'flak' && (o.icon || o.aim == null || (Math.sin(a) > -.25 && !(lv === 4 && br)))) a = -1.05; c.save(); c.translate(...AIM[kind]); c.rotate(a); if (Math.cos(a) < 0) c.scale(1, -1); c.translate(-kick * (kind === 'gun' ? 7 : 3), 0);
    const tl = { mg: 34, gun: 33, sniper: 32, flak: 44, flame: 27 }[kind];
    if (kind === 'flame' && (o.on || o.icon)) { const n = o.icon ? 20 : TOWERS.flame[lv < 4 ? 'lv' : 'br'][lv < 4 ? lv - 1 : br].range / g - 30, z = Math.sin(t * 30) * 3; for (const [q, col] of [[1, '#f4614a'], [.72, '#ffb02e'], [.42, '#fff0b0']]) P(c, [tl, 0, tl + n * .4 * q, -n * .3 * q - z, tl + n * .75 * q, -n * .22 * q, tl + n * q, -n * .08 * q + z, tl + n * .85 * q, n * .1 * q, tl + n * .7 * q, n * .25 * q - z, tl + n * .35 * q, n * .28 * q + z], col); }
    sprite(c, 't' + k + (kind === 'mg' ? lv : ''), [-18, -26, 70, 52], q => turretShape(q, kind, lv, br)); if (kick > .5 && !o.icon && kind !== 'flame') P(c, [tl, 0, tl + 7, -7, tl + 9, -2, tl + 19, 0, tl + 9, 2, tl + 7, 7], '#ffe08a'); c.restore();
  }
  if (['mg', 'flame', 'sniper'].includes(kind)) sprite(c, 'c' + kind, box, q => frontShape(q, kind));
  if (kind === 'command' && !o.icon) { const q = (t * .8) % 1; c.globalAlpha = 1 - q; c.strokeStyle = '#ffe08a'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, -60, 7 + q * 16, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  if (o.on && kind === 'flame' && lv === 4 && !br) { c.globalAlpha = .28; O(c, 0, 0, 100, 92, '#f4614a'); c.globalAlpha = 1; }
  c.restore();
  if (o.stun > 0) { P(c, [x - 13, y - 12, x + 13, y - 12, x, y - 36], '#ffc94d'); P(c, [x - 1.8, y - 28, x + 1.8, y - 28, x + 1.2, y - 19, x - 1.2, y - 19], INK); O(c, x, y - 15.5, 1.7, 1.7, INK); }
}
function drawTag(c, t) {
  const T = TOWERS[t.kind], y = t.y + 21; c.font = '800 11px Grandstander, sans-serif'; const w = c.measureText(T.name).width + 14; c.fillStyle = 'rgba(4,20,30,.3)'; c.beginPath(); c.roundRect(t.x - w / 2 + 1.5, y + 2, w, 16, 8); c.fill(); c.fillStyle = T.color; c.beginPath(); c.roundRect(t.x - w / 2, y, w, 16, 8); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(T.name, t.x, y + 12);
}
function drawRank(c, t) { const n = t.lv, a = Object.values(t.ab).reduce((s, v) => s + v, 0); for (let i = 0; i < n - 1; i++) for (const [w, col] of [[5, 'rgba(16,49,58,.8)'], [2.6, n === 4 ? '#ffd15e' : '#fff']]) { c.beginPath(); c.moveTo(t.x + 24, t.y + 4 - i * 7); c.lineTo(t.x + 30, t.y - i * 7); c.lineTo(t.x + 36, t.y + 4 - i * 7); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); } for (let i = 0; i < a; i++) { O(c, t.x - 32 + (i % 3) * 6, t.y + 10 - Math.floor(i / 3) * 6, 3.4, 3.4, INK); O(c, t.x - 32 + (i % 3) * 6, t.y + 10 - Math.floor(i / 3) * 6, 2.2, 2.2, '#ffd15e'); } }
function paintGround(c, x, y, k) {
  if (k === 'high') { P(c, [x - 40, y + 22, x + 46, y + 24, x + 84, y + 42, x, y + 40], SH); for (const [w, h, a, b] of [[50, 0, '#e9c690', '#b98a5a'], [41, 9, '#fbe6c0', '#d3a878']]) { P(c, [x - w, y + 20 - h, x, y + 32 - h, x, y + 20 - h, x - w + 5, y + 9 - h], a); P(c, [x + w, y + 20 - h, x, y + 32 - h, x, y + 20 - h, x + w - 5, y + 9 - h], b); P(c, [x - w + 5, y + 9 - h, x, y + 20 - h, x + w - 5, y + 9 - h, x, y - 5 - h], '#fff2da'); } }
  if (k === 'mud') { O(c, x, y + 6, 47, 25, '#6f4630'); O(c, x + 1, y + 8, 43, 21, '#4a2c26'); O(c, x + 1, y + 9, 36, 16, '#5d3a2d'); for (const [a, b, w] of [[-30, 14, 7], [29, 4, 6], [20, 21, 8], [-22, -4, 5]]) { O(c, x + a, y + b, w, w * .45, '#8f6146'); O(c, x + a - 1, y + b - 1, w * .5, w * .2, '#c49473'); } }
  if (k === 'front') { O(c, x + 3, y + 10, 47, 25, SH); O(c, x, y + 6, 47, 25, '#a8322c'); O(c, x, y + 4, 45, 23, '#f4614a'); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, d = q => [x + Math.cos(q) * 45, y + 4 + Math.sin(q) * 23]; P(c, [x + Math.cos(a) * 31, y + 4 + Math.sin(a) * 15, ...d(a + .17), ...d(a - .17)], i % 2 ? '#ffd66e' : '#fff2da'); } }
}
function drawPad(c, x, y, hot, t) { O(c, x + 4, y + 10, 30, 16, SH); O(c, x, y + 5, 30, 16, '#d3a878'); O(c, x, y + 1, 30, 15.5, hot ? '#ffd15e' : '#f3d9b0'); O(c, x, y, 26, 13, hot ? '#fff0c0' : '#fff6e4'); c.save(); c.setLineDash([4, 4]); c.lineDashOffset = hot ? -t * 14 : 0; c.strokeStyle = hot ? '#d3473a' : '#cfa172'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, 20, 9.4, 0, 0, TAU); c.stroke(); c.restore(); const k = hot ? '#d3473a' : '#b98552'; S(c, x - 5, y, x + 5, y, 2.8, k); S(c, x, y - 4, x, y + 4, 2.8, k); }
function coils(c, t, m, x) { const s = statOf(t), R = rangeOf(t) - 6, col = t.lv === 4 && !t.br ? '#ffffff' : '#e3eaee'; for (const r of m.paths) for (let d = 30; d < r.len; d += 30) { const p = pointAt(r, d); if (Math.hypot(p.x - t.x, p.y - t.y) > R) continue; c.save(); c.translate(p.x, p.y); c.rotate(p.a + Math.PI / 2); for (const [w, q] of [[4.4, '#4a3a38'], [2, col]]) { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * .95, X = -20 + i * 1.55, Y = Math.sin(a) * 6; i ? c.lineTo(X + Math.cos(a) * 3.4, Y) : c.moveTo(X + 3.4, Y); } c.lineWidth = w; c.strokeStyle = q; c.stroke(); } c.restore(); } }

// ---------- the frame ----------
function drawGame(c, px, g, ui, t) {
  const m = MAPS[g.map]; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground(px, g.map), 0, 0); c.setTransform(px / W, 0, 0, px / W, 0, 0);
  for (let i = 0; i < 3; i++) { const x = (i * 430 + t * (7 + i * 2)) % (W + 420) - 210, y = 110 + i * 170; c.beginPath(); for (const [a, b, q] of [[-60, 6, 62], [0, -8, 84], [66, 8, 58]]) { c.moveTo(x + a + q, y + b); c.ellipse(x + a, y + b, q, q * .42, 0, 0, TAU); } c.fillStyle = 'rgba(6,16,40,.09)'; c.fill(); }
  const range = (x, y, r, col = '255,255,255') => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = `rgba(${col},.15)`; c.fill(); c.lineWidth = 3; c.strokeStyle = `rgba(${col},.95)`; c.setLineDash([9, 7]); c.stroke(); c.setLineDash([]); };
  for (const o of g.towers) if (o.kind === 'wire') coils(c, o, m);
  for (const p of g.puddles) for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i * 6, z = Math.sin(t * 14 + i) * 3, X = p.x + Math.cos(a) * r, Y = p.y + Math.sin(a) * r * .6; P(c, [X - 7, Y + 5, X + 7, Y + 5, X + z, Y - 16 * Math.min(1, p.t)], i % 2 ? '#ffc94d' : '#f4614a'); }
  if (ui.sel) range(ui.sel.x, ui.sel.y, ui.r || rangeOf(ui.sel)); else if (ui.pad != null && ui.r) range(m.pads[ui.pad][0], m.pads[ui.pad][1], ui.r);
  const list = m.pads.map((p, i) => towerAt(g, i) ? null : [p[1] - 20, () => drawPad(c, p[0], p[1], ui.pad === i || ui.hover === i, t)]).filter(Boolean);
  for (const o of g.towers) list.push([o.y + 6, () => drawTower(c, o.x, o.y, o.kind, o.lv, o.br, t, { aim: o.aim, kick: o.kick, on: o.on, stun: o.stun, pop: Math.max(0, .25 - (g.time - o.born)) })]);
  for (const f of g.foes) list.push([f.y + (FOES[f.type].fly ? 900 : 0), () => drawFoe(c, f, g.time)]); for (const u of g.units) list.push([u.y, () => drawUnit(c, u, g.time)]);
  list.push([m.hq[1], () => drawHQ(c, m, null, t, g.fx.some(f => f.k === 'leak'))]); list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  for (const o of g.towers) { if (ui.tags) drawTag(c, o); drawRank(c, o); }
  for (const o of g.shots) { O(c, o.sx + (o.tx - o.sx) * o.t, o.sy + (o.ty - o.sy) * o.t + 6, 5, 3, SH); O(c, o.x, o.y, 7, 7, EDGE); O(c, o.x, o.y, 5, 5, '#3a2c30'); }
  for (const r of g.rain) { const k = Math.max(0, (r.t - g.time) / .5); if (k < 1) { const x = r.x + k * 90, y = r.y - k * 330; S(c, x + 5, y - 20, x, y, 10, EDGE); S(c, x + 5, y - 20, x, y, 6.5, '#3a2c30'); } }
  c.textAlign = 'center'; c.lineJoin = 'round';
  for (const f of g.fx) {
    const k = f.t / f.life; c.globalAlpha = Math.min(1, k * 1.6);
    if (f.k === 'text') { c.font = '800 15px Grandstander, sans-serif'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText(f.s, f.x, f.y - (1 - k) * 22); c.fillStyle = '#ffe08a'; c.fillText(f.s, f.x, f.y - (1 - k) * 22); }
    else if (f.k === 'trace') { c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.tx, f.ty); c.strokeStyle = f.big ? '#fff' : '#ffe08a'; c.lineWidth = f.big ? 3.4 * k : 2.2; c.stroke(); O(c, f.tx, f.ty, 3, 3, '#fff'); }
    else if (f.k === 'flak' || f.k === 'blast' || (f.k === 'pop' && (FOES[f.type] || {}).r > 15 && f.type !== 'cavalry')) { const r = (f.r || 40) * (1.1 - k * .45), sm = f.k === 'flak' ? ['#6a6a78', '#4a4a58'] : ['#a8805a', '#7a5638']; const star = (R, col, n, w) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + f.x + w, q = i % 2 ? R * .62 : R; p.push(f.x + Math.cos(a) * q, f.y - 4 + Math.sin(a) * q * .8); } P(c, p, col); }; star(r, sm[1], 8, 0); star(r * .85, sm[0], 7, .4); star(r * .75 * k, '#f4614a', 7, 1); star(r * .48 * k, '#ffe08a', 6, 2); }
    else if (f.k === 'pop') { const col = { infantry: '#8b7bb5', runner: '#ff8a5a', plate: '#c3ced6', cavalry: '#b5703f', biker: '#ffb52e', medic: '#fff', grenadier: '#8f9a4a', officer: '#d8415a', sapper: '#c9a05a', unit: '#8aa04a' }[f.type] || '#fff'; for (let i = 0; i < 9; i++) { const a = i * 2.4 + f.seed, d = (1 - k) * (16 + i * 5 % 24); c.save(); c.translate(f.x + Math.cos(a) * d, f.y - 8 + Math.sin(a) * d * .7 + (1 - k) ** 2 * 26); c.rotate(a + (1 - k) * 7); P(c, [-4, -3, 5, -1, -1, 5], i % 3 ? col : '#fff'); c.restore(); } }
    else if (f.k === 'ring') { c.lineWidth = 4 * k; c.strokeStyle = f.c; c.beginPath(); c.arc(f.x, f.y, f.r * (1 - k * .8), 0, TAU); c.stroke(); }
    else if (f.k === 'flyby') { c.globalAlpha = 1; c.save(); c.translate(f.x - 500 + (1 - k) * 1000, f.y - 90); c.scale(1.3, 1.3); sprite(c, 'fplane0', [-36, -46, 72, 66], q => foeShape(q, 'plane', 0)); c.restore(); }
    else if (f.k === 'leak') { c.fillStyle = 'rgba(230,50,35,.32)'; c.fillRect(0, 0, W, H); }
    c.globalAlpha = 1;
  }
  if (g.storm) { c.fillStyle = 'rgba(235,244,250,.22)'; c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { const x = (i * 137 + t * (60 + i % 5 * 22)) % W, y = (i * 71 + t * (90 + i % 7 * 20)) % H; O(c, x, y, 2 + i % 3, 2 + i % 3, 'rgba(255,255,255,.85)'); } }
  if (g.blown > 0) for (const p of m.paths) { const a = pointAt(p, (p.span[0] + p.span[1]) / 2); P(c, [a.x - 34, a.y - 44, a.x - 24, a.y - 20, a.x - 36, a.y, a.x - 25, a.y + 20, a.x - 34, a.y + 44, a.x + 34, a.y + 44, a.x + 25, a.y + 18, a.x + 36, a.y, a.x + 24, a.y - 22, a.x + 34, a.y - 44], LOOK[m.id].water[0]); for (let i = 0; i < 5; i++) { const x = a.x - 14 + (i * 17) % 30, y = a.y - 32 + i * 15 + Math.sin(t * 3 + i) * 2; P(c, [x - 11, y - 4, x + 9, y - 1, x + 11, y + 5, x - 10, y + 2], i % 2 ? '#a8794e' : '#7d5636'); } }
  const lk = g.fx.some(f => f.k === 'leak'); health(c, m.hq[0], Math.max(12, m.hq[1] - 154), lk ? 104 : 92, g.lives / g.max, `${g.lives} / ${g.max}`);
  g.foes.filter(f => FOES[f.type].boss).slice(0, 2).forEach((f, i) => { health(c, W / 2, 12 + i * 26, 340, f.hp / f.max, FOES[f.type].name); bar(c, f.x, f.y - (FOES[f.type].fly ? 56 : 66), 70, f.hp / f.max); });
  if (ui.spell && ui.mouse) range(ui.mouse.x, ui.mouse.y, ui.spell === 'rain' ? 85 : 30, '255,209,94');
}
