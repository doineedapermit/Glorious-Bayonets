// compares every battle with history. node accuracy.js nScript nAI ids  -> JSON lines. Tolerance: README of design.md
const P=require('./play.js'),{H}=require('./src/setup.js');const[,,nS,nA,ids]=process.argv,med=l=>l.slice().sort((a,b)=>a-b)[l.length>>1],pc=x=>Math.round(x*100);
const judge=(v,r)=>{if(!r)return '-';const[a,b]=r;if(v>=a-.04&&v<=b+.04||v>=a/1.33&&v<=b*1.33)return 'close';return v>=a/2.5&&v<=b*2.5||v>=a-.1&&v<=b+.1?'off':'wrong';};
const jt=(v,[a,b])=>v>=a*.75&&v<=b*1.33?'close':v>=a*.5&&v<=b*2?'off':'wrong';
for(const id of (ids||Object.keys(H).join(',')).split(',')){const h=H[id];for(const[mode,n]of[['script',+nS],['ai',+nA]]){if(!n)continue;const R=[];for(let i=0;i<n;i++)R.push(P.play(id,mode,1+i*37));
 const w=[0,0,0];R.forEach(r=>w[r.win<0?2:r.win]++);const o={id,mode,w,turns:med(R.map(r=>r.turns)),kw:[0,1].map(s=>med(R.map(r=>r.t[s].kw))),miss:[0,1].map(s=>med(R.map(r=>r.t[s].miss))),broke:[0,1].map(s=>med(R.map(r=>r.t[s].broke)))};
 const kt=R.map(r=>{if(!h.key)return 0;const e=r.ev.find(e=>e[1]===h.key[0]+' -> '+'AB'[h.key[1]]);return e?e[0]:99;});o.key=med(kt);const share=w[h.win]/n;
 o.j={win:share>=.6?'close':share>=.35?'off':'wrong',kw:[0,1].map(s=>judge(o.kw[s],h.kw[s])),miss:[0,1].map(s=>judge(o.miss[s],h.miss[s])),when:jt(o.turns,h.when),key:!h.key?'-':o.key>=h.key[2]-3&&o.key<=h.key[3]+3?'close':o.key<99?'off':'wrong'};
 o.ev=R[0].ev.map(e=>e.join(' ')).join('; ');console.log(JSON.stringify(o));
 if(process.env.T)console.error(id.padEnd(10),mode.padEnd(6),w.join('/').padEnd(8),'T'+o.turns,o.j.when,'| kw',o.kw.map(pc).join('/'),o.j.kw.join('/'),'| miss',o.miss.map(pc).join('/'),o.j.miss.join('/'),'| key T'+o.key,o.j.key,'| win',o.j.win);}}
