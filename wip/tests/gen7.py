import os
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('main.js',[
("return later(() => { tip(''); peek(...eyes); }); } look(x, y); if (at &&","return later(() => { tip(''); peek(...eyes); }); }\n  // a card opens only when the pointer has rested on the same tile for a while; what a shot or a charge would do comes sooner\n  const key = hover ? [mode, sel, sub && sub.k, at ? at.id : -1, ...hover].join() : '', u = P && P.units[sel]; if (key !== rest.key) { clearTimeout(rest.t); if (!$('#tip').hidden) tip(''); rest.key = key; rest.open = false; const ms = key ? window.GB_REST ?? (mode === 'plan' && at && at.side === 1 && mine(u) && hits(u, at) != null ? 700 : REST) : 0; if (ms) { rest.t = setTimeout(() => { if (rest.key !== key || busy || drag || !['plan', 'deploy'].includes(mode)) return; rest.open = true; peek(...eyes); }, ms); return; } rest.open = true; } if (!rest.open) return;\n  look(x, y); if (at &&"),
("let eyes = [0, 0]; function peek","const REST = 2000, rest = { key: '', t: 0, open: false }, unrest = () => { clearTimeout(rest.t); rest.key = ''; rest.open = false; };\nlet eyes = [0, 0]; function peek"),
("over_(-1, -1); if (e.pointerType === 'mouse')","over_(-1, -1); unrest(); if (e.pointerType === 'mouse')"),
("if (HOLD.id === null) return card(b); if (HOLD.id === +b.dataset.id) { calm(); }","if (HOLD.id === null) { const ms = window.GB_REST ?? REST; if (!ms) return card(b); passing = setTimeout(() => { if (b.isConnected && b.matches(':hover') && !busy && !drag) card(b); }, ms); return; } if (HOLD.id === +b.dataset.id) { calm(); }"),
])
