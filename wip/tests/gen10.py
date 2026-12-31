import os
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[
# A
("const c = Math.min(u.coh, d); u.coh -= c; u.hp -= d - c; if (u.coh === 0 && u.hp > 0 && typeOf(u).has.stubborn && !u.stood)",
 "const c = Math.min(u.coh, d), T = typeOf(u); u.coh -= c; u.hp -= d - c;\n    // a regiment that has lost two thirds of its men is finished, but it leaves the field: only one that is ridden down or shut in dies to the last man\n    if (real(g) && !T.gun && u.x >= 0 && u.coh === 0 && u.hp * 3 <= T.hp) { if (u.hp <= 0 && !(u.run && g.units.some(t => !t.dead && !t.run && t.side !== u.side && typeOf(t).horse && t.x >= 0 && dist(t, u) <= 1)) && !(u.foe >= 0 && 'VEB'.includes(land(u.x, u.y))) && away(g, u, 1).length > 1) u.hp = 1; if (u.hp > 0 && !u.done) { u.done = true; say1('done', u); if (g.gen[u.side] === u.id) { const q = g.units.filter(t => !t.dead && !t.done && !t.run && t.side === u.side && t.x >= 0).sort((a, b) => dist(a, u) - dist(b, u) || a.id - b.id)[0]; if (q) { g.gen[u.side] = q.id; say1('lead', q); } } } }\n    if (u.coh === 0 && u.hp > 0 && !u.done && T.has.stubborn && !u.stood)"),
("const T = typeOf(u), full = cohOf(u); if (u.coh === 0 && T.has.breaks)","const T = typeOf(u), full = cohOf(u); if (u.done) { u.coh = 0; continue; } if (u.coh === 0 && T.has.breaks)"),
# C
("if (!engaged(g, u) && !near(g, u.x, u.y, u.side)) u.coh =","if (real(g) && u.run && !shelter(g, u)) continue; if (!engaged(g, u) && !near(g, u.x, u.y, u.side)) u.coh ="),
("const gone = [], after = []; for (const u of g.units) { if (u.dead || u.x < 0) continue;","const gone = [], after = []; for (const u of g.units) { if (u.dead || u.x < 0) continue; if (u.done && u.run && u.foe < 0 && u.y === (u.side ? 0 : H - 1)) { lift(g, u); say({ e: 'leave', u: u.id, x: u.x, y: u.y, done: 1 }); u.x = u.y = -1; u.left = u.back = true; u.run = false; u.coh = 1; continue; }"),
("if (first) u.scar = Math.min(2, (u.scar || 0) + 1);","if (first) u.scar = u.scar == null && typeOf(u).n === 'ot' && typeOf(u).horse ? 0 : Math.min(2, (u.scar || 0) + 1);"),
("v += t.cost * (1 - ","v += u.done ? t.cost : t.cost * (1 - "),
("const rallies = (g, h) =>","// men who run find their feet again only behind somebody: far from the enemy, beside a regiment that stands, or near the general\nconst shelter = (g, u) => { const q = genOf(g, u.side); return !!q && dist(q, u) <= voiceOf(g, u.side) || !g.units.some(t => !t.dead && t.side !== u.side && t.x >= 0 && dist(t, u) <= 3) || g.units.some(t => t !== u && !t.dead && !t.run && t.side === u.side && t.x >= 0 && t.coh > 0 && dist(t, u) <= 1); };\n// foot that charges foot in the open: before the bayonets cross one of the two has usually had enough. 1 they give way, -1 the charge stops short, 0 it comes to blows\nconst nerve = (g, u, t, d) => { if (!real(g) || d <= 0 || !typeOf(u).foot || !typeOf(t).foot || t.run || t.foe >= 0 || u.foe >= 0 || 'VEB'.includes(land(t.x, t.y))) return 0; const c = d < t.coh ? t.coh - d : typeOf(t).has.stubborn && !t.stood && d - t.coh < t.hp ? 2 : 0; return (c === 0 || u.coh - c >= NERVE) && away(g, t, 1).length > 1 ? 1 : c - u.coh >= NERVE ? -1 : 0; };\nconst rallies = (g, h) =>"),
("      if (!room(g, u, t.x, t.y)) { say1('stuck', u); continue; } u.f = f; lift(g, u);",
"""      const n = two ? 0 : nerve(g, u, t, d); if (n) { const X = t.x, Y = t.y, b = behind(g, t), p = n > 0 ? away(g, t, 1) : null, near_ = dist(u, t) === 2 ? [ox + FACE[f][0], oy + FACE[f][1]] : [ox, oy], to = n > 0 && !b ? [X, Y] : near_; u.f = f; say({ e: 'charge', u: u.id, t: t.id, p: [[ox, oy], to], x: X, y: Y, d, nerve: n, f: t.f }); hurt(t, d); if (n < 0) hurt(u, 1); else if (!t.dead) { lift(g, t); drop(g, t, ...p[1]); say({ e: 'retreat', u: t.id, x: t.x, y: t.y, back: t.back, nerve: 1 }); if (b) say1('up', b); } if (u.dead) continue; const go = who(g, ...to, 1 - u.side) || !room(g, u, ...to) ? near_ : to; if (go[0] !== ox || go[1] !== oy) { lift(g, u); drop(g, u, ...go); } continue; }
      if (!room(g, u, t.x, t.y)) { say1('stuck', u); continue; } u.f = f; lift(g, u);"""),
("CHASE = 2","CHASE = 2, NERVE = 2"),
("RULES = { rallies,","RULES = { NERVE, nerve, shelter, rallies,"),
])
ed('duel.js',[("u.dig, u.shook,","u.dig, u.shook, +!!u.done,"),("S.rallies, S.screened, S.dug, S.sideOf,","S.rallies, S.nerve, S.shelter, S.screened, S.dug,"),("S.CHASE,","S.CHASE, S.NERVE,")])
ed('ai.js',[("return t.cost / 100; };","return t.cost / 100 * (u.done ? .12 : 1); };")])
ed('main.js',[
("noise('cheer', v, .8, 1); noise(v.t.horse ? 'hooves' : 'steps', v, 1, 1); noise('steel', v, .8, .7, .7);","noise('cheer', v, v.t.n === 'ot' ? 1 : .8, v.t.n === 'ot' ? 1.4 : 1, v.t.n === 'ru' ? .45 : 0); noise(v.t.horse ? 'hooves' : 'steps', v, 1, 1); if (!e.nerve) noise('steel', v, .8, .7, .7); else if (e.nerve < 0 && t) noise('cheer', t, .7, .9, .95);"),
("v.foe = true; table.settle(e.u, { X:","v.foe = !e.nerve; table.settle(e.u, { X:"),
("v.path.keep = 1; if (t) t.foe = true;","v.path.keep = 1; if (t && !e.nerve) t.foe = true;"),
("for (const e of q.ev) if (V(e.t)) table.crash(e.t);","for (const e of q.ev) if (e.nerve) { const v = V(e.nerve > 0 ? e.t : e.u); if (v) pop(v.x, v.z, e.nerve > 0 ? 'They give way' : 'The charge stops short', v.side ? '#cfe0b8' : '#ffb3a3', 1); } else if (V(e.t)) table.crash(e.t);"),
("pop(v.x, v.z, step === 99 ?","if (!e.nerve) pop(v.x, v.z, step === 99 ?"),
("else if (out === 'die') { stats[side(e.u)].lost++;","else if (out === 'done') { if (!v) return; stats[side(e.u)].lost++; v.done = true; noise('lost', v, .7); pop(v.x, v.z, 'Finished as a regiment', side(e.u) ? '#cfe0b8' : '#ffb3a3', 1); } else if (out === 'die') { if (!(v && v.done)) stats[side(e.u)].lost++;"),
("pop(v.x, v.z, 'Gets away', v.side","pop(v.x, v.z, e.done ? 'Leaves the field' : 'Gets away', v.side"),
])
