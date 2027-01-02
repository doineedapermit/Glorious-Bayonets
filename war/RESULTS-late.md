# Six battles the engine was not fitted to

Engine 2abbdbfc1d, all parts real, no stand-in. Seeds 1-12 in each way of leading: 144 games, 142 finished and every one DISTINCT, 2 crashed.
Pyramids 1798, Bailén 1808, Aspern 1809 (22 May only), Wagram 1809 (6 July only), Katzbach 1813, Waterloo 1815.
`values.js`, the rules and the strengths were not touched. What was changed after a first look is listed in section 5.

`plan` = the historical orders and nobody who thinks afterwards. `led` = the same orders, and the computer general goes on from there.
Run again: `node war/tools/late.js battle=waterloo-1815 mode=plan seeds=12 save=FILE`; when the time is up, start it again and it goes on.

**In short: the engine fails this test.** The right side wins in 3 of 6 battles with `plan` and 4 of 6 with `led`; two of those are won for reasons or at hours that are not history.
Waterloo and the Katzbach are never decided. Of the 66 checks (winner, end, losses, moments), 33 are right in at least 8 games with `plan` and 27 with `led`, and that count flatters: see section 3, point 6.

## 1. Who wins

| battle | history | plan | led | verdict |
|---|---|---|---|---|
| Pyramids | French | **10** of 12, 2 undecided | **12** of 12 | right |
| Bailén | Spanish | **12** of 12 | **11** of 12, 1 undecided | right, and mostly for the right reason |
| Aspern, 2nd day | Austrian | 12 of 12 | 12 of 12 | right name, wrong battle: the French army is destroyed by noon; in history it held until night |
| Wagram, 2nd day | French | **0** of 12, all undecided | 12 of 12 | `plan` wrong. `led` right winner, far too bloody |
| Katzbach | Prussians and Russians | **0** of 12, all undecided | **0** of 12, all undecided | wrong |
| Waterloo | Allies | **0** of 12, all undecided | **0** of 10, all undecided, 2 crashed | wrong |

With 12 games, 12 of 12 means a true share of at least 76 %, and 0 of 12 at most 24 % (95 %).

## 2. Each battle (median, then lowest to highest; "right" = games inside the range of the record)

### Pyramids, 66 units, 14:20 to at most 18:30
| | history | plan | right | led | right |
|---|---|---|---|---|---|
| end | 15:45-18:30 | 17:31 (16:19-18:30) | 12 | 17:13 (16:19-18:18) | 12 |
| French killed and wounded | 100-400 | 1418 (704-1911) | **0** | 1369 (707-1716) | **0** |
| French guns lost | 0 | 5 (0-9) | 6 | 0 (0-9) | 7 |
| Egyptian killed and wounded | 700-5000 | 2923 (2263-3633) | 12 | 2915 (2317-3235) | 12 |
| Egyptian guns lost | 37-50 | 40 (30-40) | 9 | 40 (30-40) | 9 |
| key moment: the works of Embabeh fall | 15:00-16:45 | 5 never, else 16:18-17:39 | **3** | 3 never, else 16:18-17:24 | **4** |
| the squares stand | yes | kept | 12 | kept | 12 |
| Desaix's loss | 0-3 % | 0-2 % | 12 | 0-2 % | 12 |

Good: squares beat the horse at almost no cost, as they did. Bad: the French lose two to five times the highest figure of the record, mostly in storming the works, and takes an hour too long or does not succeed.

### Bailén, 60 units, 04:20 to at most 13:00
| | history | plan | right | led | right |
|---|---|---|---|---|---|
| end | 12:30-13:00 | 13:00 (12:22-13:00) | 11 | 12:45 (07:03-13:00) | 6 |
| Spanish killed and wounded | 900-1000 | 737 (502-986) | **2** | 696 (111-1303) | **0** |
| French killed and wounded | 1200-2600 | 1751 (1223-2043) | 12 | 1768 (355-2363) | 11 |
| centre battery held | to 12:30 | kept | 12 | lost once, 12:30 | 12 |
| Bailén stays Spanish | yes | kept | 12 | lost once, 12:57 | 11 |
| Chabert's loss in the first attack | 20-50 % | 19-35 % | 11 | 0-31 % | 8 |

The best of the six. The French break between 11:22 and 12:36 with `plan`; Dupont asked for a truce at 12:30. Spanish losses are a fifth too low. One `led` game ends at 07:03 because Dupont marches off.

### Aspern, 22 May, 263 units, 03:30 to at most 20:00
| | history | plan | right | led | right |
|---|---|---|---|---|---|
| end | 19:30-20:00 | 12:47 (11:03-13:20) | **0** | 10:38 (10:00-11:35) | **0** |
| Austrian killed and wounded | 10000-16000 | 11909 (10290-15576) | 12 | 12055 (10450-14514) | 12 |
| Austrian guns lost | 0-10 | 30 (14-54) | **0** | 68 (44-94) | **0** |
| French killed and wounded | 10000-20000 | 15218 (13581-17328) | 12 | 15700 (15214-16913) | 12 |
| French prisoners | 0-2300 | 4739 (1981-6727) | 2 | 3328 (1678-5431) | 1 |
| French guns lost | 0-10 | 71 (27-122) | **0** | 48 (25-76) | **0** |
| Masséna takes the church | 03:45-07:15 | 3 never, else 04:50-07:29 | 8 | 2 never, else 04:50-08:27 | 9 |
| key moment: Hiller takes it back | 09:45-11:30 | yardstick 0; by the log 3 never lost, else 06:01-11:15 | 7 by the log | 2 never lost, else 06:37-10:11 | 4 by the log |
| the granary of Essling never falls | never | lost 07:22-12:35 | **0** | lost 07:04-10:34 | **0** |
| the bridge stays French | yes | kept | 12 | kept | 12 |

The losses of a whole day fall in seven to nine hours, then the French break. In history they stood in the bridgehead under fire until night. This is the clearest sign that armies here bleed and break too fast.

### Wagram, 6 July, 277 units, 04:00 to at most 20:30
| | history | plan | right | led | right |
|---|---|---|---|---|---|
| end | 18:00-20:30 | 20:30, day over | 12 | 17:47 (16:21-20:30) | 5 |
| Austrian killed and wounded | 13000-20000 | 24784 (22824-25999) | **0** | 28977 (24931-31031) | **0** |
| Austrian prisoners | 7000-8000 | 11883 (9854-13737) | **0** | 13137 (10708-19422) | **0** |
| Austrian guns lost | 9-20 | 240 (179-288) | **0** | 238 (176-306) | **0** |
| French killed and wounded | 10000-22000 | 29672 (27224-32233) | **0** | 29791 (27876-37653) | **0** |
| French prisoners | 0-7000 | 7132 (5082-9217) | 5 | 8163 (5465-13348) | 4 |
| French guns lost | 11-21 | 33 (0-69) | 1 | 68 (24-133) | 0 |
| Austrians take Aderklaa | 04:00-05:30 | 04:05 | 12 | 04:05 | 12 |
| Saint-Cyr takes Aderklaa | 07:00-09:00 | 7 never, else 09:36-11:24 | **0** | 3 never, else 09:36-16:00 | **0** |
| Klenau takes Aspern | 08:00-10:30 | 9 never, else 09:06-11:34 | 1 | 4 never, else 09:06-15:23 | 1 |
| key moment: Davout takes the tower | 10:00-13:00 | 10:28-10:40 | 12 | 10:28-10:40 | 12 |
| Wagram falls | 12:30-15:00 | never | **0** | 9 never, else 14:06-14:59 | 3 |
| the bridges stay French | yes | kept | 12 | kept | 12 |

Davout's turning movement works at about the right hour in every game. Little else does: the centre never breaks through with `plan`. Half of the Austrian guns are lost; Charles lost 9 to 20. The tower falls 10 to 40 minutes after the attack is ordered; history needed one to two hours.

### Katzbach, 182 units, 14:00 to at most 22:00
| | history | plan | right | led | right |
|---|---|---|---|---|---|
| end | 19:00-22:00 | 22:00, day over | 12 | 22:00, day over | 12 |
| Allied killed and wounded | 1000-3500 | 2293 (1374-2730) | 12 | 2841 (1546-3858) | 9 |
| Allied guns lost | 0-6 | 12 (0-24) | 3 | 12 (0-28) | 3 |
| French prisoners | 1200-4983 | 4007 (3089-4970) | 12 | 4082 (1499-11821) | 7 |
| French guns lost | 30-50 | 32 (26-48) | 11 | 48 (26-79) | 5 |
| French take Hennersdorf | 15:30-17:00 | 15:55-16:00 | 12 | 15:55-17:59 | 11 |
| French take the Weinberg | 15:45-17:15 | never | **0** | 7 never, else 18:59-20:01 | **0** |
| key moment: the plateau is swept | 16:45-18:15 | yardstick 2; by the log 16:24-18:04, middle 16:48 | 6 by the log | 15:40-16:53 | 1 by the log |
| Prussians take Nieder-Krayn | 18:00-20:00 | 18:41-20:16 | 9 | 18:34-19:59 | 12 |
| the Weinberg is retaken | 17:45-19:30 | never lost | **0** | twice, 19:10 and 20:13 | 1 |
| the guns on the Taubenberg stay | yes | kept | 12 | kept | 12 |

On the plateau the picture is history: one wing of the French is thrown back into the valley with the right loss in prisoners and guns. But the French army as a whole never counts as beaten: in no game does Macdonald give way.

### Waterloo, 376 units, 11:30 to at most 21:15 (`led`: the 10 games that did not crash)
| | history | plan | right of 12 | led | right of 10 |
|---|---|---|---|---|---|
| end | 20:15-21:15 | 21:15, day over | 12 | 21:15, day over | 10 |
| Allied killed and wounded | 17300-20700 | 11533 (10213-13270) | **0** | 11179 (8143-14944) | **0** |
| Allied prisoners, missing | 2361-4700 | 2938 (2012-3932) | 11 | 5090 (2747-8930) | 5 |
| French killed and wounded | 18600-27000 | 14030 (13413-15350) | **0** | 11624 (9796-13731) | **0** |
| French prisoners | 7000-10000 | 2723 (1984-3967) | **0** | 1789 (798-2532) | **0** |
| French guns lost | 150-250 | 55 (36-94) | **0** | 20 (8-68) | **0** |
| Hougoumont never taken | never | lost 12:26-12:43 | **0** | lost 12:26-12:42 | **0** |
| La Haye Sainte falls | 17:45-18:45 | 14:37-18:33, mostly 15:10 | 1 | 14:20-19:55, mostly 14:24 | **0** |
| the crossroads are held | yes | kept | 12 | lost in 8 | 2 |
| key moment: Prussians in Plancenoit | 17:45-18:45 | never | **0** | never | **0** |
| the crest is held against the Guard | yes | kept | 12 | lost in 7 | 3 |

With `plan` Wellington's ridge holds all day. Everything else is wrong: Hougoumont falls within 75 minutes in every game, the Prussians never get into Plancenoit, and the French never collapse.

## 3. What this says about the engine
1. **No army dissolves late in the day.** Waterloo and the Katzbach stay "fighting" with a broken wing. Panic does not run from one wing to the next, and the loss of the line of retreat does not count enough.
2. **Yet an army packed close together breaks hours too early** (Aspern). Both faults together mean that one number for toughness will not repair it.
3. **Far too many guns are lost** where lines move to and fro: Wagram 240 for 20, Aspern 71 for 10. Batteries are overrun or left behind and not brought away.
4. **Strong farms and villages do not hold**: Hougoumont, the granary of Essling, Aspern. Breastworks with guns are the opposite, too dear to storm (Embabeh).
5. **Attacks of whole corps crawl.** At Waterloo (seed 1, `plan`) Hiller has his brigade together at 16:45 and needs until 21:00 for 1.9 km, at last 200 m from Plancenoit. In history the village was entered about an hour after his attack began. With `led` the computer general calls the Prussians away from Plancenoit at about 18:30 to other places.
6. **Undecided counts as "right end"** when history ended near nightfall. At Waterloo, Katzbach and Wagram with `plan` the row "end" proves nothing. Nor does "kept" where nobody attacks.
7. **The yardstick `takes` counts a place as taken in the first minutes**, when one side alone is near it: 14:05 on the plateau of the Katzbach, 03:31 at the church of Aspern. "By the log" above means the first time the side has the place after the enemy had it.
8. Time: 1.4 s of work a game at the Pyramids, 1.7 Bailén, 8 Katzbach, 11-14 Aspern, 18-20 Waterloo (376 units), 22-24 Wagram (16.5 hours). The target is 10 s for 10 hours and 200 units. By proportion these battles come to 7 to 14 s, so it is met in three (Bailén, Wagram, Waterloo) and just missed in three; waiting time on the shared machine was longer.

## 4. A fault in the engine: it stops with an error
`war/colonel.js`, line 584, in `attack()`: `u.arm === 'horse' && ok(u) && !u.duty.back` throws "Cannot read properties of null (reading 'back')".
It happens when a cavalry regiment in good order, without a duty yet, comes under a chief who is already attacking: a regiment that arrives after his attack was laid out.
Seen in Waterloo `led`, seed 4 at 19:31 (P-IIcav.1 under Pirch, due at 19:30) and seed 7 at 19:32 (same line; the regiment was not looked up). Any battle with cavalry arriving in two parts can meet it.
Cure: `!(u.duty && u.duty.back)`. Not done here; the rules were not mine to change. In a private copy with that one cure both games run to the end, both undecided: seed 4 allied 13480, French 11624 killed and wounded; seed 7 10103 and 10299, and there the Prussians do enter Plancenoit, at 20:21. These two are not in the tables.

## 5. What was changed after a first look, and the limits of the data
Changed after seeing games, all before the 12 seeds except the last:
- Wagram: the plan first had Charles order the retreat when the tower falls. That order alone made the French win (seed 1, 13:16), a scripted winner; it was taken out. His left wing and Klenau still have their historical orders to go back. Without it the winner with `plan` is wrong.
- Waterloo: Zieten's cavalry got its real commander, Röder, which also keeps it clear of the fault above.
- Aspern, Wagram, Katzbach, Waterloo: a few chiefs had no order at all and got one to stand with their guns. Guns of Davout, Masséna and Lauriston got a chief of their own, so that an order to them does not move the divisions. The single game looked at before this had the Weinberg falling at 18:46; with it, never.
- Waterloo, after the 12 seeds: Pirch had been told to support Tippelskirch, his own subordinate, and both marched off the field behind each other. Now he stands behind Bülow. All Waterloo figures are from after this; no check changed its verdict.

Limits:
- Aspern and Wagram begin on the second day. Losses of the first are taken off by estimate (Aspern a third of both days; Wagram 7,000 Austrians by Angeli, 8,000 French estimated); so the ranges for Wagram are in part estimates too.
- The engine has one chief a side: Blücher is a wing under Wellington.
- At Aspern the broken bridge is only "nobody comes" and fewer rounds in the French batteries. At Wagram the Russbach lets horse through, though in history it did not; bridges over it are placed by estimate.
- Wagram has units of up to 2,000 men and batteries of about 16 guns together, to keep the number down.
- The Pyramids are flat, without height data; Egyptian strengths are estimates of the record. The Nassauers in Hougoumont are from general knowledge, not from the record. Hessians of Darmstadt use the Baden list.
- Rounds with the guns, many grades and fatigue are estimates; each is marked in the file.
- The six files are not in the list of `war/load.js`; `war/tools/late.js` loads them by itself. Adding them there is one line; all six load without error beside the three old ones, also as plain scripts with one global.
