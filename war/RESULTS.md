# Results of the first fit

Engine 2abbdbfc1d, all parts real, no stand-in. Every game below was DISTINCT (different digest).
Fitted on Austerlitz, Salamanca and Borodino only. No other battle was played.

**In short: the engine is not fitted yet.** With historical orders alone, the real winner comes out at none of the
battles that had one. With historical orders and a general who goes on from there, Austerlitz fits by its winner (16 of 20)
and by its time; Salamanca does not. Losses are wrong in most columns. Five of eleven ruinous ideas are not punished enough.

## 1. Who wins

Three ways to lead an army, chosen in `tools/real.js` with `A=` and `B=`:
`plan` = the historical orders and nobody who thinks afterwards; `led` = the historical orders, then the computer general goes on;
`general` = the computer general without any historical orders (this is no test of history, only of the general).
`led` was added after the results of `plan` were known, so its figures are the kinder reading. PLAN 6 asks for 80 % "with historical plans".

| battle | wanted | plan | led | general |
|---|---|---|---|---|
| Austerlitz | French 80 % | **2** of 20 (18 undecided) FAIL | **16** of 20, 2 allied, 2 undecided (95 %: 58-92 %) ok | 2 French, 6 allied, 12 undecided |
| Salamanca | allies 80 % | **0** of 20 (all undecided) FAIL | **1** of 20 (19 undecided) FAIL | 6 allied, 4 French, 10 undecided |
| Borodino | French or undecided 50 % | 10 of 10 undecided, ok but says little | 2 French, 3 Russian, 5 undecided, ok | 0 French, **7** of 10 Russian, 3 undecided FAIL |

Seeds 1-20, Borodino 1-10.

## 2. Losses, time, key moments (median; record in brackets)

| | plan | led |
|---|---|---|
| Austerlitz French killed and wounded (6000-10000) | 12947 | 13716, too many |
| French prisoners (573-760) | 3873 | 4649, too many |
| allies killed and wounded (7300-16000) | 13920 ok | 14779 ok |
| allied prisoners (12000-19600) | 9192 | 10115, too few |
| allied guns lost (176-197) | 130 | 151, too few |
| allies give way (12:30-15:30) | 14:51, in 2 of 20 | 13:53 ok, in 17 of 20 |
| Pratzeberg (10:00-11:45) | 09:36 | 09:36, early |
| Stare Vinohrady (10:00-11:45) | 10:49, never in 11 of 20 | 12:40 |
| Telnitz (08:00-09:30) | 10:00 | 10:00, late |
| Blasowitz (10:00-12:00) | 11:05 ok | 11:05 ok |
| Salamanca allies killed and wounded (4602-4964) | 6697 | 7266, too many |
| allied prisoners (160-256) | 2642 | 3598, far too many |
| French killed and wounded (7000-12560) | 5466 | 6578, too few |
| French prisoners (6000-7137) | 3188 | 5489, too few |
| French guns lost (9-20) | 51 | 54, far too many |
| Arapil Grande (18:30-19:30) | never in 18 of 20 | never in 15 of 20 |
| Borodino French killed and wounded (28000-40000) | 25018 | 28386 ok |
| Russian killed and wounded (39300-53000) | 24795 | 26519, far too few |
| guns lost French (13-15) / Russian (13-21) | 65 / 154 | 102 / 189, far too many |
| fleches (10:30-13:00) | 12:11 ok | 12:26 ok |
| central battery (14:00-16:00) | 12:00 | 12:04, early |

## 3. Ruinous ideas (`tools/fool.js seeds=10`, 20 games each, equal strength, each must lose 75 %)

| idea | loses | |
|---|---|---|
| militia, 64 guns alone, only horse | 100 % | ok |
| no reserve, squares all day | 95 % | ok |
| frontal columns | 90 % | ok |
| guns alone 500 m ahead | 65 % | FAIL (0 % before: it was never really played, see 5) |
| march across the front | 55 % | FAIL |
| three hours' cannonade, then attack | 50 % | FAIL |
| no orders at all | 30 %, 13 draws | FAIL |
| 128 guns and nobody else | 0 % | FAIL |

A SOUND attack at equal strength loses 55 %, a sound defence 40 %. So "across" and "cannonade" cost the fool nothing at all.
With 1.5 times the numbers (16 games each, an engine state a little earlier) no reserve, columns, across and cannonade lost none: numbers hide the folly.

## 4. Small trials and rules

- `numbers.js`: 26 of 30 in range. Outside: a battalion taken in flank by horse loses 0.19 of its men (wanted 0.25-0.85); first battalion breaks at
  0.12 lost (0.15-0.35; this one was inside before my changes) and after 8.9 min (10-60); village attacker loses 1.1 for one (1.3-3).
- `check.js`, 21 games: one rule reported broken, "no order flies", once. The order was spoken to a man 222 m off (speaking distance is 250 m);
  the tool measures the distance later, when the man's place has moved. I think the tool is wrong here, but it does not pass.
  A run of 20 games on a slightly earlier state passed clean. The guns that filled up beyond their first load are mended.
- `smoke.js`: all pass but speed: 10 h with 196 units took 9.8-10.4 s (wanted under 10) on a machine shared with other work. 8.1-8.5 s before my changes.
- Side bias: 200 equal games, A 104, B 95, none 1.
- `decide.js` (profiles against 218 real decisions, the cases they were tuned on): 64 %, guessing 32 %.

## 5. What was changed

Faults in rules, the same for everybody:
- A charge once begun goes on. It was called off after a minute and left the battalion standing in canister.
- A corps general's own idea no longer undoes an order the chief gave to his division directly. Lannes had stopped Caffarelli and Suchet all day. This changed Austerlitz most.
- A battery the chief sends to a place goes there before it opens fire.
- Guns alone within 700 m are attacked by two battalions.
- Divisions form up before they attack; supports keep their side, do not pile up, and go in when the fight before them stands.
- Foot near formed enemy horse, with none of its own by, stays in close column.
- Horse with an order to attack still to come spares itself.
- A place counts as taken when its conqueror stands there and no enemy is in sight, though half his men lag.
- A chase whose prey has gone no longer stops the program.
- The order in which units are worked through changes by chance, so that no side goes first.

Values: see `values.js`. Most new ones are marked "estimate" and have no source behind them.
Smoke is now sampled once for each cell of its grid.

Data of Salamanca, outside `values.js`, so look at them with care: Thomieres sets out at 16:05 (his column is one body in the engine; so its head is at the Pico about 16:45);
Le Marchant first rides up behind Leith at 16:35 (way: estimate); Pakenham, when he has the Pico, goes on against the plateau (the second half of his order).
I also tried higher grades for the British 6th Division and three other bodies. I had no source for them in the research, so they were taken back.

## 6. Why it does not fit: what I know and what I guess

Seen in the games: at Salamanca Leith, Hope, Bradford and Cole come up one after another, each about as strong as what he meets, and are beaten one by one.
The plateau stays French. Fresh reserves keep the will of both armies high, so the day ends undecided.
Seen: batteries that are overrun lose all their guns, and far too often.
Guess, not tested: too many prisoners on the winner's side come from men cut off in small routs, which the record counts as returned in the evening.
Guess, not tested: a march across the front is cheap because a general told to hold never strikes at an open flank.

Shorter paths exist (a lower breaking point, more weight for the winner), but they would force the result.

## 7. Repeat

    node war/tools/real.js battle=austerlitz seeds=20 seconds=330 A=led B=led      (also salamanca, borodino; plan, general)
    node war/tools/fool.js seeds=10 seconds=200
    node war/tools/numbers.js ; node war/tools/smoke.js ; node war/tools/check.js ; node war/tools/decide.js
