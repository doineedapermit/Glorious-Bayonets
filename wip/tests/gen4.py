import os
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[("u.left = true; u.run","u.left = u.back = true; u.run")])
ed('tools/check.js',[("for(const u of g.units){const k","for(const u of g.units){if(u.left){if([g.front,g.back,g.att,g.att2].some(l=>l.includes(u.id)))bad++,console.log('gone but on board');continue}const k")])
ed('main.js',[
("const mine = u => !!u && u.side === 0 && !u.dead","const mine = u => !!u && u.side === 0 && !u.dead && !u.left"),
("gone = busy ? !table.v.has(u.id) : u.dead,","away = u.left && !(busy && table.v.has(u.id)), gone = !away && (busy ? !table.v.has(u.id) : u.dead),"),
("st = [0, 1, 2, 3].map(f => gone ||","st = [0, 1, 2, 3].map(f => gone || away ||"),
("${!gone && v.run ? 'run' : ''}","${away ? 'away' : !gone && v.run ? 'run' : ''}"),
("wait = mode === 'plan' && !u.dead &&","wait = mode === 'plan' && !u.dead && !away &&"),
("? ', lost' : v.run ?","? ', lost' : away ? ', left the field safely' : v.run ?"),
("table.kill(u.id); } else if (v) { v.hp","table.kill(u.id); } else if (u.left) table.v.delete(u.id); else if (v) { v.hp"),
("else if (out === 'stand' && v)","else if (out === 'leave' && v) { pop(v.x, v.z, 'Gets away', v.side ? '#ffb3a3' : '#cfe0b8'); table.v.delete(e.u); } else if (out === 'chase' && v) { pop(v.x, v.z, 'Carried away', '#f0dda0'); noise('hooves', v, .8, .8); table.go(e.u, e.p, { X: e.x, Y: e.y, f: e.f, back: false, foe: false }, .6); } else if (out === 'yield') { noise(e.side ? 'take' : 'lost', { x: W * Q / 2, z: H * Q / 2 }, 1); note(e.side ? `<b>The ${ARMY[g.nations[1]]} army gives way.</b> Ride them down: you have ${S.CHASE} turns.` : `<b>Your army gives way.</b> Cover the retreat: whoever reaches your edge of the field in ${S.CHASE} turns is saved.`, 7000); } else if (out === 'stand' && v)"),
("break: w === 0 ? `The ${ARMY[him]} army has broken and leaves the field to you.` : w === 1 ? 'Your army has broken and leaves the field.'","break: S.real(g) && w >= 0 ? (l => w === 0 ? `The ${ARMY[him]} army ${l < .6 ? 'leaves the field in good order' : l < .75 ? 'is beaten and leaves the field' : 'is destroyed. Few got away'}.` : `Your army ${l < .6 ? 'leaves the field in good order, to fight another day' : l < .75 ? 'is beaten and leaves the field' : 'is destroyed. Few got away'}.`)(S.lossOf(g, 1 - w)) : w === 0 ? `The ${ARMY[him]} army has broken and leaves the field to you.` : w === 1 ? 'Your army has broken and leaves the field.'"),
("or whoever destroys ${S.BREAK * 100}% of the enemy army.`","or whoever breaks the enemy army: it gives way when it has lost ${(g && S.real(g) ? S.YIELD : S.BREAK) * 100}%.`"),
("Morale comes back when no enemy is next to the regiment.'","Morale comes back when no enemy is next to the regiment. Without any, men run.'"),
("Both lose men every turn and cannot rest or shoot. A second regiment can join in. To leave, step back.'","In the open the side with less morale is soon thrown back. In a village, a redoubt or on a bridge it goes on, turn after turn. A second regiment can join in.'"),
("`<b>Men without morale run.</b>","`<b>Men without morale run,</b> and they are never quite as brave again."),
(" They take no orders until they rally, and they rally fastest near the general. If you follow close behind they cannot stop. Keep a fresh regiment behind your line to fill the hole.`"," They take no orders until they rally, soonest near the general.` },\n  { id: 'fresh', icon: 'behind', when: () => g.turn > 2 && own_(u => u.spent && u.coh < S.cohOf(u)) && own_(u => !u.spent && !S.typeOf(u).gun), s: () => `<b>Fresh regiments give heart.</b> One that has not fought yet, with the small plume on its tag, brings back 1 morale a turn to each neighbour, even close to the enemy. Keep some back.`"),
])
s=open('main.js').read()
# plume on the tag of a fresh regiment
a="const x0 = X + h * 1.12 + 2.5, bw"; assert s.count(a)==1
s=s.replace(a,"if (fresh_) { c.fillStyle = '#f3e7c4'; c.strokeStyle = 'rgba(18,12,7,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X + w - 5, Y + 1); c.quadraticCurveTo(X + w - 10, Y - h * .5, X + w - 4, Y - h * .7); c.quadraticCurveTo(X + w + 1, Y - h * .4, X + w - 5, Y + 1); c.fill(); c.stroke(); } "+a)
a="ran = busy ? v.run"; s=s.replace(a,"unit = (mode === 'plan' ? P : g).units[v.id], fresh_ = !busy && mode === 'plan' && g.turn > 1 && S.real(g) && unit && !unit.spent && !unit.run && !v.t.gun, "+a)
open('main.js','w').write(s)
open('style.css','a').write(".reg.away{pointer-events:none;opacity:.4}\n")
