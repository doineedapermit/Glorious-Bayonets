# Licence and source check, January 2027

Not the work of a lawyer. "Opened" means that the source page, or the collection's own data about the piece, was read for this check. What rests only on a rule of law or on a guess says so.

Scanned: 917 files. 498 come from others or hold data of others, and all of them have an entry now. 103 pictures and drawings are our own.

## A. To change: not right as it is

| What | Why | What to do |
|---|---|---|
| **The credit of the land data.** 18 battle and terrain files hold heights from the Terrain Tiles; three were credited in `field/CREDITS.md`, the fifteen in `war/battles/` nowhere, and no player could see any of it | The sources ask to be named. Aspern and Wagram use the tile of Vienna, where the Austrian survey is a source: CC BY 3.0 Austria. The villages on the Trebbia have heights from Open-Meteo (CC BY 4.0, Copernicus) | The words are in `credits.html`. **Link the page from the title page and from the menu of `battle.html`.** Until then the licences are not kept |
| **Symbols (`icons.js`)**, game-icons.net, CC BY 3.0. The game says "by Lorc, Delapouite and others" | The licence asks for the maker and title of each and for what was changed. All 54 in use were identified by their drawing: Lorc 28, Delapouite 18, Skoll 5, Sbed 2, Quoting 1 | Done in `credits.html`; the link settles it |
| **`fonts/forum-latin-400-normal.woff2`** | "Forum" is a Reserved Font Name (the OFL file at Google Fonts says so). The licence forbids a changed font under that name, and its own FAQ (2.6) counts a cut to the Latin letters as a change. Our licence file also lacks the words "with Reserved Font Name" | Use the whole font, only packed: [Forum-Regular.ttf](https://github.com/google/fonts/tree/main/ofl/forum) as woff2, 77 KB instead of 24 (`python3 -c "from fontTools.ttLib import TTFont as F; f=F('Forum-Regular.ttf'); f.flavor='woff2'; f.save('forum-400-normal.woff2')"`). Replace `fonts/forum-LICENSE.txt` by [OFL.txt](https://github.com/google/fonts/blob/main/ofl/forum/OFL.txt) from there. In practice the risk is small: Google serves the same cut under the same name |
| **`people/portraits/gazan.webp`** | Credited as public domain. The painting is, but the photographer (Wikimedia user Rvalette) put the photograph under CC BY-SA 4.0 | `credits.html` names him and the licence. Put the same into `people/CREDITS.md`, or use the drawn badge. In the EU (Directive 2019/790, art. 14) and the US (Bridgeman v. Corel) a plain photograph of an old painting should have no right of its own, but naming him costs nothing. The licence binds only this small picture, not the game |

## B. Unsure: better replaced or decided

| What | The doubt | Proposal |
|---|---|---|
| **`music/es.mp3`**, Marcha Granadera, US Navy Band | The tune (1761) and, in the US, the playing are free. The setting for band is not named. The recording is of about 1998, after Francisco Grau's setting of 1997, whose rights belong to the Spanish state (Real Decreto 2027/1998) and are not public domain. An older setting would be by Bartolomé Pérez Casas (died 1956), in Spain most likely protected until the end of 2036 | Replace. Ready and free: [Himno de Riego](https://archive.org/details/loc-jukebox-6502-himno-de-riego), Orquesta de Felipe Valdés, 1907, Library of Congress National Jukebox, marked public domain. A song of 1820, after the war, about an officer who had served in it. Or let `sound/` play the notes of 1761 from Espinosa's book, set by ourselves |
| `music/gb.mp3`, Garryowen, US Air Force band | Free in the US (17 USC 105). Outside, the US may keep rights, though nobody is known to have asked. The arranger is not named | Keep. For full safety let `sound/` play "The British Grenadiers", which it has |
| `music/ru.mp3`, 1903, Phonobase | The recording and the march are free by age. The site states no terms at all | Keep, with the credit to Henri Chamoux |
| `fr4L` (M. Hugo Fichtner, 1901) and `gbHorse` (Captain R. J. Macdonald, 1897, printed 1899) | No year of death found. In the US free by age. In the EU and the UK only if the artist died before 1957, which is likely but not shown | Keep, or show `frLancer` and `gbGun` for these two regiments; both are free everywhere |
| `frCuir`, a monogram that could not be read | Printed before 1910, when the collector died. Same doubt, smaller | Keep |
| About 30 watercolours and prints without a name or date (`ru…`, `gb…`, five Spanish prints) | All were in the collection before 1910, and the library names every one free. Works of unknown makers are free in the EU 70 years after they were published | Keep |
| `frPol`, `gbBrun`: scans first made by the French national library | The works are free. The library asks that it be named, and wants a fee for commercial use of its scans | Named now as "Source gallica.bnf.fr / Bibliothèque nationale de France". If the game is ever sold: ask them, or show `plLine` and another plate |
| OpenStreetMap points and two or three streams in `war/battles/` and `field/maps.js` | By OpenStreetMap's own guideline fewer than 100 things are not "substantial", and then only good manners ask for a credit. Over 18 battles the sum may be near or above that | Credited now. If more is taken, the lists of points must be offered under ODbL; they are open in this repository anyway |
| Roads and ponds of Austerlitz "after a Czech plan, 1:60 000, modern" (`field/CREDITS.md`) | Its author is not written down. Places and courses are facts, and it was drawn anew, so most likely fine | Write down the author, or draw these roads again from an old plan |
| `index.html`, the search text "similar to Fire and Maneuver" | The name of a game of another company. Saying that one is similar is usually allowed, but it uses their name to be found | Take the half sentence out |
| The repository has no licence of its own | So nobody may reuse our code and pictures, though they can read them. That is allowed; it should be meant | The owner decides |

## C. Credits in other folders to put right

- `credits.js` in the root: all Polish links end in `/item/x`. `tools/plates/credits.py`, line 14, stops the address at the comma. Use `re.search(r'https?://[^\s)]+', source)[0].rstrip(',')` and run it again. Better: point to `credits/credits.html` and drop the old list.
- `pictures/CREDITS.md`: the sentence "It still has to be confirmed on each item page" can go: all 82 NYPL images stand in the library's own list of free pictures (see D). Names found: `frGuide` is signed E.L., Eugène Lami (1800-1890). `frLine`, `frGren`, `frHus` are signed E.T., most likely Eugène Titeux (died 1904; one catalogue says 1909). He drew small colour cards of just this kind; not proven. `atGrenz`: Franz Karl Wolf is the publisher, not the artist. `esGuer`: Alphonse Charles Masson (1814-1898). `plVol` is a drawing, not a lithograph.
- Not about rights: the library calls `esCav` light cavalry and `esSan` a hussar; the game shows them as line cavalry and a lancer.
- `field/CREDITS.md`: "To confirm before release" is confirmed. Add the Austrian survey for the battles of `war/`.
- `lib/three.js` has no line about its licence in the file. The text lies beside it, which is enough; a first line like that of `field/lib/three.js` is better. Both hold `earcut` (Mapbox, ISC), whose text three.js leaves out; it is in `credits.html` now.
- `main.js`, `MARCHES`: three names are missing: Nathaniel Shilkret, Josef Pasternack, Adam Wroński.

## D. Fine, and what that rests on

- **83 plates from 82 images of the New York Public Library.** The item pages refuse programs. Instead every image number was looked up in the two lists the library published for its public domain release of 2016 ([NYPL-publicdomain](https://github.com/NYPL-publicdomain/data-and-utilities)): all 82 are there, "no known US copyright restrictions", "free to use without restriction". The page now links to the item, not to the bare picture. This is the library's word for the US; for Europe it rests on the age of the works.
- **56 pictures from Brown University.** Each record read through the library's interface: all say "No Copyright - United States". All named artists died before 1937. `art-ramsay` (Wollen, died 1936, dated 1924) is free in the EU and the UK since 2007 and in the US by age.
- **Metropolitan Museum, Art Institute of Chicago, Rijksmuseum:** marked public domain in the museums' own data. **Polona:** "Domena Publiczna", also for commercial use. **Five paintings and 277 portraits on Wikimedia Commons:** every file page was read by machine (licence, templates, source), the odd ones by eye: 275 public domain, 2 CC0, one with the photographer's own licence (see A). `people/` was still being changed: the state is that of commit f13945b. Whether a portrait shows the right man was not checked here.
  - `somerset`, and others from the National Portrait Gallery in London: the gallery claims rights in its photographs. The UK Court of Appeal (THJ v. Sheridan, 2023) speaks against such claims. Small risk.
- **Six other marches:** recordings of 1903 to 1923. US: free since 2022, the one of 1923 since 2024 (the Library of Congress states the rule on each page). EU: 50 years after they came out. All composers are long dead.
- **Sounds:** made by code. The notes: the Beethoven page at Mutopia says "Public Domain" (opened). The Gallica plate refused the program and the EASMES index was not opened again; both rest on `sound/CREDITS.md` and on their age.
- **Textures:** 24 of Poly Haven and 8 of ambientCG, each found by name on its site; both sites give everything as CC0. The names of the photographers are added.
- **Alegreya, Alegreya Sans:** OFL without a reserved name, licence texts shipped. **three.js:** MIT, text shipped, same as the original.
- **Our own code:** searched for licence lines, known shader and noise code and addresses of code sites. Nothing copied was found. Only common one-line formulas (`fract(sin(x) * 43758.5453)`). Code copied without a word cannot be found this way.
- **Quotations:** 22 in `battles.js`, all from texts published by 1902, each with its source. The study has no long quotations; it uses modern authors for facts only.
- **Lives of the commanders:** compared word by word with the encyclopedia texts that were read for them. No run of eight words is the same, save one that means nothing. So nothing of Wikipedia's CC BY-SA comes into the game.
- `docs/research` is published with the repository but not part of the game. Its short quotations from modern books were not checked one by one.
- Nothing in the game carries an NC or ND licence. Nothing is loaded from another site by the pages, save the line for two players.
