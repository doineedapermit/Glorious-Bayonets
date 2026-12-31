def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:90],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('sim.js').read()
i=s.index("// . grass  R road"); j=s.index("function newGame(")
s=s[:i]+r"""// . grass  R road  W woods  C crops  H hill  V village  S stream  B bridge
// D deep river  F ford  K cliffs  M swamp  T thick forest  E redoubt
const LAND = { '.': 'Open ground', R: 'Road', W: 'Woods', C: 'Tall crops', H: 'Hill', V: 'Village', S: 'Stream', B: 'Bridge', D: 'Deep river', F: 'Ford', K: 'Cliffs', M: 'Swamp', T: 'Thick forest', E: 'Redoubt' };
// every map is 15 by 11 and looks the same from both sides, turned half round. own: who holds a flag at the start
const turned = top => { const back = top.slice(0, 5).map(r => [...r].reverse().join('')).reverse(); return [...top, ...back]; };
const MAPS = {
  velden: { name: 'The Bridge at Velden', text: 'Open fields, a shallow stream and one bridge. Anyone can cross anywhere, but the bridge is quicker.', rows: turned(['..W....R...WW..', '.......R.......', '.CC....R....HH.', '.CC.W..R..WHHH.', '.......RV...H..', 'SSSSSS.B.SSSSSS']), goals: [{ x: 7, y: 5, v: 2, name: 'The bridge', own: -1 }, { x: 12, y: 3, v: 1, name: 'North hill', own: 1 }, { x: 2, y: 7, v: 1, name: 'South hill', own: 0 }] },
  orlau: { name: 'The Gorge at Orlau', text: 'A deep river nobody can swim. One bridge, two fords, and a swamp path for rugged troops. Cliffs split the field.', river: [[-3, 2.500], [-1, 2.850], [1, 3], [2.300, 3], [3.050, 3.250], [3.350, 3.900], [4.050, 4.150], [4.800, 4.200], [5.300, 4.700], [6, 4.980], [7, 5]], rows: turned(['.......R.......', '..W....R.......', '.....T.R..CC...', 'DFDDTT.R.HHK...', '...DMDVR.W.KK..', '.E.MMDDBDDMM.E.']), goals: [{ x: 7, y: 5, v: 2, name: 'The bridge', own: -1 }, { x: 13, y: 5, v: 1, name: 'North redoubt', own: 1 }, { x: 1, y: 5, v: 1, name: 'South redoubt', own: 0 }] } };
const MAP = { w: 15, h: 11 }, W = MAP.w, H = MAP.h; let T0 = '';
// the map in play. MAP stays the same object, so everybody who holds it sees the change
function use(id) { const m = MAPS[id] ? id : 'velden'; if (MAP.id === m) return MAP; for (const k in MAP) if (k !== 'w' && k !== 'h') delete MAP[k]; Object.assign(MAP, MAPS[m], { id: m }); T0 = MAP.rows.join(''); return MAP; }
use('velden'); const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H, land = (x, y) => T0[y * W + x];
// who may stand where: D and K nobody, V foot, E foot and guns, M and T only rugged troops
const allows = (t, c) => c === 'D' || c === 'K' ? false : c === 'V' ? !!t.foot : c === 'E' ? !t.horse : c === 'M' || c === 'T' ? !!t.has.rugged : true;

"""+s[j:]
open('sim.js','w').write(s)
ed('sim.js',[
("function newGame(armies, nations) {","function newGame(armies, nations, map = MAP.id) { use(map);"),
("  const g = { turn: 1,","  const g = { map: MAP.id, turn: 1,"),
("own: [2, 1, 0].map(() => -1),","own: MAP.goals.map(q => q.own),"),
("  g.own = [-1, 1, 0];\n",""),
("!(land(x, y) === 'V' && !typeOf(u).foot)) { g.front","allows(typeOf(u), land(x, y))) { g.front"),
("return c === 'W' || c === 'C' ? 1 : c === 'V' ? townHp(g, x, y) > 0 ? 2 : 1 : 0; };","return c === 'W' || c === 'C' ? 1 : c === 'T' || c === 'E' ? 2 : c === 'F' ? -1 : c === 'V' ? townHp(g, x, y) > 0 ? 2 : 1 : 0; };"),
("if (c === 'W' || c === 'C' || c === 'V' || c === 'H') return false;","if ('WCVHTK'.includes(c)) return false;"),
("if (T.horse && land(t.x, t.y) === 'V') return false;","if (!allows(T, land(t.x, t.y))) return false;"),
("!'WSV'.includes(land(X, Y))","!'WSVDFKMTE'.includes(land(X, Y))"),
("on(x, y) && !(land(x, y) === 'V' && !typeOf(u).foot);","on(x, y) && allows(typeOf(u), land(x, y));"),
("return (c === 'W' || c === 'S') && !typeOf(u).has.rugged; };","return c === 'M' || c === 'T' || (c === 'W' || c === 'S' || c === 'F') && !typeOf(u).has.rugged; };"),
("'Woods and streams do not stop it'","'Woods and water do not stop it, and it can enter swamp and thick forest'"),
("1, 1, 'aim skirm', 4)","1, 1, 'aim skirm rugged', 4)"),
("1, 1, 'rush disorg'),\n  otNiz","1, 1, 'rush disorg rugged'),\n  otNiz"),
("LAND, TIPS, MAP,","LAND, MAP, MAPS, use, allows,"),
])
ed('ai.js',[
("const strike =","""// how much longer the way to a flag is than it looks, for troops of this kind: round the river, over the bridge
const WAYS = new Map(); function detour(u, i, x, y) { const key = MAP.id + u.k + i; let d = WAYS.get(key); if (!d) { d = new Float32Array(W * H).fill(99); const q = MAP.goals[i], l = []; if (S.allows(S.typeOf(u), S.land(q.x, q.y))) { d[q.y * W + q.x] = 0; l.push([q.x, q.y]); } for (let n = 0; n < l.length; n++) { const [a, b] = l[n], v = d[b * W + a] + 1; for (const [p, r] of DIR) { const X = a + p, Y = b + r; if (S.on(X, Y) && S.allows(S.typeOf(u), S.land(X, Y)) && d[Y * W + X] > v) { d[Y * W + X] = v; l.push([X, Y]); } } } for (let k = 0; k < d.length; k++) if (d[k] < 99) d[k] = max(0, d[k] - abs(k % W - q.x) - abs((k / W | 0) - q.y)); WAYS.set(key, d); } return d[y * W + x]; }
const strike ="""),
("let pull = 0; for (const q of goals) { const d = max(abs(q.x - x), abs(q.y - y)) + .25 * (abs(q.x - x) + abs(q.y - y));","let pull = 0; for (const q of goals) { const d = max(abs(q.x - x), abs(q.y - y)) + .25 * (abs(q.x - x) + abs(q.y - y)) + min(16, detour(u, q.i, x, y));"),
("({ ...q, own: g.own[i] === side,","({ ...q, i, own: g.own[i] === side,"),
("- (S.land(x, y) === 'S' ? .5 : 0)","- ('SF'.includes(S.land(x, y)) ? .5 : 0)"),
])
s=open('tools/check.js').read()
s=s.replace("AI.army(b,1600,i+7)],[a,b]);while(!g.over){S.resolve(g,[junk","AI.army(b,1600,i+7)],[a,b],maps[i%maps.length]);while(!g.over){S.resolve(g,[junk").replace("let bad=0,n=0;","const maps=Object.keys(S.MAPS);let bad=0,n=0;").replace("function chk(g){for(const u of g.units){const k=u.y*W+u.x;","function chk(g){for(const u of g.units){const k=u.y*W+u.x;if(!u.dead&&!S.mayEnter(g,u,u.x,u.y))bad++,console.log('forbidden ground',u.k,S.land(u.x,u.y));").replace("AI.army(b,1600,i+7)],[a,b]);while(!g.over)S.resolve","AI.army(b,1600,i+7)],[a,b],m0);while(!g.over)S.resolve").replace("const L=(x,y)=>{","const L=(x,y,m0)=>{").replace("console.log('normal beats easy',L(.7,.3),' hard beats normal',L(1,.7));","for(const m of maps)console.log(m,'normal beats easy',L(.7,.3,m),' hard beats normal',L(1,.7,m));")
open('tools/check.js','w').write(s)
