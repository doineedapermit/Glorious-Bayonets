import os,re
os.chdir('/home/user/glorious-bayonets')
s=open('main.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
a=s.index("function duo() {"); b=s.index("function placeRest()")
s=s[:a]+s[b:]
print(re.findall(r".{60}\bduo\(\).{30}",s)); s=s.replace("duo(); ","")
# symbols
r("const BOGGED = u =>","""// a formation as a small plan seen from above, the enemy at the top
const PLAN = (() => { const dot = (x, y, w = 2.6, h = 2.6) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx=".5"/>`, grid = (n, m, dx, dy, w, h) => Array.from({ length: n * m }, (_, i) => dot(12 + (i % n - (n - 1) / 2) * dx, 12 + ((i / n | 0) - (m - 1) / 2) * dy, w, h)).join(''), ring = [-7.5, -2.5, 2.5, 7.5].flatMap(k => [[k, -7.5], [k, 7.5], [-7.5, k], [7.5, k]]).filter((p, i, l) => l.findIndex(q => q + '' === p + '') === i).map(([x, y]) => dot(12 + x, 12 + y)).join(''), gun = x => dot(x, 9, 1.8, 9) + dot(x - 2.2, 14, 1.4, 4.5) + dot(x + 2.2, 14, 1.4, 4.5);
  const o = { line: grid(6, 2, 3.7, 4), col: grid(4, 5, 3.7, 3.9), march: grid(2, 6, 3.9, 3.7), square: ring, open: [[3, 8], [9, 8], [15, 8], [21, 8], [6, 12.500], [12, 12.500], [18, 12.500], [3, 17], [9, 17], [15, 17], [21, 17]].map(p => dot(...p)).join(''), cline: grid(5, 2, 4.4, 8, 2.4, 5.5), ech: [0, 1, 2, 3, 4].map(i => dot(3.5 + i * 4.3, 6 + i * 3, 2.6, 5.5)).join(''), limb: gun(7) + gun(17) + dot(7, 20, 2.4, 4) + dot(17, 20, 2.4, 4), mass: gun(5.5) + gun(12) + gun(18.5), spread: gun(4) + gun(20) }; for (const k in o) o[k] = `<svg viewBox="0 0 24 24" fill="currentColor">${o[k]}</svg>`; return o; })();
const BOGGED = u =>""")
r("function tool(k) { const u = P.units[sel]; if (mode","function tool(k) { if (mode === 'deploy') { const u = chosenOne(); if (!u) return; tip(''); if (k === 'swap') return twoAt() ? trade2() : note('Stand another regiment on its tile first.'); if (S.formsOf(S.typeOf(u)).length < 2) return note('It has only one formation.'); sub = sub && sub.k === k ? null : { k }; return fresh(); } const u = P.units[sel]; if (mode")
r("function panel() { const el = $('#cmd'), ff = $('#forms'), u = P && P.units[sel]; el.hidden = ff.hidden = true; if (mode !== 'plan' || busy || !mine(u)) return;","function panel() { const el = $('#cmd'), up = mode === 'deploy', u = up ? chosenOne() : P && P.units[sel]; el.hidden = true; el.classList.toggle('up', up); if (!up && mode !== 'plan' || busy || !mine(u)) return;")
r("n = band(u, () => true).length, used","n = up ? 1 : band(u, () => true).length, used")
r("const say = sub ? {","const say = up ? sub ? 'Pick a formation' : FORMS[u.form].name : sub ? {")
r("el.innerHTML = `<div class=\"tools fi\"></div><p>${dots(1)}<b>${T.name}${n > 1 ? ` ×${n}` : ''}</b>${dots(0)}<small>","el.innerHTML = `<div class=\"tools fi\"></div><p>${up ? '<i></i>' : dots(1)}<b>${T.name}${n > 1 ? ` ×${n}` : ''}</b>${up ? '<i></i>' : dots(0)}<small>")
r("TOOLS.forEach(([k, icon, name, key, text], i) => { const b =","const pick = sub && sub.k === 'form'; TOOLS.forEach(([k, icon, name, key, text], i) => { if (up && k !== 'form' && k !== 'swap' || pick && i > 2) return; const b =")
r("why = bar_(u, k), o = givenTo(sel, k), on = sub && sub.k","why = up ? k === 'swap' ? twoAt() ? '' : 'Stand another regiment on its tile first.' : S.formsOf(T).length < 2 ? 'It has only one formation.' : '' : bar_(u, k), o = up ? null : givenTo(sel, k), on = sub && sub.k")
r("b.innerHTML = `${ICON[icon]}${o ?","b.innerHTML = `${k === 'form' ? PLAN[u.form] : ICON[icon]}${o ?")
a=s.index("  el.hidden = false; if (sub && sub.k === 'form') { ff.hidden"); b=s.index("\n",a)
s=s[:a]+"""  // the Formation button unfolds into the formations themselves, in the same row: nothing covers the field
  if (pick) { const line = el.querySelector('small'); S.formsOf(T).forEach((f, i) => { const F = FORMS[f], b = document.createElement('button'), now = f === u.form; b.className = `tool shape ${now ? 'armed' : ''}`; b.dataset.f = f; b.setAttribute('aria-label', F.name); b.innerHTML = `${PLAN[f]}<span>${F.name}</span>`; b.onclick = e => { e.stopPropagation(); tip(''); sub = up || now ? null : sub; now ? fresh() : up ? dress(f) : reform(f); }; b.onpointerenter = () => { line.textContent = F.name; }; tipOn(b, `<h4>${F.name} <kbd>${i + 1}</kbd></h4>${F.tip}`, 'up'); box[1].append(b); });
    const x = document.createElement('button'); x.className = 'tool shut'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'; x.onclick = e => { e.stopPropagation(); sub = null; fresh(); }; box[1].append(x); }
  el.hidden = false; }"""+s[b:]
r("return; } if (mode !== 'plan' || busy) return; if (k === 'tab')","return; } if (mode === 'deploy' && !busy && chosenOne()) { const F = S.formsOf(S.typeOf(chosenOne())); if (k === 'r') tool('form'); else if (k === 'x') tool('swap'); else if (sub && F[+k - 1]) { sub = null; dress(F[+k - 1]); } return; } if (mode !== 'plan' || busy) return; if (k === 'tab')")
r("'duo')","'up')",s.count("'duo')")) if "'duo')" in s else None
open('main.js','w').write(s)
h=open('index.html').read(); h=h.replace('<div id="duo" class="paper" hidden></div>\n','').replace('    <div id="forms" class="paper" hidden></div>\n',''); open('index.html','w').write(h)
d=open('desk.js').read(); i=d.index("else if (side === 'duo') {"); j=d.index("else if (side === 'side') {"); d=d[:i]+d[j:]; open('desk.js','w').write(d)
c=open('style.css').read(); i=c.index("#duo{position:fixed"); j=c.index("#part{position:absolute"); c=c[:i]+c[j:]
c=re.sub(r"#forms(?: button)?(?: i|\.on)?\{[^}]*\}","",c); c=re.sub(r"\n\n+","\n",c) if False else c
c+="""button.tool.shape.shape{padding:10px}button.tool.shut.shut{background:radial-gradient(circle at 38% 28%,#5a4a35,#2b2014 72%)!important;padding:15px}#cmd p i{width:9px}#cmd.up .tools.fi{display:none}
@media(max-width:699px) and (min-height:520px){button.tool.shape.shape{padding:8px}button.tool.shut.shut{padding:12px}}
"""
open('style.css','w').write(c)
for f in ('main.js','desk.js','style.css','index.html'): print(f,[l[:80] for l in open(f) if '#forms' in l or '#duo' in l or 'duo()' in l])
