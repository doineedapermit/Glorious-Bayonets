// A room for two players and one battle. Both devices have the whole engine and compute the same battle; only orders go over the wire.
// How they stay together: every order has a number (1, 2, 3 ... for each side) and the step at whose start both carry it out. Each message says: "nothing more from me before step `up`,
// beyond my first `n` orders", and how many orders of each side its sender has. Whoever lacks some gets them again. A device never computes a step beyond the other's word.
// So every message stands for itself: lost, doubled, late or mixed up, the next one mends it; after a broken line or a closed page both simply talk on. Nothing depends on the sequence.
// Every 12 steps both tell their check number. If these differ, the host's battle goes over in pieces and both go on from there.
// Every message carries a seal that only these two can make (seal.js), so a third person in the room can listen but not speak for one of them.
// It draws nothing. ONLINE.create(...), ONLINE.join(...), ONLINE.back(...) give a room; see README.md.
(() => {
const ONLINE = globalThis.ONLINE ||= {}, C = ONLINE.check, S = ONLINE.seal, EDITION = ONLINE.EDITION = 2;
const EVERY = 450, IDLE = 1500, AWAY = 9000, SUMS = 12, PIECE = 30000, PATIENCE = 120000, LETTERS = 14000;       // ms, ms, ms, steps, letters, ms, letters
const rand = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => ONLINE.ABC[x % ONLINE.ABC.length]).join(''); }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- time: a beat that goes on when the tab is hidden (pages are slowed down there, workers are not) ----------
// never backwards, also when somebody sets the clock of the device
const steady = () => { let last = 0, more = 0; return () => { const t = Date.now(); if (t < last) more += last - t; last = t; return t + more; }; };
const real = { now: steady(), work: () => performance.now(), every(ms, f) {
  let w = null, t = 0; try { if (typeof Worker !== 'undefined' && typeof document !== 'undefined') { const url = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${ms})`])); w = new Worker(url); URL.revokeObjectURL(url); w.onmessage = f; w.onerror = () => { if (w) { w = null; t = setInterval(f, ms); } }; } } catch { w = null; }
  if (!w) t = setInterval(f, ms); return () => { if (w) w.terminate(); w = null; clearInterval(t); }; } };

// ---------- a battle as text, and back ----------
const base64 = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); }, bytes = t => { const s = atob(t), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
const pack = async save => { const text = JSON.stringify(save), raw = new TextEncoder().encode(text); if (typeof CompressionStream === 'undefined') return [0, base64(raw)];
  return [1, base64(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()))]; };
const unpack = async (z, text) => { const raw = bytes(text); if (!z) return raw.length > C.MAX.save ? null : JSON.parse(new TextDecoder().decode(raw)); const r = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(), parts = []; let size = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; size += value.length; if (size > C.MAX.save) { r.cancel(); return null; } parts.push(value); } return JSON.parse(await new Blob(parts).text()); };

// ---------- opening the battle: both devices must do exactly the same. A page that adds something of its own (knowledge of the evening before) replaces ONLINE.open, in both pages alike ----------
ONLINE.open = ONLINE.open || (async (WAR, setup) => {
  await WAR.fetch(setup.battle); const control = {}, plans = {}, ids = WAR.prepare(setup.battle).sides.map(s => s.id); ids.forEach((id, i) => { control[id] = 'human'; plans[id] = setup.plans[i]; });
  const have = WAR.prepare(setup.battle).sides; ids.forEach((id, i) => { if (plans[id] !== 'none' && !(have[i].plans || []).some(p => p.id === plans[id])) plans[id] = 'historical'; });
  const battle = WAR.open(WAR.prepare(setup.battle, { plans, control }), { seed: setup.seed, control, level: setup.level });
  for (const side of [0, 1]) for (const x of battle.sides[side].plan) try { WAR.command(battle, side, { evening: true, ...x }); } catch { /* an order of the plan that the engine refuses, on both devices alike */ }
  return battle;
});

const shapeOf = b => ({ dt: b.dt, start: b.start, end: b.end, seed: b.seed, name: b.name, units: b.units.map(u => `${u.id} ${u.side}`).join(), chain: b.chain.map(c => `${c.id} ${c.side}`).join(), sides: b.sides.map(x => x.id).join() });

class Room {
  constructor(o) {
    Object.assign(this, { code: null, host: false, secret: rand(20), name: '', guest: null, hostId: null, setup: null, began: false, plan: 'historical', log: [[], []], mine: 0, theirs: 0, epoch: 0, tick: 0, run: 0, over: false }, o.seat);
    this.self = S.self(this.secret); this.id = this.self.id; this.war = o.WAR || globalThis.WAR; this.world = o.world || real; this.keep = o.keep || ONLINE.keep.page(); this.on = o.on || {}; this.key = `${ONLINE.keep.ROOM}${this.code}${this.host ? 'h' : 'g'}`;
    const now = this.now = this.world.now(); this.run = Math.max(this.run + 1, now); this.born = now; this.mark = this.war.mark();
    Object.assign(this, { battle: null, peer: null, door: null, dead: null, up: false, bad: false, settled: false, hold: null, since: now, need: 0, offer: null, coming: null, sums: new Map(), his: new Map(), notes: [], busy: false, lag: 4, rtt: 0.3, gaps: [], no: 0, sentAt: 0, last: now, dirty: true, tried: [new Map(), new Map()], catchTo: 0, catchFrom: 0, clock: null, turns: null, fighting: false, ease: 1, slow: 0, solo: false, pushes: 0, pushed: 0, mends: 0, sent: 0, bytes: 0, biggest: 0, savedAt: 0, snapAt: now, shown: '', kept: true, seenRefused: 0, heavy: 0, pace: 0, picture: null, film: null, keys: new Map(), aim: null, learnt: 0, told: 0, base: 0, agreed: false, pushedAt: 0, stood: 0, barred: 0, cup: 80, cupAt: now });
    this.line = (o.wire || ONLINE.wire || ONLINE.wires.realtime()).make(this.code, { line: (up, bad, why) => { this.up = up; this.bad = !up && !!bad; this.why = up ? null : why || this.why; if (why === 'rate') this.heavy = this.world.now() + 60000; if (up) this.dirty = true; this.sentAt = Math.min(this.sentAt, this.world.now() - EVERY); this.changed(); }, message: m => { try { this.hear(m); } catch (e) { this.fail(e); } } });      // why: see wire.js
    this.stop = this.world.every(50, () => this.beat()); this.bye = () => { if (!this.dead) { this.store(true); if (!this.solo) { this.last_words(); this.post({ bye: 1 }); } } }; if (typeof document !== 'undefined') addEventListener('pagehide', this.bye);
    this.store(true); if (this.began) this.restore();
  }
  get side() { return this.setup ? this.host ? this.setup.side : 1 - this.setup.side : 0; } get far() { return 1 - this.side; }
  get there() { return !!this.peer && !this.peer.left && this.now - this.peer.at < AWAY; } get he() { return this.peer && this.peer.name || this.friend || 'Your friend'; }
  get partner() { return this.host ? this.guest : this.hostId; }
  get link() { return `${ONLINE.page()}#join=${this.code}`; } get wayBack() { return `${ONLINE.page()}#back=${this.code}.${this.host ? 'h' : 'g'}.${this.secret}`; }      // the second is the player's own: whoever has it can take his seat

  // ---------- before the battle ----------
  set(o) { if (this.host && !this.began) { this.setup = C.cleanSetup({ ...this.setup, ...o }); this.dirty = true; this.store(true); this.changed(); } }      // the host's choices
  choose(plan) { this.plan = C.planOf(plan); if (this.host && !this.began) { const plans = this.setup.plans.slice(); plans[this.setup.side] = this.plan; this.set({ plans }); } this.dirty = true; this.store(true); this.changed(); }      // each his own plan of the evening before; 'none' for none
  start() {
    if (!this.can.start) return false; const plans = this.setup.plans.slice(); plans[this.side] = this.plan; if (this.peer.plan) plans[this.far] = this.peer.plan; this.setup = C.cleanSetup({ ...this.setup, plans, no: this.setup.no + 1 });
    this.began = true; this.dirty = true; this.friend = this.peer.name; this.store(true); this.restore(); return true;
  }
  get odd() { return this.peer && (this.peer.v !== EDITION || this.peer.mark !== this.mark); }

  // ---------- the battle on this device: from the last whole one that was kept, else from the beginning by all orders ----------
  async restore() {
    if (this.busy) return; this.busy = true; this.battle = null; this.changed();
    try {
      const fresh = await ONLINE.open(this.war, this.setup), print = this.war.digest(fresh); this.data = JSON.stringify(fresh.data); this.shape = shapeOf(fresh); let snap = null, other = this.setup.print && this.setup.print !== print || this.setup.mark && this.setup.mark !== this.mark;
      const kept = await this.keep.get(this.key); if (this.dead) return;
      if (kept && kept.no === this.setup.no && kept.epoch === this.epoch && C.cleanSave(kept.save)) try { snap = this.load(kept.save); } catch (e) { console.warn('the kept battle is damaged', e.message); }
      if (other && this.tick > 0) {                            // the game was renewed since: old orders would not give the old battle. The host's goes on by the new rules, and over to the guest
        if (!snap || !this.host) { if (this.host) { this.stale = true; return; } this.epoch = -1; snap = null; } else this.epoch++;
      } else if (!snap && this.epoch > 0) { this.epoch = -1; }      // put right once by the other's battle, and that is gone: orders alone will not do
      if (this.epoch >= 0) { this.battle = snap || fresh; this.catchFrom = this.battle.tick; this.catchTo = Math.max(this.tick, this.battle.tick); this.plug(); if (!other || this.host) { this.setup.print = print; this.setup.mark = this.mark; } if (snap && snap.mended) this.snap(); } else { this.ask(Math.max(1, this.peer && this.peer.b ? this.peer.b.k : 1)); }
    } catch (e) { console.warn('the battle did not open', e); this.nobattle = true; this.later = this.world.now() + 4000; } finally { this.busy = false; }
    this.dirty = true; this.changed();
  }
  async rebuild(epoch) {
    if (this.busy) return; this.busy = true; try { const b = await ONLINE.open(this.war, this.setup); if (this.dead || this.battle) return; this.battle = b; this.epoch = epoch; this.need = 0; this.coming = null; this.parted = null; this.agreed = true; this.catchFrom = 0; this.catchTo = this.tick; this.plug(); }
    catch (e) { console.warn('the battle could not be played again', e); } finally { this.busy = false; } this.dirty = true; this.changed();
  }
  load(save) {
    const b = this.war.load({ ...save, data: JSON.parse(this.data) }), odd = Object.keys(this.shape).find(k => shapeOf(b)[k] !== this.shape[k]); if (odd) throw Error(`it is not this battle: ${odd}`);      // with steps of no seconds, for instance, it would never end
     this.war.show(b, { side: this.side, level: b.level }); return b;
  }
  // every order that is known and not carried out yet goes into the battle; new hands for the clock or the turns
  plug() {
    const b = this.battle; for (const side of [0, 1]) this.log[side].forEach(([tick, order], i) => { if (tick >= b.tick) this.war.schedule(b, side, order, tick, i + 1); });
    this.sums.clear(); this.his.clear(); this.check(); this.fighting = false; this.turns = null; this.clock = null; this.picture = null; this.seenRefused = (b.mind.refused || []).length; this.hold = b.tick === 0 && this.mine === 0 ? 'evening' : this.hold === 'evening' ? null : this.hold; this.since = this.world.now();
  }

  // ---------- what a page calls during the battle ----------
  // gives an order; { ok, text }. It is carried out a few steps later on both devices at once
  order(o) {
    if (!this.can.order) return { ok: false, text: 'No orders can be given now.' }; const order = C.cleanOrder(o); if (!order) return { ok: false, text: 'That is no order.' }; const mine = this.log[this.side]; if (mine.length >= C.MAX.orders) return { ok: false, text: 'You have given too many orders.' };
    const tick = Math.max(this.mine, this.battle.tick); try { this.war.schedule(this.battle, this.side, order, tick, mine.length + 1); } catch (e) { return { ok: false, text: e.message }; }
    mine.push([tick, order]); this.dirty = true; this.store(true); return { ok: true, tick, n: mine.length, order };
  }
  // orders given but not yet carried out, for the page to show
  get pending() { return this.battle ? this.battle.queue.filter(q => q.side === this.side).map(q => ({ tick: q.tick, order: q.order, at: this.battle.start + q.tick * this.battle.dt })) : []; }
  begin() { if (!this.can.begin) return; if (this.setup.mode === 'turns') this.endTurn(); else this.release(); }
  pause() { if (this.can.pause) { this.hold = 'pause'; this.since = this.world.now(); this.dirty = true; this.changed(); } }
  resume() { if (this.hold && this.hold !== 'evening') this.release(); }
  release() { this.hold = null; this.since = this.world.now(); this.dirty = true; this.changed(); }
  push() { if (this.can.push) { this.pushes++; this.pushedAt = this.now; this.dirty = true; this.changed(); } }      // he has let me wait for very long: his device lets time run again, begins the battle or ends his turn
  speed(v) { if (this.host && this.setup) { this.setup.speed = C.cleanSetup({ ...this.setup, speed: v }).speed; this.dirty = true; this.changed(); } }
  endTurn() { if (!this.can.endTurn && !(this.can.begin && this.setup.mode === 'turns')) return; if (this.hold) this.hold = null; if (!this.turns) this.hands(); this.turns.begin(); this.fighting = true; this.dirty = true; this.store(true); this.changed(); }
  alone() { if (!this.battle || this.solo || this.need) return false; this.solo = true; this.settled = true; this.parted = null; this.battle.sides[this.far].control = 'general'; this.theirs = Infinity; if (this.catchTo < this.battle.tick) this.catchTo = this.battle.tick; this.last_words(); this.post({ bye: 4 }); this.changed(); return true; }      // the computer takes the other side; the room is then no longer shared, and the other is told if he comes back
  let() { if (this.can.let) { this.guest = this.door.id; this.peer = null; this.door = null; this.dirty = true; this.store(true); this.changed(); } }
  leave() { if (this.dead) return; this.store(true); if (!this.solo) this.last_words(); this.end('closed', 1); }                    // it stays kept: ONLINE.back() takes it up again
  last_words() { if (this.began && this.battle && !this.need && this.up) this.post(this.words(this.now, true)); }      // what has not been said yet: my last orders, and how far I go
  forget() { this.leave(); this.keep.drop(this.key); this.keep.seat(null); }

  // ---------- the hands of the engine ----------
  // what WAR.clock and WAR.turns want from a link
  get reins() { return this.grip ||= { order: o => this.order(o), may: (n = 1) => this.battle.tick + n <= this.theirs, promise: n => this.promise(n ?? this.lag) }; }
  promise(steps) { const b = this.battle; this.check(); const to = Math.min(C.MAX.steps, b.tick + steps); if (to > this.mine) { this.mine = to; this.dirty = true; } }
  hands() { const b = this.battle, o = { side: this.side, level: this.setup.level, link: this.reins }; if (this.setup.mode === 'clock') this.clock = this.war.clock(b, { ...o, speed: this.setup.speed }); else this.turns = this.war.turns(b, { ...o, minutes: this.setup.minutes, frames: this.on.turn !== undefined }); }
  check() { const b = this.battle; if (!b || this.sums.has(b.tick) || b.tick % SUMS && !b.over) return; this.sums.set(b.tick, this.war.digest(b)); if (this.sums.size > 40) this.sums.delete(this.sums.keys().next().value); this.compare(); }
  compare() { for (const [t, s] of this.his) if (this.sums.has(t)) { if (this.sums.get(t) !== s && !this.solo) { this.part(t); return; } this.his.delete(t); } }
  // the two battles are no longer the same one: the host's counts
  part(t) { if (this.need || this.offer && !this.offer.done) return; if (t - (this.lastPart || 0) > 720) this.mends = 0; this.lastPart = t; if (++this.mends > 5) { this.end('apart'); return; } console.warn(`the two battles differ at step ${t}`); this.parted = t; this.his.clear(); this.sums.clear(); if (this.host) { this.epoch++; this.give(); } else this.ask(this.epoch + 1); this.changed(); }
  ask(k) { this.need = k; this.coming = null; this.dirty = true; this.asked = this.world.now(); }
  async give() {
    const offer = this.offer = { k: this.epoch, id: 1 + Math.floor(Math.random() * 2e9), parts: null, got: '', at: [], done: false, began: this.world.now() }, save = this.war.save(this.battle); save.data = null; this.snap(save);
    try { const [z, text] = await pack(save); offer.z = z; offer.parts = []; const size = clamp(Math.ceil(text.length / 40), PIECE, 2 * PIECE); for (let i = 0; i < text.length; i += size) offer.parts.push(text.slice(i, i + size)); } catch (e) { console.warn('the battle could not be packed', e); if (this.offer === offer) this.offer = null; }
  }
  async take() {
    const c = this.coming; c.taking = true; try {
      const save = C.cleanSave(await unpack(c.z, c.parts.join(''))); if (this.coming !== c || this.dead) return; if (!save) throw Error('it has not the form of a battle'); const b = this.load(save); if (b.mended) throw Error('other rules');
      this.battle = b; this.over = false; this.base = b.tick; this.agreed = false; this.epoch = c.k; this.need = 0; this.coming = null; this.parted = null; this.tick = b.tick; this.setup.mark = this.mark; this.mine = Math.max(this.mine, b.tick); this.theirs = Math.max(this.theirs, b.tick); this.catchFrom = this.catchTo = b.tick; this.plug(); this.snap(save); this.store(true);
    } catch (e) { console.warn('the battle that came over cannot be used', e.message); if (this.coming === c) this.coming = null; if (++this.mends > 5) this.end('apart'); }
    this.dirty = true; this.changed();
  }
  note(key, o = {}) { const text = ONLINE.say(ONLINE.NOTES[key], { he: this.he, ...o }); this.notes.push({ key, text, at: this.now }); if (this.notes.length > 20) this.notes.shift(); if (this.on.note) this.on.note({ key, text, ...o }); }

  // ---------- every 50 ms, and with every picture of the page ----------
  beat() {
    if (this.dead) return; const now = this.now = this.world.now(), gap = now - this.last, dt = clamp(gap / 1000, 0, 3); this.last = now; if (gap > 3000) this.since += gap - 3000;      // the device was asleep: that is no time to think
    if (this.line.beat) this.line.beat(); if (this.dead) return;
    try { if (this.battle && !this.busy) this.drive(dt); } catch (e) { this.fail(e); return; }
    if (this.nobattle && now > this.later) { this.nobattle = false; this.restore(); }
    if (!this.solo) this.talk(now); if (now - this.savedAt > 3000) this.store(); const key = JSON.stringify([this.state.key, this.state.n]); if (key !== this.shown) this.changed(key);
  }
  drive(dt) {
    const b = this.battle, P = this.peer && this.peer.b, turns = this.setup.mode === 'turns', from = this.world.work(); if (this.need) return;
    const grown = () => { const r = b.mind.refused; while (r && this.seenRefused < r.length) { const text = r[this.seenRefused++], at = text.indexOf(' '), to = text.slice(at + 1, text.indexOf(':', at)), man = b.commanders.get(to) || b.byId.get(to); if (man && man.side === this.side) this.note('refused', { to, text: text.slice(text.indexOf(':', at) + 2) }); } };
    if (turns) { if (!this.fighting && this.mine > Math.max(b.tick, this.catchTo)) { this.catchFrom = b.tick; this.catchTo = this.mine; } }      // in the middle of a turn that I have ended already, after a closed page
    else if (P && !this.solo && P.at > b.tick + this.lag + 24 && P.at > this.catchTo) { this.catchFrom = b.tick; this.catchTo = Math.min(P.at, this.theirs); }
    if (b.tick < this.catchTo && !b.over) {                     // behind: as fast as it goes, without film
      if (!this.settled && b.tick >= this.tick) return; while (b.tick < this.catchTo && b.tick < this.theirs && !b.over && this.world.work() - from < 30) { this.war.step(b); this.check(); } grown(); this.tick = Math.max(this.tick, b.tick); if (b.tick < this.catchTo && !b.over) return; this.clock = this.turns = null; this.fighting = false; this.since = this.now; this.dirty = true;
      if (turns && this.on.turn) this.on.turn({ frames: [], reports: b.sides[this.side].reports.filter(r => r.arrived > b.start + this.catchFrom * b.dt), over: b.over }); this.changed();
    }
    if (b.over) { this.check(); if (!this.over) { this.over = true; this.mine = Math.max(this.mine, b.tick); this.fighting = false; this.hold = null; this.tick = b.tick; this.dirty = true; this.store(true); this.changed(); } return; }
    if (!this.settled) return; const still = this.hold || P && P.hold && !this.solo, waits = P && !this.solo && !this.hold && (P.hold || turns && this.fighting && !this.reins.may()); this.stood = waits ? this.stood || this.now : 0; if (!waits) this.pushedAt = 0;
    if (P && P.push > this.pushed) { this.pushed = P.push; if (!this.solo && this.now - this.since > PATIENCE - 5000) { const was = this.hold; if (was === 'evening') this.begin(); else if (was) this.release(); if (turns && !this.fighting) this.endTurn(); if (was || turns) this.note('pushed'); } }
    if (turns) {
      if (!this.turns) this.hands();
      if (this.fighting) { const was = b.tick; let done = null; do { done = this.turns.work(4); } while (!done && b.tick < this.theirs && this.world.work() - from < 30 && b.tick < this.mine && !b.over); grown(); this.tick = b.tick; if (b.tick !== was) this.dirty = true; if (done) { this.fighting = false; this.since = this.now; this.film = done; this.store(true); if (this.on.turn) this.on.turn(done); this.changed(); } }
      else if (this.setup.think && !still && this.now - this.since > this.setup.think * 1000 && this.there) { this.note('late', { n: this.setup.think }); this.endTurn(); } else if (still) this.since += dt * 1000;
      return;
    }
    if (!this.clock) this.hands(); const c = this.clock, rate = this.setup.speed / b.dt;
    if (this.hold === 'reading' && this.setup.think && this.now - this.since > this.setup.think * 1000) { this.note('late', { n: this.setup.think }); this.release(); }
    this.measure(rate); this.steer(dt, rate); c.speed = this.setup.speed * this.ease; c.paused = !!still; if (!still) this.promise(this.lag);
    // the step has to come from the clock itself, a quarter of a second at a time, as WAR.clock wants it
    for (let t = still ? 0.05 : dt; t > 0 && !b.over; t -= 0.25) { const was = b.tick; this.picture = c.advance(Math.min(t, 0.25)); if (b.tick !== was) { this.dirty = true; this.moved = this.now; } if (c.paused && !still) { if (b.over) break; if (this.setup.stops && c.stopped.length) { this.hold = 'reading'; this.since = this.now; this.stopped = c.stopped; this.dirty = true; if (this.on.stop) this.on.stop(c.stopped); this.changed(); break; } c.paused = false; } if (this.world.work() - from > 60) break; }
    this.tick = b.tick; grown();
  }
  // how many steps lie between an order and its effect: the way over the wire, the pause between two messages and the worst gap of the last seconds, and a little more
  measure(rate) { const worst = this.gaps.length ? Math.max(...this.gaps.map(g => g[1])) : EVERY / 1000; this.lag = clamp(Math.ceil((this.rtt / 2 + clamp(worst, EVERY / 1000, 2.5) + 0.25) * rate) + 1, 2, 240); }
  // two clocks never run alike: whoever is ahead goes a little slower, so that nobody runs into a wall
  steer(dt, rate) { const P = this.peer && this.peer.b; if (!P || this.solo || P.hold || this.hold) { this.ease = this.solo ? 1 : Math.max(this.ease, 0.5); this.slow = 0; return; }
    const his = Math.min(P.at + ((this.now - this.peer.at) / 1000 + this.rtt / 2) * rate * (this.pace || 1), P.up), ahead = this.battle.tick - his, want = clamp(ahead > 0.5 ? 1 - (ahead - 0.5) / this.lag * 1.5 : ahead < -1.5 ? 1 + (-ahead - 1.5) * 0.1 : 1, 0.1, 1.25); this.ease += (want - this.ease) * Math.min(1, dt * 2); this.slow = this.ease < 0.8 || !this.reins.may() ? this.slow + dt : Math.max(0, this.slow - dt); }
  // for the page: the picture to draw now, in clock play; the turns hand their film to on.turn
  frame() { this.beat(); if (!this.battle) return null; if (!this.picture || this.setup.mode === 'turns' && this.pictureAt !== this.battle.tick) { this.picture = this.war.show(this.battle, { side: this.side, level: this.setup.level }); this.pictureAt = this.battle.tick; } return this.picture; }

  // ---------- speaking ----------
  talk(now) {
    const O = this.offer, pieces = O && O.parts && !O.done, every = now < this.heavy ? 1200 : pieces || this.coming ? 1000 : EVERY, since = now - this.sentAt;
    if (pieces && now - Math.max(this.pieceAt || 0, this.sentAt) >= (now < this.heavy ? 900 : 260) && this.up && this.there) { let k = -1, old = Infinity; for (let i = 0; i < O.parts.length; i++) if (O.got[i] !== '1' && (O.at[i] || 0) < old) { old = O.at[i] || 0; k = i; } if (k >= 0 && now - old > 1500 + this.rtt * 1000) { O.at[k] = this.pieceAt = now; this.post({ p: [O.id, k, O.parts.length, O.k, O.z, O.parts[k]] }); return; } }
    if (this.barred && now - this.barred < 30000) { if (this.up && since >= 6000) { this.sentAt = now; this.post(this.words(now)); } return; }      // no seat: knock now and then, the host may let me in
    if (this.up && (this.dirty && since >= every || since >= (this.there ? IDLE : 4000))) { this.sentAt = now; this.dirty = false; this.post(this.stale ? { bye: 3 } : this.words(now)); }
  }
  words(now, all) {
    const P = this.peer, m = { name: this.name, mark: this.mark }; if (P) m.echo = [P.run, P.t, now - P.at]; if (this.host) m.guest = this.guest; else if (!this.began) m.plan = this.plan; m.has = this.setup && (this.began || this.host) ? this.setup.no : 0;
    if (this.began) m.began = true; if (this.setup && (this.host && !this.began || this.began && (!P || P.has !== this.setup.no)) ) m.setup = this.setup;
    if (this.began && (this.battle || this.need)) {
      const b = m.b = { k: this.need && !this.battle ? -1 : this.epoch, at: this.battle ? this.battle.tick : this.tick, up: this.mine, n: this.log[this.side].length, have: this.log.map(l => l.length), heard: Math.min(C.MAX.steps, this.theirs), need: this.need }; if (this.hold) b.hold = this.hold; if (this.settled) b.set = true; if (this.over) b.over = true; if (this.pushes) b.push = this.pushes; if (this.host) b.pace = this.setup.speed;
      const s = [...this.sums].slice(-2); if (s.length && !this.need) b.sums = s; if (this.coming) b.got = [this.coming.id, Array.from(this.coming.parts, x => x === undefined ? 0 : 1).join('')];
      if (P && P.b) { const list = [], again = Math.max(900, this.rtt * 1500 + 600), due = side => { for (let i = P.b.have[side]; i < this.log[side].length; i++) if (now - (this.tried[side].get(i) ?? -1e9) >= again) return true; return false; };      // if one has to go, all go that he lacks: he can use none without those before it
        let size = 0; for (const side of [this.side, this.far]) { if (side === this.far && P.b.set) continue; for (let i = P.b.have[side]; i < this.log[side].length && size < LETTERS && list.length < 150; i++) { if (!all && !list.some(o => o[0] === side) && !due(side)) break; const o = [side, i + 1, ...this.log[side][i]]; size += JSON.stringify(o).length; list.push(o); this.tried[side].set(i, now); } } if (list.length) { b.orders = list; this.dirty ||= size >= LETTERS; } if (this.log.some((l, i) => l.length > P.b.have[i] && (i === this.side || !P.b.set))) this.dirty = true; }
    }
    return m;
  }
  post(m, to = this.there && this.peer.id || this.began && this.partner || this.aim || this.partner) {
    const text = JSON.stringify({ run: this.run, no: this.no++, t: this.world.now() % 1e6, ...m }), print = S.print(text), role = this.host ? 'h' : 'g', key = to && this.keys.get(to), all = { v: EDITION, id: this.id, host: this.host, open: this.self.open, own: S.seal(this.self.own, role, print), s: text }; if (key) all.h = S.seal(key, role, print);
    if (this.line.send(all)) { const n = text.length + 250; this.sent++; this.bytes += n; this.biggest = Math.max(this.biggest, n); }
  }
  // the key I have with somebody; his id is a print of his public number, so he cannot use the id of another
  learn(id, open, now) {
    if (this.keys.has(id)) return this.keys.get(id); if (!open || S.idOf(open) !== id || now - this.learnt < 250 && id !== this.partner) return null; this.learnt = now; const key = this.self.key(open); if (!key) return null;
    for (const k of this.keys.keys()) if (this.keys.size >= 8 && k !== this.partner && k !== this.aim) this.keys.delete(k); this.keys.set(id, key); return key;
  }

  // ---------- hearing ----------
  hear(raw) {
    if (this.dead) return; const e = C.cleanCover(raw), now = this.world.now(); if (!e) return; const print = S.print(e.s), role = e.host ? 'h' : 'g';
    if (e.id === this.id) { if (e.host === this.host && !this.solo && e.own === S.seal(this.self.own, role, print)) { const m = C.cleanMessage(e); if (m && m.run > this.run) this.end('double'); } return; } if (e.host === this.host) return;
    const key = this.learn(e.id, e.open, now), sealed = !!key && e.h === S.seal(key, role, print);
    if (!sealed || e.v !== EDITION) {                          // somebody who does not know my public number yet, or a liar, or another version: nothing he says counts, but he gets an answer
      if (e.v !== EDITION && !this.there && (!this.partner || this.partner === e.id || !this.began)) { this.peer = { id: e.id, run: 0, no: 0, at: now, saidAt: now, name: this.friend || 'Your friend', v: e.v, mark: 0, b: this.peer && this.peer.b, left: false }; this.changed(); }
      if (key && this.solo && e.id === this.partner && now - this.told > 3000) { this.told = now; this.post({ bye: 4 }, e.id); }
      if (key && !this.solo && (e.id === this.partner || !this.began && !this.there)) { this.aim = e.id; this.dirty = true; } return;
    }
    this.cup = Math.min(80, this.cup + (now - this.cupAt) / 25); this.cupAt = now; if (this.cup < 1) return; this.cup--;      // more than 40 a second: the rest counts as lost
    const m = C.cleanMessage(e); if (!m) return; const P = this.peer;
    if (this.solo) { if (m.id === this.partner && !m.bye && now - this.told > 3000) { this.told = now; this.post({ bye: 4 }, m.id); } return; }
    if (this.host) { if (this.guest && m.id !== this.guest) { if (this.began || this.there) { if (!m.bye) { if (now - this.told > 2000) { this.told = now; this.post({ guest: this.guest }, m.id); } const same = this.door && this.door.id === m.id; this.door = { id: m.id, name: m.name, at: now }; if (!same && this.began) this.note('door', { name: m.name }); } return; } this.guest = this.peer = null; } }
    else { if (this.began && this.hostId && m.id !== this.hostId) return; if (m.guest && m.guest !== this.id) { if (!this.began) { this.barred = now; this.changed(); } return; } this.barred = 0; if (P && P.id !== m.id && this.there) return; if (this.hostId !== m.id) { this.hostId = m.id; this.store(true); } }
    if (m.p) { if (this.peer && this.peer.id === m.id && this.peer.run === m.run) { this.peer.at = now; this.piece(m.p); } return; }
    if (this.peer && this.peer.id === m.id && !(now - this.peer.at > AWAY && m.run !== this.peer.run)) { if (m.run < this.peer.run || m.run === this.peer.run && m.no <= this.peer.no) { if (m.run === this.peer.run && m.b && this.began && !m.foul && !this.peer.left) this.orders(m.b); return; } }      // older than what is known already: only its orders count
    const first = !this.peer || this.peer.id !== m.id, again = first || this.peer.run !== m.run, old = this.peer || {}; if (m.bye === 3 && this.began) { this.end('old', 0); return; } if (m.bye === 4 && first && this.began) { this.peer = { id: m.id, run: m.run, no: m.no, at: now, saidAt: now, name: this.friend, v: m.v, mark: this.mark, b: null, left: true, solo: true }; this.changed(); return; } if (m.bye) { if (!first) { this.peer.left = true; this.peer.failed = m.bye === 2; this.peer.solo = m.bye === 4; this.peer.no = m.no; this.peer.run = m.run; if (this.host && !this.began) this.guest = null; this.changed(); } return; }
    if (this.host && !this.guest) { this.guest = m.id; this.store(true); }
    if (again) { this.tried = [new Map(), new Map()]; this.his.clear(); this.dirty = true; } else if (!old.left && !this.hold && m.b && !m.b.hold && old.b && !old.b.hold) { this.gaps.push([now, (now - old.at) / 1000]); } this.gaps = this.gaps.filter(g => now - g[0] < 12000);
    if (m.echo && m.echo[0] === this.run) { const r = ((now % 1e6) - m.echo[1] - m.echo[2]) / 1000; if (r >= 0 && r < 10) this.rtt += (r - this.rtt) * (r > this.rtt ? 0.3 : 0.1); }
    const his = m.b && old.b && !again ? { sec: (now - old.saidAt) / 1000, n: m.b.at - old.b.at } : null; if (his && his.sec > 0.2 && this.setup && !m.b.hold && !this.hold) this.pace = clamp((this.pace || 1) + (his.n / his.sec / (this.setup.speed / 5) - (this.pace || 1)) * 0.2, 0.05, 1.2);
    this.peer = { id: m.id, run: m.run, no: m.no, at: now, saidAt: now, t: m.t, name: m.name, v: m.v, mark: m.mark, plan: m.plan, has: m.has, nothing: !m.setup && !m.began && !m.has, b: m.b || (again ? null : old.b), left: false }; if (this.began && this.friend !== m.name) this.friend = m.name;
    if (this.odd) { this.changed(); return; }
    if (m.setup && (!this.began || !this.setup) && (!this.host || !this.setup)) { const was = JSON.stringify(this.setup); this.setup = m.setup; if (m.began) { this.began = true; this.friend = m.name; this.store(true); this.restore(); } if (was !== JSON.stringify(this.setup)) this.changed(); } else if (m.setup && m.began && !this.host && this.began && m.setup.no !== this.setup.no && !this.log[0].length && !this.log[1].length && !this.tick) { this.setup = m.setup; this.restore(); }
    if (m.foul) { this.end('foul'); return; } if (m.b && this.began) this.follow(m.b, m.echo && m.echo[0] === this.run); if (first || old.left) this.changed();
  }
  orders(b) {
    const me = this.side, far = this.far;
    for (const [side, n, tick, order] of b.orders) { const log = this.log[side]; if (n !== log.length + 1 || side === me && this.settled) continue; log.push([tick, order]); this.dirty = true; if (this.battle) { if (tick >= this.battle.tick) { try { this.war.schedule(this.battle, side, order, tick, n); } catch { this.end('foul'); return; } } else if (side === far && this.settled && !this.need) { if (tick >= this.base) this.part(tick); } } }      // what was ordered before the battle came over is in it already
    if (b.orders.length) this.store(true); if (this.log[far].length >= b.n && b.up > this.theirs) this.theirs = b.up;
  }
  follow(b, answers) {
    const me = this.side, far = this.far; if (b.pace && !this.host) this.setup.speed = b.pace;
    this.orders(b); if (this.dead) return;
    // after a closed page: first hear from him what I had promised and ordered, for he may have acted on it already
    if (!this.settled && answers && (this.battle || this.need) && this.log[me].length >= b.have[me] && this.log[far].length >= b.n) { this.mine = Math.max(this.mine, b.heard); this.settled = true; this.dirty = true; if (this.battle && this.mine > 0 && this.hold === 'evening') this.hold = null; this.changed(); }
    const O = this.offer; if (b.need) { if (this.need && !this.battle && b.k < 0) { if (this.host && this.settled) this.rebuild(Math.max(this.need, b.need) + 1); return; }      // neither has the battle as it was, but all orders are known: the host plays them again
      if (this.need && this.battle && b.k < 0) { this.epoch = Math.max(this.epoch + 1, this.need, b.need); this.need = 0; this.coming = null; this.parted = null; }      // I have waited for his battle, but he has lost it: then mine counts
      if (O && !O.done && b.k === O.k && b.need > O.k) { O.done = true; O.parts = null; O.end = 0; }      // he has taken that one, and they have parted again since
      if (this.battle && b.need > this.epoch && this.host && !(O && !O.done)) this.epoch = Math.max(this.epoch + 1, b.need); if (this.battle && b.need <= this.epoch && (!O || O.done && this.now - O.end > 5000)) this.give(); if (O) O.got = b.got && b.got[0] === O.id ? b.got[1] : ''; } else if (O && !O.done && b.k === O.k) { O.done = true; O.parts = null; O.end = this.now; this.parted = null; this.sums.clear(); this.his.clear(); this.changed(); }
    if (b.k === this.epoch && !b.need && !this.need) this.agreed = true;
    if (b.k > this.epoch && !this.need && this.battle) { if (!this.host || !this.agreed) this.ask(b.k); else { this.epoch = b.k + 1; if (++this.mends > 5) { this.end('apart'); return; } this.give(); } }      // the host's battle counts: a guest cannot push his own on him. Who waits for a battle takes any newer one too, see piece()
    if (b.k === this.epoch && !this.need && !b.need && b.over && this.battle && (this.battle.tick > b.at || this.battle.over && this.battle.tick < b.at)) { this.part(b.at); return; }      // one is over and the other is not
    if (b.k === this.epoch && !this.need && !b.need) { for (const [t, s] of b.sums) this.his.set(t, s); while (this.his.size > 40) this.his.delete(this.his.keys().next().value); this.compare(); }
  }
  piece([id, i, n, k, z, text]) { if (!this.need || k < this.need || this.coming && this.coming.taking) return; if (!this.coming || this.coming.id !== id) this.coming = { id, n, k, z, parts: new Array(n).fill(undefined), have: 0 }; const c = this.coming; if (c.n !== n || c.parts[i] !== undefined) return; c.parts[i] = text; c.have++; this.dirty = true; this.changed(); if (c.have === n) this.take(); }

  // ---------- keeping ----------
  store(now) {
    this.savedAt = this.world.now(); if (this.solo || !this.setup && !this.host && !this.peer) { if (!this.solo) this.keep.seat({ code: this.code, host: this.host, secret: this.secret, name: this.name }); return; } const { code, host, secret, run, name, guest, hostId, setup, began, plan, log, mine, theirs, epoch, tick, over, friend } = this;
    const ok = this.keep.write(this.key, { v: EDITION, code, host, secret, run, name, guest, hostId, setup, began, plan, log, mine, theirs, epoch: this.need && !this.battle ? 1 : epoch, tick, over, friend, saved: this.savedAt }); this.keep.seat({ code, host, secret, name });
    if (!ok && this.kept) this.note('nokeep'); this.kept = ok; if (this.battle && !this.need && !now && this.savedAt - this.snapAt > (this.hold || this.stood || this.setup.mode === 'turns' && !this.fighting ? 90000 : 300000) && !(this.offer && !this.offer.done) && this.battle.tick > 0) this.snap();
  }
  snap(save) { if (!this.battle) return; this.snapAt = this.world.now(); if (!save) { save = this.war.save(this.battle); save.data = null; } this.keep.put(this.key, { no: this.setup.no, epoch: this.epoch, save }); }

  // ---------- the end of it ----------
  fail(e) { console.error(e); this.fault = e; this.end('broken'); }
  end(why, bye = 2) { if (this.dead) return; if (bye && !this.solo && why !== 'double' && why !== 'full') for (let i = 0; i < 3; i++) this.post({ bye }); this.dead = why; this.stop(); if (typeof document !== 'undefined') removeEventListener('pagehide', this.bye); this.line.close(); this.changed(); }
  changed(key) { this.shown = key || JSON.stringify([this.state.key, this.state.n]); if (this.on.change) this.on.change(this.state); }

  // ---------- the state in words ----------
  get stage() {
    const P = this.peer, B = P && P.b, b = this.battle; if (this.dead) return this.dead; if (b && b.over) return 'over'; if (this.solo) return this.hold ? this.hold === 'pause' ? 'paused' : this.hold : 'solo';
    if (this.stale) return 'old'; if (this.barred && this.up && this.now - this.barred < 30000) return 'full'; if (!this.up) return this.bad && !this.began ? this.why === 'refused' ? 'shut' : 'noline' : this.began || P ? 'cut' : 'opening'; if (this.odd && this.there) return 'edition';
    if (!this.began && this.there && P.nothing && (!this.host || !this.setup)) return 'lost';
    if (!this.began) return P && P.left ? this.host ? 'alone' : 'looking' : this.host && this.setup ? this.there ? 'ready' : 'alone' : this.there ? 'hoststarts' : this.now - this.born > 12000 ? 'nobody' : 'looking';
    if (this.nobattle) return 'nobattle'; if (!b && !this.need) return 'fetching'; if (b && b.tick < Math.min(this.catchTo, this.theirs) && b.tick + 1 < this.catchTo) return 'catching';
    if (P && P.left) return P.solo ? 'went' : P.failed ? 'failed' : 'left'; if (!this.there) return P ? 'away' : this.peer === null && this.now - this.born > 2500 ? 'back' : 'silent'; if (this.need) return this.parted ? 'mending' : 'fetchsave'; if (this.offer && !this.offer.done) return this.parted ? 'mending' : 'givesave';
    if (!this.settled) return B ? 'silent' : 'hefetches'; if (!B) return 'hefetches'; if (this.hold === 'evening') return !B.hold && B.up > 0 ? 'eveningheready' : 'evening'; if (B.hold === 'evening' || !this.theirs) return 'eveningwait';
    if (this.setup.mode === 'turns') { if (this.fighting || this.mine > b.tick) return b.tick < this.theirs ? 'fighting' : B.at < b.tick - 1 && B.up < b.tick ? 'hecatches' : this.now - P.at > 4000 ? 'silent' : 'hisorders'; return B.hold === 'pause' ? 'hepauses' : this.theirs > b.tick ? 'heisready' : 'orders'; }
    if (this.hold) return this.hold === 'pause' ? 'paused' : 'reading'; if (B.hold) return B.hold === 'pause' ? 'hepauses' : 'hereads'; if (B.at < b.tick - this.lag - 24) return 'hecatches';
    return this.now - P.at > 3500 && !this.reins.may() ? 'silent' : this.slow > 3 ? 'slow' : 'running';
  }
  get state() {
    const key = this.stage, b = this.battle, n = key === 'away' ? Math.round((this.now - this.peer.at) / 1000) : key === 'catching' ? Math.floor(100 * (b.tick - this.catchFrom) / Math.max(1, this.catchTo - this.catchFrom)) : ['fetchsave', 'mending', 'givesave'].includes(key) ? this.need ? this.coming ? Math.floor(100 * this.coming.have / this.coming.n) : 0 : this.offer && this.offer.parts ? Math.floor(100 * [...this.offer.got].filter(c => c === '1').length / this.offer.parts.length) : 0 : 0;
    const [tone, text] = ONLINE.WORDS[key], timed = this.setup && this.setup.think && (key === 'reading' || key === 'orders' || key === 'heisready'); return { key, tone, n, text: ONLINE.say(text, { he: this.he, code: this.code, n }), he: this.he, code: this.code, host: this.host, side: this.side, left: timed ? Math.max(0, Math.ceil(this.setup.think - (this.now - this.since) / 1000)) : null, lag: this.setup && this.battle ? this.lag * 5 / this.setup.speed : 0, can: this.can };
  }
  get can() {
    const b = this.battle, P = this.peer && this.peer.b, on = !!b && !b.over && !this.dead && this.settled && !this.need && b.tick >= Math.min(this.catchTo, this.theirs), turns = this.setup && this.setup.mode === 'turns';
    return { set: this.host && !this.began && !!this.setup && !this.dead, start: this.host && !this.began && !!this.setup && this.there && !this.odd && !this.dead, order: on, begin: on && this.hold === 'evening', pause: on && !this.hold && !this.fighting && (this.solo || this.there && !!P && !P.hold), resume: on && !!this.hold && this.hold !== 'evening', endTurn: on && turns && !this.fighting && this.hold !== 'evening' && this.mine <= b.tick,
      push: !!b && !b.over && !this.dead && this.there && !this.pushedAt && !!this.stood && this.now - this.stood > PATIENCE, alone: !!b && !b.over && !this.dead && !this.solo && !this.need && !!this.began && (!this.there || !!this.pushedAt && this.now - this.pushedAt > 15000), let: this.host && !!this.door && this.now - this.door.at < 20000 && !this.there, leave: !this.dead };
  }
}

// ---------- the ways into a room ----------
ONLINE.Room = Room; Room.shapeOf = shapeOf; ONLINE.page = () => typeof location === 'undefined' ? '' : location.href.split('#')[0];
const keepOf = o => o.keep || (o.keep = ONLINE.keep.page());
// o: { name, battle, side: 0 | 1, mode: 'clock' | 'turns', speed, minutes, level, think, seed, on: { change, turn, stop, note } }
ONLINE.create = o => new Room({ ...o, seat: { code: rand(6), host: true, name: C.cleanName(o.name) || 'Host', setup: C.cleanSetup({ seed: 1 + Math.floor(Math.random() * 1e9), ...o, battle: o.battle || 'austerlitz' }) } });
ONLINE.join = (code, o = {}) => { code = C.cleanCode(code); if (!code) return null; const keep = keepOf(o), old = keep.read(`${ONLINE.keep.ROOM}${code}g`), seat = keep.seat(); return old ? back(old, o) : new Room({ ...o, seat: { code, host: false, name: C.cleanName(o.name) || 'Guest', ...(seat && seat.code === code && !seat.host && S.isSecret(seat.secret) ? { secret: seat.secret } : {}) } }); };
const back = (r, o) => { const secret = S.isSecret(r.secret) ? r.secret : rand(20); const whole = l => Array.isArray(l) && l.every(x => Array.isArray(x) && Number.isInteger(x[0]) && C.sameOrder(x[1])), setup = C.cleanSetup(r.setup); if (setup && r.setup.mark) setup.mark = r.setup.mark; if (!Array.isArray(r.log) || !r.log.every(whole)) return new Room({ ...o, seat: { code: r.code, host: r.host, secret, name: r.name } });
  return new Room({ ...o, seat: { code: r.code, host: !!r.host, secret, hostId: C.isId(r.hostId) ? r.hostId : null, run: r.run || 0, name: C.cleanName(o.name) || r.name, guest: r.guest || null, setup, began: !!r.began && !!setup, plan: r.plan, log: r.log, mine: r.mine || 0, theirs: r.theirs || 0, epoch: r.epoch || 0, tick: r.tick || 0, over: false, friend: r.friend } }); };
// a battle kept in this browser; what: an entry of ONLINE.rooms()
ONLINE.back = (what, o = {}) => { const r = keepOf(o).read(`${ONLINE.keep.ROOM}${what.code}${what.host ? 'h' : 'g'}`); return r ? back(r, o) : null; };
ONLINE.rooms = (o = {}) => { const keep = keepOf(o); keep.tidy(); return keep.names().map(k => keep.read(k)).filter(r => r && r.began && r.setup && C.cleanCode(r.code)).sort((a, b) => b.saved - a.saved).map(r => ({ code: r.code, host: r.host, he: r.friend || 'Your friend', battle: r.setup.battle, mode: r.setup.mode, side: r.host ? r.setup.side : 1 - r.setup.side, tick: r.tick, saved: r.saved, over: !!r.over })); };
// what the address of the page says: #join=CODE the invitation, #room=CODE this browser is the host, #back=CODE.h.SECRET the player's own way back from another device. null: nothing about a room
ONLINE.enter = (hash, o = {}) => {
  const m = /^#?(join|room|back)=([\w.-]{1,40})$/.exec(hash || ''); if (!m) return null; if (m[1] === 'join') return ONLINE.join(m[2], o); const [c, role, secret] = m[2].split('.'), code = C.cleanCode(c); if (!code) return null; const host = m[1] === 'room' || role === 'h', old = ONLINE.back({ code, host }, o); if (old) return old;
  const seat = keepOf(o).seat(), mine = S.isSecret(secret) ? secret : seat && seat.code === code && seat.host === host && S.isSecret(seat.secret) ? seat.secret : null; return mine ? new Room({ ...o, seat: { code, host, secret: mine, name: C.cleanName(o.name) || seat && seat.name || 'Player' } }) : null;
};
})();
