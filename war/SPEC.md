# The engine: specification

Binding for all builders. `docs/PLAN.md` says what the game must be; this says how the code fits together. `core.js`, `values.js` and `standin.js` are the working example: read your own stand-in first.

Try it: `node war/tools/smoke.js` (all that exists), `... standins`, `... only=fire` (your module real, all others stand-ins). About 5 s.

## 1. Rules for the code

- Plain scripts: each file is one `(() => { ... })()` and registers with `WAR.module(name, {...})`. The only global is `WAR`. No packages, no build, no drawing.
- **Units of measure:** metres (x east, y north), seconds since midnight, men and guns as whole numbers, radians from east anticlockwise. Tables in `values.js` use metres *a minute* and hits *a minute*, as the sources do; convert where you use them (`* dt / 60`).
- **Repeatable on every machine.** Forbidden: `Math.random`, `Date`, and `Math.sin cos tan atan atan2 exp log pow hypot cbrt`, the operator `**`, `toLocale...`, sorting without a tie-break (use `unit.index`). Use `WAR.math` (`sin cos atan2 exp len dist turn lerp clamp table inside`) and `Math.sqrt floor round min max abs`. Random numbers only from `battle.dice.<module>()`; also `.spread(s)` (1 +- s) and `.chance(p)`. Never spend dice on something that depends on `battle.quiet`, on the view or on the mode.
- **No order bias.** All units act on the same moment. Do not write another unit's fields; use the calls of section 5, which take effect for all at once. Smoke tests this with mirrored armies.
- **No secret bonus.** Nothing may depend on side, nation or the battle's name. Differences come from `grade`, arms, strength, state, ground or command. Nobody may set a winner.
- **Constants** only in `values.js`, one per line, with source (`PLAN`, `blind/10 2`, `aware/14`, `generals/napoleon`) or `estimate`. Write only between your own marks; re-read the file just before each small edit, since others write in it too. Geometry such as "5 m is close enough" may stay in the code.
- State that must last lives on `battle.mind`, `commander.mind` or `unit.mind` under your module's name (`unit.mind.fire`), never in a module variable: several battles run in one process.
- **Speed:** 200 units, 10 hours, under 10 s in all. Budget in microseconds for one unit and step, on average: know 1.5, colonel 1, move 1.5, fire 1, horse .5, assault .3, morale .5, the rest 1. Look around rarely (`WAR.due`), keep scratch arrays, no objects in inner loops.

## 2. Files and owners

| Builder | Files | Registers |
|---|---|---|
| architect | `core.js` `load.js` `values.js` (its marks) `show.js` `drive.js` `standin.js` `tools/smoke.js` this file | stand-ins for all |
| ground-move | `ground.js` `move.js` | `ground` `move` |
| fire | `fire.js` | `fire` |
| horse | `horse.js` | `horse` |
| morale | `morale.js` | `assault` `morale` |
| know-command | `know.js` `orders.js` | `know` `orders` |
| commanders | `colonel.js` `general.js` `profiles.js` | `colonel` `deputy` (both in colonel.js), `general` |
| battles-data | `armies.js` `battle.js` `battles/*.js` | `WAR.armies` `WAR.prepare` `WAR.scenes` |
| tests-play | `tools/*.js` but smoke, `play.html` `play.js` | |

Write only in your files. If someone else's must change, work round it and name the exact change in your report. `load.js` names all files; a missing one is skipped, a broken one is listed in `WAR.problems` and its stand-in works. **Any tool that reports results must stop if `WAR.problems` is not empty and must print which modules were stand-ins.**

## 3. Battle data: what `WAR.open(data, options)` takes

`options`: `{ seed, control: { A: 'human' }, level, quiet, only }`. `quiet` keeps no events and fallen; it never changes results.

```js
{ name, day, start, end,                       // seconds; end = when darkness stops the fight
  sun: { rise, set },
  weather: [{ t, cloud, fog, fogtop, haze, rain, snow, wet, snowcover, wind: [x, y] }],   // 0..1; straight between the times
  ground: { ... },                              // below
  sides: [{ id: 'A', name, nation, chief,       // chief = id of the army commander. Exactly two sides
            control: 'general'|'plan'|'human'|'none', profile: 'napoleon',
            base: { x, y },                     // where the named retreat road leaves the field: routed men run there, riders and trains come from there
            roads: [[[x, y], ...]],             // other ways off the field
            aim: { ... },                       // what he was there to do, words and places; for the computer general and the textbook, never for the verdict
            plan: [order, ...] }],              // the historical or chosen plan, orders of section 4, given the evening before
  commanders: [{ id, side, name, rank: 'army'|'wing'|'corps'|'division'|'brigade', boss, profile, x, y }],   // boss listed before his men; x, y optional
  units: [{ id, side, commander, nation, name, regiment, arm: 'foot'|'horse'|'guns', type,       // type: words of the field contract
            grade: 'raw'|'young'|'trained'|'veteran'|'elite', men, ranks: 2|3, rifles: 0..1, fatigue: 0..1, rounds,
            guns, pounder, howitzers,
            x, y, facing, form, arrives: { t, x, y, facing } }] }
```

- **Origin: the middle of the field of `gb-field/field/maps.js`** (12 800 m square), so the 3D ground fits. From the research files (`xM, yM` from a south-west corner) subtract: Austerlitz (7649, 7228), Salamanca (5891, 3665), Borodino (4223, 4504); all to some 100-200 m. Units may stand outside the square; the ground answers there too.
- `grade` is set from what the men had behind them, with the reason in a comment, never from the result of the battle. Tired men get `fatigue`.
- **Ground:** `{ size, heights: { n, low, unit, z }, far, woods: [{ density, poly }], villages: [{ id, name, x, y, r, houses, walls }], water: [{ kind, width, pts | poly, ford }], bridges: [{ x, y }], roads: [{ kind, width, pts }], works: [{ kind, pts, height, open }], marsh: [{ poly }], places: [{ id, name, x, y, r }] }`. `z` is base64 of little-endian Uint16, n x n, south-west first, metres = `(value + low) * unit`, read with `WAR.bytes`. Use 257 x 257 (50 m), sampled from `gb-field/field/data/*-heights.js`, so both grounds agree. `places` = anything an order may name (hills, redoubts, crossings); villages count as places. For tests without data, `ground` also takes `hills: [{ x, y, r, h }]` and `level`.

`WAR.scenes.austerlitz()` returns such data, fresh each time. `WAR.prepare(name, { plans: { A: 'historical' }, control, ... })` picks plans and the choices of the evening before. `WAR.sample(...)` in standin.js gives two small mirrored armies.

## 4. Objects while the battle runs

**battle**: `now start end tick dt day sun light (0 night .. 1) weather`, `sides[2] units[] live[]` (on the field, rebuilt twice a step) `byId commanders (Map) chain[] (commanders in a fixed order)`, `ground mods dice`, `orders[] riders[] fresh[]` (reports delivered in this step), `events fallen fires` (for the picture), `inputs[]` (all orders, for replay), `over: null | { t, why, winner, how }`.

**unit**. "Writes" is the only module that may change the field.

| Fields | Meaning | Writes |
|---|---|---|
| `id index side nation name regiment type arm commander grade ranks rifles start gunsStart pounder howitzers` | as in the data; `side` is 0 or 1 | nobody |
| `men killed wounded taken strayed guns gunsLost` | men in the ranks and where the others went; they always add up to `start` | core |
| `x y facing fx fy gone speed front depth act since` | middle of the front rank; `fx, fy` = direction of facing; metres marched; m/s in the last step; size of the present form | core |
| `to` | `{ x, y, facing }` after this step, or null | move |
| `form was mix trail` | `line column mass march square open crowd battery limbered`; while changing, `was` and `mix` 0..1, then `was` null; way behind the head of a road column | move (morale sets `crowd`) through `WAR.setForm` |
| `disorder` | 0 dressed .. 1 a mob | move; horse and assault after a clash |
| `fatigue wind` | 0 fresh .. 1 spent; breath of the horses 1 .. 0 | move; horse |
| `rounds firedAt volley` | rounds a man or a gun; time of the last shot; fires all at once | fire |
| `meleeAt` | in contact during this step | horse, assault |
| `nerve state stateSince routs flee` | 1 firm .. 0 breaks; below; how often it broke; `{ x, y }` it runs to | morale |
| `sees` | enemy units this unit sees now (the real objects, refreshed every `core.lookEvery`; check distance yourself) | know |
| `duty` | what its general wants of it | deputy (orders, for an order to the unit itself; morale after a rally) |
| `want` | what its colonel has decided | colonel (horse may cancel a spent charge: `act = 'hold'`) |
| `screen lying` | share of the men out as skirmishers 0..1; lying down | colonel |

`state`: `away` (not yet come) `steady` `shaken` `routing` `rallying` `gone` (destroyed) `left` (off the field). `WAR.isSteady(u)` = steady or shaken: obeys. `WAR.isOut(u)` = away, gone or left.

**duty** `{ do, x, y, facing, line: 1|2|3, role, with }`: place of the middle of its front rank when it gets there; line 3 = reserve; role `front support reserve screen battery flank`; `with` = id of a unit to support.
**want** `{ x, y, facing, form, pace, act, target }`: pace is a key of `values.pace[arm]`; act `go hold fire charge square rest`; target = unit id. For a charge the colonel names the target and steers at it; `horse` or `assault` decides what happens from about 100 m (horse: `horse.chargeFrom`) to contact.

**commander** `{ id index side name rank boss profile x y state: 'ready'|'hit' task waiting[] subs[] units[] mind }`. He rides with his men (deputy moves him); the chief moves only by order to himself (`orders` moves him). When hit, his next in command takes over after a delay (`orders`).

**task** `{ do, x, y, facing, width, place, target, who, road, effort, order, since, done }`:

| do | means | needs |
|---|---|---|
| `go` | march there and form, fight only if stopped | x, y or place |
| `attack` | drive the enemy from there | x, y, place or target (contact id) |
| `hold` | keep that ground, do not follow | x, y or place |
| `support` | stay behind him, go in when he weakens | who (commander id) |
| `screen` | watch, delay, fall back before strength, report | x, y |
| `pursue` | ride down a beaten enemy until dark or a formed body | target or x, y |
| `withdraw` | break off towards there, a rearguard last | x, y; else the base |
| `rally` | the chief only: be there in person | x, y |

`effort` 0..1 (.5 normal): how much of his command he spends at once. `done` is set by the deputy, who also reports it.

**order** `{ to, task, when, then, written, bearers, evening }`; `orders.send` adds `id side given arrives delivered state: 'riding'|'waiting'|'acting'|'done'|'replaced'|'lost'`. `to` = commander id, or a unit id for the rare direct order to a battery or a guard battalion at hand. `evening: true` = given before the battle, known at the start. A new order to be done at once replaces the old task and strikes the orders still waiting with him, unless it carries `keep: true`; an order whose `when` has not come yet waits beside the others.
**when** (judged by the man who *received* it, by what he can see, hear or is told): `{ kind: 'now' }` · `{ kind: 'at', t }` · `{ kind: 'guns', near: commanderId }` heavy fire there · `{ kind: 'falls', place }` no enemy left in it and some of ours · `{ kind: 'lost', place }` · `{ kind: 'arrives', who, x, y }` · `{ kind: 'done' }` his present task is done · `{ kind: 'signal', name }` · `{ kind: 'enemy', x, y, r }` enemy formed bodies seen there · `{ kind: 'gone', x, y, r }` seen to be empty. Any of them may carry `till: t`: if it has not come by then, he acts anyway (`else: 'act'`) or drops it (`else: 'drop'`).

**report** `{ side, from, kind, text, about, sure: 'sure'|'likely'|'rumour', needs, x, y }`; `orders.report` adds `id seen arrived`. Kinds: `contact strength engaged help wavering broken rallied ammo taken lost done arrived enemy-gone enemy-breaks commander-hit sound`. `needs: true` only if the general has to decide something: it stops the clock. Text is one plain sentence a rider would say; numbers are the sender's estimate.

**side** `{ id index name nation chief control profile plan aim base roads start will state since contacts news sounds reports }`: `will` 1..0 and `state` `fighting | withdrawing | broken` are morale's (orders sets `withdrawing` when the chief orders the whole army off). `contacts news sounds` are know's.

**contact** (what a side believes about an enemy body): `{ id, x, y, arm, men, state, facing, sure, at, from }`. Any of them may be wrong, old or null ("something, 1,500 m, in dust"). The id says nothing about which unit it is.

### Added since (all optional; files stay as listed above)

- **save.js**: `WAR.save(battle)` -> JSON of the whole state at any step, `WAR.load(json)` -> battle that goes on bit for bit, `WAR.digest`, `WAR.digests`.
- **Two devices**: `WAR.schedule(battle, side, order, tick)` puts an order in for a step; same step: side 0 first, then each side's own count. `WAR.link(battle, { side, send })` speaks the wire.
- **Data**: `units.battalionGuns`; `sides[].knows` (what he believed the evening before, places as x, y, times as seconds); in a battle file `walls: { id: 1 | 2 | 3 }` by village id (1 houses and hedges, 2 a walled farm, 3 the wall of a town). `arrives` of one corps are spaced by its length on the road.
- **Tasks**: besides the table `report` (how do you stand?), `back` (a battery or battalion returns to its general), `fortify`, `loophole` (a village: walls + 1), `break` (a bridge), `look`, `signal`. Fields: `hold` with `behind: true` (behind the crest, up when foot is 300 m off), `form: 'squares'` against horse, `till` (until when a detached unit stays). Condition `{ kind: 'help', who }`. Order state `refused`; a refused order throws an Error with `refused: true` and one sentence as text.
- **Reports**: `rank` (what stops the clock), `answers` (ready answers, given with `WAR.answer`), kind `sheet` with `of` = bundled reports.
- **Ground**: `ground.villages`, `ground.strong(x, y)` -> the village or null, `ground.behind(x, y, fromX, fromY, within)` -> nearest hidden place, `ground.ready()` builds the road net. `battle.mind.walls` = who holds each walled place, men, breach, open.
- **Duties**: `garrison`, `squares`, `down`, `back`, `prey`. **Unit memory**: `mind.morale.heart` (-1..1, mood from what happens around it), `mind.morale.housed` and `bare` (how well it is settled in houses), `mind.fire.over` (a battery overrun: guns stand abandoned, can be retaken, spiked or carried off).
- **The end** also comes by leaving: `withdrawing` when 70% of the army has been 1,500 m behind the ground it held for 30 min with no enemy near, whoever ordered it; `left the field` when half of it is off at dusk and the other is not; `left in the night` when the will is under 0.3 at dusk and the other's 0.3 higher (values `core.yield*`, `core.dusk*`, `core.night*`).

## 5. Calls of the core

`WAR.hit(unit, n, { flank: 0..1, gun, close })` men hit, fractions add up · `WAR.take(unit, n)` prisoners · `WAR.stray(unit, n)` leave the ranks, negative = come back · `WAR.loseGuns(unit, n)` · `WAR.shock(unit, force)` a blow to the nerve without loss, 1 breaks an unhurt ordinary unit. All fall together at the end of the fighting part of the step; morale then finds them in `unit.blow { hit flank gun close shock }` (`flank` = hits weighted by it). For `take`, `stray` and `loseGuns` called by morale itself the men go in the next step.

`WAR.setForm(unit, form)` · `WAR.setState(battle, unit, state)` · `WAR.event(battle, event)` (field contract words) · `WAR.report(battle, report)` · `WAR.order(battle, side, order)` (computer) · `WAR.command(battle, side, order)` (person) · `battle.near(x, y, r, side | -1, out)` live units in fixed order, into your own array · `WAR.under(battle, commander)` all his units · `WAR.middle` · `WAR.shape(unit, form)` -> `{ front, depth }` · `WAR.due(battle, index, seconds)` · `WAR.perStep(chance per minute)` · `WAR.tally(battle)` · `WAR.digest(battle)` · `WAR.tune({ 'morale.breakAt': .3 })`, for tests, before `open`.

## 6. The step (5 s) and the modules

`WAR.step` in this order. Every module has `step(battle)` and may have `init(battle)`.

| # | Module | Does | Also offers |
|---|---|---|---|
| 1 | core | weather, light, arrivals, lists | |
| 2 | `orders` | moves riders and the chief; delivers; tries conditions; starts tasks; riders can be lost; commanders can be hit | `send(battle, side, order)` -> order, `report(battle, report)` -> report |
| 3 | `know` | fills `unit.sees`; takes what was seen to the chief at once if he sees it himself, else with the delay of a rider; wrong numbers, last known places, sounds | `view(battle, side, level)` |
| 4 | `general` | for each side with control `general` or `plan`: gives orders | |
| 5 | `deputy` | turns each commander's task into tasks for his subordinates and duties for his units: lines, intervals, battery sites, reserve; feeds, relieves, asks for help, reports | |
| 6 | `colonel` | `want`, `screen`, `lying` | |
| 7 | `move` | sets `unit.to`, form, disorder, fatigue, trail; routing units run to `flee`; `want` is a wish, ground and crowding decide | |
| 8 | core | all move at once | |
| 9 | `fire` | musketry, skirmishers, guns, ammunition and its resupply, smoke, `volley` `gun` `burst` events, fires | `smoke(battle, x1, y1, x2, y2)` -> 0 clear .. 1 blind |
| 10 | `horse` | charges of horse on anything, squares, overrun guns, sabring and prisoners, wind, supports | |
| 11 | `assault` | charges of foot on anything, fight for villages and works | |
| 12 | core | losses fall, units below strength are gone | |
| 13 | `morale` | nerve, wavering, rout, contagion, rally, stragglers; the army's will | |
| 14 | core | `act` for the picture, old events, is it over? | |

**ground** `make(data, battle)` returns an object without `step`:
`height(x, y)` · `cover(x, y)` -> `open crops wood village works marsh water road` · `place(id)` -> `{ id, name, x, y, r }` or null · `places` · `pace(x, y, arm, form, dx, dy)` factor on the pace in direction (dx, dy) (length 1), 0 = cannot pass · `rough(x, y, arm, form)` disorder gained per second of marching · `shelter(x, y, gun, fromX, fromY)` share of hits that still tell · `sees(ax, ay, ah, bx, by, bh)` h = metres above the ground; hills, woods, villages; weather and smoke are know's business · `route(ax, ay, bx, by, arm)` -> `[[x, y], ...]` ending in the goal, by bridges and round what cannot be passed; keep it cheap, callers hold on to the answer · `slope(x, y, dx, dy)` rise per metre. `make` must give defaults for everything missing.

**know.view** is **all that a person, a map, a panel or the computer general may use about the battle**:
`{ now, side, level, light, weather, chief: { x, y }, own: [{ id, name, rank, boss, x, y, men, start, state, task, at }], contacts: [contact], sounds: [{ x, y, kind, at, strength }], orders, riders, reports, inSight: [unit ids] }`. `own` is as old as the last news (`at`); `riders` only own ones, placed where they should be by now, not where they are. `start` is from the morning return.
Levels: `clear` everything true and now; `reports` what reports and the general's eye give; `eye` the same, but units outside his own sight are not drawn. **Level changes only what is shown, never what happens.** The computer general always gets `reports`.

**Fair computer.** `general` reads `know.view`, `battle.ground`, its own profile and the morning return of its own army. Not `battle.units`, `unit.sees` or the other side. Deputies use their own units and what those `see`; colonels use `unit.sees` and may judge a seen enemy by what an eye can judge: form, numbers, wavering, direction; never by `nerve` or `rounds` themselves (the stand-in cheats here; you must not).

**profiles.js**: `WAR.profiles.napoleon = { name, years, traits: { aggression, patience, risk, delegation, pursuit, artilleryMassing: 0..10, reserveShare: 0..1 }, rules: [{ id, when: view => strength 0..1, does: view => [orders], source }] }`, from `docs/research/generals/*.json`. Without a profile a plain sound general works. For the tests of recorded decisions: `WAR.decide(view, profile)` -> `{ orders, why: [rule ids] }`, pure, no dice of its own: pass `roll` if needed.

## 7. The general commands corps, colonels do the rest

1. **The player gives tasks to commanders** (section 4), with "when". Not formations, volleys or squares.
2. **The corps and division commander (`deputy`)** chooses the form of the fight: who is in front, where the guns stand, what he keeps back, when he relieves a tired line, when to ask for help. How well depends on his profile. He may be late and wrong. He sends reports.
3. **The colonel** sees to his battalion: pace, line or column, when to fire, when to form square, when to charge, when to lie down. A good grade does it sooner.
4. **Without orders** a commander keeps his last task, or holds his ground; he defends himself, he may support a neighbour he sees in trouble if his profile lets him. He does not win the battle for you.
5. A direct order to one unit is possible only as a general could do it: a rider to that colonel, or his own voice within `rider.near`. When the duty is done the unit goes back to its commander.

## 8. Two modes, one engine

`drive.js`. Both only call `WAR.run`, and smoke proves that the same orders at the same battle time end in the same battle.

- `WAR.clock(battle, { side, level, speed })`: `advance(realSeconds)` every frame returns the state to draw (between two steps); `paused`, `speed` 1-60, `order(o)` also while paused; stops by itself when a report with `needs` arrives (`stopped`) and at the end.
- `WAR.turns(battle, { side, level, minutes: 5|10 })`: `order(o)`, then `end()` -> `{ frames, reports, over }`; the screen plays `frames` back at any speed.
- Two players: both machines run the same engine and exchange `WAR.command` orders with their tick. `WAR.replay(data, options, battle.inputs)` plays a battle again.

`WAR.show(battle, { side, level })` makes the state of the field contract: `field.show(state)`. It is a picture: own units where they are, enemies only while somebody sees them. Panels and maps must use `know.view`. What the renderer needs but the engine has not (`fires`, `burst`) comes as soon as the owner of the field writes it.

## 9. The end

The battle is over when an army has been broken or withdrawing for `core.pursuit` seconds, when one side has nothing left in order, or at `end`. The army that gave way first lost; both within `core.bothSpent`, or none: undecided. Who held what and what it cost is in `WAR.tally` and is shown beside it. Nothing else decides a battle.

## 10. Before you hand over

`smoke` passes with your module real and all else stand-ins, and with everything there is; your own test (in your scratch folder, or `tools/<name>-check.js` from tests-play) compares your module with the numbers of its source and prints sample sizes and distinct games; speed within budget; no forbidden maths (`node war/tools/smoke.js` looks for it); your report names what does not fit the sources.
- **Striking an order**: task `strike` (with `order`: id) takes back one waiting order; it goes by rider like any other.
- **Works of the night**: `fortify`, `loophole`, `break` the evening before only within `labour.reach` of where the man lies, not within `labour.watched` of the enemy, one piece of work for each man and night; a village gains one step of walls at most.
- **Guards**: `WAR.guarded(battle, unit, r)` 0..1: formed foot and horse near, measured against the guns they have to cover. One battalion no longer covers a mass of batteries.
- **Counter-charge**: a battalion told to hold charges after its first volley if the joint will, judged by eye, is above `colonel.counterHope` (an attacker: `chargeHope`).
- **The main attack**: a division whose goal is reached, or whose support is no longer needed, goes on to the unfinished attack of its corps or of a brother division within `deputy.mainFar`.
- **Falls / lost**: a place counts as taken or lost for a man only through a witness who can see it or a letter that reached him; `held()` gives the last holder he knows of.
- **The enemy gives way**: kind `collapse`, sent once by the witness nearest to the chief, with ready answers; it arrives 5 to 20 minutes after the fact.
- **The wire**: messages of `WAR.link` are numbered; early ones wait, doubles and things that are no messages are ignored. `hello` carries the step; `behind` and `save()` are offered for a device that comes back, but nothing sends the save by itself yet.
