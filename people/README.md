# The commanders

Who the commanders of the 18 battles were, what they looked like where a free portrait exists, and how each would word his letters. Nothing in `war/` is changed: the engine's own text stays in `report.text`.

## Hook it in
After `war/load.js`, in this order (all work from `file://`, nothing is fetched):

```html
<script charset="utf-8" src="people/marks.js"></script>
<script charset="utf-8" src="people/people.js"></script>
<script charset="utf-8" src="people/letters.js"></script>
```

In node: `require('./people/marks.js'); require('./people/people.js'); require('./people/letters.js')`. They give the globals `MARKS`, `PEOPLE`, `LETTERS`.

```js
LETTERS.forget();                                   // once, when a battle begins or is loaded
LETTERS.word(report, { battle })                    // the letter. battle: the running battle, or its key ('jena-1806')
LETTERS.plain(report)                               // the engine's own words, for a second line or a tap
const man = PEOPLE.find(battle.data.key, report.from);   // key of war/load.js, id of the commander
img.src = PEOPLE.picture(man, 'people/', battle.data.key);   // portrait, or the drawn badge of his nation and arm
const life = PEOPLE.life(man, battle.data.key);     // { text, years } may be shown before and during the battle; { after, yearsAfter } only when it is over
```

- **No spoilers.** Do not show `man.text` or `man.died` while the battle is open: they tell who falls and who wins. Show `life.text` and `life.years`, and add `life.after` and `life.yearsAfter` when the battle is over (or always, in a book of commanders outside the battles). `life.text` is empty for about 70 of 677 places: then name, rank and place say all there is to say yet.
- Use `loading="lazy"` on the pictures: one weighs about 10 KB, all together about 2.8 MB, and nothing is loaded before an `<img>` asks for it.
- `report` is one of `view.reports`, `side.reports` or `battle.fresh`, as it is. A report from a battalion is written by its general; the news of a general's wound by the staff; after a general has fallen his successor writes, in his own manner (only when `battle` is the running battle).
- A sheet with several dispatches is worded line by line when `battle` is the running battle or `{ reports: list }` is given. With only a key it stays as the engine wrote it.
- `LETTERS.all(reports, { battle })` gives a Map from report id to text that depends on nothing but the list: use it where two devices, or a loaded battle, must show the very same words. `word` depends on the order in which letters were asked for, and remembers each letter it has given.
- Search for places in `report.text`, not in the letter: a place at the beginning of a letter has a capital.

## Files
| File | What |
|---|---|
| `people.js` | every commander of every battle; one line for each. `PEOPLE.list`, `.find(battle, id)`, `.life(man, battle)`, `.named(battle, name)`, `.role(post)`, `.source(id)`, `.nations`, `.picture()`. Bodies of troops that the game lists without a leader have `body: true` |
| `portraits/` | 192 x 240 webp, each under 15 KB |
| `CREDITS.md` | sitter, artist, date, source page and licence of every portrait |
| `marks.js` | drawn badges (cockade and crossed arms) where there is no portrait; plainly not a likeness |
| `letters.js` | 1 the sentences of the engine, 2 the same said in other ways, by temper (`SAY`), nation (`NATION`) and man (`OWN`), 3 how the chief is addressed, 4 putting it together |
| `test.html` | every man with picture, text and sample letters; choose a battle, and tick "the battle is over" to read the rest |
| `tools/check.js` | `node people/tools/check.js` (three battles), or name battles, or `all` (three to five minutes) |

## The letters
**They are written for this game. They are not quotations**, and no real saying is used as if it stood in the letter. The manner follows what the sources say of a man: a Davout is short, a Blücher hearty, a Nansouty dry.

Every fact comes from the engine: number, place, time, direction, how sure it is, what is asked. The checker compares them one by one, and also refuses words like "seems" or "perhaps" that the report does not have. Changed in form only: thousands get a comma; in the running text "General Cooke, the Guards" becomes "General Cooke" (not where two men of the battle share a name); "4th Dragoons stands" becomes "4th Dragoons stand" and "the wells is ours" becomes "the wells are ours"; a body of troops without a leader is "they" and not "he"; "about 0 men in a hundred" becomes "hardly a man".

A sentence that is not known leaves the whole report as the engine wrote it. So after a change of wording in `war/` nothing breaks, but the checker says which sentence is no longer known; add it to `CLAUSES` and give it a line in `SAY`. One line under `any` is enough.

## The people
Years come from the encyclopedia page named for each man. Every life was held against that page (the passages that speak of the same matter, not the whole page) and against the study of the battle in `docs/research`; what contradicted them was changed, and what we could find in neither was cut where it mattered. What is left without a line in those sources are well known traits of famous men and small matters of colour (that Nansouty was ironic, that Hill was called Daddy are in the sources; how loud Horn's voice was is not). Where no page exists the text says so and stays short. `voice` and `traits` are our reading of the man, made for the letters.

Each sentence of a life may carry a mark, the time from which it may be read: `{1809}` from that year on, `{1813.1018}` from that day, `{wagram-1809}` after that battle. No mark means always. A new sentence that tells how a battle went, or what became of the man, needs one; the checker looks for battle names, later years and deaths in what is shown before.
