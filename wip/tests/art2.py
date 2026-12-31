def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:90],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[
("'DFDDTT.R.HHK...', '...DMDVR.W.KK..', '.E.MMDDBDDMM.E.'","'DFFDTT.R.HHK...', '...DMD.R.W.KK..', '.E.MMDFBFDMM.E.'"),
("One bridge, two fords, and a swamp path for rugged troops.","One bridge, slow fords beside it and on both flanks, and a swamp path for rugged troops."),
("  orlau: { name:","  orlau: { lane: 1.6, name:"),
])
ed('ai.js',[
("const LANE = +(typeof process !== 'undefined' && process.env.LANE || 0), g0x","const g0x"),
("(1 + LANE * max(","(1 + (MAP.lane || 0) * max("),
])
ed('art/table.js',[
("const rim = (x, z) =>","""// the water of the map in play: a line of points with the way it flows, and how far a spot is from its middle
let WATER = null; function water() { const m = S.MAP, l = []; if (!m.river) { for (let i = 0; i <= 160; i++) { const x = lerp(X0, X1, i / 160); l.push([x, streamZ(x)]); } } else { const a = m.river.map(([x, y]) => [(x + .5) * Q, (y + .5) * Q]), b = a.slice(0, -1).reverse().map(([x, z]) => [MW - x, MH - z]), c = [...a, ...b]; for (let i = 0; i < c.length - 1; i++) { const p = c[max(0, i - 1)], q = c[i], r = c[i + 1], s = c[min(c.length - 1, i + 2)]; for (let k = 0; k < 10; k++) { const t = k / 10, f = j => .5 * (2 * q[j] + (r[j] - p[j]) * t + (2 * p[j] - 5 * q[j] + 4 * r[j] - s[j]) * t * t + (3 * q[j] - p[j] - 3 * r[j] + s[j]) * t * t * t); l.push([f(0), f(1)]); } } l.push(c[c.length - 1]); }
  const n = l.map((p, i) => { const a = l[max(0, i - 1)], b = l[min(l.length - 1, i + 1)], d = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  const wide = x => m.river ? lerp(1, 1.62, ease(34, 80, abs(x - 480))) : 1; // the river is broader than the stream, but not under the bridge
  WATER = { deep: !!m.river, l, n, wide, d: m.river ? (x, z) => { let b = 1e9; for (let i = 0; i < l.length - 1; i++) { const p = l[i], q = l[i + 1], u = q[0] - p[0], v = q[1] - p[1], t = clamp(((x - p[0]) * u + (z - p[1]) * v) / (u * u + v * v)), e = (x - p[0] - u * t) ** 2 + (z - p[1] - v * t) ** 2; if (e < b) b = e; } return Math.sqrt(b) / wide(x); } : (x, z) => abs(z - streamZ(x)) }; }
const shoal = (x, z) => ease(.3, .7, field('F', x, z)), bog = (x, z) => ease(.35, .75, field('M', x, z));
const rim = (x, z) =>"""),
("function shape(x, z) {","function shape(x, z, ds) {"),
(", ds = abs(z - streamZ(x)), dr = abs(x - roadX(z)); let h"," , dr = abs(x - roadX(z)); let h".replace(" ,",",",1)),
("h -= 9 * (1 - ease(9, 27, ds)); if","{ const w = bog(x, z), f = shoal(x, z); if (w) h = lerp(h, -4.1 + (noise(x * .07, z * .07, 31) - .5) * 5, w); const k = field('K', x, z) + (noise(x * .06, z * .06, 17) - .5) * .22; h += ease(.34, .56, k) * (34 + noise(x * .03, z * .03, 8) * 16) + ease(.60, .74, k) * 9; h -= 9 * (1 - ease(9, 27, ds)) * lerp(1, .18, w) * lerp(1, .64, f); } if"),
("  *build(add) {\n    const m =","  *build(add) { water(); const wd = this.wd = new Float32Array(GX * GZ);\n    const m ="),
("this.h[o] = shape(x, z); m[","const ds = wd[o] = WATER.d(x, z); this.h[o] = shape(x, z, ds); m["),
("m[o * 4 + 2] = clamp(1 - abs(z - streamZ(x)) / 50) * 255;","m[o * 4 + 2] = max(clamp(1 - ds / 50), field('M', x, z) * .68) * 255;"),
("clamp(field('W', x, z) + field('V', x, z) * .5) * 255","clamp(field('W', x, z) + field('T', x, z) * 1.2 + (field('V', x, z) + field('E', x, z)) * .5) * 255"),
("if(uGrid>0.){","{float k=smoothstep(.80,.62,normalize(vN).y+(n3-.5)*.12);vec3 r=mix(vec3(.21,.19,.165),vec3(.36,.33,.28),vn(vec2(p.x*.09+p.y*.05,vP.y*.33))*.7+t.r*.4)*(.55+t.r*.8);a=mix(a,r,k);}\nif(uGrid>0.){"),
("const V = [], X = [], n = 160; for (let i = 0; i <= n; i++) { const x = lerp(X0, X1, i / n), z = streamZ(x); V.push(x, -4.6, z - 30, x, -4.6, z + 30); if (i < n)","const V = [], X = [], G = [], n = WATER.l.length - 1, inside = (x, z) => [clamp(x, X0 + 2, X1 - 2), clamp(z, Z0 + 2, Z1 - 2)], shallow = (x, z) => max(shoal(x, z), bog(x, z)); for (let i = 0; i <= n; i++) { const [x, z] = WATER.l[i], [a, b] = WATER.n[i], w = 30 * WATER.wide(x), p = inside(x - a * w, z - b * w), q = inside(x + a * w, z + b * w); V.push(p[0], -4.6, p[1], q[0], -4.6, q[1]); G.push(-1, shallow(x, z), 1, shallow(x, z)); if (i < n)"),
("const w = new T.BufferGeometry(); w.setAttribute('position', new T.BufferAttribute(new Float32Array(V), 3)); w.setIndex(X);","for (let j = 0; j < S.H; j++) for (let i = 0; i < S.W; i++) if (S.land(i, j) === 'M') { const a = V.length / 3, x = i * Q, z = j * Q; V.push(x - 6, -4.75, z - 6, x - 6, -4.75, z + Q + 6, x + Q + 6, -4.75, z - 6, x + Q + 6, -4.75, z + Q + 6); G.push(.3, 2, .3, 2, .3, 2, .3, 2); X.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const w = new T.BufferGeometry(); w.setAttribute('position', new T.BufferAttribute(new Float32Array(V), 3)); w.setAttribute('aG', new T.BufferAttribute(new Float32Array(G), 2)); w.setIndex(X);"),
("in vec3 position;out vec3 vP;out float vE;void main(){vP=position;vE=gl_VertexID%2==0?-1.:1.;","in vec3 position;in vec2 aG;out vec3 vP;out float vE,vF;void main(){vP=position;vE=aG.x;vF=aG.y;"),
("in vec3 vP;in float vE;out vec4 o;void main(){","in vec3 vP;in float vE,vF;out vec4 o;void main(){"),
("d=smoothstep(25.,9.,e+(bk-.5)*9.);","d=smoothstep(25.,9.,e+(bk-.5)*9.)*(1.-.75*clamp(vF,0.,1.));"),
("low=vec3(.135,.118,.066);","low=mix(vec3(.135,.118,.066),vF>1.5?vec3(.05,.058,.026):vec3(.235,.205,.135),clamp(vF,0.,1.));"),
("*smoothstep(.1,.5,d+.3);","*smoothstep(.1,.5,d+.3)*(vF>1.5?0.:1.+vF*2.6);"),
("const wet = (x, z) => abs(z - streamZ(x)) < 32,","const wet = (x, z) => wd[clamp(Math.round((z - Z0) / GS), 0, GZ - 1) * GX + clamp(Math.round((x - X0) / GS), 0, GX - 1)] < 32 || field('M', x, z) > .45 || field('K', x, z) > .3,"),
("      if (c === 'C') for","""      if (c === 'T') { for (let k = 0; k < 15; k++) { const a = k / 15 * 6.28 + r() * .3, d = k % 3 ? 27 + r() * 6 : 19 + r() * 3; put(['spruce', 'pine', 'pine', 'oak'][r() * 4 | 0].replace('spruce', 'pine'), x + 32 + cos(a) * d, z + 30 + sin(a) * d, .66 + r() * .3); } for (let k = 0; k < 7; k++) put('bush', x + r() * 64, z + r() * 64, .5 + r() * .5); }
      if (c === 'M') { for (let k = 0; k < 26; k++) put('reed', x + r() * 64, z + r() * 64, .34 + r() * .34); for (let k = 0; k < 2; k++) put(r() < .5 ? 'snag' : 'snag2', x + (r() < .5 ? 6 : 52) + r() * 8, z + 6 + r() * 50, .5 + r() * .25); if (r() < .6) put('willow', x + (r() < .5 ? 4 : 60), z + 4 + r() * 10, .6 + r() * .2); }
      if (c === 'K') { for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + r() * .5, d = 27 + r() * 12, X = x + 32 + cos(a) * d, Z = z + 32 + sin(a) * d; if (field('H', X, Z) < .5) put('rock' + (r() * 3 | 0), X, Z, .7 + r() * .9, r() * 6.28, .8 + r() * .7); } for (let k = 0; k < 3; k++) put('pine', x + 16 + r() * 32, z + 16 + r() * 32, .4 + r() * .2); }
      if (c === 'F') for (let k = 0; k < 13; k++) put('rock' + (r() * 3 | 0), x + r() * 64, z + r() * 64, .12 + r() * .16, r() * 6.28, .7); if (c === 'E') this.forts.push([x + 32, this.foot(x + 32, z + 32), z + 32, 1, 0, 1, .5]);
      if (c === 'C') for"""),
("this.town = [];\n","this.town = []; this.forts = [];\n"),
("for (let x = X0 + 10; x < X1 - 14; x += 21) for (const s of [-1, 1]) if (r() < .5 && abs(x - 480) > 40) put(r() < .25 && (x < 0 || x > MW) ? 'willow' : 'reed', x + r() * 14, streamZ(x) + s * (23 + r() * 6), .3 + r() * .2);","for (let i = 1; i < WATER.l.length; i += WATER.deep ? 1 : 3) for (const s of [-1, 1]) { const [x, z] = WATER.l[i], [a, b] = WATER.n[i], w = s * (23 + r() * 6) * WATER.wide(x), X = x + a * w + r() * 8, Z = z + b * w; if (r() < .5 && abs(x - 480) > 40 && rim(X, Z) > 12 && field('F', X, Z) < .4) put(r() < .25 && (x < 0 || x > MW) ? 'willow' : 'reed', X, Z, .3 + r() * .2); }"),
("k.far = 1; A.TREES","k.far = 1; if (name.startsWith('rock')) { this.copies(add, A.rockKit(+name[4], ['#8c8474', '#7b7466', '#9b9280'][+name[4]]), L[name], false); continue; } A.TREES"),
("yield ['Building the village', .85];","if (this.forts.length) this.copies(add, redoubt(q.lod), this.forts, false); yield ['Building the village', .85];"),
("class Land {","""// a field redoubt: banks of earth with wicker baskets on top, open in the middle of each side
function redoubt(lod) { const k = new Kit(33), z = rnd(4), bank = (x, y, a, L) => k.on(x, 0, y, a, q => { q.mat('dirt'); q.on(0, 1.5, 0, e => e.box(L, 8, 9, '#6d5a3f', 2.2, .3)); q.on(0, 1, 4.2, 0, .5, 0, e => e.box(L, 5, 6, '#66603a', 1.6, .3)); const n = max(1, Math.round(L / 6.4)); for (let i = 0; i < n; i++) { const X = ((i + .5) / n - .5) * L; q.mat('straw').on(X, 5, -.4, z() * 3, 0, (z() - .5) * .12, e => e.lathe([[2.5, 0], [2.8, 3], [2.6, 6.4], [2, 6.6]], lod > 1 ? 6 : 9, A.mix('#8f7448', '#a98c59', z()))); q.mat('dirt').on(X, 11, -.4, e => e.lathe([[2.2, 0], [0, 1.1]], 6, '#594833')); } });
  for (const [a, s, c] of [[0, 0, 1], [PI / 2, 1, 0], [PI, 0, -1], [-PI / 2, -1, 0]]) for (const e of [-1, 1]) bank(s * 27 + (c ? e * 18.5 : 0), c * 27 + (s ? e * 18.5 : 0), a, 18); k.mat('wood'); for (const [x, y] of [[-20, 14], [18, -17]]) k.on(x, 2.4, y, .4, q => { q.box(5, 4, 4, '#6b4c30', .3); }); k.bake({ res: 40, floor: 0, k: .8 }); return k; }
class Land {"""),
("if (!this.land) { this.land = new Land(this.q); for (const [s, k] of this.land.build((g, m, s2) => this.add(g, m, s2))) { tell(s, k * .6); await rest(); } this.decals","if (!this.land || this.landId !== S.MAP.id) { const old = this.ground_ || [], first = !this.land; this.landId = S.MAP.id; for (const o of old) { this.scene.remove(o); if (o.userData.twin) this.still.remove(o.userData.twin); o.geometry.dispose(); } if (!first) this.land.ht.dispose(); const L = this.land = new Land(this.q); this.ground_ = []; for (const [s, k] of L.build((g, m, s2) => this.ground_.push(this.add(g, m, s2)))) { tell(s, k * .6); await rest(); } if (!first) this.decals.m.uniforms.uH.value = L.ht; else { this.decals"),
("for (const f of [this.puffs, this.streaks, this.feet]) this.scene.add(f.mesh); }","for (const f of [this.puffs, this.streaks, this.feet]) this.scene.add(f.mesh); } }"),
])
