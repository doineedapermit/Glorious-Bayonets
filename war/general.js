(() => {
const V = WAR.values, M = WAR.math, { min, max, abs, round, sqrt } = Math;

// ---------- judgment: the same few lines decide in a battle and in the recorded situations of tools/decide.js ----------
const KINDS = WAR.KINDS = ['attack', 'turn', 'counter', 'hold', 'wait', 'retreat', 'send', 'keep', 'pursue', 'observe', 'join', 'guns', 'talk'];
const PUSH = { attack: 1, turn: 0.8, counter: 0.6, pursue: 0.6, join: 0.1, send: 0.1, hold: -0.3, wait: -0.5, observe: -0.3, keep: -0.3, guns: 0,
  talk: -0.6, retreat: -0.9 };
const CALM = { wait: 1, hold: 0.5, observe: 0.5, keep: 0.5, guns: 0.3, attack: -0.5 };
// s: what he sees, words of profiles.js. options: [{ kinds: [kind, kind?], stake: 0..9 }]. Returns { worth: [..], why: [[habit, ..], ..] }
WAR.weigh = (s, options, who) => {
  const p = WAR.profile(who), t = p.traits, T = V.temper, J = V.judge, side = {};
  const habits = p.rules.map(r => ({ r, f: M.clamp(r.when(s)) })).filter(h => h.f > 0.05);
  const like = T.likes[0] + T.likes[1] * t.risk;
  const worth = kind => {
    const w = J[kind]; let v = w.base;
    for (const k in w) if (k !== 'base') v += w[k] * (s[k] || 0);
    v += T.aggression * (t.aggression - 5) / 5 * (PUSH[kind] || 0) + T.patience * (t.patience - 5) / 5 * (CALM[kind] || 0);
    if (kind === 'pursue') v += T.pursuit * (t.pursuit - 5) / 5;
    if (kind === 'guns') v += T.artilleryMassing * (t.artilleryMassing - 5) / 5;
    if (kind === 'keep') v += T.reserve * (t.reserveShare - V.general.reserve);
    for (const h of habits) v += T.habit * h.f * (h.r.leans[kind] || 0);
    return v;
  };
  const all = [], why = [];
  for (const o of options) {
    let v = 0; for (const k of o.kinds) v += (side[k] ?? (side[k] = worth(k))) / o.kinds.length;
    const far = o.stake - like; all.push(v - T.stake * far * far);
    why.push(habits.filter(h => o.kinds.some(k => h.r.leans[k] > 0)).map(h => h.r.id));
  }
  return { worth: all, why };
};
// ---------- what he sees, put into the few words of WAR.weigh ----------
// view: know.view. map: { ground, base, aim, start } = his map, his road home, what he was sent for, and his own morning return by man.
const G = V.general, PRESSED = { pressed: 0.6, broken: 1 };
const low = e => e.state === 'routing' || e.state === 'broken' || e.state === 'shaken';
const strongAt = (ground, x, y, tx, ty) => {              // how good the place (x, y) is against men who come from (tx, ty): houses, works, height
  const c = ground.cover(x, y), d = M.len(tx - x, ty - y) || 1, k = min(1, 500 / d), rise = ground.height(x, y) - ground.height(x + (tx - x) * k, y + (ty - y) * k);
  return M.clamp((c === 'village' || c === 'works' ? 0.6 : c === 'wood' ? 0.3 : 0) + max(0, rise) / G.hill);
};
const assess = WAR.assess = (view, map) => {
  const { ground, aim, base } = map, subs = view.own.filter(o => o.id !== map.chief), top = view.own[0];
  const men = top.men, start = top.start || 1, now = view.now;
  // the enemy as he believes him to be: old news count less, runaways not at all
  const foes = []; let sum = 0, weak = 0, x = 0, y = 0, moving = 0, sure = 0, live = 0;
  for (const c of view.contacts) {
    const w = (c.arm === 'guns' ? (c.guns || 6) * 60 : c.men || 500), age = now - (c.night ? max(c.at, map.begin ?? c.at) : c.at), fresh = M.clamp(1 - (age - 1200) / 7200, 0.3, 1);       // what was there last night is there at dawn
    if (c.state === 'routing') { weak += w * fresh; continue; } if (low(c)) weak += w * 0.5 * fresh;
    foes.push({ x: c.x, y: c.y, w: w * fresh, arm: c.arm, moving: !!c.moving, weak: low(c), facing: c.facing, form: c.form, age, night: !!c.night, id: c.id }); sum += w * fresh; x += c.x * w * fresh; y += c.y * w * fresh;
    if (c.moving) moving += w; if (age < 1800) { sure += w * fresh; if (!c.night) live += w; }
  }
  // nothing seen yet: he looks for him where he is to go, or beyond the middle of the map
  if (sum) { x /= sum; y /= sum; } else { const p = aim && aim.places && ground.place(aim.places[0]); if (p) { x = p.x; y = p.y; } else { x = -base.x * 0.3; y = -base.y * 0.3; } }
  let cx = 0, cy = 0, n = 0; for (const o of map.pieces) { const v = view.own.find(q => q.id === o); if (v && v.state !== 'away' && v.men > 0) { cx += v.x * v.men; cy += v.y * v.men; n += v.men; } }
  cx = n ? cx / n : top.x; cy = n ? cy / n : top.y;
  const f = M.atan2(y - cy, x - cx), fx = M.cos(f), fy = M.sin(f), lat = (px, py) => (px - cx) * fy - (py - cy) * fx, far = (px, py) => (px - cx) * fx + (py - cy) * fy;
  // three parts of his line: right is +. What stands there, and how near
  let wide = 0; for (const e of foes) { e.lat = lat(e.x, e.y); e.far = far(e.x, e.y); wide = max(wide, abs(e.lat)); } wide = M.clamp(wide, 600, 3000);
  const part = a => a < -wide / 3 ? 0 : a > wide / 3 ? 2 : 1, parts = [0, 1, 2].map(i => ({ i, men: 0, x: 0, y: 0, moving: 0, hard: 0, ours: 0 }));
  for (const e of foes) { const p = parts[part(e.lat)]; p.men += e.w; p.x += e.x * e.w; p.y += e.y * e.w; if (e.moving) p.moving += e.w; p.hard += strongAt(ground, e.x, e.y, cx + (e.x - cx) * 0.3, cy + (e.y - cy) * 0.3) * e.w; }
  for (const p of parts) if (p.men) { p.x /= p.men; p.y /= p.men; p.hard /= p.men; p.moving /= p.men; }
  let strong = 0, cut = 0, back = 0; const SP = G.spent;
  let need = 0, good = 0, goods = 0, away = 0, worst = null, threat = 0;
  for (const id of map.pieces) {
    const o = view.own.find(q => q.id === id); if (!o) continue; away += o.coming || 0; if (!o.men) continue;
    parts[part(lat(o.x, o.y))].ours += o.men; good += strongAt(ground, o.x, o.y, x, y) * o.men; goods += o.men;
    let here = 0; let us = 0; for (const e of foes) if (M.len(e.x - o.x, e.y - o.y) < 900) here += e.w; for (const k of map.pieces) { const q = view.own.find(v => v.id === k); if (q && q.men && q.state !== 'away' && M.len(q.x - o.x, q.y - o.y) < 900) us += q.men; }
    const lost = (o.lost || 0) / ((o.start - (o.coming || 0)) || 1), hurt = (PRESSED[o.state] || 0) * 0.6 + M.clamp(here / us - 1, 0, 1) * 0.3 + lost * 0.6; if (here && hurt > need) { need = hurt; worst = o; }
    if (here > us * 1.3) threat += o.men;
    strong += o.men * (o.state === 'broken' ? SP[0] : o.state === 'pressed' ? SP[1] : 1);
    // is the enemy between him and the road home?
    const bd = M.len(base.x - o.x, base.y - o.y) || 1, bx = (base.x - o.x) / bd, by = (base.y - o.y) / bd; let behind = 0;
    for (const e of foes) { const k = (e.x - o.x) * bx + (e.y - o.y) * by, q = abs((e.x - o.x) * by - (e.y - o.y) * bx); if (!e.night && k > 200 && k < min(bd, 4000) && q < 1500) behind += e.w * (e.arm === 'horse' ? G.loose : 1); } if (behind > o.men * 0.3) cut += o.men * (o.state === 'pressed' || o.state === 'broken' ? 1 : o.task && !o.task.done && (o.task.do === 'attack' || o.task.do === 'go') ? (o.state === 'engaged' ? 0.5 : 0) : 1); back += o.men;      // who goes round the enemy by his own order is not cut off
  }
  // places he had and has no more, as he was told
  const places = new Map(); for (const r of view.reports) if (r.about && (r.kind === 'taken' || r.kind === 'lost')) { const q = places.get(r.about); if (!q || q.seen <= r.seen) places.set(r.about, r); }
  let gone = 0; for (const r of places.values()) if (r.kind === 'lost' && ground.place(r.about)) gone += G.lostPlace * (aim && aim.keep && aim.keep.includes(r.about) ? 2 : 1); gone = min(gone, 0.4); cut = back ? cut / back : 0;
  for (const r of view.reports) if ((r.needs || r.rank > 2 || r.sheet) && r.kind !== 'sheet' && now - (r.last ?? r.seen ?? 0) < 1500 && (r.kind === 'help' || r.kind === 'wavering' || r.kind === 'broken' || r.kind === 'lost')) need = max(need, 0.7);
  const ease = sum ? M.clamp((strong - sum) / max(strong, sum)) : 0;
  const open = parts.filter(p => p.men > 0 || sum > 0).map(p => p.men / (sum || 1)), least = open.length ? min(...open) : 0.3;
  const beat = weak / (sum + weak || 1), lost = (top.lost ?? start - men) / ((start - (top.coming || 0)) || 1), all = men + away * 0.5;
  const s = {
    odds: sum ? M.clamp((strong + top.men - n - sum) / max(men, sum), -1, 1) : 0,            // men in hand, not men on the roll
    chance: M.clamp((sum ? moving / sum * 0.3 : 0) + (0.33 - least) * 0.9 + max(0, beat) * 0.5),
    beaten: M.clamp(beat * 1.6), danger: M.clamp(((n ? threat / n : 0) * 0.6 + gone) * (1 - 0.5 * ease) + lost * 1.2 + max(0, (sum - all) / (sum || 1)) * 0.4 + cut * G.cut),      // a hole in the line is half as bad for one who has twice the men
    strong: M.clamp(sum ? parts.reduce((a, p) => a + p.hard * p.men, 0) / sum : 0), good: M.clamp(goods ? good / goods : 0), help: M.clamp(away / start * 2), need: M.clamp(need),
    time: M.clamp(away / start + (view.light < 0.3 ? 0.3 : 0)), worn: M.clamp(lost * 2), unsure: M.clamp(sum < men * 0.4 ? 0.8 - sum / men : 0.5 * (1 - sure / sum)), late: M.clamp(1 - (map.end - now) / 7200),
  };
  return { s, parts, foes, sum, x, y, cx, cy, f, fx, fy, wide, worst, lat, far, seen: sum > 0, live, cut, gone };
};

// ---------- the choice, and the orders that follow from it ----------
// memo is what he remembers: { kind, part, since, main, pin, reserve, why }. Nothing here is rolled; the same view gives the same orders.
WAR.decide = (view, who, map, memo = {}) => {
  const p = WAR.profile(who), t = p.traits, now = view.now, a = assess(view, map), { s } = a, own = new Map(view.own.map(o => [o.id, o])), out = [], why = [];
  const waiting = new Set((view.orders || []).filter(o => o.when && o.when.kind !== 'now' && !['done', 'replaced', 'lost'].includes(o.heard || o.state || '')).map(o => o.to));
  const live = map.pieces.map(id => own.get(id)).filter(o => o && o.men > 0 && o.state !== 'away' && o.state !== 'gone' && o.state !== 'broken').map(o => {
    let near = 1e9; for (const e of a.foes) if (!e.night) near = min(near, M.len(e.x - o.x, e.y - o.y));
    return { ...o, lat: a.lat(o.x, o.y), far: a.far(o.x, o.y), horse: map.horse.has(o.id), near, tied: o.state === 'engaged' || o.state === 'pressed' || near < G.tied }; });
  const order = (to, task, more = {}) => {                                                   // only if it is news to him
    if (map.proud && map.proud.has(to) && (task.do === 'hold' || task.do === 'support')) return;          // an ally who would not listen
    if (task.do === 'hold' && p.behind) task = { ...task, behind: true };
    const o = own.get(to), q = o && o.task; if (q && !q.done && q.do === task.do && q.who === task.who && (task.x === undefined || M.len((q.x ?? 1e9) - task.x, (q.y ?? 1e9) - task.y) < G.same)) return;
    out.push({ to, task, ...more });
  };
  if (!live.length) return { orders: out, why, memo };
  const foot = live.filter(o => !o.horse), horse = live.filter(o => o.horse), total = foot.reduce((n, o) => n + o.men, 0);
  const age = now - (memo.since ?? -1e9), places = (map.aim && map.aim.places || []).map(id => map.ground.place(id)).filter(Boolean);
  const keeps = (map.aim && map.aim.keep || []).map(id => map.ground.place(id)).filter(Boolean);
  const taken = q => !a.foes.some(e => M.len(e.x - q.x, e.y - q.y) < 400) && live.some(o => M.len(o.x - q.x, o.y - q.y) < 500), wanted = places.filter(q => !taken(q));

  // 1. the whole: attack where, hold, wait, break off, pursue. Looked at when something has changed, not at every glance
  const mains = (memo.main || []).map(id => own.get(id)).filter(Boolean), done = mains.length && mains.every(o => o.task && o.task.done), failed = mains.length && mains.filter(o => o.state === 'broken' || o.men < o.start * G.failed).length * 2 >= mains.length;
  const arrived = memo.count !== undefined && view.own.some(o => map.pieces.includes(o.id) && o.state !== 'away' && (memo.away || []).includes(o.id));
  const planned = live.filter(o => o.task && !o.task.done && ['attack', 'go', 'hold'].includes(o.task.do)), hurt = map.pieces.map(id => own.get(id)).filter(o => o && (o.state === 'broken' || o.state === 'gone' || o.state === 'pressed' && o.men < o.start * G.goesOn)).length;
  // a plan is left alone while it runs; not when it has plainly failed
  const wrecked = s.worn > G.scratch && (s.danger > G.alarm || hurt >= map.pieces.length * G.ruined || a.cut > 0.3);
  const told = memo.kind === 'plan' && !(s.worn > 0.4 && age > G.hold) && !wrecked && (waiting.size > 0 || planned.some(o => o.task.do !== 'hold'));
  // the enemy who stood before him is there no more
  const peak = max(memo.peak || 0, a.live), tied = live.some(o => o.tied), retiring = a.foes.reduce((n, e) => n + (e.age < 1800 && e.moving && e.facing !== null && e.facing !== undefined && M.cos(e.facing - M.atan2(e.y - a.cy, e.x - a.cx)) > 0.5 && !live.some(o => M.len(e.x - o.x, e.y - o.y) < 1000) ? e.w : 0), 0);
  const left = peak > total * 0.25 && !tied && memo.kind !== undefined && memo.kind !== 'retreat' ? M.clamp(1 - (a.live - retiring) / (peak * G.left)) : 0;
  const news = memo.over ? false : memo.kind === undefined || memo.kind === 'plan' && wrecked || age > G.breath && (done || failed || arrived) || s.beaten > 0.45 && memo.kind !== 'pursue' && memo.kind !== 'attack' && memo.kind !== 'turn' || s.danger > 0.55 && age > 1200 || left > 0.5 && (memo.kind !== 'pursue' || age > G.between)
    || (memo.kind === 'hold' || memo.kind === 'counter' || memo.kind === 'retreat' && !memo.over || memo.kind === 'wait' || memo.kind === 'guns' || memo.kind === 'observe') && age > G.again || memo.kind !== 'hold' && age > G.hold && mains.filter(o => o.state === 'marching').length * 2 <= mains.length;
  const m = { ...memo, count: 1, away: age > G.breath || !memo.away ? map.pieces.filter(id => (own.get(id) || {}).state === 'away') : memo.away, peak, tried: failed && memo.goal && !memo.counted ? (memo.tried || []).concat([memo.goal]) : memo.tried || [], counted: failed || memo.counted, left };
  if (a.live > peak * 0.3) m.last = { x: a.x, y: a.y, f: a.f };
  const light = map.dark ? map.dark - now : 1e9, walk = (o, x, y) => M.len(o.x - x, o.y - y) / G.walk;
  const past = (ax, ay, bx, by, toX, toY) => a.foes.some(e => { if (M.len(e.x - toX, e.y - toY) < 900) return false; const dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy || 1, k = M.clamp(((e.x - ax) * dx + (e.y - ay) * dy) / q); return M.len(ax + dx * k - e.x, ay + dy * k - e.y) < G.clear; });     // does this way lead past formed enemies?
  // one who has the enemy before him goes straight on or nowhere: not sideways along that enemy's muskets
  const sendable = (o, q) => o.state !== 'pressed' && (o.tied ? M.len(o.x - q.x, o.y - q.y) < G.short || M.len(o.x - q.x, o.y - q.y) < G.own && M.cos(M.atan2(q.y - o.y, q.x - o.x) - a.f) > 0.7 : walk(o, q.x, q.y) < light - 1800 && M.len(o.x - q.x, o.y - q.y) < G.march);
  const goalIn = (q, side) => {                                                              // what is struck in that part of his line
    let goal = q.men ? { x: q.x, y: q.y } : { x: a.x, y: a.y };
    if (!q.men && a.foes.length) { const last = a.foes.slice().sort((u, v) => (v.lat - u.lat) * (side || 1) || u.x - v.x || u.y - v.y)[0]; let x = 0, y = 0, n = 0; for (const e of a.foes) if (M.len(e.x - last.x, e.y - last.y) < 600) { x += e.x * e.w; y += e.y * e.w; n += e.w; } goal = { x: x / n, y: y / n }; }      // nobody stands out there: against his last men on that side
    const w = wanted.length && wanted.slice().sort((u, v) => M.len(u.x - goal.x, u.y - goal.y) - M.len(v.x - goal.x, v.y - goal.y) || (u.id < v.id ? -1 : 1))[0]; if (w && M.len(w.x - goal.x, w.y - goal.y) < a.wide * 0.7 || w && !a.seen) goal = { x: w.x, y: w.y, place: w.id };
    return goal;
  };
  // the way round his wing for one body: where it turns inward, or null if it is too long, too late or leads past his muskets
  const round_ = (o, goal, side) => {
    const end = a.foes.reduce((v, e) => e.w > 0 && M.len(e.x - goal.x, e.y - goal.y) < 2500 ? max(v, e.lat * side) : v, a.lat(goal.x, goal.y) * side), out2 = (end + G.round) * side, up = a.far(goal.x, goal.y) - G.short;
    const wx = a.cx + a.fy * out2 + a.fx * up, wy = a.cy - a.fx * out2 + a.fy * up, way = M.len(wx - o.x, wy - o.y) + M.len(goal.x - wx, goal.y - wy);
    return way > G.march || way / G.walk > light - G.daylight || past(o.x, o.y, wx, wy, goal.x, goal.y) ? null : { x: wx, y: wy, way };
  };
  const list_ = foot.length ? foot : live;
  // as long as much of the army is whole, a hole in the line is a crisis and not a defeat: nobody leaves, or gives up striking, with most of his men unused
  const whole = M.clamp((live.reduce((n, o) => n + (o.men > o.start * G.whole && o.state !== 'pressed' && o.state !== 'broken' ? o.men * (o.tied ? 0.5 : 1) : 0), 0) / (live.reduce((n, o) => n + o.start, 0) || 1) - G.fresh) / G.fresh);
  if (news && !told) {
    const choice = [], push = (kinds, stake, part, extra, sit = s) => { const r = WAR.weigh(sit, [{ kinds, stake }], who); if (map.show) map.show(kinds[0], part, r.worth[0], extra); choice.push({ kind: kinds[0], part, v: r.worth[0] + extra + (kinds[0] === 'hold' || kinds[0] === 'wait' ? nature : 0), why: r.why[0] }); };
    const goal = G.aim * (wanted.length ? (keeps.length ? M.clamp(1 - 2 * s.help, -1, 1) : 1) : keeps.length ? -1 : 0), old = m.tried.slice(-6), nature = G.nature * (t.patience - t.aggression) / 10 * (1 - max(s.danger, s.need * 0.7));      // the quiet before the fight; not when the house burns
    for (const q of a.parts) {
      const near = goal > 0 && wanted.some(w => abs(a.lat(w.x, w.y) - (q.i - 1) * a.wide * 0.67) < a.wide * 0.4) ? G.aim * 0.5 : 0, odds = a.seen ? M.clamp((total * G.main - q.men) / max(total * G.main, q.men), -1, 1) : 0;
      const sit = { ...s, strong: q.i === 1 || !a.seen ? q.hard : M.clamp(max(s.strong, a.parts[1].hard) - q.hard),      // going round pays where the front is strong, not where that wing itself is
         odds: (s.odds + odds) / 2, chance: M.clamp(s.chance + q.moving * 0.2 + (a.sum ? 0.33 - q.men / a.sum : 0) * 0.5) };
      // only what can be done: bodies that are free and near enough must be there for it, and one of them stays in hand
      const at = goalIn(q, q.i - 1), able = list_.filter(o => sendable(o, at)), force = able.reduce((n, o) => n + o.men, 0), sides = q.i !== 1 && a.seen, freeOnes = able.filter(o => !o.tied);
      if (!able.length || force < total * 0.2 || sides && (freeOnes.length < 2 || !freeOnes.some(o => round_(o, at, q.i - 1) || M.len(o.x - at.x, o.y - at.y) < G.short * 2))) continue;
      const again = -G.rash * M.clamp((s.danger - 0.3) / 0.4) * (1 - whole) - G.tried * old.filter(g => M.len(g.x - at.x, g.y - at.y) < 1000).length;
      push(sides ? ['turn'] : ['attack'], sides ? 5 : 6, q.i, goal + near + again, sit); if (q.i === 1 && s.strong > 0.2) push(['guns', 'attack'], 5, 1, goal + near + again, sit);
    }
    push(['hold'], 3, 1, keeps.length && !wanted.length ? G.aim : 0); push(['wait'], 2, 1, -max(goal, 0) * 0.5);      // who was sent to keep a place does not run after battles, and who was sent to take one does not stand; who has both to do waits for the help he expects
     if (s.need > 0.35 && a.worst && list_.some(o => !o.tied && o.id !== a.worst.id && M.len(o.x - a.worst.x, o.y - a.worst.y) < G.helpFar)) push(['counter'], 5, 1, 0);          // a counter-stroke needs somebody who can strike
    if (s.danger > 0.3 || s.worn > 0.5) push(['retreat'], 3, 1, -G.rash * whole); if (s.beaten > 0.3 || left > 0.5) push(['pursue'], 4, 1, left > 0.5 ? left * G.follow : 0, left > 0.5 ? { ...s, beaten: max(s.beaten, left), unsure: 0 } : s);
    // the part of the enemy he is going for already, wherever it stands now
    let same = memo.part; if (memo.goal) { let q = 1e9; for (const p of a.parts) if (p.men) { const d = M.len(p.x - memo.goal.x, p.y - memo.goal.y); if (d < q) { q = d; same = p.i; } } }
    const blow = { attack: 1, turn: 1, guns: 1 };
    let best = null; for (const c of choice) { const v = c.v + ((c.kind === memo.kind || blow[c.kind] && blow[memo.kind]) && (c.part === same || !blow[c.kind]) && !failed ? G.stay * (done ? 0.5 : 1) * (1 - M.clamp((s.danger - 0.4) / 0.4)) : 0); if (!best || v > best.v) best = { ...c, v }; }
    // he does not turn an army round for a small gain
    const resolved = ['attack', 'turn', 'guns', 'pursue'].includes(best.kind);   // the same plan, but nobody is on his way any more: new orders for where the enemy stands now
    const there = memo.goal && a.foes.some(e => M.len(e.x - memo.goal.x, e.y - memo.goal.y) < 700);
    if (blow[best.kind] && blow[memo.kind] && best.part === same && there && !done && !failed && !arrived) { m.fresh = false; best.kind = memo.kind; best.part = memo.part; }   // it goes as ordered
    else if (resolved || memo.kind === undefined || best.kind !== memo.kind || best.part !== memo.part || done || failed || arrived) { m.fresh = true; } else m.fresh = false;
    if (m.fresh) m.counted = false; m.kind = best.kind; m.part = best.part; m.since = now; m.why = best.why; why.push(best.kind, ...best.why);
  } else m.fresh = false;

  // 2. orders for it
  const back = (o, d) => ({ x: o.x - a.fx * d, y: o.y - a.fy * d });
  const here = o => { const k = keeps.find(q => M.len(q.x - o.x, q.y - o.y) < 700); return k && o === near(foot, k) ? { x: k.x, y: k.y } : { x: o.x, y: o.y }; };
  const near = (list, q) => list.slice().sort((u, v) => M.len(u.x - q.x, u.y - q.y) - M.len(v.x - q.x, v.y - q.y) || (u.id < v.id ? -1 : 1))[0];
  const share = M.clamp(t.reserveShare, 0, 0.5);
  const reserveOf = (list, goal) => {                                                        // rear ones first; the least hurt; never the whole
    if (list.length < 2) return []; const keep = []; let n = 0;
    for (const o of list.slice().sort((u, v) => u.far - v.far + (goal ? 0.3 * (M.len(u.x - goal.x, u.y - goal.y) - M.len(v.x - goal.x, v.y - goal.y)) : 0) || (u.id < v.id ? -1 : 1))) {
      if (keep.length >= list.length - 1 || n + o.men * 0.5 > total * share) continue; keep.push(o); n += o.men; }
    return keep;
  };
  if (m.fresh && m.kind) {
    if (m.kind === 'retreat') {                                                              // the worn first, the freshest and the horse last
      const last = foot.slice().sort((u, v) => v.men / v.start - u.men / u.start || (u.id < v.id ? -1 : 1))[0];
      for (const o of live) { if (foot.length > 2 && (o === last || o.horse)) { order(o.id, { do: 'hold', x: o.x, y: o.y, facing: a.f }); order(o.id, { do: 'withdraw', x: map.base.x, y: map.base.y }, { when: { kind: 'at', t: now + G.rear } }); } else order(o.id, { do: 'withdraw', x: map.base.x, y: map.base.y }); }
      order(map.chief, { do: 'withdraw', x: map.base.x, y: map.base.y }); m.main = []; m.reserve = []; m.over = true;
    } else if (m.kind === 'pursue') {
      // horse after him to keep touch; the foot behind it, by bounds, towards where he was last; the worn stay
      const last = a.live > 0 && a.seen ? { x: a.x, y: a.y, f: a.f } : m.last || { x: a.x, y: a.y, f: a.f }, fresh = live.filter(o => o.horse || o.men > o.start * 0.75), n = m.bounds = left > 0.5 ? (memo.kind === 'pursue' ? (memo.bounds || 0) + 1 : 0) : 0;
      const to = { x: last.x + M.cos(last.f) * (300 + n * 1500), y: last.y + M.sin(last.f) * (300 + n * 1500) };
      for (const o of fresh) { const d = M.len(to.x - o.x, to.y - o.y) || 1, k = o.horse || s.beaten > 0.3 ? 1 : min(1, G.step / d); order(o.id, left > 0.5 && !o.horse && a.live < total * 0.1 ? { do: 'go', x: o.x + (to.x - o.x) * k, y: o.y + (to.y - o.y) * k } : { do: 'pursue', x: o.x + (to.x - o.x) * k, y: o.y + (to.y - o.y) * k }); }
      if (left > 0.5 && !horse.length) out.push({ to: map.chief, task: { do: 'look', x: to.x, y: to.y } });                 // no horse: an officer rides to see
      m.main = fresh.map(o => o.id); m.reserve = [];
    } else if (m.kind === 'attack' || m.kind === 'turn' || m.kind === 'guns') {
      const q = a.parts[m.part], side = m.part - 1, goal = goalIn(q, side), able = foot.filter(o => sendable(o, goal)), loose = able.filter(o => !o.tied);
      m.goal = { x: goal.x, y: goal.y };
      const keep = reserveOf(loose, goal), line = able.filter(o => !keep.includes(o)).sort((u, v) => M.len(u.x - goal.x, u.y - goal.y) - M.len(v.x - goal.x, v.y - goal.y) || (u.id < v.id ? -1 : 1));
      const main = []; let n = 0; for (const o of line) if (!main.length || n + o.men * 0.5 < total * G.main) { main.push(o); n += o.men; } const pin = foot.filter(o => !main.includes(o) && !keep.includes(o));
      if (!main.length && keep.length) main.push(keep.pop());
      const close = (o, q) => q && M.len(o.x - q.x, o.y - q.y) < G.helpFar;
      const aside = a.fy, along = -a.fx, effort = M.clamp(0.5 + (t.risk - 5) * 0.04 + (m.kind === 'guns' ? -0.3 : 0), 0.1, 0.85);
      const blows = [];                                                                         // who, over which ground, and how long he needs: they are to arrive together
      main.sort((u, v) => u.lat - v.lat || (u.id < v.id ? -1 : 1)).forEach((o, i) => {
        const off = (i - (main.length - 1) / 2) * G.abreast, x = goal.x + aside * off, y = goal.y + along * off, task = { do: 'attack', x, y, effort };
        if (m.kind === 'turn' && a.seen) {                                                   // round his wing out of his sight of fire, then inward
          const w = o.tied ? null : round_(o, goal, side);
          if (w && M.len(w.x - o.x, w.y - o.y) > 500 && M.len(goal.x - o.x, goal.y - o.y) > G.short * 1.4) { const g = { x: w.x + a.fy * off * side, y: w.y - a.fx * off * side }; order(o.id, { do: 'go', ...g, facing: M.atan2(goal.y - w.y, goal.x - w.x) }); blows.push({ o, task, first: M.len(g.x - o.x, g.y - o.y) / G.walk, then: M.len(x - g.x, y - g.y) / G.walk }); return; }
        }
        blows.push({ o, task, first: 0, then: M.len(x - o.x, y - o.y) / G.walk });
      });
      const all = max(...blows.map(b => b.first + b.then)); for (const b of blows) { const t0 = now + all - b.then; if (b.first || t0 > now + G.together) order(b.o.id, b.task, { when: { kind: 'at', t: t0 } }); else order(b.o.id, b.task); }
      // the others keep him busy: near enough for their guns, not in a fight they cannot win
      for (const o of pin) { if (o.tied && o.task && !o.task.done && (o.task.do === 'attack' && o.men > o.start * G.failed || o.task.do === 'hold')) continue;       // he is in it: a new order would only pull him out
        let d = 1e9; for (const e of a.foes) d = min(d, M.len(e.x - o.x, e.y - o.y)); const step = a.seen && d > G.pin && d < 1e9 ? min(d - G.pin, 1500) : 0, h = here(o); order(o.id, { do: 'hold', x: h.x + a.fx * step, y: h.y + a.fy * step, facing: a.f }); }
      const mid = main[main.length >> 1]; if (mid) for (const o of keep) order(o.id, { do: 'support', who: (close(o, mid) ? mid : near(foot.filter(v => v !== o), o)).id });
      const about = o => close(o, mid) ? mid : near(foot, o);
      horse.filter(o => !o.tied).sort((u, v) => u.lat - v.lat || (u.id < v.id ? -1 : 1)).forEach((o, i) => order(o.id, { do: 'support', who: (i % 2 && pin.length ? near(pin, o) : about(o) || o).id, role: 'flank' }));
      if (map.guns.length) map.guns.forEach((id, i) => { const off = (i - (map.guns.length - 1) / 2) * 120, d = G.battery; out.push({ to: id, task: { do: 'hold', x: goal.x - a.fx * d + a.fy * off, y: goal.y - a.fy * d - a.fx * off, facing: a.f } }); });
      m.main = main.map(o => o.id); m.pin = pin.map(o => o.id); m.reserve = keep.map(o => o.id); if (!main.length) m.kind = 'hold';
    } else if (m.kind === 'hold' || m.kind === 'wait' || m.kind === 'counter' || m.kind === 'observe') {
      const loose = foot.filter(o => !o.tied), first = m.kind === 'counter' && a.worst ? near(loose.filter(o => o.id !== a.worst.id && M.len(o.x - a.worst.x, o.y - a.worst.y) < G.helpFar), a.worst) : null, keep = first ? [first, ...reserveOf(loose.filter(o => o !== first), null)] : reserveOf(loose, null), line = foot.filter(o => !keep.includes(o)); m.main = [];
      const busy = o => m.kind === 'counter' && o.task && o.task.do === 'attack' && !o.task.done && o.men > o.start * G.goesOn && o.state !== 'pressed' || o.tied && o.task && o.task.do === 'hold' && !o.task.done;        // who is attacking with good men goes on
      for (const o of line) if (!busy(o)) order(o.id, { do: 'hold', ...here(o), facing: a.f }); const mid = near(line, { x: a.cx, y: a.cy });
      if (mid) { for (const o of keep) if (o !== first && !busy(o)) order(o.id, { do: 'support', who: near(line, o).id }); for (const o of horse) if (!o.tied) order(o.id, { do: 'support', who: near(line, o).id, role: 'flank' }); }
      m.reserve = keep.map(o => o.id); if (first) strike(first, a.worst);
    }
  }
  function strike(o, w) { let x = 0, y = 0, n = 0; for (const e of a.foes) if (M.len(e.x - w.x, e.y - w.y) < 900) { x += e.x * e.w; y += e.y * e.w; n += e.w; } order(o.id, n ? { do: 'attack', x: x / n, y: y / n, effort: 0.7 } : { do: 'support', who: w.id }); m.reserve = (m.reserve || []).filter(id => id !== o.id); m.spent = now; }

  // a division that has done its work does not stand idle while others fight: on against the nearest enemy
  if (!m.fresh && !m.over && ['attack', 'turn', 'guns', 'plan'].includes(m.kind)) for (const o of foot) {
    if (!o.task || !o.task.done || waiting.has(o.id) || o.men < o.start * G.failed || (m.reserve || []).includes(o.id) || o.task.do !== 'attack' && o.task.do !== 'support' || now - ((m.sent || {})[o.id] ?? -1e9) < G.between) continue;
    const e = a.foes.length && near(a.foes.map((v, i) => ({ ...v, id: i })), o); if (!e || M.len(e.x - o.x, e.y - o.y) > G.onward) continue;
    let x = 0, y = 0, n = 0; for (const v of a.foes) if (M.len(v.x - e.x, v.y - e.y) < 500) { x += v.x * v.w; y += v.y * v.w; n += v.w; } const us = foot.reduce((q, v) => q + (M.len(v.x - o.x, v.y - o.y) < 1000 ? v.men : 0), 0);
    if (n < us * (0.9 + 0.04 * (t.risk - 5))) { order(o.id, { do: 'attack', x: x / n, y: y / n, effort: 0.6 }); m.sent = { ...m.sent, [o.id]: now }; why.push('on against the next'); }
  }

  // a column that files past within reach and shows its flank: the nearest free body goes for it, at the place where it will be
  if (!m.over && m.kind !== 'retreat' && !told) for (const e of a.foes) {
    if (!e.moving || e.form !== 'march' && e.form !== 'column' && e.form !== 'limbered' || e.age > 900 || e.night || e.facing === null || e.facing === undefined || e.arm === 'guns' || now - (m.crossed ?? -1e9) < G.between / 2) continue;
    const o = near(foot.filter(v => v.state !== 'pressed' && v.state !== 'engaged' && !waiting.has(v.id) && !(v.task && v.task.do === 'attack' && !v.task.done) && v.men > v.start * G.failed), e); if (!o || o.near < 300) continue;
    const d = M.len(e.x - o.x, e.y - o.y), side = abs(M.cos(e.facing - M.atan2(o.y - e.y, o.x - e.x))); if (d > G.across || side > 0.5) continue;
    let n = 0; for (const v of a.foes) if (M.len(v.x - e.x, v.y - e.y) < 800) n += v.w; if (n > o.men * (G.acrossIf + 0.06 * (t.aggression - 5))) continue;
    const t1 = e.age + 300, x = e.x + M.cos(e.facing) * t1 * G.walk, y = e.y + M.sin(e.facing) * t1 * G.walk, far = M.len(x - o.x, y - o.y); order(o.id, { do: 'attack', x: far < G.across * 1.3 ? x : e.x, y: far < G.across * 1.3 ? y : e.y, effort: 0.8 }); m.crossed = now; why.push('strikes the column that shows its flank'); break;
  }

  // 3. the reserve: who cries for it, and is it time? One at a time, and the last one only for need or for the blow that decides.
  // While a plan runs or he only parries, whoever has nothing to do and no enemy near him is in hand too, but not the man who stands in a place he is to keep
  const spare = ['plan', 'hold', 'counter'].includes(memo.kind) && !m.fresh ? live.filter(o => !o.tied && !waiting.has(o.id) && o.men > o.start * G.failed && (!o.task || o.task.done || o.task.do === 'support' || o.task.do === 'hold') && !out.some(q => q.to === o.id) && !keeps.some(k => M.len(k.x - o.x, k.y - o.y) < 700)) : [];
  const inHand = [...new Set((m.reserve || []).concat(spare.map(o => o.id)))].map(id => live.find(o => o.id === id)).filter(o => o && o.state !== 'pressed' && o.state !== 'engaged');
  if (!m.fresh && inHand.length && !m.over && now - (m.spent ?? -1e9) > G.between) {
    const w = a.worst, reach = inHand.length < 2 ? G.helpLast : G.helpFar, close = w ? inHand.filter(o => o.id !== w.id && M.len(o.x - w.x, o.y - w.y) < reach) : [], sit = { ...s, need: inHand.length < 2 ? s.need * 0.85 : s.need };
    const r = WAR.weigh(sit, [{ kinds: ['send'], stake: 3 }, { kinds: ['keep'], stake: 2 }, { kinds: ['counter'], stake: 5 }, { kinds: ['attack'], stake: 6 }], who);
    const push = !told && (s.beaten > G.ripe || s.late > 0.6 && s.odds > 0) && s.danger < G.alarm && near(inHand, a) && M.len(near(inHand, a).x - a.x, near(inHand, a).y - a.y) < G.march, call = s.need > G.need && close.length, v = [call ? r.worth[0] : -9, r.worth[1], call ? r.worth[2] : -9, push ? r.worth[3] : -9], k = v.indexOf(max(...v));
    if (k !== 1) { const o = k === 3 ? near(inHand, a) : near(close, w), give = task => { order(o.id, task); m.reserve = (m.reserve || []).filter(id => id !== o.id); m.spent = now; }; why.push(['send', '', 'counter', 'attack'][k], ...r.why[k]);
      if (k === 0) { const q = w.task; give(q && q.do === 'attack' && !q.done && M.len((q.x ?? w.x) - w.x, (q.y ?? w.y) - w.y) < 1000 ? { do: 'attack', x: q.x ?? w.x, y: q.y ?? w.y, effort: 0.6 } : { do: 'support', who: w.id }); }
      else if (k === 2) strike(o, w); else give({ do: 'attack', x: a.x, y: a.y, effort: 0.8 }); }
  }
  return { orders: out, why, memo: m, s };
};

// ---------- the man at the table ----------
// whom he gives orders to: the corps, or the divisions where there are fewer than five bodies
const bodies = (battle, s) => {
  const chief = WAR.chief(battle, s.index), men = c => { let n = 0; for (const u of WAR.under(battle, c)) n += u.start; return n; };
  const list = chief.subs.map(id => battle.commanders.get(id)).filter(c => men(c) > 0), guns = [...chief.units];
  while (list.length < G.bodies) { const c = list.filter(o => o.subs.some(id => men(battle.commanders.get(id)) > 0)).sort((p, q) => men(q) - men(p) || p.index - q.index)[0]; if (!c) break;
    list.splice(list.indexOf(c), 1, ...c.subs.map(id => battle.commanders.get(id)).filter(o => men(o) > 0)); guns.push(...c.units); }
  // and no body so large that one order cannot serve it
  const army = men(chief); for (let c; c = list.find(o => men(o) > army * G.largest && o.subs.filter(id => men(battle.commanders.get(id)) > 0).length > 1 && !o.units.some(id => battle.byId.get(id).arm === 'foot')); ) { list.splice(list.indexOf(c), 1, ...c.subs.map(id => battle.commanders.get(id)).filter(o => men(o) > 0)); guns.push(...c.units); }
  const horse = new Set(list.filter(c => { let h = 0, n = 0; for (const u of WAR.under(battle, c)) if (u.arm !== 'guns') { n += u.start; if (u.arm === 'horse') h += u.start; } return n && h > n * 0.6; }).map(c => c.id));
  const A = battle.mind.orders && battle.mind.orders.allies || [], proud = new Set(A.filter(id => WAR.profile(battle.commanders.get(id).profile, battle.data.year).traits.aggression >= 8));
  return { pieces: list.map(c => c.id), proud, horse, guns: guns.filter(id => battle.byId.get(id).arm === 'guns'), chief: chief.id };
};
const give = (battle, side, o) => { try { WAR.order(battle, side, o); return true; } catch (e) { (battle.mind.refused ||= []).push(`${battle.now} ${o.to}: ${e.message}`); return false; } };
const mapOf = (battle, s) => ({ ...bodies(battle, s), base: s.base, aim: s.aim, end: battle.end, begin: battle.start, dark: min(battle.end, battle.sun.set + 1800) });
// what this side's general would do now if he had to think afresh: nothing is sent. For tools/decide.js
WAR.consult = (battle, side, who) => { const s = battle.sides[side]; return WAR.decide(battle.mods.know.view(battle, side, 'reports'), who || s.profile || WAR.chief(battle, side).profile || 'sound', { ...mapOf(battle, s), ground: battle.ground }, {}); };
WAR.module('general', { step(battle) {
  for (const s of battle.sides) {
    if (s.control !== 'general' && s.control !== 'plan') continue;
    const mind = battle.mind.general || (battle.mind.general = [{}, {}]), m = mind[s.index];
    if (battle.tick === 0) { for (const o of s.plan) give(battle, s.index, { evening: true, ...o }); if (s.plan.length) m.memo = { kind: 'plan', since: battle.now, reserve: s.plan.filter(o => o.task.do === 'support' && (!o.when || o.when.kind === 'now')).map(o => o.to) }; }
    if (s.control !== 'general' || s.state === 'broken' || battle.tick > 0 && !WAR.due(battle, s.index * 7, V.core.generalEvery) || battle.tick === 0 && s.plan.length) continue;
    const chief = WAR.chief(battle, s.index); if (chief.state === 'hit') continue;
    m.map ||= mapOf(battle, s);
    m.map.guns = m.map.guns.filter(id => !WAR.isOut(battle.byId.get(id)));
    const r = WAR.decide(battle.mods.know.view(battle, s.index, 'reports'), s.profile || chief.profile || 'sound', { ...m.map, ground: battle.ground }, m.memo); m.memo = r.memo; m.sees = r.s;
    (m.log ||= []); if (r.orders.length) m.log.push({ t: battle.now, kind: r.memo.kind, part: r.memo.part, why: r.why, orders: r.orders.length });
    for (const o of r.orders) give(battle, s.index, battle.tick === 0 ? { evening: true, ...o } : o);
  }
} });
})();
