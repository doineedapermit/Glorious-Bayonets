const fs=require('fs'),M=require('./maps.js');let s=fs.readFileSync('doc.md','utf8');
for(const k in M)s=s.replace('@'+k+'@','```\n'+M[k].rows.join('\n')+'\n```');
s=s.replace('@data@','```js\n'+Object.entries(M).map(([k,m])=>k+': '+JSON.stringify({goals:m.goals,a:m.a,late:m.late,b:m.b})).join('\n\n')+'\n```');
fs.writeFileSync('suvorov.md',s);console.log(s.length,(s.match(/@\w+@/g)||[]));
