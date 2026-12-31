import re,os
os.chdir('/home/user/glorious-bayonets')
s=open('art/table.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# the tray and the table go; open country comes
i=s.index("  // the wooden tray the land lies in"); j=s.index("  copies(add, k, list, leaf, tiny)")
s=s[:i]+r'''  // the open country round the field, out to where the haze takes it: coarse land, the road and the river running on, woods and villages
  beyond(x, z) { const cx = clamp(x, X0, X1), cz = clamp(z, Z0, Z1), e = hyp(x - cx, z - cz), at = this.foot(cx, cz); if (e < .5) return at; const o = clamp(Math.round((cz - Z0) / GS), 0, GZ - 1) * GX + clamp(Math.round((cx - X0) / GS), 0, GX - 1), ds = this.wd[o], dr = abs(cx - roadX(cz)), side = x < X0 || x > X1, open = ease(26, 260, ds) * (side ? 1 : ease(26, 200, dr) * .85 + .15), k = ease(0, 520, e); return at + open * k * ((fbm(x * .0022 + 3, z * .0022, 61) - .38) * 190 + (fbm(x * .009, z * .009, 62) - .5) * 26 + e * .012); }
  country(add, vs) { const axis = (a, b) => { const l = []; for (let d = 3600; d > 14;) { l.push(a - d); d = d > 700 ? d - 150 : d > 200 ? d - 50 : d - 20; } const n = ceil((b - a) / 16); for (let i = 0; i <= n; i++) l.push(lerp(a, b, i / n)); for (let d = 16; d <= 3600;) { l.push(b + d); d = d > 700 ? d + 150 : d > 200 ? d + 50 : d + 20; } return l; }, xs = axis(X0, X1), zs = axis(Z0, Z1), nx = xs.length, nz = zs.length, P = new Float32Array(nx * nz * 3), N = new Float32Array(nx * nz * 3), I = [], B = (x, z) => this.beyond(x, z);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = xs[i], z = zs[j], o = (j * nx + i) * 3, inside = x > X0 + 1 && x < X1 - 1 && z > Z0 + 1 && z < Z1 - 1; P[o] = x; P[o + 2] = z; if (inside) continue; P[o + 1] = B(x, z); const a = B(x - 12, z) - B(x + 12, z), b = B(x, z - 12) - B(x, z + 12), l = hyp(a, 24, b); N[o] = a / l; N[o + 1] = 24 / l; N[o + 2] = b / l; }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { if (xs[i] >= X0 - .5 && xs[i + 1] <= X1 + .5 && zs[j] >= Z0 - .5 && zs[j + 1] <= Z1 + .5) continue; const v = j * nx + i; I.push(v, v + nx, v + 1, v + 1, v + nx, v + nx + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aN', new T.BufferAttribute(N, 3)); g.setIndex(I); add(g, this.mat, null, true);
    const r = rnd(77), woods = [], homes = [[], []], n = this.q.lod > 1 ? 260 : 620; for (let k = 0, q = 0; k < n && q < 9000; q++) { const far = 60 + Math.pow(r(), 1.5) * 2600, a = r() * 6.28, x = (X0 + X1) / 2 + cos(a) * ((X1 - X0) / 2 + far), z = (Z0 + Z1) / 2 + sin(a) * ((Z1 - Z0) / 2 + far), cx = clamp(x, X0, X1), cz = clamp(z, Z0, Z1); if (cx === x && cz === z || hyp(x - cx, z - cz) < 26) continue; if (fbm(x * .0034 + 11, z * .0034, 71) < .52) continue; const o = clamp(Math.round((cz - Z0) / GS), 0, GZ - 1) * GX + clamp(Math.round((cx - X0) / GS), 0, GX - 1); if ((x < X0 || x > X1) && this.wd[o] < 70 || (z < Z0 || z > Z1) && abs(cx - roadX(cz)) < 60) continue; woods.push([x, B(x, z) - 3, z, .75 + r() * .7, r() * 6.28, .8 + r() * .5, r() * .7]); k++; }
    for (let k = 0; k < 7; k++) { const a = r() * 6.28, X = (X0 + X1) / 2 + cos(a) * ((X1 - X0) / 2 + 170 + r() * 900), Z = (Z0 + Z1) / 2 + sin(a) * ((Z1 - Z0) / 2 + 170 + r() * 900); if (X > X0 - 60 && X < X1 + 60 && Z > Z0 - 60 && Z < Z1 + 60) continue; for (let i = 0; i < 6; i++) { const x = X + (r() - .5) * 190, z = Z + (r() - .5) * 150; homes[i % 2].push([x, B(x, z) - 1.5, z, .95 + r() * .2, r() * 6.28, 1, .3 + r() * .4]); } }
    const c = new Kit(41), z = rnd(43); c.mat('leaf'); for (let i = 0; i < 64; i++) { const a = z() * 6.28, d = Math.sqrt(z()) * 40, x = cos(a) * d, w = sin(a) * d * .8, y = 7 + z() * 27 * (1 - d / 74), s = 9 + z() * 6, col = A.mix('#39442a', '#6a6b3a', z() * (y / 34)), N_ = A.norm([x / 50 + (z() - .5) * .4, .35 + y / 46, w / 50 + (z() - .5) * .4]), t = z() * 3.1, u0 = cos(t), v0 = sin(t), b = c.p.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.v(x + u0 * u * s, y + v * s * .85, w + v0 * u * s, ...N_, col, u * .5 + .5, v * .5 + .5, [0, 0, 1, .04]); c.c[c.c.length - 1] = 70 + y * 5; } c.q(b, b + 1, b + 2, b + 3); } this.copies(add, c, woods, true, true); homes.forEach((l, i) => l.length && this.copies(add, A.homeKit(i ? 2 : 0), l, false, true)); }
'''+s[j:]
r("this.table(add); yield ['Building the village', .95]; }","this.country(add); yield ['Building the village', .95]; }")
# the river runs on out of the picture
r("for (let j = 0; j < S.H; j++) for (let i = 0; i < S.W; i++) if (S.land(i, j) === 'M') { const a = V.length / 3","for (const e of [0, n]) { const o = e * 6, p = [V[o], V[o + 2]], q = [V[o + 3], V[o + 5]], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = [[m[0] - X0, -1, 0], [X1 - m[0], 1, 0], [m[1] - Z0, 0, -1], [Z1 - m[1], 0, 1]].sort((a, b) => a[0] - b[0])[0], a = V.length / 3; for (const k of [0, 3600]) for (const w of [p, q]) V.push(w[0] + d[1] * k, -4.6, w[1] + d[2] * k); G.push(-1, 0, 1, 0, -1, 0, 1, 0); X.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } for (let j = 0; j < S.H; j++) for (let i = 0; i < S.W; i++) if (S.land(i, j) === 'M') { const a = V.length / 3")
r("vertexShader: `${HEAD}in vec3 position;in vec2 aG;out vec3 vP;out float vE,vF;","side: T.DoubleSide, vertexShader: `${HEAD}in vec3 position;in vec2 aG;out vec3 vP;out float vE,vF;")
# the fields no longer lie along the tiles
r("vec2 q=p+vec2(n2-.5,n-.5)*26.,id=floor(q/vec2(118.,86.));","vec2 q=vec2(p.x*.955+p.y*.296,p.y*.955-p.x*.296)+vec2(n2-.5,n-.5)*34.,id=floor(q/vec2(196.,138.));")
r("on=mix(.42,.95,smoothstep(4.,40.,e));vec2 f=abs(fract(q/vec2(118.,86.))-.5)*vec2(118.,86.);","on=mix(.30,.62,smoothstep(0.,260.,e));vec2 f=abs(fract(q/vec2(196.,138.))-.5)*vec2(196.,138.);")
r("max(smoothstep(56.2,58.2,f.x),smoothstep(40.2,42.2,f.y))","max(smoothstep(95.,97.,f.x),smoothstep(66.,68.,f.y))")
i=s.index("      for (let i = -2; i * 118 < X1 - 40; i++)"); j=s.index("    const kits = { hedge:")
s=s[:i]+"      }\n"+s[j:]
r("ease(24, 120, out) * (fbm(x * .009 + 7, z * .009, 21) * 58 - 20)","ease(24, 120, out) * (fbm(x * .009 + 7, z * .009, 21) * 34 - 12)")
r("e*in_*uGrid*.20)","e*in_*uGrid*.15)"); r("a*=mix(1.,.62,smoothstep(0.,70.,ou)*uGrid);","a*=mix(1.,.86,smoothstep(0.,30.,ou)*uGrid);")
r("road: '#a58c66', low: '#636a3b', high: '#97905a', wood: '#4f5030', crop: '#b3964f'","road: '#8f7b5e', low: '#555b38', high: '#837d57', wood: '#45472d', crop: '#a08a52'")
# a lower, more human point of view
r("d, p: .98 })","d, p: LOW })"); r("return lerp(.98, .36,","return lerp(LOW, .30,"); r("const flag = (c, i, j)","const LOW = TALL ? .95 : .80; // how steeply the whole field is looked at\nconst flag = (c, i, j)")
r("sat: lerp(.93, 1.06, ease(600, 1700, this.rig.d))","sat: lerp(.80, .86, ease(600, 1700, this.rig.d))"); r("gl.setClearColor(0x050302, 1)","gl.setClearColor(0x6d6f66, 1)")
r("c.far = r.d * 4 + 1500;","c.far = r.d * 4 + 3500;")
open('art/table.js','w').write(s)
s=open('art/skies.js').read()
s=s.replace("ART.SKIES = SKIES;","""// the days of this game: a low sun behind thin cloud, nothing sweet about them
sky('field', 'day', { name: 'Cold clear day', sun: [-.74, .52, .42], sunC: [2.75, 2.35, 1.78], sky: [.42, .50, .62], gnd: [.23, .20, .16], haze: [.60, .63, .63, .92], expo: .74, glow: .04, warm: .55, cool: .8, cloud: .4 });
ART.SKIES = SKIES;""")
s=s.replace("for (const k in SKIES) SKIES[k] = { ember: 0, moon: 0, ...SKIES[k] };","").replace("ART.SKIES = SKIES;","for (const k in SKIES) SKIES[k] = { ember: 0, moon: 0, ...SKIES[k] };\nART.SKIES = SKIES;")
open('art/skies.js','w').write(s)
s=open('art/shade.js').read()
r("out1*.8);c=mix(c,vec3(1.,.95,.82),in1*.30);","out1*.55);c=mix(c,vec3(1.,.95,.82),in1*.10);")
r("(uFar-1.)*2.6*(1.-vI.z)","(uFar-1.)*1.3*(1.-vI.z)")
open('art/shade.js','w').write(s)
s=open('main.js').read(); r("g.sky === 'rain' ? 'rain' : 'day')","g.sky === 'rain' ? 'rain' : 'field')"); open('main.js','w').write(s)
