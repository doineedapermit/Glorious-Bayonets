import os,re
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('art/shade.js',[("vec3 G=N;N=normalize(vN);","a=mix(vec3(dot(a,vec3(.3,.6,.1))),a,.70)*.88;vec3 G=N;N=normalize(vN);")])
ed('art/table.js',[("crop: '#a08a52'","crop: '#8d7d52'"),("v ? [196, 164, 92] : [122, 100, 52]","v ? [170, 148, 96] : [104, 88, 54]"),
 ("  settle(id, o = {}) {","  // before the battle both armies march up from behind their own side\n  arrive() { for (const v of this.v.values()) { const k = (v.side ? -1 : 1) * (v.back ? 128 : 112); for (const m of v.men) m.z += k; } }\n  settle(id, o = {}) {")])
s=open('main.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("async function field(guided) { await table.build","async function field(guided) { { const n = q => NATIONS[g.nations[q]].name, men = g.units.filter(u => u.side === 0).reduce((q, u) => q + (S.typeOf(u).gun ? 0 : S.typeOf(u).men), 0), guns = g.units.filter(u => u.side === 0).reduce((q, u) => q + (S.typeOf(u).gun ? S.typeOf(u).men : 0), 0); $('#load h1').textContent = MAP.name; $('#load em').innerHTML = `${n(0)} against ${n(1)}<br>${{ rain: 'Rain since the night', fog: 'Fog in the valley at dawn' }[g.sky] || 'A cold, clear morning'}. You lead ${men.toLocaleString('en')} men${guns ? ` and ${guns} guns` : ''}.`; } await table.build")
r("skies(); table.sync(g); mode = 'deploy';","skies(); table.sync(g); table.arrive(); SOUND.roll(0, 2.4, .5); mode = 'deploy';")
r("sel >= 0 || drag ? 1 : .4;","sel >= 0 || drag ? 1 : .22;")
r("c.lineWidth = 3.6; c.strokeStyle = 'rgba(24,17,11,.88)'; c.lineJoin = 'round'; c.font = `${f.big ? 400 : 700} ${Math.round((f.big ? 24 : 20) * Math.max(.8, z))}px \"${f.big ? 'Forum' : 'Alegreya Sans'}\",serif`;","c.lineWidth = 2.6; c.strokeStyle = 'rgba(18,12,7,.8)'; c.lineJoin = 'round'; c.font = `${f.big ? 400 : 'italic 500'} ${Math.round((f.big ? 22 : 17) * Math.max(.8, Math.min(z, 1.15)))}px \"${f.big ? 'Forum' : 'Alegreya'}\",serif`;")
open('main.js','w').write(s)
h=open('index.html').read(); a='<div id="load"><h1>Glorious Bayonets</h1><p>'; assert a in h
open('index.html','w').write(h.replace(a,'<div id="load"><h1>Glorious Bayonets</h1><em></em><p>'))
open('style.css','a').write('''
#cmd .tools .tool.tool.tool{background:rgba(24,18,12,.92)!important;box-shadow:inset 0 0 0 1px #6b5530,0 3px 9px rgba(8,5,2,.45)!important}#cmd .tools .tool.tool.tool:hover:not(.off){background:rgba(62,46,28,.96)!important}#cmd .tools .tool.tool.tool.armed{background:#6b5530!important;box-shadow:inset 0 0 0 1px #e2bf73!important}#cmd .dots i{border-radius:1px;box-shadow:none}
#note{background:radial-gradient(closest-side,rgba(14,10,6,.62),rgba(14,10,6,.38) 60%,transparent);padding:12px 60px;text-shadow:0 1px 3px #0c0804}
#load em{font:italic 400 min(23px,5.2vw)/1.45 Alegreya,serif;text-align:center;color:#ead9b4;padding:0 20px}#load p{font-size:15px!important;opacity:.7;margin-top:18px}#load .bar{height:2px;border:0;background:rgba(226,191,115,.25)}
''')
