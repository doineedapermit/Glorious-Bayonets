// What every module shares: names, colours, random numbers, baked movement, the common uniforms, the common GLSL and the material maker.
// Owner: architect. Read CONTRACT.md before changing anything here.
const FIELD = (() => {
const T = THREE; T.ColorManagement.enabled = false;
const F = { T, modules: {}, standins: {}, assets: {}, problems: [] };

// ---------- modules ----------
F.ORDER = ['land', 'sky', 'weather', 'water', 'plants', 'buildings', 'uniforms', 'men', 'horses', 'guns', 'formations', 'crowd', 'smoke', 'fire', 'camera', 'picture'];
F.module = (name, make) => { F.modules[name] = make; };
F.standin = (name, make) => { F.standins[name] = make; };

// ---------- assets. Always .js files that call FIELD.asset, never bare images or JSON: a page opened from file:// may not read those ----------
const asked = {};
F.asset = (key, value) => { F.assets[key] = value; };
F.need = url => asked[url] || (asked[url] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = F.base + url; s.onload = ok; s.onerror = () => { delete asked[url]; no(Error('missing ' + url)); }; document.head.append(s); }));
F.forget = url => { delete asked[url]; };      // after the assets of a file have been used and dropped: the next field that needs it loads it again
F.base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
F.bytes = b64 => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
F.unzip = async b64 => new Uint8Array(await new Response(new Blob([F.bytes(b64)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
F.picture = key => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('bad picture ' + key)); i.src = F.assets[key] || key; });
// keys of data-URI pictures in, one texture array (or a single texture) out; srgb for colours, not for normals or masks
F.texture = async (keys, { size = 1024, srgb = true, repeat = true } = {}) => {
  const one = !Array.isArray(keys), list = one ? [keys] : keys, c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(size * size * 4 * list.length);
  for (let i = 0; i < list.length; i++) { g.clearRect(0, 0, size, size); g.drawImage(await F.picture(list[i]), 0, 0, size, size); d.set(g.getImageData(0, 0, size, size).data, i * size * size * 4); }
  const t = one ? new T.DataTexture(d, size, size) : new T.DataArrayTexture(d, size, size, list.length);
  t.format = T.RGBAFormat; if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
};

// ---------- small tools ----------
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { x = clamp((x - a) / (b - a || 1e-9)); return x * x * (3 - 2 * x); };
const turn = (a, b, t) => a + (((b - a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) * t;      // the short way round
const random = seed => { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rgb = h => { h = parseInt(h.slice(1), 16); return [h >> 16, h >> 8 & 255, h & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); };   // '#aabbcc' -> linear
const bearing = deg => (90 - deg) * Math.PI / 180;      // compass degrees -> facing
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const near = (pts, x, y) => { let best = 1e9, at = 0, run = 0; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay, l = Math.hypot(dx, dy), t = clamp(((x - ax) * dx + (y - ay) * dy) / (l * l || 1)), d = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (d < best) best = d, at = run + t * l; run += l; } return [best, at]; };   // distance to a polyline, and how far along
const along = (pts, s) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay, l = Math.hypot(dx, dy); if (s <= l || i === pts.length - 1) return [ax + dx * s / (l || 1), ay + dy * s / (l || 1), Math.atan2(dy, dx)]; s -= l; } return [...pts[0], 0]; };   // point and direction at s metres
Object.assign(F, { clamp, lerp, ease, turn, random, hash, rgb, bearing, inside, near, along });

// where the sun stands: latitude in degrees, day of the year, local solar time in seconds -> unit vector in world axes
F.sun = (lat, day, t) => { const d = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI * (day + 10) / 365), h = (t / 3600 - 12) * 15 * Math.PI / 180, L = lat * Math.PI / 180;
  return new T.Vector3(-Math.cos(d) * Math.sin(h), Math.sin(L) * Math.sin(d) + Math.cos(L) * Math.cos(d) * Math.cos(h), -(Math.cos(L) * Math.sin(d) - Math.sin(L) * Math.cos(d) * Math.cos(h))); };

// two moments of the battle in, a moment between them out: for a simulation that steps slower than the picture
F.between = (a, b, f) => { const to = new Map(b.units.map(u => [u.id, u])); return { ...a, now: lerp(a.now, b.now, f), events: b.events, units: a.units.map(u => { const v = to.get(u.id); return v ? { ...u, x: lerp(u.x, v.x, f), y: lerp(u.y, v.y, f), facing: turn(u.facing, v.facing, f), gone: lerp(u.gone || 0, v.gone || 0, f), mix: u.form === v.form || JSON.stringify(u.form) === JSON.stringify(v.form) ? lerp(u.mix ?? 1, v.mix ?? 1, f) : u.mix } : u; }) }; };

// ---------- baked movement, one format for men, horses and wheels ----------
// clips: { name: { frames, seconds, loop, stride, pose: t => [Matrix4 x nb] } }. Gives { bones, clips: { name: { start, frames, seconds, loop, stride } }, nb }. start counts frames.
F.bake = (nb, clips) => { const rows = [], out = {}; let start = 0;
  for (const [n, c] of Object.entries(clips)) { for (let f = 0; f < c.frames; f++) for (const m of c.pose(c.loop === false ? f / Math.max(1, c.frames - 1) : f / c.frames)) { const e = m.elements; rows.push(e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14]); }
    out[n] = { start, frames: c.frames, seconds: c.seconds, loop: c.loop !== false, stride: c.stride || 0 }; start += c.frames; }
  const W = 384, H = Math.ceil(rows.length / 4 / W), d = new Float32Array(W * H * 4); d.set(rows); const t = new T.DataTexture(d, W, H, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return { bones: t, clips: out, nb }; };

// the palette: one row per dress, one column per material. Slots are the same for every model.
F.SLOT = {}; ['coat', 'facing', 'lining', 'lapel', 'breeches', 'gaiter', 'belt', 'pack', 'greatcoat', 'hat', 'hatmetal', 'plume', 'cord', 'skin', 'hair', 'wood', 'steel', 'brass', 'epaulette', 'lace', 'shoe', 'collar', 'spareA', 'spareB', 'horse', 'mane', 'cloth', 'clothtrim', 'tack', 'carriage', 'barrel', 'iron'].forEach((n, i) => F.SLOT[n] = i);
F.ROLE = ['private', 'nco', 'officer', 'drummer', 'colour', 'pioneer', 'gunner', 'driver', 'rider', 'trumpeter', 'general', 'gun', 'limber', 'caisson', 'teamhorse', 'wagon'];

// ---------- the uniforms everyone shares: always use these same objects, never copies ----------
const V = (...a) => a.length === 2 ? new T.Vector2(...a) : a.length === 3 ? new T.Vector3(...a) : new T.Vector4(...a), u = value => ({ value });
const dot1 = (r, g, b, a) => { const t = new T.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
F.shared = () => ({
  uTime: u(0), uWall: u(0), uLook: u(0), uEye: u(V(0, 0, 0)), uWind: u(V(2, 0)), uWet: u(0), uSnow: u(0), uView: u(V(1, 1, 1, 1e4)),
  uSunDir: u(V(0, 1, 0)), uSunColor: u(V(3, 2.8, 2.5)), uSkyColor: u(V(.6, .75, 1)), uGroundColor: u(V(.25, .22, .15)), uExposure: u(1),
  uAirColor: u(V(.6, .7, .8)), uAirSun: u(V(1, .9, .7)), uAir: u(V(6e-5, 9e-5, 1.6e-4)), uMist: u(V(0, 0, 30, 0)), uCloud: u(V(.4, 900, 0, 0)),
  uNoise: u(null), uHeight: u(dot1(0, 0, 0, 0)), uLand: u(V(12800, 513, 0, 0)), uLandSun: u(dot1(255, 255, 255, 255)),
  uShadow: u(null), uShadowM: u([new T.Matrix4(), new T.Matrix4(), new T.Matrix4()]), uShadowN: u(V(3, 1 / 2048, 1, 0)), uDepth: u(null), uDepthRange: u(V(.5, 16000)),
});
// 256 x 256 tiling noise: r smooth large, g medium, b fine, a cellular
F.noise = () => { const N = 256, d = new Uint8Array(N * N * 4), r = random(7), layer = (k, put) => { const g = Float32Array.from({ length: k * k }, r); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x * k / N, fy = y * k / N, X = fx | 0, Y = fy | 0, s = ease(0, 1, fx - X), t = ease(0, 1, fy - Y), q = (i, j) => g[(j % k) * k + i % k]; put(y * N + x, lerp(lerp(q(X, Y), q(X + 1, Y), s), lerp(q(X, Y + 1), q(X + 1, Y + 1), s), t)); } };
  const a = [0, 1, 2].map(() => new Float32Array(N * N)); [[4, 8, 16, 32, 64], [16, 32, 64, 128], [64, 128, 256]].forEach((ks, c) => ks.forEach((k, i) => layer(k, (p, v) => a[c][p] += (v - .5) * Math.pow(.55, i))));
  const P = Array.from({ length: 160 }, () => [r() * N, r() * N]); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let m = 1e9; for (const [px, py] of P) { let dx = Math.abs(px - x), dy = Math.abs(py - y); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); m = Math.min(m, dx * dx + dy * dy); } const p = y * N + x; for (let c = 0; c < 3; c++) d[p * 4 + c] = clamp(a[c][p] * .8 + .5) * 255; d[p * 4 + 3] = clamp(Math.sqrt(m) / 20) * 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };

// ---------- common GLSL. sky.js may replace F.glsl.sky, .air and .clouds while it loads (same function names); the rest is fixed ----------
F.glsl = {
head: `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp sampler3D; precision highp sampler2DShadow;
uniform mat4 viewMatrix, projectionMatrix, modelMatrix;
uniform float uTime, uWall, uLook, uWet, uSnow, uExposure; uniform vec2 uWind, uDepthRange;
uniform vec3 uEye, uSunDir, uSunColor, uSkyColor, uGroundColor, uAirColor, uAirSun, uAir;
uniform vec4 uView, uMist, uCloud, uLand, uShadowN;
uniform sampler2D uNoise, uHeight, uLandSun;
float hash1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// the ground under a world point (x, z), exactly as land.height gives it
float landHeight(vec2 xz){ float n = uLand.y; vec2 p = clamp((vec2(xz.x, -xz.y) / uLand.x + .5) * (n - 1.), 0., n - 1.001); ivec2 i = ivec2(p); vec2 f = p - vec2(i); ivec2 e = ivec2(1, 0);
  return mix(mix(texelFetch(uHeight, i, 0).r, texelFetch(uHeight, i + e.xy, 0).r, f.x), mix(texelFetch(uHeight, i + e.yx, 0).r, texelFetch(uHeight, i + e.xx, 0).r, f.x), f.y); }
vec3 landNormal(vec2 xz){ float e = uLand.x / uLand.y; return normalize(vec3(landHeight(xz - vec2(e, 0)) - landHeight(xz + vec2(e, 0)), 2. * e, landHeight(xz - vec2(0, e)) - landHeight(xz + vec2(0, e)))); }
`,
sky: `// clear sky in a direction, without clouds: the dome, water and metal all look it up here
vec3 skyColour(vec3 d){ float h = max(d.y, 0.), s = max(dot(d, uSunDir), 0.); return mix(uAirColor, uSkyColor * .8, 1. - exp(-h * 5.)) + uAirSun * (.35 * pow(s, 8.) + .6 * pow(s, 90.)) * (1. - uCloud.x * .8); }
`,
clouds: `// how much sun the clouds let through at a world point, 0..1
float cloudShade(vec3 p){ vec2 q = (p.xz + uSunDir.xz / max(uSunDir.y, .1) * (uCloud.y - p.y) - uWind * uTime * 2.) / 5200.; float n = texture(uNoise, q).r * .7 + texture(uNoise, q * 3.1).r * .3; return 1. - .75 * smoothstep(.62 - uCloud.x * .5, .8 - uCloud.x * .35, n); }
`,
air: `// the air between the eye and a point: distance haze and a bank of mist lying below height uMist.y (uMist: density per m, top, softness)
vec3 air(vec3 c, vec3 p){ vec3 v = p - uEye; float d = length(v); v /= max(d, .01); float s = pow(max(dot(v, uSunDir), 0.), 6.);
  float a = uEye.y - uMist.y, b = p.y - uMist.y, k = max(uMist.z, 1.), ma = exp(-max(a, 0.) / k), mb = exp(-max(b, 0.) / k), dens = uMist.x * (abs(a - b) < 1. ? ma : (max(-min(a, b), 0.) + k * abs(ma - mb)) / abs(a - b));
  vec3 t = exp(-uAir * d - min(dens, uMist.x) * d); return c * t + mix(uAirColor, uAirSun, s * .6) * (1. - t); }
`,
light: `uniform sampler2DShadow uShadow; uniform mat4 uShadowM[3];
struct Surf { vec3 albedo; vec3 normal; vec3 at; float gloss; float metal; float ao; float thin; float alpha; };
float sunShadow(vec3 p, vec3 n){ vec4 l = texture(uLandSun, vec2(p.x, -p.z) / uLand.x + .5); float s = clamp(l.r + clamp((p.y - landHeight(p.xz) - 2.) / 40., 0., 1.) * .5, 0., 1.); if (uShadowN.z < .5) return 0.;
  for (int i = 0; i < int(uShadowN.x); i++) { vec4 q = uShadowM[i] * vec4(p + n * (i == 0 ? .03 : i == 1 ? .12 : .6), 1.); vec2 e = abs(q.xy - .5); if (max(e.x, e.y) < .49 && q.z < 1.) { float r = 0., w = uShadowN.y * .8; vec2 o = vec2((q.x + float(i)) / uShadowN.x, q.y);
    for (int k = 0; k < 4; k++) r += texture(uShadow, vec3(o + (vec2(k & 1, k >> 1) - .5) * 2. * w * vec2(1. / uShadowN.x, 1.), q.z)); return min(s, r * .25); } } return s; }
// one light for everything that stands on the field
vec3 lit(Surf s){ vec3 v = normalize(uEye - s.at); float nl = dot(s.normal, uSunDir), sh = sunShadow(s.at, s.normal) * cloudShade(s.at), w = mix(0., .22, uLook);
  vec3 sun = uSunColor * sh, amb = mix(uGroundColor, uSkyColor, s.normal.y * .5 + .5) * s.ao;
  vec3 c = s.albedo * (1. - s.metal) * (sun * (max((nl + w) / (1. + w), 0.) + s.thin * .5 * max(-nl, 0.)) + amb);
  vec3 h = normalize(v + uSunDir); float e = exp2(2. + s.gloss * 9.), fr = mix(.04, 1., pow(1. - max(dot(v, s.normal), 0.), 5.)); vec3 f0 = mix(vec3(fr), s.albedo, s.metal);
  c += f0 * s.gloss * (sun * pow(max(dot(s.normal, h), 0.), e) * (e + 8.) * .03 * max(nl, 0.) + skyColour(reflect(-v, s.normal)) * s.ao * (.3 + .7 * s.metal)); return c; }
`,
veil: `uniform sampler2D uDepth;
float metres(float z){ return uDepthRange.x * uDepthRange.y / (uDepthRange.y - z * (uDepthRange.y - uDepthRange.x)); }
float sceneMetres(){ return metres(texelFetch(uDepth, ivec2(gl_FragCoord.xy / uView.z), 0).r); }   // distance along the view axis to the solid thing behind this pixel
`,
};

// ---------- the material maker ----------
// place: GLSL giving 'void place(out vec3 p, out vec3 n)' (world position and normal; write the VARY varyings here; use uEye, not cameraPosition)
// surface: GLSL giving 'void surface(inout Surf s)'. Declare varyings in vary: 'VARY vec2 vUv;'. cutout: also run surface for shadows and drop alpha < .5
// veil: true -> surface is replaced by 'vec4 veil()' = lit colour and cover, blended over the picture in the half-size pass; soft = metres of fade where it meets solid things; add: true -> it adds light instead of covering (flashes, flame)
F.material = ({ name = '', attributes = 'in vec3 position; in vec3 normal;', vary = '', common = '', place, surface = '', uniforms = {}, side, cutout = false, veil = false, add = false, soft = 2, defines = {} }) => { const G = F.glsl, all = { ...F.U, ...uniforms };
  const vs = G.head + `#define VARY out\n` + vary + `\nout vec3 vAt, vNormal;\n` + attributes + '\n' + common + '\n' + place + `\nvoid main(){ vec3 p, n; place(p, n); vAt = p; vNormal = n; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const fs = body => G.head + `#define VARY in\n` + G.sky + G.clouds + G.air + G.light + (veil ? G.veil : '') + vary + `\nin vec3 vAt, vNormal;\nlayout(location = 0) out vec4 outColour;\n` + common + '\n' + surface + '\n' + body;
  const start = 'Surf s = Surf(vec3(.5), normalize(vNormal) * (gl_FrontFacing ? 1. : -1.), vAt, 0., 0., 1., 0., 1.); surface(s); if (s.alpha < .5) discard;';
  const mk = (fragmentShader, o = {}) => new T.RawShaderMaterial({ name: 'field-' + name, glslVersion: T.GLSL3, vertexShader: vs, fragmentShader, uniforms: all, side: side ?? T.FrontSide, defines, ...o });
  if (veil) return mk(fs(`void main(){ vec4 c = veil(); float d = -(viewMatrix * vec4(vAt, 1.)).z, b = sceneMetres() - d; float k = clamp(b / ${soft.toFixed(2)}, 0., 1.); if (k <= 0.) discard; outColour = ${add ? 'vec4(c.rgb * c.a * k, 0.)' : 'vec4(air(c.rgb, vAt) * c.a * k, c.a * k)'}; }`), { transparent: true, depthTest: false, depthWrite: false, side: side ?? T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
  const m = mk(fs(`void main(){ ${start} outColour = vec4(air(lit(s), s.at), 1.); }`));
  m.depth = mk(cutout ? fs(`void main(){ ${start} outColour = vec4(1.); }`) : 'precision highp float; layout(location = 0) out vec4 o; void main(){ o = vec4(1.); }', { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, name: 'field-' + name + '-depth' });
  return m; };
return F; })();
