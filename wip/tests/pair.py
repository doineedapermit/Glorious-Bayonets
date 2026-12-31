def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:130]); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('sim.js').read()
i=s.index("function reach(g, u) {"); j=s.index("\n}\n",i); r=s[i:j]
for a,b in [("function reach(g, u) {","// mate: the reserve that comes along on the same order. A pair goes as fast as the slower of the two and needs an empty tile\nfunction reach(g, u, pair) { const mate = pair ? mateOf(g, u) : null;"),
("n = speedOf(u); if","n = mate ? Math.min(speedOf(u), speedOf(mate)) : speedOf(u); if"),
("F.diag || u.form === 'open' && T.has.skirm ?","[u, mate].every(q => !q || FORMS[q.form].diag || q.form === 'open' && typeOf(q).has.skirm) ?"),
("road = F.road &&","road = F.road && (!mate || FORMS[mate.form].road) &&"),
("if (!mayEnter(g, u, X, Y)) continue;","if (!mayEnter(g, u, X, Y) || mate && !(X === u.x && Y === u.y) && (!mayEnter(g, mate, X, Y) || who(g, X, Y, u.side))) continue;"),
("!foe && !stops(u, X, Y)","!foe && !stops(u, X, Y) && !(mate && stops(mate, X, Y))")]:
    assert r.count(a)==1,(r.count(a),a); r=r.replace(a,b)
r=r.replace("T = typeOf(u);","T = typeOf(u);") 
s=s[:i]+r+s[j:]
s=s.replace("// every tile a regiment can reach with one order","const mateOf = (g, u) => { const b = u.back || engaged(g, u) ? null : behind(g, u); return b && canMan(b) && speedOf(b) > 0 ? b : null; };\n// every tile a regiment can reach with one order",1)
def r1(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:130]); s=s.replace(a,b)
r1("movers.push({ u, rel, f: o.f,","const mate = o.pair ? mateOf(g, u) : null; if (mate) mate.mv++; movers.push({ u, mate, rel, f: o.f,")
r1("if (!mayEnter(g, u, x, y) || !room(g, u, x, y)) { m.on = false; m.stop = true; return; }\n","if (m.mate && (m.mate.dead || behind(g, u) !== m.mate)) m.mate = null; const b = m.mate, down = () => { if (b) lift(g, b); lift(g, u); drop(g, u, x, y); if (b) { drop(g, b, x, y); b.moved = true; m.pb = [...m.p, [x, y]]; } };\n        if (!mayEnter(g, u, x, y) || !room(g, u, x, y) || b && (own || !mayEnter(g, b, x, y))) { m.on = false; m.stop = true; return; }\n")
r1("u.f = toward(u, x, y); lift(g, u); drop(g, u, x, y); u.moved = true;","u.f = toward(u, x, y); down(); u.moved = true;")
r1("stops(u, x, y); lift(g, u); const k = y * W + x; if (own && !last) { // passing","stops(u, x, y) || b && stops(b, x, y); if (own && !last) { lift(g, u); const k = y * W + x; // passing")
r1("m.on = false; u.moved = true; return; } }\n        drop(g, u, x, y); u.moved","m.on = false; u.moved = true; return; } }\n        down(); u.moved")
r1("for (const { u, f, p, stop } of movers) { if (u.dead)","for (const { u, mate, pb, f, p, stop } of movers) { const b = pb && mate; if (b && !b.dead) { if (f != null && !engaged(g, b)) b.f = f; b.hold = false; say({ e: 'move', u: b.id, p: pb, f: b.f, back: b.back, eng: engaged(g, b) }); if (b.coh === 0) hurt(b, 1); } if (u.dead)")
r1("if (o.f != null) u.f = o.f; u.hold = false; say1('form', u); }","if (o.f != null) u.f = o.f; u.hold = false; say1('form', u); const b = !u.back && behind(g, u); if (b && b.f !== u.f) { b.f = u.f; say1('form', b); } }")
# ahead
r1("for (const u of l) { u.mv++; let to = null,","for (const u of l) { const m = o.pair ? mateOf(g, u) : null; u.mv++; if (m) m.mv++; let to = null,")
r1("|| foe && !who(g, x, y, u.side)) break; if (room","|| foe && !who(g, x, y, u.side) || m && (!mayEnter(g, m, x, y) || who(g, x, y, u.side))) break; if (room")
r1("if (foe || stops(u, x, y)) break; }","if (foe || stops(u, x, y) || m && stops(m, x, y)) break; }")
r1("if (to) { lift(g, u); drop(g, u, ...to); u.moved = true; } if (!engaged(g, u) && o.f != null) u.f = o.f; }","if (to) { if (m) lift(g, m); lift(g, u); drop(g, u, ...to); if (m) drop(g, m, ...to); u.moved = true; } if (!engaged(g, u) && o.f != null) { u.f = o.f; const b = !u.back && behind(g, u); if (b) b.f = u.f; } }")
r1("if (o.form) u.form = o.form; if (o.f != null) u.f = o.f; }\n","if (o.form) u.form = o.form; if (o.f != null) u.f = o.f; const b = !u.back && behind(g, u); if (b) b.f = u.f; }\n")
r1("fix, lift, drop, free,","fix, lift, drop, trade, mateOf, free,")
open('sim.js','w').write(s)
ed('duel.js',[
("const path = S.reach(P, u).get(e[1] * W + e[0]); return path ? { k: 'move', us: ids(S.canMan), from: [u.x, u.y], path, f } : null;","const both = !!o.pair && !!S.mateOf(P, u), path = S.reach(P, u, both).get(e[1] * W + e[0]); return path ? { k: 'move', us: ids(S.canMan), from: [u.x, u.y], path, f, ...(both ? { pair: 1 } : {}) } : null;"),
("const lineOf = g => g.units.filter(u => u.side === 0).map(","const lineOf = g => g.units.filter(u => u.side === 0).sort((a, b) => a.back - b.back).map( // whoever stands in front comes first\n  "),
("seen = new Set(), ids","seen = [], ids"),("|| seen.has(y * W + x) ||","|| seen.filter(k => k === y * W + x).length > 1 ||"),("seen.add(y * W + x)","seen.push(y * W + x)"),
("S.lift, S.drop,","S.lift, S.drop, S.mateOf,"),
])
ed('ai.js',[
("for (const [k, path] of S.reach(g, u)) { const x = k % W, y = k / W | 0, f = turnTo","const both = !!S.mateOf(g, u) && S.reach(g, u, 1).size > 0; for (const [k, path] of S.reach(g, u, both)) { const x = k % W, y = k / W | 0, f = turnTo"),
("tryIt(v, { k: 'move', us: [u.id], from: [u.x, u.y], path, f }); }\n","tryIt(v, { k: 'move', us: [u.id], from: [u.x, u.y], path, f, ...(both ? { pair: 1 } : {}) }); }\n"),
])
ed('main.js',[
("return S.reach(p, u).has(e[1] * W + e[0]); }","if (o.pair && !S.mateOf(p, u)) delete o.pair; return S.reach(p, u, o.pair).has(e[1] * W + e[0]); }"),
("o.at = o.us.map(i => [P.units[i].x, P.units[i].y]); S.ahead","o.at = o.us.map(i => [P.units[i].x, P.units[i].y]); o.mates = o.pair ? o.us.map(i => S.mateOf(P, P.units[i])).filter(Boolean).map(b => b.id) : []; S.ahead"),
("orders.filter(o => o.us.includes(id) && isFire(o) === !!fi)","orders.filter(o => (o.us.includes(id) || o.mates && o.mates.includes(id)) && isFire(o) === !!fi)"),
("let chosen = 0; function choose(id) { if (id !== sel) extra.clear();","// the reserve comes along unless the player says otherwise, or it cannot move as it stands\nlet alone = false; const paired = u => !alone && mine(u) && !!S.mateOf(P, u) && S.reach(P, u, 1).size > 0;\nlet chosen = 0; function choose(id) { if (id !== sel) { extra.clear(); alone = false; }"),
("reach = mine(u) && S.canMan(u) ? S.reach(P, u) : new Map(); ghosts();","reach = mine(u) && S.canMan(u) ? S.reach(P, u, paired(u)) : new Map(); ghosts();"),
("path: reach.get(y * W + x), f: f == null ? heading(u, x, y) : f }); }","path: reach.get(y * W + x), f: f == null ? heading(u, x, y) : f, ...(paired(u) ? { pair: 1 } : {}) }); }"),
("for (const t of band(u)) { const X = q.x + t.x - u.x, Y = q.y + t.y - u.y; if (S.on(X, Y)) add(t, X, Y, f, .55); }","for (const t of band(u)) { const X = q.x + t.x - u.x, Y = q.y + t.y - u.y, b = paired(u) && S.mateOf(P, t); if (S.on(X, Y)) { add(t, X, Y, f, .55); if (b) add(b, X, Y, f, .45, true); } }"),
("['swap', 'swap', 'Change places', 'X', 'The regiment in front and its reserve change places.']","['swap', 'swap', 'Front and back', 'X', 'The fresh regiment behind steps to the front, the tired one goes behind it. Works in a melee too.']"),
("act together on one order.']];","act together on one order.'], ['pair', 'behind', 'Move as a pair', 'P', 'On: both regiments on the tile move on one order, as fast as the slower one. Off: only this one goes.']];"),
("  if (k === 'team') return","  if (k === 'pair') return S.mateOf(P, u) ? '' : 'The other one cannot move now.';\n  if (k === 'team') return"),
("if (k === 'team') return brigade(); if (k === 'swap')","if (k === 'team') return brigade(); if (k === 'pair') { alone = !alone; return fresh(); } if (k === 'swap')"),
("TOOLS.forEach(([k, icon, name, key, text], i) => { const b =","TOOLS.forEach(([k, icon, name, key, text], i) => { if (k === 'pair' && (u.back || !S.behind(P, u))) return; const b ="),
("|| k === 'team' && extra.size;","|| k === 'team' && extra.size || k === 'pair' && paired(u);"),
("<i class=\"do fi b2\"></i></button>`","<i class=\"do fi b2\"></i><i class=\"rear\">${ICON.behind}</i></button>`"),
("${u.id === sel ? 'sel' : grp.includes(u.id) ? 'grp' : ''}","${u.id === sel ? 'sel' : grp.includes(u.id) ? 'grp' : ''} ${!gone && placed(u) && v.back ? 'second' : ''}"),
("? band(P.units[sel], () => true).map(u => u.id) : [];","? band(P.units[sel], () => true).flatMap(u => paired(P.units[sel]) && S.mateOf(P, u) ? [u.id, S.mateOf(P, u).id] : [u.id]) : [];"),
("function toHand(u) { if (!placed(u)) return; S.lift(g, u); u.x = u.y = -1; table.v.delete(u.id); }","const settleAt = (x, y) => { for (const u of g.units) if (u.x === x && u.y === y && table.v.has(u.id)) table.settle(u.id, { X: x, Y: y, back: u.back, f: u.f }); };\nfunction toHand(u) { if (!placed(u)) return; const { x, y } = u; S.lift(g, u); u.x = u.y = -1; table.v.delete(u.id); settleAt(x, y); }"),
])
s=open('main.js').read()
i=s.index("const t = S.at(g, x, y); if (t === u) return false; const ox"); j=s.index("\n",i)
s=s[:i]+"""if (u.x === x && u.y === y) return false; if (!S.room(g, u, x, y)) { note('Two regiments already stand there.'); return false; } const ox = u.x, oy = u.y; if (placed(u)) S.lift(g, u); S.drop(g, u, x, y); if (ox >= 0) { settleAt(ox, oy); settleAt(x, y); } else table.muster(u); if (u.back) note('Two regiments on one tile. Choose the tile and click it again to change who stands in front.', 4500); return true; }"""+s[j:]
a="if (t === u) return choose(-1); if (putAt"; assert s.count(a)==1
s=s.replace(a,"if (u.x === x && u.y === y) { if (!S.behind(g, t)) return choose(-1); S.trade(g, t); settleAt(x, y); P = S.clone(g); return choose(S.at(g, x, y).id); } if (putAt")
a="return choose(mode === 'deploy'"
open('main.js','w').write(s)
open('style.css','a').write(""".reg .rear{display:none!important}.reg.second .rear{display:grid!important;place-items:center;position:absolute;top:2px;right:2px;width:18px;height:18px;padding:3px;border-radius:50%;background:#2c2114;color:#f0dda0;box-shadow:0 0 0 1px #a9853f}.reg .rear svg{width:100%;height:100%}
@media(max-height:519px),(max-width:699px){.reg .rear{width:14px!important;height:14px!important;padding:2px!important}}
""")
