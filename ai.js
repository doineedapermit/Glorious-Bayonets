// The computer commander. It sees only the board as it stands at the start of the turn, never the other side's orders.
(() => {
const S = typeof module !== 'undefined' ? require('./sim.js') : RULES, { DIR, FORMS, MAP } = S, abs = Math.abs, max = Math.max, min = Math.min;
let W, H; S.sized(() => { W = S.W; H = S.H; });
const MOOD = { fr: { push: 1.15, col: 1 }, gb: { push: .8, col: 0 }, ru: { push: 1, col: 0 }, ot: { push: 1.6, col: 1 } };
const rnd = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const worth = u => { const t = S.typeOf(u); return t.cost / 100; };
// how much a blow of d hurts: cohesion counts for less than lives
function pain(t, d) { if (d <= 0) return 0; const c = min(t.coh, d), h = min(t.hp, d - c), T = S.typeOf(t); return worth(t) * (c * .55 * (t.coh - c <= 0 ? 1.35 : 1) + h * 1.15 + (h >= t.hp ? 1.6 : 0)) * (T.gun ? 1.25 : 1); }
// how much longer the way to a flag is than it looks, for troops of this kind: round the river, over the bridge
const WAYS = new Map(); function detour(u, i, x, y) { const key = MAP.id + u.k + i; let d = WAYS.get(key); if (!d) { d = new Float32Array(W * H).fill(99); const q = MAP.goals[i], l = []; if (S.allows(S.typeOf(u), S.land(q.x, q.y))) { d[q.y * W + q.x] = 0; l.push([q.x, q.y]); } for (let n = 0; n < l.length; n++) { const [a, b] = l[n], v = d[b * W + a] + 1; for (const [p, r] of DIR) { const X = a + p, Y = b + r; if (S.on(X, Y) && S.allows(S.typeOf(u), S.land(X, Y)) && d[Y * W + X] > v) { d[Y * W + X] = v; l.push([X, Y]); } } } for (let k = 0; k < d.length; k++) if (d[k] < 99) d[k] = max(0, d[k] - abs(k % W - q.x) - abs((k / W | 0) - q.y)); WAYS.set(key, d); } return d[y * W + x]; }
const strike = (t, d) => { const c = min(t.coh, d); t.coh -= c; t.hp -= d - c; };
function turnTo(x, y, foes, u) { // the facing that covers the most danger
  let best = u.f, bv = -1; for (let f = 0; f < 8; f++) { const [fx, fy] = S.FACE[f]; let v = f === u.f ? .02 : 0; for (const e of foes) { const dx = e.x - x, dy = e.y - y, d = max(abs(dx), abs(dy)); if (!d) continue; const a = dx * fx + dy * fy, b = abs(dx * fy - dy * fx); v += (a > 0 && a >= b ? 1 : a >= 0 && b > a ? .15 : -.5) * (S.typeOf(e).horse ? 1.2 : 1) / (d * d); } if (v > bv + 1e-6 || bv === -1) { bv = v; best = f; } } return best; }
// how good it is for u to end the turn at x, y, facing f in this formation
function place(c, u, x, y, f, form) { if (form === 'limb' && !(x === u.x && y === u.y && f === u.f)) return max(spot(c, u, x, y, f, 'mass'), spot(c, u, x, y, f, 'spread')) - .35; return spot(c, u, x, y, f, form); }
const g0x = (c, u) => c.x0[u.id]; // each regiment looks first to the flag on its own side of the field
const hurtOf = u => 1 - u.hp / S.typeOf(u).hp;
function spot(c, u, x, y, f, form) {
  const { g, foes, mood, goals } = c, T = S.typeOf(u), F = FORMS[form], was = [u.x, u.y, u.f, u.form]; u.x = x; u.y = y; u.f = f; u.form = form; const wu = worth(u), front = g.front[y * W + x], res = front >= 0 && front !== u.id; let v = 0, need = 0, close = 99;
  let good = 0, bad = 0; const cov = S.cover(g, x, y); for (const e of foes) { const d = max(abs(e.x - x), abs(e.y - y)), E = S.typeOf(e); close = min(close, d); if (d > 6) continue;
    if (!res && F.shot && S.canShootAt(g, u, e.x, e.y)) good = max(good, pain(e, S.shotDamage(g, u, e)) * (d > 1 || T.gun ? .85 : .8));
    if (!res && !T.gun && S.canCharge(g, u, e)) good = max(good, pain(e, S.chargeDamage(g, u, e)) * (T.horse || mood.col || T.has.melee ? 1 : .55));
    const er = E.range + (E.has.rifle ? 1 : 0) + (E.gun ? 1 : 0), side = S.flank(u, e.x, e.y); if (res) { bad += .05; continue; }
    if (E.range && d <= er + (E.gun ? 0 : 1)) bad += pain(u, max(0, 2 + side + F.take - cov + (E.has.canister && d === 1 ? 2 : 0))) * (E.gun ? .5 : d <= er ? .42 : .2);
    if (E.horse && d <= 3 && form !== 'square') bad += pain(u, 2 + (E.has.shock ? 1.5 : 0) + side + F.hit) * (d <= 2 ? .32 : .14) * (T.horse ? .5 : 1);
    else if (!E.gun && d <= 2 && (E.has.rush || E.has.shock)) bad += pain(u, 2 + side + F.hit) * .16; }
  v += good * .75 * mood.push - bad * .6 * c.fear / mood.push;
  // ground worth having
  let pull = 0; for (const q of goals) { const d = max(abs(q.x - x), abs(q.y - y)) + .25 * (abs(q.x - x) + abs(q.y - y)) + min(W + 1, detour(u, q.i, x, y)); const w = q.w * (T.gun ? .45 : T.horse ? .7 : 1) * (1 + (MAP.lane || 0) * max(0, 1 - abs(g0x(c, u) - q.x) / 5)); pull = max(pull, w * (1 - d / (W + 1))); if (d === 0 && !T.gun && !res) v += q.v * (q.own ? .8 : 1.5); } v += pull * wu * 2.6;
  if (T.gun) { v += S.land(x, y) === 'H' ? .9 : 0; if (close <= 2) v -= 1.6; const w = c.mid; v += -.06 * max(0, abs(x - w[0]) + abs(y - w[1]) - 4); if (form === 'limb') v -= close <= 5 ? 1.5 : 0; }
  else { v += cov * .22 + (S.land(x, y) === 'H' && !T.horse ? .3 : 0) - ('SF'.includes(S.land(x, y)) ? .5 : 0); }
  if (c.home >= 0) v = v * .4 - abs(y - c.home) * .6 * (hurtOf(u) + .5) + (y === c.home ? .8 : 0); // beaten: get away what can be saved, and cover it
  if (!T.gun && c.lanes.size) v -= (c.lanes.get(y * W + x) || 0) * .5;
  // stay together, and close in
  let mates = 0; for (const [a, b] of DIR) { const t = S.at(g, x + a, y + b); if (t && t.side === u.side && t.id !== u.id) mates++; } v += min(2, mates) * .09 * (T.foot ? 1 : .4); v -= max(0, close - (c.fear < .6 ? 1 : 2)) * .12 * mood.push * wu; if (res) v -= .12;
  // the right shape for the distance
  if (T.foot) { if (form === 'march') v -= close <= 4 ? 2.4 : 0; if (form === 'col') v += close > 4 ? .5 : mood.col && T.tr.some(r => r === 'elan' || r === 'rush') ? .25 : close <= 2 ? -.3 : 0; if (form === 'line') v += close <= 4 && close > 1 ? .35 : 0; if (form === 'square') { let h = 0, o = 0; for (const e of foes) { const d = max(abs(e.x - x), abs(e.y - y)); if (d <= 3) S.typeOf(e).horse ? h++ : o++; } v += h ? h * .45 - o * .5 : -1.6; } if (form === 'open') v += T.has.skirm ? .5 : -.25; }
  if (res && !T.gun && g.att[y * W + x] >= 0) { const m = S.who(g, x, y, u.side); if (m && m !== u) { const e = S.who(g, x, y, 1 - u.side); v += .55 + (m.coh + m.hp < e.coh + e.hp ? .4 : 0) - hurtOf(u) * .5; } } // help a friend in a melee
  if (T.cls === 'heavy' && form === 'ech') v -= .3; const hurt = 1 - u.hp / T.hp; if (hurt > .5 && !T.horse) v -= max(0, 4 - close) * .22 * wu;
  [u.x, u.y, u.f, u.form] = was; return v; }
function plan(g0, side, o = {}) {
  const g = S.clone(g0), mine = g.units.filter(u => u.side === side && !u.dead && u.x >= 0), foes = g.units.filter(u => u.side !== side && !u.dead && !u.back && u.x >= 0); if (!mine.length || !foes.length) return [];
  const nat = S.typeOf(mine[0]).n, mood = { ...(MOOD[nat]) }, R = rnd((o.seed || 1) * 97 + g.turn * 13 + side), level = o.level == null ? 1 : o.level; mood.push *= .92 + R() * .16; if (o.push) mood.push *= o.push; const behind = g.score[1 - side] - g.score[side], poor = g.own.reduce((n, s, i) => n + (s === side ? -1 : 1) * MAP.goals[i].v, 0), fear = max(.12, min(1, 1.05 - g.turn * .045 - max(0, behind) * .05 - max(0, poor) * .08));
  const goals = MAP.goals.map((q, i) => ({ ...q, i, own: g.own[i] === side, w: g.own[i] === side ? q.v * .5 + .1 : q.v * .75 + .6 })), mid = [0, 0]; for (const u of mine) { mid[0] += u.x / mine.length; mid[1] += u.y / mine.length; }
  const lanes = new Map(); if (S.real(g)) for (const u of mine) if (S.typeOf(u).gun && u.form !== 'limb' && !S.typeOf(u).has.lob && S.land(u.x, u.y) !== 'H') { let b = null; for (const t of foes) if (S.canShootAt(g, u, t.x, t.y)) { const v = pain(t, S.shotDamage(g, u, t)); if (!b || v > b[0]) b = [v, t]; } if (b) { const n = S.dist(u, b[1]); for (let i = 1; i < n; i++) lanes.set(Math.round(u.y + (b[1].y - u.y) * i / n) * W + Math.round(u.x + (b[1].x - u.x) * i / n), b[0]); } } // where our own guns shoot, nobody walks
  const c = { lanes, home: g.flee === side ? side ? 0 : H - 1 : -1, x0: g0.units.map(u => u.x), g, foes, mood, goals, mid, side, fear }, orders = []; let left = S.capOf(g, side) - (level < .5 ? 5 : level < 1 ? 2 : 0); const best = new Map(), noise = level < .5 ? 1.1 : level < 1 ? .4 : .06, dirty = new Set(mine.map(u => u.id));
  // the general: near the middle of his men, out of reach of the enemy
  { const q = S.genOf(g, side), bad = u => { let v = 0, n = 0; for (const t of mine) { v += max(0, S.dist(t, u) - 2); n++; } v /= n; for (const e of foes) { const d = S.dist(e, u); if (d <= 1) v += u.back ? 1.2 : 2; else if (d <= 2) v += .6; else if (d <= 3) v += .2; } return v + (u.foe >= 0 ? 2 : 0) + hurtOf(u) * 3 + (S.typeOf(u).horse ? .4 : 0); }; if (q) { let b = q, v = bad(q) - 1; for (const u of mine) if (S.canLead(g, u)) { const w = bad(u); if (w < v) { v = w; b = u; } } if (b !== q) { orders.push({ k: 'lead', us: [b.id] }); left--; g.gen[side] = b.id; } } }
  const attack = u => { let b = null; if (S.canFire(u) && u.foe < 0) { const T = S.typeOf(u); for (const t of foes) { if (t.hp <= 0 || t.back) continue;
      if (FORMS[u.form].shot && t.foe < 0 && S.canShootAt(g, u, t.x, t.y)) { const v = pain(t, S.shotDamage(g, u, t)) * (.95 + (S.dist(u, t) === 1 ? .1 : 0)); if (!b || v > b.v) b = { v, o: { k: 'fire', us: [u.id], t: t.id, x: t.x, y: t.y } }; }
      if (S.canCharge(g, u, t)) { const d = S.chargeDamage(g, u, t); if (!d) continue; const we = { ...u }, B = S.behind(g, u), mineHit = 1 + (T.has.melee ? 1 : 0) + (B ? 1 : 0) + (T.horse && (t.form === 'open' || S.typeOf(t).gun) ? 1 : 0), tb = S.behind(g, t), his = 1 + (S.typeOf(t).has.melee ? 1 : 0) + (tb ? 1 : 0); let v = pain(t, d + mineHit) * 1.02 - pain(we, his) * .8; if (t.coh + t.hp - d - mineHit > u.coh + u.hp + 1) v -= .8; if (S.typeOf(t).gun) v += .8; v *= .8 + mood.push * .25; const free = T.has.elan && !u.used && u.form === 'col'; if (free) v += .3; v += (1 - fear) * .7; if (v > .2 && (!b || v > b.v)) b = { v, o: { k: 'charge', us: [u.id], ts: [t.id], free } }; } }
      if (!b && !u.hold && FORMS[u.form].shot && !(T.gun && u.mv)) { let n = 0; for (const t of foes) { const d = S.dist(u, t), r = S.rangeTo(u, t.x, t.y); if (d <= r + 2 && t.hp > 0) n++; } if (n) b = { v: .3 + min(3, n) * .1, o: { k: 'hold', us: [u.id] } }; } }
    return b; };
  const maneuver = u => { const T = S.typeOf(u); if (!S.canMan(u)) { let b = null; const now = place(c, u, u.x, u.y, u.f, u.form); for (const form of S.lateForms(g, u)) { const v = place(c, u, u.x, u.y, u.f, form) - now; if (v > .3 && (!b || v > b.v)) b = { v, o: { k: 'form', us: [u.id], form, f: u.f } }; } return b; } if (u.foe >= 0) { if (u.back) return null; const b = S.behind(g, u); if (b && u.coh <= 1 && b.hp + b.coh > u.hp + u.coh + 2) return { v: 1.1 * worth(u), o: { k: 'swap', us: [u.id] } };
      const t = g.units[u.foe], his = S.meleeDamage(g, t), my = S.meleeDamage(g, u), mineLasts = (u.coh + u.hp) / his, hisLasts = (t.coh + t.hp) / my; if (mineLasts >= hisLasts - 1 || u.coh > 1 || u.coh === 0 && u.hp <= 1) return null; let out = null; // losing: step back before the men are gone
      for (const [k, path] of S.reach(g, u)) { const v = place(c, u, k % W, k / W | 0, u.f, u.form); if (!out || v > out.w) out = { w: v, v: (.35 + c.fear * .5) * worth(u), o: { k: 'move', us: [u.id], from: [u.x, u.y], path, f: u.f } }; } return out; }
    const now = place(c, u, u.x, u.y, u.f, u.form); let b = null; const tryIt = (v, o2) => { v += (R() - .5) * noise * .3 - .05; if (!b || v > b.v) b = { v, o: o2 }; };
    for (const form of S.formsOf(T)) { const f = turnTo(u.x, u.y, foes, u); if (form === u.form && f === u.f) continue; const v = place(c, u, u.x, u.y, f, form) - now; tryIt(v, { k: 'form', us: [u.id], form: form === u.form ? null : form, f }); }
    if (T.gun && g0.front && foes.some(t => t.hp > 0 && S.canShootAt(g, u, t.x, t.y)) && u.form !== 'limb') return b && b.o.form === 'limb' ? null : b;
    const both = !!S.mateOf(g, u) && S.reach(g, u, 1).size > 0; for (const [k, path] of S.reach(g, u, both)) { const x = k % W, y = k / W | 0, f = S.swing(u, S.pathCost(u, [u.x, u.y], path), turnTo(x, y, foes, u)), v = place(c, u, x, y, f, u.form) - now - (S.stops(u, x, y) && !(u.x === x && u.y === y) ? .25 : 0) - (u.hold ? .1 : 0); tryIt(v, { k: 'move', us: [u.id], from: [u.x, u.y], path, f, ...(both ? { pair: 1 } : {}) }); }
    return b; };
  const team = (u, b) => { // let the neighbours do the same for the same order
    const o = b.o; let v = b.v; if (o.k === 'move' || o.k === 'form' && o.form) { const l = S.brigade(g, u, S.NATIONS[nat].brigade, t => S.canMan(t) && t.foe < 0); if (l.length < 2) return b; const us = [u.id], base = l[0]; const [dx, dy] = o.k === 'move' ? [o.path[o.path.length - 1][0] - u.x, o.path[o.path.length - 1][1] - u.y] : [0, 0]; for (const t of l) { if (t === base || us.length >= S.NATIONS[nat].brigade) continue; const x = t.x + dx, y = t.y + dy; if (!S.mayEnter(g, t, x, y)) continue; if (o.k === 'move') { const k = y * W + x, f = g.front[k]; if (S.speedOf(t) < S.speedOf(u) || f >= 0 && !l.includes(g.units[f]) || !S.reach(g, t).has(k) && !(f >= 0)) continue; } else if (!S.formsOf(S.typeOf(t)).includes(o.form)) continue; const w = place(c, t, x, y, o.f, o.form || t.form) - place(c, t, t.x, t.y, t.f, t.form); if (w > .05) { us.push(t.id); v += w; } } return { v, o: { ...o, us } }; }
    if (o.k === 'charge' && S.NATIONS[nat].wave > 1) { const us = [u.id], ts = [o.ts[0]]; for (const t of mine) { if (us.length >= S.NATIONS[nat].wave) break; if (t.id === u.id || t.hp <= 0) continue; if (!us.some(i => S.dist(g.units[i], t) === 1)) continue; const q = best.get(t.id); if (q && q.a && q.a.o.k === 'charge' && !ts.includes(q.a.o.ts[0])) { us.push(t.id); ts.push(q.a.o.ts[0]); v += q.a.v; } } return { v, o: { ...o, us, ts } }; }
    return b; };
  for (let i = 0; i < 40 && left > 0; i++) {
    for (const id of dirty) { const u = g.units[id]; if (u.dead || u.hp <= 0) { best.delete(id); continue; } best.set(id, { a: attack(u), m: maneuver(u) }); } dirty.clear();
    let top = null; for (const [id, q] of best) { const u = g.units[id]; for (const b of [q.a, q.m]) if (b && b.v > .12) { const t = b === q.a && b.o.k !== 'charge' ? b : team(u, b), cost = S.costOf(g, t.o); const v = t.v + (cost ? 0 : 1); if (!top || v > top.v) top = { v, o: t.o, cost, m: b === q.m }; } }
    if (!top) break; if (top.cost > left) break; left -= top.cost; orders.push(top.o); for (const id of top.o.us) dirty.add(id);
    if (top.m) { S.ahead(g, top.o); const P = top.o.us.map(id => g.units[id]); for (const u of mine) if (P.some(p => S.dist(p, u) <= 3)) dirty.add(u.id); }
    else { top.o.us.forEach((id, j) => { const u = g.units[id]; u.sh++; const t = g.units[top.o.k === 'charge' ? top.o.ts[j] : top.o.t]; if (!t) return; strike(t, top.o.k === 'charge' ? S.chargeDamage(g, u, t) : S.shotDamage(g, u, t)); if (top.o.k === 'charge') { u.foe = t.id; if (t.foe < 0) t.foe = u.id; u.used = true; u.mv = 9; } if (t.hp <= 0) S.lift(g, t); for (const m of mine) if (S.dist(m, t) <= 5) dirty.add(m.id); }); }
  }
  return orders; }
// ready-made armies, in the way each nation likes to fight
const MIX = {
  fr: [['frLine', 6], ['frLeg', 2], ['frGun', .7], ['frSix', 1.1], ['frGren', 1], ['frPol', .8], ['frHow', .5], ['frHorse', .6], ['frCuir', .8], ['frDrag', .7], ['frHus', .5], ['frVolt', 1.4], ['frLancer', .6], ['frGuard', .8]],
  gb: [['gbLine', 5], ['gbPort', 1.5], ['gbCac', .9], ['gbLight', 1.4], ['gbGun', 1], ['gbBrun', .9], ['gbKgl', .8], ['gbRock', .4], ['gbHorse', .6], ['gbRifle', 1.4], ['gbGreys', .7], ['gbDrag', .8], ['gbHigh', 1], ['gbGuard', .7]],
  ru: [['ruLine', 6], ['ruJag', 1.6], ['ruGun', 1.2], ['ruSix', 1.3], ['ruGuard', .6], ['ruUhl', .9], ['ruUni', .5], ['ruHorse', .7], ['ruCuir', .7], ['ruDrag', .7], ['ruHus', .6], ['ruMil', 1.6], ['ruCos', 1], ['ruGren', .9]],
  ot: [['otJan', 4], ['otNiz', 1.2], ['otSek', 2.4], ['otArn', 1.6], ['otDeli', 2], ['otTat', 1.4], ['otMam', .7], ['otSip', 1], ['otIrr', 3], ['otGun', 1], ['otBost', .8], ['otBos', 1], ['otHum', .4], ['otHorse', .5]],
};
// what is left of the points goes into better training and arms
function arm(l, gold, R) { for (let i = 0; i < 24 && gold > 7; i++) { const n = R() * l.length | 0, w = S.upsOf(l[n]).filter(w => S.UPS[w].cost <= gold); if (l[n].includes('+') || !w.length) continue; const q = w[R() * w.length | 0]; l[n] += '+' + q; gold -= S.UPS[q].cost; } return l; }
function army(nat, gold, seed = 0) { const R = rnd(seed * 31 + nat.charCodeAt(0) * 7 + nat.charCodeAt(1)), want = MIX[nat].map(([k, n]) => [k, seed ? n * (.35 + R() * 1.4) : n]), out = [], have = {}; for (;;) { let b = null; for (const [k, n] of want) { const t = S.TYPES[k]; if (t.cost > gold || (have[k] || 0) >= t.max) continue; const q = n - (have[k] || 0) * (want.reduce((a, w) => a + w[1], 0) / 12); const v = (n + .01) / ((have[k] || 0) + 1); if (!b || v > b[1]) b = [k, v]; } if (!b || out.length >= S.MOST) return arm(out, gold, R); have[b[0]] = (have[b[0]] || 0) + 1; out.push(b[0]); gold -= S.TYPES[b[0]].cost; } }
// what the computer trains its men in: one thing of its own country first, then whatever fits
function skills(nat, seed = 0) { const R = rnd(seed * 17 + nat.charCodeAt(0)), l = S.skillsOf(nat), own = l.filter(k => S.SKILLS[k].n), out = [own[R() * own.length | 0]]; for (let i = 0; i < 40; i++) { const left = S.POINTS - S.spentOn(out); if (!left) break; const from = R() < .5 ? own : l, k = from[R() * from.length | 0]; if (!out.includes(k) && S.SKILLS[k].cost <= left) out.push(k); } return out; }
const AI = { plan, army, skills, MIX }; if (typeof module !== 'undefined') module.exports = AI; else window.AI = AI;
})();
