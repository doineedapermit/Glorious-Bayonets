import os,re
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('sim.js').read()
def T(k,new,after=None):
    global s
    if after:
        m=re.search(r"  %s: U_\(.*\n"%after,s); assert m,after; s=s[:m.end()]+"  %s: %s,\n"%(k,new)+s[m.end():]
    else:
        m=re.search(r"  %s: U_\(.*\n"%k,s); assert m,k; s=s[:m.start()]+"  %s: %s,\n"%(k,new)+s[m.end():]
T('frVolt',"U_('fr', 'Massed Voltigeurs', 'light', 78, 4, 3, 1, 1, 'aim skirm rugged quick', 4)")
T('frGun',"U_('fr', '12-Pounder Battery', 'gun', 189, 6, 3, 5, 1, 'canister cumber', 2)")
T('frSix',"U_('fr', '6-Pounder Battery', 'gun', 144, 6, 3, 4, 1, 'canister cumber', 5)",'frGun')
T('gbBrun',"U_('gb', 'Black Brunswickers', 'inf', 82, 6, 3, 1, 1, 'skirm', 3)")
T('gbCac',"U_('gb', 'Caçadores', 'light', 80, 4, 3, 1, 1, 'aim skirm rugged', 6)",'gbPort')
T('ruMil',"U_('ru', 'Opolchenie Militia', 'mil', 44, 6, 3, 1, 1, 'pikes disorg breaks', 8)")
T('ruCos',"U_('ru', 'Cossacks', 'cav', 74, 4, 3, 0, 4, 'disorg rugged wild', 6)")
T('ruSix',"U_('ru', 'Light Battery', 'gun', 148, 6, 3, 4, 1, 'canister cumber', 5)",'ruGun')
T('otNiz',"U_('ot', 'Nizam-ı Cedid', 'inf', 86, 6, 4, 1, 1, '', 3)")
T('otSek',"U_('ot', 'Ayan Musketeers', 'inf', 84, 6, 4, 1, 1, 'rugged disorg')",'otNiz')
T('otJan',"U_('ot', 'Janissaries', 'inf', 116, 6, 4, 1, 1, 'rush rugged', 6)")
T('otBost',"U_('ot', 'Pasha’s Household Guard', 'inf', 128, 6, 5, 1, 1, 'shock', 3)")
T('otSip',"U_('ot', 'Sipahi', 'cav', 132, 6, 4, 0, 4, 'rush rugged', 4)")
open('sim.js','w').write(s)
ed('sim.js',[
# skills
("name: 'Attack columns', icon: 'charge', tip: 'Foot in attack column takes no extra damage from shooting'","name: 'Deploy on the march', icon: 'form', tip: 'An attack column that has moved can still form line in the same turn'"),
("name: 'Volley and cheer', icon: 'fire', tip: 'Foot in line takes 1 less when charged from the front'","name: 'Volley and cheer', icon: 'fire', tip: 'Foot in line that has not moved or fired gives charging foot a full volley first. If that takes their morale, the charge stops'"),
("name: 'Steady line', icon: 'inf', tip: 'Foot in line takes no extra damage from the side'","name: 'Light companies', icon: 'light', tip: 'Foot in line takes 1 less from enemies in open order'"),
("name: 'Wall of guns', icon: 'gun', tip: 'A battery with foot beside it takes 2 less when charged'","name: 'To the last round', icon: 'gun', tip: 'A battery that has not fired yet does 3 damage to whoever charges its front'"),
("  calm: ['In Hand'","  pikes: ['Few Muskets', '1 less damage when it shoots: many carry only pikes'],\n  calm: ['In Hand'"),
# france
("const d = 1 + FORMS[u.form].push +","const d = 1 + (real(g) && T.n === 'fr' && g.turn - (t.shook || -9) < 2 ? 1 : 0) + FORMS[u.form].push +"),
("t.supp = true;","t.supp = true; t.shook = g.turn;"),
("if (t.form === 'col' && taught(g, t, 'colonne')) d--;","if (!T.gun && screened(g, t)) d--; if (T.has.pikes) d--;"),
("const canSquare = u => !u.dead && !u.run && !u.back && u.foe < 0 && !u.bog && MAP.sky !== 'plain' && u.form === 'col' && u.mv === most(typeOf(u)) && formsOf(typeOf(u)).includes('square');","const lateForms = (g, u) => !u.dead && !u.left && !u.run && !u.back && u.foe < 0 && !u.bog && real(g) && u.form === 'col' && u.mv === most(typeOf(u)) ? formsOf(typeOf(u)).filter(f => f === 'square' || f === 'line' && taught(g, u, 'colonne')) : [];"),
("!(o.form === 'square' && canSquare(u))","!lateForms(g, u).includes(o.form)"),
("canSquare, firm, away","lateForms, screened, dug, firm, away"),
# britain
("let d = (hold ? Math.min(1, F.shot) : F.shot)","let d = (hold && hold !== 2 ? Math.min(1, F.shot) : F.shot)"),
("return f === 1 && t.form === 'line' && taught(g, t, 'thin') ? 0 : f;","return f;"),
("if (T.gun && !t.moved && typeOf(t).foot && taught(g, t, 'crest')) d--;","if (T.gun && !t.moved && typeOf(t).foot && taught(g, t, 'crest')) d--; if (u.form === 'open' && t.form === 'line' && taught(g, t, 'thin')) d--;"),
(" - (t.form === 'line' && taught(g, t, 'volley') && !flank(t, u.x, u.y) ? 1 : 0)",""),
# russia
("dist(t, u) <= 1 && t.coh > 0) { t.coh = Math.max(0, t.coh - 2);","dist(t, u) <= 1 && t.coh > 0) { t.coh = Math.max(0, t.coh - (deep(g, t) ? 1 : 2));"),
("dist(t, u) <= 1 && t.coh > 1) { t.coh--;","dist(t, u) <= 1 && t.coh > 1 && !deep(g, t)) { t.coh--;"),
("const engaged =","// Russian foot two deep on a tile does not mind so much what happens beside it\nconst deep = (g, u) => { const k = u.y * W + u.x; return typeOf(u).n === 'ru' && typeOf(u).foot && (u.back || g.front[k] === u.id && g.back[k] >= 0 || g.att[k] === u.id && g.att2[k] >= 0); };\n// French columns advance behind a cloud of skirmishers, which spoils the aim of muskets\nconst screened = (g, t) => real(g) && t.form === 'col' && typeOf(t).n === 'fr' && g.units.some(q => q !== t && !q.dead && !q.run && q.side === t.side && q.form === 'open' && q.x >= 0 && dist(q, t) <= 1);\nconst engaged ="),
(" - (V.gun && taught(g, t, 'wall') && g.units.some(q => !q.dead && q.side === t.side && typeOf(q).foot && q.x >= 0 && dist(q, t) <= 1) ? 2 : 0)",""),
("const stood = firm(g, u, t);","const stood = firm(g, u, t), front = !flank(t, u.x, u.y) && !t.run && t.foe < 0; if (front && taught(g, t, 'wall') && typeOf(t).gun && !t.hold && t.form !== 'limb' && !t.sh) { t.sh++; say({ e: 'shot', u: t.id, t: u.id, x: u.x, y: u.y, d: 3, gun: true, hold: 2 }); hurt(u, 3); if (u.dead) continue; } if (front && taught(g, t, 'volley') && t.form === 'line' && typeOf(u).foot && !t.moved && (t.hold || !t.sh)) { t.hold = false; t.sh++; shoot(t, u, 2)(); if (u.dead) continue; if (u.coh === 0) { say1('stuck', u); continue; } }"),
# ottomans
("const cover = (g, x, y) =>","// Ottoman foot and guns that stay where they are dig in: from the third turn on they have cover in front\nconst dug = (g, t) => real(g) && typeOf(t).n === 'ot' && !typeOf(t).horse && (t.dig || 0) >= 2 && !t.moved && t.foe < 0;\nconst cover = (g, x, y) =>"),
("const c = cover(g, t.x, t.y), far = dist(u, t); d -= c;","const c = Math.max(cover(g, t.x, t.y), dug(g, t) && !flank(t, u.x, u.y) ? 1 : 0), far = dist(u, t); d -= c;"),
("- cover(g, t.x, t.y) - (land(t.x","- Math.max(cover(g, t.x, t.y), dug(g, t) && !flank(t, u.x, u.y) ? 1 : 0) - (land(t.x"),
("for (const u of g.units) { u.mv = u.sh = u.went = 0; u.moved = false; if (u.bog)","for (const u of g.units) { u.dig = u.moved || u.foe >= 0 || u.run || ['march', 'limb', 'col'].includes(u.form) ? 0 : (u.dig || 0) + 1; u.mv = u.sh = u.went = 0; u.moved = false; if (u.bog)"),
("typeOf(u).gun ? 0 : 1); if (f.length < 2)","typeOf(u).gun ? 0 : typeOf(u).n === 'ot' && typeOf(u).horse ? 2 : 1); if (f.length < 2)"),
("drop(g, u, ...f[1]);","drop(g, u, ...f[f.length - 1]);"),
("if (!lose.dead) hurt(lose, 1);","if (!lose.dead && !(typeOf(lose).n === 'ot' && typeOf(lose).horse)) hurt(lose, 1);"),
])
s=open('duel.js').read()
s=s.replace("form === 'square' && S.canSquare(u)","S.lateForms(P, u).includes(form)").replace("form === 'square' && S.canSquare(q)","S.lateForms(P, q).includes(form)").replace("S.canSquare,","S.lateForms, S.screened, S.dug, S.sideOf,").replace("+u.left, +u.used","+u.left, u.dig, u.shook, +u.used"); assert 'canSquare' not in s; open('duel.js','w').write(s)
s=open('main.js').read()
s=s.replace("o.form === 'square' && S.canSquare(u)","S.lateForms(p, u).includes(o.form)").replace("form === 'square' && S.canSquare(u)","S.lateForms(P, u).includes(form)").replace("form === 'square' && S.canSquare(q)","S.lateForms(P, q).includes(form)").replace("k === 'form' && S.canSquare(u)","k === 'form' && S.lateForms(P, u).length > 0").replace("(up || S.canMan(u) || !S.canSquare(u) ? S.formsOf(T) : ['square'])","(up || S.canMan(u) || !S.lateForms(P, u).length ? S.formsOf(T) : S.lateForms(P, u))"); assert 'canSquare' not in s; open('main.js','w').write(s)
ed('main.js',[
("k === 'charge' && u.tire >= S.TIRED ? 'Tired −1' : ''","k === 'charge' && u.tire >= S.TIRED ? 'Tired −1' : '', k === 'charge' && S.real(P) && T.n === 'fr' && P.turn - (t.shook || -9) < 2 ? 'Shaken by cannon +1' : '', k === 'shot' && T.has.pikes ? 'Few muskets −1' : '', k === 'shot' && !T.gun && S.screened(P, t) ? 'Skirmishers in front of them −1' : '', cov < 1 && S.dug(P, t) && !side ? 'Dug in −1' : ''"),
("${bars(T, u)}${placed(u) ? earth(u.x, u.y, 1) : ''}`","${bars(T, u)}${placed(u) ? earth(u.x, u.y, 1) : ''}${placed(u) && S.dug(P || g, u) ? `<p class=\"stands\">${ICON.behind}<span>Dug in</span><b>${ICON.behind}−1</b></p>` : ''}`"),
("if (v.back) continue; D.add(2,","if (v.back) continue; { const q = (mode === 'plan' ? P : g).units[v.id]; if (!busy && q && S.dug(P || g, q)) D.add(0, x + Math.cos(yaw) * (v.zh + 3), z + Math.sin(yaw) * (v.zh + 3), 2.6, 28, [.36, .27, .17], .95, yaw, 1); } D.add(2,"),
])
s=open('ai.js').read()
a=s.index("if (!S.canMan(u)) { if (!S.canSquare(u)) return null;"); b=s.index("}",s.index("f: u.f } } : null;",a)); 
s=s[:a]+"if (!S.canMan(u)) { let b = null; const now = place(c, u, u.x, u.y, u.f, u.form); for (const form of S.lateForms(g, u)) { const v = place(c, u, u.x, u.y, u.f, form) - now; if (v > .3 && (!b || v > b.v)) b = { v, o: { k: 'form', us: [u.id], form, f: u.f } }; } return b; "+s[b:]
for x,y in [("['frGun', 1.5]","['frGun', .7], ['frSix', 1.1]"),("['gbPort', 2]","['gbPort', 1.5], ['gbCac', .9]"),("['ruGun', 2.2]","['ruGun', 1.2], ['ruSix', 1.3]"),("['otNiz', 3]","['otNiz', 1.2], ['otSek', 2.4]")]:
    assert s.count(x)==1,x; s=s.replace(x,y)
open('ai.js','w').write(s)
ed('desk.js',[
("'Cheap, deep and stubborn. Regiments","'Deep and stubborn. Regiments two deep hardly mind what happens beside them. Those"),
("that break find their feet again, brigades of four move as one, and the heavy guns do the killing.'","that break find their feet again, brigades of four move as one, and the guns do the killing.'"),
("text: 'Columns strike hard and fast. The first charge of each line regiment costs no order, so spend yours on the guns and the cavalry that open the way.'","text: 'Guns shake one spot, then the columns hit it: a charge does 1 more damage on men just hit by cannon. Skirmishers beside a column shield it from muskets.'"),
("a red line that has not moved hits harder.'","a red line that has not moved hits harder. Guard its flanks.'"),
("Be quick: they tire.'","Horsemen thrown back come again, and foot that stays put digs in.'"),
(", calm: ['halt'",", pikes: ['fire', '−1', '', 'Few muskets: 1 less damage when it shoots', 1], calm: ['halt'"),
])
ed('credits.js',[('"otBost": ["Bostanci"','"otBost": ["Bostanci, a palace guard"')])
s=open('art/troops.js').read()
i=s.index("  gbRifle: {"); s=s[:i]+"  gbCac: { ...base, coat: '#5e4531', pants: '#5e4531', collar: '#1f3a6b', cuff: '#1f3a6b', turn: '#5e4531', belts: '#1c1a1c', braid: '#d9b14a', hat: 'shako', hatO: { flare: 1.72, h: 3.2, plume: '#3e7046', side: 1, tall: 1.9, top: '#1f1d22' }, tails: 13, loose: 1, packC: '#2b292c', roll: '#c9c0a8', skin: '#c08a64', hair: '#241a16', tash: '#241a16' },\n"+s[i:]
i=s.index("  otArn: {"); s=s[:i]+"  otSek: { ...base, coat: '#3f5f56', sleeve: '#e2d8c2', pants: '#7a3a34', baggy: .6, gaiter: '#e2dbcb', sash: '#c99a3a', belts: 0, bandolier: '#5a3a24', collar: 0, hat: 'turban', hatO: { cap: '#a8322c', tall: 2, end: 1 }, tash: '#241a16', pack: 0, tails: 14, skin: '#bd8a66', hair: '#241a16' },\n"+s[i:]
open('art/troops.js','w').write(s)
