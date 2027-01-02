// What the general hears. Driven only by the state of WAR.show (units, events, weather, now) and the place and direction of the eye. It decides nothing and changes nothing.
//   EARS.hear(state, view)   once a frame, always, also while the battle stands still. view: { x, y, h, yaw, pitch } = field.camera.view (metres, h above the ground, yaw from east, anticlockwise)
//   EARS.quiet()             the battle is left: silence now
//   EARS.set({ master, battle, music, air, mute })   0..1, kept for next time; EARS.get() gives them; EARS.panel() gives a small piece of page with the sliders
//   EARS.menu('fr')          the march of a nation for the menu (music/fr.mp3), EARS.menu('beethoven') a piece of EARS.scores, EARS.menu(null) lets it die away
// Nothing sounds before the first click or key, because browsers do not allow it. Events are heard once, by what they are and not by where they stand in the list.
// Three clocks. Battle time (state.now) says what happens. Real time says how fast a sound runs: a shot lasts as long at 60x as at 1x. The ear's own clock P is real time that stops with the battle.
(() => {
const E = globalThis.EARS = globalThis.EARS || {}, { min, max, abs, exp, log, pow, sqrt, hypot, sin, cos, tan, atan2, PI, floor, random: R } = Math;
E.tuneOf = key => tuneOf(key);
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, pick = L => L[R() * L.length | 0];
const hash = (...a) => { let h = 2166136261; for (const v of a) { const s = String(v); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); return ((h ^ h >>> 13) >>> 0) / 4294967296; };

// ---------- the numbers one may want to turn ----------
const V = E.values = {
  sound: 340,                 // m/s
  // Distance in time. At 1x a gun 2 km off is heard 5.9 s after its flash. At 10x the picture runs ten times faster, and by battle time the report would come after .59 s, as from a gun 200 m off: the ear would
  // be told the wrong distance. By real time (5.9 s) it would come a battle minute late, when the smoke is long gone. We take the middle: seconds = metres / 340 / speed ^ .5, so 1.9 s at 10x and .8 s at 60x.
  lag: 0.5,
  spread: 5,                  // s of battle time: the engine stamps all shots of a 5 s step with one moment; far off they are strewn over it, near by they stay with their flash
  // how loud close by, metres at which it has lost half, and how steeply it falls. The true fall (twelve-pounder 160 dB at 10 m, 100 dB at 3 km) is twice as steep: no loudspeaker in a room can show it
  law: { gun: [1, 190, 0.95], far: [0.85, 260, 0.9], shell: [0.8, 130, 1], caisson: [1.2, 260, 0.9], volley: [0.72, 120, 1], volleyFar: [0.55, 260, 1], shot: [0.3, 60, 1.05], fire: [0.42, 110, 1.1], pass: [0.6, 9, 1.1], thud: [0.5, 30, 1.2],
    step: [0.3, 26, 1.25], hoof: [0.42, 48, 1.15], wheel: [0.32, 34, 1.2], steel: [0.3, 45, 1.2], mob: [0.3, 60, 1.2], flight: [0.2, 50, 1.2], cheer: [0.36, 120, 1.05], drum: [0.32, 110, 1.05], call: [0.22, 170, 1], blaze: [0.2, 35, 1.2] },
  floor: { gun: 0.02, volley: 0.02, shot: 0.016 },      // fainter than this it only feeds the murmur
  starts: { gun: 5, volley: 3.5, shot: 7 },             // so many a second are heard one by one; the nearer and louder first, the rest feeds the murmur
  voices: 40,                 // single sounds at one time
  most: { fire: 6, step: 5, hoof: 4, wheel: 3, steel: 3, mob: 2, flight: 2, blaze: 2 },      // lasting sounds at one time
  beds: { guns: 0.3, foot: 0.8, most: 0.16 },
  ease: [0.03, 0.55, 8],      // the ear grows used to noise: above this much sound (mean loudness squared, a second) all of the battle is turned down by this power, over so many seconds
  rest: [35, 90],             // s of real time without field music between two pieces
  again: 300,                 // s before a melody may come back; till then the drums alone
  cheers: [2.5, 6], calls: [12, 26],      // s between two cheers, two trumpet calls, anywhere on the field
  skim: 130,                  // battle seconds a second: beyond this nothing single is heard
};
const AGE = 1.2;              // s of real time within which a new event is still worth a sound

// ---------- where the sounds come from: made by a worker, or by the page in small bites where there is none ----------
const bank = E.bank = new Map(), tunes = new Map(), waiting = new Map(); let asked = false, hands = null, smith = null;
const store = o => { const b = new AudioBuffer({ length: o.data.length, numberOfChannels: 1, sampleRate: o.rate }); b.copyToChannel(o.data, 0); return b; };
const LONG = 220;             // s of music kept ready, about 20 MB; the piece not heard for the longest time goes first
const keep = o => { const b = store(o); if (!o.tune) { bank.set(o.name, b); if (o.name === 'land1' && me) setTimeout(me.echoes, 0); return; } tunes.set(o.name, b); let all = 0; for (const t of tunes.values()) all += t.duration; for (const [k, t] of tunes) { if (all <= LONG || k === o.name) break; all -= t.duration; tunes.delete(k); waiting.delete(k); } };
// 'fr_march' is a piece with all its players, 'fr_march~1' the drums of it alone, in one of several playings
const sheet = key => { const [k, only] = key.split('~'), S = (E.scores || {})[k]; return !S ? null : only === undefined ? S : { ...S, key, dumb: 1 }; };
let done = null; E.ready = new Promise(f => { done = f; });
const can = () => typeof AudioBuffer === 'function' && !!(globalThis.AudioContext || globalThis.webkitAudioContext || globalThis.OfflineAudioContext);
E.load = () => {
  if (asked) return E.ready; asked = true; if (!can()) { done(); return E.ready; }      // a browser without the means: the game goes on in silence
  // no worker to be had: one sound at a time, with a rest twice as long as the work, so that the page stays alive; and drums without fifes, which would stop the picture for a third of a second
  const here = () => { smith = smith || E.forge(); const todo = smith.list.slice(); hands = { ask: key => setTimeout(() => { const S = sheet(key); if (S) keep({ ...smith.band(S.steps && !S.slow ? { ...S, dumb: 1 } : S), tune: 1 }); }, 0), land: rate => [0, 1].forEach(i => setTimeout(() => keep(smith.land(i, rate)), 60 + 90 * i)) };
    const next = () => { const t = performance.now(); keep(smith.make(todo.shift())); if (todo.length) setTimeout(next, max(12, 2 * (performance.now() - t))); else done(); }; for (const k of waiting.keys()) ask(k); next(); };
  try {
    const url = URL.createObjectURL(new Blob([`const smith = (${E.forge})(), put = o => postMessage(o, [o.data.buffer]); onmessage = e => { const q = e.data; if (q.land) { put(smith.land(0, q.land)); put(smith.land(1, q.land)); } else put({ ...smith.band(q), tune: 1 }); }; (async () => { for (const n of smith.list) { put(smith.make(n)); await new Promise(f => setTimeout(f, 0)); } postMessage({ end: 1 }); })();`], { type: 'text/javascript' })), w = new Worker(url); let alive = false;
    w.onmessage = e => { alive = true; if (e.data.end) { done(); URL.revokeObjectURL(url); } else keep(e.data); }; w.onerror = e => { if (!alive) { w.terminate(); here(); } else console.error(e.message); };
    hands = { ask: key => { const S = sheet(key); if (S) w.postMessage(S); }, land: rate => w.postMessage({ land: rate }) }; for (const k of waiting.keys()) ask(k);
  } catch { here(); }
  return E.ready;
};
const ask = key => key.startsWith('land@') ? hands.land(+key.slice(5)) : hands.ask(key);
const wantOf = key => { if (waiting.has(key)) return; waiting.set(key, 1); if (hands) ask(key); };
const tuneOf = key => { const b = tunes.get(key); if (b) { tunes.delete(key); tunes.set(key, b); return b; } wantOf(key); return null; };

// ---------- one pair of ears on one audio context ----------
// clock: real seconds (the tests give the time of an OfflineAudioContext); live: may put the context to sleep
E.make = (ac, { clock = () => performance.now() / 1000, live = true } = {}) => {
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, T = () => ac.currentTime, glide = (p, v, tau = .08) => p.setTargetAtTime(v, T(), tau);
  // ---------- the mixing desk ----------
  // each bus -> gate (stands still with the battle) -> a soft press, a hard ceiling, and a curve that cannot be passed -> out
  const curve = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 1.5, a = abs(x); curve[i] = Math.sign(x) * (a < .7 ? a : .7 + .27 * Math.tanh((a - .7) / .27)); }      // straight to .7, then bending, never above .97
  const last = ac.createWaveShaper(); last.curve = curve; last.connect(ac.destination); const into = gain(1 / 1.5, last);
  const wall = ac.createDynamicsCompressor(); wall.threshold.value = -7; wall.knee.value = 4; wall.ratio.value = 14; wall.attack.value = .002; wall.release.value = .16; wall.connect(into);
  const glue = ac.createDynamicsCompressor(); glue.threshold.value = -26; glue.knee.value = 18; glue.ratio.value = 2.6; glue.attack.value = .012; glue.release.value = .35; glue.connect(wall);
  const soft = ac.createBiquadFilter(); soft.type = 'highshelf'; soft.frequency.value = 5200; soft.gain.value = -4; // an hour of cracks tires the ear above all up here
  const mild = ac.createBiquadFilter(); mild.type = 'peaking'; mild.frequency.value = 3200; mild.Q.value = .6; mild.gain.value = -3.5;      // and where the ear is keenest, 2-5 kHz
  const deep = ac.createBiquadFilter(); deep.type = 'lowshelf'; deep.frequency.value = 110; deep.gain.value = -4; soft.connect(mild); mild.connect(deep); deep.connect(glue);      // and the lowest octave of a hundred guns drowns all the rest
  const master = gain(1, soft), gate = gain(0, master), menuBus = gain(1, master);
  const battle = gain(1, gate), loud = gain(1, battle), duck = gain(1, battle), music = gain(1, gate), musicDuck = gain(1, music), air = gain(1, gate);
  const habit = gain(1, gate); battle.disconnect(); battle.connect(habit);
  const wet = gain(.9), room = ac.createConvolver(); room.normalize = true; wet.connect(room); room.connect(battle); const wetDuck = gain(1, wet);
  const pans = !!ac.createStereoPanner; wantOf('land@' + ac.sampleRate);
  // giving the room its answers costs the browser 30 ms: done while loading, not in a frame of the battle
  const echoes = () => { if (land) return; const a = bank.get('land0'), b = bank.get('land1'); if (!a || !b || a.sampleRate !== ac.sampleRate) return; const c = new AudioBuffer({ length: a.length, numberOfChannels: 2, sampleRate: ac.sampleRate }); c.copyToChannel(a.getChannelData(0), 0); c.copyToChannel(b.getChannelData(0), 1); room.buffer = c; land = true; };

  let land = false, vol = { master: .8, battle: 1, music: .7, air: .7, mute: false };
  const set = o => { vol = { ...vol, ...o }; const q = v => v * v; glide(master.gain, vol.mute ? 0 : 1.15 * q(vol.master), .05); glide(battle.gain, q(vol.battle), .05); glide(music.gain, q(vol.music) * 1.6, .05); glide(menuBus.gain, q(vol.music) * 1.6, .05); glide(air.gain, q(vol.air) * 1.6, .05); };

  // ---------- where one stands ----------
  const ear = { x: 0, y: 0, h: 2, ex: 0, ey: 0, eh: 2, yaw: 0, wx: 0, wy: 0, snow: 0 };
  const stand = (v, w) => { const h = max(1.5, v.h || 0), g = h > 60 ? .5 * min(2500, 3 * h, h / tan(max(.08, -(v.pitch || -.5)))) * ease(60, 400, h) : 0;      // from a bird's height one hears the ground one looks at better than what lies straight below, and height counts for a third
    ear.ex = v.x; ear.ey = v.y; ear.eh = h; ear.yaw = v.yaw || 0; ear.x = v.x + cos(ear.yaw) * g; ear.y = v.y + sin(ear.yaw) * g; ear.h = h < 60 ? h : 60 + (h - 60) * .35; const q = w && w.wind || [0, 0]; ear.wx = q[0]; ear.wy = q[1]; ear.snow = w && w.snowcover || 0; };
  const spot = { d: 0, pan: 0, lp: 0, carry: 1, back: 0 };
  // What stands between: a ridge bends the sound over its crest, and it loses strength, above all the high notes (Maekawa: by the detour it has to make); a wood swallows the high notes slowly. Sixteen looks along the line.
  const shade = (x, y, flat) => { const G = E.ground; spot.thick = spot.detour = 0; if (!G || !G.height || flat < 90 || flat > 9000) return; const a = G.height(ear.x, ear.y) + ear.h, b = G.height(x, y) + 2.5, n = 16; let more = 0, trees = 0;
    for (let i = 1; i < n; i++) { const t = i / n, px = ear.x + (x - ear.x) * t, py = ear.y + (y - ear.y) * t, h = G.height(px, py), ray = a + (b - a) * t, over = h - ray; if (over > 0) more = max(more, over * over / 2 / flat / t / (1 - t)); if (G.cover && ray < h + 12 && flat < 2500 && G.cover(px, py) === 'wood') trees++; } spot.detour = more; spot.thick = trees / n * flat; };
  // distance, side, how dull the air has made it, and what the wind does: with the wind it carries, against it it is lifted over our heads
  const where = (x, y) => { const dx = x - ear.x, dy = y - ear.y, flat = hypot(dx, dy), d = spot.d = hypot(flat, ear.h), a = atan2(dy, dx) - ear.yaw, c = cos(a); spot.pan = -sin(a) * .88 * min(1, flat / 25); spot.back = c < 0 ? -c : 0; const w = flat > 1 ? clamp(-(dx * ear.wx + dy * ear.wy) / flat / 9, -1, 1) * ease(200, 1500, d) : 0; spot.carry = 1 + .3 * w;
    spot.lp = clamp(1000 * pow(6 / (.005 * max(12, d)), .6), 330, 15000) * (1 + .3 * w) * (1 - .35 * spot.back) * (1 - .25 * ear.snow); shade(x, y, flat);
    if (spot.detour > .002) { spot.carry *= pow((3 + 12 * spot.detour) / 3, -.3); spot.lp = max(260, spot.lp / (1 + 2.2 * sqrt(spot.detour))); } if (spot.thick) { spot.carry *= max(.6, exp(-spot.thick / 1500)); spot.lp = max(300, spot.lp * max(.35, exp(-spot.thick / 420))); } return d; };      // air takes about 5 dB a kilometre at 1000 Hz, and more the higher; lp is where it has taken 6
  const law = (k, d) => { const [v, half, p] = V.law[k]; return v * pow(half / (half + d), p) * spot.carry; };

  // ---------- single sounds ----------
  const voices = new Set(), lastOf = new Map(), due = []; let P = 0, used = 0, tired = 0, started = 0, dropped = 0, stolen = 0;
  const choose = (family, n) => { let i = R() * n | 0; if (n > 1 && i === lastOf.get(family)) i = (i + 1 + (R() * (n - 1) | 0)) % n; lastOf.set(family, i); for (let k = 0; k < n; k++) { const b = bank.get(family + (i + k) % n); if (b) return b; } return undefined; };
  const end = (v, t = .03) => { if (v.over) return; v.over = true; try { v.g.gain.cancelScheduledValues(T()); v.g.gain.setTargetAtTime(0, T(), t); v.src.stop(T() + t * 6); } catch { /* it has ended by itself */ } };
  const play = (b, { at = 0, L, pan, lp, rate = 1, send = .2, to = loud, from = 0, long, stay }) => {
    if (!b || !(L > .003)) return null;
    if (!stay && voices.size >= V.voices) { let low = null; for (const v of voices) if (!v.stay && !v.over && (!low || v.L < low.L)) low = v; if (!low || low.L * 1.25 > L) { dropped++; return null; } end(low); voices.delete(low); stolen++; }
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = gain(L), t0 = T() + .005 + at, v = { src, g, f, L, stay }; src.buffer = b; src.playbackRate.value = rate; f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = min(lp, ac.sampleRate * .45); src.connect(f); f.connect(g);
    if (pans) { const p = v.p = ac.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); p.connect(to); if (send) { v.s = gain(send, to === loud ? wet : wetDuck); p.connect(v.s); } } else { g.connect(to); if (send) { v.s = gain(send, wet); g.connect(v.s); } }
    src.onended = () => { voices.delete(v); g.disconnect(); if (v.p) v.p.disconnect(); if (v.s) v.s.disconnect(); }; if (long) src.start(t0, from, long); else src.start(t0, from); voices.add(v); started++; if (!v.stay) used += L * L * .5; if (T_.peak < voices.size) T_.peak = voices.size; return v; };
  const T_ = { peak: 0 };      // for the tests

  // ---------- the murmur: what is too far or too much to be told apart. Left, middle, right; guns and muskets ----------
  const beds = [], gates = { gun: { n: 0 }, volley: { n: 0 }, shot: { n: 0 } };
  const openBeds = () => { if (beds.length || !bank.get('murmurFoot')) return; for (const kind of ['guns', 'foot']) for (const side of [-1, 0, 1]) { const b = bank.get(kind === 'guns' ? 'murmurGuns' : 'murmurFoot'), src = ac.createBufferSource(), g = gain(0), f = ac.createBiquadFilter(); src.buffer = b; src.loop = true; src.playbackRate.value = [.93, 1, 1.061][side + 1] * (kind === 'guns' ? 1 : 1.03); f.type = 'lowpass'; f.frequency.value = 600; src.connect(f); f.connect(g); if (pans) { const p = ac.createStereoPanner(); p.pan.value = side * .75; g.connect(p); p.connect(duck); } else g.connect(duck); src.start(T(), R() * b.duration); beds.push({ kind, side, e: 0, lp: 0, g, f, src }); } };
  const feed = (kind, L, pan, lp) => { for (const b of beds) if (b.kind === kind) { const w = max(0, 1 - abs(b.side * .8 - pan) / .8); if (w) { const q = L * L * w; b.lp = (b.lp * b.e + lp * q) / (b.e + q || 1); b.e += q; } } };
  // one by one, or into the murmur? The busier it is, the louder a thing must be to be heard for itself
  const passes = (kind, L) => { const g = gates[kind]; if (L < V.floor[kind] * exp(4.5 * max(0, g.n / V.starts[kind] * pow(fast(), .3) - .45))) return false; g.n++; return true; };

  const near = k => `gun${k}`, sizeOf = p => p >= 11 ? 3 + (R() * 2 | 0) : p >= 8 ? 2 + (R() < .3 ? 1 : 0) : p >= 5 ? 1 + (R() < .3 ? 1 : 0) : R() < .7 ? 0 : 1;
  const press = L => { if (L < .3) return; const k = clamp(1 - (L - .3) * .9, .45, 1), t = T(); for (const d of [duck, musicDuck]) { d.gain.cancelScheduledValues(t); d.gain.setTargetAtTime(k, t, .012); d.gain.setTargetAtTime(1, t + .22, .38); } };      // a gun close by pushes everything else back for a moment, as it does in the ear itself
  const say = {
    gun(q, at) { const e = q.e, d = where(e.x, e.y), p = e.pounder || 8, big = pow(clamp(p, 3, 24) / 8, .3), L = law('gun', d) * big * (.85 + R() * .3), LF = law('far', d) * big * (.8 + R() * .4), w = ease(260, 1250, d), rate = (.95 + R() * .1) * (p >= 11 ? .95 : p < 5 ? 1.08 : 1), pan = spot.pan, lp = spot.lp;
      if (!passes('gun', max(L * (1 - w), LF * w))) { feed('guns', LF, pan, lp * .8); return; }
      if (d > 700) feed('guns', LF * .5, pan, lp * .8); if (w < .93) { const Q = L * sqrt(1 - w); play(e.shot === 'shell' ? choose('how', 2) : bank.get(near(sizeOf(p))) || choose('gun', 3), { at, L: Q, pan, lp: lp * 1.3, rate, send: .12 + .3 * ease(60, 900, d) }); press(Q); }
      if (w > .07) play(choose('gunFar', 5), { at, L: LF * sqrt(w), pan: pan * .85, lp: lp * 1.15, rate, send: .25 }); },
    volley(q, at) { const e = q.e, d = where(e.x, e.y), n = e.shots || 200, v = pow(clamp(n, 30, 900) / 300, .22), w = ease(300, 1000, d), L = law('volley', d) * v, LF = law('volleyFar', d) * v, pan = spot.pan, lp = spot.lp, run = q.roll;
      if (!passes('volley', max(L * (1 - w), LF * w))) { feed('foot', LF, pan, lp); return; }
      const wide = clamp((e.front || 80) / max(40, d), 0, .8); if (w < .93) { const Q = L * sqrt(1 - w); if (wide > .35) for (const s of [-1, 1]) play(choose(run ? 'roll' : 'volley', run ? 3 : 4), { at: at + R() * .06, L: Q * .72, pan: pan + s * wide * .6, lp: lp * 1.3, rate: .93 + R() * .14, send: .14 }); else play(choose(run ? 'roll' : 'volley', run ? 3 : 4), { at, L: Q, pan, lp: lp * 1.3, rate: .93 + R() * .14, send: .12 + .25 * ease(60, 800, d) }); press(Q * .9); }
      if (w > .07) play(choose('volleyFar', 3), { at, L: LF * sqrt(w), pan: pan * .9, lp: lp * 1.2, rate: .93 + R() * .14, send: .2 }); },
    shot(q, at) { const d = where(q.x, q.y), L = law('shot', d) * (.6 + R() * .6), pan = spot.pan, lp = spot.lp; if (d > 1500) return; if (!passes('shot', L)) { feed('foot', L * .8, pan, lp); return; } play(q.rifle ? choose('rifle', 3) : choose('shot', 6), { at, L, pan, lp: lp * 1.3, rate: .9 + R() * .2, send: .1 + .25 * ease(40, 500, d) }); },
    shell(q, at) { const e = q.e, d = where(e.x, e.y), L = law('shell', d) * (.8 + R() * .4); if (d > 1500 || !passes('gun', L)) { feed('guns', L * .6, spot.pan, spot.lp); return; } play(choose('shell', 3), { at, L, pan: spot.pan, lp: spot.lp * 1.3, rate: .92 + R() * .16, send: .12 + .3 * ease(60, 900, d) }); press(L); },
    caisson(q, at) { const e = q.e, d = where(e.x, e.y), L = law('caisson', d) * (e.size > 3 ? 1.2 : 1); play(bank.get('caisson0'), { at, L, pan: spot.pan, lp: spot.lp * 1.2, rate: .93 + R() * .12, send: .35, stay: true }); press(L); },
    ball(q, at) { where(q.x, q.y); const L = V.law.pass[0] * pow(9 / (9 + q.miss), 1.1); play(choose('ball', 3), { at: max(0, at - .35), L, pan: spot.pan * .9, lp: 15000, rate: .9 + R() * .25, send: .05 }); },
    thud(q, at) { const d = where(q.x, q.y); play(choose('thud', 3), { at, L: law('thud', d), pan: spot.pan, lp: spot.lp * 1.3, rate: .9 + R() * .2, send: .08 }); },
    swarm(q, at) { const d = where(q.x, q.y); play(choose('swarm', 2), { at, L: law('thud', d), pan: spot.pan, lp: 12000, rate: .92 + R() * .16, send: .06 }); },
    zip(q, at) { play(choose('zip', 4), { at, L: .05 + R() * .07, pan: R() * 1.4 - .7, lp: 9000, rate: .85 + R() * .35, send: .04 }); },
    cheer(q, at) { const d = where(q.x, q.y); play(q.b(), { at, L: law('cheer', d), pan: spot.pan, lp: spot.lp * 1.2, rate: .93 + R() * .13, send: .12 + .25 * ease(60, 700, d), to: duck }); },
  };
  const later = (what, wait, q) => { q.what = what; q.at = P + max(0, wait); due.push(q); };

  // ---------- an event of the battle becomes sounds on their way ----------
  const fast = () => max(1, rate), far = (x, y) => hypot(x - ear.ex, y - ear.ey, ear.eh) * .5 + hypot(x - ear.x, y - ear.y, ear.h) * .5, lag = d => d / V.sound / pow(fast(), V.lag);
  const late = () => live ? clamp(ac.outputLatency || ac.baseLatency || 0, 0, .3) : 0;      // what the machine itself takes before a sound is out
  const RIFLES = /^(uk|pt|at|pr|bw)$/, hot = new Map();
  const event = (e, now, crowd, rank = 0) => {
    const d = far(e.x, e.y), age = now - e.t, r = fast(), h = hash(e.kind, e.t, e.x, e.y, e.gun), grid = Number.isInteger(e.t), strewn = grid ? (crowd ? V.spread * rank : .7 * h) * ease(110, 320, d) / r : 0, near = grid ? ((crowd ? (e.gun || 0) * .11 : 0) + .25 * h) * hash(e.gun, e.unit, e.t) * (1 - ease(110, 320, d)) : 0, wait = lag(d) + strewn + near - age / r - late();      // an engine that gives true moments (no whole seconds) is taken at its word
    if (e.kind === 'gun') { later('gun', wait, { e }); if (r < 20) passing(e, age, r, h); }
    else if (e.kind === 'burst') later('shell', wait, { e });
    else if (e.kind === 'explosion') later('caisson', wait, { e });
    else if (e.kind === 'volley') {
      const few = (e.shots || 99) <= 4, u = units.get(e.unit);
      if (few) { if (d > 1600) return; const rifle = u && u.type === 'light' && RIFLES.test(u.nation), n = 1 + (h * 3 | 0), c = cos(e.facing), s = sin(e.facing); for (let i = 0; i < n; i++) { const o = (hash(h, i) - .5) * (e.front || 40); later('shot', wait + hash(i, h) * (e.lasts || 1) * (r > 1 ? .6 : 1), { x: e.x + s * o, y: e.y - c * o, rifle }); } }
      else if ((e.lasts || .3) >= 1) { hot.set(e.unit, now); }      // file fire: the crackle hangs on the unit, see lasting()
      else later('volley', wait, { e, roll: h < .42 && (e.front || 0) > 70 });
      if (!few && d < 320 && r < 20) { const a = atan2(ear.ey - e.y, ear.ex - e.x) - e.facing; if (cos(a) > .8 && abs(sin(a) * d) < (e.front || 80) * .7 + 20) for (let i = 0; i < 1 + h * 4; i++) later('zip', wait + .05 + hash(i, h, 1) * .5 - d * .0015, {}); }
    }
  };
  // a ball goes by: where its path comes closest to the eye. Only for one who stands on the ground
  const passing = (e, age, r, h) => { if (!e.to || ear.eh > 40) return; const dx = e.to[0] - e.x, dy = e.to[1] - e.y, L = hypot(dx, dy) || 1, u = ((ear.ex - e.x) * dx + (ear.ey - e.y) * dy) / L / L, fl = e.flight || L / 300, close = hypot(ear.ex - e.to[0], ear.ey - e.to[1]);
    if (e.shot === 'canister') { if (close < 260) later('swarm', (fl - age) / r + close / 340 / r, { x: e.to[0], y: e.to[1] }); return; }
    if (e.shot !== 'shell' && u > .12 && u < 1.25) { const x = e.x + dx * u, y = e.y + dy * u, miss = hypot(ear.ex - x, ear.ey - y, max(0, ear.eh - 4)); if (miss < 55) later('ball', (fl * u - age) / r + miss / 340, { x: x + (x - ear.ex) * 2, y: y + (y - ear.ey) * 2, miss }); }
    if (close < 240) later('thud', (fl - age) / r + close / 340, { x: e.to[0], y: e.to[1] }); };

  // ---------- sounds that last: they hang on a unit and follow it ----------
  const lasting = new Map(), units = new Map(); const moved = new Map();
  const STREAM = { hoof: 1, wheel: 1, steel: 1, mob: 1, flight: 1, fire: 1, blaze: 1 };
  const open = (key, kind) => { const g = gain(0), f = ac.createBiquadFilter(), p = pans ? ac.createStereoPanner() : gain(1), s = gain(.1, wetDuck); f.type = 'lowpass'; f.Q.value = .5; g.connect(f); f.connect(p); p.connect(kind === 'tune' ? musicDuck : duck); p.connect(s); const o = { key, kind, g, f, p, s, next: T() + R() * .1, src: new Set() }; lasting.set(key, o); return o; };
  const shut = (o, tau = .18) => { lasting.delete(o.key); glide(o.g.gain, 0, tau); const t = T() + tau * 6; for (const q of o.src) try { q.stop(t); } catch { /* over */ } const off = () => { o.g.disconnect(); o.f.disconnect(); o.p.disconnect(); o.s.disconnect(); }; if (o.src.size) { let n = o.src.size; for (const q of o.src) q.onended = () => { if (--n <= 0) off(); }; } else off(); };
  const place = (o, x, y, L, tau = .09) => { where(x, y); const first = o.L === undefined; o.L = L; if (first) { o.f.frequency.value = spot.lp * 1.3; if (pans) o.p.pan.value = spot.pan; } else { glide(o.f.frequency, spot.lp * 1.3, tau); if (pans) glide(o.p.pan, spot.pan, tau); } glide(o.g.gain, L, first ? .15 : tau); glide(o.s.gain, .08 + .3 * ease(60, 900, spot.d), .2); };
  // streams are cut from a long stretch at a random place, a second or two at a time, each piece melting into the next: nothing comes round again
  const RISE = Float32Array.from({ length: 17 }, (x, i) => sin(i / 16 * PI / 2)), FALL = RISE.slice().reverse();      // equal power: no dip between two pieces
  const cut = (o, name, quick = 1) => { const b = bank.get(name); if (!b) { o.next = T() + .2; return; } const long = 1.1 + R() * 1.5, x = .16, q = ac.createBufferSource(), g = gain(0, o.g), t = max(o.next, T() + .002); q.buffer = b; q.playbackRate.value = quick * (.95 + R() * .1); q.connect(g); g.gain.setValueCurveAtTime(RISE, t, x); g.gain.setValueCurveAtTime(FALL, t + long - x, x); q.start(t, R() * max(0, b.duration - long * 1.25 - .1)); q.stop(t + long + .01); o.src.add(q); q.onended = () => { o.src.delete(q); g.disconnect(); }; o.next = t + long - x; started++; };
  const PACE = { march: 86, quick: 104, charge: 120, run: 165 };      // steps a minute, the same as the drums of scores.js
  // in step only who is drilled to it and in ranks: not skirmishers, not a column on the road, not the Ottoman foot
  const tread = o => { const u = units.get(o.unit), loose = u && (u.disorder > .45 || u.form && /^(open|crowd|march)$/.test(u.form.kind) || E.kin(u.nation) === 'tr'), b = (loose ? choose('loose', 4) : choose('step', 4)), t = max(o.next, T() + .002); if (b) { const q = ac.createBufferSource(), g = gain(.7 + R() * .5, o.g); q.buffer = b; q.playbackRate.value = .92 + R() * .16; q.connect(g); q.start(t); o.src.add(q); q.onended = () => { o.src.delete(q); g.disconnect(); }; started++; } o.next = t + 60 / (PACE[u && u.act] || 90) * (1 + (R() - .5) * .03); };
  const want = []; const wish = (kind, u, L, name, quick = 1) => { if (L > .006) want.push({ kind, key: kind + u.id, unit: u.id, L, name, quick, x: u.x, y: u.y }); };
  const sizeL = m => pow(clamp(m, 20, 1500) / 500, .3);
  // how fast does it really go? metres gone in the last seconds of the battle; blown horses told to gallop walk, and are heard to walk
  const motion = new Map(), USUAL = { walk: 1.7, trot: 3.7, gallop: 5, charge: 7.5, rout: 4, march: 1.1, quick: 1.3, run: 2 };
  const pace = (u, now) => { let m = motion.get(u.id); if (!m) motion.set(u.id, m = { t: now, g: u.gone, v: USUAL[u.act] || 0, act: u.act, seen: now }); else { if (now < m.t || now - m.t > 120) { m.t = now; m.g = u.gone; } else if (now - m.t >= 1) { m.v = max(0, (u.gone - m.g) / (now - m.t)); m.t = now; m.g = u.gone; } if (m.act !== u.act) { m.act = u.act; if (USUAL[u.act]) { if (m.v < .2) m.v = USUAL[u.act]; } else m.v = 0; } m.seen = now; } return Number.isFinite(u.gone) ? m.v : USUAL[u.act] || 0; };
  const gait = v => v < .25 ? null : v < 2.7 ? ['walk', .55, .88 + .12 * v / 1.7] : v < 4.6 ? ['trot', .85, .9 + .1 * v / 3.7] : ['gallop', min(1.15, .7 + .06 * v), clamp(.86 + .025 * v, .9, 1.12)];
  const look = (s, dt) => {
    want.length = 0; const now = s.now, calm = rate > 25 ? .7 : 1;
    for (const u of s.units) {
      const d = where(u.x, u.y); if (d > 4500) continue; const m = sizeL(u.men || 100), act = u.act, pan = spot.pan, lp = spot.lp;
      if (u.arm === 'foot') {
        const firing = act === 'fire' && !(u.form && u.form.kind === 'open') || hot.has(u.id) && now - hot.get(u.id) < 24; if (firing && !u.volley || firing && hot.has(u.id) && now - hot.get(u.id) < 24) { const L = law('fire', d) * m; if (d < 1300) wish('fire', u, L, d < 420 ? 'fire' : 'fireFar'); if (d > 500) feed('foot', L * .9 * sqrt(dt), pan, lp); }
        if (d < 420 && /^(march|quick|run|charge)$/.test(act) && pace(u, now) > .15) wish('step', u, law('step', d) * m * (act === 'charge' ? 1.3 : 1) * calm);
      } else if (u.arm === 'horse') { const g = d < 1100 && gait(pace(u, now)); if (g && act !== 'melee') wish('hoof', u, law('hoof', d) * m * 1.15 * g[1] * calm, g[0], g[2]); }
      else if (/^(guns|train)$/.test(u.arm)) { const v = d < 450 ? pace(u, now) : 0; if (v > .2) { wish('wheel', u, law('wheel', d) * m * clamp(.8 + .12 * v, .8, 1.3), 'wheels', clamp(.9 + .06 * v, .9, 1.15)); if (v > 2.5) { const g = gait(v); wish('hoof', u, law('hoof', d) * m * .6 * g[1], g[0], g[2]); } } }
      else if (u.arm === 'staff' && d < 250) { const g = gait(pace(u, now)); if (g) wish('hoof', u, law('hoof', d) * .35, g[0], g[2]); }
      if (act === 'melee' && d < 800) { wish('steel', u, law('steel', d) * m * (u.arm === 'horse' ? 1.2 : .8), 'steel'); wish('mob', u, law('mob', d) * m, 'mob'); }
      if (act === 'rout' && d < 700) wish('flight', u, law('flight', d) * m, 'flight');
    }
    for (const z of s.fires || []) if (z.since <= now && z.until > now) { const d = where(z.x, z.y); if (d < 500) wish('blaze', z, law('blaze', d) * clamp(z.size / 8, .5, 2), 'blaze'); }
    want.sort((a, b) => b.L * (lasting.has(b.key) ? 1.25 : 1) - a.L * (lasting.has(a.key) ? 1.25 : 1)); const n = {}, on = new Set();
    for (const w of want) { n[w.kind] = (n[w.kind] || 0) + 1; if (n[w.kind] > V.most[w.kind]) continue; on.add(w.key); const o = lasting.get(w.key) || open(w.key, w.kind); o.unit = w.unit; o.name = w.name; o.quick = w.quick; place(o, w.x, w.y, w.L); }
    for (const o of [...lasting.values()]) if (o.kind !== 'tune' && !on.has(o.key)) shut(o);
  };
  const keepUp = () => { const t = T() + .16; for (const o of lasting.values()) { if (o.next < T() - 1) o.next = T(); let n = 0; while (o.next < t && n++ < 4) { if (o.kind === 'step') tread(o); else if (STREAM[o.kind]) cut(o, o.name, o.quick); else break; } } };

  // ---------- drums, fifes, trumpets and throats: what a unit begins to do ----------
  let tune = null, rest = 3, callAt = 0, cheers = 0; const acts = new Map(), called = new Map(), cheered = new Map();
  const SHOUT = { fr: ['vive', 2], tr: ['allah', 2] }, throat = n => { const k = E.kin(n); return () => R() < .25 ? choose('roar', 2) : SHOUT[k] ? choose(...SHOUT[k]) : choose('hurra', 3); };
  const cheer = (u, d, gap = 14) => { if (d > 900 || (cheered.get(u.id) || 0) > P || cheers > P) return; cheers = P + V.cheers[0] + R() * (V.cheers[1] - V.cheers[0]); cheered.set(u.id, P + gap + R() * 12); later('cheer', lag(d) + R() * .4, { x: u.x, y: u.y, b: throat(u.nation) }); };
  const call = (u, what, d) => { const key = E.signal(u, what); if (!key || u.men < 60 || d > 1500 || callAt > P || (called.get(key) || 0) > P) return; const b = tuneOf(key); callAt = P + V.calls[0] + R() * (V.calls[1] - V.calls[0]); called.set(key, P + 75); const go = b => { const D = where(u.x, u.y); play(b, { L: law('call', D), pan: spot.pan, lp: spot.lp * 1.3, rate: .99 + R() * .02, send: .3 + .3 * ease(80, 900, D), to: musicDuck, stay: true }); }; if (b) go(b); else pending = { key, go, till: P + 2.5 }; };
  let pending = null;
  const ACTIVE = /^(march|quick|charge)$/;
  const doings = s => {
    if (pending) { const b = tunes.get(pending.key); if (b) { pending.go(b); pending = null; } else if (P > pending.till) pending = null; }
    for (const u of s.units) {
      const was = acts.get(u.id); if (was !== u.act) acts.set(u.id, u.act); const d = hypot(u.x - ear.x, u.y - ear.y, ear.h); if (d > 1500) continue;
      if (u.arm === 'foot' && u.act === 'charge') cheer(u, d);
      if (was === undefined || was === u.act) continue;
      if (u.arm === 'horse') { if (u.act === 'trot') call(u, 'trot', d); else if (u.act === 'gallop') call(u, 'gallop', d); else if (u.act === 'charge') { call(u, 'attack', d); cheer(u, d); } else if (/^(stand|walk)$/.test(u.act) && /^(melee|charge)$/.test(was)) call(u, 'rally', d); }
      else if (u.arm === 'foot') { if (u.act === 'fire' && u.form && u.form.kind === 'open' && R() < .5) call(u, E.kin(u.nation) === 'uk' && R() < .5 ? 'fire' : 'skirmish', d);
        if (u.act === 'rout') { let best = null, D = 350; for (const e of s.units) if (e.side !== u.side && e.arm !== 'guns' && e.act !== 'rout') { const q = hypot(e.x - u.x, e.y - u.y); if (q < D) { D = q; best = e; } } if (best) cheer(best, hypot(best.x - ear.x, best.y - ear.y, ear.h), 15); } }
    }
  };
  // does it go back before the enemy? told by where it was some seconds of battle ago
  const goesBack = (u, s) => { const m = moved.get(u.id); if (!m || hypot(m.dx, m.dy) < 2) return false; let D = 1300, e = null; for (const q of s.units) if (q.side !== u.side) { const d = hypot(q.x - u.x, q.y - u.y); if (d < D) { D = d; e = q; } } return !!e && (m.dx * (e.x - u.x) + m.dy * (e.y - u.y)) / hypot(m.dx, m.dy) / D < -.55; };
  const trackMoves = s => { for (const u of s.units) { const m = moved.get(u.id); if (!m) moved.set(u.id, { t: s.now, x: u.x, y: u.y, dx: 0, dy: 0 }); else if (s.now - m.t > 8) { m.dx = u.x - m.x; m.dy = u.y - m.y; m.x = u.x; m.y = u.y; m.t = s.now; } } };
  // Who may have his drums beaten now: formed foot that really goes forward or back. Not a crowd, not a broken or shaken battalion, not skirmishers. The mehter is different: it stands behind the janissaries and plays while they fight
  const plays = (u, s) => { if (u.arm !== 'foot' || u.men < 150 || u.act === 'rout' || u.disorder > .5 || u.form && /^(open|crowd)$/.test(u.form.kind)) return null; if (E.kin(u.nation) === 'tr') { if (u.type !== 'guard') return null; if (u.act === 'charge' || u.act === 'melee') return 'charge'; for (const e of s.units) if (e.side !== u.side && hypot(e.x - u.x, e.y - u.y) < 1400) return 'march'; return null; }
    if (!ACTIVE.test(u.act) || u.act !== 'charge' && pace(u, s.now) < .15) return null; return u.act === 'charge' ? 'charge' : goesBack(u, s) ? 'retreat' : u.act; };
  const melody = new Map(); const bandstand = s => {
    if (tune) { const u = units.get(tune.unit), d = u ? where(u.x, u.y) : 1e9, stays = u && d < 1400 && plays(u, s); if (stays) tune.seen = P; const long = P - tune.from; if (long > tune.long || !stays && P - tune.seen > 2.5 && long > 5 || u && u.act === 'rout' || d > 2200) { rest = P + V.rest[0] + R() * (V.rest[1] - V.rest[0]); shut(tune.o, long > tune.long ? .1 : .5); tune = null; } else if (u) place(tune.o, u.x, u.y, law('drum', d), .15); return; }
    if (P < rest || pending) return; let best = 0, u = null, key = null; for (const q of s.units) { if (q.arm !== 'foot') continue; const d = hypot(q.x - ear.x, q.y - ear.y, ear.h); if (d > 1000) continue; const L = law('drum', d) * (.5 + R()) * (q.act === 'charge' ? 2.5 : 1) * (E.kin(q.nation) === lastKin ? .5 : 1); if (L < best) continue; const what = plays(q, s), k = what && E.signal(q, what); if (k) { best = L; u = q; key = k; } }
    if (!u) { rest = P + 1.5; return; } const S = E.scores[key]; if (S.steps && E.kin(u.nation) !== 'tr' && (!E.fifes(u) || (melody.get(key) || 0) > P)) key += '~' + (tune0 = (tune0 + 1) % 3);      // the melody once in a while, else the drums alone: no piece wears out
    const b = tuneOf(key); if (!b) { rest = P + .4; tune0 = (tune0 + 2) % 3; return; } lastKin = E.kin(u.nation); melody.set(key, P + V.again * (.7 + R() * .6));
    const o = open('tune', 'tune'), q = ac.createBufferSource(); q.buffer = b; q.connect(o.g); q.start(T() + .02); o.src.add(q); q.onended = () => o.src.delete(q); tune = { o, unit: u.id, key, from: P, seen: P, long: b.duration }; place(o, u.x, u.y, law('drum', where(u.x, u.y))); started++; }; let tune0 = 0, lastKin = '';

  // ---------- wind, rain, thunder ----------
  const skyOf = { wind: null, rain: null, gust: 1, goal: 1, turn: 0, bolt: 0 };
  const sky = (w, dt) => { w = w || {}; for (const k of ['wind', 'rain']) if (!skyOf[k] && bank.get(k)) { const q = ac.createBufferSource(), g = gain(0, air); q.buffer = bank.get(k); q.loop = true; q.connect(g); q.start(T(), R() * 8); skyOf[k] = { q, g, v: -1 }; }
    if (P > skyOf.turn) { skyOf.turn = P + 2 + R() * 5; skyOf.goal = .6 + R() * .8; } skyOf.gust += (skyOf.goal - skyOf.gust) * min(1, dt / 1.8); const v = hypot(...(w.wind || [0, 0])), up = 1 + .5 * ease(5, 300, ear.eh), to = { wind: clamp(.012 + .0075 * v, 0, .13) * skyOf.gust * up, rain: pow(clamp(w.rain || 0), .7) * .15 * (1 - .5 * ease(30, 600, ear.eh)) };
    for (const k in to) if (skyOf[k] && abs(to[k] - skyOf[k].v) > .001) { skyOf[k].v = to[k]; glide(skyOf[k].g.gain, to[k], .5); }
    const storm = w.thunder || w.storm || 0; if (storm > 0) { if (!skyOf.bolt) skyOf.bolt = P + 4 + R() * 12; if (P > skyOf.bolt) { skyOf.bolt = P + (12 + R() * 40) / clamp(storm, .2, 1); play(choose('thunder', 2), { L: (.1 + R() * .3) * clamp(storm, .3, 1), pan: R() * 1.4 - .7, lp: 400 + R() * 3000, rate: .85 + R() * .3, send: .2, to: air, stay: true }); } } else skyOf.bolt = 0; };

  // ---------- the clock of the battle: running, standing, jumping ----------
  let seen = new WeakSet(), known = new Map(), now = null, real = null, rate = 1, still = 0, paused = true, asleep = false, jumps = 0, skim = -9, hushed = true;
  const name = e => `${e.kind}|${e.t}|${Math.round(e.x)}|${Math.round(e.y)}|${e.gun ?? ''}|${e.unit ?? ''}`;
  const forget = (s, old) => { for (const e of s.events || []) if (e.t <= s.now) { seen.add(e); if (e.t > s.now - 400) known.set(name(e), e.t); } };      // all that is past counts as heard
  const clear = () => { due.length = 0; for (const v of [...voices]) { end(v, .05); if (asleep) { voices.delete(v); (v.p || v.g).disconnect(); } } for (const o of [...lasting.values()]) { shut(o, .06); if (asleep) o.p.disconnect(); }      // in a sleeping context nothing ends: cut the wire
    tune = null; pending = null; hot.clear(); acts.clear(); moved.clear(); motion.clear(); cheered.clear(); tired = min(tired, .04); for (const b of beds) b.e = 0; rest = P + 2 + R() * 3; };
  const sleep = () => { if (paused) return; paused = true; glide(gate.gain, 0, .05); still = clock(); };
  const wake = () => { if (!paused) return; paused = false; if (asleep && live) { asleep = false; waking = clock(); wakeUp(ac); } gate.gain.cancelScheduledValues(T()); glide(gate.gain, 1, .1); };
  const doze = t => { if (paused && !asleep && live && t - still > .45 && !menuOn && ac.state === 'running') { asleep = true; ac.suspend().catch(() => {}); } };
  let menuOn = false, lastLook = 0, waking = -9;
  const hear = (s, view) => {
    const t = clock(); if (!s) return; if (real === null) real = t; const dt = clamp(t - real, 0, .5); real = t; hushed = false;
    if (live && ac.state !== 'running' && !asleep && t - waking > 1) { now = null; return; }      // not yet allowed to sound: nothing is saved up for later
    if (!land) echoes();
    openBeds(); stand(view || ear, s.weather);
    const dn = now === null ? NaN : s.now - now, jump = !(dn >= 0 && dn <= 16 + dt * V.skim * 1.3); now = s.now;
    if (jump) { clear(); seen = new WeakSet(); known.clear(); forget(s); jumps = dn === dn ? min(3, jumps + 1) : 0; if (dn > 0) skim = t; rate = 1; units.clear(); for (const u of s.units) { units.set(u.id, u); acts.set(u.id, u.act); } if (dn > 0 && jumps > 1 && dt > 0) { wake(); still = t; } else if (!paused) { still = t; } }
    else if (dn > 0) { if (paused) rate = clamp(dn / max(dt, .008), .2, 100); wake(); still = t; if (dt > 0) rate += (clamp(dn / dt, .2, 200) - rate) * min(1, dt / .5); jumps = max(0, jumps - dt * 2); }
    else if (!paused && t - still > .3) sleep();
    if (paused) { doze(t); return; }
    P += dt; const w = max(AGE * rate, 7);
    if (!jump) {
      const L = s.events || []; let many = new Map(); for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.t < now - w) break; if (seen.has(e)) { if (!many.size) break; continue; } if (e.t > now) continue; seen.add(e); const k = name(e); if (known.has(k)) continue; known.set(k, e.t); if (!many.has(e.t)) many.set(e.t, []); many.get(e.t).push(e); }
      units.clear(); for (const u of s.units) units.set(u.id, u); for (const g of many.values()) { const q = g.map(e => [hash(e.kind, e.t, e.x, e.y, e.gun), e]).sort((a, b) => a[0] - b[0]), n = q.length; q.forEach(([h, e], i) => event(e, now, n > 2, (i + h) / n)); }      // strewn evenly, or chance makes holes and heaps
      if (known.size > 9000) for (const [k, t] of known) if (t < now - w - 30) known.delete(k);
    }
    // what reaches the ear in this moment, the loudest first served by the gates
    const fade = exp(-dt / 1.4); for (const k in gates) gates[k].n *= exp(-dt); let n = 0; for (let i = 0; i < due.length; i++) { const q = due[i]; if (q.at <= P + .1) say[q.what](q, max(0, q.at - P)); else due[n++] = q; } due.length = n;
    for (const o of lasting.values()) if (o.L) used += o.L * o.L * .12 * dt; for (const b of beds) used += b.g.gain.value ** 2 * .25 * dt; const k = V.ease[2]; tired = tired * exp(-dt / k) + used / k; used = 0; glide(habit.gain, clamp(pow(V.ease[0] / max(tired, V.ease[0]), V.ease[1]), .3, 1), .6);
    if (!jump && (P - lastLook > .12 || P < lastLook)) { look(s, P < lastLook ? .12 : P - lastLook); doings(s); bandstand(s); trackMoves(s); lastLook = P; } keepUp(); sky(s.weather, dt);
    const dim = t - skim < .6 ? 1 : 0; for (const b of beds) { b.e *= fade; const top = V.beds.most, g = V.beds[b.kind] * sqrt(b.e / 1.4); glide(b.g.gain, dim ? .035 : top * (1 - exp(-g / top)), .35); if (b.lp) glide(b.f.frequency, clamp(b.lp, 350, 2200), .5); }
  };
  const quiet = () => { if (hushed) return; hushed = true; sleep(); clear(); now = null; hot.clear(); known.clear(); seen = new WeakSet(); };

  // ---------- one piece for the menu through the desk ----------
  let menuSrc = null; const menuTune = key => { if (menuSrc) { const o = menuSrc; menuSrc = null; menuOn = false; glide(o.g.gain, 0, .5); try { o.q.stop(T() + 3); } catch { /* over */ } } if (!key) return; menuOn = true; const go = tries => { if (!menuOn) return; const b = tuneOf(key); if (!b) { if (tries) setTimeout(go, 200, tries - 1); return; } if (live && ac.state !== 'running') { asleep = false; wakeUp(ac); } const q = ac.createBufferSource(), g = gain(0, menuBus); q.buffer = b; q.connect(g); g.gain.setTargetAtTime(.5, T(), .5); q.start(); menuSrc = { q, g }; q.onended = () => { if (menuSrc && menuSrc.q === q) { menuSrc = null; menuOn = false; } }; }; go(50); };

  set({});
  return { ac, hear, quiet, set, echoes, get asleep() { return asleep; }, get vol() { return vol; }, menuTune, sleep, nap() { sleep(); doze(clock()); }, gate, say, later, where, law, play, stats: () => ({ voices: voices.size, lasting: lasting.size, due: due.length, started, dropped, stolen, peak: T_.peak, tired: +tired.toFixed(3), habit: +habit.gain.value.toFixed(2), rate, paused, asleep, P, tune: tune && tune.key, beds: beds.map(b => +b.g.gain.value.toFixed(3)), gates: Object.fromEntries(Object.entries(gates).map(([k, g]) => [k, +g.n.toFixed(1)])) }),
    // for the test page: one sound at a place, without a battle
    try(what, q) { wake(); still = clock(); stand(q.view || ear, {}); if (what === 'tune') { const go = n => { const b = tuneOf(q.key); if (!b) return n && setTimeout(go, 100, n - 1); play(b, { L: law('drum', where(q.x, q.y)) * 1.5, pan: spot.pan, lp: spot.lp * 1.3, send: .15, to: musicDuck, stay: true }); }; go(80); return; } if (what === 'stream') { const d = where(q.x, q.y); play(bank.get(q.name), { L: law(q.kind, d), pan: spot.pan, lp: spot.lp * 1.3, send: .12, to: duck }); return; } say[what](q, lag(where(q.x ?? q.e.x, q.y ?? q.e.y))); } };
};

// ---------- the one pair of ears of the page ----------
const KEEP = 'ears'; const wakeUp = ac => { try { const p = ac.resume(); if (p) p.catch(() => {}); } catch { /* closed */ } };
let me = null, song = null, sink = 0, heard = 0, vol = { master: .8, battle: 1, music: .7, air: .7, mute: false };
try { const o = JSON.parse(localStorage.getItem(KEEP) || '{}'); for (const k in vol) if (typeof o[k] === typeof vol[k]) vol[k] = k === 'mute' ? o[k] : clamp(o[k] || 0); } catch { /* nothing kept, or not allowed */ }
const songLoud = () => vol.mute ? 0 : clamp(vol.master * vol.master * vol.music * vol.music * 1.4);
const start = () => { if (me) return me; const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return null; if (!can()) return null; E.load(); try { me = E.me = E.make(new C({ latencyHint: 'playback' })); } catch { return null; } me.set(vol); return me; };      // some machines have no sound at all
let wanted = null, allowed = false, tried = 0;
// running again after a click, a call on the telephone, another program that took the loudspeaker ('interrupted'); a context that is gone for good is replaced
const revive = () => { if (!me || document.hidden) return; if (me.ac.state === 'closed') { me = E.me = null; start(); } else if (me.ac.state !== 'running' && !me.asleep) wakeUp(me.ac); };
const unlock = () => { allowed = true; start(); revive(); if (wanted !== null) { const w = wanted; wanted = null; E.menu(w); } };
if (typeof document !== 'undefined') {
  const here = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : 'sound/';
  for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(e, unlock, { passive: true, capture: true });
  // a tab nobody looks at is silent; and when the page stops calling (a dialog, another view), so is the battle
  document.addEventListener('visibilitychange', () => { if (me) { if (document.hidden) { me.sleep(); me.ac.suspend().catch(() => {}); } else revive(); } if (song && !song.ended) document.hidden ? song.pause() : song.play().catch(() => {}); });
  setInterval(() => { if (me && heard && performance.now() - heard > 1000) me.nap(); if (allowed && me && me.ac.state !== 'running' && performance.now() - tried > 2000) { tried = performance.now(); revive(); } }, 250);
  const FILE = { fr: 'fr', uk: 'gb', gb: 'gb', pt: 'gb', ru: 'ru', tr: 'ot', ot: 'ot', at: 'at', pr: 'pr', bw: 'pr', es: 'es', pl: 'pl' };
  E.menu = key => {
    clearInterval(sink); wanted = null; const old = song; song = null; if (old) { const t = setInterval(() => { if (old.volume > .02) old.volume -= .02; else { old.pause(); old.src = ''; clearInterval(t); } }, 60); } if (me) me.menuTune(null); if (!key) return;
    if (!allowed) { wanted = key; return; }
    if (E.scores && E.scores[key]) { const m = start(); if (m) m.menuTune(key); return; } const f = FILE[key]; if (!f) return;
    const a = song = new Audio(`${here}../music/${f}.mp3`); a.volume = 0; a.onerror = () => { if (song === a && E.scores) { song = null; const m = start(), k = E.score(key, 'march'); if (m && k) m.menuTune(k); } }; a.play().catch(() => {}); sink = setInterval(() => { const to = songLoud(); a.volume = min(to, a.volume + .02); if (a.volume >= to) clearInterval(sink); }, 60); };
}
Object.assign(E, {
  hear(state, view) { heard = performance.now(); if (me) me.hear(state, view); },
  quiet() { heard = 0; if (me) me.quiet(); },
  get: () => ({ ...vol }),
  set(o) { for (const k in o) if (k in vol) vol[k] = k === 'mute' ? !!o[k] : clamp(+o[k] || 0); try { localStorage.setItem(KEEP, JSON.stringify(vol)); } catch { /* not kept */ } if (me) me.set(vol); if (song) song.volume = songLoud(); for (const f of watch) f(); },
  stats: () => me ? me.stats() : null,
  panel() {
    const d = document.createElement('div'), all = [], n = ++panels; d.className = 'ears'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Sound'); d.style.cssText = 'display:grid;grid-template-columns:max-content minmax(0,1fr);gap:4px 12px;align-items:center;max-width:420px';
    for (const [k, t] of [['master', 'All sound'], ['battle', 'Battle'], ['music', 'Drums and music'], ['air', 'Wind and rain']]) { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'range'; i.min = 0; i.max = 1; i.step = .05; i.id = `ears-${n}-${k}`; i.style.cssText = 'width:100%;min-width:0;height:36px;margin:0;accent-color:#7a5a2c'; l.htmlFor = i.id; l.textContent = t; i.oninput = () => E.set({ [k]: +i.value, ...(k === 'master' && vol.mute ? { mute: false } : {}) }); all.push(() => { i.value = vol[k]; i.style.opacity = vol.mute ? .5 : 1; i.setAttribute('aria-valuetext', `${Math.round(vol[k] * 100)} per cent${vol.mute ? ', sound is off' : ''}`); }); d.append(l, i); }
    const b = document.createElement('button'); b.type = 'button'; b.style.cssText = 'grid-column:1 / 3;min-height:40px'; b.onclick = () => E.set({ mute: !vol.mute }); all.push(() => { b.textContent = vol.mute ? 'Turn the sound on' : 'Turn the sound off'; }); d.append(b);
    const f = () => { if (!d.isConnected && d.was) return watch.delete(f); if (d.isConnected) d.was = true; for (const g of all) g(); }; watch.add(f); f(); return d; },
});
const watch = new Set(); let panels = 0;
})();
