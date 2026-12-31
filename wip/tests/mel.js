// pictures of a melee on one tile and of the eight facings, plus the clicks that go with them
const {up}=require('./h');(async()=>{const o=await up({dpr:1}),{p,errs}=o,ok=(c,m)=>console.log(c?'ok  ':'FAIL',m);
await p.addInitScript(()=>{window.GB_BLIND=1;try{localStorage.setItem('gb-seen','1');localStorage.setItem('gb-gfx','"medium"');localStorage.setItem('gb-opts',JSON.stringify({me:'fr',foe:'gb',gold:1200,level:.7,list:null,map:'velden'}))}catch{}});
await p.goto(o.url);await p.waitForSelector('#tGo',{timeout:50000});await p.click('#tGo');await p.click('#sGo');await p.waitForFunction(()=>GB.mode==='deploy');await p.click('#bGo');await p.waitForFunction(()=>GB.mode==='plan'&&!GB.busy);
// set the scene
await p.evaluate(()=>{const S=RULES,g=GB.g,m=g.units.filter(u=>u.side===0),e=g.units.filter(u=>u.side===1);for(const u of g.units)S.lift(g,u);const put=(u,x,y,form,f)=>{u.form=form;u.f=f;S.drop(g,u,x,y)};const inf=l=>l.filter(u=>S.typeOf(u).cls==='inf');const a=inf(m),b=inf(e);
put(a[0],6,7,'line',0);put(b[0],6,6,'line',4);put(a[1],8,7,'col',0);put(b[1],8,7,'line',4);put(a[2],8,7,'col',0);put(a[3],4,7,'line',1);put(b[2],10,6,'line',5);put(a[4]||m.find(u=>u.x<0||S.typeOf(u).horse),2,7,'line',7);
for(const u of g.units)if(!(g.front.includes(u.id)||g.back.includes(u.id)||g.att.includes(u.id)||g.att2.includes(u.id)))u.dead=true;GB.table.sync(g);window.A=a[0].id;window.M=a[1].id});
await p.evaluate(()=>{const g=GB.g;localStorage.setItem('gb-save',JSON.stringify({g:{...g,front:[...g.front],back:[...g.back],att:[...g.att],att2:[...g.att2]},ways:13,opts:{me:'fr',foe:'gb',gold:1200,level:.7,map:'velden'},stats:[{hit:0,lost:0,orders:0},{hit:0,lost:0,orders:0}]}))});await p.reload();await p.waitForFunction(()=>window.GB&&GB.mode==='plan'&&!GB.busy,null,{timeout:50000});
const pos=(x,y)=>p.evaluate(([x,y])=>{const Q=64;return GB.table.screen((x+.5)*Q,GB.table.land.foot((x+.5)*Q,(y+.5)*Q),(y+.5)*Q)},[x,y]);const paint=()=>p.evaluate(()=>{for(let i=0;i<4;i++)GB.paint()});
const D=await p.evaluate(()=>({mode:GB.mode,busy:GB.busy,plan:typeof GB.plan}));console.log(JSON.stringify(D));
await p.evaluate(()=>{const t=GB.table,w=t.whole;Object.assign(t.goal,{d:w.d*.55,x:6.4*64,z:7*64});Object.assign(t.rig,t.goal)});await p.waitForTimeout(500);await paint();await p.screenshot({path:__dirname+'/m1.png'});
let q=await pos(8,7);await p.mouse.click(q[0],q[1]);await p.waitForTimeout(200);console.log('picked',await p.evaluate(()=>[GB.sel,window.M]),await p.locator('#cmd small').textContent().catch(()=>'-'));await paint();await p.screenshot({path:__dirname+'/m2.png'});
console.log(errs);await o.done()})().catch(e=>{console.log(String(e).slice(0,500));process.exit(1)})
