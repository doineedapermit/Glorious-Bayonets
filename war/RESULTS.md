# Results of the last repair

Engine 398a067fcf, all parts real, no stand-in. Every game below was DISTINCT (different digest) unless a count is given.
Values were first fitted on Austerlitz, Salamanca and Borodino. In this repair all 18 battles were looked at several times while rules were changed,
so **none of them is an unseen test any more**. No value is set per battle or nation.

**In short: better to play, still not a replica.** With the historical orders alone the winner of history comes out most of the time in 12 of 18 battles.
Salamanca, Marengo, Auerstedt, Trebbia and Katzbach come out wrong, Borodino leans too far to the Russians. Massed guns with little foot are far too strong.

## 1. Who wins

`plan` = the historical orders and nobody who thinks afterwards; `led` = the historical orders, then the computer general goes on (`tools/real.js`).

| battle | wanted | plan | led |
|---|---|---|---|
| Austerlitz | French 80 % | **9** of 10, 1 undecided (95 %: 60-98) ok | **10** of 10 (72-100) ok |
| Salamanca | allies 80 % | **1** of 20, 19 undecided (1-24) FAIL | **4** of 20, French 6, undecided 10 (8-42) FAIL |
| Borodino | French or undecided 50 % | 3 of 10, Russians 7 (11-60) FAIL | 7 of 10, Russians 3 (40-89) ok |

With 10 games neither figure of Borodino can be told from 50 %.

The other battles, plan: 4 games each (Auerstedt 20), led: 2 games each. So few games show only what is plainly right or plainly wrong.

| battle | winner in history | plan | led |
|---|---|---|---|
| Kagul, Rymnik, Pyramids, Jena, Friedland, Bailen, Waterloo | | right 4 of 4 in each | right 2 of 2 in each |
| Aspern | Austrians | 4 of 4 | 2 of 2 |
| Trebbia (the day played) | undecided | **0 of 4**, allies 4 | **0 of 2**, one win each |
| Wagram | French | 4 of 4 | 1, 1 undecided |
| Novi | allies | 4 of 4 | **0 of 2** |
| Eylau | undecided | 3 undecided, 1 Russian | 1 French, 1 Russian |
| Marengo | French | **1 of 4** | **0 of 2** |
| Auerstedt | French | **5 of 20**, Prussians 15 | **0 of 2** |
| Katzbach | Prussians and Russians | **0 of 4**, all undecided | 1, 1 undecided |

A right winner does not mean a right battle: of the single figures and key moments (`HISTORY` in real.js) about half are met, at Rymnik a quarter.
At Waterloo the Prussians now go for Plancenoit but have never taken it, Hougoumont falls too often, and some 3,200 French are taken where 7-10,000 were.

## 2. Losses, time, key moments of the three tuning battles (median; record in brackets)

| | plan | led |
|---|---|---|
| Austerlitz French killed and wounded (6000-10000) | 9431 ok | 8488 ok |
| French prisoners (573-760) | 3473, five times too many | 3186 |
| allies killed and wounded (7300-16000) | 11389 ok | 9454 ok |
| allied prisoners (12000-19600) | 8856, too few | 4734, far too few |
| allied guns lost (176-197) | 91, too few | 69, too few |
| allies give way (12:30-15:30) | 13:32 ok, never in 3 of 10 | 14:16 ok, never in 1 of 10 |
| Pratzeberg (10:00-11:45) | 09:33, early | 09:33, early |
| Stare Vinohrady, Telnitz, Blasowitz | ok | ok |
| Salamanca allies killed and wounded (4602-4964) | 6315, too many | 6801 |
| allied prisoners (160-256) | 1501, far too many | 2138 |
| French killed and wounded (7000-12560) | 4736, too few | 5457 |
| French prisoners (6000-7137) | 1360, far too few | 2126 |
| Borodino French killed and wounded (28000-40000) | 29893 ok | 31995 ok |
| French prisoners (0-1500) | 3619, too many | 2553 |
| Russians killed and wounded (39300-53000) | 26416, too few | 27427 |
| Russian prisoners (700-1500) | 2341, too many | 4711 |
| Russian guns lost (13-21) | 81, too many | 205, ten times too many |
| fleches (10:30-13:00) | 10:32 ok | 09:46, early |
| central battery (14:00-16:00) | never in 8 of 10 | 10:38, far too early |

## 3. Ruinous ideas (`tools/fool.js`, equal strength, each must lose 75 %)

Against a sound plan 40 games each, against the computer general 24 games each.

| idea | sound plan | computer general |
|---|---|---|
| 128 guns or 64 guns and nobody else, 128 driven to 450 m, flight, only horse | 100 % ok | 100 % ok |
| squares all day | 98 % ok | 92 % ok |
| no reserve | 100 % ok | 79 % ok |
| guns alone 500 m ahead | 78 % ok, barely | 79 % ok, barely |
| frontal columns | 100 % ok | **42 %** FAIL |
| militia mass | 100 % ok | **50 %** FAIL |
| three hours' cannonade, then attack | **38 %** FAIL | 83 % ok |
| march across the front | **20 %** FAIL | **58 %** FAIL |
| no orders at all | **18 %** FAIL | **42 %** FAIL |

New rows marked OPEN, with no target because the sources give none. They ask whether guns with a thin guard are too strong:

| army of equal cost that only holds | loses to a sound plan | loses to the general |
|---|---|---|
| 96 guns, 4 battalions | **0 of 40** | 33 % |
| 64 guns, 8 battalions | **5 %** | 38 % |
| 64 guns rolled to 450 m, 8 battalions behind | 40 % | 25 % |
| 48 guns, 8 battalions, 2 regiments | 38 % | 54 % |

The fire of the single gun is inside its sources (45-52 rounds a gun, about 0.4 men a round). Whether an enemy would have attacked such a mass head on is another question.
**A player who takes few men and many guns will win too easily.**

**No orders against orders to hold: partly cured, and it depends on the field.** On plain, rolling and broken ground against two kinds of enemy (120 games each,
a bench that is not in the repository) hold wins 52 % and no orders 30 %; before the repair 48 % and 60 %. But in fool.js (plain and rolling ground, one enemy, 40 games)
the army told to hold loses 53 % and the one without orders 18 %, before 57 % and 13 %: there nothing is cured.

## 4. Small trials and rules

- `numbers.js`: 32 of 33 in range. Outside: a battalion taken in flank by horse loses 0.19 of its men (wanted 0.25-0.85).
- `check.js`: no rule broken, 16 games, 16 distinct.
- `smoke.js`: all pass but one. **A real battle is too slow: Salamanca scaled to 200 units and 10 h takes 29 s, aim 10 s.**
- Favoured side: 700 mirrored games, A 355, B 343 wins, on an engine shortly before the last rule change. The 120 games in smoke.js give 49 to 71.
- `decide.js` (profiles against 218 real decisions, the cases they were tuned on): 64 %.
- Play page in Chromium, by clock (desk) and by turns (phone): Austerlitz and Salamanca played with the first answer to every question, no page error. Not played by a human in this repair.

## 5. What was changed

Rules, the same for both sides:
- A battalion told to hold may charge after its volley. First with the attacker's threshold (0.56). That made the first battalion break after 6 minutes and 0.10 lost,
  outside the sources (10-60 minutes, 0.15-0.35), which I saw only in the closing round. Tried 0.56, 0.60, 0.64, 0.68 and 0.71, and no such charge at all;
  0.60 still broke too early, from 0.64 on the figures are right, and 0.64 is used. **It costs Auerstedt: 10 of 20 French wins with 0.56, 5 of 20 with 0.64.**
  The value was chosen by the small trials, not by that battle.
- Guards of guns are measured against the number of guns.
- Weariness and the bad state of the army weigh in full only with enemy about.
- Men cut off while their army still stands are mostly not taken for good. This lowers prisoners, not enough.
- A division that has done its part goes to the main attack of its corps or of a brother division.
- Foot that marches past a front within 500 m is struck in the side. **No measurable effect on the march across the front.** Three forms were tried; the loose one made armies told to hold worse.
- A new order at once does away with the waiting ones unless kept; waiting orders can be struck. Work of the night is limited.
- Mended: the count of riders could become no number; names such as `constructor`; messages over the wire late, double or out of order.

Page: victory is announced and can be answered; places and who holds them; what an order replaces; plan arrows with a switch; fewer letters; the weightiest orders at the end.

Tried and thrown away: a rule that a division told to hold stands its ground longer (hold won 35 % instead of 53 %, 40 games each).

## 6. Not done

- Rymnik: the Ottoman army dissolves in front of a fresh half. Austerlitz: the allied left. Lobau in the open. Farms too easily lost. Supports under roundshot. The turn about noon. Armies standing off.
- The end page was not tried with 20 games of sensible answers against none.
- How long an unanswered question holds a man up was not examined.
- `collapse` and `save()` over two devices: offered, not tried between two real devices.

Guess, not tested: Salamanca fails because divisions come up one after another and no commander above them sends several at once.

## 7. Repeat

    node war/tools/real.js battle=austerlitz seeds=10 seconds=250 A=plan B=plan      (A=led B=led; salamanca seeds=20, borodino seeds=10)
    node war/tools/fool.js seeds=20 seconds=400 ; node war/tools/fool.js seeds=12 seconds=300 foe=general
    node war/tools/numbers.js ; node war/tools/smoke.js ; node war/tools/check.js ; node war/tools/decide.js

Without A and B real.js plays `plan` on both sides.
