import re,os
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs,lines=()):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    for k in lines:
        l=[x for x in s.split('\n') if x.startswith(k)]; assert len(l)==1,(p,k,len(l)); s=s.replace(l[0]+'\n','')
    open(p,'w').write(s)
s=open('sim.js').read(); print(re.findall(r'.{60}ammoOf = .{120}',s))
ed('sim.js',[(" t.am = t.gun ? 6 : t.range ? 4 : 0;",""),(" am: t.am,",""),(" if (taught(g, u, 'pouches') && t.am) { u.more = 1; u.am++; }",""),(" || u.am <= 0) return false;",") return false;"),(" && u.am > 0 && dist(u, t)"," && dist(u, t)"),("if (real(g)) { u.am--; u.shot = true; }","if (real(g)) u.shot = true;"),(" else if (typeOf(u).am && u.am < ammoOf(u) && !g.units.some(t => !t.dead && t.side !== u.side && dist(t, u) <= 2)) u.am = Math.min(ammoOf(u), u.am + 2);",""),(" ammoOf, sideOf"," sideOf")],["  pouches:"])
s=open('sim.js').read(); s=re.sub(r",? ?(const )?ammoOf = u => [^,;]+(?=[,;])",lambda m:'' if not m.group(1) else m.group(0),s); open('sim.js','w').write(s); print([m for m in re.findall(r'.{40}(?:ammo|\.am\b).{60}',s)])
ed('ai.js',[(" && u.am > 0 &&"," &&")]); 
s=open('duel.js').read(); s=s.replace(" && u.am > 0 ?"," ?").replace(" S.ammoOf,",""); open('duel.js','w').write(s)
ed('desk.js',[("'tired', 'ammo', ","'tired', "),(" Cartridges: 'Volleys it can still fire. A turn of rest away from the enemy brings 2 back',",""),("u && u.am != null && S.MAP.sky","u && S.MAP.sky"),("${t.am ? line(u.am < 2 ? 'c7 low' : 'c7', 'ammo', u.am, S.ammoOf(u), 'Cartridges') : ''}","")])
s=open('main.js').read()
s=re.sub(r"if \(S\.typeOf\(u\)\.range && !u\.am\) return 'It has no cartridges[^']*'; ","",s); s=re.sub(r" if \(\['fire', 'hold'\]\.includes\(k\) && T\.range && !u\.am\) return '[^']*';","",s)
s=s.replace("(S.typeOf(u).range && !u.am ? ', out of cartridges' : u.tire >= S.TIRED ? ', tired' : '')","(u.tire >= S.TIRED ? ', tired' : '')").replace("if (mode !== 'battle' && q && v.t.am && q.am < 2) bad.push(['ammo', q.am ? '#a86a14' : '#93281b']); ","").replace("'star', 'ammo', 'tired', 'smoke'","'star', 'tired', 'smoke'").replace(" && u.foe < 0 && u.am > 0;"," && u.foe < 0;")
s=re.sub(r"\['ammo', '<b>Cartridges:[^']*'\],\s*","",s); s=re.sub(r"  \{ id: 'ammo'[^\n]*\n","",s); s=s.replace('ways: 11','ways: 12')
# the handle sits on the edge of the regiment's own tile
s=s.replace("Math.cos(a) * Q * .82","Math.cos(a) * Q * GRAB").replace("Math.sin(a) * Q * .82","Math.sin(a) * Q * GRAB").replace("at(f, .82)","at(f, GRAB)").replace("const grab = () =>","const GRAB = .56, grab = () =>")
s=s.replace("const onGrab = (x, y, r) => { const q = grab(); return !!q && Math.hypot(q.p[0] - x, q.p[1] - y) < r; };","const onGrab = (x, y, r) => { const q = grab(); if (!q) return false; const a = table.tileAt(q.u.x, q.u.y), b = table.tileAt(q.u.x + 1, q.u.y); return Math.hypot(q.p[0] - x, q.p[1] - y) < Math.min(r, Math.abs(b[0] - a[0]) * .24); };")
s=s.replace("clamp(wide * .19, 9, 17)","clamp(wide * .17, 8, 15)")
open('main.js','w').write(s); print(re.findall(r".{40}(?:[Cc]artridge|\.am\b|ammo).{50}",s), s.count("ways: 12"), s.count('.82'))
