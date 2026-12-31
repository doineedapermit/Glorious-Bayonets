import os,re
os.chdir('/home/user/glorious-bayonets'); IC='/tmp/claude-0/s/959194309783/scratchpad/ic/'
def ed(p,prs):
    s=open(p).read()
    for t in prs:
        a,b=t[0],t[1]; n=t[2] if len(t)>2 else 1
        assert s.count(a)==n,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
def ic(n):
    v=open(IC+n+'.svg').read(); return ''.join(f'<path d="{d}"/>' for d in re.findall(r'<path[^>]*d="([^"]+)"[^>]*/>',v) if not re.match(r'^M0 0h512v512H0z$',d,re.I))
ed('icons.js',[("window.SYMBOLS = {","window.SYMBOLS = {\n"+''.join(f"  {k}: '{ic(n)}',\n" for k,n in dict(grenade='grenade',rocket='rocket',lance='barbed-spear',loud='sound-on',mute='sound-off').items()))])
ed('index.html',[('<script src="icons.js"></script>','<script src="icons.js"></script><script src="sound.js"></script>'),('<nav id="corner" hidden>','<nav id="corner" hidden><button id="bSound" aria-label="Sound"></button>')])
ed('desk.js',[("'star', 'tired', 'ammo']","'star', 'tired', 'ammo', 'lob', 'grenade', 'rocket', 'lance', 'heart', 'drum', 'crack']"),
("const face = k","// the symbol over a regiment: what it is, at a glance\nconst symOf = t => t.has.lob ? t.key === 'gbRock' ? 'rocket' : 'lob' : t.has.shock && t.cls === 'inf' ? 'grenade' : t.has.shock && t.cls === 'cav' ? 'lance' : t.cls;\nconst face = k"),
('<i class="emblem">${ICON[t.cls]}</i>','<i class="emblem">${ICON[symOf(t)]}</i>'),("window.DESK = {","window.DESK = { symOf,")])
s=open('main.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
r("{ ICON, picture,","{ symOf, ICON, picture,")
i=s.index("  const l = [...table.v.values()].map(v => { const y = table.land.foot(v.x, v.z), p = table.screen("); j=s.index("\n",s.index("if (mode === 'plan' && !full && idle(P.units[v.id])) { const s = Math.max(6.5"))
s=s[:i]+r"""  // one badge over every regiment, yours and theirs: the symbol says what it is, the outer ring is health, the inner one morale
  const mid_ = table.screen(W * Q / 2, 0, H * Q / 2), wide = Math.abs(table.screen(W * Q / 2 + Q, 0, H * Q / 2)[0] - mid_[0]), B = clamp(wide * .30, 9.5, 27);
  beams(c, wide);
  const l = [...table.v.values()].map(v => { const y = table.land.foot(v.x, v.z), p = table.screen(v.x, y + (v.t.horse ? 38 : 27), v.z - 5); return [v, p[0] + (v.back ? wide * .33 : 0), p[1] - B * .8 + (v.back ? B * .95 : 0)]; }).sort((a, b) => a[2] - b[2]);
  for (const [v, x0, y0] of l) { const R = v.back ? B * .72 : B, sh = v.shake && table.time - v.shake < .45 ? Math.sin((table.time - v.shake) * 60) * (1 - (table.time - v.shake) / .45) * R * .22 : 0, x = x0 + sh, y = y0, q = (mode === 'plan' ? P : g).units[v.id];
    medal(c, v, x, y, R, v.id === sel || extra.has(v.id));
    if (v.back) continue;
    const lead = (mode === 'plan' && v.side === 0 ? P.gen[0] : gens[v.side]) === v.id; if (lead) badge(c, x, y - R * 1.28, R * .5, v.side ? '#7c2016' : '#23426f', 'star', '#f4cf6b');
    { const bad = []; if (mode !== 'battle' && q && v.t.am && q.am < 2) bad.push(['ammo', q.am ? '#a86a14' : '#93281b']); if (mode !== 'battle' && q && q.tire >= S.TIRED) bad.push(['tired', '#a86a14']); bad.forEach(([i, col], n) => badge(c, x - R * 1.12, y - R * .5 + n * R * .95, R * .44, col, i, 'rgba(255,236,190,.75)')); }
    if (v.side === 0 && (mode === 'plan' || mode === 'battle')) { let n = 0; for (const k of [0, 2, 1, 3]) { const f = k & 1, st = status(v.id, f, k >> 1); if (st.s !== 'set') continue; badge(c, x + R * 1.18, y - R * .52 + n++ * R * 1.02, R * .48, f ? '#a8331f' : '#3f7030', st.i, 'rgba(20,13,6,.9)'); }
      if (mode === 'plan' && !full && idle(P.units[v.id])) { const s = Math.max(6.5, R * .42), X = x, Y = y - R * (lead ? 1.9 : 1.12) - 1; c.beginPath(); c.moveTo(X - s, Y - s * 1.25); c.lineTo(X + s, Y - s * 1.25); c.lineTo(X, Y); c.closePath(); c.fillStyle = '#f2c75c'; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = 3; c.stroke(); c.fill(); } } }"""+s[j:]
a="function plates() {"
s=s.replace(a,r"""const badge = (c, x, y, r, col, i, rim) => { seal(c, x, y, r, col, rim); const p = picture[i]; if (p && p.complete) c.drawImage(p, x - r * .74, y - r * .74, r * 1.48, r * 1.48); };
// n parts of a ring, the first k of them full. The ones just lost burn white for a moment
function ring(c, x, y, r, w, n, k, col, lost, glow) { const gap = n > 1 ? Math.min(.16, 1.6 / r) : 0, a = Math.PI * 2 / n; c.lineCap = 'butt'; c.lineWidth = w; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x, y, r, -Math.PI / 2 + i * a + gap / 2, -Math.PI / 2 + (i + 1) * a - gap / 2); c.strokeStyle = i < k ? col : '#463829'; c.stroke(); if (i >= k && i < lost) { c.globalAlpha = glow; c.strokeStyle = '#fff'; c.lineWidth = w * 1.5; c.stroke(); c.lineWidth = w; c.globalAlpha = 1; } } }
function medal(c, v, x, y, R, on) { const m = v.t.hp, part = v.hp / m, low = part <= .34, hp = low ? '#ee4a30' : part <= .67 ? '#f0a92e' : '#7fd05a', L = v.lost && table.time - v.lost.t < 1 ? v.lost : null, glow = L ? 1 - (table.time - L.t) : 0, beat = .5 + .5 * Math.sin(table.time * 6);
  if (on || low) { c.beginPath(); c.arc(x, y, R * 1.16, 0, 7); c.fillStyle = on ? '#ffdc85' : `rgba(238,58,32,${.25 + beat * .4})`; c.fill(); }
  c.beginPath(); c.arc(x, y + R * .06, R * 1.06, 0, 7); c.fillStyle = INK; c.fill(); ring(c, x, y, R * .90, R * .22, m, v.hp, hp, L ? L.hp : 0, glow); ring(c, x, y, R * .695, R * .125, v.t.coh, v.coh, '#fff0b8', L ? L.coh : 0, glow);
  const r = R * .60, d = c.createLinearGradient(x, y - r, x, y + r); if (v.side) { d.addColorStop(0, '#c9402f'); d.addColorStop(1, '#86231a'); } else { d.addColorStop(0, '#3f74c4'); d.addColorStop(1, '#22457f'); } c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = d; c.fill(); const p = picture[symOf(v.t)], k = r * .82; if (p && p.complete) c.drawImage(p, x - k, y - k, k * 2, k * 2);
  if (R > 14) { const w = R * 1.36, h = R * .56, X = x - w / 2, Y = y + R * .84; c.fillStyle = INK; round(c, X, Y, w, h, h * .3); c.fill(); const f = Math.round(R * .56); word(c, Math.max(0, v.hp), x - w * .24, Y + h * .54, f, hp); word(c, v.coh, x + w * .24, Y + h * .54, f, v.coh ? '#fff0b8' : '#ff9a7a'); c.fillStyle = '#6b563c'; c.fillRect(x - .5, Y + h * .2, 1, h * .6); }
  if (v.coh === 0 && v.hp > 0) badge(c, x + R * .82, y + R * .72, R * (.40 + beat * .05), '#a86a14', 'crack', '#ffe2a0'); }
// who shoots or charges at whom, for a moment
let shots = []; function beams(c, wide) { shots = shots.filter(b => table.time - b.t < 1.15); for (const b of shots) { const a = table.time - b.t; if (a < 0) continue; const [x0, y0] = table.screen(b.a[0], table.land.foot(...b.a) + 10, b.a[1]), [x1, y1] = table.screen(b.b[0], table.land.foot(...b.b) + 10, b.b[1]), L = Math.hypot(x1 - x0, y1 - y0) || 1, k = clamp(a / .28, 0, 1), up = (b.high ? .42 : .06) * L, X = t => x0 + (x1 - x0) * t, Y = t => y0 + (y1 - y0) * t - up * 4 * t * (1 - t), from = .12, to = from + (.9 - from) * k, w = clamp(wide * .075, 3, 7); c.globalAlpha = clamp((1.15 - a) * 2.6, 0, 1); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [col, q] of [['rgba(24,14,7,.85)', w + 3], [b.side ? '#f2593f' : '#6fa8ff', w]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = q; c.beginPath(); for (let i = 0; i <= 14; i++) { const t = from + (to - from) * i / 14; i ? c.lineTo(X(t), Y(t)) : c.moveTo(X(t), Y(t)); } c.stroke(); const A = Math.atan2(Y(to) - Y(to - .06), X(to) - X(to - .06)), h = w * 2 + (q > w ? 2.6 : 0); c.beginPath(); c.moveTo(X(to) + Math.cos(A) * h * 1.3, Y(to) + Math.sin(A) * h * 1.3); c.lineTo(X(to) + Math.cos(A + 2.3) * h, Y(to) + Math.sin(A + 2.3) * h); c.lineTo(X(to) + Math.cos(A - 2.3) * h, Y(to) + Math.sin(A - 2.3) * h); c.closePath(); c.fill(); } c.globalAlpha = 1; } }
// the banner over a regiment that is hit: from where, how much, and what it cost in health and morale
function strike(c, f, wide) { const a = table.time - f.t; if (a < 0) return; const [x, y0] = table.screen(f.x, table.land.foot(f.x, f.z) + 34, f.z), s = clamp(wide / 62, .72, 1.35) * (innerWidth < 700 ? .86 : 1), pop = a < .16 ? .5 + a / .16 * .75 : a < .28 ? 1.25 - (a - .16) / .12 * .25 : 1, y = y0 - clamp(wide * .30, 9.5, 27) * 2.5 - 12 * s - a * 5; c.save(); c.globalAlpha = clamp((2.1 - a) * 3, 0, 1); c.translate(x, y); c.scale(s * pop, s * pop); c.rotate(-.045); const fs = 17; c.font = `400 ${fs}px Forum,serif`; const w = c.measureText(f.s).width + 22, r = 21 + Math.min(5, f.d) * 1.5, x0 = -(w + r * 1.5) / 2;
  c.fillStyle = INK; c.fillRect(x0 - 2, -13, w + 14, 26); const g1 = c.createLinearGradient(0, -12, 0, 12); g1.addColorStop(0, '#f8ecd0'); g1.addColorStop(1, '#dcc599'); c.fillStyle = g1; c.fillRect(x0, -11, w + 10, 22); c.strokeStyle = 'rgba(122,88,42,.8)'; c.lineWidth = 1; c.strokeRect(x0 + 2.5, -8.5, w + 5, 17); c.fillStyle = '#3a2714'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.s, x0 + w / 2, 1);
  const cx = x0 + w + r * .72; for (const [k, col] of [[1.16, INK], [1, f.own ? '#b3261a' : '#e9a51f'], [.74, f.own ? '#e24a35' : '#ffd766']]) { c.beginPath(); for (let i = 0; i < 22; i++) { const q = i * Math.PI / 11 + f.r, R = r * k * (i & 1 ? .66 : 1 + ((i * 7) % 5) * .05); c.lineTo(cx + Math.cos(q) * R, Math.sin(q) * R); } c.closePath(); c.fillStyle = col; c.fill(); } word(c, '−' + f.d, cx, 1, 22 + Math.min(5, f.d), f.own ? '#fff3df' : '#5c1508');
  let X = x0 + 4; for (const [i, n, col] of [['heart', f.hp, '#a8261a'], ['drum', f.coh, '#8a6118']]) if (n > 0) { c.fillStyle = INK; round(c, X, 14, 35, 18, 5); c.fill(); c.fillStyle = col; round(c, X + 1.5, 15.5, 32, 15, 4); c.fill(); const p = picture[i]; if (p && p.complete) c.drawImage(p, X + 4, 16.5, 13, 13); word(c, '−' + n, X + 24, 23.5, 13.5, '#fff6e2'); X += 38; } c.restore(); }
"""+a,1)
r("floats = floats.filter(f => table.time - f.t < 1.5); for (const f of floats) {","floats = floats.filter(f => table.time - f.t < (f.hit ? 2.1 : 1.5)); for (const f of floats) { if (f.hit) { strike(c, f, wide); continue; }")
# hits
r("if (!v) return; pop(v.x, v.z, '−' + e.d, v.hp > e.hp ? '#ffb3a3' : '#f3e2ae'); table.hurt(e.u, e.hp, e.coh); if (e.hp > 0 && e.coh === 0 && v.hp > 0) pop(v.x, v.z, 'Wavering', '#f0c674');",
"if (!v) return; floats.push({ hit: 1, x: v.x, z: v.z, d: e.d, hp: v.hp - e.hp, coh: v.coh - e.coh, own: v.side === 0, s: why(e.u, v), r: Math.random() * 6, t: table.time + floats.filter(f => f.hit && Math.hypot(f.x - v.x, f.z - v.z) < 10 && table.time - f.t < .9).length * .45 }); const was = v.coh; v.lost = { t: table.time, hp: v.hp, coh: v.coh }; table.hurt(e.u, e.hp, e.coh); noise('hit', v, .9, e.d, Math.random() * .12); if (e.hp > 0 && e.coh === 0 && was > 0) { noise('waver', v, .8, 0, .35); setTimeout(() => { if (table.v.has(e.u)) pop(v.x, v.z, 'Wavering', '#f0c674'); }, 900); }")
r("stats[side(e.u)].lost++; if (v) pop(","stats[side(e.u)].lost++; if (v) noise('lost', v, 1); if (v) pop(")
r("pop(v.x, v.z, 'Stands firm', '#cfe0b8', 1);","noise('rally', v, .9); pop(v.x, v.z, 'Stands firm', '#cfe0b8', 1);")
r("const q = MAP.goals[e.i]; pop((","const q = MAP.goals[e.i]; noise('take', { x: (q.x + .5) * Q, z: (q.y + .5) * Q }, 1); pop((")
r("  function tell(e) {","""  // where the blow came from, in two words
  function why(id, v) { const l = blows.filter(b => b.t === id), b = l[l.length - 1]; if (!b) return 'Losses'; const a = V(b.u); if (b.e === 'melee') return 'Melee'; const f = a && v.form !== 'square' ? S.flank({ x: v.x, y: v.z, f: v.f, form: v.form }, a.x, a.z) : 0; return b.e === 'charge' ? ['Charged', 'Charged in the side', 'Charged from behind'][f] : ['Front hit', 'Side hit', 'Hit from behind'][f]; }
  function tell(e) {""")
r("  for (const [n, ev] of steps) { if (skip) return; if (!ev.length) continue;","  let blows = [];\n  for (const [n, ev] of steps) { if (skip) return; if (!ev.length) continue; blows = [];")
r("long = Math.max(long, k * d + .25);","long = Math.max(long, k * d + .25); if (k > 0) noise(v.t.horse ? 'hooves' : v.t.gun ? 'wheels' : 'steps', v, .75, k * d + .1);")
r("if (e.e === 'shot') { table.fire(","if (e.e === 'shot') { bang(e); table.fire(")
r("await wait(gun && !bunch.some(e => e.e === 'shot' && !e.gun) ? .55 : .85); bunch.filter(e => e.e !== 'shot').forEach(tell); await wait(.75); }","await wait(bunch.some(e => e.e === 'shot' && e.gun && S.typeOf(g.units[e.u]).has.lob) ? 1.2 : gun && !bunch.some(e => e.e === 'shot' && !e.gun) ? .55 : .85); bunch.filter(e => e.e !== 'shot').forEach(tell); await wait(1.15); }")
r("for (const e of bunch) { const v = V(e.u), t = V(e.t); if (!v) continue; v.act = { k: 'charge',","for (const e of bunch) { const v = V(e.u), t = V(e.t); if (!v) continue; blows.push(e); noise('cheer', v, .8, 1); noise(v.t.horse ? 'hooves' : 'steps', v, 1, .7); noise('steel', v, .8, .7, .45); if (t) shots.push({ a: [v.x, v.z], b: [t.x, t.z], side: v.side, t: table.time }); v.act = { k: 'charge',")
r("while (i < rest.length && rest[i].e === 'melee') { const e = rest[i++];","while (i < rest.length && rest[i].e === 'melee') { const e = rest[i++]; blows.push(e, { e: 'melee', u: e.t, t: e.u }); if (V(e.u)) noise('steel', V(e.u), .9, 1.2);")
r("table.kick = 2; pop((e.x + .5) * Q, (e.y + .5) * Q, 'Clash'","blows.push({ e: 'charge', u: e.u, t: e.t }, { e: 'charge', u: e.t, t: e.u }); if (V(e.u)) noise('steel', V(e.u), 1, .9); table.kick = 2; pop((e.x + .5) * Q, (e.y + .5) * Q, 'Clash'")
r("  function why(id, v)","""  function bang(e) { const v = V(e.u), t = V(e.t), T = S.typeOf(g.units[e.u]), to = t ? [t.x, t.z] : [(e.x + .5) * Q, (e.y + .5) * Q]; blows.push(e); if (!v) return; shots.push({ a: [v.x, v.z], b: to, side: v.side, high: T.has.lob, t: table.time + (e.gun ? .3 : .55) }); if (!e.gun) return noise('volley', v, .9, 0, .52); for (let i = 0; i < 3; i++) noise('cannon', v, .62, 0, .25 + i * .11); if (T.has.lob) noise(T.key === 'gbRock' ? 'rocket' : 'shell', v, .7, .62 + Math.hypot(to[0] - v.x, to[1] - v.z) / 900, .3); }
  function why(id, v)""")
r("// ---------- watching the turn ----------","""// ---------- sound: louder when the camera is near, left and right as on the screen ----------
const recent = {}; function noise(k, v, vol = 1, d, late = 0) { if (skip || !SOUND.level) return; const now = performance.now(), l = recent[k] = (recent[k] || []).filter(t => now - t < 350); if (l.length > 4) return; l.push(now); const [x] = table.screen(v.x, 0, v.z), near = table.whole ? clamp(1.25 - .5 * table.rig.d / table.whole.d, .7, 1.1) : 1; SOUND[k](x / innerWidth * 2 - 1, vol * near / Math.sqrt(1 + l.length * .35), d, late + l.length * .03); }
const speaker = () => { const b = $('#bSound'); b.innerHTML = SOUND.level ? ICON.loud : ICON.mute; b.setAttribute('aria-pressed', !!SOUND.level); b.setAttribute('aria-label', SOUND.level ? 'Turn the sound off' : 'Turn the sound on'); };
SOUND.set(store('sound') == null ? 2 : store('sound')); speaker(); $('#bSound').onclick = () => { SOUND.set(SOUND.level ? 0 : 2); store('sound', SOUND.level); speaker(); SOUND.tap(); $('#bSound').blur(); };

// ---------- watching the turn ----------""")
r("stats[g.units[e.u].side].hit += e.d; sheet(); lesson();","stats[g.units[e.u].side].hit += e.d; sheet(); lesson(); SOUND.roll(0, .8, .55);")
r("floats.length = 0; }","floats.length = shots.length = 0; }")
r("$('#bMenu').onclick = menu;","$('#bMenu').onclick = menu; tipOn($('#bSound'), 'Sound on or off');")
open('main.js','w').write(s)
open('style.css','a').write("""
#corner{display:flex;gap:6px}#corner[hidden]{display:none}#bSound{width:36px;padding:7px!important}#bSound svg{width:100%;height:100%;display:block}
.reg .hp{height:7px;bottom:8px}.reg .co{height:5px;bottom:2px}.reg .hp s{background:#7fd05a}.reg .hp s.mid{background:#f0a92e}.reg .hp s.low{background:#ee4a30}.reg .co s{background:#fff0b8}.reg .hp::after,.reg .co::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(100%/var(--n,6) - 1.5px),#120c06 calc(100%/var(--n,6) - 1.5px) calc(100%/var(--n,6)))}.reg .pic{inset:0 0 16px}.reg .do{bottom:18px}
.reg .hp,.reg .co{overflow:hidden}
@media(max-height:519px),(max-width:699px){#bSound{width:30px;height:30px!important;padding:5px!important}.reg .hp{height:5px;bottom:6px}.reg .co{height:4px;bottom:1px}.reg .pic{inset:0 0 11px}.reg .do{bottom:12px}}
@media(max-width:699px) and (min-height:520px){#top{right:100px}#corner button{height:34px}#bSound{height:34px!important}}
""")
s=open('main.js').read()
a="s[0].className = v.hp <= T.hp / 3 ? 'low' : '';"; assert s.count(a)==1
s=s.replace(a,"s[0].className = v.hp / T.hp <= .34 ? 'low' : v.hp / T.hp <= .67 ? 'mid' : ''; s[0].parentNode.style.setProperty('--n', T.hp); s[1].parentNode.style.setProperty('--n', T.coh);"); open('main.js','w').write(s)
