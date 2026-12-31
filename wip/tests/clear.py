import os
os.chdir('/home/user/glorious-bayonets')
s=open('main.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
def cut(a,b,new):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
# --- marks on the ground
r("D.add(1, x, z, Math.min(deep, v.t.gun ? 28 : long ? 28 : 24) - (v.two ? 1 : 0), long && !v.foe ? 18 : 30, c, .34, yaw);","const A = seen(v); if (A < .02) continue; D.add(1, x, z, Math.min(deep, v.t.gun ? 28 : long ? 28 : 24) - (v.two ? 1 : 0), long && !v.foe ? 18 : 30, c, .24 * A, yaw);")
r("8, 14, v.side ? FOE : OWN, 1, yaw, 1); }","10, 17, v.side ? FOE : OWN, A, yaw, 1); }")
# --- arrows
cut("function arrows(c) { if (mode === 'battle')","if (mode !== 'plan') return; const u = P.units[sel], end","function arrows(c) { ")
r("const a = sel < 0 || o.us.includes(sel) ? .96 : .6;","const a = o.us.includes(sel) ? .96 : sel < 0 ? .7 : .3;")
# --- tags instead of badges
cut("// n parts of a ring, the first k","function plates() {",'''// in a battle only the regiments that act right now carry a tag and a mark on the ground, so the fight itself can be seen
const seen = v => mode !== 'battle' ? 1 : v.lit ? clamp((table.time - v.litT) * 5, 0, 1) : clamp(1 - (table.time - (v.litT || 0)) * 2.5, 0, 1);
function light(roles) { for (const v of table.v.values()) { const on = roles.has(v.id); v.role = roles.get(v.id); if (on !== !!v.lit) { v.lit = on; v.litT = table.time; } } }
// the bars of a tag: n parts, k of them full. What was just lost burns white for a moment
function bar(c, x, y, w, h, n, k, col, lost, glow) { const g_ = n > 1 ? Math.min(1.4, w / n * .22) : 0, a = (w + g_) / n; for (let i = 0; i < n; i++) { c.fillStyle = i < k ? col : '#4a3d2e'; c.fillRect(x + i * a, y, a - g_, h); if (i >= k && i < lost) { c.globalAlpha *= glow; c.fillStyle = '#fff'; c.fillRect(x + i * a, y - 1, a - g_, h + 2); c.globalAlpha /= glow || 1; } } }
// one tag: what it is, health above, morale below. w wide, its lower edge at y
const tagH = w => clamp(w * .36, 11, 20);
function tag(c, v, x, y, w, on) { const h = tagH(w), X = x - w / 2, Y = y - h, part = v.hp / v.t.hp, hp = part <= .34 ? '#ee4a30' : part <= .67 ? '#f0a92e' : '#7fd05a', L = v.lost && table.time - v.lost.t < 1.1 ? v.lost : null, glow = L ? Math.max(.01, 1 - (table.time - L.t) / 1.1) : .01, beat = .5 + .5 * Math.sin(table.time * 6), waver = v.coh === 0 && v.hp > 0;
  c.fillStyle = on ? '#ffdc85' : v.role === 'hit' ? '#fff' : 'rgba(18,12,7,.92)'; round(c, X - 1.6, Y - 1.6, w + 3.2, h + 3.2, 4); c.fill(); if (on || v.role === 'hit') { c.fillStyle = 'rgba(18,12,7,.92)'; round(c, X, Y, w, h, 3); c.fill(); }
  c.fillStyle = v.side ? '#a5301f' : '#2f5fa8'; round(c, X, Y, h * 1.12, h, 3); c.fill(); const p = picture[symOf(v.t)], k = h * .46; if (p && p.complete) c.drawImage(p, X + h * .56 - k, Y + h / 2 - k, k * 2, k * 2);
  const x0 = X + h * 1.12 + 2.5, bw = w - h * 1.12 - 5; bar(c, x0, Y + h * .2, bw, h * .32, v.t.hp, v.hp, hp, L ? L.hp : 0, glow); bar(c, x0, Y + h * .62, bw, h * .18, v.t.coh, v.coh, '#fff0b8', L ? L.coh : 0, glow); if (waver) { c.fillStyle = `rgba(255,150,50,${.35 + beat * .5})`; c.fillRect(x0, Y + h * .62, bw, h * .18); } }
let shots = []; // who shot at whom lately
const menOf = (t, hp) => Math.round(t.men * Math.max(0, hp) / t.hp / (t.gun ? 1 : 10)) * (t.gun ? 1 : 10);
// what a hit cost, over the tag of the regiment: men first, then morale, and where it came from if that made it worse
function strike(c, f, wide) { const a = table.time - f.t; if (a < 0) return; const v = table.v.get(f.id) || f.v, w = clamp(wide * .66, 27, 62), [x, y0] = v.top && table.v.has(f.id) ? v.top : table.screen(f.x, table.land.foot(f.x, f.z) + 40, f.z), s = clamp(wide / 80, .8, 1.25), l = []; if (f.men) l.push([`−${f.men} ${v.t.gun ? f.men > 1 ? 'guns' : 'gun' : 'men'}`, 25, f.own ? '#ffb09c' : '#fff1cf', 'Forum', 400]); if (f.coh > 0) l.push([`−${f.coh} morale`, f.men ? 15 : 21, '#f3d489', 'Alegreya Sans', 700]); if (f.s) l.push([f.s, 15, '#fff', 'Alegreya', 'italic 500']);
  c.save(); c.globalAlpha = clamp(a * 7, 0, 1) * clamp((2.3 - a) * 3, 0, 1); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; let y = y0 - 8 - a * 6; for (const [t, z, col, font, wt] of l.reverse()) { c.font = `${wt} ${Math.round(z * s)}px "${font}",serif`; c.lineWidth = 4; c.strokeStyle = 'rgba(16,10,5,.85)'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); y -= z * s * 1.02; } c.restore(); }
''')
# plates: replace the badge block
a="  // one badge over every regiment, yours and theirs"; b="  if (aims && sub && sub.k === 'move' && S.canMan(u0)"
cut(a,b,'''  // one small tag behind every regiment. Those on the same tile share one stack, north on top, and a melee gets crossed swords
  const mid_ = table.screen(W * Q / 2, 0, H * Q / 2), wide = Math.abs(table.screen(W * Q / 2 + Q, 0, H * Q / 2)[0] - mid_[0]), w = clamp(wide * .66, 27, 62), h = tagH(w), piles = new Map();
  for (const v of table.v.values()) { const A = seen(v); if (A < .02) continue; const k = v.X + ',' + v.Y + (v.path && v.path.d > .5 ? ',' + v.id : ''); (piles.get(k) || piles.set(k, []).get(k)).push({ v, A }); }
  for (const l of [...piles.values()].sort((a, b) => a[0].v.z - b[0].v.z)) { l.sort((a, b) => b.v.z - a.v.z); const n = l.length, X = l.reduce((q, e) => q + e.v.x, 0) / n, N = l[n - 1].v, Z = N.z - 9, [x, y0] = table.screen(X, table.land.foot(X, Z) + (l.some(e => e.v.t.horse) ? 30 : 20), Z), fray = l.some(e => e.v.side) && l.some(e => !e.v.side); let y = y0;
    if (fray) { c.globalAlpha = l[0].A; mark_(c, x - w / 2 - h * .75, y0 - n * (h + 2) / 2 + 1, h * .68, '#6b1d12', 'heavy', '#f1e0b4'); c.globalAlpha = 1; }
    for (const { v, A } of l) { const sh = v.shake && table.time - v.shake < .4 ? Math.sin((table.time - v.shake) * 60) * (1 - (table.time - v.shake) / .4) * 3 : 0, q = (mode === 'plan' ? P : g).units[v.id]; c.globalAlpha = A; tag(c, v, x + sh, y, w, v.id === sel || extra.has(v.id)); const R = h * .4, top = y - h; y = top - 3; for (const e of l) e.v.top = [x, y];
      const lead = (mode === 'plan' && v.side === 0 ? P.gen[0] : gens[v.side]) === v.id; if (lead) mark_(c, x - w / 2, top, R * 1.05, v.side ? '#7c2016' : '#23426f', 'star', '#f4cf6b');
      if (mode !== 'battle' && q && q.tire >= S.TIRED) mark_(c, x + w / 2 - R * 2, top, R * .9, '#a86a14', 'tired', 'rgba(255,236,190,.75)');
      if (mode === 'plan' && v.side === 0) { let n = 0; for (const f of [1, 0]) for (const k of [0, 1]) if (status(v.id, f, k).s === 'set') { c.beginPath(); c.arc(x + w / 2 + R * .75, y + 3 + h - R * .55 - n++ * R * 1.25, R * .5, 0, 7); c.fillStyle = f ? '#ee6a4c' : '#8fd06a'; c.strokeStyle = 'rgba(18,12,7,.9)'; c.lineWidth = 2.4; c.stroke(); c.fill(); }
        if (!full && idle(P.units[v.id])) { seal(c, x + w / 2 + 1, top + 1, R * .95, '#ffcf4a', INK); word(c, '!', x + w / 2 + 1, top + 1.5, Math.round(R * 1.7), '#4a2408'); } } c.globalAlpha = 1; } }
''')
r("table.time - f.t < (f.hit ? 2.1 : 1.5)","table.time - f.t < (f.hit ? 2.3 : 1.5)")
# --- watching
cut("  const V = id => table.v.get(id), look = ev =>","  let blows = [];",'''  const V = id => table.v.get(id), side = id => g.units[id].side;
  // the camera goes to what happens: near for a fight, wider for a march
  const look = (ev, near) => { if (follow === 2) return; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const see = (x, z) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }; for (const e of ev) { const v = V(e.u), t = V(e.t); if (v) see(v.x, v.z); if (t) see(t.x, t.z); if (e.p) for (const q of e.p) see((q[0] + .5) * Q, (q[1] + .5) * Q); if (e.e === 'shot') see((e.x + .5) * Q, (e.y + .5) * Q); } if (x1 < x0) return; const w = table.whole, m = near ? 150 : 250, d = clamp(Math.max((x1 - x0 + m * 1.25) / (W * Q), (z1 - z0 + m) / (H * Q)), near ? 330 / w.d : .55, 1) * w.d, k = (w.d - d) / w.d; Object.assign(table.goal, { d, x: w.x + ((x0 + x1) / 2 - w.x) * Math.min(1, k * 2.4), z: w.z + ((z0 + z1) / 2 - 6 - w.z) * Math.min(1, k * 2.4) }); };
  // one fight after the other: blows close together, or against the same regiment, belong to one picture. What follows from a blow stays with it
  const fights = l => { const G = [], hot = e => ['shot', 'charge', 'melee'].includes(e.e); for (const e of l) if (hot(e)) { const a = V(e.u), b = V(e.t), p = [a && [a.x, a.z], b && [b.x, b.z], e.x != null && [(e.x + .5) * Q, (e.y + .5) * Q]].filter(Boolean); G.push({ ev: [e], rest: [], ids: new Set([e.u, e.t]), p }); }
    const apart = (a, b) => [...a.ids].some(i => i != null && b.ids.has(i)) ? 0 : Math.min(...a.p.flatMap(p => b.p.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])))); while (G.length > 1) { let m = [1e9]; G.forEach((a, i) => G.forEach((b, j) => { if (j > i) { const d = apart(a, b); if (d < m[0]) m = [d, i, j]; } })); if (m[0] > Q * 1.8 && G.length <= 4) break; const [, i, j] = m, b = G.splice(j, 1)[0]; G[i].ev.push(...b.ev); G[i].p.push(...b.p); for (const k of b.ids) G[i].ids.add(k); }
    let cur = G[0]; for (const e of l) if (hot(e)) cur = G.find(q => q.ev.includes(e)); else { cur = G.find(q => q.ids.has(e.u)) || cur; cur.rest.push(e); } return G; };
  const cast = q => { const m = new Map(), l = [...table.v.values()]; for (const e of q.ev) { m.set(e.u, m.get(e.u) || 'act'); if (e.t != null) m.set(e.t, 'hit'); } for (const e of q.ev) if (e.e !== 'shot') for (const v of l) { const t = V(e.t); if (t && v.X === t.X && v.Y === t.Y && !m.has(v.id)) m.set(v.id, 'near'); } light(m); look(q.ev, true); };
''')
r("sheet();\n    acts = ev.flatMap(","sheet();\n    0 && ev.flatMap(")
i=s.index("    0 && ev.flatMap("); j=s.index("tray();\n",i); s=s[:i]+"    "+s[j:]
r("look(ev); const motion = ev.filter(e => ['move', 'form', 'swap', 'hold'].includes(e.e));","const motion = ev.filter(e => ['move', 'form', 'swap', 'hold'].includes(e.e)); if (motion.length) { light(new Map(motion.map(e => [e.u, 'act']))); look(motion); }")
i=s.index("      if (kind === 'shot') { while"); j=s.index("      else if (kind === 'clash')",i)
s=s[:i]+'''      if (kind === 'shot') { while (i < rest.length && !['charge', 'melee', 'clash', 'retreat'].includes(rest[i].e)) bunch.push(rest[i++]);
        for (const q of fights(bunch)) { if (skip) return; cast(q); await wait(.55); let slow = .85; for (const e of q.ev) { bang(e); table.fire(e.u, (e.x + .5) * Q, (e.y + .5) * Q, e.gun); if (e.gun && S.typeOf(g.units[e.u]).has.lob) slow = 1.25; } await wait(slow); q.rest.forEach(tell); await wait(1.45); } }
      else if (kind === 'charge') { while (i < rest.length && !['shot', 'melee', 'clash'].includes(rest[i].e)) bunch.push(rest[i++]);
        for (const q of fights(bunch)) { if (skip) return; cast(q); await wait(.55); for (const e of q.ev) { const v = V(e.u), t = V(e.t); if (!v) continue; blows.push(e); noise('cheer', v, .8, 1); noise(v.t.horse ? 'hooves' : 'steps', v, 1, 1); noise('steel', v, .8, .7, .7); if (t) shots.push({ t: table.time }); v.act = { k: 'charge', t: table.time, u: table.time + 1.3 }; v.foe = true; table.settle(e.u, { X: e.p[1][0], Y: e.p[1][1], back: !!e.back }); if (t && e.eng && !e.back && !t.foe) { t.foe = true; t.f = e.f == null ? t.f : e.f; table.settle(e.t); } v.path.d = v.t.horse ? .7 : .8; v.path.keep = 1; if (t) t.foe = true; }
          await wait(.72); table.kick = 2.5; for (const e of q.ev) if (V(e.t)) table.crash(e.t); q.rest.forEach(tell); await wait(1.4); } }
      else if (kind === 'melee') { while (i < rest.length && !['shot', 'charge', 'clash'].includes(rest[i].e)) bunch.push(rest[i++]);
        for (const q of fights(bunch)) { if (skip) return; cast(q); for (const e of q.ev) { blows.push(e, { e: 'melee', u: e.t, t: e.u }); if (V(e.u)) noise('steel', V(e.u), .9, 1.6); for (const k of [e.u, e.t]) { const v = V(k); if (v && !v.foe) { v.foe = true; table.settle(k); } } } await wait(1.5); q.rest.filter(e => e.e !== 'retreat').forEach(tell); await wait(1.35); const off = q.rest.filter(e => e.e === 'retreat'); off.forEach(tell); if (off.length) await wait(.6); } }
'''+s[j:]
r("{ const e = rest[i++]; for (const q of [e.u, e.t]) { const v = V(q); if (v) { v.act = { k: 'charge'","{ const e = rest[i++]; cast({ ev: [e] }); await wait(.5); for (const q of [e.u, e.t]) { const v = V(q); if (v) { v.act = { k: 'charge'")
r("if (n === -3) await wait(.5); }\n","if (n === -3) { light(new Map(ev.map(e => [e.u, 'act']))); await wait(.7); } }\n")
r("if (!b) return 'Losses'; const a = V(b.u); if (b.e === 'melee') return 'Melee';","if (!b || b.e === 'melee') return ''; const a = V(b.u);")
r("return b.e === 'charge' ? ['Charged', 'Charged in the side', 'Charged from behind'][f] : ['Front hit', 'Side hit', 'Hit from behind'][f]; }","return ['', 'in the side', 'from behind'][f]; }")
r("shots.push({ a: [v.x, v.z], b: to, side: v.side, high: T.has.lob, t: table.time + (e.gun ? .3 : .55) });","shots.push({ t: table.time + .3 });")
r("floats.push({ hit: 1, x: v.x, z: v.z, d: e.d,","floats.push({ hit: 1, id: e.u, v, x: v.x, z: v.z, men: menOf(v.t, v.hp) - menOf(v.t, e.hp),")
r(" r: Math.random() * 6, t: table.time + floats"," t: table.time + floats")
r("< 10 && table.time - f.t < .9).length * .45 });","< 10 && table.time - f.t < .9).length * .9 });")
r("choose(-1); mode = 'battle'; step = -1;","choose(-1); mode = 'battle'; $('#ui').classList.add('watch'); light(new Map()); step = -1;")
r("$('#bSkip').hidden = true; $('#acts').hidden = false;\n","$('#bSkip').hidden = true; $('#acts').hidden = false; $('#ui').classList.remove('watch');\n")
r("window.GB_PEEK = () => ({","window.GB_PEEK = () => ({ fray: [...table.v.values()].filter(v => v.lit && v.foe).length,")
r("shots.filter(b => table.time - b.t > .2 && table.time - b.t < .9)","(shots = shots.filter(b => table.time - b.t < 1.2)).filter(b => table.time - b.t > .2 && table.time - b.t < .9)")
open('main.js','w').write(s)

s=open('art/table.js').read()
# men in a melee: the first rank fights hand to hand, the others press on behind it
r("m.hide = i >= l.length; m.tx","m.hide = i >= l.length; m.lat = b || 0; m.front = a > l[0][0] - 4 || v.t.horse; ")if False else None
r("A = a * k, B = b; m.hide = i >= l.length;","fray = v.foe && !v.back && !v.t.gun, first = a > top_ - 4, A = a * k + (fray ? sin(this.time * .8 + v.X) * 1.2 * (v.side ? -1 : 1) + (first ? 2 + sin(this.time * (1.1 + m.p) + m.p * 40) * 3.2 : 0) : 0), B = b + (fray && first ? sin(m.p * 90) * 1.6 : 0); m.lat = b; m.front = first; m.hide = i >= l.length;")
r("s = sin(v.yaw); v.men.forEach((m, i) => {","s = sin(v.yaw), top_ = max(...l.map(q => q[0])); v.men.forEach((m, i) => {")
r("else if (v.foe && !v.back) bone = this.frame('melee', now + off);","else if (v.foe && !v.back) bone = this.frame(m.front ? 'melee' : 'ready', now + off);")
# a volley runs along the line, and balls can be seen flying
r("const dl = .52 + R() * .34;","const dl = v.form === 'open' ? .5 + R() * .5 : .5 + clamp((m.lat + 28) / 56) * .38 + R() * .07;")
r("this.puffs.add(gx, y, gz, c * 30, 2, q * 30, .1, .9, 3, '#fff', 1, { heat: 1.2, drag: 6 });","this.puffs.add(gx, y, gz, c * 34, 2, q * 34, .13, 1.4, 4.6, '#fff', 1, { heat: 1.7, drag: 6 }); if (R() < .6) { const D = hyp(x - gx, z - gz), tx = x + (R() - .5) * 40, tz = z + (R() - .5) * 26; this.streaks.shot([gx, y, gz], [tx, this.land.foot(tx, tz) + 7, tz], D / 700, 26, .42, '#ffe3ab', .8); }")
r("t: this.time + R() * .25, k: R() * 4 | 0","t: this.time + R() * .55, k: R() * 4 | 0")
r("  after(s, fn) {","""  // two bodies of men run into each other: dust, sparks and a shock through the ranks
  crash(id) { const v = this.v.get(id); if (!v) return; const c = cos(v.yaw), s = sin(v.yaw); for (let i = 0; i < 12; i++) { const w = (R() - .5) * 54, x = v.x + c * v.zh - s * w, z = v.z + s * v.zh + c * w, y = this.land.foot(x, z); this.puffs.add(x, y + 3, z, (R() - .5) * 26, 5 + R() * 6, (R() - .5) * 26, 1.3 + R(), 4, 15 + R() * 6, '#b9a67e', .34, { drag: 2.2, up: .8, in: .06 }); if (i % 2) this.streaks.spark(x, y + 12, z, (R() - .5) * 60, 24 + R() * 30, (R() - .5) * 60, .3, .35, '#fff0c0'); } }
  after(s, fn) {""")
r("      const top = v.t.horse ? 170 : 105;","      if (v.foe && !v.back && !v.t.gun && R() < dt * 3) { const c = cos(v.yaw), s = sin(v.yaw), w = (R() - .5) * 50, x = v.x + c * (v.zh + 1) - s * w, z = v.z + s * (v.zh + 1) + c * w, y = this.land.foot(x, z); if (R() < .5) this.puffs.add(x, y + 2, z, (R() - .5) * 10, 2, (R() - .5) * 10, 1.6, 4, 12, '#b9a67e', .2, { drag: 2, up: .6, in: .1 }); else this.streaks.spark(x, y + 11, z, (R() - .5) * 40, 16 + R() * 20, (R() - .5) * 40, .22, .3, '#fff0c0'); }\n      const top = v.t.horse ? 170 : 105;")
# the fallen lie longer where the device can carry it
r("fade = clamp((s - 22) / 5)","fade = clamp((s - this.lie) / 5)"); r("now - d.t < 27","now - d.t < this.lie + 5"); r("clamp((now - d.t - 22) / 5)","clamp((now - d.t - this.lie) / 5)")
r("(this.level === 'low' ? 260 : 620)","(this.level === 'low' ? 200 : 420)")
r("this.level = level;","this.level = level; this.lie = level === 'low' ? 22 : 80;")
open('art/table.js','w').write(s)
s=open('style.css').read()
s+='''
/* watching a turn: nothing but the field, the score and Skip */
.watch #foot{background:none;border-color:transparent;box-shadow:none;pointer-events:none}.watch #tray,.watch #need{visibility:hidden}.watch #bSkip{pointer-events:auto}
'''
open('style.css','w').write(s)
