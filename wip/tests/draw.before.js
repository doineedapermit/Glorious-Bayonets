// All art is folded and cut paper, drawn in code. Light comes from the upper left.
function P(c, p, fill) { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[0], p[1]); c.closePath(); c.fillStyle = fill; c.fill(); }
function O(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill(); }
function S(c, x, y, X, Y, w, col) { c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }
const INK = '#2b1d22', EDGE = '#fff8e6', SH = 'rgba(20,16,24,.3)';

// ---------- cut-out sprites: drawn once, given a pale cut edge, then reused ----------
const sprites = new Map(), SC = 2.6;
function sprite(c, k, box, fn, white) {
  const id = k + (white ? '!' : ''); let s = sprites.get(id);
  if (!s) {
    const [x, y, w, h] = box, mk = () => { const v = document.createElement('canvas'); v.width = w * SC; v.height = h * SC; return v; };
    const a = mk(), ac = a.getContext('2d'); ac.scale(SC, SC); ac.translate(-x, -y); fn(ac);
    const m = mk(), mc = m.getContext('2d'); mc.drawImage(a, 0, 0); mc.globalCompositeOperation = 'source-in'; mc.fillStyle = EDGE; mc.fillRect(0, 0, m.width, m.height);
    s = mk(); const sc = s.getContext('2d'); sc.shadowColor = 'rgba(20,12,20,.55)'; sc.shadowBlur = 2 * SC; sc.shadowOffsetX = SC * .6; sc.shadowOffsetY = SC;
    const e = mk(), ec = e.getContext('2d'); for (let i = 0; i < 14; i++) ec.drawImage(m, Math.cos(i * TAU / 14) * 1.7 * SC, Math.sin(i * TAU / 14) * 1.7 * SC); sc.drawImage(e, 0, 0); sc.shadowColor = 'transparent'; sc.drawImage(white ? m : a, 0, 0); sprites.set(id, s);
  }
  c.drawImage(s, box[0], box[1], box[2], box[3]);
}

// ---------- maps ----------
const LOOK = {
  night: { base: '#20284e', hills: ['#2a3460', '#343f70'], terrace: ['#434f86', '#5661a0'], edge: '#2c2438', road: '#a68f8c', mid: '#b8a19c', trees: [['#5b6fb0', '#3d4e8c'], ['#8a6fb5', '#644d8f'], ['#4a7fa0', '#32607e'], ['#7383c4', '#5160a0']], water: ['#17306a', '#102350'], bloom: '#ffe08a' },
  salient: { base: '#6e3247', hills: ['#823f52', '#964c5b'], terrace: ['#b8685f', '#d58a72'], edge: '#4a2a30', road: '#e0bd8e', mid: '#ecd0a6', trees: [['#5b3a5e', '#402643'], ['#ffc45c', '#dc9330'], ['#8f3a3a', '#692628'], ['#7a5a7e', '#573d5b']], water: ['#3f5f7c', '#2b4660'], bloom: '#ff6a55' },
  poppy: { base: '#175f64', hills: ['#1d757a', '#24888a'], terrace: ['#2f9a92', '#4db29f'], edge: '#8a5f3a', road: '#d9b07a', mid: '#e6c492', trees: [['#ff8b6b', '#e0573f'], ['#ffc45c', '#e79a2f'], ['#ff9fb4', '#df6c8b'], ['#57bfa6', '#2b8f83']], water: ['#17496a', '#103653'], bloom: '#f0523c' },
  bridge: { base: '#a85a2a', hills: ['#bd6b30', '#cd7c38'], terrace: ['#dc9145', '#ebaa5a'], edge: '#5d4030', road: '#cdb08c', mid: '#dcc4a2', trees: [['#7f9a4a', '#5a7433'], ['#c93f2c', '#96291f'], ['#ffd06a', '#e3a13a'], ['#8f4a2a', '#6b331c']], water: ['#2f7f95', '#1d6178'], bloom: '#ffe08a' },
  ridge: { base: '#7fa3bf', hills: ['#97b7ce', '#b0cadc'], terrace: ['#c9dde9', '#e6f0f5'], edge: '#5a5468', road: '#b39d8c', mid: '#c6b3a3', trees: [['#3f7c86', '#285a66'], ['#5a97a0', '#39737d'], ['#f2f7fa', '#c3d5e2'], ['#2f6672', '#1e4a56']], water: ['#5b8fb8', '#3f72a0'], bloom: '#ffffff' },
};
function paintMap(c, m) {
  const L = LOOK[m.id], r = rngOf(m.id.length * 13 + 7), z = c.getTransform().a, lift = (b, y, a) => { c.shadowColor = `rgba(16,14,28,${a})`; c.shadowBlur = b * z; c.shadowOffsetX = y * .7 * z; c.shadowOffsetY = y * z; }, flat = () => { c.shadowColor = 'transparent'; };
  c.fillStyle = L.base; c.fillRect(0, 0, W, H);
  const blob = (x, y, rad, sq, seed, fill) => { const q = rngOf(seed), n = 11, p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = rad * (.8 + q() * .36); p.push([x + Math.cos(a) * k, y + Math.sin(a) * k * sq]); } c.beginPath(); for (let i = 0; i <= n; i++) { const a = p[i % n], b = p[(i + 1) % n], X = (a[0] + b[0]) / 2, Y = (a[1] + b[1]) / 2; i ? c.quadraticCurveTo(a[0], a[1], X, Y) : c.moveTo(X, Y); } c.closePath(); c.fillStyle = fill; c.fill(); };
  lift(12, 5, .38); blob(470, 290, 640, .62, 3, L.hills[0]); [[60, 480, 190], [330, 60, 230], [840, 60, 210], [560, 420, 260], [930, 520, 170]].forEach((b, i) => blob(b[0], b[1], b[2], .7, 20 + i, L.hills[1]));
  const line = (pts, w, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); }, all = (w, col) => m.paths.forEach(p => line(p.pts, w, col));
  lift(9, 4, .3); all(116, L.terrace[0]); all(88, L.terrace[1]);
  const river = m.river && curve(m.river).pts; if (river) { lift(8, 3, .35); line(river, 92, L.edge); line(river, 80, L.water[0]); flat(); line(river, 50, L.water[1]); c.setLineDash([18, 40]); line(river, 2.5, 'rgba(255,255,255,.45)'); c.setLineDash([]); }
  lift(6, 3, .45); all(58, L.edge); flat(); all(50, L.road); all(32, L.mid);
  c.setLineDash([8, 7]); for (const p of m.paths) for (const s of [-9, 9]) line(p.pts.filter((_, i) => i % 3 === 0).map(q => { const a = pointAt(p, q.d).a; return { x: q.x - Math.sin(a) * s, y: q.y + Math.cos(a) * s }; }), 2.6, 'rgba(90,55,30,.28)'); c.setLineDash([]);
  if (river) for (const p of m.paths) { const on = p.pts.filter(q => river.some(v => Math.hypot(v.x - q.x, v.y - q.y) < 46)); if (on.length < 2) continue; const a = on[0], b = on[on.length - 1], g = Math.atan2(b.y - a.y, b.x - a.x), n = Math.hypot(b.x - a.x, b.y - a.y) + 24; c.save(); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2); c.rotate(g); lift(8, 5, .5); P(c, [-n / 2, -33, n / 2, -33, n / 2, 33, -n / 2, 33], '#6b4630'); flat(); for (let x = -n / 2; x < n / 2 - 3; x += 11) { P(c, [x + 1, -29, x + 9.5, -29, x + 9.5, 29, x + 1, 29], (x / 11 | 0) % 2 ? '#c08a56' : '#cf9b66'); } for (const s of [-31, 31]) S(c, -n / 2, s, n / 2, s, 5, '#8a5a38'); c.restore(); }
  const road = m.paths.flatMap(p => p.pts), hq = m.hq, wet = q => river && river.some(v => Math.hypot(v.x - q[0], v.y - q[1]) < 62);
  const free = (x, y, d) => road.every(p => Math.hypot(p.x - x, p.y - y) > d) && m.pads.every(p => Math.hypot(p[0] - x, p[1] - 14 - y) > 46) && Math.hypot(x - hq[0], y - hq[1] + 30) > 92 && !wet([x, y]);
  // battlefield scraps: craters, trenches, ruins, wire, flowers
  for (let i = 0, n = 0; i < 300 && n < 14; i++) { const x = r() * W, y = r() * H; if (!free(x, y, 42)) continue; n++; const k = 10 + r() * 10; O(c, x, y, k, k * .6, 'rgba(20,16,24,.28)'); O(c, x + 1, y + 2, k * .7, k * .38, 'rgba(20,16,24,.35)'); }
  const things = [];
  for (let i = 0; i < 1500 && things.length < 62; i++) { const x = r() * W, y = 16 + r() * (H - 14); if (free(x, y, 48) && things.every(t => Math.hypot(t.x - x, t.y - y) > (things.length < 5 ? 150 : t.big ? 52 : 25))) things.push({ x, y, k: r(), s: .75 + r() * .45, big: things.length < 5, i: things.length }); }
  things.sort((a, b) => a.y - b.y).forEach(t => t.big ? (t.i % 2 ? paintTrench : paintRuin)(c, t.x, t.y) : paintTree(c, t.x, t.y, t.s, t.k, L.trees));
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H; if (road.some(p => Math.hypot(p.x - x, p.y - y) < 32) || wet([x, y])) continue; O(c, x + 1, y + 1.5, 2.6, 2, 'rgba(20,16,24,.25)'); O(c, x, y, 2.6, 2.2, L.bloom); O(c, x, y, .9, .9, INK); }
  m.pads.forEach((p, i) => paintGround(c, p[0], p[1], m.ground[i]));
  for (let i = 0; i < 5200; i++) { c.fillStyle = r() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(10,10,30,.06)'; c.fillRect(r() * W, r() * H, 1 + r() * 2, .8); }
  const v = c.createRadialGradient(W * .45, H * .4, H * .5, W / 2, H / 2, W * .68); v.addColorStop(0, 'rgba(10,14,30,0)'); v.addColorStop(1, 'rgba(10,14,30,.36)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
}
function paintTree(c, x, y, s, k, pal) {
  c.save(); c.translate(x, y); c.scale(s, s); P(c, [-10, 2, 14, 2, 34, 12, 6, 11], SH); const q = pal[Math.floor(k * 3.99)];
  if (k > .86) { P(c, [-3, 6, 3, 6, 2, -26, -1, -34], '#6b4a3a'); P(c, [0, -12, 12, -24, 13, -22, 1, -7], '#54382c'); P(c, [0, -16, -11, -27, -12, -25, -1, -11], '#6b4a3a'); }
  else { P(c, [-2.5, 6, 2.5, 6, 2.5, -8, -2.5, -8], '#6b4a3a'); for (let i = 0; i < 3; i++) { const w = 16 - i * 3.6, b = -4 - i * 10; P(c, [-w, b, 0, b + 4, 0, b - 17], q[0]); P(c, [w, b, 0, b + 4, 0, b - 17], q[1]); } }
  c.restore();
}
function paintRuin(c, x, y) { c.save(); c.translate(x, y); P(c, [-26, 4, 28, 4, 44, 16, -8, 16], SH); P(c, [-28, 4, -28, -24, -20, -33, -13, -25, -5, -28, -2, -14, 4, 8], '#f3e3c4'); P(c, [4, 8, -2, -14, 10, -18, 14, -36, 24, -30, 30, -12, 30, 2], '#c7a67e'); P(c, [-22, -6, -22, -17, -14, -16, -14, -5], '#5a4038'); P(c, [15, -8, 15, -21, 23, -20, 23, -8], '#43302c'); P(c, [-10, 9, -4, 1, 4, 3, 10, 10], '#d9bc94'); c.restore(); }
function paintTrench(c, x, y) { c.save(); c.translate(x, y); const z = [-34, 0, -18, -9, -4, 3, 12, -8, 30, 0]; for (const [w, col, o] of [[17, 'rgba(20,16,24,.35)', 3], [15, '#8f6a45', 0], [8, '#3d2a24', 1]]) { c.beginPath(); for (let i = 0; i < z.length; i += 2) i ? c.lineTo(z[i], z[i + 1] + o) : c.moveTo(z[i], z[i + 1] + o); c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); } for (let i = 0; i < 6; i++) O(c, -28 + i * 11, -13 + (i % 2) * 4, 5.5, 3.6, i % 2 ? '#e8d3a6' : '#d2b884'); c.restore(); }
const grounds = new Map();
function ground(px, map) { const k = map + '.' + px; let v = grounds.get(k); if (!v) { if (px > 400) for (const o of grounds.keys()) if (grounds.get(o).width > 400) grounds.delete(o); v = document.createElement('canvas'); v.width = px; v.height = Math.round(px * H / W); const c = v.getContext('2d'); c.scale(px / W, px / W); paintMap(c, MAPS[map]); grounds.set(k, v); } return v; }

// ---------- headquarters, with its health on it ----------
function hqShape(c) {
  const box = (x, w, h, y) => { P(c, [x - w, y, x, y + 6, x, y - h, x - w, y - h - 4], '#fff1d8'); P(c, [x + w, y, x, y + 6, x, y - h, x + w, y - h - 4], '#d8b48a'); };
  box(-24, 17, 30, 0); box(26, 17, 30, 0); for (const x of [-24, 26]) { P(c, [x - 21, -31, x, -26, x, -46], '#e8573f'); P(c, [x + 21, -31, x, -26, x, -46], '#b23428'); }
  box(1, 22, 48, 4); P(c, [-26, -49, 1, -43, 1, -74], '#f4614a'); P(c, [28, -49, 1, -43, 1, -74], '#c03a34');
  P(c, [-9, 8, -9, -12, 1, -17, 1, 10], '#5b3140'); P(c, [11, 8, 11, -12, 1, -17, 1, 10], '#43222f'); for (const x of [-13, 9]) P(c, [x, -28, x + 7, -28, x + 7, -37, x, -37], '#37596b');
  for (let i = 0; i < 4; i++) { O(c, -38 + i * 9, 6 + i, 7, 4.6, i % 2 ? '#e8d3a6' : '#d2b884'); O(c, 40 - i * 9, 6 + i, 7, 4.6, i % 2 ? '#e8d3a6' : '#d2b884'); } S(c, 1, -73, 1, -98, 2.4, '#5b3140');
}
function drawHQ(c, m, lives, t, hit) {
  const [x, y] = m.hq; c.save(); c.translate(x + (hit ? Math.sin(t * 70) * 3 : 0), y); P(c, [-44, 6, 44, 8, 72, 24, -14, 22], SH); sprite(c, 'hq', [-52, -108, 106, 126], hqShape);
  const f = Math.sin(t * 3) * 3; P(c, [2, -98, 15, -95 + f * .4, 28, -98 + f, 28, -84 + f, 15, -81 + f * .4, 2, -84], '#ffc94d'); c.restore();
  if (lives != null) health(c, x, Math.max(18, y - 122), 92, lives / LIVES, `${lives} / ${LIVES}`);
}
function health(c, x, y, w, k, label) { // the big bar: headquarters and bosses
  c.fillStyle = INK; c.beginPath(); c.roundRect(x - w / 2 - 3, y - 3, w + 6, 20, 6); c.fill(); c.fillStyle = '#5b2a2a'; c.fillRect(x - w / 2, y, w, 14); c.fillStyle = k > .6 ? '#46b04a' : k > .3 ? '#f0a020' : '#ee3b2a'; c.fillRect(x - w / 2, y, w * Math.max(0, k), 14); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x - w / 2, y, w * Math.max(0, k), 4);
  c.font = '800 13px Grandstander, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(label, x, y + 12); c.fillStyle = '#fff'; c.fillText(label, x, y + 12);
}
function bar(c, x, y, w, k, good) { c.fillStyle = INK; c.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, 8); c.fillStyle = good ? '#4aa8ff' : k > .6 ? '#58c94e' : k > .3 ? '#ffb020' : '#ff4330'; c.fillRect(x - w / 2, y, w * Math.max(0, k), 5); }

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
const SLATE = ['#8b7bb5', '#5f4f8c'];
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
  const T = TOWERS[t.kind], y = t.y + 20; c.font = '800 11px Grandstander, sans-serif'; const w = c.measureText(T.name).width + 12; c.fillStyle = EDGE; c.beginPath(); c.roundRect(t.x - w / 2 - 2, y - 2, w + 4, 18, 4); c.fill(); c.fillStyle = T.color; c.beginPath(); c.roundRect(t.x - w / 2, y, w, 14, 3); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(T.name, t.x, y + 11);
}
function drawRank(c, t) { const n = t.lv, a = Object.values(t.ab).reduce((s, v) => s + v, 0); for (let i = 0; i < n - 1; i++) for (const [w, col] of [[6, INK], [3, n === 4 ? '#ffd15e' : '#fff']]) { c.beginPath(); c.moveTo(t.x + 24, t.y + 4 - i * 7); c.lineTo(t.x + 30, t.y - i * 7); c.lineTo(t.x + 36, t.y + 4 - i * 7); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); } for (let i = 0; i < a; i++) { O(c, t.x - 32 + (i % 3) * 6, t.y + 10 - Math.floor(i / 3) * 6, 3.4, 3.4, INK); O(c, t.x - 32 + (i % 3) * 6, t.y + 10 - Math.floor(i / 3) * 6, 2.2, 2.2, '#ffd15e'); } }
function paintGround(c, x, y, k) {
  if (k === 'high') { P(c, [x - 44, y + 24, x + 46, y + 24, x + 34, y + 4, x + 14, y - 12, x - 16, y - 12, x - 34, y + 4], 'rgba(20,16,24,.3)'); P(c, [x - 46, y + 20, x, y + 25, x, y - 14, x - 18, y - 15, x - 36, y + 2], '#f0dcb4'); P(c, [x + 46, y + 20, x, y + 25, x, y - 14, x + 18, y - 15, x + 36, y + 2], '#c7a878'); }
  if (k === 'mud') { O(c, x, y + 6, 45, 24, '#4a3226'); O(c, x - 3, y + 4, 38, 18, '#6b4a34'); for (const [a, b] of [[-32, 12], [30, 2], [22, 18], [-20, -6]]) O(c, x + a, y + b, 6, 3, '#8a6248'); }
  if (k === 'front') { O(c, x, y + 6, 44, 24, '#8f2620'); O(c, x, y + 5, 38, 19, '#c8503c'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; P(c, [x + Math.cos(a) * 32, y + 5 + Math.sin(a) * 16, x + Math.cos(a + .16) * 41, y + 5 + Math.sin(a + .16) * 21, x + Math.cos(a - .16) * 41, y + 5 + Math.sin(a - .16) * 21], '#ffc94d'); } }
}
function drawPad(c, x, y, hot, t) { O(c, x + 3, y + 10, 30, 15, SH); O(c, x, y + 5, 30, 15, '#c99b6b'); O(c, x, y + 2, 29, 14, hot ? '#ffe08a' : '#fff2da'); c.save(); c.setLineDash([5, 4]); c.lineDashOffset = hot ? -t * 14 : 0; c.strokeStyle = hot ? '#d3402f' : '#b98552'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 2, 22, 10, 0, 0, TAU); c.stroke(); c.restore(); const k = hot ? '#d3402f' : '#a8743f'; S(c, x - 6, y + 2, x + 6, y + 2, 3.4, k); S(c, x, y - 3, x, y + 7, 3.4, k); }
function coils(c, t, m, x) { const s = statOf(t), R = rangeOf(t) - 6, col = t.lv === 4 && !t.br ? '#ffffff' : '#e3eaee'; for (const r of m.paths) for (let d = 30; d < r.len; d += 30) { const p = pointAt(r, d); if (Math.hypot(p.x - t.x, p.y - t.y) > R) continue; c.save(); c.translate(p.x, p.y); c.rotate(p.a + Math.PI / 2); for (const [w, q] of [[4.4, '#4a3a38'], [2, col]]) { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * .95, X = -20 + i * 1.55, Y = Math.sin(a) * 6; i ? c.lineTo(X + Math.cos(a) * 3.4, Y) : c.moveTo(X + 3.4, Y); } c.lineWidth = w; c.strokeStyle = q; c.stroke(); } c.restore(); } }

// ---------- the frame ----------
function drawGame(c, px, g, ui, t) {
  const m = MAPS[g.map]; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground(px, g.map), 0, 0); c.setTransform(px / W, 0, 0, px / W, 0, 0);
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
  const lk = g.fx.some(f => f.k === 'leak'); health(c, m.hq[0], Math.max(12, m.hq[1] - 128), lk ? 104 : 92, g.lives / g.max, `${g.lives} / ${g.max}`);
  g.foes.filter(f => FOES[f.type].boss).slice(0, 2).forEach((f, i) => { health(c, W / 2, 12 + i * 26, 340, f.hp / f.max, FOES[f.type].name); bar(c, f.x, f.y - (FOES[f.type].fly ? 56 : 66), 70, f.hp / f.max); });
  if (ui.spell && ui.mouse) range(ui.mouse.x, ui.mouse.y, ui.spell === 'rain' ? 85 : 30, '255,209,94');
}
