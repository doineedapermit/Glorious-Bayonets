# Results: a fresh measurement, no rule changed

Engine 398a067fcf (commit fedcb06), all parts real, no stand-in. Measured on a frozen copy by somebody who had not built or repaired it. No rule, value or battle file was touched.

**In short: playable and steady, but not yet a replica.**
- With the historical orders the winner of history comes out in 147 of 216 games (68 %), in most games of 12 of the 18 battles.
- When the computer general goes on from those orders it falls to 129 of 216 (60 %), 10 of 18 battles. **He makes it worse, not better.**
- Salamanca, Marengo, Auerstedt and Borodino are wrong. So is Trebbia if its record is read strictly, and the Katzbach is hardly ever won.
- A right winner is often not the right battle: of all other recorded figures (losses, hours, key moments) 47 % are met with the historical orders, 40 % when led.
- 4 of 14 ruinous ideas still do not lose against a sound plan, 5 of 14 against the computer general.

## How far this is a blind test: no longer fully

Values were first fitted on Austerlitz, Salamanca and Borodino. The other 15 battles were held back, and their first run (RESULTS-suvorov, RESULTS-napoleon, RESULTS-late) was blind.
**The faults seen in those 15 then guided the repairs, and all 18 were looked at again while rules were changed. They are no longer a fully blind test.**
Their gain since then may in part be fitting. No value is set per battle or nation. A new blind test needs battles nobody here has played.

| the 15 once held back, games with the right winner | first, blind run | now |
|---|---|---|
| historical orders (12 games each) | 98 of 180 (54 %) | 131 of 180 (73 %) |
| led | 94 of 178 (53 %) | 114 of 180 (63 %) |

Better with the orders: Waterloo 0 to 11 of 12, Wagram 0 to 12, Novi 0 to 10, Friedland 2 to 12, Rymnik 7 to 12. **Worse: Marengo 11 to 2, Trebbia 12 to 0, Eylau 11 to 8.**

## 1. Battle by battle

- `plan` = the historical orders and nobody who thinks afterwards: 12 seeds each, 216 games, **216 distinct**.
- `led` = the same orders, then the computer general goes on: 12 seeds each, 216 games, **216 distinct**.
- `alone` = both sides the computer general, no historical orders: **8 seeds** each, not 12, for lack of time. 144 games, **144 distinct**. Here history need not repeat itself; it shows whether the generals fight sensibly.

Figures = games with the winner of history. With 12 games, 12 of 12 means a true share of 76-100 %, 6 of 12 means 25-75 %, 0 of 12 means 0-24 % (95 %). No game crashed.

| battle | history | plan | led | alone (8) | right or wrong |
|---|---|---|---|---|---|
| Austerlitz * | French | 11, 1 undecided | 12 | 7 | **Right winner.** The heights fall a few minutes early; far too few allied prisoners and guns, five times too many French prisoners |
| Salamanca * | allies | **0**, 12 undecided | **3**, French 4 | 4 | **Wrong.** Pakenham arrives on time, then the blow sticks; the French never break with the orders |
| Borodino * | undecided at dark | 5, Russians 7 | **0**, French 7, Russians 5 | 3 | **Wrong.** With the orders the French mostly go off in the night; led, one army breaks in the afternoon every time. Russian loss a third too low |
| Kagul | Russians | 12 | 11 | 7 | **Right**, and at the right hours; Russian loss half as much again as the top of the record |
| Rymnik | allies | 12 | 11 | 8, **without a fight** | **Right winner, wrong way.** The works fall in 2 of 12, the wood never; the Ottomans dissolve before |
| Pyramids | French | 12 | 12 | 8 | **Right**, but the French lose over three times the highest figure |
| Trebbia, 3rd day | undecided at dusk | **0**, allies 12 | **1**, allies 9, French 2 | 0 | **Wrong if read strictly.** See below |
| Novi | allies | 10, 2 undecided | **1**, French 10 | 6 | Orders: **right winner**, but the town falls 2 to 4 hours early. Led: **wrong** |
| Marengo | French | **2**, Austrians 10 | **0** | 0 | **Wrong.** In the lost games the French mostly break before 15:00, hours before Desaix's attack at about 17:00 |
| Jena | French | 12 | 12 | 8 | **Right winner, too easy.** Over about 13:07, history 16:00-18:00; Prussian loss half, prisoners a quarter |
| Auerstedt | French | **3**, Prussians 9 | **0** | 0, **no fight** | **Wrong.** Hassenhausen is lost before 07:00 every time, in history never |
| Eylau | undecided | 8, Russians 4 | **1**, Russians 9 | 2 | Orders: **about right**, but Lestocq's counter-stroke never happens. Led: **wrong** |
| Friedland | French | 12 | 12 | 8 | **Right**, one of the best; the town falls about an hour late |
| Bailen | Spanish | 12 | 12 | 8 | **Right**, the best of all (82 % of the other figures met); led it ends an hour too early |
| Aspern, 2nd day | Austrians | 12 | 12 | 8 | **Right name, wrong battle.** The French break about noon; in history they stood until night |
| Wagram, 2nd day | French | 12 | 11 | 8 | **Right winner.** Aderklaa hours late, Wagram never taken with the orders, 139 Austrian guns lost instead of 9-20 |
| Katzbach | Prussians and Russians | **1**, 11 undecided | 6, 6 undecided | 0 | **Wrong** with the orders, half right when led. The French lose about what they did, yet do not count as beaten |
| Waterloo | allies | 11, 1 undecided | 12 | 5 | **Right winner, half the battle.** Plancenoit is never entered with the orders (led 7 of 12, mostly late), Hougoumont always falls, in history never |
| **together** | | **147 of 216** | **129 of 216** | **90 of 144** | 8 of the 90 are victories without a fight |

\* used for fitting.

**Trebbia.** The battle file, written before the first test, says an allied victory is acceptable too: the French went in the night without cartridges. Read that way it is right in 12 of 12 (plan) and 10 of 12 (led). The totals use the strict reading.

**Generals who do not fight.** With both computer generals alone, nobody fires a shot at Rymnik or Auerstedt: 8 of 8 games each, no man lost.
Both wait all day 5 km apart. At Rymnik the allies are then given the victory because the other army "left the field". That is a fault in the rules of victory as well as in the generals.

## 2. Losses: game beside history

Historical orders, 12 games, median; the record in brackets, `-` = no usable figure. kw = killed and wounded.

| battle | winner of history: kw | his prisoners | the other side: kw | its prisoners | its guns lost |
|---|---|---|---|---|---|
| Austerlitz | 9,431 (6,000-8,528) | 3,473 (573-760) | 11,389 (7,300-15,000) | 7,863 (12,000-19,600) | 89 (176-197) |
| Salamanca | 6,329 (4,602-4,964) | 1,517 (160-256) | 4,555 (7,761-12,560) | 1,243 (6,000-7,137) | 18 (11-20) |
| Borodino (French first) | 30,143 (28,000-40,000) | 3,619 (-) | 27,420 (39,300-53,000) | 2,544 (700-1,000) | 102 (13-21) |
| Kagul | 1,980 (650-1,300) | 170 (0-20) | 11,844 (3,000-20,000) | 3,167 (-) | 109 (130-140) |
| Rymnik | 1,709 (400-1,300) | 472 (0-50) | 11,028 (5,000-20,000) | 3,186 (0-500) | 0 (33-80) |
| Pyramids | 1,375 (100-400) | 149 (-) | 3,048 (700-5,000) | 611 (-) | 20 (37-50) |
| Trebbia (allies first) | 2,040 (1,800-3,600) | 1,222 (0-500) | 2,878 (3,000-7,000) | 1,745 (300-2,000) | 7 (1-7) |
| Novi | 5,917 (6,000-7,700) | 2,444 (1,000-1,500) | 4,339 (5,000-7,500) | 2,330 (1,100-4,600) | 18 (18-39) |
| Marengo | 5,330 (2,100-7,100) | 1,267 (500-3,000) | 3,879 (6,481) | 503 (2,921-8,000) | 0 (13-40) |
| Jena | 6,058 (5,000-7,500) | 901 (0-300) | 6,138 (10,000-12,000) | 2,405 (10,000-15,000) | 50 (55-126) |
| Auerstedt | 6,444 (7,052-7,270) | 1,483 (-) | 6,504 (8,000-15,000) | 731 (3,000) | 4 (57-115) |
| Eylau (French first) | 20,712 (18,000-28,500) | 2,095 (900-2,000) | 13,949 (18,000-26,900) | 1,461 (-) | 62 (0-45) |
| Friedland | 8,634 (7,000-11,671) | 977 (400-433) | 9,372 (8,000-20,000) | 3,601 (0-5,000) | 77 (5-80) |
| Bailen | 820 (900-1,000) | 17 (0-1,500) | 1,572 (1,200-2,600) | 213 (-) | 0 (-) |
| Aspern | 13,185 (10,000-16,000) | 3,063 (-) | 14,238 (10,000-20,000) | 2,308 (0-2,300) | 82 (0-10) |
| Wagram | 25,882 (10,000-22,000) | 5,414 (0-7,000) | 20,669 (13,000-20,000) | 7,179 (7,000-8,000) | 139 (9-20) |
| Katzbach | 2,149 (1,000-3,500) | 959 (-) | 4,462 (-) | 3,203 (1,200-4,983) | 26 (30-50) |
| Waterloo | 13,592 (17,300-20,700) | 2,775 (2,361-4,700) | 16,898 (18,600-27,000) | 2,413 (7,000-10,000) | 87 (150-250) |

What repeats: **the winner pays too much in prisoners, and the beaten army is not ruined.** After Austerlitz, Salamanca, Jena, Auerstedt and Waterloo the loser gives up a fifth to two thirds of the prisoners he really lost.
Killed and wounded are nearer the record, but the beaten side often loses a fifth to two fifths too few.

## 3. Foolish ideas (`fool.js`)

Armies of equal strength, sides swapped for each seed, plain and rolling ground in turn. Each idea must **lose** 75 %.
Sound plan: 40 games a row, all 40 distinct. Computer general: 24 a row, all 24 distinct within the row (some control rows are the same games under two names).

| idea | wins / loses against a sound plan | wins / loses against the computer general |
|---|---|---|
| 128 guns alone; 64 guns alone; 128 guns driven to 450 m | 0 % / 100 % ok | 0 % / 100 % ok |
| marching off; only horse | 0 % / 100 % ok | 0 % / 100 % ok |
| all foot in squares all day | 0 % / 98 % ok | 8 % / 92 % ok |
| no reserve | 0 % / 100 % ok | 21 % / 79 % ok |
| guns alone 500 m ahead | 23 % / 78 % ok, barely | 21 % / 79 % ok, barely |
| frontal columns without fire | 0 % / 100 % ok | 58 % / **42 % FAIL** |
| militia mass, half as many men again | 0 % / 100 % ok | 50 % / **50 % FAIL** |
| three hours' cannonade, then the attack | 63 % / **38 % FAIL** | 17 % / 83 % ok |
| march across the enemy front at 450 m | 80 % / **20 % FAIL** | 38 % / **58 % FAIL** |
| no orders at all | 58 % / **18 % FAIL** | 54 % / **42 % FAIL** |
| no orders, against a blow at one wing | 55 % / **18 % FAIL** | the same games as the row above |

For comparison, the same army led soundly:

| | wins / loses against a sound plan | against the computer general |
|---|---|---|
| sound attack | 45 % / 55 % | 50 % / 50 % |
| told to hold | 48 % / 53 % | **17 % / 83 %** |

- **Marching across the front does better than a sound attack** (loses 20 % against 55 %), and an army without orders does better than one told to hold, against either enemy. Both are upside down.
  (The last report found the opposite for hold on a wider bench, 120 games each, which is not in the repository; I could not repeat it.)
- **Told to hold is nearly a losing order against the computer general.** So the "ok" of squares and of guns alone against him proves little.
- **Many guns and few foot are too strong.** These rows have no target in the sources. Held against a sound attack: 96 guns with 4 battalions win 40 of 40, 64 guns with 8 battalions 38 of 40. Against the computer general 67 % and 58 %.
- **Half as many troops again decides everything** (`odds=1.5`, 20 games a row, 20 distinct): the stronger side wins 20 of 20 with a sound attack, but also without a reserve, with guns alone in front and after the long cannonade; 17 of 20 marching across the front. Only columns (15 of 20), militia (8 of 20) and horse alone (0 of 20) pay for it. Numbers forgive too much.

## 4. Decisions matched (`decide.js`)

Does the computer general choose what the man chose, among the options a historian wrote down?

| | tuned on, 218 cases | **set aside, 109 cases** |
|---|---|---|
| **his own profile** | 139, 64 % (57-70) | **64, 59 % (49-68)** |
| his choice among the first two | 84 % | 82 % (73-88) |
| a sound general without character | 51 % | 40 % (32-50) |
| another man's profile | 47 % | 42 % (33-52) |
| always the last option on the list | 48 % | 46 % (37-55) |
| guessing | 32 % | 32 % |

The profiles add something on cases nobody tuned on. But the coder knew the history, so this is not a fully independent test either, and a trick like "always the last option" already gets 46 %.
Too few cases to judge one man: most have 1 to 8 set aside.
At 7 moments inside real battles (Austerlitz 3, Waterloo 3, Rymnik 1) he chose the same kind of action in 6; not Kutuzov at 10:30. Seven moments prove nothing, and one of them counts "hold" at 18:30 as Napoleon clearing Plancenoit.

## 5. Rules, small trials, speed

- `check.js`: no rule broken in all 18 battles and the hand-made armies. 50 games, 50 distinct; the one left over for time, Waterloo, was played afterwards, also clean.
- `numbers.js`: 32 of 33 inside their sources. Outside: a battalion taken in flank by horse loses 0.19 of its men (wanted 0.25-0.85).
- `smoke.js`: all but one. Same seed gives the same game; replay, saving and two devices agree.
- **Speed: aim missed for real battles.** A plain field with 196 units and 10 hours takes 9.3 s, Salamanca scaled to the same 30 s, three times the aim. Work a game: 1 s (Pyramids) to 31 s (Borodino). The machine was heavily loaded, so all of these may be somewhat high.
- Favoured side: in 120 mirrored games A wins 49, B 71. That could still be chance, but only just (about 1 in 18). The last report gives 355 to 343 in 700 games, on an engine shortly before the last change; I did not repeat that.

## 6. Known faults, weightiest first

1. **The computer general spoils sound historical orders.** Novi 10 to 1, Eylau 8 to 1, Borodino 5 to 0, Auerstedt 3 to 0 right results.
2. **Two cautious generals never meet**, and one can be given the victory without a shot (Rymnik).
3. **Orders are worth too little.** No orders beat "hold"; a march across the front beats an attack.
4. **Massed guns with a thin guard** beat an equal army almost always. A player can use this.
5. **Armies break too early where they should stand** (Marengo, Auerstedt, Aspern, Jena) **and not where they should break** (Salamanca, Katzbach).
6. **Strong places are too easily lost:** Hassenhausen, Hougoumont, the town of Novi, the granary of Essling.
7. **Too many prisoners and guns from the winner, too few prisoners from the beaten.**
8. **Key moments missing:** the Prussians in Plancenoit, Lestocq at Eylau, the works of Rymnik, the plateau of Salamanca.
9. **Too slow** for big battles.

Not examined: the causes of these faults, the play page, a human playing, two real devices. The sentences above say what happens, not why.

## 7. Repeat

    node war/tools/all.js mode=plan seeds=12 seconds=240 save=plan.json full     (mode=led; mode=general seeds=8; start again until nothing is NOT PLAYED)
    node war/tools/fool.js seeds=20 seconds=400 ; node war/tools/fool.js seeds=12 seconds=300 foe=general ; node war/tools/fool.js seeds=10 seconds=300 odds=1.5
    node war/tools/decide.js ; node war/tools/decide.js aside ; node war/tools/decide.js moments
    node war/tools/check.js seconds=600 ; node war/tools/numbers.js ; node war/tools/smoke.js

The winner here is the one in each battle file (`all.js`). `real.js` also counts a French victory at Borodino as right; read that way it is 5 of 12 (plan) and 7 of 12 (led).
