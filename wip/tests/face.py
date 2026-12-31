import os,re
os.chdir('/home/user/glorious-bayonets')
s=open('main.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:130]); s=s.replace(a,b)
# ---- order list
i=s.index("function earlier(o)"); j=s.index("\n",i)
s=s[:i]+"""function shift(o, to) { const i = orders.indexOf(o), was = orders.slice(); if (i < 0 || to === i || to < 0 || to >= orders.length) return sheet(); orders.splice(i, 1); orders.splice(to, 0, o); if (replay()) { orders = was; replay(); SOUND.undo(); note(`${sayName(o)}: that order does not work as number ${to + 1}. It depends on another one, or another depends on it.`); } else SOUND.tap(); }
const sayName = o => S.typeOf(g.units[o.us[0]]).name;
// an order is picked up and dropped at another place in the list
function carryOrder(li, o, e) { const all = [...$('#sheet').querySelectorAll('li[data-i]')], from = all.indexOf(li), R = all.map(q => q.getBoundingClientRect()), x0 = e.clientX, y0 = e.clientY; let to = from, far = false;
  const move = q => { if (q.pointerId !== e.pointerId) return; const dx = q.clientX - x0, dy = q.clientY - y0; if (!far && Math.hypot(dx, dy) < 5) return; if (!far) { far = true; tip(''); $('#sheet').classList.add('moving'); li.classList.add('held'); } q.preventDefault(); const X = R[from].left + R[from].width / 2 + dx, Y = R[from].top + R[from].height / 2 + dy; let b = 1e9; R.forEach((k, n) => { const d = Math.hypot((k.left + k.width / 2 - X) * .5, k.top + k.height / 2 - Y); if (d < b) { b = d; to = n; } }); li.style.transform = `translate(${dx}px,${dy}px)`; all.forEach((k, n) => { if (n === from) return; const m = n > from && n <= to ? n - 1 : n < from && n >= to ? n + 1 : n; k.style.transform = m === n ? '' : `translate(${R[m].left - R[n].left}px,${R[m].top - R[n].top}px)`; }); };
  const end = q => { if (q.pointerId !== e.pointerId) return; removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); if (!far) return; $('#sheet').classList.remove('moving'); dropped = performance.now(); if (q.type === 'pointerup' && mode === 'plan' && orders.includes(o)) shift(o, to); else sheet(); };
  addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', end); addEventListener('pointercancel', end); }
let dropped = 0;"""+s[j:]
r("""${i ? `<button class="up" aria-label="Carry out order ${i + 1} earlier">${ICON.up}</button>` : ''}""","""<button class="grip" aria-label="Order ${i + 1}: drag to move it, or use the arrow keys"><svg viewBox="0 0 12 18" fill="currentColor"><circle cx="3" cy="3" r="1.7"/><circle cx="9" cy="3" r="1.7"/><circle cx="3" cy="9" r="1.7"/><circle cx="9" cy="9" r="1.7"/><circle cx="3" cy="15" r="1.7"/><circle cx="9" cy="15" r="1.7"/></svg></button>""")
r("li.onclick = e => { if (e.target.closest('.rm')) cancel(o); else if (e.target.closest('.up')) earlier(o); else choose(o.us[0]); }; const up = li.querySelector('.up'); if (up) tipOn(up, 'Carry it out one step earlier');",
"li.onclick = e => { if (performance.now() - dropped < 250) return; if (e.target.closest('.rm')) cancel(o); else choose(o.us[0]); }; li.onpointerdown = e => { if (e.button || e.target.closest('.rm') || e.pointerType !== 'mouse' && !e.target.closest('.grip')) return; carryOrder(li, o, e); }; const grip = li.querySelector('.grip'); grip.onkeydown = e => { const d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (!d) return; e.preventDefault(); e.stopPropagation(); const n = orders.indexOf(o) + d; shift(o, n); const b = $('#sheet').querySelectorAll('.grip')[orders.indexOf(o)]; if (b) b.focus(); }; tipOn(grip, 'Drag to change the order');")
r("'Carried out from the top down, one of yours and one of theirs at a time'","'Carried out from the top down. Drag one to move it'")
r("if (k === ' ') { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); busy ? skip = true : $('#bGo').click(); return; }",
"if (k === ' ' || k === 'enter') { if (k === 'enter' && e.target.tagName === 'BUTTON') return; e.preventDefault(); if (document.activeElement) document.activeElement.blur(); if (k === ' ' && (mode === 'plan' || mode === 'battle')) $('#bOrders').click(); else busy ? skip = true : $('#bGo').click(); return; }")
# ---- facing
r("function reform(form) {","""// the ways a regiment can still turn to: after a full march only a quarter
function turns(u) { const all = [0, 1, 2, 3, 4, 5, 6, 7]; if (!canTurn(u)) return []; const o = manOf(u.id); if (!o || o.k !== 'move' || S.canMan(u)) return all; const keep = o.f, l = all.filter(f => { const q = S.clone(g); o.f = f; for (const k of orders) { S.ahead(q, k); if (k === o) break; } return q.units[u.id].f === f; }); o.f = keep; return l; }
const WAYS = ['forward', 'forward right', 'right', 'back right', 'backward', 'back left', 'left', 'forward left'];
function rose(u) { const el = document.createElement('div'), can = turns(u); el.id = 'rose'; el.className = can.length ? '' : 'off'; el.innerHTML = `<svg viewBox="-50 -50 100 100"><circle r="48"/>${WAYS.map((w, f) => `<g data-f="${f}" class="${f === u.f ? 'on' : can.includes(f) ? '' : 'no'}" transform="rotate(${f * 45})"><path class="hit" d="M0 0-20-48H20z"/><path d="M0-45 11-25 0-30-11-25z"/></g>`).join('')}<g class="mid" transform="rotate(${u.f * 45})"><path d="M-15-5H15V5H-15z"/><path d="M0-17 7-7H-7z"/></g></svg>`; el.setAttribute('role', 'group'); el.setAttribute('aria-label', `Facing ${WAYS[u.f]}`);
  el.onpointerdown = e => { e.stopPropagation(); const b = el.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2; if (Math.hypot(dx, dy) < b.width * .13) return; const f = headingTo(dx, dy); if (!can.length) return note('This regiment cannot turn now.'); if (!can.includes(f)) return note('After marching all the way it can only turn a quarter.'); SOUND.tap(); faceTo(f); }; tipOn(el, '<h4>Facing <kbd>Q</kbd> <kbd>E</kbd></h4>Click the way it should look. It turns as part of its move. You can also pull the gold arrow on the field.', 'up'); return el; }
// the gold arrow in front of the chosen regiment: take hold of it and pull it round
const grab = () => { const u = mode === 'plan' && !busy && P && P.units[sel]; if (!u || u.dead || !canTurn(u) || sub && sub.k === 'form') return null; const f = aimed && aimed.turn ? aimed.f : u.f, a = ART.yawOf(f), x = (u.x + .5) * Q, z = (u.y + .5) * Q; return { u, f, x, z, p: table.screen(x + Math.cos(a) * Q * .82, table.land.foot(x, z) + 8, z + Math.sin(a) * Q * .82) }; };
const onGrab = (x, y, r) => { const q = grab(); return !!q && Math.hypot(q.p[0] - x, q.p[1] - y) < r; };
function handle(c, wide) { const q = grab(); if (!q) return; const s = clamp(wide * .19, 9, 17), y0 = table.land.foot(q.x, q.z) + 8, at = (f, k) => { const a = ART.yawOf(f); return table.screen(q.x + Math.cos(a) * Q * k, y0, q.z + Math.sin(a) * Q * k); }, o = table.screen(q.x, y0, q.z), head = (f, r, fill, line) => { const [x, y] = at(f, .82), w = Math.atan2(y - o[1], x - o[0]); c.beginPath(); for (const [i, [d, h]] of [[1.15, 0], [-.6, .95], [-.2, 0], [-.6, -.95]].entries()) { const X = x + Math.cos(w) * d * r - Math.sin(w) * h * r, Y = y + Math.sin(w) * d * r + Math.cos(w) * h * r; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = line; c.stroke(); c.fillStyle = fill; c.fill(); };
  if (drag && drag.turn || holds) for (let f = 0; f < 8; f++) if (f !== q.f) { c.globalAlpha = .8; head(f, s * .55, '#e9dcbc', 2.5); c.globalAlpha = 1; }
  head(q.f, s * (holds || drag && drag.turn ? 1.2 : 1), '#ffcf4a', 4); }
let holds = false;
function reform(form) {""")
r("const t = aim(e.clientX, e.clientY), u = pickAt(...t); if (e.button && u && u.id !== sel) return;","if (!e.button && onGrab(e.clientX, e.clientY, e.pointerType === 'mouse' ? 17 : 27)) { drag.turn = true; return; } const t = aim(e.clientX, e.clientY), u = pickAt(...t); if (e.button && u && u.id !== sel) return;")
r("if (e.pointerType === 'mouse' && g && !busy) { over_(","if (e.pointerType === 'mouse' && g && !busy) { holds = onGrab(e.clientX, e.clientY, 17); cv.style.cursor = holds ? 'grab' : ''; if (holds) { hover = null; ghosts(); tip(''); return; } over_(")
r("  if (drag.id != null) { if (mode === 'deploy') carry(e); else pull(e); return; }","  if (drag.turn) { const u = P.units[sel], [a, b] = table.ground(e.clientX, e.clientY), dx = a - (u.x + .5) * Q, dy = b - (u.y + .5) * Q; if (Math.hypot(dx, dy) > 12) aimed = { x: u.x, y: u.y, f: headingTo(dx, dy), turn: 1 }; hover = null; ghosts(); return; }\n  if (drag.id != null) { if (mode === 'deploy') carry(e); else pull(e); return; }")
r("if (d.id == null) return; }","if (d.id == null) return; } holds = false;")
r("  el.hidden = false; }\n// see-through men","  if (!up && !pick) box[1].before(rose(u));\n  el.hidden = false; }\n// see-through men")
# ground mark on every regiment, and clearer
i=s.index("if (v.side === 0 || mode === 'battle' || mode === 'over' || v.id === sel"); j=s.index("}",s.index("4.5, 8, c, .95, yaw);",i))
s=s[:i]+"D.add(2, x + Math.cos(yaw) * (v.zh + 6), z + Math.sin(yaw) * (v.zh + 6), 8, 14, v.side ? FOE : OWN, 1, yaw, 1); "+s[j:]
# badges: facing beak, no overlap, small badge where it will stand
i=s.index("  const l = [...table.v.values()].map(v => { const y = table.land.foot(v.x, v.z), p = table.screen(v.x, y + (v.t.horse ? 38"); j=s.index("    medal(c, v, x, y, R, v.id === sel",i)
s=s[:i]+"""  const l = [...table.v.values()].map(v => { const y = table.land.foot(v.x, v.z), p = table.screen(v.x, y + (v.t.horse ? 38 : 27), v.z - 5); return { v, R: v.back ? B * .72 : B, x: p[0] + (v.back ? wide * .33 : 0), y: p[1] - B * .8 + (v.back ? B * .95 : 0) }; });
  if (mode === 'plan' && !busy) for (const u of P.units) { const v = table.v.get(u.id); if (!v || !mine(u) || u.back || u.x === v.X && u.y === v.Y) continue; const X = (u.x + .5) * Q, Z = (u.y + .5) * Q, p = table.screen(X, table.land.foot(X, Z) + (v.t.horse ? 38 : 27), Z - 5); l.push({ v, next: u, R: B * .7, x: p[0], y: p[1] - B * .6 }); }
  // badges that would cover each other move apart
  for (const q of l) { q.x0 = q.x; q.y0 = q.y; } for (let n = 0; n < 8; n++) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dy = (b.y - a.y) * .84, need = (a.R + b.R) * 1.06; if (Math.abs(dx) > need || Math.abs(dy) > need) continue; const d = Math.hypot(dx, dy); if (d >= need) continue; const w = (need - d) * .5, ux = d > .5 ? dx / d : 1, uy = d > .5 ? dy / d : 0; a.x -= ux * w; a.y -= uy * w; b.x += ux * w; b.y += uy * w; }
  for (const q of l) { const m = B * 1.7, dx = q.x - q.x0, dy = q.y - q.y0, d = Math.hypot(dx, dy); if (d > m) { q.x = q.x0 + dx / d * m; q.y = q.y0 + dy / d * m; } if (d > q.R * .8) { c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x0, q.y0 + q.R * 1.5); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.strokeStyle = q.v.side ? '#e4604a' : '#6fa0ea'; c.lineWidth = 2; c.stroke(); } }
  l.sort((a, b) => a.y - b.y); const way = (v, yaw) => { const y = table.land.foot(v.x, v.z), a = table.screen(v.x, y, v.z), b = table.screen(v.x + Math.cos(yaw) * 20, y, v.z + Math.sin(yaw) * 20); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  for (const { v, next, R, x: x1, y: y0 } of l) { if (next) { beak(c, x1, y0, R, way(v, ART.yawOf(next.f)), '#ffcf4a'); c.beginPath(); c.arc(x1, y0, R * 1.04, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(x1, y0, R * .9, 0, 7); c.fillStyle = '#ffcf4a'; c.fill(); mark_(c, x1, y0, R * .74, '#2f5490', symOf(v.t), INK); continue; }
    const sh = v.shake && table.time - v.shake < .45 ? Math.sin((table.time - v.shake) * 60) * (1 - (table.time - v.shake) / .45) * R * .22 : 0, x = x1 + sh, y = y0, q = (mode === 'plan' ? P : g).units[v.id];
    if (!v.back && v.form !== 'square') { beak(c, x, y, R, way(v, v.yaw), v.side ? '#f0604a' : '#7db0ff'); if (mode === 'plan' && v.side === 0 && q && q.f !== v.f && q.x === v.X && q.y === v.Y) beak(c, x, y, R, way(v, ART.yawOf(q.f)), '#ffcf4a'); }
"""+s[j:]
r("function medal(c, v, x, y, R, on) {","""// the point of the badge shows which way the regiment looks
function beak(c, x, y, R, a, col) { const tip_ = R * (Math.sin(a) > .5 ? 1.95 : 1.62), w = .62, b = R * .95; c.beginPath(); c.moveTo(x + Math.cos(a) * tip_, y + Math.sin(a) * tip_); c.lineTo(x + Math.cos(a + w) * b, y + Math.sin(a + w) * b); c.lineTo(x + Math.cos(a - w) * b, y + Math.sin(a - w) * b); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(3, R * .2); c.stroke(); c.fillStyle = col; c.fill(); }
function medal(c, v, x, y, R, on) {""")
r("  floats = floats.filter(f => table.time - f.t < (f.hit","  handle(c, wide); floats = floats.filter(f => table.time - f.t < (f.hit")
open('main.js','w').write(s)
d=open('desk.js').read(); a="  x: svg('<path d=\"m5.500"; assert d.count(a)==1
SP='<path d="M3 9h4l6-5v16l-6-5H3z"/>'
d=d.replace(a,"""  loud: svg('%s<path d="M15.500 8.500q3 3.500 0 7M18 5.500q5.500 6.500 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'), mute: svg('%s<path d="m16 9 6 6m0-6-6 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'),
  grenade: svg('<circle cx="12" cy="16.200" r="6"/><path d="M12 9.500c-3.500-.6-5.500-3-4.500-6 .8 1.500 1.700 2 2.700 2C9.800 3.500 10.700 1.800 12.500.8c-.1 2 .5 2.900 1.500 4 .7-.6 1-1.300 1-2.300 2.500 2.500 1.500 6-3 7z"/>'),
"""%(SP,SP)+a); open('desk.js','w').write(d)
k=open('icons.js').read(); k=re.sub(r"  (loud|mute|grenade): '[^']*',\n","",k); open('icons.js','w').write(k)
c=open('style.css').read()
c=c.replace("#sheet .up{display:block}","").replace("#sheet li:hover .up{display:block}","")
c+="""
#sheet .grip{width:18px;height:28px;padding:5px 3px;background:none;border:0;box-shadow:none;color:#a08a66;flex:none;cursor:grab;touch-action:none;margin-left:-3px}#sheet .grip svg{width:12px;height:18px;display:block}#sheet li:hover .grip{color:var(--ink)}#sheet li{user-select:none;-webkit-user-select:none}
#sheet.moving li{transition:transform .13s}#sheet li.held{transition:none!important;z-index:3;background:#f7e8c4;box-shadow:0 5px 14px rgba(30,18,6,.45),0 0 0 1.5px #b88a35;cursor:grabbing}
#rose{pointer-events:auto;width:76px;height:76px;flex:none;cursor:pointer;touch-action:none;filter:drop-shadow(0 4px 6px rgba(8,5,2,.5));margin:-10px -2px 0}#rose svg{width:100%;height:100%;display:block}#rose circle{fill:#2b2014;stroke:#c9a85c;stroke-width:3}#rose g path{fill:#cdbb92}#rose g .hit{fill:transparent}#rose g:not(.no):not(.mid):hover .hit{fill:rgba(255,220,140,.22)}#rose g.on path:not(.hit){fill:#ffcf4a}#rose g.on{filter:drop-shadow(0 0 3px #ffb300)}#rose g.no path:not(.hit){fill:#5d4f3a}#rose .mid path{fill:#6f9fe8}#rose.off{opacity:.55}
@media(max-width:699px) and (min-height:520px){#rose{position:absolute;right:6px;top:-12px;width:66px;height:66px;margin:0}#cmd p{margin:0 78px 0 0!important}}
@media(max-height:519px){#rose{position:absolute;left:calc(50% + 122px);bottom:0;width:66px;height:66px;margin:0}}
@media(max-width:699px) and (min-height:520px){#top.top,#top{right:104px;padding-left:8px;padding-right:8px;gap:6px}#top .flag{width:28px;height:19px}#turn{min-width:86px;padding:0 6px}}
"""
open('style.css','w').write(c)
