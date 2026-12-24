// Throws random and illegal orders at the rules, then compares the AI levels: node tools/check.js
const AI=require('../ai.js'),S=require('../sim.js');
// invariants + skill ladder
let bad=0,n=0;const N=Object.keys(S.NATIONS);const W=S.W;
function chk(g){for(const u of g.units){const k=u.y*W+u.x;if(u.dead){if(g.front.includes(u.id)||g.back.includes(u.id))bad++,console.log('dead on board',u.id);}else if(!(u.back?g.back[k]===u.id:g.front[k]===u.id))bad++,console.log('lost',u.id,u.back,g.front[k],g.back[k]);if(!u.dead&&u.foe>=0&&g.units[u.foe].dead)bad++,console.log('foe dead');if(u.coh<0||(!u.dead&&u.hp<=0))bad++,console.log('neg')}for(let k=0;k<g.front.length;k++){if(g.back[k]>=0&&g.front[k]<0)bad++,console.log('back alone');if(g.back[k]>=0&&g.units[g.back[k]].side!==g.units[g.front[k]].side)bad++,console.log('mixed')}}
const R=(()=>{let s=5;return()=>(s=s*48271%2147483647)/2147483647})(),pick=a=>a[R()*a.length|0];
function junk(g,side){const o=[];for(let i=0;i<14;i++){const u=pick(g.units.filter(u=>u.side===side)),v=pick(g.units),r=R();if(!u.dead&&r<.5){const q=[...S.reach(g,u).values()];if(q.length)o.push({k:'move',us:[u.id,...S.brigade(g,u).map(x=>x.id).filter(i=>i!==u.id)],from:[u.x,u.y],path:pick(q),f:R()*4|0});}else o.push(pick([{k:'form',us:[u.id],form:pick(Object.keys(S.FORMS)),f:R()*4|0},{k:'swap',us:[u.id]},{k:'hold',us:[u.id]},{k:'fire',us:[u.id],t:v.id,x:v.x,y:v.y},{k:'charge',us:[u.id],ts:[v.id]}]));}return o}
for(let i=0;i<120;i++){const a=pick(N),b=pick(N),g=S.newGame([AI.army(a,1600,i),AI.army(b,1600,i+7)],[a,b]);while(!g.over){S.resolve(g,[junk(g,0),i%2?junk(g,1):AI.plan(g,1,{seed:i})]);chk(g);n++}}
console.log('turns checked',n,'bad',bad);
const L=(x,y)=>{let w=0,m=0;for(let i=0;i<60;i++){const a=N[i%4],b=N[(i>>2)%4],f=i%2,g=S.newGame([AI.army(a,1600,i),AI.army(b,1600,i+7)],[a,b]);while(!g.over)S.resolve(g,[AI.plan(g,0,{seed:i,level:f?y:x}),AI.plan(g,1,{seed:i+3,level:f?x:y})]);w+=g.over.win<0?.5:(g.over.win===0)!==!!f?1:0;m++}return (w/m*100).toFixed(0)+'%'};
console.log('normal beats easy',L(.7,.3),' hard beats normal',L(1,.7));
