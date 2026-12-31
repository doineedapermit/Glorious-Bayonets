import os,re
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:130]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[
("const NATIONS = {","""// What a general has to reckon with. One tile is about 150 metres and one turn about five minutes
const TIRED = 2, VOICE = 2, RIDE = 6, FAR = 5; // tired from here on; how far his presence steadies men, how far he rides in one order, and from where on an order needs a second rider
const SKY = { fair: { name: 'Fair', tip: 'Dry ground and a clear view.' }, rain: { name: 'Rain', tip: 'Wet powder: muskets and rifles do 1 less. Mud: horses and horse guns go 1 tile less.' }, fog: { name: 'Morning fog', tip: 'Nobody can shoot farther than 2 tiles until turn 5.' } }, FOG = 4;
const NATIONS = {"""),
("t.gun = t.cls === 'gun';","t.gun = t.cls === 'gun'; t.men = t.gun ? t.has.quick ? 6 : t.cost > 160 ? 12 : 8 : t.horse ? t.hp < 6 ? 400 : 600 : t.hp < 6 ? 400 : 600; t.am = t.gun ? 8 : t.range ? 6 : 0;"),
("function use(id) { const m = MAPS[id] ? id : 'velden'; if (MAP.id === m) return MAP; for (const k in MAP) if (k !== 'w' && k !== 'h') delete MAP[k];","function use(id, sky) { const m = MAPS[id] ? id : 'velden'; MAP.sky = SKY[sky] ? sky : 'fair'; if (MAP.id === m) return MAP; for (const k in MAP) if (k !== 'w' && k !== 'h' && k !== 'sky') delete MAP[k];"),
("function newGame(armies, nations, map = MAP.id) { use(map);","function newGame(armies, nations, map = MAP.id, sky = 'fair') { use(map, sky);"),
("const g = { map: MAP.id, turn: 1,","const g = { map: MAP.id, sky: MAP.sky, smoke: new Uint8Array(W * H), gen: [-1, -1], turn: 1,"),
("bog: 0, used: false,","bog: 0, tire: 0, am: t.am, used: false,"),
("place(g, side); });\n","place(g, side); g.gen[side] = seat(g, side); });\n"),
("const rank = k =>","// where the general starts: with the foot nearest to the middle\nfunction seat(g, side) { let b = -1, v = 1e9; for (const u of g.units) if (u.side === side && !u.dead && u.x >= 0) { const q = Math.abs(u.x - 7) + (typeOf(u).foot ? 0 : 20) - (side ? -u.y : u.y) * .1; if (q < v) { v = q; b = u.id; } } return b; }\nconst genOf = (g, side) => g.gen[side] >= 0 && !g.units[g.gen[side]].dead ? g.units[g.gen[side]] : null;\n// how many orders there are: fewer once he has fallen\nconst capOf = (g, side) => genOf(g, side) ? CAP : CAP - 4;\nconst canLead = (g, u) => { const q = genOf(g, u.side); return !!q && q !== u && !u.dead && u.x >= 0 && dist(q, u) <= RIDE; };\nconst rank = k =>"),
("town: { ...g.town }, own:","town: { ...g.town }, smoke: g.smoke.slice(), gen: g.gen.slice(), own:"),
("if (u.back || u.foe >= 0 || u.dead) return false; const d = Math.max(Math.abs(x - u.x), Math.abs(y - u.y)); return d > 0","if (u.back || u.foe >= 0 || u.dead || u.am <= 0) return false; const d = Math.max(Math.abs(x - u.x), Math.abs(y - u.y)); if (d > 2 && g.sky === 'fog' && g.turn <= FOG) return false; return d > 0"),
("const c = cover(g, t.x, t.y); d -= c;","const c = cover(g, t.x, t.y), far = dist(u, t); d -= c; if (far > 3) d--; if (far > 1 && (g.smoke[u.y * W + u.x] || g.smoke[t.y * W + t.x])) d--; if (g.sky === 'rain' && !T.gun) d--;"),
("(T.has.rush && !u.used ? 2 : 0) + flank(t, u.x, u.y)","(T.has.rush && !u.used ? 2 : 0) - (u.tire >= TIRED ? 1 : 0) + flank(t, u.x, u.y)"),
("const clashDamage = (u, t) => Math.max(1, 1 +","const clashDamage = (u, t) => Math.max(1, 1 - (u.tire >= TIRED ? 1 : 0) +"),
("b = behind(g, u); return 1 + (typeOf(u).has.melee ? 1 : 0) + (b ? 1 : 0) + (typeOf(u).horse && (t.form === 'open' || typeOf(t).gun) ? 1 : 0); };","b = behind(g, u); return Math.max(1, 1 + (typeOf(u).has.melee ? 1 : 0) + (b ? 1 : 0) + (typeOf(u).horse && (t.form === 'open' || typeOf(t).gun) ? 1 : 0) - (u.tire >= TIRED ? 1 : 0)); };"),
("return t.horse ? t.speed : t.gun && m ? t.speed : m; }","const mud = MAP.sky === 'rain' ? 1 : 0; return t.horse ? Math.max(1, t.speed - mud - (u.tire >= TIRED ? 2 : 0)) : t.gun && m ? Math.max(1, t.speed - mud) : m; }"),
("const costOf = (g, o) => o.k","const costOf = (g, o) => { const u = g.units[o.us[0]], q = genOf(g, u.side); return free0(g, o) ? 0 : o.k !== 'lead' && q && dist(q, u) > FAR ? 2 : 1; };\nconst free0 = (g, o) => o.k"),
("(g.units[o.us[0]]) ? 0 : 1;","(g.units[o.us[0]]);"),
("u.mv = u.sh = u.went = 0; u.moved = u.supp = false; }","u.mv = u.sh = u.went = u.hot = 0; u.moved = u.supp = u.shot = false; }"),
("const kill = u => { u.dead = true; u.hp = 0; lift(g, u); say1('die', u); const f = at(g, u.x, u.y); if (f) say1('up', f); };","""const kill = u => { u.dead = true; u.hp = 0; const k = u.y * W + u.x, won = u.foe >= 0 ? g.units[u.foe] : null; lift(g, u); say1('die', u); const f = at(g, u.x, u.y); if (f) say1('up', f);
    // fear runs through the regiments beside it, courage through the one that beat it
    for (const t of g.units) if (!t.dead && t.side === u.side && t.x >= 0 && dist(t, u) <= 1 && t.coh > 0) { t.coh = Math.max(0, t.coh - 2); say({ e: 'panic', u: t.id, coh: t.coh }); } if (won && !won.dead && won.coh < typeOf(won).coh) { won.coh++; say1('rally', won); }
    if (g.gen[u.side] === u.id) { g.gen[u.side] = -1; say({ e: 'fall', u: u.id, side: u.side }); for (const t of g.units) if (!t.dead && t.side === u.side && t.coh > 0) { t.coh--; say({ e: 'panic', u: t.id, coh: t.coh, all: 1 }); } } };"""),
("gun = typeOf(u).gun; say({ e: 'shot'","gun = typeOf(u).gun; u.am--; u.shot = true; say({ e: 'shot'"),
("      if (o.k === 'move') { const [dx0, dy0]","      if (o.k === 'lead') { const u = g.units[o.us[0]]; if (!canLead(g, u)) { if (!u.dead) say1('stuck', u); continue; } const from = g.gen[s]; g.gen[s] = u.id; say({ e: 'lead', u: u.id, from }); }\n      else if (o.k === 'move') { const [dx0, dy0]"),
("if (o.k === 'hold') { u.sh++; if (u.foe < 0 && FORMS[u.form].shot)","if (o.k === 'hold') { u.sh++; if (u.foe < 0 && FORMS[u.form].shot && u.am > 0)"),
("u.used = true; u.moved = true;\n","u.used = true; u.moved = true; u.hot += typeOf(u).horse ? 2 : 1;\n"),
("mel.push([u, t, meleeDamage(g, u)]); }","mel.push([u, t, meleeDamage(g, u)]); u.hot++; }"),
("if (u.coh !== was) say1('rally', u); }","{ const q = genOf(g, u.side); if (q && u.coh === was && u.coh < T.coh && dist(q, u) <= VOICE && !engaged(g, u)) u.coh++; } if (u.coh !== was) say1('rally', u); }\n  // who fought gets tired, who did not gets his breath and his cartridges back. The smoke of this turn hangs over the next\n  g.smoke.fill(0); for (const u of g.units) { if (u.dead) continue; u.tire = Math.max(0, Math.min(4, u.tire + (u.hot || -1))); if (u.shot) g.smoke[u.y * W + u.x] = 1; else if (typeOf(u).am && u.am < typeOf(u).am && !g.units.some(t => !t.dead && t.side !== u.side && dist(t, u) <= 2)) u.am = Math.min(typeOf(u).am, u.am + 2); delete u.hot; delete u.shot; }"),
("  else for (const id of o.us) { g.units[id].sh++; g.units[id].hold = o.k === 'hold'; }","  else if (o.k === 'lead') g.gen[g.units[o.us[0]].side] = o.us[0];\n  else for (const id of o.us) { g.units[id].sh++; g.units[id].hold = o.k === 'hold'; }"),
("const RULES = { DIR,","const RULES = { TIRED, VOICE, RIDE, FAR, SKY, FOG, seat, genOf, capOf, canLead, free0, DIR,"),
])
ed('duel.js',[
("function flip(g) { S.use(g.map); return { ...g,","function flip(g) { S.use(g.map, g.sky); return { ...g, gen: [g.gen[1], g.gen[0]], smoke: g.smoke.slice().reverse(),"),
("const c = q.free ? 0 : 1; if (n + c > S.CAP) continue;","const c = S.costOf(P, q); if (n + c > S.capOf(P, 0)) continue;"),
("  if (o.k === 'move') { if (!S.canMan(u) || !Array.isArray(o.from)","  if (o.k === 'lead') return S.canLead(P, u) ? { k: 'lead', us: [u.id] } : null;\n  if (o.k === 'move') { if (!S.canMan(u) || !Array.isArray(o.from)"),
("return F[u.form].shot ? { k: 'hold'","return F[u.form].shot && u.am > 0 ? { k: 'hold'"),
("  u => [u.id, u.x, u.y, u.form]);","  u => [u.id, u.x, u.y, u.form, +(g.gen[0] === u.id)]);"),
("for (const [i, x, y, form] of l) { S.drop(","{ const q = l.find(q => q[4] === 1); g.gen[0] = q ? q[0] : S.seat(g, 0); } for (const [i, x, y, form] of l) { S.drop("),
("const muster = (a, b, map) => S.newGame([a.l, b.l], [a.n, b.n], map);","const muster = (a, b, map, sky) => S.newGame([a.l, b.l], [a.n, b.n], map, sky);"),
("function deploy(g, a, b) { S.use(g.map);","function deploy(g, a, b) { S.use(g.map, g.sky);"),
("function turn(g, a, b) { S.use(g.map);","function turn(g, a, b) { S.use(g.map, g.sky);"),
("JSON.stringify([g.turn, g.score, g.own,","JSON.stringify([g.turn, g.sky, g.gen, [...g.smoke].join(''), g.score, g.own,"),
("+u.used, +u.stood])","+u.used, +u.stood, u.tire, u.am])"),
("S.CAP, S.GOAL, S.LAST, S.BREAK]) +","S.CAP, S.GOAL, S.LAST, S.BREAK, S.TIRED, S.VOICE, S.RIDE, S.FAR, S.SKY]) +"),
("[S.resolve,","[S.capOf, S.costOf, S.canLead, S.seat, S.speedOf, S.resolve,"),
])
ed('ai.js',[
("let left = S.CAP - (level","let left = S.capOf(g, side) - (level"),
("  const attack = u => {","""  // the general: near the middle of his men, out of reach of the enemy
  { const q = S.genOf(g, side), bad = u => { let v = 0, n = 0; for (const t of mine) { v += max(0, S.dist(t, u) - 2); n++; } v /= n; for (const e of foes) { const d = S.dist(e, u); if (d <= 1) v += u.back ? 1.2 : 2; else if (d <= 2) v += .6; else if (d <= 3) v += .2; } return v + (u.foe >= 0 ? 2 : 0) + hurtOf(u) * 3 + (S.typeOf(u).horse ? .4 : 0); }; if (q) { let b = q, v = bad(q) - 1; for (const u of mine) if (S.canLead(g, u)) { const w = bad(u); if (w < v) { v = w; b = u; } } if (b !== q) { orders.push({ k: 'lead', us: [b.id] }); left--; g.gen[side] = b.id; } } }
  const attack = u => {"""),
("if (!b && !u.hold && FORMS[u.form].shot","if (!b && !u.hold && u.am > 0 && FORMS[u.form].shot"),
])
s=open('ai.js').read()
s=s.replace("fr: [['frLine', 6], ['frGun', 2], ['frCuir', 1], ['frVolt', 2], ['frLancer', 1], ['frGuard', 1]]","fr: [['frLine', 6], ['frLeg', 2], ['frGun', 1.5], ['frHorse', .6], ['frCuir', .8], ['frDrag', .7], ['frHus', .5], ['frVolt', 1.4], ['frLancer', .6], ['frGuard', .8]]")
s=s.replace("gb: [['gbLine', 6], ['gbGun', 1], ['gbRifle', 2], ['gbGreys', 1], ['gbHigh', 1], ['gbGuard', 1]]","gb: [['gbLine', 5], ['gbPort', 2], ['gbLight', 1.4], ['gbGun', 1], ['gbHorse', .6], ['gbRifle', 1.4], ['gbGreys', .7], ['gbDrag', .8], ['gbHigh', 1], ['gbGuard', .7]]")
s=s.replace("ru: [['ruLine', 6], ['ruGun', 3], ['ruCuir', 1], ['ruMil', 2], ['ruCos', 1], ['ruGren', 1]]","ru: [['ruLine', 6], ['ruJag', 1.6], ['ruGun', 2.2], ['ruHorse', .7], ['ruCuir', .7], ['ruDrag', .7], ['ruHus', .6], ['ruMil', 1.6], ['ruCos', 1], ['ruGren', .9]]")
s=s.replace("ot: [['otJan', 4], ['otNiz', 4], ['otDeli', 3], ['otSip', 1], ['otIrr', 4], ['otGun', 1]]","ot: [['otJan', 4], ['otNiz', 3], ['otArn', 1.6], ['otDeli', 2], ['otTat', 1.4], ['otMam', .7], ['otSip', 1], ['otIrr', 3], ['otGun', 1], ['otHorse', .5]]")
assert s.count("'otMam'")==1
open('ai.js','w').write(s)
