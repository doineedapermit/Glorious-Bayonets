# The ground of Preussisch Eylau, 8 February 1807

Files: `field/places/eylau-1807.js` (the ground), `field/data/eylau-1807-heights.js`, `field/data/eylau-1807-plan.js` (made by `node field/tools/heights.js eylau-1807`). Engine: `war/battles/eylau-1807.js`.

Origin: 54.39112 N, 20.64708 E, the engine's (4100, 3700). x is east, y north, metres. Found by laying 13 villages of the engine on the survey: 67 m and 7 m off in the mean, single ones up to 300 m.

## Sources

1. **Prussian survey 1:25 000** (Messtischblaetter 1588-1590 and 1688-1690, surveyed 1910-11; public domain). Fitted by the corners of its sheets. Checked against the lake of Warschkeiten and the monument of 1856: 10-30 m out. From it: brooks, roads, villages, mounds, the church, some 340 spot heights.
2. **"Champ de bataille de Preussisch-Eylau", plate 4, Depot de la guerre** (public domain, Bibliotheque nationale de France, seen on Wikimedia Commons). The French staff's survey, made in the days after the battle. Stretched over 26 points common with source 1: good to about 100 m. From it: lakes and ponds, woods, mills, avenues, the extent of the town.
3. **The plan in Lettow-Vorbeck's history** (Russian edition, archive.org; public domain), drawn on the survey of the 1860s. Good to about 100 m. From it: the wood north of Auklappen, the long pond above the fulling mill, the birch wood's western half.
4. **Terrain Tiles** (radar, see `field/CREDITS.md`) for the relief itself.
5. `docs/research/battles/eylau-1807.md` and its data for weather, ice and troops.

## Heights

The radar stands 2.5 m too low in the middle of all spots, with 3 m of scatter. `field/tools/spots.js` brings it to the surveyors' spot heights: 290 of 344 are used, and each is foretold by its neighbours to 1.6 m. The 54 left out differ by more than 4 m from those around them; most lie in the hilly rim south and west, where the number on the sheet stands beside its point. So: **good to about 2 m on the battlefield, 3-5 m in the southern and western hills.** The two tops of the Kreegeberg (86.1 and 89.4 m) were planed off by smoothing and are put back by hand. The railway lines are taken out.

## Sure

- Where the villages, the market, the streets, the church on its mound, the roads and brooks are (30 m).
- That the churchyard lies some 300 m south-east of the market, apart from the town and above it.
- That lakes, ponds, brooks and bogs were frozen and snowed over and bore horse and guns. The French survey says so in a note, and d'Hautpoul's cuirassiers waited on the Langer See. So the picture fills these ponds up to just under the ice (`firm: 1`), and men stand on it.
- That the lakes were larger than in 1910.
- The avenues on the Landsberg, Koenigsberg, Kreuzburg and Bartenstein roads.

## Guessed or doubtful

- **Koenigsberg road**, from the town to Schloditten: the French plan has it up to 200 m farther east than the survey's causeway. Drawn between the two.
- **The wood at Auklappen**: the French plan shows one south of the farm, Lettow one north. Both are drawn.
- **The birch wood**: the French plan gives a band running east and a limb running south, Lettow a compact wood farther west. Drawn to hold both.
- The shores of the smaller ponds are only ovals at the right place and about the right size. So are the far woods, 100-200 m.
- Lettow's Tenknitten lake reaches the Landsberg road. The heights forbid it (the ground there is 4 m above the lake), so the French shore is used.
- The churchyard wall: its course, height (1.3 m) and stone are guessed, and so are the old limes along it. The church is a brick church of the renderer's own kind with a tower, not a portrait.
- Houses: number and place along the streets are the renderer's. The style is the nearest one built (plastered and half-timbered, tiled or thatched).
- Trees: birch, spruce, pine, lime. Which wood was which is mostly not recorded.
- Which farms of the outer ring stood in 1807. Those known to be later (Henriettenhof, Karlshoefchen, Nusswalde, Heinrichshoefchen) are left out.
- Snow: a foot, drifted; where the wind had bared the swells nobody wrote down.

## Corrected in the engine (`war/battles/eylau-1807.js`, GROUND)

| What | Was | Is | By |
|---|---|---|---|
| Eylau | -391, -548 | -520, -540 | survey: the market |
| cemetery (named place) | -284, -736 | -265, -890 | survey: the church |
| Rothenen | 494, -2290 | 440, -2250 | survey |
| Klein Sausgarten | 2664, -736 | 2640, -810 | survey |
| Auklappen | 1646, 738 | 1500, 700 | survey, French plan |
| Kutschitten | 2852, 1890 | 2680, 1750 | survey |
| Althof | -2508, 3150 | -2440, 3160 | survey |
| Mollwitten | 3576, -3577 | 3560, -3420 | survey |
| Zehsen | 574, -2880 | 370, -2850 | survey |
| Lampasch | 4165, 1408 | 4110, 1180 | survey |
| Tenknitten | -3392, -1192 | -3390, -1130 | survey |
| eight roads | straight lines between villages | the real lines | survey |
| three roads | missing | town to Klein Sausgarten, Sausgarten to Auklappen, Althof to Schloditten | French plan, survey |
| wood east of Serpallen | began 160 m too far south | its outline | French plan, Lettow |
| heights | raw radar | the corrected heights above | survey |

No unit was moved. Units on ice and the guns between the last houses are right and are noted as settled in the place file. Left as they were: the birch wood and the wood of Auklappen (half of each lies in the picture's woods), and the French line of retreat, which the engine draws to (-5600, -4700) although the Landsberg road leaves the field at (-4590, -6390).

## Checked

- `same.js`: the picture and the engine agree, save the two settled points.
- `war/tools/check.js battle=eylau-1807` (six hours, two games): no rule broken.
- Pictures from above the lakes, the churchyard, the Russian battery, the ice, the Kreegeberg and Kutschitten, in both looks; the low level also from `file://`. The ground is 523 KB to download.

## Weak points

- Under full snow the open fields are nearly blank from the air. Only avenues, roads, shores and woods draw them.
- Seen in the picture: the tufts that stick out of the snow look alike.
- On the low level (phones) the woods are thin: the number of plants is capped there.
- The game's own page with the real armies has not been looked at; the pictures show the renderer's trial battle on this ground.
