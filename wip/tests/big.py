import re
def ed(p,prs):
    s=open(p).read()
    for t in prs:
        a,b=t[0],t[1]; n=t[2] if len(t)>2 else 1
        assert s.count(a)==n,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[
("// every map is 15 by 11 and looks the same from both sides, turned half round.","// Every map looks the same from both sides, turned half round, with the bridge in the exact middle. The rows give its size. goal, last, cap: points to win, turns and orders, where they differ from the usual."),
("const turned = top => { const back = top.slice(0, 5)","const turned = top => { const back = top.slice(0, -1)"),
("orlau: { lane: 1.6,","orlau: { deep: true, lane: 1.6,"),
("v: 1, name: 'South redoubt', own: 0 }] } };","""v: 1, name: 'South redoubt', own: 0 }] },
  marien: { goal: 45, last: 20, cap: 16, name: 'The Plain of Marienfeld', text: 'A wide plain for a great battle. A winding stream, two villages at the bridge, a hill and a redoubt for each side. There is room to go round, and never enough men to be everywhere.', river: [[-3, 8.3], [0, 8], [4, 8.05], [6, 7.7], [7.4, 7.1], [10, 7]], rows: turned([
    '.....WW...R.....W....',
    '..........R..........',
    '.CC....W..R.......HH.',
    '.CC.......R..W...HHHH',
    '.CC...HH..R.......HH.',
    '......HH..R..WW......',
    'W..E......RVV.SSSSSSS',
    '......SSSSBSSSS......']), goals: [{ x: 10, y: 7, v: 2, name: 'The bridge', own: -1 }, { x: 18, y: 3, v: 1, name: 'North hill', own: 1 }, { x: 2, y: 11, v: 1, name: 'South hill', own: 0 }, { x: 3, y: 6, v: 1, name: 'North redoubt', own: 1 }, { x: 17, y: 8, v: 1, name: 'South redoubt', own: 0 }] } };"""),
("const MAP = { w: 15, h: 11 }, W = MAP.w, H = MAP.h; let T0 = '';","const MAP = { w: 15, h: 11 }, SIZED = []; let W = 15, H = 11, T0 = ''; // SIZED: who wants to know when a map of another size comes into play"),
("T0 = MAP.rows.join(''); return MAP; }","T0 = MAP.rows.join(''); const w = MAP.rows[0].length, h = MAP.rows.length; if (w !== W || h !== H) { MAP.w = W = w; MAP.h = H = h; for (const f of SIZED) f(); } return MAP; }\nconst sized = f => { SIZED.push(f); f(); }, goalOf = () => MAP.goal || GOAL, lastOf = () => MAP.last || LAST, middle = () => (W - 1) / 2;"),
("Math.abs(u.x - 7)","Math.abs(u.x - middle())"),
("Math.abs(a - 7) - Math.abs(b - 7)","Math.abs(a - middle()) - Math.abs(b - middle())"),
("genOf(g, side) ? CAP : CAP - 4;","genOf(g, side) ? MAP.cap || CAP : (MAP.cap || CAP) - 4;"),
("Math.max(...g.score) >= GOAL || g.turn > LAST","Math.max(...g.score) >= goalOf() || g.turn > lastOf()"),
("why: g.turn > LAST ?","why: g.turn > lastOf() ?"),
("ALL8, CAP, GOAL, LAST, BREAK,","ALL8, CAP, get GOAL() { return goalOf(); }, get LAST() { return lastOf(); }, BREAK,"),
])
s=open('sim.js').read(); s,n=re.subn(r"(const RULES = \{.*?), W, H,",r"\1, get W() { return W; }, get H() { return H; }, sized, MOST,",s); assert n==1
s=s.replace("const CAP = 12,","const MOST = 24, CAP = 12,",1); open('sim.js','w').write(s)
ed('duel.js',[(", { W, H } = S, N = W * H;","; let W, H, N; S.sized(() => { W = S.W; H = S.H; N = W * H; });")])
ed('ai.js',[("{ W, H, DIR, FORMS, MAP } = S,","{ DIR, FORMS, MAP } = S,"),("const MOOD =","let W, H; S.sized(() => { W = S.W; H = S.H; });\nconst MOOD ="),("+ min(16, detour","+ min(W + 1, detour"),("(1 - d / 16)","(1 - d / (W + 1))"),("const WAYS = new Map(); function","const WAYS = new Map(); function")])
ed('main.js',[("const S = RULES, { W, H, DIR,","const S = RULES, { DIR,"),("const BLUE =","let W, H; S.sized(() => { W = S.W; H = S.H; });\nconst BLUE =")])
s=open('table_') if 0 else None
s=open('art/table.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
r("Q = 64, MW = S.W * Q, MH = S.H * Q;","Q = 64;\nlet MW, MH, RX, BZ; // the size of the field, the road and the bridge in the middle of it")
r("const TALL = innerHeight > innerWidth, X0 = -148, Z0 = TALL ? -240 : -108, X1 = MW + 148, Z1 = MH + (TALL ? 240 : 108), GS = 4, GX = (X1 - X0) / GS + 1 | 0, GZ = (Z1 - Z0) / GS + 1 | 0;","const TALL = innerHeight > innerWidth, X0 = -148, Z0 = TALL ? -240 : -108, GS = 4; let X1, Z1, GX, GZ;\nS.sized(() => { MW = S.W * Q; MH = S.H * Q; RX = MW / 2; BZ = MH / 2; X1 = MW + 148; Z1 = MH + (TALL ? 240 : 108); GX = (X1 - X0) / GS + 1 | 0; GZ = (Z1 - Z0) / GS + 1 | 0; });")
r("5.5 * Q + sin","BZ + sin")
r("abs(p.x-480.)<17.&&abs(p.y-352.)<40.)h=max(h,3.4-(p.y-352.)*(p.y-352.)*.0032)","abs(p.x-uB.x)<17.&&abs(p.y-uB.y)<40.)h=max(h,3.4-(p.y-uB.y)*(p.y-uB.y)*.0032)")
r("uniforms: { ...U, uH: { value: land.ht } }","uniforms: { ...U, uH: { value: land.ht }, uB: { value: new T.Vector2(RX, BZ) } }"); r("uniform sampler2D uH;out vec2 vQ;","uniform sampler2D uH;uniform vec2 uB;out vec2 vQ;")
r("if (!first) this.decals.m.uniforms.uH.value = L.ht;","if (!first) { this.decals.m.uniforms.uH.value = L.ht; this.decals.m.uniforms.uB.value.set(RX, BZ); }")
s=re.sub(r"\b480\b","RX",s); s=re.sub(r"\b352\b","BZ",s)
r("m.river ? lerp(1, 1.62","m.deep ? lerp(1, 1.62"); r("WATER = { deep: !!m.river,","WATER = { deep: !!m.deep,")
r("const flip = j > 5 ? 1 : -1; ","")
r("for (let i = -2; i < 12; i++)","for (let i = -2; i * 118 < X1 - 40; i++)"); r("for (let j = 0; j < 9; j++) for (const [a, b] of [[X0 + 10","for (let j = 0; j * 86 < MH + 40; j++) for (const [a, b] of [[X0 + 10")
r("[[150, 40], [905, 60], [60, 640], [800, 660], [330, 250], [640, 470]]) for","[[150, 40], [905, 60], [60, 640], [800, 660], [330, 250], [640, 470]].map(([x, z]) => [x / 960 * MW, z / 704 * MH])) for")
r("constructor(land, max = 700)","constructor(land, max = 1100)")
open('art/table.js','w').write(s)
s=open('desk.js').read()
r("const m = S.MAPS[id], W = S.W, H = S.H,","const m = S.MAPS[id], W = m.rows[0].length, H = m.rows.length,")
r("[2000, 'Large']])}","[2000, 'Large'], ...(S.MAPS[opts.map].cap ? [[2400, 'Grand']] : [])])}")
r("opts.map = b.dataset.m; keep(); };","opts.map = b.dataset.m; if (opts.gold > 2000 && !S.MAPS[opts.map].cap) { opts.gold = 2000; opts.list = AI.army(opts.me, opts.gold); } keep(); };")
r("opts.list.length < 24","opts.list.length < S.MOST"); open('desk.js','w').write(s)
ed('duel.js',[("a.l.length > 24","a.l.length > S.MOST")]); ed('ai.js',[("out.length >= 24","out.length >= S.MOST")])
ed('net.js',[("[1200, 1600, 2000].includes(o.gold)","([1200, 1600, 2000].includes(o.gold) || o.gold === 2400 && !!MAPS[o.map].cap)")])
