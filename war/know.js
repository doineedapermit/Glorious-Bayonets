// What each side sees and believes. Sources of the distances: values.js, sight and sound.
// 1. Every unit looks round with the naked eye (unit.sees, the real enemies). 2. What it saw goes into the book of its general of division.
// 3. He writes to the chief when something is new, and every quarter of an hour: a rider carries it (orders.report), the facts travel in
//    battle.mind.letters under the number of the report. 4. What arrives, and what the chief sees himself, becomes side.contacts and side.news.
// 5. view() shows that and nothing else. Errors are fixed by a hash of seed, unit and distance class, not rolled: looking twice does not help.
(() => {
const { min, max, abs, round, floor, sqrt } = Math, M = WAR.math;
// what can be told of a body: 1 a mass, 2 the arm, 3 form, direction and wavering, 4 the coat, 5 the regiment
const LEVEL = ['masses', 'arm', 'form', 'coat', 'lace'];
const chance = (a, b, c = 0) => {                          // 0..1 from whole numbers, the same on every machine
  let h = Math.imul(a + 1, 73856093) ^ Math.imul(b + 7, 19349663) ^ Math.imul(c + 13, 83492791);
  h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};

// ---------- air: how far one sees now ----------
const airOf = battle => {
  const A = battle.mind.air || (battle.mind.air = { tick: -1 }); if (A.tick === battle.tick) return A;
  const S = WAR.values.sight, W = battle.weather;
  A.tick = battle.tick; A.light = M.table(S.dark, battle.light);
  const thick = (W.rain || 0) / S.rain + (W.snow || 0) / S.snow + (W.haze || 0) / S.haze;
  A.clear = thick > 0 ? 1 / thick / S.masses : 1e9; A.fog = W.fog > 0.02 ? M.table(S.fog, W.fog) / S.masses : 0; A.top = W.fogtop || 1e9;
  return A;
};
// factor on the distances of the table for a line between heights za and zb
const through = (A, za, zb, scope) => {
  let m = min(scope * A.light, A.clear);
  if (A.fog) {
    const low = min(za, zb), high = max(za, zb), share = high <= A.top ? 1 : low >= A.top ? 0 : (A.top - low) / (high - low);
    if (share > 0) m = min(m, A.fog / share);
  }
  return m;
};
const rank = (d, m) => {
  const S = WAR.values.sight, r = d / m;
  const level = r > S.masses ? 0 : r > S.arm ? 1 : r > S.form ? 2 : r > S.coat ? 3 : r > S.lace ? 4 : 5;
  return d <= S.close && level < 4 ? 4 : level;
};
const smoky = (battle, ax, ay, bx, by, d, m) => {           // smoke takes distance away, but fire at close range shows who is there
  const s = battle.mods.fire.smoke(battle, ax, ay, bx, by);
  return s > 0 ? max(rank(d, max(0.001, m * (1 - s))), d <= WAR.values.sight.flash ? 2 : 0) : rank(d, m);
};
// what a man at (ax, ay) can tell of a thing at (bx, by): 0 nothing .. 5. scope 1 = naked eye
const level = (battle, ax, ay, bx, by, scope = 1, height = WAR.values.sight.eye) => {
  const S = WAR.values.sight, G = battle.ground, d = M.len(bx - ax, by - ay), m = through(airOf(battle), G.height(ax, ay), G.height(bx, by), scope);
  return rank(d, m) && G.sees(ax, ay, S.eye, bx, by, height) ? smoky(battle, ax, ay, bx, by, d, m) : 0;
};
// can guns or muskets fired at (bx, by) be heard at (ax, ay)
const hears = (battle, ax, ay, bx, by, kind = 'guns') => {
  const S = WAR.values.sound, W = battle.weather, d = M.len(bx - ax, by - ay), w = W.wind, blow = M.len(w[0], w[1]);
  const along = blow > 0.1 && d > 1 ? (w[0] * (ax - bx) + w[1] * (ay - by)) / d / blow * min(1, blow / 10) : 0;
  return d < S[kind] * (1 + S.wind * along) * M.lerp(1, S.snow, max(W.snow || 0, (W.snowcover || 0) * 0.5));
};
// how a command looks to its own general: where, how many, in what state
const temper = (battle, units) => {
  let x = 0, y = 0, men = 0, n = 0, busy = 0, weak = 0, runs = 0, walks = 0, away = null;
  for (const u of units) {
    if (u.state === 'away') away = u; if (WAR.isOut(u)) continue;
    const w = max(1, u.men); x += u.x * w; y += u.y * w; men += u.men; n += w;
    if (battle.now - u.firedAt < 120 || battle.now - u.hitAt < 120) busy += w;
    if (u.state === 'shaken') weak += w; else if (u.state !== 'steady') runs += w;
    if (u.speed > 0.3) walks += w;
  }
  if (!n) return { x: away ? away.arrives.x ?? away.x : null, y: away ? away.arrives.y ?? away.y : null, men: 0, state: away ? 'away' : 'gone', bad: away ? 0 : 1 };
  return { x: x / n, y: y / n, men, bad: (weak + runs) / n,
    state: runs > n / 2 ? 'broken' : weak + runs > n * WAR.values.leader.help ? 'pressed' : busy > n / 3 ? 'engaged' : walks > n / 2 ? 'marching' : 'ready' };
};

// ---------- the book of one battle ----------
const init = battle => {
  const N = battle.units.length, C = battle.chain.length, K = battle.mind.know = {
    N, gen: new Int32Array(N).fill(1), ax: new Float64Array(N).fill(1e9), ay: new Float64Array(N), z: new Float64Array(N), low: new Uint8Array(N), corn: new Uint8Array(N),
    key: new Int32Array(N * N), free: new Uint8Array(N * N), fumeAt: new Float64Array(N * N).fill(-1e9), fume: new Float32Array(N * N),
    cgen: new Int32Array(C), cx: new Float64Array(C).fill(1e9), cy: new Float64Array(C), ckey: new Int32Array(C * N), cfree: new Uint8Array(C * N),
    holder: new Int16Array(N), home: new Int16Array(C), watch: [],              // holder: index of the general whose book a unit's news goes to
    seen: new Float64Array(C * N).fill(-1e9), level: new Uint8Array(C * N), fear: new Uint8Array(C * N), x: new Float32Array(C * N), y: new Float32Array(C * N),
    men: new Int16Array(C * N), guns: new Int16Array(C * N), face: new Float32Array(C * N), state: new Array(C * N).fill(null), form: new Array(C * N).fill(null), moves: new Uint8Array(C * N),
    told: new Uint8Array(C * N), toldAt: new Float64Array(C * N).fill(-1e9), tx: new Float32Array(C * N), ty: new Float32Array(C * N),
    sent: new Float64Array(C).fill(-1e9), urgent: new Float64Array(C), empty: battle.chain.map(() => []),
    link: [new Map(), new Map()], next: [1, 1], eyes: [new Uint8Array(N), new Uint8Array(N)], noise: [], night: [new Map(), new Map()], full: new Float64Array(N), prize: battle.chain.map(() => ({ men: 0, guns: 0 })), had: new Int32Array(N), gunsHad: new Int32Array(N), caught: new Int32Array(N), talked: new Uint8Array(N), spot: [], foes: [[], []], own: [[], []],
  };
  battle.mind.letters = new Map(); for (const u of battle.units) { K.full[u.index] = max(1, u.rounds); K.had[u.index] = u.taken; K.gunsHad[u.index] = u.gunsLost; }
  const big = c => c.rank === 'division' || c.rank === 'corps' || c.rank === 'wing' || c.rank === 'army';
  for (const c of battle.chain) { let h = c; while (!big(h) && h.boss) h = battle.commanders.get(h.boss); K.home[c.index] = h.index;
    if (c.rank === 'corps' || c.rank === 'wing' || c.rank === 'army') K.watch.push(c); }
  for (const u of battle.units) K.holder[u.index] = K.home[battle.commanders.get(u.commander).index];
  for (const c of battle.chain) {                              // a general still on the march is where his first men will come from, not in the middle of the map
    const mine = WAR.under(battle, c), first = mine.find(u => u.state === 'away'); if (first && mine.every(WAR.isOut)) { c.x = first.arrives.x ?? first.x; c.y = first.arrives.y ?? first.y; }
  }
  for (const c of battle.chain) tell(battle, battle.sides[c.side], ownNews(battle, c, true));
  look(battle, true); evening(battle, K);
};
// What the evening before brought: from outposts, telescopes, camp fires, deserters. Whole divisions, aged, with errors of place and number.
// Bodies still on the road are left out: nobody had seen them. Battle data may add or correct: sides[].knows = [{ of: enemy commander's id, x, y, men, sure,
// drop: true (they did not know of him) }, or { x, y, men, arm, guns, sure, text } for a thing they believed that was not so].
const evening = (battle, K) => {
  const S = WAR.values.sight, late = battle.start > battle.sun.rise + S.nightLate, at = late ? battle.start - 3600 : battle.sun.set - 86400;
  battle.sides.forEach((side, i) => {
    const given = (battle.data.sides[i] || {}).knows || [], bodies = new Map(), ours = battle.live.filter(u => u.side === i);
    for (const u of battle.live) if (u.side !== i) { const h = K.holder[u.index]; if (!bodies.has(h)) bodies.set(h, []); bodies.get(h).push(u); }
    for (const [h, all] of bodies) {
      const c = battle.chain[h], own = given.find(k => k.of === c.id); if (own && own.drop) continue;
      const hid = all.filter(u => { for (const d of battle.chain) if (d.side === i && K.seen[d.index * K.N + u.index] === battle.now && K.level[d.index * K.N + u.index] > 1) return false; return true; });       // those he sees this morning need no news of last night
      let x = 0, y = 0, n = 0, men = 0, guns = 0, horse = 0, foot = 0; for (const u of hid) { const w = max(1, u.men); x += u.x * w; y += u.y * w; n += w; men += u.men; guns += u.guns; if (u.arm === 'horse') horse += u.men; else if (u.arm === 'foot') foot += u.men; }
      let whole = 0; for (const u of all) whole += u.men; if (!n || men < whole * 0.3) continue; x /= n; y /= n;
      let d = 1e9, by = null; for (const u of ours) { const q = M.len(u.x - x, u.y - y); if (q < d) { d = q; by = u; } } if (!by || d > S.nightTold) continue;
      const open = battle.ground.sees(by.x, by.y, S.eye, x, y, S.dustHeight), grade = open && d < S.nightNear ? 0 : open && d < S.nightFar || d < S.nightNear ? 1 : 2;
      const r = k => chance(battle.seed, h * 2 + i, 700 + k) * 2 - 1, size = men * (1 + r(1) * S.nightError[grade]), arm = horse > foot ? 'horse' : foot ? 'foot' : 'guns';
      night(battle, side, { x: x + r(2) * S.nightPlace[grade], y: y + r(3) * S.nightPlace[grade], men: max(100, round(size / 500) * 500 || round(size / 100) * 100), guns: grade < 2 ? round(guns * (1 + r(4) * S.nightError[grade])) : 0, arm: grade < 2 ? arm : null, sure: grade ? grade > 1 ? 'rumour' : 'likely' : 'sure', at, ...own });
    }
    for (const k of given) if (!k.of) night(battle, side, { men: null, arm: null, at, sure: 'rumour', ...k });
  });
};
const night = (battle, side, o) => {
  const K = battle.mind.know, id = `${side.id}c${K.next[side.index]++}`, x = round(o.x), y = round(o.y);
  const c = { id, x, y, arm: o.arm || null, men: o.men || null, guns: o.guns || 0, name: null, of: null, whose: 'enemy', level: o.arm ? 2 : 1, toldX: x, toldY: y, at: o.at, from: null, facing: null, state: null, form: null, moving: false, sure: o.sure, night: true, text: o.text || null };
  side.contacts.set(id, c); K.night[side.index].set(id, { first: o.men || 1 });
};
// a body seen near a place where a division was said to lie is part of it: he expected it, and does not count it twice
const expected = (battle, side, o) => {
  const N = battle.mind.know.night[side.index]; if (!N.size || !o.men) return false; let best = null, d = WAR.values.sight.nightAbout;
  for (const id of N.keys()) { const c = side.contacts.get(id); if (!c) { N.delete(id); continue; } const q = M.dist(c, o); if (q < d) { d = q; best = c; } }
  if (!best) return false; if (!best.men) { side.contacts.delete(best.id); N.delete(best.id); return true; }
  best.men -= o.men; if (o.guns) best.guns = max(0, best.guns - o.guns); if (best.men < N.get(best.id).first * 0.25) { side.contacts.delete(best.id); N.delete(best.id); } return true;
};
// how a general's own regiments stand: what he would write in a return
const ownNews = (battle, c, exact) => {
  const K = battle.mind.know, all = c.units.map(id => battle.byId.get(id)), t = temper(battle, all); let coming = 0, full = 0, guns = 0, shots = 0, foot = 0, weary = 0, n = 0;
  for (const u of all) { full += u.start; if (u.state === 'away') { coming += u.start; continue; } if (WAR.isOut(u)) continue; guns += u.guns; if (u.arm === 'foot') { shots += u.rounds / K.full[u.index] * u.men; foot += u.men; } weary += u.fatigue * u.men; n += u.men; }
  return { c: c.id, x: t.x ?? c.x, y: t.y ?? c.y, men: exact ? t.men : max(0, min(full - coming, full - coming - round((full - coming - t.men) * (1 + (chance(battle.seed, c.index, floor(battle.now / 1800)) - 0.5) * 0.5)))), state: t.state, at: battle.now,
    coming, guns, shots, foot, weary, n, prisoners: K.prize[c.index].men, trophies: K.prize[c.index].guns };
};
const tell = (battle, side, { c, ...n }) => { const old = side.news.get(c); if (!old || old.at <= n.at) side.news.set(c, n); };
const SUMS = ['men', 'coming', 'guns', 'shots', 'foot', 'weary', 'n', 'prisoners', 'trophies'];
const PLENTY = (v, S = WAR.values.sight) => v > S.plenty ? 'plenty' : v > S.half ? 'half' : 'few', WEARY = (v, S = WAR.values.sight) => v < S.tired[0] ? 'fresh' : v < S.tired[1] ? 'tired' : 'worn out';
// the answer to "how do you stand?": one short return of all that is under him
const standing = (battle, c) => {
  const t = {}; for (const k of SUMS) t[k] = 0; let start = 0; const mine = new Set([c.id]); for (const d of battle.chain) if (mine.has(d.id) || mine.has(d.boss)) { mine.add(d.id); const o = ownNews(battle, d); for (const k of SUMS) t[k] += o[k] || 0; for (const id of d.units) start += battle.byId.get(id).start; }
  const r = v => say(v > 1000 ? round(v / 100) * 100 : round(v / 10) * 10), parts = [`I have about ${r(t.men)} men with me of ${r(start)}${t.coming ? `, and ${r(t.coming)} still on the road` : ''}`]; if (t.guns) parts[0] += `, and ${t.guns} gun${t.guns > 1 ? 's' : ''}`;
  if (t.foot) parts.push({ plenty: 'Cartridges are plenty', half: 'About half the cartridges are left', few: 'Cartridges are few' }[PLENTY(t.shots / t.foot)]); if (t.n) parts.push({ fresh: 'My men are fresh', tired: 'My men are tired', 'worn out': 'My men are worn out' }[WEARY(t.weary / t.n)]);
  if (t.prisoners || t.trophies) parts.push(`We have taken ${[t.prisoners ? `about ${r(t.prisoners)} prisoners` : '', t.trophies ? `${t.trophies} guns` : ''].filter(Boolean).join(' and ')}`);
  return `${parts.join('. ')}.`;
};
// he writes it at once, with all that is in his book about the enemy
const answer = (battle, c, order) => {
  const K = battle.mind.know; if (!K) return null; const h = K.home[c.index], g = battle.chain[h], saw = []; let main = null;
  for (let j = 0, i = h * K.N; j < K.N; j++, i++) if (battle.now - K.seen[i] < 300) { const f = bookFact(battle, K, c.side, h, j); f.from = g.id; saw.push(f); if (!main || (f.men || 300) > (main.men || 300)) main = f; }
  const own = []; const mine = new Set([c.id]); for (const d of battle.chain) if (mine.has(d.id) || mine.has(d.boss)) { mine.add(d.id); if (d.units.length) own.push(ownNews(battle, d)); }
  const r = battle.mods.orders.report(battle, { side: c.side, from: c.id, kind: 'state', fresh: true, text: `${standing(battle, c)} ${main ? sentence(battle, saw.filter(f => M.dist(f, main) < 1000), c) : 'I see no enemy.'}`, order: order.id });
  if (r) battle.mind.letters.set(r.id, { facts: saw, own }); return r;
};

// ---------- lines of sight, kept until one of the two has moved ----------
const place = (battle, K) => {
  for (const f of K.foes) f.length = 0;
  for (const u of battle.live) {
    const i = u.index; K.foes[1 - u.side].push(u);
    if (abs(u.x - K.ax[i]) + abs(u.y - K.ay[i]) > 40 || K.low[i] !== +u.lying) {
      K.gen[i]++; K.ax[i] = u.x; K.ay[i] = u.y; K.low[i] = +u.lying; K.z[i] = battle.ground.height(u.x, u.y); K.corn[i] = u.arm === 'foot' && battle.ground.cover(u.x, u.y) === 'crops' ? 1 : 0;
    }
  }
};
const tall = u => u.lying ? WAR.values.sight.lying : WAR.values.sight.eye;
const line = (battle, K, a, b) => {
  const i = a.index, j = b.index, at = i < j ? i * K.N + j : j * K.N + i, key = i < j ? K.gen[i] << 16 | K.gen[j] & 65535 : K.gen[j] << 16 | K.gen[i] & 65535;
  if (K.key[at] !== key) { K.key[at] = key; const p = i < j ? a : b, q = i < j ? b : a; K.free[at] = +battle.ground.sees(p.x, p.y, tall(p), q.x, q.y, tall(q)); }
  return K.free[at];
};
const smokeOf = (battle, K, a, b) => {
  const at = a.index < b.index ? a.index * K.N + b.index : b.index * K.N + a.index;
  if (battle.now - K.fumeAt[at] >= 45) { K.fumeAt[at] = battle.now; K.fume[at] = battle.mods.fire.smoke(battle, a.x, a.y, b.x, b.y); }
  return K.fume[at];
};
const eyeOf = (battle, K, a, b, d, scope) => {              // what unit a tells of unit b
  const S = WAR.values.sight, A = battle.mind.air; let m = A.fog ? through(A, K.z[a.index], K.z[b.index], scope) : min(scope * A.light, A.clear);
  if (K.corn[b.index] && d > 200) m *= S.crops;
  if (!rank(d, m) || !line(battle, K, a, b)) return 0;
  const s = d > S.close ? smokeOf(battle, K, a, b) : 0;
  return s > 0 ? max(rank(d, max(0.001, m * (1 - s))), d <= S.flash ? 2 : 0) : rank(d, m);
};

// ---------- looking ----------
const note = (battle, K, h, e, lvl, fear) => {
  const i = h * K.N + e.index, now = battle.now, S = WAR.values.sight, age = now - K.seen[i];
  if (age < 15 && K.level[i] >= lvl || age < 40 && K.level[i] > lvl) return;       // a comrade has just seen it as well or better
  const unheard = now - K.seen[i] > S.lost || lvl > 1 && !K.told[i], news = unheard || lvl > K.told[i] && (lvl < 4 || K.told[i] < 2) || e.state === 'routing' && K.state[i] !== 'routing' && lvl > 1
    || abs(e.x - K.tx[i]) + abs(e.y - K.ty[i]) > S.newPlace * (lvl > 1 ? 1 : 2);
  if (news) K.urgent[h] += unheard ? (lvl > 1 ? e.men + e.guns * 100 : 300) : 60;         // men never heard of; enough of them make him write before his time
  K.seen[i] = now; K.level[i] = lvl; K.fear[i] = +fear; K.x[i] = e.x; K.y[i] = e.y; K.men[i] = e.men; K.guns[i] = e.guns; K.face[i] = e.facing; K.state[i] = e.state; K.form[i] = e.form; K.moves[i] = +(e.speed > 0.3);
};
const lookUnit = (battle, K, u) => {
  const far = WAR.values.sight.masses, foes = K.foes[u.side], h = K.holder[u.index], sees = u.sees, fear = battle.now - u.hitAt < 120 || u.state !== 'steady';
  sees.length = 0;
  for (let i = 0; i < foes.length; i++) {
    const e = foes[i], dx = e.x - u.x, dy = e.y - u.y, d2 = dx * dx + dy * dy; if (d2 > far * far) continue;
    const lvl = eyeOf(battle, K, u, e, sqrt(d2), 1); if (!lvl) continue;
    sees.push(e); note(battle, K, h, e, lvl, fear);
  }
};
// a screen of horse has its vedettes out in front: they see past the next fold of the ground, its colonel does not
const vedettes = (battle, K, u) => {
  const S = WAR.values.sight, x = u.x + u.fx * S.vedettes, y = u.y + u.fy * S.vedettes, h = K.holder[u.index];
  for (const e of K.foes[u.side]) if (M.len(e.x - x, e.y - y) < 150 && e.state !== 'routing') return;        // driven in
  for (const e of K.foes[u.side]) if (M.len(e.x - x, e.y - y) < S.masses) { const lvl = level(battle, x, y, e.x, e.y, 1, tall(e)); if (lvl) note(battle, K, h, e, lvl, false); }
};
const strange = (battle, e) => e.arrives && battle.now - e.arrives.t < WAR.values.sight.stranger;
const ofHis = (battle, u, c) => { for (let b = battle.commanders.get(u.commander); b; b = b.boss && battle.commanders.get(b.boss)) if (b === c) return c.id !== battle.sides[c.side].chief; return false; };
// a general at his post with a telescope; also the dust of columns and the fires of a camp
const lookFrom = (battle, K, c, out) => {
  const S = WAR.values.sight, A = battle.mind.air, k = c.index, rides = battle.now - (c.mind.rodeAt ?? -1e9) < 20, scope = rides ? 1 : S.scope, W = battle.weather, far = S.masses * scope;
  if (abs(c.x - K.cx[k]) + abs(c.y - K.cy[k]) > 30) { K.cgen[k]++; K.cx[k] = c.x; K.cy[k] = c.y; }
  const z = battle.ground.height(c.x, c.y), dry = !W.rain && !W.snow && (W.wet || 0) < 0.2 && (W.snowcover || 0) < 0.1 && battle.day > S.dustDays[0] && battle.day < S.dustDays[1];
  for (const e of battle.live) {
    const d = M.len(e.x - c.x, e.y - c.y), i = k * K.N + e.index; let lvl = 0;
    if (d < far) {
      let m = through(A, z, K.z[e.index], scope); if (K.corn[e.index] && d > 200) m *= S.crops;
      if (rank(d, m)) {
        const key = K.cgen[k] << 16 | K.gen[e.index] & 65535;
        if (K.ckey[i] !== key) { K.ckey[i] = key; K.cfree[i] = +battle.ground.sees(c.x, c.y, S.eye, e.x, e.y, tall(e)); }
        if (K.cfree[i]) lvl = smoky(battle, c.x, c.y, e.x, e.y, d, m);
      }
    }
    if (!lvl && e.side !== c.side && (out ? (battle.tick + e.index) % 4 === 0 || !battle.tick : true)) {
      if (dry && e.speed > 0.6 && battle.light > 0.5 && d < S.dust * min(1, 0.5 + e.men * (e.arm === 'horse' ? 3 : 1) / S.dustMen / 2) && through(A, z, K.z[e.index], 9) * S.masses > d
        && battle.ground.sees(c.x, c.y, S.eye, e.x, e.y, S.dustHeight)) lvl = 1;
      else if (battle.light < 0.15 && !e.speed && battle.now - e.since > 1800 && d < S.fires && !A.fog && battle.ground.sees(c.x, c.y, S.eye, e.x, e.y, S.eye)) lvl = 1;
    }
    if (out) out[e.index] = lvl;
    if (lvl && (e.side !== c.side || lvl < 4 && d > 1000 && strange(battle, e) && !ofHis(battle, e, c))) note(battle, K, k, e, lvl, false);
  }
};
// everything seen from one point, for an officer sent to look (orders.js); facts for a letter
const survey = (battle, side, x, y, scope = 1) => {
  const facts = [], K = battle.mind.know; if (!K) return facts;
  for (const e of K.foes[side]) { const d = M.len(e.x - x, e.y - y); if (d > WAR.values.sight.masses * scope) continue;
    const lvl = level(battle, x, y, e.x, e.y, scope, tall(e)); if (lvl) facts.push(fact(battle, side, e, lvl, false, e, battle.now)); }
  return facts;
};

// ---------- from what was true to what is told ----------
const fact = (battle, side, e, lvl, fear, was, at) => {
  const S = WAR.values.sight, r = chance(battle.seed, e.index * 2 + side, lvl), wrong = lvl === 2 && e.arm !== 'guns' && chance(battle.seed, e.index * 2 + side, 99) < S.wrongArm;
  const off = (1 + (r * 2 - 1) * S.error[lvl]) * (fear ? 1 + (S.fear - 1) * r : 1), men = was.men * off, whose = lvl < 4 && strange(battle, e) ? 'unknown' : 'enemy';
  return { key: e.index, x: round(was.x), y: round(was.y), level: lvl, at, whose, arm: lvl < 2 ? null : wrong ? (e.arm === 'foot' ? 'horse' : 'foot') : e.arm,
    men: lvl < 2 ? max(100, round(men / 100) * 100) : max(10, men > 1000 ? round(men / 100) * 100 : round(men / 50) * 50), guns: lvl < 2 || e.arm !== 'guns' ? 0 : max(1, round(was.guns * off)),
    facing: lvl < 3 ? null : was.facing, state: lvl < 2 ? null : lvl < 3 ? (was.state === 'routing' ? 'routing' : null) : was.state, form: lvl < 3 ? null : was.form, moving: was.moving ?? e.speed > 0.3,
    name: lvl > 4 ? e.name : null, sure: whose === 'unknown' || lvl < 2 ? 'rumour' : lvl < 3 || fear ? 'likely' : 'sure' };
};
const enter = (battle, side, o) => {                        // a fact reaches the chief; 2 a body he never heard of, 1 it has moved, runs, or its arm is known at last, 0 nothing new
  const K = battle.mind.know, S = WAR.values.sight, link = K.link[side.index];
  if (o.empty) { const c = side.contacts.get(o.id), is = !!c && c.at < o.at - 60 && abs(c.x - o.x) + abs(c.y - o.y) < 300; if (is) side.contacts.delete(o.id); return 0; }
  if (o.only) { const c = side.contacts.get(link.get(o.key)); if (c) { c.name = o.name; c.of = o.of; c.whose = 'enemy'; } return 0; }        // from prisoners
  let c = o.key === undefined ? null : side.contacts.get(link.get(o.key)), fresh = false;
  if (c && c.at > o.at) return 0;
  if (c && o.at - c.at > S.lost && M.dist(c, o) > S.other && o.level < 5) c = null;       // who could know that it is the same one? it may be counted twice
  if (!c) { fresh = !(o.whose !== 'unknown' && expected(battle, side, o)); c = { id: `${side.id}c${K.next[side.index]++}`, arm: null, men: null, guns: 0, name: null, of: null, whose: 'unknown', level: 0, toldX: o.x, toldY: o.y }; side.contacts.set(c.id, c); if (o.key !== undefined) link.set(o.key, c.id); }
  const learned = !c.arm && !!o.arm, was = c.state, better = o.level >= c.level || o.at - c.at > S.lost;
  c.x = o.x; c.y = o.y; c.at = o.at; c.from = o.from || null; c.facing = o.facing ?? null; c.state = o.state ?? null; c.form = o.form ?? null; c.moving = !!o.moving;
  if (o.arm && (better || !c.arm)) c.arm = o.arm; if (o.men && (better || !c.men || o.men < c.men * 0.7)) c.men = o.men; if (o.guns && (better || !c.guns)) c.guns = o.guns;
  if (o.name) c.name = o.name; if (o.whose === 'enemy' || c.whose !== 'enemy') c.whose = o.whose || 'enemy';
  c.sure = better || c.sure === 'rumour' ? o.sure || 'likely' : c.sure; c.level = max(better ? 0 : c.level, o.level);
  return fresh ? 2 : c.toldX === undefined ? 1 : learned || M.len(c.x - c.toldX, c.y - c.toldY) > S.newPlace * 1.5 || o.state === 'routing' && was !== 'routing' ? 1 : 0;
};

// ---------- letters ----------
const WINDS = ['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east'];
const wind = (dx, dy) => WINDS[(round(M.atan2(dy, dx) / (M.PI / 4)) + 8) % 8];
const say = n => n > 999 ? `${floor(n / 1000)},${String(n % 1000).padStart(3, '0')}` : String(n);
const where = (battle, x, y, from) => {
  let best = null, near = 900; for (const p of battle.ground.places || []) { const d = M.len(p.x - x, p.y - y) - (p.r || 0); if (d < near) { near = d; best = p; } }
  if (best) return near < 100 ? `at ${best.name}` : `near ${best.name}`;
  const d = M.len(x - from.x, y - from.y); return `${say(max(1, round(d / 100)) * 100)} m to the ${wind(x - from.x, y - from.y)} of ${from.me ? 'this hill' : 'me'}`;
};
const sentence = (battle, facts, from) => {                 // one or two sentences about the chief body among what is new
  const sum = { foot: 0, horse: 0, guns: 0, mass: 0, dark: 0, runs: 0, strange: 0 }; let x = 0, y = 0, n = 0, gx = 0, gy = 0;
  for (const f of facts) { if (f.arm === 'guns') sum.guns += f.guns; else if (f.arm) sum[f.arm] += f.men; else { sum.mass++; sum.dark += f.men || 0; } if (f.state === 'routing') sum.runs++; if (f.whose === 'unknown') sum.strange++;
    const w = f.men || 300; x += f.x * w; y += f.y * w; n += w; if (f.moving && f.facing !== null) { gx += M.cos(f.facing); gy += M.sin(f.facing); } }
  const at = where(battle, x / n, y / n, from);
  if (sum.strange === facts.length) return `Troops ${at}. I cannot tell whether they are ours.`;
  if (sum.runs === facts.length) return `The enemy ${at} is running.`;
  const r = v => say(v > 2000 ? round(v / 500) * 500 : round(v / 100) * 100), parts = [];
  if (sum.foot >= 50) parts.push(`about ${r(max(100, sum.foot))} foot`); if (sum.horse >= 50) parts.push(`${sum.foot ? '' : 'about '}${r(max(100, sum.horse))} horse`); if (sum.guns) parts.push(`${sum.guns} guns`);
  const many = sum.mass > 1 ? `${sum.mass} dark masses` : 'a dark mass';
  const what = parts.length ? parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0] : `${many}, ${sum.dark ? `perhaps ${r(max(100, sum.dark))} men` : 'too far to tell more'},`;
  return `I see ${what} ${at}${M.len(gx, gy) > facts.length / 3 ? `, moving ${wind(gx, gy)}` : ''}.`;
};
const bookFact = (battle, K, side, h, j) => { const i = h * K.N + j; return fact(battle, side, battle.units[j], K.level[i], K.fear[i], { x: K.x[i], y: K.y[i], men: K.men[i], guns: K.guns[i], facing: K.face[i], state: K.state[i], form: K.form[i], moving: !!K.moves[i] }, K.seen[i]); };
const write = (battle, K, c) => {                            // general c tells the chief what is in his book
  const S = WAR.values.sight, h = c.index, side = battle.sides[c.side], facts = [], news = []; if (c.state === 'hit') return;
  for (let j = 0, i = h * K.N; j < K.N; j++, i++) {
    if (K.seen[i] <= K.sent[h]) continue;
    const f = bookFact(battle, K, c.side, h, j);
    f.from = c.id; facts.push(f);
    if (battle.now - K.toldAt[i] > S.lost || f.level > K.told[i] && (f.level < 4 || K.told[i] < 2) || abs(K.x[i] - K.tx[i]) + abs(K.y[i] - K.ty[i]) > S.newPlace || f.state === 'routing') news.push(f);
    K.told[i] = f.level; K.toldAt[i] = battle.now; K.tx[i] = K.x[i]; K.ty[i] = K.y[i];
  }
  for (const o of K.empty[h]) facts.push(o);
  const gone = K.empty[h].length; K.empty[h].length = 0; K.sent[h] = battle.now; K.urgent[h] = 0;
  const own = []; for (const d of battle.chain) if (K.home[d.index] === h && d.units.length) own.push(ownNews(battle, d));
  const chief = c.id === side.chief; if (chief && !facts.length) return;
  const fresh = chief ? facts.filter(f => enter(battle, side, f) > 1) : null;
  if (chief && fresh.reduce((s, f) => s + (f.men || 300), 0) < S.alarm) return;                    // he sees it himself; only great things need a word
  if (chief && fresh.every(f => f.whose === 'unknown')) { const O = battle.mind.odd ||= [-1e9, -1e9]; if (battle.now - O[c.side] < S.again) return; O[c.side] = battle.now; }
  const list = chief ? fresh : news, main = list.slice().sort((a, b) => (b.men || 300) - (a.men || 300) || a.key - b.key)[0], close = main && list.filter(f => M.dist(f, main) < 1000);
  const text = main ? sentence(battle, close, { x: c.x, y: c.y, me: chief }) : gone ? 'The enemy has left the ground in front of me.' : 'Nothing new in front of me.';
  const r = battle.mods.orders.report(battle, { side: c.side, from: c.id, kind: !main && gone ? 'enemy-gone' : 'contact', text, about: null, sure: main ? main.sure : 'sure', needs: chief, routine: !main && !gone, place: main ? [main.x, main.y] : null });
  if (r && !chief) battle.mind.letters.set(r.id, { facts, own });
};
const read = (battle, r) => {
  const letter = battle.mind.letters.get(r.id), side = battle.sides[r.side], from = battle.commanders.get(r.from) || battle.commanders.get((battle.byId.get(r.from) || {}).commander);
  if (from && !letter) { const old = side.news.get(from.id); if (old && old.at < r.seen && battle.commanders.get(r.from)) Object.assign(old, { x: r.x, y: r.y, at: r.seen }); }
  if (!letter) return;
  battle.mind.letters.delete(r.id); let men = 0, all = 0, strange = false, first = null; const S = WAR.values.sight;
  for (const n of letter.own || []) tell(battle, side, n);
  for (const f of letter.facts) {
    const news = enter(battle, side, f); if (!news) continue; const n = f.men ? f.men + f.guns * 100 : 300; all += n; if (news > 1) { men += n; strange = strange || f.whose === 'unknown'; } first = first || f;
    const c = side.contacts.get(battle.mind.know.link[side.index].get(f.key)); if (c) { c.toldX = c.x; c.toldY = c.y; }
  }
  if (first) r.about = battle.mind.know.link[side.index].get(first.key) || null;
  if (r.kind === 'contact' && letter.facts.length && !letter.facts[0].only && all < S.worth) r.routine = true;        // he knew it already from another: on the map, not in the book of reports
  const odd = strange && men >= S.worth && battle.now - ((battle.mind.odd ||= [-1e9, -1e9])[side]) > S.again; if (odd) battle.mind.odd[side] = battle.now;      // unknown troops: he is told once, not by every glass
  if (men >= S.alarm || odd) { r.rank = 2; if (battle.mods.orders.gather) battle.mods.orders.gather(battle, r); else r.needs = true; }
};

// ---------- once a minute: noise, prisoners, places found empty ----------
const noises = (battle, K) => {
  const cells = new Map(), S = WAR.values.sound;
  for (const u of battle.live) if (battle.now - u.firedAt < 60) {
    const key = floor(u.x / 1000) * 4096 + floor(u.y / 1000); let n = cells.get(key); if (!n) cells.set(key, n = { key, x: 0, y: 0, n: 0, guns: 0, foot: 0, t: battle.now });
    n.x += u.x; n.y += u.y; n.n++; if (u.arm === 'guns') n.guns += u.guns; else n.foot++;
  }
  K.noise = [...cells.values()]; for (const n of K.noise) { n.x /= n.n; n.y /= n.n; }
  for (const side of battle.sides) {
    const c = WAR.chief(battle, side.index), list = side.sounds.filter(s => battle.now - s.at < S.kept && !cells.has(s.key)).map(s => ({ ...s }));
    for (const n of K.noise) {
      const kind = n.guns ? 'guns' : 'muskets'; if (!hears(battle, c.x, c.y, n.x, n.y, kind)) continue;
      const d = M.len(n.x - c.x, n.y - c.y), e = battle.ground.sees(c.x, c.y, 2, n.x, n.y, 20) ? 0.03 : S.error, t = floor(battle.now / 900);      // smoke shows the place
      list.push({ key: n.key, kind, at: battle.now, strength: n.guns || n.foot, x: round(n.x + (chance(battle.seed, n.key, t) * 2 - 1) * d * e), y: round(n.y + (chance(battle.seed, n.key, t + 50) * 2 - 1) * d * e) });
    }
    side.sounds = list;
  }
};
const prisoners = (battle, K) => {
  for (const u of battle.units) {
    const men = u.taken - K.had[u.index], guns = u.gunsLost - K.gunsHad[u.index];
    if (men > 0 || guns > 0) { K.had[u.index] = u.taken; K.gunsHad[u.index] = u.gunsLost; let who = null, d = 1e9; for (const b of battle.near(u.x, u.y, 1000, 1 - u.side, K.spot)) { const q = M.dist(b, u); if (q < d) { d = q; who = b; } }
      if (who) { const p = K.prize[battle.commanders.get(who.commander).index]; p.men += max(0, men); p.guns += max(0, guns); } }
    if (u.taken - K.caught[u.index] < 20 || K.talked[u.index]) continue;
    const by = battle.near(u.x, u.y, 800, 1 - u.side, K.spot); if (!by.length) continue;
    let who = by[0]; for (const b of by) if (M.dist(b, u) < M.dist(who, u)) who = b;
    K.talked[u.index] = 1; K.caught[u.index] = u.taken;
    const boss = battle.commanders.get(u.commander), mates = boss.units.map(id => battle.byId.get(id)), h = battle.chain[K.holder[who.index]];
    const near = mates.filter(m => !WAR.isOut(m)), r = battle.mods.orders.report(battle, { side: who.side, from: h.id, kind: 'contact', sure: 'sure', needs: false, about: null, delay: WAR.values.rider.talk,
      text: `Prisoners of ${u.name} say they belong to ${boss.name}; ${near.length} units of his are here.` });
    if (r) battle.mind.letters.set(r.id, { facts: near.map(m => ({ only: true, key: m.index, name: m.name, of: boss.name })), own: [] });
  }
};
const empties = (battle, K) => {
  const S = WAR.values.sight;
  for (const side of battle.sides) {
    const chief = WAR.chief(battle, side.index), back = new Map(); for (const [key, id] of K.link[side.index]) back.set(id, key);
    for (const c of side.contacts.values()) {
      if (c.night ? battle.now - battle.start > S.nightKept : battle.now - c.at > S.forget) { side.contacts.delete(c.id); continue; }
      const key = back.get(c.id), e = key === undefined ? null : battle.units[key];
      if (e && e.side === side.index && ((side.news.get(e.commander) || {}).at > e.arrives.t + 60 || K.eyes[side.index][key] > 3)) { side.contacts.delete(c.id); continue; }   // it was our own
      if (battle.now - c.at < 120) continue;
      if (M.dist(chief, c) < S.form * S.scope && level(battle, chief.x, chief.y, c.x, c.y, S.scope) > 2) { side.contacts.delete(c.id); continue; }
      for (const u of battle.near(c.x, c.y, S.form, side.index, K.spot)) {
        if (!WAR.isSteady(u)) continue; const h = K.holder[u.index];
        if (e && battle.now - K.seen[h * K.N + key] < 60 && M.dist(e, c) < S.newPlace) break;      // he is there, only the letter has not been written
        if (K.empty[h].some(o => o.id === c.id)) break;
        if (level(battle, u.x, u.y, c.x, c.y) > 2) { K.empty[h].push({ empty: true, id: c.id, x: c.x, y: c.y, at: battle.now }); K.urgent[h] = 1; break; }
      }
    }
  }
};

// ---------- the step ----------
const absent = (battle, c) => { const mine = WAR.under(battle, c); return mine.length > 0 && mine.every(WAR.isOut); };
const look = (battle, first) => {
  const K = battle.mind.know, V = WAR.values, S = V.sight; airOf(battle); place(battle, K);
  for (const u of battle.live) {
    if (first || WAR.due(battle, u.index, V.core.lookEvery)) lookUnit(battle, K, u);
    if (u.arm === 'horse' && u.duty && (u.duty.role === 'screen' || u.duty.do === 'screen') && WAR.due(battle, u.index, 60) && WAR.isSteady(u)) vedettes(battle, K, u);
  }
  for (const c of K.watch) {
    const side = battle.sides[c.side], chief = c.id === side.chief;
    if (c.state === 'hit' || !chief && absent(battle, c) || !(first || WAR.due(battle, c.index, chief ? S.chiefEvery : S.scopeEvery))) continue;
    lookFrom(battle, K, c, chief ? K.eyes[c.side] : null);
    if (!chief) continue;
    for (let j = 0, i = c.index * K.N; j < K.N; j++, i++) if (K.seen[i] === battle.now && side.contacts.has(K.link[c.side].get(j))) {       // what he watches needs no letter
      const e = battle.units[j], f = fact(battle, c.side, e, K.level[i], false, { x: e.x, y: e.y, men: e.men, guns: e.guns, facing: e.facing, state: e.state, form: e.form }, battle.now); f.from = c.id; enter(battle, side, f); }
    for (const d of battle.chain) if (d.side === c.side && d.units.length) { let n = 0, all = 0; for (const id of d.units) { const u = battle.byId.get(id); if (!WAR.isOut(u)) { all++; if (K.eyes[c.side][u.index] > 1) n++; } }
      if (all && n * 2 >= all) tell(battle, side, ownNews(battle, d)); }
  }
  if (!first) return;
  for (const c of battle.chain) for (let j = 0, i = c.index * K.N; j < K.N; j++, i++) if (K.seen[i] === battle.now) {       // at the beginning all know what all see: they have lain there overnight
    const e = battle.units[j], f = fact(battle, c.side, e, K.level[i], false, { x: e.x, y: e.y, men: e.men, guns: e.guns, facing: e.facing, state: e.state, form: e.form }, battle.now); f.from = c.id; enter(battle, battle.sides[c.side], f);
    K.told[i] = f.level; K.toldAt[i] = battle.now; K.tx[i] = e.x; K.ty[i] = e.y; K.urgent[c.index] = 0; K.sent[c.index] = battle.now;
  }
};
const sizeOf = c => !c.men ? 'something' : c.arm === 'guns' ? c.guns > 12 ? 'many guns' : 'a battery' : c.men < 250 ? 'a small body' : c.arm === 'horse' ? c.men < 1000 ? 'a regiment of horse' : c.men < 3500 ? 'a brigade of horse' : 'a corps of horse' : c.men < 1200 ? 'a battalion' : c.men < 3500 ? 'a brigade' : c.men < 9000 ? 'a division' : 'a corps';
WAR.module('know', {
  answer,
  init,
  step(battle) {
    const K = battle.mind.know, S = WAR.values.sight;
    for (const r of battle.fresh) read(battle, r);
    look(battle, false);
    for (const c of battle.chain) {
      const h = c.index; if (K.home[h] !== h || !WAR.due(battle, h, 30)) continue;
      const since = battle.now - K.sent[h], chief = c.id === battle.sides[c.side].chief;
      if (K.urgent[h] >= S.worth && since >= S.atOnce || chief && K.urgent[h] || !chief && since >= S.routine && (c.units.length || battle.now - battle.start > 0 && K.urgent[h])) write(battle, K, c);
    }
    if (battle.tick % 12 === 5) noises(battle, K);
    if (battle.tick % 12 === 8) prisoners(battle, K);
    if (battle.tick % 12 === 11) empties(battle, K);
  },
  // All that a person, a map, a panel or the computer general may use. Copies: nothing in it leads back to the battle.
  view(battle, side, lvl = battle.level) {
    const none = () => { const t = { x: 0, y: 0, w: 0, start: 0, at: Infinity, states: [] }; for (const k of SUMS) t[k] = 0; return t; };
    const s = battle.sides[side], K = battle.mind.know, clear = lvl === 'clear', chief = WAR.chief(battle, side), sum = new Map(), own = [];
    for (let i = battle.chain.length - 1; i >= 0; i--) {          // his men come after him in the chain, so add up from below
      const c = battle.chain[i]; if (c.side !== side) continue;
      const n = clear ? { ...ownNews(battle, c, true) } : s.news.get(c.id), t = sum.get(c.id) || none();
      let start = 0; for (const id of c.units) start += battle.byId.get(id).start;
      t.start += start; if (start) { const w = max(1, n.men); for (const k of SUMS) t[k] += n[k] || 0; t.x += n.x * w; t.y += n.y * w; t.w += w; t.at = min(t.at, n.at); t.states.push(n.state); }
      if (c.boss) { const b = sum.get(c.boss) || none(); for (const k of ['x', 'y', 'w', 'start', ...SUMS]) b[k] += t[k]; b.at = min(b.at, t.at); b.states.push(...t.states); sum.set(c.boss, b); }
      const o = battle.mind.orders && !clear ? battle.mind.orders.believed.get(c.id) : c.task;
      own.unshift({ id: c.id, name: c.name, rank: c.rank, boss: c.boss, profile: c.profile, x: t.w ? t.x / t.w : n.x, y: t.w ? t.y / t.w : n.y, men: t.men, start: t.start, at: t.at === Infinity ? n.at : t.at,
        state: ['broken', 'pressed', 'engaged', 'marching', 'ready', 'away', 'gone'].find((w, k) => k < 1 ? t.states.length && t.states.every(v => v === w || v === 'gone') && t.states.includes(w) : t.states.includes(w)) || 'ready',
        coming: t.coming, lost: max(0, t.start - t.men - t.coming), guns: t.guns, cartridges: t.foot ? PLENTY(t.shots / t.foot) : null, tired: t.n ? WEARY(t.weary / t.n) : null, prisoners: t.prisoners, trophies: t.trophies,
        task: o ? { ...o } : null });
      if (c.id === s.chief) Object.assign(own[0], { x: c.x, y: c.y });
    }
    const contacts = clear ? K.foes[side].map(e => ({ id: e.id, x: e.x, y: e.y, arm: e.arm, men: e.men, guns: e.guns, state: e.state, form: e.form, facing: e.facing, moving: e.speed > 0.3, name: e.name, of: null, whose: 'enemy', level: 5, sure: 'sure', at: battle.now, from: null, may: 0 }))
      : [...s.contacts.values()].map(({ toldX, toldY, ...c }) => ({ ...c, size: sizeOf(c), may: min(1000, round((battle.now - c.at) / 60 * (c.arm === 'horse' ? 150 : 65))) }));      // he may be anywhere within `may` metres by now; aware/12 5.1
    const mine = battle.mind.orders ? battle.mods.orders.known(battle, side, clear) : { orders: battle.orders.filter(o => o.side === side).map(o => ({ ...o })), riders: battle.riders.filter(r => r.side === side).map(r => ({ x: r.x, y: r.y, from: r.from, to: r.to, leaves: r.leaves, arrives: r.arrives, order: r.order })) };
    const inSight = []; for (let i = 0; i < K.N; i++) if (K.eyes[side][i] && !WAR.isOut(battle.units[i])) inSight.push(battle.units[i].id);
    return { now: battle.now, side, level: lvl, light: battle.light, weather: { ...battle.weather }, chief: { x: chief.x, y: chief.y }, own, contacts, sounds: s.sounds.map(({ key, ...n }) => n), ...mine,
      reports: s.reports.filter(r => !r.routine).map(r => ({ ...r, who: (battle.commanders.get(r.from) || battle.byId.get(r.from) || { name: '' }).name })), inSight };
  },
});
WAR.sight = { level, hears, survey, temper, sentence, chance, where, names: LEVEL };
})();
