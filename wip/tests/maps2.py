D='/home/user/paper-towers/'
def ed(f,rs):
    s=open(D+f).read()
    for a,b in rs:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('sim.js',[("goal: 10, hp: 1.5, gap: 14","goal: 10, hp: 1.4, gap: 14")])
ed('draw.js',[
("dim: 'rgba(10,9,7,.55)', rain: true },\n","""dim: 'rgba(10,9,7,.55)', rain: true },
  gas: { grass: '#7f8138', terrace: ['#8d8f42', '#9d9f50'], road: '#bd9f62', mud: '#6d5a30', trees: [['#4b5a28', '#8c9440'], ['#5c5a2a', '#a39a48']], dead: .45, rock: '#98957c', bloom: null, glow: '235,240,130', dim: 'rgba(26,28,4,.5)' },
  rail: { grass: '#b0893c', terrace: ['#bf994a', '#cfab5c'], road: '#d2b283', mud: '#7f5a34', trees: [['#7c3a1c', '#c8622c'], ['#3f5f34', '#7a9040']], dead: .2, rock: '#a39a8c', bloom: '#f2dc7a', glow: '255,226,150', dim: 'rgba(38,18,4,.46)' },
  noman: { grass: '#5c473a', terrace: ['#67503f', '#745b47'], road: '#8d6a50', mud: '#3a2620', trees: [['#3a3428', '#5c5236']], dead: .95, rock: '#75675e', bloom: null, glow: '255,120,50', dim: 'rgba(28,6,4,.62)', embers: true },
"""),
("  for (let i = 0; i < 260; i++) { const p = road[","""  if (m.rail) { const v = ways[0], tie = (q, a, w, h, col) => { c.save(); c.translate(q.x, q.y); c.rotate(a); F(RR(-w / 2, -h / 2, w, h, 1.5), col, 2, 1.4); c.restore(); }; line(v, 47, '#6f6257'); line(v, 43, '#8d8073'); let d = 0; for (let i = 1; i < v.length; i++) { d += Math.hypot(v[i].x - v[i - 1].x, v[i].y - v[i - 1].y); if (d < 15) continue; d = 0; tie(v[i], Math.atan2(v[i].y - v[i - 1].y, v[i].x - v[i - 1].x), 7, 42, i % 2 ? '#7a4f2e' : '#8a5c36'); } for (const o of [-13, 13]) for (const [w, col] of [[6.5, INK], [3.6, '#a9b4bb'], [1.2, '#e8eef0']]) { c.save(); c.translate(0, o); line(v, w, col); c.restore(); } }
  for (let i = 0; i < 260; i++) { const p = road["""),
("(L.dead > .5 ? 22 : 11) * area","(L.dead > .9 ? 40 : L.dead > .5 ? 22 : 11) * area"),
("  if (L.rain) { c.strokeStyle","""  if (g.gas) { c.fillStyle = 'rgba(176,196,40,.13)'; c.fillRect(X0, Y0, VW, VH); for (let i = 0; i < 16; i++) { const x = X0 + ((i * 211 + t * (16 + i % 4 * 7)) % (VW + 360)) - 180, y = Y0 + (i * 97.3 % 1) * 0 + (i * 131 % VH) + Math.sin(t * .5 + i) * 12, r = 70 + i % 5 * 20; c.beginPath(); for (const [a, b, q] of [[-.7, .1, .7], [0, -.12, 1], [.75, .1, .65]]) { c.moveTo(x + a * r + q * r, y + b * r); c.ellipse(x + a * r, y + b * r, q * r, q * r * .42, 0, 0, TAU); } c.fillStyle = i % 2 ? 'rgba(196,212,60,.13)' : 'rgba(150,176,40,.15)'; c.fill(); } }
  if (L.embers) for (let i = 0; i < 50; i++) { const x = X0 + ((i * 173 + t * (14 + i % 5 * 9)) % VW), y = Y0 + VH - ((i * 91 + t * (22 + i % 7 * 8)) % VH), q = .5 + .5 * Math.sin(t * 4 + i); O(c, x, y, 1.6, 1.6, `rgba(255,${120 + i % 3 * 40},50,${.35 + q * .5})`); }
  if (L.rain) { c.strokeStyle"""),
])
s=open(D+'draw.js').read().replace(" + (i * 97.3 % 1) * 0",""); open(D+'draw.js','w').write(s)
ed('net.js',[("storm: !!m.storm && s.wave > 0 && s.wave % 3 === 0 }","storm: !!m.storm && s.wave > 0 && s.wave % 3 === 0, gas: !!m.gas && s.wave > 0 && s.wave % 2 === 0 }")])
ed('main.js',[
("""<canvas width="240" height="140"></canvas>${m.name}<span class="st">${'★'.repeat(m.stars)}${'☆'.repeat(5 - m.stars)}</span><span>${m.note}</span></button>`""","""<canvas width="240" height="140"></canvas><i>${m.name}<span class="st">${m.elite ? 'Elite ' + '★'.repeat(m.elite) + '☆'.repeat(3 - m.elite) : '★'.repeat(m.stars) + '☆'.repeat(5 - m.stars)}</span></i></button>`"""),
("else if (g.storm) tip('Blizzard! Towers see 20% less this wave.', 4);","else if (g.storm) tip('Blizzard! Towers see 20% less this wave.', 4); else if (g.gas) tip('Gas! Soldiers choke, and towers off high ground hit 30% weaker.', 4); else if (n === 1 && MAPS[g.map].elite) tip(MAPS[g.map].note + '.', 6);"),
])
ed('index.html',[
('id="oMap" style="--n:5"','id="oMap" style="--n:4"'),
('#mapNote{display:none}','#mapNote{font-size:17px;font-weight:700;margin-top:8px}.opts.maps button{flex-direction:row;align-items:center;gap:9px;padding:6px}.opts.maps i{font-style:normal;flex:1}'),
('.opts canvas{width:100%;aspect-ratio:960/560;border-radius:4px;border:2px solid var(--ink);display:block;margin-bottom:5px}','.opts canvas{width:46%;aspect-ratio:960/560;border-radius:4px;border:2px solid var(--ink);display:block}'),
('.opts.maps{gap:7px}.opts.maps canvas{height:54px;aspect-ratio:auto;object-fit:cover}','.opts.maps{gap:5px}.opts.maps button{padding:3px 5px;gap:6px}.opts.maps canvas{width:58px}#mapNote{font-size:14px;margin-top:4px;line-height:1.1}'),
('.opts.maps{grid-template-columns:repeat(3,minmax(0,1fr))}.opts{gap:6px}','.opts.maps button{flex-direction:column;align-items:stretch;gap:3px}.opts.maps canvas{width:100%}.opts{gap:6px}'),
('.opts.maps span:not(.st){display:none}#mapNote{display:block;font-size:15px;line-height:1.2;margin-top:5px;min-height:2.4em}','.opts.maps button{padding:3px;font-size:12px;line-height:1.05}.opts .st{font-size:10px;letter-spacing:0}#mapNote{font-size:15px;line-height:1.2;margin-top:5px;min-height:2.4em}'),
('.room .opts.maps{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}.room .opts.maps button{padding:3px;font-size:12px;line-height:1.05;justify-content:flex-start}','.room .opts.maps{gap:4px}.room .opts.maps button{justify-content:flex-start}'),
('.opts.maps{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}.opts.maps button{padding:3px;font-size:12px;line-height:1.05}.opts .st{font-size:9px;letter-spacing:0}','.opts.maps{gap:4px}.opts.maps canvas{aspect-ratio:960/440;object-fit:cover}.opts .st{font-size:9px}#mapNote{font-size:13px;margin-top:3px;line-height:1.1;min-height:2.2em}'),
('.room .opts.maps span:not(.st){display:none}\n',''),
])
