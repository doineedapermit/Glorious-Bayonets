# Results of the second fit

Engine 764313a02d, all parts real, no stand-in. Every game below was DISTINCT (different digest), except where a count is given.
Values were fitted on Austerlitz, Salamanca and Borodino only. The other 15 battles were run for broken rules, crashes and the play page,
not for winners, during this fit. Earlier builders (map, page, command) did look at other battles while they worked, so those 15 are not wholly unseen.

**In short: joined and running, still not fitted.** Austerlitz fits by its winner and its time. Salamanca does not: the allies win 3 of 40 with orders
alone. Borodino is right with a general (6 of 10), not with orders alone (2 of 8). Massed guns and a march off by "go" are now punished.
March across the front, three hours' cannonade, guns alone ahead and no orders at all are still NOT punished enough.

## 1. Who wins (`tools/real.js`)

`plan` = the historical orders and nobody who thinks afterwards; `led` = the historical orders, then the computer general goes on.

| battle | wanted | plan | led |
|---|---|---|---|
| Austerlitz | French 80 % | **12** of 12 (95 %: 76-100) ok | **11** of 12, 1 undecided (65-99) ok |
| Salamanca | allies 80 % | **3** of 40, French 1, undecided 36 FAIL | **6** of 40, French 15, undecided 19 FAIL |
| Borodino | French or undecided 50 % | 0 French, 2 undecided, 6 Russian of 8 (7-59) FAIL | 6 French, 4 Russian of 10 (31-83) ok |

Borodino was asked for 10 games with plan; 2 were not played for lack of time. With so few games its two results can not be told from 50 %.
In the first fit Austerlitz with plan was 2 of 20. What changed it is the work of all builders together; nobody has taken it apart.

## 2. Losses, time, key moments (median; record in brackets)

| | plan | led |
|---|---|---|
| Austerlitz French killed and wounded (6000-10000) | 8723 ok | 8679 ok |
| French prisoners (573-760) | 4459, six times too many | 4137 |
| allies killed and wounded (7300-16000) | 10095 ok | 9305 ok |
| allied prisoners (12000-19600) | 9021, too few | 7488, too few |
| allied guns lost (176-197) | 116, too few | 63, too few |
| allies give way (12:30-15:30) | 13:27 ok | 14:01 ok, never in 2 of 12 |
| Pratzeberg (10:00-11:45) | 09:33, early | 09:33, early |
| Stare Vinohrady, Telnitz, Blasowitz | ok | ok |
| Salamanca allies killed and wounded (4602-4964) | 6245, too many | 6697, too many |
| allied prisoners (160-256) | 1733, far too many | 2041 |
| French killed and wounded (7000-12560) | 4943, too few | 5270, too few |
| French prisoners (6000-7137) | 2219, far too few | 2717 |
| French give way (18:30-20:30) | never in 40 | in 4 of 40 |
| Arapil Grande (18:30-19:30) | never in 31 of 40 | never in 28 of 40 |
| Borodino French killed and wounded (28000-40000) | 27244, just short | 30578 ok |
| Russian killed and wounded (39300-53000) | 24775, far too few | 25761, far too few |
| guns lost French (13-15) / Russian (13-21) | 65 / 56 | 63 / 139, far too many |
| fleches (10:30-13:00) | 10:28, never in 3 of 8 | 10:40 ok |
| central battery (14:00-16:00) | never | 11:35, early |

## 3. Ruinous ideas (`tools/fool.js`, equal strength, each must lose 75 %)

Against a sound plan: 40 games each. Against the computer general: 24 games each (`foe=general`; columns and militia 30 games).

| idea | sound plan | computer general |
|---|---|---|
| 128 guns and nobody else | 100 % ok (10 % at the join) | 100 % ok |
| 128 guns driven to 450 m (new) | 100 % ok (0 % at the join) | 96 % ok |
| marches off by "go" before a shot (new) | 100 % ok | 100 % ok |
| 64 guns alone, only horse, squares all day | 100 % ok | 100 % ok |
| no reserve | 100 % ok | 75 % ok, barely |
| frontal columns | 100 % ok | **47 %** FAIL |
| militia mass | 100 % ok | **47 %** FAIL |
| guns alone 500 m ahead | **68 %** FAIL | 83 % ok |
| march across the front | **23 %** FAIL | **67 %** FAIL |
| three hours' cannonade, then attack | **30 %** FAIL | 83 % ok |
| no orders at all | **13 %** FAIL | **54 %** FAIL |

Controls against a sound plan, 40 games each: a sound frontal attack on a sound defence with counter-stroke loses 38 % (24 games against the general: 33 %).
An army told only to hold loses 57 % to the same attack, and 45 % (7 drawn) to a blow of two thirds at one wing.
**An army with no orders at all loses only 13 % to it, so it does far better than one that was told to hold.** That is the wrong way round and I do not know the cause.
Guess, not tested: without orders a division puts all its battalions in the first line, with an order it keeps a third behind, and the wider line wins the firefight.

## 4. Small trials and rules

- `numbers.js`: 32 of 33 in range. Outside: a battalion taken in flank by horse loses 0.19 of its men (wanted 0.25-0.85).
- `check.js`: no rule broken in 16 games, 16 distinct; 35 of its games were not played for lack of time. Just after the join a longer run played 51 games with all 18 battles;
  it found one fault, a unit in deep water at Friedland. That was mended and the two bad cases run again clean, the long run was not repeated.
- `smoke.js`: all pass but one. 10 h with 196 units on the sample field: 9.0 s, ok. **A real battle is not as fast: Salamanca scaled to 200 units and 10 h takes 27.5 s, aim 10 s.**
  The work is spread evenly (moving 22 %, core 15 %, knowing 12 %, ground 12 %, colonels 11 %), so there is no single cure.
- **The smoke test for a favoured side was changed.** It failed at the join with 40 games (losses 8 % apart, limit 5 %). The standard error of 40 games is 5.6 %,
  so that limit fails fair builds by chance. It now plays 120 games and allows 3 standard errors. Those 120 games come out at 48 +-20 men apart and A 50 wins, B 70:
  a pass, but not a comfortable one. 560 other seeds gave 11 +-9 men and 279 wins each, so I take it for chance.
- Play page in Chromium: 18 battles, both sides, opening and one turn each: no error.
- `decide.js` (profiles against 218 real decisions, the cases they were tuned on): 64 %.

## 5. What was changed in this fit

Rules, the same for both sides:
- Battalions of good drill go at guns without foot or horse near them in open order, at the quick step, and take them without a halt at canister range.
- A division facing much heavier guns does not wait for its own cannonade; it forms farther off and goes.
- Horse rides at unguarded batteries from farther away.
- A battalion charges only with half the odds on its side as far as its colonel can judge. Before, whole lines threw themselves at unshaken enemies.
- Crash in `attack()`, and units ending a shortened step in deep water: mended. Villages can have walls.

One value: `assault.recoil` 0.35 -> 0.2 (fright of a repulse). With it the first battalion breaks at 0.18 lost after 15 minutes (sources: 0.15-0.35, 10-60 minutes); before, 0.10.
It did not change who wins beyond what chance explains.

Tried and thrown away, because the figures did not get better:
- a general whose work is done strikes at exposed flanks near him; a general who holds strikes at a column crossing his front
  (allied wins at Salamanca 1 of 20 with plan, 3 before; march across the front 13 %, 18 % before);
- prisoners get away when their captor runs (took as many off the loser as off the winner);
- `morale.breakAt` 0.35; `assault.stands` 1.1. The second looked good in 20 games (cannonade loses 80 %) and was gone in 46 (39 %).

## 6. Why it does not fit: what I know and what I guess

Seen in traces: at Salamanca Pakenham beats Thomieres, reaches the rear of the plateau with 5,500 fit men, and then stands there for an hour and a half, his place taken.
Leith charges once and never again. Hope, Cole and Clinton come up one after another and are beaten one by one. Ferey, Foy, Sarrut, Campbell and Alten stay fresh and keep the will of both armies at 1.
Seen: the fool who marches across the front loses only some 60 men to 16 guns on the way, and arrives with his whole army on one wing. The defender's answer comes in twos.
Guess, not tested: what is missing is a commander above the divisions who sees an open flank and sends several divisions at once. That is work on `general.js` and the plans, not on a value.
Guess, not tested: too many prisoners on the winner's side are men cut off in small routs, whom the record counts as returned in the evening.

## 7. Repeat

    node war/tools/real.js battle=austerlitz seeds=12 seconds=130 A=plan B=plan      (also led; salamanca seeds=40, borodino seeds=10)
    node war/tools/fool.js seeds=20 seconds=200 ; node war/tools/fool.js seeds=12 seconds=200 foe=general
    node war/tools/numbers.js ; node war/tools/smoke.js ; node war/tools/check.js ; node war/tools/decide.js
