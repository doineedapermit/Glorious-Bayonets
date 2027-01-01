// Orders and reports: what a general sends out and what comes back. Sources of the numbers: values.js, rider and leader.
// An order is written, ridden to where the chief believes his man is, the man is found, he reads, his troops get ready: only then his task changes.
// A rider may be lost or taken; then nobody tells the sender. What the sender may know of his own orders is in known(), not in battle.orders.
// Besides the fields of SPEC.md section 4 an order may have: bearers 1-3 (several officers, several roads), written (slower; a spoken one is a minute),
// haste (kill the horse if need be), freedom 'letter' | 'aim' (to the letter: he will not march to the guns on his own),
// then: task or order (to follow when this is done). Tasks for the chief himself (to = his id): rally or go (ride there), signal { name },
// look { x, y } (an officer rides there, looks, comes back; also to any commander, who then sends one of his own).
// Any other task for the chief is an order to the whole army: it starts when the farthest of his direct subordinates can have it.
(() => {
const M = WAR.math, { min, max, round } = Math, R = () => WAR.values.rider, S = () => WAR.sight;
const PERSONAL = ['rally', 'go', 'look', 'signal'], TOP = ['division', 'corps', 'wing'];
const spot = [];

const init = battle => {
  battle.mind.orders = { byId: new Map(), believed: new Map(), signals: [new Map(), new Map()], loss: new Int32Array(battle.units.length), drop: new Int32Array(battle.units.length), held: new Map(), changed: new Map() };
  for (const c of battle.chain) c.mind.orders = { last: 0, said: new Map(), idle: battle.now, freedom: 'aim', start: 0 };
  for (const c of battle.chain) c.mind.orders.start = WAR.under(battle, c).reduce((n, u) => n + u.men, 0);
  for (const p of battle.ground.places || []) battle.mind.orders.held.set(p.id, holder(battle, p));
};
const manOf = (battle, id) => battle.commanders.get(id) || battle.byId.get(id);
const captain = (battle, id) => battle.commanders.get(id) || battle.commanders.get(battle.byId.get(id).commander);
const topOf = (battle, c) => { while (!TOP.includes(c.rank) && c.boss && battle.commanders.get(c.boss).rank !== 'army') c = battle.commanders.get(c.boss); return c; };
const isChief = (battle, c) => c.id === battle.sides[c.side].chief;
const minutes = (battle, metres, haste) => metres / 1000 * R().minutePerKm * (haste ? 0.6 : 1) * 60;      // in seconds; at best 3 min a km, blind/12 2.2

// ---------- riders ----------
const route = (battle, r, x, y) => { r.to = [x, y]; r.way = battle.ground.route(r.x, r.y, x, y, 'horse') || [[x, y]]; if (!r.way.length) r.way = [[x, y]]; };
const rider = (battle, side, from, to, more) => {
  const r = { side, x: from.x, y: from.y, from: [from.x, from.y], to: [to.x, to.y], leaves: battle.now, arrives: battle.now, phase: 'desk', way: null, asked: 0, until: 0, done: false, ...more };
  battle.riders.push(r); return r;
};
const ride = (battle, r) => {                                // one step on horseback; true when he is there
  const V = R(), G = battle.ground, air = battle.weather, next = r.way[0], dx = next[0] - r.x, dy = next[1] - r.y, d = M.len(dx, dy) || 1e-6;
  let f = G.pace(r.x, r.y, 'horse', 'march', dx / d, dy / d); f = f > 0 ? min(1, Math.sqrt(f)) : 0.3;                 // one man finds a way where a regiment does not
  f *= (battle.light < 0.3 || air.fog > 0.5 && (!air.fogtop || G.height(r.x, r.y) < air.fogtop) ? V.dark : 1);                 // mud is in G.pace
  let go = 1000 / (V.minutePerKm * 60) * (r.haste ? 1 / 0.6 : 1) * f * battle.dt;
  while (go > 0 && r.way.length) {
    const [x, y] = r.way[0], q = M.len(x - r.x, y - r.y);
    if (q <= go) { r.x = x; r.y = y; go -= q; r.way.shift(); } else { r.x += (x - r.x) / q * go; r.y += (y - r.y) / q * go; go = 0; }
  }
  return !r.way.length;
};
const formed = u => WAR.isSteady(u) && u.arm !== 'guns';
const danger = (battle, r) => {                              // enemy horse near, and none of ours to run to
  let bad = false; const V = R();
  for (const e of battle.near(r.x, r.y, V.danger, 1 - r.side, spot)) if (formed(e) && (e.arm === 'horse' || M.dist(e, r) < 100)) { bad = true; break; }
  return bad && !battle.near(r.x, r.y, V.danger, r.side, spot).some(formed);
};
const TASKS = { go: 'to march to', attack: 'to attack at', hold: 'to hold', support: 'to support at', screen: 'to screen at', pursue: 'to pursue towards', withdraw: 'to withdraw to', look: 'to look at', rally: 'to go to' };
const taken = (battle, r) => {                               // the enemy reads what he carried
  let who = null, best = 1e9; for (const e of battle.near(r.x, r.y, 600, 1 - r.side, spot)) { const d = M.dist(e, r); if (d < best) { best = d; who = e; } }
  if (!who) return; const h = topOf(battle, battle.commanders.get(who.commander)), o = r.what;
  const about = !o ? 'He carried nothing in writing.' : o.task ? `He carried an order for ${captain(battle, o.to).name} ${TASKS[o.task.do] || 'to move to'} ${placeName(battle, o.task, h)}.` : `He carried this report: "${o.text}"`;
  report(battle, { side: who.side, from: h.id, kind: 'contact', about: null, sure: 'sure', needs: !!(o && o.task), text: `We have taken an enemy officer. ${about}` });
};
const placeName = (battle, t, from) => { const p = t.place && battle.ground.place(t.place); return p ? p.name : t.x === undefined ? 'his present ground' : S().where(battle, t.x, t.y, from).replace(/^(at|near) /, ''); };
const goal = (battle, r) => r.back || !r.order ? WAR.chief(battle, r.side) : r.army ? battle.commanders.get(r.army) : manOf(battle, r.what.to);
const move = (battle, r) => {
  const V = R(), dice = battle.dice.orders;
  if (r.phase === 'desk') {
    if (battle.now < r.leaves) return;
    if (r.order && !r.back) {                                // no officer at hand, or no general to send him
      if (WAR.chief(battle, r.side).state === 'hit') return;
      if (battle.riders.reduce((n, o) => n + (o.side === r.side && o.order && o.phase !== 'desk'), 0) >= V.pool) return;
    }
    r.phase = 'ride'; r.leaves = battle.now; route(battle, r, r.to[0], r.to[1]);
    r.fate = dice.chance(V.lost) ? battle.now + (r.arrives - r.leaves) * dice() : Infinity;
  }
  if (r.phase === 'ride') {
    if (battle.now >= r.fate) { r.done = true; return; }     // his horse fell, he lost his way, he was shot: nobody knows
    if (r.look && battle.tick % 3 === 0 && looked(battle, r)) return;
    if (battle.tick % 3 === 0 && danger(battle, r) && dice.chance(1 - M.exp(-V.caught * battle.dt * 3 / 60))) { r.done = true; taken(battle, r); return; }
    if (ride(battle, r)) { r.phase = 'find'; r.until = battle.now + V.find * dice.spread(0.6); }
    return;
  }
  if (r.phase === 'find' && battle.now >= r.until) {
    if (r.look) { looked(battle, r, true); return; }
    const man = goal(battle, r); if (M.dist(man, r) > 300 && r.asked++ < 4) { r.phase = 'ride'; route(battle, r, man.x, man.y); return; }       // he has moved: on after him
    arrived(battle, r);
  }
};
const arrived = (battle, r) => {
  if (r.report) { r.done = true; r.report.arrived = battle.now; const side = battle.sides[r.side]; if (!r.report.routine) side.reports.push(r.report); battle.fresh.push(r.report); learn(battle, r.report); return; }
  if (r.back) { r.done = true; if (!r.what.receipt) r.what.receipt = battle.now; return; }
  deliver(battle, r.what); r.back = true; r.phase = 'desk'; r.leaves = battle.now + 60; r.haste = false; const chief = WAR.chief(battle, r.side); r.from = [r.x, r.y]; r.to = [chief.x, chief.y]; r.asked = 0;
  r.arrives = r.leaves + minutes(battle, M.dist(r, chief));
};
const learn = (battle, r) => {                               // the chief learns how his order fares from the report of the man who got it
  const t = battle.mind.orders.believed.get(r.from); if (!t || !t.order || r.seen < t.since) return;
  const o = battle.mind.orders.byId.get(t.order); if (r.finished && o && r.order === o.id) { o.heard = 'done'; t.done = true; } else if (o && !o.receipt && r.order === o.id) o.receipt = battle.now;
};
// an officer sent to look: rides until he can see the place or meets the enemy, looks, and rides back
const looked = (battle, r, here) => {
  if (!r.back) {
    const t = r.look, near = battle.near(r.x, r.y, 350, 1 - r.side, spot).some(formed);
    if (!here && !near && M.len(t.x - r.x, t.y - r.y) > 300 && S().level(battle, r.x, r.y, t.x, t.y) < 3) return false;
    r.facts = S().survey(battle, r.side, r.x, r.y, 1.5); r.sawAt = { x: r.x, y: r.y, t: battle.now, stopped: near && M.len(t.x - r.x, t.y - r.y) > 500 }; r.back = true; r.phase = 'ride';
    const c = WAR.chief(battle, r.side); route(battle, r, c.x, c.y); return true;
  }
  const chief = WAR.chief(battle, r.side); if (r.phase !== 'find') return false;
  if (M.dist(chief, r) > 300 && r.asked++ < 4) { r.phase = 'ride'; route(battle, r, chief.x, chief.y); return true; }
  const main = r.facts.slice().sort((a, b) => (b.men || 300) - (a.men || 300) || a.key - b.key)[0], list = main ? r.facts.filter(f => M.dist(f, main) < 1500) : [];
  const text = `Your officer, back from ${placeName(battle, r.look, { x: r.from[0], y: r.from[1] })}: ${r.sawAt.stopped ? 'I could not get there. ' : ''}${main ? S().sentence(battle, list, { x: chief.x, y: chief.y, me: true }) : 'no enemy there.'}`;
  const rep = { side: r.side, from: r.by, kind: main ? 'contact' : 'enemy-gone', text, about: null, sure: 'sure', needs: false, x: r.sawAt.x, y: r.sawAt.y, id: battle.next.report++, seen: r.sawAt.t, arrived: battle.now };
  const facts = r.facts.map(f => ({ ...f, from: r.by }));
  for (const c of battle.sides[r.side].contacts.values()) if (M.len(c.x - r.look.x, c.y - r.look.y) < 800 && !r.facts.some(f => M.dist(f, c) < 400) && !r.sawAt.stopped) facts.push({ empty: true, id: c.id, x: c.x, y: c.y, at: r.sawAt.t });
  if (battle.mind.letters) battle.mind.letters.set(rep.id, { facts, own: [] });
  battle.sides[r.side].reports.push(rep); battle.fresh.push(rep); r.done = true; if (r.what && !r.what.receipt) r.what.receipt = battle.now; if (r.what) { r.what.state = 'done'; r.what.heard = 'done'; }
  return true;
};
const sendLook = (battle, order, c) => {
  const t = order.task, d = M.len(t.x - c.x, t.y - c.y), V = R();
  const r = rider(battle, c.side, c, t, { look: t, by: c.id, what: order, haste: order.haste, leaves: battle.now + V.write[0] }); r.arrives = r.leaves + minutes(battle, d, order.haste);
  order.state = 'acting'; return r;
};

// ---------- giving an order ----------
const send = (battle, side, given) => {
  const B = battle.mind.orders, V = R(), chief = WAR.chief(battle, side), man = manOf(battle, given.to); if (!man || man.side !== side) throw Error(`order to ${given.to}: not one of ours`);
  if (!given.task || !given.task.do) throw Error(`order to ${given.to}: no task`);
  const task = { ...given.task }, own = man === chief, order = { bearers: 1, written: false, ...given, task, id: battle.next.order++, side, given: battle.now, arrives: battle.now, state: 'riding', delivered: null, receipt: null, heard: null };
  settlePlace(battle, side, task);
  battle.orders.push(order); B.byId.set(order.id, order);
  const now = !order.when || order.when.kind === 'now';
  if (now && task.do !== 'look' && task.do !== 'signal') B.believed.set(order.to, { ...task, order: order.id, since: battle.now, done: false });
  if (own && task.do === 'signal') { B.signals[side].set(task.name, { t: battle.now, x: chief.x, y: chief.y }); order.state = order.heard = 'done'; order.receipt = battle.now; return order; }
  if (own && task.do === 'look') { order.arrives = sendLook(battle, order, chief).arrives; return order; }
  if (own && PERSONAL.includes(task.do)) { order.receipt = battle.now; deliver(battle, order); return order; }
  if (order.evening) { order.receipt = battle.now; deliver(battle, order); return order; }
  let goalMan = man, far = 0; if (own) for (const id of chief.subs) { const c = battle.commanders.get(id), d = M.dist(c, chief); if (d > far) { far = d; goalMan = c; } }
  const news = battle.commanders.has(goalMan.id) ? battle.sides[side].news.get(goalMan.id) : null, units = goalMan.units && goalMan.units.length;
  const to = M.dist(chief, goalMan) < V.near ? goalMan : news && units && news.x === news.x ? news : goalMan, d = M.len(to.x - chief.x, to.y - chief.y);      // where he believes him to be
  if (d < V.near && M.dist(goalMan, chief) < V.near) { order.receipt = battle.now; deliver(battle, order); return order; }
  const write = V.write[order.written ? 1 : 0], count = M.clamp(round(order.bearers), 1, 3), dice = battle.dice.orders;
  order.arrives = battle.now + write + minutes(battle, d, order.haste) + V.find; if (own) order.army = true;
  for (let i = 0; i < count; i++) {
    const r = rider(battle, side, chief, to, { order: order.id, what: order, haste: !!order.haste, leaves: battle.now + write * dice.spread(0.3) + i * 20, army: own ? goalMan.id : null });
    r.arrives = order.arrives; r.expected = [chief.x, chief.y, to.x, to.y];
    if (i) { const s = i === 1 ? 0.2 : -0.2, mx = (chief.x + to.x) / 2 - (to.y - chief.y) * s, my = (chief.y + to.y) / 2 + (to.x - chief.x) * s; r.round = [mx, my]; }
  }
  return order;
};
const settlePlace = (battle, side, t) => {                    // names and contacts become ground, as the sender believes them
  const p = t.place && battle.ground.place(t.place), c = t.target && battle.sides[side].contacts.get(t.target);
  if (p && t.x === undefined) { t.x = p.x; t.y = p.y; } else if (c && t.x === undefined) { t.x = c.x; t.y = c.y; }
  if (t.do === 'withdraw' && t.x === undefined) { const b = battle.sides[side].base; t.x = b.x; t.y = b.y; }
};
const prepare = (battle, man) => {
  const V = R().start; if (!battle.commanders.has(man.id)) return V.unit * battle.dice.orders.spread(0.3);
  return (V[man.rank] || V.division) * battle.dice.orders.spread(0.3);
};
const deliver = (battle, order) => {
  if (order.state !== 'riding') return;                       // the second bearer comes too late
  const man = manOf(battle, order.to), c = captain(battle, order.to), mine = c.mind.orders, own = isChief(battle, c) && order.to === c.id, now = !order.when || order.when.kind === 'now';
  order.delivered = battle.now;
  if (order.task.do === 'look' && !own) { sendLook(battle, order, c); return; }
  if (order.to === c.id && order.id < mine.last && now) { order.state = 'replaced'; return; }          // an older order overtaken by a newer one
  if (order.to === c.id && now) { mine.last = order.id; c.waiting = c.waiting.filter(o => { const old = o.to === c.id && (!o.when || o.when.kind === 'now'); if (old) o.state = 'replaced'; return !old; }); }
  order.state = 'waiting'; order.ready = now ? battle.now + (order.evening || own && PERSONAL.includes(order.task.do) ? 0 : own ? R().start.division : prepare(battle, man)) : null; c.waiting.push(order);
};
const begin = (battle, c, order) => {
  const t = order.task, unit = battle.byId.get(order.to); order.state = 'acting'; order.began = battle.now;
  settlePlace(battle, c.side, t);
  if (unit) { unit.duty = { do: t.do, x: t.x ?? unit.x, y: t.y ?? unit.y, facing: t.facing ?? unit.facing, line: 1, role: unit.arm === 'guns' ? 'battery' : 'front', with: t.who || null, own: true, order: order.id }; return; }
  const old = c.task && c.task.order && battle.mind.orders.byId.get(c.task.order); if (old && old.state === 'acting') old.state = c.task.done ? 'done' : 'replaced';
  c.task = { ...t, order: order.id, since: battle.now, done: false }; c.mind.passed = false; c.mind.orders.freedom = order.freedom || 'aim'; c.mind.orders.idle = battle.now;
  if (order.when && order.when.kind !== 'now') battle.mind.orders.believed.set(c.id, { ...c.task });
  if (isChief(battle, c) && t.do === 'withdraw') { const s = battle.sides[c.side]; if (s.state === 'fighting') { s.state = 'withdrawing'; s.since = battle.now; } }
  const then = Array.isArray(order.then) ? order.then[0] : order.then, rest = Array.isArray(order.then) ? order.then.slice(1) : null;
  if (then) { const next = { to: order.to, task: { ...(then.task || then) }, when: then.when || { kind: 'done' }, then: rest && rest.length ? rest : undefined, id: battle.next.order++, side: order.side, given: order.given, arrives: order.arrives, delivered: battle.now, receipt: order.receipt, heard: null, state: 'waiting', ready: null };
    settlePlace(battle, c.side, next.task); battle.orders.push(next); battle.mind.orders.byId.set(next.id, next); c.waiting.push(next); }
};

// ---------- when: what the man who received it can see, hear or be told ----------
const steadyIn = (battle, x, y, r, side) => battle.near(x, y, r, side, spot).some(u => WAR.isSteady(u));
const holder = (battle, p) => { const a = steadyIn(battle, p.x, p.y, p.r || 200, 0), b = steadyIn(battle, p.x, p.y, p.r || 200, 1); return a === b ? null : a ? 0 : 1; };
const heavy = (battle, c, x, y, r) => {                       // guns firing within r of a point, as far as he can hear them
  let guns = 0; for (const u of battle.live) if (u.arm === 'guns' && battle.now - u.firedAt < 90 && M.len(u.x - x, u.y - y) < r && S().hears(battle, c.x, c.y, u.x, u.y)) guns += u.guns;
  return guns >= WAR.values.sound.heavy;
};
const truth = (battle, c, w) => {                            // has it happened, and where
  const p = w.place ? battle.ground.place(w.place) : null;
  if (w.kind === 'falls') return p && holder(battle, p) === c.side ? p : null;
  if (w.kind === 'lost') return p && holder(battle, p) === 1 - c.side ? p : null;
  if (w.kind === 'arrives') { const who = manOf(battle, w.who); if (!who || battle.commanders.has(w.who) && WAR.under(battle, who).every(WAR.isOut)) return null;
    return M.len(who.x - (w.x ?? c.x), who.y - (w.y ?? c.y)) < 500 ? { x: w.x ?? c.x, y: w.y ?? c.y } : null; }
  if (w.kind === 'gone') return S().level(battle, c.x, c.y, w.x, w.y, WAR.values.sight.scope) > 2 || battle.near(w.x, w.y, WAR.values.sight.form, c.side, spot).some(u => WAR.isSteady(u) && S().level(battle, u.x, u.y, w.x, w.y) > 2)
    ? (steadyIn(battle, w.x, w.y, w.r || 400, 1 - c.side) ? null : { x: w.x, y: w.y }) : null;
  return null;
};
const comes = (battle, c, order) => {
  const w = order.when;
  if (w.kind === 'at') return battle.now >= w.t;
  if (w.kind === 'done') return !c.task || c.task.done;
  if (w.kind === 'guns') { const near = w.near && manOf(battle, w.near); return near ? heavy(battle, c, near.x, near.y, 2000) : heavy(battle, c, c.x, c.y, 1e9); }
  if (w.kind === 'signal') { const s = battle.mind.orders.signals[c.side].get(w.name); return !!s && S().hears(battle, c.x, c.y, s.x, s.y); }
  if (w.kind === 'enemy') { for (const u of WAR.under(battle, c)) if (!WAR.isOut(u)) for (const e of u.sees) if (WAR.isSteady(e) && M.len(e.x - w.x, e.y - w.y) < (w.r || 400)) return true; return false; }
  const at = truth(battle, c, w); if (!at) { order.true = null; return false; }
  if (!order.true) {                                          // he sees it himself, or somebody must ride to him
    const sees = w.kind === 'gone' || S().level(battle, c.x, c.y, at.x, at.y, WAR.values.sight.scope) > 1 || M.dist(c, at) < 400;
    const from = w.place && battle.mind.orders.changed.get(w.place) || battle.now;             // the news may have been on the road already
    order.true = { knows: (sees ? battle.now : from) + (sees ? 0 : minutes(battle, M.dist(c, at)) + R().find + 60) };
  }
  return battle.now >= order.true.knows;
};
const wait = (battle, c) => {
  for (const order of c.waiting.slice()) {
    if (c.state === 'hit' && !isChief(battle, c)) return;
    if (order.ready === null) {
      const w = order.when; let yes = false;
      if (w.till !== undefined && battle.now >= w.till) { if (w.else === 'drop') { order.state = 'replaced'; c.waiting.splice(c.waiting.indexOf(order), 1); continue; } yes = true; }
      else if (w.kind === 'at' || w.kind === 'done' || battle.tick % 3 === 0) yes = comes(battle, c, order);
      if (!yes) continue;
      order.ready = battle.now + (w.kind === 'at' ? 0 : prepare(battle, manOf(battle, order.to)) * R().prepared);
    }
    if (battle.now < order.ready) continue;
    c.waiting.splice(c.waiting.indexOf(order), 1); begin(battle, c, order);
  }
};

// ---------- reports ----------
const MANY = { broken: ['has broken and is going back', 'have broken and are going back'], rallied: ['stands again', 'stand again'], wavering: ['wavers', 'waver'], ammo: ['is short of cartridges', 'are short of cartridges'] };
const report = (battle, r) => {
  const V = R(), chief = WAR.chief(battle, r.side), unit = battle.byId.get(r.from), c = captain(battle, r.from), top = topOf(battle, c), who = unit || c, said = c.mind.orders.said, key = `${r.from} ${r.kind}`;
  if (unit && MANY[r.kind] && !isChief(battle, top)) {          // his colonels tell the general, and he tells the chief once
    const open = battle.riders.find(o => o.report && o.phase === 'desk' && o.many === r.kind && o.top === top.id);
    if (open) { if (!open.names.includes(unit.name)) open.names.push(unit.name); const n = open.names.length; open.report.text = `${n < 4 ? open.names.slice(0, -1).join(', ') + ' and ' + open.names[n - 1] : `${n} of my units`} ${MANY[r.kind][1]}.`;
      open.report.needs = open.report.needs || !!r.needs; return open.report; }
  } else if (r.kind !== 'contact' && r.kind !== 'enemy-gone' && !r.fresh) { const old = said.get(key); if (old && battle.now - old.seen < V.again && old.about === (r.about ?? null) && (unit || old.order === (c.task && c.task.order || null))) return old; }
  const { delay = 0, fresh, ...rest } = r, t = unit ? null : c.task;
  const rep = { sure: 'sure', needs: false, about: null, ...rest, id: battle.next.report++, seen: battle.now, x: who.x, y: who.y, arrived: null, order: t && t.order || null, finished: !!(t && t.done) };
  if (rep.needs && ['help', 'ammo', 'sound', 'enemy-breaks', 'wavering'].includes(rep.kind)) {          // he asks, and then waits for the answer
    const m = top.mind.orders; if (battle.now - (m.pleaded ?? -1e9) < V.plead && !(rep.kind === 'help' && m.plea !== 'help')) rep.needs = false; else { m.pleaded = battle.now; m.plea = rep.kind; }
  }
  const close = M.dist(who, chief) < V.near; if (close && unit && MANY[r.kind] && !rep.needs) rep.routine = true;       // it happens under his eyes
  const many = unit && MANY[r.kind] && !close, relay = !close && !rep.needs && top.boss && top.boss !== chief.id ? V.relay : 0;
  const o = rider(battle, r.side, who, chief, { report: rep, what: rep, leaves: battle.now + delay + (close ? 0 : many ? 120 : V.write[0]) + relay });
  if (many) { o.many = r.kind; o.top = top.id; o.names = [unit.name]; rep.text = `${unit.name} ${MANY[r.kind][0]}.`; }
  o.arrives = o.leaves + (close ? 0 : minutes(battle, M.dist(who, chief)) + V.find); if (close) o.voice = true; said.set(key, rep);
  return rep;
};
// what a general of division tells of himself, whoever plays his deputy
const tellings = (battle, c) => {
  const L = WAR.values.leader, top = topOf(battle, c) === c, units = TOP.includes(c.rank) && c.rank !== 'division' ? c.units.map(id => battle.byId.get(id)) : WAR.under(battle, c); if (!top || !units.length || c.state === 'hit') return;
  const t = S().temper(battle, units), m = c.mind.orders, at = () => S().where(battle, t.x, t.y, c).replace(/^[\d,]+ m to the \S+ of me$/, 'on my ground'), say = (kind, text, needs = false) => report(battle, { side: c.side, from: c.id, kind, text: text[0].toUpperCase() + text.slice(1), needs });
  if (t.state === 'away') { m.away = true; return; }
  if (m.away) { m.away = false; say('arrived', `The head of my column has come on the field ${at()}. I bring about ${round(units.reduce((n, u) => n + (u.state === 'away' ? u.start : u.men), 0) / 100) * 100} men.${c.task || c.waiting.length ? '' : ' What are your orders?'}`, !c.task && !c.waiting.length); }
  const once = (k, test, every = 1800) => { if (!test) return false; if (battle.now - (m[k] ?? -1e9) < every) return false; m[k] = battle.now; return true; };
  let start = 0, lost = 0, shots = 0, foot = 0, sees = 0, runs = 0; for (const u of units) { if (u.state === 'away') continue; start += u.start; lost += u.killed + u.wounded + u.taken; if (u.arm === 'foot' && !WAR.isOut(u)) { shots += u.rounds * u.men; foot += u.men; }
    if (!WAR.isOut(u)) for (const e of u.sees) { sees++; if (e.state === 'routing') runs++; } }
  const busy = t.state === 'engaged' || t.state === 'pressed';
  if (t.state === 'broken' || t.state === 'gone') { if (once('broke', true, 1e9)) say('broken', 'my command is broken. I can do no more today.', true); return; }
  if (once('fight', busy, 3600)) say('engaged', `I am in action ${at()}.`);
  if (once('help', busy && (t.bad > L.help || lost > start * L.spent))) say('help', `I am hard pressed ${at()} and have lost about ${round(lost / max(1, start) * 20) * 5} men in a hundred. I need support.`, true);
  if (once('ammo', foot && busy && shots / foot < L.ammo, 3600)) say('ammo', 'my men have few cartridges left. They must be relieved.', true);
  if (once('beats', sees > 1 && runs * 2 > sees)) say('enemy-breaks', 'The enemy before me gives way.', runs > 2);
  const o = c.task && c.task.order && battle.mind.orders.byId.get(c.task.order);
  if (o && c.task.done && o.state === 'acting') { o.state = 'done'; m.idle = battle.now; if (!['done', 'arrived', 'taken'].some(k => { const q = m.said.get(`${c.id} ${k}`); return q && q.seen >= c.task.since; })) say('done', o.task.do === 'go' ? `I stand ${at()} as ordered.` : 'I have done what you ordered.', !c.waiting.length); }
  alone(battle, c, t, m);
};
// Left without orders, with guns thundering beyond the hill: a bold man marches, another asks
const alone = (battle, c, t, m) => {
  const L = WAR.values.leader, K = battle.mind.know, boss = c.boss && battle.commanders.get(c.boss);
  if (!K || t.state !== 'ready' || m.freedom === 'letter' || c.waiting.length || c.task && !(c.task.done && c.task.do === 'go') || boss && !isChief(battle, boss) && boss.task && !boss.task.done) return;
  if (battle.now - m.idle < L.alone || battle.now - (m.asked ?? -1e9) < L.alone * 2) return;
  let best = null, d = L.hears; for (const n of K.noise) { const q = M.dist(c, n); if (n.guns >= WAR.values.sound.heavy && q < d && S().hears(battle, c.x, c.y, n.x, n.y)) { d = q; best = n; } }
  if (!best || d < 1500) return; m.asked = battle.now;
  const P = WAR.profiles && WAR.profiles[c.profile], bold = P && P.traits && P.traits.aggression >= L.bold, at = S().where(battle, best.x, best.y, c);
  if (bold) { const f = (d - 800) / d; c.task = { do: 'go', x: c.x + (best.x - c.x) * f, y: c.y + (best.y - c.y) * f, since: battle.now, done: false, order: null, own: true }; c.mind.passed = false; }
  report(battle, { side: c.side, from: c.id, kind: 'sound', needs: !bold, text: `I hear heavy firing ${at}. ${bold ? 'I have no orders and march to it.' : 'I have no orders. Shall I go there?'}`, x: c.x, y: c.y });
};
const places = battle => {
  const held = battle.mind.orders.held;
  for (const p of battle.ground.places || []) {
    const now = holder(battle, p), old = held.get(p.id); if (now === null || now === old) continue; held.set(p.id, now); battle.mind.orders.changed.set(p.id, battle.now); if (old === null) continue;
    for (const s of [0, 1]) { let who = null, d = 1500; for (const u of battle.near(p.x, p.y, 1500, s, spot)) { const q = M.dist(u, p); if (q < d) { d = q; who = u; } }
      if (who) { const c = topOf(battle, battle.commanders.get(who.commander)); report(battle, { side: s, from: c.id, kind: now === s ? 'taken' : 'lost', about: p.id, needs: now !== s, text: now === s ? `${p.name} is ours.` : `We have lost ${p.name}.` }); } }
  }
};

// ---------- the generals themselves ----------
const fates = battle => {                                     // he shares the danger of the men about him
  const L = WAR.values.leader, B = battle.mind.orders, dice = battle.dice.orders;
  for (const u of battle.units) { const n = u.killed + u.wounded; B.drop[u.index] = n - B.loss[u.index]; B.loss[u.index] = n; }
  for (const c of battle.chain) {
    const m = c.mind.orders;
    if (c.state === 'hit') { if (battle.now >= m.heirAt) { c.state = 'ready'; c.acting = m.heir; } continue; }
    let men = 0, hit = 0; for (const u of battle.near(c.x, c.y, L.about, c.side, spot)) { men += u.men; hit += B.drop[u.index]; }
    if (!hit || !dice.chance(1 - M.exp(-hit / (men + hit) * L.hit))) continue;
    const next = c.subs.map(id => battle.commanders.get(id)).find(s => s.state === 'ready'), name = c.acting || c.name;
    c.state = 'hit'; m.heir = next ? next.acting || next.name : 'the senior colonel'; m.heirAt = battle.now + M.lerp(L.heir[0], L.heir[1], dice());
    report(battle, { side: c.side, from: c.id, kind: 'commander-hit', fresh: true, needs: c.rank !== 'brigade', text: `${name} has been ${dice.chance(WAR.values.core.killedShare) ? 'killed' : 'wounded'}. ${m.heir[0].toUpperCase()}${m.heir.slice(1)} takes over.` });
  }
};
const chiefs = battle => {
  for (const s of battle.sides) {
    const c = WAR.chief(battle, s.index), t = c.task;
    if (battle.tick % 6 === s.index && c.state === 'ready' && battle.near(c.x, c.y, 200, 1 - s.index, spot).some(formed)) {      // his staff takes his bridle
      const d = M.len(s.base.x - c.x, s.base.y - c.y) || 1; c.mind.flees = { x: c.x + (s.base.x - c.x) / d * min(d, 600), y: c.y + (s.base.y - c.y) / d * min(d, 600) }; }
    const to = c.mind.flees || (t && !t.done && (t.do === 'rally' || t.do === 'go') ? t : null); if (!to || c.state === 'hit' || to.x === undefined) continue;
    const dx = to.x - c.x, dy = to.y - c.y, d = M.len(dx, dy), go = R().chief / 60 * battle.dt * (d > 1 ? max(0.3, battle.ground.pace(c.x, c.y, 'horse', 'march', dx / d, dy / d)) : 1); c.mind.rodeAt = battle.now;
    if (d <= go) { c.x = to.x; c.y = to.y; if (c.mind.flees) c.mind.flees = null; else { t.done = true; const o = battle.mind.orders.byId.get(t.order); if (o) o.state = o.heard = 'done'; } } else { c.x += dx / d * go; c.y += dy / d * go; }
  }
};
// ---------- what the sender knows of his own orders and riders ----------
const known = (battle, side, clear) => {
  const orders = [], riders = [], newest = new Map();
  for (const o of battle.orders) if (o.side === side && (!o.when || o.when.kind === 'now') && o.task.do !== 'look') newest.set(o.to, o.id);
  for (const o of battle.orders) {
    if (o.side !== side) continue; const { true: knows, ready, began, delivered, heard, state, army, ...n } = o; n.task = { ...o.task };
    if (clear) Object.assign(n, { state, delivered });
    else { const now = !o.when || o.when.kind === 'now'; n.state = heard || (now && newest.get(o.to) !== o.id && o.task.do !== 'look' ? 'replaced' : o.receipt ? (now ? 'acting' : 'waiting') : battle.now < o.arrives ? 'riding' : 'waiting'); n.delivered = o.receipt ? o.arrives : null; }
    n.overdue = !n.receipt && battle.now > o.given + 2.2 * (o.arrives - o.given) + 600;                          // no answer: send another?
    orders.push(n);
  }
  for (const r of battle.riders) {
    if (r.side !== side || !r.order && !r.look) continue;
    if (clear) { riders.push({ x: r.x, y: r.y, from: r.from, to: r.to, leaves: r.leaves, arrives: r.arrives, order: r.what.id, back: !!r.back }); continue; }
  }
  if (!clear) for (const o of battle.orders) if (o.side === side && o.arrives > battle.now && !o.evening) {            // where he should be by now
    const r = o.task.do === 'look' ? { from: [battle.commanders.get(battle.sides[side].chief).x, battle.commanders.get(battle.sides[side].chief).y], to: [o.task.x, o.task.y] } : o.path; if (!r) continue;
    const f = M.clamp((battle.now - o.given) / max(1, o.arrives - o.given)); riders.push({ x: M.lerp(r.from[0], r.to[0], f), y: M.lerp(r.from[1], r.to[1], f), from: r.from, to: r.to, leaves: o.given, arrives: o.arrives, order: o.id, back: false });
  }
  for (const o of orders) delete o.path;
  return { orders, riders };
};

WAR.module('orders', {
  init, known, report, hitsLeaders: true,                     // generals are hit here, not in morale.js
  send(battle, side, given) {
    const order = send(battle, side, given), r = battle.riders.find(x => x.order === order.id);
    if (r) order.path = { from: r.from.slice(), to: r.to.slice() };
    return order;
  },
  step(battle) {
    for (let i = 0, n = battle.riders.length; i < n; i++) {
      const r = battle.riders[i]; if (r.voice && battle.now >= r.leaves) { arrived(battle, r); continue; }
      const fresh = r.phase === 'desk'; move(battle, r);
      if (fresh && r.phase === 'ride' && r.round && !r.back) r.way = battle.ground.route(r.x, r.y, r.round[0], r.round[1], 'horse').concat(battle.ground.route(r.round[0], r.round[1], r.to[0], r.to[1], 'horse'));      // the other road
    }
    if (battle.riders.some(r => r.done)) battle.riders = battle.riders.filter(r => !r.done);
    chiefs(battle);
    for (const c of battle.chain) if (c.waiting.length) wait(battle, c);
    if (battle.tick % 12 === 2) fates(battle);
    if (battle.tick % 12 === 7) for (const c of battle.chain) if (!isChief(battle, c)) tellings(battle, c);
    if (battle.tick % 12 === 10) places(battle);
  },
});
})();
