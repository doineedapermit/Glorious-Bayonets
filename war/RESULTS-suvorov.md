# Kagul, Rymnik, Trebbia, Novi: the test on battles nobody fitted

Engine 2abbdbfc1d, all modules real, no stand-ins. 12 seeds for each row; every game differed from the others. No rule and no value was changed. Evidence: `docs/research/battles/`.
Again: `node war/tools/suvorov.js battle=novi-1799 seeds=12` (add `A=led B=led`, or `planB=retreat`).

- **plan**: the historical orders, and nobody who thinks afterwards. This is the main test.
- **led**: the same orders, then the computer general goes on.

## In short

| Battle | History | plan, 12 games | led, 12 games | Verdict |
|---|---|---|---|---|
| Kagul 1770 | Russian victory by 09:30 | 12 Russian | 12 Russian | Right winner, right hours, Russian loss 2-3 times too high |
| Rymnik 1789 | Allied victory about 16:00 | 7 allied, 5 undecided | 8 allied, 3 Ottoman, 1 undecided | Too close, and won in the wrong way |
| Trebbia 1799, third day | Undecided at dusk, the French leave at night | 12 undecided | 8 undecided, 4 allied | Right, never a French victory |
| Novi 1799 | Allied victory about 17:00-18:00 | **12 undecided** | 3 allied, **6 French**, 3 undecided | Fails the winner; the course is often right |

With 12 games the shares are rough: 12 of 12 means 76-100%, 7 of 12 means 32-81%, 0 of 12 means 0-24% (95%).

## What fails in all four

1. **Too many prisoners and lost guns.** Kagul: 449 Russians taken, history almost none. Rymnik: 3,170 allies taken, history almost none. Novi: 3,558 allies taken, history 1,260-1,400. Victors lose guns where they lost none: 30 at Kagul, 40 at Rymnik.
2. **The side that beats off horse pays too much.** Against the Ottoman horse the Russians and Austrians lose 2-4 times the recorded killed and wounded. They fought in squares of a whole division with guns at the corners; here each battalion looks after itself.
3. **Beaten units stray in large numbers** (Novi: 11,072 allies). The record gives no such figure, so this cannot be checked, but it is a fifth of the army.

## Kagul, 1 August 1770

Medians (lowest to highest), plan:

| | History | Game | Right in |
|---|---|---|---|
| Winner | Russia | Russia 12 | 12 of 12 |
| Over | about 09:30 | Ottomans give way about 09:15, field empty 10:16 (09:57-10:40) | |
| Russian killed and wounded | 650-1,300 | 2,717 (1,920-3,128) | 0 |
| Russian prisoners, guns lost | none | 449 (229-1,080), 30 (15-49) | 0 |
| Ottoman killed and wounded | 3,000-20,000 | 12,220 (10,600-13,238) | 12 |
| Ottoman guns lost | 130-140 | 123 (121-140) | 5 |
| Bauer takes the left battery | 08:00-09:20 | 08:55-09:28 | 11 |
| Russians in the work | 08:45-09:45 | 09:02-09:42 | 12 |
| Plemyannikov's loss | 10-25% (share estimated) | 11-22% | 12 |
| Repnin's loss | up to 6% (estimate) | 2-18% | 4 |

**Key moment:** the work falls at the right hour and Plemyannikov suffers as he should. But the loss is spread over all divisions; in history most of it was his. Led: the same winner, field empty at 09:30, Russian loss 2,332.

## Rymnik, 22 September 1789

| | History | Game (plan) | Right in |
|---|---|---|---|
| Winner | Allies | Allies 7, undecided 5 | 7 of 12 |
| Ottomans give way | 15:30-17:00 | 16:00-16:18 in the 7 | 7 |
| Allied killed and wounded | 400-1,300 | 3,512 (2,710-4,510) | 0 |
| Allied prisoners, guns lost | almost none | 3,170 (2,225-5,036), 40 (17-54) | 0 |
| Ottoman killed and wounded | 5,000-20,000 | 9,988 (9,024-11,096) | 12 |
| Ottoman prisoners | 0-500 | 8,312 (5,804-11,438) | 0 |
| Ottoman guns lost | 33-80 | 17 (5-26) of 45 placed | 0 |
| The small camp falls | 08:00-12:00 | 07:45-09:07 | 3 (most are 1-15 minutes early) |
| The works taken | 15:00-16:45 | never in 11, 17:12 in 1 | 0 |
| The wood taken | 15:30-17:00 | never | 0 |

**Key moment: missing.** The horse over the unfinished works does not happen. The seven victories come because the Ottoman horse has worn itself out; the janissaries lose 1% and half their units never fight (4 games looked at). About 13:00 the horse catches Coburg's line while it moves: Karaiczay's two battalions were destroyed in the game followed step by step. Suvorov's grenadiers arrive at the works with 18-49% lost (history about 2%).
Led: the works fall in 7 of 12, the wood in 4; the Ottomans win 3.

## Trebbia, 19 June 1799 only

The record places the troops for the third day only. The day's own losses are not recorded; the ranges are my share of the total for 17-20 June, so they prove little.

| | History | Game (plan) | Right in |
|---|---|---|---|
| Winner at dusk | nobody | nobody 12 | 12 of 12 |
| Allied killed and wounded | 1,800-3,600 (estimate) | 2,007 (1,325-2,236) | 8 |
| French killed and wounded | 3,000-7,000 (estimate) | 3,616 (3,104-4,404) | 12 |
| French prisoners | 300-2,000 (estimate) | 2,233 (1,707-2,933) | 3 |
| Guns lost, allied / French | 0-2 / 1-7 | 16 (2-24) / 18 (12-23) | 3 / 0 |
| The French reach Tuna | 11:45-14:00 | 13:06 | 12 |
| Dombrowski's division finished | yes | 85-89% lost, all causes | 12 |
| Montrichard, all causes | 15-60% (estimate) | 10-37% | 11 |
| Bagration's killed and wounded | heavy, about half | 1-6% | 0 |

**Key moment: half right.** The gap at Tuna opens on time and the Poles are destroyed. But Rusca is not struck in flank: Bagration and he hardly meet. In the game followed step by step Olivier broke, more than Montrichard. Both armies end on their own banks partly because the plan orders it at 18:00, so "undecided" is a weak proof. Led: 4 allied victories, no French one.

## Novi, 15 August 1799

| | History | Game (plan) | Right in |
|---|---|---|---|
| Winner | Allies | undecided 12 | **0 of 12** |
| Allied killed and wounded | 6,000-7,700 | 7,087 (6,034-7,691) | 12 |
| Allied prisoners | 1,000-1,500 | 3,558 (2,608-5,025) | 0 |
| French killed and wounded | 5,000-7,500 | 5,019 (4,672-6,177) | 7 |
| French prisoners | 1,100-4,600 | 3,668 (2,688-5,206) | 10 |
| French guns lost | 18-39 | 20 (10-30) of 30 placed | 11 |
| Kray's loss | 12-20% | 14-19% | 12 |
| Belvedere holds | to 15:30 | lost 13:54-16:05 | 7 |
| Novi falls | 16:00-18:30 | **10:40-14:47** | 0 |
| Second height in the east falls | 15:30-17:30 | 15:31-15:32 | 12 |

**Key moment: right, except for the town.** Kray's attacks fail, Melas takes the eastern ridge, the French go back to Gavi. The ridge falls within one minute in every game because Loudon walks onto an almost empty height at the hour the plan gives him.

**Why undecided.** The French divisions have orders to withdraw when that height is lost, and they do. The engine counts an army as beaten only when its spirit breaks or its chief himself is ordered off. My plan had left out Moreau's own order. With it (`planB=retreat`) the allies win 12 of 12, over at 16:58. **I wrote that order after seeing the first result**, so it is not the main result and not the default.

**Led fails outright:** the French win 6, the allies 3. The height falls in time in 4 of 12, never in 5. Allied loss 8,555. Left to himself after the plan, the computer general does worse than the orders.

**One correction after the first 12 games:** three batteries had no orders (Kray's 40 guns, Melas's guns, the French left battery). The winner did not change:

| | Before | After |
|---|---|---|
| Winner | 12 undecided | 12 undecided |
| Allied killed and wounded | 6,467 | 7,087 |
| French killed and wounded | 4,713 | 5,019 |
| Novi falls | 10:42-15:24 | 10:40-14:47 |

## Faults in the engine

No battle crashed or failed to run.

1. **A town wall does not stop foot.** `move.js` holds foot 40 s at any work (`move.workFoot`), whatever its height; only horse and guns look at it. The wall of Novi is set at 4 m. Bagration could not pass it until about 16:30; here the town falls about 11:00. Needed: above some height foot pass only by gates or a breach.
2. **An army whose divisions all march off by order is not beaten.** See Novi. A rule such as "most of the army is withdrawing" would answer it. Until then every plan with a retreat must order the chief as well.
3. **No square of several battalions, and none that marches.** It touches Kagul and Rymnik most. That it causes the high losses there is my reading, not a test.
4. **Vines hide like a wood.** I drew the vineyards of Novi as thin wood, the nearest thing there is. Kray's 40 heavy guns then stand 1,150-1,260 m from the crest and see nobody, so they never fire. On open ground the same guns do fire at that range (tested). Needed: a cover that slows and breaks up troops but hides less from afar.

## What is estimated, and could be wrong

- **Strengths:** Ottomans 70,000 and 73,000 are working figures, not returns. Trebbia: French 29,000, the middle of 26,000-32,000; allies less 2,400 for the first two days.
- **Guns:** Novi has no return of the allied guns except Kray's 40; I gave 12 each to Bagration, Derfelden and Melas. Only 45 of 80 Ottoman guns at Rymnik and 30 of 43 French at Novi have a place.
- **French cartridges at the Trebbia:** they start with half, because the record calls them very short. The half is mine.
- **Grades and tiredness:** set from service and marches, with the reason in each file, before the first run.
- **Ground:** Rymnik and Novi from open elevation tiles; on named hills they are within 10 m of the record, except Medesimo (31 m lower). Kagul is drawn by hand from the record. Trebbia is a plane through its villages.
