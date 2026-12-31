import os,re
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('main.js',[
("if (o.k === 'form') return S.canMan(u) && u.foe < 0","if (o.k === 'form') return (S.canMan(u) || o.form === 'square' && S.canSquare(u)) && u.foe < 0"),
("const idle = u => mine(u) && placed(u)","const idle = u => mine(u) && placed(u) && !u.run"),
("else if (S.canMan(u)) give({ k: 'form', us: band(u)","else if (S.canMan(u) || form === 'square' && S.canSquare(u)) give({ k: 'form', us: band(u, q => S.canMan(q) || form === 'square' && S.canSquare(q))"),
("fi = ['fire', 'hold', 'charge'].includes(k), free = fi ? S.canFire(u) : S.canMan(u);","fi = ['fire', 'hold', 'charge'].includes(k), free = fi ? S.canFire(u) : S.canMan(u) || k === 'form' && S.canSquare(u); if (u.run) return FLED;"),
("function bar_(u, k)","const FLED = 'These men are running. They take no orders until they have found their courage again.';\nfunction bar_(u, k)"),
("const line = el.querySelector('small'); S.formsOf(T).forEach","const line = el.querySelector('small'); (up || S.canMan(u) || !S.canSquare(u) ? S.formsOf(T) : ['square']).forEach"),
("u.foe >= 0 ? reach.size ? 'In melee.","u.run ? 'Running. No orders until they rally' : u.foe >= 0 ? reach.size ? 'In melee."),
("function whyNot(u, t) { if (!S.canFire(u))","const ownIn = (u, t) => { const n = S.dist(u, t); for (let i = 1; i < n; i++) { const q = S.at(P, Math.round(u.x + (t.x - u.x) * i / n), Math.round(u.y + (t.y - u.y) * i / n)); if (q && q.side === u.side) return true; } return false; };\nfunction whyNot(u, t) { if (u.run) return FLED; if (!S.canFire(u))"),
("return S.inArc(u, t.x, t.y) ? 'Something blocks the view.'","return S.inArc(u, t.x, t.y) ? ownIn(u, t) ? S.typeOf(u).gun ? 'Your own men stand in the way. Clear a lane, or put the guns on a hill.' : 'Your own men stand in the way.' : 'Something blocks the view.'"),
("T.horse && t.form === 'square' ? 'A square stops horses' : ''","T.horse && t.form === 'square' ? 'A square stops horses' : k === 'charge' && S.firm(P, u, t) ? 'They are steady and have kept their fire: horses will not break them from the front' : '', k === 'shot' && T.has.canister && S.dist(u, t) < 3 ? `Canister +${S.dist(u, t) === 1 ? 2 : S.real(P) ? 1 : 0}` : '', k === 'shot' && S.real(P) && u.hp * 2 <= T.hp ? 'Half the men are gone −1' : '', k === 'shot' && S.real(P) && T.gun && S.typeOf(t).gun && t.form !== 'limb' && S.dist(u, t) > 1 ? 'Guns are small targets −1' : ''"),
("S.dist(u, t) > 1 && (P.smoke[u.y * W + u.x] ||","S.dist(u, t) > 1 && (!T.gun && P.smoke[u.y * W + u.x] ||"),
("k === 'shot' && !T.gun && g.sky === 'rain' ? 'Wet powder −1' : ''","k === 'shot' && g.sky === 'rain' ? !T.gun ? 'Wet powder −1' : !T.has.lob && S.dist(u, t) > 1 ? 'Soft ground −1' : '' : ''"),
("${FORMS[u.form].name.toLowerCase()}</p>${seals(T)}","${u.run ? '<b class=\"bad\">running</b>' : FORMS[u.form].name.toLowerCase()}</p>${seals(T)}"),
("waver = v.coh === 0 && v.hp > 0;","ran = busy ? v.run : ((mode === 'plan' ? P : g).units[v.id] || v).run, waver = v.coh === 0 && v.hp > 0 && !ran;"),
("c.fillStyle = v.side ? '#76261b' : '#2a4468'; round(c, X, Y, h * 1.12","c.fillStyle = ran ? '#5d574c' : v.side ? '#76261b' : '#2a4468'; round(c, X, Y, h * 1.12"),
("gone ? 'dead w4' : hurt(v.hp, T.hp)}","gone ? 'dead w4' : hurt(v.hp, T.hp)} ${!gone && v.run ? 'run' : ''}"),
("? ', lost' : wait","? ', lost' : v.run ? ', running' : wait"),
("n === -3 ? 'Regiments with no enemy next to them recover'","n === -3 ? 'Broken men run. The others catch their breath'"),
("if (n === -3) { light(new Map(ev.map(e => [e.u, 'act']))); await wait(.7); } }","if (n === -3) { light(new Map(ev.map(e => [e.u, 'act']))); await wait(ev.some(e => e.e === 'rout') ? 1.7 : .7); } }"),
("pop(v.x, v.z, 'Falls back', '#f0dda0'); table.go(","pop(v.x, v.z, step === 99 ? 'Thrown back' : 'Falls back', '#f0dda0'); table.go("),
("else if (out === 'stand' && v)","else if (out === 'rout' && v) { const n = e.p.length - 1; v.run = true; v.coh = 0; if (e.first) { noise('waver', v, 1); pop(v.x, v.z, v.t.gun ? 'The gunners run' : 'They break and run', v.side ? '#cfe0b8' : '#ffb3a3', 1); } if (n) { noise(v.t.horse ? 'hooves' : 'steps', v, .8, 1.2); table.go(e.u, e.p, { X: e.x, Y: e.y, f: e.f, back: !!e.back, foe: !!e.eng }, n * (v.t.horse ? .5 : .8)); } else table.settle(e.u); } else if (out === 'stand' && v)"),
("else if (out === 'rally' && v) v.coh = e.coh;","else if (out === 'rally' && v) { if (v.run && e.coh > 0) { v.run = false; pop(v.x, v.z, 'They rally', v.side ? '#ffb3a3' : '#cfe0b8', 1); noise('rally', v, .8); table.settle(e.u); } v.coh = e.coh; }"),
("v.hp = u.hp; v.coh = u.coh; table.settle(","v.hp = u.hp; v.coh = u.coh; v.run = !!u.run; table.settle("),
("when: () => g.units.some(u => u.dead), s: () => `<b>Panic spreads.</b> When a regiment is destroyed, its neighbours lose 2 morale. Strike next to a broken regiment, and do not crowd your own.`","when: () => g.units.some(u => u.run && !u.dead), s: () => `<b>Men without morale run.</b> They take no orders until they rally, and they rally fastest near the general. If you follow close behind they cannot stop. Keep a fresh regiment behind your line to fill the hole.`"),
("{ id: 'far', icon: 'reach'","{ id: 'lane', icon: 'gun', when: () => own_(u => S.typeOf(u).gun && !S.typeOf(u).has.lob && u.form !== 'limb' && P.units.some(e => e.side === 1 && !e.dead && S.inArc(u, e.x, e.y) && S.dist(u, e) <= S.rangeTo(u, e.x, e.y) && !S.canShootAt(P, u, e.x, e.y) && ownIn(u, e))), s: () => `<b>Cannon cannot fire through your own men.</b> Leave a gap in the line in front of them, or put them on a hill. Howitzers fire over everybody.` },\n  { id: 'far', icon: 'reach'"),
("s.ways !== 12","s.ways !== 13"),
])
s=open('main.js').read(); print('ways',re.findall(r'ways: \d+',s)); s=s.replace('ways: 12','ways: 13'); open('main.js','w').write(s)
ed('desk.js',[
("+1 damage when it shoots. Rain does not spoil its fire'","+1 damage when it shoots'"),
("'+2 damage to enemies right in front'","'+2 damage to enemies right in front, +1 two tiles away'"),
("'Fires over regiments, woods and houses. Cannot hit a neighbouring tile'","'Fires over regiments, woods and houses'"),
("a general to keep safe, tired men, cartridges that run out, smoke, panic and weather.","a general to keep safe, men who break and run, tired men, smoke and weather."),
("Morale: 'Takes the damage before the men do. Comes back when no enemy is next to it'","Morale: 'Takes the damage before the men do. At 0 they run. Comes back when no enemy is next to it'"),
])
ed('art/table.js',[
("const { l, k } = share(v.t, v.form, v.men.length, v.back, v.two, v.foe), c = cos(v.yaw)","const { l, k } = share(v.t, v.form, v.men.length, v.back, v.two, v.foe), wild = v.run ? 1 : 0, c = cos(v.yaw)"),
("+ (fray && first ? sin(m.p * 90) * 1.6 : 0);","+ (fray && first ? sin(m.p * 90) * 1.6 : 0); if (wild) { A = A * .8 + sin(m.p * 77) * 11; B = B * .9 + sin(m.p * 131) * 9; }"),
])
s=open('art/table.js').read()
i=s.index('  lay(v, now)'); j=s.index('\n',i); L=s[i:j]; L2=L.replace('first = a > top_ - 4, A = a * k','first = a > top_ - 4; let A = a * k'); assert L!=L2; s=s[:i]+L2+s[j:]; open('art/table.js','w').write(s)
open('style.css','a').write(".reg.run .pic{filter:grayscale(.85) brightness(.6)}.reg.run{opacity:.85}\n")
