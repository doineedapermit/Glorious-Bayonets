import re
p='sim.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
r("  rifle: ['Rifles',","  quick: ['Quick March', '2 maneuver orders a turn'],\n  load: ['Fast Loading', '2 fire orders a turn'],\n  rifle: ['Rifles',")
r("const canMan = u => !u.dead && u.mv < 1","const most = (t, fire) => t.has[fire ? 'load' : 'quick'] ? 2 : 1; // orders a regiment can take in one turn\nconst canMan = u => !u.dead && u.mv < most(typeOf(u))")
r("!u.back && u.sh < 1","!u.back && u.sh < most(typeOf(u), 1)")
r("mayEnter, stops,","mayEnter, stops, most,")
def tr(k,a,b):
    global s
    i=s.index("  %s: U_("%k);j=s.index("\n",i);l=s[i:j];assert a in l,(k,l);s=s[:i]+l.replace(a,b)+s[j:]
tr('frVolt','rugged','rugged quick');tr('ruCos',"rugged'","rugged quick'");tr('otDeli',"disorg'","disorg quick'")
tr('gbGuard','steady aim','steady load');tr('ruGun','canister cumber','canister cumber load')
open(p,'w').write(s)
