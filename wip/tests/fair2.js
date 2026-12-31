// every pairing played twice with the ends swapped: any difference is the end of the table, not the armies
const R='/home/user/glorious-bayonets/',S=require(R+'sim.js'),AI=require(R+'ai.js'),D=require(R+'duel.js'),N=Object.keys(S.NATIONS),[, ,m,part,sec]=process.argv,T0=Date.now();let w=[0,0],n=0;
const mirror=process.env.MIR;const run=(A,B,na,nb,sa,sb)=>{let g=S.newGame([A,B],[na,nb],m);while(!g.over){const P=[AI.plan(g,0,{seed:sa+g.turn}),AI.plan(D.flip(g),0,{seed:sb+g.turn})];g=D.turn(g,...P).g}return g.over.win};
for(let q=0;Date.now()-T0<sec*1000;q++){const a=N[q%4],b=N[(q>>2)%4],sd=q*17+part*9001,A=AI.army(a,1600,sd+1),B=AI.army(b,1600,sd+2);for(const r of [run(A,B,a,b,sd,sd+7),run(B,A,b,a,sd+7,sd)]){n++;if(r>=0)w[r]++}}
console.log(m,part,n,'host',w[0],'guest',w[1],(w[0]/(w[0]+w[1])*100).toFixed(1)+'%');
