// Every sound is made here from noise and tones, so there are no sound files to load. Nothing plays before the first click, because
// browsers do not allow it. SOUND.volley(x, k): x is where it happens, -1 left to 1 right, k how near it is.
(() => {
const R = Math.random, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let ac = null, out = null, echo = null, noise = null, level = 1;
const VOL = [0, .45, .95];
// k: another audio context, for the test that renders the sounds without speakers
function open(k) { if (ac && !k) return; const C = window.AudioContext || window.webkitAudioContext; if (!k && !C) return; ac = k || new C(); out = ac.createGain(); out.gain.value = VOL[level]; const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.attack.value = .002; c.release.value = .18; out.connect(c); const end = ac.createGain(); end.gain.value = .8; c.connect(end); end.connect(ac.destination);
  const n = ac.sampleRate * 2, b = noise = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
  // the fields answer: a short dark echo
  const m = ac.sampleRate * 1.5 | 0, e = ac.createBuffer(2, m, ac.sampleRate); for (let ch = 0; ch < 2; ch++) { const q = e.getChannelData(ch); let l = 0; for (let i = 0; i < m; i++) { const t = i / m; l += ((R() * 2 - 1) - l) * (.5 - .42 * t); q[i] = l * Math.pow(1 - t, 3.2) * (i < 900 ? 0 : 1); } } const v = ac.createConvolver(); v.buffer = e; echo = ac.createGain(); echo.gain.value = .5; echo.connect(v); v.connect(out); }
const ready = () => ac && level > 0 && (ac.state === 'running' || ac.startRendering);
const spot = (x, wet) => { const g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null; if (p) { p.pan.value = clamp(x, -1, 1) * .75; g.connect(p); p.connect(out); if (wet) { const w = ac.createGain(); w.gain.value = wet; p.connect(w); w.connect(echo); } } else g.connect(out); return g; };
// a burst of filtered noise; a tone that slides from one pitch to another
function hiss(to, t, { type = 'bandpass', f = 1000, f2 = f, q = .8, a = .002, d = .1, v = 1 }) { const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (f2 !== f) l.frequency.exponentialRampToValueAtTime(f2, t + a + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); s.connect(l); l.connect(g); g.connect(to); s.start(t, R() * 1.4); s.stop(t + a + d + .02); }
function tone(to, t, { type = 'sine', f = 200, f2 = f, a = .003, d = .2, v = .5 }) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + a + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); o.connect(g); g.connect(to); o.start(t); o.stop(t + a + d + .02); }
const snare = (to, t, v) => { hiss(to, t, { f: 2600, q: .6, d: .07, v: v * .8 }); tone(to, t, { type: 'triangle', f: 210, f2: 150, d: .06, v: v * .5 }); };
const horn = (to, t, f, d, v) => { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(700, t); l.frequency.linearRampToValueAtTime(2300, t + .05); l.frequency.linearRampToValueAtTime(1300, t + d); l.connect(to); for (const [m, w] of [[1, 1], [1.004, .6]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * m * .97, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .03); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * w, t + .025); g.gain.setValueAtTime(v * w * .8, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(l); o.start(t); o.stop(t + d + .02); } };
const P = {
  // forty muskets do not go off together: a ragged crackle, then the roll of it over the fields
  volley(t, x, k) { const g = spot(x, .8), n = 20; for (let i = 0; i < n; i++) { const s = t + (i < 4 ? R() * .05 : Math.pow(R(), 1.3) * .34), v = k * (.30 + R() * .34); hiss(g, s, { f: 1500 + R() * 1900, f2: 420, q: .5, a: .001, d: .05 + R() * .05, v }); if (i % 3 === 0) tone(g, s, { f: 190 + R() * 50, f2: 62, d: .09, v: v * .75 }); } hiss(g, t, { type: 'lowpass', f: 900, f2: 160, d: .75, a: .03, v: k * .42 }); },
  cannon(t, x, k) { const g = spot(x, 1); tone(g, t, { f: 118, f2: 29, d: .62, v: k * 1.1 }); tone(g, t, { type: 'triangle', f: 240, f2: 48, d: .16, v: k * .6 }); hiss(g, t, { f: 2100, f2: 300, q: .4, a: .001, d: .13, v: k * .9 }); hiss(g, t + .01, { type: 'lowpass', f: 1300, f2: 90, d: 1.15, v: k * .75 }); },
  // a shell on its way: d seconds, and the burst at the end of it
  shell(t, x, k, d) { const g = spot(x, .3); tone(g, t, { f: 1250, f2: 420, a: d * .6, d: d * .4, v: k * .10 }); P.burst(t + d, x, k); },
  rocket(t, x, k, d) { const g = spot(x, .3); hiss(g, t, { f: 900, f2: 2600, q: 1.1, a: d * .35, d: d * .6, v: k * .5 }); P.burst(t + d, x, k); },
  burst(t, x, k) { const g = spot(x, .8); tone(g, t, { f: 96, f2: 34, d: .36, v: k * .8 }); hiss(g, t, { type: 'lowpass', f: 2400, f2: 160, d: .5, v: k * .65 }); for (let i = 0; i < 6; i++) hiss(g, t + .08 + R() * .35, { f: 700 + R() * 1500, q: 3, d: .03, v: k * .12 }); },
  // men are hit: the heavier, the deeper
  hit(t, x, k, d) { const g = spot(x, .25), n = clamp(d, 1, 5); tone(g, t, { f: 150 - n * 8, f2: 48, d: .13 + n * .02, v: k * (.4 + n * .09) }); for (let i = 0; i < n + 1; i++) hiss(g, t + i * .035 + R() * .02, { f: 420 + R() * 500, q: 1.2, d: .06, v: k * .34 }); },
  steps(t, x, k, d) { const g = spot(x, .12); for (let s = 0, i = 0; s < d; s += .29, i++) for (let j = 0; j < 4; j++) hiss(g, t + s + R() * .035, { type: 'lowpass', f: 520 + R() * 260, d: .05, v: k * .13 }); for (let s = 0, i = 0; s < d; s += .145, i++) if ('1011'[i % 4] === '1') snare(g, t + s, k * (i % 4 ? .055 : .11)); },
  hooves(t, x, k, d) { const g = spot(x, .2); for (let s = 0; s < d; s += .235) for (const [o, v] of [[0, .8], [.062, .6], [.12, 1]]) for (let j = 0; j < 2; j++) { const q = t + s + o + R() * .022; tone(g, q, { f: 128 + R() * 40, f2: 58, d: .05, v: k * .24 * v }); hiss(g, q, { f: 780 + R() * 500, q: 1.4, d: .025, v: k * .12 * v }); } },
  wheels(t, x, k, d) { const g = spot(x, .15); for (let s = 0; s < d; s += .11) hiss(g, t + s + R() * .03, { f: 240 + R() * 260, q: 2.2, a: .012, d: .09, v: k * .17 }); },
  steel(t, x, k, d) { const g = spot(x, .4); for (let s = 0; s < d; s += .07 + R() * .12) { const f = 1900 + R() * 1500, v = k * (.04 + R() * .06); for (const m of [1, 1.51, 2.37, 3.1]) tone(g, t + s, { type: 'triangle', f: f * m, f2: f * m * .985, a: .001, d: .10 + R() * .16, v: v / m }); hiss(g, t + s, { f: 3200, q: .7, a: .001, d: .02, v: v * 1.4 }); if (R() < .4) tone(g, t + s, { f: 130, f2: 60, d: .08, v: k * .2 }); } },
  // a shout from many throats
  cheer(t, x, k, d) { const g = spot(x, .6), l = [[640, 5, 1], [1080, 6, .6], [2500, 5, .22]].map(([f, q, v]) => { const b = ac.createBiquadFilter(), w = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; w.gain.value = v; b.connect(w); w.connect(g); return b; }); for (let i = 0; i < 13; i++) { const o = ac.createOscillator(), e = ac.createGain(), s = t + R() * .14, f = 118 + R() * 95, n = d * (.75 + R() * .3); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, s); o.frequency.linearRampToValueAtTime(f * 1.32, s + n * .3); o.frequency.linearRampToValueAtTime(f * 1.02, s + n); e.gain.setValueAtTime(.0001, s); e.gain.linearRampToValueAtTime(k * .13, s + .07); e.gain.linearRampToValueAtTime(.0001, s + n); o.connect(e); l.forEach(b => e.connect(b)); o.start(s); o.stop(s + n + .02); } hiss(g, t, { f: 1100, q: .7, a: .12, d, v: k * .1 }); },
  roll(t, x, k, d) { const g = spot(x, .25), n = d / .042 | 0; for (let i = 0; i < n; i++) snare(g, t + i * .042 + R() * .005, k * (.07 + .17 * i / n)); snare(g, t + d + .02, k * .5); tone(g, t + d + .02, { f: 100, f2: 55, d: .2, v: k * .4 }); },
  tap(t, x, k) { const g = spot(x, .1); snare(g, t, k * .16); tone(g, t, { f: 175, f2: 110, d: .07, v: k * .16 }); },
  undo(t, x, k) { hiss(spot(x), t, { f: 1700, f2: 800, q: 1, a: .02, d: .09, v: k * .16 }); },
  waver(t, x, k) { const g = spot(x, .4); horn(g, t, 392, .15, k * .09); horn(g, t + .16, 330, .3, k * .09); },
  rally(t, x, k) { const g = spot(x, .4); [392, 523, 659].forEach((f, i) => horn(g, t + i * .11, f, i > 1 ? .3 : .11, k * .08)); },
  lost(t, x, k) { const g = spot(x, .6); tone(g, t, { f: 82, f2: 36, d: .7, v: k * .8 }); hiss(g, t, { type: 'lowpass', f: 700, f2: 100, d: .6, v: k * .4 }); for (let i = 0; i < 3; i++) snare(g, t + .12 + i * .16, k * .16); },
  take(t, x, k) { const g = spot(x, .4); [523, 523, 659, 784].forEach((f, i) => horn(g, t + [0, .13, .24, .36][i], f, i > 2 ? .45 : .11, k * .09)); },
  win(t) { const g = spot(0, .5); [392, 523, 659, 784, 659, 784].forEach((f, i) => { const s = t + [0, .18, .36, .54, .9, 1.08][i], d = [.16, .16, .16, .32, .16, .9][i]; horn(g, s, f, d, .11); horn(g, s, f / 2, d, .06); }); P.roll(t + .1, 0, .7, .9); },
  lose(t) { const g = spot(0, .6); [392, 349, 311, 262].forEach((f, i) => horn(g, t + i * .36, f, i > 2 ? 1.1 : .33, .09)); for (let i = 0; i < 4; i++) tone(g, t + i * .36, { f: 88, f2: 42, d: .4, v: .4 }); },
};
const SOUND = { P, open, get level() { return level; }, set(l) { level = clamp(l | 0, 0, 2); if (out) out.gain.value = VOL[level]; if (tune) tune.muted = !level; } };
// an old recording of a nation's march: it plays once, and march() without a nation lets it die away
let tune = null, sink = 0;
SOUND.march = (n, vol = .5) => { clearInterval(sink); const old = tune; tune = null; if (old) { let v = old.volume; const t = setInterval(() => { v -= .02; if (v > 0) old.volume = v; else { old.pause(); old.src = ''; clearInterval(t); } }, 60); } if (!n || !level) return; const a = tune = new Audio(`music/${n}.mp3`); a.volume = 0; const p = a.play(); if (p) p.catch(() => {}); sink = setInterval(() => { a.volume = Math.min(vol, a.volume + .02); if (a.volume >= vol) clearInterval(sink); }, 60); };
Object.defineProperty(SOUND, 'tune', { get: () => tune });
const LOUD = { volley: 1.9, steps: 3.2, wheels: 5, hooves: 1.7, cheer: 1.9, steel: 1.7, hit: 1.6, undo: 2.4, tap: 1.4, waver: 1.7, rally: 1.9, take: 1.8 };
for (const k in P) SOUND[k] = (x = 0, v = 1, d = .8, late = 0) => { if (ready()) P[k](ac.currentTime + .01 + late, x, v * (LOUD[k] || 1), d); };
const wake = () => { try { open(); if (ac && ac.state === 'suspended') ac.resume(); } catch { /* no sound here */ } };
for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, wake, { passive: true });
document.addEventListener('visibilitychange', () => { if (ac && document.hidden) ac.suspend(); if (tune) document.hidden ? tune.pause() : tune.play().catch(() => {}); });
window.SOUND = SOUND;
})();
