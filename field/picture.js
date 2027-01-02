// Owner: camera-picture: from the light the other modules give to the picture one sees.
// 1 meter: the light is measured on the ground, on the men and in the sky, each for itself: a general looks at his battalions, and so does the man who paints or photographs them. Also how far apart
//   the lights and darks of the ground lie: a flat, hazy country is printed harder, as any photographer would.
// 2 light: solid picture and smoke are put together once, and the light is ordered by what lies where: haze of the first miles thinned (a yellow filter does it), the ground between the troops calmed, the men
//   drawn clear of it, sky and smoke held in range. In the painting the near ground lies in the shadow of a cloud and the sun falls on the fight.
// 3 steady: this is gathered over the last frames, each taken a fraction of a pixel aside. Thin lines of distant men, bayonets and twigs stop flickering and a still view comes out as fine as a print.
//   What moved or was hidden is thrown away; men and smoke, which move by themselves, are gathered over few frames only while the battle clock runs.
// 4 masses: a tiny blurred picture of the light: where its large lights and darks lie.
// 5 develop: tone and colour. 'living' is a good photograph. 'painting' has the values of Lejeune and Gros (numbers at TONE), warm lights, umber darks one can see into, and broad soft masses with drawn edges
//   in air, smoke and far land, while men, horses, guns and all one looks at stay crisp.
// The men are known by the alpha of the solid picture: crowd.js's shaders are given one more number to write (see MARK). Extras: field.picture.signs(0..1) lays the coloured plan over the field (key M; picture-signs.js),
// field.picture.autosigns(.25) lays it faintly by itself from high up. field.camera's spyglass draws its round field here.
if (/[?&]sheet=/.test(location.search)) document.write('<script src="' + FIELD.base + 'picture-proof.js"><\/script>');      // only for study: see picture-proof.js
(() => {
const F = FIELD, T = THREE, { clamp, lerp } = F, { min, max, exp, hypot, floor, tan, atan, sin, cos } = Math;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = floor(i / b); } return r; }, STEPS = Array.from({ length: 16 }, (_, i) => [halton(i + 1, 2) - .5, halton(i + 1, 3) - .5]);
// What differs between the two looks; the shader takes the mix. Measured in L (0 black .. 100 white), 10th / 50th / 90th of a hundred: Lejeune's Moskowa has in its upper third 34 / 62 / 84, the middle
// 15 / 57 / 81, the lower 6 / 24 / 53; his Marengo 66 / 82 / 89, 22 / 61 / 84, 7 / 21 / 58; Gros's Eylau 26 / 42 / 67, 10 / 31 / 67, 6 / 25 / 65. So the values, not a tint, make the look.
const TONE = {
  // key: middle of the view, in stops   gain: where it lands   adapt: how far the eye follows dark or bright ground   contrast   body: of the large masses   fine: of small things
  // hold: strength of all colours   crisp: sharpness   shade: how many stops darker the near ground lies   sky: where the middle of the sky lands, in stops   pool: stops more where the fight is
  // toe: stops between the middle and the deepest dark   cloth: strength of the colours men wear   side: stops between the sky near the sun and the sky away from it
  // spread: the wished distance of lights and darks on the ground, in stops   clear: share of the near haze left   men: how far distant men are drawn clear of the ground   calm: how far small patches of distant ground melt together
  living: { key: -1.74, gain: -2.45, adapt: .82, contrast: 1.28, body: 1.04, fine: 1.06, hold: .96, crisp: .25, shade: .12, sky: -1.5, pool: .08, toe: 5.6, cloth: 1.06, side: .4, spread: 1.35, clear: .5, men: 1, calm: .5 },
  painting: { key: -1.74, gain: -2.5, adapt: .85, contrast: 1.34, body: 1.1, fine: 1, hold: .95, crisp: .1, shade: 1.75, sky: -2.15, pool: .5, toe: 5.2, cloth: 1.1, side: .6, spread: 1.3, clear: .6, men: 1, calm: .65 } };

const GLSL = `
vec3 ycc(vec3 c){ return vec3(dot(c, vec3(.25, .5, .25)), dot(c, vec3(.5, 0., -.5)), dot(c, vec3(-.25, .5, -.25))); } vec3 rgb_(vec3 c){ return vec3(c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z); }
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
float metres(float z){ return uDepthRange.x * uDepthRange.y / (uDepthRange.y - z * (uDepthRange.y - uDepthRange.x)); }
float menOf(float a){ return clamp((a - 1.) * .5, 0., 1.); }      // the share of a pixel that is men, horses, guns
`;
const DEVELOP = `uniform sampler2D uMass; uniform vec4 uTone, uTone2, uTone3, uGlass;
// the masses of light, smooth (a cubic blur over the small picture)
float mass(vec2 q, float lod){ vec2 s = vec2(textureSize(uMass, int(lod))), p = q * s - .5, f = fract(p), g = 1. - f, i = floor(p) + .5, w0 = g * g * g / 6., w1 = (4. - 6. * f * f + 3. * f * f * f) / 6., w2 = (4. - 6. * g * g + 3. * g * g * g) / 6., w3 = f * f * f / 6., a = w0 + w1, b = w2 + w3, h = (i + w1 / a - 1.) / s, k = (i + w3 / b + 1.) / s;
  return a.y * (a.x * textureLod(uMass, h, lod).r + b.x * textureLod(uMass, vec2(k.x, h.y), lod).r) + b.y * (a.x * textureLod(uMass, vec2(h.x, k.y), lod).r + b.x * textureLod(uMass, k, lod).r); }
vec3 develop(vec3 c, vec2 q){ float key = uTone.x, big = mass(q, 2.), l = log2(max(lum(c), 1e-4)), x = ((big - key) * uTone2.x + (l - big) * uTone2.y) * uTone.w; if (x < 0.) x = -uTone3.x * (1. - exp(x / uTone3.x)); float a = mix(1.6, 1.4, uLook), b = mix(1.35, 1.2, uLook); if (x > a) x = a + b * (1. - exp((a - x) / b));      // sunlit straw and linen stay just short of white
  c *= exp2(uTone.y + x - l);
  c = mix(c, 1. - .45 * exp(-(c - .55) / .45), step(.55, c));      // a soft shoulder: colour pales as it nears white, as on film
  float m = lum(c); return max(m + (c - m) * uTone2.z, 0.) + mix(vec3(.0009, .001, .0012), vec3(.0036, .0028, .0018), uLook); }      // the darks never quite black
`;
// Leaves and corn may ask for more than full cover; they are held to 1, so as not to look like men.
// crowd.js: the men write their mark into the alpha of the solid picture, where all else writes 1. Edges softened by cover keep their own alpha
const MARK = (m, soft) => { const was = m.fragmentShader, now = was.replace(/(air\(lit\(s\), s\.at\), )1\.\)/, '$13.)').replace(/(air\(lit\(s\), s\.at\), )s\.alpha\)/, '$1' + (soft ? 's.alpha > .8 ? 3. : s.alpha' : '3.') + ')'); if (now !== was) { m.fragmentShader = now; m.needsUpdate = true; } return now !== was; };

F.module('picture', async (field, own) => {
  await F.need('picture-signs.js'); const signs = F.pictureSigns(field, own), gl = field.gl, U = F.U, cam = field.lens, L = field.level, low = L.name === 'low';
  L.samples = min(L.samples, 2);      // gathering over frames gives the rest; four samples on top of it were paid twice
  const field_ = signs.mesh.parent, seen = new WeakSet(), before = field_.onBeforeRender; let marked = 0; field_.onBeforeRender = (...a) => { for (const o of field_.children) { const m = o.material; if (!m || seen.has(m)) continue; seen.add(m); if (/^field-crowd-/.test(m.name || '') && !/shade/.test(m.name) && m.fragmentShader && MARK(m, L.samples > 0)) marked++; else if (m.fragmentShader && m.fragmentShader.includes('s.at), s.alpha)')) { m.fragmentShader = m.fragmentShader.replace('s.at), s.alpha)', 's.at), min(s.alpha, 1.))'); m.needsUpdate = true; } } before && before(...a); };
  const scene = new T.Scene(), flat = new T.OrthographicCamera(), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const plate = new T.Mesh(g); plate.frustumCulled = false; scene.add(plate);
  const V4 = () => new T.Vector4(), t = {}; for (const [k, v] of Object.entries({ uColour: null, uVeil: null, uLit: null, uOld: null, uPic: null, uMass: null, uBack: new T.Matrix4(), uWas: new T.Matrix4(), uIs: new T.Matrix4(), uJit: V4(), uKeep: 0, uCap: 30, uTone: V4(), uTone2: V4(), uTone3: V4(), uSky: V4(), uNear: V4(), uMore: V4(), uSunH: new T.Vector2(1, 0), uPool: [V4(), V4(), V4(), V4()], uMeter: null, uFocus: 600, uGlass: V4(), uSlow: 1, uWere: null })) t[k] = { value: v };
  const mat = (name, body, o = {}) => new T.RawShaderMaterial({ name: 'field-picture-' + name, glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...U, ...t }, vertexShader: 'in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: F.glsl.head + 'uniform sampler2D uDepth;' + GLSL + body, ...o });

  // ---------- 1 the meter: left half the ground (light, weight, light squared), right half sky and men (light, weight each) ----------
  const meter = mat('meter', `uniform sampler2D uColour, uVeil, uWere; uniform vec4 uNear; uniform float uSlow, uFocus; in vec2 vUv; layout(location = 0) out vec4 o;
void main(){ vec4 s = vec4(0.); bool right = vUv.x > .5; vec2 uv = vec2(fract(vUv.x * 2.), vUv.y); for (int i = 0; i < 16; i++) { vec2 q = uv + (vec2(i & 3, i >> 2) - 1.5) * .25 / 64.; float z = textureLod(uDepth, q, 0.).r; vec4 c = textureLod(uColour, q, 0.); float l = clamp(log2(max(lum(c.rgb) * uExposure, 1e-4)), -9., 3.), a = 1. - textureLod(uVeil, q, 0.).a, d = metres(z), m = menOf(c.a), near = exp(-d * uAir.g * 1.3);
    if (z > .99999) { if (right) s.xy += vec2(l, 1.) * a; } else if (right) s.zw += vec2(l, 1.) * a * m * near; else s.xyz += vec3(l, 1., l * l) * a * (1. - m) * near * mix(.3, 1., smoothstep(.04, .4, d / uFocus)) * mix(1., .5, smoothstep(.25, .5, abs(q.x - .5))); } s /= 16.; o = uSlow >= 1. ? s : mix(textureLod(uWere, vUv, 0.), s, uSlow); }`);

  // ---------- 2 the light ordered ----------
  const SHARE = `precision highp float; precision highp sampler2D; uniform sampler2D uMeter; uniform vec4 uTone, uSky, uMore; uniform float uLook; in vec3 position; out vec2 vUv; flat out vec4 vShare, vAim;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); vec4 a = texelFetch(uMeter, ivec2(0, 0), 6), b = texelFetch(uMeter, ivec2(1, 0), 6); float sure = smoothstep(.01, .12, a.y), raw = a.x / max(a.y, 1e-4), land = mix(uTone.x, raw, sure), g = clamp((uTone.x - land) * uTone.z, -1.6, 2.4), heaven = b.x / max(b.y, 1e-4), s = b.y < 1e-3 ? g : clamp((uSky.x - heaven) * .85, g - 3., g + mix(.9, 1.6, uLook)), dev = sqrt(max(a.z / max(a.y, 1e-4) - raw * raw, 0.));
  vShare = vec4(g, s, mix(g, s, s < g ? .7 : .35), b.y < 1e-3 ? 9. : heaven);
  vAim = vec4(land, mix(1., clamp(uMore.x / max(dev, .05), 1., 1.7), sure), (clamp(land - 1.05 - b.z / max(b.w, 1e-5), 0., 1.5) + clamp(land + .2 - b.z / max(b.w, 1e-5), -1., 0.)) * smoothstep(1e-5, 2e-4, b.w), 0.); }`;      // the land's middle light, how much harder it is printed, how many stops the men lie too dark before it (below 0: too bright, with a low sun full on them)
  const light = mat('light', F.glsl.sky + F.glsl.clouds + F.glsl.air + `uniform sampler2D uColour, uVeil; uniform mat4 uBack; uniform vec4 uSky, uNear, uMore, uTone3, uPool[4]; uniform vec2 uSunH; uniform float uFocus; flat in vec4 vShare, vAim; in vec2 vUv; layout(location = 0) out vec4 o;
// the deep blue overhead lies three stops under the horizon and would print as slate: no eye and no painter sees it so dark beside sunlit ground
void deepen(inout vec3 c, inout float stops, float mid){ float l = log2(max(lum(c), 1e-4)), blue = smoothstep(.05, .4, (c.b - c.r) / max(c.b, 1e-4)); stops += max(mid - l, 0.) * mix(.25, .5, uLook) * mix(.5, 1., blue); c = max(mix(vec3(lum(c)), c, 1. + mix(.08, .3, uLook) * blue), 0.); }
vec3 warm(vec3 c, bool sky){ float l = log2(max(lum(c), 1e-4)); return c * mix(vec3(1.), sky ? mix(vec3(.93, .965, 1.13), vec3(1.07, 1., .84), smoothstep(-1.5, -.1, l)) : mix(vec3(1.02, 1., .9), vec3(1.07, 1., .85), smoothstep(-4.9, -.3, l)), uLook); }
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), top = ivec2(uView.xy) - 1; float z = texelFetch(uDepth, p, 0).r; vec4 raw = texelFetch(uColour, p, 0), v = textureLod(uVeil, vUv, 0.); vec3 c = clamp(raw.rgb, 0., 200.); bool sky = z > .99999; float men = menOf(raw.a), d = sky ? 1e5 : metres(z), seen = d * uMore.y;      // seen: as far as it looks through the lens
  vec4 w = uBack * vec4(vUv * 2. - 1., min(z, .99999) * 2. - 1., 1.); w /= w.w; vec3 to = w.xyz - uEye; float way = length(to), stops = 0.; to /= max(way, .01);
  if (!sky) {
    // neighbours: what stands out from them among men is drawn clearer, and what is only the grain of distant ground is calmed
    float drawn = men * smoothstep(50., 170., seen) * uMore.z, calm = (1. - men) * smoothstep(350., 1100., seen) * uMore.w; if (drawn > .01 || calm > .01) { vec3 s = vec3(0.); float n = 0.; for (int i = 0; i < 8; i++) { int e = (i < 4 ? 1 : 3) * (1 - (i & 2)); ivec2 q = clamp(p + ((i & 1) == 1 ? ivec2(e, 0) : ivec2(0, e)), ivec2(0), top); vec4 k = texelFetch(uColour, q, 0); float kz = texelFetch(uDepth, q, 0).r, f = kz > .99999 ? 0. : drawn > .01 ? 1. : (1. - step(.05, menOf(k.a))) * exp(-abs(metres(kz) - d) / (d * .12)); s += min(k.rgb, vec3(60.)) * f; n += f; }
      if (n > .5) { s /= n; float a = log2(max(lum(c), 1e-4)), b = log2(max(lum(s), 1e-4)); if (drawn > .01) c *= exp2(clamp((a - b) * .55, -1.2, .6) * drawn); else c = mix(c, s, calm); } }
    // the haze of the first miles thinned by half: exactly the air that was laid on is taken off again, and less put back. Thick mist stays mist
    vec3 A = air(vec3(0.), w.xyz), tr = clamp((air(vec3(.1), w.xyz) - A) * 10., 0., 1.); float q = mix(1., mix(uSky.w, 1., smoothstep(1800., 5000., way)), smoothstep(.03, .3, tr.g)); vec3 less = pow(max(tr, vec3(1e-4)), vec3(q)); c = max((c - A) * pow(max(tr, vec3(.02)), vec3(q - 1.)) + A * mix(vec3(q), (1. - less) / max(1. - tr, vec3(1e-4)), step(vec3(1e-3), 1. - tr)), 0.);
    c = mix(c, A / max(1. - tr, vec3(.05)), smoothstep(8000., 15000., way) * .55);      // the last miles melt into the air of the horizon: no hard dark line under the sky
    men *= smoothstep(.12, .6, tr.g);      // in mist a man is a grey shape like all else
    float far = max(1. - exp(-d * uAir.g * 1.3 * uSky.w), smoothstep(1500., 14000., d)); c *= uExposure; far = max(far, smoothstep(250., 900., d) * smoothstep(-.5, .6, log2(max(lum(c), 1e-4)) - vShare.w));      // mist is lit like the sky
    // leaves and twigs before the sky hold a part of it in the same dot: that part must not get the light of the ground, or trees on the skyline turn white
    { float l = log2(max(lum(c), 1e-4)), f = smoothstep(vShare.w - 2.4, vShare.w - .9, l) * (1. - men); if (f > .01) { float n = 0.; for (int i = 0; i < 8; i++) { int e = (i < 4 ? 1 : 3) * (1 - (i & 2)); n += step(.99999, texelFetch(uDepth, clamp(p + ((i & 1) == 1 ? ivec2(e, 0) : ivec2(0, e)), ivec2(0), top), 0).r); } far = max(far, f * min(1., n * .6)); } }
    // cloth is strengthened by its own colour, not by that of a low golden sun on it: the light is taken out first, and only a part of it put back
    vec3 sun = uSunColor * .5 + uSkyColor * .5; sun /= max(lum(sun), 1e-4); c = mix(c, c / sun, men); float hue = max(c.r, max(c.g, c.b)); hue = men * (hue - min(c.r, min(c.g, c.b))) / max(hue, 1e-4);
    // the ground is printed hard enough to have lights and darks; the men are lifted to where a painter would put them, never the ground with them
    float l = log2(max(lum(c), 1e-4)), hard = 1. + (vAim.y - 1.) * (1. - far) * (1. - men * .6) * mix(.35, 1., smoothstep(60., 420., seen)); stops = mix(vShare.x, vShare.y, far) + (l - vAim.x) * (hard - 1.) * step(l, vAim.x + 2.) + vAim.z * men * smoothstep(40., 140., seen); stops -= .8 * smoothstep(60., 200., seen) * (1. - smoothstep(240., 480., seen)) * smoothstep(.3, .75, hue) * clamp(1. - vAim.z, 0., 1.);      // in full sun dark cloth keeps its depth: indigo, not lavender
    { float over = max(l + stops - uTone3.z, 0.); stops -= (1. - men) * .75 * over * over / (over + .35); }      // far sunlit stubble stays straw and does not burn out
    c = mix(vec3(lum(c)), c, 1. + men * (uTone3.y - 1. + .45 * smoothstep(60., 300., seen))); c = max(c, 0.) * mix(vec3(1.), sun, men * .4);
  } else { c *= uExposure; stops = vShare.y - uSky.y * (.5 - .5 * dot(normalize(to.xz + 1e-5), uSunH)) * smoothstep(.0, .12, to.y) + uSky.y * .3; deepen(c, stops, vShare.w); }
  // the foreground in the shadow of a cloud with broken edges, the sun on the fight, the ground between a little held back
  float shadow = 0.; if (!sky && uSky.z > .01) { float n = texture(uNoise, w.xz / (uNear.y * 2.2 + 30.)).r, n2 = texture(uNoise, w.zx / (uNear.y * .7 + 12.)).r, n3 = texture(uNoise, w.xz / (uNear.y * .19 + 5.)).r, edge = way * max(.2, 1. + (n - .5) * 2.1 + (n2 - .5) * 1.1 + (n3 - .5) * .35); shadow = 1. - smoothstep(mix(uNear.x, uNear.y, .25), uNear.y * 1.5, edge); shadow *= 1. - .6 * smoothstep(.54, .68, n * .6 + n2 * .3 + n3 * .1) * smoothstep(uNear.x * 1.1, uNear.y * .9, way); }
  float pool = 0.; for (int i = 0; i < 4; i++) { vec2 e = (w.xz - uPool[i].xy) / max(uPool[i].z, 1.); pool = max(pool, uPool[i].w * exp(-dot(e, e))); } if (sky) pool = 0.;
  float order = -uSky.z * shadow * (1. - .55 * men) + uNear.z * (pool * 1.2 - .45) * (1. - shadow) * (sky ? 0. : 1. - smoothstep(3000., 7000., d)); c = warm(c * exp2(stops), sky) * exp2(order); c *= mix(vec3(1.), vec3(.97, 1., .93), shadow * uLook);
  // smoke: one share of light of its own, so that no edge shows where it crosses the horizon. White with cool shadows in the photograph; the brightest keeps its billows
  vec3 s = v.rgb * uExposure * exp2(vShare.z - .2 - .2 * uLook); float l = lum(s) / max(v.a, .004), k = log2(max(l, 1e-4)) + 1.2; if (k > 0.) s *= exp2(1.15 * (1. - exp(-k / 1.15)) - k); l = lum(s); s = mix(s, l * mix(mix(vec3(.94, .99, 1.1), vec3(1.015, 1., .965), smoothstep(-1.4, .5, k)), vec3(1.05, 1., .9), uLook), mix(.72, .6, uLook) * smoothstep(-3.5, -1., k)); s = mix(warm(s, true), warm(s, false), .55) * exp2(order * .1);
  o = vec4(clamp(c * (1. - v.a) + s, 0., 60.), men * (1. - v.a) > .02 ? .5 + .5 * men : .45 * v.a); }`, { vertexShader: SHARE });

  // ---------- 3 gathered over the frames ----------
  const steady = mat('steady', `uniform sampler2D uLit, uOld; uniform mat4 uBack, uWas, uIs; uniform vec4 uJit; uniform float uKeep, uCap; in vec2 vUv; layout(location = 0) out vec4 o;
vec3 soft(vec3 c){ return c / (1. + lum(c)); } vec3 hard(vec3 c){ return c / max(1. - lum(c), 1e-3); }      // so that one bright glint does not outweigh its neighbours
vec4 old(vec2 q){ vec2 s = uView.xy, p = q * s, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, a = (c - 1.) / s, b = (c + w2 / w12) / s, e = (c + 2.) / s;
  vec4 r = textureLod(uOld, vec2(b.x, a.y), 0.) * w12.x * w0.y + textureLod(uOld, vec2(a.x, b.y), 0.) * w0.x * w12.y + textureLod(uOld, b, 0.) * w12.x * w12.y + textureLod(uOld, vec2(e.x, b.y), 0.) * w3.x * w12.y + textureLod(uOld, vec2(b.x, e.y), 0.) * w12.x * w3.y; float w = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y; return max(r / w, 0.); }
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), top = ivec2(uView.xy) - 1; vec3 sum = vec3(0.), m = vec3(0.), mm = vec3(0.); float ws = 0., z = 1., count = 0., moves = 0.; ivec2 zp = p;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
#ifdef FEW
    if (x != 0 && y != 0) continue;
#endif
    ivec2 q = clamp(p + ivec2(x, y), ivec2(0), top); float k = texelFetch(uDepth, q, 0).r; vec4 l = texelFetch(uLit, q, 0); vec3 c = ycc(soft(l.rgb)); vec2 e = vec2(x, y) - uJit.xy; float w = exp(-2.3 * dot(e, e)); sum += c * w; ws += w; m += c; mm += c * c; count++; moves = max(moves, l.a); if (k < z) z = k, zp = q; }
  vec3 now = sum / ws; if (uKeep < .5) { o = vec4(hard(rgb_(now)), 1. / 255.); return; } m /= count; vec3 dev = sqrt(max(mm / count - m * m, 0.));
  vec2 uv = (vec2(zp) + .5) / uView.xy; vec4 w = uBack * vec4(uv * 2. - 1., z * 2. - 1., 1.); w /= w.w; vec4 a = uIs * w, b = uWas * w; vec2 go = (b.xy / b.w - a.xy / a.w) * .5, q = vUv + go; if (b.w <= 0. || any(lessThan(q, vec2(0.))) || any(greaterThan(q, vec2(1.)))) { o = vec4(hard(rgb_(now)), 1. / 255.); return; }
  vec4 was = old(q); vec3 h = ycc(soft(was.rgb)), r = 1.15 * dev + .0015; vec3 off = h - m; float far = max(max(abs(off.x) / r.x, abs(off.y) / r.y), abs(off.z) / r.z); vec3 kept = far > 1. ? m + off / far : h;
  float px = length(go * uView.xy), cap = mix(30., uCap, smoothstep(.1, .5, moves)), n = min(was.a * 255., cap) * mix(1., .35, smoothstep(1.2, 4., far)) * mix(1., .7, clamp(px * .25, 0., 1.)), share = 1. / (n + 1.); share = max(share, mix(.035, .09, clamp(px, 0., 1.)));
  o = vec4(hard(rgb_(mix(kept, now, share))), min(n + 1., 30.) / 255.); }`, { defines: low ? { FEW: 1 } : {} });

  // ---------- 4 masses ----------
  const masses = mat('masses', `uniform sampler2D uPic, uGrid; uniform float uSlow; in vec2 vUv; layout(location = 0) out vec4 o; void main(){ vec2 e = .25 / vec2(textureSize(uGrid, 0)); float l = 0.; for (int i = 0; i < 16; i++) { vec2 k = (vec2(i & 3, i >> 2) - 1.5) * .5; l += log2(max(lum(textureLod(uPic, vUv + k * 2. * e, 0.).rgb), 1e-3)); } o = vec4(l / 16., 0., 0., uSlow); }`, { transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.ZeroFactor });

  // ---------- 5 the print ----------
  // painting: each point takes the mean of that quarter around it which is most of a piece. Broad forms come out calm and their edges drawn, where a plain blur would leave cotton wool
  const TAPS = low ? 2 : 3, print = mat('develop', DEVELOP + `uniform sampler2D uPic, uLit; uniform float uFocus; in vec2 vUv; layout(location = 0) out vec4 o;
void main(){ vec2 px = 1. / uView.xy; vec3 c = textureLod(uPic, vUv, 0.).rgb, a = textureLod(uPic, vUv + vec2(px.x, 0.), 0.).rgb, b = textureLod(uPic, vUv - vec2(px.x, 0.), 0.).rgb, d = textureLod(uPic, vUv + vec2(0., px.y), 0.).rgb, e = textureLod(uPic, vUv - vec2(0., px.y), 0.).rgb;
  // a touch of sharpness that never overshoots its neighbours
  float crisp = uTone2.w, lc = lum(c), lo = min(min(lum(a), lum(b)), min(lum(d), lum(e))), hi = max(max(lum(a), lum(b)), max(lum(d), lum(e))), mean = (lum(a) + lum(b) + lum(d) + lum(e)) * .25, want = clamp(lc + (lc - mean) * crisp * 2., min(lo, lc), max(hi, lc)); c *= want / max(lc, 1e-4);
  if (uLook > .01) { ivec2 p = ivec2(gl_FragCoord.xy); float k = texelFetch(uLit, p, 0).a, z = texelFetch(uDepth, p, 0).r, smoke = k < .5 ? k / .45 : 0., man = smoothstep(.5, .6, k), airy = z > .99999 ? .5 : max(smoke, .85 * smoothstep(1.3, 4., metres(z) / uFocus)), much = uLook * (1. - man) * max(airy * (1. - .35 * smoke), .35 * smoothstep(.0, .3, metres(z) / uFocus)), r = mix(1.6, 3.6, airy) * max(1., uView.y / 900.);
    if (much > .02) { vec3 sum = vec3(0.); float ws = 0.; for (int s = 0; s < 4; s++) { vec2 ux = s == 0 ? vec2(1., 0.) : s == 1 ? vec2(0., 1.) : s == 2 ? vec2(-1., 0.) : vec2(0., -1.), uy = vec2(-ux.y, ux.x); vec3 t = c; float l0 = log2(lc + .01), l1 = l0, l2 = l0 * l0; for (int i = 0; i < ${TAPS}; i++) { vec2 f = i == 0 ? vec2(1., .25) : i == 1 ? vec2(.25, 1.) : vec2(.6, .6); vec3 q = textureLod(uPic, vUv + (ux * f.x + uy * f.y) * r * px, 0.).rgb; float l = log2(lum(q) + .01); t += q; l1 += l; l2 += l * l; } t /= ${TAPS + 1}.; l1 /= ${TAPS + 1}.; float v = max(l2 / ${TAPS + 1}. - l1 * l1, 0.), w = 1. / (v * v * 4000. + .02); sum += t * w; ws += w; } c = mix(c, sum / ws, much); } }
  c = develop(c, vUv); float glass = 1.;
  if (uGlass.x > 0.) { float r = length((vUv - .5) * vec2(uView.x / uView.y, 1.)); glass = 1. - uGlass.x * smoothstep(.462, .482, r); c *= glass * (1. - uGlass.x * .35 * smoothstep(.3, .47, r)); }
  c = clamp(c, 0., 1.); c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); o = vec4(c + (hash1(gl_FragCoord.xy + fract(uWall) * 61.) - .5) / 255., 1.); }`);

  const last = new T.Vector3(); let A = null, B = null, C = null, M = null, E1 = null, E2 = null, still = 0, have = 0, fresh = 0, W = 0, HH = 0, focus = 0, near0 = 0, near1 = 0, wall = -1, clock = NaN; const vp = new T.Matrix4();
  const clear = () => { for (const q of [A, B, C, M, E1, E2]) q && q.dispose(); };
  const size = (w, h) => { if (w === W && h === HH) return; W = w; HH = h; clear(); const o = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, mip = { ...o, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }; A = new T.WebGLRenderTarget(w, h, o); B = new T.WebGLRenderTarget(w, h, o); C = new T.WebGLRenderTarget(w, h, { ...o, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); M = new T.WebGLRenderTarget(128, 64, mip); E1 = new T.WebGLRenderTarget(128, 64, mip); E2 = new T.WebGLRenderTarget(128, 64, mip); signs.mesh.material.uniforms.uTargets = { value: [A, B, C, M, E1, E2].map(q => q.texture) }; have = 0; };      // uTargets: no shader reads it; so field.stats() counts these too
  const pass = (m, to) => { plate.material = m; gl.setRenderTarget(to); gl.render(scene, flat); };
  const shape = new T.DataTexture(new Uint8Array(128 * 64 * 4), 128, 64); shape.needsUpdate = true; masses.uniforms.uGrid = { value: shape };
  const setTone = () => { const k = U.uLook.value, v = n => lerp(TONE.living[n], TONE.painting[n], k), sun = U.uSunDir.value, a = cos(cam.rotation.x), to = -sin(cam.rotation.y) * a * sun.x + sin(cam.rotation.x) * sun.y - cos(cam.rotation.y) * a * sun.z, l = hypot(sun.x, sun.z) || 1; t.uTone.value.set(v('key'), v('gain'), v('adapt'), v('contrast')); t.uTone2.value.set(v('body'), v('fine'), v('hold'), v('crisp')); t.uTone3.value.set(v('toe'), v('cloth') / v('hold'), v('key') + .75, 0);
    t.uSky.value.set(v('sky') + .3 * F.ease(.5, .97, to), v('side'), v('shade'), v('clear')); t.uMore.value.set(v('spread'), tan(cam.fov * Math.PI / 360) / tan(Math.PI / 8), v('men'), v('calm')); t.uNear.value.z = v('pool'); t.uSunH.value.set(sun.x / l, sun.z / l); };      // with the sun in it the sky may be dazzling
  // how far the ground is at a height of the picture (0 the lower edge, 1 the upper), straight ahead
  const reach = (y, most) => { const o = cam.position, a = cam.rotation.x + atan((y * 2 - 1) * tan(cam.fov * Math.PI / 360)), dx = -sin(cam.rotation.y) * cos(a), dz = -cos(cam.rotation.y) * cos(a), dy = sin(a); if (!field.land) return most; for (let s = 2, b = 0; s < most; b = s, s *= 1.1) if (field.land.height(o.x + dx * s, -(o.z + dz * s)) > o.y + dy * s) return (b + s) / 2; return most; };
  // the sun falls on the units that fight, the nearest to the middle of the view first
  const hot = /^(fire|melee|charge|present|gallop)$/, pools = (() => { const best = [0, 1, 2, 3].map(() => ({ v: 0, x: 0, y: 0, r: 0 })); return () => { for (const b of best) b.v = 0; const sx = -sin(cam.rotation.y), sz = -cos(cam.rotation.y), o = cam.position; for (const u of field.state.units) { if (!hot.test(u.act) || (u.form && u.form.kind === 'open')) continue; const dx = u.x - o.x, dz = -u.y - o.z, d = hypot(dx, dz), f = (dx * sx + dz * sz) / max(d, 1); if (f < .5) continue; const v = f * f * f / (1 + d / max(300, focus)) * (u.arm === 'guns' ? .5 : 1); let twin = false; for (const b of best) if (b.v && hypot(b.x - u.x, b.y + u.y) < b.r * .7) { twin = true; break; } if (twin) continue; let i = 0; while (i < 4 && best[i].v >= v) i++; if (i < 4) { const q = best.pop(); best.splice(i, 0, q); q.v = v; q.x = u.x; q.y = -u.y; q.r = 130 + d * .12; } } t.uPool.value.forEach((p, i) => { const b = best[i]; p.set(b.x, b.y, b.r, b.v ? 1 : 0); }); }; })();
  const key = e => { if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) && !(field.camera && (field.camera.keys === false || field.camera.hold))) signs.set(signs.on ? 0 : 1); }; addEventListener('keydown', key);
  const ask = typeof location !== 'undefined' && /[?&]signs=([\d.]+)/.exec(location.search); if (ask) signs.set(+ask[1]);
  const api = { TONE, smooth: true, signs: (v, at) => { if (v !== undefined) signs.set(v, at); return signs.value; }, autosigns: v => { if (v !== undefined) signs.auto = clamp(+v || 0); return signs.auto; }, tints: signs.TINT, get marked() { return marked; },
    fresh() { have = 0; },      // forget the gathered frames
    update() {}, draw(q) { const w = field.width, h = field.height; size(w, h);
      // the time of this frame; all that settles does so in the same time on every machine
      const dt = wall < 0 ? 0 : clamp(U.uWall.value - wall, 0, .25), settle = tau => 1 - exp(-dt / tau), runs = U.uTime.value !== clock; wall = U.uWall.value; clock = U.uTime.value; signs.update(dt);
      // this frame's view, as drawn (a fraction of a pixel aside) and as meant
      const P = cam.projectionMatrix, j = t.uJit.value, o = cam.position; vp.multiplyMatrices(P, cam.matrixWorldInverse); t.uBack.value.copy(vp).invert(); const e8 = P.elements[8], e9 = P.elements[9]; P.elements[8] = e8 - 2 * j.z / w; P.elements[9] = e9 + 2 * j.w / h; t.uIs.value.multiplyMatrices(P, cam.matrixWorldInverse); P.elements[8] = e8; P.elements[9] = e9;
      // what the general is looking at: the distance at the middle of the picture. And how far the nearest third of the visible ground goes
      const D = clamp(reach(.48, 2500), 8, 2500); if (have && hypot(o.x - last.x, o.y - last.y, o.z - last.z) > 40 + D * .2) have = 0; last.copy(o); if (!have) { t.uWas.value.copy(t.uIs.value); fresh = 0; }
      const sky = clamp(.5 - tan(cam.rotation.x) / (2 * tan(cam.fov * Math.PI / 360)), .15, 1), n0 = reach(0, 3000), n1 = max(n0 * 1.15, min(reach(sky * .4, 3000), D * 1.1)), k = focus && have ? settle(.25) : 1; focus = focus ? focus * Math.pow(D / focus, k) : D; near0 = near0 ? near0 * Math.pow(n0 / near0, k) : n0; near1 = near1 ? near1 * Math.pow(n1 / near1, k) : n1; t.uFocus.value = focus; t.uNear.value.x = near0; t.uNear.value.y = near1; setTone(); pools();
      const slow = !have ? 1 : max(settle(.25), fresh < 12 ? 1 / (fresh + 2) : 0); fresh++; t.uColour.value = q.colour; t.uVeil.value = q.veil; t.uKeep.value = have; t.uCap.value = runs ? 5 : 30; t.uOld.value = A.texture; t.uSlow.value = slow; t.uWere.value = E1.texture; pass(meter, E2); [E1, E2] = [E2, E1]; t.uMeter.value = E1.texture;
      pass(light, C); t.uLit.value = C.texture; if (api.smooth) { pass(steady, B); [A, B] = [B, A]; t.uPic.value = A.texture; } else t.uPic.value = C.texture; t.uWas.value.copy(t.uIs.value);
      pass(masses, M); t.uMass.value = M.texture; have = 1; const c = field.camera; t.uGlass.value.set(c && c.glassed || 0, 0, 0, 0); pass(print, null);
      // the next frame is drawn a little aside
      if (api.smooth) { const s = STEPS[still++ % 16]; cam.setViewOffset(w, h, s[0], s[1], w, h); j.set(-s[0], s[1], s[0], s[1]); } else { cam.clearViewOffset(); j.set(0, 0, 0, 0); } },
    dispose() { removeEventListener('keydown', key); field_.onBeforeRender = before; cam.clearViewOffset(); clear(); for (const m of [meter, light, steady, masses, print]) m.dispose(); shape.dispose(); g.dispose(); } };
  return api; });
})();
