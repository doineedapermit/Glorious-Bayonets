// One battle in words: node tools/trace.js fr ru [seed]
const S=require('../sim.js'),AI=require('../ai.js');const [a='fr',b='ru',seed=1]=process.argv.slice(2);const N=+process.argv[5]||1;const tot={};
for(let q=0;q<N;q++){const g=S.newGame([AI.army(a,1600,+seed+q),AI.army(b,1600,+seed+500+q)],[a,b]);while(!g.over){const P=[AI.plan(g,0,{seed:+seed+q}),AI.plan(g,1,{seed:+seed+9+q})],L=[];S.resolve(g,P,L);
for(const e of L){const s=e.u!=null?g.units[e.u].side:0;const k=e.e+(e.hold?'H':'')+(e.gun?'G':'');const t=tot[k]=tot[k]||[0,0,0,0];t[s]++;if(e.d&&e.e!=='hurt')t[2+s]+=e.d}
if(N===1){console.log('turn',g.turn-1,'orders',P.map(p=>p.length+'/'+p.reduce((n,o)=>n+o.us.length,0)).join(' '),'score',g.score.join('-'),'own',g.own.join(),'lost',[0,1].map(s=>(S.lossOf(g,s)*100).toFixed(0)+'%').join(' '));
 if([2,4,6,9].includes(g.turn)){for(let y=0;y<S.H;y++){let r='';for(let x=0;x<S.W;x++){const u=S.at(g,x,y);r+=u?(u.side?'\x1b[31m':'\x1b[34m')+S.typeOf(u).key.slice(2,4)+'^>v<'[u.f]+({line:'L',col:'c',march:'m',square:'#',open:'o',limb:'l',mass:'M',spread:'S'}[u.form]||'h')+'\x1b[0m ':' '+S.land(x,y)+'   '}console.log(r)}}}}}
for(const k in tot)console.log(k.padEnd(9),'count',tot[k].slice(0,2).map(v=>(v/N).toFixed(1)).join(' / '),' damage',tot[k].slice(2).map(v=>(v/N).toFixed(1)).join(' / '));
