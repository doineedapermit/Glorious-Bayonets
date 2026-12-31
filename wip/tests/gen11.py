import os,re
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('main.js',[
("return { d, coh, hp, dead: hp >= t.hp, why,","const n = k === 'charge' && d > 0 ? S.nerve(P, u, t, d) : 0, spent_ = S.real(P) && !S.typeOf(t).gun && t.coh <= d && (t.hp - hp) * 3 <= S.typeOf(t).hp;\n  return { d, coh, hp, dead: hp >= t.hp || spent_, why,"),
("${hp >= t.hp ? ' and are destroyed' : ''}.${why","${spent_ ? ' and are finished as a regiment' : hp >= t.hp ? ' and are destroyed' : ''}.${n ? n > 0 ? ' They give way before the bayonets cross.' : ' <b class=\"bad\">Your charge stops short: they are steadier than you.</b>' : ''}${why"),
("${u.run ? '<b class=\"bad\">running</b>'","${u.done ? '<b class=\"bad\">finished, leaving the field</b>' : u.run ? '<b class=\"bad\">running</b>'"),
])
s=open('README.md').read()
a="- **Each army:**"; assert a in s
s=s.replace(a,"""- **Nerve:** when foot charges foot in the open, the bayonets seldom cross. If one side has at least 2 morale more after the last volley, the other gives way: the defenders go back a tile, or the charge stops short and loses 1. Otherwise, and always in villages, redoubts and on bridges, it comes to a melee.
- **Finished:** a regiment that has lost two thirds of its men and its morale leaves the field for good. Only men who are ridden down or shut in die to the last.
- **Rallying:** running men find their feet only near the general, beside a regiment that stands, or more than 3 tiles from the enemy.
"""+a,1)
open('README.md','w').write(s)
s=open('sim.js').read(); i=s.index('const TYPES = {'); j=s.index('\n};',i); t=s[i:j]
F={'ru':1.045,'ot':.95}
t=re.sub(r"(U_\('(\w\w)', '(?:[^'\\]|\\.)*', '\w+', )(\d+)",lambda m:m[1]+str(round(int(m[3])*F.get(m[2],1))),t)
open('sim.js','w').write(s[:i]+t+s[j:])
