// Runs a battle from its historical deployment. node play.js [script|ai|s0|s1] battle|all games [verbose]   (ENGINE=folder of sim.js)
const path=require('path'),E=process.env.ENGINE||path.join(__dirname,'copy'),S=require(path.join(E,'sim.js')),AI=require(path.join(E,'ai.js'));
let ILL=0;const {B,STAND}=require('./src/setup.js');
// plain regiments for the countries still being designed: no traits, morale 4
for(const k of ['GBH','GBW'])if(process.env[k])globalThis[k]=1;if(process.env.GBY)globalThis.GBY=+process.env.GBY;const NEUTRAL={auLine:1,prLine:1};for(const k in STAND)if(!S.TYPES[k]){const t=S.TYPES[STAND[k]],c=Object.create(Object.getPrototypeOf(t));Object.defineProperties(c,Object.getOwnPropertyDescriptors(t));if(NEUTRAL[k])c.coh=4;S.TYPES[k]=c;}
// ---- the few hooks a scenario needs (see design.md): marching squares, breached redoubt, own breaking point
const speed0=S.speedOf;
function use(id){const b=B[id];if(!S.MAPS['h_'+id]){const m={name:id,text:'',rows:b.rows,goals:b.goals,goal:b.goal,last:b.last,cap:b.cap};if(b.sq)m.sq=b.sq;if(b.yield)m.yields=b.yield;if(b.breach)m.breach=1;S.MAPS['h_'+id]=m;}return b;}
function start(id,o={}){const b=use(id),list=[[],[]],info=[];
 b.u.forEach((l,s)=>l.forEach(u=>list[s].push({t:0,u})));b.late.forEach(([t,s,u])=>list[s].push({t,u}));
 const g=S.newGame(list.map(l=>l.map(e=>e.u[1])),b.nations,'h_'+id,b.sky,b.skills);g.front.fill(-1);g.back.fill(-1);
 const pool=[0,1].map(s=>list[s].slice());for(const u of g.units){const l=pool[u.side],i=l.findIndex(e=>e.u[1]===u.k),e=l.splice(i,1)[0],[n,k,x,y,men,real,form,f]=e.u;u.name=n;u.x=u.y=-1;info[u.id]={n,men,real,t:e.t,x,y,side:u.side,ord:list[u.side].indexOf(e)};
  if(form)u.form=form;else u.form=S.typeOf(u).gun?'limb':S.typeOf(u).horse?'cline':'col';if(f!=null)u.f=f;
  if(!S.formsOf(S.typeOf(u)).includes(u.form))throw id+' '+n+' form '+u.form;
  if(e.t){u.left=u.back=true;}else{const c=S.land(x,y),own=S.at(g,x,y);if(!S.on(x,y)||!S.allows(S.typeOf(u),c)||own&&(own.side!==u.side||S.behind(g,own))){console.log('ILLEGAL',id,n,x,y,c);ILL++;continue;}S.drop(g,u,x,y);if(f!=null)u.f=f;}}
 g.gen=[0,1].map(s=>S.seat(g,s));g.info=info;g.exit=0;g.battle=b;g.extra=[0,0];if(process.env.STAFF)g.staff=1;g.miss=[0,0];g.toll=(u,d)=>{if(d>0){const i=g.info[u.id],T=S.typeOf(u),v=i.men*Math.min(d,u.hp+d)/T.hp;if(u.run)g.miss[u.side]+=v;}};return g;}
const idle=(g,u)=>(g.battle.still||[]).some(q=>q.side===u.side&&g.turn>=q.from&&g.turn<=q.to&&member(q.who,g.info[u.id].n));
function arrive(g){for(const u of g.units){const i=g.info[u.id];if(!i.t||i.in||g.turn<i.t)continue;let best=null;for(let r=0;r<4&&!best;r++)for(let dx=-r;dx<=r&&!best;dx++){const x=i.x+dx,y=i.y;if(!S.on(x,y)||!S.allows(S.typeOf(u),S.land(x,y)))continue;const o=S.at(g,x,y);if(!o||o.side===u.side&&!S.behind(g,o)&&o.foe<0)best=[x,y];}if(!best)continue;i.in=1;u.left=false;u.back=false;u.form=S.typeOf(u).gun?'limb':S.typeOf(u).horse?'cline':'col';S.drop(g,u,...best);}}
// ---- standing orders -> orders of one turn
const D=(a,b,x,y)=>Math.max(Math.abs(a-x),Math.abs(b-y));
function face(u,x,y,foes){let b=u.f,bv=-9;for(let f=0;f<8;f++){const[fx,fy]=S.FACE[f];let v=f===u.f?.02:0;for(const e of foes){const dx=e.x-x,dy=e.y-y,d=Math.max(Math.abs(dx),Math.abs(dy));if(!d||d>7)continue;const a=dx*fx+dy*fy,c=Math.abs(dx*fy-dy*fx);v+=(a>0&&a>=c?1:a>=0&&c>a?.15:-.5)/(d*d);}if(v>bv+1e-6){bv=v;b=f;}}return b;}
const FIELD=new Map();function field(id,k,x,y){const key=id+k+x+','+y;let d=FIELD.get(key);if(d)return d;const W=S.W,H=S.H,T=S.TYPES[k];d=new Float32Array(W*H).fill(99);d[y*W+x]=0;const l=[[x,y]];for(let n=0;n<l.length;n++){const[a,b]=l[n],v=d[b*W+a];for(const[p,q]of S.ALL8){const X=a+p,Y=b+q;if(!S.on(X,Y)||!S.allows(T,S.land(X,Y)))continue;const c=v+(p&&q?1.6:1)+('SFWMT'.includes(S.land(X,Y))&&!T.has.rugged?1.5:0);if(d[Y*W+X]>c+1e-6){d[Y*W+X]=c;l.push([X,Y]);}}}FIELD.set(key,d);return d;}
const member=(w,n)=>/\d/.test(w)?(w.match(/[A-Z][0-9A-D]?/g)||[]).some(p=>p.length>1?p===n:p===n[0]):w.includes(n[0]);
function orders(g0,side,o){const g=S.clone(g0),b=g0.battle,T=g.turn,used=new Set(),mans=[],W=S.W;let left=S.capOf(g,side);
 const live=u=>!idle(g0,u)&&u.side===side&&!u.dead&&!u.left&&u.x>=0&&!u.run,foes=g.units.filter(u=>u.side!==side&&!u.dead&&!u.left&&u.x>=0),acts=[];
 for(const d of b.script[side]){if(T<d.from||T>d.to||o.script===false)continue;const grp=g.units.filter(u=>u.side===side&&member(d.who,g0.info[u.id].n)).sort((p,q)=>g0.info[p.id].ord-g0.info[q.id].ord);
  grp.forEach((u,j)=>{if(!live(u)||used.has(u.id))return;used.add(u.id);const i=g0.info[u.id],TT=S.typeOf(u);let to=d.to0?0:null;
   to=Array.isArray(d.at||null)?d.at[j%d.at.length]:null;if(!to&&d.pos)to=d.pos[j%d.pos.length];if(!to&&d.by)to=[Math.max(0,Math.min(W-1,i.x+d.by[0])),Math.max(0,Math.min(S.H-1,i.y+d.by[1]))];if(!to)to=[u.x,u.y];acts.push({u,d,to});});}
 // maneuvers
 for(const a of acts){const{u,d}=a,[tx,ty]=a.to,TT=S.typeOf(u);if(!S.canMan(u)||u.foe>=0)continue;if(TT.gun&&foes.some(t=>S.canShootAt(g,u,t.x,t.y)))continue;
  const near=foes.reduce((m,t)=>Math.min(m,S.dist(t,u)),99),fl=field(b===B[g.map.slice(2)]?g.map:'',u.k,tx,ty),here=fl[u.y*W+u.x],charge=d.do==='assault'&&!TT.gun&&foes.some(t=>S.canCharge(g,u,t)&&good(g,u,t));let want=null;
  const okf=f=>S.formsOf(TT).includes(f);let fight=d.form&&okf(d.form)?d.form:TT.gun?'mass':TT.horse?'cline':TT.hp<6?'open':'line';
  if(TT.gun&&u.form==='limb'&&near<=4){want={k:'form',us:[u.id],form:'mass',f:face(u,u.x,u.y,foes)};mans.push(want);S.ahead(g,want);continue;}if(charge)continue;const horseNear=foes.some(t=>S.typeOf(t).horse&&S.dist(t,u)<=3)&&!foes.some(t=>!S.typeOf(t).horse&&S.dist(t,u)<=1);
  if(TT.foot&&okf('square')&&horseNear&&fight!=='square'&&d.do!=='form')fight='square';
  const arrived=here<.9||d.do==='stand'&&!d.at&&!d.by||d.do==='form';
  if(arrived){if(u.form!==fight||d.face!=null&&u.f!==d.face||near<=5&&bad(u,foes)){const f=d.face!=null&&near>5?d.face:face(u,u.x,u.y,foes);if(u.form!==fight||f!==u.f)want={k:'form',us:[u.id],form:u.form===fight?null:fight,f};}}
  else{const sq=b.sq&&b.sq[side],go=TT.gun?'limb':TT.horse?u.form:fight==='square'&&sq?'square':fight==='square'?(near<=2?'square':'col'):fight==='open'||fight==='march'?fight:near<=2&&d.do!=='assault'?fight:near<=1&&d.do==='assault'?'line':'col';
   if(u.form!==go&&okf(go)&&!(TT.foot&&near<=2&&u.form==='line'&&go==='col')&&!(TT.gun&&near<=5))want={k:'form',us:[u.id],form:go,f:face(u,u.x,u.y,foes)};
   else{let bp=null,bv=here-.3;for(const[k,p]of S.reach(g,u)){const x=k%W,y=k/W|0;if(S.who(g,x,y,1-side))continue;let v=fl[k]+(S.at(g,x,y)?.4:0);if(d.do==='assault'&&!TT.gun)for(const t of foes)if(D(t.x,t.y,x,y)===1)v-=.35;if(TT.horse&&d.do==='assault'&&!foes.some(t=>D(t.x,t.y,x,y)<=2))v+=.1;if(v<bv-1e-6){bv=v;bp=[p,x,y];}}
    if(bp)want={k:'move',us:[u.id],from:[u.x,u.y],path:bp[0],f:face(u,bp[1],bp[2],foes.length?foes:[])};}}
  if(want){mans.push(want);S.ahead(g,want);if(want.k==='move'&&TT.foot){const n=foes.reduce((m,t)=>Math.min(m,S.dist(t,u)),99),hs=foes.some(t=>S.typeOf(t).horse&&S.dist(t,u)<=2),l=S.lateForms(g,u),f=hs&&l.includes('square')?'square':n<=1&&l.includes('line')?'line':0;if(f){const q={k:'form',us:[u.id],form:f,f:face(u,u.x,u.y,foes)};mans.push(q);S.ahead(g,q);}}}}
 // neighbours who do the same share an order
 const out=[],rel=q=>q.k==='move'?q.path.map(([x,y],j)=>(x-(j?q.path[j-1][0]:q.from[0]))+','+(y-(j?q.path[j-1][1]:q.from[1]))).join(';'):'';
 for(const q of mans){const u=g0.units[q.us[0]],c=S.typeOf(u);const h=out.find(p=>{const v=g0.units[p.us[0]];return p.k===q.k&&p.f===q.f&&p.form===q.form&&rel(p)===rel(q)&&S.typeOf(v).cls===c.cls&&v.form===u.form&&p.us.length<S.NATIONS[c.n].brigade&&p.us.some(i=>S.dist(g0.units[i],u)<=1);});if(h)h.us.push(q.us[0]);else out.push(q);}
 // fire and charges
 const fires=[];for(const{u,d}of acts){if(!S.canFire(u)||u.foe>=0||u.back||S.typeOf(u).has.cumber&&u.mv)continue;let bst=null;for(const t of foes){if(t.dead||t.back)continue;if(S.FORMS[u.form].shot&&t.foe<0&&S.canShootAt(g,u,t.x,t.y)){const v=S.shotDamage(g,u,t)*(t.run?.5:1)+(t.coh<=2?.5:0)-(S.typeOf(u).gun&&S.typeOf(t).gun?.6:0);if(v>0&&(!bst||v>bst.v))bst={v,o:{k:'fire',us:[u.id],t:t.id,x:t.x,y:t.y}};}
   if((d.do==='assault'||S.typeOf(u).horse&&d.do==='stand')&&S.canCharge(g,u,t)&&good(g,u,t)){const v=S.chargeDamage(g,u,t)+(d.do==='assault'?1.2:0)+(t.coh<=S.chargeDamage(g,u,t)?1:0);if(!bst||v>bst.v)bst={v,o:{k:'charge',us:[u.id],ts:[t.id],free:S.typeOf(u).has.elan&&!u.used&&u.form==='col'}};}}
  if(!bst&&S.FORMS[u.form].shot&&!u.hold&&d.form!=='march'&&foes.some(t=>S.dist(t,u)<=S.rangeTo(u,t.x,t.y)+2))bst={v:0,o:{k:'hold',us:[u.id]}};if(bst)fires.push(bst);}
 fires.sort((p,q)=>q.v-p.v);const res=[];const push=q=>{const c=S.costOf(g0,q);if(c<=left){left-=c;res.push(q);return 1;}return 0;};
 // the historical general is with his men: ride to the middle of the fight if far
 const all=[...out,...fires.map(f=>f.o)];const keep=Math.max(0,left);for(const q of all.slice(0,99))if(!push(q))break;
 for(const id of used){const u=g0.units[id];u._mv=u.mv;u._sh=u.sh;}
 // the computer fills in the rest
 if(left>0){const h=S.clone(g0);h.units.forEach(u=>{if(used.has(u.id)||idle(g0,u)){u.mv=9;u.sh=9;}});for(const q of AI.plan(h,side,{seed:o.seed})){if(q.us.some(i=>used.has(i))&&q.k!=='lead')continue;if(!push(q))break;}}
 return res;}
// the same standing orders in the newer 'commanding like a general' mode: a directive is one courier per regiment, and lasts
function orders2(g,side,o){const b=g.battle,T=g.turn,used=new Set(),res=[];let left=S.capOf(g,side);g.told=g.told||{};
 if(g.flee!==side)b.script[side].forEach((d,n)=>{if(T<d.from||T>d.to)return;const grp=g.units.filter(u=>u.side===side&&member(d.who,g.info[u.id].n)).sort((p,q)=>g.info[p.id].ord-g.info[q.id].ord);grp.forEach((u,j)=>{if(used.has(u.id)||u.dead||u.left||u.x<0||idle(g,u))return;used.add(u.id);if(g.told[u.id]===n&&(u.q||d.do==='stand'||d.do==='form'))return;const i=g.info[u.id],to=d.at?d.at[j%d.at.length]:d.by?[Math.max(0,Math.min(S.W-1,i.x+d.by[0])),Math.max(0,Math.min(S.H-1,i.y+d.by[1]))]:[u.x,u.y];if(to[0]===u.x&&to[1]===u.y&&g.told[u.id]===n)return;const q=to[0]===u.x&&to[1]===u.y||d.do==='form'?{k:'stay',us:[u.id]}:{k:'go',us:[u.id],at:[to]};const c=S.costOf(g,q);if(c>left)return;left-=c;g.told[u.id]=n;res.push(q);});});
 for(const q of AI.plan(g,side,{seed:o.seed})){if(q.k!=='lead'&&q.us.some(i=>used.has(i)))continue;const c=S.costOf(g,q);if(c>left)break;left-=c;res.push(q);}return res;}
const good=(g,u,t)=>{const d=S.chargeDamage(g,u,t),T=S.typeOf(u);if(d<=0)return false;if(t.run)return true;if(T.horse)return d>=2||S.typeOf(t).gun||S.typeOf(t).horse;return d>=t.coh||S.typeOf(t).gun||t.form==='march'||S.flank(t,u.x,u.y)>0&&d>=t.coh-1||S.typeOf(u).has.rush&&!u.used||u.coh>=3&&t.hp*2<=S.typeOf(t).hp;};
const bad=(u,foes)=>{const n=foes.slice().sort((a,b)=>S.dist(a,u)-S.dist(b,u))[0];return n&&S.flank(u,n.x,n.y)>0;};
function patch(){} 
function ai(g,s,seed){const h=S.clone(g);h.units.forEach(u=>{if(idle(g,u)){u.mv=9;u.sh=9;}});return AI.plan(h,s,{seed});}
function tally(g){return [0,1].map(s=>{let men=0,lost=0,broke=0,gone=0;for(const u of g.units)if(u.side===s){const i=g.info[u.id],T=S.typeOf(u),q=Math.max(0,u.hp)/T.hp;if(g.battle.exit&&s===g.battle.exit.side&&i.t)continue;men+=i.men;lost+=i.men*(1-q);if(u.dead)gone++;else if(u.run||u.done)broke+=i.men*q;}lost+=g.extra[s];if(g.battle.army&&g.battle.army[s])men=g.battle.army[s];return{men,miss:g.miss[s]/men,kw:(lost-g.miss[s])/men,lost:lost/men,broke:broke/men,gone};});}
function play(id,mode,seed,say){const g=start(id),b=g.battle;S.MAP.open=b.breach?{}:null;const ev=[],series=[];let saved=0;const sc=s=>mode==='script'||mode==='s'+s||b.exit&&b.exit.side===s;
 while(!g.over){arrive(g);const T=g.turn;for(const q of b.lose||[]){if(T===q.from){g.gen[q.side]=-1;g.units.forEach(u=>{if(u.side===q.side&&u.coh>1&&!u.dead)u.coh--;});}if(T===q.to+1)g.gen[q.side]=S.seat(g,q.side);}
  if(b.respawn)for(const u of g.units)if(u.side===b.respawn.side&&(u.dead||u.left)){const i=g.info[u.id],Y=S.typeOf(u);u.away=(u.away||0)+1;if(u.away>=b.respawn.after){const o=S.at(g,i.x,i.y);if(o)continue;g.extra[u.side]+=i.men*(1-Math.max(0,u.hp)/Y.hp);Object.assign(u,{away:0,hp:Y.hp,coh:Y.coh,dead:false,left:false,done:false,run:false,back:false,foe:-1,scar:0,tire:0,bog:0,used:false});S.drop(g,u,i.x,i.y);}}
  const TT0=0,own=g.own.slice(),pl=[0,1].map(s=>sc(s)?(g.staff?orders2:orders)(g,s,{seed:seed+9*s}):ai(g,s,seed+9*s)),log=[];S.resolve(g,pl,log);if(b.breach)for(const k in g.town)if(g.town[k]===0&&!S.MAP.open[k]){S.MAP.open[k]=1;ev.push([T,'breach at '+k%S.W+','+(k/S.W|0)]);}
  for(const e of log)if(e.e==='yield')ev.push([T,(e.side?'B':'A')+' gives way']);g.own.forEach((o,i)=>{if(o!==own[i])ev.push([T,b.goals[i].name+' -> '+(o?'B':'A')]);});
  if(b.exit&&T>=b.exit.from){for(const u of g.units)if(u.side===b.exit.side&&!u.dead&&!u.left&&u.y<=b.exit.row&&!g.info[u.id].t&&!S.typeOf(u).gun){S.lift(g,u);u.x=u.y=-1;u.left=u.back=true;u.run=false;saved++;ev.push([T,g.info[u.id].n+' reaches the relief']);}if(g.over||T>=b.last)for(const u of g.units)if(u.side===b.exit.side&&!u.dead&&!u.left&&!g.info[u.id].t&&!S.typeOf(u).gun&&g.units.some(q=>g.info[q.id].t&&!q.dead&&!q.left&&S.dist(q,u)<=1)){saved++;ev.push([T,g.info[u.id].n+' stands beside the relief']);}
   const live=g.units.some(u=>u.side===b.exit.side&&!u.dead&&!u.left&&!g.info[u.id].t&&!S.typeOf(u).gun);if(!live||g.over)g.over={win:saved>=b.exit.need?b.exit.side:saved===b.exit.need-1?-1:1-b.exit.side,why:'exit '+saved};}
  const t=tally(g);series.push(t);if(say)console.log('T'+T,t.map(q=>(q.lost*100).toFixed(0)+'%+'+(q.broke*100).toFixed(0)).join(' vs '),g.own.join(' '),say>1?'\n'+draw(g):'');}
 return{win:g.over.win,why:g.over.why,turns:g.turn-1,t:tally(g),ev,saved,own:g.own.slice(),series};}
function draw(g){const o=[];for(let y=0;y<S.H;y++){let r='';for(let x=0;x<S.W;x++){const u=S.at(g,x,y);r+=u?(u.side?g.info[u.id].n.toLowerCase():g.info[u.id].n)+(u.run?'~':S.engaged(g,u)?'*':' '):' '+S.land(x,y)+' ';}o.push(r);}return o.join('\n');}
module.exports={S,B,start,play,tally,draw};
if(require.main===module){const[,,mode,which,n,say]=process.argv;const pc=x=>(x*100).toFixed(0);for(const id of which==='all'?Object.keys(B):which.split(',')){const R=[];for(let i=0;i<+n;i++)R.push(play(id,mode,1+i*37,+say||0));const w=[0,0,0];R.forEach(r=>w[r.win<0?2:r.win]++);const med=f=>R.map(f).sort((a,b)=>a-b)[R.length>>1];
 console.log(id.padEnd(11),mode,'A/B/draw',w.join('/'),'turns',med(r=>r.turns),'kw/miss/broken A',['kw','miss','broke'].map(k=>pc(med(r=>r.t[0][k]))).join('/'),'B',['kw','miss','broke'].map(k=>pc(med(r=>r.t[1][k]))).join('/'),'why',JSON.stringify(R.reduce((m,r)=>(m[r.why]=(m[r.why]||0)+1,m),{})));if(+n===1||process.env.EV)console.log('   ',R[0].ev.map(e=>e.join(': ')).join(' | '));}}
