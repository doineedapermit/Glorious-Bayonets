import re
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('sim.js').read()
i=s.index("// Schools of war:"); j=s.index("const TRAITS = {")
s=s[:i]+"""// Training: what an army has been taught. The commander spends POINTS on it before the battle. n: only this country. Only in the realistic game
const POINTS = 4, SKILLS = {
  colonne: { n: 'fr', cost: 2, name: 'Attack columns', icon: 'charge', tip: 'Foot in attack column takes no extra damage from shooting' },
  batterie: { n: 'fr', cost: 1, name: 'Grand battery', icon: 'gun', tip: 'Massed batteries side by side do +1 damage' },
  empereur: { n: 'fr', cost: 1, name: 'The Emperor is here', icon: 'star', tip: 'The general steadies men 4 tiles away, not 2' },
  crest: { n: 'gb', cost: 1, name: 'Lie down', icon: 'cover', tip: 'Foot that has not moved this turn takes 1 less from cannon' },
  volley: { n: 'gb', cost: 2, name: 'Volley and cheer', icon: 'fire', tip: 'Foot in line takes 1 less when charged from the front' },
  thin: { n: 'gb', cost: 1, name: 'Thin red line', icon: 'line', tip: 'Foot in line takes no extra damage from the side' },
  suvorov: { n: 'ru', cost: 2, name: 'Suvorov’s bayonet', icon: 'blade', tip: 'Foot does +1 damage when it charges, as long as it has morale' },
  kutuzov: { n: 'ru', cost: 2, name: 'Kutuzov’s patience', icon: 'drum', tip: 'The army fights on until two thirds are lost, not 60%' },
  wall: { n: 'ru', cost: 1, name: 'Wall of guns', icon: 'gun', tip: 'A battery with foot beside it takes 1 less when charged' },
  gazi: { n: 'ot', cost: 2, name: 'The great rush', icon: 'charge', tip: 'Every charge in the first 5 turns does +1 damage' },
  nizam: { n: 'ot', cost: 1, name: 'The New Order', icon: 'crack', tip: 'Nizam-ı Cedid no longer melts away without morale' },
  swarm: { n: 'ot', cost: 1, name: 'Swarm of riders', icon: 'horse', tip: 'Horses do +1 damage when they charge a side or the rear' },
  march: { cost: 1, name: 'Forced march', icon: 'quick', tip: 'Columns go 1 tile farther in the first 2 turns' },
  pouches: { cost: 1, name: 'Full pouches', icon: 'ammo', tip: 'Every regiment that shoots has 1 more volley' },
  couriers: { cost: 1, name: 'Good couriers', icon: 'reach', tip: 'Orders far from the general cost 1, not 2' },
  hardy: { cost: 1, name: 'Hardened men', icon: 'tired', tip: 'Everyone gets tired one turn later' },
  sergeants: { cost: 2, name: 'Veteran sergeants', icon: 'man', tip: 'Men find 1 morale a turn even close to the enemy' },
}, skillsOf = n => Object.keys(SKILLS).filter(k => !SKILLS[k].n || SKILLS[k].n === n), spentOn = l => l.reduce((n, k) => n + SKILLS[k].cost, 0), RUSH = 5;
// a list of skills this country may have, within the points; anything else counts as none
const trained = (n, l) => Array.isArray(l) && l.length <= POINTS && new Set(l).size === l.length && l.every(k => typeof k === 'string' && skillsOf(n).includes(k)) && spentOn(l) <= POINTS ? l.slice() : [];
"""+s[j:]
open('sim.js','w').write(s)
ed('sim.js',[
("sky = 'fair', schools = []) {","sky = 'fair', skills = []) {"),
("const taught = (g, u, k) => g.school[u.side] === k, breakOf = (g, side) => g.school[side] === 'kutuzov' ? .67 : BREAK;","const taught = (g, u, k) => g.skills[u.side].includes(k), breakOf = (g, side) => g.skills[side].includes('kutuzov') ? .67 : BREAK, voiceOf = (g, side) => g.skills[side].includes('empereur') ? VOICE + 2 : VOICE, ammoOf = u => typeOf(u).am && typeOf(u).am + (u.more || 0);\n// the side of the target that is hit, as it counts for damage\nconst sideOf = (g, t, x, y) => { const f = flank(t, x, y); return f === 1 && t.form === 'line' && taught(g, t, 'thin') ? 0 : f; };"),
("used: false, stood: false, dead: false }; g.units.push(u);","used: false, stood: false, dead: false }; if (taught(g, u, 'pouches') && t.am) { u.more = 1; u.am++; } if (taught(g, u, 'march') && t.foot) u.fresh = 2; if (taught(g, u, 'hardy')) { u.hardy = 1; u.tire = -1; } g.units.push(u);"),
("? 2 : 0) + flank(t, u.x, u.y) + (t.form === 'open'","? 2 : 0) + sideOf(g, t, u.x, u.y) + (t.form === 'open'"),
("- (u.tire >= TIRED ? 1 : 0) + flank(t, u.x, u.y) + FORMS[t.form].hit","- (u.tire >= TIRED ? 1 : 0) + sideOf(g, t, u.x, u.y) + FORMS[t.form].hit"),
("- (t.form === 'line' && taught(g, t, 'volley')","+ (T.horse && taught(g, u, 'swarm') && sideOf(g, t, u.x, u.y) ? 1 : 0) - (V.gun && taught(g, t, 'wall') && g.units.some(q => !q.dead && q.side === t.side && typeOf(q).foot && q.x >= 0 && dist(q, t) <= 1) ? 1 : 0) - (t.form === 'line' && taught(g, t, 'volley')"),
(": t.gun && m ? Math.max(1, t.speed - mud) : m; }",": t.gun && m ? Math.max(1, t.speed - mud) : m + (u.fresh > 0 && (u.form === 'col' || u.form === 'march') ? 1 : 0); }"),
("dist(q, u) <= VOICE && !engaged(g, u)) u.coh++; }","dist(q, u) <= voiceOf(g, u.side) && !engaged(g, u)) u.coh++; if (u.coh === was && u.coh < T.coh && taught(g, u, 'sergeants') && !engaged(g, u)) u.coh++; }"),
("u.tire = Math.max(0, Math.min(4,","if (u.fresh) u.fresh--; u.tire = Math.max(u.hardy ? -1 : 0, Math.min(4,"),
("u.am < typeOf(u).am &&","u.am < ammoOf(u) &&"),("Math.min(typeOf(u).am, u.am + 2)","Math.min(ammoOf(u), u.am + 2)"),
("SCHOOLS, schoolsOf, taught, breakOf,","SKILLS, POINTS, skillsOf, spentOn, trained, taught, breakOf, voiceOf, ammoOf, sideOf,"),
])
s=open('sim.js').read()
s,n=re.subn(r"school: nations\.map\(.*?\)\[0\]\),","skills: nations.map((n, i) => sky === 'plain' ? [] : trained(n, skills[i])),",s,count=1); assert n==1
a=re.search(r"^const costOf = .*$",s,re.M).group(0); assert "> FAR" in a,a
b=re.sub(r"(dist\([^()]*\) > FAR)",r"\1 && !taught(g, u, 'couriers')",a); assert b!=a
s=s.replace(a,b); print(b[:400]); open('sim.js','w').write(s)
ed('duel.js',[
("school: [g.school[1], g.school[0]]","skills: [g.skills[1], g.skills[0]]"),
("d: S.schoolsOf(a.n).includes(a.d) ? a.d : S.schoolsOf(a.n)[0] }","d: S.trained(a.n, a.d) }"),
("g.sky, g.school,","g.sky, g.skills,"),
("S.SKY, S.SCHOOLS]) + [S.newGame, S.breakOf,","S.SKY, S.SKILLS, S.POINTS]) + [S.newGame, S.breakOf, S.voiceOf, S.ammoOf, S.sideOf, S.trained,"),
])
ed('ai.js',[
("const AI = { plan, army, MIX };","""// what the computer trains its men in: one thing of its own country first, then whatever fits
function skills(nat, seed = 0) { const R = rnd(seed * 17 + nat.charCodeAt(0)), l = S.skillsOf(nat), own = l.filter(k => S.SKILLS[k].n), out = [own[R() * own.length | 0]]; for (let i = 0; i < 40; i++) { const left = S.POINTS - S.spentOn(out); if (!left) break; const from = R() < .5 ? own : l, k = from[R() * from.length | 0]; if (!out.includes(k) && S.SKILLS[k].cost <= left) out.push(k); } return out; }
const AI = { plan, army, skills, MIX };"""),
])
ed('main.js',[
("side = S.flank(t, u.x, u.y), cov","side = S.sideOf(P, t, u.x, u.y), cov"),
("${g.school[s] ? `<h4>${S.SCHOOLS[g.school[s]].name}</h4>${S.SCHOOLS[g.school[s]].tip}` : ''}`)","${!S.real(g) ? '' : s && mode !== 'over' ? '<br><i>How they were trained, you will learn after the battle.</i>' : DESK.training(g.skills[s])}`)"),
("[DESK.taughtBy(opts.me), S.schoolsOf(opts.foe)[opts.seed % 2]]","[DESK.taughtBy(opts.me), AI.skills(opts.foe, opts.seed)]"),
("S.typeOf(u).am && u.am <= S.typeOf(u).am - 2","S.typeOf(u).am && u.am <= S.ammoOf(u) - 2"),
("d: DESK.taughtBy(opts.me)","d: opts.sky === 'plain' ? [] : DESK.taughtBy(opts.me)"),
("${row('Points', g.score[0], g.score[1])}","${S.real(g) ? `<tr class=\"taught\"><td>${DESK.badges(g.skills[0])}</td><th>Training</th><td>${DESK.badges(g.skills[1])}</td></tr>` : ''}${row('Points', g.score[0], g.score[1])}"),
("`, 'over'); if (duel) {","`, 'over'); DESK.explain($('#modal')); if (duel) {"),
("ways: 10, opts","ways: 11, opts"),("s.ways !== 10","s.ways !== 11"),
])
s=open('main.js').read(); print([m.group(0) for m in re.finditer(r".{60}VOICE.{30}",s)])
s=open('desk.js').read()
i=s.index("const taughtBy ="); j=s.index("const draw = () => page ===")
s=s[:i]+"""// ---------- training: skills bought with points ----------
const taughtBy = n => { const l = (opts.training || {})[n]; return l ? S.trained(n, l) : AI.skills(n, 3); };
const badge = k => `<i class="skill" data-k="${k}">${ICON[S.SKILLS[k].icon] || ''}</i>`, badges = l => `<div class="badges">${l.map(badge).join('')}</div>`, training = l => l.map(k => `<div class="told"><div>${badge(k)}<p><b>${S.SKILLS[k].name}</b>${S.SKILLS[k].tip}</p></div></div>`).join('');
const explain = el => el.querySelectorAll('.skill').forEach(b => { const q = S.SKILLS[b.dataset.k]; tipOn(b, `<h4>${q.name}</h4>${q.tip}`); });
function train() { const n = opts.me, l = taughtBy(n), left = S.POINTS - S.spentOn(l), set = q => { opts.training = { ...opts.training, [n]: q }; keep(); train(); }, dots = c => `<u>${'<i></i>'.repeat(c)}</u>`, card = k => { const q = S.SKILLS[k], on = l.includes(k); return `<button class="train ${on ? 'on' : ''}" data-k="${k}" aria-pressed="${on}" ${on || q.cost <= left ? '' : 'disabled'}>${ICON[q.icon] || ''}<span><b>${q.name}</b>${q.tip}</span>${dots(q.cost)}</button>`; }, all = S.skillsOf(n);
  modal(`<header><h1>How your army is trained</h1><p>${Array.from({ length: S.POINTS }, (_, i) => `<i class="${i < left ? '' : 'gone'}"></i>`).join('')}<span>${left ? `${left} point${left > 1 ? 's' : ''} left` : 'All points spent'}</span></p></header><h3>${NATIONS[n].name} only</h3><div class="skills">${all.filter(k => S.SKILLS[k].n).map(card).join('')}</div><h3>Any army</h3><div class="skills">${all.filter(k => !S.SKILLS[k].n).map(card).join('')}</div><div class="end"><button id="kAuto">Suggest</button><button id="kNone" ${l.length ? '' : 'disabled'}>Clear</button><span></span><button id="kDone" class="main">Done</button></div>`, 'school');
  document.querySelectorAll('.train').forEach(b => b.onclick = () => { const k = b.dataset.k; set(l.includes(k) ? l.filter(q => q !== k) : [...l, k]); }); $('#kAuto').onclick = () => { opts.lesson = (opts.lesson || 0) + 1; set(AI.skills(n, opts.lesson)); }; $('#kNone').onclick = () => set([]); $('#kDone').onclick = () => modal(''); }
"""+s[j:]
s,n=re.subn(r"\$\{opts\.sky === 'plain' \? `<p>\$\{NATIONS\[opts\.me\]\.motto\}</p>` : `<div class=\"seg schools\".*?</div>`\}</div>\n","<p>${NATIONS[opts.me].motto}</p></div>${opts.sky === 'plain' ? '' : `<div class=\"field training\"><label>Training</label><button id=\"sTrain\" aria-label=\"Training\">${badges(taughtBy(opts.me))}${S.spentOn(taughtBy(opts.me)) < S.POINTS ? `<em>${S.POINTS - S.spentOn(taughtBy(opts.me))}</em>` : ''}</button></div>`}\\n",s,flags=re.S); assert n==1
s,n=re.subn(r"  all\('\[data-s\]'.*?\n","  if ($('#sTrain')) { $('#sTrain').onclick = () => { tip(''); train(); }; tipOn($('#sTrain'), `<h4>Training</h4>${training(taughtBy(opts.me)) || 'Nothing yet.'}<p>Click to change it.</p>`); }\n",s); assert n==1
for a,b in [("window.DESK = { taughtBy,","window.DESK = { taughtBy, badges, training, explain,"),("u.am, t.am, 'Cartridges'","u.am, S.ammoOf(u), 'Cartridges'"),("'tired', 4 - u.tire, 4, 'Breath'","'tired', Math.min(4, 4 - u.tire), 4, 'Breath'")]:
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
open('desk.js','w').write(s)
s=open('style.css').read(); i=s.index("\n.muster .schools{"); s=s[:i]+"""
.badges{display:flex;gap:4px}.skill{width:28px;height:28px;padding:4px;display:grid;place-items:center;border-radius:50%;background:#3a2a18;color:#e6bb62;border:1px solid #b98a35;flex:none}.skill svg{width:100%;height:100%}
#sTrain{height:36px;min-width:52px;padding:0 6px;display:flex;align-items:center;gap:5px}#sTrain em{font:700 14px 'Alegreya Sans',sans-serif;color:#fff3d8;background:var(--fi);border-radius:9px;min-width:18px;line-height:18px;text-align:center}
#tip .told .skill{width:30px;height:30px}.taught td{padding:3px 0}.taught .badges{justify-content:flex-start}.taught td:last-child .badges{justify-content:flex-end}
.box.school{width:min(960px,calc(100vw - 20px));max-width:none;padding:22px 28px 20px}.school header{display:flex;justify-content:space-between;align-items:center;gap:12px}.school h1{font-size:32px;margin:0}.school header p{display:flex;gap:9px;align-items:center;font:italic 400 17px/1 Alegreya,serif;margin:0;white-space:nowrap}.school header i,.train u i{width:14px;height:14px;transform:rotate(45deg);border:1.5px solid #8a5a1c;background:#c9963a;flex:none}.school header i.gone,.train u i{background:none}.school header span{margin-left:5px}.school h3{font-size:19px;margin:13px 0 7px;color:#7d2a22;text-align:left}
.skills{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.school button.train{display:grid;grid-template-columns:40px 1fr auto;gap:11px;align-items:center;text-align:left;height:auto;min-height:74px;padding:8px 13px 8px 11px;background:rgba(255,250,232,.4);border:1px solid rgba(90,62,28,.5);box-shadow:none;font:500 15px/1.15 Alegreya,serif;color:#5e4a2e;white-space:normal}.train svg{width:38px;height:38px;color:#5a4426}.train b{display:block;font:600 18px/1.1 Alegreya,serif;color:#2b1e11;margin-bottom:3px}.train u{display:flex;flex-direction:column;gap:9px;text-decoration:none}.train u i{width:11px;height:11px}
.school button.train:hover:not(:disabled){border-color:#8a5a1c;background:rgba(255,250,232,.8)}.school button.train.on,.school button.train.on:hover{background:#3a2a18;border-color:#d8ab55;box-shadow:0 0 0 1px #d8ab55;color:#cdb98e}.train.on b{color:#f6e7c1}.train.on svg{color:#e6bb62}.train.on u i{background:#e6bb62}.school button.train:disabled{opacity:.45}
@media(max-width:1560px){.muster .who h1{font-size:23px}}@media(max-width:1340px){.muster .who{overflow:hidden}.muster .who h1{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.muster .who p{display:none}}
@media(max-height:519px){.box.school{padding:9px 14px}.school h1{font-size:20px}.school h3{font-size:15px;margin:4px 0 3px}.skills{gap:5px}.school button.train{min-height:46px;grid-template-columns:24px 1fr auto;gap:7px;padding:3px 9px 3px 7px;font-size:12.5px;line-height:1.05}.train svg{width:24px;height:24px}.train b{font-size:14.5px;margin-bottom:1px}.school .end{margin-top:6px}.school .end button{height:34px}#sTrain{height:30px}.skill{width:23px;height:23px;padding:3px}.muster .who h1{display:none}}
@media(max-width:699px) and (min-height:520px){.box.school{padding:14px 12px}.school header{flex-wrap:wrap;gap:6px}.school h1{font-size:24px}.skills{grid-template-columns:1fr;gap:5px}.school h3{margin:8px 0 5px;font-size:17px}.school button.train{min-height:54px;padding:5px 12px 5px 9px;grid-template-columns:30px 1fr auto;font-size:14.5px}.train svg{width:29px;height:29px}.train b{font-size:16.5px;margin-bottom:1px}#sTrain{height:32px;padding:0 4px}.skill{width:24px;height:24px;padding:3px}}
"""; open('style.css','w').write(s)
p='/tmp/claude-0/s/959194309783/scratchpad/worth.js';s=open(p).read()
s=s.replace("S.schoolsOf(n)[rnd()*2|0]","AI.skills(n,rnd()*9999|0)").replace("g.school])","g.skills])"); open(p,'w').write(s)
p='/tmp/claude-0/s/959194309783/scratchpad/worth.py';s=open(p).read()
i=s.index("\nsc={}"); s=s[:i]+"""
sk=sorted({k for r in rows for l in r[9] for k in l}); nn=['fr','gb','ru','ot']
X2=np.zeros((len(rows),len(sk)+5)); y2=np.array([.5 if r[4]<0 else float(r[4]==0) for r in rows])
for i,r in enumerate(rows):
    for s_,l in ((1,r[9][0]),(-1,r[9][1])):
        for k in l: X2[i,sk.index(k)]+=s_
    X2[i,len(sk)+nn.index(r[0])]+=1; X2[i,len(sk)+nn.index(r[1])]-=1; X2[i,-1]=1
A=X2.T@X2+3*np.eye(X2.shape[1]); w=np.linalg.solve(A,X2.T@y2); se=np.sqrt(np.diag(np.linalg.inv(A))*(y2-X2@w).var())
print('skills, extra chance to win:',{k:'%+.0f±%.0f'%(100*w[i],100*se[i]) for i,k in enumerate(sk)})
"""; open(p,'w').write(s)
