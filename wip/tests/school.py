B='/home/user/glorious-bayonets/'
def ed(p,prs):
    s=open(B+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(B+p,'w').write(s)
ed('sim.js',[
("const TRAITS = {","""// Schools of war: how an army has been taught to fight. The commander picks one of two before the battle. Only in the realistic game
const SCHOOLS = {
  colonne: { n: 'fr', name: 'Attack columns', icon: 'charge', tip: 'Foot in attack column takes no extra damage from shooting. March straight at them and break through.' },
  batterie: { n: 'fr', name: 'Grand battery', icon: 'gun', tip: 'A massed battery beside another massed battery does +1 damage. Blast a hole, then send in the rest.' },
  crest: { n: 'gb', name: 'Lie down', icon: 'shield', tip: 'Foot that has not moved this turn takes 1 less from cannon. Let them come to you.' },
  volley: { n: 'gb', name: 'Volley and cheer', icon: 'fire', tip: 'Foot in line takes 1 less when charged from the front. A thin line that columns cannot break.' },
  suvorov: { n: 'ru', name: 'Suvorov’s bayonet', icon: 'blade', tip: 'Foot with full morale does +1 damage when it charges. The bullet is a fool, the bayonet a fine fellow.' },
  kutuzov: { n: 'ru', name: 'Kutuzov’s patience', icon: 'drum', tip: 'The army fights on until 70% is lost, not 60%. Wear them down and outlast them.' },
  gazi: { n: 'ot', name: 'The great rush', icon: 'horse', tip: 'Every charge in the first 5 turns does +1 damage. Win early, or not at all.' },
  nizam: { n: 'ot', name: 'The New Order', icon: 'man', tip: 'Nizam-ı Cedid no longer melts away without morale, and does +1 damage when it shoots without having moved.' },
}, schoolsOf = n => Object.keys(SCHOOLS).filter(k => SCHOOLS[k].n === n), RUSH = 5;
const TRAITS = {"""),
("function newGame(armies, nations, map = MAP.id, sky = 'fair') { use(map, sky);","function newGame(armies, nations, map = MAP.id, sky = 'fair', schools = []) { use(map, sky);"),
("const g = { map: MAP.id, sky: MAP.sky,","const g = { map: MAP.id, sky: MAP.sky, school: nations.map((n, i) => sky === 'plain' ? '' : SCHOOLS[schools[i]] && SCHOOLS[schools[i]].n === n ? schools[i] : schoolsOf(n)[0]),"),
("const genOf = (g, side) =>","const taught = (g, u, k) => g.school[u.side] === k, breakOf = (g, side) => g.school[side] === 'kutuzov' ? .7 : BREAK;\nconst genOf = (g, side) =>"),
("G.take); const c = cover(g, t.x, t.y), far","G.take); if (t.form === 'col' && taught(g, t, 'colonne')) d--; if (T.gun && u.form === 'mass' && taught(g, u, 'batterie') && g.units.some(q => q !== u && !q.dead && q.side === u.side && q.form === 'mass' && dist(q, u) <= 1)) d++; if (T.gun && !t.moved && typeOf(t).foot && taught(g, t, 'crest')) d--; if (u.k === 'otNiz' && !u.moved && taught(g, u, 'nizam')) d++; const c = cover(g, t.x, t.y), far"),
("&& land(u.x, u.y) !== 'H' ? 1 : 0); return Math.max(1, d); }","&& land(u.x, u.y) !== 'H' ? 1 : 0) + (taught(g, u, 'suvorov') && T.foot && u.coh === T.coh || taught(g, u, 'gazi') && g.turn <= RUSH ? 1 : 0) - (t.form === 'line' && taught(g, t, 'volley') && !flank(t, u.x, u.y) ? 1 : 0); return Math.max(1, d); }"),
("if (u.coh === 0 && T.has.breaks) {","if (u.coh === 0 && T.has.breaks && !(u.k === 'otNiz' && taught(g, u, 'nizam'))) {"),
("if (lost[0] >= BREAK || lost[1] >= BREAK) g.over = { win: lost[0] >= BREAK && lost[1] >= BREAK ? lost[0] < lost[1] ? 0 : lost[1] < lost[0] ? 1 : -1 : lost[0] >= BREAK ? 1 : 0, why: 'break' };","const gone = lost.map((l, s) => l >= breakOf(g, s)); if (gone[0] || gone[1]) g.over = { win: gone[0] && gone[1] ? lost[0] < lost[1] ? 0 : lost[1] < lost[0] ? 1 : -1 : gone[0] ? 1 : 0, why: 'break' };"),
("SKY, FOG, real,","SKY, FOG, SCHOOLS, schoolsOf, taught, breakOf, real,"),
])
ed('duel.js',[
("return { ...g, gen: [g.gen[1], g.gen[0]],","return { ...g, school: [g.school[1], g.school[0]], gen: [g.gen[1], g.gen[0]],"),
("return sum <= gold ? { n: a.n, l: a.l.slice() } : null;","return sum <= gold ? { n: a.n, l: a.l.slice(), d: S.schoolsOf(a.n).includes(a.d) ? a.d : S.schoolsOf(a.n)[0] } : null;"),
("[a.n, b.n], map, sky);","[a.n, b.n], map, sky, [a.d, b.d]);"),
("JSON.stringify([g.turn, g.sky, g.gen,","JSON.stringify([g.turn, g.sky, g.school, g.gen,"),
("S.FAR, S.SKY]) + [S.real,","S.FAR, S.SKY, S.SCHOOLS]) + [S.newGame, S.breakOf, S.real,"),
])
ed('main.js',[
("1 - lost[s] / S.BREAK)","1 - lost[s] / S.breakOf(g, s))"),
("army can lose before it breaks.`)","army can lose before it breaks.${g.school[s] ? `<h4>${S.SCHOOLS[g.school[s]].name}</h4>${S.SCHOOLS[g.school[s]].tip}` : ''}`)"),
("[opts.me, opts.foe], opts.map, opts.sky); if (school)","[opts.me, opts.foe], opts.map, opts.sky, [DESK.taughtBy(opts.me), S.schoolsOf(opts.foe)[opts.seed % 2]]); if (school)"),
("r.choose({ n: opts.me, l: opts.list });","r.choose({ n: opts.me, l: opts.list, d: DESK.taughtBy(opts.me) });"),
("ways: 9, opts","ways: 10, opts"),("s.ways !== 9","s.ways !== 10"),
])
ed('desk.js',[
("const draw = () => page ===","const taughtBy = n => (opts.school || {})[n] || S.schoolsOf(n)[0];\nconst draw = () => page ==="),
("<p>${NATIONS[opts.me].motto}</p></div>\n","${opts.sky === 'plain' ? `<p>${NATIONS[opts.me].motto}</p>` : `<div class=\"seg schools\" role=\"group\" aria-label=\"School of war\">${S.schoolsOf(opts.me).map(k => `<button data-s=\"${k}\" class=\"${taughtBy(opts.me) === k ? 'on' : ''}\" aria-pressed=\"${taughtBy(opts.me) === k}\">${ICON[S.SCHOOLS[k].icon]}<span>${S.SCHOOLS[k].name}</span></button>`).join('')}</div>`}</div>\n"),
("  if ($('#sSky')) {","  all('[data-s]', b => { const q = S.SCHOOLS[b.dataset.s]; b.onclick = () => { opts.school = { ...opts.school, [opts.me]: b.dataset.s }; keep(); }; tipOn(b, `<h4>${q.name}</h4>${q.tip}`); });\n  if ($('#sSky')) {"),
("window.DESK = { chart,","window.DESK = { taughtBy, chart,"),
])
open(B+'style.css','a').write("""
.muster .schools{margin-top:5px;width:max-content}.muster .schools button{height:32px;padding:0 11px 0 7px;display:flex;gap:6px;align-items:center;font-size:15.5px;white-space:nowrap}.schools svg{width:19px;height:19px;flex:none}
@media(max-width:1180px){.schools button:not(.on) span{display:none}.muster .schools button{padding:0 7px}}
@media(max-height:519px){.muster .schools{margin:0}.muster .who h1{display:none}.muster .schools button{height:30px;font-size:14px}}
@media(max-width:699px) and (min-height:520px){.muster .who h1{display:none}.muster .schools{margin:0}.muster .schools button{height:32px;font-size:14px}}
""")
p='/tmp/claude-0/s/959194309783/scratchpad/worth.js';s=open(p).read()
s=s.replace("S.newGame([A,B],[a,b],m,sky)","S.newGame([A,B],[a,b],m,sky,[a,b].map(n=>S.schoolsOf(n)[rnd()*2|0]))").replace("A,B,g.turn])","A,B,g.turn,g.school])")
open(p,'w').write(s)
p='/tmp/claude-0/s/959194309783/scratchpad/worth.py';s=open(p).read()
s+="""
sc={}
for r in rows:
    if len(r)>9 and r[0]!=r[1]:
        for i in (0,1): sc.setdefault(r[9][i],[]).append(.5 if r[4]<0 else float(r[4]==i))
print({k:'%.0f%% of %d'%(100*np.mean(v),len(v)) for k,v in sorted(sc.items())})
"""
open(p,'w').write(s)
