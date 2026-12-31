import re
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:90],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
ed('tools/pictures/wounds.py',[("* .9 - .12, 0, .5)","* .5 - .1, 0, .16)"),("[142, 17, 13]","[116, 12, 9]"),("f * (.8 + n * .16)","f * (.84 + n * .14)"),("s = max(.8, r.exponential(R / 17))","s = min(R / 9, max(.8, r.exponential(R / 20)))"),("(292, 110, 80), (62, 330, 92), (250, 430, 60)","(306, 96, 70), (50, 350, 84), (270, 436, 52)")])
s=open('desk.js').read()
i=s.index("const twice ="); j=s.index("const picture = {}")
s=s[:i]+r"""const Y = window.SYMBOLS, big = d => `<svg viewBox="0 0 512 512" aria-hidden="true">${d}</svg>`;
const ICON = {
  inf: big(`<g transform="translate(26 26) scale(.9)">${Y.musket}</g><g transform="matrix(-.9 0 0 .9 486 26)">${Y.musket}</g>`),
  ...Object.fromEntries(Object.keys(Y).map(k => [k, big(Y[k])])),
  form: svg('<path d="M3 5h3v3H3zM8 5h3v3H8zM13 5h3v3h-3zM18 5h3v3h-3zM3 10.500h3v3H3zM8 10.500h3v3H8zM13 10.500h3v3h-3zM18 10.500h3v3h-3zM3 16h3v3H3zM8 16h3v3H8zM13 16h3v3h-3zM18 16h3v3h-3z"/>'),
  x: svg('<path d="m5.500 3.300 6.500 6.500 6.500-6.500 2.200 2.200-6.500 6.500 6.500 6.500-2.200 2.200-6.500-6.500-6.500 6.500-2.200-2.200 6.500-6.500-6.500-6.500z"/>'),
  ok: svg('<path d="m3 12.500 3-3 4 4L18.500 4l3 2.700L10.200 19.800z"/>'), up: svg('<path d="M12 5 21 17H3z"/>'), face: svg('<path d="M12 2.500 22 19l-10-4.200L2 19z"/>'),
  back: svg('<path d="M10 3 1.500 12 10 21v-5.500h12v-7H10z"/>'), still: svg('<path d="M5 3h5v18H5zM14 3h5v18h-5z"/>'), once: svg('<path d="M9 2h6v20h-5V8L6 9.500V5z"/>'), bars: svg('<path d="M3 5h18v2.600H3zM3 10.700h18v2.600H3zM3 16.400h18V19H3z"/>') };
"""+s[j:]
open('desk.js','w').write(s)
ed('desk.js',[
("'fire', 'man', 'charge', 'hold'].map","'fire', 'man', 'charge', 'hold', 'swap', 'form', 'right', 'ok'].map"),
(""" height="96" fill="${c}"`)); picture""",""" height="96" fill="${c}"`)); picture"""),
("const traits = t => t.tr.map(r => `<b>${TRAITS[r][0]}.</b> ${TRAITS[r][1]}.`).join('<br>');",
r"""// what a regiment does at its best, before ground and flank: hits of a volley and hits of a charge
const best = t => { const l = S.formsOf(t).map(f => FORMS[f]); return { fire: t.range ? Math.max(...l.map(f => f.shot)) + (t.has.aim ? 1 : 0) : 0, charge: t.gun ? 0 : 1 + Math.max(...l.map(f => f.push)) + (t.has.shock ? 2 : 0), reach: reachOf(t), move: t.horse ? t.speed : t.gun ? 1 : 2 }; };
// a trait as a seal: symbol, how much, a small mark for when, and the shortest words for it. Red ones are weaknesses
const SEAL = { steady: ['fire', '+1', 'still', 'Has not moved: +1 damage when it shoots'], stubborn: ['drum', '+2', 'once', 'The first time it breaks, 2 morale comes back'], rush: ['charge', '+2', 'once', 'First charge: +2 damage'], elan: ['charge', 'free', 'once', 'First charge from a column costs no order'], aim: ['fire', '+1', '', '+1 damage when it shoots'], melee: ['blade', '+1', '', '+1 damage in melee, takes 1 less when charged'], shock: ['horse', '+2', '', '+2 damage on every charge'], skirm: ['diag', '', '', 'Moves diagonally in open order'], rugged: ['tree', '', '', 'Woods and streams do not stop it'], rifle: ['reach', '+1', '', 'Shoots 1 tile farther'], canister: ['canister', '+2', '', '+2 damage to enemies right in front'], disorg: ['drum', '½', '', 'Gets back only half its morale', 1], breaks: ['crack', '−1', '', 'Without morale it loses men every turn', 1], cumber: ['man', 'or', '', 'Moves or fires in a turn, not both', 1] };
const seal = r => { const [i, n, w, , bad] = SEAL[r]; return `<span class="seal ${bad ? 'bad' : ''}">${ICON[i]}${n ? `<b>${n}</b>` : ''}${w ? `<i>${ICON[w]}</i>` : ''}</span>`; };
const seals = t => `<div class="seals">${t.tr.map(seal).join('')}</div>`, traits = t => `<div class="told">${t.tr.map(r => `<div>${seal(r)}<p><b>${TRAITS[r][0]}</b>${SEAL[r][3]}</p></div>`).join('')}</div>`;
// the strengths as bars. u is a regiment in battle: then health and morale show what is left of them
const line = (c, i, n, m, name) => `<div class="ln ${c} ${n ? '' : 'nil'}">${ICON[i]}<u>${name}</u><span>${Array.from({ length: m }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span><b>${n || '–'}</b></div>`;
const bars = (t, u) => { const b = best(t); return `<div class="lines">${line(u && u.hp <= t.hp / 3 ? 'c1 low' : 'c1', 'heart', u ? u.hp : t.hp, u ? t.hp : 6, 'Health')}${line('c2', 'drum', u ? u.coh : t.coh, u ? t.coh : 6, 'Morale')}${line('c3', 'fire', b.fire, 6, 'Shooting')}${line('c4', 'charge', b.charge, 6, 'Charge')}<div class="two">${line('c5', 'reach', b.reach, 3, 'Range')}${line('c6', 'man', b.move, 3, 'Moves')}</div></div>`; };
// the picture suffers with the regiment: worn, then bloodied, then a skull
const hurt = (hp, m) => hp <= 0 ? 'w4' : hp <= m / 3 ? 'w3' : hp <= m * .6 ? 'w2' : hp < m ? 'w1' : '', WOUND = `<i class="wound"></i><i class="bones">${ICON.skull}</i>`;"""),
]);
s=open('desk.js').read()
i=s.index("const about = t =>"); j=s.index("\n",i)
s=s[:i]+"const about = t => `<h4>${t.name}</h4><p class=\"kind\">${KIND[t.cls]}, ${t.cost} points</p>${bars(t)}${t.tr.length ? traits(t) : ''}`;"+s[j:]
i=s.index("const stat = (icon"); j=s.index("\n",i)
s=s[:i]+"const CLOCK = [0, 30, 60, 90, 120, 180], clockText = n => n ? n < 60 ? `${n} sec` : `${n / 60} min` : 'Off';"+s[j:]
i=s.index('<div class="stats">${stat('); j=s.index("</div><div class=\"count\">",i)
s=s[:i]+"${bars(t)}${seals(t)}"+s[j:]
i=s.index("const cards = el.querySelector('.cards'), line"); j=s.index("\n",i)
s=s[:i].rstrip()+s[j:]
s=s.replace("[2000, 'Large']])}</div></header>","[2000, 'Large']])}</div><div class=\"field timer\"><label>Turn timer</label><button id=\"sClock\" class=\"${opts.clock ? 'set' : ''}\" aria-label=\"Turn timer: ${clockText(opts.clock)}\">${ICON.clock}<span>${clockText(opts.clock)}</span></button></div></header>")
s=s.replace("$('#sBack').onclick","$('#sClock').onclick = () => { opts.clock = CLOCK[(CLOCK.indexOf(opts.clock || 0) + 1) % CLOCK.length]; keep(); }; tipOn($('#sClock'), 'How long you have to give orders each turn. When the time is up, the battle starts with the orders you have given. Click to change it.');\n  $('#sBack').onclick")
s=s.replace('aria-label="Back to the title page">${ICON.left}','aria-label="Back to the title page">${ICON.back}')
s=s.replace("about, traits, tip,","about, traits, seals, bars, hurt, WOUND, CLOCK, clockText, tip,")
open('desk.js','w').write(s)
ed('index.html',[('<div id="turn"><b>Turn 1</b><span></span></div>','<div id="turn"><b>Turn 1</b><span></span><div id="clock" hidden><s></s><em></em></div></div>'),('    <div id="tray"></div>','    <button id="need" hidden></button>\n    <div id="tray"></div>')])
h=open('index.html').read(); k=re.search(r'<script src="desk\.js"[^>]*></script>',h).group(0); h=h.replace(k,k.replace('desk.js','icons.js')+k); open('index.html','w').write(h)

# ---- battle
ed('main.js',[
("tip, tipOn, modal, clamp, speedText } = DESK","seals, bars, hurt, WOUND, CLOCK, clockText, tip, tipOn, modal, clamp } = DESK"),
("const manOf = id =>","""// where a regiment stands with its two orders: open = still to be given, set = given, done = carried out, no = not possible now
const badge = o => ({ move: 'man', form: o.form ? 'form' : 'right', swap: 'swap', fire: 'fire', charge: 'charge', hold: 'hold' })[o.k];
function status(id, fi) { const o = fi ? fireOf(id) : manOf(id); if (o) return { s: mode === 'battle' && orders.indexOf(o) < step ? 'done' : 'set', i: badge(o), n: orders.indexOf(o) + 1 }; const u = P && P.units[id]; if (mode !== 'plan' || !u || u.dead || u.foe >= 0 || u.back || !(fi ? S.canFire(u) && (FORMS[u.form].shot || S.typeOf(u).horse) : S.canMan(u))) return { s: 'no' }; return { s: 'open', i: fi ? 'fire' : 'man' }; }
const idle = u => mine(u) && placed(u) && !u.back && u.foe < 0 && !manOf(u.id) && !fireOf(u.id), waiting = () => mode === 'plan' ? P.units.filter(idle).length : 0;
const manOf = id =>"""),
])
s=open('main.js').read()
i=s.index("const pips = (n, m, c)"); j=s.index("function forecast(")
s=s[:i]+r"""const pips = (n, m, c) => `<span class="pips ${c}">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const vital = u => { const T = S.typeOf(u); return `<div class="vital"><span>${ICON.heart}</span>${pips(u.hp, T.hp, u.hp <= T.hp / 3 ? 'hp low' : 'hp')}<span>${ICON.drum}</span>${pips(u.coh, T.coh, 'co')}</div>`; };
function unitTip(u) { const T = S.typeOf(u), foe = u.side === 1; return `<div class="who"><i class="shot ${hurt(u.hp, T.hp)}" style="background-image:url(${face(u.k)})">${WOUND}</i><div><h4>${T.name}</h4><p class="kind">${foe ? 'Enemy ' + KIND[T.cls].toLowerCase() : KIND[T.cls]}<br>${FORMS[u.form].name}</p>${seals(T)}</div></div>${bars(T, u)}`; }
"""+s[j:]
open('main.js','w').write(s)
s=open('main.js').read()
i=s.index("  if (el.children.length !== us.length) el.innerHTML"); j=s.index("$('#tray').addEventListener('click'")
s=s[:i]+r"""  if (el.children.length !== us.length) el.innerHTML = us.map(u => `<button class="reg" data-id="${u.id}"><i class="pic" style="background-image:url(${face(u.k)})">${WOUND}</i><i class="hp"><s></s></i><i class="co"><s></s></i><i class="do ma"></i><i class="do fi"></i></button>`).join('');
  const full = spent() >= S.CAP; us.forEach((u, i) => { const b = el.children[i], v = busy && table.v.get(u.id) || u, T = S.typeOf(u), gone = busy ? !table.v.has(u.id) : u.dead, st = [0, 1].map(f => gone || mode === 'deploy' ? { s: 'no' } : status(u.id, f)), wait = mode === 'plan' && !u.dead && !full && idle(B.units[u.id]), set = st.some(q => q.s === 'set' || q.s === 'done'); b.className = `reg ${gone ? 'dead w4' : hurt(v.hp, T.hp)} ${u.id === sel ? 'sel' : grp.includes(u.id) ? 'grp' : ''} ${mode === 'deploy' && !placed(u) ? 'hand' : ''} ${wait ? 'wait' : ''} ${set && !st.some(q => q.s === 'open') ? 'ready' : ''}`; b.setAttribute('aria-label', typeName(u) + (gone ? ', lost' : wait ? ', needs orders' : set ? ', has orders' : '')); const s = b.querySelectorAll('s'); s[0].style.width = Math.max(0, gone ? 0 : v.hp) / T.hp * 100 + '%'; s[0].className = v.hp <= T.hp / 3 ? 'low' : ''; s[1].style.width = (gone ? 0 : v.coh) / T.coh * 100 + '%'; b.querySelectorAll('.do').forEach((d, f) => { const q = st[f], key = q.s + (q.i || ''); if (d.dataset.k === key) return; d.dataset.k = key; d.className = `do ${f ? 'fi' : 'ma'} ${q.s}`; d.innerHTML = q.s === 'no' ? '' : ICON[q.s === 'done' ? 'ok' : q.i]; }); });
  const n = waiting(), nb = $('#need'); nb.hidden = mode !== 'plan' || busy; if (!nb.hidden) { const left = S.CAP - spent(); nb.className = n && left ? '' : 'all'; nb.innerHTML = !left ? `${ICON.ok}<span>All ${S.CAP} orders given</span>` : n ? `<b>${n}</b><span>${n === 1 ? 'regiment needs' : 'regiments need'} orders</span><em>Next</em>` : `${ICON.ok}<span>Every regiment has orders</span>`; } }
"""+s[j:]
# tip on the cards: what the two orders are
i=s.index("const use = mode === 'plan' ? `<p class=\"use\">"); j=s.index(": mode === 'deploy' ? `<p>${placed(u)",i)
s=s[:i]+"const say = f => { const q = status(u.id, f), o = f ? fireOf(u.id) : manOf(u.id); return `<span class=\"${f ? 'fi' : 'ma'} ${q.s}\">${ICON[q.i || (f ? 'fire' : 'man')]}${o ? sayOrder(o, false) : q.s === 'open' ? 'No order yet' : 'Not now'}</span>`; }, use = mode === 'plan' ? `<p class=\"use\">${say(0)}${say(1)}</p>` "+s[j:]
# arrows replace the thin lines on the ground
i=s.index("  for (const o of orders) o.us.forEach((id, j) => { const a = o.at[j]"); j=s.index("\n",i)
s=s[:i]+"  for (const o of orders) o.us.forEach((id, j) => { const a = o.at[j], b = o.to[j]; if (o.k === 'move') D.add(1, (b[0] + .5) * Q, (b[1] + .5) * Q, 26, 26, BLUE, .4); });"+s[j:]
s=s.replace("const pops_","")
i=s.index("function plates() {")
s=s[:i]+r"""// a broad arrow lying on the ground, drawn along a line of points on the map. It grows from a thin tail to the head
const mid = (x, y) => [(x + .5) * Q, (y + .5) * Q], ARROW = { move: ['#6f9d50', '#3d6a2c'], fire: ['#e2694c', '#a02a1a'], charge: ['#e2694c', '#8f1f12'], ghost: ['#f0cd78', '#b98a35'], foe: ['#c9573f', '#7d2115'] };
function arrow(c, pts, kind, { w = 9, a = 1, from = 20, to = 12, dash = 0 } = {}) { const l = []; // round the corners, then walk the line in even steps
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[i - 1], n = pts[i + 1]; if (!q || !n) { l.push(p); continue; } const A = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], B = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; for (let t = 0; t <= 1.001; t += .125) l.push([A[0] * (1 - t) ** 2 + 2 * p[0] * t * (1 - t) + B[0] * t * t, A[1] * (1 - t) ** 2 + 2 * p[1] * t * (1 - t) + B[1] * t * t]); }
  const cum = [0]; for (let i = 1; i < l.length; i++) cum.push(cum[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const L = cum[cum.length - 1], s0 = Math.min(from, L * .3), s1 = L - Math.min(to, L * .2); if (s1 - s0 < 8) return;
  const at = s => { let i = 1; while (i < l.length - 1 && cum[i] < s) i++; const k = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), d = [l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]], n = Math.hypot(...d) || 1; return [l[i - 1][0] + d[0] * k, l[i - 1][1] + d[1] * k, -d[1] / n, d[0] / n]; }, put = (p, o) => { const x = p[0] + p[2] * o, z = p[1] + p[3] * o; return table.screen(x, table.land.foot(x, z) + 3, z); };
  const head = Math.min(w * 2.3, (s1 - s0) * .55), neck = s1 - head, N = Math.max(3, Math.ceil((neck - s0) / 9)), left = [], right = []; for (let i = 0; i <= N; i++) { const p = at(s0 + (neck - s0) * i / N), o = w * (.22 + .3 * i / N); left.push(put(p, o)); right.unshift(put(p, -o)); } const n = at(neck), tip = at(s1), shape = [...left, put(n, w * 1.15), put(tip, 0), put(n, -w * 1.15), ...right];
  const go = () => { c.beginPath(); shape.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }, A = put(at(s0), 0), B = put(tip, 0), f = c.createLinearGradient(A[0], A[1], B[0], B[1] + .01); f.addColorStop(0, ARROW[kind][1]); f.addColorStop(1, ARROW[kind][0]);
  c.save(); c.globalAlpha = a; c.lineJoin = 'round'; go(); c.shadowColor = 'rgba(10,7,3,.55)'; c.shadowBlur = 5; c.shadowOffsetY = 2; c.fillStyle = f; c.fill(); c.shadowColor = 'transparent'; go(); c.lineWidth = 3; c.strokeStyle = 'rgba(24,16,8,.85)'; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,240,205,.9)'; c.stroke(); c.restore(); }
let acts = []; // what is being carried out at this moment, while the turn plays
function arrows(c) { if (mode === 'battle') { for (const q of acts) { const v = table.time - q.t; if (v < 1.7) arrow(c, q.p, q.k, { w: q.w, a: clamp((1.7 - v) * 2, 0, .9) }); } return; } if (mode !== 'plan') return; const u = P.units[sel];
  for (const o of orders) { const a = sel < 0 || o.us.includes(sel) ? .96 : .6; o.us.forEach((id, j) => { if (o.k === 'move') { const dx = o.at[j][0] - o.at[0][0], dy = o.at[j][1] - o.at[0][1]; arrow(c, [o.from, ...o.path].map(q => mid(q[0] + dx, q[1] + dy)), 'move', { a }); } else if (o.k === 'fire' || o.k === 'charge') { const e = P.units[o.k === 'fire' ? o.t : o.ts[j]], t = o.k === 'fire' ? [o.x, o.y] : [e.x, e.y]; arrow(c, [mid(...o.at[j]), mid(...t)], o.k, { a, w: o.k === 'charge' ? 13 : 6, from: 26, to: 20 }); } }); }
  const q = aimed || hover && { x: hover[0], y: hover[1] }; if (!mine(u) || !q || sub) return; const t = S.at(P, q.x, q.y); if (t && t.side === 1) { const k = can(u, t); if (k.shot != null || k.charge != null) arrow(c, [mid(u.x, u.y), mid(t.x, t.y)], 'ghost', { w: k.charge != null ? 12 : 6, a: .9, from: 26, to: 20 }); } else if (!t && reach.has(q.y * W + q.x)) for (const b of band(u)) { const dx = b.x - u.x, dy = b.y - u.y; arrow(c, [[u.x, u.y], ...reach.get(q.y * W + q.x)].map(p => mid(p[0] + dx, p[1] + dy)), 'ghost', { a: .9 }); } }
"""+s[i:]
s=s.replace("aims = mode === 'plan' && mine(u0) && !(sub && sub.k === 'behind');","aims = mode === 'plan' && mine(u0) && !(sub && sub.k === 'behind'), full = mode === 'plan' && spent() >= S.CAP; arrows(c);")
i=s.index("    if (mode === 'plan' && v.side === 0 && !busy) { const q = P.units[v.id]"); j=s.index("\n",i)
s=s[:i]+r"""    if (v.side === 0 && (mode === 'plan' || mode === 'battle')) { const R = 6.6 * z; let X = x + w + R + 3 * z; for (const f of [0, 1]) { const q = status(v.id, f); if (q.s === 'no' || q.s === 'done' || full && q.s === 'open') continue; const Y = y + (h + h2) / 2, set = q.s === 'set'; c.beginPath(); c.arc(X, Y, R + 1.4, 0, 7); c.fillStyle = INK; c.fill(); if (set) { c.beginPath(); c.arc(X, Y, R, 0, 7); c.fillStyle = f ? '#a8331f' : '#3f7030'; c.fill(); } else { c.beginPath(); c.arc(X, Y, R * .86, 0, 7); c.strokeStyle = '#e8bd5b'; c.lineWidth = 1.3 * z; c.stroke(); } const p = picture[q.i]; c.globalAlpha = set ? 1 : .55; if (p.complete) c.drawImage(p, X - R * .68, Y - R * .68, R * 1.36, R * 1.36); c.globalAlpha = 1; X += R * 2 + 2.6 * z; }
      if (mode === 'plan' && !full && idle(P.units[v.id])) { const s = 6.5 * z, X = x + w / 2, Y = y - 5 * z; c.beginPath(); c.moveTo(X - s, Y - s * 1.25); c.lineTo(X + s, Y - s * 1.25); c.lineTo(X, Y); c.closePath(); c.fillStyle = '#f2c75c'; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = 3; c.stroke(); c.fill(); } } }"""+s[j:]
s=s.replace("pile[key] = (pile[key] || 0) + 1, X = x + (16 - (n - 1) * 17) * z","pile[key] = (pile[key] || 0) + 1, X = x + (17 - (n - 1) * 17) * z")
# arrows while the turn plays
s=s.replace("    look(ev); const motion =","    acts = ev.flatMap(e => { const v = V(e.u); return !v ? [] : e.e === 'move' && e.p.length > 1 ? [{ p: e.p.map(q => mid(...q)), k: side(e.u) ? 'foe' : 'move', w: 8, t: table.time }] : e.e === 'charge' ? [{ p: e.p.map(q => mid(...q)), k: 'charge', w: 12, t: table.time }] : []; }); tray();\n    look(ev); const motion =")
# turn timer
s=s.replace("function plan() { mode = 'plan';","""// the turn timer: it stands still while a window is open, during the guide and when the game is not on the screen
let left = 0, was = 0; function countdown() { const el = $('#clock'), on = mode === 'plan' && !busy && !!opts.clock, now = performance.now(), dt = Math.min(1000, now - was) / 1000; was = now; $('#turn').classList.toggle('timed', on); el.hidden = !on; if (!on) return; if ($('#modal').hidden && guide < 0) left -= dt; const n = Math.max(0, Math.ceil(left)), s = `${n / 60 | 0}:${String(n % 60).padStart(2, '0')}`, e = el.querySelector('em'); if (e.textContent !== s) { e.textContent = s; el.className = n <= 10 ? 'late' : ''; } el.querySelector('s').style.width = clamp(left / opts.clock, 0, 1) * 100 + '%'; if (left <= 0) { drag = aimed = null; note('Time is up. The battle begins.', 2500); battle(true); } }
function plan() { left = opts.clock || 0; mode = 'plan';""")
s=s.replace("async function battle() { if (busy || mode !== 'plan') return; if (!orders.length","async function battle(late) { if (busy || mode !== 'plan') return; if (late !== true && !orders.length")
s=s.replace("mode = 'battle'; step = -1; hush();","mode = 'battle'; step = -1; if (late !== true) hush();")
s=s.replace("table.step(dt); if (window.GB_BLIND","table.step(dt); countdown(); if (window.GB_BLIND")
s=s.replace("$('#bSkip').onclick = () => skip = true;","$('#bSkip').onclick = () => skip = true; $('#need').onclick = () => { nextIdle(); $('#need').blur(); }; tipOn($('#need'), 'Go to the next regiment without orders (Tab)', 'up');")
s=s.replace("class=\"${l === lv ? 'on' : ''}\">${l[0].toUpperCase() + l.slice(1)}</button>`).join('')}</div></div>","class=\"${l === lv ? 'on' : ''}\">${l[0].toUpperCase() + l.slice(1)}</button>`).join('')}</div></div><div class=\"field timer\"><label>Turn timer</label><button id=\"mClock\">${ICON.clock}<span>${clockText(opts.clock)}</span></button></div>")
s=s.replace("  $('#mOk').onclick = () => modal('');","  $('#mClock').onclick = () => { opts.clock = CLOCK[(CLOCK.indexOf(opts.clock || 0) + 1) % CLOCK.length]; left = opts.clock; store('opts', opts); $('#mClock span').textContent = clockText(opts.clock); };\n  $('#mOk').onclick = () => modal('');")
s=s.replace("Drag the ground to move the view, scroll to zoom.</p>","Drag the ground to move the view, scroll to zoom.</p><p class=\"keys\">Symbols from game-icons.net by Lorc, Delapouite and others, CC BY 3.0.</p>")
s=s.replace("""<i class="${u.dead ? 'dead' : ''}" title="${typeName(u)}" style="background-image:url(${face(u.k)})">""","""<i class="${u.dead ? 'dead w4' : hurt(u.hp, S.typeOf(u).hp)}" title="${typeName(u)}" style="background-image:url(${face(u.k)})">${WOUND}""")
s=s.replace("list: null, ...(store","list: null, clock: 0, ...(store")
s=s.replace("Cohesion comes back","Morale comes back").replace("Hits take cohesion first","Hits take morale first").replace("${coh} cohesion","${coh} morale")
open('main.js','w').write(s)
