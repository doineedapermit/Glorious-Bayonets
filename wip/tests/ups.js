// same nation, same points: one side spends some of them on one upgrade for several regiments. 50% means the price is fair. node ups.js part seconds out
const S=require('/home/user/glorious-bayonets/sim.js'),AI=require('/home/user/glorious-bayonets/ai.js');const [,,part,sec,out]=process.argv;const N=['fr','gb','ru','ot'],U=Object.keys(S.UPS),end=Date.now()+sec*1e3,r=[];const strip=l=>l.map(S.plain);
for(let q=+part*1000;Date.now()<end;q++){const w=U[q%U.length],n=N[(q/U.length|0)%4],m=['velden','orlau'][q>>1&1],side=(q/7|0)&1;
let A=strip(AI.army(n,1600,q)),B=strip(AI.army(n,1600,q+500)),left=1600-A.reduce((a,k)=>a+S.TYPES[k].cost,0),k=0;const can=()=>A.map((k,i)=>[k,i]).filter(([k])=>!k.includes('+')&&S.upsOf(k).includes(w));
while(k<4&&can().length){const c=S.UPS[w].cost;if(left<c){const i=A.map((k,i)=>[k,i]).filter(([k])=>!S.upsOf(k).includes(w)||k.length&&A.length>8).sort((a,b)=>S.TYPES[a[0]].cost-S.TYPES[b[0]].cost)[0];if(!i||k)break;left+=S.TYPES[i[0]].cost;A.splice(i[1],1);continue}const [x,i]=can()[0];A[i]=x+'+'+w;left-=c;k++}
if(!k)continue;const g=S.newGame(side?[B,A]:[A,B],[n,n],m,'fair',[[],[]]);while(!g.over)S.resolve(g,[AI.plan(g,0,{seed:q}),AI.plan(g,1,{seed:q+3})]);r.push([w,k,g.over.win===side?1:0,A.reduce((a,k)=>a+S.TYPES[k].cost,0),B.reduce((a,k)=>a+S.TYPES[k].cost,0)])}
require('fs').writeFileSync(out,JSON.stringify(r));
