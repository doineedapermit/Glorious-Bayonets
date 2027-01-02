// Owner: camera-picture: the eye and its controls.
// One eye, no modes: from a man on horseback up to a bird's view of the whole field, and a spyglass for what is far away.
//   drag on the ground   the ground stays under the finger           drag on the sky or the far distance, or with the right button   turn the head
//   wheel, pinch         nearer to or farther from that very place    twist, two fingers up and down                                    turn and tilt about it
//   W A S D, arrows      walk or glide, faster from higher up (Shift: faster)     Q E turn    R F up and down    T G look up and down
//   Z or middle button   the spyglass (the wheel then changes its power)           Home  back to the general's hill    Backspace  back to the view before
// What it keeps by itself: the eye stays above ground, roofs and the crest just ahead, inside the field, and the picture never ends in bare sky.
// Calls: go(to, seconds), home(seconds), back(seconds), glass(on, power), follow(unit id or null), view, dragged (true if the last press was a drag: then it was no click),
//   keys = false to leave the keyboard to the page, hold = true to take no input at all.
(() => {
const F = FIELD, { clamp, lerp, ease, turn } = F, { PI, sin, cos, tan, atan, atan2, asin, hypot, min, max, abs, exp, log, pow, sqrt } = Math, DEG = PI / 180, EYE = 1.6;

// how a general tilts his head by himself as he rises: angle below the horizon at which one looks at a place this many metres away
const ease0 = [[6, 2], [40, 3.5], [150, 6], [400, 12], [900, 20], [2000, 32], [5000, 50], [12000, 68]];
const habit = d => { const A = ease0; if (d <= A[0][0]) return A[0][1] * DEG; for (let i = 1; i < A.length; i++) if (d < A[i][0]) return lerp(A[i - 1][1], A[i][1], log(d / A[i - 1][0]) / log(A[i][0] / A[i - 1][0])) * DEG; return A[A.length - 1][1] * DEG; };
const power = fov => tan(22.5 * DEG) / tan(fov * DEG / 2), lens = p => 2 * atan(tan(22.5 * DEG) / p) / DEG;      // 45 degrees counts as the naked eye

F.module('camera', field => {
  const cam = field.lens, el = field.gl.domElement, half = (field.map.size || 12800) / 2 - 150, H = (x, y) => field.land ? field.land.height(x, y) : 0;
  // the ground as the eye feels it: close to it every fold counts, from high up only the lie of the land, so that one does not bob along
  const RING = Array.from({ length: 8 }, (_, i) => [cos(i * PI / 4), sin(i * PI / 4)]), lie = (x, y, h) => { const r = clamp(h * .8 - 4, 0, 900), g = H(x, y); if (r <= 0) return g; let s = g; for (const [c, q] of RING) s += H(x + c * r, y + q * r); return s / 9; };
  const roof = (x, y) => { const B = field.buildings && field.buildings.blocks; if (!B) return 0; for (let i = 0; i < B.length; i++) { const b = B[i], dx = x - b.x, dy = y - b.y; if (dx * dx + dy * dy > 1600) continue; const c = cos(b.yaw), s = sin(b.yaw); if (abs(dx * c + dy * s) < b.l / 2 + 1.5 && abs(dy * c - dx * s) < b.w / 2 + 1.5) return min(16, max(b.l, b.w) * .7 + 3); } return 0; };
  // never in the ground, in a house, or with the nose against a bank
  const floor = (x, y) => { let g = H(x, y) + EYE; for (const [c, s] of RING) g = max(g, H(x + c * 2.5, y + s * 2.5) + .9); return g + roof(x, y); };
  const altitude = (x, y, h) => max(floor(x, y), lie(x, y, h) + h), lift = (x, y, z) => { let h = max(EYE, z - H(x, y)); for (let i = 0; i < 6; i++) h = max(EYE, h + (z - lie(x, y, h) - h) * .9); return h; };      // height over the lie of the land <-> metres above the sea

  // v: where the eye is now. w: where it wants to be. h is metres over the lie of the land
  const v = { x: 0, y: -500, h: 60, yaw: PI / 2, pitch: -.1, fov: 45 }, w = { ...v }, out = { x: 0, y: 0, h: 0, yaw: 0, pitch: 0, fov: 45 }, past = [];
  let flight = null, home = null, follow = null, glass = 0, glassOn = false, glassPower = 6, naked = 45, soft = 12, roofed = 0, last = null, set = false;
  const copy = o => ({ x: o.x, y: o.y, h: o.h, yaw: o.yaw, pitch: o.pitch, fov: o.fov });
  const tame = o => { o.x = clamp(o.x, -half, half); o.y = clamp(o.y, -half, half); o.h = clamp(o.h, EYE, 4200); o.fov = clamp(o.fov, 1.5, 75); const t = atan(tan(o.fov * DEG / 2)); o.pitch = clamp(o.pitch, -PI / 2 + .01, max(.05, min(.5, t * .8 + .1))); };
  // the same view as an eye and a place looked at: what go() takes -> x y h yaw pitch fov
  const read = to => { const g = { ...copy(w), fov: to.fov || naked }; if (to.unit !== undefined) { const u = field.state.units.find(q => q.id === to.unit); if (u) { const d = to.far || 260, a = to.yaw ?? w.yaw, e = habit(d) + .03; to = { eye: [u.x - cos(a) * d * cos(e), u.y - sin(a) * d * cos(e), 0], at: [u.x, u.y, 1.5], fov: to.fov, z: H(u.x, u.y) + d * sin(e) + 2 }; } }
    if (to.eye) { [g.x, g.y] = to.eye; const z = to.z ?? H(g.x, g.y) + max(EYE, to.eye[2]), a = to.at, dx = a[0] - g.x, dy = a[1] - g.y; g.h = lift(g.x, g.y, z); g.yaw = atan2(dy, dx); g.pitch = atan2(H(a[0], a[1]) + (a[2] || 0) - altitude(g.x, g.y, g.h), hypot(dx, dy)); } else for (const k of ['x', 'y', 'h', 'yaw', 'pitch', 'fov']) if (to[k] !== undefined) g[k] = to[k]; g.pitch = clamp(g.pitch, -PI / 2 + .01, 1.2); return g; };
  const stow = () => { const p = past[past.length - 1]; if (!p || hypot(p.x - w.x, p.y - w.y) > 30 + w.h * .1 || abs(p.h - w.h) > w.h * .2 || abs(turn(p.yaw, w.yaw, 1) - p.yaw) > .2) { past.push(copy(w)); if (past.length > 30) past.shift(); } };
  const fly = (g, seconds) => { const way = hypot(g.x - v.x, g.y - v.y); if (!seconds) { Object.assign(v, g); Object.assign(w, g); flight = null; return; } // over the hills between, and high enough on long ways to see where one is going
    flight = { from: copy(v), to: g, seconds, t: 0, za: altitude(v.x, v.y, v.h), zb: altitude(g.x, g.y, g.h), arc: max(0, way * .16 - (v.h + g.h) * .25) }; };
  const go = (to, seconds = 0) => { const g = read(to); follow = null; if (set) stow(); glassOn = false; if (!seconds) glass = 0; naked = power(g.fov) < 1.9 ? g.fov : 45; if (!set || !home) home = copy(g); set = true; fly(g, seconds); };

  // ---------- where a point of the screen lies on the field, from the eye as it wants to be ----------
  const ray = (px, py, o = w) => { const a = tan(o.fov * DEG / 2), X = (px / max(1, el.clientWidth) * 2 - 1) * a * cam.aspect, Y = (1 - py / max(1, el.clientHeight) * 2) * a, c = cos(o.pitch), s = sin(o.pitch), f = c - Y * s, u = s + Y * c, l = sqrt(1 + X * X + Y * Y), q = cos(o.yaw), r = sin(o.yaw); return [(q * f + r * X) / l, (r * f - q * X) / l, u / l]; };
  const hit = (px, py, o = w) => { const d = ray(px, py, o), z = altitude(o.x, o.y, o.h); let a = 0; if (d[2] > .25) return null; for (let s = 2; s < 16000; a = s, s = s * 1.04 + .5) if (z + d[2] * s < H(o.x + d[0] * s, o.y + d[1] * s)) { let b = s; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; z + d[2] * m < H(o.x + d[0] * m, o.y + d[1] * m) ? b = m : a = m; } return [o.x + d[0] * b, o.y + d[1] * b, H(o.x + d[0] * b, o.y + d[1] * b), b]; } return null; };
  // bring the place p under the screen point again: from above by sliding over it, near the ground by turning the head
  const pin = (p, px, py) => { const d = ray(px, py); if (d[2] < -.2) { const s = (altitude(w.x, w.y, w.h) - p[2]) / -d[2], z = altitude(w.x, w.y, w.h); w.x = clamp(p[0] - d[0] * s, -half, half); w.y = clamp(p[1] - d[1] * s, -half, half); w.h = lift(w.x, w.y, max(z, floor(w.x, w.y))); return; } for (let i = 0; i < 3; i++) { const d = ray(px, py), z = altitude(w.x, w.y, w.h), D = hypot(p[0] - w.x, p[1] - w.y); w.yaw += turn(0, atan2(p[1] - w.y, p[0] - w.x) - atan2(d[1], d[0]), 1); w.pitch += atan2(p[2] - z, D) - asin(clamp(d[2], -1, 1)); } };
  // nearer to p by the share k, tilting the head by habit on the way; what one aims at stays where it is on the screen
  const zoom = (k, px, py) => { const p = hit(px, py), z = altitude(w.x, w.y, w.h); if (!p) { const s = (k > 1 ? -1 : 1) * abs(log(k)) * (w.h + 12), q = k > 1 ? 1 : 0; w.x += cos(w.yaw) * s; w.y += sin(w.yaw) * s; if (q) w.h = w.h * k + 1; tame(w); return; }
    const dx = w.x - p[0], dy = w.y - p[1], dz = z - p[2], D = max(1, hypot(dx, dy, dz)), N = clamp(D * k, 7, 14000); const was = asin(clamp(dz / D, -1, 1)), a = atan2(dy, dx), kept = was / habit(D); let e = was; e = clamp(habit(N) * clamp(kept, .2, 2.6), -.2, 1.5); if (k < 1 && dz < 0) e = asin(clamp(dz / D, -1, 1));
    const x = clamp(p[0] + cos(a) * cos(e) * N, -half, half), y = clamp(p[1] + sin(a) * cos(e) * N, -half, half); w.x = x; w.y = y; w.h = clamp(lift(x, y, max(floor(x, y), p[2] + sin(e) * N)), EYE, 4200); w.pitch += was - e; tame(w); pin(p, px, py); tame(w); };
  // round the place p, and steeper or flatter onto it
  const orbit = (p, da, de, px, py) => { if (!p) { w.yaw += da * .6; w.pitch -= de * .6; tame(w); return; } const z = altitude(w.x, w.y, w.h), dx = w.x - p[0], dy = w.y - p[1], D = max(2, hypot(dx, dy, z - p[2])), a = atan2(dy, dx) + da, was = asin(clamp((z - p[2]) / D, -1, 1)), e = clamp(was + de, .015, 1.5), x = p[0] + cos(a) * cos(e) * D, y = p[1] + sin(a) * cos(e) * D; if (abs(x) > half || abs(y) > half) return; w.x = x; w.y = y; w.h = lift(x, y, max(floor(x, y), p[2] + sin(e) * D)); w.yaw += da; w.pitch += was - e; tame(w); pin(p, px, py); tame(w); };

  // ---------- hands ----------
  const api = { go, view: out, dragged: false, keys: true, hold: false, hits: hit, home: (s = 1.6) => { if (home) { stow(); follow = null; glassOn = false; fly({ ...home }, s); } }, back: (s = 1.2) => { const p = past.pop(); if (p) { follow = null; glassOn = false; fly(p, s); } },
    glass: (on = !glassOn, p) => { if (on && !glassOn && power(w.fov) < 1.9) naked = w.fov; glassOn = on; if (p) glassPower = clamp(p, 2.5, 20); flight = null; }, get glassed() { return glass; }, follow: id => { follow = id ?? null; last = null; } };
  const fingers = new Map(), box = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let grab = null, pair = null, trail = [0, 0];
  const mine = () => { flight = null; soft = 12; }, pinchOf = () => { const [a, b] = [...fingers.values()]; return { d: max(8, hypot(a[0] - b[0], a[1] - b[1])), a: atan2(b[1] - a[1], b[0] - a[0]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
  const on = (to, name, h) => { const k = e => { if (api.hold) return; try { h(e); } catch (x) { field.say('camera', x); } }; to.addEventListener(name, k, { passive: false }); return () => to.removeEventListener(name, k); };
  const press = (x, y, head) => { const p = !head && !glassOn && hit(x, y), D = p ? p[3] : 0; grab = { at: [x, y], from: [x, y], p: p && -ray(x, y)[2] > .035 && D < max(60, 30 * w.h) ? p : null, turn: head ? hit(el.clientWidth / 2, el.clientHeight * .5) : null, head }; };
  const drag = (x, y) => { const g = grab, dx = x - g.at[0], dy = y - g.at[1]; g.at = [x, y]; if (hypot(x - g.from[0], y - g.from[1]) > 5) api.dragged = true; if (!api.dragged) return; mine(); const k = w.fov * DEG / max(1, el.clientHeight);
    if (g.p) { soft = 30; const d = ray(x, y), z = altitude(w.x, w.y, w.h), s = min((z - g.p[2]) / max(.03, -d[2]), 40 * w.h + 60); let mx = g.p[0] - (w.x + d[0] * s), my = g.p[1] - (w.y + d[1] * s); const l = hypot(mx, my), most = 60 + w.h * 4; if (l > most) { mx *= most / l; my *= most / l; } const zz = altitude(w.x, w.y, w.h); w.x += mx; w.y += my; if (w.h > 30) w.h = lift(clamp(w.x, -half, half), clamp(w.y, -half, half), zz); follow = null; }      // drawn along with the ground, level
    else if (g.head && w.h > 60 && g.turn) orbit(g.turn, -dx * .005, dy * .004, el.clientWidth / 2, el.clientHeight / 2);      // high up one walks round what one looks at
    else { soft = 30; w.yaw += dx * k; w.pitch += dy * k; } tame(w); };
  const off = [
    on(el, 'pointerdown', e => { const p = box(e); fingers.set(e.pointerId, p); try { el.setPointerCapture(e.pointerId); } catch {} trail = [0, 0]; if (fingers.size === 1) { api.dragged = false; if (e.button === 1) { e.preventDefault(); api.glass(); return; } press(...p, e.button === 2 || e.ctrlKey || e.altKey); } else if (fingers.size === 2) { api.dragged = true; grab = null; pair = pinchOf(); pair.p = hit(pair.x, pair.y); } }),
    on(el, 'pointermove', e => { const q = fingers.get(e.pointerId); if (!q) return; const p = box(e); fingers.set(e.pointerId, p); if (pair && fingers.size >= 2) { mine(); soft = 25; const n = pinchOf(), k = pair.d / n.d, t = turn(pair.a, n.a, 1) - pair.a, up = n.y - pair.y, side = n.x - pair.x; if (glassOn) { glassPower = clamp(glassPower / k, 2.5, 20); w.yaw += side * w.fov * DEG / el.clientHeight; w.pitch += up * w.fov * DEG / el.clientHeight; tame(w); } else { if (abs(k - 1) > .001) zoom(k, n.x, n.y); const c = hit(n.x, n.y); orbit(c, t - side * .002, up * .004, n.x, n.y); } Object.assign(pair, n); } else if (grab) drag(...p); }),
    ...['pointerup', 'pointercancel'].map(n => on(el, n, e => { fingers.delete(e.pointerId); pair = null; grab = null; if (fingers.size === 1) { const p = [...fingers.values()][0]; press(...p, false); } })),
    on(el, 'contextmenu', e => e.preventDefault()),
    on(el, 'dblclick', e => { const p = hit(...box(e)); if (!p || api.dragged) return; stow(); const D = p[3], N = max(25, D * .35), a = atan2(w.y - p[1], w.x - p[0]), d = habit(N) + .02, x = p[0] + cos(a) * N * cos(d), y = p[1] + sin(a) * N * cos(d); fly(read({ eye: [x, y, 0], z: max(floor(x, y), p[2] + sin(d) * N), at: [p[0], p[1], 1] }), 1.2); }),
    on(el, 'wheel', e => { e.preventDefault(); mine(); const n = clamp(e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 300 : 1), -240, 240); if (glassOn) glassPower = clamp(glassPower * exp(-n * .0022), 2.5, 20); else zoom(exp(n * .0017), ...box(e)); }),
  ];
  const held = new Set(), typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) || (e.target || {}).isContentEditable, USE = /^(Key[WASDQERFTG]|Arrow(Up|Down|Left|Right)|Page(Up|Down)|Shift(Left|Right))$/;
  off.push(on(window, 'keydown', e => { if (!api.keys || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; if (USE.test(e.code)) { held.add(e.code); if (e.code.startsWith('Arrow') || e.code.startsWith('Page')) e.preventDefault(); } else if (!e.repeat && e.code === 'KeyZ') api.glass(); else if (!e.repeat && e.code === 'Home') { e.preventDefault(); api.home(); } else if (!e.repeat && e.code === 'Backspace') { e.preventDefault(); api.back(); } }), on(window, 'keyup', e => held.delete(e.code)), on(window, 'blur', () => { held.clear(); fingers.clear(); grab = pair = null; }));
  const key = (...k) => k.some(q => held.has(q)) ? 1 : 0;

  // ---------- each frame ----------
  const keysDo = dt => { if (!held.size) return; const f = key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown'), r = key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'), q = key('KeyQ') - key('KeyE'), u = key('KeyR', 'PageUp') - key('KeyF', 'PageDown'), t = key('KeyT') - key('KeyG'), fast = key('ShiftLeft', 'ShiftRight') ? 3.5 : 1; if (!(f || r || q || u || t)) return; mine(); soft = 7;
    const s = (7 + w.h * .9) * fast * dt, z = altitude(w.x, w.y, w.h); if (f || r) { const l = 1 / hypot(f, r); w.x += (cos(w.yaw) * f + sin(w.yaw) * r) * s * l; w.y += (sin(w.yaw) * f - cos(w.yaw) * r) * s * l; follow = null; tame(w); if (w.h > 150) w.h = lift(w.x, w.y, z); }
    const g = (glassOn ? w.fov / 45 : 1) * dt; if (q) { const p = w.h > 60 && !glassOn && hit(el.clientWidth / 2, el.clientHeight / 2); if (p) orbit(p, -q * dt * .9, 0, el.clientWidth / 2, el.clientHeight / 2); else w.yaw += q * g * 1.1; } if (t) w.pitch += t * g * .7; if (u) { const was = habit(w.h / .3 + 6); w.h *= exp(u * dt * .9 * sqrt(fast)); w.h += u * dt * 3; w.h = clamp(w.h, EYE, 4200); w.pitch -= (habit(w.h / .3 + 6) - was) * .8; } tame(w); };
  const shown = { z: 0 };
  const update = dt => { dt = min(dt || 0, .1); keysDo(dt);
    if (follow !== null) { const u = field.state.units.find(q => q.id === follow); if (u) { if (last) { const dx = u.x - last[0], dy = u.y - last[1]; if (hypot(dx, dy) < 400) for (const o of [v, w, flight && flight.to]) if (o) { o.x += dx; o.y += dy; } } last = [u.x, u.y]; } else follow = null; }
    w.fov += ((glassOn ? lens(glassPower) : naked) - w.fov) * (dt ? 1 - exp(-dt * 9) : flight || glassOn ? 0 : 1); glass = clamp(glass + (glassOn ? 3.5 : -4) * dt);
    if (abs(w.yaw) > 9) { const n = Math.round(w.yaw / PI / 2) * PI * 2; w.yaw -= n; v.yaw -= n; }
    let z; if (flight) { const q = flight, a = q.from, b = q.to; q.t = min(1, q.t + dt / q.seconds); const t = ease(0, 1, q.t), s = 4 * t * (1 - t); v.x = lerp(a.x, b.x, t); v.y = lerp(a.y, b.y, t); v.yaw = turn(a.yaw, b.yaw, ease(0, .9, q.t)); v.pitch = lerp(a.pitch, b.pitch, t) - min(.35, q.arc / 1500) * s; v.fov = lerp(a.fov, b.fov, t); z = max(lerp(q.za, q.zb, t) + q.arc * s, floor(v.x, v.y)); v.h = lift(v.x, v.y, z); Object.assign(w, copy(v)); if (q.t >= 1) { Object.assign(v, b); Object.assign(w, b); flight = null; } }
    else { const k = 1 - exp(-dt * soft); v.x += (w.x - v.x) * k; v.y += (w.y - v.y) * k; v.h *= pow(w.h / v.h, k); v.yaw += (w.yaw - v.yaw) * k; v.pitch += (w.pitch - v.pitch) * k; v.fov *= pow(w.fov / v.fov, k); z = altitude(v.x, v.y, v.h); }
    // a roof or a bank lifts the eye gently, not with a jerk
    const bare = lie(v.x, v.y, v.h) + v.h, up = max(0, z - bare); roofed = !dt || !shown.z || flight ? up : roofed + (up - roofed) * (1 - exp(-dt * 8)); z = max(H(v.x, v.y) + 1.5, flight ? z : bare + roofed); shown.z = z;
    out.x = v.x; out.y = v.y; out.h = z - H(v.x, v.y); out.yaw = v.yaw; out.pitch = v.pitch; out.fov = v.fov;
    cam.fov = v.fov; cam.position.set(v.x, z, -v.y); cam.rotation.set(v.pitch, v.yaw - PI / 2, 0, 'YXZ'); };
  return Object.assign(api, { update, dispose() { off.forEach(k => k()); } });
});
})();
