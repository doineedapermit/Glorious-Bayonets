import re
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('sim.js').read()
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
# layers
s=s.replace("back: new Int16Array(W * H).fill(-1), town","back: new Int16Array(W * H).fill(-1), att: new Int16Array(W * H).fill(-1), att2: new Int16Array(W * H).fill(-1), town")
s=s.replace("back: g.back.slice(), town","back: g.back.slice(), att: g.att.slice(), att2: g.att2.slice(), town")
s=s.replace("behind = (g, u) => { const b = g.back[u.y * W + u.x]; return b >= 0 ? g.units[b] : null; };","behind = (g, u) => { const k = u.y * W + u.x, b = g.att[k] === u.id || g.att2[k] === u.id ? g.att2[k] : g.back[k]; return b >= 0 ? g.units[b] : null; };\n"
"// A melee is fought on one tile: front and back hold one side, att and att2 the other, up to two regiments each\n"
"const engaged = (g, u) => u.x >= 0 && g.att[u.y * W + u.x] >= 0;\n"
"const who = (g, x, y, side) => { if (!on(x, y)) return null; const k = y * W + x, a = g.front[k], b = g.att[k]; return a >= 0 && g.units[a].side === side ? g.units[a] : b >= 0 && g.units[b].side === side ? g.units[b] : null; };\n"
"const room = (g, u, x, y) => { const t = who(g, x, y, u.side); return !t || t === u || !behind(g, t) || behind(g, t) === u; };")
cut("const near = (g","const nextTo","const near = (g, x, y, side) => { for (const [a, b] of ALL8) if (who(g, x + a, y + b, 1 - side)) return true; return false; };\n")
cut("const nextTo","const mayEnter","")
s=s.replace("  if (u.foe >= 0) { for (const [a, b] of DIR) { const x = u.x + a, y = u.y + b; if (mayEnter(g, u, x, y) && g.front[y * W + x] < 0 && !nextTo(g, x, y, u.side)) out.set(y * W + x, [[x, y]]); } return out; }",
"  if (engaged(g, u)) { DIR.forEach(([a, b], f) => { if (mayLeave(g, u, f)) out.set((u.y + b) * W + u.x + a, [[u.x + a, u.y + b]]); }); return out; } // out of a melee: one tile, never through the enemy")
s=s.replace("const f = g.front[k]; if (f >= 0 && (g.units[f].side !== u.side || g.back[k] >= 0 && f !== u.id && g.back[k] !== u.id)) continue; const was","const foe = who(g, X, Y, 1 - u.side); if (foe && !who(g, X, Y, u.side) || !room(g, u, X, Y)) continue; const was")
s=s.replace("if (!stops(u, X, Y)) next.push","if (!foe && !stops(u, X, Y)) next.push")
s=s.replace("// every tile a regiment can reach with one order","const mayLeave = (g, u, f) => { const [a, b] = DIR[f], x = u.x + a, y = u.y + b; return f !== u.f && !typeOf(u).gun && mayEnter(g, u, x, y) && !who(g, x, y, 1 - u.side) && room(g, u, x, y); };\n// every tile a regiment can reach with one order")
cut("function lift(","const free","""// after anybody comes or goes: reserves step up, winners take the tile, and the two regiments in front fight each other
function fix(g, k) { const L = [g.front, g.back, g.att, g.att2]; if (L[0][k] < 0) { L[0][k] = L[1][k]; L[1][k] = -1; } if (L[2][k] < 0) { L[2][k] = L[3][k]; L[3][k] = -1; } if (L[0][k] < 0) { L[0][k] = L[2][k]; L[1][k] = L[3][k]; L[2][k] = L[3][k] = -1; } L.forEach((l, i) => { if (l[k] < 0) return; const u = g.units[l[k]]; u.back = i % 2 === 1; u.foe = i % 2 ? -1 : L[2 - i][k]; }); }
function lift(g, u) { const k = u.y * W + u.x; for (const l of [g.front, g.back, g.att, g.att2]) if (l[k] === u.id) l[k] = -1; u.foe = -1; u.back = false; fix(g, k); }
function drop(g, u, x, y) { const k = y * W + x, f = g.front[k]; u.x = x; u.y = y; const own = f < 0 || g.units[f].side === u.side; if (own) g[f < 0 ? 'front' : 'back'][k] = u.id; else { const a = g.att[k]; g[a < 0 ? 'att' : 'att2'][k] = u.id; if (a < 0) g.units[f].f = (u.f + 2) % 4; } fix(g, k); if (u.back) u.f = who(g, x, y, u.side).f; }
function trade(g, u) { const k = u.y * W + u.x, [p, q] = g.att[k] === u.id || g.att2[k] === u.id ? [g.att, g.att2] : [g.front, g.back], a = p[k], b = q[k]; p[k] = b; q[k] = a; g.units[b].f = g.units[a].f; fix(g, k); return [g.units[b], g.units[a]]; }
const toward = (u, x, y) => { const f = DIR.findIndex(([a, b]) => a === x - u.x && b === y - u.y); return f < 0 ? u.f : f; };
""")
s=s.replace("const free = (g, u, x, y) => { const k = y * W + x, f = g.front[k]; return f < 0 || g.units[f].side === u.side && g.back[k] < 0; };","const free = (g, u, x, y) => !who(g, x, y, 1 - u.side) && room(g, u, x, y);")
# charge rules
s=s.replace("typeOf(u).gun || u.form === 'march' || u.form === 'square' || t.foe >= 0 && t.foe === u.id) return false;","typeOf(u).gun || u.form === 'march' || u.form === 'square' || !room(g, u, t.x, t.y)) return false;")
s=s.replace("const meleeDamage = ","// two regiments that run into each other: a charge from the front for both\nconst clashDamage = (u, t) => Math.max(1, 1 + FORMS[u.form].push + (typeOf(u).has.shock ? 2 : 0) + FORMS[t.form].hit - (typeOf(t).has.melee ? 1 : 0));\nconst meleeDamage = ")
# resolve
s=s.replace("coh: u.coh, back: u.back }); };\n","coh: u.coh, back: u.back, eng: engaged(g, u) }); };\n")
s=s.replace("u.hp = 0; unlock(g, u); lift(g, u);","u.hp = 0; lift(g, u);")
cut("  const lock = (a, b)","  const n = Math.max","  const coin = (x, y) => g.turn + x + y & 1; // which side comes first where it cannot be at once\n")
s=s.replace("if (u.foe >= 0) { const foe = g.units[u.foe], [x, y] = [u.x + vx, u.y + vy]; if (!rel.length || !mayEnter(g, u, x, y) || g.front[y * W + x] >= 0 || nextTo(g, x, y, u.side)) { say1('stuck', u); continue; } unlock(g, u); lift(g, u); drop(g, u, x, y); u.moved = true; say1('retreat', u); hurt(u, typeOf(foe).horse && !typeOf(u).horse ? u.coh + 2 : u.coh + 1); continue; }",
"if (engaged(g, u)) { const f = DIR.findIndex(([a, b]) => a === vx && b === vy); if (f < 0 || !mayLeave(g, u, f)) { say1('stuck', u); continue; } lift(g, u); drop(g, u, u.x + vx, u.y + vy); u.moved = true; say1('retreat', u); if (u.coh === 0) hurt(u, 1); continue; }")
s=s.replace("const k = u.y * W + u.x, a = g.units[g.front[k]], b = g.back[k] >= 0 ? g.units[g.back[k]] : null; if (!b) { say1('stuck', u); continue; } u.mv++; g.front[k] = b.id; g.back[k] = a.id; b.back = false; a.back = true; b.f = a.f; if (a.foe >= 0) { b.foe = a.foe; for (const q of g.units) if (q.foe === a.id) q.foe = b.id; a.foe = -1; } say1('swap', b); say1('swap', a); }",
"if (!behind(g, u)) { say1('stuck', u); continue; } u.mv++; for (const q of trade(g, u)) say1('swap', q); }")
cut("      for (const a of go) for (const b of go)","    }\n    for (const { u, f, p, stop } of movers)","""      const halt = u => { const m = movers.find(m => m.u === u); if (m) m.on = false; }, meet = (u, t) => { const a = clashDamage(u, t), b = clashDamage(t, u); say({ e: 'clash', u: u.id, t: t.id, x: u.x, y: u.y }); halt(u); halt(t); hurt(t, a); hurt(u, b); };
      // head on: they meet on the tile of one of them
      for (const a of go) for (const b of go) if (a.u.side < b.u.side && a.on && b.on && a.to[0] === b.u.x && a.to[1] === b.u.y && b.to[0] === a.u.x && b.to[1] === a.u.y) (coin(...a.to) ? a : b).on = false;
      const enter = m => { const u = m.u, [x, y] = m.to; if (!m.on || u.dead) return; if (engaged(g, u)) { m.on = false; return; } const foe = who(g, x, y, 1 - u.side), own = who(g, x, y, u.side); if (!mayEnter(g, u, x, y) || !room(g, u, x, y)) { m.on = false; m.stop = true; return; }
        if (foe) { if (typeOf(u).gun || !own && foe.form === 'square' && typeOf(u).horse) { m.on = false; m.stop = true; return; } u.f = toward(u, x, y); lift(g, u); drop(g, u, x, y); u.moved = true; m.p.push([x, y]); m.on = false; if (!own) meet(u, foe); return; }
        const last = m.i === m.rel.length - 1 || stops(u, x, y); lift(g, u); const k = y * W + x; if (own && !last) { // passing through friends: only if the way beyond is open
          const nx = x + m.rel[m.i + 1][0], ny = y + m.rel[m.i + 1][1]; if (!mayEnter(g, u, nx, ny) || g.front[ny * W + nx] >= 0) { drop(g, u, x, y); m.p.push([x, y]); m.on = false; u.moved = true; return; } }
        drop(g, u, x, y); u.moved = true; m.p.push([x, y]); m.i++; if (last) m.on = false; if (!u.back) watch(u); if (u.dead) m.on = false; };
      // who makes room goes first, so nobody runs into somebody who is just leaving
      let wait = go.filter(m => m.on).sort((a, b) => (a.u.side - b.u.side) * (coin(0, 0) ? 1 : -1)); while (wait.length) { const i = Math.max(0, wait.findIndex(m => !wait.some(o => o !== m && o.on && o.u.x === m.to[0] && o.u.y === m.to[1]))); enter(wait[i]); wait.splice(i, 1); }
""")
s=s.replace("if (f != null) u.f = f; u.hold = false; say({ e: 'move', u: u.id, p, f: u.f, back: u.back, stop });","if (f != null && !engaged(g, u)) u.f = f; u.hold = false; say({ e: 'move', u: u.id, p, f: u.f, back: u.back, eng: engaged(g, u), stop });")
cut("    const blows = [];","  }\n  // regiments still holding fire","""    // a charge ends on the tile of the enemy. Whoever is charged himself cannot charge somebody else; two that charge each other both strike
    const blows = []; for (const [u, t] of shocks) { if (u.dead || t.dead || t.back) continue; const q = shocks.find(o => o[1] === u && o[0] !== t); if (q && !shocks.some(o => o[1] === u && o[0] === t)) { say1('stuck', u); continue; } if (t.hold && canShootAt(g, t, u.x, u.y)) { t.hold = false; shoot(t, u, true)(); if (u.dead) continue; } blows.push([u, t, chargeDamage(g, u, t)]); }
    const back2 = ([u, t]) => blows.find(o => o[0] === t && o[1] === u); blows.sort((a, b) => { const q = back2(a) === b; return q ? b[2] - a[2] || (a[0].side - b[0].side) * (coin(a[0].x, a[0].y) ? 1 : -1) : 0; });
    for (const b of blows) { const [u, t, d] = b, two = back2(b); if (b.done || u.dead) continue; const ox = u.x, oy = u.y, f = toward(u, Math.sign(t.x - u.x) + u.x, Math.sign(t.y - u.y) + u.y); u.used = true; u.moved = true;
      if (dist(u, t) === 2 && at(g, u.x + DIR[f][0], u.y + DIR[f][1])) { say1('stuck', u); continue; }
      if (d === 0) { if (dist(u, t) === 2) { lift(g, u); drop(g, u, u.x + DIR[f][0], u.y + DIR[f][1]); } say({ e: 'charge', u: u.id, t: t.id, p: [[ox, oy], [u.x, u.y]], x: t.x, y: t.y, d }); hurt(u, 2); continue; }
      if (!room(g, u, t.x, t.y)) { say1('stuck', u); continue; } u.f = f; lift(g, u); drop(g, u, t.x, t.y); say({ e: 'charge', u: u.id, t: t.id, p: [[ox, oy], [u.x, u.y]], x: t.x, y: t.y, d, eng: engaged(g, u), back: u.back }); if (two) { two.done = true; t.used = true; } hurt(t, d); if (two) hurt(u, two[2]); }
""")
s=s.replace("  // melee, all at once; a side whose cohesion is gone falls back\n","  // melee, all at once, every turn until one side is gone or steps back\n")
s=s.replace("const t = g.units[u.foe]; if (t.dead || t.back || dist(u, t) > 1) { u.foe = -1; continue; } mel.push([u, t, meleeDamage(g, u)]); }","const t = g.units[u.foe]; mel.push([u, t, meleeDamage(g, u)]); }")
cut("  for (const [u] of mel) { if (u.dead","  // breakable","")
s=s.replace("if (u.foe < 0 && !(u.back ? at(g, u.x, u.y).foe >= 0 : near(g, u.x, u.y, u.side)))","if (!engaged(g, u) && !near(g, u.x, u.y, u.side))")
s=s.replace("if (t && !typeOf(t).gun) { if (g.own","if (t && !typeOf(t).gun && t.foe < 0) { if (g.own")
# ahead
s=s.replace("if (!mayEnter(g, u, x, y) || g.front[k] >= 0 && g.units[g.front[k]].side !== u.side) break; if (free(g, u, x, y)) to = [x, y]; if (stops(u, x, y)) break; }","const foe = who(g, x, y, 1 - u.side); if (!mayEnter(g, u, x, y) || foe && !who(g, x, y, u.side)) break; if (room(g, u, x, y)) to = [x, y]; if (foe || stops(u, x, y)) break; }").replace("Y = y + 0","Y = y + 0")
s=s.replace("if (to) { if (u.foe >= 0) unlock(g, u); lift(g, u); drop(g, u, ...to); u.moved = true; } u.f = o.f == null ? u.f : o.f; }","if (to) { lift(g, u); drop(g, u, ...to); u.moved = true; } if (!engaged(g, u) && o.f != null) u.f = o.f; }")
s=s.replace("k = u.y * W + u.x, a = g.units[g.front[k]], b = g.units[g.back[k]]; u.mv++; if (b) { g.front[k] = b.id; g.back[k] = a.id; b.back = false; a.back = true; b.f = a.f; if (a.foe >= 0) { b.foe = a.foe; for (const q of g.units) if (q.foe === a.id) q.foe = b.id; a.foe = -1; } } }","b = behind(g, u); u.mv++; if (b) trade(g, u); }")
s=s.replace("reach, near, lift, drop, free,","reach, near, engaged, who, room, clashDamage, fix, lift, drop, free,")
assert 'unlock' not in s and 'nextTo' not in s, [m.start() for m in re.finditer('unlock|nextTo',s)]
open('sim.js','w').write(s)
ed('duel.js',[("back: g.back.slice().reverse(), town","back: g.back.slice().reverse(), att: g.att.slice().reverse(), att2: g.att2.slice().reverse(), town"),
("[S.resolve, S.ahead, S.reach,","[S.resolve, S.ahead, S.reach, S.fix, S.lift, S.drop, S.canCharge, S.clashDamage, S.meleeDamage,")])
ed('ai.js',[
("  if (T.cls === 'heavy' && form === 'ech')","  if (res && !T.gun && g.att[y * W + x] >= 0) { const m = S.who(g, x, y, u.side); if (m && m !== u) { const e = S.who(g, x, y, 1 - u.side); v += .55 + (m.coh + m.hp < e.coh + e.hp ? .4 : 0) - hurtOf(u) * .5; } } // help a friend in a melee\n  if (T.cls === 'heavy' && form === 'ech')"),
("function spot(c, u,","const hurtOf = u => 1 - u.hp / S.typeOf(u).hp;\nfunction spot(c, u,"),
("return { v: 1.1 * worth(u), o: { k: 'swap', us: [u.id] } }; return null; }","return { v: 1.1 * worth(u), o: { k: 'swap', us: [u.id] } };\n      const t = g.units[u.foe], his = S.meleeDamage(g, t), my = S.meleeDamage(g, u), mineLasts = (u.coh + u.hp) / his, hisLasts = (t.coh + t.hp) / my; if (mineLasts >= hisLasts - 1 || u.coh > 1 || u.coh === 0 && u.hp <= 1) return null; let out = null; // losing: step back before the men are gone\n      for (const [k, path] of S.reach(g, u)) { const v = place(c, u, k % W, k / W | 0, u.f, u.form); if (!out || v > out.w) out = { w: v, v: (.35 + c.fear * .5) * worth(u), o: { k: 'move', us: [u.id], from: [u.x, u.y], path, f: u.f } }; } return out; }"),
("u.foe = t.id; if (t.foe < 0) t.foe = u.id; u.used = true; } if (t.hp <= 0) { g.front[t.y * W + t.x] = g.back[t.y * W + t.x]; g.back[t.y * W + t.x] = -1; }","u.foe = t.id; if (t.foe < 0) t.foe = u.id; u.used = true; u.mv = 9; } if (t.hp <= 0) S.lift(g, t);"),
])
