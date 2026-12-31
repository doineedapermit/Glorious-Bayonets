import json,re
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:100],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
# symbols
d=json.load(open('/tmp/claude-0/s/959194309783/scratchpad/icons/x/package/icons.json'))['icons']
s=open('icons.js').read().rstrip(); assert s.endswith('};')
for k,n in [('deep','big-wave'),('ford','water-splash'),('cliff','peaks'),('swamp','swamp'),('thick','pine-tree'),('fort','stone-wall'),('quick','run'),('load','bullets')]:
    assert "\n  %s:"%k not in s; s=s[:-2].rstrip()+"\n  %s: '%s',\n};"%(k,d[n]['body'].replace(' fill="currentColor"',''))
s=re.sub(r"([^,\n])\n(  deep:)",r"\1,\n\2",s)
open('icons.js','w').write(s+'\n')
ed('desk.js',[
("rugged: ['tree', '', '', 'Woods and streams do not stop it']","rugged: ['tree', '', '', 'Woods and water do not stop it. Can enter swamp and thick forest'], quick: ['quick', '2', '', '2 maneuver orders a turn'], load: ['load', '2', '', '2 fire orders a turn']"),
("['blind', 'slow', 'Blocks the view to what is behind']] } };","""['blind', 'slow', 'Blocks the view to what is behind']] },
  D: { i: 'deep', go: [-1, -1, -1, -1], f: [['x', 'bad', '<b>Nobody can cross</b>'], ['eye', 'plain', 'You can shoot across it']] },
  K: { i: 'cliff', go: [-1, -1, -1, -1], f: [['x', 'bad', '<b>Nobody can climb it</b>'], ['blind', 'slow', 'Blocks the view to what is behind']] },
  F: { i: 'ford', go: [0, 0, 0, 1], f: [['halt', 'slow', '<b>Slow:</b> the move ends here'], ['behind', 'bad', 'In the open: <b>1 more damage</b>']] },
  M: { i: 'swamp', go: [-1, -1, -1, 0], f: [['tree', 'bad', '<b>Rugged troops only</b>'], ['halt', 'slow', '<b>Slow:</b> the move ends here'], ['behind', 'plain', 'No cover']] },
  T: { i: 'thick', go: [-1, -1, -1, 0], f: [['tree', 'bad', '<b>Rugged troops only</b>'], ['halt', 'slow', '<b>Slow:</b> the move ends here'], ['behind', 'good', 'Hard cover: <b>2 less damage</b>'], ['blind', 'slow', 'Blocks the view to what is behind']] },
  E: { i: 'fort', go: [1, -1, 1, 1], f: [['x', 'bad', '<b>No horses</b>'], ['behind', 'good', 'Hard cover: <b>2 less damage</b>']] } };"""),
("'WSCHVRB'.split('')","'WCHVESFDKTMRB'.split('')"),
("<div class=\"field\"><label>Opponent</label>","<div class=\"field maps\"><label>Map</label><div class=\"seg\">${Object.keys(S.MAPS).map(k => `<button data-m=\"${k}\" class=\"${opts.map === k ? 'on' : ''}\" aria-pressed=\"${opts.map === k}\" aria-label=\"${S.MAPS[k].name}\">${chart(k)}</button>`).join('')}</div></div>\n   <div class=\"field\"><label>Opponent</label>"),
("  $('#sClock').onclick = () => { opts.clock","  all('[data-m]', b => { const m = S.MAPS[b.dataset.m]; b.onclick = () => { opts.map = b.dataset.m; keep(); }; tipOn(b, `<div class=\"chart\">${chart(b.dataset.m)}</div><h4>${m.name}</h4>${m.text}`); });\n  $('#sClock').onclick = () => { opts.clock"),
("// ---------- the page where the army is bought ----------","""// ---------- the page where the army is bought ----------
const INKS = { '.': '#a9a565', R: '#c9b083', W: '#5d6b35', C: '#d1ab4c', H: '#87814a', V: '#a4513a', S: '#5f8790', B: '#c9b083', D: '#2f5a6b', F: '#86a5a0', K: '#77706a', M: '#6f7c55', T: '#2f4a2c', E: '#7b5733' }, CHARTS = {};
// a small drawn map of the battlefield
const chart = id => CHARTS[id] = CHARTS[id] || (() => { const m = S.MAPS[id], W = S.W, H = S.H, at = (x, y) => (m.rows[y] || '')[x], blot = 'SDF'; let o = `<rect width="${W}" height="${H}" fill="${INKS['.']}"/>`; m.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.' || c === 'R' || c === 'B') return; o += `<rect x="${x - .04}" y="${y - .04}" width="1.08" height="1.08" rx="${blot.includes(c) ? 0 : .32}" fill="${INKS[c]}"/>`; })); m.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'R' || c === 'B') o += `<rect x="${x + .3}" y="${y - .02}" width=".4" height="1.04" fill="${INKS.R}"/>`; })); for (const q of m.goals) o += `<circle cx="${q.x + .5}" cy="${q.y + .5}" r=".46" fill="#e8bd5b" stroke="#33230f" stroke-width=".16"/>`; return `<svg viewBox="0 0 ${W} ${H}">${o}</svg>`; })();"""),
])
ed('index.html',[
('  <section id="panel" class="paper" hidden></section>\n  <section id="attack" class="paper" hidden></section>\n',''),
('  <div id="faces" hidden></div>\n',''),
('    <button id="need" hidden></button>\n','    <button id="need" hidden></button>\n    <div id="cmd" hidden></div>\n    <div id="forms" class="paper" hidden></div>\n'),
])
s=open('main.js').read(); L=s.split('\n')
def line(start): 
    i=[k for k,l in enumerate(L) if l.startswith(start)]; assert len(i)==1,(start,i); return i[0]
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:100],s.count(a)); s=s.replace(a,b)
i=line('let raised = 0;'); L[i-1:i+1]=[]
a=line('// the panel under the chosen regiment'); b=line('// see-through men where a regiment')
L[a:b]=r'''// ---------- the order buttons: fire on one side, maneuvers on the other, always in the same place ----------
const targets = (u, k) => P.units.filter(e => e.side === 1 && !e.dead && (c => (k ? c[k] : c.shot == null ? c.charge : c.shot) != null)(can(u, e)));
const TOOLS = [
  ['fire', 'fire', 'Shoot', 'S', 'Shoot at one enemy you choose. You can also just click the enemy.'], ['hold', 'hold', 'Fire at will', 'F', 'Shoots at the first enemy that comes into view this turn.'], ['charge', 'charge', 'Charge', 'C', 'Run at an enemy with the bayonet or the sabre. A melee begins.'],
  ['move', 'man', 'Move', 'M', 'Shows what the ground does. Pick a tile, hold and pull to choose where they face. A tile with your own men: stand behind them.'], ['form', 'form', 'Formation', 'R', 'Line, column, square and so on.'], ['swap', 'swap', 'Change places', 'X', 'The regiment in front and its reserve change places.'], ['team', 'team', 'Together', 'B', 'Neighbours of the same kind act together on one order.']];
// what a button can do now: '' when it can be used, otherwise the reason why not
function bar_(u, k) { const T = S.typeOf(u), fi = ['fire', 'hold', 'charge'].includes(k), free = fi ? S.canFire(u) : S.canMan(u);
  if (k === 'team') return u.back || u.foe >= 0 || !extra.size && S.brigade(P, u).length < 2 ? 'No free neighbour of the same kind and formation.' : '';
  if (fi && u.back) return 'Reserves do not fight.'; if (!free) return T.has.cumber && (fi ? u.mv : u.sh) ? 'Guns move or fire in a turn, not both.' : `Its ${fi ? 'fire' : 'maneuver'} order is given.`;
  if (k === 'swap') return u.back || S.behind(P, u) ? '' : 'No reserve behind it.'; if (k === 'move') return reach.size || shelters(u).length ? '' : u.foe >= 0 ? 'Locked in melee.' : 'It cannot move in this formation.'; if (u.foe >= 0) return 'Locked in melee.';
  if (k === 'form') return u.back ? 'Reserves keep their formation.' : S.formsOf(T).length < 2 ? 'It has only one formation.' : ''; if (k === 'hold') return atWill(u) ? '' : 'It cannot shoot in this formation.';
  return targets(u, k === 'fire' ? 'shot' : 'charge').length ? '' : k === 'fire' ? !T.range ? 'It has no muskets.' : !FORMS[u.form].shot ? 'It cannot shoot in this formation.' : 'No enemy in range and in front.' : T.gun ? 'Guns do not charge.' : 'No enemy close enough and in front.'; }
const kindOf = o => o.k === 'form' && !o.form ? 'move' : o.k, givenTo = (id, k) => orders.filter(o => o.us.includes(id) && kindOf(o) === k).pop();
function tool(k) { const u = P.units[sel]; if (mode !== 'plan' || busy || !mine(u)) return; tip(''); const why = bar_(u, k), o = givenTo(sel, k); if (why && o) return cancel(o); if (why) return note(why); if (k === 'hold') return hold(); if (k === 'team') return brigade(); if (k === 'swap') return give({ k: 'swap', us: [u.id] }); sub = sub && sub.k === k ? null : { k }; hush(); fresh(); }
function panel() { const el = $('#cmd'), ff = $('#forms'), u = P && P.units[sel]; el.hidden = ff.hidden = true; if (mode !== 'plan' || busy || !mine(u)) return; const T = S.typeOf(u), n = band(u, () => true).length, used = (S.canMan(u) ? 0 : 1) + (S.canFire(u) ? 0 : 1);
  const dots = fi => { const m = S.most(T, fi), k = listOf(sel, fi).length; return `<span class="dots ${fi ? 'fi' : 'ma'}">${Array.from({ length: m }, (_, i) => `<i class="${i < k ? '' : 'on'}"></i>`).join('')}</span>`; };
  const say = sub ? { fire: 'Pick an enemy to shoot at', charge: 'Pick an enemy to charge', move: touch ? 'Pick a tile. Tap them again to turn' : 'Pick a tile, hold and pull to turn', form: 'Pick a formation' }[sub.k] : u.foe >= 0 ? reach.size ? 'In melee, can fall back' : 'Locked in melee' : u.back ? 'In reserve' : used === 2 ? 'Orders given' : FORMS[u.form].name;
  el.innerHTML = `<div class="tools fi"></div><p>${dots(1)}<b>${T.name}${n > 1 ? ` ×${n}` : ''}</b>${dots(0)}<small>${say}</small></p><div class="tools ma"></div>`; const box = el.querySelectorAll('.tools');
  TOOLS.forEach(([k, icon, name, key, text], i) => { const b = document.createElement('button'), why = bar_(u, k), o = givenTo(sel, k), on = sub && sub.k === k || k === 'team' && extra.size; b.className = `tool ${o ? 'set' : why ? 'off' : ''} ${on ? 'armed' : ''}`; b.dataset.k = k; b.setAttribute('aria-label', name + (o ? ', order given' : why ? ', not possible: ' + why : '')); b.innerHTML = `${ICON[icon]}${o ? `<em>${ICON.ok}</em>` : ''}<span>${name}</span>`; b.onclick = e => { e.stopPropagation(); tool(k); }; tipOn(b, `<h4>${name} <kbd>${key}</kbd></h4>${o ? `Order ${orders.indexOf(o) + 1}: ${sayOrder(o, false)}.${why ? ' <b>Click to take it back.</b>' : ''}` : why || text}`, 'up'); box[i < 3 ? 0 : 1].append(b); });
  el.hidden = false; if (sub && sub.k === 'form') { ff.hidden = false; ff.innerHTML = ''; S.formsOf(T).forEach((f, i) => { const F = FORMS[f], b = document.createElement('button'); b.className = f === u.form ? 'on' : ''; b.innerHTML = `<i style="background-image:url(pictures/form-${T.n}-${f}.webp)"></i><span>${F.name}</span>`; b.onclick = e => { e.stopPropagation(); tip(''); f === u.form ? (sub = null, fresh()) : reform(f); }; tipOn(b, `<h4>${F.name} <kbd>${i + 1}</kbd></h4>${F.tip}`, 'up'); ff.append(b); }); } }'''.split('\n')
s='\n'.join(L)
r("let opts = { me: 'fr', foe: 'ru',","let opts = { map: 'velden', me: 'fr', foe: 'ru',")
r("function status(id, fi) { const o = fi ? fireOf(id) : manOf(id);","const listOf = (id, fi) => orders.filter(o => o.us.includes(id) && isFire(o) === !!fi);\nfunction status(id, fi, k = 0) { const o = listOf(id, fi)[k]; if (!o && P && k >= S.most(S.typeOf(P.units[id]), fi)) return { s: 'no' };")
r("if (id >= 0 && mode === 'plan') { hush(); room(); } else if (raised) room(); }","chosen = performance.now(); if (id >= 0 && mode === 'plan') hush(); }")
r("function choose(id) {","let chosen = 0; function choose(id) {")
r("if (last) { last.f = f; replay(); }","if (last && !(S.canMan(u) && last.k === 'swap')) { if (last.k === 'form' && !last.form && f === g.units[sel].f && listOf(sel).length === 1) return cancel(last); last.f = f; sub = null; replay(); }")
r("  if (sub && sub.k === 'behind') { if (t && sub.l.includes(t.id)) return standBehind(t); sub = null; return fresh(); }\n","  if (here && t && t !== u && sub && sub.k === 'move' && shelters(u).includes(t)) return standBehind(t);\n")
i=s.index("if (!here) return choose(t.id); const c = can(u, t);"); j=s.index("\n",i)
s=s[:i]+"if (!here) return choose(t.id); const c = can(u, t), k = sub && sub.k; if (c.shot == null && c.charge == null) return note(whyNot(u, t)); if (k === 'charge' && c.charge == null) return note('It cannot charge them from here. It can shoot.'); if (k === 'fire' && c.shot == null) return note('It cannot shoot them from here. It can charge.'); return k === 'charge' || c.shot == null ? give(wave(u, t)) : volley(u, t); }"+s[j:]
r("const b = S.behind(P, t); if (t.id === sel) return b ? choose(b.id) : sub ? (sub = null, fresh()) : 0; return choose(t.id); }","if (t.id === sel) { if (performance.now() - chosen < 350) return; return u.back || u.foe >= 0 ? 0 : faceTo((u.f + 1) % 4); } return choose(t.id); }")
r("note('It has already used its maneuver order. Cancel that one to move elsewhere.')","note('Its maneuver order is given. Undo it to move elsewhere.')")
r("note('Only infantry can stand there.');","note(`${S.typeOf(u).name} cannot stand there: ${S.LAND[S.land(x, y)].toLowerCase()}.`);")
r("T.has.rugged && 'WS'.includes(c)","T.has.rugged && 'WSF'.includes(c)")
r("return `<p class=\"stands\">${ICON[G.i]}<span>${S.LAND[c]}</span>${v ? `<b>${ICON.behind}−${v}</b>` : ''}","return `<p class=\"stands\">${ICON[G.i]}<span>${S.LAND[c]}</span>${v ? `<b>${ICON.behind}${v > 0 ? '−' + v : '+' + -v}</b>` : ''}")
r("cov ? `Their cover −${cov}` : ''","cov > 0 ? `Their cover −${cov}` : cov ? 'They stand in water +1' : ''")
r("el.hidden = small() && !el.classList.contains('open');","el.hidden = !el.classList.contains('open');")
r('<i class="do ma"></i><i class="do fi"></i></button>','<i class="do ma"></i><i class="do fi"></i><i class="do ma b2"></i><i class="do fi b2"></i></button>')
r("st = [0, 1].map(f => gone || mode === 'deploy' ? { s: 'no' } : status(u.id, f))","st = [0, 1, 2, 3].map(f => gone || mode === 'deploy' ? { s: 'no' } : status(u.id, f & 1, f >> 1))")
r("d.className = `do ${f ? 'fi' : 'ma'} ${q.s}`","d.className = `do ${f & 1 ? 'fi' : 'ma'} ${f > 1 ? 'b2' : ''} ${q.s}`")
# marks
r("if (sub && sub.k === 'behind') { for (const i of sub.l) { const q = P.units[i]; tile(q.x, q.y, GREEN, .8 + Math.sin(t * 5) * .2); } tile(u.x, u.y, GOLD, .95); } else if (mine(u))","if (mine(u) && sub && sub.k === 'move') for (const q of shelters(u)) tile(q.x, q.y, GREEN, .8 + Math.sin(t * 5) * .2); if (mine(u))")
r("for (const [k] of reach) if (P.front[k] < 0) tile(","if (!sub || sub.k === 'move') for (const [k] of reach) if (P.front[k] < 0) tile(")
r("if (S.canFire(u)) range(u, D, RED, .16);","if (S.canFire(u) && !(sub && sub.k !== 'fire')) range(u, D, RED, .16);")
r("const c = can(u, e); if (c.shot != null || c.charge != null) D.add(5,","if (hits(u, e) != null) D.add(5,")
r("const isFire = o =>","// the damage a click on this enemy would do now, or null\nconst hits = (u, e) => { const c = can(u, e), k = sub && sub.k; return k === 'charge' ? c.charge : k === 'fire' ? c.shot : k ? null : c.shot == null ? c.charge : c.shot; };\nconst isFire = o =>")
r("aims = mode === 'plan' && mine(u0) && !(sub && sub.k === 'behind')","aims = mode === 'plan' && mine(u0)")
r("if (aims && !sub && S.canMan(u0)","if (aims && sub && sub.k === 'move' && S.canMan(u0)")
r("if (v) l.push(['behind', '#3f7030', v]);","if (v > 0) l.push(['behind', '#3f7030', v]);")
r("if (aims && !(sub && sub.k === 'attack')) for","if (aims) for")
r("const q = can(u0, e), d = Math.max(q.shot == null ? -1 : q.shot, q.charge == null ? -1 : q.charge); if (d < 0) continue;","const d = hits(u0, e); if (d == null) continue;")
r("if (mode === 'plan') { const pile = {};","if (mode === 'plan' && !$('#sheet').hidden) { const pile = {};")
r("for (const f of [0, 1]) { const q = status(v.id, f); if (q.s === 'no' || q.s === 'done' || full && q.s === 'open') continue;","for (const n of [0, 2, 1, 3]) { const f = n & 1, q = status(v.id, f, n >> 1); if (q.s !== 'set') continue;")
r("if (!mine(u) || !q || sub) return; const t = S.at(P, q.x, q.y); if (t && t.side === 1) { const k = can(u, t); if (k.shot != null || k.charge != null)","if (!mine(u) || !q || q.turn || sub && sub.k === 'form') return; const t = S.at(P, q.x, q.y); if (t && t.side === 1) { const k = can(u, t); if (hits(u, t) != null)")
r("{ w: k.charge != null ? 12 : 9, a: .9, from: 12, to: 10 }","{ w: k.shot == null || sub && sub.k === 'charge' ? 12 : 9, a: .9, from: 12, to: 10 }")
r("const paint = () => { marks(); table.draw(); plates(); if (g && !busy) seat(); };","const paint = () => { marks(); table.draw(); plates(); };")
# setup, start
r("'#bSkip', '#panel', '#faces', '#attack', '#guide'","'#bSkip', '#cmd', '#forms', '#guide'")
r("g = S.newGame([opts.list, foe], [opts.me, opts.foe]);","g = S.newGame([opts.list, foe], [opts.me, opts.foe], opts.map);")
r("$('#load').style.backgroundImage = `url(pictures/scene-${opts.me}.webp)`; try {","const s = store('save'); S.use(s && s.g ? s.g.map : opts.map); $('#load').style.backgroundImage = `url(pictures/scene-${opts.me}.webp)`; try {")
r("  const s = store('save'); if (s && s.g) {","  if (s && s.g) {")
r("raised = 0; table.fit","table.fit")
r("{ t: 46, b: f + 8, l: 10, r: 10 } : { t: 74, b: f + 22, l: small() ? 12 : 226, r: 16 }","{ t: 46, b: f + 8, l: 60, r: 60 } : { t: 74, b: f + 66, l: 12, r: 12 }")
r("b: f + 60, l: 6, r: 6","b: f + 74, l: 6, r: 6")
# hands
r("drag = { x: e.clientX, y: e.clientY, far: false, button: e.button }; if (!g || busy || e.button || mode === 'setup') return; const t = aim(e.clientX, e.clientY), u = S.at(P, ...t);","drag = { x: e.clientX, y: e.clientY, far: false, button: e.button }; if (!g || busy || e.button && !(e.button === 2 && mode === 'plan' && mine(P.units[sel])) || mode === 'setup') return; const t = aim(e.clientX, e.clientY), u = S.at(P, ...t); if (e.button && u && u.id !== sel) return;")
r("e.pointerType === 'mouse' && !sub)","e.pointerType === 'mouse' && !(sub && sub.k === 'form'))")
r("else { over_(...tileOf(e.clientX, e.clientY)); peek(e.clientX, e.clientY); } return; }","""else pull(e); return; }""")
r("const lift = e =>","""// a regiment is pulled: onto a tile it can reach it goes there, a short pull any other way turns it on the spot
function pull(e) { const u = P.units[sel], t = tileOf(e.clientX, e.clientY), q = S.at(P, ...t), [a, b] = table.ground(e.clientX, e.clientY), dx = a - (u.x + .5) * Q, dy = b - (u.y + .5) * Q, goes = !q ? reach.has(t[1] * W + t[0]) : q !== u && (q.side === 1 ? hits(u, q) != null : shelters(u).includes(q)); aimed = !goes && canTurn(u) && Math.hypot(dx, dy) > 16 && Math.max(Math.abs(t[0] - u.x), Math.abs(t[1] - u.y)) < 2 ? { x: u.x, y: u.y, f: headingTo(dx, dy), turn: 1 } : null; if (aimed) { hover = null; ghosts(); tip(''); } else { over_(...t); peek(e.clientX, e.clientY); } }
const lift = e =>""")
r("|| !d || !g || mode === 'setup' || d.button) return; tip('');","|| !d || !g || mode === 'setup' || d.button === 1) return; tip(''); if (d.button === 2) { if (busy || !['plan', 'deploy'].includes(mode)) return; if (!d.far) { const at = aim(e.clientX, e.clientY), u = P.units[sel], t = S.on(...at) && S.at(P, ...at); if (sub && !(t && t.side === 1) && !reach.has(at[1] * W + at[0])) { sub = null; hush(); return fresh(); } if (mode === 'plan' && mine(u) && (t ? t.side === 1 || t === u : S.on(...at) && reach.has(at[1] * W + at[0]))) return press(...at); return choose(-1); } if (q && !q.turn) return press(q.x, q.y, { f: q.f }); if (d.id == null) return; }")
r("if (d.id != null) return drop(d.id, e); if (q) press(","if (q && q.turn) return faceTo(q.f); if (d.id != null) return drop(d.id, e); if (q) press(")
r("press(...at, { shift: e.shiftKey, finger: e.pointerType !== 'mouse' });","press(...at, { shift: e.shiftKey }); if (e.pointerType !== 'mouse' && mode === 'plan' && sel >= 0 && !mine(P.units[sel])) return tip(unitTip(P.units[sel]), e.clientX, e.clientY, 1);")
r("!q && reach.has(t[1] * W + t[0])) return press(...t);","!q && reach.has(t[1] * W + t[0])) return press(...t);")
r("addEventListener('contextmenu', e => { e.preventDefault(); if (e.target !== cv) return; if (sub) { sub = null; hush(); fresh(); } else if (mode === 'plan' || mode === 'deploy') choose(-1); });","addEventListener('contextmenu', e => e.preventDefault());")
r("if (sub && sub.k === 'attack') return tip('');","")
r("l = [c.shot != null ? 'shot' : '', c.charge != null ? 'charge' : ''].filter(Boolean); if (l.length)","l = [c.shot != null ? 'shot' : '', c.charge != null ? 'charge' : ''].filter(k => k && (!sub || { fire: 'shot', charge: 'charge' }[sub.k] === k || sub.k === 'move')); if (l.length)")
r("Click to ${l.length > 1 ? 'choose' : l[0] === 'shot' ? 'shoot' : 'charge'}</p>`","Click to ${l[0] === 'shot' ? 'shoot' : 'charge'}${l.length > 1 ? '. To charge, press Charge first' : ''}</p>`")
r("return tip(t.id === sel ? '' : unitTip(t)","return tip(t.id === sel ? drag ? '' : unitTip(t) + (canTurn(t) ? '<p class=\"do\">Click again, or pull, to turn it</p>' : '') : unitTip(t)")
r("if (k === 'b') brigade(); if (k === 'f') hold(); if (k === 'r' && S.canMan(u) && !u.back && u.foe < 0 && S.formsOf(S.typeOf(u)).length > 1) { sub = sub ? null : { k: 'form' }; panel(); }","const q = TOOLS.find(q => q[3].toLowerCase() === k); if (q) tool(q[0]);")
r("$('#sheet').classList.toggle('open'); sheet(); };","$('#sheet').classList.toggle('open'); sheet(); $('#bOrders').blur(); };\naddEventListener('pointerdown', e => { if ($('#sheet').classList.contains('open') && small() && !e.target.closest('#sheet,#bOrders')) { $('#sheet').classList.remove('open'); if (g) sheet(); } });")
# guide and menu
r("s: `It only shoots at what is in front of it. Use the <b class=\"turn\"></b> to choose which way it will face.`","s: touch ? `It only shoots at what is in front of it. <b>Tap the regiment again</b> to turn it. Turning is part of the move and costs nothing extra.` : `It only shoots at what is in front of it. Next time, <b>hold the mouse on the tile and pull</b> toward the side they should face. Or click the regiment again to turn it.`")
r(".replace('<b class=\"turn\"></b>', tiled() ? '<b>gold arrows</b> around it' : '<b>Turn</b> buttons')","")
r("From the side it hurts more, from behind most.`","To charge instead, press <b>Charge</b> first. From the side it hurts more, from behind most.`")
r("Every regiment can also have one <b class=\"r\">fire</b> order in the same turn.","Every regiment also has a <b class=\"r\">fire</b> order. Its buttons are always below the field, red for fire and green for maneuver.")
r("each regiment can move, turn or change formation once a turn.","move and turn in one order, or change formation. Once a turn, twice with Quick March.")
r("each regiment can also shoot, fire at will or charge once a turn.","shoot, fire at will or charge. Once a turn, twice with Fast Loading.")
i=s.index("Space: Battle. Z: undo."); j=s.index("</p>",i)
s=s[:i]+"Click or right-click to give orders. Hold and pull to choose the facing. S shoot, F fire at will, C charge, M move, R formation, X change places, B together, Q and E turn. Space: Battle. Z: undo. Tab: next regiment. Esc: let go. Drag the ground to move the view, scroll to zoom."+s[j:]
open('main.js','w').write(s)
c=open('style.css').read()
c+='''
/* ---------- the order buttons over the cards ---------- */
#bOrders{display:block}
#cmd{position:absolute;left:50%;bottom:calc(100% - 13px);transform:translateX(-50%);display:flex;align-items:center;gap:12px;pointer-events:none;z-index:2}#cmd .tools{display:flex;gap:9px}
#cmd p{min-width:228px;text-align:center;padding:7px 14px 8px;color:#f3e4bf;background:linear-gradient(rgba(38,27,16,.94),rgba(26,18,10,.96));border:1px solid #0e0a06;box-shadow:inset 0 0 0 1px #8a6a33,0 3px 9px rgba(10,6,3,.5);display:grid;grid-template-columns:auto 1fr auto;gap:2px 9px;align-items:center;white-space:nowrap}#cmd p b{font:400 18.5px/1.05 Forum,serif}#cmd p small{grid-column:1/-1;font:italic 400 14.5px/1.1 Alegreya,serif;color:#cdb68a}
.dots{display:flex;gap:4px;min-width:11px}.dots i{width:11px;height:11px;border-radius:50%;background:#1a120a;box-shadow:inset 0 0 0 1px #7a6238}.dots.ma i.on{background:radial-gradient(circle at 35% 30%,#b8dd8e,#4f8339 70%)}.dots.fi i.on{background:radial-gradient(circle at 35% 30%,#f6a184,#b03a24 70%)}.dots i.on{box-shadow:0 0 0 1px #e2bf73}
button.tool.tool{pointer-events:auto;position:relative;width:52px;height:52px;padding:13px;border-radius:50%;border:0!important;color:#fbf0d2;transition:transform .12s,filter .12s;box-shadow:inset 0 0 0 2px #e6c679,inset 0 0 0 3.5px #6f5222,inset 0 0 0 4.5px rgba(20,12,4,.6),0 0 0 1.5px #1a1008,0 4px 9px rgba(8,5,2,.55)!important}
.tools.fi .tool{background:radial-gradient(circle at 38% 28%,#b9482f,#7d2114 72%)!important}.tools.ma .tool{background:radial-gradient(circle at 38% 28%,#5f8d49,#2f5225 72%)!important}
.tool:hover:not(.off){transform:translateY(-2px);filter:brightness(1.15)}.tool.off{filter:saturate(.22) brightness(.55);cursor:default}.tool.set{color:#ffe9ac}.tool.armed{transform:translateY(-3px);box-shadow:inset 0 0 0 2.5px #fff2c4,0 0 0 2.5px #f3cc6c,0 0 17px rgba(255,212,110,.75)!important}
.tool em{position:absolute;right:-3px;top:-3px;width:19px;height:19px;padding:4px;border-radius:50%;background:#e9bd57;color:#2b1f0e;box-shadow:0 0 0 1.5px #1a1008}.tool span{display:none}
kbd{font:700 12.5px/1 'Alegreya Sans',sans-serif;border:1px solid rgba(92,68,38,.55);border-radius:3px;padding:1px 5px;margin-left:4px;color:var(--dim);vertical-align:2px}
#forms{position:absolute;left:50%;bottom:calc(100% + 50px);transform:translateX(-50%);display:flex;gap:6px;padding:9px;z-index:3}#forms button{width:104px;height:auto;padding:5px 5px 7px;display:grid;gap:5px;font:400 16px/1 Forum,serif;text-align:center}#forms button i{height:58px;background-size:cover;background-position:50% 45%;box-shadow:0 0 0 1px rgba(50,34,16,.6)}#forms button.on{background:linear-gradient(#f5dc9d,#deb762);border-color:#6d4d16}
.reg .do.b2{bottom:38px!important}
.maps .seg button{padding:2px!important;width:48px;background:none}.maps .seg button svg{width:42px;height:28px;opacity:.65}.maps .seg button.on svg{opacity:1}.maps .seg button.on{background:#3a2c1d}#tip .chart{width:225px;height:165px;margin:0 0 7px;box-shadow:0 0 0 1px #5e4627}
@media(max-width:1180px){.maps .seg button{width:40px}.maps .seg button svg{width:34px;height:26px}}
@media(max-width:1000px) and (min-height:520px){#need{display:none!important}}
@media(max-width:699px) and (min-height:520px){#cmd{left:0;right:0;transform:none;bottom:calc(100% - 9px);justify-content:center;flex-wrap:wrap;gap:4px 10px}#cmd p{order:-1;min-width:210px;padding:4px 10px 5px;flex:0 0 auto;margin:0 60px}#cmd p b{font-size:17px}#cmd .tools{gap:5px}button.tool.tool{width:45px;height:45px;padding:11px}#forms{bottom:calc(100% + 92px);left:6px;right:6px;transform:none;justify-content:center}#forms button{width:auto;flex:1 1 0;max-width:104px;font-size:14.5px;padding:4px 3px 6px}#forms button i{height:46px}.reg .do.b2{bottom:30px!important}}
@media(max-height:519px){#cmd{left:0;right:0;transform:none;bottom:calc(100% + 5px);align-items:flex-end;justify-content:space-between;padding:0 7px}#cmd .tools{flex-direction:column;gap:5px}#cmd p{position:absolute;left:50%;bottom:0;transform:translateX(-50%);min-width:190px;padding:3px 10px 4px}#cmd p b{font-size:16px}#cmd p small{font-size:13.5px}button.tool.tool{width:44px;height:44px;padding:11px}#forms{bottom:calc(100% + 48px);padding:6px}#forms button{width:88px;padding:3px 4px 5px;font-size:14.5px}#forms button i{height:38px}.reg .do.b2{bottom:29px!important}#need{display:none!important}.maps label{display:none}.maps .seg button{height:30px;width:36px}.maps .seg button svg{width:31px;height:23px}}
@media(max-width:699px){.maps label{display:none}.maps .seg button{width:36px}.maps .seg button svg{width:31px;height:24px}}
'''
open('style.css','w').write(c)
