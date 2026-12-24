// The armies of 1805 to 1815: uniforms, hats, weapons, guns, and every movement recorded once into a picture,
// so that a thousand marching men cost the machine almost nothing.
(() => {
const A = ART, T = THREE, { Kit, man, pose, gait, fallPose, horse, horsePose, HATS, GUNS, MB, NB, NH, at, mul, lerp, clamp, ease, dark, lite, mix, hex, PI } = A, { sin, cos, min, max, abs } = Math;
// ---------- hats ----------
const plume = (k, x, y, z, h, c, tip) => { k.mat('fur').on(x, y, z, q => q.lathe([[.35, 0], [.75, h * .3], [.8, h * .7], [0, h]], 6, c, { sharp: -1 })); if (tip) k.on(x, y + h * .62, z, q => q.lathe([[.86, 0], [.8, h * .2], [0, h * .42]], 6, tip, { sharp: -1 })); };
const peak = (k, y, c = '#1d1a1c') => k.mat('leather').on(3.3, y, 0, 0, -.28, q => q.slab([[-.8, -.15], [1.8, -.15], [1.8, .15], [-.8, .15]], 5, c, .1));
Object.assign(HATS, {
  shako(k, c = '#26242a', o = {}) { k.mat('cloth').lathe([[3.55, -.5], [3.6, .6], [o.flare || 4.1, 4.9], [o.flare || 4.1, 5.3], [0, 5.1]], 12, c, { sharp: .5 }); k.lathe([[3.68, -.4], [3.7, .5]], 12, o.band || '#141214'); peak(k, -.2); k.mat('brass').on(3.75, 2.2, 0, 0, -.1, q => q.slab([[-.1, -1.2], [.25, -1.1], [.25, 1.1], [-.1, 1.2]], 2.2, '#d4ab55', .1)); if (o.cord) k.mat('cloth').tube([[3.4, 4.2, 2.2], [4.3, 2.4, 0], [3.4, 4.2, -2.2]], .3, o.cord, 4, false); plume(k, o.side ? .4 : 3.4, 4.7, o.side ? -3.7 : 0, o.tall || 4.4, o.plume || '#c23a30', o.tip); },
  bear(k, c = '#241d1b', o = {}) { k.mat('fur').lathe([[3.7, -.8], [4.5, .8], [4.9, 3.2], [4.4, 6.2], [2.8, 7.7], [0, 8.1]], 12, c, { sharp: -1 }); if (o.plate) k.mat('brass').on(4.4, 2.2, 0, 0, .08, q => q.slab([[-.1, -1.6], [.3, -1.6], [.3, 1.2], [-.1, 1.8]], 4, '#c89c48', .1)); if (o.plume) plume(k, -.4, 3.6, -4.5, 5.6, o.plume, o.tip); if (o.cord) k.mat('cloth').tube([[3, 5.4, 2.8], [4.9, 3.6, 0], [3, 5.4, -2.8]], .3, o.cord, 4, false); },
  mitre(k, c = '#c99b42') { k.mat('brass').on(1.9, 3.1, 0, 0, .1, q => q.slab([[-.2, -3.6], [.7, -3.2], [.25, 5.4], [-.2, 5.6]], 5.6, c, .4)); k.mat('cloth').lathe([[3.6, -.6], [3.6, 1], [2.8, 4], [0, 7]], 10, '#a8322e', { sharp: .3 }); k.on(1.6, 8.6, 0, q => q.ball(.9, 6, '#ece4d0')); },
  helm(k, c = '#aab2b8', o = {}) { k.mat('steel').lathe([[3.8, -1], [3.95, .4], [3.4, 2.6], [1.8, 4], [0, 4.3]], 12, c, { sharp: .3 }); peak(k, -.2, o.peak); k.mat('fur').lathe([[4, .2], [4.05, 1.4]], 12, o.turban || '#2a2321'); k.mat('brass').tube([[2.8, 2.6, 0], [1.6, 5.6, 0], [-1.6, 6, 0], [-3.4, 3.6, 0]], .6, '#c89c48', 5); k.mat('fur').tube([[2, 6, 0], [-1.8, 6.6, 0], [-4.4, 3.4, 0], [-5.4, -2.4, 0]], u => lerp(.8, 1.3, u), o.crest || '#1c191a', 6); if (o.plume) plume(k, .4, 1.4, -4, 5, o.plume); },
  czapka(k, c = '#a8322e') { k.mat('cloth').lathe([[3.6, -.6], [3.7, 1.2], [2.9, 2.6]], 12, '#26242a', { sharp: .4 }); k.on(0, 3.9, 0, PI / 4, q => q.box(5.8, 2.6, 5.8, c, .4)); k.on(0, 5.25, 0, PI / 4, q => q.box(6.4, .4, 6.4, lite(c, .1), .1)); peak(k, -.2); plume(k, 1.4, 4.8, -2.4, 5, '#f0ead8', '#c23a30'); },
  soft(k, c = '#6d5a44') { k.mat('cloth').lathe([[3.7, -.4], [3.8, .8], [4.7, 1.9], [4.4, 2.7], [0, 3]], 11, c, { sharp: .3 }); k.mat('brass').on(3.85, .9, 0, q => { q.box(.3, 1.8, .5, '#d4ab55', 0); q.box(.32, .5, 1.5, '#d4ab55', 0); }); },
  furcap(k, c = '#2a2220') { k.mat('fur').lathe([[3.7, -.8], [4.4, .4], [4.4, 2.6], [3.8, 3.6], [0, 3.6]], 11, c, { sharp: -1 }); k.mat('cloth').tube([[0, 3.4, 0], [-1.4, 4.8, 1.4], [-3, 2.6, 3.6]], u => lerp(2, .6, u), '#b33a34', 6); },
  turban(k, c = '#e8e0cd', o = {}) { k.mat('cloth').lathe([[3, 1], [2.8, o.tall || 4.4], [0, (o.tall || 4.4) + .8]], 10, o.cap || '#a5302c', { sharp: .2 }); for (const [y, r, t] of [[-.1, 4.1, .12], [1.1, 4.3, -.16], [2.2, 3.6, .1]]) k.on(0, y, 0, 0, t, q => q.lathe([[r - .9, -.7], [r, -.2], [r, .5], [r - .8, 1]], 12, c, { sharp: -1 })); if (o.plume) plume(k, 3.6, 2.4, 0, 4.4, o.plume); },
  bork(k, c = '#efe7d4') { k.mat('cloth').lathe([[3.7, -.5], [3.8, 1], [3.5, 5.8], [3.2, 7.4]], 11, c, { sharp: .3 }); k.mat('brass').lathe([[3.9, -.4], [3.95, 1]], 11, '#c89c48'); k.on(3.8, 2.6, 0, q => q.box(.4, 3, 1, '#d4ab55', .1)); k.mat('cloth').sheet((u, v) => [lerp(1.6, -4.6, v) - (v > .5 ? (v - .5) * 1.4 : 0), 7.6 + sin(v * 2.4) * 1.4 - max(0, v - .5) * 17, (u - .5) * 6.4], 4, 8, c, { thick: .5 }); },
  fez(k, c = '#a5302c') { k.mat('cloth').lathe([[3.6, -.6], [3.6, .6], [3.3, 5.4], [2.8, 6.2], [0, 6.2]], 11, c, { sharp: .4 }); k.tube([[0, 6.3, 0], [-2.2, 6.6, .8], [-3.8, 3, 1.6]], .4, '#2c3f7d', 4); },
  wings(k) { k.mat('fur').lathe([[3.7, -.8], [4.3, .4], [4, 2.8], [2.4, 4.4], [0, 4.8]], 11, '#8a6236', { sharp: -1 }); for (const s of [-1, 1]) k.mat('cloth').sheet((u, v) => [-u * 3.4, 2.4 + u * 8 + v * 1.8 * (1 - u), s * (3.4 + u * 2.6)], 5, 3, '#e6ddc6', { thick: .3 }); },
});
// ---------- weapons ----------
const wave = f => (u, v) => f(u, v);
Object.assign(GUNS, {
  musket(k, o = {}) { k.mat('wood').slab([[-6.4, -2.1], [-5.6, .3], [-1, .75], [12.6, .75], [12.6, -.2], [1.2, -.5], [-1, -.9], [-4.6, -2.5]], 1.1, o.wood || '#7a4a2a', .2); k.mat('steel').rod([-.5, .85, 0], [15.6, .85, 0], .42, '#a9b0b4', 6); k.on(.6, .9, .6, q => q.box(2.4, 1.1, .5, '#c5c9ca')); if (o.knife !== 0) k.mat('steel').slab([[14.8, .2], [22.6, .7], [14.8, 1.1]], .34, '#e0e5e6', .1); },
  lance(k, o = {}) { k.mat('wood').rod([-16, 0, 0], [28, 0, 0], .42, o.wood || '#5b3a26'); k.mat('steel').on(28, 0, 0, 0, -PI / 2, q => q.lathe([[.5, 0], [1, 1.2], [0, 5]], 5, '#dfe4e5')); if (o.pennon) k.mat('cloth').sheet((u, v) => [26 - v * 4.6 - u * 1.4, -u * 9, sin(u * 5) * .8 * u], 6, 3, o.pennon[0], { flex: u => u * u * .9, col: (u, v) => hex(o.pennon[v < .5 ? 0 : 1]) }); },
  banner(k, o) { k.mat('wood').rod([-10, 0, 0], [30, 0, 0], .5, '#6b4a2e'); k.mat('brass').on(30, 0, 0, 0, -PI / 2, q => q.lathe([[.9, 0], [1.1, 1], [0, 3.4]], 6, '#dcb860')); k.mat('cloth').sheet((u, v) => [29 - v * 15, -u * 20, sin(u * 5) * 1.3 * u], 14, 8, '#fff', { flex: u => u * u * .9, col: o.flag }); },
});
const C3 = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, hex(v)]));
const F = { fr: C3({ b: '#2b4796', w: '#efe8d8', r: '#bb2f2c' }), gb: C3({ b: '#26376f', w: '#efe8d8', r: '#b52c2c' }), ru: C3({ w: '#efe6d0', g: '#35613f', k: '#1f1b1c', y: '#dba83c' }), ot: C3({ r: '#b22a28', w: '#f0e8d6', g: '#2f6b45' }) };
const FLAGS = {
  fr: (u, v) => u < .34 ? F.fr.b : u < .67 ? F.fr.w : F.fr.r,
  gb: (u, v) => { const x = abs(u - .5) * 1.33, y = abs(v - .5), d = abs(x - y * 1.33); return x < .085 || y < .1 ? F.gb.r : x < .15 || y < .17 ? F.gb.w : d < .07 ? F.gb.r : d < .16 ? F.gb.w : F.gb.b; },
  ru: (u, v) => { const x = abs(u - .5), y = abs(v - .5); return x * x + y * y < .035 ? F.ru.y : abs(x - y) < .11 ? F.ru.w : F.ru.g; },
  ot: (u, v) => { const a = u - .42, b = v - .5, m = a * a + b * b, n = (a - .09) ** 2 + b * b; return m < .06 && n > .04 ? F.ot.w : (u - .66) ** 2 + b * b < .006 ? F.ot.w : F.ot.r; },
};
// ---------- uniforms ----------
const belt2 = c => k => k.mat('leather').tube([[2.2, 20.8, -2.8], [3.75, 17.5, -.6], [3.4, 14, 2.8]], .6, c, 5, false), WHITE = '#ece6d8';
const base = { gun: 'musket', bare: 1, tash: 0, skirt: 8, pack: 1, strap: WHITE, add: belt2(WHITE), roll: '#8c8576' };
const LOOK = {
  frLine: { ...base, coat: '#31488c', pants: '#dcd5c5', wrap: '#2b2827', collar: '#b5332e', cuff: '#b5332e', hat: 'shako', hatO: { plume: '#c8372f' }, hem: '#b5332e' },
  frVolt: { ...base, coat: '#31488c', pants: '#dcd5c5', wrap: '#2b2827', collar: '#d9b14a', cuff: '#d9b14a', hat: 'shako', hatO: { plume: '#4f8a46', tip: '#e0c04a', cord: '#e0c04a' }, epau: 1 },
  frGuard: { ...base, coat: '#2f478c', pants: '#ebe5d8', wrap: '#ebe5d8', collar: '#263a78', cuff: '#c8372f', hat: 'bear', hatO: { plate: 1, plume: '#c8372f', cord: WHITE }, epau: 1, tash: '#4a3222', hem: '#c8372f' },
  gbLine: { ...base, coat: '#b8322d', pants: '#8f9090', wrap: '#3b3836', collar: '#d9b14a', cuff: '#d9b14a', hat: 'shako', hatO: { flare: 3.7, plume: '#f0ead8', tip: '#c8372f', side: 1 }, skirt: 9 },
  gbRifle: { ...base, coat: '#3f6549', pants: '#33523c', wrap: '#26231f', strap: '#231f1e', add: belt2('#231f1e'), collar: '#1f1c1c', cuff: '#1f1c1c', hat: 'shako', hatO: { flare: 3.7, plume: '#3e7046', side: 1, tall: 3 }, skirt: 10, knife: 0 },
  gbHigh: { ...base, coat: '#b8322d', kilt: '#2f5744', pants: '#d9a07a', wrap: '#c9574e', collar: '#2c3f7d', cuff: '#2c3f7d', hat: 'bear', hatC: '#1d1a1c', hatO: { plume: '#c8372f', tip: '#f0ead8' }, skirt: 7 },
  gbGuard: { ...base, coat: '#c23530', pants: '#e2dccd', wrap: '#2b2827', collar: '#2b3b6e', cuff: '#2b3b6e', hat: 'bear', hatO: { plate: 1, plume: '#f0ead8' }, epau: 1, skirt: 8 },
  ruMil: { ...base, coat: '#a0845f', pants: '#6d5a44', wrap: '#54432f', strap: '#4b3222', add: null, collar: '#6d5a44', hat: 'soft', hatC: '#7a6448', skirt: 5, tash: '#4a3222', pack: 0 },
  ruLine: { ...base, coat: '#4e7d58', pants: '#e2dccd', wrap: '#e2dccd', collar: '#b5332e', cuff: '#b5332e', hat: 'shako', hatO: { flare: 4.3, plume: '#17151a', tall: 6.4, cord: WHITE }, hem: '#b5332e', roll: '#9a948a' },
  ruGren: { ...base, coat: '#4a7854', pants: '#e2dccd', wrap: '#e2dccd', collar: '#4f8a7a', cuff: '#4f8a7a', hat: 'mitre', epau: 1, tash: '#4a3222', roll: '#9a948a' },
  otIrr: { ...base, coat: '#b98a45', pants: '#7c5a78', wrap: '#7c5a78', sash: '#b5332e', strap: '#6b4a2e', add: null, hat: 'turban', hatO: { cap: '#8a4a30', tall: 3.4 }, skirt: 9, tash: '#2b211b', pack: 0, knife: 0 },
  otNiz: { ...base, coat: '#b23a2c', pants: '#3a5a9a', wrap: '#3a5a9a', collar: '#d9b14a', cuff: '#d9b14a', hat: 'fez', hatC: '#a5302c', skirt: 9.5, tash: '#2b211b', pack: 0 },
  otJan: { ...base, coat: '#a02f38', pants: '#3f5a8a', wrap: '#d9b14a', sash: '#e0b850', strap: '#6b4a2e', add: null, hat: 'bork', skirt: 4.4, tash: '#2b211b', pack: 0, hem: '#e0b850', knife: 0 },
};
const crew = (nat, o) => ({ ...base, pack: 0, gun: 'spade', add: null, ...o });
const GUNNER = { fr: crew('fr', { coat: '#2b3c72', pants: '#2b3c72', collar: '#b5332e', cuff: '#b5332e', hat: 'shako', hatO: { plume: '#c8372f' } }), gb: crew('gb', { coat: '#2c4274', pants: '#8f9090', collar: '#b5332e', cuff: '#b5332e', hat: 'shako', hatO: { flare: 3.7, plume: '#f0ead8', side: 1 } }), ru: crew('ru', { coat: '#4a7552', pants: '#e2dccd', collar: '#1f1b1c', cuff: '#1f1b1c', hat: 'shako', hatO: { flare: 4.3, plume: '#17151a', tall: 6 } }), ot: crew('ot', { coat: '#33538c', pants: '#a5302c', sash: '#e0b850', hat: 'turban', skirt: 9, tash: '#2b211b' }) };
const RIDER = {
  frLancer: [{ ...base, coat: '#2e4488', pants: '#2e4488', collar: '#b5332e', cuff: '#b5332e', hat: 'czapka', gun: 'lance', pennon: ['#efe8d8', '#c8372f'], pack: 0, epau: 1, skirt: 9.5 }, ['#7a4a2c', '#231a17', '#2e4488', '#c8372f']],
  frCuir: [{ ...base, coat: '#2e4488', pants: '#dcd5c5', collar: '#b5332e', cuff: '#b5332e', hat: 'helm', hatC: '#b9c0c5', hatO: { plume: '#c8372f' }, plate: 1, gun: 'sabre', pack: 0, epau: 1, skirt: 9.5, boots: '#1f1b1a', wrap: '#1f1b1a' }, ['#4a2f22', '#1c1614', '#2e4488', '#efe8d8']],
  gbGreys: [{ ...base, coat: '#b8322d', pants: '#8f9090', collar: '#2c3f7d', cuff: '#2c3f7d', hat: 'bear', hatO: { plume: '#f0ead8' }, gun: 'sabre', pack: 0, skirt: 9.5, tash: '#4a3222' }, ['#b9b6b0', '#d9d6cf', '#2c3f7d', '#e0c04a']],
  ruCos: [{ ...base, coat: '#35508a', pants: '#35508a', sash: '#b5332e', hat: 'furcap', gun: 'lance', pennon: null, wood: '#a5302c', pack: 0, add: null, strap: '#4b3222', skirt: 7, tash: '#4a3222' }, ['#8a6238', '#2c211b', '#35508a', '#b5332e']],
  ruCuir: [{ ...base, coat: '#e6e0d2', pants: '#e6e0d2', collar: '#35508a', cuff: '#35508a', hat: 'helm', hatC: '#2a272b', hatO: { turban: '#2a272b', crest: '#1c191a' }, plate: 1, gun: 'sabre', pack: 0, skirt: 9.5, boots: '#1f1b1a', wrap: '#1f1b1a' }, ['#2e2220', '#161213', '#3a6044', '#e0c04a']],
  otDeli: [{ ...base, coat: '#c08a3a', pants: '#8a3a2c', cape: '#b9853f', hat: 'wings', gun: 'lance', pennon: ['#b5332e', '#2f6b45'], pack: 0, add: null, strap: '#4b3222', skirt: 9, tash: '#2b211b' }, ['#9a6a3a', '#3a261c', '#8a2f33', '#e0c04a']],
  otSip: [{ ...base, coat: '#d0a03a', pants: '#8a2f33', sash: '#3a5a9a', hat: 'turban', hatO: { cap: '#b9c0c5', tall: 6, plume: '#f0ead8' }, gun: 'sabre', pack: 0, add: null, strap: '#4b3222', skirt: 6, tash: '#2b211b' }, ['#c9b48e', '#e2d6bd', '#a5302c', '#e0c04a']],
};
for (const k in LOOK) LOOK[k].seed = k.length + k.charCodeAt(3); 
const hatFix = o => { const f = HATS[o.hat]; if (!o.hatO) return o; const n = '_' + o.hat + JSON.stringify(o.hatO); HATS[n] = HATS[n] || ((k, c) => f(k, c, o.hatO)); return { ...o, hat: n }; };
// ---------- cannon ----------
const gunWheel = (k, x, z, r, c) => k.on(x, r, z, PI / 2, 0, 0, q => q.on(0, 0, 0, 0, 0, 0, w => { w.mat('wood'); const n = w.lo > 1 ? 10 : 16; w.tube(Array.from({ length: n + 1 }, (_, i) => [cos(i / n * PI * 2) * r, sin(i / n * PI * 2) * r, 0]), .75, c, 4, false); for (let i = 0; i < 5; i++) { const a = i * PI / 5; w.rod([cos(a) * r, sin(a) * r, 0], [-cos(a) * r, -sin(a) * r, 0], .42, c, 4); } w.mat('iron').on(0, 0, 0, PI / 2, 0, 0, e => e.ball(1.5, 6, '#2c2a2c')); }));
const WOODS = { fr: '#66724a', gb: '#7a858c', ru: '#4f6e4c', ot: '#8a5236' };
function cannon(nat, lo) { const k = new Kit(5, lo), c = WOODS[nat]; for (const s of [-1, 1]) { k.on(0, 0, 0, PI / 2, q => gunWheel(q, s * 6.6, 0, 8, c)); } k.mat('iron').rod([0, 8, -7], [0, 8, 7], .8, '#2c2a2c'); k.mat('wood'); for (const s of [-1, 1]) k.on(-5, 7, s * 2, 0, .3, q => q.box(20, 3, 1.5, c, .3)); k.on(-15, 3, 0, 0, .3, q => q.box(8, 2.6, 4.4, c, .4)); k.mat('brass').on(-5, 9.8, 0, 0, -PI / 2 + .05, q => q.lathe([[0, -2.6], [1, -2], [.8, -1], [2.5, -.4], [2.6, 1], [2.3, 1.6], [2, 10], [1.7, 19], [2.2, 20], [2.1, 20.8], [1.1, 20.8], [1, 18]], 12, '#c9963f', { sharp: .4 })); return k.bake({ res: 34 }); }
function limber(nat, lo) { const k = new Kit(6, lo), c = WOODS[nat]; for (const s of [-1, 1]) k.on(0, 0, 0, PI / 2, q => gunWheel(q, s * 6.6, 0, 7, c)); k.mat('wood').on(0, 9.6, 0, q => { q.box(8, 5, 11, c, .5); q.on(0, 2.9, 0, e => e.box(8.6, 1, 11.6, dark(c, .2), .2)); }); k.rod([3, 7, 0], [30, 10, 0], .7, c); return k.bake({ res: 34 }); }
// ---------- recorded movements ----------
// One row of numbers per bone. CLIP[name] = { o: first frame, n: frames, s: seconds for the whole of it }
const CLIP = {}; let rows = [], bones = 0;
const put = (ms, n) => { for (let i = 0; i < n; i++) { const m = ms[i]; rows.push(m[0], m[1], m[2], m[9], m[3], m[4], m[5], m[10], m[6], m[7], m[8], m[11]); } };
const film = (name, n, nb, s, fn, loop = 1) => { CLIP[name] = { o: bones, n, s, nb, loop }; for (let i = 0; i < n; i++) { const out = []; fn(loop ? i / n : i / max(1, n - 1), out, i); put(out, nb); bones += nb; } };
const at0 = at(0, 0, 0), SHOULDER = [1.6, -4.6, 3.8, -.12, 1.3, 0], PORT = [3.6, -5.2, 2.2, -.8, .62, 0], AIM = [4.6, -.6, 1.6, 0, .02, 0], CHARGE = [3.6, -6, 2.6, -.04, .06, 0];
const mixG = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), key = (t, l) => { for (let i = 1; i < l.length; i++) if (t <= l[i][0]) { const a = l[i - 1], b = l[i], u = ease(a[0], b[0], t); return mixG(a[1], b[1], u); } return l[l.length - 1][1]; };
function record() {
  if (bones) return; const br = t => sin(t * PI * 2);
  film('stand', 12, NB, 3.4, (t, o) => pose({ y: -.3 + br(t) * .1, gun: SHOULDER, bend: br(t) * .015, hy: br(t) * .12, fl: [.6, 1.9, -2.4, 0], fr: [-.6, 1.9, 2.4, 0] }, at0, o));
  film('march', 20, NB, 1.0, (t, o) => pose({ ...gait(t, 9, 0), gun: SHOULDER }, at0, o));
  film('run', 16, NB, .62, (t, o) => pose({ ...gait(t, 15, .8), gun: PORT }, at0, o));
  film('storm', 16, NB, .58, (t, o) => pose({ ...gait(t, 16, .9), gun: [4.6, -5.4 + sin(t * 12.6) * .5, 2.4, -.04, .1, 0], bend: -.16 }, at0, o));
  film('ready', 8, NB, 2.6, (t, o) => pose({ y: -1.1 + br(t) * .1, lean: -.06, gun: [3.8, -4.6 + br(t) * .15, 2.4, -.35, .42, 0], fl: [3.4, 1.9, -2.4, 0], fr: [-3, 1.9, 2.8, 0] }, at0, o));
  film('fire', 40, NB, 3.2, (t, o) => { const kick = t > .2 && t < .3 ? 1 - (t - .2) * 10 : 0, g = key(t, [[0, PORT], [.1, AIM], [.3, AIM], [.42, [4.4, -9, 1.4, -.2, 1.25, 0]], [.8, [4.4, -9.4, 1.2, -.2, 1.3, 0]], [1, PORT]]), ram = t > .48 && t < .76; pose({ y: -.9, gun: [g[0] - kick * 1.8, g[1] + kick * .5, g[2], g[3], g[4] + kick * .1, 0], bend: t > .06 && t < .32 ? .06 + kick * .16 : -.05, hz: ram ? -.25 : 0, hr: ram ? [4.6, 6 + abs(sin(t * 34)) * -6, 1.6, .7] : null, fl: [3, 1.9, -2.4, 0], fr: [-3, 1.9, 2.8, 0] }, at0, o); }, 0);
  film('melee', 24, NB, 1.3, (t, o) => { const l = t < .3 ? ease(0, .3, t) : t < .42 ? 1 : 1 - ease(.42, .8, t), up = ease(.72, .9, t) * (1 - ease(.9, 1, t)); pose({ y: -1.4 - l * .8, x: l * 2.4, lean: -.08 - l * .16, twist: .25 - l * .5, gun: [2.2 + l * 6, -5 + l * 2 + up * 5, 2.4, -.05, .06 + up * .7, 0], fl: [3 + l * 3.4, 1.9 + (l > 0 && l < .8 ? .7 : 0), -2.4, 0], fr: [-3.4, 1.9, 3, 0] }, at0, o); });
  film('brace', 6, NB, 2.4, (t, o) => pose({ y: -5.4 + br(t) * .08, lean: -.12, gun: [4, -3.6, 2.2, -.05, .5, 0], fl: [5.4, 1.9, -2.6, 0], fr: [-5.4, 2.4, 2.8, -.9] }, at0, o));
  film('cheer', 14, NB, .9, (t, o) => pose({ y: -.4 + abs(sin(t * PI)) * 1.6, gun: [2.2, 3 + abs(sin(t * PI)) * 2.4, 5, -.2, 1.35, 0], hl: [0, 6 + sin(t * 6.28), -5, .6], fl: [1, 1.9 + abs(sin(t * PI)) * 1.4, -2.6, 0], fr: [-1, 1.9 + abs(sin(t * PI)) * 1.4, 2.6, 0], hz: .15 }, at0, o));
  for (let v = 0; v < 4; v++) film('die' + v, 14, NB, .75, (t, o) => pose(fallPose(t, v), at0, o), 0);
  film('crew', 10, NB, 2.8, (t, o) => pose({ y: -.4 + br(t) * .1, gun: [3.4, -5, 3, -.2, 1.2, 0], fl: [1.2, 1.9, -2.6, 0], fr: [-.8, 1.9, 2.6, 0], hy: br(t) * .2 }, at0, o));
  film('ram', 24, NB, 2.4, (t, o) => { const p = abs(sin(t * PI * 3)) * (t < .8 ? 1 : 0); pose({ y: -1.6, lean: -.14 - p * .14, x: p * 1.6, gun: [2 + p * 4.4, -3.6, 2, 0, .05, 0], fl: [4.4, 1.9, -2.4, 0], fr: [-3.4, 1.9, 2.8, 0] }, at0, o); });
  // the horse and the man on it are recorded in the same rhythm, so they never drift apart
  const seat = body => mul(body, at(-.6, 10.6, 0)), LEG = { fl: [2.4, 2.6, -6.6, .1], fr: [2.4, 2.6, 6.6, .1] }, ride = { sab: { gun: [1.4, -5, 4.4, -.1, 1.25, 0], hl: [5.2, -6.4, -1.4, .6] }, lan: { gun: [.6, -5.4, 5, 0, 1.42, 0], hl: [5.2, -6.4, -1.4, .6] } }, cut = { sab: t => ({ gun: key(t, [[0, [2, 0, 5, .1, 1.5, 0]], [.35, [0, 3, 6, .2, 2, 0]], [.6, [6, -3, 5, -.2, -.2, 0]], [1, [2, 0, 5, .1, 1.5, 0]]]) }), lan: t => ({ gun: [1.5 + sin(t * PI * 2) * 2.4, -4.6, 4.6, -.05, -.02, 0] }) };
  const both = (n, frames, s, hp, rp, loop = 1) => { film('h_' + n, frames, NH, s, (t, o) => horsePose(hp.ph ? hp.ph(t) : t, at0, o, hp.o(t)), loop); for (const w of ['sab', 'lan']) film(w + '_' + n, frames, NB, s, (t, o) => { const tmp = [], body = horsePose(hp.ph ? hp.ph(t) : t, at0, tmp, hp.o(t)); pose({ ...LEG, ...ride[w], ...rp(t, w) }, seat(body), o); }, loop); };
  both('stand', 10, 3.2, { ph: () => 0, o: t => ({ go: 0, neck: sin(t * PI * 2) * .05 }) }, t => ({ bend: br(t) * .02 }));
  both('trot', 18, .72, { o: () => ({ go: .62 }) }, t => ({ bend: -.05 + sin(t * PI * 2) * .05 }));
  both('gallop', 18, .5, { o: () => ({ go: 1.1 }) }, (t, w) => ({ lean: 0, bend: -.22 + sin(t * PI * 2) * .06, ...(w === 'lan' ? { gun: [2.4, -4.6, 4.8, -.04, -.02, 0] } : { gun: [3, 3, 5, .1, .7, 0] }) }));
  both('fight', 20, 1.2, { ph: () => 0, o: t => ({ go: 0, rear: max(0, sin(t * PI * 2)) * .3, neck: sin(t * PI * 2) * .1 }) }, (t, w) => cut[w](t));
  film('h_die', 14, NH, .9, (t, o) => { const e = t * t * (3 - 2 * t); horsePose(0, at0, o, { go: 0, fold: e, y: -9.6 * e, roll: 1.25 * e, neck: -.5 * e }); }, 0);
  for (const w of ['sab', 'lan']) film(w + '_die', 14, NB, .9, (t, o) => { const e = t * t * (3 - 2 * t); pose({ ...fallPose(t, 2) }, at(-2 * e, 10 * (1 - e) , 8 * e), o); }, 0);
  film('still', 1, 1, 1, (t, o) => { o[0] = at0; });
}
function boneTexture() { record(); const W = 256, H = Math.ceil(rows.length / 4 / W), d = new Float32Array(W * H * 4); d.set(rows); const t = new T.DataTexture(d, W, H, T.RGBAFormat, T.FloatType); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; }
const horseKit = ([c, m, cl, tr], lo) => horse(c, m, lo ? 1.1 : .8, { cloth: cl, trim: tr, socks: 1, blaze: c.length % 2 }, lo);
const soldier = (o, lo) => { o = hatFix(o); return man(lo > 1 ? { ...o, pack: 0 } : o, lo ? .85 : .6, lo); };
Object.assign(ART, { LOOK, RIDER, GUNNER, FLAGS, CLIP, boneTexture, soldier, horseKit, cannon, limber, natFlag: F });
})();
