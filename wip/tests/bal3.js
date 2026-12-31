const src=require('fs').readFileSync('/home/user/paper-towers/sim.js','utf8');
new Function('console',src+`
console.log(MAPS.map(m=>m.paths.map(p=>p.len|0)));
function run(name,map,plan,mode,diff){const g=newGame(map,mode,diff);let log=[],last=0;for(let s=0;s<30*60*40&&!ended(g)&&g.wave<45;s++){if(!g.wave&&s==30)callWave(g);if(s%15==0)autoPlay(g,plan);step(g,1/30);g.ev.length=0;if(g.wave!=last){last=g.wave;log.push(g.wave+':'+g.lives)}}console.log(MAPS[map].id,mode||'',diff||'',name,'=>',g.won?'WON':'',g.wave,(g.time/60).toFixed(1)+'min',log.filter((_,i)=>i%3==2).join(' '))}
for(let m=0;m<5;m++)PLANS.forEach((p,i)=>run('bot'+i,m,p));
for(const md of ['speed','chest','iron'])PLANS.slice(0,2).forEach((p,i)=>run('bot'+i,0,p,md));
for(const d of ['veteran','brutal'])run('bot1',0,PLANS[1],'endless',d);
`)(console);
