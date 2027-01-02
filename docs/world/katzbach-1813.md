# The ground at the Katzbach, 26 August 1813

What `field/places/katzbach-1813.js` shows, where it comes from, and how far to trust it. x is east and y north of the middle of the map (51.11256 N, 16.10889 E), in metres; that middle is 5500, 7500 of the research file. The field is 16 km square. The hour is 14:00 and it rains.

## Sources

| Used for | Source | Terms | How well it fits |
|---|---|---|---|
| The origin | the engine's own heights laid on the open survey | | 0.6 m in height, a few metres in place |
| Sites of villages (check) | Wikidata, 13 km round | CC0 | mostly within 100 m |
| Every road, stream, wood, pond, village and manor | Königlich Preussische Landesaufnahme, 1:25 000, surveyed 1886: sheets 4861 Goldberg, 4862 Kroitsch, 4863 Wahlstatt, 4961 Schönau, 4962 Kolbnitz, 4963 Jauer (scans at mapywig.org) | public domain by age | 20-30 m, by the corners of the sheets |
| What was there in 1813 and what came later | A. K. Johnston, *Battle of the Katzbach*, atlas to Alison's history, 1852 (archive.org) | public domain | read by eye, not measured |
| Heights | Terrain Tiles (skadi N50E015, N50E016, N51E015, N51E016) | see `field/CREDITS.md` | radar, noise of about two metres, smoothed |
| Heights now under water | spot heights of the sheets of 1886 | public domain | see below |
| Weather, state of the ground, crossings, sunken lanes | `docs/research/battles/katzbach-1813.md` (Friederich, Bogdanovich, Fabry, Koch, Sebastiani) | | |

The survey is 73 years younger than the battle. It is believed for what does not move (relief, valleys, villages, old roads between them). Johnston's plan has the same villages, streams and main roads.

## Sure

- The plateau between Katzbach and Neisse, some 190-200 m high, flat as a table, and its rim falling 40-50 m to the Neisse in a few hundred metres. This is the battlefield's whole story, and it is measured.
- The Wütende Neisse: its course, its narrow floor, the meadows from Schlaupe to Nieder-Krayn.
- The Katzbach passes Riemberg, turns north-east past Kroitsch, takes in the Neisse below Dohnau and passes south of Schmogwitz.
- The bridge of Kroitsch lay south of the manor, on the road to Nieder-Krayn (-4180, 2745). Both maps agree.
- The bridge of Nieder-Krayn (-2765, 1650), and from it two ways up the rim: one north-east to Jänowitz, one east through Nieder-Weinberg.
- The street villages: Kroitsch, Peterwitz, Hermannsdorf, Seichau, Hennersdorf, Mahlitsch, Triebelwitz.
- The high road from Goldberg by Laasnig, Seichau and Hennersdorf, north of Hermannsdorf, to Jauer.
- Heavy rain all day, clay soaked, streams in flood, sight a few hundred paces. In the picture's own weather the far rim cannot be seen from the valley. That is right. To look at the land itself, turn the rain off.
- Rye and wheat cut, stubble everywhere, some oats and clover standing, ploughing begun: the season, not a witness.

## Guessed

- **The outlines of the woods in 1813.** They are those of 1886. Johnston draws the whole rim from Nieder-Weinberg to Dohnau as broken and wooded, so scrub and single oaks are added there.
- The depth of the sunken lanes. That they were sunk and narrow (twelve to fifteen feet) is told; 1.2 to 2.4 m is an estimate, and the grid of 6 m makes them wider than they were.
- The bridges: wood or stone, and how wide. Nothing found. The streams are drawn in their beds, not over their banks, though they were rising.
- The mill races and ponds: as in 1886.
- The bog by the Silberfliess and the Plinsengrund: wet meadow in the picture, since its marsh can only be one level sheet of water and these floors slope. The engine keeps its marsh at the Silberfliess.
- The closed yards of the manors: where the sheet has great squares. Size and roofs are those of the kind, not of the house.
- Churches: in the villages where the sheets show one, or where the village had a parish. Their look is the region's, not their own.
- Which crop lay in which field. The floors of the valleys are meadow, as the sheets mark them.
- The smallest closes and garden plots are fewer and larger than they were, and the tops of the steepest hills some 2-4 m too low: both keep the download small.
- The lime at the crossroads (400, 1245) that bears Blücher's name stands on Johnston's plan and on the sheet of 1886. Its age is not known.

## Left out, because later or not proved

The railway from Liegnitz to Jauer, the reservoir and its dam, brickworks, bone mill and sugar mills, the monument and the house of the invalids, Christianshöh, Neu-Hermannsdorf, Ernestinenthal. Windmills stand on the sheets of 1886 but not on Johnston's plan; none is drawn.

## The drowned valley

Since 1978 the Neisse between Bremberg and Schlaupe lies under the reservoir of Słup. The open survey has a level sheet of water at 171 m there. The water is taken out and the floor lowered to agree with the spot heights of 1886: 166-170 m along the floor, where the sheets have 165.7 m at (1540, -1230), 170.3 m at Brechelshof and 172.5 m north of Schlaupe. At the first of these the picture is still 5 m too high, elsewhere within about 2 m.

## What was wrong in the engine's battle

Changed in `war/battles/katzbach-1813.js`, each against the survey of 1886. No unit, order, grade or time was touched.

| What | Before | Now |
|---|---|---|
| Bridge of Kroitsch | -2999, 3514 | -4181, 2743, on the road from the manor to Nieder-Krayn |
| Bridge of Nieder-Krayn and its place | -2702, 1648 | on the river, some 55 m west |
| Bridge of Dohnau | -2083, 5157 | -2200, 4969 |
| Ford of Schmogwitz and its place | -126, 5701 and -100, 5600 | -111, 6221 |
| Katzbach | up to 500 m too far south below Dohnau, a wrong bend at Kroitsch | course of the survey, now over the whole map |
| Wütende Neisse | up to some 200 m off in places | course of the survey |
| Kroitsch, Dohnau, Schlaupe, Peterwitz, Brechtelshof | 100-370 m off | middle of each on the sheet |
| Klein-Schweinitz | -300, 5500 | -260, 4550: it was a kilometre too far north |
| Bremberg | missing | added at 1340, -2420 |
| Goldberg-Seichau-Jauer road | straight lines, by Hermannsdorf and Peterwitz church | by Laasnig and Seichau, north of Hermannsdorf, to Jauer |
| Liegnitz-Jauer road, Hennersdorf-Schlaupe, Kroitsch-Nieder-Krayn, the sunken road | straight lines | courses of the survey |
| Nieder-Krayn to Gross-Jaenowitz | missing | added: the second way up the rim |
| Silberfliess marsh | a strip across the hill | the floor of the brook |
| Mönchswald, wood on the scarp | a rectangle, one rough shape | the woods of the survey |
| Heights | the level of the reservoir | the old valley, at 188 of 25921 points. The rest is as it was |

Tried with both sides following history, three games each on the old and the corrected ground: history's winner came out in 1 of 3 before and 3 of 3 now, losses hardly changed, two of the hours (Hennersdorf taken, Weinberg retaken) were met once before and never now. Three games prove nothing; they show that the battle still runs.

Two things differ and are left: Yurkovsky's hussars stand in the park of Eichholz and some guns in the street of Seichau. Both spots are estimates of the record; the guns march through on the road.
