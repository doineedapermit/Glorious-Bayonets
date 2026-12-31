import re
D='/home/user/paper-towers/'
s=open(D+'index.html').read()
css='''
:root{color-scheme:light;--ink:#23140f;--wood:#8a5630;--wood2:#6b3f22;--gold:#ffd35a;--rim:#d99a2c;--cream:#fff3d6;--map:#ecd9a8;--red:#c9382a;--green:#5bb832;--f:"Lilita One","Russo One","Trebuchet MS",sans-serif;
--plank:repeating-linear-gradient(178deg,rgba(40,18,6,.22) 0 1.5px,transparent 1.5px 9px,rgba(255,220,160,.07) 9px 10px,transparent 10px 17px),linear-gradient(#a56a3c,#7d4c29);
--rivet:radial-gradient(circle at 40% 35%,#ffe9a0 0 1.5px,#e2a53a 2.5px 4px,#23140f 4.5px 5.5px,transparent 6px)}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;background:#2b2a1c;color:var(--cream);font:16px/1.35 "Alegreya Sans",system-ui,sans-serif;overflow:hidden}
h1,h2,h3,button,b,.num{font-family:var(--f);font-weight:400}
h1,h2,h3,p{margin:0}
[hidden]{display:none!important}
button{font-size:16px;color:var(--cream);text-shadow:0 2px 0 var(--ink),0 0 3px var(--ink);background:linear-gradient(#b07443,#7d4c29);border:2.5px solid var(--ink);border-radius:9px;min-height:40px;padding:4px 14px;cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,226,160,.45),inset 0 -3px 0 rgba(30,12,4,.35),0 3px 5px rgba(0,0,0,.4);touch-action:manipulation}
button:active{transform:translateY(2px)}
button:focus-visible{outline:3px solid #fff;outline-offset:2px}
button[disabled],button[aria-disabled=true]{filter:grayscale(.75) brightness(.72);cursor:not-allowed}
button[aria-pressed=true]{background:linear-gradient(#ffd766,#d98f22)}
button.go{background:linear-gradient(#e8573c,#a92a1e)}
.panel{background:var(--rivet) 3px 3px/12px 12px no-repeat,var(--rivet) calc(100% - 3px) 3px/12px 12px no-repeat,var(--rivet) 3px calc(100% - 3px)/12px 12px no-repeat,var(--rivet) calc(100% - 3px) calc(100% - 3px)/12px 12px no-repeat,var(--plank);border:3px solid var(--ink);border-radius:8px;box-shadow:inset 0 0 0 2px #c98d4e,inset 0 0 12px rgba(30,10,0,.55),0 5px 10px rgba(0,0,0,.45)}
.panel b,.panel .num,.r .name,.r .wv{text-shadow:0 2px 0 var(--ink),1.5px 0 0 var(--ink),-1.5px 0 0 var(--ink),0 -1.5px 0 var(--ink)}
.k{position:relative;width:var(--d,54px);height:var(--d,54px);min-height:0;padding:0;border-radius:50%;flex:none;border:3px solid var(--ink);background:radial-gradient(circle at 38% 28%,color-mix(in srgb,var(--c,#6b5a3a) 72%,#fff),var(--c,#6b5a3a) 45%,color-mix(in srgb,var(--c,#6b5a3a) 55%,#000));box-shadow:inset 0 0 0 4px var(--rim),inset 0 0 0 5.5px var(--ink),inset 0 5px 3px 2px rgba(255,240,180,.5),0 4px 8px rgba(0,0,0,.5)}
.k canvas{position:absolute;inset:9%;width:82%;height:82%;pointer-events:none}
.k[aria-pressed=true]{background:radial-gradient(circle,#fff0a8,#e8a02c)}
#land,#board{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:manipulation}#board{cursor:pointer}
#app{position:relative;height:100%;display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr) 236px;grid-template-areas:"top top" "mid side" "bot bot";gap:8px;padding:10px 12px;pointer-events:none}
#app button,#race{pointer-events:auto}
#top{grid-area:top;display:flex;align-items:center;gap:10px}
#stats{display:flex;align-items:center;gap:8px 18px;padding:5px 18px;min-height:50px}
.stat{display:flex;align-items:center;gap:5px;white-space:nowrap;color:var(--gold)}.stat canvas{width:30px;height:30px}
.stat .num{font-size:25px;line-height:1}
.hp{display:flex;align-items:center;gap:8px}
.hp i{position:relative;flex:1;height:18px;border-radius:9px;background:#4a1815;border:2.5px solid var(--ink);overflow:hidden}
.hp i u{position:absolute;inset:0 auto 0 0;background:var(--green);box-shadow:inset 0 4px 0 rgba(255,255,255,.35);transition:width .25s}
.hp .num{line-height:1;white-space:nowrap}
#stats .hp{width:200px}#stats .hp .num{font-size:25px}#stats .hp canvas{width:34px;height:34px;flex:none}
#top h1{font:400 clamp(18px,2.3vw,27px)/1 "Russo One",sans-serif;margin:0 auto;white-space:nowrap;color:var(--gold);text-shadow:0 3px 0 var(--ink),2px 0 0 var(--ink),-2px 0 0 var(--ink),0 -2px 0 var(--ink)}
#tools{display:flex;gap:8px;margin-left:auto}#top h1+#tools{margin-left:0}#tools .k{--d:48px}
#mid{grid-area:mid;position:relative;display:grid;place-items:center}
#stage{position:relative}
#tip{position:absolute;left:50%;top:6px;transform:translateX(-50%);background:rgba(28,14,10,.9);border:2px solid var(--rim);color:#fff;border-radius:8px;padding:5px 16px;font:400 17px/1.25 var(--f);width:max-content;max-width:94%;text-align:center;z-index:3}
#tip:empty{display:none}
#watchbar{position:absolute;left:50%;top:0;transform:translateX(-50%);width:max-content;max-width:100%;display:flex;gap:12px;align-items:center;padding:6px 18px;z-index:3;font-weight:700}
#ring{position:absolute;inset:0;z-index:2}
#ring .hoop{position:absolute;border:5px solid var(--rim);outline:2px solid var(--ink);box-shadow:inset 0 0 0 2px var(--ink),0 0 24px rgba(0,0,0,.35);border-radius:50%;transform:translate(-50%,-50%)}
#ring .k{position:absolute;transform:translate(-50%,-50%);--d:var(--s);overflow:visible}
#ring .k span{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;background:var(--ink);border-radius:6px;padding:1px 8px;font:400 15px/19px var(--f);color:var(--gold);text-shadow:none}
#ring .k .cost{bottom:-13px}#ring .k .nm{bottom:calc(100% + 1px);color:#fff;font-size:14px;line-height:18px}#ring .k .cost+.pips{bottom:-30px;color:#ff7a5c;font-size:12px;line-height:15px;letter-spacing:1px}
#ring .on{background:radial-gradient(circle,#fff0a8,#e8a02c)}
#plate{position:absolute;left:50%;transform:translateX(-50%);width:max-content;max-width:min(96%,600px);background:var(--map);color:var(--ink);border:3px solid var(--ink);border-radius:8px;box-shadow:inset 0 0 0 2px #b98a48,inset 0 0 22px rgba(130,80,20,.45),0 5px 10px rgba(0,0,0,.45);z-index:3;padding:7px 16px;font-size:17px;line-height:1.25;text-align:center}
#plate b{font-size:18px}
#bot{grid-area:bot;display:flex;align-items:end;justify-content:space-between;gap:12px}
#pow{display:flex;gap:10px;padding-bottom:12px}#pow .k{--d:72px;overflow:visible}#pow .k u{position:absolute;inset:auto 7px 7px;top:auto;height:0;max-height:calc(100% - 14px);background:rgba(20,8,4,.72);border-radius:0 0 40px 40px}
#pow .cd{position:absolute;inset:7px;border-radius:50%;overflow:hidden;z-index:1}#pow .cd u{inset:auto 0 0;max-height:none;border-radius:0}
#pow span{position:absolute;left:50%;bottom:-13px;transform:translateX(-50%);background:var(--ink);border-radius:6px;padding:1px 7px;font-size:14px;line-height:18px;color:var(--gold);white-space:nowrap;text-shadow:none;z-index:2}
#next{display:flex;align-items:center;gap:12px;padding:7px 14px;min-height:64px}
#intel{display:flex;align-items:center;gap:2px 10px;overflow:hidden}#intel b{white-space:nowrap;font-size:18px;color:var(--cream)}
#intel span{display:flex;align-items:center;gap:1px;flex:none;font:400 18px/1 var(--f);text-shadow:0 2px 0 var(--ink)}#intel canvas{width:42px;height:38px;flex:none}#intel s{display:none}#intel em{font-style:normal;color:#ff9d86;font-size:14px;margin-left:4px}
#next .go{font-size:19px;min-height:46px;white-space:nowrap}#bAuto{white-space:nowrap;min-height:46px;font-size:15px;padding:4px 10px}
#side{grid-area:side}#sideP{display:none}
#race{display:grid;gap:7px}
.r{position:relative;display:grid;grid-template:auto auto auto/50px minmax(0,1fr) auto;grid-template-areas:"face name wave" "face hp hp" "news news act";gap:3px 7px;padding:6px 12px 7px 8px;align-items:center;order:0}
.r canvas{grid-area:face;width:50px;height:50px;border-radius:50%;border:2.5px solid var(--ink);box-shadow:0 0 0 2.5px var(--rim),0 0 0 4px var(--ink);background:radial-gradient(circle at 40% 30%,#d9c9a0,#6b7a4a)}
.r .pos{position:absolute;left:0;top:38px;z-index:1;min-width:25px;text-align:center;background:var(--gold);color:var(--ink);border:2px solid var(--ink);border-radius:9px;font:400 13px/17px var(--f);padding:0 3px}
.r .name{grid-area:name;font:400 18px/1.1 var(--f);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:2px}.r .wv{grid-area:wave;font:400 17px/1.1 var(--f);color:var(--gold);white-space:nowrap}
.r .hp{grid-area:hp;gap:6px}.r .hp i{height:14px}.r .hp .num{font-size:15px}
.r .news{grid-area:news;font-size:14px;line-height:1.1;font-weight:700;padding-top:2px}
.r .act{grid-area:act;display:flex;gap:5px}.r .act button{min-height:28px;font-size:13px;padding:1px 8px;border-width:2px}
.r.me{box-shadow:inset 0 0 0 3px var(--gold),inset 0 0 12px rgba(30,10,0,.5),0 5px 10px rgba(0,0,0,.45)}.r.low .hp i{animation:low .8s infinite alternate}.r.out{filter:grayscale(.8) brightness(.8)}
@keyframes low{to{border-color:#ff5a40}}
.sheet{position:fixed;inset:0;background:rgba(14,10,8,.66);display:grid;place-items:center;padding:12px;z-index:5}
.sheet>div{color:var(--ink);background:repeating-linear-gradient(90deg,rgba(120,80,30,.1) 0 1px,transparent 1px 64px),repeating-linear-gradient(rgba(120,80,30,.1) 0 1px,transparent 1px 64px),radial-gradient(#f3e4ba,#dcc28a);border:4px solid var(--ink);outline:9px solid #8a5630;box-shadow:0 0 0 12px var(--ink),inset 0 0 50px rgba(120,70,20,.5),0 20px 50px #000;border-radius:6px;max-width:980px;width:calc(100% - 24px);max-height:calc(100% - 24px);overflow:auto;padding:clamp(10px,2vw,24px)}
.sheet h2{font-size:clamp(23px,3.4vw,36px);line-height:1.05;margin-bottom:8px}.sheet h3{font-size:20px;margin:12px 0 6px}#setLogo{font:400 clamp(17px,2.4vw,24px)/1 "Russo One",sans-serif;color:#9a2a1e;margin-bottom:6px}
.opts{display:grid;gap:9px;grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.opts button{padding:7px 9px;text-align:left;line-height:1.12;display:flex;flex-direction:column;justify-content:flex-start;font-size:17px}#mapNote{display:none}.opts canvas{width:100%;aspect-ratio:960/560;border-radius:4px;border:2px solid var(--ink);display:block;margin-bottom:5px}
.opts span{display:block;font:500 14px/1.2 "Alegreya Sans",sans-serif;margin-top:2px;text-shadow:0 1px 0 var(--ink)}.opts .st{color:var(--gold);letter-spacing:1px}
.opts [aria-pressed=true]{box-shadow:0 0 0 3px var(--red),inset 0 2px 0 rgba(255,250,210,.7)}.opts [aria-pressed=true],.opts [aria-pressed=true] span,.foot [aria-pressed=true]{color:var(--ink);text-shadow:none}.opts [aria-pressed=true] .st{color:#9a2a1e}
.foot{display:flex;gap:10px;margin-top:14px;justify-content:flex-end;align-items:center;flex-wrap:wrap}.foot .go{font-size:21px;padding:8px 28px}
#foes{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:9px}#foes div{display:grid;grid-template-columns:64px minmax(0,1fr);gap:8px;align-items:center;font-size:15px;line-height:1.15}#foes canvas{width:64px;height:58px;background:#c89a60;border:2px solid var(--ink);border-radius:6px}#foes b{display:block;font-size:17px}#foes i{font-style:normal;color:#9a2a1e;font-weight:700}
input{font:700 17px/1.2 "Alegreya Sans",system-ui,sans-serif;color:var(--ink);background:#fffaf0;border:2.5px solid var(--ink);border-radius:8px;min-height:40px;padding:4px 10px}
input:focus-visible{outline:3px solid var(--red);outline-offset:2px}.sheet button:focus-visible{outline-color:var(--ink)}
#count{position:absolute;inset:0;display:grid;place-items:center;font:400 clamp(90px,16vw,190px)/1 var(--f);color:var(--gold);-webkit-text-stroke:12px var(--ink);paint-order:stroke fill;z-index:3}
#roomNote,#roomPick{font-weight:700;font-size:17px}#roomLocal{font-size:15px;margin-top:4px;color:#7c2318}
.join{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 10px}.join label{font-weight:700}.join input{flex:1 1 130px;max-width:240px}#roomLink{flex:1 1 100%;max-width:none}
#roomList{list-style:none;margin:0 0 10px;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
#roomList li{background:#fbf1d2;border:2.5px solid #a98a55;border-radius:8px;padding:6px 10px;min-height:52px;line-height:1.2;overflow:hidden}#roomList b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:17px}#roomList span{font-size:14px}
#roomList .ok{border-color:#2f7d3a}#roomList .none{border-style:dashed;background:none}#roomList .none b{color:#6d5236}#roomList .gone{background:#cfc3a6}
.room .opts.maps span:not(.st){display:none}
@media(max-width:1180px){#top h1{display:none}}
@media(max-height:640px) and (min-aspect-ratio:1/1){.r{grid-template-areas:"face name wave" "face hp hp";grid-template-rows:auto auto}.r .news{display:none}.r .act{display:none}.r{cursor:pointer}}
@media(max-height:560px) and (min-aspect-ratio:1/1){#app{grid-template:auto minmax(0,1fr) auto/auto minmax(0,1fr) 164px;grid-template-areas:"top top top" "pow mid side" "pow mid next";gap:5px 7px;padding:5px 8px}#bot{display:contents}#pow{grid-area:pow;flex-direction:column;gap:18px;justify-content:center;padding:0 0 10px}#pow .k{--d:54px}#pow span{font-size:12px;line-height:15px;padding:0 5px}#next{grid-area:next;flex-direction:column;align-items:stretch;gap:5px;padding:7px;min-height:0}#intel{display:none}#next .go{font-size:14px;min-height:42px;padding:2px 4px;white-space:normal;line-height:1.1}#bAuto{min-height:34px;font-size:13px}#stats{min-height:38px;padding:2px 14px}#stats .num,#stats .hp .num{font-size:19px}#tools .k{--d:40px}.r{padding:3px 9px 3px 5px;grid-template-columns:36px minmax(0,1fr) auto;gap:1px 6px}.r canvas{width:32px;height:32px}.r .pos{top:24px;font-size:11px;line-height:13px}.r .name,.r .wv{font-size:14px}.r .hp i{height:10px}.r .hp .num{font-size:12px}#race{gap:4px}
.sheet h3{margin:5px 0 3px}.sheet h2{font-size:20px;margin-bottom:4px}#setLogo{display:none}.opts button{padding:4px 7px;font-size:14px;min-height:34px}.opts.maps{gap:7px}.opts.maps canvas{height:62px;aspect-ratio:auto;object-fit:cover}.opts span:not(.st){display:none}.foot{margin-top:7px}.foot button{min-height:36px}.foot .go{padding:3px 24px;font-size:18px}.sheet>div{padding:9px 14px}}
@media(max-aspect-ratio:1/1){#app{grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr);grid-template-areas:"top" "mid" "bot" "side";padding:7px 8px;gap:9px}
#top{flex-wrap:wrap;gap:6px}#stats{flex:1 1 100%;justify-content:space-between;padding:4px 14px;min-height:44px;gap:8px}#stats .hp{flex:0 1 150px;width:auto}#stats .hp canvas{width:26px;height:26px}#stats .num,#stats .hp .num{font-size:20px}.stat canvas{width:24px;height:24px}#tools{width:100%;justify-content:flex-end}#tools .k{--d:42px}
#mid{height:calc((100vw - 16px)*.5834)}#bot{align-items:center;gap:10px;flex-wrap:nowrap}#pow{gap:7px;padding-bottom:10px}#pow .k{--d:54px}#pow span{font-size:12px;line-height:15px;padding:0 5px}#next{flex:1;flex-wrap:wrap;gap:5px 6px;padding:7px 10px;min-height:0}#intel{flex:1 1 100%;height:32px;gap:2px 7px}#intel b{display:none}#intel canvas{width:32px;height:29px}#intel span{font-size:15px}#intel em{font-size:12px;margin-left:2px}#next .go{flex:1;font-size:15px;min-height:42px;padding:2px 6px;white-space:normal;line-height:1.1}#bAuto{font-size:13px;min-height:42px;padding:2px 7px}
#race{gap:5px}.r{grid-template:auto auto/38px minmax(0,1fr) auto auto;grid-template-areas:"face name wave act" "face hp hp act";padding:4px 11px 4px 6px;gap:1px 7px}.r canvas{width:36px;height:36px}.r .pos{top:27px;font-size:11px;line-height:14px}.r .news{display:none}.r.me .act{display:none}.r .hp i{height:12px}.r .hp .num{font-size:13px}.r .name,.r .wv{font-size:16px}
#plate{font-size:15px;line-height:1.2;padding:5px 10px;width:98%}#plate b{font-size:15px}#ring .k span{font-size:12px;line-height:15px;padding:0 5px}#ring .k .cost{bottom:-9px}#ring .k .nm{font-size:12px;line-height:15px}#ring .k .cost+.pips{bottom:-23px}#tip{font-size:14px;padding:3px 10px;top:2px}#watchbar{font-size:14px;padding:4px 10px;width:100%}
.opts.maps{grid-template-columns:repeat(3,minmax(0,1fr))}.opts{gap:6px}.opts button{padding:5px 6px;font-size:14px}.opts.maps span:not(.st){display:none}#mapNote{display:block;font-size:15px;line-height:1.2;margin-top:5px;min-height:2.4em}.sheet h3{margin:4px 0 4px;font-size:17px}.opts span{font-size:13px;line-height:1.1}.foot{margin-top:9px}.opts.modes{grid-template-columns:repeat(2,minmax(0,1fr))}
.join{margin:8px 0}#roomList{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#roomList li{min-height:44px;padding:3px 8px}.room .opts span,.room #mapNote,.room #choose h3{display:none}.room .opts button{min-height:36px;justify-content:center}.room .opts.maps{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}.room .opts.maps button{padding:3px;font-size:12px;line-height:1.05;justify-content:flex-start}.room .opts{margin-bottom:8px}.room .foot{margin-top:0}.room .foot button{flex:1}}
@media(max-aspect-ratio:1/1) and (max-height:700px){.sheet{padding:6px}.sheet>div{padding:7px 9px}#setLogo{display:none}.sheet h2{margin-bottom:4px;font-size:21px}.foot{margin-top:6px}.sheet h3{margin:2px 0 2px;font-size:15px}.opts.maps{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}.opts.maps button{padding:3px;font-size:12px;line-height:1.05}.opts .st{font-size:9px;letter-spacing:0}.foot .go{font-size:18px;padding:5px 20px}.r{padding:2px 10px 2px 6px}#race{gap:4px}#app{gap:6px;padding:5px 7px}#tools .k{--d:38px}.room .opts.modes{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.room .opts.modes button{padding:3px;font-size:13px;text-align:center}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
'''
i=s.index('<style>')+7; j=s.index('</style>'); s=s[:i]+css+s[j:]
s=re.sub(r'<link rel="stylesheet"[^>]*>','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Russo+One&family=Alegreya+Sans:wght@500;700&display=swap">',s)
s=re.sub(r'content="Бумажные башни \(Paper.*?"','content="Бумажные башни (Paper Towers): a World War One tower defense game in the style of Kingdom Rush. Pick one of five maps, four modes and three difficulties, build and upgrade eight towers from a ring on the map, and race practice bots or up to three friends. Everything fits one screen."',s)
a=s.index('<div id="app">'); b=s.index('<div class="sheet" id="setup">')
K=lambda id,ic,lab,c,extra='':f'<button class="k" id="{id}" aria-label="{lab}" title="{lab}" style="--c:{c}"{extra}><canvas data-i="{ic}" width="112" height="112"></canvas></button>'
P=lambda id,ic,lab,c,extra='':f'<button class="k" id="{id}" style="--c:{c}"{extra}><i class="cd"><u></u></i><canvas data-i="{ic}" width="128" height="128"></canvas><span>{lab}</span></button>'
s=s[:a]+f'''<canvas id="land" aria-hidden="true"></canvas><canvas id="board" aria-label="Game board. Tap a pad or tower to open its menu. Number keys choose from the menu."></canvas>
<div id="app">
<header id="top"><div id="stats" class="panel"><div class="hp" aria-label="Your lives"><canvas data-i="heart" width="68" height="68"></canvas><b class="num" id="hLives">10 / 10</b><i><u id="hBar"></u></i></div>
<span class="stat" title="Gold"><canvas data-i="coin" width="60" height="60"></canvas><b class="num" id="hGold">0</b></span><span class="stat" title="Wave"><canvas data-i="skull" width="60" height="60"></canvas><b class="num" id="hWave">0</b></span><span class="stat" id="hClock" hidden>Time <b class="num" id="hTime">0:00</b></span></div>
<h1>Бумажные башни</h1>
<div id="tools">{K('bPause','pause','Pause','#6b5a3a',' aria-pressed="false"')}{K('bSound','mute','Sound','#6b5a3a',' aria-pressed="false"')}{K('bFoes','foes','Enemy guide','#7a5a9a')}{K('bNew','menu','New game','#4f7a3a')}</div></header>
<main id="mid"><div id="stage"><div id="ring"></div><div id="plate" hidden></div><div id="tip" role="status"></div><div id="count" aria-live="assertive" hidden></div><div id="watchbar" class="panel" hidden><span id="watchT"></span><button id="unwatch">Back to my board</button></div></div></main>
<aside id="side" aria-label="The race"><p id="sideP"></p><div id="race"></div></aside>
<div id="bot"><div id="pow">{P('sRain','rain','Artillery','#8f2f22')}{P('sHelp','help','Reinforce','#3f5f8a')}{P('sBlow','blow','Bridges, 90','#8a6a2c',' hidden')}</div>
<div id="next" class="panel"><div id="intel"></div><button id="bAuto" aria-pressed="true">Auto start</button><button class="go" id="bWave">Send wave 1</button></div></div>
</div>
'''+s[b:]
s=s.replace('<h2 id="setT">','<p id="setLogo">Бумажные башни</p><h2 id="setT">')
a=s.index('<div class="sheet" id="planS"'); b=s.index('<script src="config.js">'); s=s[:a]+s[b:]
open(D+'index.html','w').write(s)

m=open(D+'main.js').read()
def r(a,b,n=1):
    global m
    assert m.count(a)==n,(a[:90],m.count(a)); m=m.replace(a,b)
r("board = $('board'), ctx = board.getContext('2d')","board = $('board'), land = $('land'), ctx = board.getContext('2d')")
r("// ---------- sound ----------","const icon = (cv, k) => { if (cv.dataset.now === k) return; cv.dataset.now = k; const c = cv.getContext('2d'), z = cv.width / 50; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(z, 0, 0, z, cv.width / 2, cv.height / 2); drawIcon(c, k); };\ndocument.querySelectorAll('canvas[data-i]').forEach(cv => icon(cv, cv.dataset.i));\n\n// ---------- sound ----------")
# ring
r("w = small ? 104 : 138; R = Math.max(58, Math.min(sw * .085, 80)); el.style.setProperty('--w', w + 'px'); const px = R * .75 + w / 2 + 8; x = Math.max(px + w * .28, Math.min(sw - px - w * .28, t.x * z)); y = Math.max(R + 30, Math.min(sh - R - 30, (t.y - 14) * z));",
  "size = Math.max(42, Math.min(64, sw * .068)); R = Math.max(54, Math.min(sw * .09, 88)); el.style.setProperty('--s', size + 'px'); const px = R + size / 2 + (small ? 18 : 34); x = Math.max(px, Math.min(sw - px, t.x * z)); y = Math.max(R + size / 2 + 20, Math.min(sh - R - size / 2 - 14, (t.y - 14) * z));")
r("pill: 'Upgrade', cost","pill: 'Level ' + (t.lv + 1), draw: [t.kind, t.lv + 1, 0], cost")
r("a: i ? -28 : -152, pill: b.name,","a: i ? -35 : -145, pill: b.name, draw: [t.kind, 4, i],")
r("items.push({ a: i ? -28 : -152, pill: a.name,","items.push({ a: i ? -35 : -145, pill: a.name, icon: FX_ICON[a.k],")
r("pill: 'Sell', sell: true,","pill: 'Sell', icon: 'sell', sell: true,")
i=m.index("b.style.left = x + Math.cos(a) * R * (it.pill"); j=m.index("    b.onpointerenter",i)
m=m[:i]+"""b.style.left = x + Math.cos(a) * R + 'px'; b.style.top = y + Math.sin(a) * R + 'px';
    const cv = document.createElement('canvas'), label = (cls, s) => { const e = document.createElement('span'); e.className = cls; e.textContent = s; b.append(e); }, d = it.kind ? [it.kind, 1, 0] : it.draw; b.className = 'k'; b.style.setProperty('--c', it.sell ? '#7a3a2c' : it.icon ? '#5f4a78' : '#66793f'); cv.width = cv.height = 140; b.append(cv);
    if (d) { const c = cv.getContext('2d'), h = { sniper: .98, command: 1.1, flak: 1.3, dugout: 1.35 }[d[0]] || 1.55; c.translate(70, { sniper: 106, command: 98, flak: 90, dugout: 86 }[d[0]] || 78); c.scale(h, h); drawTower(c, 0, 0, ...d, .4, { icon: true }); } else icon(cv, it.icon);
    b.setAttribute('aria-label', `${it.title || it.pill}, ${it.sell ? 'get ' + it.gain : it.cost == null ? 'complete' : it.cost} gold`); if (it.pill) label('nm', it.pill); label('cost', it.sell ? '+' + it.gain : it.cost == null ? 'Max' : it.cost); if (it.pips) label('pips', it.pips);
"""+m[j:]
r("if (small) { pl.style.top = 'calc(100% + 10px)'; pl.style.bottom = 'auto'; }","if (small) { pl.style.top = 'calc(100% + 6px)'; pl.style.bottom = 'auto'; }")
# board
r("const r = board.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width","const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width")
r("'#foeS,#planS'","'#foeS'"); r(" $('bPlan').onclick = () => { $('planS').hidden = false; };",""); r(" && $('planS').hidden","")
r("$('bPause').textContent = paused ? 'Resume' : 'Pause'; };","icon($('bPause').firstChild, paused ? 'play' : 'pause'); $('bPause').title = paused ? 'Resume' : 'Pause'; $('bPause').setAttribute('aria-label', $('bPause').title); if (paused) tip('Paused', 1e9); else if (tipT > 1e6) tip(''); };")
r("b.title = why || title; };","b.title = why || title; if (id === 'bPause') b.title = why || 'Pause'; };")
r("$('bNew').textContent = room ? 'Room' : 'New game';","$('bNew').title = room ? 'Room' : 'New game'; $('bNew').setAttribute('aria-label', $('bNew').title);")
i=m.index("  $('sideP').textContent"); j=m.index("\n",i); m=m[:i]+m[j+1:]
r("press('bSound', sound); if (sound)","press('bSound', sound); icon($('bSound').firstChild, sound ? 'sound' : 'mute'); if (sound)")
r("press('bSound', false); } } };","press('bSound', false); icon($('bSound').firstChild, 'mute'); } } };")
# race rows
r("`<div class=\"r${i ? '' : ' me'}\">","`<div class=\"r panel${i ? '' : ' me'}\">")
r("<canvas width=\"188\" height=\"110\" aria-hidden=\"true\"></canvas>","<canvas width=\"100\" height=\"100\" aria-hidden=\"true\"></canvas>")
r("Raid, ${RAID}</button>","Raid ${RAID}</button>")
r("const rows = [...$('race').children]; let shown = bots;","const rows = [...$('race').children]; rows.forEach((el, i) => { const c = el.querySelector('canvas').getContext('2d'); c.scale(2, 2); c.translate(25, 25); drawFace(c, ['#c23b2c', '#8a5bb0', '#3f7fb8', '#d8922a'][i], i); }); let shown = bots;")
r("$('race').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return;","$('race').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { const o = shown[rows.indexOf(e.target.closest('.r')) - 1]; if (o) setWatch(watch === o ? null : o); return; } if (b.disabled) return;")
i=m.index("function mini(cv, q)"); j=m.index("\n",i); m=m[:i]+m[j+1:]
r(" if (el.querySelector('canvas').offsetWidth) mini(el.querySelector('canvas'), q);","")
r("s('.news', i ? (p.gone ? 'Disconnected' : p.news) + `. Best: wave ${p.best}${p.runs > 1 ? `, try ${p.runs}` : ''}.` : `${gap} Best: wave ${p.best}${p.runs > 1 ? `, try ${p.runs}` : ''}.`);","s('.news', `Best wave ${p.best}${p.runs > 1 ? `, try ${p.runs}` : ''}`); el.title = i ? p.news : gap;")
r("const hpCol = k => k > .6 ? '#46b04a' : k > .3 ? '#f0a020' : '#ee3b2a';","const hpCol = k => k > .6 ? '#5bb832' : k > .3 ? '#f09a1c' : '#e2342a';")
r("mark","mark",m.count("mark"))
# powers
r("const e = $(id); e.firstChild.style.width =","const e = $(id); e.querySelector('u').style.height =")
# fit
i=m.index("function fit()"); j=m.index("function finish()",i)
m=m[:i]+"""let view = null, landKey = '';
function fit() { const e = $('mid'), w = Math.floor(Math.min(e.clientWidth, e.clientHeight * W / H)); if (w > 0 && w !== sw) { sw = w; stage.style.width = w + 'px'; stage.style.height = Math.round(w * H / W) + 'px'; ring(true); } }
// The board covers the whole window. The battlefield sits where the stage is, and the land runs on behind the panels.
function look() {
  const q = Math.min(2, devicePixelRatio || 1, 2400 / innerWidth, 2400 / innerHeight), b = stage.getBoundingClientRect(); view = { w: Math.round(innerWidth * q), h: Math.round(innerHeight * q), ox: Math.round(b.left * q), oy: Math.round(b.top * q), k: b.width * q / W };
  if (board.width !== view.w || board.height !== view.h) { board.width = view.w; board.height = view.h; } const map = (watch || { g }).g.map, k = [map, ...Object.values(view)].join(); if (k !== landKey) { landKey = k; paintLand(land, map, view); }
}
new ResizeObserver(fit).observe($('mid')); addEventListener('resize', fit);
"""+m[j:]
i=m.index("  const px = Math.min(2000, Math.round(sw"); j=m.index("  const q = watch == null ? g : watch.g;",i); m=m[:i]+"  look();\n"+m[j:]
r("drawGame(ctx, px, q, watch == null ? { ...ui, tags: sw > 620 } : { tags: sw > 620 },","drawGame(ctx, view.w, q, watch == null ? { ...ui, view } : { view },")
# auto off: bonus drains; won reload
r("if (!auto && !room && g.next != null) g.next += 1 / 60;","if (!auto && !room && g.next != null && g.next <= 1 / 30) g.next += 1 / 60;")
r("me, ended: ended(g), wave: g.wave,","me, ended: ended(g), won: !!g.won, wave: g.wave,")
r("if (s.ended) { g.over = true; g.lives = 0;","if (s.ended) { if (s.won) g.won = true; else { g.over = true; g.lives = 0; }")
r("; tips","; tips",m.count("; tips"))
open(D+'main.js','w').write(m)
