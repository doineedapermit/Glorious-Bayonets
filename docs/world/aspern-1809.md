# The ground at Aspern and Essling, 22 May 1809

What `field/places/aspern-1809.js` shows, where it comes from, and how far to trust it. x is east and y north of the middle of the map (48.22095 N, 16.51132 E), in metres. The picture is the second day, 03:30, the hour at which the battle of the engine begins.

## Sources

| Used for | Source | Terms | How well it fits |
|---|---|---|---|
| Sites of churches, castles, farms, the granary | Wikidata | CC0 | the yardstick |
| Every road, house row, old arm, wood, garden, terrace edge (the base map) | F. Pasetti, *Wien und die Donau in Niederösterreich zwischen Gerarsdorf und Mannswörth mit den Inundationsgebieten beim Hochwasser von 1830 und 1862*, about 1862, Wien Museum 106298/1 | CC0 | 3-77 m at ten places |
| What was different in 1809: channel round the Gemeinde-Au, wood before the bridge, bridge, army road, ship mills, gardens of Essling | Karl Timlich and Joseph Eder, *Plan der Schlacht bei Aspern am 21. und 22. Mai 1809*, Wien Museum 32470/3 | CC0 | 55-286 m |
| Check of arms, roads and bridge | A. K. Johnston, *Battle of Aspern or Essling*, sheets 1 and 2 (archive.org) | public domain | 19-313 m |
| Gardens, lone farms and woods of the eastern half, a generation earlier | Josephinische Landesaufnahme, section 72 (1773-81), Wikimedia Commons | public domain | 35-198 m |
| Looked at, not measured | *Batailles d'Essling et de Wagram 1809*, Wien Museum 37779 | CC0 | small scale |
| Heights | Terrain Tiles (skadi N48E016) | see `field/CREDITS.md` | radar, two metres of noise |
| Measures of granary, bridges, gardens, bridgehead, state of crops and weather | `docs/research/battles/aspern-1809.md` (Koch, Hoen, Angeli, Petre, Valentini) | | |

Pasetti drew fifty years after the battle but before the Danube was regulated (1870-75), and at a scale that shows single houses. Where he and the plans of the battle disagree, he is believed for what does not move (villages, roads, farms) and they for what does (channels, woods, works).

## Sure

- The places of Aspern, Essling, Enzersdorf, Hirschstetten, Breitenlee, Raasdorf, Stadlau, Kagran, Leopoldau, Pysdorf: 10-70 m.
- Aspern: three rows of houses between two long streets and an edge road on the old bank, all meeting at the western end, where church and churchyard lie in the corner of the roads to Hirschstetten and Stadlau.
- Essling: one street, a loop of road round the back of the village on the north, the walled castle garden thrust out into the plain, the granary at its eastern corner (36 by 18 m, three storeys, 48 openings), the long garden south of the street.
- Enzersdorf: a walled oval with three gates.
- The plain: level. There is no hill here, and none has been put in to please the eye. The terrace edges are about a metre.
- The Stadlau arm bends to a sharp V in front of the Lobau, and the French bridge lay in that V: Pasetti has the later road and the remains of a trench there, Timlich draws bridge and works there.
- Green corn standing, trees in full leaf. The colours of the fields are those of the third week of May, not of July: rye in ear and paling, wheat and oats green.

## Guessed

- Course of each arm of the Danube on that very day. Pasetti is some fifty years later; the river moved every spring. Error perhaps 100-200 m at the main stream, less at the Stadlau arm, whose bends all three maps share.
- The wood before the bridge. Timlich draws it deep, Pasetti half as large. It is drawn between the two and kept open where the engine has the Guard.
- The bank and ditch along the road between the villages: that they existed is certain, that they lay on the northern side is likely, 0.85 m and 0.7 m are estimates.
- The height of churchyard wall (2.2 m), garden wall (2.3 m) and town wall (4.6 m).
- The look of Aspern church (the ordinary village church of the country stands for it; today's was rebuilt after the battle), of the castle, and roof and colour of the granary in 1809.
- The brickworks by Aspern: on no map found. They stand south-east of the village where the French left rested.
- The bridgehead: its shape is that of the engine's battle, moved with the bridge.
- Which house burnt. Shares only: Aspern four in ten, Essling three in ten.
- The swell from Breitenlee to Raasdorf, which hid the Austrian columns: the record speaks of a few metres. 1.6 m are added to what the survey has left of it.
- The kinds of trees on the islands: black poplar, aspen, elm, oak, alder and willow grew there. The program has no black poplar; the broad crown of the lime stands for it and for the elm, the birch for the alder.
- The trees along the road between the villages: Pasetti draws a row, its kind is not known. Lombardy poplars stand there.
- That the low ground inside the line of the floods was all meadow, pasture and wood. Pasetti draws his flood line of 1830 and 1862; the old plans show no ploughland inside it.
- Mühlgrund and Mühlhaufel by the upper arm are drawn as brush: Timlich has meadow and bushes, Pasetti has wood, and Hiller's men stood there in formed bodies.
- Field strips: laid out by the program in the manner of the country, not from a cadastre.
- South-east of Enzersdorf Pasetti's sheet ends. Roads and woods there run on by guess.

## What was done to the survey

The river country of today has nothing of 1809: the New Danube, the harbours of Lobau and Albern, the tower blocks of the Donaustadt, the grown-up woods. All of it, and the built-up villages, the tip at the Rautenweg, seven gravel pits and the new town on the old airfield, is cut out and the ground stretched anew from its rim. The high bank of Simmering is put back in the south-western corner. Then the arms were cut in again along the old maps.

## Corrections to the engine's ground

In `war/battles/aspern-1809.js`, each because a fitted map proves the older figure wrong:

| What | Was | Is | Proof |
|---|---|---|---|
| French bridge, with its named place | -870, -3088 | -578, -3140 | Pasetti's V and road, Timlich's bridge at about -530, -2950 |
| Stadlau arm | traced from Johnston, 200-400 m off in places | Pasetti's line, checked with Timlich and Johnston | |
| Dry arm round the Gemeinde-Au | the same | the same | |
| Bridge road, bridgehead and its named place, road by which troops come and go | led to the old bridge | moved with the bridge by 290 m | |
| Mühlau wood | a box that lay across the arm | on the northern bank, before the bridge | Timlich, Pasetti |
| Lobau | its northern edge lay in the new arm | inside the arms | |
| Essling | 1054, -678 | 925, -650 | castle at 858, -695 and granary at 933, -526 (Wikidata), houses of Pasetti from 560 to 1240 |
| Raasdorf | 4349, 2474 | 4060, 2790 | church at 3947, 2887 (Wikidata), houses of Pasetti |
| Road Aspern to Essling | straight pieces, up to 205 m off between the villages | Pasetti's road through both villages to Enzersdorf | Pasetti, both plans of the battle |

Two units move a little, because the corrected dry arm ran through them: F001 stands 75 m further east, A001 60 m further north. All others stand where they stood.
