import os
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[
("99, 4, 4, 0, 4, 'melee wild'","99, 4, 4, 0, 4, 'melee'"),
("126, 6, 4, 0, 3, 'rush', 6)","126, 6, 4, 0, 3, 'rush calm', 6)"),
("132, 6, 4, 0, 4, 'rush rugged', 4)","132, 6, 4, 0, 4, 'rush rugged wild', 4)"),
("calm: ['In Hand', 'Halts and closes up after it has broken an enemy. It is never carried away']","calm: ['In Hand', 'Halts and closes up after it has beaten an enemy. It is never carried away']"),
("wild: ['Headlong', 'Always rides on after men it has broken, even with the general near. They lose 1 health more, but it is blown for three turns']","wild: ['Headlong', 'Always rides on after beaten men, unless the general rides with it. They lose 1 health more, but it is blown for three turns']"),
("tip: 'Halts after it has broken an enemy, never carried away'","tip: 'Halts after it has beaten an enemy, never carried away'"),
("!!t.hold && !t.run && t.coh","!!t.hold && g.sky !== 'rain' && !t.run && t.coh"),
("{ const T = typeOf(u), V = typeOf(t); if (T.horse && t.form === 'square' || firm(g, u, t)) return 0;","{ const T = typeOf(u), V = typeOf(t); if (T.horse && t.form === 'square') return g.sky === 'rain' && T.has.lance ? 1 : 0; if (firm(g, u, t)) return 0;"),
("&& g.sky !== 'rain' ? behind(g, t) : null;","&& g.sky !== 'rain' && !(land(t.x, t.y) === 'H' && land(u.x, u.y) !== 'H') ? behind(g, t) : null;"),
("dist(u, t) === 1 ? 2 : real(g) && dist(u, t) === 2 ? 1 : 0 : 0)","dist(u, t) === 1 ? 2 : real(g) && dist(u, t) <= (T.range > 4 ? 3 : 2) ? 1 : 0 : 0)"),
("canister: ['Canister', '+2 damage to neighbouring tiles, +1 two tiles away']","canister: ['Canister', '+2 damage to neighbouring tiles, +1 two tiles away, with heavy guns three']"),
("t.horse ? t.hp < 6 ? 400 : 600 :","t.horse ? t.hp < 6 ? 300 : 400 :"),
("t.horse = t.cls === 'cav' || t.cls === 'heavy';","t.horse = t.cls === 'cav' || t.cls === 'heavy'; if (['frLancer', 'ruUhl', 'ruCos'].includes(k.split('+')[0]) || t.up === 'lance') t.has.lance = 1;"),
("// ---------- one turn ----------","// who is carried away after a success, and who rallies: the well drilled always, others if the general is near or a fresh regiment of horse stands ready behind them, the wild only if the general rides with them\nconst rallies = (g, h) => { const q = genOf(g, h.side), T = typeOf(h).has; if (T.calm) return true; if (T.wild) return !!q && dist(q, h) === 0; return !!q && dist(q, h) <= voiceOf(g, h.side) || g.units.some(t => t !== h && !t.dead && !t.left && !t.run && !t.moved && t.foe < 0 && t.side === h.side && typeOf(t).horse && t.x >= 0 && dist(t, h) > 0 && dist(t, h) <= 3); };\n\n// ---------- one turn ----------"),
("const q = genOf(g, h.side), wild = typeOf(h).has.wild; if (typeOf(h).has.calm || !wild && q && dist(q, h) <= voiceOf(g, h.side)) continue; const from","const wild = typeOf(h).has.wild; if (rallies(g, h)) continue; const from"),
("hurt(lose, 1);","hurt(lose, 1); { const h = lose === a ? b : a; if (typeOf(h).horse && !h.dead && !lose.dead && !h.back && !rallies(g, h)) { h.tire = 3; h.hot = 0; say({ e: 'chase', u: h.id, p: [[x, y], [x, y]], x, y, f: h.f }); hurt(lose, typeOf(h).has.wild ? 2 : 1); } }"),
("RULES = { YIELD,","RULES = { rallies, YIELD,"),
])
ed('duel.js',[("S.lateForms, S.screened,","S.lateForms, S.rallies, S.screened,")])
ed('main.js',[
("T.horse && t.form === 'square' ? 'A square stops horses'","T.horse && t.form === 'square' ? c.charge ? 'Wet muskets: lances reach into the square' : 'A square stops horses'"),
("`Canister +${S.dist(u, t) === 1 ? 2 : S.real(P) ? 1 : 0}`","`Canister +${S.dist(u, t) === 1 ? 2 : 1}`"),
("k === 'shot' && T.has.canister && S.dist(u, t) < 3 ?","k === 'shot' && T.has.canister && S.dist(u, t) < (!S.real(P) ? 2 : T.range > 4 ? 4 : 3) ?"),
])
ed('desk.js',[
("+1 two tiles away'","+1 two tiles away, with heavy guns three'"),
("'Halts after it has broken an enemy. Never carried away'","'In hand: rallies after every success, never carried away'"),
("'Always rides on after broken men, even with the general near: they lose 1 more, but it is blown for three turns'","'Headlong: rides on after beaten men unless the general rides with it. They lose 1 more, but it is blown for three turns'"),
])
s=open('README.md').read()
a="Cavalry that breaks somebody rides on after him, unless the general is near."; assert a in s
s=s.replace(a,"Cavalry that beats somebody rides on after him and is blown for three turns. *In hand* regiments always rally, *Headlong* ones only if the general rides with them, all others if he is near or a fresh regiment of horse stands within 3 tiles.")
s=s.replace("+1 two tiles away. Round shot","+1 two tiles away, heavy guns also at three. Round shot").replace("Open order does not stop it.","Not when it is fired up a hill or into wet ground. Open order does not stop it.").replace("throws horses back from its front.","throws horses back from its front, but not in the rain. In the rain lancers can also hurt a square.")
a="- **Squares:**"; s=s.replace(a,"- **Each army:** French charges do +1 on men hit by cannon this turn or the last, and skirmishers beside a French column take 1 off musket fire. Russian foot two deep on a tile feels half the panic. Ottoman foot and guns that stay put for two turns have cover 1 in front, and Ottoman horse thrown back goes two tiles and loses nobody.\n"+a,1)
open('README.md','w').write(s)
