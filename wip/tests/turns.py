def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:90],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
ed('main.js',[
("let team = null; // co-op","let crew = null, turns = null; // taking turns on one device. crew: the names while a match is being set up, turns: the match itself\nlet team = null; // co-op"),
("room = new Net.Room(code, {","crew = turns = null; room = new Net.Room(code, {"),
("function begin() {\n","function begin() {\n  turns = null; saveTurns();\n"),
("// ---------- the end of a battle ----------\n","""// ---------- taking turns on one device: everybody has their own map and gold, and plays the same wave one after another ----------
const crewNames = () => crew.map((n, i) => Net.cleanName(n) || (i < 2 ? `Player ${i + 1}` : '')).filter(Boolean);
function setCrew(on) { crew = on ? [0, 1, 2, 3].map(i => (store.get('pf-crew') || [])[i] || '') : null; if (crew) document.querySelectorAll('#crew input').forEach((e, i) => { e.value = crew[i]; }); chap = null; sheet(); if (crew) $('crew').querySelector('input').focus({ preventScroll: true }); }
document.querySelectorAll('#crew input').forEach((e, i) => { e.oninput = () => { crew[i] = e.value; store.set('pf-crew', crew); crewGo(); }; e.onkeydown = v => { if (v.key === 'Enter') beginTurns(); v.stopPropagation(); }; });
$('crewX').onclick = () => setCrew(false);
function crewGo() { $('setGo').textContent = `Start with ${crewNames().length} players`; $('setGo').disabled = false; }
function beginTurns() {
  keep(); turns = { who: crewNames().map((name, i) => ({ name, i, g: newGame(pick.map, pick.mode, pick.diff), me: { best: 0, time: null, runs: 1 }, seen: new Set(), lost: 0 })), at: -1, round: 1, done: false, said: '', rest: 0, had: 0 };
  if (paused) $('bPause').click(); tip(''); nextTurn();
}
const mine = () => turns && turns.who[turns.at], turnOver = () => g.over || g.won || (g.wave >= turns.round && !g.queue.length && !g.foes.length);
function nextTurn() { // the next one still standing. After the last one the round is over
  const T = turns, n = T.who.length; do { if (++T.at >= n) { const up = T.who.filter(p => !ended(p.g)); if (up.length < 2) return endTurns(); T.at = 0; T.round++; } } while (ended(T.who[T.at].g));
  takeSeat(); saveTurns(); hand();
}
function takeSeat() { const p = mine(); setWatch(null); close(); drop(); ui.spell = null; g = p.g; me = p.me; seen = p.seen; acc = 0; if (g.wave && !ended(g)) g.next = 1 / 30; turns.had = g.lives; turns.rest = 0; intelKey = ''; tools(); camHome(true); }
function turnDone() { // our wave is over: one more second to see how it ended, then the next player
  const T = turns, p = mine(); close(); drop(); ui.spell = null; p.lost = T.had - g.lives; T.said = g.over ? `${p.name} fell on wave ${g.wave}.` : `${p.name} held wave ${T.round}${p.lost ? ` and lost ${p.lost} ${p.lost > 1 ? 'lives' : 'life'}` : ' without losing a life'}.`; nextTurn();
}
// Who is ahead: still standing first, then waves, then lives (in Blitz the clock, once finished), and between two who fell on the same wave the one who stopped more
const scoreOf = p => p.g.over ? [0, p.g.wave, p.g.kills] : p.g.won && p.g.mode === 'speed' ? [1, -Math.round(clockOf(p.g) * 10), 0] : [1, p.g.lives, 0];
const byScore = (a, b) => { const x = scoreOf(a), y = scoreOf(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; }, placeOf = p => 1 + turns.who.filter(o => byScore(o, p) < 0).length, NTH = ['1st', '2nd', '3rd', '4th'];
function table(list) { // the standings on the sheet between turns
  $('endR').hidden = false; $('endR').replaceChildren(...list.map(p => { const li = document.createElement('li'), k = p.g.lives / p.g.max, add = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; li.append(e); return e; }; li.className = [p === mine() && !turns.done ? 'on' : '', p.g.over ? 'out' : ''].join(' '); add('b', 'pl', NTH[placeOf(p) - 1]); add('b', 'nm', p.name); const u = document.createElement('u'); u.style.cssText = `width:${k * 100}%;background:${hpCol(k)}`; add('i', 'hp').append(u); add('span', '', p.g.over ? `Fell on wave ${p.g.wave}` : p.g.won && p.g.mode === 'speed' ? mmss(clockOf(p.g)) : `${p.g.lives} of ${p.g.max} lives`); return li; }));
}
function turnSheet(title, text, go, does) { // the same sheet that ends a battle
  $('setup').hidden = true; $('end').hidden = false; $('end').className = 'sheet turns'; $('endE').textContent = `${MAPS[g.map].name}, ${MODES[g.mode].name.toLowerCase()}, ${DIFFS[g.diff].name.toLowerCase()}`; $('endT').textContent = title; $('endM').hidden = true; $('endP').textContent = text; $('endS').innerHTML = '';
  const t0 = performance.now(); endDo = { go: () => { if (performance.now() - t0 > 500) does(); }, map: () => setup() }; $('endGo').textContent = go; $('endGo').hidden = false; $('endAgain').hidden = true; $('endMap').hidden = false; $('endMap').textContent = 'Leave'; $('endGo').focus(); raceT = 0; // a late press of Space must not start the next turn
}
function hand() { const T = turns, p = mine(), goal = goalOf(g); table(T.who.slice().sort(byScore)); turnSheet(`${p.name}'s turn`, `${T.said ? T.said + ' ' : ''}${T.round === 1 ? `Pass the device to ${p.name}. Build first, then send the wave.` : `Now wave ${T.round}${goal ? ` of ${goal}` : ''}.`}`, 'Start turn', () => { shutAll(); tip(`${p.name}, build, then send wave ${T.round}.`, 5); }); }
function endTurns() {
  const T = turns; T.done = true; const l = T.who.slice().sort(byScore), top = l.filter(p => placeOf(p) === 1), w = top[0]; T.at = w.i; takeSeat(); saveTurns(); table(l); const all = l.every(p => p.g.over);
  turnSheet(top.length > 1 ? 'A draw' : `${w.name} wins`, [T.said, top.length > 1 ? `${top.map(p => p.name).join(' and ')} did equally well.` : all && l[1].g.wave === w.g.wave ? `${w.name} stopped more enemies.` : w.g.won ? w.g.mode === 'speed' ? 'Fastest of all.' : 'More lives left than anyone else.' : `Held out longest.`].filter(Boolean).join(' '), 'Play again', () => { crew = T.who.map(p => p.name); while (crew.length < 4) crew.push(''); Object.assign(pick, { map: g.map, mode: g.mode, diff: g.diff }); beginTurns(); }); if (w.g.won) beep('won');
}
function saveTurns() { // between turns the whole match is kept, so a closed tab does not lose it
  const T = turns; if (!T || T.done) { try { localStorage.removeItem('pf-turns'); } catch {} return; }
  store.set('pf-turns', { v: 1, when: Date.now(), id: MAPS[g.map].id, at: T.at, round: T.round, said: T.said, who: T.who.map(p => ({ name: p.name, seen: [...p.seen], s: Coop.pack({ pick: p.g, g: p.g, on: [], purse: {}, cds: {}, tick: 0 }) })) });
}
function loadTurns() { // true when a match was picked up again
  const d = store.get('pf-turns'); try {
    if (!d || d.v !== 1 || Date.now() - d.when > 432e5 || !(d.who.length > 1 && d.who.length < 5)) return false; const who = d.who.map((p, i) => { const q = Coop.unpack(p.s).g; if (MAPS[q.map].id !== d.id) throw 0; return { name: Net.cleanName(p.name) || `Player ${i + 1}`, i, g: q, me: { best: q.wave, time: null, runs: 1 }, seen: new Set(p.seen), lost: 0 }; });
    if (!who[d.at] || ended(who[d.at].g)) return false; turns = { who, at: d.at, round: d.round, said: String(d.said || ''), done: false, rest: 0, had: 0 }; Object.assign(pick, { map: who[0].g.map, mode: who[0].g.mode, diff: who[0].g.diff }); crew = who.map(p => p.name); while (crew.length < 4) crew.push(''); document.querySelectorAll('#crew input').forEach((e, i) => { e.value = crew[i]; }); takeSeat(); hand(); return true;
  } catch { turns = crew = null; return false; }
}
function seats() { // the panel at the side: everyone's lives, and a tap shows their map
  $('race').classList.remove('co'); $('race').classList.add('turns'); ui.own = null; if (watch) set('watchT', `This is ${watch.name}'s map.`);
  rows.forEach((el, i) => { const p = turns.who[i]; el.hidden = !p; if (!p) return; const q = p.g, k = q.lives / q.max, on = p === mine() && !turns.done, s = (c, v) => { const e = el.querySelector(c); if (e.textContent !== v) e.textContent = v; }; el.style.order = i; el.classList.toggle('me', on); el.classList.toggle('out', q.over); el.classList.toggle('low', !q.over && k <= .3); s('.pos', NTH[placeOf(p) - 1]); s('.name', p.name); s('.wv', 'Wave ' + q.wave); s('.life .num', q.over ? 'Out' : `${q.lives} / ${q.max}`); const u = el.querySelector('.hp u'); u.style.width = k * 100 + '%'; u.style.background = hpCol(k); s('.news', q.over ? `Fell on wave ${q.wave}` : on ? 'Playing now' : q.wave >= turns.round ? 'Done with this wave' : 'Still to play'); el.title = on ? '' : `See ${p.name}'s map`; });
}
// ---------- the end of a battle ----------
"""),
("$('setGo').onclick = () => room ? roomGo() : begin();","$('setGo').onclick = () => room ? roomGo() : crew ? beginTurns() : begin();"),
("$('setX').onclick = () => { shutAll(); };","$('setX').onclick = () => { shutAll(); if (turns && !turns.done && !turns.live) hand(); };"),
("isOpen = i => !!room ||","isOpen = i => !!room || !!crew ||"),
("!!pick.co, !!room, open].join()","!!pick.co, !!room || !!crew, open].join()"),
("$('setup').classList.toggle('room', !!room); $('lobby').hidden = !room; $('setFriends').hidden = !!room;","$('setup').classList.toggle('room', !!room || !!crew); $('setup').classList.toggle('solo', !room); $('lobby').hidden = !room; $('crew').hidden = !crew; $('setFriends').hidden = !!room || !!crew;"),
("$('setX').hidden = ended(g) || !g.wave; $('setGo').textContent = 'Begin battle'; $('setGo').disabled = !isOpen(pick.map); $('setGo').removeAttribute('aria-pressed'); }","$('setX').hidden = turns ? turns.done : ended(g) || !g.wave; $('setGo').textContent = 'Begin battle'; $('setGo').disabled = !isOpen(pick.map); $('setGo').removeAttribute('aria-pressed'); $('crewX').hidden = !crew; if (crew) crewGo(); }"),
("const MENUS = { mode: ['fMode'], diff: ['fDiff'], gfx: ['bGfx', 'bGfx2'] };","const MENUS = { mode: ['fMode'], diff: ['fDiff'], gfx: ['bGfx', 'bGfx2'], way: ['setFriends'] }, WAYS = [['net', 'Online', 'Everyone on their own device. Race or co-op'], ['here', 'On this device', 'Take turns, one wave at a time']];"),
("const list = k === 'gfx' ?","const list = k === 'way' ? WAYS : k === 'gfx' ?"),
("now = k === 'gfx' ? Scene.pick : pick[k];","now = k === 'gfx' ? Scene.pick : k === 'way' ? '' : pick[k];"),
("k === 'gfx' ? r.right - w : r.left)","k === 'gfx' || k === 'way' ? r.right - w : r.left)"),
("!e.target.closest('#menu,.field,.gfx')","!e.target.closest('#menu,.field,.gfx,#setFriends')"),
("if (d.gfx) { Scene.choose(d.gfx); return menu(null); }","if (d.gfx) { Scene.choose(d.gfx); return menu(null); } if (d.way) { menu(null); return d.way === 'here' ? setCrew(true) : online(); }"),
("$('setFriends').onclick = () => { if (!Net.kind)","$('setFriends').onclick = () => menu($('menu').hidden || $('menu').dataset.k !== 'way' ? 'way' : null);\nconst online = () => { if (!Net.kind)"),
("function finish() {\n","function finish() {\n  if (turns) return; // the turn itself ends in advance()\n"),
("$('endM').hidden = !(camp && g.won);","$('endR').hidden = true; $('end').classList.remove('turns'); $('endM').hidden = !(camp && g.won);"),
("if (alone() || (!g.wave && !bots[0].g.wave)) return;","if (turns || alone() || (!g.wave && !bots[0].g.wave)) return;"),
("const alone = () => !room &&","const alone = () => !room && !turns &&"),
("if (team) return; const b = e.target.closest('button'); if (!b) {","if (team) return; if (turns) { const p = turns.who[rows.indexOf(e.target.closest('.r'))]; if (p) setWatch(p === mine() || watch === p ? null : p); return; } const b = e.target.closest('button'); if (!b) {"),
("if (o) watchText(); }","$('watchRaid').hidden = !!turns; if (o && !turns) watchText(); else raceT = 0; }"),
("if (alone()) return; if (team) return squad();","if (alone()) return; if (turns) return seats(); $('race').classList.remove('turns'); if (rows[0].querySelector('.act') && !rows[0].classList.contains('me')) rows.forEach((el, i) => el.classList.toggle('me', !i)); if (team) return squad();"),
("if (!auto && !room && g.next","if ((!auto || turns) && !room && g.next"),
("g.ev.length = 0; if (end) finish();\n","g.ev.length = 0; if (end) finish(); if (turns && !turns.done) { turns.live = true; if (!turnOver()) turns.rest = 0; else if ((turns.rest += dt) > 1.6) { turns.live = false; turnDone(); } }\n"),
("if (ended(g) || counting() || g.queue.length) return; if (team)","if (ended(g) || counting() || g.queue.length || (turns && (turns.done || g.wave >= turns.round))) return; if (team)"),
("if (b) tip(`Sent early","if (b && !turns) tip(`Sent early"),
("wait = g.wave && !done && !g.queue.length && !ended(g);","held = turns && g.wave >= turns.round, wait = !turns && g.wave && !done && !g.queue.length && !ended(g);"),
("g.queue.length ? `Wave ${g.wave} attacking`","g.queue.length || held ? `Wave ${g.wave} attacking`"),
("ended(g) || g.queue.length > 0 || !!done);","ended(g) || g.queue.length > 0 || !!held || !!done);"),
("const now = g.queue.length > 0 || (","const now = g.queue.length > 0 || (turns && g.wave >= turns.round) || ("),
("if (room) return tip(NOAUTO, 4);","if (room || turns) return tip(turns ? TURNAUTO : NOAUTO, 4);"),
("const NOPAUSE = ","const TURNAUTO = 'When you take turns, you send your own wave.', NOPAUSE = "),
("press('bAuto', auto || !!room);","press('bAuto', !turns && (auto || !!room));"),
("lock('bAuto', room && NOAUTO,","lock('bAuto', turns ? TURNAUTO : room && NOAUTO,"),
("hot.snapshot(() => ended(g) || team ? {}","hot.snapshot(() => ended(g) || team || turns ? {}"),
("if (inRoom) enterRoom(code); else if (!g.wave)","if (inRoom) enterRoom(code); else if (loadTurns()) {} else if (!g.wave)"),
])
# tools() must be right again after a match
s=open('main.js').read()
a="turns = null; saveTurns();\n"; assert s.count(a)==1
s=s.replace(a,"turns = null; saveTurns(); tools();\n")
a="crew = turns = null; room = new"; s=s.replace(a,"crew = turns = null; saveTurns(); room = new")
open('main.js','w').write(s)
ed('index.html',[
('<div id="battle"><canvas id="mapPic"','<div id="crew" hidden><h2>Take turns</h2><p>Everyone has their own map and plays the same wave, one after another. Best defense wins.</p><div>'+''.join(f'<input maxlength="14" autocomplete="off" aria-label="Name of player {i}" placeholder="{"Player "+str(i) if i<3 else "Add player "+str(i)}">' for i in (1,2,3,4))+'</div></div>\n<div id="battle"><canvas id="mapPic"'),
('<button id="roomLeave" hidden>','<button id="crewX" hidden>Back</button><button id="roomLeave" hidden>'),
('<button id="setFriends">','<button id="setFriends" aria-haspopup="true" aria-expanded="false">'),
('<dl id="endS"></dl>','<ol id="endR" hidden></ol><dl id="endS"></dl>'),
])
ed('style.css',[("/* rooms */","""/* taking turns */
#setup.solo #oTeam{display:none}#crew{display:grid;gap:8px}#crew h2{font-size:var(--s1);line-height:1}#crew p{color:var(--mute);line-height:1.25}#crew div{display:grid;grid-template-columns:1fr 1fr;gap:6px}#crew input{width:100%;min-width:0}
#endR{list-style:none;width:100%;display:grid;gap:5px;padding:0;margin:0}#endR li{display:grid;grid-template-columns:34px minmax(0,1.2fr) minmax(40px,1fr) 118px;gap:12px;align-items:center;text-align:left;border:1px solid var(--soft);background:var(--deep);padding:7px 12px}#endR .on{border-color:var(--brass);background:var(--raise)}#endR .out{opacity:.65}#endR .pl{font-size:14px;color:var(--mute)}#endR .nm{font:400 20px/1.15 var(--t);color:var(--hi);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#endR .hp{height:4px;width:auto}#endR span{text-align:right;font-size:var(--s5);white-space:nowrap}#end.turns #endS{display:none}
#race.turns .act{display:none}#race.turns .r:not(.me){cursor:pointer}
/* rooms */""")])
r=open('README.md').read(); r=r.replace("for up to four friends, as a race or as co-op on one map.","for up to four friends: a race, co-op on one map, or taking turns on one device.").replace("Input, menus, practice bots, the frame loop","Input, menus, practice bots, taking turns, the frame loop"); open('README.md','w').write(r)
