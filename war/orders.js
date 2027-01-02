// Orders and reports: what a general sends out and what comes back. Sources of the numbers: values.js, rider and leader.
// An order is written, ridden to where the chief believes his man is, the man is found, he reads, his troops get ready: only then his task changes.
// A rider may be lost or taken; then nobody tells the sender. What the sender may know of his own orders is in known(), not in battle.orders.
// Besides the fields of SPEC.md section 4 an order may have: bearers 1-3 (several officers, several roads), written (slower; a spoken one is a minute),
// haste (kill the horse if need be), freedom 'letter' | 'aim' (to the letter: he will not march to the guns on his own),
// then: task or order (to follow when this is done). Tasks for the chief himself (to = his id): rally or go (ride there), signal { name },
// look { x, y } (an officer rides there, looks, comes back; also to any commander, who then sends one of his own).
// report (to any commander): he answers how he stands, and keeps the task he has. back (to a unit): it goes back to its own general.
// fortify, loophole, break: work on the ground; he holds the place while his men dig, bar the houses or cut the bridge (labour below).
// hold with behind: true = out of sight behind the crest. when help { who }: as soon as that man has asked for help.
// Any other task for the chief is an order to the whole army: it starts when the farthest of his direct subordinates can have it.
(() => {
const M = WAR.math, { min, max, round } = Math, R = () => WAR.values.rider, S = () => WAR.sight;
const PERSONAL = ['rally', 'go', 'look', 'signal'], WORK = ['fortify', 'loophole', 'break'], ASIDE = ['look', 'signal', 'report', 'back', 'strike'], TOP = ['division', 'corps', 'wing'];
const spot = [];

const init = battle => {
  battle.mind.orders = { byId: new Map(), believed: new Map(), signals: [new Map(), new Map()], loss: new Int32Array(battle.units.length), drop: new Int32Array(battle.units.length), held: new Map(), changed: new Map(), works: [], stop: [-1e9, -1e9], sheet: [[], []], allies: [] };
  for (const c of battle.chain) c.mind.orders = { last: 0, said: new Map(), idle: battle.now, freedom: 'aim', start: 0 };
  for (const c of battle.chain) c.mind.orders.start = WAR.under(battle, c).reduce((n, u) => n + u.men, 0);
  for (const p of battle.ground.places || []) battle.mind.orders.held.set(p.id, holder(battle, p));
  // a wing of another nation under its own general: an allied army. Its chief obeys as an ally does, and acts when nobody asks him to
  for (const c of battle.chain) if (c.rank === 'wing' && c.boss) { let n = 0, strange = 0; for (const u of WAR.under(battle, c)) { n += u.men; if (u.nation !== battle.sides[c.side].nation) strange += u.men; } if (n && strange > n * WAR.values.leader.ally) battle.mind.orders.allies.push(c.id); }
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
  if (!who) return; const h = topOf(battle, battle.commanders.get(who.commander)), o = r.what, mo = h.mind.orders; if (battle.now - (mo.tookAt ?? -1e9) < R().again * 2) return; mo.tookAt = battle.now;      // one such letter in half an hour is enough from one man
  const about = !o || !o.task && (o.papers || o.kind === 'sheet') ? 'He carried nothing that we do not know.' : o.task ? `He carried an order for ${captain(battle, o.to).name} ${TASKS[o.task.do] || 'to move to'} ${placeName(battle, o.task, h)}.` : `He carried this report: "${o.text}"`;
  report(battle, { side: who.side, from: h.id, kind: 'contact', about: null, sure: 'sure', needs: !!(o && o.task), papers: true, text: `We have taken an enemy officer. ${about}` });
};
const placeName = (battle, t, from) => { const p = t.place && battle.ground.place(t.place); return p ? p.name : t.x === undefined ? 'his present ground' : S().where(battle, t.x, t.y, from).replace(/^(at|near) /, ''); };
const goal = (battle, r) => r.back || !r.order ? WAR.chief(battle, r.side) : r.army ? battle.commanders.get(r.army) : manOf(battle, r.what.to);
const move = (battle, r) => {
  const V = R(), dice = battle.dice.orders;
  if (r.phase === 'desk') {
    if (battle.now < r.leaves) return;
    if (r.order && !r.back) {                                // no officer at hand, or no general to send him
      if (WAR.chief(battle, r.side).state === 'hit') return;
      if (battle.riders.reduce((n, o) => n + (o.side === r.side && !!o.order && o.phase !== 'desk' ? 1 : 0), 0) >= V.pool) return;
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
  if (r.report) { r.done = true; const o = r.report, side = battle.sides[r.side]; o.arrived = battle.now; weigh(battle, o); if (!o.routine) side.reports.push(o); battle.fresh.push(o); learn(battle, o); return; }
  if (r.back) { r.done = true; if (!r.what.receipt) r.what.receipt = battle.now; return; }
  deliver(battle, r.what); if (r.what.task.do === 'report') { r.done = true; return; }             // the answer itself comes back
  r.back = true; r.phase = 'desk'; r.leaves = battle.now + 60; r.haste = false; const chief = WAR.chief(battle, r.side); r.from = [r.x, r.y]; r.to = [chief.x, chief.y]; r.asked = 0;
  r.arrives = r.leaves + minutes(battle, M.dist(r, chief));
};
// What a report is worth. rank 3 he must decide, 2 he will want to know it now, 1 news, 0 routine. Only ranks 3, and what he ordered himself, stop the clock;
// and after one stop the next dispatches are gathered on one sheet, so that he is not called every two minutes.
const RANK = { help: 3, lost: 3, broken: 2, 'commander-hit': 2, 'enemy-breaks': 2, taken: 2, arrived: 1, done: 1, 'enemy-gone': 2, sound: 2, ammo: 1, wavering: 1, engaged: 1, contact: 1, strength: 1, state: 2, rallied: 0 };
const weigh = (battle, r) => {
  const B = battle.mind.orders, man = battle.commanders.get(r.from), high = man && TOP.includes(man.rank); r.rank = r.routine ? 0 : RANK[r.kind] ?? 1;
  if (battle.byId.has(r.from) && r.rank > 1) r.rank = 1;                                       // one battalion is not his affair
  const o = r.order && B.byId.get(r.order), his = o && o.to === r.from && !(o.told || []).includes(r.kind) && !o.evening && o.given > battle.start && ['taken', 'done', 'arrived', 'state'].includes(r.kind) && !r.routine;
  if (r.needs || r.kind === 'broken' && high) r.rank = 3; else if (his) { r.rank = 2; r.needs = true; (o.told ||= []).push(r.kind); }          // once: who stands there for the third time says nothing new
  if (r.kind === 'taken' && r.about && high) { r.rank = 2; r.needs = true; }                    // a village or a height is ours
  if (!r.needs && r.rank > 2) r.rank = 2;
  if (!r.needs) return;
  r.answers = answers(battle, r); gather(battle, r);
};
const gather = (battle, r) => {
  const B = battle.mind.orders; if (r.sheet) return; r.needs = true;
  if (battle.now - B.stop[r.side] < R().sheet && !r.army) { r.needs = false; r.sheet = true; B.sheet[r.side].push(r); } else B.stop[r.side] = battle.now;
};
const sheets = battle => {
  const B = battle.mind.orders;
  for (const side of battle.sides) {
    const list = B.sheet[side.index]; if (!list.length || battle.now - B.stop[side.index] < R().sheet) continue;
    const chief = WAR.chief(battle, side.index), top = list.slice().sort((a, b) => b.rank - a.rank || a.id - b.id), name = r => (manOf(battle, r.from) || {}).name || 'A rider';
    const text = `${list.length > 1 ? `${list.length} dispatches have come in. ` : ''}${top.slice(0, 4).map(r => `${name(r)}: ${r.text}`).join(' ')}${list.length > 4 ? ` And ${list.length - 4} more.` : ''}`;
    const sheet = { side: side.index, from: chief.id, kind: 'sheet', text, about: null, sure: 'sure', needs: true, rank: top[0].rank, of: top.map(r => r.id), x: top[0].x, y: top[0].y, id: battle.next.report++, seen: battle.now, arrived: battle.now, order: null, finished: false };
    if (list.length === 1) sheet.answers = list[0].answers;
    side.reports.push(sheet); battle.fresh.push(sheet); list.length = 0; B.stop[side.index] = battle.now;
  }
};
// what he could say to it, each answer an order ready to send: WAR.answer(battle, side, report id, number). Made from what the chief knows, not from the truth
const answers = (battle, r) => {
  const side = battle.sides[r.side], chief = WAR.chief(battle, r.side), man = battle.commanders.get(r.from), B = battle.mind.orders; if (!man || man === chief) return [];
  const out = [], say = (text, to, task) => out.push({ text, order: { to, task, answer: r.id } }), place = r.about && battle.ground.place(r.about);
  const under = c => { const l = [c]; for (let i = 0; i < l.length; i++) for (const id of l[i].subs) l.push(battle.commanders.get(id)); return l; };
  const free = () => {                                           // the nearest who, as far as he knows, are not in the fight
    const list = []; for (const c of battle.chain) { if (c.side !== r.side || c.id === man.id || c === chief || !TOP.includes(c.rank) || under(c).includes(man) || under(man).includes(c)) continue;
      let n = 0, x = 0, y = 0, bad = false; for (const d of under(c)) { const q = d.units.length && side.news.get(d.id); if (!q) continue; if (q.state !== 'ready' && q.state !== 'marching') { if (q.men) bad = true; continue; } n += q.men; x += q.x * q.men; y += q.y * q.men; }
      const t = B.believed.get(c.id); if (bad || n < 500 || t && !t.done && t.do === 'attack') continue; list.push({ c, n, d: M.len(x / n - r.x, y / n - r.y) }); }
    return list.sort((a, b) => a.d - b.d || a.c.index - b.c.index).filter((o, i, l) => o.d < 5000 && !l.slice(0, i).some(p => under(p.c).includes(o.c) || under(o.c).includes(p.c))).slice(0, 3);
  };
  const metres = d => `${round(d / 100) * 100 || 100} m`;
  if (r.kind === 'help' || r.kind === 'wavering' || r.kind === 'ammo' || r.kind === 'broken') {
    for (const o of free()) say(`Send him ${o.c.name}: about ${round(o.n / 100) * 100} men, ${metres(o.d)} away`, o.c.id, { do: 'support', who: man.id });
    if (r.kind !== 'broken') say('He must hold with what he has', man.id, { do: 'hold', x: round(r.x), y: round(r.y) });
    say('He is to fall back in order', man.id, { do: 'withdraw', ...backFrom(battle, r, 1000) });
  } else if (r.kind === 'sound') { if (r.place) say('Yes, go there', man.id, { do: 'go', x: round(r.place[0]), y: round(r.place[1]) }); say('No, stay where you are', man.id, { do: 'hold', x: round(r.x), y: round(r.y) }); }
  else if (r.kind === 'lost' && place) { say(`Take ${place.name} back`, man.id, { do: 'attack', place: place.id, x: place.x, y: place.y }); for (const o of free().slice(0, 2)) say(`${o.c.name} is to take it back`, o.c.id, { do: 'attack', place: place.id, x: place.x, y: place.y }); say('Let it go, and hold the ground behind it', man.id, { do: 'hold', ...backFrom(battle, r, 500) }); }
  else if (r.kind === 'arrived' || r.kind === 'done' || r.kind === 'taken') { if (r.order) { say('Hold there', man.id, { do: 'hold', x: round(r.x), y: round(r.y) }); } say('Come to me, in reserve', man.id, { do: 'go', x: round(chief.x), y: round(chief.y) });
    let best = null, d = 6000; for (const q of side.reports) if (q.kind === 'help' && battle.now - q.seen < 2700 && q.from !== man.id) { const w = M.len(q.x - r.x, q.y - r.y); if (w < d) { d = w; best = q; } } if (best && manOf(battle, best.from) && battle.commanders.has(best.from)) say(`Go and help ${manOf(battle, best.from).name}`, man.id, { do: 'support', who: best.from }); }
  else if (r.army) {
    const x = round(r.army[0]), y = round(r.army[1]); let horse = null, most = 0; for (const c of battle.chain) { if (c.side !== r.side || c === chief) continue; let h = 0, f = 0; for (const u of WAR.under(battle, c)) if (u.arm === 'horse') h += u.start; else if (u.arm === 'foot') f += u.start; if (h > f * 2 && h > most) { most = h; horse = c; } }
    if (horse) say(`Send the horse: ${horse.name}`, horse.id, { do: 'pursue', x, y }); say('Everybody forward', chief.id, { do: 'pursue', x, y }); say('Nobody follows. Stay in order', chief.id, { do: 'hold' }); }
  else if (r.kind === 'enemy-breaks') { say('After them', man.id, { do: 'pursue', x: round(r.x), y: round(r.y) }); say('Stay in order where you are', man.id, { do: 'hold', x: round(r.x), y: round(r.y) }); }
  return out;
};
const backFrom = (battle, r, far) => { const b = battle.sides[r.side].base, d = M.len(b.x - r.x, b.y - r.y) || 1, f = min(d, far); return { x: round(r.x + (b.x - r.x) / d * f), y: round(r.y + (b.y - r.y) / d * f) }; };
WAR.answer = (battle, side, id, n) => {
  const r = battle.sides[side].reports.find(q => q.id === id), a = r && r.answers && r.answers[n]; if (!a) throw Error('There is no such answer to this report.');
  return WAR.command(battle, side, a.order);
};
const learn = (battle, r) => {                               // the chief learns how his order fares from the report of the man who got it
  const q = r.order && battle.mind.orders.byId.get(r.order); if (q && r.kind === 'state') { q.heard = 'done'; q.receipt ??= battle.now; } if (q && r.refuses) { q.heard = 'refused'; q.receipt ??= battle.now; if ((battle.mind.orders.believed.get(q.to) || {}).order === q.id) battle.mind.orders.believed.delete(q.to); return; }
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

// ---------- is it an order? ----------
// Everything that is not is refused with a sentence the sender can read. What is merely too much (width, effort) is cut to what is possible.
const NEEDS = { go: 1, attack: 1, hold: 0, support: 'who', screen: 1, pursue: 1, withdraw: 0, rally: 1, look: 1, signal: 'name', report: 0, back: 0, fortify: 0, loophole: 1, break: 1, strike: 0 };
const FIELDS = ['do', 'x', 'y', 'facing', 'width', 'place', 'target', 'who', 'road', 'effort', 'name', 'behind', 'role', 'form', 'till', 'order'], HEAD = ['to', 'when', 'written', 'bearers', 'haste', 'freedom', 'answer', 'why', 'keep'];
const WHEN = { now: [], at: ['t'], guns: [], falls: ['place'], lost: ['place'], arrives: ['who'], done: [], signal: ['name'], enemy: ['x', 'y'], gone: ['x', 'y'], help: ['who'] };
const check = (battle, side, given) => {
  const no = text => { const e = Error(text); e.refused = true; throw e; }, V = R(), name = id => (manOf(battle, id) || {}).name || id, mine = id => { const m = typeof id === 'string' && manOf(battle, id); return m && m.side === side ? m : null; };
  const number = (o, k, what) => { if (o[k] === undefined || o[k] === null) { if (o[k] === null || k in o) delete o[k]; return; } if (typeof o[k] !== 'number' || !Number.isFinite(o[k])) no(`${what} is not a number.`); };
  const spotOf = (o, what) => { number(o, 'x', `The place of ${what}`); number(o, 'y', `The place of ${what}`); if ((o.x === undefined) !== (o.y === undefined)) no(`The place of ${what} is only half given.`);
    if (o.x !== undefined && (Math.abs(o.x) > V.farthest || Math.abs(o.y) > V.farthest)) no('That place is not on any map of this battle.'); if (o.place !== undefined && !battle.ground.place(o.place)) no(`There is no place called ${o.place} here.`); };
  const cut = (o, keys) => { const q = {}; for (const k of keys) if (o[k] !== undefined) q[k] = o[k]; return q; };
  const task = (raw, man) => {
    if (!raw || typeof raw !== 'object' || !raw.do) no(`The order to ${man.name} does not say what he is to do.`); if (!Object.hasOwn(NEEDS, raw.do)) no(`${man.name} would not know what "${raw.do}" means.`);
    const t = cut(raw, FIELDS), need = NEEDS[t.do]; spotOf(t, `the order to ${man.name}`);
    for (const [k, what] of [['facing', 'The direction'], ['width', 'The width'], ['effort', 'The effort'], ['till', 'The time']]) number(t, k, what); if (t.form !== undefined && t.form !== 'squares') no('The form of the fight is his affair; only squares against horse can be ordered.');
    if (t.effort !== undefined) t.effort = M.clamp(t.effort); if (t.width !== undefined) t.width = M.clamp(t.width, 50, V.widest); if (t.facing !== undefined) t.facing = M.turn(0, t.facing);
    if (t.who !== undefined) { const w = mine(t.who); if (!w || !battle.commanders.has(t.who)) no(`${manOf(battle, t.who) ? name(t.who) + ' is not one of ours' : 'There is no such general'}: nobody can support him.`); if (w === man) no(`${man.name} cannot support himself.`); }
    if (t.target !== undefined && !battle.sides[side].contacts.has(t.target)) { if (t.x === undefined && t.place === undefined) no('Nobody knows any more where that enemy is.'); delete t.target; }
    if (need === 1 && t.x === undefined && t.place === undefined && t.target === undefined) no(`The order to ${man.name} names no place.`); if (need === 'who' && t.who === undefined) no(`The order to ${man.name} does not say whom he is to support.`); if (need === 'name' && !t.name) no('The signal has no name.');
    const unit = battle.byId.has(man.id), own = man === WAR.chief(battle, side);
    if (t.do === 'back' && !unit) no('Only a battery or a battalion can be sent back to its general.'); if (WORK.includes(t.do) && (unit || own)) no('That is work for a division: give the order to its general.'); if (t.do === 'signal' && !own) no('Only you can give a signal.');
    if (t.do !== 'strike') delete t.order; else { const q = battle.mind.orders.byId.get(t.order); if (!q || q.side !== side || q.to !== man.id) no(`${man.name} has no such order that could be struck.`); }
    if (t.do === 'break') { const b = bridgeAt(battle, t); if (!b) no('There is no bridge there.'); } if (t.do === 'loophole' && !villageAt(battle, t)) no('There is no village there.');
    return t;
  };
  const when = (raw, man) => {
    if (raw === undefined || raw === null) return undefined; const need = Object.hasOwn(WHEN, raw.kind) ? WHEN[raw.kind] : null; if (!need) no(`${man.name} would not know when "${raw.kind}" is.`);
    const w = cut(raw, ['kind', 't', 'near', 'place', 'who', 'x', 'y', 'r', 'name', 'till', 'else']); spotOf(w, 'the signal to begin'); for (const k of ['t', 'r', 'till']) number(w, k, 'The time'); if (w.r !== undefined) w.r = M.clamp(w.r, 50, 5000);
    for (const k of need) if (w[k] === undefined) no(`The order to ${man.name} does not say ${k === 't' ? 'at what hour' : k === 'who' ? 'who it is that he waits for' : 'where'}.`);
    for (const k of ['who', 'near']) if (w[k] !== undefined && !mine(w[k])) no(manOf(battle, w[k]) ? `${man.name} cannot know what ${name(w[k])} does: he is not one of ours. Name the ground instead.` : 'There is no such general.');
    return w;
  };
  if (!given || typeof given !== 'object') no('That is no order.'); const man = mine(given.to); if (!man) no(`${manOf(battle, given.to) ? name(given.to) + ' does not take orders from you' : 'There is no such man'}.`);
  const o = cut(given, HEAD); o.task = task(given.task, man); o.when = when(given.when, man); if (!o.when) delete o.when;
  if (given.evening && battle.tick === 0) o.evening = true;                                    // only before the first step: afterwards every order rides
  if (given.then) { const list = (Array.isArray(given.then) ? given.then : [given.then]).map(q => q.task || q.do ? { task: task(q.task || q, man), ...(q.when ? { when: when(q.when, man) } : {}) } : no('What is to follow is not an order.')); o.then = list; }
  o.bearers = M.clamp(round(Number.isFinite(o.bearers) ? o.bearers : 1), 1, 3); return o;
};
const bridgeAt = (battle, t) => { const p = t.place && battle.ground.place(t.place), x = t.x ?? (p && p.x), y = t.y ?? (p && p.y); let best = null, d = 150; for (const c of battle.ground.crossings || []) { if (c.ford) continue; const q = M.len(c.x - x, c.y - y); if (q < d) { d = q; best = c; } } return best; };
const villageAt = (battle, t) => { const p = t.place && battle.ground.place(t.place), x = t.x ?? (p && p.x), y = t.y ?? (p && p.y); return ((battle.data.ground || {}).villages || []).find(v => M.len(v.x - x, v.y - y) < (v.r || 150) + 100) || null; };

// The work of one night: one for each division, on ground it holds itself and the enemy does not watch. Ordered for a later hour it is work of the day and takes its time
const nightWork = (battle, side, given, man) => {
  const no = text => { const e = Error(text); e.refused = true; throw e; }, L = WAR.values.labour, t = given.task; if (given.when && given.when.kind !== 'now') return;
  const p = (t.do === 'break' ? bridgeAt(battle, t) : t.do === 'loophole' ? villageAt(battle, t) : null) || (t.place && battle.ground.place(t.place)) || { x: t.x ?? man.x, y: t.y ?? man.y }, x = p.x, y = p.y;
  if (battle.mind.orders.works.some(w => w.c === man.id && w.night) || [...battle.mind.orders.byId.values()].some(q => q.to === man.id && q.evening && WORK.includes(q.task.do) && (!q.when || q.when.kind === 'now') && q.state !== 'replaced')) no(`${man.name} has one night and one piece of work. He cannot do both.`);
  if (!WAR.under(battle, man).some(u => u.state !== 'away' && M.len(u.x - x, u.y - y) < L.reach + (p.r || 0))) no(`That is too far from where ${man.name} lies tonight.`);
  if (battle.near(x, y, L.watched, 1 - side, spot).length) no('That ground lies under the eyes of the enemy. Nobody can work there tonight.');
};

// ---------- giving an order ----------
const send = (battle, side, raw) => {
  const given = check(battle, side, raw), B = battle.mind.orders, V = R(), chief = WAR.chief(battle, side), man = manOf(battle, given.to);
  if (given.evening && WORK.includes(given.task.do)) nightWork(battle, side, given, man);
  const task = { ...given.task }, own = man === chief, order = { bearers: 1, written: false, ...given, task, id: battle.next.order++, side, given: battle.now, arrives: battle.now, state: 'riding', delivered: null, receipt: null, heard: null };
  settlePlace(battle, side, task);
  battle.orders.push(order); B.byId.set(order.id, order); if (order.answer !== undefined) { const r = battle.sides[side].reports.find(q => q.id === order.answer); if (r) r.answered = order.id; }
  const now = !order.when || order.when.kind === 'now';
  if (now && !ASIDE.includes(task.do)) B.believed.set(order.to, { ...task, order: order.id, since: battle.now, done: false });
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
  if (order.task.do === 'report') { order.state = 'done'; const K = battle.mods.know; if (K.answer) K.answer(battle, c, order); else report(battle, { side: c.side, from: c.id, kind: 'state', fresh: true, order: order.id, text: `I have ${WAR.under(battle, c).reduce((n, u) => n + (WAR.isOut(u) ? 0 : u.men), 0)} men with me.` }); return; }
  if (order.task.do === 'strike') { order.state = 'done'; const old = c.waiting.find(o => o.id === order.task.order); if (old) { old.state = 'replaced'; c.waiting = c.waiting.filter(o => o !== old); } return; }
  if (order.task.do === 'back') { order.state = 'done'; if (battle.byId.has(order.to)) man.duty = null; return; }
  if (refuses(battle, c, order)) return;
  if (order.to === c.id && order.id < mine.last && now) { order.state = 'replaced'; return; }          // an older order overtaken by a newer one
  if (order.to === c.id && now) { mine.last = order.id; c.waiting = c.waiting.filter(o => { const old = o.to === c.id && (!o.when || o.when.kind === 'now'); if (old) o.state = 'replaced'; return !old; }); }
  // a new order at once is the whole of what he is to do: what he was told before for a later hour falls, unless the order says that it stands (keep)
  if (order.to === c.id && now && !order.evening && !order.keep) { for (const o of c.waiting) if (o.to === c.id && o.given <= order.given) o.state = 'replaced'; c.waiting = c.waiting.filter(o => o.state !== 'replaced'); }
  order.state = 'waiting'; order.ready = now ? battle.now + (order.evening || own && PERSONAL.includes(order.task.do) ? 0 : own ? R().start.division : prepare(battle, man)) : null; c.waiting.push(order);
};
const begin = (battle, c, order) => {
  let t = order.task; const unit = battle.byId.get(order.to); order.state = 'acting'; order.began = battle.now;
  settlePlace(battle, c.side, t);
  if (!unit && WORK.includes(t.do)) t = toil(battle, c, order); else if (!unit) { battle.mind.orders.works = battle.mind.orders.works.filter(w => w.c !== c.id || w.done); if (t.do === 'hold' && t.behind) t = shelter(battle, c, t); }
  if (!unit && isChief(battle, c) && t.do === 'hold' && t.x === undefined) {                    // "Stand where you are": every corps on its own ground, not all about its general
    for (const id of c.subs) { const s = battle.commanders.get(id), at = WAR.middle(battle, s), off = id => { const q = battle.commanders.get(id); if (q.task && q.task.do === 'withdraw') q.task = null; q.subs.forEach(off); }; off(id); if (s.state === 'hit' || !at || allyOf(battle, s) || WAR.under(battle, s).every(WAR.isOut)) continue;
      s.task = { do: 'hold', x: at.x, y: at.y, facing: t.facing ?? WAR.under(battle, s).find(u => !WAR.isOut(u)).facing, by: c.id, order: order.id, since: battle.now, done: false }; s.mind.passed = false; }
    t = { ...t, do: 'rally', x: c.x, y: c.y };
  }
  if (!unit && isChief(battle, c) && t.do === 'go') t = { ...t, do: 'rally' };                  // he rides there himself; his army stays at its work
  if (!unit && t.do === 'withdraw') for (const u of WAR.under(battle, c)) if (u.duty && u.duty.own && !u.duty.sally) u.duty = null;      // guns lent to somebody else do not stay behind
  if (unit) { unit.duty = { do: t.do, x: t.x ?? unit.x, y: t.y ?? unit.y, facing: t.facing ?? unit.facing, line: 1, role: unit.arm === 'guns' ? 'battery' : 'front', with: t.who || null, own: true, order: order.id }; return; }
  const old = c.task && c.task.order && battle.mind.orders.byId.get(c.task.order); if (old && old.state === 'acting') old.state = c.task.done ? 'done' : 'replaced';
  c.task = { ...t, order: order.id, since: battle.now, done: false }; c.mind.passed = false; c.mind.orders.freedom = order.freedom || 'aim'; c.mind.orders.idle = battle.now;
  if (order.when && order.when.kind !== 'now') battle.mind.orders.believed.set(c.id, { ...c.task });
  if (isChief(battle, c) && !PERSONAL.includes(order.task.do)) { const s = battle.sides[c.side];
    if (t.do === 'withdraw' && s.state === 'fighting') { s.state = 'withdrawing'; s.since = battle.now; } else if (t.do !== 'withdraw' && s.state === 'withdrawing') { s.state = 'fighting'; s.since = battle.now; } }      // he has thought better of it
  const then = Array.isArray(order.then) ? order.then[0] : order.then, rest = Array.isArray(order.then) ? order.then.slice(1) : null;
  if (then) { const next = { to: order.to, task: { ...(then.task || then) }, when: then.when || { kind: 'done' }, then: rest && rest.length ? rest : undefined, id: battle.next.order++, side: order.side, given: order.given, arrives: order.arrives, delivered: battle.now, receipt: order.receipt, heard: null, state: 'waiting', ready: null };
    settlePlace(battle, c.side, next.task); battle.orders.push(next); battle.mind.orders.byId.set(next.id, next); c.waiting.push(next); }
};

// ---------- when: what the man who received it can see, hear or be told ----------
const steadyIn = (battle, x, y, r, side) => battle.near(x, y, r, side, spot).some(u => WAR.isSteady(u));
// who holds a place: foot and horse that stand in it; guns alone only while nobody else is there
const holder = (battle, p) => {
  let a = false, b = false, ga = false, gb = false; for (const u of battle.near(p.x, p.y, p.r || 200, -1, spot)) { if (!WAR.isSteady(u)) continue; if (u.arm === 'guns') { if (u.side) gb = true; else ga = true; } else if (u.side) b = true; else a = true; }
  return a !== b ? a ? 0 : 1 : a || ga === gb ? null : ga ? 0 : 1;
};
// somebody of his side who has the place before his eyes, the nearest to the man who is to hear of it: nobody can tell what nobody sees
const witness = (battle, c, p) => {
  let best = null, d = 1e9; for (const u of battle.near(p.x, p.y, max(WAR.values.sight.masses, p.r || 0), c.side, spot)) { if (u.state === 'gone') continue; const q = M.dist(u, c); if (q < d && (M.dist(u, p) < (p.r || 200) + 150 || S().level(battle, u.x, u.y, p.x, p.y) > 1)) { d = q; best = u; } }
  return best;
};
const heavy = (battle, c, x, y, r) => {                       // guns firing within r of a point, as far as he can hear them
  let guns = 0; for (const u of battle.live) if (u.arm === 'guns' && battle.now - u.firedAt < 90 && M.len(u.x - x, u.y - y) < r && S().hears(battle, c.x, c.y, u.x, u.y)) guns += u.guns;
  return guns >= WAR.values.sound.heavy;
};
const truth = (battle, c, w) => {                            // has it happened, and where
  const p = w.place ? battle.ground.place(w.place) : null;
  if (w.kind === 'falls') return p && holder(battle, p) === c.side ? p : null;
  if (w.kind === 'lost') return p && holder(battle, p) === 1 - c.side && (S().level(battle, c.x, c.y, p.x, p.y, WAR.values.sight.scope) > 1 || witness(battle, c, p)) ? p : null;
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
  if (w.kind === 'help') { const m = (battle.commanders.get(w.who) || captain(battle, w.who)).mind.orders, man = manOf(battle, w.who); return m.criedAt > order.delivered - 1800 && battle.now >= m.criedAt + (M.dist(c, man) < R().near ? 0 : minutes(battle, M.dist(c, man)) + R().find + 60); }   // he sends to his neighbour as well as to the chief
  if (w.kind === 'guns') { const near = w.near && manOf(battle, w.near); return near ? heavy(battle, c, near.x, near.y, 2000) : heavy(battle, c, c.x, c.y, 1e9); }
  if (w.kind === 'signal') { const s = battle.mind.orders.signals[c.side].get(w.name); return !!s && S().hears(battle, c.x, c.y, s.x, s.y); }
  if (w.kind === 'enemy') { for (const u of WAR.under(battle, c)) if (!WAR.isOut(u)) for (const e of u.sees) if (WAR.isSteady(e) && M.len(e.x - w.x, e.y - w.y) < (w.r || 400)) return true; return false; }
  const at = truth(battle, c, w); if (!at) { if (!order.true) return false; if (battle.now < order.true.leaves) { order.true = null; return false; } return battle.now >= order.true.knows; }      // the rider has left: his news arrives, though it may be old by then
  if (!order.true) {                                          // he sees it himself, or somebody must ride to him
    const sees = w.kind === 'gone' || S().level(battle, c.x, c.y, at.x, at.y, WAR.values.sight.scope) > 1 || M.dist(c, at) < 400;
    const from = w.place && battle.mind.orders.changed.get(w.place) || battle.now;             // the news may have been on the road already
    order.true = { leaves: sees ? battle.now : from + 60, knows: (sees ? battle.now : from) + (sees ? 0 : minutes(battle, M.dist(c, at)) + R().find + 60) };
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
const CRIES = { help: 'help', wavering: 'help', ammo: 'ammo', sound: 'sound', 'enemy-breaks': 'breaks' }, fresh_ = r => !!r.fresh || !r.needs && r.kind === 'wavering';
const ill = (battle, c) => { let start = 0, lost = 0, bad = 0, n = 0; for (const u of WAR.under(battle, c)) { if (u.state === 'away') continue; start += u.start; lost += u.killed + u.wounded + u.taken; if (WAR.isOut(u)) continue; n += u.men; if (u.state !== 'steady') bad += u.men; } return start ? lost / start + (n ? bad / n : 1) * 0.5 : 1; };
const report = (battle, r) => {
  const V = R(), chief = WAR.chief(battle, r.side), unit = battle.byId.get(r.from), c = captain(battle, r.from), top = topOf(battle, c), who = unit || c, said = c.mind.orders.said, key = `${r.from} ${r.kind}`;
  if (unit && MANY[r.kind] && !isChief(battle, top)) {          // his colonels tell the general, and he tells the chief once
    const open = battle.riders.find(o => o.report && o.phase === 'desk' && o.many === r.kind && o.top === top.id);
    if (open) { if (!open.names.includes(unit.name)) open.names.push(unit.name); const n = open.names.length; open.report.text = `${n < 4 ? open.names.slice(0, -1).join(', ') + ' and ' + open.names[n - 1] : `${n} of my units`} ${MANY[r.kind][1]}.`;
      open.report.needs = open.report.needs || !!r.needs; return open.report; }
  } else if (r.kind !== 'contact' && r.kind !== 'enemy-gone' && !r.fresh) { const old = said.get(key); if (old && battle.now - old.seen < V.again && old.about === (r.about ?? null) && (unit || old.order === (c.task && c.task.order || null))) return old; }
  // the same cry again is not news, unless it has become worse since: then it is sent, and says so
  let worse = false;
  if (CRIES[r.kind] && !fresh_(r)) {
    const m = top.mind.orders, k = CRIES[r.kind], old = (m.cries ||= {})[k], bad = ill(battle, top);
    if (r.kind === 'help' || r.kind === 'wavering') m.criedAt = old && battle.now - old.t < V.plead ? m.criedAt : battle.now;
    if (old && battle.now - old.t < V.plead && !(r.kind !== 'sound' && bad > old.bad + V.worse)) { old.rep.again = (old.rep.again || 0) + 1; old.rep.last = battle.now; return old.rep; }
    worse = !!old && battle.now - old.t < V.plead; m.cries[k] = { t: battle.now, bad, rep: null };
  }
  const { delay = 0, fresh, ...rest } = r, t = unit ? null : c.task;
  const rep = { sure: 'sure', needs: false, about: null, ...rest, id: battle.next.report++, seen: battle.now, x: who.x, y: who.y, arrived: null, order: r.order ?? (t && t.order || null), finished: !!(t && t.done) };
  if (CRIES[rep.kind] && !fresh) { if (worse) rep.text = `It has become worse. ${rep.text}`; top.mind.orders.cries[CRIES[rep.kind]].rep = rep; }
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
  const desk = boss && !isChief(battle, boss) ? boss.mind.orders : m;                         // one question from a corps, not one from each division
  if (battle.now - m.idle < L.alone || battle.now - (m.asked ?? -1e9) < L.alone * 2) return;
  let best = null, d = L.hears; for (const n of K.noise) { const q = M.dist(c, n); if (n.guns >= WAR.values.sound.heavy && q < d && S().hears(battle, c.x, c.y, n.x, n.y)) { d = q; best = n; } }
  if (!best) return; m.asked = battle.now;
  const P = WAR.profiles && WAR.profiles[c.profile], bold = P && P.traits && P.traits.aggression >= L.bold, at = S().where(battle, best.x, best.y, c);
  if (bold) { const near = nearest(battle, c, 1800);                                          // the fight is before his eyes: he goes into it; else he goes near, and sees
    const f = max(0, (d - 800) / d); c.task = near ? { do: 'attack', x: near.x, y: near.y, effort: 0.5, since: battle.now, done: false, order: null, own: true } : { do: 'go', x: c.x + (best.x - c.x) * f, y: c.y + (best.y - c.y) * f, since: battle.now, done: false, order: null, own: true }; c.mind.passed = false; }
  if (!bold && battle.now - (desk.askedFor ?? -1e9) < L.alone * 2) return; desk.askedFor = battle.now;
  report(battle, { side: c.side, from: c.id, kind: 'sound', needs: !bold, place: [best.x, best.y], text: `I hear heavy firing ${at}. ${bold ? 'I have no orders and march to it.' : 'I have no orders. Shall I go there?'}`, x: c.x, y: c.y });
};
const aimed = (s, id) => !!s.aim && ((s.aim.places || []).includes(id) || (s.aim.keep || []).includes(id));
// the other army gives way as a whole: of those who have it before their eyes the one nearest to the chief writes so, and asks
const collapse = battle => {
  const B = battle.mind.orders; B.told ||= [false, false];
  for (const s of battle.sides) {
    const e = battle.sides[1 - s.index]; if (e.state === 'fighting') { B.told[s.index] = false; continue; } if (B.told[s.index] || s.state !== 'fighting' || battle.now - e.since < 120) continue;
    let who = null, d = 0, x = 0, y = 0, n = 0; const V_SEES = WAR.values.sight.masses; for (const u of battle.live) if (u.side !== s.index) { x += u.x * u.men; y += u.y * u.men; n += u.men; } if (!n) continue; x /= n; y /= n;
    const chief = WAR.chief(battle, s.index); d = 1e9; for (const u of battle.live) { if (u.side !== s.index || !WAR.isSteady(u)) continue; const q = M.dist(u, chief); if (q < d && u.sees.some(o => M.dist(u, o) < V_SEES)) { d = q; who = u; } } if (!who) continue; B.told[s.index] = true;
    report(battle, { side: s.index, from: topOf(battle, battle.commanders.get(who.commander)).id, kind: 'enemy-breaks', fresh: true, needs: true, army: [x, y], text: e.state === 'broken' ? 'Their whole army is going back in disorder. Shall we go after them?' : 'Their whole army is marching off. Shall we go after them?' });
  }
};
const places = battle => {
  const held = battle.mind.orders.held;
  const B = battle.mind.orders; B.sure ||= new Map(held); B.turned ||= new Map();
  for (const p of battle.ground.places || []) {
    const now = holder(battle, p); if (now !== null && now !== held.get(p.id)) { held.set(p.id, now); B.changed.set(p.id, battle.now); }
    // he writes when it has stayed so for some minutes, not each time a battalion runs in or out
    const old = B.sure.get(p.id); if (now === null || now === old) { if (now === old) B.turned.delete(p.id); continue; } if (!B.turned.has(p.id)) B.turned.set(p.id, battle.now); if (battle.now - B.turned.get(p.id) < R().stays) continue;
    B.turned.delete(p.id); B.sure.set(p.id, now); if (old === null && !battle.sides.some(s => aimed(s, p.id))) continue; const small = /^the (bridge|ford|new works)$/.test(p.name);
    for (const s of [0, 1]) { const aim = aimed(battle.sides[s], p.id), far = aim ? 6000 : 1500; if (now !== s && old === null && !(battle.sides[s].aim.keep || []).includes(p.id)) continue; let who = null, d = far; for (const u of battle.near(p.x, p.y, far, s, spot)) { const q = M.dist(u, p); if (q < d) { d = q; who = u; } }
      if (who) { const c = topOf(battle, battle.commanders.get(who.commander)); report(battle, { side: s, from: c.id, kind: now === s ? 'taken' : 'lost', about: p.id, needs: now !== s && (!small || aim), routine: small && !aim, fresh: aim || undefined, aim: aim || undefined, text: now === s ? `${p.name} is ours.` : `We have lost ${p.name}.` }); } }
  }
};

// the middle of the formed enemies his own men see within r, or null
const nearest = (battle, c, r) => {
  let e = null, d = r; for (const u of WAR.under(battle, c)) if (!WAR.isOut(u)) for (const o of u.sees) { const q = M.dist(o, c); if (q < d && WAR.isSteady(o)) { d = q; e = o; } } if (!e) return null;
  let x = 0, y = 0, n = 0; for (const o of battle.near(e.x, e.y, 500, 1 - c.side, spot)) if (WAR.isSteady(o)) { x += o.x * o.men; y += o.y * o.men; n += o.men; } return n ? { x: x / n, y: y / n, men: n, d } : { x: e.x, y: e.y, men: e.men, d };
};

// ---------- work on the ground: a bank of earth, houses made ready, a bridge cut ----------
const toil = (battle, c, order) => {                          // he holds the place, and his men work there
  const t = order.task, B = battle.mind.orders, p = t.do === 'break' ? bridgeAt(battle, t) : t.do === 'loophole' ? villageAt(battle, t) : null, x = p ? p.x : t.x ?? c.x, y = p ? p.y : t.y ?? c.y, foe = battle.sides[1 - c.side].base;
  const f = t.facing ?? M.atan2(foe.y - y, foe.x - x), w = { c: c.id, kind: t.do, x, y, f, done: false, work: 0, order: order.id, at: battle.now, name: p && p.name || (t.place && battle.ground.place(t.place) || {}).name || null, width: M.clamp(t.width ?? WAR.values.labour.bankWide, 100, WAR.values.labour.bankWide) };
  B.works = B.works.filter(o => o.c !== c.id || o.done); B.works.push(w); if (order.evening && (!order.when || order.when.kind === 'now')) { w.night = true; finished(battle, w, true); }
  return { do: 'hold', x, y, facing: f, place: t.place, width: t.width };
};
const finished = (battle, w, night) => {                      // the ground is made anew with the change in it
  const L = WAR.values.labour, D = battle.data.ground || {}, next = { ...D }; w.done = true;
  if (w.kind === 'fortify') { const rx = M.sin(w.f), ry = -M.cos(w.f), cx = M.cos(w.f), cy = M.sin(w.f), h = w.width / 2, bow = 30;      // a shallow curve, 30 m before the line, open behind
    const pts = [-1, -0.5, 0, 0.5, 1].map(k => [w.x + rx * h * k + cx * (bow * (1 - k * k) + 15), w.y + ry * h * k + cy * (bow * (1 - k * k) + 15)]); next.works = (D.works || []).concat([{ id: `dug${battle.mind.orders.works.length}`, name: 'the new works', kind: 'bank', pts: pts.slice(0, 3), height: night ? L.nightBank : L.bank, open: true }, { id: `dug${battle.mind.orders.works.length}b`, name: 'the new works', kind: 'bank', pts: pts.slice(2), height: night ? L.nightBank : L.bank, open: true }]); }
  else if (w.kind === 'loophole') next.villages = (D.villages || []).map(v => M.len(v.x - w.x, v.y - w.y) < 1 ? { ...v, walls: (v.walls ?? 1) + (v.ready ? 0 : 1), ready: true } : v);
  else next.bridges = battle.ground.crossings.filter(c => !c.ford && M.len(c.x - w.x, c.y - w.y) > 1).map(({ id, name, x, y }) => ({ id, name, x, y })).concat((D.bridges || []).filter(b => b.broken), { x: w.x, y: w.y, broken: true });
  battle.data = { ...battle.data, ground: next }; const old = battle.ground, made = battle.mods.ground.make(next, battle); for (const k of Object.keys(old)) if (made[k] === undefined) made[k] = old[k]; battle.ground = made;
};
const labour = battle => {
  const L = WAR.values.labour;
  for (const w of battle.mind.orders.works) {
    if (w.done) continue; const c = battle.commanders.get(w.c); let hands = 0; for (const u of WAR.under(battle, c)) if (u.arm === 'foot' && u.state === 'steady' && battle.now - u.hitAt > 120 && u.speed < 0.3 && M.dist(u, w) < L.there) hands += u.men;
    if (!hands) continue; if (battle.near(w.x, w.y, L.enemy, 1 - c.side, spot).some(e => WAR.isSteady(e) && e.arm !== 'guns')) continue;
    w.work += 60 * min(1, hands / L.hands); if (w.work < { fortify: L.earth, loophole: L.walls, break: L.bridge }[w.kind]) continue;
    finished(battle, w); const o = battle.mind.orders.byId.get(w.order); if (o) o.state = 'done';
    report(battle, { side: c.side, from: c.id, kind: 'done', fresh: true, order: w.order, text: { fortify: 'The bank is up. My men have cover as high as their belts.', loophole: `${w.name || 'The village'} is ready: doors barred, holes in the walls.`, break: `${w.name ? w.name[0].toUpperCase() + w.name.slice(1) : 'The bridge'} is down.` }[w.kind] });
  }
};
// behind the crest: the nearest ground to the rear that the other side cannot look into from where its guns would stand
const shelter = (battle, c, t) => {
  const L = WAR.values.labour, G = battle.ground, foe = battle.sides[1 - c.side].base, x = t.x ?? c.x, y = t.y ?? c.y, f = t.facing ?? M.atan2(foe.y - y, foe.x - x), cx = M.cos(f), cy = M.sin(f);
  for (let back = 0; back <= L.crest; back += 25) { const px = x - cx * back, py = y - cy * back; if ([0.6, 1, 1.5].every(k => !G.sees(x + cx * L.watch * k, y + cy * L.watch * k, 2, px, py, 1.8))) return { ...t, x: px, y: py, facing: f, crest: [x, y] }; }
  report(battle, { side: c.side, from: c.id, kind: 'engaged', fresh: true, text: 'There is no cover behind this crest. I stand on it.' }); return { ...t, x, y, facing: f };
};

// ---------- an ally is asked, not ordered ----------
const allyOf = (battle, c) => { const A = battle.mind.orders.allies; if (!A.length) return null; for (let b = c; b; b = b.boss && battle.commanders.get(b.boss)) if (A.includes(b.id)) return b; return null; };
const traitsOf = (battle, c) => (WAR.profile ? WAR.profile(c.profile, battle.data.year) : { traits: { aggression: 5, patience: 5 } }).traits;
const friendsFight = (battle, a) => { const K = battle.mind.know; if (!K) return false; for (const n of K.noise) if (n.guns >= WAR.values.sound.heavy && S().hears(battle, a.x, a.y, n.x, n.y)) return true; return false; };
// what does not go against his nature he does. A bold man will not stand or go back while his friend is fighting; a careful one will not attack alone a stronger enemy
const refuses = (battle, c, order) => {
  const a = order.evening ? null : allyOf(battle, c); if (!a || order.when && order.when.kind !== 'now') return false;
  const t = traitsOf(battle, a), kind = order.task.do; let why = null;
  if ((kind === 'hold' || kind === 'withdraw') && t.aggression >= 8) { const e = nearest(battle, a, 2500); let men = 0, lost = 0; for (const u of WAR.under(battle, a)) { if (WAR.isOut(u)) continue; men += u.men; lost += u.start - u.men; } if (friendsFight(battle, a) && men > lost * 3 && (!e || e.men < men * 1.5)) why = `I do not stand by while you are fighting. I go forward.`; }
  if (kind === 'attack' && t.aggression <= 4) { const e = nearest(battle, c, 2500); let men = 0; for (const u of WAR.under(battle, a)) if (!WAR.isOut(u)) men += u.men; if (e && e.men > men * 1.2) why = 'They are stronger than I am here. I shall attack when you do, or when my other troops are up.'; }
  if (!why) return false; order.state = 'refused';
  const r = report(battle, { side: c.side, from: a.id, kind: 'engaged', fresh: true, needs: true, order: order.id, text: why }); if (r) r.refuses = order.id; return true;
};
// without a request he follows his own judgment: troops of his that stand on the field with nothing to do go for the nearest enemy he knows of, or to the sound of the guns
const idle = (battle, c) => !c.task || c.task.done || ['hold', 'support', 'go'].includes(c.task.do) && !(battle.mind.orders.byId.get(c.task.order) || {}).to;      // a place in the line given by a staff, not an order to him, does not bind him
const allies = battle => {
  for (const id of battle.mind.orders.allies) {
    const a = battle.commanders.get(id), L = WAR.values.leader, t = traitsOf(battle, a), side = battle.sides[a.side]; if (a.state === 'hit' || side.control === 'none' || !idle(battle, a) || a.waiting.length || side.state !== 'fighting' || battle.light < 0.3) continue;
    let men = 0; for (const u of WAR.under(battle, a)) if (!WAR.isOut(u) && WAR.isSteady(u)) men += u.men; if (men < L.allyMen * (1.5 - t.aggression * 0.1)) continue;
    for (const sid of a.subs) {
      const c = battle.commanders.get(sid), all = WAR.under(battle, c), up = all.filter(u => !WAR.isOut(u)); if (c.state === 'hit' || !up.length || !idle(battle, c) || c.waiting.length || c.subs.some(x => { const q = battle.commanders.get(x); return q.task && !q.task.done && q.task.order || q.waiting.length; })) continue;
      const m = c.mind.orders; if (battle.now - (m.will ?? -1e9) < L.alone || c.task && c.task.done && battle.now - c.task.since < L.alone) continue;
      let e = nearest(battle, c, L.allyEnemy); if (!e) { let d = L.allyEnemy; for (const q of side.contacts.values()) { if (q.state === 'routing' || battle.now - q.at > 1800 && !q.night) continue; const w = M.dist(q, c); if (w < d) { d = w; e = { x: q.x, y: q.y, men: q.men || 500, d: w }; } } }
      if (!e) { let d = L.hears; for (const n of (battle.mind.know || { noise: [] }).noise) { const w = M.dist(n, c); if (n.guns >= WAR.values.sound.heavy && w < d && S().hears(battle, c.x, c.y, n.x, n.y)) { d = w; e = { x: n.x, y: n.y, men: 0, d: w, sound: true }; } } } if (!e) continue;
      const bold = t.aggression >= L.bold, mine = up.reduce((n, u) => n + u.men, 0); if (!bold && e.men > mine * (0.8 + t.aggression * 0.05)) continue;
      m.will = battle.now; const near = e.sound ? max(0, (e.d - 800) / max(1, e.d)) : 1;
      c.task = { do: e.sound ? 'go' : 'attack', x: c.x + (e.x - c.x) * near, y: c.y + (e.y - c.y) * near, effort: M.clamp(0.3 + t.aggression * 0.04), by: a.id, since: battle.now, done: false, order: null }; c.mind.passed = false;
      report(battle, { side: a.side, from: a.id, kind: 'engaged', fresh: true, text: `${c.name} goes forward ${e.sound ? 'to the sound of your guns' : 'against the enemy'} ${S().where(battle, e.x, e.y, a)}.` });
    }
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
    const next = c.subs.map(id => battle.commanders.get(id)).find(s => s.state === 'ready' && (s.acting || s.name) !== c.acting), name = c.acting || c.name;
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
  for (const o of battle.orders) if (o.side === side && (!o.when || o.when.kind === 'now') && !ASIDE.includes(o.task.do)) newest.set(o.to, o.id);
  for (const o of battle.orders) {
    if (o.side !== side) continue; const { true: knows, ready, began, delivered, heard, state, army, ...n } = o; n.task = { ...o.task };
    if (clear) Object.assign(n, { state, delivered });
    else { const now = !o.when || o.when.kind === 'now'; n.state = heard || (o.state === 'refused' && o.receipt ? 'refused' : null) || (now && newest.get(o.to) !== o.id && !ASIDE.includes(o.task.do) ? 'replaced' : o.receipt ? (now ? 'acting' : 'waiting') : battle.now < o.arrives ? 'riding' : 'waiting'); n.delivered = o.receipt ? o.arrives : null; }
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
  init, known, report, gather, hitsLeaders: true,                     // generals are hit here, not in morale.js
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
    if (battle.tick % 12 === 10) { places(battle); collapse(battle); }
    if (battle.tick % 12 === 4) labour(battle);
    if (battle.tick % 12 === 9) allies(battle);
    sheets(battle);
  },
});
})();
