// The rules of the battle. No drawing, no clock, no chance: the same orders always give the same result,
// so every device and every test sees the same battle.
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], ALL8 = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];
const CAP = 12, GOAL = 30, LAST = 15, BREAK = .6;

const NATIONS = {
  fr: { name: 'France', motto: 'Columns, guns and cavalry together', color: '#2f4a8c', brigade: 3, wave: 1 },
  gb: { name: 'Britain', motto: 'Hold the ridge and out-shoot them', color: '#a62c2b', brigade: 3, wave: 1 },
  ru: { name: 'Russia', motto: 'Outlast them behind a wall of guns', color: '#3c5a3a', brigade: 4, wave: 1 },
  ot: { name: 'Ottoman Empire', motto: 'Rush before they are ready', color: '#b06a1e', brigade: 3, wave: 4 },
};
const TRAITS = {
  steady: ['Steady', '+1 volley damage if it has not moved this turn'],
  stubborn: ['Stubborn', 'The first time morale breaks, 2 points come straight back'],
  rush: ['Rush', '+2 damage on its first charge of the battle'],
  elan: ['Élan', 'Its first charge from attack column is a free order'],
  aim: ['Range Drill', '+1 shooting damage'],
  melee: ['Melee Drill', '+1 damage in melee, takes 1 less when charged'],
  shock: ['Shock', '+2 damage when a charge hits'],
  skirm: ['Skirmisher', 'Moves diagonally in open order'],
  rugged: ['Rugged', 'Woods and water do not stop it, and it can enter swamp and thick forest'],
  quick: ['Quick March', '2 maneuver orders a turn'],
  load: ['Fast Loading', '2 fire orders a turn'],
  rifle: ['Rifles', '+1 range'],
  canister: ['Canister', '+2 damage to neighbouring tiles'],
  disorg: ['Disorganized', 'Gets back only half its morale each turn'],
  breaks: ['Breakable', 'Loses a company each turn at zero morale'],
  cumber: ['Cumbersome', 'Can move or fire in a turn, not both'],
};
const U_ = (n, name, cls, cost, hp, coh, range, speed, traits, max = 12) => ({ n, name, cls, cost, hp, coh, range, speed, tr: traits ? traits.split(' ') : [], max });
const TYPES = {
  frLine: U_('fr', 'Line Infantry', 'inf', 90, 6, 4, 1, 1, 'elan'),
  frVolt: U_('fr', 'Voltigeurs', 'light', 95, 4, 3, 1, 1, 'aim skirm rugged quick', 4),
  frGuard: U_('fr', 'Old Guard', 'inf', 165, 6, 5, 1, 1, 'elan shock melee', 3),
  frLancer: U_('fr', 'Lancers', 'cav', 145, 6, 3, 0, 3, 'shock', 4),
  frCuir: U_('fr', 'Cuirassiers', 'heavy', 165, 6, 5, 0, 2, 'melee', 4),
  frGun: U_('fr', '12-Pounder Battery', 'gun', 150, 6, 3, 3, 1, 'canister cumber', 4),
  gbLine: U_('gb', 'Line Infantry', 'inf', 105, 6, 4, 1, 1, 'steady'),
  gbRifle: U_('gb', '95th Rifles', 'light', 135, 4, 3, 1, 1, 'rifle aim skirm rugged', 3),
  gbHigh: U_('gb', 'Highlanders', 'inf', 140, 6, 5, 1, 1, 'steady melee', 4),
  gbGuard: U_('gb', 'Foot Guards', 'inf', 195, 6, 5, 1, 1, 'steady load', 3),
  gbGreys: U_('gb', 'Scots Greys', 'heavy', 165, 6, 4, 0, 2, 'shock', 3),
  gbGun: U_('gb', '9-Pounder Battery', 'gun', 130, 6, 3, 3, 1, 'canister cumber', 2),
  ruMil: U_('ru', 'Opolchenie Militia', 'mil', 45, 6, 3, 1, 1, 'disorg breaks', 8),
  ruLine: U_('ru', 'Musketeers', 'inf', 98, 6, 4, 1, 1, 'stubborn'),
  ruGren: U_('ru', 'Pavlovsky Grenadiers', 'inf', 150, 6, 5, 1, 1, 'stubborn melee', 4),
  ruCos: U_('ru', 'Cossacks', 'cav', 125, 4, 3, 0, 3, 'shock rugged quick', 4),
  ruCuir: U_('ru', 'Cuirassiers', 'heavy', 165, 6, 5, 0, 2, 'melee', 3),
  ruGun: U_('ru', 'Heavy Battery', 'gun', 130, 6, 3, 3, 1, 'canister cumber load', 5),
  otIrr: U_('ot', 'Irregulars', 'mil', 65, 6, 3, 1, 1, 'rush disorg rugged'),
  otNiz: U_('ot', 'Nizam-ı Cedid', 'inf', 80, 6, 4, 1, 1, 'breaks'),
  otJan: U_('ot', 'Janissaries', 'inf', 120, 6, 4, 1, 1, 'rush melee', 6),
  otDeli: U_('ot', 'Deli Horsemen', 'cav', 130, 4, 3, 0, 3, 'rush disorg quick', 6),
  otSip: U_('ot', 'Sipahi', 'heavy', 165, 6, 4, 0, 2, 'rush shock', 4),
  otGun: U_('ot', 'Field Battery', 'gun', 115, 6, 2, 3, 1, 'canister cumber', 3),
};
for (const k in TYPES) { const t = TYPES[k]; t.key = k; t.has = {}; for (const r of t.tr) t.has[r] = 1; t.horse = t.cls === 'cav' || t.cls === 'heavy'; t.gun = t.cls === 'gun'; t.foot = !t.horse && !t.gun; }

// move: tiles per order (0 = turn only). arc: how wide it shoots. shot: base volley. take: extra damage from shooting. hit: extra damage from charges. rush: extra charge damage
const FORMS = {
  line: { name: 'Line', move: 1, arc: 'wide', shot: 2, take: 0, hit: 0, push: 0, tip: 'Full volley, wide front. Weak on the flanks.' },
  col: { name: 'Attack column', move: 2, arc: 'thin', shot: 1, take: 1, hit: 0, push: 1, tip: 'Moves 2, +1 charge damage. Takes +1 from shooting.' },
  march: { name: 'March column', move: 2, arc: '', shot: 0, take: 1, hit: 2, push: 0, diag: 1, road: 1, tip: 'Moves 2, or 3 along a road, also diagonally. Cannot fight.' },
  square: { name: 'Square', move: 0, arc: 'all', shot: 1, take: 1, hit: 0, push: 0, tip: 'No flanks, stops cavalry. Cannot move, takes +1 from shooting.' },
  open: { name: 'Open order', move: 1, arc: 'half', shot: 1, take: -1, hit: 2, push: 0, tip: 'Takes 1 less from shooting while morale is full. Weak to charges.' },
  cline: { name: 'Line', move: 9, arc: '', shot: 0, take: 1, hit: 0, push: 1, tip: '+1 charge damage. Takes +1 from shooting.' },
  ech: { name: 'Echelon', move: 9, arc: '', shot: 0, take: 0, hit: 0, push: 0, diag: 1, tip: 'Moves and charges diagonally. No charge bonus.' },
  limb: { name: 'Limbered', move: 1, arc: '', shot: 0, take: 1, hit: 1, push: 0, road: 1, tip: 'The only way to move guns. Cannot fire.' },
  mass: { name: 'Massed battery', move: 0, arc: 'slim', shot: 2, take: 0, hit: 1, push: 0, far: 1, tip: '+1 range, full damage, narrow front.' },
  spread: { name: 'Spread battery', move: 0, arc: 'wide', shot: 1, take: 0, hit: 1, push: 0, tip: 'Wide front, 1 less damage.' },
};
const formsOf = t => t.gun ? ['limb', 'mass', 'spread'] : t.cls === 'heavy' ? ['cline', 'ech'] : t.cls === 'cav' ? ['cline'] : t.cls === 'mil' ? ['line', 'col', 'march'] : t.hp < 6 ? ['line', 'col', 'march', 'open'] : ['line', 'col', 'march', 'square', 'open'];
const firstForm = t => t.gun ? 'limb' : t.horse ? 'cline' : t.cls === 'light' ? 'open' : 'col';

// . grass  R road  W woods  C crops  H hill  V village  S stream  B bridge
// D deep river  F ford  K cliffs  M swamp  T thick forest  E redoubt
const LAND = { '.': 'Open ground', R: 'Road', W: 'Woods', C: 'Tall crops', H: 'Hill', V: 'Village', S: 'Stream', B: 'Bridge', D: 'Deep river', F: 'Ford', K: 'Cliffs', M: 'Swamp', T: 'Thick forest', E: 'Redoubt' };
// every map is 15 by 11 and looks the same from both sides, turned half round. own: who holds a flag at the start
const turned = top => { const back = top.slice(0, 5).map(r => [...r].reverse().join('')).reverse(); return [...top, ...back]; };
const MAPS = {
  velden: { name: 'The Bridge at Velden', text: 'Open fields, a shallow stream and one bridge. Anyone can cross anywhere, but the bridge is quicker.', rows: turned(['..W....R...WW..', '.......R.......', '.CC....R....HH.', '.CC.W..R..WHHH.', '.......RV...H..', 'SSSSSS.B.SSSSSS']), goals: [{ x: 7, y: 5, v: 2, name: 'The bridge', own: -1 }, { x: 12, y: 3, v: 1, name: 'North hill', own: 1 }, { x: 2, y: 7, v: 1, name: 'South hill', own: 0 }] },
  orlau: { lane: 1.6, name: 'The Gorge at Orlau', text: 'A deep river nobody can swim. One bridge, slow fords beside it and on both flanks, and a swamp path for rugged troops. Cliffs split the field.', river: [[-3, 2.500], [-1, 2.850], [1, 3], [2.300, 3], [3.050, 3.250], [3.350, 3.900], [4.050, 4.150], [4.800, 4.200], [5.300, 4.700], [6, 4.980], [7, 5]], rows: turned(['.......R.......', '..W....R.......', '.....T.R..CC...', 'DFFDTT.R.HHK...', '...DMD.R.W.KK..', '.E.MMDFBFDMM.E.']), goals: [{ x: 7, y: 5, v: 2, name: 'The bridge', own: -1 }, { x: 13, y: 5, v: 1, name: 'North redoubt', own: 1 }, { x: 1, y: 5, v: 1, name: 'South redoubt', own: 0 }] } };
const MAP = { w: 15, h: 11 }, W = MAP.w, H = MAP.h; let T0 = '';
// the map in play. MAP stays the same object, so everybody who holds it sees the change
function use(id) { const m = MAPS[id] ? id : 'velden'; if (MAP.id === m) return MAP; for (const k in MAP) if (k !== 'w' && k !== 'h') delete MAP[k]; Object.assign(MAP, MAPS[m], { id: m }); T0 = MAP.rows.join(''); return MAP; }
use('velden'); const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H, land = (x, y) => T0[y * W + x];
// who may stand where: D and K nobody, V foot, E foot and guns, M and T only rugged troops
const allows = (t, c) => c === 'D' || c === 'K' ? false : c === 'V' ? !!t.foot : c === 'E' ? !t.horse : c === 'M' || c === 'T' ? !!t.has.rugged : true;

function newGame(armies, nations, map = MAP.id) { use(map); // armies: [[type, ...], [type, ...]]; side 0 stands at the bottom
  const g = { map: MAP.id, turn: 1, units: [], front: new Int16Array(W * H).fill(-1), back: new Int16Array(W * H).fill(-1), town: {}, own: MAP.goals.map(q => q.own), score: [0, 0], nations, worth: [0, 0], over: null };
  armies.forEach((list, side) => { const sort = list.slice().sort((a, b) => rank(a) - rank(b)); sort.forEach((k, i) => { const t = TYPES[k]; g.worth[side] += t.cost; const u = { id: g.units.length, side, k, x: -1, y: -1, f: side ? 2 : 0, form: firstForm(t), hp: t.hp, coh: t.coh, back: false, foe: -1, mv: 0, sh: 0, moved: false, hold: false, supp: false, used: false, stood: false, dead: false }; g.units.push(u); }); place(g, side); });
  return g;
}
const rank = k => ({ inf: 0, mil: 0, light: 1, gun: 2, cav: 3, heavy: 3 })[TYPES[k].cls];
function place(g, side) { // a sensible first line-up: foot in the middle, guns behind the centre, horse on the wings
  const y0 = side ? 1 : H - 2, y1 = side ? 0 : H - 1, us = g.units.filter(u => u.side === side), put = (u, xs, ys) => { for (const y of ys) for (const x of xs) if (g.front[y * W + x] < 0 && allows(typeOf(u), land(x, y))) { g.front[y * W + x] = u.id; u.x = x; u.y = y; return true; } return false; };
  const mid = [...Array(W).keys()].sort((a, b) => Math.abs(a - 7) - Math.abs(b - 7) || a - b), wing = mid.slice().reverse();
  for (const u of us) { const t = typeOf(u); put(u, t.horse ? wing.filter(x => x > 0 && x < W - 1).concat(0, W - 1) : mid, t.gun ? [y1, y0] : [y0, y1]); }
}
const typeOf = u => TYPES[u.k];
const clone = g => ({ ...g, units: g.units.map(u => ({ ...u })), front: g.front.slice(), back: g.back.slice(), town: { ...g.town }, own: g.own.slice(), score: g.score.slice() });
const at = (g, x, y) => on(x, y) && g.front[y * W + x] >= 0 ? g.units[g.front[y * W + x]] : null, behind = (g, u) => { const b = g.back[u.y * W + u.x]; return b >= 0 ? g.units[b] : null; };
const townHp = (g, x, y) => land(x, y) !== 'V' ? 0 : g.town[y * W + x] == null ? 3 : g.town[y * W + x];
const cover = (g, x, y) => { const c = land(x, y); return c === 'W' || c === 'C' ? 1 : c === 'T' || c === 'E' ? 2 : c === 'F' ? -1 : c === 'V' ? townHp(g, x, y) > 0 ? 2 : 1 : 0; };
const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// ---------- shooting ----------
const rangeTo = (u, x, y) => { const t = typeOf(u), F = FORMS[u.form]; return t.range + (t.has.rifle ? 1 : 0) + (F.far || 0) + (t.range && land(u.x, u.y) === 'H' && land(x, y) !== 'H' ? 1 : 0); };
function inArc(u, x, y) { const [fx, fy] = DIR[u.f], dx = x - u.x, dy = y - u.y, a = dx * fx + dy * fy, b = Math.abs(dx * fy - dy * fx), k = FORMS[u.form].arc; return k === 'all' ? true : k === 'wide' ? a > 0 && b <= a : k === 'half' ? a >= 0 && (a > 0 || b > 0) : k === 'thin' ? a > 0 && b === 0 : k === 'slim' ? a > 0 && b * 2 <= a : false; }
function clear(g, u, x, y) { const n = Math.max(Math.abs(x - u.x), Math.abs(y - u.y)); if (n < 2 || land(u.x, u.y) === 'H') return true; for (let i = 1; i < n; i++) { const X = Math.round(u.x + (x - u.x) * i / n), Y = Math.round(u.y + (y - u.y) * i / n), c = land(X, Y); if ('WCVHTK'.includes(c)) return false; const f = g.front[Y * W + X]; if (f >= 0 && !(typeOf(u).gun && g.units[f].side === u.side)) return false; } return true; }
const canShootAt = (g, u, x, y) => { if (u.back || u.foe >= 0 || u.dead) return false; const d = Math.max(Math.abs(x - u.x), Math.abs(y - u.y)); return d > 0 && d <= rangeTo(u, x, y) && inArc(u, x, y) && clear(g, u, x, y); };
// which side of the target is hit: 0 front, 1 side, 2 rear
function flank(t, x, y) { if (t.form === 'square') return 0; const [fx, fy] = DIR[t.f], a = (x - t.x) * fx + (y - t.y) * fy, b = Math.abs((x - t.x) * fy - (y - t.y) * fx); return a > 0 && a >= b ? 0 : a < 0 && -a > b ? 2 : 1; }
function shotDamage(g, u, t, hold) { const T = typeOf(u), F = FORMS[u.form], G = FORMS[t.form]; let d = (hold ? Math.min(1, F.shot) : F.shot) + (T.has.aim ? 1 : 0) + (T.has.steady && !u.moved ? 1 : 0) + (T.has.canister && dist(u, t) === 1 ? 2 : 0) + flank(t, u.x, u.y) + (t.form === 'open' && t.coh < typeOf(t).coh ? 0 : G.take); const c = cover(g, t.x, t.y); d -= c; return Math.max(c > 1 ? 0 : 1, d); }
// ---------- charging ----------
function chargeTiles(u) { const t = typeOf(u), diag = u.form === 'ech' || u.form === 'open' && t.has.skirm; return diag ? 1 : 0; }
function canCharge(g, u, t) { if (u.back || u.foe >= 0 || u.dead || t.dead || t.back || typeOf(u).gun || u.form === 'march' || u.form === 'square' || t.foe >= 0 && t.foe === u.id) return false; const T = typeOf(u), [fx, fy] = DIR[u.f], dx = t.x - u.x, dy = t.y - u.y, a = dx * fx + dy * fy, b = Math.abs(dx * fy - dy * fx); if (!allows(T, land(t.x, t.y))) return false; if (a === 1 && (b === 0 || b === 1 && chargeTiles(u))) return true; if (T.horse && a === 2 && b === 0) { const X = u.x + fx, Y = u.y + fy; return at(g, X, Y) === null && !'WSVDFKMTE'.includes(land(X, Y)); } return false; }
function chargeDamage(g, u, t) { const T = typeOf(u), V = typeOf(t); if (T.horse && t.form === 'square') return 0; const d = 1 + FORMS[u.form].push + (T.has.shock ? 2 : 0) + (T.has.rush && !u.used ? 2 : 0) + flank(t, u.x, u.y) + FORMS[t.form].hit - (V.has.melee ? 1 : 0) - cover(g, t.x, t.y) - (land(t.x, t.y) === 'H' && land(u.x, u.y) !== 'H' ? 1 : 0); return Math.max(1, d); }
const meleeDamage = (g, u) => { const t = g.units[u.foe], b = behind(g, u); return 1 + (typeOf(u).has.melee ? 1 : 0) + (b ? 1 : 0) + (typeOf(u).horse && (t.form === 'open' || typeOf(t).gun) ? 1 : 0); };

// ---------- moving ----------
function speedOf(u) { const t = typeOf(u), m = FORMS[u.form].move; return t.horse ? t.speed : m; }
const near = (g, x, y, side) => { for (const [a, b] of ALL8) { const t = at(g, x + a, y + b); if (t && t.side !== side) return true; } return false; };
const nextTo = (g, x, y, side) => { for (const [a, b] of DIR) { const t = at(g, x + a, y + b); if (t && t.side !== side) return true; } return false; };
const mayEnter = (g, u, x, y) => on(x, y) && allows(typeOf(u), land(x, y));
const stops = (u, x, y) => { const c = land(x, y); return c === 'M' || c === 'T' || (c === 'W' || c === 'S' || c === 'F') && !typeOf(u).has.rugged; };
// every tile a regiment can reach with one order: Map tile -> path
function reach(g, u) {
  const out = new Map(), n = speedOf(u); if (u.dead || !n) return out; const F = FORMS[u.form], T = typeOf(u);
  if (u.foe >= 0) { for (const [a, b] of DIR) { const x = u.x + a, y = u.y + b; if (mayEnter(g, u, x, y) && g.front[y * W + x] < 0 && !nextTo(g, x, y, u.side)) out.set(y * W + x, [[x, y]]); } return out; }
  const dirs = F.diag || u.form === 'open' && T.has.skirm ? ALL8 : DIR, road = F.road && 'RB'.includes(land(u.x, u.y)); let edge = [[u.x, u.y, [], road]]; const seen = new Map([[u.y * W + u.x, road ? 1 : 0]]);
  for (let s = 1; s <= n + (road ? 1 : 0); s++) { const next = []; for (const [x, y, p, r] of edge) for (const [a, b] of dirs) { const X = x + a, Y = y + b, k = Y * W + X; if (!mayEnter(g, u, X, Y)) continue; const r2 = r && 'RB'.includes(land(X, Y)); if (s > n && !r2) continue; const f = g.front[k]; if (f >= 0 && (g.units[f].side !== u.side || g.back[k] >= 0 && f !== u.id && g.back[k] !== u.id)) continue; const was = seen.get(k); if (was != null && (was >= (r2 ? 1 : 0))) continue; seen.set(k, r2 ? 1 : 0); const q = [...p, [X, Y]]; if (!(X === u.x && Y === u.y)) out.set(k, q); if (!stops(u, X, Y)) next.push([X, Y, q, r2]); } edge = next; }
  return out;
}
function lift(g, u) { const k = u.y * W + u.x; if (g.back[k] === u.id) g.back[k] = -1; else if (g.front[k] === u.id) { g.front[k] = g.back[k]; g.back[k] = -1; if (g.front[k] >= 0) g.units[g.front[k]].back = false; } }
function drop(g, u, x, y) { const k = y * W + x; u.x = x; u.y = y; if (g.front[k] >= 0) { g.back[k] = u.id; u.back = true; } else { g.front[k] = u.id; u.back = false; } }
function unlock(g, u) { for (const o of g.units) if (o.foe === u.id) o.foe = -1; u.foe = -1; }
const free = (g, u, x, y) => { const k = y * W + x, f = g.front[k]; return f < 0 || g.units[f].side === u.side && g.back[k] < 0; };

// can this order be given? (one maneuver and one fire order a turn; cumbersome: one or the other)
const most = (t, fire) => t.has[fire ? 'load' : 'quick'] ? 2 : 1; // orders a regiment can take in one turn
const canMan = u => !u.dead && u.mv < most(typeOf(u)) && !(typeOf(u).has.cumber && u.sh);
const canFire = u => !u.dead && !u.back && u.sh < most(typeOf(u), 1) && !(typeOf(u).has.cumber && u.mv);
const costOf = (g, o) => o.k === 'charge' && o.us.length === 1 && (u => typeOf(u).has.elan && !u.used && o.free)(g.units[o.us[0]]) ? 0 : 1;
// neighbouring regiments that can share one order: same arm, same formation, joined up
function brigade(g, u, most = NATIONS[typeOf(u).n].brigade, ok = canMan) { const c = typeOf(u).cls, l = [u]; if (u.back) return l; for (let i = 0; i < l.length && l.length < most; i++) for (const [a, b] of ALL8) { const t = at(g, l[i].x + a, l[i].y + b); if (t && t.side === u.side && typeOf(t).cls === c && t.form === u.form && t.foe < 0 && ok(t) && !l.includes(t) && l.length < most) l.push(t); } return l; }

// ---------- one turn ----------
// plans: [orders of side 0, orders of side 1]. log collects what happened, for the picture; leave it out to only get the result.
// Orders: { k: 'move', us, path (of the first), f } { k: 'form', us, form, f } { k: 'swap', us } { k: 'fire', us, t, x, y } { k: 'charge', us, ts } { k: 'hold', us }
function resolve(g, plans, log) {
  const say = log ? e => log.push(e) : () => {}, say1 = (e, u) => { if (log) log.push({ e, u: u.id, x: u.x, y: u.y, f: u.f, form: u.form, hp: u.hp, coh: u.coh, back: u.back }); };
  for (const u of g.units) { u.mv = u.sh = 0; u.moved = u.hold = u.supp = false; }
  const kill = u => { u.dead = true; u.hp = 0; unlock(g, u); lift(g, u); say1('die', u); const f = at(g, u.x, u.y); if (f) say1('up', f); };
  const hurt = (u, d) => { if (u.dead || d <= 0) return; const c = Math.min(u.coh, d); u.coh -= c; u.hp -= d - c; if (u.coh === 0 && u.hp > 0 && typeOf(u).has.stubborn && !u.stood) { u.stood = true; u.coh = 2; say1('stand', u); } say({ e: 'hurt', u: u.id, d, hp: Math.max(0, u.hp), coh: u.coh }); if (u.hp <= 0) kill(u); };
  const shoot = (u, t, hold) => { const d = shotDamage(g, u, t, hold), gun = typeOf(u).gun; say({ e: 'shot', u: u.id, t: t.id, x: t.x, y: t.y, d, gun, hold }); return () => { if (gun) { t.supp = true; t.hold = false; const k = t.y * W + t.x; if (land(t.x, t.y) === 'V') { const h = townHp(g, t.x, t.y); if (h > 0) { g.town[k] = h - 1; say({ e: 'town', x: t.x, y: t.y, hp: h - 1 }); } } } hurt(t, d); }; };
  const watch = u => { for (const o of g.units) if (o.hold && !o.dead && o.side !== u.side && !u.dead && canShootAt(g, o, u.x, u.y)) { o.hold = false; shoot(o, u, true)(); } }; // regiments holding fire shoot at what comes into view
  const lock = (a, b) => { a.foe = b.id; if (b.foe < 0) b.foe = a.id; };
  const n = Math.max(plans[0].length, plans[1].length);
  for (let i = 0; i < n; i++) {
    const os = [plans[0][i], plans[1][i]]; say({ e: 'step', i });
    // maneuvers first
    const movers = [];
    for (const s of [0, 1]) { const o = os[s]; if (!o) continue;
      if (o.k === 'move') { const [dx0, dy0] = [g.units[o.us[0]].x, g.units[o.us[0]].y], rel = o.from ? o.path.map(([x, y], j) => [x - (j ? o.path[j - 1][0] : o.from[0]), y - (j ? o.path[j - 1][1] : o.from[1])]) : []; const l = o.us.map(id => g.units[id]).filter(u => canMan(u)); const [vx, vy] = rel[0] || [0, 0]; l.sort((a, b) => (b.x * vx + b.y * vy) - (a.x * vx + a.y * vy)); for (const u of l) { u.mv++; if (u.foe >= 0) { const foe = g.units[u.foe], [x, y] = [u.x + vx, u.y + vy]; if (!rel.length || !mayEnter(g, u, x, y) || g.front[y * W + x] >= 0 || nextTo(g, x, y, u.side)) { say1('stuck', u); continue; } unlock(g, u); lift(g, u); drop(g, u, x, y); u.moved = true; say1('retreat', u); hurt(u, typeOf(foe).horse && !typeOf(u).horse ? u.coh + 2 : u.coh + 1); continue; } movers.push({ u, rel, f: o.f, p: [[u.x, u.y]], i: 0, on: speedOf(u) > 0 && rel.length > 0 && !u.back | 0 || speedOf(u) > 0 && rel.length > 0 }); } }
      else if (o.k === 'form') for (const id of o.us) { const u = g.units[id]; if (!canMan(u) || u.foe >= 0) { if (!u.dead) say1('stuck', u); continue; } u.mv++; if (o.form && formsOf(typeOf(u)).includes(o.form)) u.form = o.form; if (o.f != null) u.f = o.f; u.hold = false; say1('form', u); }
      else if (o.k === 'swap') { const u = g.units[o.us[0]]; if (u.dead || !canMan(u)) continue; const k = u.y * W + u.x, a = g.units[g.front[k]], b = g.back[k] >= 0 ? g.units[g.back[k]] : null; if (!b) { say1('stuck', u); continue; } u.mv++; g.front[k] = b.id; g.back[k] = a.id; b.back = false; a.back = true; b.f = a.f; if (a.foe >= 0) { b.foe = a.foe; for (const q of g.units) if (q.foe === a.id) q.foe = b.id; a.foe = -1; } say1('swap', b); say1('swap', a); } }
    for (let s = 0; s < 3 && movers.some(m => m.on); s++) {
      const go = movers.filter(m => m.on && m.i < m.rel.length && !m.u.dead); for (const m of go) m.to = [m.u.x + m.rel[m.i][0], m.u.y + m.rel[m.i][1]];
      for (const a of go) for (const b of go) if (a.u.side < b.u.side && a.to[0] === b.to[0] && a.to[1] === b.to[1]) { a.clash = b; b.clash = a; }
      for (const m of go) { const u = m.u; if (u.dead) { m.on = false; continue; } if (m.clash) { m.on = false; if (u.side === 0 && !m.clash.u.dead) { const o = m.clash.u, a = 1 + (typeOf(u).horse ? 1 : 0), b = 1 + (typeOf(o).horse ? 1 : 0); say({ e: 'clash', u: u.id, t: o.id, x: m.to[0], y: m.to[1] }); hurt(o, a); hurt(u, b); } continue; }
        const [x, y] = m.to; if (!mayEnter(g, u, x, y) || !free(g, u, x, y)) { m.on = false; m.stop = true; continue; } const last = m.i === m.rel.length - 1 || stops(u, x, y); if (g.front[y * W + x] >= 0 && last && g.back[y * W + x] >= 0) { m.on = false; continue; }
        lift(g, u); const k = y * W + x; if (g.front[k] >= 0 && !last) { // passing through friends: only if the way beyond is open
          const nx = x + m.rel[m.i + 1][0], ny = y + m.rel[m.i + 1][1]; if (!mayEnter(g, u, nx, ny) || g.front[ny * W + nx] >= 0) { drop(g, u, x, y); m.p.push([x, y]); m.on = false; u.moved = true; continue; } u.x = x; u.y = y; g.back[k] = u.id; u.back = true; m.p.push([x, y]); m.i++; u.moved = true; continue; }
        drop(g, u, x, y); u.moved = true; m.p.push([x, y]); m.i++; if (last) m.on = false; if (!u.back) watch(u); if (u.dead) m.on = false; }
    }
    for (const { u, f, p, stop } of movers) { if (u.dead) { say({ e: 'move', u: u.id, p, f: u.f, dead: true }); continue; } if (f != null) u.f = f; u.hold = false; say({ e: 'move', u: u.id, p, f: u.f, back: u.back, stop }); if (p.length > 1 && u.coh === 0) { hurt(u, 1); } }
    // then fire, both sides at once
    const hits = [], shocks = [];
    for (const s of [0, 1]) { const o = os[s]; if (!o || !['fire', 'charge', 'hold'].includes(o.k)) continue;
      o.us.forEach((id, j) => { const u = g.units[id]; if (u.dead) return; if (!canFire(u)) { say1('stuck', u); return; }
        if (o.k === 'hold') { u.sh++; if (u.foe < 0 && FORMS[u.form].shot) { u.hold = true; say1('hold', u); } return; }
        if (o.k === 'fire') { u.sh++; let t = g.units[o.t]; if (!t || t.dead || t.back || !canShootAt(g, u, t.x, t.y)) t = at(g, o.x, o.y); if (!t || t.side === u.side || t.foe >= 0 || !canShootAt(g, u, t.x, t.y)) { say1('stuck', u); return; } hits.push(shoot(u, t)); return; }
        const t = g.units[o.ts[j]]; u.sh++; if (!t || !canCharge(g, u, t)) { say1('stuck', u); return; } shocks.push([u, t]); }); }
    for (const h of hits) h();
    const blows = [];
    for (const [u, t] of shocks) { if (u.dead || t.dead || t.back) continue; if (t.hold && canShootAt(g, t, u.x, u.y)) { t.hold = false; shoot(t, u, true)(); if (u.dead) continue; } const d = chargeDamage(g, u, t); blows.push([u, t, d]); }
    for (const [u, t, d] of blows) { if (u.dead) continue; const ox = u.x, oy = u.y; if (dist(u, t) === 2) { const [fx, fy] = DIR[u.f]; if (at(g, u.x + fx, u.y + fy)) { say1('stuck', u); continue; } lift(g, u); drop(g, u, u.x + fx, u.y + fy); } u.used = true; u.moved = true; say({ e: 'charge', u: u.id, t: t.id, p: [[ox, oy], [u.x, u.y]], x: t.x, y: t.y, d }); if (t.dead) continue; hurt(t, d); if (d === 0) { hurt(u, 2); continue; } if (!t.dead && !t.back && !u.dead) lock(u, t); }
  }
  // regiments still holding fire shoot at the nearest enemy in view
  say({ e: 'step', i: -1 }); const late = []; for (const u of g.units) if (u.hold && !u.dead) { let b = null; for (const t of g.units) if (!t.dead && !t.back && t.side !== u.side && t.foe < 0 && canShootAt(g, u, t.x, t.y) && (!b || dist(u, t) < dist(u, b))) b = t; if (b) { u.hold = false; late.push(shoot(u, b, true)); } } for (const h of late) h();
  // melee, all at once; a side whose cohesion is gone falls back
  say({ e: 'step', i: -2 }); const mel = []; for (const u of g.units) if (!u.dead && u.foe >= 0) { const t = g.units[u.foe]; if (t.dead || t.back || dist(u, t) > 1) { u.foe = -1; continue; } mel.push([u, t, meleeDamage(g, u)]); } for (const [u, t, d] of mel) say({ e: 'melee', u: u.id, t: t.id, d }); for (const [, t, d] of mel) hurt(t, d);
  for (const [u] of mel) { if (u.dead || u.foe < 0) continue; const t = g.units[u.foe]; if (u.coh > 0 || t.dead || t.coh === 0 && (t.hp < u.hp || t.hp === u.hp)) continue; let go = null, best = -1; for (const [a, b] of DIR) { const x = u.x + a, y = u.y + b; if (!mayEnter(g, u, x, y) || !free(g, u, x, y)) continue; const q = (x - t.x) ** 2 + (y - t.y) ** 2; if (q > best && q > 1) { best = q; go = [x, y]; } } unlock(g, u); if (go) { lift(g, u); drop(g, u, ...go); say1('retreat', u); hurt(u, typeOf(t).horse ? 2 : 1); } else { hurt(u, 2); } }
  // breakable troops melt, everyone else rallies
  say({ e: 'step', i: -3 }); for (const u of g.units) { if (u.dead) continue; const T = typeOf(u); if (u.coh === 0 && T.has.breaks) { hurt(u, 1); if (u.dead) continue; } const was = u.coh; if (u.foe < 0 && !(u.back ? at(g, u.x, u.y).foe >= 0 : near(g, u.x, u.y, u.side))) u.coh = Math.min(T.coh, u.coh + (u.supp ? 1 : T.has.disorg ? Math.ceil(T.coh / 2) : T.coh)); if (u.coh !== was) say1('rally', u); }
  MAP.goals.forEach((q, i) => { const t = at(g, q.x, q.y); if (t && !typeOf(t).gun) { if (g.own[i] !== t.side) say({ e: 'take', i, side: t.side }); g.own[i] = t.side; } if (g.own[i] >= 0) g.score[g.own[i]] += q.v; });
  const lost = [0, 1].map(s => lossOf(g, s)); g.turn++; if (lost[0] >= BREAK || lost[1] >= BREAK) g.over = { win: lost[0] >= BREAK && lost[1] >= BREAK ? lost[0] < lost[1] ? 0 : lost[1] < lost[0] ? 1 : -1 : lost[0] >= BREAK ? 1 : 0, why: 'break' }; else if (Math.max(...g.score) >= GOAL || g.turn > LAST) g.over = { win: g.score[0] > g.score[1] ? 0 : g.score[1] > g.score[0] ? 1 : lost[0] < lost[1] ? 0 : lost[1] < lost[0] ? 1 : -1, why: g.turn > LAST ? 'time' : 'ground' };
  for (const u of g.units) { u.mv = u.sh = 0; u.moved = u.hold = false; }
  return g;
}
function lossOf(g, s) { let v = 0; for (const u of g.units) if (u.side === s) { const t = typeOf(u); v += t.cost * (1 - Math.max(0, u.hp) / t.hp); } return v / (g.worth[s] || 1); }
// what the board looks like once your own orders are carried out and the enemy stands still: used while planning
function ahead(g, o) { for (const id of o.us) { const u = g.units[id]; if (u.dead) return; }
  if (o.k === 'move') { const [bx, by] = o.from; const rel = o.path.map(([x, y]) => [x - bx, y - by]), l = o.us.map(id => g.units[id]), [vx, vy] = rel[0]; l.sort((a, b) => (b.x * vx + b.y * vy) - (a.x * vx + a.y * vy)); for (const u of l) { u.mv++; let to = null, X = u.x, Y = u.y; for (const [a, b] of rel) { const x = X + a, y = Y + b, k = y * W + x; if (!mayEnter(g, u, x, y) || g.front[k] >= 0 && g.units[g.front[k]].side !== u.side) break; if (free(g, u, x, y)) to = [x, y]; if (stops(u, x, y)) break; } if (to) { if (u.foe >= 0) unlock(g, u); lift(g, u); drop(g, u, ...to); u.moved = true; } u.f = o.f == null ? u.f : o.f; } }
  else if (o.k === 'form') for (const id of o.us) { const u = g.units[id]; u.mv++; if (o.form) u.form = o.form; if (o.f != null) u.f = o.f; }
  else if (o.k === 'swap') { const u = g.units[o.us[0]], k = u.y * W + u.x, a = g.units[g.front[k]], b = g.units[g.back[k]]; u.mv++; if (b) { g.front[k] = b.id; g.back[k] = a.id; b.back = false; a.back = true; b.f = a.f; if (a.foe >= 0) { b.foe = a.foe; for (const q of g.units) if (q.foe === a.id) q.foe = b.id; a.foe = -1; } } }
  else for (const id of o.us) g.units[id].sh++;
  return g; }
const RULES = { DIR, ALL8, CAP, GOAL, LAST, BREAK, NATIONS, TRAITS, TYPES, FORMS, LAND, MAP, MAPS, use, allows, W, H, newGame, place, typeOf, clone, at, behind, land, townHp, cover, dist, rangeTo, inArc, canShootAt, flank, shotDamage, canCharge, chargeDamage, meleeDamage, speedOf, reach, near, lift, drop, free, mayEnter, stops, most, canMan, canFire, costOf, brigade, formsOf, firstForm, resolve, lossOf, ahead, on };
if (typeof module !== 'undefined') module.exports = RULES;
