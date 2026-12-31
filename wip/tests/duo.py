import os
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:130]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('index.html',[('<div id="say" hidden></div>','<div id="say" hidden></div>\n<div id="duo" class="paper" hidden></div>')])
ed('main.js',[
(" if (u.back) note('Two regiments on one tile. Choose the tile and click it again to change who stands in front.', 4500);",""),
("{ if (!S.behind(g, t)) return choose(-1); S.trade(g, t); settleAt(x, y); P = S.clone(g); return choose(S.at(g, x, y).id); } if (putAt(u, x, y)) { P = S.clone(g); const n = g.units.find(q => mine(q) && !placed(q)); choose(n ? n.id : -1); } }",
"{ return S.behind(g, t) ? trade2() : choose(-1); } if (mine(t) && S.behind(g, t)) return choose(t.id); if (putAt(u, x, y)) { P = S.clone(g); const n = g.units.find(q => mine(q) && !placed(q)); choose(n ? n.id : u.back ? S.at(g, x, y).id : -1); } }\n"
"// line-up: a tile with two regiments shows both, and a button to change their places\n"
"const twoAt = () => { const u = mode === 'deploy' && !busy && !(drag && drag.far) ? g.units[sel] : null, a = u && mine(u) && placed(u) ? S.at(g, u.x, u.y) : null, b = a && S.behind(g, a); return b ? [a, b] : null; };\n"
"function trade2() { const l = twoAt(); if (!l) return; const [a] = l; S.trade(g, a); settleAt(a.x, a.y); P = S.clone(g); tip(''); choose(S.at(g, a.x, a.y).id); }\n"
"function duo() { const el = $('#duo'), l = twoAt(), key = l ? l.map(u => u.id).join() : ''; if (el.dataset.k !== key) { el.dataset.k = key; el.hidden = !l; if (l) { el.innerHTML = l.map((u, i) => `<figure><i style=\"background-image:url(${face(u.k)})\"></i><figcaption>${i ? 'Back' : 'Front'}</figcaption></figure>`).join(`<button aria-label=\"Swap front and back\">${ICON.swap}</button>`); el.querySelector('button').onclick = e => { e.stopPropagation(); trade2(); }; } }\n"
"  if (!l) return; const [x, y] = table.tileAt(l[0].x, l[0].y, 30), w = el.offsetWidth, h = el.offsetHeight; el.style.left = clamp(x - w / 2, 8, innerWidth - w - 8) + 'px'; el.style.top = Math.max(8, y - h - 22) + 'px'; }"),
("if (!g || mode === 'setup') return; const z =","duo(); if (!g || mode === 'setup') return; const z ="),
("else if (!putAt(u, ...t)) { choose(-1); return; } P = S.clone(g); return choose(-1); }","else if (!putAt(u, ...t)) { choose(-1); return; } P = S.clone(g); return choose(placed(u) && u.back ? S.at(g, u.x, u.y).id : -1); }"),
("return tip(t ? unitTip(t) +","return tip(t && twoAt() && twoAt().includes(t) ? '' : t ? unitTip(t) +"),
])
open('style.css','a').write("""#duo{position:fixed;z-index:12;display:flex;align-items:center;gap:9px;padding:9px 11px 6px}#duo[hidden]{display:none}#duo figure{margin:0;text-align:center}#duo figure i{display:block;width:46px;height:56px;background-size:cover;background-position:50% 18%;box-shadow:0 0 0 1px #5e4627}#duo figcaption{font:400 15px/1.3 Forum,serif;color:var(--ink)}#duo button{width:44px;height:44px;padding:10px;margin-bottom:18px;border-radius:50%;color:#fff5dd;background:radial-gradient(circle at 38% 28%,#5f8d49,#2f5225 72%)!important}#duo button svg{width:100%;height:100%}
""")
p='/tmp/claude-0/s/959194309783/scratchpad/gb/pair.js';s=open(p).read()
s=s.replace("await js(()=>GB.choose(-1));await clk(bx,by);await clk(bx,by);A=await u(a);B=await u(b);ok('click again","await js(()=>GB.paint());ok('pop-up shows after stacking',await p.locator('#duo').isVisible());await js(()=>GB.choose(-1));await js(()=>GB.paint());ok('and goes away',!(await p.locator('#duo').isVisible()));await clk(bx,by);await js(()=>GB.paint());await shot(1);await hit('#duo button');A=await u(a);B=await u(b);ok('pop-up swaps",1).replace(": the other one in front'","'",1)
open(p,'w').write(s)
