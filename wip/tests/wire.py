import os,re
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for q in prs:
        a,b=q[0],q[1]; n=q[2] if len(q)>2 else 1
        assert s.count(a)==n,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('main.js',[
# order costs
("const spent = () => orders.reduce((n, o) => n + (o.free ? 0 : 1), 0);","const spent = () => orders.reduce((n, o) => n + (o.cost == null ? 1 : o.cost), 0), most = () => P && g ? S.capOf(mode === 'battle' ? g : P, 0) : S.CAP;"),
("if (us.some(u => u.dead)) return false; const u = us[0];\n","if (us.some(u => u.dead)) return false; const u = us[0]; if (o.k === 'lead') return S.canLead(p, u);\n"),
("const c = o.free ? 0 : 1; if (n + c > S.CAP) continue; n += c;","const c = S.costOf(P, o), was = S.genOf(P, 0); if (n + c > S.capOf(P, 0)) continue; n += c; o.cost = c; if (o.k === 'lead') o.was = [was.x, was.y];"),
("if (!o.free && spent() >= S.CAP) return note('All 12 orders are used. Undo one, or press Battle.');","const c = S.costOf(P, o), left = most() - spent(); if (c > left) return note(left > 0 ? 'It is far from the general, so its orders cost 2. You have 1 left.' : `All ${most()} orders are used. Undo one, or press Battle.`);"),
("charge: 'charge', hold: 'hold' })[o.k];\nconst listOf = (id, fi) => orders.filter(o => (","charge: 'charge', hold: 'hold', lead: 'star' })[o.k];\nconst listOf = (id, fi) => orders.filter(o => o.k !== 'lead' && ("),
("charge: 'Charge', hold: 'Fire at will' })[o.k];","charge: 'Charge', hold: 'Fire at will', lead: 'The general rides' })[o.k];"),
("function sayOrder(o, who = true) { const u = g.units[o.us[0]],","function sayOrder(o, who = true) { if (o.k === 'lead') return who ? `<b>The general</b> rides to ${typeName(g.units[o.us[0]])}` : 'the general rides here'; const u = g.units[o.us[0]],"),
# sheet, tray
("Orders <b>${n}/${S.CAP}</b>","Orders <b>${n}/${most()}</b>"),("<span>${n} of ${S.CAP}</span>","<span>${n} of ${most()}</span>"),("Math.max(S.CAP, orders.length)","Math.max(most(), orders.length)"),
("${o.free ? ' <em>free</em>' : ''}","${o.cost === 0 ? ' <em>free</em>' : o.cost > 1 ? ' <em>costs 2</em>' : ''}"),
("plan && n >= S.CAP; }","plan && n >= most(); }"),
("const full = spent() >= S.CAP; us","const full = spent() >= most(), chief = mode === 'plan' ? P.gen[0] : gens[0]; us"),
("<i class=\"rear\">${ICON.behind}</i></button>","<i class=\"rear\">${ICON.behind}</i><i class=\"chief\">${ICON.star}</i></button>"),
("${u.id === sel ? 'sel' : grp","${u.id === chief && !gone ? 'leads' : ''} ${u.id === sel ? 'sel' : grp"),
("const left = S.CAP - spent();","const left = most() - spent();"),("All ${S.CAP} orders given","All ${most()} orders given"),
("full = mode === 'plan' && spent() >= S.CAP; arrows(c);","full = mode === 'plan' && spent() >= most(); arrows(c); weather(c);"),
("spent() >= S.CAP) continue; orders.push(o); n++; }","spent() + 1 > most()) continue; o.cost = 1; orders.push(o); n++; }"),
# the general
("let alone = false;","let gens = [-1, -1]; // whom each general is with, as shown on the field\nlet alone = false;"),
("function bar_(u, k) { const T = S.typeOf(u),","function bar_(u, k) { if (k === 'lead') { const q = S.genOf(P, 0); return !q ? 'Your general has fallen.' : q === u ? 'Your general is with this regiment.' : S.canLead(P, u) ? '' : `Too far: he rides at most ${S.RIDE} tiles.`; } const T = S.typeOf(u),"),
("if (k === 'swap') return twoAt() ? trade2() : note('Stand another regiment on its tile first.'); if (S.formsOf","if (k === 'swap') return twoAt() ? trade2() : note('Stand another regiment on its tile first.'); if (k === 'lead') { g.gen[0] = gens[0] = u.id; P = S.clone(g); return fresh(); } if (S.formsOf"),
("if (k === 'team') return brigade();","if (k === 'team') return brigade(); if (k === 'lead') return give({ k: 'lead', us: [u.id] });"),
("if (up && k !== 'form' && k !== 'swap' ||","if (up && k !== 'form' && k !== 'swap' && k !== 'lead' ||"),
("why = up ? k === 'swap'","why = up ? k === 'lead' ? g.gen[0] === u.id ? 'Your general is with this regiment.' : '' : k === 'swap'"),
("on = sub && sub.k === k || k === 'team' && extra.size;","on = sub && sub.k === k || k === 'team' && extra.size || k === 'lead' && (up ? g : P).gen[0] === u.id;"),
(": used === 2 ? 'Orders given' : FORMS[u.form].name;",": used === 2 ? 'Orders given' : FORMS[u.form].name + (S.typeOf(u).range && !u.am ? ', out of cartridges' : u.tire >= S.TIRED ? ', tired' : '') + (S.costOf(P, { k: 'form', us: [u.id] }) > 1 ? '. Orders cost 2 here' : '');"),
("form: o.form ? 'form' : 'right', swap: 'swap'","form: o.form ? 'form' : 'right', swap: 'swap'"),
("FORMS[u.form].shot && u.foe < 0;","FORMS[u.form].shot && u.foe < 0 && u.am > 0;"),
("function whyNot(u, t) {","function whyNot(u, t) { if (S.typeOf(u).range && !u.am) return 'It has no cartridges left. It gets more after a turn of rest, away from the enemy.';"),
("const d = S.dist(u, t); if (S.typeOf(u).horse ?","const d = S.dist(u, t); if (d > 2 && g.sky === 'fog' && g.turn <= S.FOG && !S.typeOf(u).horse) return 'The fog hides them. Nobody can shoot farther than 2 tiles.'; if (S.typeOf(u).horse ?"),
("? '' : 'It cannot shoot in this formation.'; const","? '' : 'It cannot shoot in this formation.'; const",0),
("if (k === 'hold') return atWill(u) ? '' :","if (['fire', 'hold'].includes(k) && T.range && !u.am) return 'No cartridges left. Let it rest away from the enemy.'; if (k === 'hold') return atWill(u) ? '' :"),
# forecast reasons
("T.horse && t.form === 'square' ? 'A square stops horses' : ''].filter","T.horse && t.form === 'square' ? 'A square stops horses' : '', k === 'shot' && S.dist(u, t) > 3 ? 'Long shot −1' : '', k === 'shot' && S.dist(u, t) > 1 && (P.smoke[u.y * W + u.x] || P.smoke[t.y * W + t.x]) ? 'Smoke −1' : '', k === 'shot' && !T.gun && g.sky === 'rain' ? 'Wet powder −1' : '', k === 'charge' && u.tire >= S.TIRED ? 'Tired −1' : ''].filter"),
("${KIND[T.cls]}<br>${FORMS[u.form].name}","${KIND[T.cls]}, ${sizeOf(T, u.hp)}<br>${FORMS[u.form].name}") if False else ("foe ? 'Enemy ' + KIND[T.cls].toLowerCase() : KIND[T.cls]}<br>${FORMS[u.form].name}</p>","foe ? 'Enemy ' + KIND[T.cls].toLowerCase() : KIND[T.cls]}<br>${sizeOf(T, u.hp)}, ${FORMS[u.form].name.toLowerCase()}</p>"),
# marks
("  if (mode !== 'plan') return; const u = P.units[sel];\n","  { const q = g.units[gens[0]], G = (mode === 'plan' ? P : g).gen[0], c = (mode === 'plan' ? P : g).units[G]; if (c && sel === G && c.x >= 0 && ['plan', 'deploy'].includes(mode)) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (S.dist(c, { x, y }) <= S.VOICE) tile(x, y, GOLD, .2, 0, 31); }\n  if (mode !== 'plan') return; const u = P.units[sel];\n"),
("if (o.k === 'move') { const dx = o.at[j][0]","if (o.k === 'lead') { arrow(c, [mid(...o.was), mid(...o.at[j])], 'lead', { a, w: 6 }); return; } if (o.k === 'move') { const dx = o.at[j][0]"),
("foe: ['#c9573f', '#7d2115'] };","foe: ['#c9573f', '#7d2115'], lead: ['#f6d77c', '#a87a22'] };"),
# plates: the general's star, and what is wrong with a regiment
("r * 1.56, r * 1.56);\n","r * 1.56, r * 1.56);\n    if ((mode === 'plan' && v.side === 0 ? P.gen[0] : gens[v.side]) === v.id) { const R = 8.4 * z, X = x + w / 2, Y = y - R - 3.5 * z; seal(c, X, Y, R, v.side ? '#7c2016' : '#23426f', '#f4cf6b'); const p = picture.star; if (p.complete) c.drawImage(p, X - R * .72, Y - R * .76, R * 1.44, R * 1.44); }\n    { const q = (mode === 'plan' ? P : g).units[v.id], bad = []; if (mode !== 'battle' && q && v.t.am && q.am < 2) bad.push(['ammo', q.am ? '#a86a14' : '#93281b']); if (mode !== 'battle' && q && q.tire >= S.TIRED) bad.push(['tired', '#a86a14']); bad.forEach(([i, col], n) => { const R = 5.6 * z, X = x + R + n * R * 2.5, Y = y + h + h2 + R + 5 * z; seal(c, X, Y, R, col, 'rgba(255,236,190,.75)'); const p = picture[i]; if (p.complete) c.drawImage(p, X - R * .74, Y - R * .74, R * 1.48, R * 1.48); }); }\n"),
("seal(c, X, Y, 7.8 * z, fi ? '#93281b' : '#3d6532');","seal(c, X, Y, 7.8 * z, o.k === 'lead' ? '#8a6418' : fi ? '#93281b' : '#3d6532');"),
# playing the turn
("else if (out === 'town') pop(","else if (out === 'lead') { gens[side(e.u)] = e.u; if (v) pop(v.x, v.z, 'The general', '#ffe2a8'); } else if (out === 'fall') { gens[e.side] = -1; const q = v || { x: (g.units[e.u].x + .5) * Q, z: (g.units[e.u].y + .5) * Q }; pop(q.x, q.z, 'The general falls', e.side ? '#cfe0b8' : '#ffb3a3', 1); note(e.side ? 'The enemy general has fallen. They give 4 orders fewer from now on.' : 'Your general has fallen. You can give 4 orders fewer from now on.', 5000); } else if (out === 'panic' && v) { v.coh = e.coh; if (!e.all) pop(v.x, v.z, 'Panic', '#f0c674'); } else if (out === 'town') pop("),
# saves and set-up
("$('#bOrders').hidden = false; labels('Undo', 'Suggest', 'Battle'); table.gridTo = 1; P = S.clone(g);","$('#bOrders').hidden = false; labels('Undo', 'Suggest', 'Battle'); table.gridTo = 1; P = S.clone(g); gens = g.gen.slice(); skies();"),
("att2: [...g.att2] }, ways: 8,","att2: [...g.att2], smoke: [...g.smoke] }, ways: 9,"),
("[opts.me, opts.foe], opts.map); await","[opts.me, opts.foe], opts.map, opts.sky); await"),
("P = S.clone(g); table.sync(g); mode = 'deploy';","P = S.clone(g); gens = [g.gen[0], -1]; skies(); table.sync(g); mode = 'deploy';"),
("DUEL.muster(a, b, o.map);","DUEL.muster(a, b, o.map, o.sky);"),
("if (s && s.g && s.ways !== 8) for (const u of s.g.units) u.f *= 2; // saved before there were eight ways to face\n","if (s && s.ways !== 9) { s.g = null; store('save', null); } // saved under older rules\n"),
("S.use(s && s.g ? s.g.map : opts.map);","s && s.g ? S.use(s.g.map, s.g.sky) : S.use(opts.map, opts.sky);"),
("back: Int16Array.from(s.g.back),","back: Int16Array.from(s.g.back), smoke: Uint8Array.from(s.g.smoke),"),
("level: .7, list: null, clock: 0,","level: .7, list: null, clock: 0, sky: 'fair',"),
("clock: opts.clock || 0 })); lobby(); };","clock: opts.clock || 0, sky: opts.sky || 'fair' })); lobby(); };"),
("[90, '90 sec'], [120, '2 min']])}</div></div>`","[90, '90 sec'], [120, '2 min']])}</div><div class=\"field\"><label>Weather</label>${seg('sky', Object.keys(S.SKY).map(k => [k, S.SKY[k].name]))}</div></div>`"),
("[w]: w === 'map' ? v : +v }","[w]: w === 'map' || w === 'sky' ? v : +v }"),
# clock tick
("table.step(dt); countdown();","table.step(dt); if (g && mode !== 'setup' && !window.GB_BLIND) haze(dt); countdown();"),
("else if (k === 'x') tool('swap');","else if (k === 'x') tool('swap'); else if (k === 'g') tool('lead');"),
# words
("You have 12 orders a turn.'","You have 12 orders a turn, 8 once your general has fallen.'"),
("He","He",0) if False else ("'Hits from the side do 1 more damage, from behind 2 more. '],","'Hits from the side do 1 more damage, from behind 2 more. '], ['star', `<b>The general:</b> regiments within ${S.VOICE} tiles of him find their courage again even close to the enemy. Orders to regiments more than ${S.FAR} tiles away cost 2. If the regiment he is with is destroyed, he falls.`], ['ammo', '<b>Cartridges:</b> foot carry 4 volleys, guns 6. A turn of rest away from the enemy brings 2 back.'], ['tired', '<b>Tired</b> regiments charge and fight worse, and tired horses are slow. A turn without fighting helps.'], ['smoke', 'A volley leaves <b>smoke</b> for a turn. Shots through it do 1 less. When a regiment is destroyed, the ones next to it <b>panic</b> and lose 2 morale.'],"),
])
s=open('main.js').read()
i=s.index("// ---------- plates over the regiments")
s=s[:i]+r"""// ---------- the sky, and the smoke that hangs where men have fired ----------
const skies = () => table.weather(g.sky === 'fog' ? g.turn <= S.FOG ? 'misty' : 'morning' : g.sky === 'rain' ? 'rain' : 'day');
let puffT = 0; function haze(dt) { if ((puffT += dt) < .3) return; puffT = 0; const q = mode === 'plan' || mode === 'wait' ? g.smoke : null; if (q) for (let i = 0; i < q.length; i++) if (q[i] && Math.random() < .8) table.wisp((i % W + .15 + Math.random() * .7) * Q, ((i / W | 0) + .15 + Math.random() * .7) * Q); }
const DROPS = Array.from({ length: 150 }, () => [Math.random(), Math.random(), .6 + Math.random() * .7]);
function weather(c) { if (g.sky !== 'rain') return; const t = performance.now() / 1000; c.save(); c.strokeStyle = 'rgba(214,226,238,.30)'; c.lineWidth = 1; c.beginPath(); const n = small() ? 80 : 150; for (let i = 0; i < n; i++) { const [a, b, v] = DROPS[i], y = ((b + t * v * 1.5) % 1.1 - .05) * innerHeight, x = ((a + y / innerHeight * .1) % 1) * innerWidth; c.moveTo(x, y); c.lineTo(x + 2.4 * v, y + 24 * v); } c.stroke(); c.restore(); }

"""+s[i:]
s=s.replace("  ['team', 'team'","  ['lead', 'star', 'General', 'G', 'Your general rides to this regiment. Men within 2 tiles of him recover morale even close to the enemy, and orders cost only 1 near him. If this regiment is destroyed, he falls.'], ['team', 'team'",1) if "\n  ['team', 'team'" in s else s.replace(", ['team', 'team'",", ['lead', 'star', 'General', 'G', 'Your general rides to this regiment. Men within 2 tiles of him recover morale even close to the enemy, and orders cost only 1 near him. If this regiment is destroyed, he falls.'], ['team', 'team'",1)
assert "'lead', 'star', 'General'" in s
open('main.js','w').write(s)
d=open('desk.js').read(); m=re.search(r"^const \{[^\n]*DESK",open('main.js').read(),re.M); print(open('main.js').read().split('\n')[3][:300])
ed('desk.js',[
("back: svg('<path d=\"M10 3 ","star: svg('<path d=\"M12 1.800 15.100 8.700 22.600 9.500 17 14.500 18.600 21.900 12 18.100 5.400 21.900 7 14.500 1.400 9.500 8.900 8.700z\"/>'), back: svg('<path d=\"M10 3 "),
("'behind', 'hills', 'x']","'behind', 'hills', 'x', 'star', 'tired', 'ammo']"),
("move: t.horse ? t.speed : t.gun ? 1 : 2 }","move: t.horse || t.gun ? t.speed || 1 : 2 }"),
("Moves: 'Most tiles it can go with one order' };","Moves: 'Most tiles it can go with one order. A tile is about 150 metres', Cartridges: 'Volleys it can still fire. A turn of rest away from the enemy brings 2 back', Breath: 'Fighting wears it out. When it is tired it charges and fights worse' };\n// how many men, horses or guns a regiment has, and what is left of them\nconst sizeOf = (t, hp = t.hp) => { const n = t.men * Math.max(0, hp) / t.hp; return t.gun ? many(Math.max(1, Math.round(n)), 'gun') : `${Math.round(n / 10) * 10} ${t.horse ? 'riders' : 'men'}`; }, many = (n, a) => `${n} ${a}${n === 1 ? '' : 's'}`;"),
("b.reach, 4, 'Range')","b.reach, 5, 'Range')") if "b.reach, 4, 'Range')" in d else ("b.reach, 5, 'Range')","b.reach, 5, 'Range')"),
("b.move, 3, 'Moves')}</div></div>`","b.move, 4, 'Moves')}</div>${u && u.am != null ? `<div class=\"two\">${t.am ? line(u.am < 2 ? 'c7 low' : 'c7', 'ammo', u.am, t.am, 'Cartridges') : ''}${line(u.tire >= S.TIRED ? 'c8 low' : 'c8', 'tired', 4 - u.tire, 4, 'Breath')}</div>` : ''}</div>`"),
("<p class=\"kind\">${KIND[t.cls]}, ${t.cost} points</p>","<p class=\"kind\">${KIND[t.cls]}, ${sizeOf(t)}, ${t.cost} points</p>"),
("<i class=\"price\">${t.cost}</i></button>","<i class=\"price\">${t.cost}</i><i class=\"men\">${sizeOf(t)}</i></button>"),
("<p>${opts.list.length} ${opts.list.length === 1 ? 'regiment' : 'regiments'}<span class=\"more\">. Click one to dismiss it.</span></p>","<p class=\"force\">${[['inf', t => t.foot], ['cav', t => t.horse], ['gun', t => t.gun]].map(([i, f]) => `<span title=\"${{ inf: 'Men on foot', cav: 'Riders', gun: 'Guns' }[i]}\">${ICON[i]}${opts.list.reduce((n, k) => n + (f(TYPES[k]) ? TYPES[k].men : 0), 0).toLocaleString('en')}</span>`).join('')}</p>"),
("CLOCK, clockText, tip,","CLOCK, clockText, sizeOf, tip,"),
("aria-label=\"Turn timer: ${clockText(opts.clock)}\">${ICON.clock}<span>${clockText(opts.clock)}</span></button></div>`}","aria-label=\"Turn timer: ${clockText(opts.clock)}\">${ICON.clock}<span>${clockText(opts.clock)}</span></button></div><div class=\"field sky\"><label>Weather</label><button id=\"sSky\" aria-label=\"Weather: ${S.SKY[opts.sky || 'fair'].name}\">${ICON[{ fair: 'sun', rain: 'rain', fog: 'fog' }[opts.sky || 'fair']]}<span>${S.SKY[opts.sky || 'fair'].name}</span></button></div>`}"),
("  if ($('#sClock')) {","  if ($('#sSky')) { const l = Object.keys(S.SKY), k = opts.sky || 'fair'; $('#sSky').onclick = () => { opts.sky = l[(l.indexOf(k) + 1) % l.length]; keep(); }; tipOn($('#sSky'), `<h4>${S.SKY[k].name}</h4>${S.SKY[k].tip} Click to change it.`); }\n  if ($('#sClock')) {"),
("<span>${S.MAPS[opts.map].name}${opts.clock","<span>${S.MAPS[opts.map].name}, ${S.SKY[opts.sky || 'fair'].name.toLowerCase()}${opts.clock"),
])
ed('net.js',[("[0, 30, 60, 90, 120, 180].includes(o.clock) ? { map: o.map, gold: o.gold, clock: o.clock }","[0, 30, 60, 90, 120, 180].includes(o.clock) && Object.prototype.hasOwnProperty.call(RULES.SKY, o.sky) ? { map: o.map, gold: o.gold, clock: o.clock, sky: o.sky }")])
ed('art/table.js',[
("c = A.SKIES.day, sl","c = A.SKIES[this.sky || 'day'], sl"),
("U.uHazeD.value.set(this.rig.d * 1.05 + 40, this.rig.d * 1.1 + 1250);","{ const m = this.sky === 'misty' ? 1 : 0; U.uHazeD.value.set(this.rig.d * (m ? .55 : 1.05) + 40, this.rig.d * 1.1 + (m ? 420 : 1250)); }"),
("U.uWet.value = 0;","U.uWet.value = c.wet;"),
("  step(dt) { this.time += dt;","  weather(k) { if (this.sky !== k) { this.sky = k; this.shadeOk = false; } }\n  wisp(x, z) { this.puffs.add(x, this.land.foot(x, z) + 5 + R() * 5, z, (R() - .5) * 5, 1, (R() - .5) * 5, 4.5 + R() * 2, 13, 25 + R() * 8, '#e2ddd0', .24, { drag: 1.5, up: .5, in: 1.1, wind: .25 }); }\n  step(dt) { this.time += dt;"),
])
open('style.css','a').write("""
/* the general, cartridges, breath, weather, the size of things */
.reg .chief{display:none!important;position:absolute;left:2px;top:2px;width:20px;height:20px;padding:4px;border-radius:50%;background:#23426f;color:#f7d983;box-shadow:0 0 0 1px #f0c767,0 0 0 2px #1a1209}.reg.leads .chief{display:block!important}
.unit .men{position:absolute;left:0;right:0;bottom:0;padding:12px 6px 4px;font:500 15.5px/1 Alegreya,serif;font-style:normal;text-align:center;color:#f6e8c6;background:linear-gradient(transparent,rgba(20,12,5,.82))}
.c7{color:#7c5a22}.c8{color:#4b6a72}.c7.low>span i.on,.c8.low>span i.on{background-color:#c9731c}
.force{display:flex;gap:14px}.force span{display:flex;align-items:center;gap:5px;font-weight:600}.force svg{width:17px;height:17px;color:#7c5f38}
.field.sky button{display:flex;align-items:center;gap:7px}.field.sky svg{width:18px;height:18px}
.tools.ma .tool[data-k=lead]{background:radial-gradient(circle at 38% 28%,#c2953a,#6d4a12 72%)!important}
""")
