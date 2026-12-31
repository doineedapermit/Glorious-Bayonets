import os
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:130]); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('sim.js').read()
def r1(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:130]); s=s.replace(a,b)
# --- reach
i=s.index("function reach(g, u, pair) {"); j=s.index("\n}\n",i)+3
s=s[:i]+'''function reach(g, u, pair) { const mate = pair ? mateOf(g, u) : null, out = new Map(), n = mate ? Math.min(speedOf(u), speedOf(mate)) : speedOf(u); if (u.dead || !n) return out;
  if (engaged(g, u)) { DIR.forEach(([a, b], f) => { if (mayLeave(g, u, f)) out.set((u.y + b) * W + u.x + a, [[u.x + a, u.y + b]]); }); return out; } // out of a melee: one tile, never through the enemy
  if (u.bog) return out; const F = FORMS[u.form], easy = nimble(u) && (!mate || nimble(mate)), road = !!F.road && (!mate || !!FORMS[mate.form].road) && 'RB'.includes(land(u.x, u.y)), most = n + (road ? 1 : 0), wave = Array.from({ length: most + 1 }, () => []), seen = new Set(); wave[0].push([u.x, u.y, [], road, 0]);
  for (let c = 0; c <= most; c++) for (const [x, y, p, r, odd] of wave[c]) { const key = (y * W + x) * 4 + (r ? 2 : 0) + odd; if (seen.has(key)) continue; seen.add(key); const home = x === u.x && y === u.y; if (!home && !out.has(y * W + x)) out.set(y * W + x, p); if (p.length && (who(g, x, y, 1 - u.side) || stops(u, x, y) || mate && stops(mate, x, y))) continue;
    for (const [a, b] of STEPS) { const X = x + a, Y = y + b, slant = a !== 0 && b !== 0; if (!mayEnter(g, u, X, Y) || slant && pinched(g, u, x, y, X, Y) || mate && !(X === u.x && Y === u.y) && (!mayEnter(g, mate, X, Y) || who(g, X, Y, u.side)) || who(g, X, Y, 1 - u.side) && !who(g, X, Y, u.side) || !room(g, u, X, Y)) continue;
      const r2 = r && 'RB'.includes(land(X, Y)), d = c + (slant ? stepCost(easy, odd, p.length ? 9 : n) : 1); if (d <= (r2 ? most : n)) wave[d].push([X, Y, [...p, [X, Y]], r2, slant ? odd ^ 1 : odd]); } }
  return out;
}
'''+s[j:]
r1("// ---------- moving ----------\n",'''// ---------- moving ----------
// A diagonal step is longer. Light order pays 1 for the first and 2 for the next, everyone else pays 2, but one single step is always possible
const STEPS = [...DIR, ...ALL8.filter(([a, b]) => a && b)];
const nimble = u => !!FORMS[u.form].diag || u.form === 'open' && !!typeOf(u).has.skirm;
const stepCost = (easy, odd, speed) => Math.min(easy && !odd ? 1 : 2, speed);
function pathCost(u, from, path) { let c = 0, odd = 0, [x, y] = from; path.forEach(([X, Y], i) => { if (X !== x && Y !== y) { c += stepCost(nimble(u), odd, i ? 9 : speedOf(u)); odd ^= 1; } else c++; x = X; y = Y; }); return c; }
// nobody squeezes past the corner of a cliff or a deep river, or between two enemies
const pinched = (g, u, x, y, X, Y) => 'DK'.includes(land(X, y)) || 'DK'.includes(land(x, Y)) || !!who(g, X, y, 1 - u.side) && !!who(g, x, Y, 1 - u.side);
// Turning on the march: up to a quarter is free. More than that costs a tile, except for horse and light troops. cost: what the way has taken
const swing = (u, cost, f) => { const d = (f - u.f + 8) % 8; return typeOf(u).horse || typeOf(u).cls === 'light' || Math.min(d, 8 - d) <= 2 || cost < speedOf(u) ? f : d <= 4 ? (u.f + 2) % 8 : (u.f + 6) % 8; };
''')
r1("c === 'F') && !typeOf(u).has.rugged; };","c === 'F') && !typeOf(u).has.rugged; };\nconst BOG = 2; // slow ground holds a regiment for the rest of this turn and all of the next one: no move, no charge, no new formation")
r1("return b && canMan(b) && speedOf(b) > 0 ? b : null; };","return b && canMan(b) && !b.bog && speedOf(b) > 0 ? b : null; };")
# --- units and per-turn state
r1("supp: false, used: false","supp: false, went: 0, bog: 0, used: false")
r1("  for (const u of g.units) { u.mv = u.sh = 0; u.moved = u.hold = u.supp = false; }","  for (const u of g.units) { u.mv = u.sh = u.went = 0; u.moved = u.supp = false; } for (const p of plans) for (const o of p) if (o.k === 'fire' || o.k === 'charge') for (const id of o.us) g.units[id].hold = false; // another fire order ends fire at will")
r1("  for (const u of g.units) { u.mv = u.sh = 0; u.moved = u.hold = false; }","  for (const u of g.units) { u.mv = u.sh = u.went = 0; u.moved = false; if (u.bog) u.bog--; if (u.foe >= 0 || u.back || !FORMS[u.form].shot) u.hold = false; }")
# --- resolve: move
r1("u.moved = true; say1('retreat', u);","u.moved = true; u.went++; say1('retreat', u);")
r1("rel, f: o.f, p: [[u.x, u.y]], i: 0, on: speedOf(u) > 0 && rel.length > 0 && !u.back | 0 || speedOf(u) > 0 && rel.length > 0 });","rel, f: o.f, p: [[u.x, u.y]], i: 0, on: speedOf(u) > 0 && rel.length > 0 && !u.bog });")
r1("|| b && (own || !mayEnter(g, b, x, y))) { m.on","|| b && (own || !mayEnter(g, b, x, y)) || x !== u.x && y !== u.y && pinched(g, u, u.x, u.y, x, y)) { m.on")
r1("down(); u.moved = true; m.p.push([x, y]); m.i++;","down(); u.moved = true; if (stops(u, x, y)) u.bog = BOG; if (b && stops(b, x, y)) b.bog = BOG; m.p.push([x, y]); m.i++;")
r1("for (const { u, mate, pb, f, p, stop } of movers) { const b = pb && mate;","for (const { u, mate, pb, f: want, p, stop } of movers) { const cost = pathCost(u, p[0], p.slice(1)), f = want == null ? null : swing(u, cost, want), b = pb && mate; u.went += cost; if (b) b.went += cost;")
r1("if (!canMan(u) || u.foe >= 0) {","if (!canMan(u) || u.foe >= 0 || u.bog && o.form) {")
r1("i + 1][1]; if (!mayEnter(g, u, nx, ny)","i + 1][1]; if (stops(u, x, y) || !mayEnter(g, u, nx, ny)") if s.count("i + 1][1]; if (!mayEnter(g, u, nx, ny)")==1 else None
# --- fire
r1("if (!t || t.dead || t.back || !canShootAt(g, u, t.x, t.y)) t = at(g, o.x, o.y);","if (!t || t.dead || t.back || !canShootAt(g, u, t.x, t.y)) t = inWay(g, u, t && !t.dead ? t : o) || at(g, o.x, o.y);")
r1("// ---------- charging ----------\n",'''// an enemy who steps in front of the target takes the shot
function inWay(g, u, t) { const n = Math.max(Math.abs(t.x - u.x), Math.abs(t.y - u.y)); for (let i = 1; i < n; i++) { const e = at(g, Math.round(u.x + (t.x - u.x) * i / n), Math.round(u.y + (t.y - u.y) * i / n)); if (e && e.side !== u.side && canShootAt(g, u, e.x, e.y)) return e; } return null; }
// aiming ahead: an enemy who is not in range or in view yet, but could be by the time the order is carried out
const canAim = (g, u, t) => !u.dead && !u.back && u.foe < 0 && !t.dead && !t.back && t.foe < 0 && typeOf(u).range > 0 && !!FORMS[u.form].shot && !canShootAt(g, u, t.x, t.y) && dist(u, t) <= rangeTo(u, t.x, t.y) + 3 && (t.x - u.x) * FACE[u.f][0] + (t.y - u.y) * FACE[u.f][1] >= 0;
// ---------- charging ----------
''')
r1("|| !room(g, u, t.x, t.y)) return false; const T = typeOf(u), [fx, fy] = FACE[u.f], dx = t.x - u.x","|| u.bog || !room(g, u, t.x, t.y)) return false; const T = typeOf(u), [fx, fy] = FACE[u.f], dx = t.x - u.x")
r1("const far = dist(u, t), corner = dx !== 0 && dy !== 0;","const far = dist(u, t), corner = dx !== 0 && dy !== 0; if (u.moved && far > tilesLeft(u) || far === 1 && corner && pinched(g, u, u.x, u.y, t.x, t.y)) return false;")
r1("function canCharge(","// a charge uses up movement: whoever has marched all the way has none left for it\nconst tilesLeft = u => speedOf(u) * most(typeOf(u)) - (u.went || 0);\nfunction canCharge(")
# --- ahead
r1("let to = null, X = u.x, Y = u.y; for (const [a, b] of rel) { const x = X + a, y = Y + b, k = y * W + x;","let to = null, X = u.x, Y = u.y, px = X, py = Y, n = 0; const out = engaged(g, u); for (const [a, b] of rel) { const x = X + a, y = Y + b; if (x !== px && y !== py && pinched(g, u, px, py, x, y)) break;")
r1("if (room(g, u, x, y)) to = [x, y]; if","n++; px = x; py = y; if (room(g, u, x, y)) to = [x, y, n]; if")
r1("lift(g, u); drop(g, u, ...to); if (m) drop(g, m, ...to); u.moved = true; } if (!engaged(g, u) && o.f != null) { u.f = o.f;","lift(g, u); drop(g, u, to[0], to[1]); if (m) drop(g, m, to[0], to[1]); u.moved = true; if (!out && stops(u, to[0], to[1])) u.bog = BOG; if (m && stops(m, to[0], to[1])) m.bog = BOG; } const cost = to ? pathCost(u, [X, Y], rel.slice(0, to[2]).map(([a, b]) => [X + a, Y + b])) : 0; u.went += cost; if (m) m.went += cost; u.hold = false; if (!engaged(g, u) && o.f != null) { u.f = swing(u, cost, o.f);")
r1("u.mv++; if (o.form) u.form = o.form; if (o.f != null) u.f = o.f; const b","u.mv++; u.hold = false; if (o.form) u.form = o.form; if (o.f != null) u.f = o.f; const b")
r1("else for (const id of o.us) g.units[id].sh++;","else for (const id of o.us) { g.units[id].sh++; g.units[id].hold = o.k === 'hold'; }")
r1("trade, mateOf, free,","trade, mateOf, canAim, swing, pathCost, pinched, tilesLeft, nimble, free,")
open('sim.js','w').write(s)
