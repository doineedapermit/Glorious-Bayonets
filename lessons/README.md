# lessons: six small practice battles

Each teaches one thing by doing, in 10 to 15 minutes: 1 send a division to a place, 2 hold a ridge from its far slope, 3 relieve a tired line, 4 horse and guns against squares, 5 the reserve, 6 front and flank. All are invented and say so; units, strengths, ranges and hours of march are real. They are battles like those in `war/battles`; nothing in `war/` or `field/` is changed.

Try them: open `lessons/test.html` (also from `file://`).

## Hook it in

```html
<script src="war/load.js"></script>
<script src="lessons/lessons.js"></script>      <!-- finds its battle files beside itself -->
<script> LESSONS.join(); </script>               <!-- before the page that opens battles, such as war/play.js -->
```

`join()` puts the lessons into `WAR.battles` (key `lesson-order` and so on, with `lesson: true`) and gives every lesson that is opened with `WAR.open` or taken up with `WAR.load` its observer. Then `play.html?battle=lesson-order&side=A&foe=plan&go=1` works as for any battle. The other side must keep its plan (`foe=plan`).

```js
LESSONS.list()                    // [{ key, number, title, idea, before: [sentences], goal, invented, side, speed, minutes, history, played, won, next }]; next = the first one not yet won
const b = LESSONS.start('order', { seed })      // or WAR.open after join(); then WAR.clock(b, { side: 0, speed: l.speed }) or WAR.turns(b, { side: 0 })
LESSONS.hints(b, side)            // [] or one { id, text, how, at, since }: ask as often as you like, for instance after every step or frame
LESSONS.verdict(b, side)          // { done: false } while it runs; then { done, won, t, title, well: [], badly: [], why, history: { text, source, url } }
LESSONS.progress()                // { 'lesson-order': { played, won } }, kept in localStorage as 'gb-lessons'; forget() clears it
LESSONS.attach(b)                 // the observer alone, for a page without join()
```

- **When `verdict` says `done`, stop the clock and show it.** It may come before the battle is over in the engine.
- `text` is the advice. `how` names the buttons of `war/play.js`; another interface leaves it out or has its own words. `at` is a place on the field to point at, or null.
- `speed` is the clock speed the lesson is made for (12 to 15 seconds of battle in one of ours).
- Side B is no lesson: `hints` gives nothing and `verdict` gives null.
- **3D field**: load `lessons/field.js` after `field/maps.js` and before `FIELD.open`. It gives the field the ground of the lessons. `test.html?...&view=land` shows the order of the scripts.

## How it works

- Hints see only `know.view` at level `reports`, so nothing the player could not know. One at a time. It goes when he has done what it says, or after a while (`most`, 15 minutes of battle if nothing is said), and never comes back. What he does by himself is never said.
- The judge (`watch`, `ends`, `judge`) reads the true battle, but only for the words afterwards.
- The observer runs behind the last module of each step. It gives no orders, touches no unit and uses no dice. Its memory is `battle.mind.lesson`, so it is saved with the battle.
- A lesson is one file in `battles/`: `LESSONS.add(key, { number, title, idea, year, speed, minutes, invented, before, goal, battle: () => spec as in war/battles, trim(data), hints: [{ id, when(a), done(a, from), text, how, at, most }], watch(k, facts, minute), ends(k, facts, last), judge(k, facts, end, words), why, history })`. `a` and `k` are described in `lessons.js`. `LESSONS.land` makes ground from ridges and hills. Add the name of the file to `FILES`.

## The check, after every change of the engine

```
node lessons/tools/check.js order,ridge &  node lessons/tools/check.js relief,horse &  node lessons/tools/check.js reserve,flank
node lessons/tools/check.js all seeds=20 war=path/of/another/war
```

About half a minute to a minute for each pair. Simple players (`tools/ways.js`) play the sensible way and some foolish ways. It says `DOES NOT WORK ANY MORE` and why: the sensible way wins under 80%, a foolish way over 45%, hints that do not go, too long or too quiet, an order refused, a broken sentence, a saved battle that goes on differently, an observer that changes the battle.
