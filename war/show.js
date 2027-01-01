// The picture of one moment, in the words of the 3D battlefield (gb-field field/CONTRACT.md section 3). Reads the battle, changes nothing.
// WAR.show(battle, { side, level }): side null or level 'clear' shows everybody; otherwise own units and the enemies somebody can see now.
// Own units stand where they truly are (the men are there to be seen), while panels and maps must use know.view, which is as old as its reports.
// Level 'eye': only what is in sight of the general himself.
(() => {
const M = WAR.math;
const form = (unit, kind) => {
  const S = WAR.values.space, horse = unit.arm === 'horse', ranks = WAR.ranks(unit), { front } = WAR.shape(unit, kind);
  const out = { kind, width: front };
  if (unit.arm === 'guns') return kind === 'battery' ? { kind, gap: S.gun, width: front } : { kind };
  out.file = horse ? S.fileHorse : S.fileFoot; out.rank = horse ? S.rankHorse : S.rankFoot;
  if (kind === 'line') { out.ranks = ranks; out.front = Math.ceil(unit.men / ranks); }
  if (kind === 'column' || kind === 'mass') { out.ranks = ranks; out.front = Math.round(front / out.file); out.gap = kind === 'mass'
    ? 2 : front / 2; }
  if (kind === 'march') out.front = S.marchFiles;
  if (kind === 'square') out.ranks = ranks;
  return out;
};
const unitOf = u => {
  const o = {
    id: u.id, side: u.sideId, nation: u.nation, type: u.type, arm: u.arm, name: u.name, regiment: u.regiment, men: u.men, start: u.start,
    x: u.x, y: u.y, facing: u.facing, form: form(u, u.form), act: u.act, since: u.since, gone: u.gone,
    disorder: M.clamp(u.disorder), volley: u.volley || false,
  };
  if (u.arm === 'guns') o.guns = u.guns;
  if (u.was && u.mix < 1) { o.was = form(u, u.was); o.mix = u.mix; }
  if (u.trail && u.form === 'march') o.trail = u.trail.map(p => p.slice());
  return o;
};
WAR.show = (battle, { side = null, level = battle.level } = {}) => {
  let seen = null;
  if (side !== null && level !== 'clear') {
    seen = new Set();
    if (level === 'eye') for (const id of battle.mods.know.view(battle, side, 'eye').inSight) seen.add(id);
    else for (const u of battle.live) if (u.side === side) { seen.add(u.id); for (const e of u.sees) seen.add(e.id); }
  }
  const units = [];
  for (const u of battle.live) if (!seen || seen.has(u.id)) { u.sideId = battle.sides[u.side].id; units.push(unitOf(u)); }
  return {
    now: battle.now, day: battle.day, weather: { ...battle.weather, wind: battle.weather.wind.slice() },
    units, events: battle.events.slice(), fallen: battle.fallen.map(f => ({ ...f })), fires: battle.fires.map(f => ({ ...f })),
  };
};
// the moment between two pictures, for a screen without the 3D field (the field has FIELD.between)
WAR.between = (a, b, f) => {
  const later = new Map(b.units.map(u => [u.id, u]));
  return { ...a, now: M.lerp(a.now, b.now, f), events: b.events, units: a.units.map(u => {
    const v = later.get(u.id); if (!v) return u;
    return { ...u, x: M.lerp(u.x, v.x, f), y: M.lerp(u.y, v.y, f), facing: u.facing + M.turn(u.facing, v.facing) * f,
      gone: M.lerp(u.gone, v.gone, f) };
  }) };
};
})();
