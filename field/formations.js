// Where each man stands, in every formation, and who he is. Pure: the same unit and form always give the same places.
// Owner: crowds.
// Men are numbered file by file from the left of the line, front rank first, and keep that number in every form. So a line folds into a column,
// curls up into a square or streams off down a road without the ranks walking through each other, and a dead man leaves a hole his rear-rank man steps into.
// Measures (French regulation of 1791 and its cousins): a file takes .56 m, a rank .65 m with its pack, file closers two paces behind the last rank,
// drums fifteen paces and the commander thirty paces behind the line; a trooper takes 1 m of front, and ranks of horse follow at a length.
(() => {
const F = FIELD, PI = Math.PI, W = PI * 2, { sin, cos, min, max, ceil, floor, round, abs, sqrt, hypot, sign, atan2 } = Math, { clamp, lerp, ease } = F;
const R = {}; F.ROLE.forEach((n, i) => R[n] = i);
const COMPANIES = { fr: 6, ru: 8, at: 6, uk: 10, pt: 6, pr: 8, es: 6, pl: 6, tr: 5 }, RANKS = { uk: 2, pt: 2 };
const NUM = ['ranks', 'front', 'file', 'rank', 'gap', 'width'];
const same = (a, b) => { if (a === b) return true; if (!a || !b || a.kind !== b.kind) return false; for (const k of NUM) if (a[k] !== b[k]) return false; return true; };

F.module('formations', () => {
  const rosters = new Map(), layouts = new Map();
  // ---------- who is in the unit: men in the ranks (number 0..R-1, file by file from the left), then those outside them ----------
  const roster = u => { const size = max(1, u.start || u.men || 1, u.men || 0), key = u.id + '|' + size + u.arm + u.type + (u.colours ?? '') + (u.guns && u.arm === 'guns' ? 'g' : ''); let ro = rosters.get(key); if (ro) return ro;
    const horse = u.arm === 'horse', man = horse ? R.rider : R.private, r0 = horse ? 2 : RANKS[u.nation] || 3, rnd = F.random(F.hash(u.id) ^ 0x51ed), role = new Uint8Array(size).fill(man), extra = []; let C = u.companies || (horse ? max(1, round(size / 140)) : size < 60 ? 1 : clamp(round(size / 90), 1, COMPANIES[u.nation] || 6)), ranked = size;
    const add = (what, c, s, d, side = 0) => extra.push({ role: what, c, s, d, side });   // company, place along its front 0..1, metres behind the last rank
    if (size >= 60) { if (horse) for (let c = 0; c < C; c++) { add(R.officer, c, .5, -9); for (const s of [.14, .38, .63, .87]) add(R.officer, c, s, -5.6); for (const s of [.3, .7]) add(R.trumpeter, c, s, 8); for (let i = 0; i < 4; i++) add(R.rider, c, (i + .5) / 4, 3.1); }
      else { for (let c = 0; c < C; c++) { add(R.officer, c, .5, 1.35); for (const s of [.1, .3, .7, .9]) add(R.nco, c, s, 1.35); add(R.drummer, c, c < C / 2 ? .3 : .7, 9.5, 1); if (c % 2) add(R.drummer, c, .5, 9.5, 1); }
        if (size >= 300) { add(R.general, (C - 1) >> 1, .98, 19, 2); add(R.officer, (C - 1) >> 1, .8, 15, 2); for (let i = 0; i < 4; i++) add(R.pioneer, C - 1, .3 + i * .1, 6, 3); } } ranked = size - extra.length; }
    const files = ceil(ranked / r0), edge = new Uint16Array(C + 1); for (let c = 0; c <= C; c++) edge[c] = round(c * files / C);
    const mark = (f, k, v) => { const i = f * r0 + k; if (i >= 0 && i < ranked) role[i] = v; };
    if (size >= 60 && !horse) for (let c = 0; c < C; c++) { mark(edge[c + 1] - 1, 0, R.officer); mark(edge[c + 1] - 1, r0 - 1, R.nco); mark(edge[c], 0, R.nco); }
    else if (!horse && size > 5) { mark(0, 0, R.officer); mark(files - 1, 0, R.nco); mark(0, 1, R.drummer); }
    const flags = u.colours ?? (horse ? 0 : 1), mid = files >> 1; for (let k = 0; k < flags; k++) { mark(mid - k, 0, R.colour); if (size >= 60) { mark(mid - k - 1, 0, R.nco); mark(mid + 1, 0, R.nco); } }
    for (let e = 0; e < extra.length; e++) role[ranked + e] = extra[e].role;
    // the order in which they fall: chance, the front rank a little oftener; the colour is always picked up again
    const w = Array.from({ length: size }, (_, i) => [i < ranked ? rnd() - (i % r0 ? 0 : .12) + (role[i] === R.colour ? 9 : 0) : .25 + rnd() + (role[i] === R.general ? 5 : 0), i]).sort((a, b) => b[0] - a[0]), last = new Uint16Array(size); w.forEach(([, i], k) => last[i] = k);   // man i is on his feet while last[i] < men
    ro = { size, ranked, r0, files, C, edge, role, extra, last, horse, step: max(r0 * 4, round(size * .04)) }; rosters.set(key, ro); return ro; };

  // ---------- the ground plan of a form: (file, metres behind the front rank) -> right, forward, turn ----------
  const P = [0, 0, 0];
  const plan = (u, form, ro, files, r) => { const horse = ro.horse, kind = form.kind, fw = form.file || (horse ? 1 : .56), rd = form.rank || (horse ? 3.2 : .68), deep = (r - 1) * rd, mid = (files - 1) / 2, C = ro.C, full = ro.files * ro.r0 / r;
    const set = (x, y, a) => { P[0] = x; P[1] = y; P[2] = a; return P; };
    if (kind === 'line') { const gap = form.gap ?? (horse ? 8 : .9), squeeze = form.width && !form.file ? form.width / max(1, full * fw + gap * (C - 1)) : 1, per = files / C; return { fw, rd, deep, at: (f, d) => { const c = clamp(floor(f / per + 1e-6), 0, C - 1); return set(((f - mid) * fw + (c - (C - 1) / 2) * gap) * squeeze, -d, 0); } }; }
    if (kind === 'column' || kind === 'mass') { // the middle of the line leads and the wings follow: the French column of attack
      const front = max(2, min(files, form.front || ceil(full / (horse ? 4 : max(2, round(C / 2)))))), half = front / 2, gap = kind === 'mass' ? (horse ? 3 : 1.9) : form.gap ?? (horse ? max(8, front * fw * .5) : front * fw * .5), pitch = deep + gap; return { fw, rd, deep, pitch, at: (f, d) => { const s = f - mid, q = abs(s), k = max(0, floor(q / half + (s < 0 ? -1e-6 : 1e-6))); return set(sign(s || 1) * (q - k * half) * fw, -k * pitch - d, 0); } }; }
    if (kind === 'march') { // sections behind each other, right in front; the last files of the line come last
      const front = max(1, form.front || (horse ? 4 : 6)), xw = fw * (horse ? 1.25 : 1.2), rr = horse ? 3.3 : form.rank || 1, head = ro.extra.length && !horse ? 7 : 0; return { fw: xw, rd: rr, deep: (r - 1) * rr, road: true, front, at: (f, d) => { const g = files - 1 - f, k = floor(g / front + 1e-6); return set(-((g - k * front) - (front - 1) / 2) * xw, -head - k * r * rr - d, 0); } }; }
    if (kind === 'square') { const n = files / 4, L = n * fw, hold = r * rd + .2, depth = L + 2 * hold; return { fw, rd, deep, side: L, depth, at: (f, d) => { const s = f - mid, q = abs(s), g = sign(s || 1), h = n / 2; if (q <= h) return set(s * fw, -d, 0); if (q <= h + n) return set(g * (L / 2 - d), -hold - (q - h) * fw, -g * PI / 2); return set(g * (L / 2 - (q - h - n) * fw), -depth + d, -g * PI); } }; }
    return { fw, rd, deep }; };

  const noise = (seed, x) => { const i = floor(x), t = x - i, h = k => { let q = Math.imul(k ^ seed, 0x5bd1e995); q ^= q >>> 13; q = Math.imul(q, 0x5bd1e995); return ((q ^ q >>> 15) >>> 0) / 4294967296; }; return lerp(h(i), h(i + 1), t * t * (3 - 2 * t)); };
  // ---------- foot and horse ----------
  const troops = (u, form, older) => { const ro = roster(u), n = min(u.men | 0, ro.size), kind = form.kind || 'line', r = max(1, form.ranks || (kind === 'open' || kind === 'crowd' ? ro.r0 : ro.horse ? 2 : ro.r0)), fl = F.hash(u.id);
    const lost = floor((ro.size - n) / ro.step), mq = min(ro.size, ro.size - (older ? lost - 1 : lost) * ro.step), id = new Uint16Array(n), role = new Uint8Array(n), rank = new Uint8Array(n), file = new Float32Array(n), at = new Float32Array(n * 3); let k = 0, p = 0;
    for (let i = 0; i < ro.ranked; i++) if (ro.last[i] < mq) p++; const files = max(1, ceil(p / r)), pl = plan(u, form, ro, files, r), S = F.random(fl ^ 77);
    const put = (i, f, j, x, y, a) => { id[k] = i; role[k] = ro.role[i]; rank[k] = j; file[k] = f; at[k * 3] = x; at[k * 3 + 1] = y; at[k * 3 + 2] = a; k++; };
    if (pl.at) { // close order: men fill their file from the front, officers and colours first in it; rear ranks show the losses until the line closes up
      const F0 = []; let f = 0, seen = 0; const flush = () => { F0.sort((a, b) => a[1] - b[1]); for (let j = 0; j < F0.length; j++) { const q = pl.at(f, j * pl.rd); put(F0[j][0], f, j, q[0], q[1], q[2]); } F0.length = 0; f++; };
      for (let i = 0; i < ro.ranked; i++) { if (ro.last[i] >= mq) continue; if (ro.last[i] < n) { const w = ro.role[i]; F0.push([i, (w === R.colour ? -20 : w === R.officer ? -10 : 0) + seen % r]); } if (++seen % r === 0) flush(); } if (seen % r) flush();
      const E = ro.extra; let road = 0, side = 0; for (let e = 0; e < E.length; e++) { const i = ro.ranked + e; if (ro.last[i] >= n) continue; const x = E[e], ff = clamp((x.c + x.s) * files / ro.C - .5, 0, files - 1); let q;
        if (kind === 'march' && !ro.horse) { if (x.side) { const c = x.side === 2 ? 0 : x.side === 3 ? 1 : 2, j = road++; q = c === 0 ? [x.role === R.general ? .4 : -1.1, 0, 0] : c === 1 ? [((x.s * 10 | 0) % 2 - .5) * 1.1, -2.4 - ((x.s * 10 | 0) > 4 ? 1.1 : 0), 0] : [(j % 4 - 1.5) * .8, -4.7 - (j >> 2 & 1) * 1.1, 0]; } else { const b = pl.at(ff, 0); side++; q = [(side % 2 ? 1 : -1) * (pl.front * pl.fw / 2 + .55), b[1] - .4, 0]; } }
        else if (kind === 'square' && x.side) { const a = e * 2.4, d = x.role === R.general ? 0 : x.side === 2 ? 1.9 : 3.2 + (e % 3); q = [cos(a) * d, -pl.depth / 2 + sin(a) * d * .7, x.side === 2 ? 0 : a]; }
        else if (kind === 'column' || kind === 'mass') { if (x.side) q = [(x.side === 2 ? 1 : x.side === 3 ? -1 : (e % 2 ? 1 : -1)) * (pl.at(files / 2 - .5, 0), (form.front || 30) * pl.fw / 2 + 2.5 + (x.side === 2 ? x.d - 15 : 0)), -(x.side === 1 ? 3 + e * 1.1 % 13 : x.side === 3 ? 2 + (x.s * 10 - 2) * 1.2 : 1.5), 0]; else { const b = pl.at(ff, 0); q = [b[0], b[1] - pl.deep - min(1.35, kind === 'mass' ? .8 : 1.35), 0]; } }
        else if (x.d < 0) { const b = pl.at(ff, 0); q = [b[0], b[1] - x.d, 0]; } else { const b = pl.at(ff, pl.deep + x.d), w = kind === 'square' ? .9 : 1; q = [b[0] * w, kind === 'square' ? lerp(-pl.depth / 2, b[1], w) : b[1], b[2]]; }
        put(i, ff, 9, q[0], q[1], q[2]); } }
    else if (kind === 'open') { // two thirds in a loose chain of pairs, one behind the other; the rest in small closed groups sixty metres back
      const width = form.width || n * 1.4, N = ro.size, chain = N < 40 ? N : round(N * .66), pairs = ceil(chain / 2), groups = max(1, round((N - chain) / 14)); for (let i = 0; i < N; i++) { const a = S(), b = S(), c = S(); if (ro.last[i] >= n) continue; if (i < chain) { } const t = (i + .5) / N, held = N >= 40 && i % 3 === 2, pr = held ? 0 : N < 40 ? i >> 1 : floor((i - floor((i + 1) / 3)) / 2), second = held ? 0 : N < 40 ? i % 2 : (i - floor((i + 1) / 3)) % 2;
        if (!held) { const s = (pr + .5) / pairs - .5, bow = noise(fl, s * 9) * 9 - 4.5 + noise(fl + 5, s * 31) * 4; put(i, pr, second, s * width + (a - .5) * 2 + second * 1.3, bow - second * 3.2 - b * 1.2, (c - .5) * .5); }
        else { const g = min(groups - 1, floor(t * groups)), j = floor((i - g * N / groups) / 3), cols = 5; put(i, 1000 + g * 20 + j, 8, ((g + .5) / groups - .5) * width * .8 + (j % cols - 2) * .75, -62 - floor(j / cols) * .9 - noise(fl + 9, g) * 12, (c - .5) * .3); } } }
    else { // a broken unit: the front of the flight thick, a long tail, little knots round an officer or a friend
      const w = form.width || sqrt(ro.size) * 2, N = ro.size; for (let i = 0; i < N; i++) { const a = S(), b = S(), c = S(), d = S(); if (ro.last[i] >= n) continue; const s = (i + .5) / N - .5, knot = floor(i / 7), lone = a < .3, kx = noise(fl, knot * 1.7) - .5, ky = noise(fl + 3, knot * 2.3); const x = s * w * 1.1 + kx * w * .5 + (lone ? (b - .5) * w * .5 : (b - .5) * 3.6), y = -Math.pow(ky, 1.5) * w * 2.3 + (lone ? (c - .5) * w * .9 : (c - .5) * 4.5); put(i, i, 9, x, y, (d - .5) * .7 - s * .35); } }
    // closing up takes a little while: over the next few losses the files drift from the old dressing to the new, instead of jumping
    const since = (ro.size - n) % ro.step, ease8 = min(10, ro.step - 1); if (pl.at && !older && lost > 0 && since < ease8) { const o = troops(u, form, true), t = (since + 1) / (ease8 + 1), put2 = new Int32Array(ro.size).fill(-1); for (let i = 0; i < o.n; i++) put2[o.id[i]] = i; for (let i = 0; i < k; i++) { const j = put2[id[i]]; if (j < 0) continue; const a = i * 3, b = j * 3; if (hypot(at[a] - o.at[b], at[a + 1] - o.at[b + 1]) > 9) continue; at[a] = lerp(o.at[b], at[a], t); at[a + 1] = lerp(o.at[b + 1], at[a + 1], t); at[a + 2] = F.turn(o.at[b + 2], at[a + 2], t); } }
    return { n: k, id, role, rank, file, at, world: false, road: !!pl.road, kind, size: ro.size, ranked: ro.ranked, r, fw: pl.fw, rd: pl.rd, close: !!pl.at }; };

  // ---------- guns. A gun's people and horses keep their number too: gun, limber, caisson, their horses with drivers, the crew, and officers ----------
  const PITCH = 34, PAIR = 2.75, HITCH = 2.6;
  const battery = (u, form) => { const G = max(1, u.guns || round((u.men || 90) / 22)), G0 = max(G, round((u.start || u.men || 90) / 30)), lb = form.kind === 'limbered', gap = form.gap || (form.width ? form.width / G : 15), horse = u.type === 'horse', share = clamp((u.men || 0) / max(1, u.start || u.men || 1)), L = [], put = (role, gun, post, x, y, a = 0, ride = 0) => L.push(role, gun, post, x, y, a, ride); void G0;
    const team = (x, y, pairs, g, post) => { for (let k = 0; k < pairs; k++) { const f = y + 2.75 + k * PAIR; put(R.driver, g, post + k * 2, x - .48, f); put(R.teamhorse, g, post + k * 2 + 1, x + .48, f); } };
    const crew = max(4, round((horse ? 7 : 9) * (.45 + .55 * share))), POST = [[1.25, 1.35], [-1.25, 1.35], [1.05, -1.1], [-1.1, -1.2], [.35, -3.3], [-1.9, -4.6], [1.7, -7.5], [-1.5, -12], [2.6, -16]];
    for (let g = 0; g < G; g++) { const x = lb ? 0 : (g - (G - 1) / 2) * gap, y = lb ? -7 - g * PITCH : 0;
      if (lb) { put(R.limber, g, 0, 0, y); put(R.gun, g, 1, 0, y - HITCH, PI); team(0, y, 3, g, 10); put(R.caisson, g, 2, 0, y - 17.2); team(0, y - 17.2, 2, g, 20); }
      else { put(R.limber, g, 0, x, -22); put(R.gun, g, 1, x, 0); team(x, -22, 3, g, 10); put(R.caisson, g, 2, x, -56); team(x, -56, 2, g, 20); }
      for (let k = 0; k < crew; k++) { const s = k % 2 ? -1 : 1; if (lb) put(R.gunner, g, 40 + k, horse ? s * 1.9 : s * 1.75, y + (horse ? 3 - (k >> 1) * 2.9 : 3.4 - (k >> 1) * 1.5), 0, horse ? 1 : 0); else put(R.gunner, g, 40 + k, x + POST[k][0], POST[k][1], k < 2 ? -POST[k][0] * .9 : k === 4 ? 0 : k > 5 ? 0 : -POST[k][0] * .35); if (horse) put(R.teamhorse, g, 60 + k, lb ? s * 1.9 : x + 4.2 + (k % 3) * 1.1, lb ? y + 3 - (k >> 1) * 2.9 : -17 - floor(k / 3) * 2.9); }
      if (g % 2 === 0) put(R.officer, g, 80, lb ? 2.6 : x + gap / 2, lb ? y + 6 : -3.5, 0); }
    put(R.officer, 0, 81, lb ? -1.2 : 0, lb ? 3 : -11); put(R.trumpeter, 0, 82, lb ? 1.2 : 2.6, lb ? 2 : -12.5);
    const n = L.length / 7, o = { n, id: new Uint16Array(n), role: new Uint8Array(n), rank: new Uint8Array(n), gun: new Uint8Array(n), file: new Float32Array(n), ride: new Uint8Array(n), at: new Float32Array(n * 3), world: false, road: lb, kind: form.kind, guns: G, size: n, close: false, battery: true };
    for (let i = 0; i < n; i++) { const q = i * 7; o.role[i] = L[q]; o.gun[i] = L[q + 1]; o.id[i] = i; o.file[i] = i; o.rank[i] = L[q + 2]; o.at[i * 3] = L[q + 3]; o.at[i * 3 + 1] = L[q + 4]; o.at[i * 3 + 2] = L[q + 5]; o.ride[i] = L[q + 6]; } return o; };

  // the drill of unlimbering and limbering up, as a train that drives along a path. Fills at (right, forward, turn) and run (metres gone, moving 0..1)
  const roads = new Map();
  const way = pts => { const xy = [pts[0]]; for (const p of pts.slice(1)) { const q = xy[xy.length - 1]; if (hypot(p[0] - q[0], p[1] - q[1]) > .05) xy.push(p); } const s = [0]; for (let i = 1; i < xy.length; i++) s.push(s[i - 1] + hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1])); return { xy, s, length: s[s.length - 1] }; };
  const on = (w, d, out) => { const { xy, s } = w; let a = 0, b = s.length - 1; if (d <= 0) b = 1; else if (d >= w.length) a = b - 1; else while (b - a > 1) { const m = a + b >> 1; s[m] <= d ? a = m : b = m; } const l = s[b] - s[a], t = (d - s[a]) / l, dx = xy[b][0] - xy[a][0], dy = xy[b][1] - xy[a][1]; out[0] = xy[a][0] + dx * t; out[1] = xy[a][1] + dy * t; out[2] = atan2(-dx, dy); return out; };   // turn is anticlockwise from forward
  const bend = (a, ha, b, hb, k = 24) => { const l = hypot(b[0] - a[0], b[1] - a[1]) * .5, o = [], A = [a[0] - sin(ha) * l, a[1] + cos(ha) * l], B = [b[0] + sin(hb) * l, b[1] - cos(hb) * l]; for (let i = 0; i <= k; i++) { const t = i / k, u = 1 - t; o.push([0, 1].map(j => u * u * u * a[j] + 3 * u * u * t * A[j] + 3 * u * t * t * B[j] + t * t * t * b[j])); } return o; };
  const arc = (cx, cy, r, a0, a1) => Array.from({ length: 13 }, (_, i) => { const a = lerp(a0, a1, i / 12); return [cx + cos(a) * r, cy + sin(a) * r]; });
  const q1 = [0, 0, 0], q2 = [0, 0, 0];
  const drill = (u, was, form, mix, at, run) => { const key = u.id + '|' + (u.guns || 0) + u.men + was.kind + form.kind + (form.gap || was.gap || 0); let D = roads.get(key); const A = layout(u, was), B = layout(u, form), up = was.kind === 'limbered'; if (A.n !== B.n || was.kind === form.kind) return false;
    if (!D) { D = []; const M = up ? B : A, K = up ? A : B; for (let g = 0; g < A.guns; g++) { let il = -1, ic = -1; for (let i = 0; i < A.n; i++) if (A.gun[i] === g) { if (A.role[i] === R.limber) il = i; if (A.role[i] === R.caisson) ic = i; } const X = M.at[il * 3], Y = K.at[il * 3 + 1], Yc = K.at[ic * 3 + 1], c = { X, Y, il, ic };
      if (up) { const a = [[0, Y - 20], ...bend([0, Y], 0, [X - 7, -5], 0), ...arc(X - 3.5, 2, 3.5, PI, 0), [X, -2.6]], w = way(a); c.start = 20; c.drop = w.length; const z = [...a, ...bend([X, -3], PI, [X + 6, -24], PI, 10), ...arc(X + 3, -30, 3, 0, -PI), [X, -22]]; c.way = way(z); c.end = c.way.length; c.cais = way([[0, Yc - 20], ...bend([0, Yc], 0, [X, -58], 0), [X, -56]]); c.c0 = 20; }
      else { const a = [[X, -42], [X, -22], ...bend([X, -21], 0, [X + 7, -6], 0, 10), ...arc(X + 3.5, -2.6, 3.5, 0, PI)], w = way(a); c.start = 20; c.drop = w.length; const z = [...a, [X, -6], ...arc(X + 4, -14, 4, PI, PI * 2).map(q => q), ...bend([X + 8, -13], 0, [0, Y], 0, 24), [0, Y + .1]]; c.way = way(z); c.end = c.way.length; c.cais = way([[X, -76], ...bend([X, -56], 0, [0, Yc], 0), [0, Yc + .1]]); c.c0 = 20; }
      D.push(c); } if (roads.size > 200) roads.clear(); roads.set(key, D); }
    const T1 = .58, T2 = .68, e = t => t * .6 + .4 * t * t * (3 - 2 * t); for (let i = 0; i < A.n; i++) { const c = D[A.gun[i]], ro = A.role[i], post = A.rank[i], k = i * 3; let s = mix < T1 ? lerp(c.start, c.drop, e(mix / T1)) : mix < T2 ? c.drop : lerp(c.drop, c.end, e((mix - T2) / (1 - T2))), go = mix > 0 && (mix < T1 || mix > T2) ? 1 : 0; const hooked = up ? mix < T1 : mix > T1;
      if (ro === R.caisson || post >= 20 && post < 40) { s = lerp(c.c0, c.cais.length, e(mix)); go = mix > 0 && mix < 1 ? 1 : 0; const L2 = A.at[c.ic * 3 + 1]; on(c.cais, s + A.at[k + 1] - L2, q1); const lx = A.at[k] - A.at[c.ic * 3]; at[k] = q1[0] + cos(q1[2]) * lx; at[k + 1] = q1[1] + sin(q1[2]) * lx; at[k + 2] = q1[2]; }
      else if (ro === R.limber || post >= 10 && post < 20) { const f = A.at[k + 1] - A.at[c.il * 3 + 1], lx = A.at[k] - A.at[c.il * 3]; on(c.way, s + f, q1); at[k] = q1[0] + cos(q1[2]) * lx; at[k + 1] = q1[1] + sin(q1[2]) * lx; at[k + 2] = q1[2]; }
      else if (ro === R.gun) { if (hooked) { on(c.way, s - HITCH, q1); at[k] = q1[0]; at[k + 1] = q1[1]; at[k + 2] = q1[2] + PI; } else { const M = up ? B : A; at[k] = M.at[k]; at[k + 1] = M.at[k + 1]; at[k + 2] = M.at[k + 2]; go = 0; } if (!hooked) go = 0; }
      else { const M = up ? B : A, K = up ? A : B, t = up ? ease(T1 - .02, T1 + .14, mix) : 1 - ease(T1 - .2, T1, mix); on(c.way, s - HITCH + (K.at[k + 1] - K.at[c.il * 3 + 1]) * .9, q1); const lx = K.at[k] * 1.1, x = q1[0] + cos(q1[2]) * lx, y = q1[1] + sin(q1[2]) * lx; at[k] = lerp(x, M.at[k], t); at[k + 1] = lerp(y, M.at[k + 1], t); at[k + 2] = F.turn(q1[2], M.at[k + 2], t); const ends = up ? mix < 1e-3 ? 1 : 0 : mix > .999 ? 1 : 0; if (ends) { at[k] = K.at[k]; at[k + 1] = K.at[k + 1]; at[k + 2] = K.at[k + 2]; } go = t > 0 && t < 1 ? 1 : t >= 1 ? 0 : go; }
      if (run) { run[i * 2] = s; run[i * 2 + 1] = go; } } return true; };

  const layout = (u, form) => { form = form || { kind: u.arm === 'guns' ? 'battery' : 'line' }; let key = u.id + '|' + (u.men | 0) + '|' + (u.start || 0) + '|' + (u.guns || 0) + '|' + form.kind; for (const k of NUM) key += '|' + (form[k] ?? ''); let l = layouts.get(key); if (l) return l; if (layouts.size > 900) layouts.clear(); l = u.arm === 'guns' ? battery(u, form) : troops(u, form); layouts.set(key, l); return l; };
  // the contract's call: with a trail the offsets come back already bent along the road and turned to east and north
  const slots = (u, form) => { const l = layout(u, form); if (!u.trail || u.trail.length < 2 || !l.road) return l; const at = new Float32Array(l.at.length); for (let i = 0; i < l.n; i++) { const r = l.at[i * 3], f = l.at[i * 3 + 1], [x, y, a] = F.along(u.trail, max(0, -f)), h = a + PI, e = max(0, f); at[i * 3] = x + sin(h) * r + cos(h) * e - u.x; at[i * 3 + 1] = y - cos(h) * r + sin(h) * e - u.y; at[i * 3 + 2] = l.at[i * 3 + 2] + h; } return { ...l, at, world: true }; };
  return { slots, layout, roster, drill, same, RANKS, COMPANIES };
});
})();
