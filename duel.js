// What two players need to fight the same battle on two devices. No drawing and no network here, so it can be tested alone.
// There is one true board, with the host at the bottom. The guest looks at it turned half round, so both see their own army
// at the bottom. Orders are always sent as their owner sees them and checked again before they are used.
(() => {
const S = typeof module !== 'undefined' ? require('./sim.js') : RULES; let W, H, N; S.sized(() => { W = S.W; H = S.H; N = W * H; });
const isInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, back = S.opposite, X = x => x < 0 ? x : W - 1 - x, Y = y => y < 0 ? y : H - 1 - y;
const goal = i => { const q = S.MAP.goals[i]; return S.MAP.goals.findIndex(t => t.x === W - 1 - q.x && t.y === H - 1 - q.y); }, other = s => s < 0 ? s : 1 - s;

// the same board from the other side of the table
function flip(g) { S.use(g.map, g.sky); return { ...g, skills: [g.skills[1], g.skills[0]], gen: [g.gen[1], g.gen[0]], smoke: g.smoke.slice().reverse(), flee: other(g.flee), units: g.units.map(u => ({ ...u, side: 1 - u.side, x: X(u.x), y: Y(u.y), f: back(u.f) })), front: g.front.slice().reverse(), back: g.back.slice().reverse(), att: g.att.slice().reverse(), att2: g.att2.slice().reverse(), town: Object.fromEntries(Object.entries(g.town).map(([k, v]) => [N - 1 - k, v])), own: g.own.map((_, i) => other(g.own[goal(i)])), score: [g.score[1], g.score[0]], worth: [g.worth[1], g.worth[0]], nations: [g.nations[1], g.nations[0]], over: g.over && { ...g.over, win: other(g.over.win) } }; }
const flipOrder = o => { const q = { ...o }; if (o.from) q.from = [X(o.from[0]), Y(o.from[1])]; if (o.path) q.path = o.path.map(([x, y]) => [X(x), Y(y)]); if (o.f != null) q.f = back(o.f); if (o.x != null) { q.x = X(o.x); q.y = Y(o.y); } return q; };
const flipEvent = e => { const q = { ...e }; if (e.x != null) { q.x = X(e.x); q.y = Y(e.y); } if (e.p) q.p = e.p.map(([x, y]) => [X(x), Y(y)]); if (e.f != null) q.f = back(e.f); if (e.side != null) q.side = 1 - e.side; if (e.e === 'take') q.i = goal(e.i); return q; };
const view = (g, side) => side ? flip(g) : S.clone(g);

// ---------- checking what the other device sent ----------
// g is the board as the giver sees it, with their army as side 0. Returns only the orders that can really be given.
function legal(g, list) { const P = S.clone(g), out = []; let n = 0; if (!Array.isArray(list)) return out; for (const o of list.slice(0, 40)) { const q = one(P, o); if (!q) continue; const c = S.costOf(P, q); if (n + c > S.capOf(P, 0)) continue; n += c; S.ahead(P, q); out.push(q); } return out; }
function one(P, o) { if (!o || typeof o !== 'object' || !Array.isArray(o.us) || !o.us.length || o.us.length > 6 || new Set(o.us).size !== o.us.length) return null; const U = o.us.map(i => isInt(i, 0, P.units.length - 1) ? P.units[i] : null); if (U.some(u => !u || u.side !== 0 || u.dead || u.left || u.x < 0)) return null;
  const u = U[0], t = S.typeOf(u), F = S.FORMS, nat = S.NATIONS[t.n], f = isInt(o.f, 0, 7) ? o.f : null, kin = q => q === u || q.form === u.form && S.typeOf(q).cls === t.cls && !q.back && q.foe < 0, ids = ok => U.filter(q => kin(q) && ok(q)).slice(0, nat.brigade).map(q => q.id);
  if (o.k === 'lead') return S.canLead(P, u) ? { k: 'lead', us: [u.id] } : null;
  if (o.k === 'move') { if (!S.canMan(u) || !Array.isArray(o.from) || u.x !== o.from[0] || u.y !== o.from[1] || !Array.isArray(o.path) || !o.path.length) return null; const e = o.path[o.path.length - 1]; if (!Array.isArray(e) || !isInt(e[0], 0, W - 1) || !isInt(e[1], 0, H - 1)) return null; const both = !!o.pair && !!S.mateOf(P, u), path = S.reach(P, u, both).get(e[1] * W + e[0]); return path ? { k: 'move', us: ids(S.canMan), from: [u.x, u.y], path, f, ...(both ? { pair: 1 } : {}) } : null; }
  if (o.k === 'form') { const form = o.form == null ? null : S.formsOf(t).includes(o.form) ? o.form : 0; if (!S.canMan(u) && !(S.lateForms(P, u).includes(form)) || u.foe >= 0 || form === 0 || form == null && f == null) return null; return { k: 'form', us: ids(q => (S.canMan(q) || S.lateForms(P, q).includes(form)) && (!form || S.formsOf(S.typeOf(q)).includes(form))), form, f }; }
  if (o.k === 'swap') return S.canMan(u) && S.behind(P, u) ? { k: 'swap', us: [u.id] } : null;
  if (!S.canFire(u)) return null; if (o.k === 'hold') return F[u.form].shot ? { k: 'hold', us: ids(q => S.canFire(q) && !!F[q.form].shot) } : null;
  const foe = i => isInt(i, 0, P.units.length - 1) && P.units[i].side === 1 && !P.units[i].dead ? P.units[i] : null;
  if (o.k === 'fire') { const e = foe(o.t); return e && S.canFire(u) && (S.canShootAt(P, u, e.x, e.y) || S.canAim(P, u, e)) ? { k: 'fire', us: [u.id], t: e.id, x: e.x, y: e.y } : null; }
  if (o.k === 'charge') { if (!Array.isArray(o.ts) || o.ts.length !== U.length) return null; const l = U.map((q, i) => [q, foe(o.ts[i])]).filter(([q, e]) => e && S.canFire(q) && S.canCharge(P, q, e)).slice(0, Math.max(1, nat.wave)); if (!l.length || l[0][0] !== u) return null; const r = { k: 'charge', us: l.map(q => q[0].id), ts: l.map(q => q[1].id) }; if (o.free && l.length === 1 && t.has.elan && !u.used && u.form === 'col') r.free = true; return r; }
  return null; }
// an army that fits the agreed size, or null
function army(a, gold) { if (!a || !Object.prototype.hasOwnProperty.call(S.NATIONS, a.n) || !Array.isArray(a.l) || !a.l.length || a.l.length > S.MOST) return null; const n = {}; let sum = 0; for (const k of a.l) { if (typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(S.TYPES, k)) return null; const t = S.TYPES[k], b = S.plain(k); n[b] = (n[b] || 0) + 1; sum += t.cost; if (t.n !== a.n || n[b] > t.max) return null; } return sum <= gold ? { n: a.n, l: a.l.slice(), d: S.trained(a.n, a.d) } : null; }
const lineOf = g => g.units.filter(u => u.side === 0).sort((a, b) => a.back - b.back).map( // whoever stands in front comes first
  u => [u.id, u.x, u.y, u.form, +(g.gen[0] === u.id)]);
// puts side 0 where its owner wants it. If anything is wrong with the list, the usual line-up stays
function lineUp(g, l) { const mine = g.units.filter(u => u.side === 0), seen = [], ids = new Set(); const fine = Array.isArray(l) && l.length === mine.length && l.every(q => { if (!Array.isArray(q)) return false; const [i, x, y, form] = q, u = g.units[i]; if (!isInt(i, 0, g.units.length - 1) || u.side !== 0 || ids.has(i) || !isInt(x, 0, W - 1) || !isInt(y, H - 2, H - 1) || seen.filter(k => k === y * W + x).length > 1 || !S.mayEnter(g, u, x, y) || form != null && !S.formsOf(S.typeOf(u)).includes(form)) return false; ids.add(i); seen.push(y * W + x); return true; }); if (!fine) return false; for (const u of mine) S.lift(g, u); { const q = S.real(g) && l.find(q => q[4] === 1); g.gen[0] = q ? q[0] : S.seat(g, 0); } for (const [i, x, y, form] of l) { S.drop(g, g.units[i], x, y); if (form) g.units[i].form = form; } return true; }

// ---------- the battle itself, on the true board ----------
// a, b: what the host and the guest sent
const muster = (a, b, map, sky) => S.newGame([a.l, b.l], [a.n, b.n], map, sky, [a.d, b.d]);
function deploy(g, a, b) { S.use(g.map, g.sky); lineUp(g, a); const q = flip(g); lineUp(q, b); return flip(q); }
function turn(g, a, b) { S.use(g.map, g.sky); const plans = [legal(g, a), legal(flip(g), b).map(flipOrder)], log = [], G = S.clone(g); S.resolve(G, plans, log); return { g: G, plans, log }; }
const see = (r, side) => side ? { g: flip(r.g), plans: [r.plans[1].map(flipOrder), r.plans[0].map(flipOrder)], log: r.log.map(flipEvent) } : { ...r, g: S.clone(r.g) };
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const mark = g => fnv(JSON.stringify([g.turn, g.flee, g.chase, g.sky, g.skills, g.gen, [...g.smoke].join(''), g.score, g.own, Object.entries(g.town).sort(), g.units.map(u => [u.k, u.x, u.y, u.f, u.form, u.hp, u.coh, +u.back, u.foe, +u.dead, +!!u.run, +u.spent, u.scar, +u.left, u.dig, u.shook, +!!u.done, +u.used, +u.stood, u.tire, u.am])]));
// two devices can only play together with the same rules
const EDITION = fnv(JSON.stringify([S.NATIONS, S.TYPES, S.FORMS, S.MAPS, S.CAP, S.GOAL, S.LAST, S.BREAK, S.YIELD, S.CHASE, S.NERVE, S.TIRED, S.VOICE, S.RIDE, S.FAR, S.SKY, S.SKILLS, S.POINTS, S.UPS, Object.values(S.UPS).map(q => String(q.ok) + String(q.set))]) + [S.newGame, S.breakOf, S.voiceOf, S.sideOf, S.trained, S.real, S.capOf, S.costOf, S.canLead, S.seat, S.speedOf, S.resolve, S.ahead, S.reach, S.fix, S.lift, S.drop, S.mateOf, S.canCharge, S.clashDamage, S.meleeDamage, S.canShootAt, S.clear, S.shotDamage, S.chargeDamage, S.firm, S.away, S.canMan, S.canFire, S.lateForms, S.rallies, S.nerve, S.shelter, S.screened, S.dug, S.lossOf, S.place, legal, one].map(String).join());
const DUEL = { flip, flipOrder, flipEvent, view, legal, army, lineOf, lineUp, muster, deploy, turn, see, mark, EDITION };
if (typeof module !== 'undefined') module.exports = DUEL; else window.DUEL = DUEL;
})();
