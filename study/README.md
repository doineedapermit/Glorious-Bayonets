# study: the textbook of the game

One chapter for each of the 18 battles, a list of the words of war, and a plain page to read them. Nothing is fetched before it is asked for.

## Hook it in

```html
<script src="study/study.js" charset="utf-8"></script>
```

```js
STUDY.load('waterloo-1815', (error, chapter) => {          // KEY = the key in WAR.battles; the file is study/KEY.js
  const shown = STUDY.view(chapter, { side: 'A' });        // before the battle: only what side A may read
  const all = STUDY.view(chapter, { after: true });        // after the battle, or when the player asks for it
});
STUDY.terms(() => STUDY.term('Column'));                   // { id, word, kind, text, also } or null; plural and other forms are found too
STUDY.find('Form square!');                                // [{ at, length, id }]: where a text holds words that have an entry
```

Or simply link to the page: `study/read.html#waterloo-1815/A` (before the battle), `study/read.html#waterloo-1815/A/after` (the whole chapter). `names.js` is only for that page; with the engine at hand take the names from `battle.ground.places` and `battle.commanders`.

`study.js` finds the other files beside itself, also from `file://`.

## A chapter

`STUDY.add(KEY, { title, date, oldDate, start, end, names: { A, B }, sources, setting, hours, why, decisions, disputes, numbers, questions })`

- `sources`: `{ id: { author, title, year, url | file } }`. Every claim has `src: [ids]`. `note` is the project's own research file, which grades each source. A Wikipedia year is the year it was read.
- A source may have `before`: a title to show before the battle when the real one tells the end. `STUDY.view` then gives that one without a link, and before the battle only the sources of what it shows.
- `setting`: `{ text, src, see }`. How things stood before the battle.
- `clock`: one or two sentences on how far the hours can be trusted. Show it only after the battle.
- `hours`: `{ t: 'HH:MM', about, day, till, places, who, units, text, src, see, sure }`. `places`, `who`, `units` are ids of the engine (`ground.places`, `commanders`, `units[].mark` or `units[].id`). `day: -1` is the day before. `about: true`: no source gives this hour exactly, so say "about". A decision's hour is always "about".
- `decisions`: `{ side, who, t, day, title, knew, notKnew, chose, why, options: [{ what, for, against }], lesson, src, see }`. One of the options is what he did, without saying so. For and against are judgements of this book, built on the sources named. `by`: the man's name where the game has no commander for him (Joubert at Novi); show it instead of the name of `who`. `guess: true`: the man left no reason that we found, so `why` is our reading; say so wherever it is shown.
- `disputes`: `{ text, views: [{ who, says, src }] }`.
- `numbers`: `{ side, name, what, values: [{ n | [low, high], note, src }], engine, marks, note }`. `engine` is the number in the game; the checker compares it. For losses it is the range against which games are measured.
- `questions`: `{ q, hint, src }`, always five.
- `sure`: `'fair'` or `'doubt'` where a claim is not certain.

**Who may read what.** `see: 'all'` before the battle by both sides, `'A'` or `'B'` before the battle by that side only. Without `see` an entry tells what happened and is shown only after (strengths: by their own side before). `STUDY.view` does all this, and before the battle it also takes away what a man did not know and what hindsight says.

## Words

`terms.js`: rows of `id, word, other forms, text, see also`, by kind. `STUDY.allTerms()` gives `{ id, word, forms, kind, text, also }`.

## Tools

- `node study/tools/check.js [KEY ...]`: ids, order of times, sources, numbers against the engine, length of sentences, links between words, spoilers.
- `node study/tools/names.js`: writes `names.js` again after a change of ids.

`~` before a word in `terms.js` means that the word has other meanings too: `STUDY.term` finds it, `STUDY.find` does not mark it.
