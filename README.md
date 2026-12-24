# Glorious Bayonets

A turn-based strategy game set in 1805 to 1815. Both sides give secret orders, then everything plays out at the same time. This is the first small demo: one map, four nations, you against the computer.

## Play

It is a plain website with no build step. Put the folder on any web host, such as Vercel with the "Other" preset, or run `npx serve` here and open the address it prints.

## Rules in short

- Each regiment can get one maneuver order (move, turn, change formation, swap with the reserve) and one fire order (volley, hold fire, charge) a turn.
- Each side has 12 orders a turn. A brigade, neighbours of the same kind and formation, moves together for one order.
- There is no luck. Hits take cohesion first, then health. Attacks from the side do +1, from behind +2.
- Hold the flags to score. The first to 30 wins, or the side that destroys 60% of the enemy army. A battle lasts at most 15 turns.

## Files

| File | What it does |
|---|---|
| `sim.js` | All rules, units, prices and the map. No drawing and no chance, so it can also run on a server. |
| `ai.js` | The computer commander. It only sees the board at the start of the turn, never your orders. |
| `main.js`, `style.css`, `index.html` | Screens, orders and playback |
| `art/` | The 3D battlefield, all made in code |
| `tools/balance.js` | Plays many computer battles: `node tools/balance.js [battles per pair] [points]` |
| `tools/check.js` | Tests the rules with random and illegal orders, then compares the AI levels |
| `tools/trace.js` | Writes one battle out in words |

## Not in the demo yet

Online play, 2v2 and 3v3, custom maps, generals, weather, and the other nations.

Uses [three.js](https://threejs.org) (MIT) and the fonts Forum and Alegreya Sans (SIL Open Font License).
