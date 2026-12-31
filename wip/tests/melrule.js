// small set scenes for the melee rules
const R='/home/user/glorious-bayonets/',S=require(R+'sim.js'),A=require('assert');S.use('velden');
const mk=(l)=>{const g=S.newGame([l.filter(q=>q[4]===0).map(q=>q[0]),l.filter(q=>q[4]===1).map(q=>q[0])],['fr','gb'],'velden');for(const u of g.units)S.lift(g,u);const used=new Set();for(const [k,x,y,form,s,f] of l){const u=g.units.find(u=>u.k===k&&u.side===s&&!used.has(u.id));used.add(u.id);u.form=form;u.f=f==null?u.f:f;S.drop(g,u,x,y)}return g};
const mv=(u,...p)=>({k:'move',us:[u.id],from:[u.x,u.y],path:p,f:null}),run=(g,a,b)=>{const L=[];S.resolve(g,[a,b],L);return L};
let g=mk([['frLine',5,7,'col',0],['gbLine',5,5,'col',1]]),[a,b]=g.units;let L=run(g,[mv(a,[5,6])],[mv(b,[5,6])]);
A.equal(a.x+','+a.y,'5,6');A.equal(b.x+','+b.y,'5,6');A(a.foe===b.id&&b.foe===a.id);console.log('same tile: both locked, morale',a.coh,b.coh,'health',a.hp,b.hp);
const t0=[a.coh+a.hp,b.coh+b.hp];run(g,[],[]);A.equal(a.coh+a.hp,t0[0]-1);A.equal(b.coh+b.hp,t0[1]-1);console.log('next turn each loses 1 and nobody rallies');
const out=[...S.reach(g,a).keys()].map(k=>[k%15,k/15|0].join());console.log('can step back to',out);run(g,[mv(a,[5,7])],[]);A(a.foe<0&&b.foe<0&&a.y===7&&b.y===6);console.log('stepped back, both free');
g=mk([['frLine',5,7,'col',0],['gbLine',5,6,'line',1]]);[a,b]=g.units;run(g,[{k:'charge',us:[0],ts:[1]}],[]);A(a.y===6&&a.foe===1);console.log('charge: on their tile',a.coh+a.hp,b.coh+b.hp);
g=mk([['frLine',5,8,'col',0],['gbLine',6,7,'col',1]]);[a,b]=g.units;run(g,[mv(a,[5,7],[5,6])],[mv(b,[5,7])]);A(a.foe===1&&a.x===5&&a.y===7,'crossing');console.log('caught on the way: locked');
g=mk([['frLine',5,7,'col',0],['gbLine',5,6,'col',1]]);[a,b]=g.units;run(g,[mv(a,[5,6])],[mv(b,[5,7])]);A(a.foe===1&&a.y===b.y);console.log('head on: locked at',a.x,a.y);
g=mk([['frLine',5,7,'col',0],['gbLine',5,6,'col',1]]);[a,b]=g.units;run(g,[mv(a,[5,6])],[mv(b,[5,5])]);A(a.foe<0&&a.y===6&&b.y===5);console.log('follows one that leaves: no fight');
g=mk([['frLine',5,8,'col',0],['gbLine',4,7,'col',1]]);[a,b]=g.units;run(g,[null,mv(a,[5,7],[5,6])].filter(Boolean),[mv(b,[5,7],[5,8])]);console.log('both through one tile:',a.foe,a.x,a.y,b.x,b.y);
g=mk([['frLine',5,7,'col',0],['gbLine',5,6,'col',1]]);[a,b]=g.units;run(g,[{k:'charge',us:[0],ts:[1]}],[{k:'charge',us:[1],ts:[0]}]);A(a.foe===1&&a.coh+a.hp===b.coh+b.hp);console.log('both charge: same loss',a.coh+a.hp,b.coh+b.hp);
g=mk([['frLine',5,7,'col',0],['frLine',4,6,'col',0,1],['gbLine',5,6,'line',1]]);let c;[a,c,b]=g.units;if(c.x!==4)[a,c]=[c,a];c.f=2;run(g,[{k:'charge',us:[a.id],ts:[b.id]},{k:'charge',us:[c.id],ts:[b.id]}],[]);A(c.back||b.dead);console.log('second joins as reserve; enemy left',b.coh+b.hp,'melee hits',S.meleeDamage(g,a));
