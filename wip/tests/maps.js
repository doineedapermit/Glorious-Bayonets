// side 0 (player) at the bottom. units: [type,x,y,f?] ; late: [turn,type,x,y]
module.exports={
kinburn:{rows:['DDDDF.....FDDDD','DDDDF.E.E.FDDDD','DDDF.......FDDD','DDDF.E.E.E.FDDD','DDDF.......FDDD','DDDF..E.E..FDDD','DDDF.......FDDD','DDDF.E...E.FDDD','DDDF.......FDDD','DDDFAAAGAAAFDDD','DDDF..VRV..FDDD'],
goals:[[7,3,2,1,'The middle trenches'],[7,0,2,1,'The landing beach'],[7,9,1,0,'The fortress gate']],
a:{inf:[[9,8],[8,8],[6,8],[7,8]],gun:[[7,10]]},late:[[5,'inf',7,10],[5,'cav',3,10],[5,'cav',3,10],[6,'cav',7,10],[6,'cav',7,10]],
b:{inf:[[6,5],[8,5],[5,3],[7,3],[9,3],[6,1],[8,1],[7,1],[5,7],[9,7]]}},
rymnik:{rows:['SSSSSSSBSSSSSSS','.......R.......','...WW.WRWWW....','..WWEEEREEWW...','.......R.......','.......R...V...','.C.....R.......','.CC....R...EE..','....S..R....W..','....S..R.......','.......R.......'],
goals:[[6,3,2,1,'The forest earthworks'],[11,7,1,1,'The Turkish camp'],[3,8,2,0,"Coburg's ground"]],
a:{inf:[[2,8],[3,8],[2,9],[3,9],[9,9],[10,9],[11,9],[12,9],[10,10]],gun:[[3,10],[11,10]],cav:[[5,9],[8,10],[12,10]]},late:[],
b:{inf:[[4,3],[5,3],[6,3],[8,3],[9,3],[11,7],[12,7]],gun:[[6,4],[8,4]],cav:[[1,5],[2,4],[3,5],[12,4],[13,5]]}},
izmail:{rows:['.......R.......','.....OOOOO.....','....OAAAAAO....','...OAA.V.AGR...','..OAA.V..VAAO..','.OAA.V.R.V.AAO.','RGA..V.R.V..AGR','OAA.V..R..V.AAO','RGE.V..R..VH.AO','OA...........AO','DDDDDDDDDDDDDDD'],
goals:[[7,2,1,1,'The north bastion'],[7,6,2,1,'The town square'],[1,6,1,1,'The Khotin gate'],[13,6,1,1,'The Kiliya gate']],
a:{inf:[[0,9],[0,7],[1,5],[4,1],[5,0],[11,2],[13,4],[14,5],[14,7]],gun:[[3,0]]},late:[[3,'inf',4,9],[3,'inf',7,9],[3,'inf',10,9],[6,'cav',0,6]],
b:{inf:[[1,9],[2,6],[3,5],[5,2],[8,2],[12,5],[12,6],[13,8],[7,6],[7,3]],gun:[[2,8],[7,2],[11,8]],cav:[[8,7]]}},
tidone:{rows:['.......R.......','..W....R....W..','.......R..V....','SSSFSSSBSSSFSSS','.......R...V...','..C....R....C..','..CC..VRV..CC..','.......R.......','...W...R...W...','.......R.......','......VRV......'],
goals:[[7,3,2,-1,'The Tidone bridge'],[7,6,2,0,'Sarmato'],[11,4,1,0,'Veratto']],
a:{inf:[[6,6],[8,6],[11,4]],gun:[[7,6]],cav:[[4,7]]},late:[[2,'inf',7,10],[2,'cav',12,10],[3,'inf',7,10],[3,'inf',7,10],[4,'cav',7,10],[5,'inf',7,10],[5,'inf',7,10],[6,'inf',7,10],[6,'gun',7,10]],
b:{inf:[[4,2],[5,2],[6,2],[8,2],[9,2],[10,2],[12,2],[13,2]],gun:[[6,1]],cav:[[3,1],[11,1]]}},
devil:{rows:['KKKK.R.KDKKKKKK','KKK..R..DKKKKKK','KKKKKXKKDKKKKKK','KKT..R.DDKTKKKK','KT..HR.D.KTTKKK','KT...RRBR.TTKKK','KTT.KK.DRKKTKKK','KKTTKDDKUKTTKKK','KKKT.DKKRK.TKKK','K.TT.F..R...TKK','K....F.RR....KK'],
goals:[[7,5,2,1,"The Devil's Bridge"],[8,6,1,1,'The tunnel mouth'],[5,1,2,1,'The road to Altdorf']],
a:{inf:[[8,9],[8,10],[7,10],[4,9],[4,10],[2,10],[10,9],[11,9]],gun:[[9,10]]},late:[],
b:{inf:[[8,6],[7,5],[5,5],[4,4],[3,5],[5,1]],gun:[[8,5]]}},
ikan:{rows:['.........R.....','....H....R.....','..W......R..W..','.........R.....','...W.....R...W.','.........R.....','.W.......R..W..','......EEER.....','.......E.R.....','..HHHHHHHRHHH..','...VVV.VVRVV...'],
goals:[[7,7,1,0,'The hollow'],[9,0,2,1,'The Turkistan road']],
a:{inf:[[6,7],[6,7],[8,7],[8,7],[7,8],[7,8]],gun:[[7,7]]},late:[[14,'inf',9,0],[14,'inf',8,0]],
b:{inf:[[5,9],[7,9],[9,9],[11,9]],gun:[[4,9],[8,9],[12,9]],cav:[[2,7],[12,7],[2,5],[12,5],[6,3],[10,3],[8,2]]}}};
if(require.main===module){const M=module.exports,ok=(c,l,r)=>'DK'.includes(l)?0:l==='V'?c==='inf':'EA'.includes(l)?c!=='cav':'MT'.includes(l)?c==='inf'&&r:'OUX'.includes(l)?c==='inf':1;
for(const k in M){const m=M[k];m.rows.length===11||console.log(k,'ROWS');m.rows.forEach((r,i)=>r.length===15||console.log(k,i,r.length));const at=(x,y)=>m.rows[y][x],cnt={};
const put=(c,[x,y],w)=>{ok(c,at(x,y),k==='devil')||console.log(k,w,c,x,y,at(x,y));const q=x+','+y;cnt[q]=(cnt[q]||'')+w;if(new Set(cnt[q]).size>1||cnt[q].length>2)console.log(k,'crowd',q,cnt[q])};
for(const w of ['a','b'])for(const c in m[w])m[w][c].forEach(p=>put(c,p,w));m.late.forEach(([t,c,x,y])=>ok(c,at(x,y),1)||console.log(k,'late',c,x,y,at(x,y)));
const bfs=(s,rug,diag)=>{const seen=new Set([s+'']),q=[s];while(q.length){const[x,y]=q.shift();for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!diag&&a&&b)continue;const X=x+a,Y=y+b;if(X<0||Y<0||X>14||Y>10||seen.has(X+','+Y)||!ok('inf',at(X,Y),rug))continue;seen.add(X+','+Y);q.push([X,Y])}}return seen};
const n=w=>Object.values(m[w]).reduce((s,l)=>s+l.length,0);
console.log(k,'units',n('a'),'+',m.late.length,'vs',n('b'),m.goals.map(g=>g[4]+':'+m.a.inf.map(p=>+bfs(p,false,false).has(g[0]+','+g[1])).join('')+'/'+m.a.inf.map(p=>+bfs(p,true,true).has(g[0]+','+g[1])).join('')).join(' | '));}}
