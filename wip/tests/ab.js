const s=require('fs').readFileSync('/home/user/paper-towers/sim.js','utf8');
new Function(s+`;for(const k in TOWERS)console.log(k,TOWERS[k].br.map(b=>b.ab.map(a=>a.k+'='+a.name+' ('+a.hint+')').join('; ')).join(' | '))`)();
