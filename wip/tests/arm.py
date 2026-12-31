import re,os
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for t in prs:
        a,b=t[0],t[1]; n=t[2] if len(t)>2 else 1
        assert s.count(a)==n,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
rows={
'  frLancer:':["  frGren: U_('fr', 'Oudinot\\'s Grenadiers', 'inf', 122, 6, 4, 1, 1, 'elan shock', 4),","  frPol: U_('fr', 'Vistula Legion', 'inf', 104, 6, 4, 1, 1, 'elan stubborn', 3),"],
'  gbLine:':["  frHow: U_('fr', 'Howitzers', 'gun', 130, 4, 3, 4, 1, 'lob cumber', 2),"],
'  gbDrag:':["  gbBrun: U_('gb', 'Black Brunswickers', 'inf', 108, 6, 4, 1, 1, 'rush skirm', 3),","  gbKgl: U_('gb', 'German Hussars', 'cav', 112, 4, 4, 0, 4, 'melee rugged', 3),"],
'  ruMil:':["  gbRock: U_('gb', 'Rocket Troop', 'gun', 130, 4, 3, 4, 2, 'lob quick disorg', 1),"],
'  ruCos:':["  ruGuard: U_('ru', 'Preobrazhensky Guard', 'inf', 176, 6, 5, 1, 1, 'stubborn shock', 2),"],
'  ruDrag:':["  ruUhl: U_('ru', 'Uhlans', 'cav', 96, 4, 4, 0, 4, 'shock', 4),"],
'  otIrr:':["  ruUni: U_('ru', 'Unicorns', 'gun', 150, 6, 3, 4, 1, 'lob cumber', 3),"],
'  otDeli:':["  otBost: U_('ot', 'Bostancı Guard', 'inf', 128, 6, 5, 1, 1, 'shock', 3),","  otBos: U_('ot', 'Bosnian Frontiersmen', 'light', 78, 4, 3, 1, 1, 'melee skirm rugged', 6),"],
}
s=open('sim.js').read()
for k,v in rows.items():
    assert s.count('\n'+k)==1,k; s=s.replace('\n'+k,'\n'+'\n'.join(v)+'\n'+k)
a="  otHorse: U_("; i=s.index(a); j=s.index('\n',i); s=s[:j+1]+"  otHum: U_('ot', 'Humbaracı Mortars', 'gun', 130, 6, 2, 4, 1, 'lob cumber', 2),\n"+s[j+1:]
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("  disorg: ['Disorganized',","  lob: ['High Fire', 'Fires over regiments, woods and houses, but not at a neighbouring tile'],\n  disorg: ['Disorganized',")
i=s.index("for (const k in TYPES) { const t"); j=s.index('\n',i); line=s[i:j]; body=line[len("for (const k in TYPES) { const t = TYPES[k]; "):-1].strip()
s=s[:i]+"""const ready = (k, t) => { """+body.replace("t.key = k;","t.key = k;")+""" return t; };
for (const k in TYPES) ready(k, TYPES[k]);
// The armoury: a regiment can be bought with one of these for a few points more. An upgraded regiment is a type of its own, written
// 'frLine+vet', that does not show up when the types are listed
const UPS = {
  vet: { name: 'Veterans', cost: 12, tip: '+1 morale', ok: () => true, set: t => { t.coh++; } },
  drill: { name: 'Musketry Drill', cost: 20, tip: '+1 shooting damage', ok: t => t.foot && !t.has.aim, tr: 'aim' },
  bay: { name: 'Bayonet Drill', cost: 18, tip: '+1 damage in melee, takes 1 less when charged', ok: t => t.foot && !t.has.melee, tr: 'melee' },
  rifle: { name: 'Rifles', cost: 24, tip: 'Shoots 1 tile farther', ok: t => t.cls === 'light' && !t.has.rifle, tr: 'rifle' },
  pion: { name: 'Pioneers', cost: 8, tip: 'Woods, water and swamp do not hold it', ok: t => t.foot && !t.has.rugged, tr: 'rugged' },
  lance: { name: 'Lances', cost: 22, tip: '+2 damage on every charge', ok: t => t.horse && !t.has.shock, tr: 'shock' },
  mounts: { name: 'Fine Horses', cost: 10, tip: 'Rides 1 tile farther', ok: t => t.horse, set: t => { t.speed++; } },
  team: { name: 'Strong Teams', cost: 20, tip: 'Can move and fire in the same turn', ok: t => t.gun && !!t.has.cumber, no: 'cumber' },
};
for (const k of Object.keys(TYPES)) for (const w in UPS) { const t = TYPES[k], q = UPS[w]; if (!q.ok(t)) continue; const c = { ...t, cost: t.cost + q.cost, tr: t.tr.filter(r => r !== q.no).concat(q.tr || []), base: k, up: w }; if (q.set) q.set(c); Object.defineProperty(TYPES, k + '+' + w, { value: ready(k + '+' + w, c), enumerable: false }); }
const plain = k => k.split('+')[0], upsOf = k => Object.keys(UPS).filter(w => TYPES[plain(k) + '+' + w]);"""+s[j:]
r("if (n < 2 || land(u.x, u.y) === 'H') return true; const wall","if (n < 2 || land(u.x, u.y) === 'H' || typeOf(u).has.lob) return true; const wall")
r("return d > 0 && d <= rangeTo(u, x, y)","return d > (typeOf(u).has.lob ? 1 : 0) && d <= rangeTo(u, x, y)")
r("function inWay(g, u, t) { ","function inWay(g, u, t) { if (typeOf(u).has.lob) return null; ")
r("const RULES = { TIRED,","const RULES = { UPS, plain, upsOf, TIRED,")
open('sim.js','w').write(s)
ed('duel.js',[("const t = S.TYPES[k]; n[k] = (n[k] || 0) + 1; sum += t.cost; if (t.n !== a.n || n[k] > t.max)","const t = S.TYPES[k], b = S.plain(k); n[b] = (n[b] || 0) + 1; sum += t.cost; if (t.n !== a.n || n[b] > t.max)"),
 ("S.SKILLS, S.POINTS])","S.SKILLS, S.POINTS, S.UPS, Object.values(S.UPS).map(q => String(q.ok) + String(q.set))])")])
ed('ai.js',[("if (!b || out.length >= S.MOST) return out;","if (!b || out.length >= S.MOST) return arm(out, gold, R);"),
("function army(nat, gold, seed = 0)","// what is left of the points goes into better training and arms\nfunction arm(l, gold, R) { for (let i = 0; i < 24 && gold > 7; i++) { const n = R() * l.length | 0, w = S.upsOf(l[n]).filter(w => S.UPS[w].cost <= gold); if (l[n].includes('+') || !w.length) continue; const q = w[R() * w.length | 0]; l[n] += '+' + q; gold -= S.UPS[q].cost; } return l; }\nfunction army(nat, gold, seed = 0)")])
s=open('ai.js').read()
for a,b in [("['frHorse',",  "['frGren', 1], ['frPol', .8], ['frHow', .5], ['frHorse',"),("['gbHorse',","['gbBrun', .9], ['gbKgl', .8], ['gbRock', .4], ['gbHorse',"),("['ruHorse',","['ruGuard', .6], ['ruUhl', .9], ['ruUni', .5], ['ruHorse',"),("['otHorse',","['otBost', .8], ['otBos', 1], ['otHum', .4], ['otHorse',")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open('ai.js','w').write(s)
