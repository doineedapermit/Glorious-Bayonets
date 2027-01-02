// Two ways to play the same engine. Both only call WAR.run or WAR.step; the same orders at the same battle time give the same battle.
(() => {
// reports delivered in the last step that ask this side for a decision
const asks = (battle, side) => battle.fresh.filter(r => r.side === side && r.needs);

// CLOCK: call advance(real seconds) every frame. With `link` (below) it waits for the other player instead of running ahead of him.
WAR.clock = (battle, { side = 0, level, speed = 10, link = null } = {}) => {
  const show = () => WAR.show(battle, { side, level });
  let a = show(), b = a, wait = 0;
  const me = {
    battle, speed, paused: true, stopped: [],            // stopped: the reports that stopped the clock
    order: o => link ? link.order(o) : WAR.command(battle, side, o),            // also while paused; the rider leaves when time runs
    advance(real) {
      if (!me.paused) wait += Math.min(real, 0.25) * me.speed;
      while (!me.paused && !battle.over && wait >= battle.dt) {
        if (link && !link.may()) { wait = battle.dt; break; }
        wait -= battle.dt; a = b; WAR.step(battle); b = show(); if (link) link.promise();
        me.stopped = asks(battle, side);
        if (me.stopped.length || battle.over) { me.paused = true; a = b; wait = 0; }
      }
      return WAR.between(a, b, battle.over ? 1 : Math.min(1, wait / battle.dt));
    },
  };
  return me;
};

// TURNS: give orders, then end(). The turn is fought at once; frames lets the screen play it back at any speed.
// So that a page does not stand still meanwhile: begin(), then work(20) once a frame until it gives the result; before that it gives null.
WAR.turns = (battle, { side = 0, level, minutes = 10, frames = true, link = null } = {}) => {
  const show = () => WAR.show(battle, { side, level });
  let on = null;
  const me = {
    battle, minutes, number: 0,
    order: o => link ? link.order(o) : WAR.command(battle, side, o),
    get steps() { return Math.ceil(me.minutes * 60 / battle.dt); },
    begin() { on = { until: battle.now + me.minutes * 60, film: frames ? [show()] : [], news: [] }; if (link) link.promise(me.steps); },
    work(steps = 20) {
      for (; steps > 0 && !battle.over && battle.now < on.until; steps--) {
        if (link && !link.may()) return null;
        WAR.step(battle); on.news.push(...battle.fresh.filter(r => r.side === side)); if (frames) on.film.push(show());
      }
      if (!battle.over && battle.now < on.until) return null;
      const done = { frames: on.film, reports: on.news, over: battle.over }; on = null; me.number++; return done;
    },
    get progress() { return on ? 1 - (on.until - battle.now) / (me.minutes * 60) : 1; },
    end() { me.begin(); const done = me.work(Infinity); if (!done) throw Error('the other player is not ready: use begin and work'); return done; },
  };
  return me;
};

// LINK: two devices, one battle. Each has the whole engine; only orders go over the wire, each stamped with the step at whose start both carry it out.
// A promise "nothing more from me before step n" lets the other run as far as n. send(message) gets plain data for the wire; what comes from there goes into take(message).
// lag: steps between an order and its effect in clock play, room for the wire. Every 12 steps both send their check number; `parted` is the first step at which they differed.
// Both must have opened the same battle with the same seed and the same rules (WAR.mark).
WAR.link = (battle, { side = 0, send: wire, lag = 3, every = 12 }) => {
  let sent = 0, got = 0; const early = new Map(), send = m => wire({ ...m, no: sent++ });
  const other = 1 - side, sums = [new Map(), new Map()]; let mine = battle.tick, theirs = battle.tick;
  const compare = tick => { const [a, b] = sums.map(s => s.get(tick)); if (a !== undefined && b !== undefined) { if (a !== b && me.parted === null) me.parted = tick; for (const s of sums) s.delete(tick); } };
  const me = {
    parted: null, strange: false,
    order(o) { const q = WAR.schedule(battle, side, o, Math.max(mine, battle.tick)); if (q) send({ what: 'order', side, tick: q.tick, n: q.n, order: q.order }); return q; },
    promise(steps = lag) {
      const sum = battle.tick % every === 0 && !sums[0].has(battle.tick) ? WAR.digest(battle) : undefined, at = battle.tick; if (sum !== undefined) { sums[0].set(at, sum); compare(at); }
      mine = Math.max(mine, battle.tick + steps); send({ what: 'upto', side, tick: mine, at, sum });
    },
    take(m) {
      if (!m || typeof m !== 'object' || m.side !== other) return;
      if (m.no !== undefined) { if (m.no < got) return; if (m.no > got) { early.set(m.no, m); return; } got++; }      // in the order they were sent, whatever the wire does
      me.read(m); while (early.has(got)) { const q = early.get(got); early.delete(got++); me.read(q); }
    },
    read(m) {
      if (m.what === 'hello') { me.strange = m.mark !== WAR.mark() || m.seed !== battle.seed || m.name !== battle.name; me.behind = m.tick === undefined ? 0 : m.tick - battle.tick; return; }
      if (m.what === 'order') WAR.schedule(battle, other, m.order, m.tick, m.n);
      if (m.what === 'upto') { if (m.tick > theirs) theirs = m.tick; if (m.sum !== undefined) { sums[1].set(m.at, m.sum); compare(m.at); } }
    },
    may: (steps = 1) => battle.tick + steps <= theirs,
    hello() { send({ what: 'hello', side, mark: WAR.mark(), seed: battle.seed, name: battle.name, tick: battle.tick }); },
    // one came back from an older save: the other, whose battle is further on, sends his own; taken up with WAR.load it is the same battle (the one who loads opens a new link over it, and so does the sender)
    behind: 0, save: () => WAR.save(battle),
  };
  return me;
};
})();
