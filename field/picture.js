// Owner: camera-picture: from the light the other modules give to the picture one sees.
// 1 steady: the solid picture and the smoke are put together and gathered over the last frames, each taken a fraction of a pixel aside. Thin lines of distant men, bayonets and twigs stop flickering
//   and a still view comes out as fine as a print. What moved or was hidden is thrown away, so nothing leaves a ghost.
// 2 meter: the light is measured on the ground and the men, never on the sky: a general looks at his battalions, and so does the man who paints or photographs them. The sky gets its own share of light
//   (a photographer's graduated filter, a painter's habit), passing softly into the haze of the far land; smoke has one share of its own, so that no edge shows where it crosses the horizon.
// 3 masses: a tiny blurred picture of the light: how bright the view is as a whole, and where its large lights and darks lie.
// 4 develop: exposure, tone and colour. 'living' is a good photograph. 'painting' orders the light as Lejeune, Vernet and Gros did: a foreground in the shade of a cloud, the fight in a pool of sun, umber shadows one
//   can see into, warm lights, held-back greens, soft edges without small glitter. Measured on "La bataille de la Moskowa" and "Marengo" (Lejeune) and "Eylau" (Gros); see the numbers at TONE.
// Extras: field.picture.signs(0..1) lays the coloured plan over the field (key M; picture-signs.js). field.camera's spyglass draws its round field here.
if (/[?&]sheet=/.test(location.search)) document.write('<script src="' + FIELD.base + 'picture-proof.js"><\/script>');      // only for study: see picture-proof.js
(() => {
const F = FIELD, T = THREE, { clamp, lerp } = F, { min, max, exp, log2, hypot, floor } = Math;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = floor(i / b); } return r; }, STEPS = Array.from({ length: 16 }, (_, i) => [halton(i + 1, 2) - .5, halton(i + 1, 3) - .5]);
// What differs between the two looks; the shader takes the mix. Measured in L (0 black .. 100 white), 10th / 50th / 90th of a hundred: Lejeune's Moskowa has sky 28 / 60 / 84, the fight 15 / 44 / 75,
// the foreground 6 / 18 / 44; his Marengo 66 / 82 / 89, 22 / 61 / 84, 7 / 21 / 58. A plain photographic curve over our light gave 60 to 70 everywhere: flat. So the values, not a tint, make the look.
const TONE = {
  // key: middle of the view, in stops   gain: where it lands   adapt: how far the eye follows dark or bright ground   contrast   body: of the large masses   fine: of small things
  // hold: colour kept in greens and earths   crisp: sharpness   shade: how deep the near ground lies in shadow   sky: where the middle of the sky lands, in stops
  // pool: how much brighter the sun lies on what one looks at
  // toe: stops between the middle and the deepest dark, so that a blue coat stays blue and does not go black   cloth: strength of the colours only men wear (reds, blues, clear greens)
  living: { key: -1.74, gain: -2.45, adapt: .82, contrast: 1.28, body: 1.02, fine: 1.04, hold: .96, crisp: .25, shade: .05, sky: -.9, toe: 5.2, cloth: .94, pool: .05 },
  painting: { key: -1.74, gain: -2.5, adapt: .85, contrast: 1.4, body: 1.15, fine: 1, hold: .95, crisp: 0, shade: .5, sky: -1.05, toe: 5, cloth: 1.05, pool: .3 } };
const KEYS = Object.keys(TONE.living);

const GLSL = `
vec3 ycc(vec3 c){ return vec3(dot(c, vec3(.25, .5, .25)), dot(c, vec3(.5, 0., -.5)), dot(c, vec3(-.25, .5, -.25))); } vec3 rgb_(vec3 c){ return vec3(c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z); }
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
float metres(float z){ return uDepthRange.x * uDepthRange.y / (uDepthRange.y - z * (uDepthRange.y - uDepthRange.x)); }
`;
const DEVELOP = `uniform sampler2D uMass; uniform vec4 uTone, uTone2, uTone3, uGlass;
// the masses of light, smooth (a cubic blur over the small picture)
float mass(vec2 q, float lod){ vec2 s = vec2(textureSize(uMass, int(lod))), p = q * s - .5, f = fract(p), g = 1. - f, i = floor(p) + .5, w0 = g * g * g / 6., w1 = (4. - 6. * f * f + 3. * f * f * f) / 6., w2 = (4. - 6. * g * g + 3. * g * g * g) / 6., w3 = f * f * f / 6., a = w0 + w1, b = w2 + w3, h = (i + w1 / a - 1.) / s, k = (i + w3 / b + 1.) / s;
  return a.y * (a.x * textureLod(uMass, h, lod).r + b.x * textureLod(uMass, vec2(k.x, h.y), lod).r) + b.y * (a.x * textureLod(uMass, vec2(h.x, k.y), lod).r + b.x * textureLod(uMass, k, lod).r); }
vec3 develop(vec3 c, vec2 q){ float key = uTone.x, big = mass(q, 2.), l = log2(max(lum(c), 1e-4)), x = ((big - key) * uTone2.x + (l - big) * uTone2.y) * uTone.w; if (x < 0.) x = -uTone3.x * (1. - exp(x / uTone3.x)); float a = mix(1.6, 1.4, uLook), b = mix(1.35, 1.2, uLook); if (x > a) x = a + b * (1. - exp((a - x) / b));      // sunlit straw and linen stay just short of white
  c *= exp2(uTone.y + x - l);
  c = mix(c, 1. - .45 * exp(-(c - .55) / .45), step(.55, c));      // a soft shoulder: colour pales as it nears white, as on film
  // greens and earths held back, reds left alone; the darks never quite black
  float m = lum(c), top = max(c.r, max(c.g, c.b)), man = max(smoothstep(.5, .72, (c.r - max(c.g, c.b)) / max(top, .004)), smoothstep(.12, .4, (c.b - c.r) / max(top, .004)) * (1. - smoothstep(.1, .3, m)));      // hue of cloth: no earth is so red, no dark land so blue
  return m + (c - m) * mix(uTone2.z, uTone3.y, man) + mix(vec3(.0012, .0013, .0016), vec3(.0042, .0034, .0022), uLook); }
`;
F.module('picture', async (field, own) => {
  await F.need('picture-signs.js'); const signs = F.pictureSigns(field, own), gl = field.gl, U = F.U, cam = field.lens;
  const scene = new T.Scene(), flat = new T.OrthographicCamera(), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const plate = new T.Mesh(g); plate.frustumCulled = false; scene.add(plate);
  const t = {}; for (const [k, v] of Object.entries({ uColour: null, uVeil: null, uOld: null, uPic: null, uMass: null, uBack: new T.Matrix4(), uWas: new T.Matrix4(), uIs: new T.Matrix4(), uJit: new T.Vector4(), uKeep: 0, uTone: new T.Vector4(), uTone2: new T.Vector4(), uTone3: new T.Vector4(), uMeter: null, uOrder: new T.Vector3(), uFocus: 600, uGlass: new T.Vector4(), uSlow: 1, uWere: null })) t[k] = { value: v };
  const mat = (name, body, o = {}) => new T.RawShaderMaterial({ name: 'field-picture-' + name, glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...U, ...t }, vertexShader: 'in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: F.glsl.head + 'uniform sampler2D uDepth;' + GLSL + body, ...o });
  // solid things and smoke together, and the light ordered by what lies where. It is done here, before the gathering, so that edges against the sky stay smooth.
  // The near ground lies in the shade of a cloud, broken by gleams: the old way of leading the eye to the fight. uFocus is the distance one looks at, so a man close by is never put in the dark.
  const SHARE = `precision highp float; precision highp sampler2D; uniform sampler2D uMeter; uniform vec4 uTone; uniform vec3 uOrder; in vec3 position; out vec2 vUv; flat out vec4 vShare;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); vec4 m = textureLod(uMeter, vec2(.5), 12.); float land = mix(uTone.x, m.x / max(m.y, 1e-4), smoothstep(.01, .12, m.y)), g = clamp((uTone.x - land) * uTone.z, -1.6, 2.4), heaven = m.z / max(m.w, 1e-4), s = m.w < 1e-3 ? g : clamp((uOrder.y - heaven) * .8, g - 1.25, g + .9); vShare = vec4(g, s, mix(g, s, s < g ? .7 : .35), m.w < 1e-3 ? 9. : heaven); }`;
  const COMP = `uniform sampler2D uColour, uVeil; uniform mat4 uBack; uniform vec3 uOrder; uniform float uFocus; flat in vec4 vShare;
vec3 ground(vec2 uv, float z){ if (z > .99999) return vec3(1.); vec4 w = uBack * vec4(uv * 2. - 1., z * 2. - 1., 1.); w /= w.w; float r = length(w.xyz - uEye) / uFocus, n = texture(uNoise, w.xz / (uFocus * 2.6 + 40.)).r, k = (1. - smoothstep(.1, .55, r)) * (1. - .8 * smoothstep(.46, .66, n) * smoothstep(.008, .05, r)); return (1. - uOrder.x * k) * (1. + uOrder.z * smoothstep(.3, .75, r) * (1. - smoothstep(1.3, 2.6, r))) * mix(vec3(1.), vec3(1.02, 1., .93), k * uLook); }
vec3 warm(vec3 c, bool sky){ float l = log2(max(lum(c), 1e-4)); return c * mix(vec3(1.), sky ? mix(vec3(.93, .965, 1.13), vec3(1.07, 1., .84), smoothstep(-1.5, -.1, l)) : mix(vec3(1.02, 1., .9), vec3(1.07, 1., .85), smoothstep(-4.9, -.3, l)), uLook); }
vec3 both(ivec2 p, float z, vec3 g){ vec3 c = clamp(texelFetch(uColour, p, 0).rgb * uExposure, 0., 60.); vec4 v = textureLod(uVeil, (vec2(p) + .5) / uView.xy, 0.); bool sky = z > .99999; float d = sky ? 1e5 : metres(z), far = max(1. - exp(-d * uAir.g * 1.3), smoothstep(1500., 14000., d)); far = max(far, smoothstep(250., 900., d) * smoothstep(-.5, .6, log2(max(lum(c), 1e-4)) - vShare.w));      // mist is lit like the sky
  c = warm(c * exp2(mix(vShare.x, vShare.y, far)), sky) * g; vec3 s = v.rgb * uExposure * exp2(vShare.z - .22 - .2 * uLook); float l = lum(s) / max(v.a, .004), k = log2(max(l, 1e-4)) + 1.2; if (k > 0.) { s *= exp2(1.15 * (1. - exp(-k / 1.15)) - k); s = mix(s, vec3(lum(s)) * vec3(1.05, 1., .9), .7 * (1. - exp(-k))); } s = warm(s, true);      // the brightest smoke keeps its billows
  return clamp(c * (1. - v.a) + s * mix(vec3(1.), g, .5), 0., 60.); }`;
  const steady = mat('steady', COMP + `uniform sampler2D uOld; uniform mat4 uWas, uIs; uniform vec4 uJit; uniform float uKeep; in vec2 vUv; layout(location = 0) out vec4 o;
vec3 soft(vec3 c){ return c / (1. + lum(c)); } vec3 hard(vec3 c){ return c / max(1. - lum(c), 1e-3); }      // so that one bright glint does not outweigh its neighbours
vec4 old(vec2 q){ vec2 s = uView.xy, p = q * s, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, a = (c - 1.) / s, b = (c + w2 / w12) / s, e = (c + 2.) / s;
  vec4 r = textureLod(uOld, vec2(b.x, a.y), 0.) * w12.x * w0.y + textureLod(uOld, vec2(a.x, b.y), 0.) * w0.x * w12.y + textureLod(uOld, b, 0.) * w12.x * w12.y + textureLod(uOld, vec2(e.x, b.y), 0.) * w3.x * w12.y + textureLod(uOld, vec2(b.x, e.y), 0.) * w12.x * w3.y; float w = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y; return max(r / w, 0.); }
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), top = ivec2(uView.xy) - 1; vec3 sum = vec3(0.), m = vec3(0.), mm = vec3(0.), lo = vec3(1e9), hi = vec3(-1e9); float ws = 0., z = 1.; ivec2 zp = p; vec3 g = ground(vUv, texelFetch(uDepth, p, 0).r);
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { ivec2 q = clamp(p + ivec2(x, y), ivec2(0), top); float k = texelFetch(uDepth, q, 0).r; vec3 c = ycc(soft(both(q, k, g))); vec2 e = vec2(x, y) - uJit.xy; float w = exp(-2.3 * dot(e, e)); sum += c * w; ws += w; m += c; mm += c * c; lo = min(lo, c); hi = max(hi, c); if (k < z) z = k, zp = q; }
  vec3 now = sum / ws; if (uKeep < .5) { o = vec4(hard(rgb_(now)), 1.); return; } m /= 9.; vec3 dev = sqrt(max(mm / 9. - m * m, 0.));
  vec2 uv = (vec2(zp) + .5) / uView.xy; vec4 w = uBack * vec4(uv * 2. - 1., z * 2. - 1., 1.); w /= w.w; vec4 a = uIs * w, b = uWas * w; vec2 go = (b.xy / b.w - a.xy / a.w) * .5, q = vUv + go; if (b.w <= 0. || any(lessThan(q, vec2(0.))) || any(greaterThan(q, vec2(1.)))) { o = vec4(hard(rgb_(now)), 1.); return; }
  vec4 was = old(q); vec3 h = ycc(soft(was.rgb)), r = 1.15 * dev + .0015; vec3 off = h - m; float far = max(max(abs(off.x) / r.x, abs(off.y) / r.y), abs(off.z) / r.z); vec3 kept = far > 1. ? m + off / far : h;
  float px = length(go * uView.xy), n = min(was.a * 255., 30.) * mix(1., .35, smoothstep(1.2, 4., far)) * mix(1., .7, clamp(px * .25, 0., 1.)), share = 1. / (n + 1.); share = max(share, mix(.035, .09, clamp(px, 0., 1.)));
  o = vec4(hard(rgb_(mix(kept, now, share))), min(n + 1., 30.) / 255.); }`, { vertexShader: SHARE });
  const plain = mat('plain', COMP + `in vec2 vUv; layout(location = 0) out vec4 o; void main(){ ivec2 p = ivec2(gl_FragCoord.xy); float z = texelFetch(uDepth, p, 0).r; o = vec4(both(p, z, ground(vUv, z)), 1.); }`, { vertexShader: SHARE });
  const meter = mat('meter', `uniform sampler2D uColour, uVeil, uWere; uniform float uSlow, uFocus; in vec2 vUv; layout(location = 0) out vec4 o;
void main(){ vec4 s = vec4(0.); for (int i = 0; i < 16; i++) { vec2 q = vUv + (vec2(i & 3, i >> 2) - 1.5) * .25 / vec2(64., 32.); float z = textureLod(uDepth, q, 0.).r, l = clamp(log2(max(lum(textureLod(uColour, q, 0.).rgb) * uExposure, 1e-4)), -9., 3.), a = 1. - textureLod(uVeil, q, 0.).a, d = metres(z);
    if (z > .99999) s.zw += vec2(l, 1.) * a; else s.xy += vec2(l, 1.) * a * exp(-d * uAir.g * 1.3) * mix(.3, 1., smoothstep(.04, .4, d / uFocus)) * mix(1., .5, smoothstep(.25, .5, abs(q.x - .5))); } s /= 16.; o = uSlow >= 1. ? s : mix(textureLod(uWere, vUv, 0.), s, uSlow); }`);
  const masses = mat('masses', `uniform sampler2D uPic, uGrid; uniform float uSlow; in vec2 vUv; layout(location = 0) out vec4 o; void main(){ vec2 e = .25 / vec2(textureSize(uGrid, 0)); float l = 0.; for (int i = 0; i < 16; i++) { vec2 k = (vec2(i & 3, i >> 2) - 1.5) * .5; l += log2(max(lum(textureLod(uPic, vUv + k * 2. * e, 0.).rgb), 1e-3)); } o = vec4(l / 16., 0., 0., uSlow); }`, { transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.ZeroFactor });
  const print = mat('develop', DEVELOP + `uniform sampler2D uPic; in vec2 vUv; layout(location = 0) out vec4 o;
void main(){ vec2 px = 1. / uView.xy; vec3 c = textureLod(uPic, vUv, 0.).rgb, a = textureLod(uPic, vUv + vec2(px.x, 0.), 0.).rgb, b = textureLod(uPic, vUv - vec2(px.x, 0.), 0.).rgb, d = textureLod(uPic, vUv + vec2(0., px.y), 0.).rgb, e = textureLod(uPic, vUv - vec2(0., px.y), 0.).rgb;
  float crisp = uTone2.w, lc = lum(c), lo = min(min(lum(a), lum(b)), min(lum(d), lum(e))), hi = max(max(lum(a), lum(b)), max(lum(d), lum(e))), mean = (lum(a) + lum(b) + lum(d) + lum(e)) * .25;
  // living: a touch of sharpness that never overshoots its neighbours. painting: what differs only a little from its neighbours melts into them, edges stay
  float want = clamp(lc + (lc - mean) * crisp * 2., min(lo, lc), max(hi, lc)); c *= want / max(lc, 1e-4);
  if (uLook > .01) { vec3 s = c; float w = 1.; for (int i = 0; i < 12; i++) { float t = float(i) * 2.399963, r = 1. + 2.2 * sqrt(float(i) / 12.); vec3 k = textureLod(uPic, vUv + vec2(cos(t), sin(t)) * r * px * max(1., uView.y / 900.), 0.).rgb; float g = log2((lum(k) + .01) / (lc + .01)); g = exp(-g * g * 18.); s += k * g; w += g; } c = mix(c, s / w, .75 * uLook); }
  c = develop(c, vUv); float glass = 1.;
  if (uGlass.x > 0.) { float r = length((vUv - .5) * vec2(uView.x / uView.y, 1.)); glass = 1. - uGlass.x * smoothstep(.462, .482, r); c *= glass * (1. - uGlass.x * .35 * smoothstep(.3, .47, r)); }
  c = clamp(c, 0., 1.); c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); o = vec4(c + (hash1(gl_FragCoord.xy + fract(uWall) * 61.) - .5) / 255., 1.); }`);
  const last = new T.Vector3(); let A = null, B = null, M = null, E1 = null, E2 = null, still = 0, have = 0, fresh = 0, W = 0, HH = 0, focus = 0; const vp = new T.Matrix4(), inv = new T.Matrix4();
  const size = (w, h) => { if (w === W && h === HH) return; W = w; HH = h; A && A.dispose(); B && B.dispose(); M && M.dispose(); E1 && E1.dispose(); E2 && E2.dispose(); const o = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }; A = new T.WebGLRenderTarget(w, h, o); B = new T.WebGLRenderTarget(w, h, o); M = new T.WebGLRenderTarget(128, 64, { ...o, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }); [E1, E2] = [0, 1].map(() => new T.WebGLRenderTarget(64, 32, { ...o, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true })); have = 0; };
  const pass = (m, to) => { plate.material = m; gl.setRenderTarget(to); gl.render(scene, flat); };
  const shape = new T.DataTexture(new Uint8Array(128 * 64 * 4), 128, 64); shape.needsUpdate = true; masses.uniforms.uGrid = { value: shape };
  const setTone = () => { const k = U.uLook.value, v = KEYS.map(n => lerp(TONE.living[n], TONE.painting[n], k)); t.uTone.value.set(v[0], v[1], v[2], v[3]); t.uTone2.value.set(v[4], v[5], v[6], v[7]); t.uTone3.value.set(v[10], v[11], 0, 0); const sun = U.uSunDir.value, a = Math.cos(cam.rotation.x), to = -Math.sin(cam.rotation.y) * a * sun.x + Math.sin(cam.rotation.x) * sun.y - Math.cos(cam.rotation.y) * a * sun.z; t.uOrder.value.set(v[8], v[9] + .4 * F.ease(.5, .97, to), v[12]); };      // with the sun in it the sky may be dazzling
  const key = e => { if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) && !(field.camera && (field.camera.keys === false || field.camera.hold))) signs.set(signs.on ? 0 : 1); }; addEventListener('keydown', key);
  const ask = typeof location !== 'undefined' && /[?&]signs=([\d.]+)/.exec(location.search); if (ask) signs.set(+ask[1]);
  const api = { TONE, smooth: true, signs: (v, at) => { if (v !== undefined) signs.set(v, at); return signs.value; }, tints: signs.TINT,
    update() {}, draw(q) { const w = field.width, h = field.height; size(w, h); signs.update(1 / 60);
      // this frame's view, as drawn (a fraction of a pixel aside) and as meant
      const P = cam.projectionMatrix, j = t.uJit.value; vp.multiplyMatrices(P, cam.matrixWorldInverse); t.uBack.value.copy(vp).invert(); const e8 = P.elements[8], e9 = P.elements[9]; P.elements[8] = e8 - 2 * j.z / w; P.elements[9] = e9 + 2 * j.w / h; t.uIs.value.multiplyMatrices(P, cam.matrixWorldInverse); P.elements[8] = e8; P.elements[9] = e9; if (!have) t.uWas.value.copy(t.uIs.value);
      // what the general is looking at: the distance at the middle of the picture
      const c = field.camera, dx = -Math.sin(cam.rotation.y), dz = -Math.cos(cam.rotation.y), pitch = cam.rotation.x, o = cam.position; let D = 0; for (let s = 6; s < 9000; s *= 1.12) { const hz = o.y + Math.sin(pitch - .02) * s, k = Math.cos(pitch) * s; if (field.land && field.land.height(o.x + dx * k, -(o.z + dz * k)) > hz) { D = s; break; } } D = clamp(D || 2500, 8, 2500); if (have && hypot(o.x - last.x, o.y - last.y, o.z - last.z) > 40 + D * .2) have = 0; last.copy(o); focus = focus && have ? focus * Math.pow(D / focus, .06) : D; t.uFocus.value = focus; setTone();
      t.uColour.value = q.colour; t.uVeil.value = q.veil; t.uKeep.value = api.smooth ? have : 0; t.uOld.value = A.texture; if (!have) fresh = 0; t.uSlow.value = have ? fresh++ < 14 ? .5 : .07 : 1; t.uWere.value = E1.texture; pass(meter, E2); [E1, E2] = [E2, E1]; t.uMeter.value = E1.texture; pass(api.smooth ? steady : plain, B); [A, B] = [B, A]; t.uPic.value = A.texture; t.uWas.value.copy(t.uIs.value);
      t.uSlow.value = have ? fresh < 14 ? .5 : .08 : 1; pass(masses, M); t.uMass.value = M.texture; have = 1;
      t.uGlass.value.set(c && c.glassed || 0, 0, 0, 0); pass(print, null);
      // the next frame is drawn a little aside
      if (api.smooth) { const s = STEPS[still++ % 16]; cam.setViewOffset(w, h, s[0], s[1], w, h); j.set(-s[0], s[1], s[0], s[1]); } else { cam.clearViewOffset(); j.set(0, 0, 0, 0); } },
    dispose() { removeEventListener('keydown', key); cam.clearViewOffset(); A && A.dispose(); B && B.dispose(); M && M.dispose(); E1 && E1.dispose(); E2 && E2.dispose(); for (const m of [meter, steady, plain, masses, print]) m.dispose(); shape.dispose(); g.dispose(); } };
  return api; });
})();
