// The other player is a stranger: whatever comes from the wire goes through here first. Each function gives a clean copy, or null if it is not what it says it is.
// The same functions clean what we send, so that an honest order passes the other side unchanged, and both devices carry out the very same thing.
(() => {
const ONLINE = globalThis.ONLINE ||= {};
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), plain = o => !!o && typeof o === 'object' && !Array.isArray(o);
const MAX = { piece: 70000, pieces: 900, save: 24e6, orders: 4000, text: 130000, steps: 20000 };      // letters, pieces, letters, orders of one side, letters of a message, steps of one battle
const cleanName = s => typeof s !== 'string' ? '' : [...s.slice(0, 80).replace(/[\p{C}\p{Zl}\p{Zp}<>&"'`]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 20).join('').trim();
// a code, or the whole link with the code in it. No code has the letters I, L, O or the figures 0 and 1
const cleanCode = s => { s = String(s ?? '').slice(0, 2000); const m = /[#&?]join=([^&#\s]*)/.exec(s); s = (m ? m[1] : s).toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^[A-HJKMNP-Z2-9]{6}$/.test(s) ? s : null; };
const isId = s => typeof s === 'string' && /^[A-Z0-9]{10}$/.test(s);
const word = s => typeof s === 'string' && s.length > 0 && s.length <= 80 && /^[\p{L}\p{M}\p{N} _.,:;'’()\/#+-]+$/u.test(s), number = v => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e7, yes = v => typeof v === 'boolean', either = v => word(v) || number(v);

// ---------- an order ----------
const TASK = { do: word, x: number, y: number, facing: number, width: number, place: word, target: either, who: word, road: either, effort: number, name: word, behind: yes, role: word, form: word, till: number, order: number };
const WHEN = { kind: word, t: number, near: word, place: word, who: word, x: number, y: number, r: number, name: word, till: number, else: word };
const HEAD = { to: word, written: yes, bearers: number, haste: yes, freedom: word, answer: number, keep: yes, evening: yes };
const part = (o, kinds) => { if (!plain(o)) return null; const q = {}; for (const k of Object.keys(kinds)) if (own(o, k) && o[k] !== undefined && o[k] !== null) { if (!kinds[k](o[k])) return null; q[k] = typeof o[k] === 'number' ? o[k] + 0 : o[k]; } return q; };      // minus nought becomes nought: JSON has only one
const step = o => { const q = {}; if (o.task) { q.task = part(o.task, TASK); if (!q.task || !q.task.do) return null; } else return null; if (o.when) { q.when = part(o.when, WHEN); if (!q.when || !q.when.kind) return null; } return q; };
const cleanOrder = o => {
  if (!plain(o)) return null; const q = part(o, HEAD), s = q && q.to && step(o); if (!s) return null; Object.assign(q, s);
  if (o.then) { const list = Array.isArray(o.then) ? o.then : [o.then]; if (list.length > 6) return null; q.then = []; for (const t of list) { const c = plain(t) && step(t.task ? t : { task: t, when: t.when }); if (!c) return null; q.then.push(c); } if (!q.then.length) delete q.then; }
  return q;
};
// from the wire: clean already, or foreign. In what sequence the fields come does not matter: the one that cleanOrder gives is the one used
const alike = (a, b) => a === b || !!a && !!b && typeof a === 'object' && typeof b === 'object' && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => own(b, k) && alike(a[k], b[k])), sameOrder = o => { const q = cleanOrder(o); return q && alike(q, o) ? q : null; };

// ---------- what the host has chosen ----------
const PACE = [1, 300], MINUTES = [1, 60], LEVELS = ['reports', 'eye', 'clear'], THINK = [0, 3600], planOf = p => typeof p === 'string' && /^[\w-]{1,40}$/.test(p) ? p : 'historical';
const cleanSetup = s => !plain(s) || typeof s.battle !== 'string' || !/^[a-z0-9-]{1,40}$/.test(s.battle) ? null : {
  no: int(s.no, 1, 2 ** 31) ? s.no : 1, battle: s.battle, side: s.side === 1 ? 1 : 0, mode: s.mode === 'turns' ? 'turns' : 'clock', speed: number(s.speed) ? Math.min(PACE[1], Math.max(PACE[0], s.speed)) : 10, minutes: int(s.minutes, ...MINUTES) ? s.minutes : 10,
  level: LEVELS.includes(s.level) ? s.level : 'reports', think: int(s.think, ...THINK) ? s.think : 0, stops: s.stops !== false, seed: int(s.seed, 1, 2 ** 31) ? s.seed : 1, plans: [0, 1].map(i => planOf(Array.isArray(s.plans) ? s.plans[i] : null)), print: int(s.print, 0, 2 ** 32) ? s.print : 0 };

// ---------- a message ----------
const HOLDS = [null, 'evening', 'pause', 'reading'], tick = v => int(v, 0, MAX.steps);
// the cover: who says he speaks, his public number, the text and its seals. The text is sent as text, because the service takes objects apart and puts them together again in its own way, and then no seal would fit
const SEAL = { test: s => typeof s === 'string' && /^[0-9a-f]{32}$/.test(s) }, cleanCover = e => !plain(e) || !int(e.v, 1, 9999) || !isId(e.id) || typeof e.s !== 'string' || e.s.length > MAX.text ? null : { v: e.v, id: e.id, host: e.host === true, open: typeof e.open === 'string' && /^[0-9a-f]{64}$/.test(e.open) ? e.open : null, own: SEAL.test(e.own) ? e.own : null, h: SEAL.test(e.h) ? e.h : null, s: e.s };
const cleanMessage = e => {
  let m; try { m = JSON.parse(e.s); } catch { return null; } if (!plain(m)) return null; m.v = e.v; m.id = e.id; m.host = e.host;
  if ( !int(m.run, 1, 2 ** 53 - 1) || !int(m.no, 0, 2 ** 40)) return null;
  const q = { v: m.v, id: m.id, run: m.run, no: m.no, host: m.host === true, name: cleanName(m.name) || 'Your friend', mark: int(m.mark, 0, 2 ** 32) ? m.mark : -1, t: number(m.t) ? m.t : 0, bye: int(m.bye, 1, 4) ? m.bye : 0, guest: isId(m.guest) ? m.guest : null, plan: m.plan === undefined ? null : planOf(m.plan), has: int(m.has, 0, 2 ** 31) ? m.has : 0, setup: m.setup ? cleanSetup(m.setup) : null, began: m.began === true };
  q.echo = Array.isArray(m.echo) && int(m.echo[0], 0, 2 ** 53 - 1) && number(m.echo[1]) && number(m.echo[2]) ? m.echo.slice(0, 3) : null;
  if (m.p !== undefined) { const p = m.p; if (!Array.isArray(p) || !int(p[0], 1, 2 ** 31) || !int(p[2], 1, MAX.pieces) || !int(p[1], 0, p[2] - 1) || !int(p[3], 0, 1e6) || !int(p[4], 0, 1) || typeof p[5] !== 'string' || p[5].length > MAX.piece) return null; q.p = p.slice(0, 6); }
  if (m.b !== undefined) { const b = m.b; if (!plain(b) || !int(b.k, -1, 1e6) || !tick(b.at) || !tick(b.up) || !int(b.n, 0, MAX.orders) || !Array.isArray(b.have) || !int(b.have[0], 0, MAX.orders) || !int(b.have[1], 0, MAX.orders) || !tick(b.heard) || !int(b.need, 0, 1e6 + 1)) return null;
    const c = q.b = { k: b.k, at: b.at, up: b.up, n: b.n, have: [b.have[0], b.have[1]], heard: b.heard, need: b.need, hold: HOLDS.includes(b.hold) ? b.hold : null, set: b.set === true, over: b.over === true, push: int(b.push, 0, 1e6) ? b.push : 0, pace: number(b.pace) ? Math.min(PACE[1], Math.max(PACE[0], b.pace)) : 0, sums: [], orders: [], got: null };
    if (Array.isArray(b.sums)) for (const s of b.sums.slice(0, 4)) if (Array.isArray(s) && tick(s[0]) && int(s[1], 0, 2 ** 32)) c.sums.push([s[0], s[1]]);
    if (Array.isArray(b.orders)) for (const o of b.orders.slice(0, 200)) { const order = Array.isArray(o) && int(o[0], 0, 1) && int(o[1], 1, MAX.orders) && tick(o[2]) && sameOrder(o[3]); if (!order) { q.foul = true; break; } c.orders.push([o[0], o[1], o[2], order]); }
    if (Array.isArray(b.got) && int(b.got[0], 1, 2 ** 31) && typeof b.got[1] === 'string' && b.got[1].length <= MAX.pieces && /^[01]*$/.test(b.got[1])) c.got = [b.got[0], b.got[1]]; }
  return q;
};

// ---------- a whole battle from the other device ----------
// Only its form is judged: numbers of a battle can be changed by a cheat who sends it, as he could change his own. But it cannot stop the page, fill the memory or bring in HTML.
const TYPED = ['Float64Array', 'Float32Array', 'Int32Array', 'Uint32Array', 'Int16Array', 'Uint16Array', 'Int8Array', 'Uint8Array'], BARRED = ['__proto__', 'constructor', 'prototype', 'data', 'ground', 'mods', 'dice'];
const cleanSave = s => {
  if (!plain(s) || !Array.isArray(s.nodes) || !s.nodes.length || s.nodes.length > 1e6 || !plain(s.dice) || !tick(s.tick) || !int(s.digest, 0, 2 ** 32) || typeof s.version !== 'number') return null; const N = s.nodes.length; let room = 2e7;
  const value = v => v === null || typeof v === 'boolean' || typeof v === 'number' || (typeof v === 'string' ? v.length < 5000 && !/[<>]/.test(v) : Array.isArray(v) && (v.length === 1 ? int(v[0], 0, N - 1) || ['u', 'n', 'i', '-', 'z'].includes(v[0]) : v.length === 2 && v[0] === 'x' && int(v[1], 0, 1e7)));
  for (let i = 0; i < N; i++) { const n = s.nodes[i]; if (!plain(n)) return null;
    if (n.t !== undefined) { if (!TYPED.includes(n.t) || !int(n.n, 0, room) || !Array.isArray(n.v) || n.v.length % 2) return null; room -= n.n; let sum = 0; for (let k = 0; k < n.v.length; k += 2) { if (!int(n.v[k], 1, n.n) || !value(n.v[k + 1])) return null; sum += n.v[k]; } if (sum !== n.n) return null; continue; }
    for (const k of ['m', 's', 'a', 'o']) if (n[k] !== undefined) { if (!Array.isArray(n[k]) || (k === 'm' || k === 'o') && n[k].length % 2) return null; for (let j = 0; j < n[k].length; j++) if (k === 'o' && j % 2 === 0 ? typeof n.o[j] !== 'string' || n.o[j].length > 200 || BARRED.slice(0, 3).includes(n.o[j]) || i === 0 && BARRED.includes(n.o[j]) : !value(n[k][j])) return null; } }
  for (const k of Object.keys(s.dice)) if (!int(s.dice[k], 0, 2 ** 32)) return null;
  return s;
};
ONLINE.check = { MAX, LEVELS, cleanName, cleanCode, isId, cleanOrder, sameOrder, cleanSetup, cleanCover, cleanMessage, cleanSave, planOf };
})();
