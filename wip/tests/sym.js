// the same turn worked out from both ends of the table must end the same, whoever is called side 0
const R='/home/user/glorious-bayonets/',S=require(R+'sim.js'),AI=require(R+'ai.js'),D=require(R+'duel.js'),N=Object.keys(S.NATIONS);let n=0,bad=0,shown=0;const kinds={};const T0=Date.now();
const swapSides=g=>D.flip(g);
for(let q=0;Date.now()-T0<25000;q++){const m=q%2?'orlau':'velden',a=N[q%4],b=N[(q>>2)%4];let g=S.newGame([AI.army(a,1600,q+1),AI.army(b,1600,q+2)],[a,b],m);while(!g.over){const P=[AI.plan(g,0,{seed:q+g.turn}),AI.plan(D.flip(g),0,{seed:q+g.turn+7})];const r=D.turn(g,P[0],P[1]);const g2=D.flip(g),r2=D.turn(g2,P[1],P[0]);const x=D.flip(r2.g);n++;if(D.mark(x)!==D.mark(r.g)){bad++;const d=r.g.units.find((u,i)=>{const v=x.units[i];return u.x!==v.x||u.y!==v.y||u.hp!==v.hp||u.coh!==v.coh||u.foe!==v.foe||u.f!==v.f||u.dead!==v.dead});
 // first event that differs
 const A=r.log,B=r2.log.map(D.flipEvent),key=e=>JSON.stringify(e);let st=-9;const setA={},setB={};for(const [L,o] of [[A,setA],[B,setB]]){let s=0;for(const e of L){if(e.e==='step')s=e.i;(o[s]=o[s]||[]).push(key(e))}}for(const s of Object.keys(setA)){const da=setA[s].filter(e=>!(setB[s]||[]).includes(e)),db=(setB[s]||[]).filter(e=>!setA[s].includes(e));if(da.length||db.length){const k=[...new Set([...da,...db].map(e=>JSON.parse(e).e))].slice(0,3).join('+');kinds[k]=(kinds[k]||0)+1;if(shown++<5)console.log(k,'\n A',da.slice(0,3).join('\n   '),'\n B',db.slice(0,3).join('\n   '));break}}}
 g=r.g}}
console.log(n,'turns',bad,'differ',kinds);
