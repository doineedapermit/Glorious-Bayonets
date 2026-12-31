import os
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:130]); s=s.replace(a,b)
    open(p,'w').write(s)
# --- the hover card, shared between the two files
s=open('main.js').read()
import re
s=s.replace("clockText, tip, tipOn,","clockText, tip, HOLD, stay, later, calm, tipOn,",1).replace("clearTimeout(leaving); leaving = 0;","calm();").replace("inTip","HOLD.inside")
s=re.sub(r"\bheld\b(?= [=!]==)","HOLD.id",s); s=s.replace("at.id === held)","at.id === HOLD.id)")
s=re.sub(r"\bstay = |\bheld = null","",s)
open('main.js','w').write(s)
# --- figures on the tile
ed('art/table.js',[
("class Table {\n","""// The share of its tile a regiment gets, measured along its facing from the middle: all of it alone, half of it as one of two, and
// in a melee only its own side. l: places, k: how far the ranks close up, off: where the middle of the men stands
function share(t, form, n, back, two, foe) { const tight = two || foe, F = t.horse ? tight ? 'row' : form : foe && !t.gun ? 'line' : form, l = slots(t, F, t.horse && tight ? ceil(n * .62) : n), [z0, z1] = foe ? back ? [-38, -17] : two ? [-16, -2] : [-29, -2] : two ? back ? [-29, -1] : [1, 29] : [-29, 29], body = t.horse ? 12 : t.gun ? 0 : 3; let lo = 0, hi = 0; for (const [a] of l) { lo = min(lo, a); hi = max(hi, a); } if (t.gun) [lo, hi] = form === 'limb' ? [-24, tight ? 16 : 38] : [-18, 16];
  const k = t.gun ? 1 : clamp((z1 - z0 - body * 2) / (hi - lo || 1), .5, 1), half = k * (hi - lo) / 2 + body, c = half * 2 <= z1 - z0 ? foe && !back ? z1 - half : (z0 + z1) / 2 : !tight ? 0 : back || foe ? z0 + half : z1 - half; return { l, k, off: c - k * (hi + lo) / 2, zc: (z0 + z1) / 2, zh: (z1 - z0) / 2 }; }
class Table {
"""),
("if (t.horse) { if (form === 'ech')","if (t.horse) { if (form === 'row') grid(n || 1, 0, min(7.2, 54 / max(1, n - 1)), 0); else if (form === 'ech')"),
("spot(v) { const [fx, fz] = ahead(v.f); let x = (v.X + .5) * Q, z = (v.Y + .5) * Q; if (v.back) { const d = v.foe ? 34 : 24; x -= fx * d; z -= fz * d; } else if (v.pair) { x += fx * 9; z += fz * 9; } if (v.foe && !v.back) { x -= fx * 15; z -= fz * 15; } return [x, z]; }",
"""two(v) { for (const o of this.v.values()) if (o !== v && o.side === v.side && o.X === v.X && o.Y === v.Y) return true; return false; }
  spot(v) { v.two = this.two(v); v.key = `${v.two}${!!v.foe}${!!v.back}${v.form}`; const [fx, fz] = ahead(v.f), q = share(v.t, v.form, v.men.length || this.count(v), v.back, v.two, v.foe); v.off = q.off; v.zc = q.zc; v.zh = q.zh; return [(v.X + .5) * Q + fx * q.off, (v.Y + .5) * Q + fz * q.off]; }
  // the ground it stands on: middle, and half its depth
  plot(v) { const d = v.zc - v.off; return [v.x + cos(v.yaw) * d, v.z + sin(v.yaw) * d, v.zh]; }"""),
("lay(v, now) { const l = slots(v.t, v.form, v.men.length), c = cos(v.yaw), s = sin(v.yaw), k = v.back ? .8 : 1; v.men.forEach((m, i) => { const [a, b, side] = l[i] || [0, 0], A = a * k, B = b * (v.back ? .9 : 1);",
 "lay(v, now) { const { l, k } = share(v.t, v.form, v.men.length, v.back, v.two, v.foe), c = cos(v.yaw), s = sin(v.yaw); v.men.forEach((m, i) => { const [a, b, side] = l[i] || l[i % (l.length || 1)] || [0, 0], A = a * k, B = b; m.hide = i >= l.length;"),
("v.foe = true; [v.x, v.z] = this.spot(v); this.lay(v, true); } } }","v.foe = true; } } for (const v of this.v.values()) { [v.x, v.z] = this.spot(v); this.lay(v, true); } }"),
("for (const v of this.v.values()) { let on = false; if (v.path)","for (const v of this.v.values()) { let on = false; if (!v.path && v.key !== `${this.two(v)}${!!v.foe}${!!v.back}${v.form}`) this.settle(v.id); if (v.path)"),
("const one = (v, m, dead) => { const t = v.t, y = foot(m.x, m.z), who = v.side === 0 ? 2 : 1; if (dead)","const one = (v, m, dead) => { const t = v.t, y = foot(m.x, m.z), who = v.id === this.glow && !dead ? 4 : v.side === 0 ? 2 : 1; if (m.hide && !dead) return; if (dead)"),
("who = v.side === 0 ? 2 : 1, mv =","who = v.id === this.glow ? 4 : v.side === 0 ? 2 : 1, mv ="),
("at('limb' + n, CLIP.still.o, -4, 0, v.yaw); for","at('limb' + n, CLIP.still.o, -4, 0, v.yaw); if (!v.two && !v.foe) for"),
("[fx, fz] = ahead(q.f), b = q.back ? 24 : 0, X0 = (q.x + .5) * Q - fx * b, Z0 = (q.y + .5) * Q - fz * b,","[fx, fz] = ahead(q.f), two = !!q.back || this.ghosts.some(o => o !== q && o.back && o.x === q.x && o.y === q.y), sh = share(t, q.form, n, q.back, two, false), X0 = (q.x + .5) * Q + fx * sh.off, Z0 = (q.y + .5) * Q + fz * sh.off,"),
("slots(t, q.form, n).forEach(([u, w, side], i) => { const k = q.back ? .8 : 1, x = X0 + (u * c - w * s) * k, z = Z0 + (u * s + w * c) * k,","sh.l.forEach(([u0, w, side], i) => { const u = u0 * sh.k, x = X0 + u * c - w * s, z = Z0 + u * s + w * c,"),
("'limb' + t.n, x + c * 10, z + s * 10); for","'limb' + t.n, x + c * 10, z + s * 10); if (!two) for"),
])
s=open('art/shade.js').read(); a="*(.35+a*2.)*(1.+on*1.2);}"; assert s.count(a)==1
s=s.replace(a,"*(.35+a*2.)*(1.+on*1.2);if(who>3.5)c+=vec3(1.,.66,.18)*(.10+rim*.75+max(N.y,0.)*.10)*(uSunC.g*.2+.35)*live;}"); open('art/shade.js','w').write(s)
# --- marks
s=open('main.js').read()
def r1(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:130]); s=s.replace(a,b)
r1("for (const v of table.v.values()) if (!v.back) { const [x, z] = [v.x, v.z], yaw = v.yaw, c = v.side ? RED : BLUE, long = v.form === 'col' || v.form === 'march'; D.add(1, x, z, v.t.gun ? 27 : long ? 26 : 23, long ? 17 : 29, c, .34, yaw); if (","table.glow = mode === 'plan' || mode === 'deploy' ? sel : -1;\n  for (const v of table.v.values()) { const [x, z, deep] = table.plot(v), yaw = v.yaw, c = v.side ? RED : BLUE, long = v.form === 'col' || v.form === 'march'; D.add(1, x, z, Math.min(deep, v.t.gun ? 28 : long ? 28 : 24) - (v.two ? 1 : 0), long && !v.foe ? 18 : 30, c, .34, yaw); if (v.id === table.glow && v.two) D.add(0, x, z, deep, 30.5, GOLD, 1, yaw, .5); if (v.back) continue; if (")
r1("D.add(2, x + Math.cos(yaw) * 32, z + Math.sin(yaw) * 32, 4.5, 8,","D.add(2, x + Math.cos(yaw) * (v.zh - v.zc + 2 * v.zc + 4 - v.zc), z + Math.sin(yaw) * (v.zh + 4), 4.5, 8,")
s=s.replace("(v.zh - v.zc + 2 * v.zc + 4 - v.zc)","(v.zh + 4)")
r1("if (sel >= 0 && placed(g.units[sel])) tile(g.units[sel].x, g.units[sel].y, GOLD, .9);","if (sel >= 0 && placed(g.units[sel])) tile(g.units[sel].x, g.units[sel].y, GOLD, S.behind(g, g.units[sel]) ? .4 : .9);")
r1("tile(q.x, q.y, GOLD, .7); tile(u.x, u.y, GOLD, .95); }","tile(q.x, q.y, GOLD, .7); tile(u.x, u.y, GOLD, S.behind(P, u) ? .4 : .95); }")
# --- line-up pop-up
a=s.index("// line-up: a tile with two regiments shows both"); b=s.index("function placeRest()")
b2=s.index("\n",s.index("function duo()")); b3=s.index("\n",b2+1)
s=s[:a]+"""// line-up: a small card over the chosen regiment. Its formation, and with two on the tile who stands in front
const chosenOne = () => { const u = mode === 'deploy' && !busy && !(drag && drag.far) ? g.units[sel] : null; return u && mine(u) && placed(u) ? u : null; };
const twoAt = () => { const u = chosenOne(), a = u && S.at(g, u.x, u.y), b = a && S.behind(g, a); return b ? [a, b] : null; };
function trade2() { const l = twoAt(); if (!l) return; const [a] = l; S.trade(g, a); settleAt(a.x, a.y); P = S.clone(g); tip(''); choose(S.at(g, a.x, a.y).id); }
function dress(f) { const u = chosenOne(); if (!u || !S.formsOf(S.typeOf(u)).includes(f)) return; u.form = f; table.settle(u.id, { form: f }); P = S.clone(g); tip(''); fresh(); }
function duo() { const el = $('#duo'), u = chosenOne(), l = twoAt(), key = u ? [u.id, u.form, l ? l.map(q => q.id) : ''].join() : ''; if (el.dataset.k !== key) { el.dataset.k = key; el.hidden = !u; if (u) { const T = S.typeOf(u), F = S.formsOf(T);
      el.innerHTML = (l ? `<div class="pairs">${l.map((q, i) => `<figure data-id="${q.id}" class="${q === u ? 'on' : ''}"><i style="background-image:url(${face(q.k)})"></i><figcaption>${i ? 'Back' : 'Front'}</figcaption></figure>`).join(`<button class="turn" aria-label="Swap front and back">${ICON.swap}</button>`)}</div>` : '') + (F.length > 1 ? `<div class="shapes">${F.map(f => `<button data-f="${f}" class="${f === u.form ? 'on' : ''}" aria-label="${FORMS[f].name}"><i style="background-image:url(pictures/form-${T.n}-${f}.webp)"></i><span>${FORMS[f].name}</span></button>`).join('')}</div>` : ''); el.hidden = !el.innerHTML;
      if (l) { const b = el.querySelector('.turn'); b.onclick = trade2; tipOn(b, 'Swap front and back', 'up'); el.querySelectorAll('figure').forEach(q => { q.onclick = () => choose(+q.dataset.id); }); } el.querySelectorAll('.shapes button').forEach(b => { b.onclick = () => dress(b.dataset.f); tipOn(b, `<h4>${FORMS[b.dataset.f].name}</h4>${FORMS[b.dataset.f].tip}`, 'up'); }); } }
  if (!u || el.hidden) return; const [x, y] = table.tileAt(u.x, u.y, 30), w = el.offsetWidth, h = el.offsetHeight; el.style.left = clamp(x - w / 2, 8, innerWidth - w - 8) + 'px'; el.style.top = Math.max(8, y - h - 24) + 'px'; }"""+s[b3:]
r1("return tip(t && twoAt() && twoAt().includes(t) ? '' : t ?","return tip(t && t === S.at(g, (chosenOne() || {}).x, (chosenOne() || {}).y) ? '' : t ?")
open('main.js','w').write(s)
s=open('style.css').read(); i=s.index("#duo{position:fixed"); s=s[:i]+"""#duo{position:fixed;z-index:12;display:grid;justify-items:center;gap:8px;padding:9px 11px 7px;max-width:calc(100vw - 16px)}#duo[hidden]{display:none}#duo .pairs{display:flex;align-items:center;gap:10px}#duo figure{margin:0;text-align:center;cursor:pointer}#duo figure i{display:block;width:46px;height:54px;background-size:cover;background-position:50% 18%;box-shadow:0 0 0 1px #5e4627;opacity:.75}#duo figure.on i{opacity:1;box-shadow:0 0 0 1px #5e4627,0 0 0 3px #e8bd5b}#duo figcaption{font:400 15px/1.35 Forum,serif;color:var(--ink);margin-top:2px}#duo .turn{width:44px;height:44px;padding:10px;margin-bottom:20px;border-radius:50%;color:#fff5dd;background:radial-gradient(circle at 38% 28%,#5f8d49,#2f5225 72%)!important}#duo .turn svg{width:100%;height:100%}
#duo .shapes{display:flex;gap:5px}#duo .shapes button{width:66px;height:auto;padding:3px 2px 2px;display:grid;justify-items:center;gap:1px}#duo .shapes i{width:56px;height:36px;background-size:cover;background-position:50%}#duo .shapes span{font:400 13px/1.05 'Alegreya Sans',sans-serif;min-height:27px;display:grid;place-items:center;white-space:normal}#duo .shapes .on{box-shadow:0 0 0 2px #b9862c;background:#fff3cf}
@media(max-width:699px),(max-height:519px){#duo{padding:7px 8px 5px;gap:5px}#duo .shapes button{width:60px}#duo .shapes i{width:50px;height:30px}#duo figure i{width:38px;height:42px}}
"""; open('style.css','w').write(s)

ed('duel.js',[("u => [u.id, u.x, u.y]);","u => [u.id, u.x, u.y, u.form]);"),("const [i, x, y] = q, u = g.units[i];","const [i, x, y, form] = q, u = g.units[i];"),("|| !S.mayEnter(g, u, x, y)) return false; ids.add(i)","|| !S.mayEnter(g, u, x, y) || form != null && !S.formsOf(S.typeOf(u)).includes(form)) return false; ids.add(i)"),("for (const [i, x, y] of l) S.drop(g, g.units[i], x, y);","for (const [i, x, y, form] of l) { S.drop(g, g.units[i], x, y); if (form) g.units[i].form = form; }")])
