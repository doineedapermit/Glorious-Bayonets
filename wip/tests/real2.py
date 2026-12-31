import os
os.chdir('/home/user/glorious-bayonets')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('art/skies.js',[("sun: [-.74, .52, .42], sunC: [2.75, 2.35, 1.78], sky: [.42, .50, .62], gnd: [.23, .20, .16], haze: [.60, .63, .63, .92], expo: .74, glow: .04, warm: .55, cool: .8, cloud: .4","sun: [-.80, .43, .36], sunC: [3.5, 2.7, 1.75], sky: [.34, .41, .52], gnd: [.19, .16, .125], haze: [.66, .64, .58, .95], expo: .80, glow: .05, warm: .8, cool: .9, cloud: .5")])
ed('art/table.js',[
 ("for (let i = 0; i < 64; i++) { const a = z() * 6.28, d = Math.sqrt(z()) * 40","for (let i = 0, n = this.q.lod > 1 ? 80 : 190; i < n; i++) { const a = z() * 6.28, d = Math.sqrt(z()) * 40"),
 ("s = 9 + z() * 6, col = A.mix('#39442a', '#6a6b3a'","s = (this.q.lod > 1 ? 7 : 4.6) + z() * 3, col = A.mix('#46502f', '#7b7440'"),
 ("6 + R() * 4, 9, 24 + R() * 10, '#dcd6c8', .22, { drag: 1.1, up: .5, in: 1.2, spin: .3 }","9 + R() * 8, 9, 27 + R() * 15, '#d9d4c8', .26, { drag: 1.1, up: .45, in: 1.2, spin: .25, wind: .35 }"),
 ("R() * 2, q * 8, 6 + R()","R() * 2, q * 8, 6 + R()") if False else ("this.kick = min(5, this.kick + 1.7); v.recoil = this.time;","this.kick = min(5, this.kick + 1.7); v.recoil = this.time; for (let i = 0; i < 2; i++) this.puffs.add(gx + c * (16 + i * 14), y + 2, gz + q * (16 + i * 14), c * 9, 1, q * 9, 9 + R() * 7, 9, 28 + R() * 12, '#d5cfc2', .26, { drag: 1, up: .5, in: .8, spin: .25, wind: .35 });"),
])
ed('main.js',[
 ("OWN = [.30, .60, 1.25], FOE = [1.25, .26, .16], BLUE = [.36, .62, 1], RED = [1, .30, .22], GOLD = [1, .84, .42], PALE = [.96, .93, .8], GREEN = [.62, .95, .45], AMBER = [1, .7, .2]","OWN = [.62, .72, .86], FOE = [.86, .44, .34], BLUE = [.40, .54, .76], RED = [.76, .32, .25], GOLD = [.95, .80, .48], PALE = [.86, .83, .72], GREEN = [.86, .84, .66], AMBER = [.88, .66, .32]"),
 (".24 * A, yaw); if (table.glow",".13 * A, yaw); if (table.glow"),
 ("10, 17, v.side ? FOE : OWN, A, yaw, 1)","6.5, 11, v.side ? FOE : OWN, A * .9, yaw, 1)"),
 ("move: ['#6f9d50', '#3d6a2c'], fire: ['#e2694c', '#a02a1a'], charge: ['#e2694c', '#8f1f12'], ghost: ['#f0cd78', '#b98a35']","move: ['#e6dcc0', '#a99a78'], fire: ['#b4503a', '#7a2418'], charge: ['#b4503a', '#6f1c12'], ghost: ['#e9cf95', '#ab8745']"),
 ("part <= .34 ? '#ee4a30' : part <= .67 ? '#f0a92e' : '#7fd05a'","part <= .34 ? '#c4452e' : part <= .67 ? '#c8953c' : '#9db07a'"),
 ("v.t.coh, v.coh, '#fff0b8'","v.t.coh, v.coh, '#d9cda6'"),
 ("c.fillStyle = v.side ? '#a5301f' : '#2f5fa8'; round(c, X, Y, h * 1.12, h, 3)","c.fillStyle = v.side ? '#76261b' : '#2a4468'; round(c, X, Y, h * 1.12, h, 2)"),
 ("wide * .8, 30, 66)","wide * .66, 28, 60)"),
 ("f ? '#ee6a4c' : '#8fd06a'","f ? '#c8573e' : '#e2d8b8'"),
 ("'#ffcf4a', INK); word(c, '!'","'#d9b45c', INK); word(c, '!'"),
 ("$('#acts').hidden = true; $('#bSkip').hidden = false;","table.gridTo = 0; $('#acts').hidden = true; $('#bSkip').hidden = false;"),
 ("table.glow = new Set(sel >= 0","if (mode === 'plan' || mode === 'deploy') table.gridTo = sel >= 0 || drag ? 1 : .4; table.glow = new Set(sel >= 0"),
 ("(near ? 150 : 250)","(near ? 110 : 250)"),("near ? 330 / w.d :","near ? 270 / w.d :"),
])
open('style.css','a').write('''
/* one look for the whole battle: dark oiled leather, thin brass, cream lettering. Nothing shines that would not shine on a campaign desk */
#top.paper,#top{background:linear-gradient(rgba(22,17,12,.90),rgba(22,17,12,.74));color:#eadfc4;border:0;box-shadow:0 1px 0 rgba(190,154,88,.55),0 6px 18px rgba(8,6,3,.35)}
#top::before,#top::after{display:none}#top b,#turn b{color:#f0e6cd}#turn{border-color:rgba(190,154,88,.35)}#turn span{color:#b7a582}.army .bar{background:#3a3024;border-color:#5b4a31}.army.me .bar s{background:#7d97bb}.army.foe .bar s{background:#b0604e}.army.me strong{color:#b9cbe4}.army.foe strong{color:#e0a596}
#corner button.up.up,#corner button,#acts button:not(.main),#bSkip{background:rgba(24,18,12,.82)!important;color:#e6d9ba!important;border:1px solid #6b5530!important;box-shadow:none!important}#corner button:hover,#acts button:not(.main):hover:not(:disabled),#bSkip:hover{background:rgba(56,42,26,.95)!important;border-color:#b8924a!important}
#foot{background:linear-gradient(rgba(24,18,12,.88),rgba(18,13,8,.96));border-top:1px solid rgba(190,154,88,.55);box-shadow:0 -6px 20px rgba(8,6,3,.3)}
#acts .main,#acts .main:hover:not(:disabled){background:linear-gradient(#6f2419,#541810);box-shadow:inset 0 0 0 1px rgba(214,170,96,.7);border-color:#1c0a06}#acts .main:hover:not(:disabled){background:linear-gradient(#85301f,#631d13)}
#need,#need.all{background:rgba(24,18,12,.82);color:#e6d9ba;border-color:transparent}#need b,#need em{color:#e2bf73}#need svg{color:#a9b98a}
.reg s{background:#9db07a}.reg s.low{background:#c4452e}.reg .co s{background:#d9cda6}.reg .do{border-radius:2px}.reg .do.ma{background:#4a4a34}.reg .do.fi{background:#6f2419}.reg.sel{box-shadow:0 0 0 2px #d9b468}
button.tool.tool{border-radius:3px;background:rgba(24,18,12,.92)!important;box-shadow:inset 0 0 0 1px #6b5530,0 3px 9px rgba(8,5,2,.45)!important;color:#e6d9ba}.tools.fi .tool.tool{color:#e39a83}.tools.ma .tool[data-k=lead]{color:#e2bf73}.tool.tool:hover:not(.off){filter:none;background:rgba(62,46,28,.96)!important}.tool.tool.off{filter:none;opacity:.42}button.tool.tool.tool.armed{transform:none;background:#6b5530!important;color:#fff4d6;box-shadow:inset 0 0 0 1px #e2bf73,0 3px 9px rgba(8,5,2,.45)!important}.tool em{border-radius:2px}
#cmd p{background:rgba(24,18,12,.9);border:0;box-shadow:inset 0 0 0 1px #6b5530}#note{background:none;color:#f3ead2;font:italic 400 19px/1.25 Alegreya,serif;text-shadow:0 0 3px #120c06,0 1px 8px #120c06,0 0 16px rgba(18,12,6,.8)}
#says{box-shadow:none;gap:26px;font:400 19px/1.2 Alegreya,serif;text-shadow:0 0 3px #120c06,0 1px 8px #120c06,0 0 16px rgba(18,12,6,.8)}#says span,#says .foe{background:none;padding:4px 0;color:#c9d8ee}#says .foe{color:#efbaac}
@media(max-width:699px){#says{gap:0;text-align:center;font-size:16.5px}#note{font-size:17px}}
''')
