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
  const foes = []; let sum = 0, weak = 0, x = 0, y = 0, moving = 0, sure = 0, age = 0;
  for (const c of view.contacts) {
    const w = (c.arm === 'guns' ? (c.guns || 6) * 60 : c.men || 500), fresh = M.clamp(1 - (now - c.at - 1200) / 7200, 0.3, 1);
    if (c.state === 'routing') { weak += w * fresh; continue; } if (low(c)) weak += w * 0.5 * fresh;
    foes.push({ x: c.x, y: c.y, w: w * fresh, arm: c.arm, moving: !!c.moving, weak: low(c) }); sum += w * fresh; x += c.x * w * fresh; y += c.y * w * fresh;
    if (c.moving) moving += w; if (now - c.at < 1800) sure += w * fresh;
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
  let need = 0, good = 0, goods = 0, away = 0, worst = null, threat = 0;
  for (const id of map.pieces) {
    const o = view.own.find(q => q.id === id); if (!o) continue; if (o.state === 'away') { away += o.start; continue; } if (!o.men) continue;
    parts[part(lat(o.x, o.y))].ours += o.men; good += strongAt(ground, o.x, o.y, x, y) * o.men; goods += o.men;
    let here = 0; let us = 0; for (const e of foes) if (M.len(e.x - o.x, e.y - o.y) < 900) here += e.w; for (const k of map.pieces) { const q = view.own.find(v => v.id === k); if (q && q.men && q.state !== 'away' && M.len(q.x - o.x, q.y - o.y) < 900) us += q.men; }
    const lost = 1 - o.men / (o.start || 1), hurt = (PRESSED[o.state] || 0) * 0.6 + M.clamp(here / us - 1, 0, 1) * 0.3 + lost * 0.6; if (here && hurt > need) { need = hurt; worst = o; }
    if (here > us * 1.3) threat += o.men;
  }
  for (const r of view.reports) if (r.needs && now - (r.seen ?? r.arrives ?? r.at ?? 0) < 1500 && (r.kind === 'help' || r.kind === 'wavering' || r.kind === 'broken' || r.kind === 'lost')) need = max(need, 0.7);
  const open = parts.filter(p => p.men > 0 || sum > 0).map(p => p.men / (sum || 1)), least = open.length ? min(...open) : 0.3;
  const beat = weak / (sum + weak || 1), lost = 1 - men / start, all = men + away * 0.5;
  const s = {
    odds: sum ? M.clamp((men - sum) / max(men, sum), -1, 1) : 0,
    chance: M.clamp((sum ? moving / sum * 0.3 : 0) + (0.33 - least) * 0.9 + max(0, beat) * 0.5),
    beaten: M.clamp(beat * 1.6), danger: M.clamp((n ? threat / n : 0) * 0.6 + lost * 1.2 + max(0, (sum - all) / (sum || 1)) * 0.4),
    strong: M.clamp(sum ? parts.reduce((a, p) => a + p.hard * p.men, 0) / sum : 0), good: M.clamp(goods ? good / goods : 0), help: M.clamp(away / start * 2), need: M.clamp(need),
    time: M.clamp(away / start + (view.light < 0.3 ? 0.3 : 0)), worn: M.clamp(lost * 2), unsure: M.clamp(sum < men * 0.4 ? 0.8 - sum / men : 0.5 * (1 - sure / sum)), late: M.clamp(1 - (map.end - now) / 7200),
  };
  return { s, parts, foes, sum, x, y, cx, cy, f, fx, fy, wide, worst, lat, far, seen: sum > 0 };
};

// ---------- the choice, and the orders that follow from it ----------
// memo is what he remembers: { kind, part, since, main, pin, reserve, why }. Nothing here is rolled; the same view gives the same orders.
WAR.decide = (view, who, map, memo = {}) => {
  const p = WAR.profile(who), t = p.traits, now = view.now, a = assess(view, map), { s } = a, own = new Map(view.own.map(o => [o.id, o])), out = [], why = [];
  const waiting = new Set((view.orders || []).filter(o => o.when && o.when.kind !== 'now' && !['done', 'replaced', 'lost'].includes(o.heard || o.state || '')).map(o => o.to));
  const live = map.pieces.map(id => own.get(id)).filter(o => o && o.men > 0 && o.state !== 'away' && o.state !== 'gone' && o.state !== 'broken').map(o => ({ ...o, lat: a.lat(o.x, o.y), far: a.far(o.x, o.y), horse: map.horse.has(o.id) }));
  const order = (to, task, more = {}) => {                                                   // only if it is news to him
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
  const told = memo.kind === 'plan' && !(s.worn > 0.4 && age > G.hold) && (waiting.size > 0 || live.some(o => o.task && !o.task.done && o.task.do !== 'hold' && o.task.do !== 'support' && o.task.do !== 'screen')) ;
  const news = memo.kind === undefined || age > G.breath && (done || failed || arrived) || s.beaten > 0.45 && memo.kind !== 'pursue' && memo.kind !== 'attack' && memo.kind !== 'turn' || s.danger > 0.55 && age > 1200
    || (memo.kind === 'hold' || memo.kind === 'counter' || memo.kind === 'retreat' && !memo.over || memo.kind === 'wait' || memo.kind === 'guns' || memo.kind === 'observe') && age > G.again || memo.kind !== 'hold' && age > G.hold && mains.filter(o => o.state === 'marching').length * 2 <= mains.length;
  const m = { ...memo, count: 1, away: age > G.breath || !memo.away ? map.pieces.filter(id => (own.get(id) || {}).state === 'away') : memo.away };
  if (news && !told) {
    const choice = [], push = (kinds, stake, part, extra, sit = s) => { const r = WAR.weigh(sit, [{ kinds, stake }], who); choice.push({ kind: kinds[0], part, v: r.worth[0] + extra + (kinds[0] === 'hold' || kinds[0] === 'wait' ? nature : 0), why: r.why[0] }); };
    const goal = wanted.length ? G.aim : 0, nature = G.nature * (t.patience - t.aggression) / 10;
    for (const q of a.parts) {
      const near = wanted.some(w => abs(a.lat(w.x, w.y) - (q.i - 1) * a.wide * 0.67) < a.wide * 0.4) ? G.aim * 0.5 : 0, odds = a.seen ? M.clamp((total * G.main - q.men) / max(total * G.main, q.men), -1, 1) : 0;
      const sit = { ...s, strong: q.hard, odds: (s.odds + odds) / 2, chance: M.clamp(s.chance + q.moving * 0.2 + (a.sum ? 0.33 - q.men / a.sum : 0) * 0.5) };
      push(q.i === 1 || !a.seen ? ['attack'] : ['turn'], q.i === 1 ? 6 : 5, q.i, goal + near, sit); if (q.i === 1 && s.strong > 0.2) push(['guns', 'attack'], 5, 1, goal + near, sit);
    }
    push(['hold'], 3, 1, keeps.length && !wanted.length ? G.aim : 0); push(['wait'], 2, 1, -goal * 0.5); if (s.need > 0.35) push(['counter'], 5, 1, 0);
    if (s.danger > 0.3 || s.worn > 0.5) push(['retreat'], 3, 1, 0); if (s.beaten > 0.3) push(['pursue'], 4, 1, 0);
    // the part of the enemy he is going for already, wherever it stands now
    let same = memo.part; if (memo.goal) { let q = 1e9; for (const p of a.parts) if (p.men) { const d = M.len(p.x - memo.goal.x, p.y - memo.goal.y); if (d < q) { q = d; same = p.i; } } }
    const blow = { attack: 1, turn: 1, guns: 1 };
    let best = null; for (const c of choice) { const v = c.v + ((c.kind === memo.kind || blow[c.kind] && blow[memo.kind]) && (c.part === same || !blow[c.kind]) && !failed ? G.stay * (done ? 0.5 : 1) : 0); if (!best || v > best.v) best = { ...c, v }; }
    // he does not turn an army round for a small gain
    const resolved = ['attack', 'turn', 'guns', 'pursue'].includes(best.kind);   // the same plan, but nobody is on his way any more: new orders for where the enemy stands now
    const there = memo.goal && a.foes.some(e => M.len(e.x - memo.goal.x, e.y - memo.goal.y) < 700);
    if (blow[best.kind] && blow[memo.kind] && best.part === same && there && !done && !failed && !arrived) { m.fresh = false; best.kind = memo.kind; best.part = memo.part; }   // it goes as ordered
    else if (resolved || memo.kind === undefined || best.kind !== memo.kind || best.part !== memo.part || done || failed || arrived) { m.fresh = true; } else m.fresh = false;
    m.kind = best.kind; m.part = best.part; m.since = now; m.why = best.why; why.push(best.kind, ...best.why);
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
      const fresh = live.filter(o => o.horse || o.men > o.start * 0.75), to = { x: a.x + a.fx * 300, y: a.y + a.fy * 300 };
      for (const o of fresh) order(o.id, { do: 'pursue', ...to }); m.main = fresh.map(o => o.id); m.reserve = [];
    } else if (m.kind === 'attack' || m.kind === 'turn' || m.kind === 'guns') {
      const q = a.parts[m.part], side = m.part - 1; let goal = q.men ? { x: q.x, y: q.y } : { x: a.x, y: a.y };
      if (!q.men && a.foes.length) {                                                         // nobody stands out there: against his last men on that side
        const last = a.foes.slice().sort((u, v) => (v.lat - u.lat) * (side || 1) || u.x - v.x || u.y - v.y)[0]; let x = 0, y = 0, n = 0; for (const e of a.foes) if (M.len(e.x - last.x, e.y - last.y) < 600) { x += e.x * e.w; y += e.y * e.w; n += e.w; } goal = { x: x / n, y: y / n }; }
      const w = wanted.length && near(wanted, goal); if (w && M.len(w.x - goal.x, w.y - goal.y) < a.wide * 0.7 || w && !a.seen) goal = { x: w.x, y: w.y, place: w.id };
      m.goal = { x: goal.x, y: goal.y };
      const keep = reserveOf(foot, goal), line = foot.filter(o => !keep.includes(o)).sort((u, v) => M.len(u.x - goal.x, u.y - goal.y) - M.len(v.x - goal.x, v.y - goal.y) || (u.id < v.id ? -1 : 1));
      const main = []; let n = 0; for (const o of line) if (!main.length || n + o.men * 0.5 < total * G.main) { main.push(o); n += o.men; } const pin = line.filter(o => !main.includes(o));
      const aside = a.fy, along = -a.fx, effort = M.clamp(0.5 + (t.risk - 5) * 0.04 + (m.kind === 'guns' ? -0.3 : 0), 0.1, 0.85);
      const blows = [];                                                                         // who, over which ground, and how long he needs: they are to arrive together
      main.sort((u, v) => u.lat - v.lat || (u.id < v.id ? -1 : 1)).forEach((o, i) => {
        const off = (i - (main.length - 1) / 2) * G.abreast, x = goal.x + aside * off, y = goal.y + along * off, task = { do: 'attack', x, y, effort };
        if (m.kind === 'turn' && a.seen) {                                                   // round his wing out of his sight of fire, then inward
          const end = a.foes.reduce((v, e) => e.w > 0 ? max(v, e.lat * side) : v, 0), out2 = (end + G.round) * side, wx = a.cx + a.fy * out2 + a.fx * (a.far(goal.x, goal.y) - G.short), wy = a.cy - a.fx * out2 + a.fy * (a.far(goal.x, goal.y) - G.short);
          if (M.len(wx - o.x, wy - o.y) > 500 && M.len(goal.x - o.x, goal.y - o.y) > G.short * 1.4 && abs(o.lat - out2) > G.round) { const g = { x: wx + a.fy * off * side, y: wy - a.fx * off * side }; order(o.id, { do: 'go', ...g, facing: M.atan2(goal.y - wy, goal.x - wx) }); blows.push({ o, task, first: M.len(g.x - o.x, g.y - o.y) / G.walk, then: M.len(x - g.x, y - g.y) / G.walk }); return; }
        }
        blows.push({ o, task, first: 0, then: M.len(x - o.x, y - o.y) / G.walk });
      });
      const all = max(...blows.map(b => b.first + b.then)); for (const b of blows) { const t0 = now + all - b.then; if (b.first || t0 > now + G.together) order(b.o.id, b.task, { when: { kind: 'at', t: t0 } }); else order(b.o.id, b.task); }
      // the others keep him busy: near enough for their guns, not in a fight they cannot win
      for (const o of pin) { let d = 1e9; for (const e of a.foes) d = min(d, M.len(e.x - o.x, e.y - o.y)); const step = a.seen && d > G.pin && d < 1e9 ? min(d - G.pin, 1500) : 0, h = here(o); order(o.id, { do: 'hold', x: h.x + a.fx * step, y: h.y + a.fy * step, facing: a.f }); }
      const mid = main[main.length >> 1]; for (const o of keep) order(o.id, { do: 'support', who: mid.id });
      horse.sort((u, v) => u.lat - v.lat || (u.id < v.id ? -1 : 1)).forEach((o, i) => order(o.id, { do: 'support', who: i % 2 && pin.length ? pin[0].id : mid.id, role: 'flank' }));
      if (map.guns.length) map.guns.forEach((id, i) => { const off = (i - (map.guns.length - 1) / 2) * 120, d = G.battery; out.push({ to: id, task: { do: 'hold', x: goal.x - a.fx * d + a.fy * off, y: goal.y - a.fy * d - a.fx * off, facing: a.f } }); });
      m.main = main.map(o => o.id); m.pin = pin.map(o => o.id); m.reserve = keep.map(o => o.id);
    } else if (m.kind === 'hold' || m.kind === 'wait' || m.kind === 'counter' || m.kind === 'observe') {
      const keep = reserveOf(foot, null), line = foot.filter(o => !keep.includes(o)); m.main = [];
      const busy = o => m.kind === 'counter' && o.task && o.task.do === 'attack' && !o.task.done && o.men > o.start * G.goesOn && o.state !== 'pressed';        // who is attacking with good men goes on
      for (const o of line) if (!busy(o)) order(o.id, { do: 'hold', ...here(o), facing: a.f }); const mid = near(line, { x: a.cx, y: a.cy });
      if (mid) { for (const o of keep) if (!busy(o)) order(o.id, { do: 'support', who: near(line, o).id }); for (const o of horse) order(o.id, { do: 'support', who: near(line, o).id, role: 'flank' }); }
      m.reserve = keep.map(o => o.id); if (m.kind === 'counter' && keep.length && a.worst) strike(keep[0], a.worst);
    }
  }
  function strike(o, w) { let x = 0, y = 0, n = 0; for (const e of a.foes) if (M.len(e.x - w.x, e.y - w.y) < 900) { x += e.x * e.w; y += e.y * e.w; n += e.w; } order(o.id, n ? { do: 'attack', x: x / n, y: y / n, effort: 0.7 } : { do: 'support', who: w.id }); m.reserve = m.reserve.filter(id => id !== o.id); m.spent = now; }

  // a division that has done its work does not stand idle while others fight: on against the nearest enemy
  if (!m.fresh && !m.over && ['attack', 'turn', 'guns', 'plan'].includes(m.kind)) for (const o of foot) {
    if (!o.task || !o.task.done || waiting.has(o.id) || o.men < o.start * G.failed || (m.reserve || []).includes(o.id) || o.task.do !== 'attack' && o.task.do !== 'support' || now - ((m.sent || {})[o.id] ?? -1e9) < G.between) continue;
    const e = a.foes.length && near(a.foes.map((v, i) => ({ ...v, id: i })), o); if (!e || M.len(e.x - o.x, e.y - o.y) > G.onward) continue;
    let x = 0, y = 0, n = 0; for (const v of a.foes) if (M.len(v.x - e.x, v.y - e.y) < 500) { x += v.x * v.w; y += v.y * v.w; n += v.w; } const us = foot.reduce((q, v) => q + (M.len(v.x - o.x, v.y - o.y) < 1000 ? v.men : 0), 0);
    if (n < us * (0.9 + 0.04 * (t.risk - 5))) { order(o.id, { do: 'attack', x: x / n, y: y / n, effort: 0.6 }); m.sent = { ...m.sent, [o.id]: now }; why.push('on against the next'); }
  }

  // 3. the reserve: who cries for it, and is it time? One at a time, and the last one only for need or for the blow that decides
  const reserve = (m.reserve || []).map(id => live.find(o => o.id === id)).filter(Boolean);
  if (!m.fresh && reserve.length && !m.over && now - (m.spent ?? -1e9) > G.between) {
    const w = a.worst, sit = { ...s, need: reserve.length < 2 ? s.need * 0.85 : s.need };
    const r = WAR.weigh(sit, [{ kinds: ['send'], stake: 3 }, { kinds: ['keep'], stake: 2 }, { kinds: ['counter'], stake: 5 }, { kinds: ['attack'], stake: 6 }], who);
    const push = s.beaten > G.ripe || s.late > 0.6 && s.odds > 0, v = [s.need > G.need ? r.worth[0] : -9, r.worth[1], s.need > G.need && w ? r.worth[2] : -9, push ? r.worth[3] : -9], k = v.indexOf(max(...v));
    if (k !== 1) { const o = near(reserve, k === 3 || !w ? { x: a.x, y: a.y } : w); why.push(['send', '', 'counter', 'attack'][k], ...r.why[k]);
      if (k === 0 && w && w.id !== o.id) { const q = w.task && w.task.do === 'attack' ? { ...w.task } : { do: 'attack', x: w.x, y: w.y }; order(o.id, { do: q.do, x: q.x ?? w.x, y: q.y ?? w.y, effort: 0.6 }); m.reserve = m.reserve.filter(id => id !== o.id); m.spent = now; }
      else if (k === 2) strike(o, w); else { order(o.id, { do: 'attack', x: a.x, y: a.y, effort: 0.8 }); m.reserve = m.reserve.filter(id => id !== o.id); m.spent = now; } }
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
  const horse = new Set(list.filter(c => { let h = 0, n = 0; for (const u of WAR.under(battle, c)) if (u.arm !== 'guns') { n += u.start; if (u.arm === 'horse') h += u.start; } return n && h > n * 0.6; }).map(c => c.id));
  return { pieces: list.map(c => c.id), horse, guns: guns.filter(id => battle.byId.get(id).arm === 'guns'), chief: chief.id };
};
const give = (battle, side, o) => { try { WAR.order(battle, side, o); return true; } catch (e) { (battle.mind.refused ||= []).push(`${battle.now} ${o.to}: ${e.message}`); return false; } };
WAR.module('general', { step(battle) {
  for (const s of battle.sides) {
    if (s.control !== 'general' && s.control !== 'plan') continue;
    const mind = battle.mind.general || (battle.mind.general = [{}, {}]), m = mind[s.index];
    if (battle.tick === 0) { for (const o of s.plan) WAR.order(battle, s.index, { evening: true, ...o }); if (s.plan.length) m.memo = { kind: 'plan', since: battle.now, reserve: s.plan.filter(o => o.task.do === 'support' && (!o.when || o.when.kind === 'now')).map(o => o.to) }; }
    if (s.control !== 'general' || s.state === 'broken' || battle.tick > 0 && !WAR.due(battle, s.index * 7, V.core.generalEvery) || battle.tick === 0 && s.plan.length) continue;
    const chief = WAR.chief(battle, s.index); if (chief.state === 'hit') continue;
    m.map ||= { ...bodies(battle, s), ground: battle.ground, base: s.base, aim: s.aim, end: battle.end };
    m.map.guns = m.map.guns.filter(id => !WAR.isOut(battle.byId.get(id)));
    const r = WAR.decide(battle.mods.know.view(battle, s.index, 'reports'), s.profile || chief.profile || 'sound', m.map, m.memo); m.memo = r.memo; m.sees = r.s;
    (m.log ||= []); if (r.orders.length) m.log.push({ t: battle.now, kind: r.memo.kind, part: r.memo.part, why: r.why, orders: r.orders.length });
    for (const o of r.orders) give(battle, s.index, battle.tick === 0 ? { evening: true, ...o } : o);
  }
} });
})();
