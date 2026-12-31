# Applies the scenario hooks and the switchable general rules to a private copy: python3 hooks.py folder
import sys; d=sys.argv[1]
def patch(f,l):
    s=open(d+'/'+f).read()
    for a,b in l:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(d+'/'+f,'w').write(s)
patch('sim.js',[
 # scenario hooks: do nothing unless the map asks
 ("m = FORMS[u.form].move; const mud","m = FORMS[u.form].move || (u.form === 'square' && MAP.sq && MAP.sq[u.side] || 0); const mud"),
 ("u.form === 'march' || u.form === 'square' || u.bog","u.form === 'march' || u.form === 'square' && !(MAP.sq && MAP.sq[u.side] && !typeOf(t).horse) || u.bog"),
 ("breakOf = (g, side) => (real(g) ? YIELD : BREAK)","breakOf = (g, side) => MAP.yields ? MAP.yields[side] + 1e-6 : (real(g) ? (typeof GBY === 'number' ? GBY : YIELD) : BREAK)"),
 ("land = (x, y) => T0[y * W + x];","land = (x, y) => { const c = T0[y * W + x]; return c === 'E' && MAP.open && MAP.open[y * W + x] ? 'H' : c; };"),
 ("u.coh -= c; u.hp -= d - c;","u.coh -= c; u.hp -= d - c; if (g.toll) g.toll(u, d - c);"),
 # general rule 1 (GBH): only horsemen kill men who run
 ("if (chased) hurt(u, 1); if (u.dead) continue; if (first) gone.push(u);","if (chased && (typeof GBH === 'undefined' || u.foe >= 0 && typeOf(g.units[u.foe]).horse || g.units.some(t => !t.dead && !t.run && t.side !== u.side && typeOf(t).horse && t.x >= 0 && dist(t, u) <= 1))) hurt(u, 1); if (u.dead) continue; if (first) gone.push(u);")])
try: patch('ai.js',[("('SF'.includes(S.land(x, y)) ? .5 : 0)","('SF'.includes(S.land(x, y)) ? typeof GBW === 'undefined' || close <= 2 ? .5 : 0 : 0)"),
 ("(S.stops(u, x, y) && !(u.x === x && u.y === y) ? .25 : 0)","(S.stops(u, x, y) && !(u.x === x && u.y === y) ? typeof GBW === 'undefined' ? .25 : .05 : 0)")])
except AssertionError as e: print('ai',e)
