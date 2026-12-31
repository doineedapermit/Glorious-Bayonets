import re,os
os.chdir('/home/user/glorious-bayonets')
s=open('sim.js').read()
i=s.index("const swing = "); j=s.index(";",s.index("(u.f + 6) % 8",i))+1
# comment above it
k=s.rfind("\n",0,i); k0=s.rfind("\n",0,k)
print('COMMENT',s[k0:k][:300])
s=s[:k0]+"\n// a regiment may turn any way it likes at the end of its march\nconst swing = (u, cost, f) => f;"+s[j:]
open('sim.js','w').write(s)
s=open('main.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
# no more compass, no more limit
i=s.index("// the ways a regiment can still turn to"); j=s.index("// the gold arrow in front of the chosen regiment",i); s=s[:i]+"""// Turning by pointing: after a tile is picked, or a second click on a regiment, it looks at the cursor until the next click
let spin = null; const spinning = () => { const u = spin && mode === 'plan' && !busy && P && P.units[spin.id]; return u && sel === spin.id && u.x === spin.x && u.y === spin.y ? u : null; };
function startSpin(u, e = eyes) { spin = { id: u.id, x: u.x, y: u.y, at: e.slice(), live: false }; sub = null; hover = aimed = null; tip(''); fresh(); }
const endSpin = () => { spin = aimed = null; choose(-1); };
// where the cursor points: a way to face, or another regiment of yours that is to be picked next
function point(X, Y, tap) { const u = spinning(), [a, b] = table.ground(X, Y), dx = a - (u.x + .5) * Q, dy = b - (u.y + .5) * Q, d = Math.hypot(dx, dy) / Q; const o = d > .85 && pickAt(...aim(X, Y)); if (o && mine(o) && o.id !== u.id && !(S.mateOf(P, u) || {}).id !== o.id) return { next: o }; if (tap ? d < .42 : d < .2) return {}; if (!tap && !spin.live) { if (Math.hypot(X - spin.at[0], Y - spin.at[1]) < 9) return {}; spin.live = true; } return { f: headingTo(dx, dy) }; }
function spinTo(X, Y) { const u = spinning(), q = point(X, Y), f = q.f; if ((aimed ? aimed.f : null) === (f == null ? null : f)) return; aimed = f == null ? null : { x: u.x, y: u.y, f, turn: 1 }; ghosts(); }
function spinClick(X, Y, tap) { const u = spinning(), q = point(X, Y, tap); aimed = null; if (q.next) { spin = null; return choose(q.next.id); } if (q.f != null && q.f !== u.f) { SOUND.tap(); faceTo(q.f); } endSpin(); }
"""+s[j:]
r("  if (!up && !pick) box[1].before(rose(u));\n","")
i=s.index("function turned(id, f)"); j=s.index("\n",i); s=s[:i]+s[j+1:]
r("replay(); turned(sel, f); }","replay(); }")
r("turned(u.id, f); return choose(-1); } const had","return after(u.id, f); } const had")
r("if (orders.length > had) { turned(u.id, f); choose(-1); } } // once it has its move it is let go, ready for the next one","if (orders.length > had) after(u.id, f); }\n// it has its move: now it looks at the cursor, unless the way was given already\nfunction after(id, f) { const u = P.units[id]; f == null && canTurn(u) ? startSpin(u) : choose(-1); }")
r("function choose(id) {","function choose(id) { spin = null;")
# a second click on a regiment turns it
r("return u.back || u.foe >= 0 ? 0 : faceTo((u.f + 1) % 8); }","return u.back || u.foe >= 0 ? 0 : canTurn(u) ? startSpin(u) : note('This regiment has already used its maneuver order.'); }")
# pointer
r("|| mode === 'setup') return; if (!e.button && onGrab(","|| mode === 'setup') return; if (spinning()) { eyes = [e.clientX, e.clientY]; return; } if (!e.button && onGrab(")
r("if (e.pointerType === 'mouse' && g && !busy) { holds =","if (e.pointerType === 'mouse' && g && !busy) { if (spinning()) { cv.style.cursor = 'crosshair'; return spinTo(e.clientX, e.clientY); } holds =")
r("return; tip(''); if (d.button === 2) { if (busy","return; tip(''); if (spinning()) { if (d.far) return; return d.button === 2 ? endSpin() : spinClick(e.clientX, e.clientY, e.pointerType !== 'mouse'); } if (d.turn && !d.far) return startSpin(P.units[sel], [e.clientX, e.clientY]); eyes = [e.clientX, e.clientY]; if (d.button === 2) { if (busy")
# what is drawn while it looks round
r("const l = [], add = (u, x, y, f, fade, back = false) => l.push({ k: u.k,","const l = [], shown = aimed && aimed.turn ? (manOf(sel) || { us: [sel] }).us : [], add = (u, x, y, f, fade, back = false) => l.push({ k: u.k,")
r("add(u, u.x, u.y, u.f, .42, u.back);","add(u, u.x, u.y, shown.includes(u.id) ? aimed.f : u.f, spin && u.id === sel ? .7 : .42, u.back); else if (mine(u) && !u.back && (shown.includes(u.id) ? aimed.f : u.f) !== g.units[u.id].f) add(u, u.x, u.y, shown.includes(u.id) ? aimed.f : u.f, .6);")
r("return; } if (mode !== 'plan') return; const u = P.units[sel];","return; } if (mode !== 'plan') return; const u = P.units[sel], end = (o, j) => aimed && aimed.turn && o === manOf(sel) ? aimed.f : o.to[j][2];")
r("[q[0] + dx, q[1] + dy]), o.to[j][2], 'move'","[q[0] + dx, q[1] + dy]), end(o, j), 'move'")
r("march(c, [o.at[j]], o.to[j][2], 'move', { a })","march(c, [o.at[j]], end(o, j), 'move', { a })")
r("way(v, ART.yawOf(next.f))","way(v, ART.yawOf(aimed && aimed.turn && next.id === sel ? aimed.f : next.f))")
r("if (drag && drag.turn || holds) for","const on = drag && drag.turn || holds || spin; if (on) for")
r("head(f, s * .55, '#e9dcbc', 2.5)","head(f, s * .62, '#e9dcbc', 2.5)")
r("head(q.f, s * (holds || drag && drag.turn ? 1.2 : 1)","head(q.f, s * (on ? 1.3 : 1)")
s=s.replace("at(f, GRAB)","at(f, spin ? .74 : GRAB)")
r("if (!sub || sub.k === 'move') for (const [k] of reach)","if (!spin && (!sub || sub.k === 'move')) for (const [k] of reach)")
r("const say = up ? sub ? 'Pick a formation' : FORMS[u.form].name : sub ?","const say = up ? sub ? 'Pick a formation' : FORMS[u.form].name : spin ? touch ? 'Tap the side it should face' : 'Point where it should face, then click' : sub ?")
r("move: touch ? 'Pick a tile. Tap them again to turn' : 'Pick a tile, hold and pull to turn'","move: 'Pick a tile'")
r("To turn it, <b>tap the regiment</b> and then a side of the compass. Turning is part of the move and costs nothing extra.","After you pick a tile, <b>tap the side</b> it should face. To turn one that stands still, tap it twice, then tap the side.")
r("Next time, <b>hold the mouse on the tile and pull</b> toward the side they should face. Or click the regiment and pull its gold arrow.","After you click a tile it <b>looks at your cursor</b>: click again to set that. To turn one that stands still, click it twice, then point and click.")
r("Pick a tile, hold and pull to choose where they face.","Pick a tile, then point where they should face and click.")
open('main.js','w').write(s)
c=open('style.css').read(); c=''.join(l+'\n' for l in c.rstrip('\n').split('\n') if '#rose' not in l); open('style.css','w').write(c)
d=open('README.md').read(); d=d.replace("- Turning up to a quarter is free on the march.","- A regiment can face any way at the end of its march.").replace("Turn a regiment with the compass, the gold arrow in front of it, or Q and E.","After you click a tile the regiment looks at the cursor, and the next click sets it. To turn one that stands still, click it twice, then point and click. Q and E work too."); open('README.md','w').write(d)
