const S=require('/home/user/glorious-bayonets/sim.js');
function mk(A,B,pos){const g=S.newGame([A,B],['fr','ru'],'velden','fair');g.front.fill(-1);g.back.fill(-1);g.units.forEach((u,i)=>{const p=pos[i];Object.assign(u,{x:p[0],y:p[1],form:p[2],f:p[3]});const k=u.y*S.W+u.x;if(g.front[k]>=0){g.back[k]=u.id;u.back=true}else g.front[k]=u.id});g.gen=[-1,-1];return g}
const s=u=>`${u.hp}/${u.coh}`;
// weak unit still fires at full strength
{const g=mk(['frLine'],['ruLine'],[[0,8,'line',0],[0,7,'line',4]]);const[a,b]=g.units;console.log('full',S.shotDamage(g,a,b));a.hp=1;a.coh=0;console.log('100 men, morale 0:',S.shotDamage(g,a,b),'charge',S.chargeDamage(g,a,b));}
// 12pdr massed alone from 450 & 750 m at line for 15 turns, fair, with 1 and 2 batteries, per formation
for(const n of [1,2])for(const [d,f] of [[3,'line'],[5,'line'],[5,'col'],[3,'square']]){const g=mk(Array(n).fill('frGun'),['ruLine'],[...Array(n).keys()].map(i=>[5-i,9,'mass',0]).concat([[5,9-d,f,4]]));const t=g.units[n];let c=0;for(let i=0;i<12&&!t.dead;i++){g.over=null;S.resolve(g,[[{k:'fire',us:[...Array(n).keys()],t:n,x:5,y:9-d}],[]]);c++}console.log(n+' battery d'+d,f,'after',c,'turns:',s(t))}
// reserve behind untouched
{const g=mk(['frGun'],['ruLine','ruLine'],[[0,9,'mass',0],[0,7,'col',4],[0,7,'col',4]]);for(let i=0;i<5;i++){g.over=null;S.resolve(g,[[{k:'fire',us:[0],t:1,x:0,y:7}],[]])}console.log('front',s(g.units[1]),'reserve behind',s(g.units[2]))}
