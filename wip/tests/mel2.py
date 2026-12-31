def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('main.js').read(); s=s.replace('S.at(P, ','pickAt('); open('main.js','w').write(s)
ed('main.js',[
("// ---------- a press on the field ----------\n","// ---------- a press on the field ----------\n// two sides fight on one tile: your own regiment there is picked, unless the chosen one can charge in\nfunction pickAt(x, y) { const m = S.who(P, x, y, 0), e = S.who(P, x, y, 1), u = P.units[sel]; return !m || !e ? m || e : mine(u) && u !== m && !(sub && sub.k === 'move') && can(u, e).charge != null ? e : m; }\n"),
("back: !!e.back, foe: false }, k * d)","back: !!e.back, foe: !!e.eng }, k * d)"),
("table.settle(e.u, { X: e.x, Y: e.y, f: e.f, form: e.form, back: e.back });","table.settle(e.u, { X: e.x, Y: e.y, f: e.f, form: e.form, back: e.back, foe: !!e.eng });"),
("if (!v) continue; v.act = { k: 'charge', t: table.time, u: table.time + .9 }; v.foe = true; table.settle(e.u, { X: e.p[1][0], Y: e.p[1][1] });","if (!v) continue; v.act = { k: 'charge', t: table.time, u: table.time + .9 }; v.foe = true; table.settle(e.u, { X: e.p[1][0], Y: e.p[1][1], back: !!e.back }); if (t && e.eng && !e.back && !t.foe) { t.foe = true; t.f = S.ahead && (e.f == null ? t.f : e.f); table.settle(e.t); }"),
("else if (kind === 'clash') { const e = rest[i++]; for (const q of [e.u, e.t]) { const v = V(q); if (v) { const a = (e.x + .5) * Q, b = (e.y + .5) * Q; v.path = { l: [[v.x, v.z], [(v.x + a) / 2, (v.z + b) / 2], [v.x, v.z]], t: 0, d: .8, keep: 1 }; } }","else if (kind === 'clash') { const e = rest[i++]; for (const q of [e.u, e.t]) { const v = V(q); if (v) { v.act = { k: 'charge', t: table.time, u: table.time + .9 }; table.settle(q, { X: e.x, Y: e.y, foe: true, f: q === e.t ? e.f : v.f }); } } table.kick = 2;"),
("table.settle(e.u, { back: false }); }","table.settle(e.u, { back: false, foe: !!e.eng }); }"),
("foe: u.foe >= 0, pair: false }); } }","foe: S.engaged(g, u), pair: false }); } }"),
("A melee begins.'","They meet on one tile and fight there every turn.'"),
("A charge starts a melee.'","'],\n['sabres', '<b>Melee:</b> regiments that charge or run into each other are locked on one tile. Both lose men every turn and cannot rest or shoot. A second regiment can join in. To leave, step back.'"),
("? reach.size ? 'In melee, can fall back'","? reach.size ? 'In melee. Pick a tile to step back'"),
])
s=open('main.js').read()
s=s.replace("t.f = S.ahead && (e.f == null ? t.f : e.f); table.settle(e.t);","t.f = e.f == null ? t.f : e.f; table.settle(e.t);")
open('main.js','w').write(s)
s=open('sim.js').read()
for a,b in [("say({ e: 'clash', u: u.id, t: t.id, x: u.x, y: u.y });","say({ e: 'clash', u: u.id, t: t.id, x: u.x, y: u.y, f: t.f });"),("y: t.y, d, eng: engaged(g, u), back: u.back });","y: t.y, d, eng: engaged(g, u), back: u.back, f: t.f });")]:
    assert s.count(a)==1; s=s.replace(a,b)
open('sim.js','w').write(s)
s=open('art/table.js').read()
a="else if (v.pair) { x += fx * 9; z += fz * 9; } if (v.foe && !v.back) { x += fx * 13; z += fz * 13; }"; assert s.count(a)==1
s=s.replace("if (v.back) { x -= fx * 24; z -= fz * 24; }","if (v.back) { const d = v.foe ? 34 : 24; x -= fx * d; z -= fz * d; }",1).replace(a,"else if (v.pair) { x += fx * 9; z += fz * 9; } if (v.foe && !v.back) { x -= fx * 15; z -= fz * 15; }")
a="if (!u.dead && u.x >= 0) this.muster(u); }"; assert s.count(a)==1
s=s.replace(a,"if (!u.dead && u.x >= 0) { const v = this.muster(u); if (S.engaged(g, u)) { v.foe = true; [v.x, v.z] = this.spot(v); this.lay(v, true); } } }")
open('art/table.js','w').write(s)
