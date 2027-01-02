# credits: who made what, and under which terms

One page for the whole game, and a scan that fails when a file of somebody else has no credit.

| File | What |
|---|---|
| `credits.html` | the page for the player. Works from `file://`; needs no other script. `credits.html#music` opens one part (`paintings`, `plates`, `portraits`, `music`, `sound`, `land`, `field`, `symbols`, `letters`, `code`, `study`, `licences`) |
| `credits.js` | the data, global `THANKS`. Written by `tools/build.js`, never by hand |
| `REPORT.md` | the check of January 2027: what is fine, unsure, not allowed, and what to do |
| `tools/book.js` | the part written by hand: music, land data, textures, symbols, fonts, code, licence texts, the list of what is our own, and better words for single pictures |
| `tools/nypl.json` | image number of the New York Public Library -> its item page; every number in it stands in the library's own list of free pictures |
| `tools/build.js` | `book.js` + `pictures/CREDITS.md` + `people/CREDITS.md` -> `credits.js` |
| `tools/scan.js`, `tools/checked.json` | the scan, and the fingerprints of the files a person has checked |

## Hook it in

A link is enough, on the title page and in the menu of the battle (the exact places are in `REPORT.md`, point 1):

```html
<a href="credits/credits.html" target="_blank">Credits</a>
```

Some licences (CC BY, OpenStreetMap, the height data) ask that the credit can be found easily. So keep the link where a player sees it, not only in this folder. In the old game it can stand in the "Art credits" window (`artists()` in `main.js`), in place of the long last paragraph.

## Keep it current

After a picture, sound, font, library, texture or map is added, changed or taken away:

1. Open its source page. Read who made it and what the licence says. Do not trust a second-hand note.
2. Portrait: a row in `people/CREDITS.md`. Uniform or painting: a row in `pictures/CREDITS.md` (a picture of the New York Public Library also needs a line in `tools/nypl.json`). All else: an entry in `tools/book.js`. A new symbol in `icons.js`: a line in `symbols` there. A new battle with measured heights: its key in `tiles`.
3. `node credits/tools/build.js`
4. `node credits/tools/scan.js`. It must end with "0 without a proper entry". Lines with "look:" name files that are new or changed since a person checked them; a picture, sound, font, library or packed data that was changed is a FAIL until you have looked.
5. When you have looked at them: `node credits/tools/scan.js --accept`

`--list` prints every such file with its maker, licence and source. `--root FOLDER` scans another copy of the game with the credits of this one.

Run steps 3 and 4 before every release: `people/` and `pictures/` change without asking this folder.

What the scan finds: pictures, sounds, fonts, models and data, also of kinds it does not know or under the name of a script or text; scripts that hold pictures or data inside, also in pieces or as rows of numbers; folders called `lib`; scripts that speak of copyright or licences; some well-known pieces of code (`KNOWN` in `scan.js`; add to it); anything loaded from another site; credits without a file; symbols without a maker; licences whose text is missing.

What it cannot find: code or text copied without a mark, a credit that is complete but wrong, and a foreign picture named like one of our own (`pictures/form-..`, `pictures/map-..`).
