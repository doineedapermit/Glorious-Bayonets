import os
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:130]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[("const STEPS = [...DIR, ...ALL8.filter(([a, b]) => a && b)];\n",""),("of STEPS)","of ALL8)"),
("skirm: ['Skirmisher', 'Moves diagonally in open order']","skirm: ['Skirmisher', 'In open order diagonal steps are quick, and it can charge diagonally']"),
("rugged: ['Rugged', 'Woods and water do not stop it, and","rugged: ['Rugged', 'Woods and water do not hold it, and"),
("Moves 2, or 3 along a road, also diagonally. Cannot fight.","Moves 2, or 3 along a road, quick diagonally. Cannot fight."),
("Moves and charges diagonally. No charge bonus.","Quick diagonal steps, and it can charge diagonally. No charge bonus.")])
ed('duel.js',[("return e && S.canShootAt(P, u, e.x, e.y) ?","return e && S.canFire(u) && (S.canShootAt(P, u, e.x, e.y) || S.canAim(P, u, e)) ?")])
ed('ai.js',[("if (!b && FORMS[u.form].shot &&","if (!b && !u.hold && FORMS[u.form].shot &&"),
("f = turnTo(x, y, foes, u), v = place(c, u, x, y, f, u.form) - now;","f = S.swing(u, S.pathCost(u, [u.x, u.y], path), turnTo(x, y, foes, u)), v = place(c, u, x, y, f, u.form) - now - (S.stops(u, x, y) && !(u.x === x && u.y === y) ? .25 : 0) - (u.hold ? .1 : 0);")])
ed('main.js',[
("return S.canFire(u) && (o.k === 'fire' ? S.canShootAt(p, u, t.x, t.y) :","return S.canFire(u) && (o.k === 'fire' ? S.canShootAt(p, u, t.x, t.y) || S.canAim(p, u, t) :"),
("if (o.k === 'form') return S.canMan(u) && u.foe < 0;","if (o.k === 'form') return S.canMan(u) && u.foe < 0 && !(u.bog && o.form);"),
("const u = P && P.units[id]; if (mode !== 'plan' || !u","const u = P && P.units[id]; if (fi && mode === 'plan' && u && !u.dead && u.hold) return { s: 'set', i: 'hold' }; if (mode !== 'plan' || !u"),
("u.back || !(fi ?","u.back || !fi && u.bog || !(fi ?"),
("!manOf(u.id) && !fireOf(u.id), waiting","!manOf(u.id) && !fireOf(u.id) && !u.hold, waiting"),
("free = l.filter(u => !manOf(u.id) && !fireOf(u.id));","free = l.filter(idle);"),
("if (c.shot == null && c.charge == null) return note(whyNot(u, t));","if (c.shot == null && c.charge == null || k === 'fire' && c.shot == null) return aimAt(u, t) ? volley(u, t) : note(whyNot(u, t));"),
(" if (k === 'fire' && c.shot == null) return note('It cannot shoot them from here. It can charge.');",""),
("const hits = (u, e) =>","const aimAt = (u, e) => S.canFire(u) && S.canAim(P, u, e) && !(sub && sub.k === 'charge');\nconst hits = (u, e) =>"),
("fire: `shoot at ${o.t == null ? '' : typeName(g.units[o.t])}`","fire: `${o.far ? 'aim ahead' : 'shoot'} at ${o.t == null ? '' : typeName(g.units[o.t])}`"),
("n += c; o.at =","n += c; if (o.k === 'fire') o.far = !S.canShootAt(P, P.units[o.us[0]], P.units[o.t].x, P.units[o.t].y); o.at ="),
("'Shoot at one enemy you choose. You can also just click the enemy.'","'Click an enemy to shoot. If they are not in range yet you aim ahead: it only fires if they come into view.'"),
("'Shoots at the first enemy that comes into view this turn.'","'Shoots once, for 1 or more, at the first enemy that comes into view. It stays on until it shoots, moves, or is hit by guns.'"),
("  if (k === 'swap') return u.back || S.behind(P, u) ? '' :","  if (k === 'hold' && u.hold) return 'Already on. It stays on until it shoots or moves.'; if (u.bog && u.foe < 0 && ['move', 'form', 'charge'].includes(k)) return BOGGED(u);\n  if (k === 'swap') return u.back || S.behind(P, u) ? '' :"),
("// what a button can do now:","const BOGGED = u => `Held by the ${S.LAND[S.land(u.x, u.y)].toLowerCase()}${u.bog > 1 ? ' this turn and the next' : ' this turn'}. It can turn and shoot.`;\n// what a button can do now:"),
("return targets(u, k === 'fire' ? 'shot' : 'charge').length ? '' : k","return targets(u, k === 'fire' ? 'shot' : 'charge').length || k === 'fire' && P.units.some(e => e.side === 1 && aimAt(u, e)) ? '' : k"),
("T.gun ? 'Guns do not charge.' :","T.gun ? 'Guns do not charge.' : u.moved && S.tilesLeft(u) < 1 ? 'It has marched too far to charge as well.' :"),
("o.k, { a, w: o.k === 'charge' ? 13 : 9, from: 12, to: 10 }); } }); }","o.k, { a: o.far ? a * .6 : a, w: o.k === 'charge' ? 13 : o.far ? 5 : 9, from: 12, to: 10 }); } }); }"),
("if (hits(u, t) != null) arrow(","if (hits(u, t) == null && aimAt(u, t)) arrow(c, [mid(u.x, u.y), mid(t.x, t.y)], 'ghost', { w: 5, a: .7, from: 12, to: 10 }); else if (hits(u, t) != null) arrow("),
("(q.side === 1 ? hits(u, q) != null :","(q.side === 1 ? hits(u, q) != null || aimAt(u, q) :"),
("x, y); return tip(unitTip(t) + `<p class=\"do\">Cannot attack:","x, y); if (aimAt(u, t)) return tip(unitTip(t) + '<p class=\"do\">Click to aim ahead: it fires only if they come into range and view</p>', x, y); return tip(unitTip(t) + `<p class=\"do\">Cannot attack:"),
("const f = q.f == null ? heading(u, q.x, q.y) : q.f; for (const t of band(u)) {","const way = reach.get(q.y * W + q.x), f = S.swing(u, S.pathCost(u, [u.x, u.y], way), q.f == null ? heading(u, q.x, q.y) : q.f); for (const t of band(u)) {"),
("...(paired(u) ? { pair: 1 } : {}) }); }","...(paired(u) ? { pair: 1 } : {}) }); turned(u.id, f); }\nfunction turned(id, f) { if (f != null && P.units[id].f !== f && !S.typeOf(P.units[id]).horse) note('After marching all the way it can only turn a quarter.'); }"),
("last.f = f; sub = null; replay(); }","last.f = f; sub = null; replay(); turned(sel, f); }"),
("`${T.name} can move here, then stops`","`${T.name} is held here until the turn after next`"),
("u.back ? 'In reserve' : used === 2","u.back ? 'In reserve' : u.bog ? `Held by the ${S.LAND[S.land(u.x, u.y)].toLowerCase()}` : used === 2"),
])
s=open('desk.js').read()
s=s.replace("'<b>Slow:</b> the move ends here'","'<b>Slow:</b> stuck here next turn too, no charging'").replace("'Moves diagonally in open order'","'Quick diagonal steps in open order'").replace("'Woods and water do not stop it. Can","'Woods and water do not hold it. Can").replace("'stops there']","'gets stuck there']")
open('desk.js','w').write(s)
s=open('README.md').read();a="- Two regiments can share a tile"
assert s.count(a)==1
s=s.replace(a,"""- Anyone can step diagonally, but it is longer: 2 tiles of movement, or 1 then 2 for march columns, echelons and skirmishers in open order. A single step is always possible. Nobody squeezes past the corner of a cliff or deep river, or between two enemies.
- Turning up to a quarter is free on the march. Turning further takes a tile of movement, except for horse and light troops.
- A charge uses movement that is left. A regiment that has marched all the way cannot charge that turn.
- Slow ground (woods, streams, fords, swamp, thick forest) holds a regiment for the rest of the turn and all of the next: no move, charge or new formation. It can turn and shoot. Rugged troops are not held by woods and water.
- A shot can be aimed ahead at an enemy who is not in range yet. It is fired only if they are in range and view when the order comes up. An enemy who steps in between takes it instead.
- Fire at will stays on, over the turns, until the regiment shoots, moves, gets another fire order or is hit by guns.
"""+a); open('README.md','w').write(s)
