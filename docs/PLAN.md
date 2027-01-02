# Glorious Bayonets: the plan

Based on 16 blind reports, 16 reports by workers who knew the game, 36 generals and 18 battles (9 battle checks and 3 reconstructions still running on the day of writing). Sources are in `docs/research/`. Game values below are estimates fitted to those sources. They must pass the tests in section 6 before anyone calls them right.

## 1. The finding

The present game counts **tiles, turns and health points**. A general counted **metres, minutes and men**. Most of the faults come from that one difference:

- Ranges and speeds stay the same number of tiles whether a tile is 150 m or 500 m. At Rymnik a musket reaches 500 m.
- At Salamanca lines march 25 m a minute instead of 57. With the speed corrected, a trial gave the Allies 51 wins in 60 games instead of 6.
- One health point is 100 men of 600. A battalion cannot lose 30 men, so losses jump.
- Morale shields health, so men fall only after morale is gone. In reality men fell first, and that broke morale.
- Nobody runs out of ammunition, so a line never needs relief and reserves have little use.
- Both sides see everything, so no trap can work. Austerlitz was a trap.
- The computer has one temper per nation, and no reserve after the first turn.
- Most right winners in the historical battles come from the breaking points that were set near the real result. With equal breaking points Austerlitz, Auerstedt, the Tidone and Salamanca are wrong in 10 of 10 (report 16). Austerlitz is also one single game repeated: 20 seeds, one result.
- In General mode an army of nothing but guns wins 72%, and an army that gets no orders wins 41%. Standing troops and guns fire twice a turn by mistake.

**Decision: a new battle engine in metres, minutes and men.** Patching tiles would mean fixing every rule once for each map scale. The old game stays playable until the new one is better.

## 2. What you do as general

1. **The evening before.** Map, your own returns, and reports marked sure, likely or rumour. Choose the ground, the plan, the reserve and your own post. Accept battle, wait, or withdraw.
2. **Give a corps or division a task:** go there, attack that, hold, support, screen, pursue, withdraw. Add when: now, at a time, when the guns open on the right, when the village falls.
3. **Dispatch.** A rider carries it. You see when he should arrive.
4. **Read the battle:** smoke, dust, sound, reports that are minutes old, requests for help.
5. **Spend the reserve.** Once. This is the decision most battles turned on.
6. **Pursue, hold, or save the army.**

Colonels do the rest: pace, formation, when to fire, when to form square. A general did not order a volley.

## 3. Two modes, one engine

| | Clock | Turns |
|---|---|---|
| Time | runs at 1x to 60x, pause at any time | runs 5 or 10 minutes, then stops for orders |
| Orders while paused | yes, and riders leave when time runs | given at each stop |
| Stops by itself for | reports that need a decision | the end of each turn |
| Rules, riders, view, results | the same | the same |

Because the rules are shared, you compare only the feel. Three levels of sight work in both: **Clear** (see all), **Smoke and reports** (usual), **The general's eye** (only what you could really see and were told).

## 4. The numbers, and where the two teams differ

| Subject | Blind team | Team that knew the game | Use |
|---|---|---|---|
| French column pace | 65 m a minute | 65 | 65 in the open, half to two thirds on broken ground |
| Cavalry walk / trot / gallop | 100 / 240 / 300 | 100 / 200 / 320 | 100 / 220 / 300 |
| 8 light guns on a line, men hit in 5 min at 300 m | 75-200 (at 250-300 m) | 80 | 80 |
| Same at 450-600 m | 10-25 by shot, 25-75 by canister at 400-500 m | 36 to 16 | 36 to 16 |
| Same at 900 m | 5-10 | 9 | 8 |
| Battalion breaks (frontal, ordinary troops) | 15-35% lost | base 28% | 25% base; less in flank or unsupported, more for veterans and Guard |
| Ammunition, foot | 60 rounds, 30-60 min | 60, about 30 min | 60 rounds |
| Rider, one kilometre | 3 min at best, 5-8 usual | about 3 min plus writing and finding | 5 min plus writing, finding, acting |
| Seen with the eye: masses / arm | 1,500 / 1,100-1,200 m | 2,000 / 1,200 m | 1,500 / 1,200 m; farther with the telescope |
| Musket fire into a village | cut to 10-30% | cut to 50% | **open**: start at 30%, settle by tests |
| Winner's / loser's killed and wounded | mostly 6-23% / 10-35% | 12-16% / 17-22% aimed at | each battle against its own record |

## 5. Changes, in order of importance

| # | Change | What it gives you |
|---|---|---|
| 1 | Engine in metres, minutes and men | every range, pace and loss is a real one |
| 2 | Losses drive morale; units waver, run, rally once behind support | fights that last 20-30 minutes, not two turns |
| 3 | Sight, last-known positions, smoke, dust, wrong estimates | traps, surprise, a reason to scout |
| 4 | Riders with real travel times; conditional orders | planning ahead matters |
| 5 | Army will: broken units, fresh reserves, threatened retreat road | replaces the built-in breaking points. **Unproven:** a first version tried in the old game (threshold 0.35) gave wrong winners in four battles, so it must be fitted in the new engine and is not taken as given |
| 6 | Ammunition and relief of the first line | the reserve becomes the centre of the game |
| 7 | Computer generals with a main effort, a reserve and a trigger, one profile per man | Suvorov and Kutuzov no longer fight alike |
| 8 | Cavalry: wind, supports, counter-charge, prisoners; steady squares hold | Ney's mistake costs what it cost him |
| 9 | Real height and dead ground | the reverse slope works |
| 10 | Arrival by road, a named retreat road, stragglers | marching to the guns, turning a flank |
| 11 | Army lists by year; conscripts to Guard | 1805 is not 1813 |
| 12 | The evening before | the battle starts with a choice |
| 13 | After the battle: what you knew against what was true, and what the real general did | the textbook |

**Left out on purpose:** ordering single volleys, feeding men by hand, surgeons as a task, chance events without a cause. They were not the general's work, or they are not fun.

**Kept:** the uniforms and portraits, the regiments and their stories, two-player rooms, and the rule that the same orders give the same result. Battles vary by a seed, and every test prints how many different games it really saw.

## 6. How we know it is right

Values are fitted on Austerlitz, Salamanca and Borodino only, then tried unchanged on the other battles.

1. **Results.** With both sides following the historical plan, 20 or more seeds each: the real winner in at least 80%. Lower where historians call it close, such as Marengo and Eylau. Losses, length and the key moment lie within each battle's recorded range.
2. **Foolish ideas lose.** Cavalry alone against squares, all guns, no reserve, marching across the enemy's front, long cannonades, frontal charges on steady lines: each loses at least 75% against a sound plan of equal strength. So does giving no orders at all.
3. **The generals decide like themselves.** 327 recorded decisions. The computer general gets only what the man knew. Part is kept aside and never used for tuning.
4. **No number without a source** or the word "estimate" beside it, also in the game.

Perfect repetition is not the aim. Several of these battles nearly went the other way.

## 7. Order of work

1. Engine and its tests, without pictures.
2. Sight, riders and computer generals.
3. Joined to the new battlefield: **Austerlitz playable in both modes.** You play; we change what feels wrong.
4. The UI, designed by several teams around section 2 and tested with first-time players in mind: one task per screen, no more than three taps for any order.
5. Salamanca and Borodino, then the other battles, the evening before, and two players.
