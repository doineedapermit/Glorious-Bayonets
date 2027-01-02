# Licence and source check, January 2027

Not the work of a lawyer. Checked twice against the source pages or the collections' own data.

Files with something of others in them: 507, each with an entry in `credits.html`. Our own pictures: 103. Nothing carries a licence that forbids selling or changing. What is missing is below. Each change says: file, line, find, put.

## A. Must be changed

**1. Link the credits page from both games.** The height data (Austria CC BY 3.0, Open-Meteo CC BY 4.0, Copernicus), OpenStreetMap, the symbols (CC BY 3.0) and two licence texts ask for a credit a player can find. Until the page is linked these licences are not kept.

- `war/play.js`, line 401 (list of battles). Find
  `` ${game ? '<div class="bar"><button data-shut="1">Back to the field</button></div>' : ''}</div>`); }; ``
  put before its last `</div>`:
  `<p><a href="credits/credits.html" target="_blank" rel="noopener">Credits: pictures, music, maps, © OpenStreetMap contributors</a></p>`
- `war/play.js`, line 435 (menu). Find `<button data-list="1">Other battles</button></div></div>` **on this line only** (it stands on four), put
  `<button data-list="1">Other battles</button></div><p><a href="credits/credits.html" target="_blank" rel="noopener">Credits</a></p></div>`
- `war/play.html` is one folder deeper: if the test page is published, the address there must be `../credits/credits.html`.
- `main.js`, line 374 (old game, "Art credits"). Find `Symbols: game-icons.net by Lorc, Delapouite and others, CC BY 3.0.`, put
  `Symbols: game-icons.net by Lorc, Delapouite, Skoll, Sbed and Quoting, CC BY 3.0. <a href="credits/credits.html" target="_blank" rel="noopener">All credits</a>.`

**2. Name the maker of a copied piece of shader code.** `hash1` in `field/shared.js` is the `hash12` of Dave Hoskins, "Hash without Sine", MIT licence; `hh` in `art/shade.js` is a short form of it. The licence asks that its notice goes with the code. The full text is in `credits.html`; add one line above the code:

- `field/shared.js`, line 84, above `float hash1(vec2 p){` (inside the shader text, a `//` line is fine there), and `art/shade.js`, line 35, above `const VNOISE =`:
  `// Hash without Sine, MIT licence, Copyright (c) 2014 David Hoskins, https://www.shadertoy.com/view/4djSRW ; text in credits/credits.html`

**3. The font Forum.** The licence file at Google Fonts says: 'with Reserved Font Name "Forum"'. A changed font may not bear that name, and our file is cut to the Latin letters. Our licence file leaves the reserved name out. In practice the risk is small: Google serves the same cut under the same name, and the note inside the font does not speak of a reserved name.

- Take [Forum-Regular.ttf and OFL.txt](https://github.com/google/fonts/tree/main/ofl/forum). Pack the whole font (tried: 77 KB instead of 24):
  `python3 -c "from fontTools.ttLib import TTFont as F; f=F('Forum-Regular.ttf'); f.flavor='woff2'; f.save('fonts/forum-400-normal.woff2')"`
- Replace the text of `fonts/forum-LICENSE.txt` by `OFL.txt`. It holds the maker's mail address; that is his own notice and must stay.
- `style.css`, line 1, and `study/read.css`, line 2: `forum-latin-400-normal.woff2` becomes `forum-400-normal.woff2`. Delete the old file.
- `credits/tools/book.js`, entry `Forum`: the new file name, and `changed: 'packed as woff2'`. Then `build.js`, `scan.js --accept`.

## B. Better changed: the rights are in doubt

**4. `music/es.mp3`, Marcha Granadera.** The tune of 1761 and, in the US, the playing of the US Navy Band are free. The setting is not named. It can hardly be older than that of Bartolomé Pérez Casas (1908; he died in 1956, so most likely protected in Spain until the end of 2036) or is that of Francisco Grau (1997), whose rights the Spanish state holds (Real Decreto 2027/1998).

- Replace by [Himno de Riego](https://archive.org/details/loc-jukebox-6502-himno-de-riego), Orquesta de Felipe Valdés, 1907, Library of Congress, marked public domain (opened; the file can be had, 3:17 long). Cut it to a minute under the same name `music/es.mp3`.
- It is a song of 1820, after this war. Say so: `main.js`, line 372, find `['Marcha Granadera (1761), in a modern arrangement', 'US Navy Band', 'https://archive.org/details/us-navy-band-national-anthems-public-domain']`, put
  `['Himno de Riego (1820, a few years after the war)', 'Orquesta de Felipe Valdés, 1907', 'https://archive.org/details/loc-jukebox-6502-himno-de-riego']`.
- The same in `credits/tools/book.js`, entry `Marcha Granadera`, with licence `pd`. No old recording of the Marcha Granadera itself was found in the Internet Archive or the National Jukebox.

**5. `index.html`, line 7.** Find `, similar to Fire and Maneuver`, put nothing. It uses the name of another company's game to be found.

**6. `field/maps.js`, line 33, and `art/kit.js`: chance numbers.** The line follows an answer on [Stack Overflow](https://stackoverflow.com/a/37221804) (CC BY-SA 3.0). One line of arithmetic has most likely no copyright, and ours joins the parts in another way. It is named in `credits.html`. Leave it: another line would change every field of the maps.

## C. To put right, no licence hangs on it

| File, line | Find | Put |
|---|---|---|
| `main.js` 372 | `'Victor Military Band, 1923'` | `'Victor Military Band, led by Nathaniel Shilkret, 1923'` |
| `main.js` 372 | `'Victor Band, 1917'` | `'Victor Band, led by Josef Pasternack, 1917, set by Adam Wroński'` |
| `tools/plates/credits.py` 14 | `re.search(r'https?://[^\s,)]+', source)[0]` | `re.search(r'https?://[^\s)]+', source)[0].rstrip(',')`, then run it: all Polish links in the root `credits.js` now end in `/item/x` and lead nowhere |
| `field/CREDITS.md` 9 | ` To confirm before release.` | ` Confirmed January 2027; the battles in war/ use the same tiles, Aspern and Wagram with the Austrian survey (CC BY 3.0 AT). Full credit: credits/credits.html.` |
| `war/battles/pyramids-1798.js` 76 | `generated from the research file and open elevation tiles` | `generated from the research file, no height data` |
| `lib/three.js` 1 | the start of the file | `/* three.js r188, MIT, (c) three.js authors, https://threejs.org */` and a new line |
| `pictures/CREDITS.md` 5 | `, as reported by web search. It still has to be confirmed on each item page.` | `. Confirmed January 2027: all 82 images stand in the library's own list of free pictures.` |
| `pictures/CREDITS.md`, `frGuide` | `Signature hard to read` | `Eugène Lami (1800-1890), signed E.L.` |
| `pictures/CREDITS.md`, `atGrenz` | `Franz Karl Wolf` | `Artist not named; published by Franz Karl Wolf (1764-1836)` |
| `pictures/CREDITS.md`, `esGuer` | `Artist unknown; engraving` | `Alphonse Charles Masson (1814-1898)` |
| `pictures/CREDITS.md`, `plVol` | `coloured lithograph` | `drawing in pencil and watercolour` |

Not about rights: the library calls the man of `esCav` light cavalry and that of `esSan` a hussar; the game shows line cavalry and a lancer.

## D. Unsure, kept

- `fr4L` (M. Hugo Fichtner, 1901) and `gbHorse` (Captain R. J. Macdonald, 1897): year of death not found. Free in the US by age; in the EU and UK if they died before 1957. Free everywhere: `frLancer`, `gbGun`.
- `frLine`, `frGren`, `frHus` are signed E.T., perhaps Eugène Titeux (died 1904); `frCuir` has a monogram nobody has read. All were in the collection when the collector died in 1910.
- About 25 sheets without a name or date, and five Spanish prints the library dates 1910. Works of unknown makers are free in the EU 70 years after they came out.
- `frPol`, `gbBrun`: scans first made by the French national library, which asks to be named (done) and wants a fee if its scans are used for money. If the game is ever sold: ask, or use `plLine` and another plate.
- `music/gb.mp3`: free in the US (17 USC 105); outside, the US may keep rights. The page at the Internet Archive marks it public domain. `music/ru.mp3`: free by age, but the site states no terms.
- OpenStreetMap: single points and a few streams. Fewer than 100 things count as small by its own guideline; over 18 battles we are near that. Credited. If more is taken, the points must be offered under ODbL.
- Roads of Austerlitz "after a Czech plan, 1:60 000, modern" (`field/CREDITS.md`): its author is not written down. Drawn anew; most likely fine.
- Some portraits belong to the National Portrait Gallery in London, which claims rights in its photographs. The UK Court of Appeal (THJ v. Sheridan, 2023) speaks against such claims.
- The repository has no licence, so nobody may reuse our own code and pictures. That is allowed; the owner should decide it.

## E. What was looked at, and how

- **Portraits (276) and five paintings on Wikimedia Commons:** all asked by machine: public domain or CC0, every one, and no photographer with a licence of his own. Artist compared with the page, the odd ones by eye. Whether a portrait shows the right man was not checked here.
- **83 plates of the New York Public Library (82 images):** all found in the library's own list of public domain items, with the same item numbers. The item pages refuse programs. **56 pictures of Brown University:** each record says "No Copyright - United States"; names and years compared. **Met, Art Institute of Chicago, Rijksmuseum:** marked public domain in their data. **Polona:** as read in the first check.
- **Symbols:** all 56 in use compared with the drawings at game-icons.net: right maker, right name.
- **Textures:** 24 of Poly Haven, 8 of ambientCG: names and photographers compared with both sites; everything there is CC0.
- **Recordings:** all eight source pages opened. Rule in the US: free since 2022, the one of 1923 since 2024.
- **Heights:** the header of each file in `war/battles/` and `field/data/` and the source list of each battle in `docs/research` say where they come from. Fifteen battles: Terrain Tiles. Trebbia: Open-Meteo. Kagul and the Pyramids: none. The words of the credit are those the providers ask for.
- **Scores in `sound/`:** the Beethoven page says "Public Domain" (opened). The plate at Gallica refuses programs and was not seen again.
- **Libraries:** three.js 180 and 188 hold `earcut` 3.0.1 and 3.0.2 (ISC, Copyright (c) 2024, Mapbox).
- **Code:** searched for the marks of known pieces. Found: Hash without Sine, Mulberry32 (CC0), a dither formula by Jorge Jimenez, the line of point 6. The scan now knows them. Code copied without any mark cannot be found this way.
- **Quotations:** those in `battles.js` come from texts printed by 1902, with sources. The study has no long ones. Short quotations from modern books in `docs/research` were not checked one by one.
- **Links:** all but those to Commons and the New York library were called up. Gallica, the Metropolitan Museum, the Library of Congress and GitHub refuse such a call; they were checked through their data instead, save Gallica.
