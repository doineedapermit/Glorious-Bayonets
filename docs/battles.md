# Eight historical battles: accuracy test and design

**Now, with the Austrian and Prussian regiments in place** (5 to 12 games each, both sides played after the plan of the day): the right winner in every game of Rymnik, Austerlitz and (Steps) nearly every game of the Tidone and Auerstedt. Austerlitz is open in Steps only: as a general the French bleed about 42% and never hold the Pratzen, which is wrong. Salamanca is Steps only for the same reason. Known faults: Rymnik ends after 6 turns (history: 12 to 18) and the Tidone costs about four times the real killed and wounded. The breaking points were set to the real losses, so the losses are partly an input and not only a result. The tables below are older, from before those regiments existed.

Data: `battles.js` (built by `build.js` from `src/`). Test: `play.js`, `accuracy.js`. Engine: `sim.js` and `ai.js` of commit dfa5c6e, which are the same on branch `waves`, plus the scenario hooks in `hooks.py`.

## 1. Accuracy: the game against history

**How it was run.** "Script": both sides follow the historical plan and the computer fills the gaps, 20 games. "Computer": both sides are played by the computer from the historical deployment, 20 games. Values are medians.

**Marks.** ✓ close, ~ off, ✗ wrong. Tolerance:
- Winner: close if the historical winner wins 60% of games or more, off from 35%.
- Losses, as a share of the side: close within 4 points or a factor 1.33 of the historical range; off within 10 points or a factor 2.5.
- Length: close within -25% / +33%; off within half / double.
- Key place: close within 3 turns; off if it falls at another time; wrong if it never falls.

I set these limits after the first trial runs but before the final ones, so they were not fully blind. "Lost in flight" is what the game counts while a regiment is running; it is compared with historical prisoners and missing, which is only roughly the same thing.

### Scripted plans, rules as they are now

| Battle | Historical winner wins | Killed and wounded A / B, game | History A / B | Lost in flight A / B, game | Prisoners A / B, history | Length, game (history), turns | Key place, game (history), turn |
|---|---|---|---|---|---|---|---|
| Rymnik | 17 of 20 ✓ | 17% ✗ / 18% ✓ | 2-4% / 10-20% | 16% ✗ / 29% ✗ | 0% / 0-5% | 13 ✓ (12-18) | Tyrgokukoli camp: never ✗ (2-8) |
| The Tidone (first day of the Trebbia) | 19 of 20 ✓ | 21%  / 23% ✗ | not known / 5-6% | 11%  / 26% ✗ | not known / 6-7% | 18 ✓ (16-18) | Sarmato: 7 ✓ (9-11) |
| Austerlitz: the Pratzen heights | 0 of 20 ✗ | 30% ~ / 23% ✓ | 11-13% / 17-20% | 32% ✗ / 12% ✓ | 0-1% / 12-16% | 15 ✓ (11-15) | The Pratzen height: 5 ✓ (3-6) |
| Auerstedt: Hassenhausen | 2 of 20 ✗ | 23% ✓ / 20% ✓ | 26-27% / 18-25% | 37% ✗ / 21% ✗ | 0-1% / 5-7% | 25 ✓ (21-25) | Hassenhausen: 1 ✓ (3-8) |
| Borodino: the Raevsky redoubt | 20 of 20 ✓ | 16% ✓ / 38% ✓ | 20-26% / 28-36% | 19% ✗ / 12% ~ | 0-1% / 1-2% | 15 ✓ (12-20) | Raevsky redoubt: 11 ✓ (12-18) |
| Salamanca (Los Arapiles) | 15 of 20 ✓ | 26% ~ / 27% ~ | 10-11% / 12-20% | 21% ✗ / 18% ✓ | 0-1% / 12-16% | 14 ✓ (13-20) | Monte de Azán, west end: 10 ✓ (4-7) |
| Waterloo: the centre | 20 of 20 ✓ | 36% ✓ / 11% ~ | 27-36% / 19-21% | 24% ~ / 5% ✓ | 3-11% / 4-5% | 16 ✓ (18-20) | La Haye Sainte: 15 ✓ (13-16) |
| Ikan: the breakout | 19 of 20 ✓ | 5% ✓ / 28% ✗ | 2-20% / 80-88% | 3% ✓ / 16% ✗ | 0-2% / 0-1% | 18 ✓ (17-18) | set by the script |

A is the side at the bottom of the map.

### Scripted plans, with the two general changes of section 2

| Battle | Historical winner wins | Killed and wounded A / B, game | History A / B | Lost in flight A / B, game | Prisoners A / B, history | Length, game (history), turns | Key place, game (history), turn |
|---|---|---|---|---|---|---|---|
| Rymnik | 20 of 20 ✓ | 12% ~ / 17% ✓ | 2-4% / 10-20% | 13% ✗ / 19% ✗ | 0% / 0-5% | 12 ✓ (12-18) | Tyrgokukoli camp: never ✗ (2-8) |
| The Tidone (first day of the Trebbia) | 20 of 20 ✓ | 24%  / 30% ✗ | not known / 5-6% | 3%  / 13% ~ | not known / 6-7% | 17 ✓ (16-18) | Sarmato: 7 ✓ (9-11) |
| Austerlitz: the Pratzen heights | 20 of 20 ✓ | 29% ~ / 31% ~ | 11-13% / 17-20% | 6% ~ / 6% ~ | 0-1% / 12-16% | 15 ✓ (11-15) | The Pratzen height: 5 ✓ (3-6) |
| Auerstedt: Hassenhausen | 0 of 20 ✗ | 17% ~ / 21% ✓ | 26-27% / 18-25% | 28% ✗ / 8% ✓ | 0-1% / 5-7% | 23 ✓ (21-25) | Hassenhausen: 1 ✓ (3-8) |
| Borodino: the Raevsky redoubt | 20 of 20 ✓ | 12% ~ / 31% ✓ | 20-26% / 28-36% | 7% ~ / 8% ~ | 0-1% / 1-2% | 12 ✓ (12-20) | Raevsky redoubt: 12 ✓ (12-18) |
| Salamanca (Los Arapiles) | 20 of 20 ✓ | 25% ~ / 26% ✓ | 10-11% / 12-20% | 9% ~ / 12% ✓ | 0-1% / 12-16% | 14 ✓ (13-20) | Monte de Azán, west end: 10 ✓ (4-7) |
| Waterloo: the centre | 20 of 20 ✓ | 37% ✓ / 10% ~ | 27-36% / 19-21% | 15% ✓ / 3% ✓ | 3-11% / 4-5% | 15 ✓ (18-20) | La Haye Sainte: 15 ✓ (13-16) |
| Ikan: the breakout | 18 of 20 ✓ | 6% ✓ / 25% ✗ | 2-20% / 80-88% | 0% ✓ / 16% ✗ | 0-2% / 0-1% | 18 ✓ (17-18) | set by the script |

### Computer against computer, rules as they are now

| Battle | Historical winner wins | Killed and wounded A / B, game | History A / B | Lost in flight A / B, game | Prisoners A / B, history | Length, game (history), turns | Key place, game (history), turn |
|---|---|---|---|---|---|---|---|
| Rymnik | 5 of 20 ✗ | 19% ✗ / 20% ✓ | 2-4% / 10-20% | 18% ✗ / 27% ✗ | 0% / 0-5% | 11 ✓ (12-18) | Tyrgokukoli camp: never ✗ (2-8) |
| The Tidone (first day of the Trebbia) | 18 of 20 ✓ | 1%  / 2% ✓ | not known / 5-6% | 0%  / 1% ~ | not known / 6-7% | 18 ✓ (16-18) | Sarmato: never ✗ (9-11) |
| Austerlitz: the Pratzen heights | 1 of 20 ✗ | 13% ✓ / 10% ~ | 11-13% / 17-20% | 38% ✗ / 9% ✓ | 0-1% / 12-16% | 18 ✓ (11-15) | The Pratzen height: 7 ✓ (3-6) |
| Auerstedt: Hassenhausen | 20 of 20 ✓ | 1% ✗ / 3% ✗ | 26-27% / 18-25% | 3% ✓ / 5% ✓ | 0-1% / 5-7% | 24 ✓ (21-25) | Hassenhausen: 1 ✓ (3-8) |
| Borodino: the Raevsky redoubt | 20 of 20 ✓ | 21% ✓ / 23% ✓ | 20-26% / 28-36% | 20% ✗ / 23% ✗ | 0-1% / 1-2% | 15 ✓ (12-20) | Raevsky redoubt: 9 ✓ (12-18) |
| Salamanca (Los Arapiles) | 3 of 20 ✗ | 18% ~ / 16% ✓ | 10-11% / 12-20% | 30% ✗ / 16% ✓ | 0-1% / 12-16% | 16 ✓ (13-20) | Monte de Azán, west end: 6 ✓ (4-7) |
| Waterloo: the centre | 4 of 20 ✗ | 29% ✓ / 26% ✓ | 27-36% / 19-21% | 17% ~ / 15% ~ | 3-11% / 4-5% | 10 ~ (18-20) | La Haye Sainte: 4 ~ (13-16) |
| Ikan: the breakout | 10 of 20 ~ | 3% ✓ / 31% ✗ | 2-20% / 80-88% | 3% ✓ / 29% ✗ | 0-2% / 0-1% | 17 ✓ (17-18) | set by the script |

### Computer against computer, with the changes

| Battle | Historical winner wins | Killed and wounded A / B, game | History A / B | Lost in flight A / B, game | Prisoners A / B, history | Length, game (history), turns | Key place, game (history), turn |
|---|---|---|---|---|---|---|---|
| Rymnik | 4 of 20 ✗ | 15% ✗ / 23% ✓ | 2-4% / 10-20% | 12% ✗ / 14% ~ | 0% / 0-5% | 9 ✓ (12-18) | Tyrgokukoli camp: never ✗ (2-8) |
| The Tidone (first day of the Trebbia) | 13 of 20 ✓ | 20%  / 22% ✗ | not known / 5-6% | 16%  / 10% ✓ | not known / 6-7% | 18 ✓ (16-18) | Sarmato: 5 ~ (9-11) |
| Austerlitz: the Pratzen heights | 4 of 20 ✗ | 16% ✓ / 13% ~ | 11-13% / 17-20% | 24% ✗ / 6% ~ | 0-1% / 12-16% | 15 ✓ (11-15) | The Pratzen height: 7 ✓ (3-6) |
| Auerstedt: Hassenhausen | 11 of 20 ~ | 10% ✗ / 8% ~ | 26-27% / 18-25% | 13% ✗ / 8% ✓ | 0-1% / 5-7% | 24 ✓ (21-25) | Hassenhausen: 1 ✓ (3-8) |
| Borodino: the Raevsky redoubt | 20 of 20 ✓ | 14% ~ / 16% ~ | 20-26% / 28-36% | 10% ~ / 16% ✗ | 0-1% / 1-2% | 12 ✓ (12-20) | Raevsky redoubt: 9 ✓ (12-18) |
| Salamanca (Los Arapiles) | 5 of 20 ✗ | 18% ~ / 17% ✓ | 10-11% / 12-20% | 19% ✗ / 12% ✓ | 0-1% / 12-16% | 14 ✓ (13-20) | Monte de Azán, west end: 6 ✓ (4-7) |
| Waterloo: the centre | 3 of 20 ✗ | 25% ✓ / 21% ✓ | 27-36% / 19-21% | 12% ✓ / 5% ✓ | 3-11% / 4-5% | 9 ~ (18-20) | La Haye Sainte: 4 ~ (13-16) |
| Ikan: the breakout | 7 of 20 ~ | 5% ✓ / 34% ~ | 2-20% / 80-88% | 0% ✓ / 39% ✗ | 0-2% / 0-1% | 17 ✓ (17-18) | set by the script |

### All runs in one view

| Way of command | Rules | Players | Right winner | close | off | wrong |
|---|---|---|---|---|---|---|
| orders | now | script | 6 of 8 | 32 | 6 | 15 |
| orders | now | computer | 3 of 8 | 28 | 8 | 17 |
| orders | changed | script | 7 of 8 | 32 | 13 | 8 |
| orders | changed | computer | 2 of 8 | 25 | 14 | 14 |
| as a general (g.staff) | now | script | 4 of 8 | 22 | 12 | 19 |
| as a general (g.staff) | now | computer | 2 of 8 | 20 | 15 | 18 |
| as a general (g.staff) | changed | script | 4 of 8 | 24 | 15 | 14 |
| as a general (g.staff) | changed | computer | 4 of 8 | 25 | 13 | 15 |

### Commanding as a general (g.staff), scripted plans, rules as they are now

| Battle | Historical winner wins | Killed and wounded A / B, game | History A / B | Lost in flight A / B, game | Prisoners A / B, history | Length, game (history), turns | Key place, game (history), turn |
|---|---|---|---|---|---|---|---|
| Rymnik | 0 of 20 ✗ | 19% ✗ / 22% ✓ | 2-4% / 10-20% | 11% ✗ / 21% ✗ | 0% / 0-5% | 12 ✓ (12-18) | Tyrgokukoli camp: never ✗ (2-8) |
| The Tidone (first day of the Trebbia) | 17 of 20 ✓ | 22%  / 41% ✗ | not known / 5-6% | 14%  / 14% ~ | not known / 6-7% | 17 ✓ (16-18) | Sarmato: never ✗ (9-11) |
| Austerlitz: the Pratzen heights | 0 of 20 ✗ | 40% ✗ / 15% ✓ | 11-13% / 17-20% | 15% ✗ / 4% ~ | 0-1% / 12-16% | 9 ✓ (11-15) | The Pratzen height: 3 ✓ (3-6) |
| Auerstedt: Hassenhausen | 0 of 20 ✗ | 12% ~ / 24% ✓ | 26-27% / 18-25% | 27% ✗ / 6% ✓ | 0-1% / 5-7% | 21 ✓ (21-25) | Hassenhausen: 1 ✓ (3-8) |
| Borodino: the Raevsky redoubt | 16 of 20 ✓ | 36% ~ / 37% ✓ | 20-26% / 28-36% | 7% ~ / 10% ~ | 0-1% / 1-2% | 13 ✓ (12-20) | Raevsky redoubt: 11 ✓ (12-18) |
| Salamanca (Los Arapiles) | 0 of 20 ✗ | 40% ✗ / 15% ✓ | 10-11% / 12-20% | 16% ✗ / 6% ~ | 0-1% / 12-16% | 8 ~ (13-20) | Monte de Azán, west end: never ✗ (4-7) |
| Waterloo: the centre | 20 of 20 ✓ | 18% ~ / 9% ~ | 27-36% / 19-21% | 34% ✗ / 5% ✓ | 3-11% / 4-5% | 12 ~ (18-20) | La Haye Sainte: never ✗ (13-16) |
| Ikan: the breakout | 13 of 20 ✓ | 5% ✓ / 43% ~ | 2-20% / 80-88% | 1% ✓ / 19% ✗ | 0-2% / 0-1% | 17 ✓ (17-18) | set by the script |

### The same, with the changes

| Battle | Historical winner wins | Killed and wounded A / B, game | History A / B | Lost in flight A / B, game | Prisoners A / B, history | Length, game (history), turns | Key place, game (history), turn |
|---|---|---|---|---|---|---|---|
| Rymnik | 20 of 20 ✓ | 9% ~ / 27% ✓ | 2-4% / 10-20% | 0% ✓ / 11% ~ | 0% / 0-5% | 8 ~ (12-18) | Tyrgokukoli camp: never ✗ (2-8) |
| The Tidone (first day of the Trebbia) | 20 of 20 ✓ | 11%  / 45% ✗ | not known / 5-6% | 0%  / 3% ✓ | not known / 6-7% | 12 ✓ (16-18) | Sarmato: never ✗ (9-11) |
| Austerlitz: the Pratzen heights | 0 of 20 ✗ | 42% ✗ / 13% ✓ | 11-13% / 17-20% | 9% ~ / 0% ✗ | 0-1% / 12-16% | 8 ~ (11-15) | The Pratzen height: 3 ✓ (3-6) |
| Auerstedt: Hassenhausen | 0 of 20 ✗ | 11% ~ / 29% ✓ | 26-27% / 18-25% | 17% ✗ / 0% ~ | 0-1% / 5-7% | 20 ✓ (21-25) | Hassenhausen: 1 ✓ (3-8) |
| Borodino: the Raevsky redoubt | 8 of 20 ~ | 34% ✓ / 31% ✓ | 20-26% / 28-36% | 5% ~ / 6% ✓ | 0-1% / 1-2% | 12 ✓ (12-20) | Raevsky redoubt: 11 ✓ (12-18) |
| Salamanca (Los Arapiles) | 0 of 20 ✗ | 34% ✗ / 11% ✓ | 10-11% / 12-20% | 11% ✗ / 4% ~ | 0-1% / 12-16% | 7 ~ (13-20) | Monte de Azán, west end: never ✗ (4-7) |
| Waterloo: the centre | 20 of 20 ✓ | 21% ✓ / 9% ~ | 27-36% / 19-21% | 26% ~ / 4% ✓ | 3-11% / 4-5% | 11 ~ (18-20) | La Haye Sainte: never ✗ (13-16) |
| Ikan: the breakout | 13 of 20 ✓ | 6% ✓ / 49% ~ | 2-20% / 80-88% | 0% ✓ / 16% ✗ | 0-2% / 0-1% | 17 ✓ (17-18) | set by the script |

### The same mode, computer against computer, rules as they are now

| Battle | Historical winner wins | Killed and wounded A / B, game | History A / B | Lost in flight A / B, game | Prisoners A / B, history | Length, game (history), turns | Key place, game (history), turn |
|---|---|---|---|---|---|---|---|
| Rymnik | 3 of 20 ✗ | 32% ✗ / 22% ✓ | 2-4% / 10-20% | 20% ✗ / 13% ~ | 0% / 0-5% | 10 ✓ (12-18) | Tyrgokukoli camp: never ✗ (2-8) |
| The Tidone (first day of the Trebbia) | 1 of 20 ✗ | 27%  / 17% ✗ | not known / 5-6% | 28%  / 5% ✓ | not known / 6-7% | 13 ✓ (16-18) | Sarmato: 5 ~ (9-11) |
| Austerlitz: the Pratzen heights | 1 of 20 ✗ | 35% ✗ / 22% ✓ | 11-13% / 17-20% | 27% ✗ / 7% ~ | 0-1% / 12-16% | 8 ~ (11-15) | The Pratzen height: 3 ✓ (3-6) |
| Auerstedt: Hassenhausen | 16 of 20 ✓ | 19% ~ / 31% ✓ | 26-27% / 18-25% | 12% ✗ / 19% ✗ | 0-1% / 5-7% | 18 ✓ (21-25) | Hassenhausen: 1 ✓ (3-8) |
| Borodino: the Raevsky redoubt | 6 of 20 ✗ | 36% ~ / 35% ✓ | 20-26% / 28-36% | 21% ✗ / 10% ~ | 0-1% / 1-2% | 10 ✓ (12-20) | Raevsky redoubt: never ✗ (12-18) |
| Salamanca (Los Arapiles) | 8 of 20 ~ | 25% ~ / 33% ~ | 10-11% / 12-20% | 17% ✗ / 17% ✓ | 0-1% / 12-16% | 9 ~ (13-20) | Monte de Azán, west end: 7 ✓ (4-7) |
| Waterloo: the centre | 20 of 20 ✓ | 37% ✓ / 15% ✓ | 27-36% / 19-21% | 21% ~ / 10% ~ | 3-11% / 4-5% | 8 ✗ (18-20) | La Haye Sainte: never ✗ (13-16) |
| Ikan: the breakout | 10 of 20 ~ | 10% ✓ / 42% ~ | 2-20% / 80-88% | 1% ✓ / 16% ✗ | 0-2% / 0-1% | 17 ✓ (17-18) | set by the script |

### The same mode, computer against computer, with the changes

| Battle | Historical winner wins | Killed and wounded A / B, game | History A / B | Lost in flight A / B, game | Prisoners A / B, history | Length, game (history), turns | Key place, game (history), turn |
|---|---|---|---|---|---|---|---|
| Rymnik | 5 of 20 ✗ | 31% ✗ / 25% ✓ | 2-4% / 10-20% | 12% ✗ / 6% ✓ | 0% / 0-5% | 9 ✓ (12-18) | Tyrgokukoli camp: never ✗ (2-8) |
| The Tidone (first day of the Trebbia) | 0 of 20 ✗ | 29%  / 20% ✗ | not known / 5-6% | 19%  / 0% ~ | not known / 6-7% | 12 ✓ (16-18) | Sarmato: 5 ~ (9-11) |
| Austerlitz: the Pratzen heights | 1 of 20 ✗ | 39% ✗ / 23% ✓ | 11-13% / 17-20% | 14% ✗ / 0% ✗ | 0-1% / 12-16% | 8 ~ (11-15) | The Pratzen height: 3 ✓ (3-6) |
| Auerstedt: Hassenhausen | 12 of 20 ✓ | 15% ~ / 31% ✓ | 26-27% / 18-25% | 9% ~ / 7% ✓ | 0-1% / 5-7% | 16 ✓ (21-25) | Hassenhausen: 1 ✓ (3-8) |
| Borodino: the Raevsky redoubt | 8 of 20 ~ | 38% ~ / 39% ✓ | 20-26% / 28-36% | 13% ✗ / 3% ✓ | 0-1% / 1-2% | 8 ~ (12-20) | Raevsky redoubt: never ✗ (12-18) |
| Salamanca (Los Arapiles) | 15 of 20 ✓ | 25% ~ / 34% ~ | 10-11% / 12-20% | 5% ✓ / 8% ~ | 0-1% / 12-16% | 8 ~ (13-20) | Monte de Azán, west end: 7 ✓ (4-7) |
| Waterloo: the centre | 20 of 20 ✓ | 37% ✓ / 15% ✓ | 27-36% / 19-21% | 11% ✓ / 4% ✓ | 3-11% / 4-5% | 7 ✗ (18-20) | La Haye Sainte: never ✗ (13-16) |
| Ikan: the breakout | 14 of 20 ✓ | 11% ✓ / 43% ~ | 2-20% / 80-88% | 0% ✓ / 12% ✗ | 0-2% / 0-1% | 17 ✓ (17-18) | set by the script |

### What decided it

| Battle | In history | In the scripted game | Main error |
|---|---|---|---|
| Rymnik | Tyrgokukoli taken, then the entrenchment stormed | the wood attacked in two waves | The camp falls late or never: the squares fight round it instead of standing on its tile. The winners lose four times too many. |
| The Tidone (first day of the Trebbia) | fresh columns arriving from 13:00 | Bagration's attack late in the day | Losses about four times too high: one game day of fighting at full strength for ten hours. |
| Austerlitz: the Pratzen heights | the height taken and held against Kamensky | height taken on time, then lost to counterattacks (kept after the change) | The French win the height on time but cannot hold it under the present rules: beaten regiments melt while running although no enemy horse is near. |
| Auerstedt: Hassenhausen | squares and the village held, both wings counterattack | village held to turn 21, then the French counterattack broke | The scripted French counterattack breaks on fresh Prussian lines. Prussia is played by a plain stand-in here, so test again with the real regiments. |
| Borodino: the Raevsky redoubt | guns, then foot and horse together | guns breach on turn 6, foot and horse in on turns 9-12 | The redoubt falls a little early (turn 11-12, about 14:55; history 15:30). |
| Salamanca (Los Arapiles) | the leading French division destroyed | west end taken by turn 10, Clauzel's counterstroke costly | The winners lose more than twice too many; the leading French division falls too slowly. |
| Waterloo: the centre | Allied line unbroken until evening | French army breaks after the cavalry charges, before the Guard goes in | The French break an hour or more before the Guard would attack, and the Allies lose too few. |
| Ikan: the breakout | the relief met the survivors | 3-4 of 6 platoons reach the relief | The Cossacks lose about 25-30% killed and wounded instead of 80-88%: in the game a platoon that breaks runs north and survives; at Ikan the wounded kept walking and firing. |

### Limits of this comparison
- Borodino: the historical losses are for the whole day, the game shows 90 minutes. Its loss marks mean little.
- Austerlitz, Salamanca and Waterloo: losses are for the whole army, the game shows part of it.
- Rymnik: the Ottoman losses are the winner's claims.
- Ikan: Kokand losses are counted against 10,000 men, the Russian estimate; history gives 200 to 2,000. In this battle the "computer" rows still use the script for the Cossacks' breakout, because the computer does not know that it should leave.
- Austrian, Prussian, Dutch and German regiments are played by stand-ins (section 4). The Prussian and Austrian line is a plain six-man regiment with morale 4 and no traits.
- An earlier version of my scripts had an error: orders that named tiles never ended, so later phases were not played, and all eight winners came out right. The tables here are from the corrected scripts. I did not adjust the scripts to the results afterwards.

## 2. The errors that repeat, and the smallest changes

**1. Beaten men die although nobody chases them.** In `resolve`, `if (chased) hurt(u, 1)` costs a running regiment one man-point per turn whenever any enemy is near. Change: only when an enemy regiment of **horse** is next to it or engaged with it. This is also what the sources describe: pursuit was cavalry work.

**2. Armies fight on too long.** `YIELD = .5` in `sim.js` (used in `breakOf`): an army gives way only after losing half. In these battles the beaten side had lost about 12-45%, prisoners included. Change: `.4`.

| Scripted plans, 12 games each | Right winner | close | off | wrong |
|---|---|---|---|---|
| As now | 6 of 8 | 33 | 5 | 15 |
| Only pursuit by horse | 6 of 8 | 32 | 9 | 12 |
| Only YIELD .4 | 6 of 8 | 31 | 11 | 11 |
| Both (YIELD .4) | 7 of 8 | 32 | 13 | 8 |
| Both, YIELD .35 | 7 of 8 | 31 | 14 | 8 |
| Both, YIELD .3 | 7 of 8 | 32 | 10 | 11 |

The gain is in the badly wrong values, which fall from 15 to 8, and in Austerlitz, which gets the right winner. The number of close values does not rise.

**3. The computer will not cross a stream.** In `ai.js`, function `spot` takes .5 off stream and ford tiles and .25 off any tile that stops a unit. At the Tidone and at Auerstedt the attacker then stands still all day. Change: apply the .5 only when an enemy is within 2 tiles, and lower the .25 to .05. This applies to the older way of command only. It makes these two battles real fights. It also takes Auerstedt from a hollow 20-0 to 11-9.

**4. Not fixed: losses are still too high, mostly for the winner.** A turn stands for 5 minutes at Borodino and 45 at the Tidone, but a volley does the same harm. Where a turn is long, too many men fall per turn. A damage factor per map would fix it, but that is close to tuning each battle, so I did not try it.

**5. Not fixed: the computer does not know the plan.** Left alone it finds the right winner in 3 of 8 battles (2 with the changes). Ship the scripts in `battles.js` as the enemy's "historical plan".

**The new way of command (g.staff)** is less accurate at present: 4 of 8 winners with scripts. Battles end too soon (Austerlitz on turn 8-9, Salamanca on 7-8) because every regiment now fires or charges every turn, not only those given an order. Part of the error is mine: the script is passed on as plain "go there" orders, and attacks and squares are left to the colonels. The change for streams does not touch this mode.

**Price of the changes for ordinary games.** 12 games per pair of nations, very noisy: before, France won 31%, Britain 69%, the Ottomans 47%, Russia 53%; after, 36%, 75%, 50%, 39%. Prices must be measured again with many more games before this goes in. These runs were made on an earlier version of the rules.

## 3. New game code needed
All of it is inert unless a map asks for it. `hooks.py` holds the exact edits used in the tests, `play.js` the rest.
1. **Fixed deployment**: place units, formation, facing, name and men from `sides[].units`.
2. **Late arrivals** (`late`): on the given turn, on the given tile or the nearest free one in that row. All but Rymnik, Borodino, Salamanca and Waterloo.
3. **Standing still and lost general** (`setup.still`, `setup.noGeneral`): units that may not act on turns 1-2; a side without a general for some turns, each regiment losing one point of order when it happens. Austerlitz; Auerstedt and Salamanca.
4. **Squares that advance** (`rules.squaresAdvance`): 1 tile per turn, and they may charge foot. Rymnik only. Source: Science of Victory, "Карей, марш! Ступай! Атакуй! В штыки!". Without it the Rymnik script wins 0 of 12 games, with either set of general rules.
5. **A breached work becomes a hill** (`rules.breachedWorkBecomesHill`): once guns have worn it down, horse may enter. Borodino.
6. **Exit, replacement, own breaking point** (`rules.exit`, `replace`, `givesWayAt`): Ikan. Cossack platoons leave at the top two rows from turn 13; 3 of 6 out wins, 2 is a draw; a beaten Kokand unit is replaced after 3 turns; neither side gives way.
7. **Historical plan for the enemy** (`script`): function `orders` in `play.js` is a working reader.
8. **Clock and scale line on screen**: "1 turn = 20 minutes, 1 regiment = 1 brigade". It differs from battle to battle.

## 4. Regiments from other countries
| Key used here | Needed | Stand-in now | Battles |
|---|---|---|---|
| auLine | Austrian or Hungarian line: steady, average fire, slow | gbPort, morale 4, no traits | Rymnik, Tidone, Austerlitz |
| auRaw | Austrian depot or newly raised battalions: weak nerve | gbPort | Austerlitz |
| auGren | Hungarian or combined grenadiers | ruGren | Rymnik, Tidone |
| auJag | Jägers with rifles, open order | ruJag | Tidone |
| auHus, auDrag, auGun | Hussars; dragoons; 6-pounder battery | ruHus, ruDrag, ruSix | Rymnik, Tidone, Austerlitz |
| prLine, prGren | Prussian musketeers of 1806: fast volleys, rigid line, poor in villages; grenadiers | gbPort (morale 4, no traits), gbLine | Auerstedt |
| prCuir, prDrag, prHus, prGun | Heavy horse, dragoons, hussars, 12-pounder batteries | ruCuir, ruDrag, ruHus, ruSix | Auerstedt |
| dbLine, nsLine, hnLine, dbCar | Netherlands line, Nassau, Hanoverian Landwehr, Netherlands carabiniers | gbPort, ruDrag | Waterloo |

Seven battles play with France, Britain, Russia and the Ottomans plus stand-ins. Borodino, Salamanca and Ikan need no stand-in at all. Auerstedt should wait for Prussia. Rymnik needs the Austrian keys too, for Coburg's squares.

## 5. Not verified
- **Pictures**: Wikimedia Commons refused most requests. Only the Rymnik portrait page was opened. For the others the file name comes from Wikipedia; artist, year and licence must be checked on the file page. No picture was found for Ikan.
- **Maps**: six 19th-century sheets were looked at (Rymnik, Trebbia, Austerlitz, Borodino, Salamanca, Waterloo); not Auerstedt. None exists for Ikan as far as I found.
- **Strengths of single regiments** are rounded and partly my estimate, above all at Borodino (phase strengths) and Rymnik (Ottoman numbers).
- **Science of Victory** quotations come from a Wikisource text marked as not proofread. Wellington, Napoleon, Davout, Grattan and Macdonald were read in scans' machine text; I corrected obvious scanning errors such as "liane" for "flanc".
- Several loss figures are from Wikipedia, as marked in `losses`.
- Ikan was judged by a Russian account of 1895. Look for a Kazakh or Kokand source before release.

# The battles

## 1. Rymnik, 22 September 1789 (11 September O.S.)

**Principle.** March by night, strike before you are expected, and beat separate camps one after another with squares that cover each other.

**Place and weather.** Wallachia, today Romania. Fair; time of the attack about 06:00 (Russian Wikipedia). No better weather source found. In the game: fair.

**Scale.** 1 tile = about 500 m, 1 turn = 40 min, start 06:00, 18 turns. 1 allied regiment = 1,000-1,500 men; 1 Ottoman regiment = 2,500-3,000 men on paper.

### Map
```
SS...................
SS....WWWWW..........
.SS..WWWWWWW.........
.SS..WWWWWWWH........
..S..WWWWWWWH........
..S...HHHHHHH...VV...
................VV...
..........C....C.....
.....V....CC.SSS.SS..
.....................
...C.........C..CC...
...CC...........CC...
.....................
.....................
.....................
```
Up on the map: north is down (the map is turned: the allies attack upward, to the south). Goals: Tyrgokukoli camp (16,6; 1 a turn); The unfinished entrenchment (9,5; 2 a turn); Coburg's ground (4,11; 1 a turn).

**Compared with.** Plan No. 8, "Battle of Rymnik, 11 September 1789", Russian 19th-century plan (another: https://runivers.ru/upload/iblock/d7e/127013.png). https://commons.wikimedia.org/wiki/File:%D0%9F%D0%BB%D0%B0%D0%BD_%D1%81%D1%80%D0%B0%D0%B6%D0%B5%D0%BD%D0%B8%D1%8F_%D0%BF%D1%80%D0%B8_%D0%A0%D1%8B%D0%BC%D0%BD%D0%B8%D0%BA%D0%B5.png Looked at. Matches: Tyrgokukoli in the west, the wood with the entrenchment along its edge in the centre, Martinesti in the east, Suvorov west and Coburg north-east of him. Differs: by the plan's own scale the wood front is about 1.4 km and the camp about 3.4 km west of it; the game has 4 km and 2 km.

**Simplified.**
- The front of the wood is stretched almost three times so that nine regiments can hold it
- The broken valley between Coburg and the wood is left out
- Bokza and the Kayata wood are reduced to single tiles
- The camp at Martinesti is off the map; its horse is already on the way

### Suvorov and Coburg (Russia, Austria)
Real strength: 25,000 allies (Suvorov about 7,000 of them). Real losses: Russians 45 killed, 133 wounded (Suvorov's report); allies together about 700, under 1,000 (Wikipedia).

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| S1 | 2 jäger battalions, square of the first line | ruLine+drill | 1100 | 14,11 | square, up |
| S2 | Fanagoria grenadiers (2 battalions) | ruGren | 1100 | 15,12 | square, up |
| S3 | Combined grenadiers, 2nd/3rd battalions (Khastatov) | ruGren | 1100 | 17,11 | square, up |
| S4 | Smolensk musketeers, square | ruLine | 1000 | 16,13 | square, up |
| S5 | Rostov musketeers, square | ruLine | 1000 | 18,12 | square, up |
| S6 | Russian field guns | ruSix | 120 | 16,12 | default, up |
| K1 | Carabineers: Ryazan, Chernigov, Starodub (12 squadrons, Burnashev) | ruDrag | 800 | 17,13 | default, up |
| K2 | Kaiser and Barco hussars (Greven, Matyashovsky) | auHus (ruHus) | 500 | 19,13 | default, up |
| K3 | Two Don Cossack regiments and Arnauts | ruCos | 600 | 20,12 | default, up |
| C1 | Coburg: infantry square | auLine (gbPort) | 1500 | 2,12 | square, up |
| C2 | Coburg: infantry square | auLine (gbPort) | 1500 | 4,12 | square, up |
| C3 | Coburg: infantry square | auLine (gbPort) | 1500 | 6,12 | square, up |
| C4 | Coburg: infantry square | auLine (gbPort) | 1500 | 8,12 | square, up |
| C5 | Coburg: second line square | auLine (gbPort) | 1500 | 3,13 | square, up |
| C6 | Coburg: second line square | auLine (gbPort) | 1500 | 5,13 | square, up |
| C7 | Coburg: grenadier square | auGren (ruGren) | 1500 | 7,13 | square, up |
| C8 | Coburg: light infantry | auLine (gbPort) | 900 | 9,13 | square, up |
| C9 | Austrian guns | auGun (ruSix) | 200 | 5,12 | default, up |
| CA | Austrian guns | auGun (ruSix) | 200 | 7,12 | default, up |
| CB | Coburg: hussars, left | auHus (ruHus) | 1000 | 1,13 | default, up |
| CC | Coburg: hussars, right | auHus (ruHus) | 1000 | 10,13 | default, up |
| CD | Coburg: reserve horse | auDrag (ruDrag) | 1000 | 6,14 | default, up |

### Koca Yusuf Pasha (Ottoman Empire)
Real strength: Up to 100,000 Ottomans on paper; the number that fought is unknown. Real losses: More than 5,000 dead on the field, 10,000 in all (Suvorov's report); 15,000-20,000 (Wikipedia). Both come from the winner.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| T1 | Hadji Soytar: camp foot | otSek | 2500 | 16,5 | line, down |
| T2 | Hadji Soytar: camp foot | otSek | 2500 | 17,6 | line, down |
| T3 | Hadji Soytar: camp foot | otIrr | 2500 | 16,6 | line, down |
| T4 | Hadji Soytar: horse | otDeli | 2500 | 14,6 | default, down |
| T5 | Hadji Soytar: horse | otDeli | 2500 | 19,6 | default, down |
| T6 | Camp guns | otGun | 150 | 15,5 | mass, down |
| V1 | Vizier's horse | otSip | 2500 | 3,7 | default, down |
| V2 | Vizier's horse | otDeli | 2500 | 4,6 | default, down |
| V3 | Vizier's horse | otDeli | 2500 | 6,7 | default, down |
| V4 | Vizier's horse | otTat | 2500 | 8,7 | default, down |
| V5 | Vizier's horse | otTat | 2500 | 2,8 | default, down |
| V6 | Vizier's horse | otSip | 2500 | 7,6 | default, down |
| V7 | Vizier's horse | otDeli | 2500 | 0,8 | default, down |
| M1 | Horse from Martinesti (5-6,000) | otSip | 2500 | 12,6 | default, down |
| M2 | Horse from Martinesti | otDeli | 2500 | 13,5 | default, down |
| J1 | Janissaries at the wood | otJan | 3000 | 7,5 | line, down |
| J2 | Janissaries at the wood | otJan | 3000 | 8,5 | line, down |
| J3 | Janissaries at the wood | otJan | 3000 | 9,5 | line, down |
| J4 | Janissaries at the wood | otJan | 3000 | 11,5 | line, down |
| J5 | Janissaries at the wood | otJan | 3000 | 12,4 | line, down-right |
| J6 | Levies in the wood | otIrr | 2500 | 10,4 | line, down |
| J7 | Arnauts in the wood | otArn | 2000 | 6,4 | open, down |
| J8 | Guns of the entrenchment | otGun | 150 | 10,5 | mass, down |
| J9 | Guns of the entrenchment | otGun | 150 | 6,5 | mass, down |

### Winning
An army that gives way loses. Otherwise, at the end of turn 18, the side with more points from the goals wins. Special rules: squaresAdvance [1,0]. 

### Briefing
The Grand Vizier has four camps and four times your men, but they lie hours apart. You have marched all night. Fall on Tyrgokukoli first, in squares, then turn against the wood where the janissaries dig. Keep Coburg standing beside you until you do. Do not chase: the next camp matters more.

### The plan, step by step
- Turns 1-6: six squares in two lines go straight at Tyrgokukoli; the horse waits behind and then rides round the flank.
- Do not follow the men who run. Suvorov let them go.
- Turns 7-10: wheel left towards the wood and close the gap to Coburg, whose squares have stood alone against the Vizier's horse.
- Turns 11-18: advance together. Guns first at the unfinished entrenchment, then foot in front and horse over the low bank.

**What went differently.** The plan held. The hardest hours were Coburg's, attacked by 20,000 and then 40,000 horse by Suvorov's count. The surprise at the end was that cavalry, not foot, jumped the entrenchment first.

**End screen.** By nightfall the Ottoman army had dissolved. Suvorov reported 178 Russians killed and wounded; the allies lost under 1,000. He put Ottoman losses at 10,000, later writers at 15,000 or more. No Ottoman return was found, so treat these as the winner's numbers.

### In their own words
> Я велел ей дать золотой мост, дирекция моя была важнее сего
>
> I ordered it to be given a golden bridge; my direction was more important than this.

Alexander Suvorov. Report on Rymnik, 11 September 1789 O.S., in Papers of Prince Potemkin-Tauride 1788-1789, issue VII, St Petersburg 1894, pp. 274-280, within pp. 274-280 (exact page not seen; read in an online transcript). http://wars175x.narod.ru/dc22.html Written: days after. Translation: my own. On enemy foot that was getting away.

> Неможно довольно описать сего приятного зрелища, как наша кавалерия перескочила их невозвышенный ретраншамент
>
> One cannot sufficiently describe that pleasant sight, how our cavalry leapt over their low entrenchment.

Alexander Suvorov. Report on Rymnik, 11 September 1789 O.S., in Papers of Prince Potemkin-Tauride 1788-1789, issue VII, St Petersburg 1894, pp. 274-280, within pp. 274-280 (exact page not seen; read in an online transcript). http://wars175x.narod.ru/dc22.html Written: days after. Translation: my own.

> Баталия в поле; линиею против регулярных; кареями против басурман.
>
> Battle in the field: in line against regulars, in squares against the "Basurmans" [Muslims].

Alexander Suvorov. Suvorov, Science of Victory (Наука побеждать), online text without page numbers; Wikisource marks it as not proofread. https://ru.wikisource.org/wiki/Наука_побеждать_(Суворов) Written: about 1795-96, six years later. Translation: my own. "Basurman" is a slur of the time; explain it on screen.

**Doubtful, do not use as fact.**
- "The greater the enemy, the more they will fall over one another": reported by Longworth as something Suvorov is supposed to have said.

### Picture
- https://commons.wikimedia.org/wiki/Special:FilePath/%D0%A1%D1%83%D0%B2%D0%BE%D1%80%D0%BE%D0%B2%20%D0%A0%D1%8B%D0%BC%D0%BD%D0%B8%D0%BA.jpg Artist: Not named on the part of the page read. Year: 1870. Public domain (tag seen on the Commons page). page opened: engraved portrait with the victory at Rymnik in the centre, Hermitage
- https://commons.wikimedia.org/wiki/Special:FilePath/%D0%A1%D1%80%D0%B0%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5%20%D0%BF%D1%80%D0%B8%20%D0%A0%D1%8B%D0%BC%D0%BD%D0%B8%D0%BA%D0%B5.%20%D0%93%D1%80%D0%B0%D0%B2%D1%8E%D1%80%D0%B0.jpg Artist: I. Mark. Year: not verified. Expected public domain (18th/19th-century engraving). Uploader page and licence tag not opened: Wikimedia Commons refused further requests.

## 2. The Tidone (first day of the Trebbia), 17 June 1799

**Principle.** Speed is a weapon: a small force holds, and each fresh column goes in as it arrives, so that the enemy is beaten before he is complete.

**Place and weather.** West of Piacenza, Italy. Fair and hot in most retellings; not verified. In the game: fair.

**Scale.** 1 tile = about 400 m, 1 turn = 45 min, start 08:00, 18 turns. 1 regiment = 900-1,900 men (one French demi-brigade or 2-3 battalions).

### Map
```
.......R.......
..W....R....W..
.......R..V....
SSSFSSSBSSSFSSS
.......R...V...
..C....R....C..
..CC..VRV..CC..
.......R.......
...W...R...W...
.......R.......
......VRV......
```
Up on the map: north is left (up is east, towards Piacenza). Goals: Tidone bridge (7,3; 1 a turn); Sarmato (7,6; 1 a turn); Castel San Giovanni (7,10; 2 a turn).

**Compared with.** "Schlacht an der Trebbia, am 17. 18. 19. u. 20. Juni 1799", German 19th-century plan. https://commons.wikimedia.org/wiki/File:The_battle_of_the_Trebbia_(1799)_map.jpg Looked at. It shows the Tidone running north-south with the Piacenza road over the bridge at Ponte Tidone, as in the game. Its west edge is just beyond the bridge, so Sarmato and Castel San Giovanni could not be checked on it.

**Simplified.**
- The Po, on the French right, is left out
- Sarmato and Castel San Giovanni stand on the straight main road at rounded distances
- Only units that reached the field in time are used

### Suvorov, Ott and Melas (Russia, Austria)
Real strength: Ott about 5,500 at 08:00, growing to about 14,000 by evening (sum of the game regiments, not a source figure). Real losses: Not given in the sources read.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| O1 | Nádasdy infantry (Ott) | auLine (gbPort) | 1300 | 6,6 | line, up |
| O2 | Austrian line (Ott) | auLine (gbPort) | 1300 | 8,6 | line, up |
| O3 | d'Aspre jägers | auJag (ruJag) | 900 | 11,4 | open, up |
| O4 | Austrian battery at Sarmato | auGun (ruSix) | 120 | 7,6 | mass, up |
| O5 | Austrian hussars | auHus (ruHus) | 900 | 4,7 | default, up |
| X1 | Chasteler's advance guard | auGren (ruGren) | 1000 | 7,10 turn 8 | default, up |
| X2 | Chasteler's advance guard | auLine (gbPort) | 1000 | 8,10 turn 8 | default, up |
| X3 | Melas: three battalions | auLine (gbPort) | 1300 | 7,10 turn 10 | default, up |
| X4 | Archduke Joseph hussars (Melas) | auHus (ruHus) | 900 | 6,10 turn 10 | default, up |
| K1 | Don Cossacks (Suvorov) | ruCos | 900 | 12,10 turn 11 | default, up |
| K2 | Don Cossacks (Suvorov) | ruCos | 900 | 2,10 turn 11 | default, up |
| B1 | Bagration jägers | ruJag | 500 | 6,10 turn 12 | default, up |
| B2 | Combined grenadiers | ruGren | 900 | 8,10 turn 12 | default, up |
| B3 | Combined grenadiers | ruGren | 900 | 7,10 turn 13 | default, up |
| B4 | Next Russian musketeers up the road | ruLine | 1200 | 7,10 turn 14 | default, up |

### Rusca, Victor, Dombrowski (France, Poles)
Real strength: 18,700 French and Poles. Real losses: About 1,000 killed and wounded and 1,200 prisoners.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| V1 | 5th Line (Victor) | frLine | 1300 | 4,1 | default, down |
| V2 | 39th Line (Victor) | frLine | 1225 | 5,1 | default, down |
| V3 | 92nd Line (Victor) | frLine | 1240 | 4,2 | default, down |
| V4 | 93rd Line (Victor) | frLine | 1265 | 5,2 | default, down |
| V5 | 99th Line (Victor) | frLine | 1320 | 6,1 | default, down |
| R1 | 17th Light (Rusca) | frLeg | 1880 | 7,2 | default, down |
| R2 | 55th Line (Rusca) | frLine | 886 | 8,1 | default, down |
| R3 | 97th Line (Rusca) | frLine | 1760 | 8,2 | default, down |
| D1 | 8th Light (Dombrowski) | frLeg | 893 | 11,2 | default, down |
| D2 | Polish Legion | frPol | 1000 | 12,2 | default, down |
| D3 | Polish Legion | frPol | 1000 | 13,2 | default, down |
| A1 | 11th and 12th Line (Salme) | frLine | 1390 | 6,0 | default, down |
| A2 | 15th Light (Salme) | frLeg | 1340 | 8,0 | default, down |
| G1 | French field guns | frSix | 120 | 7,1 | default, down |
| G2 | French horse guns | frHorse | 100 | 9,1 | default, down |
| H1 | 16th and 19th Dragoons | frDrag | 800 | 10,1 | default, down |
| H2 | Chasseurs | frHus | 700 | 3,1 | default, down |

### Winning
An army that gives way loses. Otherwise, at the end of turn 18, the side with more points from the goals wins. Special rules: none. 

### Briefing
Ott's Austrians are alone on the Tidone and three French divisions are coming. Suvorov is on the road with men who have marched for days in the heat. Give ground slowly, save your battery, and hold Castel San Giovanni. From one o'clock help arrives in pieces. Throw each piece in.

### The plan, step by step
- Turns 1-9: Ott holds at Sarmato, then yields.
- Turn 8 (13:00): Chasteler's advance guard comes up; form a second line.
- Turns 10-12: Melas and the Cossacks arrive; put the Cossacks on both wings.
- Turn 12 on: Bagration arrives. Attack at once along the whole front without waiting for the tail.
- Turns 14-18: push the French back over the river before dark.

**What went differently.** Macdonald wrote that his generals had orders not to fight that day, and that Victor stayed at Piacenza. Three French divisions fought without one commander.

**End screen.** Firing ended about 21:00 with the French back behind the Tidone. They lost about 1,000 killed and wounded and 1,200 prisoners; no separate allied figure for this day was found. Two harder days followed on the Trebbia before Macdonald retreated.

### In their own words
> All had orders not to fight; Rusca, notwithstanding the remonstrances of General Charpentier, insisted upon trying to force the passage of the Tidone; he partly succeeded, but was soon repulsed, in spite of the support of the two other divisions

Étienne Macdonald. Recollections of Marshal Macdonald, London 1893, p. 98. https://archive.org/details/recollectionsofm00macduoft Written: long after (about 25 years). Translation: published translation, 1893.

> It was clear that the enemy, too, had made forced marches

Étienne Macdonald. Recollections of Marshal Macdonald, London 1893, p. 100. https://archive.org/details/recollectionsofm00macduoft Written: long after (about 25 years). Translation: published translation, 1893.

> Три воинские искусства. Первое — глазомер: как в лагерь стать, как идти, где атаковать, гнать и бить. Второе — быстрота.
>
> Three arts of war. First, the eye: how to pitch camp, how to march, where to attack, to chase and to beat. Second, speed.

Alexander Suvorov. Suvorov, Science of Victory (Наука побеждать), section XII; Wikisource marks it as not proofread. https://ru.wikisource.org/wiki/Наука_побеждать_(Суворов) Written: about 1795-96, before the battle. Translation: my own.

**Doubtful, do not use as fact.**
- "The head does not wait for the tail" and "Macdonald has not even twenty men; attack with God" (to Bagration): later tradition, no contemporary source found.

### Picture
- https://commons.wikimedia.org/wiki/Special:FilePath/Suvorov%20Trebbia.jpg Artist: Alexander von Kotzebue. Year: 19th century; exact year not verified. Expected public domain: the artist died in 1889. Uploader page and licence tag not opened: Wikimedia Commons refused further requests.

## 3. Austerlitz: the Pratzen heights, 2 December 1805

**Principle.** Let the enemy weaken his centre to turn your flank, then strike the centre with everything at the right moment.

**Place and weather.** Moravia, today Czech Republic. Fog in the valleys, clearing during the morning. In the game: fog.

**Scale.** 1 tile = about 200 m, 1 turn = 10 min, start 09:00, 18 turns. 1 regiment = 1 real French regiment (about 1,500 men) or 2-3 allied battalions.

### Map
```
..........R..........
.C........R......CC..
..........R..........
..........R.....HH...
....HHH...R....HHHH..
...HHHHH..R...HHHHH..
...HHHHH..R...HHHHH..
....HHH..RR....HHH...
.........R...........
........VV....C......
..CC....VV...........
.........R.......CC..
.........R...........
.........R...........
SSSSSSSSSBSSSSSSSSSSS
```
Up on the map: north is left (the French attack upward, to the east). Goals: Staré Vinohrady (5,5; 1 a turn); The Pratzen height (16,5; 2 a turn); Pratzen village (9,9; 1 a turn).

**Compared with.** A. K. Johnston, "Battle of Austerlitz", sheet 32 of the atlas to Alison's History of Europe (catalogue date 1852; dealers give 1848). https://davidrumsey.oldmapsonline.org/maps/629f7d33-dfdf-4d7f-96eb-47cec42bee21 Looked at in a dealer's scan (https://antique-prints-maps.com/acatalog/Battle-of-Austerlitz-2-December--1805--9003018.html). Matches: Pratzen village on the western slope, Soult below it, allied columns strung along the plateau going south-west. The sheet draws one broken plateau; the game draws two equal hills. Their names come from French Wikipedia.

**Simplified.**
- Only the centre: Lannes, Murat, Bernadotte, the Guard and the fight at Telnitz are left out
- Both heights are drawn the same size
- The Russian Guard's counterattack in the afternoon is not included

### Soult under Napoleon (France)
Real strength: Soult's two divisions, about 16,000-20,000 here; 73,000 in the whole army. Real losses: Whole battle: 1,305 killed, 6,940 wounded, 573 prisoners.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| H1 | 10th Light (Morand, Saint-Hilaire) | frLeg | 1400 | 13,12 | default, up |
| H2 | 14th Line (Thiébault) | frLine | 1400 | 12,12 | default, up |
| H3 | 36th Line (Thiébault) | frLine | 1400 | 14,12 | default, up |
| H4 | 43rd Line (Varé) | frLine | 1500 | 11,13 | default, up |
| H5 | 55th Line (Varé) | frLine | 1500 | 13,13 | default, up |
| D1 | 24th Light (Schiner, Vandamme) | frLeg | 1500 | 5,12 | default, up |
| D2 | 4th Line (Vandamme) | frLine | 1600 | 4,12 | default, up |
| D3 | 28th Line (Vandamme) | frLine | 1600 | 6,12 | default, up |
| D4 | 46th Line (Vandamme) | frLine | 1600 | 5,13 | default, up |
| D5 | 57th Line (Vandamme) | frLine | 1600 | 7,13 | default, up |
| G1 | Twelve-pounders with Soult | frGun | 130 | 9,12 | default, up |
| G2 | Divisional guns | frSix | 130 | 8,13 | default, up |
| Q1 | Dragoons of Boyé | frDrag | 1000 | 2,12 | default, up |

### Kolowrat, Miloradovich, Kamensky (Austria, Russia)
Real strength: About 16,000 here; 73,000-89,000 in the whole army. Real losses: Whole battle: about 15,000 killed and wounded, 12,000 prisoners.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| M1 | Novgorod and Apsheron musketeers (Miloradovich) | ruLine | 1300 | 9,8 | march, right |
| M2 | Little Russia grenadiers | ruGren | 1300 | 9,7 | march, down |
| M3 | Smolensk musketeers | ruLine | 1300 | 8,8 | march, right |
| A1 | Austrian brigade Rottermund | auLine (gbPort) | 1500 | 10,5 | march, right |
| A2 | Austrian brigade Rottermund | auLine (gbPort) | 1500 | 10,4 | march, right |
| A3 | Austrian brigade Jurczik | auRaw (gbPort) | 1500 | 9,4 | march, right |
| A4 | Austrian brigade Jurczik | auRaw (gbPort) | 1500 | 10,3 | march, right |
| A5 | Austrian depot battalions | auRaw (gbPort) | 1500 | 10,2 | march, down |
| W1 | Heavy battery | ruGun | 200 | 9,5 | default, down |
| W2 | Austrian guns | auGun (ruSix) | 200 | 11,4 | default, down |
| W3 | Battery | ruSix | 200 | 10,1 | default, down |
| Q1 | Archduke John dragoons | auDrag (ruDrag) | 600 | 7,3 | default, down |
| N1 | Outposts on Staré Vinohrady | ruJag | 700 | 5,7 | open, down |
| K1 | Fanagoria grenadiers (Kamensky II) | ruGren | 1700 | 20,5 turn 4 | default, down |
| K2 | Ryazhsk musketeers (Kamensky II) | ruLine | 1700 | 20,6 turn 4 | default, down |
| K3 | Kamensky's guns | ruSix | 200 | 20,4 turn 5 | default, down |

### Winning
An army that gives way loses. Otherwise, at the end of turn 18, the side with more points from the goals wins. Special rules: none. Set-up only: allied foot starts in march column and may not act on turns 1-2 (the heavy guns on turn 1).

### Briefing
The Allies are marching off the Pratzen heights to turn your right. Their centre is a column on a road. The fog hides Saint-Hilaire and Vandamme at the foot of the slope. Go up now, take both heights before they can form, and hold them when Kamensky turns back.

### The plan, step by step
- Turn 1: both divisions advance in columns through the fog.
- Saint-Hilaire (right) to the Pratzen height, Vandamme (left) to Staré Vinohrady. Do not stop at the village.
- Turns 3-6: on the crest, form line against troops still in march column.
- Turns 6-10: hold the height against Kamensky from the south and the Austrians in front.
- Then turn south and close the ring.

**What went differently.** Kamensky turned back on his own judgement and nearly threw Saint-Hilaire off the height about 10:00. The matter was decided about 11:00.

**End screen.** By eleven the Allied army was cut in two. The French lost about 8,800 in the whole battle, the Allies about 15,000 killed and wounded and 12,000 prisoners. The bulletin's claim that thousands drowned in the lakes is not believed today.

### In their own words
> Les positions que nous occupons sont formidables; et, pendant qu'ils marcheront pour tourner ma droite, ils me présenteront le flanc.
>
> The positions we occupy are formidable; and while they march to turn my right, they will present me their flank.

Napoleon. Correspondance de Napoléon Ier, vol. XI, no. 9533, proclamation of 1 December 1805, p. 440-441. https://archive.org/details/correspondancede11napouoft Written: on the spot. Translation: my own. Read to the army the evening before.

> Avant demain au soir, cette armée est à moi.
>
> Before tomorrow evening that army is mine.

Napoleon. 30th Bulletin, Correspondance, vol. XI, p. 448. https://archive.org/details/correspondancede11napouoft Written: days after. Translation: my own. The bulletin is propaganda, printed after the victory.

> Soldats, je suis content de vous.
>
> Soldiers, I am pleased with you.

Napoleon. Correspondance, vol. XI, no. 9537, 3 December 1805, p. 443-444. https://archive.org/details/correspondancede11napouoft Written: on the spot. Translation: my own.

**Doubtful, do not use as fact.**
- "Never interrupt your enemy when he is making a mistake": no contemporary source.
- "How long to the heights?" "Less than twenty minutes, sire": Ségur, written much later.
- "One sharp blow and the war is over": only in modern books.

### Picture
- https://commons.wikimedia.org/wiki/Special:FilePath/La%20bataille%20d'Austerlitz.%202%20decembre%201805%20(Fran%C3%A7ois%20G%C3%A9rard).jpg Artist: François Gérard. Year: c. 1810. Expected public domain: the artist died in 1837. Uploader page and licence tag not opened: Wikimedia Commons refused further requests.

## 4. Auerstedt: Hassenhausen, 14 October 1806

**Principle.** An outnumbered corps of all arms holds one strong point, squares against horse, until each arriving division lengthens the line, and then attacks on both wings.

**Place and weather.** Saxony, Germany. Thick fog until about 09:00-10:00. In the game: fog.

**Scale.** 1 tile = about 200 m, 1 turn = 15 min, start 07:00, 24 turns. 1 regiment = 1 real French regiment (1,600-1,900) or 2 Prussian battalions.

### Map
```
..........R..........
..CC......R......C...
..........R....VV....
.........VR..........
SSSFSSSSSSBSSSFSSSSS.
...VV.....R..........
..........R..........
..HH......R.......HH.
.HHHH....VVV......HH.
.HHH......R....VV....
..........R..........
...VV.....R..........
....W.....R......WW..
....W.....R......W...
..........R..........
```
Up on the map: north is left (the French face up, west). Goals: Hassenhausen (10,8; 2 a turn); Spielberg (15,9; 1 a turn); The Sonnekuppe (2,8; 1 a turn).

**Compared with.** "The Battle of Auerstadt, 1806", plate XIII of A. G. von Groß, Historisch-Militairischer Atlas (19th century). Another: Davout's own report, https://archive.org/details/oprationsdu3ecor00davo. https://maproom.org/00/51/present.php?m=0133 NOT compared: the sheet could not be viewed. The layout follows Davout's printed report: the main road, Hassenhausen, Spielberg on the French right, the Sonnekuppe on the left.

**Simplified.**
- The Lissbach is a straight stream
- Poppel, Taugwitz and Rehehausen are single tiles
- Prussian reserves that never fought are left out, except the third division

### Davout (France)
Real strength: 26,000 (Davout's report). Real losses: 7,052 (English Wikipedia); French Wikipedia has 4,350.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| U1 | 25th Line (Gudin) | frLine | 1900 | 12,9 | default, up |
| U2 | 85th Line (Gudin) | frLine | 1800 | 11,9 | default, up |
| U3 | 21st Line (Gudin) | frLine | 1900 | 11,10 | default, up |
| U4 | 12th Line (Gudin) | frLine | 1700 | 10,10 | default, up |
| P1 | Guns of Gudin | frGun | 150 | 12,10 | default, up |
| L1 | 1st, 2nd and 12th Chasseurs | frHus | 1300 | 14,10 | default, up |
| F1 | 33rd Line (Friant) | frLine | 1600 | 13,14 turn 7 | default, up |
| F2 | 48th Line (Friant) | frLine | 1600 | 14,14 turn 7 | default, up |
| F3 | 108th Line (Friant) | frLine | 1700 | 15,14 turn 7 | default, up |
| F4 | 111th Line (Friant) | frLine | 1800 | 16,14 turn 7 | default, up |
| F5 | Guns of Friant | frSix | 120 | 12,14 turn 7 | default, up |
| Y1 | 13th Light (Morand) | frLeg | 1300 | 6,14 turn 14 | default, up |
| Y2 | 51st Line (Morand) | frLine | 1700 | 7,14 turn 14 | default, up |
| Y3 | 61st Line (Morand) | frLine | 1700 | 5,14 turn 14 | default, up |
| Y4 | 30th Line (Morand) | frLine | 1700 | 8,14 turn 14 | default, up |
| Y5 | 17th Line (Morand) | frLine | 1700 | 7,14 turn 15 | default, up |
| Y6 | Guns of Morand | frSix | 120 | 9,14 turn 14 | default, up |

### Brunswick (Prussia)
Real strength: 54,000 foot and 12,000 horse by Davout's report; modern totals are lower (not checked) and the reserve hardly fought. Real losses: About 10,000 killed and wounded, 3,000 prisoners, 115 guns (Davout's report).

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| B1 | Blücher's advance squadrons | prHus (ruHus) | 1400 | 13,4 | default, down |
| B2 | Dragoons (Blücher) | prDrag (ruDrag) | 1400 | 15,3 | default, down |
| B3 | Cuirassiers (Blücher) | prCuir (ruCuir) | 1200 | 16,3 | default, down |
| B4 | Hussars (Blücher) | prHus (ruHus) | 1200 | 17,2 | default, down |
| C1 | Schmettau division | prLine (gbPort) | 1500 | 11,3 | default, down |
| C2 | Schmettau division | prLine (gbPort) | 1500 | 12,3 | default, down |
| C3 | Schmettau division | prLine (gbPort) | 1500 | 11,2 | default, down |
| C4 | Schmettau division | prLine (gbPort) | 1500 | 12,2 | default, down |
| C5 | Schmettau: grenadiers | prGren (gbLine) | 1500 | 13,2 | default, down |
| C6 | Schmettau batteries | prGun (ruSix) | 200 | 11,1 | default, down |
| E1 | Wartensleben division | prLine (gbPort) | 1500 | 7,0 turn 6 | default, down |
| E2 | Wartensleben division | prLine (gbPort) | 1500 | 8,0 turn 6 | default, down |
| E3 | Wartensleben division | prLine (gbPort) | 1500 | 9,0 turn 6 | default, down |
| E4 | Wartensleben division | prLine (gbPort) | 1500 | 6,0 turn 6 | default, down |
| E5 | Wartensleben: grenadiers | prGren (gbLine) | 1500 | 7,0 turn 7 | default, down |
| E6 | Wartensleben batteries | prGun (ruSix) | 200 | 9,0 turn 7 | default, down |
| O1 | Orange division | prLine (gbPort) | 1500 | 5,0 turn 13 | default, down |
| O2 | Orange division | prLine (gbPort) | 1500 | 6,0 turn 13 | default, down |
| O3 | Orange division | prLine (gbPort) | 1500 | 12,0 turn 13 | default, down |
| O4 | Orange division | prLine (gbPort) | 1500 | 13,0 turn 13 | default, down |
| O5 | Orange batteries | prGun (ruSix) | 200 | 10,0 turn 13 | default, down |
| O6 | Reserve horse (Prince William) | prCuir (ruCuir) | 1200 | 4,0 turn 13 | default, down |

### Winning
An army that gives way loses. Otherwise, at the end of turn 24, the side with more points from the goals wins. Special rules: none. Set-up only: the Prussian side has no general on turns 10-16.

### Briefing
You are Davout, alone, with one division across the pass and two on the road. Out of the fog comes the main Prussian army. Hold Hassenhausen. Form squares against Blücher's horse. Friant goes right, Morand left. When both wings stand, attack.

### The plan, step by step
- Turns 1-4: Gudin takes Hassenhausen; the rest form squares on the right.
- Turns 5-13: one regiment in the village, the others in line beside it.
- Turn 7: Friant arrives; send him right, to Spielberg.
- Turn 14: Morand arrives; he goes left, in squares when the horse comes.
- Turns 15-24: Friant forward first, then the centre, then Morand.

**What went differently.** The Prussians had no orders for about an hour and a half after Brunswick and Schmettau were shot, and sent their divisions in one by one. Bernadotte, within reach, did not come.

**End screen.** Davout beat more than twice his number and took 115 guns. His corps lost between 4,350 and 7,052, about a quarter by the higher figure. The Prussians lost about 10,000 and 3,000 prisoners. Napoleon at first told the public that Davout had only faced part of their army.

### In their own words
> Pas un seul carré ne fut entamé!
>
> Not a single square was broken!

Louis-Nicolas Davout. Opérations du 3e corps 1806-1807: rapport du maréchal Davout, Paris 1896, p. 40. https://archive.org/details/oprationsdu3ecor00davo Written: within months. Translation: my own.

> Ce maréchal a déployé une bravoure distinguée et de la fermeté de caractère, première qualité d'un homme de guerre.
>
> This marshal showed distinguished courage and firmness of character, the first quality of a man of war.

Napoleon. 5th Bulletin of the Grande Armée, 15 October 1806, Correspondance, vol. XIII, p. 357. https://archive.org/details/correspondanced13napo Written: on the spot. Translation: my own. The same bulletin hides that Davout met the main army.

**Doubtful, do not use as fact.**
- "Your marshal must be seeing double": told in later books; no contemporary source found.

### Picture
- https://commons.wikimedia.org/wiki/Special:FilePath/Davout-a-auerstaedt.jpg Artist: not verified. Year: not verified. not verified. Uploader page and licence tag not opened: Wikimedia Commons refused further requests.

## 5. Borodino: the Raevsky redoubt, 7 September 1812 (26 August O.S.)

**Principle.** Mass the guns on one point, breach it, and send foot and horse together at the moment the fire has done its work.

**Place and weather.** West of Moscow. Fair; heavy smoke and dust. In the game: fair.

**Scale.** 1 tile = about 150 m, 1 turn = 5 min, start 14:00, 20 turns. 1 regiment = about 1,000-1,300 men; the strengths for this one phase are estimates.

### Map
```
.....R...............
.....R......W........
......R..............
.......R.....V.......
.......R.............
.......R..HHH........
..V.....R.HEH........
........R.HEH.....VV.
.........R.H......VV.
SSSS......R....SSSSSS
..........R..........
..........R..........
..........R..........
VV........R..........
VV........R..........
```
Up on the map: north is left (the French attack upward, to the east). Goals: Raevsky redoubt (11,6; 2 a turn); Its parapet (11,7; 1 a turn); The Gorki road behind (7,3; 1 a turn).

**Compared with.** A. K. Johnston, "Battle of Borodino", sheet 64 of the atlas to Alison's History of Europe (catalogue date 1852; dealers give 1848). https://oldmapsonline.org/maps/56904e20-f453-406d-81a7-0ec5a3dd30cc Looked at in a dealer's scan (https://antique-prints-maps.com/acatalog/Battle-of-Borodino-7th-September-1812-8996798.html). Matches: the redoubt between a stream in front and a ravine behind, Raevsky's corps behind the ravine, Semenovskoe to the south, the Gorki road to the north-east. The sheet shows the morning, not 14:00.

**Simplified.**
- 90 minutes of a twelve-hour battle
- The redoubt is three earthwork tiles on a knoll
- The flèches and Utitsa are off the map

### Eugène, Caulaincourt (France and allies)
Real strength: About 21,000 in the game (estimate); whole army not checked here. Real losses: Whole day: about 28,000-34,000.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| A1 | 9th Line (Broussier) | frLine | 1300 | 7,12 | default, up |
| A2 | 35th and 53rd Line (Broussier) | frLine | 1300 | 8,12 | default, up |
| A3 | 18th Light (Broussier) | frLeg | 1200 | 9,12 | default, up |
| M1 | 17th Line (Morand) | frLine | 1300 | 11,12 | default, up |
| M2 | 30th Line (Morand) | frLine | 1300 | 12,12 | default, up |
| M3 | 13th Light (Morand) | frLeg | 1200 | 13,12 | default, up |
| E1 | 12th and 21st Line (Gérard) | frLine | 1300 | 14,12 | default, up |
| E2 | 127th Line (Gérard) | frLine | 1200 | 15,12 | default, up |
| E3 | 7th Light (Gérard) | frLeg | 1200 | 16,12 | default, up |
| L1 | Chastel light horse | frHus | 1000 | 4,12 | default, up |
| L2 | Chastel light horse | frLancer | 900 | 5,12 | default, up |
| W1 | Watier cuirassiers (Caulaincourt) | frCuir | 1000 | 12,14 | default, up |
| W2 | Defrance carabiniers and cuirassiers | frCuir | 900 | 14,14 | default, up |
| T1 | Thielmann: Saxon and Polish cuirassiers | frCuir | 1000 | 17,13 | default, up |
| T2 | Rozniecki: Polish lancers | frLancer | 900 | 18,13 | default, up |
| G1 | Eugène's guns | frGun | 250 | 9,10 | mass, up |
| G2 | Eugène's guns | frGun | 250 | 8,10 | mass, up |
| G3 | Sorbier: Guard twelve-pounders | frGun | 250 | 12,11 | mass, up |
| G4 | Sorbier: Guard twelve-pounders | frGun | 250 | 13,11 | mass, up |
| G5 | Horse guns of the cavalry corps | frSix | 250 | 14,10 | mass, up |
| G6 | Howitzers | frHow | 200 | 11,10 | mass, up |

### Barclay de Tolly, Likhachev (Russia)
Real strength: About 23,000 in the game (estimate); whole army not checked here. Real losses: Whole day: about 44,000.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| K1 | 24th division (Likhachev) | ruLine | 1200 | 11,7 | line, down |
| K2 | 24th division (Likhachev) | ruLine | 1200 | 11,6 | line, down |
| K3 | 24th division jägers | ruJag | 1000 | 10,7 | open, down |
| K4 | 18 guns of the redoubt | ruGun | 250 | 11,7 | mass, down |
| O1 | 23rd division (Osterman) | ruLine | 1300 | 13,5 | col, down |
| O2 | 23rd division (Osterman) | ruLine | 1300 | 14,5 | col, down |
| O3 | 11th division (Osterman) | ruLine | 1300 | 13,4 | col, down |
| O4 | Pernov and Kexholm (Osterman) | ruGren | 1300 | 15,5 | col, down |
| P1 | 7th division (Kaptsevich) | ruLine | 1300 | 8,5 | col, down |
| P2 | 7th division (Kaptsevich) | ruLine | 1300 | 7,5 | col, down |
| Z1 | Preobrazhensky Guard | ruGuard | 2000 | 12,2 | col, down |
| Z2 | Semenovsky Guard | ruGuard | 2000 | 14,2 | col, down |
| R1 | II Cavalry Corps (Korff) | ruDrag | 1200 | 9,2 | default, down |
| R2 | III Cavalry Corps (Kreutz) | ruHus | 1100 | 7,2 | default, down |
| R3 | Chevalier Guard and Horse Guards | ruCuir | 900 | 11,1 | default, down |
| R4 | 1st Cuirassier division | ruCuir | 900 | 15,1 | default, down |
| Y1 | Batteries beside the redoubt | ruGun | 250 | 9,6 | mass, down |
| Y2 | Batteries beside the redoubt | ruSix | 250 | 15,6 | mass, down |
| Y3 | Batteries beside the redoubt | ruSix | 250 | 7,6 | mass, down |

### Winning
An army that gives way loses. Otherwise, at the end of turn 20, the side with more points from the goals wins. Special rules: breachedWorkBecomesHill true. 

### Briefing
The great redoubt has thrown you back twice today. Now every gun in reach bears on it. Let them work for twenty minutes. Then three divisions go at its face while Caulaincourt's cuirassiers ride round and in from behind. The Russian Guard waits in reserve.

### The plan, step by step
- Turns 1-4: guns only. Aim at the redoubt until the parapet is breached.
- Turn 5: Broussier, Morand and Gérard advance together.
- Turns 5-9: cuirassiers pass the redoubt on the French right and turn into it from behind.
- Turns 7-14: Thielmann's Saxons and Poles follow through the breach.
- After it falls: guns forward; keep horse in hand for the Russian cavalry.

**What went differently.** The horse did get in, at the cost of Caulaincourt's life, and the redoubt fell at 15:30. The Russian cavalry then stopped the pursuit. Napoleon kept back his Guard and the Russians left the field in order in the night.

**End screen.** The redoubt fell at half past three, after about ninety minutes. The day cost the French 28,000 to 34,000 men and the Russians about 44,000. The Russian army was not destroyed.

### In their own words
> Le tout se fera avec ordre et méthode et en ayant soin de tenir toujours une grande quantité de réserves.
>
> All is to be done with order and method, taking care always to keep a large quantity of reserves.

Napoleon. Order for the battle, Correspondance, vol. XXIV, p. 206-207. https://archive.org/details/correspondancede24napouoft Written: on the spot. Translation: my own.

> Soldats, voilà la bataille que vous avez tant désirée ! Désormais la victoire dépend de vous : elle nous est nécessaire.
>
> Soldiers, here is the battle you have so much desired! From now on victory depends on you; we need it.

Napoleon. Proclamation, 2 a.m., 7 September 1812, Correspondance, vol. XXIV, no. 19182, p. 207. https://archive.org/details/correspondancede24napouoft Written: on the spot. Translation: my own.

> Бой яростный и ужасный не продолжался более получаса: сопротивление встречено отчаянное, возвышение отнято, орудия возвращены
>
> The furious and terrible fight lasted no more than half an hour: we met desperate resistance, the height was taken back, the guns recovered.

Alexei Yermolov. Notes of A. P. Yermolov 1798-1826 (online edition), p. 190-191 of that edition. http://militera.lib.ru/memo/russian/ermolov_ap/04.html Written: long after. Translation: my own. On the Russian counterattack of the late morning, before this scenario begins.

**Doubtful, do not use as fact.**
- "Brothers, behind us is Moscow!" (Likhachev): only in later accounts.
- "A walk into Hell" (Barclay): secondary quotation; original not found.

### Picture
- https://commons.wikimedia.org/wiki/Special:FilePath/Adam-Borodino%20French%20cuirassiers.jpg Artist: Adam (first name and year not verified; probably Albrecht Adam, 1786-1862). Year: not verified. Expected public domain by age. Uploader page and licence tag not opened: Wikimedia Commons refused further requests.
- https://commons.wikimedia.org/wiki/Special:FilePath/Vereshagin.Napoleon%20near%20Borodino.jpg Artist: Vasily Vereshchagin. Year: 1897. Expected public domain: the artist died in 1904. Uploader page and licence tag not opened: Wikimedia Commons refused further requests.

## 6. Salamanca (Los Arapiles), 22 July 1812

**Principle.** Wait behind the ridge until a marching enemy stretches too far, then strike the head and side of his column at once.

**Place and weather.** Spain. Hot and dusty after a storm in the night. In the game: fair.

**Scale.** 1 tile = about 250 m, 1 turn = 15 min, start 15:45, 20 turns. 1 regiment = 1 brigade or 1-2 French regiments (1,300-2,500 men).

### Map
```
WWW..WWWW..WWWW..WW..
.W....WW......WW.....
.....................
..........HHH........
........HHHHHHHH.....
...HH...HHHHHHHHHHH..
...HH.....HHHHHHHHH..
.....................
...........C.........
........VV......CC...
...HH...V............
...HH............H...
.....................
.CC.......R.....CC...
..........R..........
```
Up on the map: north is down (the map is turned: the Allies attack upward, to the south). Goals: Monte de Azán, west end (16,5; 1 a turn); Monte de Azán, centre (11,4; 2 a turn); Greater Arapile (3,5; 1 a turn).

**Compared with.** A. K. Johnston, "Battle of Salamanca", sheet 61 of the atlas to Alison's History of Europe (catalogue date 1852; dealers give 1848). Older still: Faden's plan of 1813, https://militarymaps.rct.uk/napoleonic-wars-1803-15/map-of-the-battle-of-salamanca-1812-salamanca-castille-and-leon-spain-40deg5800n-05deg3900w (not opened). https://community.oldmapsonline.org/cs/maps/2e92d005-108e-4059-9fcd-16910c34f445 Looked at in a dealer's scan (https://antique-prints-maps.com/acatalog/Battle-of-Salamanca-22-July-1812--8996800.html). Matches: Thomières in column at the west end of a long ridge, Pakenham coming down on his head, Arapiles village in the valley, the two Arapiles facing each other in the east. The wood south of the ridge is thinner in the game.

**Simplified.**
- The east of the field (Light and 1st Divisions, Foy) is left out
- The Lesser Arapile is two hill tiles

### Wellington (Britain, Portugal)
Real strength: 48,500 (whole army). Real losses: 5,173.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| P1 | Wallace: 45th, 88th, 74th (3rd Division) | gbLine | 1900 | 19,9 | default, up |
| P2 | Campbell: 5th, 77th, 83rd, 94th (3rd Division) | gbLine | 1900 | 20,9 | default, up |
| P3 | Power: Portuguese (3rd Division) | gbPort | 2000 | 19,10 | default, up |
| P4 | Bull and Douglas batteries | gbHorse | 150 | 18,10 | default, up |
| U1 | D'Urban and Arentschildt horse | gbDrag | 1000 | 20,8 | default, up |
| L1 | Le Marchant heavy dragoons (5th DG, 3rd and 4th D) | gbGreys | 1000 | 14,12 | default, up |
| L2 | G. Anson light dragoons | gbDrag | 750 | 16,12 | default, up |
| V1 | Greville (5th Division) | gbLine | 2200 | 12,10 | line, up |
| V2 | Pringle (5th Division) | gbLine | 2200 | 13,10 | line, up |
| V3 | Spry: Portuguese (5th Division) | gbPort | 2300 | 12,11 | default, up |
| C1 | Ellis: Fusiliers (4th Division) | gbLine | 1300 | 9,10 | line, up |
| C2 | Stubbs: Portuguese (4th Division) | gbPort | 2500 | 10,10 | line, up |
| C3 | W. Anson on the Lesser Arapile | gbLine | 1300 | 4,10 | line, up |
| K1 | Pack: Portuguese | gbPort | 1300 | 6,10 | default, up |
| K2 | Pack: Portuguese | gbPort | 1300 | 5,11 | default, up |
| S1 | Hulse (6th Division) | gbLine | 1500 | 10,12 | default, up |
| S2 | Hinde (6th Division) | gbLine | 1500 | 11,12 | default, up |
| S3 | Rezende: Portuguese (6th Division) | gbPort | 2500 | 9,12 | default, up |
| E1 | De Bernewitz (7th Division) | gbLine | 1700 | 8,13 | default, up |
| E2 | Collins: Portuguese (7th Division) | gbPort | 2200 | 9,13 | default, up |
| R1 | Bradford: Portuguese | gbPort | 1900 | 15,13 | default, up |
| G1 | Allied batteries | gbGun | 150 | 11,11 | default, up |
| G2 | Guns by the Lesser Arapile | gbGun | 150 | 5,10 | default, up |

### Marmont, then Clauzel (France)
Real strength: 47,000-49,600 (whole army). Real losses: 6,000-10,000 killed and wounded, about 7,000 prisoners.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| T1 | 101st Line (Thomières) | frLine | 2200 | 17,6 | march, right |
| T2 | 62nd Line and 1st Line (Thomières) | frLine | 2100 | 16,5 | march, right |
| Q1 | Curto light horse | frHus | 1900 | 18,4 | default, down |
| M1 | 15th Line (Maucune) | frLine | 1700 | 12,6 | default, down |
| M2 | 66th Line (Maucune) | frLine | 1700 | 13,6 | default, down |
| M3 | 82nd and 86th Line (Maucune) | frLine | 1600 | 12,5 | default, down |
| B1 | Brenier | frLine | 2200 | 10,3 | march, right |
| B2 | 17th Light (Brenier) | frLeg | 2100 | 9,3 | march, right |
| Z1 | 50th Line (Clauzel) | frLine | 1600 | 7,3 | col, down |
| Z2 | 59th Line (Clauzel) | frLine | 1600 | 6,3 | col, down |
| Z3 | 27th Line (Clauzel) | frLine | 1600 | 7,2 | col, down |
| Z4 | 25th Light (Clauzel) | frLeg | 1500 | 6,2 | col, down |
| N1 | 120th Line on the Greater Arapile (Bonet) | frLine | 1600 | 3,5 | line, down |
| N2 | 122nd Line (Bonet) | frLine | 1600 | 5,5 | col, down |
| N3 | 118th and 119th Line (Bonet) | frLine | 1600 | 5,4 | col, down |
| F1 | 47th and 70th Line (Ferey) | frLine | 1800 | 3,2 | col, down |
| F2 | 31st Light and 26th Line (Ferey) | frLine | 1800 | 4,1 | col, down |
| F3 | Ferey | frLine | 1800 | 5,1 | col, down |
| X1 | 2nd and 4th Light (Sarrut) | frLeg | 2500 | 1,2 | march, right |
| X2 | 36th Line and foreign battalion (Sarrut) | frLine | 2500 | 1,3 | march, right |
| Q2 | Boyer dragoons | frDrag | 1500 | 8,1 | default, down |
| G1 | Guns on the Greater Arapile | frGun | 200 | 4,5 | mass, down |
| G2 | Maucune's guns | frSix | 200 | 11,5 | mass, down |
| G3 | Horse guns | frHorse | 200 | 14,5 | limb, down |
| G4 | Divisional guns | frSix | 200 | 9,4 | limb, down |

### Winning
An army that gives way loses. Otherwise, at the end of turn 20, the side with more points from the goals wins. Special rules: none. Set-up only: the leading French divisions begin in march column, and the French side has no general on turns 2-8.

### Briefing
For days Marmont has marched beside you, trying to pass your right. Now his leading division has gone too far. Pakenham waits hidden in front of it. Send him across its head, then the 5th Division up the slope, then Le Marchant's heavy horse. Keep the 6th for the crisis.

### The plan, step by step
- Turn 1: 3rd Division and D'Urban's horse advance on the west end of the ridge, against Thomières in march column.
- Turn 4: 5th Division up the slope at Maucune; 4th Division beside it; Pack at the Greater Arapile.
- Turn 6: Le Marchant charges what the foot has shaken.
- Turn 8: 6th Division fills the gap when Clauzel strikes back.
- Then roll the ridge up from west to east.

**What went differently.** Marmont and then Bonet were wounded within the first hour. Pack failed at the Greater Arapile and the 4th Division was driven back, until the 6th restored the centre. Le Marchant was killed.

**End screen.** The French left was destroyed in about an hour and the army fled into the night. The Allies lost 5,173. The French lost 6,000 to 10,000 killed and wounded and about 7,000 prisoners. More would have been taken had the bridge at Alba de Tormes been held.

### In their own words
> This was not to be endured, and we fell upon him, turning his left flank; and I never saw an army receive such a beating.

Arthur Wellesley, Earl of Wellington. Letter to Sir Thomas Graham, Flores de Avila, 25 July 1812, Dispatches, vol. IX, p. 309-310. https://archive.org/details/dispatchesoffie09welluoft Written: days after.

> The extension of his line to his left, however, and its advance upon our right [...] gave me an opportunity of attacking him, for which I had long been anxious.

Arthur Wellesley, Earl of Wellington. Dispatch to Lord Bathurst, 24 July 1812, Dispatches, vol. IX, p. 302-304. https://archive.org/details/dispatchesoffie09welluoft Written: days after.

> Edward, move on with the 3rd Division — take the heights in your front — and drive everything before you.

Wellington to Pakenham, as told by William Grattan (88th Foot). Adventures with the Connaught Rangers, London 1902, p. 241-242. https://archive.org/details/adventureswithco00gratuoft Written: long after.

> Nothing is so rash or so contrary to principle, as to make a flank march before an army in position, especially when this army occupies heights at the foot of which you are forced to defile.

Napoleon (maxim XXX). The Officer's Manual: Napoleon's Maxims of War, Project Gutenberg 50750, Maxim XXX. https://www.gutenberg.org/ebooks/50750 Written: collected by others after his time in power. Translation: published translation.

**Doubtful, do not use as fact.**
- "He beat 40,000 men in 40 minutes": a saying of the time credited to various French officers; no first source found.

### Picture
- https://commons.wikimedia.org/wiki/Special:FilePath/The%2088th%20Foot%20at%20the%20Battle%20of%20Salamanca%2C%201812.jpg Artist: not verified. Year: not verified. not verified. Uploader page and licence tag not opened: Wikimedia Commons refused further requests.

## 7. Waterloo: the centre, 18 June 1815

**Principle.** Hide your line behind the crest, stop each attack as it comes over, and hold until your ally arrives.

**Place and weather.** South of Brussels. Dry after a night of rain; soft ground (not modelled). In the game: fair.

**Scale.** 1 tile = about 170 m, 1 turn = 20 min, start 13:30, 20 turns. 1 regiment = 1 brigade (about 2,000 men).

### Map
```
..........R.......WW.
.........VR..........
..........R..........
..........R..........
..........R..........
HHHHHHHHHHRHHHHHHHHHH
..........R..........
...VV.....V......VV..
...WW.....R......V...
...WW.....R....CC....
..CC...C..R...CCC....
..........R..........
..HHHH....R..HHHHH...
..........R..........
.........VR..........
```
Up on the map: north is up. Goals: The crossroads on the ridge (10,5; 3 a turn); La Haye Sainte (10,7; 1 a turn); Hougoumont (3,7; 1 a turn); Papelotte (17,7; 1 a turn).

**Compared with.** Alison's Atlas, sheet 106, A. K. Johnston, Blackwood, Edinburgh (19th century). https://commons.wikimedia.org/wiki/File:Battle_of_Waterloo%2C_18_June_1815_-_sheet_1st%2C_morning_of_the_battle_(Alison).jpg Looked at. Same order from west to east: Hougoumont, La Haye Sainte on the Charleroi road, Papelotte. By the sheet's scale Hougoumont is about 1.4 km west and Papelotte about 1.6 km east of La Haye Sainte; the game has 1.2 km for both. The ridge road runs slightly aslant on the sheet and straight here.

**Simplified.**
- Plancenoit and the Prussian attack are off the map: the clock stands for them
- Hougoumont is two buildings and a wood
- The wet ground is not modelled

### Napoleon and Ney (France)
Real strength: About 72,000 (whole army); about 47,000 in the game. Real losses: 24,000-26,000 killed and wounded, 8,000 prisoners; part of this fell to the Prussians.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| A1 | Quiot (I Corps) | frLine | 2200 | 11,13 | default, up |
| A2 | Bourgeois (I Corps) | frLine | 2100 | 12,13 | default, up |
| B1 | Donzelot, 1st brigade | frLeg | 2600 | 13,13 | default, up |
| B2 | Donzelot, 2nd brigade | frLine | 2600 | 14,13 | default, up |
| C1 | Marcognet, 1st brigade | frLine | 2000 | 15,13 | default, up |
| C2 | Marcognet, 2nd brigade | frLine | 2000 | 16,13 | default, up |
| D1 | Durutte, 1st brigade | frLine | 1900 | 18,12 | default, up |
| D2 | Durutte, 2nd brigade | frLine | 1900 | 19,12 | default, up |
| J1 | Bauduin (Jérôme) | frLeg | 2600 | 2,11 | default, up |
| J2 | Soye (Jérôme) | frLine | 2800 | 3,11 | default, up |
| F1 | Foy | frLine | 2500 | 5,11 | default, up |
| F2 | Foy | frLine | 2300 | 6,11 | default, up |
| H1 | Bachelu | frLine | 2000 | 7,13 | default, up |
| H2 | Bachelu | frLine | 2000 | 8,13 | default, up |
| K1 | Milhaud cuirassiers | frCuir | 1400 | 13,14 | default, up |
| K2 | Milhaud cuirassiers | frCuir | 1300 | 15,14 | default, up |
| K3 | Kellermann | frCuir | 1700 | 5,13 | default, up |
| K4 | Kellermann | frCuir | 1700 | 6,14 | default, up |
| L1 | Red Lancers of the Guard | frLancer | 900 | 14,14 | default, up |
| L2 | Chasseurs of the Guard | frHus | 1100 | 12,14 | default, up |
| L3 | Guard heavy horse | frDrag | 1600 | 7,14 | default, up |
| I1 | Middle Guard | frGuard | 2000 | 9,13 | default, up |
| I2 | Middle Guard | frGuard | 2000 | 11,14 | default, up |
| I3 | Old Guard | frGuard | 1800 | 8,14 | default, up |
| G1 | Grand battery | frGun | 300 | 12,11 | mass, up |
| G2 | Grand battery | frGun | 300 | 13,11 | mass, up |
| G3 | Grand battery | frSix | 300 | 14,11 | mass, up |
| G4 | Reille's guns | frSix | 250 | 7,11 | mass, up |

### Wellington (Britain, Netherlands, German states)
Real strength: About 68,000 (whole army); about 56,000 in the game. Real losses: About 17,000: 3,500 killed, 10,200 wounded, 3,300 missing.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| M1 | Maitland (Guards) | gbGuard | 2000 | 7,4 | line, down |
| M2 | Byng (Guards) at Hougoumont | gbGuard | 2000 | 3,7 | line, down |
| M3 | Nassau and Hanoverian jägers, Hougoumont wood | gbCac | 900 | 4,8 | open, down |
| H1 | Colin Halkett | gbLine | 2100 | 8,4 | line, down |
| H2 | Kielmansegge (Hanover) | hnLine (gbPort) | 3000 | 8,3 | square, down |
| H3 | Ompteda (King's German Legion) | gbLine | 1500 | 9,4 | line, down |
| H4 | 2nd Light Battalion KGL, La Haye Sainte | gbRifle | 400 | 10,7 | line, down |
| P1 | Kempt (Picton) | gbLine | 1900 | 11,4 | line, down |
| P2 | Pack (Picton) | gbHigh | 1700 | 12,4 | line, down |
| P3 | Best (Hanover) | hnLine (gbPort) | 2500 | 13,4 | line, down |
| P4 | Bylandt (Netherlands) | dbLine (gbPort) | 3200 | 12,6 | line, down |
| P5 | Vincke (Hanover) | hnLine (gbPort) | 2500 | 14,4 | col, down |
| N1 | Saxe-Weimar (Nassau) at Papelotte | nsLine (gbPort) | 2700 | 17,7 | line, down |
| N2 | Kruse (Nassau) | nsLine (gbPort) | 2800 | 9,3 | col, down |
| R1 | Brunswick | gbBrun | 2600 | 5,2 | col, down |
| R2 | Brunswick | gbBrun | 2600 | 6,2 | col, down |
| R3 | Adam: 52nd, 71st, 95th | gbLight | 2600 | 4,3 | col, down |
| R4 | Mitchell, du Plat | gbLine | 1800 | 3,3 | line, down |
| U1 | Union Brigade (Ponsonby) | gbGreys | 1200 | 12,2 | default, down |
| U2 | Household Brigade (Somerset) | gbGreys | 1300 | 9,2 | default, down |
| U3 | Vandeleur | gbDrag | 1200 | 18,3 | default, down |
| U4 | Vivian | gbKgl | 1200 | 19,3 | default, down |
| U5 | Trip carabiniers (Netherlands) | dbCar (ruDrag) | 1200 | 10,2 | default, down |
| U6 | Dörnberg and Grant | gbKgl | 1100 | 6,3 | default, down |
| G1 | Foot batteries on the crest | gbGun | 250 | 7,5 | mass, down |
| G2 | Foot batteries on the crest | gbGun | 250 | 9,5 | mass, down |
| G3 | Foot batteries on the crest | gbGun | 250 | 12,5 | mass, down |
| G4 | Horse batteries | gbHorse | 250 | 5,5 | mass, down |

### Winning
An army that gives way loses. Otherwise, at the end of turn 20, the side with more points from the goals wins. Special rules: none. 

### Briefing
(French) It is half past one. Break Wellington's centre at the crossroads before the Prussians reach you: you have until eight. His line lies behind the crest where your guns cannot see it. (Allies) Hold the crossroads until evening. Squares for horse, lines for foot, guns in front.

### The plan, step by step
- (French) Turns 1-2: the grand battery fires.
- Turn 3: d'Erlon's four divisions attack east of the road; Reille keeps Hougoumont busy.
- Turns 8-13: the cavalry charges the west ridge.
- Turns 12-17: take La Haye Sainte and bring guns up beside it.
- Turn 18: the Guard attacks.
- (Allies) Stay behind the crest; heavy horse on turn 5; squares on turns 8-13; reserves to the west ridge.

**What went differently.** Ney sent the cavalry without foot or enough guns. La Haye Sainte fell about 18:00, when its garrison ran out of ammunition, too late: by then the Prussians had drawn off the French reserves.

**End screen.** The line held until the Prussians broke in on the right. Wellington lost about 17,000 men and the French 24,000 to 26,000 and 8,000 prisoners. The Prussians, not shown here, lost thousands more.

### In their own words
> Never did I see such a pounding match. Both were what the boxers call gluttons. Napoleon did not manoeuvre at all. He just moved forward in the old style, in columns, and was driven off in the old style.

Duke of Wellington. Letter to Beresford, 2 July 1815, Dispatches, vol. XII, p. 529. https://archive.org/details/dispatchesoffiel12welluoft Written: two weeks after.

> we had the French cavalry walking about us as if they had been our own.

Duke of Wellington. Same letter, p. 529. https://archive.org/details/dispatchesoffiel12welluoft Written: two weeks after.

> l'attaque commencera pour s'emparer du village de Mont-Saint-Jean, où est l'intersection des routes.
>
> the attack will begin, to seize the village of Mont-Saint-Jean, where the roads meet.

Napoleon. Order of 18 June 1815, 11 a.m., Correspondance, vol. XXVIII, no. 22060, p. 292. https://archive.org/details/correspondancede28napouoft Written: on the spot. Translation: my own.

> C'est trop tôt d'une heure; cependant il faut soutenir ce qui est fait.
>
> It is an hour too soon; but what is done must be supported.

Napoleon, on the cavalry charges. Correspondance, vol. XXXI (works dictated at St Helena), p. 193-194. https://archive.org/details/correspondancede31napouoft Written: long after. Translation: my own. Written in exile; it shifts blame to Ney.

**Doubtful, do not use as fact.**
- "The Guard dies, it does not surrender" (Cambronne): denied by Cambronne himself.
- "Up, Guards, and at 'em": Wellington did not confirm it.
- "Give me night or give me Blücher": several versions, none first-hand found.

### Picture
- https://commons.wikimedia.org/wiki/Special:FilePath/Charge%20of%20the%20French%20Cuirassiers%20at%20Waterloo.jpg Artist: Félix Philippoteaux (credited from general knowledge). Year: 1874 (same). Expected public domain: the artist died in 1884. Uploader page and licence tag not opened: Wikimedia Commons refused further requests.
- https://commons.wikimedia.org/wiki/Special:FilePath/De%20Slag%20bij%20Waterloo%20Rijksmuseum%20SK-A-1115.jpeg Artist: Jan Willem Pieneman. Year: 1824. Expected public domain: the artist died in 1853. Uploader page and licence tag not opened: Wikimedia Commons refused further requests.

## 8. Ikan: the breakout, 18 December 1864 (6 December O.S.)

**Principle.** A small force that cannot win breaks out as one body, firing in turns and leaving nobody the chance to run alone.

**Place and weather.** South of Turkistan, Kazakhstan. Hard frost, snow. In the game: fair.

**Scale.** 1 tile = about 150 m, 1 turn = 30 min, start 07:00, 18 turns. 1 Cossack "regiment" = 17 men; 1 Kokand "regiment" = about 100 men in the firing line.

### Map
```
.........R.....
....H....R.....
..W......R..W..
.........R.....
...W.....R...W.
.........R.....
.W.......R..W..
......EEER.....
.......E.R.....
..HHHHHHHRHHH..
...VVV.VVRVV...
```
Up on the map: north is up (Turkistan and the relief lie to the north). Goals: The hollow (7,7; 1 a turn).

**Compared with.** No period map found. The ground follows Khoroshkhin (1895). https://drevlit.ru/docs/central_asia/XIX/1860-1880/Ikan/text.php A ditch and ring of sacks on open steppe with saxaul, Ikan on higher ground to the south, the Turkistan road north.

**Simplified.**
- The road is shortened: 8 versts of retreat become 7 tiles
- The first two days (4-5 December O.S.) are told in the briefing
- Falconets and the rolling brushwood screens are ordinary guns and foot

### Mulla Alimqul and Sultan Sadyk (Kokand, Kazakh horse)
Real strength: "About 10,000" (Russian accounts only; no Kokand muster found). Real losses: Disputed: from 200 to 2,000.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| I1 | Sarbaz foot | otNiz | 100 | 5,10 | line, up |
| I2 | Sarbaz foot | otNiz | 100 | 8,10 | line, up |
| I3 | Sarbaz foot | otNiz | 100 | 10,10 | line, up |
| I4 | Foot behind rolling screens | otIrr | 100 | 3,8 | line, up |
| I5 | Foot behind rolling screens | otIrr | 100 | 11,8 | line, up |
| G1 | Kokand gun | otGun | 40 | 4,9 | mass, up |
| G2 | Kokand guns and falconets | otGun | 40 | 10,9 | mass, up |
| Q1 | Kokand horse | otDeli | 100 | 2,7 | default, up |
| Q2 | Kokand horse | otDeli | 100 | 12,7 | default, up |
| Q3 | Kokand horse | otDeli | 100 | 3,5 | default, up |
| Q4 | Household horse of Alimqul | otSip | 100 | 12,5 | default, up |
| D1 | Kazakh horse of Sadyk | otTat | 100 | 6,3 | default, up |
| D2 | Kazakh horse of Sadyk | otTat | 100 | 10,3 | default, up |

### Yesaul Vasily Serov (Ural Cossack sotnia)
Real strength: 114 men, one licorne; relief of 207 foot, 10 Cossacks, 2 guns. Real losses: 57 or 58 dead and 42 wounded of 114.

| Id | Regiment | Key | Men | Tile | Formation, facing |
|---|---|---|---|---|---|
| Y1 | Platoon of the Ural sotnia | ruJag+rifle | 17 | 6,7 | open, up |
| Y2 | Platoon of the Ural sotnia | ruJag+rifle | 17 | 7,7 | open, up |
| Y3 | Platoon of the Ural sotnia | ruJag+rifle | 17 | 8,7 | open, right |
| Y4 | Platoon of the Ural sotnia | ruJag+rifle | 17 | 7,8 | open, down |
| Y5 | Platoon of the Ural sotnia | ruJag+rifle | 17 | 7,8 | open, down |
| Y6 | Platoon of the Ural sotnia | ruJag+rifle | 17 | 6,7 | open, left |
| Z1 | Mountain licorne (hauled by hand) | ruUni | 6 | 8,7 | mass, down |
| X1 | Second relief from Turkistan (207 foot, 10 Cossacks, 2 guns) | ruLine | 100 | 9,0 turn 17 | default, down |
| X2 | Second relief | ruLine | 107 | 8,0 turn 17 | default, down |

### Winning
Side B wins with 3 of 6 platoons at the relief, 2 is a draw, fewer is a Kokand win. Special rules: givesWayAt [1,1]; exit {"side":1,"row":1,"from":13,"need":3}; replace {"side":0,"after":3}. 

### Briefing
Two nights in a ditch. The horses are dead and the relief turned back yesterday. Hold the ring until one o'clock, spike the gun, then walk out together to the north. A second relief is on the road. (Kokand) Alimqul and Sultan Sadyk want this sotnia, not a siege: cut the road.

### The plan, step by step
- Turns 1-12 (07:00-13:00): hold the ring; fire at gunners and at those who come close. Four rushes come.
- Turn 13: leave the gun and go north, all together.
- Two platoons fire while the others walk; change places.
- Turns 13-18: about 16:00 the relief appears at the north edge. Reach it.
- (Kokand) Shoot from cover, rush only when they waver, and put the horse on the road behind them.

**What went differently.** They began "in a tight crowd", found that they could not shoot, and spread into a loose order in three ranks. It was not a square, as is often said. Sadyk had made the first relief turn back the day before.

**End screen.** Of 114 men, 57 or 58 died and 42 were wounded. Kokand losses are disputed: 200, 400, 500 or up to 2,000. Turkistan was not attacked. Alimqul withdrew his army. In Kazakhstan the battle is also remembered as resistance to conquest.

### In their own words
> Не нахожу слов, чтобы вполне передать все молодецкие подвиги своих лихих удальцев
>
> I do not find words to describe fully all the gallant deeds of my bold daredevils.

Yesaul Vasily Serov. Report of 8 December 1864 (O.S.) to the commandant of Turkistan, quoted in Khoroshkhin 1895, p. 28. https://drevlit.ru/docs/central_asia/XIX/1860-1880/Ikan/text.php Written: two days after. Translation: my own.

> куда теперь уйдешь от меня? [...] Сдайся и прими нашу веру; никого не обижу
>
> Where will you go from me now? [...] Surrender and take our faith; I will harm no one.

Mulla Alimqul, note to Serov. As printed in Russian in Khoroshkhin 1895, p. 16. https://drevlit.ru/docs/central_asia/XIX/1860-1880/Ikan/text.php Written: spot, known only through the Russian book. Translation: my own.

**Doubtful, do not use as fact.**
- The rout of "tens of thousands": the figure for the Kokand army comes from one side only.

### Picture
- No public-domain picture of the battle was found. Suggestion: a Vereshchagin study of a Kokand or Turkestan fighter (he drew there in 1867-70), to be chosen by hand.

