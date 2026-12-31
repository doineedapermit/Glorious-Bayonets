import os
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:130]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('desk.js',[
("const tip = (html, x, y, above) => { const t = $('#tip'); t.hidden = !html;","""// A card of a regiment stays open while the pointer moves onto it, so its symbols can be read. held: which regiment, or null
let held = null, leaving = 0, inTip = false;
const keep = id => { held = id; $('#tip').classList.add('keep'); };
// the pointer has left: wait a moment, it may be on its way to the card
const later = (then, ms = 260) => { if (leaving) return; leaving = setTimeout(() => { leaving = 0; if (!inTip) then(); }, ms); };
const tip = (html, x, y, above) => { const t = $('#tip'); clearTimeout(leaving); leaving = 0; held = null; inTip = false; $('#say').hidden = true; t.classList.remove('keep'); t.hidden = !html;"""),
("return `<span class=\"seal ${bad ? 'bad' : ''}\">","return `<span class=\"seal ${bad ? 'bad' : ''}\" data-say=\"<b>${TRAITS[r][0]}</b>${SEAL[r][3]}\">"),
("const line = (c, i, n, m, name) => `<div class=\"ln ${c} ${n ? '' : 'nil'}\">","const MEANS = { Health: 'Men left. At 0 the regiment is gone', Morale: 'Takes the damage before the men do. Comes back when no enemy is next to it', Shooting: 'Damage of its best volley from the front', Charge: 'Damage of its first charge from the front', Range: 'How many tiles away it can shoot', Moves: 'Most tiles it can go with one order' };\nconst line = (c, i, n, m, name) => `<div class=\"ln ${c} ${n ? '' : 'nil'}\" data-say=\"<b>${name}</b>${MEANS[name]}\">"),
])
ed('index.html',[('<div id="tip" class="paper" hidden></div>','<div id="tip" class="paper" hidden></div>\n<div id="say" hidden></div>')])
s=open('main.js').read()
a=s.index("$('#tray').addEventListener('pointerover', e => {"); b=s.index("$('#tray').addEventListener('pointerleave', () => tip(''));")
old=s[a:b]
new=old.replace("$('#tray').addEventListener('pointerover', e => { const b = e.target.closest('.reg'); if (!b || e.pointerType !== 'mouse' || drag) return; const u","// passing over a neighbour on the way up to an open card does not change it\nlet passing = 0; $('#tray').addEventListener('pointerover', e => { const b = e.target.closest('.reg'); clearTimeout(passing); if (!b || e.pointerType !== 'mouse' || drag) return; if (held === null) return card(b); if (held === +b.dataset.id) { clearTimeout(leaving); leaving = 0; } else passing = setTimeout(() => { if (!inTip && b.isConnected) card(b); }, 90); });\nfunction card(b) { const u")
assert new!=old
new=new.rstrip(); assert new.endswith("+ 'px'; });"); new=new[:-3]+" keep(u.id); }\n"
new+="$('#tray').addEventListener('pointerleave', () => { clearTimeout(passing); later(() => tip('')); });\n"
new+="""$('#tip').addEventListener('pointerenter', () => { inTip = true; clearTimeout(leaving); leaving = 0; clearTimeout(passing); });
$('#tip').addEventListener('pointerleave', () => { inTip = false; $('#say').hidden = true; later(() => tip('')); });
// what the symbol under the pointer means
$('#tip').addEventListener('pointerover', e => { const q = e.target.closest('[data-say]'), b = $('#say'); b.hidden = !q; if (!q) return; b.innerHTML = q.dataset.say; const r = q.getBoundingClientRect(), up = r.top - b.offsetHeight - 9; b.style.left = clamp(r.left + Math.min(r.width, 40) / 2 - b.offsetWidth / 2, 8, innerWidth - b.offsetWidth - 8) + 'px'; b.style.top = (up > 6 ? up : r.bottom + 9) + 'px'; });
"""
s=s[:a]+new+s[b+len("$('#tray').addEventListener('pointerleave', () => tip(''));"):].lstrip('\n')
def r1(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:100]); s=s.replace(a,b)
r1("function peek(x, y) { if (mode === 'deploy') {","""// With no regiment of your own chosen you are only looking around: then a card on the field can be entered too
let eyes = [0, 0]; function peek(x, y) { eyes = [x, y]; const at = hover && (mode === 'plan' ? pickAt(...hover) : mode === 'deploy' ? S.at(g, ...hover) : null); if (held !== null) { if (at && at.id === held) { clearTimeout(leaving); leaving = 0; return; } return later(() => { tip(''); peek(...eyes); }); } look(x, y); if (at && !drag && !touch && !mine((mode === 'plan' ? P : g).units[sel]) && !$('#tip').hidden) keep(at.id); }
function look(x, y) { if (mode === 'deploy') {""")
r1("over_(-1, -1); if (e.pointerType === 'mouse') tip(''); });","over_(-1, -1); if (e.pointerType === 'mouse') held === null ? tip('') : later(() => tip('')); });")
r1("return tip(unitTip(P.units[sel]), e.clientX, e.clientY, 1);","{ tip(unitTip(P.units[sel]), e.clientX, e.clientY, 1); return keep(sel); }")
open('main.js','w').write(s)
open('style.css','a').write("""#tip.keep{pointer-events:auto}#tip.keep::after{content:'';position:absolute;left:0;right:0;top:-14px;bottom:-14px;z-index:-1}#tip.keep [data-say]{cursor:help}#tip.keep .ln:hover{background:rgba(160,120,60,.18);box-shadow:0 0 0 3px rgba(160,120,60,.18)}#tip.keep .seal:hover{filter:brightness(1.2)}
#say{position:fixed;z-index:16;max-width:230px;padding:7px 11px 8px;pointer-events:none;font-size:15px;line-height:1.25;color:#f3e4bf;background:linear-gradient(#2b1f12,#1b130b);border:1px solid #0e0a06;box-shadow:inset 0 0 0 1px #8a6a33,0 3px 9px rgba(10,6,3,.5)}#say b{display:block;font:400 17px/1.15 Forum,serif;color:#ffe3a0;margin-bottom:1px}#say[hidden]{display:none}
""")
