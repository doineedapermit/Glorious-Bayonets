import os
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
STAFF=r'''
// ---------- commanding like a general ----------
// g.staff: orders are wishes that last until they are changed: u.q = { k: 'go', x, y } take that ground and hold it, { k: 'hit', t } attack them, { k: 'aid', t } stand by them, nothing = hold where you are.
// The colonels do the rest in three steps a turn, each looking at the field as it is at that moment.
const COURIERS = 6;
const wish = (g, u) => { const q = u.q; if (!q) return null; if (q.k === 'go') return q; const t = g.units[q.t]; return t && !t.dead && !t.left && t.x >= 0 && !(q.k === 'aid' && (t.run || t.done)) ? q : null; };
// the way for u until ok(x, y) holds, or as near to X, Y as it can get
function way(g, u, X, Y, ok) { const best = new Float32Array(W * H).fill(1e9), from = new Int16Array(W * H).fill(-1), k0 = u.y * W + u.x, open = [[0, k0]], foes = g.units.filter(t => !t.dead && t.side !== u.side && t.x >= 0 && !t.run); best[k0] = 0; let end = k0, near_ = Math.max(Math.abs(u.x - X), Math.abs(u.y - Y)) + .01;
  while (open.length) { let i = 0; for (let j = 1; j < open.length; j++) if (open[j][0] < open[i][0]) i = j; const [c, k] = open[i]; open[i] = open[open.length - 1]; open.pop(); if (c > best[k]) continue; const x = k % W, y = k / W | 0, free_ = k === k0 || room(g, u, x, y), d = Math.max(Math.abs(x - X), Math.abs(y - Y)) + .1 * (Math.abs(x - X) + Math.abs(y - Y)); if (free_ && ok(x, y)) { end = k; break; } if (free_ && d < near_) { near_ = d; end = k; }
    for (const [a, b] of ALL8) { const p = x + a, r = y + b; if (!on(p, r) || !mayEnter(g, u, p, r) || who(g, p, r, 1 - u.side) || a && b && pinched(g, u, x, y, p, r)) continue; let v = c + (a && b ? 1.45 : 1) + (stops(u, p, r) ? 2 : 0) + (who(g, p, r, u.side) ? 1.2 : 0); for (const t of foes) if (Math.max(Math.abs(t.x - p), Math.abs(t.y - r)) <= 1) v += .8; const q = r * W + p; if (v < best[q] - 1e-4) { best[q] = v; from[q] = k; open.push([v, q]); } } }
  const l = []; for (let k = end; k !== k0 && k >= 0; k = from[k]) l.push([k % W, k / W | 0]); return l.reverse(); }
const looks = (u, x, y) => { const dx = x - u.x, dy = y - u.y; return dx || dy ? (Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8 : u.f; };
// would he charge? Not into certain ruin
function dares(g, u, t) { if (!canCharge(g, u, t)) return 0; const d = chargeDamage(g, u, t); if (d <= 0) return 0; const T = typeOf(u), V = typeOf(t), n = nerve(g, u, t, d); if (n < 0) return 0; if (n > 0 || t.run || d >= t.coh + t.hp) return 3 + d; const b = behind(g, u), my = u.coh + u.hp + (b ? 3 : 0) + (T.has.melee ? 2 : 0), his = t.coh + t.hp - d + (behind(g, t) ? 3 : 0) + (V.has.melee ? 2 : 0) + cover(g, t.x, t.y) * 2; return V.gun || my >= his ? 1 + d + (V.gun ? 2 : 0) : 0; }
function colonel(g, u, c) {
  const T = typeOf(u), q = wish(g, u), one = o => ({ ...o, us: [u.id] }), foes = g.units.filter(t => !t.dead && t.side !== u.side && t.x >= 0 && !t.back); if (u.q && !q) u.q = null;
  // two on a tile: the fresh one steps to the front by itself
  if (!u.back) { const b = behind(g, u); if (b && !c.swap && !b.run && u.coh <= 1 && b.coh + b.hp > u.coh + u.hp + 2) { c.swap = 1; return one({ k: 'swap' }); } }
  if (u.foe >= 0 || u.bog && !FORMS[u.form].shot) return null; if (u.back && (!q || q.k === 'aid' && g.units[q.t].x === u.x && g.units[q.t].y === u.y)) return null;
  let near1 = null, nd = 99; for (const t of foes) { const d = dist(u, t) + (t.run ? 3 : 0); if (d < nd) { nd = d; near1 = t; } }
  const aim = q && q.k === 'hit' ? g.units[q.t] : null, forms = formsOf(T), form = (f, face) => f !== u.form || face != null && face !== u.f ? one({ k: 'form', form: f === u.form ? null : f, f: face == null ? u.f : face }) : null;
  // horse in reach: square, unless the line is steady enough to stand
  if (T.foot && !u.back && !u.bog && forms.includes('square')) { const h = foes.filter(t => typeOf(t).horse && !t.run && t.foe < 0 && t.tire < TIRED && dist(t, u) <= 3), foot = foes.some(t => !typeOf(t).horse && !t.run && dist(t, u) <= (typeOf(t).gun ? 3 : 1)); if (h.length && !foot && !'VEF'.includes(land(u.x, u.y))) { const o = u.form !== 'square' && !h.every(t => firm(g, t, u) || dist(t, u) === 3 && u.form === 'line') ? form('square') : null; if (o) return o; if (u.form === 'square') return volley(); } }
  function volley() { if (c.vol || u.back || !FORMS[u.form].shot) return null; let b = null; for (const t of foes) if (t.foe < 0 && canShootAt(g, u, t.x, t.y)) { const d = shotDamage(g, u, t), v = Math.min(d, t.coh + t.hp) + (t === aim ? 2.5 : 0) + (d >= t.coh && t.coh > 0 ? 1.2 : 0) + (typeOf(t).gun ? .6 : 0) - (t.run ? 1.5 : 0) - dist(u, t) * .05; if (d > 0 && (!b || v > b.v)) b = { v, t }; } if (!b) return null; c.vol = 1; return one({ k: 'fire', t: b.t.id, x: b.t.x, y: b.t.y }); }
  function storm(l) { if (c.hit || u.back) return null; let b = null; for (const t of l) { const v = dares(g, u, t); if (v > 0 && (!b || v > b.v)) b = { v, t }; } if (!b) return null; c.hit = 1; return one({ k: 'charge', ts: [b.t.id], free: !!T.has.elan && !u.used && u.form === 'col' }); }
  const march = (l, last) => { if (!l.length || u.bog) return null; const fit = T.gun ? 'limb' : T.horse ? 'cline' : nd > 2 || ['fr', 'ot'].includes(T.n) || !forms.includes('line') || typeOf(u).cls === 'light' ? (forms.includes('col') ? 'col' : u.form) : l.length > 2 ? 'col' : 'line'; if (forms.includes(fit) && u.form !== fit && (T.gun || l.length > 1 || u.form === 'square')) return form(fit); if (!FORMS[u.form].move) return forms.includes('col') ? form('col') : null; const m = mateOf(g, u), pace = Math.min(speedOf(u), m ? speedOf(m) : 9) / 2 + ('RB'.includes(land(u.x, u.y)) && FORMS[u.form].road ? .5 : 0); u.leg = Math.min(2, (u.leg || 0) + pace); const n = Math.min(l.length, Math.floor(u.leg + 1e-6)); c.go = 1; if (!n) return { wait: 1 }; u.leg -= n; let p = [u.x, u.y]; const rel = []; for (const s of l.slice(0, n)) { rel.push([s[0] - p[0], s[1] - p[1]]); p = s; } const to = l[n] || last || null; return one({ k: 'move', rel, f: to ? looks({ x: p[0], y: p[1], f: u.f }, ...to) : null, ...(m ? { pair: 1 } : {}) }); };
  const stand = () => { u.leg = 0; const dig = near1 && nd <= 5 ? looks(u, near1.x, near1.y) : u.f; if (T.gun) { const o = u.form === 'limb' ? form('mass', dig) : null; if (o) return o; const s = volley(); if (s) return s; return near1 && nd <= T.range + 1 && !c.turn && !foes.some(t => canShootAt(g, u, t.x, t.y)) && dig !== u.f ? (c.turn = 1, form(u.form, dig)) : null; }
    if (T.foot) { const s = volley(); if (s && u.form !== 'col') return s; if (s) c.vol = 0; const fit = T.cls === 'light' && forms.includes('open') ? 'open' : 'line'; if (forms.includes(fit) && u.form !== fit && !u.back) return form(fit, dig); if (near1 && nd <= 3 && !c.turn && !inArc(u, near1.x, near1.y)) { c.turn = 1; return form(u.form, dig); } return null; }
    const s = storm(foes.filter(t => dist(t, u) <= 2)); if (s) return s; return near1 && nd <= 4 && dig !== u.f && !c.turn ? (c.turn = 1, form(u.form, dig)) : null; };
  if (!q) return stand();
  if (q.k === 'hit') { const d = dist(u, aim);
    if (T.gun) { const r = rangeTo(u, aim.x, aim.y); if (u.form !== 'limb' && canShootAt(g, u, aim.x, aim.y)) return volley(); if (d <= r && clear(g, u, aim.x, aim.y)) { const o = form(u.form === 'limb' ? 'mass' : u.form, looks(u, aim.x, aim.y)); if (o) return o; } if (u.form !== 'limb' && foes.some(t => canShootAt(g, u, t.x, t.y)) && d <= r + 1) return volley(); return march(way(g, u, aim.x, aim.y, (x, y) => Math.max(Math.abs(x - aim.x), Math.abs(y - aim.y)) <= Math.max(1, Math.min(T.range - 1, 3))), [aim.x, aim.y]); }
    if (T.foot) { if (canCharge(g, u, aim) && (c.vol || u.form === 'col' || aim.run || typeOf(aim).gun)) { const s = storm([aim]); if (s) return s; } const s = u.form === 'col' && d === 1 && forms.includes('line') && !dares(g, u, aim) ? form('line', looks(u, aim.x, aim.y)) : volley(); if (s) return s; if (d <= T.range + (T.has.rifle ? 1 : 0)) { if (!inArc(u, aim.x, aim.y)) return form(u.form, looks(u, aim.x, aim.y)); return storm([aim]) || (d <= 1 ? null : march(way(g, u, aim.x, aim.y, (x, y) => Math.max(Math.abs(x - aim.x), Math.abs(y - aim.y)) <= 1), [aim.x, aim.y])); } }
    else { const s = storm(d <= 2 ? [aim] : foes.filter(t => t.run || typeOf(t).gun)); if (s) return s; if (d <= 2 && !inArc(u, aim.x, aim.y)) return form(u.form, looks(u, aim.x, aim.y)); if (d <= 2) return null; }
    const r = T.horse ? 2 : 1; return march(way(g, u, aim.x, aim.y, (x, y) => Math.max(Math.abs(x - aim.x), Math.abs(y - aim.y)) <= r), [aim.x, aim.y]); }
  if (q.k === 'aid') { const t = g.units[q.t], l = way(g, u, t.x, t.y, (x, y) => x === t.x && y === t.y); return l.length ? march(l) : stand(); }
  if (u.x === q.x && u.y === q.y) { u.q = null; return stand(); }
  // on the march: whoever stands in the way is dealt with, the rest is left alone
  const e = who(g, q.x, q.y, 1 - u.side), l = way(g, u, q.x, q.y, (x, y) => x === q.x && y === q.y); const hot = foes.filter(t => dist(t, u) === 1 && !t.run && !typeOf(t).horse && inArc(u, t.x, t.y)); if (!T.gun && (e && dist(u, e) <= 2 || hot.length)) { const s = storm(e ? [e, ...hot] : hot) || (T.foot && u.form === 'col' && forms.includes('line') ? form('line') : volley()); if (s) return s; if (hot.length || e) return null; }
  if (!l.length) { if (!e) u.q = null; return stand(); } return march(l); }
function staff(g, i, T) { const l = []; for (const u of g.units) { if (u.dead || u.left || u.run || u.x < 0) continue; const c = T[u.id] || (T[u.id] = {}); u.mv = u.sh = 0; const o = colonel(g, u, c); if (!o || o.wait) continue; if (o.k !== 'move') u.leg = 0; if (o.k === 'move') c.gone = 1; l.push({ s: u.side, o }); }
  // whoever stands ready keeps his fire for those who come at him
  for (const u of g.units) if (!u.dead && !u.run && u.foe < 0 && !u.back && !typeOf(u).gun && FORMS[u.form].shot) u.hold = !(T[u.id] || {}).vol && !(T[u.id] || {}).go; return l; }

// ---------- one turn ----------'''
ed('sim.js',[
("\n// ---------- one turn ----------",STAFF),
("  const n = Math.max(plans[0].length, plans[1].length);\n  for (let i = 0; i < n; i++) {\n    const os = [plans[0][i], plans[1][i]]; say({ e: 'step', i });",
"  const colonels = {}; if (g.staff) for (const p of plans) for (const o of p) order(g, o, e => say(e));\n  const n = g.staff ? 3 : Math.max(plans[0].length, plans[1].length);\n  for (let i = 0; i < n; i++) {\n    say({ e: 'step', i }); const os = g.staff ? staff(g, i, colonels) : [0, 1].filter(s => plans[s][i]).map(s => ({ s, o: plans[s][i] }));"),
("    for (const s of [0, 1]) { const o = os[s]; if (!o) continue;\n","    for (const { s, o } of os) {\n"),
("    for (const s of [0, 1]) { const o = os[s]; if (!o || !['fire', 'charge', 'hold'].includes(o.k)) continue;","    for (const { o } of os) { if (!['fire', 'charge', 'hold'].includes(o.k)) continue;"),
("rel = o.from ? o.path","rel = o.rel ? o.rel : o.from ? o.path"),
("if (last) m.on = false; if (!u.back) watch(u);","if (last) m.on = false; if (!u.back && !g.staff) watch(u);"),
("(coin(i, s) ? 1 : -1)); while","(coin(i, s) ? 1 : -1) || a.u.id - b.u.id); while"),
("  // regiments still holding fire shoot","  if (g.staff) for (const u of g.units) { const c = colonels[u.id]; if (c && c.vol && !c.gone && !c.hit && !u.dead && !u.run && u.foe < 0 && FORMS[u.form].shot) u.hold = true; } // whoever does nothing else keeps up his fire\n  // regiments still holding fire shoot"),
("function ahead(g, o) { for (const id of o.us) { const u = g.units[id]; if (u.dead) return; }","""const order = (g, o, say) => { if (o.k === 'lead') { const u = g.units[o.us[0]]; if (canLead(g, u)) { const from = g.gen[u.side]; g.gen[u.side] = u.id; if (say) say({ e: 'lead', u: u.id, from }); } return g; } o.us.forEach((id, j) => { const u = g.units[id]; if (u.dead || u.left) return; u.leg = 0; u.q = o.k === 'go' ? { k: 'go', x: o.at[j][0], y: o.at[j][1] } : o.k === 'hit' || o.k === 'aid' ? { k: o.k, t: o.t } : null; }); return g; };
function ahead(g, o) { for (const id of o.us) { const u = g.units[id]; if (u.dead) return; } if (g.staff) return order(g, o);"""),
("RULES = { NERVE,","RULES = { order, wish, way, colonel, staff, COURIERS, NERVE,"),
("const capOf = (g, side) =>","const capOf = (g, side) => g.staff ? g.turn === 1 ? 40 : (MAP.cap ? 8 : COURIERS) - (genOf(g, side) ? 0 : 2) :"),
])
ed('duel.js',[
("function one(P, o) { if","function wishes(P, o) { if (!o || typeof o !== 'object' || !Array.isArray(o.us) || !o.us.length || o.us.length > 6 || new Set(o.us).size !== o.us.length) return null; const U = o.us.map(i => isInt(i, 0, P.units.length - 1) ? P.units[i] : null); if (U.some(u => !u || u.side !== 0 || u.dead || u.left || u.x < 0 || u.done)) return null; const us = o.us.slice(), t = isInt(o.t, 0, P.units.length - 1) ? P.units[o.t] : null;\n  if (o.k === 'lead') return S.canLead(P, U[0]) ? { k: 'lead', us: [us[0]] } : null; if (o.k === 'stay') return { k: 'stay', us }; if (o.k === 'hit') return t && t.side === 1 && !t.dead && !t.left ? { k: 'hit', us, t: t.id } : null; if (o.k === 'aid') return us.length === 1 && t && t.side === 0 && !t.dead && !t.left && t.id !== us[0] ? { k: 'aid', us, t: t.id } : null;\n  if (o.k === 'go') return Array.isArray(o.at) && o.at.length === us.length && o.at.every(q => Array.isArray(q) && isInt(q[0], 0, W - 1) && isInt(q[1], 0, H - 1)) ? { k: 'go', us, at: o.at.map(q => [q[0], q[1]]) } : null; return null; }\nfunction one(P, o) { if (P.staff) return wishes(P, o); if"),
("x: X(u.x), y: Y(u.y), f: back(u.f) }))","x: X(u.x), y: Y(u.y), f: back(u.f), ...(u.q && u.q.k === 'go' ? { q: { ...u.q, x: X(u.q.x), y: Y(u.q.y) } } : {}) }))"),
("if (o.f != null) q.f = back(o.f);","if (o.at) q.at = o.at.map(([x, y]) => [X(x), Y(y)]); if (o.f != null) q.f = back(o.f);"),
("+!!u.done,","+!!u.done, u.q, u.leg,"),
("[S.newGame,","[S.order, S.wish, S.way, S.colonel, S.staff, wishes, S.newGame,"),
("const muster = (a, b, map, sky) => S.newGame([a.l, b.l], [a.n, b.n], map, sky, [a.d, b.d]);","const muster = (a, b, map, sky, staff) => { const g = S.newGame([a.l, b.l], [a.n, b.n], map, sky, [a.d, b.d]); if (staff) g.staff = 1; return g; };"),
])
