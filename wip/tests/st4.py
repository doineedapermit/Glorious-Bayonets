import os,re
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('ai.js',[
("  const idea = u => { const T","""  // before the first shot: the plan of battle. The line goes forward abreast, each on his own ground, guns where they can see, horse on the wings, the best kept back
  if (g.turn === 1 && level >= .3) { const up = side ? 1 : -1, fwd = clampY(Math.round(H / 2 - up * (push > 1.05 ? 0 : push > .85 ? 1 : 2))), taken = new Set(), line = mine.filter(u => S.typeOf(u).foot).sort((a, b) => a.x - b.x || a.id - b.id), keep = new Set(line.slice().sort((a, b) => worth(b) - worth(a) || a.id - b.id).slice(0, line.length > 9 ? 3 : line.length > 5 ? 2 : 1).map(u => u.id)), send = (u, X, Y, near = 3) => { let b = null; for (let y = max(0, Y - 3); y <= min(H - 1, Y + 3); y++) for (let x = max(0, X - near); x <= min(W - 1, X + near); x++) { const k = y * W + x; if (taken.has(k) || !S.mayEnter(g, u, x, y)) continue; const v = abs(x - X) * 1.1 + abs(y - Y) * .8 + ((y - Y) * up > 0 ? .5 : 0) - S.cover(g, x, y) * .35 - (S.typeOf(u).gun ? S.land(x, y) === 'H' ? 1.6 : 0 : S.land(x, y) === 'H' ? .5 : 0) - (MAP.goals.some(q => q.x === x && q.y === y) && S.typeOf(u).foot ? 1.6 : 0) + (S.stops(u, x, y) ? 1 : 0) + (R() - .5) * noise * .3; if (!b || v < b.v - 1e-9) b = { v, x, y }; } if (!b) return; taken.add(b.y * W + b.x); if (b.x === u.x && b.y === u.y) return; out.push({ k: 'go', us: [u.id], at: [[b.x, b.y]] }); };
    const front = line.filter(u => !keep.has(u.id)), dests = new Map(); MAP.goals.forEach(q => { if ((q.y - fwd) * up > 2) return; const b = front.filter(u => !dests.has(u.id) && S.allows(S.typeOf(u), S.land(q.x, q.y))).sort((a, b) => abs(a.x - q.x) - abs(b.x - q.x) || a.id - b.id)[0]; if (b && abs(b.x - q.x) <= 5) { dests.set(b.id, q); taken.add(q.y * W + q.x); out.push({ k: 'go', us: [b.id], at: [[q.x, q.y]] }); } });
    for (const u of front) if (!dests.has(u.id)) send(u, u.x, fwd); for (const u of mine) { const T = S.typeOf(u); if (T.gun) send(u, u.x, clampY(fwd - up), 2); else if (T.horse) send(u, u.x < W / 2 ? min(u.x, 2) : max(u.x, W - 3), clampY(fwd - up * 2)); else if (keep.has(u.id)) send(u, Math.round((u.x + W / 2) / 2), clampY(fwd - up * 3)); } return out; }
  const idea = u => { const T"""),
("const d = max(abs(u.x - q.x), abs(u.y - q.y)) + min(9, detour(u, i, u.x, u.y)), same","const d = max(abs(u.x - q.x), abs(u.y - q.y)) + max(0, abs(u.x - q.x) - 2) * 1.5 + min(9, detour(u, i, u.x, u.y)), same"),
("const f = S.flank(t, u.x, u.y); v += f * .35;","const f = S.flank(t, u.x, u.y); v += f * .35; v -= max(0, abs(u.x - t.x) - (T.horse ? 4 : 2)) * .45; // he fights those in front of him, not on the other wing"),
("function general(g0,","const clampY = y => max(0, min(H - 1, y));\nfunction general(g0,"),
])
ed('main.js',[
("`until ${clockAt(S.LAST + 1)}, first to ${S.GOAL}`","`${innerWidth < 700 ? '' : `until ${clockAt(S.LAST + 1)}, `}first to ${S.GOAL}`"),
("`${idle_.length} regiments have done what you asked` : `${typeName(idle_[0])} has done what you asked`","`${idle_.length} regiments await orders` : `${typeName(idle_[0])} await orders`"),
("$('#bFlow').hidden = !flow; $('#bFlow').disabled = false; $('#bFlow').textContent = 'Stop here';","$('#bStop').hidden = !flow; $('#bStop').disabled = false;"),
("flow = false; $('#bFlow').disabled = true; return;","flow = false; $('#bStop').disabled = true; return;"),
("$('#bFlow').hidden = true; if (g.over)","$('#bStop').hidden = true; if (g.over)"),
(" $('#bFlow').hidden = !staffed() || !!duel; $('#bFlow').textContent = 'Let it run'; $('#bFlow').disabled = false;"," $('#bFlow').hidden = !staffed() || !!duel; $('#bOrders').hidden = staffed();"),
("$('#bFlow').blur(); };","$('#bFlow').blur(); }; $('#bStop').onclick = runOn;"),
("() => busy ? '' : 'The battle","'The battle"),
("table.gridTo = 1; fresh(); fit(); load(0);","$('#bFlow').hidden = true; table.gridTo = 1; fresh(); fit(); load(0);"),
])
ed('index.html',[('<button id="bFlow" hidden>Let it run</button><button id="bSkip"','<button id="bStop" hidden>Stop here</button><button id="bSkip"'),('<button id="bGo" class="main">','<button id="bFlow" hidden>Let it run</button><button id="bGo" class="main">')])
ed('desk.js',[("[0, 'Step by step']","[0, 'Steps']")])
s=open('style.css').read()
i=s.index('\n#bFlow{'); s=s[:i]+'\n#bStop{height:48px;align-self:center;flex:none;margin-left:auto}#bStop:not([hidden])~#bSkip{margin-left:0}.reg .do.kept{opacity:.62}.field.how label{white-space:nowrap}.field.how .seg{flex:none}.field.how button{white-space:nowrap}@media(max-width:699px){.how label{display:none}}\n'
print([l[:200] for l in s.split('\n') if '#bSkip' in l])
open('style.css','w').write(s)
