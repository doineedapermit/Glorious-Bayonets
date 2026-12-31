import os
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('sim.js',[
# --- texts and numbers
("rain: { name: 'Rain', tip: 'Wet powder: muskets and rifles do 1 less. Mud: horses and horse guns go 1 tile less.' }","rain: { name: 'Rain', tip: 'Wet powder: muskets and rifles do 1 less. Soft ground swallows round shot: cannon do 1 less beyond 1 tile. Mud: horses and horse guns go 1 tile less.' }"),
("name: 'Thin red line'","name: 'Steady line'"),
("name: 'The New Order', icon: 'crack', tip: 'Nizam-ı Cedid no longer melts away without morale'","name: 'The New Order', icon: 'fire', tip: 'Nizam-ı Cedid does +1 volley damage if it has not moved'"),
("'+1 volley damage if it has not moved this turn. Rain does not spoil its fire'","'+1 volley damage if it has not moved this turn'"),
("canister: ['Canister', '+2 damage to neighbouring tiles']","canister: ['Canister', '+2 damage to neighbouring tiles, +1 two tiles away']"),
("'Fires over regiments, woods and houses, but not at a neighbouring tile'","'Fires over regiments, woods and houses'"),
("1, 1, 'rush disorg rugged'),\n  otNiz: U_('ot', 'Nizam-ı Cedid', 'inf', 70, 6, 4, 1, 1, 'breaks')","1, 1, 'rush disorg rugged breaks'),\n  otNiz: U_('ot', 'Nizam-ı Cedid', 'inf', 88, 6, 4, 1, 1, '')"),
("t.men = t.gun ? t.has.quick ? 6 : t.range > 4 ? 12 : 8 :","t.men = t.gun ? t.n === 'ru' ? 12 : t.has.quick || t.n === 'gb' ? 6 : 8 :"),
("used: false, stood: false, dead: false }","used: false, stood: false, run: false, dead: false }"),
# --- shooting
("  const wall = (X, Y) => { const c = land(X, Y); if (high) return c === 'H' && g.front[Y * W + X] >= 0; return 'WCVHTK'.includes(c) || g.front[Y * W + X] >= 0; };","  const gun = typeOf(u).gun, wall = (X, Y) => { const c = land(X, Y), k = g.front[Y * W + X], q = k >= 0 ? g.units[k] : null, man = !!q && !(gun && real(g) && q.side !== u.side && q.form === 'open'); if (high) return man && (c === 'H' || !gun); return 'WCVHTK'.includes(c) || man; }; // a few skirmishers do not stop a cannon ball"),
("return d > (typeOf(u).has.lob ? 1 : 0) && d <= rangeTo","return d > (typeOf(u).has.lob && !real(g) ? 1 : 0) && d <= rangeTo"),
("(T.has.steady && !u.moved ? 1 : 0) + (T.has.canister && dist(u, t) === 1 ? 2 : 0)","((T.has.steady || taught(g, u, 'nizam') && plain(u.k) === 'otNiz') && !u.moved ? 1 : 0) + (T.has.canister ? dist(u, t) === 1 ? 2 : real(g) && dist(u, t) === 2 ? 1 : 0 : 0)"),
("if (far > 1 && (g.smoke[u.y * W + u.x] || g.smoke[t.y * W + t.x])) d--; if (g.sky === 'rain' && !T.gun && !T.has.steady) d--;","if (far > 1 && (!T.gun && g.smoke[u.y * W + u.x] || g.smoke[t.y * W + t.x])) d--; if (g.sky === 'rain' && (!T.gun || !T.has.lob && far > 1)) d--; if (real(g) && T.gun && far > 1 && typeOf(t).gun && t.form !== 'limb') d--; if (real(g) && u.hp * 2 <= T.hp) d--;"),
# --- charging
("function chargeDamage(g, u, t) { const T = typeOf(u), V = typeOf(t); if (T.horse && t.form === 'square') return 0;","// an unshaken line that has kept its fire throws back horses that come from the front\nconst firm = (g, u, t) => real(g) && typeOf(u).horse && t.form === 'line' && !!t.hold && !t.run && t.coh === typeOf(t).coh && t.hp * 2 > typeOf(t).hp && !flank(t, u.x, u.y);\nfunction chargeDamage(g, u, t) { const T = typeOf(u), V = typeOf(t); if (T.horse && t.form === 'square' || firm(g, u, t)) return 0;"),
# --- orders
("const canMan = u => !u.dead && u.mv","const canMan = u => !u.dead && !u.run && u.mv"),
("const canFire = u => !u.dead && !u.back","// an attack column can close up into a square even after it has marched\nconst canSquare = u => !u.dead && !u.run && !u.back && u.foe < 0 && !u.bog && MAP.sky !== 'plain' && u.form === 'col' && u.mv === most(typeOf(u)) && formsOf(typeOf(u)).includes('square');\nconst canFire = u => !u.dead && !u.run && !u.back"),
("if (!canMan(u) || u.foe >= 0 || u.bog && o.form) { if (!u.dead) say1('stuck', u); continue; }","if (!canMan(u) && !(o.form === 'square' && canSquare(u)) || u.foe >= 0 || u.bog && o.form) { if (!u.dead) say1('stuck', u); continue; }"),
("&& ok(t) && !l.includes(t)","&& !t.run && ok(t) && !l.includes(t)"),
# --- a shot
("hurt(t, d); }; };\n  const watch","const b = real(g) && gun && !typeOf(u).has.lob && dist(u, t) > 1 && g.sky !== 'rain' ? behind(g, t) : null; hurt(t, d); if (b && !b.dead && b.coh > 0) hurt(b, 1); }; }; // round shot goes on into the men behind\n  const watch"),
("if (t.hold && canShootAt(g, t, u.x, u.y)) { t.hold = false; shoot(t, u, true)(); if (u.dead) continue; } blows.push([u, t, chargeDamage(g, u, t)]);","const stood = firm(g, u, t); if (t.hold && canShootAt(g, t, u.x, u.y)) { t.hold = false; shoot(t, u, true)(); if (u.dead) continue; } blows.push([u, t, stood ? 0 : chargeDamage(g, u, t), stood ? 1 : 2]);"),
("x: t.x, y: t.y, d }); hurt(u, 2); continue; }","x: t.x, y: t.y, d }); hurt(u, b[3]); continue; }"),
# --- melee
("for (const [, t, d] of mel) hurt(t, d);","for (const [, t, d] of mel) hurt(t, d);\n  // in the open nobody stands long at bayonet's length: whoever has less heart left is thrown back. Only houses, earthworks and bridges are fought over for hours\n  if (real(g)) for (let k = 0; k < W * H; k++) { if (g.att[k] < 0 || g.front[k] < 0) continue; const a = g.units[g.front[k]], b = g.units[g.att[k]], x = k % W, y = k / W | 0; if (a.coh === 0 && b.coh === 0) { const w = a.hp >= b.hp ? a : b; w.coh = 1; say1('rally', w); continue; } if (!a.coh || !b.coh || a.coh === b.coh || 'VEB'.includes(land(x, y))) continue; const lose = a.coh < b.coh ? a : b, l = [lose, behind(g, lose)].filter(Boolean); for (const u of l) { const f = away(g, u, typeOf(u).gun ? 0 : 1); if (f.length < 2) { hurt(u, 1); continue; } lift(g, u); drop(g, u, ...f[1]); if (!u.back) u.f = toward(u, x, y); say1('retreat', u); } if (!lose.dead) hurt(lose, 1); }"),
# --- rally and rout
("if (u.coh === 0 && T.has.breaks && !(u.k === 'otNiz' && taught(g, u, 'nizam')))","if (u.coh === 0 && T.has.breaks)"),
("u.coh = Math.min(T.coh, u.coh + (u.supp ? 1 : T.has.disorg ? Math.ceil(T.coh / 2) : T.coh));","u.coh = Math.min(T.coh, u.coh + (u.supp ? real(g) ? 0 : 1 : u.run ? (q => q && dist(q, u) <= voiceOf(g, u.side) ? 3 : 1)(genOf(g, u.side)) : T.has.disorg ? Math.ceil(T.coh / 2) : T.coh));"),
("if (u.coh !== was) say1('rally', u); }\n","if (u.coh !== was) say1('rally', u); }\n  // men without heart do not die where they stand: they run, and take no orders until they have found it again\n  if (real(g)) { const gone = []; for (const u of g.units) { if (u.dead || u.x < 0) continue; if (u.coh > 0) { u.run = false; continue; } const first = !u.run, chased = u.foe >= 0 || near(g, u.x, u.y, u.side); u.run = true; u.hold = false; if (chased) hurt(u, 1); if (u.dead) continue; if (first) gone.push(u); const p = away(g, u, typeOf(u).gun ? 0 : 2); if (p.length > 1) { lift(g, u); drop(g, u, ...p[p.length - 1]); if (!u.back) u.f = u.side ? 0 : 4; } if (first || p.length > 1) say({ e: 'rout', u: u.id, p, f: u.f, x: u.x, y: u.y, back: u.back, eng: engaged(g, u), first }); }\n    for (const u of gone) for (const t of g.units) if (!t.dead && !t.run && t.side === u.side && t.x >= 0 && dist(t, u) <= 1 && t.coh > 1) { t.coh--; say({ e: 'panic', u: t.id, coh: t.coh }); } }\n"),
("v += t.cost * (1 - Math.max(0, u.hp) / t.hp); }","v += t.cost * (1 - Math.max(0, u.hp) / t.hp * (u.run ? .5 : 1)); }"),
("// ---------- one turn ----------","// the way out for men who give ground: n steps, away from the enemy and towards their own side\nfunction away(g, u, n) { const foes = g.units.filter(t => !t.dead && t.side !== u.side && t.x >= 0), home = y => u.side ? -y : y, val = (x, y) => { let d = 9; for (const t of foes) d = Math.min(d, Math.max(Math.abs(t.x - x), Math.abs(t.y - y))); return Math.min(d, 4) * 2 + home(y) * .9; }, p = [[u.x, u.y]]; let [x, y] = p[0]; for (let i = 0; i < n; i++) { let b = null, v = i || u.foe >= 0 ? val(x, y) - (i ? 0 : 9) : val(x, y); for (const [a, c] of ALL8) { const X = x + a, Y = y + c; if (!mayEnter(g, u, X, Y) || who(g, X, Y, 1 - u.side) || !room(g, u, X, Y) || a && c && pinched(g, u, x, y, X, Y)) continue; const w = val(X, Y) - (who(g, X, Y, u.side) ? .7 : 0) - (a && c ? .2 : 0); if (w > v + 1e-9) { v = w; b = [X, Y]; } } if (!b) break; p.push(b); [x, y] = b; } return p; }\n\n// ---------- one turn ----------"),
# --- line-up: guns stand in the front line, between the battalions
("for (const u of us) { const t = typeOf(u); put(","const guns = us.filter(u => typeOf(u).gun && !typeOf(u).has.lob), gaps = mid.filter(x => (Math.abs(x - Math.floor(middle())) + 1) % 3 === 0); guns.forEach(u => put(u, gaps.concat(mid), [y0, y1]));\n  for (const u of us) { if (u.x >= 0) continue; const t = typeOf(u); put("),
("canMan, canFire, costOf","canMan, canFire, canSquare, firm, away, costOf"),
])
ed('duel.js',[("S.chargeDamage, legal, one]","S.chargeDamage, S.firm, S.away, S.canMan, S.canFire, S.canSquare, S.lossOf, S.place, legal, one]"),
("+!!u.dead" if False else "+u.dead, +u.used","+u.dead, +!!u.run, +u.used"),
("if (!S.canMan(u) || u.foe >= 0 || form === 0 ||","if (!S.canMan(u) && !(form === 'square' && S.canSquare(u)) || u.foe >= 0 || form === 0 ||"),
("us: ids(q => S.canMan(q) && (!form","us: ids(q => (S.canMan(q) || form === 'square' && S.canSquare(q)) && (!form"),
])
ed('ai.js',[
("const maneuver = u => { if (!S.canMan(u)) return null; const T = S.typeOf(u);","const maneuver = u => { const T = S.typeOf(u); if (!S.canMan(u)) { if (!S.canSquare(u)) return null; const v = place(c, u, u.x, u.y, u.f, 'square') - place(c, u, u.x, u.y, u.f, u.form); return v > .3 ? { v, o: { k: 'form', us: [u.id], form: 'square', f: u.f } } : null; }"),
("const c = { x0: g0.units.map(u => u.x), g, foes,","const lanes = new Map(); if (S.real(g)) for (const u of mine) if (S.typeOf(u).gun && u.form !== 'limb' && !S.typeOf(u).has.lob && S.land(u.x, u.y) !== 'H') { let b = null; for (const t of foes) if (S.canShootAt(g, u, t.x, t.y)) { const v = pain(t, S.shotDamage(g, u, t)); if (!b || v > b[0]) b = [v, t]; } if (b) { const n = S.dist(u, b[1]); for (let i = 1; i < n; i++) lanes.set(Math.round(u.y + (b[1].y - u.y) * i / n) * W + Math.round(u.x + (b[1].x - u.x) * i / n), b[0]); } } // where our own guns shoot, nobody walks\n  const c = { lanes, x0: g0.units.map(u => u.x), g, foes,"),
("  // stay together, and close in\n","  if (!T.gun && c.lanes.size) v -= (c.lanes.get(y * W + x) || 0) * .5;\n  // stay together, and close in\n"),
])
