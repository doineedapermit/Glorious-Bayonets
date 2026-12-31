D='/home/user/paper-towers/'
def ed(f,rs):
    s=open(D+f).read()
    for a,b in rs:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('sim.js',[
("""[520, 330], [482, 440]]], pads: [] },
];""","""[520, 330], [482, 440]]], pads: [] },
  // elite maps: each breaks a habit the first five teach
  { id: 'gas', name: 'Gas Valley', stars: 6, elite: 1, note: 'Every second wave rolls in with gas. Soldiers choke and only high ground fights at full strength', gas: true, gold: 520, hp: .68, grow: 1.16, hq: [78, 305], sky: [1000, 300],
    roads: [[[1000, 90], [850, 85], [750, 170], [620, 110], [480, 80], [345, 125], [320, 235], [215, 305], [100, 308]], [[1000, 470], [870, 475], [790, 370], [660, 330], [560, 420], [420, 480], [280, 470], [205, 395], [215, 305], [100, 308]]], pads: [] },
  { id: 'rail', name: 'Iron Line', stars: 7, elite: 2, note: 'Everything on wheels takes the railway straight to your door. Everyone else walks around', rail: true, gold: 600, hp: .66, grow: 1.165, hq: [890, 300], sky: [-40, 200],
    roads: [[[-40, 290], [300, 290], [600, 290], [868, 302]], [[-40, 90], [120, 90], [230, 160], [330, 90], [470, 80], [560, 165], [680, 90], [790, 115], [800, 220], [868, 302]], [[-40, 490], [130, 490], [230, 415], [350, 485], [500, 490], [600, 410], [715, 480], [800, 430], [805, 350], [868, 302]]], pads: [] },
  { id: 'noman', name: "No Man's Land", stars: 8, elite: 3, note: 'Four roads and constant shelling. Every 12 seconds, two of your towers are knocked out', shelled: true, gold: 720, hp: .6, grow: 1.17, hq: [480, 310], sky: [-40, 270], via: [[250, 20], [700, 20], [640, 230]],
    roads: [[[-40, 90], [130, 80], [290, 70], [350, 160], [250, 230], [330, 300], [455, 318]], [[1000, 90], [830, 80], [670, 70], [610, 160], [710, 230], [630, 300], [505, 318]], [[-40, 440], [90, 440], [190, 385], [265, 480], [400, 490], [415, 400], [470, 330]], [[1000, 440], [870, 440], [770, 385], [695, 480], [560, 490], [545, 400], [490, 330]]], pads: [] },
];"""),
("for (const m of MAPS) { m.paths = m.roads.map(curve); m.air = curve([m.sky, [(m.sky[0] + m.hq[0]) / 2, (m.sky[1] + m.hq[1]) / 2 - 70], [m.hq[0], m.hq[1] - 30]]); }","/*PADS*/\nfor (const m of MAPS) { m.paths = m.roads.map(curve); m.air = curve([m.sky, ...(m.via || [[(m.sky[0] + m.hq[0]) / 2, (m.sky[1] + m.hq[1]) / 2 - 70]]), [m.hq[0], m.hq[1] - 30]]); }"),
("hq: [480, 300], sky: [1000, 60],","hq: [480, 300], sky: [1000, 60], via: [[720, 190], [430, 40], [130, 230]],"),
("hint: 'Clear 10 waves fastest. Every life lost adds 5 seconds.', goal: 10","hint: 'Clear 10 rushed waves of tougher enemies, fastest. Every life lost adds 10 seconds.', goal: 10, hp: 1.5, gap: 14"),
("cost: LIVES, boss: true, note: 'Boss. Its guns","cost: 6, boss: true, note: 'Boss. Its guns"),
("cost: LIVES, boss: true, note: 'Boss. Bring","cost: 6, boss: true, note: 'Boss. Bring"),
("cost: LIVES, boss: true, note: 'Boss. Faster","cost: 6, boss: true, note: 'Boss. Faster"),
("const M = g => MAPS[g.map];","const M = g => MAPS[g.map];\n// Which road an enemy takes. On a railway map, wheels ride the rails and everyone else walks.\nconst lane = (m, type, p) => m.rail ? FOES[type].wheels ? 0 : 1 + p % (m.paths.length - 1) : p % m.paths.length;"),
("g.storm = !!M(g).storm && g.wave % 3 === 0; retune(g);","g.storm = !!M(g).storm && g.wave % 3 === 0; g.gas = !!M(g).gas && g.wave % 2 === 0; retune(g);"),
("g.next = null; const P = M(g).paths.length;","g.next = null;"),
("type: q.type, p: q.p % P,","type: q.type, p: lane(M(g), q.type, q.p),"),
("p: i % M(g).paths.length, t: g.time + .5","p: lane(M(g), 'runner', i), t: g.time + .5"),
("F.hp * M(g).hp * DIFFS[g.diff].hp *","F.hp * M(g).hp * DIFFS[g.diff].hp * (MODES[g.mode].hp || 1) *"),
("if (g.next == null) g.next = 24;","if (g.next == null) g.next = MODES[g.mode].gap || 24;"),
("t.pow = groundOf(g, t.pad).pow;","t.pow = groundOf(g, t.pad).pow * (g.gas && M(g).ground[t.pad] !== 'high' ? .7 : 1);"),
("won: false, storm: false,","won: false, storm: false, gas: false, barT: 12,"),
("(g.max - g.lives) * 5;","(g.max - g.lives) * 10;"),("with 5 added for each life lost. Game time, so 2x speed gives no edge.","with 10 added for each life lost."),
("  const officers = g.foes.filter(f => FOES[f.type].rally);","""  if (M(g).shelled && g.foes.length && (g.barT -= dt) <= 0) { g.barT = 12; const up = g.towers.filter(t => !(t.stun > 0)); for (let i = 0; i < 2 && up.length; i++) { const t = up.splice(Math.floor(dice(g) * up.length), 1)[0]; t.stun = 3.5; g.fx.push({ k: 'blast', x: t.x, y: t.y - 8, r: 38, t: .6 }); g.ev.push('boom'); } }
  if (g.gas && g.foes.length) for (const u of g.units) if (!(u.dead > 0)) { const h = u.hit; wound(g, u, u.max * .05 * dt / (u.tough || 1)); u.hit = h; }
  const officers = g.foes.filter(f => FOES[f.type].rally);"""),
])
