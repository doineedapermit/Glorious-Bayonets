// Owner: sky-water-weather: the sky dome, the sun by hour and date, clouds and their shadows, the haze, the mist lying in the valleys, and every light uniform.
// The clear sky is worked out on the processor from the real make-up of the air (Rayleigh, haze, ozone, light scattered many times), so dawn, noon and dusk colour themselves.
// Clouds are marched through at half size into a picture of their own, steadied from frame to frame, and the dome lays them over the sky at full size.
(() => {
const F = FIELD, T = THREE, { clamp, lerp, ease } = F, { PI, exp, sqrt, max, min, abs, sin, cos, acos, asin, floor, hypot, pow } = Math;

// ---------- shared GLSL. Replaced while this file loads, before any material is made ----------
const plain = F.shared; F.shared = () => ({ ...plain(), uRain: { value: new T.Vector4(0, 0, 1, 1) }, uCloudGo: { value: new T.Vector4(0, 0, .5, 6) } });      // rain, snow, how far the sky is held back against the ground, 1 / the fill in the shadows; drift of the clouds x, z; threshold of the cover; sharpness
F.glsl.sky = `uniform vec4 uCloudGo, uRain;
// bright light held back as the eye and the painters hold it back: a soft ceiling, whiter as it nears
vec3 knee(vec3 c){ float m = max(c.r, max(c.g, c.b)) * uExposure, k = mix(.72, .62, uLook); if (m <= k) return c; float q = k + (m - k) / (1. + (m - k) * mix(1.15, 1.6, uLook)); return mix(c, vec3(dot(c, vec3(.3, .6, .1))), .62 * (1. - q / m)) * q / m; }
// the haze seen along a direction, away from and towards the sun
vec3 airGlow(vec3 v){ float s = max(dot(v, uSunDir), 0.); return knee(mix(uAirColor, uAirSun, .3 * s * s + .7 * pow(s, 9.))); }
// clear sky in a direction, quick version for reflections on metal and wet things (the dome and the water have a finer one)
vec3 skyColour(vec3 d){ float h = max(d.y, 0.); return mix(airGlow(d), uSkyColor * .8, 1. - exp(-h * 4.)); }
`;
F.glsl.clouds = `// where clouds stand over a point of the plain: below 0 none, 1 a full one
float cloudField(vec2 xz){ vec2 q = (xz - uCloudGo.xy) / 13700.; return ((textureLod(uNoise, q, 0.).r * .68 + textureLod(uNoise, mat2(.8, .6, -.6, .8) * q * 3.37 + .31, 0.).r * .32) + (textureLod(uNoise, q * .29 + .7, 0.).r - .5) * mix(.16, .42, uLook) - uCloudGo.z) * uCloudGo.w; }
// how much sun the clouds and the mist let through at a world point, 0..1
float cloudShade(vec3 p){ float e = max(uSunDir.y, .08), f = cloudField(p.xz + uSunDir.xz / e * (uCloud.y - p.y)), c = mix(1., mix(.09, .2, uLook), smoothstep(.02, .55, f)) * (1. - .97 * smoothstep(.76, .95, uCloud.x));
  return uMist.x > 0. ? c * exp(-uMist.x * max(uMist.y - p.y, 0.) / max(e, .15) * .45) : c; }
`;
F.glsl.air = `// mist between the eye and a point, as an optical depth: dense below uMist.y, thinning above it over uMist.z metres, its top in slow waves
float mistDepth(vec3 p){ vec3 v = p - uEye; float d = length(v), k = max(uMist.z, 1.), w = (texture(uNoise, p.xz / 1900. - uCloudGo.xy * 3e-5).r - .5) * 2.2 * k * (1. - exp(-d / 300.)), a = uEye.y - uMist.y, b = p.y - uMist.y - w;
  float ma = exp(-max(a, 0.) / k), mb = exp(-max(b, 0.) / k), t = abs(a - b) < 1. ? ma : (max(-min(a, b), 0.) - max(-max(a, b), 0.) + k * abs(ma - mb)) / abs(a - b); return min(t, 1.) * uMist.x * d; }
vec3 mistColour(vec3 v){ float s = max(dot(v, uSunDir), 0.), deep = exp(-uMist.x * max(uMist.y - uEye.y, 0.) * .5); return knee(uSkyColor * uRain.w * mix(.55, .84, deep) + uSunColor * uRain.z * mix(.35, 1., deep) * smoothstep(-.02, .2, uSunDir.y) * (1. - .85 * smoothstep(.76, .95, uCloud.x)) * (.13 + .1 * s * s + .32 * pow(s, 12.))); }
// mist as it looks from here: a far bank seen from above it has the haze of the day before it
vec3 mistSeen(vec3 v, float d){ float up = clamp((uEye.y - uMist.y) / uMist.z, 0., 1.); vec3 e = exp(-uAir * mix(min(d, 1. / uMist.x), d, up)); return mistColour(v) * e + airGlow(v) * (1. - e); }
// the air between the eye and a point: haze by distance, and the mist
vec3 air(vec3 c, vec3 p){ vec3 v = p - uEye; float d = length(v); v /= max(d, .01); float hot = max(c.r, max(c.g, c.b)) * uExposure; if (hot > 1.1) c *= mix(1., (1.1 + (hot - 1.1) / (1. + (hot - 1.1) * 1.6)) / hot, smoothstep(300., 2500., d)); vec3 t = exp(-uAir * d); c = c * t + airGlow(v) * (1. - t); if (uMist.x > 0.) { float m = exp(-mistDepth(p)); c = c * m + mistSeen(v, d * .85) * (1. - m); } return c; }
`;

// ---------- the air, in kilometres ----------
const RE = 6360, TOP = 100, RAY = [.0058, .0135, .0331], OZ = [.00065, .00188, .000085], S0 = [3.5, 3.55, 3.68], AZ = 32, EL = 26;
const hazeAt = h => .018 * exp(h * 2.75);                     // loss by haze per km at the ground: 0 a washed clear day, 1 a thick summer's afternoon (one sees some 12 km)
// both are generators, so that a slow change of sun or haze can be worked out a little in each frame
const whole = g => { let v; do v = g.next(); while (!v.done); return v.value; };
const atmosphere = function* (mie) {
  const HM = 1.15, dens = h => [exp(-h / 8), exp(-h / HM), max(0, 1 - abs(h - 25) / 15)];
  const edge = (r, mu, R) => { const b = r * mu, q = b * b - r * r + R * R; return q < 0 ? -1 : -b + sqrt(q); }, hits = (r, mu) => mu < 0 && r * r * (1 - mu * mu) < RE * RE;
  const depth = (h, mu, n) => { const r = RE + h, L = edge(r, mu, RE + TOP); let a = 0, b = 0, c = 0, was = 0; for (let i = 1; i <= n; i++) { const t = L * (i / n) ** 2, m = (t + was) / 2, d = dens(max(0, sqrt(r * r + m * m + 2 * r * m * mu) - RE)), s = t - was; a += d[0] * s; b += d[1] * s; c += d[2] * s; was = t; } return [a, b, c]; };
  const through = ([a, b, c]) => RAY.map((k, i) => exp(-(k * a + mie * 1.1 * b + OZ[i] * c)));
  // sunlight left at a height for a sun at mu: a table
  const NH = 20, NM = 80, tab = new Float32Array(NH * NM * 3); for (let i = 0; i < NH; i++) { yield; const h = TOP * .6 * (i / (NH - 1)) ** 2; for (let j = 0; j < NM; j++) { const mu = -.2 + 1.2 * (j / (NM - 1)) ** 1.5; tab.set(hits(RE + h, mu) ? [0, 0, 0] : through(depth(h, mu, 18)), (i * NM + j) * 3); } }
  const sunAt = (h, mu, o) => { const x = min(NH - 1.001, sqrt(h / (TOP * .6)) * (NH - 1)), y = min(NM - 1.001, pow(max(0, (mu + .2) / 1.2), 1 / 1.5) * (NM - 1)), i = x | 0, j = y | 0, a = x - i, b = y - j, p = (i * NM + j) * 3; for (let c = 0; c < 3; c++) o[c] = lerp(lerp(tab[p + c], tab[p + 3 + c], b), lerp(tab[p + NM * 3 + c], tab[p + NM * 3 + 3 + c], b), a); return o; };
  // light that has been scattered more than once: the same from all sides, by height and sun
  const MH = 8, MM = 14, many = new Float32Array(MH * MM * 3), o = [0, 0, 0]; for (let i = 0; i < MH; i++) for (let j = 0; j < MM; j++) { yield; const h = .01 + 40 * (i / (MH - 1)) ** 2, mu = -.25 + 1.25 * j / (MM - 1), sh = sqrt(max(0, 1 - mu * mu)), L = [0, 0, 0], K = [0, 0, 0];
    for (let u = 0; u < 8; u++) for (let w = 0; w < 4; w++) { const m = -1 + (u + .5) / 4, f = (w + .5) / 4 * PI, r = RE + h, c = m * mu + sqrt(1 - m * m) * sh * cos(f), g = hits(r, m), D = g ? -r * m - sqrt(r * r * m * m - r * r + RE * RE) : edge(r, m, RE + TOP), tr = [1, 1, 1]; let was = 0;
      for (let s = 1; s <= 10; s++) { const t = D * (s / 10) ** 2, q = (t + was) / 2, dt = t - was, rr = sqrt(r * r + q * q + 2 * r * q * m), d = dens(max(0, rr - RE)); was = t; sunAt(max(0, rr - RE), (r * mu + q * c) / rr, o); for (let k = 0; k < 3; k++) { const sc = RAY[k] * d[0] + mie * d[1], e = exp(-(sc + mie * .1 * d[1] + OZ[k] * d[2]) * dt); L[k] += tr[k] * (1 - e) * o[k] / (4 * PI) / 32; K[k] += tr[k] * (1 - e) / 32; tr[k] *= e; } }
      if (g) { sunAt(0, mu, o); for (let k = 0; k < 3; k++) L[k] += tr[k] * o[k] * max(0, mu) * .18 / PI / 32; } }
    for (let k = 0; k < 3; k++) many[(i * MM + j) * 3 + k] = L[k] / (1 - min(.95, K[k])); }
  const manyAt = (h, mu, k) => { const x = min(MH - 1.001, sqrt(h / 40) * (MH - 1)), y = clamp((mu + .25) / 1.25 * (MM - 1), 0, MM - 1.001), i = x | 0, j = y | 0, a = x - i, b = y - j, p = (i * MM + j) * 3 + k; return lerp(lerp(many[p], many[p + 3], b), lerp(many[p + MM * 3], many[p + MM * 3 + 3], b), a); };
  // the whole dome for one height of the sun: first half scattered by the air itself, second half by haze (its glow round the sun is put on in the shader)
  const dome = function* (el) { const d = new Float32Array(AZ * EL * 2 * 4), mu = sin(el), sh = cos(el), h0 = .2, r = RE + h0; for (let j = 0; j < EL; j++) { yield; const e = PI / 2 * (j / (EL - 1)) ** 2, m = sin(e), L = edge(r, m, RE + TOP);
      for (let i = 0; i < AZ; i++) { const c = m * mu + cos(e) * sh * cos(i / (AZ - 1) * PI), ph = 3 / (16 * PI) * (1 + c * c), tr = [1, 1, 1], A = [0, 0, 0], B = [0, 0, 0]; let was = 0;
        for (let s = 1; s <= 22; s++) { const t = L * (s / 22) ** 2, q = (t + was) / 2, dt = t - was, rr = sqrt(r * r + q * q + 2 * r * q * m), hh = max(0, rr - RE), ds = dens(hh), ms = (r * mu + q * c) / rr; was = t; sunAt(hh, ms, o); for (let k = 0; k < 3; k++) { const ra = RAY[k] * ds[0], mi = mie * ds[1], x = ra + mi * 1.1 + OZ[k] * ds[2], v = (1 - exp(-x * dt)) / max(x, 1e-9) * tr[k] * S0[k] * PI; A[k] += v * (ra * ph * o[k] + (ra + mi) * manyAt(hh, ms, k)); B[k] += v * mi * o[k]; tr[k] *= exp(-x * dt); } }
        d.set(A, (j * AZ + i) * 4); d.set(B, ((j + EL) * AZ + i) * 4); } }
    // near sunset the air lowest down goes dark in this sum, which counts too little of the light thrown about in it: the band over the horizon is filled from a little higher up
    const low = 1 - ease(.02, .22, el); if (low > 0) for (const q of [0, EL]) for (let j = 0; j < 7; j++) for (let i = 0; i < AZ * 4; i++) { const a = ((q + j) * AZ) * 4 + i, v = d[a], w = d[((q + 7) * AZ) * 4 + i] * (.86 + .02 * j); if (w > v) d[a] = v + (w - v) * low; }
    const sun = through(depth(.2, max(mu, .002), 40)).map((v, k) => v * S0[k] * ease(-.012, .012, mu)); return { d, sun, el }; };
  return { dome };
};
const glow = c => { const hg = g => (1 - g * g) / pow(1 + g * g - 2 * g * c, 1.5) / (4 * PI); return .88 * hg(.72) + .12 * hg(.94); };
const look = (A, az, j) => { const i = Math.round(az / PI * (AZ - 1)), e = PI / 2 * (j / (EL - 1)) ** 2, g = glow(sin(e) * sin(A.el) + cos(e) * cos(A.el) * cos(az)), p = (j * AZ + i) * 4, q = ((j + EL) * AZ + i) * 4; return [0, 1, 2].map(k => A.d[p + k] + A.d[q + k] * g); };
// what the rest of the field needs from the dome: mean light from above, haze away from and towards the sun
const gist = A => { const S = [0, 0, 0]; let W = 0; for (let j = 0; j < EL; j++) { const e = PI / 2 * (j / (EL - 1)) ** 2, w = sin(e) * cos(e) * (j + .01); for (let i = 0; i < AZ; i += 2) { const L = look(A, i / (AZ - 1) * PI, j); W += w; for (let k = 0; k < 3; k++) S[k] += L[k] * w; } } A.sky = S.map(v => v / W);
  const side = look(A, PI * .62, 1), to = look(A, 0, 1), s = max(0, cos(A.el)), w = .3 * s * s + .7 * pow(s, 9); A.away = side; A.to = side.map((v, k) => v + (to[k] - v) / max(w, .3)); return A; };

// ---------- clouds ----------
// a tiling block of noise: r billows (Perlin broken by cells), g small cells, b smaller, a smooth
const block = N => { const d = new Uint8Array(N * N * N * 4), cells = (n, seed) => { const r = F.random(seed), p = Float32Array.from({ length: n * n * n * 3 }, r); return (x, y, z) => { x *= n; y *= n; z *= n; const X = floor(x), Y = floor(y), Z = floor(z); let m = 9; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = (((Z + k + n) % n) * n * n + ((Y + j + n) % n) * n + (X + i + n) % n) * 3, a = X + i + p[q] - x, b = Y + j + p[q + 1] - y, c = Z + k + p[q + 2] - z, e = a * a + b * b + c * c; if (e < m) m = e; } return 1 - min(1, sqrt(m)); }; },
  soft = (n, seed) => { const r = F.random(seed), g = Float32Array.from({ length: n * n * n }, r), s = t => t * t * (3 - 2 * t); return (x, y, z) => { x *= n; y *= n; z *= n; const X = floor(x), Y = floor(y), Z = floor(z), a = s(x - X), b = s(y - Y), c = s(z - Z), q = (i, j, k) => g[((Z + k) % n) * n * n + ((Y + j) % n) * n + (X + i) % n]; return lerp(lerp(lerp(q(0, 0, 0), q(1, 0, 0), a), lerp(q(0, 1, 0), q(1, 1, 0), a), b), lerp(lerp(q(0, 0, 1), q(1, 0, 1), a), lerp(q(0, 1, 1), q(1, 1, 1), a), b), c); }; };
  const c1 = cells(4, 3), c2 = cells(8, 5), c3 = cells(15, 7), s1 = soft(4, 9), s2 = soft(8, 11), s3 = soft(16, 13); for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { const a = x / N, b = y / N, c = z / N, A = c1(a, b, c), B = c2(a, b, c), C = c3(a, b, c), S = s1(a, b, c) * .55 + s2(a, b, c) * .3 + s3(a, b, c) * .15; d[i] = clamp(A * .5 + B * .3 + S * .55 - .2) * 255; d[i + 1] = B * 255; d[i + 2] = C * 255; d[i + 3] = S * 255; }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };

const RAYS = 'uniform mat3 uRay; out vec2 vP; in vec3 position; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 1., 1.); }';
// the fine sky: table in, colour out. Used by dome, clouds and water. Needs uDome (the table)
const FINE = `uniform sampler2D uDome;
float hg(float c, float g){ return (1. - g * g) / pow(1. + g * g - 2. * g * c, 1.5) * .0795775; }
vec3 clearSky(vec3 d){ vec3 u = uSunDir; float e = asin(clamp(d.y, 0., 1.)), a = acos(clamp(dot(normalize(d.xz + 1e-6), normalize(u.xz + 1e-6)), -1., 1.)) / 3.14159265, c = dot(d, u);
  vec2 q = vec2((.5 + a * ${AZ - 1}.) / ${AZ}., (.5 + sqrt(e / 1.5707963) * ${EL - 1}.) / ${2 * EL}.); vec3 r = texture(uDome, q).rgb + texture(uDome, q + vec2(0, .5)).rgb * (.88 * hg(c, .72) + .12 * hg(c, .94));
  // the painters' sky: blue held back to slate and milk, a cream band over the horizon
  float l = dot(r, vec3(.25, .6, .15)); r = max(mix(vec3(l), r, 1.14), 0.); float h = smoothstep(.02, .55, d.y); vec3 w = mix(vec3(1.12, 1.03, .82), vec3(.7, .98, 1.26), h) * l * mix(1.02, .86, h); r = mix(r, w, .6 * uLook); 
  return knee(r); }
vec2 foldDir(vec3 d){ d.y = max(d.y, 0.); d /= abs(d.x) + d.y + abs(d.z); return vec2(d.x + d.z, d.x - d.z) * .5 + .5; }
`;
// the whole sky, clouds and mist included, as a mirror lying at p sees it in direction d
const MIRROR = FINE + `uniform sampler2D uFolded;
vec3 skySeen(vec3 p, vec3 d){ d.y = abs(d.y); d = normalize(d + vec3(0., .004, 0.)); vec3 c = mix(clearSky(d), airGlow(d), smoothstep(.7, .97, uCloud.x)); vec4 k = texture(uFolded, foldDir(d)); c = c * (1. - k.a) + k.rgb; if (uMist.x > 0.) { float m = exp(-uMist.x * (max(uMist.y - p.y, 0.) + uMist.z * .5) / max(d.y, .02)); c = mix(mistColour(d), c, m); } return c; }
`;
const MARCH = `precision highp sampler3D; uniform sampler3D uBlock; uniform vec4 uMarch; uniform vec3 uCloudSun, uCloudSky;
float bulk(vec3 p, float h, bool fine){ vec3 w = vec3(p.x - uCloudGo.x, p.y * 1.15, p.z - uCloudGo.y); vec4 a = textureLod(uBlock, w / 3300., 0.); float flat_ = uCloud.w, f = cloudField(p.xz + vec2(a.a - .5, sin(a.a * 11.) * .22) * (600. + 900. * h) * (1. - flat_)) ; f += (a.r - .5) * mix(mix(.35, 1.5, smoothstep(-.55, .35, f)), .6, flat_) - .1 * (1. - flat_); if (f <= 0.) return 0.;
  float top = mix(clamp(.12 + f * .62, 0., 1.), .5 + .5 * a.a + .2 * min(f, 1.), flat_), d = min(f * 1.4, 1.) * smoothstep(0., mix(.07, .22, flat_), h - (1. - a.r) * .1 * (1. - .4 * flat_)) * (1. - smoothstep(top * .35, top, h)); if (d <= 0.) return 0.;
  vec4 m = textureLod(uBlock, w / 1270. + .37, 0.); float e = 1. - (m.r * .65 + m.g * .35); if (fine) { vec4 b = textureLod(uBlock, w / 390. + vec3(uTime * .0008, -uTime * .0014, 0.), 0.); e = mix(e, 1. - (b.r * .5 + b.g * .3 + b.b * .2), .54); e += (.45 - textureLod(uBlock, w / 205. - vec3(0., uTime * .002, 0.), 0.).b) * .3 * mix(1., .4, uLook) * (1. - flat_); } e = mix(e, .8 - e, clamp((.1 - h) * 6., 0., .5));
  return clamp((d - e * mix(1.02, .8, uLook) * mix(1., .55, flat_)) * mix(mix(5.5, 3.4, uLook), 2.6, flat_) + .1, 0., 1.) * step(.001, d); }
// light and cover of the clouds along a ray from the eye (premultiplied), with the air before them
vec4 march(vec3 d, float jitter){ if (d.y < -.004 || uCloud.x <= 0.) return vec4(0.); float y = max(d.y, .0), R = 6.36e6, H0 = max(uCloud.y - uEye.y, 50.), H1 = H0 + uCloud.z, b = R * y, t0 = -b + sqrt(b * b + 2. * R * H0 + H0 * H0), t1 = -b + sqrt(b * b + 2. * R * H1 + H1 * H1);
  // long strides through empty air; on meeting a cloud one stride back, then on in short ones
  if (t0 > 70000.) return vec4(0.); float len = min(t1 - t0, 14000.), big = len / uMarch.w, dt = big * .25, t = t0 + big * jitter, c = dot(d, uSunDir), T = 1., where = 0., sum = 0., miss = 0.; bool in_ = false; vec3 L = vec3(0.); float s = uCloud.z * (uMarch.y < 3. ? .13 : .05);
  vec3 ph = vec3(mix(min(hg(c, .7), .42), hg(c, -.18), .35), mix(hg(c, .4), hg(c, -.1), .4), .0795775) * 3.14159;
  for (float i = 0.; i < uMarch.x && T > .015 && t < t0 + len; i++) { vec3 p = uEye + d * t; float h = (p.y + t * t * (1. - y * y) / (2. * R) - uCloud.y) / uCloud.z, q = h < 0. || h > 1. ? 0. : bulk(p, h, in_);
    if (!in_) { if (q > 0.) { in_ = true; miss = 0.; t += dt * (jitter - 1.) - big * .75; } else t += big; continue; }
    if (q <= .003) { if (++miss > 5.) in_ = false; t += dt; continue; } miss = 0.;
    float o = 0., l = s * (.5 + .6 * jitter), at = 0.; for (float j = 0.; j < uMarch.y; j++) { at += l; vec3 g = p + uSunDir * at; float k = h + uSunDir.y * at / uCloud.z; if (k > 1.) break; o += bulk(g, k, j < 1.) * l; l *= 1.9; } o *= .034;
    vec2 w_ = p.xz - uCloudGo.xy; vec3 e = exp(-o * vec3(1., .32, .09)); float a = 1. - exp(-q * .034 * dt), up = .35 + .65 * smoothstep(0., .9, h); if (uMarch.y > 3.) up *= mix(1.12, .62, min(1., bulk(p + vec3(0., uCloud.z * .07, 0.), h + .07, true) + .5 * bulk(p + vec3(0., uCloud.z * .16, 0.), h + .16, false)));
    vec3 lit = uCloudSun * (dot(e * ph, vec3(1.15, .95, .75)) + .1 * e.z) * mix(.72, 1., 1. - exp(-o * 2. - q * 2.)) + uCloudSky * up * mix(1., .72, min(q, 1.)) + uGroundColor * .55 * (1. - h); if (uCloud.w > 0.) lit *= mix(1., mix(.5, .34, uLook) + mix(.8, .95, uLook) * smoothstep(.3, .72, texture(uNoise, w_ / 9100.).r * .6 + texture(uNoise, w_ / 2900. + .4).r * .4), uCloud.w);
    L += lit * a * T; where += t * a * T; sum += a * T; T *= 1. - a; t += dt; }
  if (sum < .002) return vec4(0.); where /= sum; float hh = uCloud.y - uEye.y, k = where * 1150. / max(hh, 1.) * (1. - exp(-hh / 1150.)); vec3 v = exp(-uAir * k * .8); L = L * v + mix(clearSky(d), airGlow(d), smoothstep(.55, .95, uCloud.x)) * (1. - v) * sum; float fade = 1. - smoothstep(38000., 68000., where); return vec4(L, sum) * fade; }
`;
const full = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g; };

F.module('sky', async (field, own) => { const U = field.U, G = F.glsl, lv = field.level, low = lv.name === 'low', { gl } = field, tri = full(), quad = new T.Mesh(tri), stage = new T.Scene(), still = new T.OrthographicCamera(); quad.frustumCulled = false; stage.add(quad);
  const noise3 = block(low ? 40 : 64), half = new Uint16Array(AZ * EL * 2 * 4), table = new T.DataTexture(half, AZ, EL * 2, T.RGBAFormat, T.HalfFloatType); table.minFilter = table.magFilter = T.LinearFilter; table.wrapS = table.wrapT = T.ClampToEdgeWrapping;
  // how much of the cloud field lies above a given value: so cloud .4 really covers four tenths
  const ranks = (() => { const d = U.uNoise.value.image.data, N = 256, a = [], s = (u, v) => d[((v * N & 255) * N + (u * N & 255)) * 4] / 255; for (let j = 0; j < 90; j++) for (let i = 0; i < 90; i++) { const u = i * .173, v = j * .131, x = (.8 * u - .6 * v) * 3.37 + .31, y = (.6 * u + .8 * v) * 3.37 + .31; a.push(s(u + 64, v + 64) * .68 + s(x + 512, y + 512) * .32); } return a.sort((p, q) => p - q); })();
  const mine = { uDome: { value: table }, uBlock: { value: noise3 }, uRay: { value: new T.Matrix3() }, uMarch: { value: new T.Vector4(...(low ? [26, 2, 0, 10] : lv.name === 'medium' ? [44, 4, 0, 16] : [64, 5, 0, 22])) }, uCloudSun: { value: new T.Vector3() }, uCloudSky: { value: new T.Vector3() }, uWas: { value: null }, uWasRay: { value: new T.Matrix3() }, uKeep: { value: 0 }, uFold: { value: 0 }, uClouds: { value: null }, uHome: { value: new T.Vector4(1, 1, 1, 0) } }, all = { ...U, ...mine };
  const raw = (name, frag, o = {}) => new T.RawShaderMaterial({ name: 'field-' + name, glslVersion: T.GLSL3, uniforms: all, vertexShader: RAYS, fragmentShader: frag, depthTest: false, depthWrite: false, ...o });
  const cloudMat = raw('clouds', G.head + G.sky + G.clouds + FINE + MARCH + `uniform mat3 uRay, uWasRay; uniform sampler2D uWas; uniform float uKeep, uFold; in vec2 vP; layout(location = 0) out vec4 o;
void main(){ vec3 d; if (uFold > .5) { vec2 p = vec2(vP.x + vP.y, vP.x - vP.y) * .5; d = normalize(vec3(p.x, 1. - abs(p.x) - abs(p.y), p.y)); d.y = max(d.y, .01); } else d = normalize(uRay * vec3(vP, 1.)); if (d.y < -.03) { o = vec4(0.); return; }
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))) + uMarch.z * .6180340); o = march(d, j); if (uKeep > 0.) { vec3 q = inverse(uWasRay) * d; vec2 uv = q.xy / q.z; if (q.z > 0. && max(abs(uv.x), abs(uv.y)) < 1.) o = mix(o, texture(uWas, uv * .5 + .5), uKeep); } }`);
  const domeMat = raw('sky', G.head + G.sky + G.clouds + G.air + FINE + `uniform mat3 uRay; uniform vec4 uHome; uniform sampler2D uClouds; in vec2 vP; layout(location = 0) out vec4 o;
// thin ice cloud far above: drawn-out threads, seen only where the sky is open
float mares(vec2 q){ vec2 w = vec2(texture(uNoise, q * .13).r, texture(uNoise, q * .11 + .5).r) - .5; q = mat2(.9, .44, -.44, .9) * q + w * .5; float a = texture(uNoise, q * vec2(.07, .3)).r, b = texture(uNoise, q * vec2(.16, 1.5) + w * .2).r, e = texture(uNoise, q * vec2(.3, 2.3) + w * .4).r, c = texture(uNoise, q * .09 + .2).r; return smoothstep(.48, 1.05, a * .55 + b * .26 + e * .1 + (c - .5) * .9 + .09); }
void main(){ vec3 d = normalize(uRay * vec3(vP, 1.)), c = mix(clearSky(d), airGlow(d), smoothstep(.7, .97, uCloud.x)) * (1. - .45 * smoothstep(.72, .92, uCloud.x) * smoothstep(.04, .2, d.y)); vec2 px = .45 / vec2(textureSize(uClouds, 0)), uv = vP * .5 + .5; vec4 k = (texture(uClouds, uv + px) + texture(uClouds, uv - px) + texture(uClouds, uv + vec2(px.x, -px.y)) + texture(uClouds, uv + vec2(-px.x, px.y))) * .25;
  if (d.y > .012) { vec2 q = d.xz / (d.y + .06) * .62 - uCloudGo.xy * 1.6e-5; float m = mares(q) * smoothstep(.012, .2, d.y) * mix(.5, .3, uLook) * (1. - uCloud.w); float s = max(dot(d, uSunDir), 0.); c = mix(c, (uSunColor * (.34 + .5 * pow(s, 10.)) + uSkyColor * uRain.w * .45) * uRain.z, m); }
  if (uRain.x > .01 && d.y > -.02) { float a = atan(d.z, d.x), lean = (uWind.x * -d.z + uWind.y * d.x) * .03, u = a * 5. + d.y * lean * 5. + uTime * .0006, f = texture(uNoise, vec2(u * .25, .3 + uTime * .0001)).r * .65 + texture(uNoise, vec2(u * 2.3, d.y * .35)).g * .22 + texture(uNoise, vec2(u * 9., d.y * .5)).b * .13; float q = smoothstep(.72 - uRain.x * .45, .98 - uRain.x * .3, f) * (1. - smoothstep(.06, .34, d.y)) * (.35 + .45 * uRain.x); c = mix(c, mix(uAirColor, uSkyColor * uRain.w * uRain.z, .5) * mix(.62, .9, smoothstep(0., .9, f)), q * (1. - k.a * .3)); k *= 1. - q * .5; }
  float s = dot(d, uSunDir); vec3 disc = uSunColor / max(max(uSunColor.r, uSunColor.g), .001) * min(14000. * max(uSunColor.r, 0.), 4000.) * smoothstep(.999984, .999993, s); vec3 ring = uSunColor * (.5 * smoothstep(.9994, 1., s) * smoothstep(.9994, 1., s) + .16 * pow(max(s, 0.), 700.)) * (1. - .8 * uCloud.w);
  float mist = uMist.x > 0. ? exp(-mistDepth(uEye + d * 20000.)) : 1.; c = mix(mistSeen(d, 9000.), knee(c * (1. - k.a) + k.rgb), mist); vec3 g = (mix(disc, vec3(max(disc.r, max(disc.g, disc.b))), .45) + ring) * mist * pow(1. - k.a, 3.); c += g * min(1., mix(4., 18., smoothstep(.03, .2, uSunDir.y)) / max(max(g.r, g.g), .001));
  // the picture gives the sky more light and another tint than the land; over the horizon, where sky and far land are one air, and under a grey lid that is taken back
  float low = 1. - smoothstep(0., .11, d.y); c *= exp2(-uHome.a * low) * mix(vec3(1.), uHome.rgb, max(low, smoothstep(.72, .95, uCloud.x)));
  // the painters' sky: light gathered over the horizon, slate above, deepest away from the sun
  float lid = smoothstep(.6, .95, uCloud.x); c *= mix(1., mix(1.1, mix(.84, .7, lid), smoothstep(.02, .6, d.y)) * mix(1., mix(.86, 1.06, smoothstep(-.8, .7, s)), smoothstep(.05, .5, d.y)), uLook); o = vec4(c, 1.); }`, { depthTest: true, depthFunc: T.LessEqualDepth });
  const dome = new T.Mesh(tri, domeMat); dome.frustumCulled = false; dome.renderOrder = 100; own.add(dome);
  // the torn upper side of the mist: lumps and wisps about its top, lit from the sun's side
  const mistMat = raw('mist', G.head + G.sky + G.clouds + G.air + G.veil + `precision highp sampler3D; uniform sampler3D uBlock; uniform mat3 uRay; uniform vec4 uMarch; in vec2 vP; layout(location = 0) out vec4 o;
float wisp(vec3 p, float soft){ vec3 w = vec3(p.x - uCloudGo.x * .6, p.y * 2.2, p.z - uCloudGo.y * .6); float h = (p.y - uMist.y) / uMist.z, n = textureLod(uBlock, w / 1700., 0.).a * .6 + mix(.27, textureLod(uBlock, w / 430. + uWall * .0012, 0.).r * .55, soft); return smoothstep(.5 + h * .22, .78 + h * .22, n) * (1. - smoothstep(.6, 1.7, h)); }
void main(){ vec3 r = uRay * vec3(vP, 1.); float l = length(r); vec3 v = r / l; float D = min(sceneMetres() * l, 7000.), lo = uMist.y - uMist.z * .9, hi = uMist.y + uMist.z * 1.7, a = (lo - uEye.y) / v.y, b = (hi - uEye.y) / v.y; if (abs(v.y) < 1e-4) { a = -1e5; b = 1e5; } float t0 = max(min(a, b), 1.), t1 = min(max(a, b), D); if (uEye.y > hi && v.y > 0. || t1 <= t0) discard;
  const float N = ${low ? 7 : 14}.; float dt = (t1 - t0) / N, soft = 1. / (1. + dt * dt / 9000.), t = t0 + dt * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), T = 1.; vec3 L = vec3(0.), m = mistColour(v); for (float i = 0.; i < N; i++, t += dt) { vec3 p = uEye + v * t; float q = wisp(p, soft) * smoothstep(0., 60., t) * (1. - smoothstep(1200., 3200., t)); if (q < .01) continue; float k = 1. - exp(-q * uMist.x * 1.3 * min(dt, 260.)), s = clamp((q - wisp(p + uSunDir * 30., soft)) * 1.4 + .5, 0., 1.); vec3 e = exp(-uAir * t); L += ((m * .72 + uSunColor * .22 * s) * e + airGlow(v) * (1. - e)) * k * T; T *= 1. - k; }
  o = clamp(vec4(L, 1. - T), 0., 8.); }`, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }), mist = new T.Mesh(tri, mistMat); mist.renderOrder = -50; own.veil(mist); mist.visible = false;

  const target = (w, h) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); let here = null, there = null; const fold = target(low ? 128 : 256, low ? 128 : 256); mine.uFold.value = 0;
  const pass = (to, folded, keep) => { mine.uFold.value = folded ? 1 : 0; mine.uKeep.value = keep; quad.material = cloudMat; gl.setRenderTarget(to); gl.render(stage, still); mine.uMarch.value.z = (mine.uMarch.value.z + 1) % 64; };
  let airs = {}, key = '', A = null, B = null, cur = null, count = 0, last = { go: [0, 0], sig: '', fold: -1e9 }, drift = null, uploaded = '', hold = 1; const was = new T.Matrix3(), sunP = new T.Vector3();
  const work = function* (h, el, elP) { const k = Math.round(h * 20); if (!airs[k]) { const a = yield* atmosphere(hazeAt(k / 20)); if (Object.keys(airs).length > 6) airs = {}; airs[k] = a; } const A = gist(yield* airs[k].dome(el)); yield; return [A, abs(elP - el) < .004 ? A : gist(yield* airs[k].dome(elP))]; }; let job = null, old = [9, 9];
  const low_ = el => el < .42 ? el : .42 + (el - .42) * .36;        // painters keep the sun low: above 24 degrees it climbs slowly
  const V3 = (u, a) => u.value.set(a[0], a[1], a[2]), lum = a => a[0] * .25 + a[1] * .6 + a[2] * .15, tint = (a, w, k) => { const l = lum(a); return a.map((v, i) => lerp(v, l * w[i], k)); };
  const half16 = T.DataUtils.toHalfFloat;

  const update = () => { const s = field.state, w = s.weather || {}, p = U.uLook.value, rain = w.rain || 0, snow = w.snow || 0, haze = clamp((w.haze || 0) * .8 + .1), cloud = clamp(max(w.cloud ?? .35, rain > .02 ? .8 + rain * .2 : 0, snow > .02 ? .85 + snow * .15 : 0));
    const sun = F.sun(field.map.lat, s.day ?? field.map.day, s.now), el = asin(sun.y), elP = low_(el), k = [Math.round(el * 500), Math.round(haze * 20)].join(); if (k !== key && !job) { job = work(haze, el, elP); job.key = k; job.at = [el, haze]; }
    if (job) { let v; if (!A || abs(el - old[0]) > .02 || abs(haze - old[1]) > .12) { job = work(haze, el, elP); job.key = k; job.at = [el, haze]; v = { done: true, value: whole(job) }; } else { const t = performance.now(); do v = job.next(); while (!v.done && performance.now() - t < 1); } if (v.done) { [A, B] = v.value; key = job.key; old = job.at; uploaded = ''; job = null; } }
    const e = lerp(el, elP, p), flat_ = hypot(sun.x, sun.z) || 1e-6; U.uSunDir.value.set(sun.x / flat_ * cos(e), sin(e), sun.z / flat_ * cos(e));
    const mix3 = (a, b) => a.map((v, i) => lerp(v, b[i], p)), sky = mix3(A.sky, B.sky), direct = mix3(A.sun, B.sun), mu = max(0, sin(e)), thick = ease(.72, 1, cloud), snowy = max(w.snowcover || 0, 0);
    // light that comes down through and off the clouds
    const open = 1 - cloud * .92, milk = lerp(.5, .21, thick) * (1 - rain * .35) * (1 - snow * .1), grey = [.98, 1, 1.03], light = direct.map((v, i) => (v * mu + sky[i])), above = sky.map((v, i) => v * open + cloud * milk * lerp(light[i], lum(light) * grey[i], .35 + .6 * thick) * (1 + .55 * snowy * cloud) + [.0035, .005, .0085][i]), ground = [.16, .145, .09].map(v => lerp(v, .72, snowy)), below = above.map((v, i) => ground[i] * 1.3 * (v + direct[i] * mu * (1 - cloud * .9)));
    const far = (a, q) => a.map((v, i) => lerp(v, above[i] * q, cloud * .25 + thick * .7));
    const cold = max(snowy * .8, snow * .8, thick * .45), P = (a, t, q) => tint(a, t, q * p * (1 - cold)), sunC = direct.map((v, i) => v * lerp(1, lerp([1.03, .99, .94][i], [1.07, .95, .76][i], ease(.12, .5, mu)), p * (1 - .9 * cold))), fill = lerp(1.28, 1.5, 1 - ease(.1, .6, mu)) * lerp(1, 1.12, p) * lerp(1, .85, thick), skyC = P(above, [1.04, 1, .87], .62).map((v, i) => v * fill * lerp(1, [.95, 1.01, 1.12][i], p * snowy)), away = P(far(A === B ? A.away : mix3(A.away, B.away), 1.02), [1.05, 1, .84], .5), to = P(far(mix3(A.to, B.to), 1.15), [1.16, 1, .72], .45);
    V3(U.uSunColor, sunC); V3(U.uSkyColor, skyC); V3(U.uGroundColor, P(below, [1.2, 1, .72], .5)); const dim = lerp(1, lerp(.84, 1, snowy), p * thick); V3(U.uAirColor, away.map(v => v * dim)); V3(U.uAirSun, to.map(v => v * dim));
    V3(mine.uCloudSun, sunC.map(v => v * lerp(1.16, 1.06, p))); V3(mine.uCloudSky, P(sky.map((v, i) => lerp(v, lum(sky) * grey[i], .45 + .5 * thick) + direct[i] * mu * .07), [1.01, .97, 1.02], .7).map((v, i) => v * lerp(1.12, .9, thick) * lerp(1, lerp(.74, .7, thick), p) * lerp(1, [.98, 1.01, 1.02][i], p * thick)));
    const m = hazeAt(haze) * 1e-3 + rain * 3.2e-4 + snow * 7e-4, K = lerp(1, 1.35, p); V3(U.uAir, RAY.map((v, i) => (v * 1e-3 * lerp(1, .8, p) + m * lerp([.93, 1, 1.08][i], 1.02, p)) * K));
    const fog = clamp(w.fog || 0), floor_ = w.fogtop ?? (own.low ??= (() => { const z = Array.from(field.map.z).filter((_, i) => i % 37 === 0).sort((a, b) => a - b); return z[z.length * .22 | 0]; })()) + 8; U.uMist.value.set(fog * fog * .026 + fog * .0009, floor_, 7 + 9 * (1 - fog), 0); mist.visible = fog > .01;
    // clouds: fair weather heaps low and apart, then a broken sheet, then one grey lid
    const base = 1150 - 450 * thick - 250 * max(rain, snow) + (own.mean ??= field.map.z.reduce((a, b) => a + b, 0) / field.map.z.length), c2 = clamp(cloud + p * .2 * ease(.02, .2, cloud) * (1 - thick)); U.uCloud.value.set(c2, base, lerp(lerp(900, 1500, min(1, cloud * 1.6)), 1000, thick) * lerp(1, 1.12, p), ease(.55, .95, cloud));
    if (!drift) { const q = w.wind || [2, 0], v = hypot(...q); drift = v > .2 ? [q[0] / v * (3 + v * 1.5), -q[1] / v * (3 + v * 1.5)] : [3, 0]; }        // the upper wind is taken once: a drift summed over hours must not leap when the breeze below turns
    const t = U.uTime.value, go = [drift[0] * t + 3100, drift[1] * t + 1700], f = clamp(1 - c2 * 1.02, 0, 1), q = ranks[min(ranks.length - 1, f * ranks.length | 0)] - (c2 > .9 ? (c2 - .9) * 1.6 : 0); U.uCloudGo.value.set(go[0], go[1], c2 <= .01 ? 2 : q, lerp(7.5, 5, p));
    // the light is set for the ground and the men on it, not for the sky: what this asks above a plain exposure the sky gives back (hold)
    const bright = (lum(sunC) * mu * (1 - min(cloud, .5) * .3 - ease(.5, .95, cloud) * .78) + lum(skyC) / fill) , E = clamp(.78 * pow(1.9 / max(bright, .02), .63), .4, 8) * lerp(1, .95, p) * (1 + lerp(.28, .75, p) * ease(.15, .7, snowy)), easy = .66 * pow(1.9 / max(bright, .02), .5); hold = clamp(easy / E * lerp(1.15, 1.14, p), lerp(.78, .6, snowy), 1); U.uExposure.value = E; U.uRain.value.set(rain, snow, hold, 1 / fill); for (const c of [U.uAirColor, U.uAirSun, mine.uCloudSun, mine.uCloudSky]) c.value.multiplyScalar(hold);
    const up = [key, p.toFixed(3), hold.toFixed(2)].join(); if (up !== uploaded) { uploaded = up; for (let i = 0; i < half.length; i++) half[i] = half16(lerp(A.d[i], B.d[i], p) * hold); table.needsUpdate = true; }

    { const q = field.picture && field.picture.TONE, r = field.lens.rotation, a = cos(r.x), s_ = U.uSunDir.value, to = -sin(r.y) * a * s_.x + sin(r.x) * s_.y - cos(r.y) * a * s_.z; mine.uHome.value.set(lerp(1, 1.057, p), lerp(1, 1.026, p), lerp(1, .9, p), q && q.living && q.painting && isFinite(q.living.sky) ? lerp(q.living.sky, q.painting.sky, p) * (1 - .9 * ease(.15, .95, to)) : 0); }

    // ---------- the picture of the clouds ----------
    const W = Math.ceil(field.width * (low ? .34 : .5)), H = Math.ceil(field.height * (low ? .34 : .5)); if (!here || here.width !== W || here.height !== H) { here && here.dispose(); there && there.dispose(); here = target(W, H); there = target(W, H); count = 0; }
    const c = field.lens, ty = Math.tan(c.fov * PI / 360), tx = ty * c.aspect, M = c.matrixWorld.elements; mine.uRay.value.set(M[0] * tx, M[4] * ty, -M[8], M[1] * tx, M[5] * ty, -M[9], M[2] * tx, M[6] * ty, -M[10]);
    const sig = [c2, uploaded, base | 0, rain, snow].join(), moved = hypot(go[0] - last.go[0], go[1] - last.go[1]), jump = moved > 400 || !count || abs(p - (last.p ?? p)) > .3, same = was.equals(mine.uRay.value); if (sig !== last.sig) count = min(count, 3); last.p = p;
    if (cloud <= .005) { if (count !== -1) { mine.uKeep.value = 0; pass(here, false, 0); count = -1; } } else { if (count < 0 || jump) count = 0;
      if (!(same && count > 12 && moved < 6 && sig === last.sig && (field.frames % 3 || count > 60 && moved < .5))) { for (let n = jump ? (low ? 3 : 8) : 1; n > 0; n--) { mine.uWasRay.value.copy(count ? was : mine.uRay.value); mine.uWas.value = here.texture; pass(there, false, count ? min(1 - 1 / (count + 1), same ? .95 : .88, jump ? 1 : exp(-moved / 90)) : 0); [here, there] = [there, here]; was.copy(mine.uRay.value); count++; } last.go = go; }
      const wall = U.uWall.value; if (jump || sig !== last.sig || wall - last.fold > 1.5) { pass(fold, true, 0); last.fold = wall; } }
    last.sig = sig; was.copy(mine.uRay.value); mine.uClouds.value = here.texture; gl.setRenderTarget(null); };
  return { update, mirror: MIRROR, mirrors: { uDome: mine.uDome, uFolded: { value: fold.texture } }, fold, clouds: () => here, dispose() { for (const x of [here, there, fold, table, noise3, cloudMat, domeMat, mistMat, tri]) x && x.dispose(); } }; });
})();
