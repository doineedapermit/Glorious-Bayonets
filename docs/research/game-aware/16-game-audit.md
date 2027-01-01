# 16 Audit of the game itself

Evidence here is script output from the code at commit 5618b50, not web sources. **[S]** = measured by script, **[R]** = read in the code, **[I]** = my inference or design value. Historical ranges are the game's own (`history` in `battles.js`); I did not check them again.

"General" = lasting orders and colonels (`g.staff`). "Steps" = order by order. Win rates are for the side playing the named tactic.

## 1. What really happened: the measurements

### 1a. Foolish tactics against the computer's sound army
1,600 points a side, same nation (fr, ru, gb, at), 4 maps (velden, falken, marien, brenau), sides swapped, computer at "Hard". n = 120-160 per line (general), 72-128 (steps). Sampling error is about ±8 points (general) and ±9-12 (steps). [S]

| Tactic | General | Steps | Should be | Verdict |
|---|---|---|---|---|
| Control: computer's army, other seed | 46% | 56% | 50% | fair |
| **Only guns** | **72%** | 9% | near 0 | **broken in general mode** |
| Half guns, half foot, no horse (n=72) | **69%** | 49% | poor | broken in general mode |
| Only cavalry | 1% | 47% | near 0 | too good in steps |
| 15% guns, 60% horse (n=72) | 7% | **60%** | poor | too good in steps; useless in general |
| 15% guns, 35% horse (n=72) | 21% | 58% | about 50% | too weak in general |
| Only foot, no guns or horse | **58%** | 47% | below 40% | other arms not worth their price |
| Nobody moves at all | **41%** | 0% | weak | too good in general |
| All foot in squares, no orders | 34% | 0% | near 0 | too good in general |
| Everything attacks at once, no reserve | 38% | not run | weak | about right |
| All rush the flags | 43% | 24% | weak | too good in general |
| Columns charge the nearest enemy, no fire | 5% | 4% | near 0 | **right** |
| Guns sent alone to the middle | 7% | not run | near 0 | **right** |
| All foot two deep on a tile | 50% | 58% | worse under guns | costs nothing |

**Militia at equal points** (eight militia against the computer's army for the same 320-504 points, n = 24 each, error ±20) [S]: general: Spain 96%, Ottomans 75%, Russia 71%, Austria 58%, Prussia 58%. Steps: 38-54%. Part of this is the opponent: for 336 points the computer buys three foot and one hussar. Militia is capped at 4-12 units, so this matters in small battles. Spanish militia costs 42 points for 6 health and 4 morale, the same as a trained line.

**Side bias**, mirror armies, n = 24 a map: bottom side wins 42-63% (general), 33-63% (steps). Nothing proven at this size.

### 1b. Small laboratory (open ground, one run each; the rules have no dice) [S]
| Case, general mode | Result | In reality |
|---|---|---|
| 12-pounders on a line at 300 m | Runs at the end of turn 2 (10 min), finished | Too fast |
| Same at 600-750 m | Runs on turn 3 | Too fast |
| Line attacks a battery head-on from 600 m | Foot finished in **one** turn | Too fast |
| Cuirassiers charge the battery head-on | Broken in turn 1, finished in turn 2 | Too fast |
| Line against line at 1 tile | One runs on turn 2, 1 health lost | Plausible |
| Column charges a steady line | Column breaks on turn 2 | Right |

### 1c. Historical battles, general mode, both sides by the plan
`tools/battles.js` logic, n = 20. "Distinct" = really different games among the 20. [S]

| Battle | Right winner | Distinct | Turns (history) | Killed and wounded, sides 0 / 1 | History |
|---|---|---|---|---|---|
| Rymnik | 20 | 5 | **6** (12-18) | 7% / 17% | 2-4 / 10-20 |
| Tidone | 14 | 5 | **10** (16-18) | 6% / **32%** | ? / 5-6 |
| Austerlitz | 20 | **1** | **7** (11-15) | **31%** / 23% | 11-13 / 17-20 |
| Auerstedt | 20 | 2 | **12** (21-25) | 17% / 25% | 26-27 / 18-25 |
| Borodino | 20 | 11 | 12 (12-20) | 18% / 33% | 20-26 / 28-36 |
| Salamanca | **0** | 20 | **6** (13-20) | **36%** / 15% | 10-11 / 12-20 |
| Ikan | 19 | 19 | 16 (17-18) | 9% / 27% | 2-20 / 80-88 |

**"Austerlitz 10 of 10" is one game counted ten times.** The French never take the Pratzen in it, nor does Suvorov take the Tyrgokukoli camp at Rymnik: the right winner for the wrong reason.

**Most right winners come from `givesWayAt`, not from the fighting.** With the same break point (40%) for both sides (n = 10) [S]: Austerlitz 0, Auerstedt 0, Tidone 0, Salamanca 0, Rymnik 7, Borodino 10. (Ikan has its own exit rule and is not a fair test.)

## 2. What the general knew and when: the screens
He has too much about the enemy and too little about his own business. [R]

| Screen | Missing or wrong |
|---|---|
| Field | No fog of war: every enemy, its exact health, morale and formation (`unitTip`) |
| Top bar (`head`) | Shows exactly how much more the enemy can lose before he breaks. No general ever had this. His own army's state by brigade is missing |
| Whole battle | Metres per tile, minutes per turn and men per regiment are in `battles.js` but never used in `main.js` or `desk.js` except for the clock. Rymnik has 500 m tiles, Borodino 150 m, and nothing says so |
| Unit card | No cartridges, no men lost so far today, no commander, no time of last news |
| Orders | Arrival times are given (good). Nothing about when the rider arrives, or which regiments obey the old order until then |
| Report line (`report`) | Two sentences, then gone. No log of the day |
| Reinforcements | No list of who is expected, by which road, at what hour |
| Before attacking | In general mode no forecast of the fight; steps mode shows damage |

## 3. Decisions he could make that the game does not offer
Present today: go, shoot, charge, hold, hold fire, formation, facing, support, group up to six, ride to a regiment. Costs and times below are design values [I]; details are in files 09-15.

| # | Decision | Options | Cost | Typical timing |
|---|---|---|---|---|
| 1 | Order a whole brigade or division, to a named commander | attack, hold, support, screen; line, mixed order, echelon | 1 rider | all day |
| 2 | Order with a condition | at an hour; when a village falls; on a signal gun; "if attacked, fall back to" | 1 rider, thought ahead | evening before, opening |
| 3 | Break off the battle | withdraw by a road, name a rear guard | the field, some guns | when the reserve is spent |
| 4 | Pursue, or hold the men back | horse only, all, none | order, tired horses | last hour |
| 5 | Commit the reserve | whole, in parts, never | nothing left afterwards | the crisis |
| 6 | Scout | patrol, prisoners, own ride | squadrons, time | before the blow |
| 7 | Hide or deceive | behind a crest, in a wood, feigned retreat | slower to act | morning |
| 8 | Concentrate guns on one point | grand battery: target, minutes, then stop for the assault | ammunition, guns from elsewhere | 20-60 min before an assault |
| 9 | Tell guns what to shoot at | foot, guns, a tile, save rounds | | all day |
| 10 | Replace a tired line | passage of lines by brigade | disorder under fire | every 30-60 min |
| 11 | Skirmish screen from each battalion | none, companies, all | weaker line | every attack |
| 12 | Dig, barricade, burn or cut a bridge | | hours or minutes | night before, retreat |
| 13 | Refill cartridges | send back, bring wagons | men out of line | after 30-60 min of fire |
| 14 | Boldness of subordinates | to the letter, or "act as you see fit" | control | plan of battle |

## 4. Where the game is wrong today

**4.1 Two shots a turn in general mode.** `resolve` in `sim.js`, the line starting `if (g.staff) for (const u of g.units) { const c = colonels[u.id]; if (c && c.vol && !c.gone`. A regiment or battery that stood and fired gets `hold` and fires **again** in the same turn. In steps it gets one shot. Second shots made 42 of 95 gun damage at Rymnik and 27 of 69 at Salamanca, up to the turn an army gave way (one traced run each) [S]. This is the main cause of the all-gun army and of "nobody moves":

| General mode | Now | One shot |
|---|---|---|
| Only guns (n=120) | 72% | **36%** |
| Nobody moves (160, then 96) | 41% | **13%** |
| Squares (160, then 96, patch also holds "cumber") | 34% | **5%** |
| 30% guns (72) | 51% | 40% |
| Only foot (160) | 58% | 65%, worse |

**4.2 Cumbersome guns move and fire in one turn.** `staff()` sets `u.mv = u.sh = 0` in every third, so `cumber` never bites. A limbered 12-pounder moved a tile, unlimbered and fired in turn 1 [S].

**4.3 The computer spoils its own plan.** `general()` in `history.js` blocks only regiments whose part runs *this* turn (`used`). Those with a later part go to the free computer. At Salamanca the script says S (held back) attacks from turn 8; the trace shows S2 and S3 sent forward on turns 1-2 and running by turn 2 [S].

**4.4 An army gives way while most of it is fresh.** `lossOf` adds up losses and ignores who has not fought. At Rymnik the Ottoman limit (24%) was passed on turn 4 through the horse alone (24 points of real loss, 2 running, 3 finished); the seven Janissary and irregular units in the wood and all eight Austrian battalions ended the game untouched [S]. Running men also count as half lost though they may rally: 10 of 45 points for the British at Salamanca, 7 of 36 for the Allies at Austerlitz.

**4.5 Ranges do not follow the scale.** Ranges are tiles on every map. A 12-pounder (range 5, +1 massed) reaches 900 m at Borodino and 1,500 m at Salamanca. Field guns (4, +1) reach **2,500 m at Rymnik**. At Salamanca French guns did 23 damage in one turn from their hill.

**4.6 Long turns, same harm.** `minutesPerTurn` runs from 5 to 45 but is only used by the clock. And losses come off the same few health points that hold the morale, so men die before they lose heart.

**4.7 No single fix cures the battles.** Patched copies, general mode, n = 10-20 [S]. Entries: right winner / turns.

| Patch | Rymnik | Tidone | Austerlitz | Auerstedt | Borodino | Salamanca |
|---|---|---|---|---|---|---|
| None | yes / 6 | 14 of 20 / 10 | yes / 7 | yes / 12 | yes / 12 | **0** / 6 |
| One shot | yes / 7 | **0** / 11 | yes / 7 | 7 of 20 / 18 | yes / 14 | 11 of 20 / 8 |
| Plan kept (4.3) | yes / 7 | **0** / 11 | yes / 7 | yes / 13 | yes / 12 | 0 / 8 |
| Plan + ranges in metres | yes / 7 | yes / 9 | yes / 7 | yes / 13 | yes / 12 | 4 of 10 / 9 |
| Plan + ranges + one shot | yes / 7 | **0** / 12 | yes / 7 | **0** / 14 | yes / 15 | **10 of 10** / 9 |
| Same + half losses, runners count a quarter | yes / 12 | **0** / 16 | 7 of 10 / 10 | **0** / 18 | yes / 16 | **10 of 10** / 13 |

Reading:
- **Salamanca** is wrong because of double fire, over-long French guns and British reserves thrown in early. All three fixed: 10 of 10, and 37 of 40 with a less steady computer. British losses fall from 36% to 17-20%.
- **Duration** needs lower losses per turn. Only the last row reaches the historical span at Rymnik and Salamanca, and it costs Austerlitz 3 games in 10.
- **Tidone and Auerstedt** lean on double fire: the defender wins because standing troops shoot twice. [I] They need a real advantage for the defender: cover, held volley, support behind.
- **Austerlitz** resists everything. The plan is two blunt assaults with 13 French units against 16, and the allied surprise (`still` for A until turn 2) is over before most of the French arrive on turn 3.

**4.8 "Army will" from file 14 fails as written.** I coded W = broken + 0.5 spent - 0.5 fresh >= 0.35 and dropped `givesWayAt` (n = 10, without the line-of-retreat and chief terms, which the code cannot know yet) [S]: right winners only at Borodino and 4 of 10 at Rymnik. Keep `givesWayAt` until losses, morale and plans are mended.

**4.9 Two speeds.** Column: 2 tiles a turn in steps, 3 in general. Hussars 4 and 6, cuirassiers 3 and 4. The same unit card serves both [S].

**4.10 Horse has no good job in general mode.** The more horse, the worse: 53% at a 15% share, 21% at 35%, 7% at 60%. Steps: no such fall. `general()` in `ai.js` sends horse singly at chosen targets; there is no wait-for-disorder, no second line, no mass [R, I].

**4.11 Tests hide their weakness.** `tools/battles.js` prints "10 of 10" for one repeated game.

## 5. Changes, ranked

| # | Change | How | Size | Effect /10 |
|---|---|---|---|---|
| 1 | **One fire per turn for guns and foot in general mode** | Delete the 4.1 line. Unsteady defenders then need change 4, so ship 1-4 together | small | 9 |
| 2 | **Keep the plan of the day** | In `history.js` `general()`, skip a free order if any of its regiments is named by any entry of `script[side]` whose `until` has not passed. Exception: an enemy within 2 tiles. Same in `steps()` | small | 8 |
| 3 | **Scale in the rules** | Ranges: `max(1, round(range * 180 / metresPerTile) - 1)`, massed still +1. Gives 12-pounders 5/4/3/1 tiles at 150/200/250/500 m, one more when massed. Identical to today at 150 m. In the test I set it on the named regiments in `OWN` | small | 8 |
| 4 | **Losses by time, morale apart from men** | First step: in historical battles morale damage as now, health damage x0.5. Then the men and shock tables of files 09, 10 and 14. Give defenders back what double fire gave them: first held volley +1, fresh support behind gives +1 morale a turn under fire | large | 9 |
| 5 | **Brigades and divisions with a commander** | `corps: [{ name, chief, units, bold }]`. One rider per order. Attack = first line, second line 2 tiles behind, guns on the flank. `ai.js` plans by brigade too: this cures 4.10 | large | 9 |
| 6 | **Orders with a condition** | `o.when = { turn }` or `{ goal, side }` or `{ loss: .3 }`, checked at the start of each turn, no rider needed. Scripts in `battles.js` use the same format | medium | 8 |
| 7 | **Know less of the enemy** | Level of detail by distance (file 12). Smallest step: no exact numbers for enemies beyond 3 tiles, only "fresh, shaken, worn", and replace the enemy's break bar by the same words | medium | 8 |
| 8 | **Scale and day log on screen** | Line under the clock: "1 tile 250 m, 1 turn 15 min, 1 regiment = a brigade". Log: hour, who, what. List of expected columns | small | 7 |
| 9 | **Withdraw and pursue** | "Break off": nearest two brigades as rear guard, others to the road; result graded by losses. "Pursue": horse only, 3 turns, blown after | medium | 7 |
| 10 | **Army limits and prices** | Purse at 1,600 points: guns at most 25% of points, horse 30%, at least 8 foot units per 4 batteries. Spanish militia morale 3 or price 50. Measure again after 1 and 4 | small | 7 |
| 11 | **Running = not lost** | `lossOf`: a running regiment counts 25%, not 50%. Alone it lengthened only Auerstedt (12 to 14 turns) and Salamanca (6 to 7). | small | 4 |
| 12 | **Same speeds in both ways** | General column at 2 tiles per 5 min, or say "3" on the card | small | 4 |
| 13 | **Deep stacks pay** | Round shot into a tile with two: full damage to the front, half (at least 1) to the rear, not only 1 morale | small | 4 |
| 14 | **Honest test tool** | Print distinct results, vary `level` 1, .7, .4, and report the run with equal break points | small | 6 |

**Austerlitz** needs its own work: script St Hilaire and Vandamme as separate columns with targets, let the surprise last until first contact rather than until turn 2, and use the larger map of file 15.

## 6. Test: how to check the change against history
1. `node tools/battles.js 20 general` at levels 1, .7, .4. Pass: right winner in at least 80% of *distinct* games in every battle, turns inside the range, losses within 1.5 times the range, key place taken within 2 turns of history.
2. Same with equal break points. Pass: 5 of 6 (without Ikan). Today 2 of 6.
3. Foolish tactics, 160 games each, both ways of command. Pass: only guns, only horse, militia, squares, columns and standing still under 20%; flags and no reserve under 35%; only foot 35-45%; control 45-55%.
4. Arms mix: 15% guns and 15% horse must beat 0/15, 50/15 and 15/60.
5. Laboratory: 12-pounders at 600 m must not break a fresh line in under 6 turns (30 min) [I].

To repeat: scripts are in `/tmp/claude-0/s/050480729580/scratchpad/audit16/` (`fool.js`, `mix.js`, `mil.js`, `micro.js`, `tr.js`, `abl4.js`, `lab2.js`). That folder is temporary; copy `fool.js` and `abl4.js` into `tools/` if wanted.

## 7. Not verified
- A skilled human was not tested, only fixed scripts. Real exploits may be worse.
- Only 4 nations and 4 maps for the tactics; no Prussian, Spanish, Polish or Ottoman armies except for militia. Britain could not field an all-gun or all-horse army (under 1,100 points).
- Rain, fog, night, skills and two human players: not tested.
- Patches were tested mostly alone or in the sets shown. I did not find a set that gets all seven battles right and long enough.
- With the plan kept, most battles give a single game, so "10 of 10" there proves little.
- Screens were read in the code, not seen in a browser.
- "Should be" columns and the pass marks are my judgement as a sceptic, not sourced facts.

## 8. Sources
- `sim.js`, `ai.js`, `history.js`, `battles.js`, `main.js`, `desk.js`, `tools/battles.js`, commit 5618b50 (read directly).
- `docs/battles.md`: scales, historical ranges, and its own note that losses are too high.
- `docs/research/09`, `10`, `12`, `14`, `15`: proposed tables and their web sources. I used no web pages.
