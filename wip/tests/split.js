const fs=require('fs'),P='/home/user/paper-towers/';const [Coop,S]=new Function(fs.readFileSync(P+'sim.js','utf8')+fs.readFileSync(P+'coop.js','utf8')+';return[Coop,{MAPS,KINDS,MODES,ended,towerAt,autoPlay,PLANS}]')();
let seed=+process.argv[2]||1;const r=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

for(let run=0;run<8;run++){let t=0,cut=false,wire=[];const ids=['AAAA','BBBB','CCCC'],box={},pick={map:run%8,mode:'endless',diff:'regular'};
const hostFor=id=>{if(cut)return id==='AAAA'?'AAAA':'BBBB';return after?'BBBB':'AAAA'};let after=false;
const mk=id=>new Coop.Team({me:id,race:'R',host:()=>hostFor(id),gone:x=>x!==id&&cut&&(x==='AAAA'||id==='AAAA'),now:()=>t,onDone(){},send:m=>{const j=JSON.stringify({...m,id});for(const o of ids)if(o!==id&&!(cut&&(o==='AAAA'||id==='AAAA')))wire.push([t+80,o,j])}});
for(const i of ids){box[i]=mk(i);box[i].start(pick,ids)}
for(let f=0;f<7000;f++){t+=16.67;if(f===2000){cut=true;after=true}if(f===4000)cut=false;const w=wire.filter(w=>w[0]<=t);wire=wire.filter(w=>w[0]>t);for(const x of w)box[x[1]].hear(JSON.parse(x[2]));for(const i of ids){box[i].update(.01667);if(f<6700&&r()<.03){const p=r()*15|0;box[i].ask([['b',p,S.KINDS[r()*8|0]],['b',p,'mg'],['u',p,0],['w'],['n']][r()*5|0])}}}
const L=box.BBBB.T,ok=['AAAA','CCCC'].every(i=>box[i].T.g.wave===L.g.wave&&box[i].T.g.towers.length===L.g.towers.length&&L.tick-box[i].T.tick<90&&!box[i].lost);console.log(ok?'ok  ':'FAIL','host drops 33s and returns',run,'on',L.on.join(),'towers',ids.map(i=>box[i].T.g.towers.length).join(),'purse kept',L.purse.AAAA>=0)}
