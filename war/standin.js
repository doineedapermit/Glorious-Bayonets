// The simplest working version of every module, so that each builder can run and test his own alone. Not history: only right enough to fight.
// Read yours first: it is the shortest correct example of your interface. Stand-ins stay here for good; do not tune them.
(() => {
const V = WAR.values, M = WAR.math, { min, max } = Math;
const perSecond = metresPerMinute => metresPerMinute / 60;
const reach = [];

// ---------- ground: a plain with round hills, woods, villages, streams ----------
WAR.standin('ground', { make(data = {}) {
  const hills = data.hills || [], places = data.villages || [], woods = data.woods || [];
  const height = (x, y) => {
    let h = data.level || 100;
    for (const a of hills) { const d = M.len(x - a.x, y - a.y) / a.r, q = 1 - d * d; if (q > 0) h += a.h * q * q; }
    return h;
  };
  const cover = (x, y) => {
    for (const p of places) if (M.len(x - p.x, y - p.y) < p.r) return 'village';
    for (const w of woods) if (M.inside(w.poly, x, y)) return 'wood';
    return 'open';
  };
  return {
    size: data.size || 12800, places, height, cover,
    place: id => places.find(p => p.id === id) || null,
    pace: (x, y) => V.ground[cover(x, y)] || 1,
    shelter: (x, y, gun) => { const c = cover(x, y); return c === 'village'
      ? (gun ? V.shelter.villageGun : V.shelter.villageMusket) : c === 'wood' ? V.shelter.wood : 1; },
    sees(ax, ay, ah, bx, by, bh) {
      const a = height(ax, ay) + ah, b = height(bx, by) + bh, n = max(2, Math.ceil(M.len(bx - ax, by - ay) / 60));
      for (let i = 1; i < n; i++) if (height(ax + (bx - ax) * i / n, ay + (by - ay) * i / n) > a + (b - a) * i / n) return false;
      return true;
    },
    route: (ax, ay, bx, by) => [[bx, by]],
  };
} });

// ---------- move: straight at the wish, form changes on the way ----------
WAR.standin('move', { step(battle) {
  const dt = battle.dt;
  for (const u of battle.live) {
    const w = u.want, quick = V.grade[u.grade].drill;
    if (u.was) { u.mix = min(1, u.mix + dt * quick / (V.form[u.form] || 90)); if (u.mix >= 1) u.was = null; }
    if (w.form && w.form !== u.form && !u.was && u.state !== 'routing') WAR.setForm(u, w.form);
    const goal = u.state === 'routing' ? u.flee : w, dx = goal.x - u.x, dy = goal.y - u.y, way = M.len(dx, dy);
    const stuck = u.state === 'rallying' || u.arm === 'guns' && u.form === 'battery' || u.form === 'square' || u.arm === 'guns' && u.was;
    let facing = u.facing, x = u.x, y = u.y;
    if (way > 5 && !stuck) {
      const pace = V.pace[u.arm][u.state === 'routing' ? 'rout' : w.pace] || V.pace[u.arm].march;
      const slow = battle.ground.pace(u.x, u.y, u.arm, u.form, dx / way, dy / way) * (u.was ? 0.5 : 1);
      const step = min(way, perSecond(pace) * slow * dt);
      x += dx / way * step; y += dy / way * step;
      facing = turn(u, way > 60 ? M.atan2(dy, dx) : w.facing, dt);
    } else if (!stuck || u.arm === 'guns') facing = turn(u, w.facing, dt);
    u.disorder = M.clamp(u.disorder + (way > 5 && !stuck ? 0.0005 : -V.form.dress) * dt);
    if (x !== u.x || y !== u.y || facing !== u.facing) u.to = { x, y, facing };
  }
} });
const turn = (u, facing, dt) => { const d = M.turn(u.facing, facing), most = M.PI / 2 * dt / V.form.turn * (u.form === 'line' ? 1 : 4);
  return u.facing + M.clamp(d, -most, most); };

// ---------- fire ----------
const arc = (u, e) => { const dx = e.x - u.x, dy = e.y - u.y, d = M.len(dx, dy) || 1; return (dx * u.fx + dy * u.fy) / d; };
const flankOf = (e, u) => M.clamp(0.5 - arc(e, u));       // 0 in front, 1 in the rear
WAR.standin('fire', { smoke: () => 0, step(battle) {
  const dice = battle.dice.fire, dt = battle.dt;
  for (const u of battle.live) {
    if (u.arm === 'horse' || !WAR.isSteady(u) || u.rounds < 1 || u.was || u.want.act === 'charge') continue;
    const guns = u.arm === 'guns'; if (guns ? u.form !== 'battery' : !['line', 'column', 'square', 'open'].includes(u.form)) continue;
    let foe = null, d = guns ? V.gun.reach : V.musket.good * 1.2;
    for (const e of u.sees) { const q = M.dist(u, e); if (q < d && (u.form === 'square' || arc(u, e) > 0.6)
      && e.state !== 'gone') { foe = e; d = q; } }
    if (!foe) continue;
    const pressed = foe.form === 'column' || foe.form === 'march' || foe.form === 'mass', shelter = battle.ground.shelter(foe.x, foe.y,
      guns);
    let hits = V.grade[u.grade].fire * shelter * dice.spread(V.musket.spread);
    if (guns) {
      const canister = d < V.gun.canister;
      hits *= M.table(V.gun.hits, d) * u.guns / V.gun.guns * dt / 60 * (pressed ? V.gun.atColumn : foe.arm === 'horse'
        ? V.gun.atHorse : foe.arm === 'guns' ? V.gun.atGuns : 1);
      u.rounds -= V.gun.rate[+canister] * dt / 60;
      if (battle.tick % 6 === u.index % 6) WAR.event(battle, { kind: 'gun', unit: u.id, gun: battle.tick % u.guns, x: u.x, y: u.y,
        facing: u.facing, pounder: u.pounder, shot: canister ? 'canister' : 'ball', to: [foe.x, foe.y], flight: d / 300 });
    } else {
      const share = u.form === 'column' ? V.musket.column : u.form === 'square' ? V.musket.square : u.ranks > 2 ? V.musket.threeDeep : 1,
        first = battle.now - u.firedAt > 300;
      hits *= (M.table(V.musket.steady, d) * dt / 60 + (first ? M.table(V.musket.volley, d) : 0)) * share * u.men / V.musket.men * (pressed
        ? V.musket.atColumn : 1);
      u.rounds -= V.musket.shots * dt / 60;
      if (first || battle.tick % 4 === u.index % 4) WAR.event(battle, { kind: 'volley', unit: u.id, x: u.x, y: u.y, facing: u.facing,
        front: u.front, shots: u.men >> 1, lasts: first ? 0.4 : 3 });
    }
    WAR.hit(foe, hits, { flank: flankOf(foe, u), gun: guns }); u.firedAt = battle.now;
  }
} });

// ---------- horse ----------
WAR.standin('horse', { step(battle) {
  const dt = battle.dt, H = V.horse, dice = battle.dice.horse;
  for (const u of battle.live) {
    if (u.arm !== 'horse') continue;
    const running = u.speed > perSecond(V.pace.horse.trot) + 0.1;
    u.wind = M.clamp(u.wind + (running ? -H.windGallop : u.speed < 1 ? H.windBack : 0) * dt / 60);
    const foe = u.want.act === 'charge' && WAR.isSteady(u) ? battle.byId.get(u.want.target) : null;
    if (!foe || WAR.isOut(foe) || M.dist(u, foe) > H.contact + perSecond(V.pace.horse.charge) * dt / 2) continue;
    u.meleeAt = foe.meleeAt = battle.now;
    if (foe.state === 'routing') { WAR.hit(foe, foe.men * H.sabre * dt / 60, { flank: 1, close: true });
      WAR.take(foe, foe.men * H.taken * dt / 60); continue; }
    const mine = u.men * u.wind * V.grade[u.grade].nerve * (1 - u.disorder) * dice.spread(0.4);
    const his = foe.men * foe.nerve * V.grade[foe.grade].nerve * (foe.arm === 'horse' ? foe.wind : foe.arm === 'guns'
      ? 0.5 : 0.35) * dice.spread(0.4);
    const holds = foe.form === 'square' && foe.state === 'steady' ? !dice.chance(H.square) : mine * (1 + flankOf(foe, u) * 2) < his;
    const loser = holds ? u : foe;
    WAR.hit(loser, loser.men * 0.05, { flank: 1, close: true }); WAR.shock(loser, holds ? 0.6 : 2); u.disorder = M.clamp(u.disorder + 0.5);
    if (foe.arm === 'guns' && !holds) WAR.loseGuns(foe, foe.guns);
    u.mind.tired = battle.now + 900; u.want.act = 'hold';
  }
} });

// ---------- assault: foot with the bayonet; a test of will before contact ----------
WAR.standin('assault', { step(battle) {
  const dice = battle.dice.assault;
  for (const u of battle.live) {
    if (u.arm !== 'foot' || u.want.act !== 'charge' || !WAR.isSteady(u)) continue;
    const foe = battle.byId.get(u.want.target); if (!foe || WAR.isOut(foe) || foe.state === 'routing' || M.dist(u, foe) > V.assault.contact
      + 10) continue;
    const will = a => a.men * a.nerve * V.grade[a.grade].nerve * (1 - a.disorder * 0.5) * dice.spread(0.3);
    const loser = will(u) * (1 + flankOf(foe, u)) > will(foe) ? foe : u;
    WAR.hit(loser, loser.men * V.assault.bayonet, { close: true }); WAR.shock(loser, 1); u.meleeAt = foe.meleeAt = battle.now;
    if (loser === foe && foe.arm === 'guns') WAR.loseGuns(foe, foe.guns);
  }
} });

// ---------- morale: losses take the nerve, a unit breaks, runs, and may rally once; the army's will ----------
WAR.standin('morale', { step(battle) {
  const dice = battle.dice.morale, P = V.morale;
  for (const u of battle.live) {
    const g = V.grade[u.grade], b = u.blow, side = battle.sides[u.side];
    if (b.hit || b.shock) u.nerve -= ((b.hit + b.flank * P.flank) / u.start / P.breakAt + b.shock) / g.nerve;
    else if (battle.now - u.hitAt > 120) u.nerve = min(1 - (u.killed + u.wounded) / u.start, u.nerve + P.recover * battle.dt / 60);
    if (WAR.isSteady(u)) {
      if (u.nerve > 0) { WAR.setState(battle, u, u.nerve < P.shaken ? 'shaken' : 'steady'); continue; }
      WAR.setState(battle, u, 'routing'); WAR.setForm(u, 'crowd'); u.routs++; u.disorder = 1; u.flee = { x: side.base.x, y: side.base.y };
      WAR.report(battle, { side: u.side, from: u.id, kind: 'broken', text: `${u.name} has broken and is going back.`, needs: false });
    } else if (u.state === 'routing') {
      WAR.stray(u, u.men * P.strayed * battle.dt / 60);
      if (M.dist(u, u.flee) < 50) WAR.setState(battle, u, 'left');
      else if (u.routs < 2 && side.state === 'fighting' && battle.now - u.stateSince > P.rallyAfter
        && !battle.near(u.x, u.y, P.rallyFar, 1 - u.side, reach).length && dice.chance(WAR.perStep(g.rally)))
        WAR.setState(battle, u, 'rallying');
    } else if (battle.now - u.stateSince > 300) {
      WAR.setState(battle, u, 'shaken'); WAR.setForm(u, u.arm === 'guns' ? 'limbered' : 'column'); u.nerve = 0.4;
      u.duty = { do: 'hold', x: u.x, y: u.y, facing: u.facing, line: 3 };
    }
  }
  if (battle.tick % 12) return;
  const before = battle.sides.map(s => s.state);          // judged together; an army whose enemy has broken does not break any more
  for (const s of battle.sides) {
    let spent = 0; for (const u of battle.units) if (u.side === s.index) spent += WAR.isSteady(u) || u.state === 'away'
      ? u.start - u.men - u.strayed : u.start;
    s.will = M.clamp(1 - spent / s.start / V.army.breakAt);
    if (!s.will && s.state !== 'broken' && before[1 - s.index] !== 'broken') { s.state = 'broken'; s.since = battle.now; }
  }
} });

// ---------- know: each unit looks round every quarter of a minute; what one sees his army knows (too quick: the real module sends riders) ----------
WAR.standin('know', {
  step(battle) {
    const S = V.sight;
    for (const u of battle.live) {
      if (!WAR.due(battle, u.index, V.core.lookEvery)) continue;
      const side = battle.sides[u.side]; u.sees = [];
      for (const e of battle.near(u.x, u.y, S.masses * (1 - (battle.weather.fog || 0) * 0.9), 1 - u.side, reach)) {
        if (!battle.ground.sees(u.x, u.y, S.eye, e.x, e.y, S.eye)) continue;
        u.sees.push(e);
        let c = side.contacts.get(e.id); if (!c) side.contacts.set(e.id, c = { id: e.id, arm: e.arm, sure: 'sure' });
        c.x = e.x; c.y = e.y; c.men = Math.round(e.men / 100) * 100; c.state = e.state; c.at = battle.now; c.from = u.id;
      }
    }
    for (const c of battle.chain) battle.sides[c.side].news.set(c.id, { ...WAR.middle(battle, c), at: battle.now });
  },
  view(battle, side, level = battle.level) {
    const s = battle.sides[side], chief = WAR.chief(battle, side), sight = battle.near(chief.x, chief.y, V.sight.masses, -1, []);
    return {
      now: battle.now, side, level, light: battle.light, weather: battle.weather, chief: { x: chief.x, y: chief.y },
      own: battle.chain.filter(c => c.side === side).map(c => ({ id: c.id, name: c.name, rank: c.rank, boss: c.boss, task: c.task,
        ...s.news.get(c.id),
        men: WAR.under(battle, c).reduce((n, u) => n + u.men, 0), start: WAR.under(battle, c).reduce((n, u) => n + u.start, 0) })),
      contacts: [...s.contacts.values()].filter(c => battle.now - c.at < V.sight.forget), sounds: s.sounds,
      orders: battle.orders.filter(o => o.side === side), riders: battle.riders.filter(r => r.side === side), reports: s.reports,
      inSight: sight.filter(u => battle.ground.sees(chief.x, chief.y, V.sight.eye, u.x, u.y, V.sight.eye)).map(u => u.id),
    };
  },
});

// ---------- orders and reports: riders ----------
const ride = (battle, side, ax, ay, bx, by, carries, write) => {
  const way = M.len(bx - ax, by - ay), R = V.rider, leaves = battle.now + write;
  const arrives = way < R.near ? leaves : leaves + way / 1000 * R.minutePerKm * 60 + R.find;
  const r = { side, x: ax, y: ay, from: [ax, ay], to: [bx, by], leaves, arrives, ...carries };
  battle.riders.push(r); return r;
};
const comesTrue = (battle, c, order) => {
  const w = order.when || { kind: 'now' }, since = battle.now - order.delivered;
  if (w.kind === 'now') return since >= V.rider.act[c.units.length + c.subs.length > 1 ? 0 : 1] * (order.evening ? 0 : 1);
  if (w.kind === 'at') return battle.now >= w.t;
  if (w.kind === 'done') return !c.task || c.task.done;
  if (w.kind === 'guns') return battle.live.some(u => u.arm === 'guns' && battle.now - u.firedAt < 60
    && (!w.near || M.dist(u, battle.commanders.get(w.near)) < 2000));
  if (w.kind === 'falls') { const p = battle.ground.place(w.place); return battle.live.some(u => u.side === c.side && M.dist(u, p) < p.r)
    && !battle.live.some(u => u.side !== c.side && u.state !== 'routing' && M.dist(u, p) < p.r); }
  if (w.kind === 'arrives') return M.len(battle.commanders.get(w.who).x - w.x, battle.commanders.get(w.who).y - w.y) < 500;
  return true;
};
WAR.standin('orders', {
  send(battle, side, o) {
    const chief = WAR.chief(battle, side), to = battle.commanders.get(o.to) || battle.commanders.get(battle.byId.get(o.to).commander);
    const order = { ...o, id: battle.next.order++, side, given: battle.now, state: 'riding', delivered: null };
    const r = ride(battle, side, chief.x, chief.y, to.x, to.y, { order: order.id }, o.evening || to === chief ? 0 : V.rider.write[0]);
    if (o.evening) r.arrives = battle.now;
    order.arrives = r.arrives; battle.orders.push(order); return order;
  },
  report(battle, r) {
    const chief = WAR.chief(battle, r.side), who = battle.byId.get(r.from) || battle.commanders.get(r.from);
    const report = { sure: 'sure', needs: false, ...r, id: battle.next.report++, seen: battle.now, x: who.x, y: who.y, arrived: null };
    return ride(battle, r.side, who.x, who.y, chief.x, chief.y, { report }, 0).report;
  },
  step(battle) {
    for (const r of battle.riders) {
      const f = M.clamp((battle.now - r.leaves) / max(1, r.arrives - r.leaves)); r.x = M.lerp(r.from[0], r.to[0], f);
        r.y = M.lerp(r.from[1], r.to[1], f);
      if (battle.now < r.arrives) continue;
      r.done = true;
      if (r.report) { r.report.arrived = battle.now; battle.sides[r.side].reports.push(r.report); battle.fresh.push(r.report); continue; }
      const order = battle.orders.find(o => o.id === r.order), c = battle.commanders.get(order.to)
        || battle.commanders.get(battle.byId.get(order.to).commander);
      order.state = 'waiting'; order.delivered = battle.now; c.waiting.push(order);
    }
    battle.riders = battle.riders.filter(r => !r.done);
    for (const c of battle.chain) for (const order of c.waiting.slice()) {
      if (!comesTrue(battle, c, order)) continue;
      c.waiting.splice(c.waiting.indexOf(order), 1); order.state = 'acting';
      const unit = battle.byId.get(order.to);
      if (unit) { const t = order.task; unit.duty = { do: t.do, x: t.x, y: t.y, facing: t.facing ?? unit.facing, line: 1, own: true };
        continue; }
      const old = c.task && battle.orders.find(o => o.id === c.task.order); if (old && old.state === 'acting') old.state = 'replaced';
      c.task = { ...order.task, order: order.id, since: battle.now, done: false };
      c.mind.passed = false;
    }
  },
});

// ---------- deputy: a corps passes its task to its divisions side by side; a division puts its foot in two lines, guns in the gaps, horse behind ----------
const wide = (battle, c) => WAR.under(battle, c).reduce((w, u) => w
  + (WAR.isOut(u) || u.arm === 'horse' ? 0 : WAR.shape(u, u.arm === 'guns' ? 'battery' : 'line').front + V.space.interval), 0) * 0.6;
WAR.standin('deputy', { step(battle) {
  for (const c of battle.chain) {
    if (battle.tick % 6 === 0) Object.assign(c, c.id === battle.sides[c.side].chief ? null : WAR.middle(battle, c));
    const t = c.task; if (!t || !WAR.due(battle, c.index, V.core.deputyEvery) && c.mind.passed) continue;
    const now = { x: c.x, y: c.y }, base = battle.sides[c.side].base, x = t.x ?? now.x, y = t.y ?? now.y;
    const facing = t.facing ?? (t.do === 'withdraw' || M.len(x - now.x, y - now.y) < 50
      ? M.atan2(y - base.y, x - base.x) : M.atan2(y - now.y, x - now.x));
    if (!c.mind.passed) c.mind.facing = facing;
    const f = c.mind.facing, rx = M.sin(f), ry = -M.cos(f), subs = c.subs.map(id => battle.commanders.get(id));   // right hand side
    if (!c.mind.passed && subs.length) {
      const widths = subs.map(s => wide(battle, s)); let at = -widths.reduce((a, b) => a + b, 0) / 2;
      subs.forEach((s, i) => { at += widths[i] / 2; s.task = { ...t, x: x + rx * at, y: y + ry * at, facing: f }; s.mind.passed = false;
        at += widths[i] / 2; });
    }
    const first = !c.mind.passed; c.mind.passed = true; if (!first) continue;
    const mine = c.units.map(id => battle.byId.get(id)).filter(u => !WAR.isOut(u)), foot = mine.filter(u => u.arm === 'foot'),
      guns = mine.filter(u => u.arm === 'guns');
    const second = Math.floor(foot.length * V.deputy.reserve), front = foot.slice(0, foot.length - second).concat(guns);
    const row = (units, back, line) => {
      const gap = V.space.interval, widths = units.map(u => WAR.shape(u, u.arm === 'guns' ? 'battery' : 'line').front + gap);
        let at = -widths.reduce((a, b) => a + b, 0) / 2;
      units.forEach((u, i) => { at += widths[i] / 2; u.duty = { do: t.do, x: x + rx * at - M.cos(f) * back, y: y
        + ry * at - M.sin(f) * back, facing: f, line }; at += widths[i] / 2; });
    };
    row(front, 0, 1); row(foot.slice(foot.length - second), V.space.between, 2); row(mine.filter(u => u.arm === 'horse'),
      V.space.between * 2, 3);
  }
} });

// ---------- colonel ----------
WAR.standin('colonel', { step(battle) {
  for (const u of battle.live) {
    if (!WAR.due(battle, u.index, V.core.thinkEvery) || !WAR.isSteady(u)) continue;
    const d = u.duty || { do: 'hold', x: u.x, y: u.y, facing: u.facing }, w = { x: d.x, y: d.y, facing: d.facing, form: u.form,
      pace: 'march', act: 'go', target: null };
    let foe = null, best = 1e9, horse = null;
    for (const e of u.sees) {
      const q = M.dist(u, e);
      if (q < best && e.state !== 'routing') { best = q; foe = e; }
      if (e.arm === 'horse' && q < V.colonel.squareAt && WAR.isSteady(e) && (e.want.target === u.id || q < 150)) horse = e;
    }
    const stop = form => { w.x = u.x; w.y = u.y; w.form = form; w.act = 'fire'; if (foe) w.facing = M.atan2(foe.y - u.y, foe.x - u.x); };
    const away = d.do === 'withdraw';
    if (u.arm === 'foot') {
      if (horse) { stop('square'); w.act = 'square'; }
      else if (foe && !away && best < V.musket.good * 1.1) {
        stop('line');
        if (d.do === 'attack' && foe.nerve < V.colonel.chargeNerve && u.nerve > foe.nerve && u.form === 'line' && !u.was) Object.assign(w,
          { act: 'charge', target: foe.id, pace: 'charge', x: foe.x, y: foe.y });
      } else if (M.len(d.x - u.x, d.y - u.y) < 30 || foe && best < 400) w.form = 'line'; else w.form = 'column';
    } else if (u.arm === 'guns') {
      const near = foe && best < (d.do === 'attack' ? 500 : V.colonel.openGuns) && u.rounds > 1;
      if (near && !away) stop('battery'); else w.form = M.len(d.x - u.x, d.y - u.y) < 30 && !away ? 'battery' : 'limbered';
    } else {
      w.form = 'line'; w.pace = M.len(d.x - u.x, d.y - u.y) > 300 ? 'trot' : 'march';
      if (u.sees.length && u.wind > 0.5 && (u.mind.tired || 0) < battle.now && d.do !== 'withdraw') for (const e of u.sees) {
        const weak = e.state === 'routing' || e.state === 'shaken' && e.form !== 'square' || e.arm === 'guns' && e.form === 'limbered'
          || e.arm === 'horse';
        const q = M.dist(u, e); if (weak && q < V.horse.chargeFrom) { Object.assign(w,
          { act: 'charge', target: e.id, pace: q < V.horse.fullFrom ? 'charge' : 'gallop', x: e.x, y: e.y }); break; }
      }
    }
    u.want = w;
  }
} });

// ---------- general: gives the plan; without one, holds or goes for the middle of what he knows ----------
WAR.standin('general', { step(battle) {
  for (const s of battle.sides) {
    if (s.control === 'plan' || s.control === 'general' && s.plan.length) { if (battle.tick === 0) for (const o of s.plan) WAR.order(battle,
      s.index, { evening: true, ...o }); continue; }
    if (s.control !== 'general' || !WAR.due(battle, s.index, V.core.generalEvery)) continue;
    const view = battle.mods.know.view(battle, s.index, 'reports'), chief = WAR.chief(battle, s.index),
      base = WAR.enemy(battle, s.index).base;
    let x = 0, y = 0, n = 0; for (const c of view.contacts) { x += c.x; y += c.y; n++; }
    if (n) { x /= n; y /= n; } else { x = (base.x + s.base.x) / 2; y = (base.y + s.base.y) / 2; }
    if (!chief.task || M.len(chief.mind.x - x, chief.mind.y - y) > 500) { chief.mind.x = x; chief.mind.y = y;
      WAR.order(battle, s.index, { to: chief.id, task: { do: 'attack', x, y } }); }
  }
} });

// ---------- two small armies on a plain, for tests, each the other turned half round so that neither is favoured.
// WAR.sample({ attack: 'B', battalions: { A: 8, B: 4 } }) ----------
WAR.sample = ({ name = 'sample', battalions = 6, squadrons = 2, hours = 4, attack = 'AB', far = 900, grade = 'trained', ground } = {}) => {
  const units = [], commanders = [];
  for (const [side, sign] of [['A', -1], ['B', 1]]) {
    const facing = sign < 0 ? 0 : M.PI, chief = side + '-army';
    commanders.push({ id: chief, side, name: `General ${side}`, rank: 'army', x: sign * (far + 700), y: 0 });
    for (const [half, y0] of [[1, 450], [2, -450]]) {
      const division = `${side}-div${half}`; commanders.push({ id: division, side, name: `${side} division ${half}`, rank: 'division',
        boss: chief });
      const count = (battalions[side] ?? battalions) >> 1;
      for (let i = 0; i < count; i++) units.push({ id: `${side}${half}f${i + 1}`, side, commander: division, nation: side === 'A'
        ? 'fr' : 'ru', arm: 'foot', type: 'line', grade, men: 600, x: sign * far, y: -sign * (y0 + ((count - 1) / 2 - i) * 140), facing });
      units.push({ id: `${side}${half}g`, side, commander: division, nation: side === 'A' ? 'fr' : 'ru', arm: 'guns', type: 'foot', grade,
        men: 120, guns: 8, x: sign * (far + 60), y: -sign * (y0 - 250), facing });
      for (let i = 0; i < squadrons >> 1; i++) units.push({ id: `${side}${half}h${i + 1}`, side, commander: division, nation: side === 'A'
        ? 'fr' : 'ru', arm: 'horse', type: 'dragoon', grade, men: 400, x: sign * (far + 500), y: -sign * y0, facing });
    }
  }
  const plan = (side, sign) => [1, 2].map(h => ({ to: `${side}-div${h}`, when: { kind: 'now' }, task: attack.includes(side)
    ? { do: 'attack', x: -sign * far, y: -sign * (h === 1 ? 450 : -450) } : { do: 'hold', x: sign * far, y: -sign * (h === 1 ? 450 : -450),
      facing: sign < 0 ? 0 : M.PI } }));
  return {
    name, start: 9 * 3600, end: (9 + hours) * 3600, day: 190, sun: { rise: 4 * 3600, set: 20 * 3600 },
      weather: [{ t: 0, cloud: 0.4, wind: [2, 1] }], ground: ground || { size: 6000 },
    sides: [{ id: 'A', name: 'Blue', nation: 'fr', chief: 'A-army', control: 'plan', base: { x: -2800, y: 0 }, plan: plan('A', -1) },
      { id: 'B', name: 'Green', nation: 'ru', chief: 'B-army', control: 'plan', base: { x: 2800, y: 0 }, plan: plan('B', 1) }],
    commanders, units,
  };
};
})();
