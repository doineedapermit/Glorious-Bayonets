import os
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[
("LAST = 15, BREAK = .6;","LAST = 15, BREAK = .6, YIELD = .5, CHASE = 2; // the classic game ends when an army has lost BREAK. In the realistic one it gives way at YIELD, and is then chased for CHASE turns"),
("tip: 'The army fights on until two thirds are lost, not 60%'","tip: 'The army gives way at 57% losses, not at half'"),
("breakOf = (g, side) => g.skills[side].includes('kutuzov') ? .67 : BREAK","breakOf = (g, side) => (real(g) ? YIELD : BREAK) + (g.skills[side].includes('kutuzov') ? .07 : 0), cohOf = u => Math.max(1, typeOf(u).coh - (u.scar || 0))"),
("run: false, dead: false }","run: false, spent: false, scar: 0, left: false, dead: false }"),
("town: {}, own:","town: {}, flee: -1, chase: 0, own:"),
("land(x, y) !== 'V' ? 0 : g.town","!'VE'.includes(land(x, y)) ? 0 : g.town"),
("c === 'T' || c === 'E' ? 2","c === 'T' ? 2"),
("c === 'V' ? townHp(g, x, y) > 0 ? 2 : 1 : 0","c === 'V' || c === 'E' ? townHp(g, x, y) > 0 ? 2 : 1 : 0"),
("if (land(t.x, t.y) === 'V') { const h","if ('VE'.includes(land(t.x, t.y))) { const h"),
("t.coh === typeOf(t).coh && t.hp * 2","t.coh === cohOf(t) && t.hp * 2"),
("const canMan = u => !u.dead && !u.run","const canMan = u => !u.dead && !u.left && !u.run"),
("const canFire = u => !u.dead && !u.run","const canFire = u => !u.dead && !u.left && !u.run"),
("const hurt = (u, d) => { if (u.dead || d <= 0) return;","const hurt = (u, d) => { if (u.dead || d <= 0) return; u.spent = true;"),
("u.used = true; u.moved = true; u.hot +=","u.used = u.spent = true; u.moved = true; u.hot +="),
("for (const u of g.units) { if (u.dead) continue; const T = typeOf(u); if (u.coh === 0 && T.has.breaks)","for (const u of g.units) { if (u.dead || u.left) continue; const T = typeOf(u), full = cohOf(u); if (u.coh === 0 && T.has.breaks)"),
("u.coh = Math.min(T.coh, u.coh + (u.supp ?","u.coh = Math.min(full, u.coh + (u.supp ?"),
(": T.has.disorg ? Math.ceil(T.coh / 2) : T.coh));",": real(g) ? T.has.disorg ? 1 : 2 : T.has.disorg ? Math.ceil(T.coh / 2) : T.coh));"),
("if (q && u.coh === was && u.coh < T.coh && dist(q, u) <= voiceOf(g, u.side) && !engaged(g, u)) u.coh++; if (u.coh === was && u.coh < T.coh &&","if (q && u.coh === was && u.coh < full && dist(q, u) <= voiceOf(g, u.side) && !engaged(g, u)) u.coh++; if (real(g) && u.coh === was && u.coh > 0 && u.coh < full && !engaged(g, u) && idle.some(t => t !== u && t.side === u.side && dist(t, u) <= 1)) u.coh++; if (u.coh === was && u.coh < full &&"),
("  say({ e: 'step', i: -3 }); for","  const idle = g.units.filter(t => !t.dead && !t.left && !t.run && !t.spent && !t.shot && !typeOf(t).gun && t.x >= 0); // fresh regiments: their neighbours take heart from them\n  say({ e: 'step', i: -3 }); for"),
("if (real(g)) { const gone = []; for (const u of g.units) { if (u.dead || u.x < 0) continue;","if (real(g)) { if (g.flee >= 0) for (const u of g.units) if (u.side === g.flee && !u.dead && u.x >= 0) { if (u.y === (u.side ? 0 : H - 1) && u.foe < 0) { lift(g, u); say({ e: 'leave', u: u.id, x: u.x, y: u.y }); u.x = u.y = -1; u.left = true; u.run = u.hold = false; if (u.coh < 1) u.coh = 1; } else if (u.coh <= 1 || u.hp * 2 <= typeOf(u).hp) u.coh = 0; }\n    const gone = [], after = []; for (const u of g.units) { if (u.dead || u.x < 0) continue;"),
("u.run = true; u.hold = false; if (chased) hurt(u, 1); if (u.dead) continue; if (first) gone.push(u);","if (first) u.scar = Math.min(2, (u.scar || 0) + 1); u.run = true; u.hold = false; const by = u.foe >= 0 ? g.units[u.foe] : null; if (chased) hurt(u, 1); if (u.dead) continue; if (first) gone.push(u);"),
("if (p.length > 1) { lift(g, u); drop(g, u, ...p[p.length - 1]); if (!u.back) u.f = u.side ? 0 : 4; } if (first","if (p.length > 1) { if (by && typeOf(by).horse) after.push([by, u, p]); lift(g, u); drop(g, u, ...p[p.length - 1]); if (!u.back) u.f = u.side ? 0 : 4; } if (first"),
("back: u.back, eng: engaged(g, u), first }); }\n","back: u.back, eng: engaged(g, u), first }); }\n    // horses that have broken somebody ride on after him until they are blown, unless the general is near enough to call them back\n    for (const [h, u, p] of after) { if (h.dead || h.run || h.foe >= 0 || h.back) continue; const q = genOf(g, h.side); if (q && dist(q, h) <= voiceOf(g, h.side)) continue; const from = [h.x, h.y], [X, Y] = p[1]; if (p.length < 3 || g.front[Y * W + X] >= 0 || !mayEnter(g, h, X, Y)) continue; const b = behind(g, h); lift(g, h); drop(g, h, X, Y); if (b) say1('up', b); h.f = toward(h, ...p[2]); h.tire = 3; h.hot = 0; say({ e: 'chase', u: h.id, p: [from, [X, Y]], x: X, y: Y, f: h.f }); if (!u.dead) hurt(u, 1); }\n"),
("if (u.shot) g.smoke[u.y * W + u.x] = 1; delete u.hot;","if (u.shot) { g.smoke[u.y * W + u.x] = 1; u.spent = true; } delete u.hot;"),
("const gone = lost.map((l, s) => l >= breakOf(g, s)); if (gone[0] || gone[1])","const gone = lost.map((l, s) => l >= breakOf(g, s)); if (real(g) && g.flee < 0 && gone[0] !== gone[1]) { g.flee = gone[0] ? 0 : 1; g.chase = CHASE + 1; say({ e: 'yield', side: g.flee }); }\n  if (g.flee >= 0) { if (--g.chase <= 0 || !g.units.some(u => u.side === g.flee && !u.dead && u.x >= 0)) g.over = { win: 1 - g.flee, why: 'break' }; } else if (gone[0] || gone[1])"),
("RULES = { UPS,","RULES = { YIELD, CHASE, cohOf, UPS,"),
])
ed('duel.js',[
("units: g.units.map(u => ({ ...u, side","flee: other(g.flee), units: g.units.map(u => ({ ...u, side"),
("+!!u.run, +u.used","+!!u.run, +u.spent, u.scar, +u.left, +u.used"),
("[g.turn, g.sky,","[g.turn, g.flee, g.chase, g.sky,"),
("|| u.dead || u.x < 0)) return null;","|| u.dead || u.left || u.x < 0)) return null;"),
("S.GOAL, S.LAST, S.BREAK,","S.GOAL, S.LAST, S.BREAK, S.YIELD, S.CHASE,"),
])
ed('ai.js',[
("mine = g.units.filter(u => u.side === side && !u.dead), foes = g.units.filter(u => u.side !== side && !u.dead && !u.back);","mine = g.units.filter(u => u.side === side && !u.dead && u.x >= 0), foes = g.units.filter(u => u.side !== side && !u.dead && !u.back && u.x >= 0);"),
("const c = { lanes,","const c = { lanes, home: g.flee === side ? side ? 0 : H - 1 : -1,"),
("  if (!T.gun && c.lanes.size)","  if (c.home >= 0) v = v * .4 - abs(y - c.home) * .6 * (hurtOf(u) + .5) + (y === c.home ? .8 : 0); // beaten: get away what can be saved, and cover it\n  if (!T.gun && c.lanes.size)"),
])
s=open('duel.js').read(); i=s.index("other = s =>"); print(s[i:i+60])
