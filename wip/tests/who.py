import os
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:130]); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('art/table.js').read(); assert s.count("v.id === this.glow")==2
s=s.replace("v.id === this.glow","this.glow.has(v.id)").replace("this.ghosts = []; this.grid = 0;","this.ghosts = []; this.glow = new Set(); this.grid = 0;",1); assert "this.glow = new Set()" in s
open('art/table.js','w').write(s)
s=open('main.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
r("table.glow = mode === 'plan' || mode === 'deploy' ? sel : -1;","table.glow = new Set(sel >= 0 && (mode === 'plan' || mode === 'deploy') ? [sel] : []); if (mode === 'plan' && sel >= 0 && paired(P.units[sel])) table.glow.add(S.mateOf(P, P.units[sel]).id);")
r("if (v.id === table.glow && v.two)","if (table.glow.has(v.id) && v.two)")
# front / both / back
r(", ['pair', 'behind', 'Move as a pair', 'P', 'On: both regiments on the tile move on one order, as fast as the slower one. Off: only this one goes.']];","];")
r("TOOLS.forEach(([k, icon, name, key, text], i) => { if (k === 'pair' && (u.back || !S.behind(P, u))) return; const b =","TOOLS.forEach(([k, icon, name, key, text], i) => { const b =")
r(" || k === 'pair' && paired(u);",";")
r("  if (k === 'pair') return S.mateOf(P, u) ? '' : 'The other one cannot move now.';\n","")
r("if (k === 'pair') { alone = !alone; return fresh(); } ","")
r("// what a button can do now:","""// Two regiments on the chosen tile: who gets the order, the front one, the one behind, or both at once
const couple = () => { const u = mode === 'plan' && !busy ? P.units[sel] : null, a = u && mine(u) && u.x >= 0 ? S.who(P, u.x, u.y, 0) : null, b = a && S.behind(P, a); return b ? [a, b] : null; };
const PARTS = { front: ['Front', 'Only the front one gets the order'], both: ['Both', 'They move together on one order, as fast as the slower one'], back: ['Back', 'Only the one behind gets the order'] };
function part(k) { const l = couple(); if (!l) return; const [a, b] = l, t = k === 'back' ? b : a; tip(''); if (t.id !== sel) choose(t.id); alone = k === 'front'; fresh(); }
function parts() { const el = $('#part'), l = couple(); el.hidden = !l; if (!l) return; const [a, b] = l, now = sel === b.id ? 'back' : paired(a) ? 'both' : 'front', can2 = !!S.mateOf(P, a) && S.reach(P, a, 1).size > 0; el.innerHTML = ''; for (const k of ['front', 'both', 'back']) { const q = document.createElement('button'), off = k === 'both' && !can2; q.dataset.p = k; q.className = `${k === now ? 'on' : ''} ${off ? 'off' : ''}`; q.innerHTML = `<span>${(k === 'both' ? [a, b] : k === 'front' ? [a] : [b]).map(u => `<i style="background-image:url(${face(u.k)})"></i>`).join('')}</span><b>${PARTS[k][0]}</b>`; q.onclick = e => { e.stopPropagation(); off ? note('They cannot move together now.') : part(k); }; tipOn(q, off ? 'They cannot move together now' : PARTS[k][1], 'up'); el.append(q); } }
// what a button can do now:""")
r("sheet(); tray(); panel(); lesson(); }","sheet(); tray(); panel(); parts(); lesson(); }")
# arrows that end the way the men will face
r("let acts = [];","""// a march ends in the direction they will face. A turn of more than a quarter gets its own short arrow
const YAW = f => ART.yawOf(f), nose = (p, f, d = 27) => [p[0] + Math.cos(YAW(f)) * d, p[1] + Math.sin(YAW(f)) * d];
function march(c, tiles, f, kind, o) { const l = tiles.map(q => mid(...q)), e = l[l.length - 1], p = l[l.length - 2]; if (!p) return arrow(c, [nose(e, f, -10), nose(e, f)], kind, { ...o, from: 0, to: 0, w: 12 }); const w = Math.atan2(e[1] - p[1], e[0] - p[0]) - YAW(f), sharp = Math.cos(w) < -.1; if (!sharp) return arrow(c, [...l, nose(e, f)], kind, { ...o, to: 0 }); arrow(c, l, kind, { ...o, to: 14 }); arrow(c, [nose(e, f, -4), nose(e, f, 29)], kind, { ...o, from: 0, to: 0, w: 12 }); }
let acts = [];""")
r("arrow(c, [o.from, ...o.path].map(q => mid(q[0] + dx, q[1] + dy)), 'move', { a }); }","march(c, [o.from, ...o.path].map(q => [q[0] + dx, q[1] + dy]), o.to[j][2], 'move', { a }); } else if (o.k === 'form' && o.f != null) march(c, [o.at[j]], o.to[j][2], 'move', { a });")
r("for (const b of band(u)) { const dx = b.x - u.x, dy = b.y - u.y; arrow(c, [[u.x, u.y], ...reach.get(q.y * W + q.x)].map(p => mid(p[0] + dx, p[1] + dy)), 'ghost', { a: .9 }); }","{ const way = reach.get(q.y * W + q.x), f = S.swing(u, S.pathCost(u, [u.x, u.y], way), q.f == null ? heading(u, q.x, q.y) : q.f); for (const b of band(u)) { const dx = b.x - u.x, dy = b.y - u.y; march(c, [[u.x, u.y], ...way].map(p => [p[0] + dx, p[1] + dy]), f, 'ghost', { a: .9 }); } }")
open('main.js','w').write(s)
ed('index.html',[('<div id="duo" class="paper" hidden></div>','<div id="duo" class="paper" hidden></div>')])
