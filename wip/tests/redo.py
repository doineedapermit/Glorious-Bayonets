import re
p='/home/user/glorious-bayonets/main.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:130]); s=s.replace(a,b)
r("const BLUE = [.36, .62, 1],","const OWN = [.30, .60, 1.25], FOE = [1.25, .26, .16], BLUE = [.36, .62, 1],")
r("if (mode === 'plan') { reach = mine(u) && S.canMan(u) ? S.reach(P, u, paired(u)) : new Map(); ghosts(); }","if (mode === 'plan') { base = rebase(u); reach = base ? S.reach(base.P, base.u, !!base.o.pair) : mine(u) && S.canMan(u) ? S.reach(P, u, paired(u)) : new Map(); ghosts(); }")
r("function fresh() {","""// a regiment that has its move already: another tile takes the place of the first one, counted from where it stood before that order
let base = null; function rebase(u) { if (!mine(u) || S.canMan(u) || busy) return null; const o = manOf(u.id); if (!o || !(o.k === 'move' || o.k === 'form' && !o.form)) return null; const q = S.clone(g); for (const k of orders) { if (k === o) break; S.ahead(q, k); } const b = q.units[u.id]; return b.foe >= 0 || b.back ? null : { o, P: q, u: b }; }
const root = u => base && u && base.u.id === u.id ? base.u : u, crew = u => base && base.u.id === u.id ? base.o.us.map(i => base.P.units[i]) : band(u), both = u => base && base.u.id === u.id ? !!base.o.pair : paired(u), field = () => base ? base.P : P;
function fresh() {""")
r("function moveTo(u, x, y, f) { give(","""function moveTo(u, x, y, f) { if (base) { const { o, u: b } = base, was = orders.slice(), i = orders.indexOf(o), q = { k: 'move', us: o.us, from: [b.x, b.y], path: reach.get(y * W + x), f: f == null ? heading(b, x, y) : f, ...(o.pair ? { pair: 1 } : {}) }; orders[i] = q; sub = null; const n = replay(); if (!orders.includes(q)) { orders = was; replay(); return note('It cannot march there.'); } SOUND.tap(); if (n) note(`${many(n, 'later order')} depended on the old move and ${n > 1 ? 'were' : 'was'} removed.`); return turned(u.id, f); } give(""")
r("return note('Its maneuver order is given. Undo it to move elsewhere.')","return note(base ? 'It cannot get that far.' : 'It is changing formation this turn. Undo that to move it.')")
r("if (k === 'move') return reach.size ||","if (k === 'move') return !base && reach.size ||")
# previews start from where it stood
r("f = S.swing(u, S.pathCost(u, [u.x, u.y], way), q.f == null ? heading(u, q.x, q.y) : q.f); for (const t of band(u)) { const X = q.x + t.x - u.x, Y = q.y + t.y - u.y, b = paired(u) && S.mateOf(P, t);","o = root(u), f = S.swing(o, S.pathCost(o, [o.x, o.y], way), q.f == null ? heading(o, q.x, q.y) : q.f); for (const t of crew(u)) { const X = q.x + t.x - o.x, Y = q.y + t.y - o.y, b = both(u) && S.mateOf(field(), t);")
r("f = S.swing(u, S.pathCost(u, [u.x, u.y], way), q.f == null ? heading(u, q.x, q.y) : q.f); for (const b of band(u)) { const dx = b.x - u.x, dy = b.y - u.y; march(c, [[u.x, u.y], ...way]","o = root(u), f = S.swing(o, S.pathCost(o, [o.x, o.y], way), q.f == null ? heading(o, q.x, q.y) : q.f); for (const b of crew(u)) { const dx = b.x - o.x, dy = b.y - o.y; march(c, [[o.x, o.y], ...way]")
r("? heading(P.units[sel], x, y) : headingTo(dx, dy) }; ghosts(); return; }","? heading(root(P.units[sel]), x, y) : headingTo(dx, dy) }; ghosts(); return; }")
r("ART.yawOf(heading(u, ...hover))","ART.yawOf(heading(root(u), ...hover))")
r("S.stops(u, k % W, k / W | 0) ? AMBER : GREEN, .5)","S.stops(u, k % W, k / W | 0) ? AMBER : GREEN, base ? .28 : .5)")
open(p,'w').write(s)
