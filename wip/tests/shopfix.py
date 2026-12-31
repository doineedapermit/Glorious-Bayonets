import sys
B=sys.argv[1]
s=open(B+'/desk.js').read()
for a,b in [
("wing = opts.wing === 1 ? 1 : 0, order = all_.filter(k => !!TYPES[k].foot === !wing)","ARMS = [['Foot', 'inf', t => t.foot], ['Horse', 'cav', t => t.horse], ['Guns', 'gun', t => t.gun]], wing = ARMS[opts.wing] ? opts.wing : 0, order = all_.filter(k => ARMS[wing][2](TYPES[k]))"),
("[['Foot', 'inf', t => t.foot], ['Horse and guns', 'cav', t => !t.foot]].map(([s, i, f], w)","ARMS.map(([s, i, f], w)"),
('<div class="cards" data-n="${order.length}">','<div class="cards" style="--wide:${Math.max(order.length > 4 ? 3 : 2, Math.ceil(order.length / 2))};--tall:${Math.max(3, Math.ceil(order.length / 2))}">'),
]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(B+'/desk.js','w').write(s)
s=open(B+'/style.css').read()
s+='''
/* however many regiments a nation has, they all fit: two rows on a wide screen, two columns on a tall one */
.cards.cards{grid-template-columns:repeat(var(--wide),minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))}.cards .unit{overflow:hidden}
@media(max-width:699px) and (min-height:520px){.cards.cards{grid-template-columns:1fr 1fr;grid-template-rows:repeat(var(--tall),minmax(0,1fr))}}
'''
open(B+'/style.css','w').write(s)
