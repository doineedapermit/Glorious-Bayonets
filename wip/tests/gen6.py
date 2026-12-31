import os,re
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[
("  cumber: ['Cumbersome',","  calm: ['In Hand', 'Halts and closes up after it has broken an enemy. It is never carried away'],\n  wild: ['Headlong', 'Always rides on after men it has broken, even with the general near. They lose 1 health more, but it is blown for three turns'],\n  cumber: ['Cumbersome',"),
("  team: { name: 'Strong Teams'","  hand: { name: 'Riding School', cost: 10, tip: 'Halts after it has broken an enemy, never carried away', ok: t => t.horse && !t.has.calm, tr: 'calm', no: 'wild' },\n  team: { name: 'Strong Teams'"),
("const q = genOf(g, h.side); if (q && dist(q, h) <= voiceOf(g, h.side)) continue; const from","const q = genOf(g, h.side), wild = typeOf(h).has.wild; if (typeOf(h).has.calm || !wild && q && dist(q, h) <= voiceOf(g, h.side)) continue; const from"),
("f: h.f }); if (!u.dead) hurt(u, 1); }","f: h.f }); if (!u.dead) hurt(u, wild ? 2 : 1); }"),
])
s=open('sim.js').read()
for k,t in dict(frCuir='calm',gbKgl='calm',ruCuir='calm',gbGreys='wild',gbDrag='wild',ruCos='wild',otDeli='wild',otTat='wild',otMam='wild').items():
    m=re.search(r"  %s: U_\(.*?, '([^']*)'(, \d+)?\),"%k,s); assert m,k
    L=m.group(0); i=L.rindex("'%s'"%m.group(1)); L2=L[:i+1+len(m.group(1))]+(' ' if m.group(1) else '')+t+L[i+1+len(m.group(1)):]; s=s.replace(L,L2); print(L2)
open('sim.js','w').write(s)
ed('desk.js',[
(", cumber: ['man', 'or'",", calm: ['halt', '', '', 'Halts after it has broken an enemy. Never carried away'], wild: ['quick', '', '', 'Always rides on after broken men, even with the general near: they lose 1 more, but it is blown for three turns', 1], cumber: ['man', 'or'"),
("mounts: 'man',","mounts: 'man', hand: 'halt',"),
])
