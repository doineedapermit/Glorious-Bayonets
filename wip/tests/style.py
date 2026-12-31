import re
p='/home/user/paper-towers/draw.js';s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
def fn(name,new):
    global s
    i=s.index('function '+name+'('); j=s.index('\n}\n',i)+3 if '\n' in s[i:s.index('}\n',i)+1] else s.index('\n',i)+1
    s=s[:i]+new.strip('\n')+'\n'+s[j:]
r("EDGE = '#fff8e6', SH = 'rgba(20,16,24,.3)'","EDGE = '#fff8e6', SH = 'rgba(6,26,36,.3)'")
# sprites: no sticker outline, just a whisper of shadow so folds stay crisp
i=s.index("    const m = mk(), mc"); j=s.index("sprites.set(id, s);",i)
s=s[:i]+"""    s = mk(); const sc = s.getContext('2d'); if (white) { ac.setTransform(1, 0, 0, 1, 0, 0); ac.globalCompositeOperation = 'source-atop'; ac.fillStyle = 'rgba(255,255,255,.8)'; ac.fillRect(0, 0, a.width, a.height); }
    sc.shadowColor = 'rgba(8,24,34,.5)'; sc.shadowBlur = 2.2 * SC; sc.shadowOffsetX = SC * .5; sc.shadowOffsetY = SC * .9; sc.drawImage(a, 0, 0); """+s[j:]
s=s.replace("then given a pale cut edge","").replace("cut-out sprites: drawn once, given a pale cut edge, then reused","folded sprites: drawn once with a soft shadow, then reused")
# palettes: jewel-toned land, always a cream road
i=s.index("const LOOK = {"); j=s.index("};\n",i)+3
s=s[:i]+"""const LOOK = {
  poppy: { base: '#0f535c', hills: ['#15656c', '#1b757b', '#238689'], terrace: ['#2c9490', '#46aa9c'], side: '#0d454e', road: ['#c98d58', '#f6dfb8', '#fdeed3'], trees: [['#ff8b6b', '#e0573f'], ['#ffc45c', '#e79a2f'], ['#ff9fb4', '#df6c8b'], ['#6fd0b4', '#2f9a8a']], peak: ['#5cc0b0', '#1c6f78', '#fdf3df'], water: ['#1d6f95', '#123f63', '#0e3254'], glow: '255,226,160' },
  bridge: { base: '#1f4a35', hills: ['#275a3d', '#326c45', '#417e4c'], terrace: ['#5d9853', '#82b15f'], side: '#173a2b', road: ['#b9824e', '#f3dcb2', '#fcecd0'], trees: [['#ffb84d', '#e08a26'], ['#ff8a4f', '#d85a2b'], ['#ffd977', '#e5ac3a'], ['#a5cf6a', '#5f9a45']], peak: ['#a9cc7a', '#3b7148', '#fff3d6'], water: ['#4fb3c4', '#23809c', '#176581'], glow: '255,214,130' },
  ridge: { base: '#2d5f8a', hills: ['#3a739f', '#4d89b3', '#669fc4'], terrace: ['#9cc6de', '#d3e8f2'], side: '#21496e', road: ['#a98f86', '#efe0cf', '#fbf1e4'], trees: [['#ffffff', '#b9d3e6'], ['#e3f1f8', '#93b9d4'], ['#4f9fa8', '#2b6f7e'], ['#ffb3a0', '#de7c70']], peak: ['#e8f3f9', '#6f9fc2', '#ffffff'], water: ['#a9d9ee', '#5fa6cc', '#488fb8'], glow: '255,240,220' },
  night: { base: '#1a1f4b', hills: ['#22295c', '#2c3570', '#384385'], terrace: ['#4a55a0', '#6470b8'], side: '#12163a', road: ['#8d78a8', '#d9cbe4', '#ebe0f0'], trees: [['#7f8fe0', '#4a57a8'], ['#b98ae6', '#7a4fb0'], ['#58b0c9', '#2f7894'], ['#ff9fc0', '#c85f8c']], peak: ['#8a97e0', '#343f86', '#fff1c4'], water: ['#3f62b8', '#1c2f78', '#14235e'], glow: '190,200,255' },
  salient: { base: '#571f3f', hills: ['#6a294a', '#7f3555', '#97435f'], terrace: ['#c2606a', '#e58a78'], side: '#401530', road: ['#b87650', '#f7dcb6', '#feedd2'], trees: [['#ffc45c', '#e08f2c'], ['#ff7d6b', '#c9414a'], ['#8f5aa0', '#5f3577'], ['#ffb0a8', '#dc7480']], peak: ['#f29a86', '#8a3a58', '#fff0d6'], water: ['#c56b86', '#6b2a58', '#4e1c44'], glow: '255,190,130' },
};
"""+s[j:]
fn('paintMap',"""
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
""")
fn('paintTree',"""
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
""")
fn('hqShape',"""
function hqShape(c) {
  const wall = (x, y, w, h, roof) => { P(c, [x - w, y, x, y + 6, x, y - h, x - w, y - h - 4], '#fff5e0'); P(c, [x + w, y, x, y + 6, x, y - h, x + w, y - h - 4], '#dfb98f'); P(c, [x - w, y - 5, x, y + 1, x, y - 4, x - w, y - 10], '#f7b9a0'); P(c, [x + w, y - 5, x, y + 1, x, y - 4, x + w, y - 10], '#cf8a72'); P(c, [x - w - 7, y - h, x, y - h + 6, x, y - h - roof], '#ff7259'); P(c, [x + w + 7, y - h, x, y - h + 6, x, y - h - roof], '#c03a34'); P(c, [x - w - 7, y - h, x - w * .5, y - h + 3, x, y - h - roof], 'rgba(255,255,255,.22)'); P(c, [x - w * .66, y - h + 14, x - w * .3, y - h + 16, x - w * .3, y - h + 27, x - w * .66, y - h + 25], '#27566a'); P(c, [x + w * .66, y - h + 14, x + w * .3, y - h + 16, x + w * .3, y - h + 27, x + w * .66, y - h + 25], '#1c4254'); };
  P(c, [-54, 6, 0, 20, 0, 12, -48, 0], '#f0d3a4'); P(c, [54, 6, 0, 20, 0, 12, 48, 0], '#b98a5a'); P(c, [-48, 0, 0, 12, 48, 0, 0, -12], '#fbe6c0');
  wall(0, -6, 17, 78, 34); wall(-29, 0, 15, 44, 28); wall(29, 0, 15, 44, 28); wall(0, 6, 20, 40, 22);
  P(c, [-9, 9, 0, 12, 0, -16, -6, -13, -9, -6], '#5b3140'); P(c, [9, 9, 0, 12, 0, -16, 6, -13, 9, -6], '#3d1d2b'); S(c, 0, -117, 0, -136, 2.2, '#5b3140');
  for (let i = 0; i < 4; i++) for (const q of [-1, 1]) O(c, q * (47 - i * 9), 6 + i * 2.6, 6.6, 4.4, (i + (q > 0)) % 2 ? '#f0dcb0' : '#d8be88');
}
""")
i=s.index("function drawHQ("); j=s.index("\n}\n",i)+3
s=s[:i]+"""function drawHQ(c, m, lives, t, hit) {
  const [x, y] = m.hq; c.save(); c.translate(x + (hit ? Math.sin(t * 70) * 3 : 0), y); c.scale(.94, .94); P(c, [-46, 8, 46, 10, 98, 34, -4, 34], SH); sprite(c, 'hq', [-60, -142, 122, 168], hqShape);
  const f = Math.sin(t * 3) * 3; P(c, [1, -136, 15, -132 + f * .5, 15, -121 + f * .5, 1, -123], '#ffd66e'); P(c, [15, -132 + f * .5, 29, -135 + f, 24, -128 + f, 29, -120 + f, 15, -121 + f * .5], '#eda92f'); c.restore();
}
"""+s[j:]
fn('health',"""
function health(c, x, y, w, k, label) { // the big bar: headquarters and bosses
  k = Math.max(0, k); c.fillStyle = 'rgba(4,20,30,.35)'; c.beginPath(); c.roundRect(x - w / 2 - 1, y + 1, w + 6, 23, 11); c.fill(); c.fillStyle = '#fff5e0'; c.beginPath(); c.roundRect(x - w / 2 - 4, y - 4, w + 8, 23, 11); c.fill(); c.fillStyle = '#5a3040'; c.beginPath(); c.roundRect(x - w / 2, y, w, 15, 7); c.fill();
  if (k) { c.fillStyle = k > .6 ? '#3fae62' : k > .3 ? '#f09a24' : '#e8402c'; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(12, w * k), 15, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.roundRect(x - w / 2 + 3, y + 2, Math.max(6, w * k - 6), 4, 2); c.fill(); }
  c.font = '800 13px Grandstander, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(43,20,32,.75)'; c.lineJoin = 'round'; c.strokeText(label, x, y + 12.5); c.fillStyle = '#fff'; c.fillText(label, x, y + 12.5);
}
""")
i=s.index("function bar("); j=s.index("\n",i)
s=s[:i]+"function bar(c, x, y, w, k, good) { k = Math.max(0, k); c.fillStyle = '#10313a'; c.beginPath(); c.roundRect(x - w / 2 - 1.5, y - 1.5, w + 3, 7.5, 3.5); c.fill(); if (!k) return; c.fillStyle = good ? '#6cc4ff' : k > .6 ? '#6fdc7a' : k > .3 ? '#ffc04a' : '#ff5a48'; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(3, w * k), 4.5, 2.2); c.fill(); }"+s[j:]
fn('drawTag',"""
function drawTag(c, t) {
  const T = TOWERS[t.kind], y = t.y + 21; c.font = '800 11px Grandstander, sans-serif'; const w = c.measureText(T.name).width + 14; c.fillStyle = 'rgba(4,20,30,.3)'; c.beginPath(); c.roundRect(t.x - w / 2 + 1.5, y + 2, w, 16, 8); c.fill(); c.fillStyle = T.color; c.beginPath(); c.roundRect(t.x - w / 2, y, w, 16, 8); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(T.name, t.x, y + 12);
}
""")
s=re.sub(r"\[\[6, INK\], \[3, n === 4","[[5, 'rgba(16,49,58,.8)'], [2.6, n === 4",s)
i=s.index("function paintGround("); j=s.index("\n}\n",i)+3
s=s[:i]+"""function paintGround(c, x, y, k) {
  if (k === 'high') { P(c, [x - 40, y + 22, x + 46, y + 24, x + 84, y + 42, x, y + 40], SH); for (const [w, h, a, b] of [[50, 0, '#e9c690', '#b98a5a'], [41, 9, '#fbe6c0', '#d3a878']]) { P(c, [x - w, y + 20 - h, x, y + 32 - h, x, y + 20 - h, x - w + 5, y + 9 - h], a); P(c, [x + w, y + 20 - h, x, y + 32 - h, x, y + 20 - h, x + w - 5, y + 9 - h], b); P(c, [x - w + 5, y + 9 - h, x, y + 20 - h, x + w - 5, y + 9 - h, x, y - 5 - h], '#fff2da'); } }
  if (k === 'mud') { O(c, x, y + 6, 47, 25, '#6f4630'); O(c, x + 1, y + 8, 43, 21, '#4a2c26'); O(c, x + 1, y + 9, 36, 16, '#5d3a2d'); for (const [a, b, w] of [[-30, 14, 7], [29, 4, 6], [20, 21, 8], [-22, -4, 5]]) { O(c, x + a, y + b, w, w * .45, '#8f6146'); O(c, x + a - 1, y + b - 1, w * .5, w * .2, '#c49473'); } }
  if (k === 'front') { O(c, x + 3, y + 10, 47, 25, SH); O(c, x, y + 6, 47, 25, '#a8322c'); O(c, x, y + 4, 45, 23, '#f4614a'); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, d = q => [x + Math.cos(q) * 45, y + 4 + Math.sin(q) * 23]; P(c, [x + Math.cos(a) * 31, y + 4 + Math.sin(a) * 15, ...d(a + .17), ...d(a - .17)], i % 2 ? '#ffd66e' : '#fff2da'); } }
}
"""+s[j:]
i=s.index("function drawPad("); j=s.index("\n",i)
s=s[:i]+"function drawPad(c, x, y, hot, t) { O(c, x + 4, y + 10, 30, 16, SH); O(c, x, y + 5, 30, 16, '#d3a878'); O(c, x, y + 1, 30, 15.5, hot ? '#ffd15e' : '#f3d9b0'); O(c, x, y, 26, 13, hot ? '#fff0c0' : '#fff6e4'); c.save(); c.setLineDash([4, 4]); c.lineDashOffset = hot ? -t * 14 : 0; c.strokeStyle = hot ? '#d3473a' : '#cfa172'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, 20, 9.4, 0, 0, TAU); c.stroke(); c.restore(); const k = hot ? '#d3473a' : '#b98552'; S(c, x - 5, y, x + 5, y, 2.8, k); S(c, x, y - 4, x, y + 4, 2.8, k); }"+s[j:]
# drifting cloud shadows
r("  const range = (x, y, r, col = '255,255,255')","  for (let i = 0; i < 3; i++) { const x = (i * 430 + t * (7 + i * 2)) % (W + 420) - 210, y = 110 + i * 170; for (const [a, b, q] of [[-60, 6, 62], [0, -8, 84], [66, 8, 58]]) O(c, x + a, y + b, q, q * .42, 'rgba(6,16,40,.07)'); }\n  const range = (x, y, r, col = '255,255,255')")
r("m.hq[1] - 128)","m.hq[1] - 154)")
# foes: brighter folded cloth so they pop off the cream road
r("const SLATE = ['#8b7bb5', '#5f4f8c'];","const SLATE = ['#a77bc9', '#6f3f96'];")
open(p,'w').write(s)
q='/home/user/paper-towers/index.html';h=open(q).read()
h=h.replace("--deep:#123f45;--deeper:#0b2c31;--paper:#fff1d8;--fold:#e0bf8c;--ink:#2b1d22","--deep:#0d4650;--deeper:#08343c;--paper:#fff1d8;--fold:#ecd0a4;--ink:#3b2028").replace("#5b2a2a;border:3px solid var(--ink)","#5a3040;border:3px solid #fff5e0")
h=h.replace("height:24px;border-radius:6px;background","height:24px;border-radius:12px;background")
open(q,'w').write(h)
