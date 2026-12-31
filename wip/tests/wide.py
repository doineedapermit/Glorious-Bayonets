p='/home/user/paper-towers/draw.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
r("function paintMap(c, m) {","function paintMap(c, m, B = [0, 0, W, H]) { // B: the part of the world to paint, so the land can run past the battlefield")
r("const road = m.paths.flatMap(p => p.pts), hq = m.hq, river = m.river && curve(m.river).pts,","""const [x0, y0, x1, y1] = B, BW = x1 - x0, BH = y1 - y0, area = BW * BH / (W * H), far = (a, b) => { const n = Math.hypot(a.x - b.x, a.y - b.y) || 1, v = []; for (let d = 1400; d > 0; d -= 12) v.push({ x: a.x + (a.x - b.x) / n * d, y: a.y + (a.y - b.y) / n * d }); return v; };
  const ways = m.paths.map(p => [...far(p.pts[0], p.pts[3]), ...p.pts]), road = ways.flat().filter(p => p.x > x0 - 60 && p.x < x1 + 60 && p.y > y0 - 60 && p.y < y1 + 60), hq = m.hq, rv = m.river && curve(m.river).pts, river = rv && [...far(rv[0], rv[3]), ...rv, ...far(rv[rv.length - 1], rv[rv.length - 4]).reverse()],""")
r("c.fillStyle = G; c.fillRect(0, 0, W, H);","c.fillStyle = G; c.fillRect(x0, y0, BW, BH);")
r("for (const [x, y, k] of [[60, 470, 200], [330, 40, 210], [860, 60, 190], [560, 440, 220], [930, 530, 170]]) blob(x, y, k,","for (let i = 0; i < 5 * area; i++) blob(rr(x0, x1), rr(y0, y1), rr(160, 230),")
r("i < 46; i++) blob(rr(0, W), rr(0, H)","i < 46 * area; i++) blob(rr(x0, x1), rr(y0, y1)")
r("(L.dead > .5 ? 26 : 13); i++) blob(rr(0, W), rr(0, H)","(L.dead > .5 ? 26 : 13) * area; i++) blob(rr(x0, x1), rr(y0, y1)")
r("i < 2600; i++) { const x = rr(0, W), y = rr(0, H);","i < 2600 * area; i++) { const x = rr(x0, x1), y = rr(y0, y1);")
r("m.paths.forEach(p => line(p.pts, w, col))","ways.forEach(p => line(p, w, col))")
r("for (let i = 0; i < 900 && k < n; i++)","for (let i = 0; i < 900 * area && k < n * area; i++)") if "for (let i = 0; i < 900 && k < n; i++)" in s else r("for (let i = 0, k = 0; i < 900 && k < n; i++)","for (let i = 0, k = 0; i < 900 * area && k < n * area; i++)")
r("const x = rr(16, W - 16), y = rr(22, H - 6);","const x = rr(x0 + 16, x1 - 16), y = rr(y0 + 22, y1 - 6);")
r("i < 260 && n < (L.dead > .5 ? 22 : 11); i++) { const x = rr(10, W - 10), y = rr(10, H - 10);","i < 260 * area && n < (L.dead > .5 ? 22 : 11) * area; i++) { const x = rr(x0, x1), y = rr(y0, y1);")
r("i < 600 && groves.length < 20; i++) { const x = r() * W, y = r() * H;","i < 600 * area && groves.length < 20 * area; i++) { const x = rr(x0, x1), y = rr(y0, y1);")
r("if (y < 8 || y > H + 10 ||","if (y < y0 + 8 || y > y1 + 10 ||")
r("i < 150; i++) { const x = r() * W, y = r() * H;","i < 150 * area; i++) { const x = rr(x0, x1), y = rr(y0, y1);")
r("""c.fillStyle = sun; c.fillRect(0, 0, W, H);""","""c.fillStyle = sun; c.fillRect(x0, y0, BW, BH);""")
r("c.fillStyle = 'rgba(10,12,48,.3)'; c.fillRect(0, 0, W, H);","c.fillStyle = 'rgba(10,12,48,.3)'; c.fillRect(x0, y0, BW, BH);")
r("c.createRadialGradient(W * .48, H * .45, H * .5, W / 2, H / 2, W * .68)","c.createRadialGradient(W * .48, H * .45, H * .5, W / 2, H / 2, Math.hypot(Math.max(-x0, x1 - W) + W / 2, Math.max(-y0, y1 - H) + H / 2) * 1.12)")
r("c.fillStyle = v; c.fillRect(0, 0, W, H); pen = old;","c.fillStyle = v; c.fillRect(x0, y0, BW, BH); pen = old;")
r("const grounds = new Map();","""// The battlefield plus the land around it, filling a canvas of w by h pixels with the world at ox, oy and scale k.
function paintLand(cv, map, { w, h, ox, oy, k }) { cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, ox, oy); paintMap(c, MAPS[map], [-ox / k, -oy / k, (w - ox) / k, (h - oy) / k]); }
const grounds = new Map();""")
r("c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground(px, g.map), 0, 0); c.setTransform(px / W, 0, 0, px / W, 0, 0);","""const V = ui.view || { w: px, h: px * H / W, ox: 0, oy: 0, k: px / W }, X0 = -V.ox / V.k, Y0 = -V.oy / V.k, VW = V.w / V.k, VH = V.h / V.k;
  c.setTransform(1, 0, 0, 1, 0, 0); if (ui.view) c.clearRect(0, 0, V.w, V.h); else c.drawImage(ground(px, g.map), 0, 0); c.setTransform(V.k, 0, 0, V.k, V.ox, V.oy);""")
r("i < 170; i++) { const x = (i * 137.5 - t * 190 % W + W * 2) % W, y = (i * 71.3 + t * (560 + i % 5 * 40)) % (H + 30) - 30;","i < 170 * VW * VH / W / H; i++) { const x = X0 + (((i * 137.5 - t * 190) % VW) + VW) % VW, y = Y0 + (i * 71.3 + t * (560 + i % 5 * 40)) % (VH + 30) - 30;")
r("c.fillStyle = 'rgba(230,50,35,.32)'; c.fillRect(0, 0, W, H);","c.fillStyle = 'rgba(230,50,35,.32)'; c.fillRect(X0, Y0, VW, VH);")
r("c.fillStyle = 'rgba(235,244,250,.22)'; c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { const x = (i * 137 + t * (60 + i % 5 * 22)) % W, y = (i * 71 + t * (90 + i % 7 * 20)) % H;","c.fillStyle = 'rgba(235,244,250,.22)'; c.fillRect(X0, Y0, VW, VH); for (let i = 0; i < 110; i++) { const x = X0 + (i * 137 + t * (60 + i % 5 * 22)) % VW, y = Y0 + (i * 71 + t * (90 + i % 7 * 20)) % VH;")
r("() => drawFoe(c, f, g.time)]);","() => { c.globalAlpha = Math.min(1, Math.max(0, f.d / 34)); drawFoe(c, f, g.time); c.globalAlpha = 1; }]);")
# rounder, smokier explosions
i=s.index("const r = (f.r || 40) * (1.1 - k * .45), sm"); j=s.index("else if (f.k === 'pop') { const col",i)
s=s[:i]+"""const r = (f.r || 40) * (1.05 - k * .35), sm = f.k === 'flak' ? ['#8d8f9c', '#5c5e6c'] : ['#a99784', '#6e5c4c'], y = f.y - 4 - (1 - k) * 8, puff = (grow, col) => { c.beginPath(); for (let i = 0; i < 7; i++) { const a = i * .9 + f.x, q = r * (.34 + i % 3 * .09) + grow, X = f.x + Math.cos(a) * r * .56, Y = y + Math.sin(a) * r * .42; c.moveTo(X + q, Y); c.arc(X, Y, q, 0, TAU); } c.fillStyle = col; c.fill(); }; puff(2.4, INK); puff(0, sm[1]); c.save(); c.translate(-r * .06, -r * .08); puff(-r * .1, sm[0]); c.restore(); if (k > .35) { const q = (k - .35) / .65, star = (R, col) => { const p = []; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9 + f.x, z = i % 2 ? R * .55 : R; p.push(f.x + Math.cos(a) * z, y + Math.sin(a) * z * .85); } P(c, p, col); }; star(r * .98 * q + 2, INK); star(r * .92 * q, '#f0642c'); star(r * .66 * q, '#ffb62e'); star(r * .4 * q, '#fff6c8'); } }
    """+s[j:]
s+="""
// ---------- icons for the round buttons, about 40 units wide ----------
const FX_ICON = { burn: 'fire', sticky: 'fire', hot: 'fire', slowhit: 'slow', mud: 'slow', shred: 'crack', vuln: 'crack', ric: 'ric', barrage: 'shells', cluster: 'shells', more: 'boom', nade: 'nade', mine: 'boom', strike: 'plane', stun: 'stun', snare: 'stun', head: 'aim', crit: 'aim', bounty: 'coin', bonds: 'coin', wide: 'boom', push: 'push', men: 'men', heal: 'heart', drill: 'blade', haste: 'haste', maps: 'map' };
function drawIcon(c, k) {
  const old = pen; pen = c; const shell = (x, y, r) => put(x, y, 1.1, r, () => { F('M-5,10 L-5,-6 Q0,-18 5,-6 L5,10Z', '#d8a93c', 4); F('M-5,-6 Q0,-18 5,-6Z', '#d8432f', 3); F(PG(-5, 10, -9, 16, 9, 16, 5, 10), '#6c7680', 2); }), I = {
    rain: () => { shell(-9, -5, .6); shell(9, 5, .6); }, shells: () => { shell(-11, 2, -.2); shell(11, 2, .2); shell(0, -3, 0); },
    help: () => { put(-8, 4, 1.05, 0, () => man({ coat: '#4f7fb0', hat: '#3b5f86' })); put(9, 8, 1.05, 0, () => man({ coat: '#4f7fb0', hat: '#3b5f86' })); }, men: () => { put(-8, 4, 1.05, 0, () => man({ coat: '#7b8350', hat: '#59633a' })); put(9, 8, 1.05, 0, () => man({ coat: '#7b8350', hat: '#59633a' })); },
    blow: () => { for (const x of [-9, 0, 9]) { F(RR(x - 4.500, -7, 9, 24, 2), '#d8432f', 4); } F(RR(-15, 1, 30, 6, 1), '#4a3428', 2); ln('M0,-8 Q2,-17 11,-16', 3.5, INK); ln('M0,-8 Q2,-17 11,-16', 1.6, '#f3ead2'); F(E(13, -16, 4), '#ffc83c', 2, 1.4); },
    pause: () => { F(RR(-10, -11, 7.500, 22, 2), '#fff6df', 3); F(RR(2.500, -11, 7.500, 22, 2), '#fff6df', 3); }, play: () => F('M-8,-12 L13,0 L-8,12Z', '#fff6df', 4),
    sound: () => { F('M-13,-5 L-6,-5 L2,-12 L2,12 L-6,5 L-13,5Z', '#fff6df', 4); ln('M7,-6 Q11,0 7,6 M11,-10 Q18,0 11,10', 3, '#fff6df'); }, mute: () => { F('M-13,-5 L-6,-5 L2,-12 L2,12 L-6,5 L-13,5Z', '#fff6df', 4); ln('M7,-5 L16,5 M16,-5 L7,5', 3.200, '#ff8a6a'); },
    foes: () => put(0, 8, 1.300, 0, () => man({ ...COAT.infantry, prop: 'none' })), menu: () => { ln('M-8,14 L-8,-14', 6, INK); ln('M-8,14 L-8,-14', 3, WOOD); F('M-7,-14 Q4,-19 15,-12 L11,-5 L15,2 Q4,-4 -7,1Z', '#d8432f', 5); },
    sell: () => { for (const [x, y] of [[-6, 4], [6, -3]]) { F(E(x, y, 11), '#f2b632', 4); F(E(x, y, 6), '#d8922a', 2, 1); } }, coin: () => { F(E(0, 0, 14), '#f2b632', 5); F('M-2,-8 L2,-8 L2,8 L-2,8Z', '#a8641c', 0, 0); }, heart: () => F('M0,15 C-24,-3 -16,-17 -7,-16 Q-1,-15 0,-9 Q1,-15 7,-16 C16,-17 24,-3 0,15Z', '#e8432f', 5),
    skull: () => { F('M-13,-3 Q-13,-17 0,-17 Q13,-17 13,-3 Q13,4 7,6 L7,13 L-7,13 L-7,6 Q-13,4 -13,-3Z', '#efe6d0', 5); pen.fillStyle = INK; pen.fill(E(-5, -3, 3.500, 4.200)); pen.fill(E(5, -3, 3.500, 4.200)); },
    fire: () => { F('M0,16 C-18,14 -15,-2 -7,-8 Q-6,-1 -2,-3 Q-4,-14 5,-18 Q4,-9 11,-3 C18,7 12,16 0,16Z', '#f0642c', 5); F('M0,14 C-9,12 -7,3 -1,-2 Q8,5 6,10 Q4,14 0,14Z', '#ffd35a', 2, 0); }, slow: () => { F(E(0, 7, 17, 8), '#6b4a34', 3); F('M-4,-14 L5,-14 L6,2 Q14,3 14,8 L-6,8Z', '#a8683a', 4); }, stun: () => { for (const [x, y, z] of [[-8, 5, .8], [8, 6, .8], [0, -7, 1.1]]) put(x, y, z, 0, () => F('M0,-10 L3,-3 L10,-3 L4.500,2 L6.500,9 L0,5 L-6.500,9 L-4.500,2 L-10,-3 L-3,-3Z', '#ffd35a', 3)); },
    crack: () => { F('M-14,-13 Q0,-19 14,-13 Q15,8 0,17 Q-15,8 -14,-13Z', '#9aa8b3', 6); ln('M2,-15 L-4,-5 L4,1 L-3,14', 3, INK); }, ric: () => { ln('M-16,-10 L0,8 L15,-9', 6.500, INK); ln('M-16,-10 L0,8 L15,-9', 3.500, '#ffd35a'); F('M17,-13 L16,-2 L6,-8Z', '#ffd35a', 2); F(RR(-12, 9, 24, 7, 2), '#7f8a92', 3); },
    boom: () => { const p = []; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9, z = i % 2 ? 10 : 18; p.push(Math.cos(a) * z, Math.sin(a) * z); } F(PG(...p), '#f0642c', 4); F(E(0, 0, 7), '#ffe08a', 0, 0); }, nade: () => { put(-2, 4, 1.500, .35, () => { ln('M0,14 L0,-2', 5, INK); ln('M0,14 L0,-2', 2.800, WOOD); F(RR(-5, -13, 10, 12, 2), '#56616b', 3); }); }, aim: () => { ln('M-17,0 L17,0 M0,-17 L0,17', 5, INK); ln('M-17,0 L17,0 M0,-17 L0,17', 2.400, '#fff6df'); pen.lineWidth = 6; pen.strokeStyle = INK; pen.stroke(E(0, 0, 11)); pen.lineWidth = 3; pen.strokeStyle = '#e8432f'; pen.stroke(E(0, 0, 11)); },
    push: () => { for (const x of [-9, 5]) F(`M${x - 5},-13 L${x + 9},0 L${x - 5},13 L${x - 1},0Z`, '#ff9a2e', 4); }, blade: () => put(0, 0, 1, .75, () => { F('M-3.500,4 L-3.500,-14 L0,-20 L3.500,-14 L3.500,4Z', '#dfe8ec', 3); F(RR(-8, 3, 16, 4, 1), GOLD, 1.500); F(RR(-2.500, 7, 5, 11, 1.500), WOOD, 2); }), haste: () => { for (const y of [6, -6]) F(`M-14,${y + 6} L0,${y - 8} L14,${y + 6} L0,${y}Z`, '#8fd14a', 3); }, up: () => { F('M0,-17 L16,1 L7,1 L7,15 L-7,15 L-7,1 L-16,1Z', '#8fd14a', 6); },
    map: () => { F('M-16,-11 L-5,-15 L6,-11 L16,-15 L16,11 L6,15 L-5,11 L-16,15Z', '#ecd9a4', 4); ln('M-11,6 Q-4,-6 3,3 T12,-6', 2.600, '#c23b2c'); }, plane: () => put(0, 2, .5, -.2, () => foeShape('plane', 0)),
  }; (I[k] || I.up)(); pen = old;
}
function drawFace(c, col, i) { const old = pen; pen = c; put(-1, 15, 1.250, 0, () => man({ coat: col, hat: ['#8a2a20', '#59633a', '#3b5f86', '#7a5130'][i % 4], mst: i % 2, prop: 'none' })); pen = old; }
"""
open(p,'w').write(s)
