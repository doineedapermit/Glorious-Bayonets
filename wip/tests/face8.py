def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('sim.js').read()
i=s.index('const DIR = '); line=s[i:s.index('\n',i)]; print(line[:300])
s=s.replace(line,line+"\n// the eight ways a regiment can face, clockwise from the enemy side: straight or towards a corner\nconst FACE = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]], opposite = f => (f + 4) % 8;",1)
open('sim.js','w').write(s)
ed('sim.js',[
("f: side ? 2 : 0, form","f: side ? 4 : 0, form"),
("[fx, fy] = DIR[u.f], dx = x - u.x, dy = y - u.y","[fx, fy] = FACE[u.f], dx = x - u.x, dy = y - u.y"),
("[fx, fy] = DIR[t.f], a = (x - t.x)","[fx, fy] = FACE[t.f], a = (x - t.x)"),
("[fx, fy] = DIR[u.f], dx = t.x - u.x","[fx, fy] = FACE[u.f], dx = t.x - u.x"),
("if (a === 1 && (b === 0 || b === 1 && chargeTiles(u))) return true; if (T.horse && a === 2 && b === 0) {","if (a <= 0 || b > a) return false; const far = dist(u, t), corner = dx !== 0 && dy !== 0; if (far === 1) return !corner || !!chargeTiles(u); if (T.horse && far === 2 && (dx === 0 || dy === 0)) {"),
("const X = u.x + fx, Y = u.y + fy; return at","const X = u.x + dx / 2, Y = u.y + dy / 2; return at"),
("return f !== u.f && !typeOf(u).gun","return a * FACE[u.f][0] + b * FACE[u.f][1] <= 0 && !typeOf(u).gun"),
("g.units[f].f = (u.f + 2) % 4","g.units[f].f = opposite(u.f)"),
("const f = DIR.findIndex(([a, b]) => a === x - u.x && b === y - u.y); return f < 0 ? u.f : f;","const f = FACE.findIndex(([a, b]) => a === x - u.x && b === y - u.y); return f < 0 ? u.f : f;"),
("at(g, u.x + DIR[f][0], u.y + DIR[f][1])","at(g, u.x + FACE[f][0], u.y + FACE[f][1])"),
("drop(g, u, u.x + DIR[f][0], u.y + DIR[f][1])","drop(g, u, u.x + FACE[f][0], u.y + FACE[f][1])"),
("const RULES = { DIR,","const RULES = { DIR, FACE, opposite,"),
])
ed('ai.js',[("for (let f = 0; f < 4; f++) { const [fx, fy] = DIR[f];","for (let f = 0; f < 8; f++) { const [fx, fy] = S.FACE[f];")])
ed('duel.js',[("back = f => (f + 2) % 4","back = S.opposite"),("isInt(o.f, 0, 3)","isInt(o.f, 0, 7)")])
ed('main.js',[
("const headingTo = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0;","const headingTo = (dx, dy) => (Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8;"),
("faceTo((u.f + 3) % 4)","faceTo((u.f + 7) % 8)"),("if (k === 'e') faceTo((u.f + 1) % 4)","if (k === 'e') faceTo((u.f + 1) % 8)"),
("faceTo((u.f + 1) % 4); } return choose","faceTo((u.f + 1) % 8); } return choose"),
("back: [...g.back] }, opts","back: [...g.back], att: [...g.att], att2: [...g.att2] }, ways: 8, opts"),
("const s = store('save');","const s = store('save'); if (s && s.g && s.ways !== 8) for (const u of s.g.units) u.f *= 2; // saved before there were eight ways to face\n "),
])
s=open('main.js').read(); s=s.replace("store('match'","store('duel'").replace("['sabres', '<b>Melee","['heavy', '<b>Melee"); open('main.js','w').write(s)
s=open('art/table.js').read(); s=s.replace("const yawOf = f => [-PI / 2, 0, PI / 2, PI][f]","const yawOf = f => (f - 2) * PI / 4, ahead = f => { const [a, b] = S.FACE[f], k = a && b ? .72 : 1; return [a * k, b * k]; }")
s=s.replace("S.DIR[v.f]","ahead(v.f)").replace("S.DIR[q.f]","ahead(q.f)"); assert "S.DIR" not in s; open('art/table.js','w').write(s)
