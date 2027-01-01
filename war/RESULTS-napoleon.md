# Five battles nobody fitted: Marengo, Auerstedt, Jena, Eylau, Friedland

These battles were built from `docs/research/battles` and played with the engine as it stood (rules and `values.js` of commit 1e45d04, untouched). Nothing was changed afterwards to get a better result. Two ways, 12 games each (seeds 1-12), 120 games, all 120 different:

- **plan**: both sides follow only their historical orders; nobody thinks afterwards.
- **led**: the same orders, and the computer general of each side goes on from there.

| battle | history | plan | led |
|---|---|---|---|
| Marengo | France | France 11, Austria 1 | **Austria 12** |
| Auerstedt | France | **Prussia 6, undecided 6** | **Prussia 11, undecided 1** |
| Jena | France | France 9, undecided 3 | France 10, undecided 2 |
| Eylau | undecided | undecided 11, Russia 1 | **Russia 12** |
| Friedland | France | France 2, **undecided 10** | France 6, **undecided 6** |
| right result | | 33 of 60 | 16 of 60 |

Eylau's 11 are worth less than they look: with `plan` the engine ends undecided easily, also where it should not (Friedland).

## What holds and what does not

- **Marengo, plan**: the course is close to history. The French keep Marengo until the afternoon, go back to San Giuliano, and the Austrian army breaks after Desaix's attack at about six. Marengo falls about an hour late in half the games. The end comes about 90 minutes early. With the computer generals the Austrians win every time, in most games before Desaix is there (middle 15:47).
- **Auerstedt**: wrong in every game. Davout's corps cannot hold Hassenhausen: it is lost about 11:08 (plan) or 08:18 (led), in history never. Gudin's battalions run after losing 20 to 30 in a hundred; in history his division lost 41 in a hundred and stood. In seed 1 six of his eight battalions were in flight at 11:15. The Eckartsberg is never taken. The record itself says a Prussian win must be possible in some games (3-6 of 10, if the reserve is used), not in most.
- **Jena**: right winner, wrong price. In `plan` the French lose 11,200 killed and wounded instead of 5,000-7,500, and 4,100 prisoners instead of almost none. Rüchel was ordered forward at 14:05 as in history; in the three games looked at he was first in the fight at 15:26, 15:44 and 16:45, when history had him beaten by 15:00. Kapellendorf is not reached. In `led` French killed and wounded are about right.
- **Eylau, plan**: French losses, Davout's, Augereau's and the hour of Serpallen are right. Davout's wing then sticks: Klein Sausgarten falls about 90 minutes late, Auklappen never, so Lestocq has nobody to strike and loses 2 in a hundred instead of 11-24. The Russians lose 13,500 instead of 18,000 or more, but 130 guns instead of 45 at most. In `led` Augereau is destroyed (78 in a hundred), the cemetery falls and the French army breaks.
- **Friedland**: killed and wounded of both sides are right. Ney is slow: Sortlack falls about 50 minutes late, Friedland falls after 20:50 or not at all, so the trap does not shut before dark. Dupont loses twice what he did.

Common to several: too many prisoners and guns are taken from the side that holds its own; attacks on villages and against a standing line take 50 to 90 minutes too long; the computer general attacks too much with Napoleon (Eylau) and does worse than the historical orders. These are readings of the tables, not proven causes.

## What to know about these battle files

- **One correction after the first look.** I had played seed 1 of each battle when I found that an order to a general also goes to everybody under him; my plans had overridden some divisions by it (Davout's order for his reserve guns moved his whole corps at 08:35). I gave such bodies their own commander, in all five battles, and then played all 120 games. Before that, seed 1 of Marengo was an Austrian win, after it a French one. No plan was touched again.
- **Battalion guns are missing.** The record counts the 94 guns with the Prussian battalions at Auerstedt; the engine has no place for them, so 116 of 210 guns are there. Marengo and Jena lack theirs too.
- **The times of the historical orders are clock times** where the research gives an hour and no cause. An end at the last minute of the day (most games of Eylau and Friedland) is the clock, not a decision: the row "the fighting ends" proves nothing there.
- **Estimates:** the places of the columns at 06:45 (Auerstedt) and 06:00 (Jena, Prussian camps), the split of the 90 Austrian reserve guns at Marengo into 16, 30, 24 and 20, all fatigue, the woods' density, village sizes, the ford at Kloschenen, minor brooks. Each is marked in the files.
- **Left out:** Friedland: the morning, 48 guns of the 8th Division (place not found), Dorokhov (doubtful), Cossacks (no strength). The record warns that perhaps 40 to 120 Russian guns could still fire at 17:00; 312 stand here, which favours the Russians. Jena: Wobeser, who was off the field. Marengo: Nimptsch and Rivaud, as in history. Eylau is played by regiments of up to 1,100 men.
- **Heights** are from open elevation tiles (Terrain Tiles, registry.opendata.aws/terrain-tiles), one point in 100 m, smoothed. They agree with the heights of the record to about 10 m; the Kreegeberg (12 m) and the knoll before Posthenen (5 m), which the smoothing had cut, are raised to the record's height. The reservoir south of Friedland has drowned the old valley floor there.
- **Time**: 5 to 39 seconds a game on a shared machine with two games at once. The target of 10 seconds is mostly missed.

The five files are not in the list of `load.js` yet. To play one: `require('./war/load.js')({ more: ['battles/marengo-1800.js'] })`, then `WAR.prepare('marengo-1800', { control: { A: 'plan', B: 'plan' } })`, `WAR.open(data, { seed })`, `WAR.watch`, `WAR.run`, `compare`.

## All figures

A and B are the sides of the file; A is the French side except at Marengo, where A is Austria. Middle of 12 games, lowest and highest in brackets. "Inside" counts the games within the range of the record; where the record has a single number, hitting it exactly is not to be expected. "Takes" means the first time the side alone has formed men there.

### marengo-1800 plan: 12 games, 12 distinct, 11-31 s each. Winners: B (broken):11,A (broken):1
End: middle 20:32, earliest 18:02, latest 22:00.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | B | B 11, A 1 | 11/12 |
| the fighting ends | 21:30-22:00 | 20:32 (18:02-22:00) | 2/12 |
| A killedWounded | 6481-6481 | 5723 (5111-6527) | 0/12 |
| A prisoners | 2921-8000 | 2102 (1493-3490) | 3/12 |
| A guns | 13-40 | 33 (6-66) | 6/12 |
| B killedWounded | 2100-7100 | 6490 (4930-7306) | 10/12 |
| B prisoners | 500-3000 | 1651 (755-2610) | 12/12 |
| B guns | 12-12 | 7 (2-21) | 0/12 |
| the Austrians take Marengo | 13:00-15:30 | 15:31 (13:38-18:04) | 6/12 |
| the French hold Marengo against Hadik and Kaim | to 13:00 | kept 0 of 12, else lost 15:31 (13:38-18:04) | 12/12 |
| Ott takes Castel Ceriolo | 11:30-12:30 | 12:20 (12:01-12:34) | 9/12 |
| San Giuliano is not lost | to 22:00 | kept 12 of 12 | 12/12 |

A: start 29508 killed and wounded 5723 taken 2102 strayed 6633 guns 33

B: start 26981 killed and wounded 6490 taken 1651 strayed 3850 guns 7

### auerstedt-1806 plan: 12 games, 12 distinct, 5-20 s each. Winners: undecided (undecided):6,B (broken):6
End: middle 15:55, earliest 13:24, latest 17:30.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | A | undecided 6, B 6 | 0/12 |
| the fighting ends | 15:30-17:30 | 15:55 (13:24-17:30) | 6/12 |
| A killedWounded | 7052-7270 | 5033 (3839-6269) | 0/12 |
| B killedWounded | 8000-15000 | 4913 (4307-6275) | 0/12 |
| B prisoners | 3000-3000 | 989 (521-1637) | 0/12 |
| B guns | 57-115 | 24 (8-40) | 0/12 |
| Hassenhausen is kept | to 16:30 | kept 0 of 12, else lost 11:08 (06:59-12:28) | 0/12 |
| Friant takes Spielberg | 8:00-9:30 | 09:52 (09:48-10:22) | 0/12 |
| Friant takes Poppel | 12:00-13:30 | 13:07 (12:43-13:40), never in 1 | 10/12 |
| the Eckartsberg falls | 14:00-17:30 | never | 0/12 |
| Gudin's loss | 35%-45% | 26.5% (22-29) | 0/12 |
| Friant's loss | 10%-16% | 13.5% (6-21) | 5/12 |
| Morand's loss | 20%-30% | 21.5% (15-30) | 6/12 |

A: start 26000 killed and wounded 5033 taken 2567 strayed 5283 guns 21

B: start 49792 killed and wounded 4913 taken 989 strayed 3938 guns 24

### jena-1806 plan: 12 games, 12 distinct, 11-27 s each. Winners: A (broken):9,undecided (undecided):3
End: middle 17:33, earliest 16:06, latest 18:00.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | A | A 9, undecided 3 | 9/12 |
| the fighting ends | 16:00-18:00 | 17:33 (16:06-18:00) | 12/12 |
| A killedWounded | 5000-7500 | 11196 (8444-11799) | 0/12 |
| A prisoners | 0-300 | 4107 (2301-6939) | 0/12 |
| A guns | 0-0 | 21 (0-35) | 1/12 |
| B killedWounded | 10000-12000 | 9647 (8354-10926) | 5/12 |
| B prisoners | 10000-15000 | 5635 (3759-8297) | 0/12 |
| B guns | 55-126 | 74 (36-96) | 8/12 |
| Closewitz falls | 7:00-8:30 | 06:13 (06:13-06:13) | 0/12 |
| the Dornberg falls | 7:45-9:15 | 08:52 (07:51-09:05) | 12/12 |
| Vierzehnheiligen falls | 10:00-12:00 | 12:07 (10:19-13:11) | 6/12 |
| Kapellendorf falls | 14:30-16:00 | never | 0/12 |
| Grawert's killed and wounded | 25%-50% | 25% (21-28) | 5/12 |

A: start 97070 killed and wounded 11196 taken 4107 strayed 5324 guns 21

B: start 48779 killed and wounded 9647 taken 5635 strayed 8719 guns 74

### eylau-1807 plan: 12 games, 12 distinct, 11-39 s each. Winners: undecided (undecided):11,B (broken):1
End: middle 22:00, earliest 15:49, latest 22:00.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | undecided | undecided 11, B 1 | 11/12 |
| the fighting ends | 21:00-22:00 | 22:00 (15:49-22:00) | 11/12 |
| A killedWounded | 18000-28500 | 19804 (18173-21798) | 12/12 |
| A prisoners | 900-2000 | 2688 (1343-5066) | 2/12 |
| B killedWounded | 18000-26900 | 13533 (10752-15815) | 0/12 |
| B guns | 0-45 | 130 (89-173) | 0/12 |
| Davout takes Serpallen | 8:30-12:30 | 11:25 (10:43-12:02) | 12/12 |
| Klein Sausgarten falls | 12:00-13:30 | 14:53 (14:13-16:33), never in 2 | 0/12 |
| Auklappen falls | 14:00-16:00 | never | 0/12 |
| Kutschitten falls | 14:00-16:00 | 16:53 (16:05-18:49), never in 8 | 0/12 |
| the French keep the cemetery | to 22:00 | kept 12 of 12 | 12/12 |
| Augereau's loss, all causes | 33%-55% | 39.5% (31-79) | 7/12 |
| Davout's loss | 23%-43% | 31% (24-36) | 12/12 |
| Lestocq's loss | 11%-24% | 2% (0-7) | 0/12 |

A: start 80765 killed and wounded 19804 taken 2688 strayed 9797 guns 47

B: start 72902 killed and wounded 13533 taken 1687 strayed 9202 guns 130

### friedland-1807 plan: 12 games, 12 distinct, 9-27 s each. Winners: undecided (undecided):10,A (broken):2
End: middle 23:00, earliest 22:55, latest 23:00.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | A | undecided 10, A 2 | 2/12 |
| the fighting ends | 21:30-23:00 | 23:00 (22:55-23:00) | 12/12 |
| A killedWounded | 7000-11671 | 9571 (8503-11794) | 11/12 |
| A prisoners | 400-433 | 1555 (1023-3174) | 0/12 |
| B killedWounded | 8000-20000 | 9759 (9031-11189) | 12/12 |
| B prisoners | 0-5000 | 2900 (2176-5520) | 11/12 |
| B guns | 5-80 | 66 (48-96) | 9/12 |
| Ney takes Sortlack | 17:30-18:30 | 19:12 (18:13-19:32) | 3/12 |
| Friedland falls | 19:15-20:45 | 21:34 (20:53-22:29), never in 6 | 0/12 |
| Heinrichsdorf is kept | to 23:00 | kept 12 of 12 | 12/12 |
| Dupont's loss | 7%-12% | 19.5% (8-32) | 3/12 |

A: start 82359 killed and wounded 9571 taken 1555 strayed 3474 guns 11

B: start 55548 killed and wounded 9759 taken 2900 strayed 11943 guns 66

### marengo-1800 led: 12 games, 12 distinct, 9-22 s each. Winners: A (broken):12
End: middle 15:47, earliest 14:23, latest 18:54.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | B | A 12 | 0/12 |
| the fighting ends | 21:30-22:00 | 15:47 (14:23-18:54) | 0/12 |
| A killedWounded | 6481-6481 | 2213 (1441-3604) | 0/12 |
| A prisoners | 2921-8000 | 540 (69-2593) | 0/12 |
| A guns | 13-40 | 23 (0-41) | 9/12 |
| B killedWounded | 2100-7100 | 6697 (5170-8354) | 10/12 |
| B prisoners | 500-3000 | 4253 (1053-6594) | 4/12 |
| B guns | 12-12 | 9 (4-15) | 0/12 |
| the Austrians take Marengo | 13:00-15:30 | 14:07 (12:28-15:26) | 8/12 |
| the French hold Marengo against Hadik and Kaim | to 13:00 | kept 0 of 12, else lost 14:07 (12:28-15:26) | 8/12 |
| Ott takes Castel Ceriolo | 11:30-12:30 | never | 0/12 |
| San Giuliano is not lost | to 22:00 | kept 12 of 12 | 12/12 |

A: start 29508 killed and wounded 2213 taken 540 strayed 1316 guns 23

B: start 26981 killed and wounded 6697 taken 4253 strayed 3759 guns 9

### auerstedt-1806 led: 12 games, 12 distinct, 7-21 s each. Winners: B (broken):11,undecided (undecided):1
End: middle 16:28, earliest 14:22, latest 17:30.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | A | B 11, undecided 1 | 0/12 |
| the fighting ends | 15:30-17:30 | 16:28 (14:22-17:30) | 7/12 |
| A killedWounded | 7052-7270 | 6090 (4258-7524) | 0/12 |
| B killedWounded | 8000-15000 | 5540 (3310-7707) | 0/12 |
| B prisoners | 3000-3000 | 1076 (210-2164) | 0/12 |
| B guns | 57-115 | 16 (0-64) | 1/12 |
| Hassenhausen is kept | to 16:30 | kept 0 of 12, else lost 08:18 (06:59-09:57) | 0/12 |
| Friant takes Spielberg | 8:00-9:30 | 12:10 (12:10-12:10), never in 11 | 0/12 |
| Friant takes Poppel | 12:00-13:30 | 13:22 (12:54-15:04), never in 9 | 2/12 |
| the Eckartsberg falls | 14:00-17:30 | never | 0/12 |
| Gudin's loss | 35%-45% | 27.5% (22-34) | 0/12 |
| Friant's loss | 10%-16% | 25.5% (3-41) | 1/12 |
| Morand's loss | 20%-30% | 19% (8-30) | 4/12 |

A: start 26000 killed and wounded 6090 taken 2856 strayed 5116 guns 32

B: start 49792 killed and wounded 5540 taken 1076 strayed 5107 guns 16

### jena-1806 led: 12 games, 12 distinct, 11-33 s each. Winners: A (broken):9,A (withdrawing):1,undecided (undecided):2
End: middle 15:50, earliest 13:34, latest 18:00.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | A | A 10, undecided 2 | 10/12 |
| the fighting ends | 16:00-18:00 | 15:50 (13:33-18:00) | 5/12 |
| A killedWounded | 5000-7500 | 7061 (5703-9309) | 8/12 |
| A prisoners | 0-300 | 1835 (597-4561) | 0/12 |
| A guns | 0-0 | 14 (7-35) | 0/12 |
| B killedWounded | 10000-12000 | 8948 (7930-9813) | 0/12 |
| B prisoners | 10000-15000 | 5190 (2927-7473) | 0/12 |
| B guns | 55-126 | 74 (44-88) | 10/12 |
| Closewitz falls | 7:00-8:30 | 06:13 (06:13-06:13) | 0/12 |
| the Dornberg falls | 7:45-9:15 | 08:51 (07:42-09:41) | 10/12 |
| Vierzehnheiligen falls | 10:00-12:00 | 13:28 (09:14-15:15), never in 1 | 0/12 |
| Kapellendorf falls | 14:30-16:00 | 15:17 (15:17-15:17), never in 11 | 1/12 |
| Grawert's killed and wounded | 25%-50% | 21% (7-29) | 4/12 |

A: start 97070 killed and wounded 7061 taken 1835 strayed 2522 guns 14

B: start 48779 killed and wounded 8948 taken 5190 strayed 10073 guns 74

### eylau-1807 led: 12 games, 12 distinct, 17-34 s each. Winners: B (broken):12
End: middle 17:08, earliest 15:05, latest 21:12.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | undecided | B 12 | 0/12 |
| the fighting ends | 21:00-22:00 | 17:08 (15:05-21:12) | 1/12 |
| A killedWounded | 18000-28500 | 22447 (20611-24803) | 12/12 |
| A prisoners | 900-2000 | 2181 (1204-4615) | 3/12 |
| B killedWounded | 18000-26900 | 14049 (12004-15576) | 0/12 |
| B guns | 0-45 | 106 (49-150) | 0/12 |
| Davout takes Serpallen | 8:30-12:30 | 11:29 (10:33-14:26) | 10/12 |
| Klein Sausgarten falls | 12:00-13:30 | 14:07 (11:05-14:28), never in 4 | 2/12 |
| Auklappen falls | 14:00-16:00 | 15:08 (15:08-15:08), never in 11 | 1/12 |
| Kutschitten falls | 14:00-16:00 | 16:32 (16:32-16:32), never in 11 | 0/12 |
| the French keep the cemetery | to 22:00 | kept 0 of 12, else lost 12:30 (09:54-17:02) | 0/12 |
| Augereau's loss, all causes | 33%-55% | 78% (61-84) | 0/12 |
| Davout's loss | 23%-43% | 31% (10-42) | 9/12 |
| Lestocq's loss | 11%-24% | 0% (0-4) | 0/12 |

A: start 80765 killed and wounded 22447 taken 2181 strayed 12838 guns 37

B: start 72902 killed and wounded 14049 taken 2174 strayed 9410 guns 106

### friedland-1807 led: 12 games, 12 distinct, 13-29 s each. Winners: A (withdrawing):1,undecided (undecided):6,A (broken):5
End: middle 23:00, earliest 22:42, latest 23:00.

| | history | game, middle (lowest-highest) | inside |
|---|---|---|---|
| winner | A | A 6, undecided 6 | 6/12 |
| the fighting ends | 21:30-23:00 | 23:00 (22:42-23:00) | 12/12 |
| A killedWounded | 7000-11671 | 10425 (9293-11493) | 12/12 |
| A prisoners | 400-433 | 1866 (1004-2878) | 0/12 |
| B killedWounded | 8000-20000 | 10268 (8705-11187) | 12/12 |
| B prisoners | 0-5000 | 4045 (2240-6472) | 7/12 |
| B guns | 5-80 | 102 (36-180) | 5/12 |
| Ney takes Sortlack | 17:30-18:30 | 19:12 (18:13-19:32) | 3/12 |
| Friedland falls | 19:15-20:45 | 21:48 (21:35-22:01), never in 10 | 0/12 |
| Heinrichsdorf is kept | to 23:00 | kept 12 of 12 | 12/12 |
| Dupont's loss | 7%-12% | 18.5% (14-26) | 0/12 |

A: start 82359 killed and wounded 10425 taken 1866 strayed 3797 guns 18

B: start 55548 killed and wounded 10268 taken 4045 strayed 11332 guns 102
