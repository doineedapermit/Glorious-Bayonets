import re
B='/home/user/glorious-bayonets/'
def ed(p,prs):
    s=open(B+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(B+p,'w').write(s)
ed('sim.js',[
("const SKY = { fair:","// 'plain' is the classic game: no general, no tiredness, no cartridges to count, no smoke, no panic and no weather\nconst SKY = { plain: { name: 'Classic', tip: '' }, fair:"),
("const genOf = (g, side) =>","const real = g => g.sky !== 'plain';\nconst genOf = (g, side) =>"),
("const capOf = (g, side) => genOf(g, side) ?","const capOf = (g, side) => !real(g) || genOf(g, side) ?"),
("function seat(g, side) { let b = -1, v = 1e9;","function seat(g, side) { let b = -1, v = 1e9; if (g.sky === 'plain') return b;"),
("    for (const t of g.units) if (!t.dead && t.side === u.side && t.x >= 0 && dist(t, u) <= 1","    if (!real(g)) return; for (const t of g.units) if (!t.dead && t.side === u.side && t.x >= 0 && dist(t, u) <= 1"),
("u.am--; u.shot = true;","if (real(g)) { u.am--; u.shot = true; }"),
("u.tire + (u.hot || -1)))","u.tire + (real(g) && u.hot || -1)))"),
("SKY, FOG, seat,","SKY, FOG, real, seat,"),
])
ed('duel.js',[("const q = l.find(q => q[4] === 1); g.gen[0] = q ?","const q = S.real(g) && l.find(q => q[4] === 1); g.gen[0] = q ?"),
("S.FAR, S.SKY]) + [","S.FAR, S.SKY]) + [S.real, ")])
s=open(B+'main.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("if (up && k !== 'form'","if (k === 'lead' && !S.real(g)) return; if (up && k !== 'form'")
r("else if (k === 'g') tool('lead');","else if (k === 'g' && S.real(g)) tool('lead');")
r("const q = TOOLS.find(q => q[3].toLowerCase() === k); if (q) tool(q[0]);","const q = TOOLS.find(q => q[3].toLowerCase() === k); if (q && (q[0] !== 'lead' || S.real(g))) tool(q[0]);")
r("opts.seed = Math.random() * 1e5 | 0; const foe = AI.army(opts.foe, opts.gold, opts.seed % 40);","opts.seed = Math.random() * 1e5 | 0; school = guided === true; const small = n => { const l = Object.keys(TYPES).filter(k => TYPES[k].n === n), one = (...c) => l.find(k => c.includes(TYPES[k].cls)); return [...Array(4).fill(l.find(k => TYPES[k].cls === 'inf')), one('light'), one('gun'), one('cav')]; }, foe = school ? small(opts.foe) : AI.army(opts.foe, opts.gold, opts.seed % 40);")
r("g = S.newGame([opts.list, foe], [opts.me, opts.foe], opts.map, opts.sky);","g = school ? S.newGame([small(opts.me), foe], [opts.me, opts.foe], 'velden', 'fair') : S.newGame([opts.list, foe], [opts.me, opts.foe], opts.map, opts.sky); if (school) store('hints', []);")
r("{ level: opts.level, seed: opts.seed + g.turn }","{ level: school ? .3 : opts.level, seed: opts.seed + g.turn }")
r("let gens = [-1, -1];","let school = false, hintAt = 0; // the tutorial battle, and the turn in which the last hint was read\nlet gens = [-1, -1];")
r("${ICON[i] + `<span>${s}</span>`" if False else ".map(([i, s]) => ICON[i] + `<span>${s}</span>`).join('')",".filter(([i]) => !g || S.real(g) || !['star', 'ammo', 'tired', 'smoke'].includes(i)).map(([i, s]) => ICON[i] + `<span>${s}</span>`).join('')")
r("You have 12 orders a turn, 8 once your general has fallen.'","You have 12 orders a turn.'")
r("Weather</label>${seg('sky', Object.keys(S.SKY).map(k => [k, S.SKY[k].name]))}","Rules</label>${seg('sky', Object.keys(S.SKY).map(k => [k, { plain: 'Classic', fair: 'Realistic', rain: 'and rain', fog: 'and fog' }[k]]))}")
r("function lesson() { const el = $('#guide');","""// what the realistic rules mean, told once, on the turn it first matters. One a turn at most
const own_ = f => P.units.some(u => mine(u) && placed(u) && f(u)), HINTS = [
  { id: 'star', icon: 'star', when: () => S.genOf(P, 0), s: () => `<b>Your general</b> rides with the regiment under the star. Men within ${S.VOICE} tiles of him find their courage again even close to the enemy. To move him, choose another regiment and press the gold <b>General</b> button.`, look: '.reg.leads' },
  { id: 'ammo', icon: 'ammo', when: () => own_(u => S.typeOf(u).am && u.am <= S.typeOf(u).am - 2), s: () => `<b>Cartridges run out.</b> Foot carry 4 volleys, guns 6. One quiet turn away from the enemy brings 2 back, so bring up a fresh regiment while this one rests.` },
  { id: 'tired', icon: 'tired', when: () => own_(u => u.tire >= S.TIRED), s: () => `<b>This mark means tired.</b> Tired men charge and fight worse, and tired horses are slow. Keep some regiments back, and send them in when the others are worn out.` },
  { id: 'smoke', icon: 'smoke', when: () => g.smoke.some(Boolean), s: () => `<b>Smoke</b> hangs where men have fired. Shots through it do 1 less this turn, so it is a good moment to charge.` },
  { id: 'panic', icon: 'drum', when: () => g.units.some(u => u.dead), s: () => `<b>Panic spreads.</b> When a regiment is destroyed, its neighbours lose 2 morale. Strike next to a broken regiment, and do not crowd your own.` },
  { id: 'far', icon: 'reach', when: () => own_(u => S.costOf(P, { k: 'form', us: [u.id] }) > 1), s: () => `Some of your regiments are more than ${S.FAR} tiles from the general. A rider has to find them, so <b>their orders cost 2</b>.` }];
function hint() { const el = $('#guide'), seen = store('hints') || []; if (mode !== 'plan' || busy || !S.real(g) || hintAt === g.turn) { el.hidden = true; return; } const h = HINTS.find(h => !seen.includes(h.id) && h.when()); if (!h) { el.hidden = true; return; } el.hidden = false; el.innerHTML = `<div class="hint">${ICON[h.icon]}<p>${h.s()}</p></div><div><small></small><button id="gNext">Got it</button></div>`; $('#gNext').onclick = () => { store('hints', [...seen, h.id]); hintAt = g.turn; fresh(); }; if (h.look && $(h.look)) $(h.look).classList.add('look'); }
function lesson() { const el = $('#guide');""")
r("if (guide < 0 || !l || busy || l.on !== mode) { el.hidden = true; return; }","if (guide < 0 || !l) return hint(); if (busy || l.on !== mode) { el.hidden = true; return; }")
r("function setup(page) { mode = 'setup';","function setup(page) { mode = 'setup'; hintAt = 0; school = false;")
open(B+'main.js','w').write(s)
ed('desk.js',[
("${u && u.am != null ?","${u && u.am != null && S.MAP.sky !== 'plain' ?"),
("${taught() ? '' : '<button id=\"tGuide\" class=\"quiet\">First battle with a guide</button>'}","<div class=\"seg modes\">${[['plain', 'Classic'], ['fair', 'Realistic']].map(([k, s]) => `<button data-k=\"${k}\" class=\"${(opts.sky === 'plain') === (k === 'plain') ? 'on' : ''}\" aria-pressed=\"${(opts.sky === 'plain') === (k === 'plain')}\">${s}</button>`).join('')}</div><button id=\"tGuide\" class=\"quiet\">Tutorial</button>"),
("if ($('#tGuide')) $('#tGuide').onclick = () => { opts.level = .3; opts.list = AI.army(opts.me, opts.gold); keep(); go(true); };","$('#tGuide').onclick = () => go(true); el.querySelectorAll('.modes button').forEach(b => { b.onclick = () => { if ((opts.sky === 'plain') !== (b.dataset.k === 'plain')) { opts.sky = b.dataset.k; keep(); } }; tipOn(b, b.dataset.k === 'plain' ? '<h4>Classic</h4>Orders, formations, ground and flanks. Quick to learn.' : '<h4>Realistic</h4>Everything in Classic, and also a general to keep safe, tired men, cartridges that run out, smoke, panic and weather.', 'up'); });"),
("</button></div><div class=\"field timer sky\">","</button></div>${opts.sky === 'plain' ? '' : `<div class=\"field timer sky\">"),
("<span>${S.SKY[opts.sky || 'fair'].name}</span></button></div>`}","<span>${S.SKY[opts.sky || 'fair'].name}</span></button></div>`}`}"),
("const l = Object.keys(S.SKY), k","const l = Object.keys(S.SKY).filter(k => k !== 'plain'), k"),
])
open(B+'style.css','a').write("""
.hint{display:grid!important;grid-template-columns:30px 1fr;gap:11px;align-items:start}.hint svg{width:30px;height:30px;color:#8a5a1c}
.modes{align-self:center}.lore .go{align-items:center;flex-wrap:wrap;justify-content:flex-end}.modes button{height:44px!important;padding:0 14px!important}
""")
