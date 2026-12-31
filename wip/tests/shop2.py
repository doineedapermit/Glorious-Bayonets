import os,re
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for t in prs:
        a,b=t[0],t[1]; n=t[2] if len(t)>2 else 1
        assert s.count(a)==n,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[("name: 'Bayonet Drill', cost: 18","name: 'Bayonet Drill', cost: 25"),("name: 'Rifles', cost: 24","name: 'Rifles', cost: 32")])
ed('desk.js',[
("const face = k => `pictures/${k}.webp`","const face = k => `pictures/${S.plain(k)}.webp`"),
("disorg: ['drum', '½'","lob: ['lob', '', '', 'Fires over regiments, woods and houses. Cannot hit a neighbouring tile'], disorg: ['drum', '½'"),
("const about = t => `<h4>${t.name}</h4><p class=\"kind\">${KIND[t.cls]}, ${sizeOf(t)}, ${t.cost} points</p>","// what a regiment was given in the armoury\nconst UPICON = { vet: 'drum', drill: 'fire', bay: 'blade', rifle: 'reach', pion: 'tree', lance: 'horse', mounts: 'man', team: 'quick' };\nconst about = t => `<h4>${t.name}</h4><p class=\"kind\">${KIND[t.cls]}, ${sizeOf(t)}, ${t.cost} points${t.up ? `<br><b>${S.UPS[t.up].name}</b>` : ''}</p>"),
("order = kinds(opts.me), can = k => used","all_ = kinds(opts.me), wing = opts.wing === 1 ? 1 : 0, order = all_.filter(k => !!TYPES[k].foot === !wing), can = k => used"),
("n = k => opts.list.filter(q => q === k).length","n = k => opts.list.filter(q => S.plain(q) === k).length"),
("  <div class=\"cards\">${order.map(","  <div class=\"wings\" role=\"tablist\">${[['Foot', 'inf', t => t.foot], ['Horse and guns', 'cav', t => !t.foot]].map(([s, i, f], w) => `<button data-w=\"${w}\" role=\"tab\" aria-selected=\"${wing === w}\" class=\"${wing === w ? 'on' : ''}\">${ICON[i]}<span>${s}</span><b>${opts.list.filter(k => f(TYPES[k])).length}</b></button>`).join('')}</div>\n  <div class=\"cards\" data-n=\"${order.length}\">${order.map("),
(".sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([k, i]) => `<button class=\"mini\" data-i=\"${i}\" aria-label=\"Dismiss ${TYPES[k].name}\" style=\"background-image:url(${face(k)})\"><i>${ICON.x}</i></button>`)",
 ".sort((a, b) => all_.indexOf(S.plain(a[0])) - all_.indexOf(S.plain(b[0]))).map(([k, i]) => `<button class=\"mini ${TYPES[k].up ? 'better' : ''}\" data-i=\"${i}\" aria-label=\"${TYPES[k].name}: upgrades\" style=\"background-image:url(${face(k)})\">${TYPES[k].up ? `<i>${ICON[UPICON[TYPES[k].up]]}</i>` : ''}</button>`)"),
("opts.list.splice(opts.list.lastIndexOf(k), 1); keep(); });","const l = opts.list; let i = l.lastIndexOf(k); if (i < 0) i = l.findLastIndex(q => S.plain(q) === k); l.splice(i, 1); keep(); }); all('[data-w]', b => b.onclick = () => { opts.wing = +b.dataset.w; keep(); });"),
])
s=open('desk.js').read()
i=s.index(" all('.mini', b => {"); j=s.index(" all('.unit .pic,.unit .txt'"); s=s[:i]+" all('.mini', b => { b.onclick = e => { e.stopPropagation(); tip(''); arms(+b.dataset.i); }; tipOn(b, `${about(TYPES[opts.list[+b.dataset.i]])}<p>Click for upgrades.</p>`, 'up'); });"+s[j:]
a="function muster() {"; assert s.count(a)==1
s=s.replace(a,"""// the armoury: one upgrade for one bought regiment, or it goes home
function arms(i) { const k = opts.list[i], b = S.plain(k), t = TYPES[k], left = opts.gold - total(opts.list), worst = TYPES[b].cost - t.cost, set = q => { opts.list[i] = q; keep(); arms(i); };
  modal(`<header><i class="shot" style="background-image:url(${face(k)})"></i><div><h1>${t.name}</h1><p>One upgrade for this regiment</p></div><span><b>${left}</b> points left</span></header><div class="skills">${S.upsOf(b).map(w => { const q = S.UPS[w], on = t.up === w; return `<button class="train ${on ? 'on' : ''}" data-u="${w}" aria-pressed="${on}" ${on || q.cost + worst <= left ? '' : 'disabled'}>${ICON[UPICON[w]]}<span><b>${q.name}</b>${q.tip}</span><em>${q.cost}</em></button>`; }).join('')}</div><div class="end"><button id="aOut">Dismiss, +${t.cost} points</button><span></span><button id="aDone" class="main">Done</button></div>`, 'school arms');
  document.querySelectorAll('.arms .train').forEach(q => q.onclick = () => set(t.up === q.dataset.u ? b : b + '+' + q.dataset.u)); $('#aOut').onclick = () => { opts.list.splice(i, 1); modal(''); keep(); }; $('#aDone').onclick = () => modal(''); }
function muster() {""")
s=s.replace("window.DESK = { taughtBy,","window.DESK = { UPICON, taughtBy,"); open('desk.js','w').write(s)
ed('main.js',[("<p class=\"kind\">${foe ? 'Enemy ' + KIND[T.cls].toLowerCase() : KIND[T.cls]}<br>","<p class=\"kind\">${foe ? 'Enemy ' + KIND[T.cls].toLowerCase() : KIND[T.cls]}${T.up ? `, <b>${S.UPS[T.up].name.toLowerCase()}</b>` : ''}<br>")])
ed('art/table.js',[("v = { id: u.id, t, k: u.k,","v = { id: u.id, t, k: S.plain(u.k),"),("for (const k of types) { const y","for (const k of new Set(types.map(S.plain))) { const y")])
s=open('art/table.js').read(); i=s.index("for (const q of this.ghosts)"); s=s[:i]+s[i:].replace("q.k,","S.plain(q.k),").replace("+ q.k)","+ S.plain(q.k))"); open('art/table.js','w').write(s)
open('style.css','a').write("""
.wings{flex:none;display:flex;gap:6px;justify-content:center;margin:-2px 0 -4px}.wings button{height:34px;padding:0 16px 0 10px;display:flex;align-items:center;gap:8px;font-size:17px;background:rgba(38,26,14,.72);color:#e9d8b0;border-color:#1d140b}.wings button svg{width:18px;height:18px}.wings button b{font:400 17px/1 Forum,serif;opacity:.75}.wings button.on{background:#f0e4c6;color:#33230f}
.cards{grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(2,minmax(0,1fr))}.cards[data-n="5"],.cards[data-n="6"]{grid-template-columns:repeat(3,1fr)}
.mini.better i{display:grid;place-items:center;inset:auto auto 2px 50%;transform:translateX(-50%);width:19px;height:19px;margin:0;padding:3px;border-radius:50%;background:#2f4d26;color:#fbeecb;box-shadow:0 0 0 1px #c9a35a}.mini.better i svg{width:100%;height:100%}
.box.arms{width:min(720px,calc(100vw - 20px))}.arms header .shot{width:58px;height:70px;flex:none;background-size:cover;background-position:50% 18%;border:1px solid #3d2c17}.arms header{justify-content:flex-start}.arms header>div{flex:1}.arms header p{display:block!important;margin:3px 0 0}.arms header>span{font:400 17px/1 Alegreya,serif}.arms header>span b{font:400 26px/1 Forum,serif;color:#8a3022}.arms .skills{grid-template-columns:1fr 1fr}.arms .train em{font:400 22px/1 Forum,serif;font-style:normal;color:#8a3022}.arms .train.on em{color:#e6bb62}
@media(max-height:519px){.wings{margin:-3px 0}.wings button{height:25px;font-size:14px}.cards,.cards[data-n]{grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(2,minmax(0,1fr))}.arms header .shot{width:34px;height:40px}}
@media(max-width:699px) and (min-height:520px){.cards,.cards[data-n]{grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,minmax(0,1fr))}.cards[data-n="5"],.cards[data-n="6"]{grid-template-rows:repeat(3,minmax(0,1fr))}.arms .skills{grid-template-columns:1fr}}
""")
