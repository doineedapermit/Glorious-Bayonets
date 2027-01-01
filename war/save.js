// A battle put away and taken up again at any moment, and the number by which two devices see that they still play the same battle.
// WAR.save(battle) -> plain data for JSON: the whole state, not the orders to play it again. WAR.load(saved) -> the battle, which goes on as if nothing had happened.
// WAR.digest(battle) -> one number over everything that can change what happens next (but orders stamped for a later step, of which the other device may not have heard yet); WAR.digests(battle) -> the same by parts, to see who parted first.
// Nobody has to register his state: whatever hangs on the battle is found. It may be numbers, texts, lists, plain objects, Map, Set and number arrays, in any knot, but no functions.
(() => {
const VERSION = 1, MADE = new Set(['mods', 'dice', 'ground', 'near', 'grid', 'data', 'mended']);      // made anew, or kept apart
const SHOWN = new Set(['events', 'fallen', 'fires', 'quiet', 'level', 'inputs', 'patch']);  // for the picture and the record: may differ between two who play the same battle
const ARRAYS = { Float64Array, Float32Array, Int32Array, Uint32Array, Int16Array, Uint16Array, Int8Array, Uint8Array };
const kindOf = v => Object.prototype.toString.call(v).slice(8, -1);

// ---------- what is not the battle's own: the data it was opened from and the ground. Named by its place in them ----------
const outside = battle => {
  // what hangs in two places is counted at both, since in the copy that JSON makes it will be two things
  const at = new Map(), list = [], way = new Set(), walk = o => {
    if (!o || typeof o !== 'object' || way.has(o)) return; if (!at.has(o)) at.set(o, list.length); list.push(o);
    if (ARRAYS[kindOf(o)]) return; way.add(o); for (const k of Object.keys(o)) walk(o[k]); way.delete(o);
  };
  walk(battle.data); walk(battle.ground);
  for (const f of Object.values(battle.ground)) if (typeof f === 'function' && !at.has(f)) { at.set(f, list.length); list.push(f); }
  return { at, list };
};
// a print of the rules: values, generals' characters and the code of the modules as far as it can be seen
const mark = WAR.mark = () => {
  let h = 2166136261; const add = t => { for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); };
  add(JSON.stringify(WAR.values)); add(JSON.stringify(WAR.profiles || null, (k, v) => typeof v === 'function' ? String(v) : v) || '');
  for (const name of Object.keys(WAR.NEEDS)) for (const f of Object.values(WAR.modules[name] || WAR.standins[name])) if (typeof f === 'function') add(String(f));
  return h >>> 0;
};

// ---------- saving ----------
// a value: number, text, true, false, null as they are; [n] = the n-th object of the list; ['x', n] = one of the data or the ground; ['-'] and so on = what JSON has no word for
const ODD = { u: undefined, n: NaN, i: Infinity, '-': -Infinity, z: -0 };
const runs = (v, put) => { const out = []; for (let i = 0; i < v.length;) { let k = i + 1; while (k < v.length && Object.is(v[k], v[i])) k++; out.push(k - i, put(v[i])); i = k; } return out; };      // how many of it, and what: long lists are mostly empty
WAR.save = battle => {
  const { at } = outside(battle), nodes = [], seen = new Map();
  const put = (v, path) => {
    if (v === undefined) return ['u'];
    if (typeof v === 'number') return v !== v ? ['n'] : v === Infinity ? ['i'] : v === -Infinity ? ['-'] : v === 0 && 1 / v < 0 ? ['z'] : v;
    if (at.has(v)) return ['x', at.get(v)];
    if (v === null || typeof v !== 'object') { if (typeof v === 'function' || typeof v === 'symbol') throw Error(`the battle cannot be saved: ${path} is a ${typeof v}`); return v; }
    if (seen.has(v)) return [seen.get(v)];
    const n = nodes.length, kind = kindOf(v); seen.set(v, n); const node = {}; nodes.push(node);
    if (ARRAYS[kind]) { node.t = kind; node.n = v.length; node.v = runs(v, q => put(q, path)); return [n]; }
    if (kind === 'Map') { node.m = []; let i = 0; for (const [k, q] of v) { node.m.push(put(k, path), put(q, `${path}(${i++})`)); } return [n]; }
    if (kind === 'Set') { node.s = []; for (const q of v) node.s.push(put(q, path)); return [n]; }
    if (Array.isArray(v)) { node.a = []; for (let i = 0; i < v.length; i++) node.a.push(put(v[i], path)); const more = Object.keys(v).slice(v.length); if (more.length) node.o = more.flatMap(k => [k, put(v[k], `${path}.${k}`)]); return [n]; }
    if (kind !== 'Object') throw Error(`the battle cannot be saved: ${path} is a ${kind}`);
    node.o = []; for (const k of Object.keys(v)) if (v !== battle || !MADE.has(k)) node.o.push(k, put(v[k], `${path}.${k}`)); return [n];
  };
  put(battle, 'battle');
  return { version: VERSION, mark: mark(), key: battle.data.key || null, name: battle.name, tick: battle.tick, now: battle.now, digest: WAR.digest(battle),
    dice: Object.fromEntries(Object.entries(battle.dice).map(([k, d]) => [k, d.state()])), data: battle.data, nodes };
};
// saved: what WAR.save gave, straight or through JSON. battle.mended = true: the rules are no longer those it was saved under, so it goes on by the new ones.
WAR.load = saved => {
  if (!saved || saved.version !== VERSION) throw Error(`no saved battle of this kind (${saved && saved.version})`);
  const { nodes } = saved, made = nodes.map(n => n.t ? new ARRAYS[n.t](n.n) : n.m ? new Map() : n.s ? new Set() : n.a ? [] : {}), battle = made[0], data = JSON.parse(JSON.stringify(saved.data));
  let there = null; const get = v => !Array.isArray(v) ? v : typeof v[0] === 'number' ? made[v[0]] : v[0] === 'x' ? there[v[1]] : ODD[v[0]];
  // the ground looks at the weather, and what was saved may point into the ground: first the few plain things, then the ground, then all
  const top = nodes[0].o, own = k => get(top[top.indexOf(k) + 1]); there = [];
  for (let i = 0; i < top.length; i += 2) battle[top[i]] = undefined;      // the same sequence of fields as before
  for (const k of ['seed', 'tick', 'now', 'start', 'end', 'dt']) battle[k] = own(k);
  battle.data = data; battle.mods = {}; battle.dice = {}; battle.weather = own('weather'); battle.units = []; battle.live = [];
  WAR.equip(battle, own('only')); there = outside(battle).list; battle.grid = null;
  nodes.forEach((n, i) => {
    const q = made[i];
    if (n.t) { for (let k = 0, at = 0; k < n.v.length; k += 2) { q.fill(get(n.v[k + 1]), at, at + n.v[k]); at += n.v[k]; } return; }
    if (n.m) { for (let k = 0; k < n.m.length; k += 2) q.set(get(n.m[k]), get(n.m[k + 1])); return; }
    if (n.s) { for (const v of n.s) q.add(get(v)); return; }
    if (n.a) for (const v of n.a) q.push(get(v));
    if (n.o) for (let k = 0; k < n.o.length; k += 2) q[n.o[k]] = get(n.o[k + 1]);
  });
  for (const k of Object.keys(saved.dice)) if (battle.dice[k]) battle.dice[k].set(saved.dice[k]);
  WAR.regrid(battle); battle.mended = saved.mark !== mark();
  if (!battle.mended && WAR.digest(battle) !== saved.digest) throw Error('the saved battle is damaged');
  return battle;
};

// ---------- the check number ----------
// + 0: JSON knows no minus nought, and nothing in the engine tells the two apart
const wide = new Float64Array(1), half = new Uint32Array(wide.buffer);
const counter = battle => {
  const known = new Map([[battle.ground, 1e6], [battle.data, 1e6 + 1]]); let id = 0; for (const list of [battle.units, battle.chain, battle.sides, battle.orders]) for (const o of list) known.set(o, ++id);
  for (const s of battle.sides) for (const k of ['plan', 'aim', 'roads', 'base']) if (s[k] && !known.has(s[k])) known.set(s[k], ++id);      // as given at the start
  let h = 0, seen = null, n = 0;
  const number = v => { wide[0] = v + 0; h = Math.imul(h ^ half[0], 16777619); h = Math.imul(h ^ half[1], 16777619) ^ h >>> 15; };
  const text = t => { for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h = Math.imul(h ^ t.length, 16777619); };
  const walk = v => {
    if (typeof v === 'number') { number(v); return; }
    if (typeof v === 'string') { text(v); return; }
    if (v === null || typeof v !== 'object') { number(v === true ? 1.5 : v === false ? 2.5 : v === null ? 3.5 : 4.5); return; }
    const k = known.get(v); if (k !== undefined) { number(-k); return; }
    const s = seen.get(v); if (s !== undefined) { number(-0.5 - s); return; } seen.set(v, n++); inner(v);
  };
  const inner = v => {
    if (Array.isArray(v)) { number(v.length); for (let i = 0; i < v.length; i++) walk(v[i]); }
    else if (v instanceof Map) { number(v.size); for (const [k, q] of v) { walk(k); walk(q); } return; }
    else if (v instanceof Set) { number(v.size); for (const q of v) walk(q); return; }
    else if (v.buffer) { for (let i = 0; i < v.length; i++) number(v[i]); return; }
    else for (const k in v) if (v[k] !== undefined && k !== 'name' && k !== 'text' && !SHOWN.has(k)) { text(k); walk(v[k]); }      // names and sentences: an accent lost by a page does not matter
  };
  return things => { h = 2166136261 | 0; n = 0; seen = new Map(); for (const o of things) if (known.has(o)) inner(o); else walk(o); return h >>> 0; };
};
WAR.digests = battle => {
  const count = counter(battle), { next, mind } = battle;
  return { time: count([battle.tick, battle.now, battle.light, battle.weather, battle.over, next.order, next.report]), dice: count(Object.values(battle.dice).map(d => d.state())), units: count(battle.units), live: count([battle.live]), leaders: count(battle.chain),
    sides: count(battle.sides), orders: count(battle.orders), riders: count([battle.riders, battle.fresh]), mind: count([mind]) };
};
// it differs when two games differ in anything that matters: to count distinct games, and to compare two devices
WAR.digest = battle => { let h = 2166136261; for (const v of Object.values(WAR.digests(battle))) h = Math.imul(h ^ v, 16777619) ^ h >>> 13; return h >>> 0; };
})();
