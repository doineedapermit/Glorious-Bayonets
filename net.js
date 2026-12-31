// A room for two players. It draws nothing and knows nothing about the battle: main.js tells it what to send.
// The two devices trade one thing per step: the army, the line-up, then the orders of every turn. Each first sends only a
// fingerprint of its own choice and shows the choice itself once the other's fingerprint has arrived, so nobody can peek.
// Every device repeats its whole state about once a second. A lost message or a dropped line therefore repairs itself.
(() => {
const PREFIX = 'glorious-bayonets-1:', BEAT = 1300, AWAY = 9000, ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', MAPS = RULES.MAPS;
const rand = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => ABC[x % ABC.length]).join(''); };
const print = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, isId = s => typeof s === 'string' && /^[A-Z0-9]{10}$/.test(s), isHash = s => typeof s === 'string' && /^[0-9a-f]{64}$/.test(s);
const cleanName = s => typeof s !== 'string' ? '' : [...s.slice(0, 80).replace(/[\p{C}\p{Zl}\p{Zp}<>&"]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 14).join('').trim();
const cleanCode = s => { s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^[A-Z0-9]{6}$/.test(s) ? s : null; };
const cleanRules = o => o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(MAPS, o.map) && ([1200, 1600, 2000].includes(o.gold) || o.gold === 2400 && !!MAPS[o.map].cap) && [0, 30, 60, 90, 120, 180].includes(o.clock) && Object.prototype.hasOwnProperty.call(RULES.SKY, o.sky) && RULES.ENDS.includes(o.end || 0) ? { map: o.map, gold: o.gold, clock: o.clock, sky: o.sky, staff: o.staff ? 1 : 0, end: o.end || 0 } : null;

// the line to the other device: Supabase Realtime, public broadcast only. It keeps trying until it is closed
function wire(code, on) {
  const { url, key } = window.GB_ONLINE || {}, topic = 'realtime:' + PREFIX + code; let ws = null, ref = 0, up = false, shut = false, tries = 0, again = 0, heart = 0, heard = 0;
  const put = (t, event, payload) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: t, event, payload, ref: String(++ref), join_ref: '1' })); };
  const down = () => { clearInterval(heart); const w = ws; ws = null; if (w) { w.onclose = w.onmessage = w.onerror = w.onopen = null; try { w.close(); } catch { /* already closed */ } } if (up) { up = false; on.line(false); } if (shut) return; tries++; if (tries >= 4) on.line(false, true); clearTimeout(again); again = setTimeout(open, Math.min(8000, 400 * 2 ** tries)); };
  function open() { if (shut || !url) return on.line(false, true); try { ws = new WebSocket(`${url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${key}&vsn=1.0.0`); } catch { return down(); } heard = Date.now(); const slow = setTimeout(() => { if (!up) down(); }, 9000);
    ws.onopen = () => put(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }); ws.onerror = ws.onclose = () => { clearTimeout(slow); down(); };
    heart = setInterval(() => { if (Date.now() - heard > 45000) return down(); put('phoenix', 'heartbeat', {}); }, 15000);
    ws.onmessage = e => { heard = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; } if (m.topic !== topic) return; if (m.event === 'phx_reply' && !up) { clearTimeout(slow); if (m.payload && m.payload.status === 'ok') { up = true; tries = 0; on.line(true); } else down(); } else if (m.event === 'phx_error' || m.event === 'phx_close') down(); else if (m.event === 'broadcast' && m.payload && m.payload.event === 'm') on.message(m.payload.payload); }; }
  const back = () => { if (!shut && !up) { tries = 0; clearTimeout(again); if (ws) down(); else open(); } }; const seen = () => document.hidden || back(); addEventListener('online', back); document.addEventListener('visibilitychange', seen); setTimeout(open);
  return { send: m => { if (up) put(topic, 'broadcast', { type: 'broadcast', event: 'm', payload: m }); return up; }, close: () => { shut = true; removeEventListener('online', back); document.removeEventListener('visibilitychange', seen); clearTimeout(again); setTimeout(down, 150); } };
}

// on: change() whenever something to show changed, start() when a battle begins, step(k, mine, theirs) when both have chosen
class Room {
  constructor(on, o) { Object.assign(this, { on, code: null, host: false, id: rand(10), name: '', n: 1, ph: 0, rules: null, guest: null, k: 0, now: null, last: null, past: [], sums: {}, peer: null, up: false, dead: null, problem: null }, o); this.seen = 0; this.since = 0; this.queue = Promise.resolve();
    this.w = wire(this.code, { line: (up, bad) => { this.up = up; this.problem = up ? null : bad ? 'line' : this.problem; if (up) this.beat(); this.on.change(); }, message: m => { this.queue = this.queue.then(() => this.hear(m)).catch(e => console.warn('room', e)); } });
    this.t = setInterval(() => this.beat(), BEAT); this.born = Date.now(); }
  static make(on, name, rules) { return new Room(on, { code: rand(6), host: true, name: cleanName(name) || 'Host', rules }); }
  static join(on, name, code) { let id = null; try { id = sessionStorage.getItem('gb-id'); if (!isId(id)) sessionStorage.setItem('gb-id', id = rand(10)); } catch { id = rand(10); } /* the same guest after a reload */ return new Room(on, { id, code: cleanCode(code), name: cleanName(name) || 'Guest' }); }
  static back(on, s) { return new Room(on, s); }
  get there() { return !!this.peer && Date.now() - this.seen < AWAY; } get silent() { return this.seen ? (Date.now() - this.seen) / 1000 : 0; } get foe() { return this.peer && this.peer.name || 'Your friend'; } get side() { return this.host ? 0 : 1; }
  get theyReady() { return !!(this.now && this.now.hash); } get chosen() { return !!(this.now && this.now.mine != null); }
  // what is needed to carry on after the page was closed
  save() { if (this.dead || !this.ph && !this.host) return null; const { code, host, id, name, n, ph, rules, guest, k, now, last, past } = this; return { code, host, id, name, n, ph, rules, guest, k, now: now && { ...now, busy: false }, last, past, peer: this.peer && { id: this.peer.id, name: this.peer.name } }; }
  beat() { if (this.dead) return; const m = { v: DUEL.EDITION, id: this.id, name: this.name, host: this.host, n: this.n, ph: this.ph, k: this.k, h: this.now && this.now.print || null, r: [] }; if (this.host) { m.o = this.rules; m.g = this.guest; } if (this.last) m.r.push(this.last); if (this.chosen && this.now.hash) m.r.push([this.n, this.k, this.now.salt, this.now.mine]); const s = Object.keys(this.sums).pop(); if (s) m.c = [this.n, +s, this.sums[s]]; this.w.send(m); this.on.beat && this.on.beat(); }
  set(rules) { if (this.host && !this.ph) { this.rules = { ...this.rules, ...rules }; this.beat(); this.on.change(); } }
  // the host opens the battle once the friend is in the room and also done with the last one
  start() { if (!this.host || this.ph || !this.ready) return; this.ph = 1; this.fresh(); this.beat(); this.on.start(); } get ready() { return this.there && this.peer.n === this.n; }
  fresh() { this.k = 0; this.now = {}; this.past = []; this.sums = {}; }
  again() { this.n = Math.max(this.n + 1, this.peer && this.peer.n <= this.n + 1 ? this.peer.n : 0); this.ph = 0; this.fresh(); this.beat(); this.on.change(); }
  async choose(data) { const q = this.now; if (this.dead || !this.ph || !q || q.busy || q.mine != null) return false; q.busy = true; const mine = JSON.stringify(data), salt = rand(16), hash = await print(`${this.n}|${this.k}|${this.side}|${salt}|${mine}`); q.busy = false; if (this.now !== q || this.dead) return false; Object.assign(q, { mine, salt, print: hash }); this.on.keep(); this.beat(); this.queue = this.queue.then(() => this.settle()); this.on.change(); return true; }
  sum(k, s) { this.sums = { [k]: s }; this.compare(); }
  compare() { const c = this.peer && this.peer.sum; if (c && c[0] === this.n && this.sums[c[1]] && this.sums[c[1]] !== c[2]) this.end('apart'); }
  end(why, tell) { if (this.dead) return; if (tell) { this.beat(); for (let i = 0; i < 2; i++) this.w.send({ v: DUEL.EDITION, id: this.id, host: this.host, n: this.n, bye: why === 'left' ? 1 : 2 }); } this.dead = why; clearInterval(this.t); this.w.close(); this.on.change(); }
  leave() { this.end('left', true); }
  async hear(m) { if (this.dead || !m || typeof m !== 'object' || !isId(m.id) || m.id === this.id || !!m.host === this.host) return; const known = this.peer;
    if (this.host) { if (this.guest && m.id !== this.guest) { if (this.ph || this.there) return; this.guest = null; } } else if (known && known.id !== m.id) return;
    if (m.bye) { if (known && known.id === m.id && this.host && !this.ph) { this.guest = this.peer = null; this.seen = 0; this.beat(); this.on.change(); return; } if (known && known.id === m.id) this.end(m.bye === 2 ? 'late' : 'gone'); return; } if (m.v !== DUEL.EDITION) return this.end('edition'); if (!int(m.n, 1, 999) || !int(m.k, 0, 99) || !int(m.ph, 0, 1) || !cleanName(m.name)) return;
    if (this.host) this.guest = m.id; else { if (isId(m.g) && m.g !== this.id) { if (Date.now() - this.born > AWAY + 2000) this.end('full'); return; } /* the seat may still be cooling */ const o = cleanRules(m.o); if (!o) return; if (!this.ph) this.rules = o; }
    const was = known && [known.name, known.n, this.there, JSON.stringify(known.o)].join(); this.seen = Date.now(); this.peer = { id: m.id, name: cleanName(m.name), n: m.n, ph: m.ph, k: m.k, o: this.rules && { ...this.rules }, sum: Array.isArray(m.c) && int(m.c[1], 0, 99) && typeof m.c[2] === 'string' ? m.c : null };
    if (!this.host && !this.ph && m.ph === 1 && m.n === this.n && m.g === this.id) { this.ph = 1; this.fresh(); this.on.start(); }
    let news = was !== [this.peer.name, this.peer.n, true, JSON.stringify(this.peer.o)].join(); const q = this.now;
    if (this.ph && q && !q.hash && m.n === this.n && m.k === this.k && isHash(m.h)) { q.hash = m.h; news = true; this.on.keep(); if (this.chosen) this.beat(); }
    if (this.ph && q && q.hash && q.theirs == null && Array.isArray(m.r)) for (const r of m.r.slice(0, 2)) if (Array.isArray(r) && r[0] === this.n && r[1] === this.k && typeof r[2] === 'string' && typeof r[3] === 'string' && r[3].length < 20000 && this.chosen) { if (await print(`${this.n}|${this.k}|${1 - this.side}|${r[2]}|${r[3]}`) !== q.hash) return this.end('apart'); q.theirs = r[3]; }
    this.compare(); if (this.dead) return; this.settle(); if (news) this.on.change(); }
  settle() { const q = this.now; if (this.dead || !this.ph || !q || q.mine == null || q.theirs == null) return; const k = this.k; this.last = [this.n, k, q.salt, q.mine]; this.past.push([q.mine, q.theirs]); this.k = k + 1; this.now = {}; this.since = Date.now(); this.on.step(k, JSON.parse(q.mine), JSON.parse(q.theirs)); this.on.keep(); this.beat(); }
}
window.NET = { Room, cleanCode, cleanName, cleanRules };
})();
