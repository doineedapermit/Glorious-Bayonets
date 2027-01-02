# The ground at Friedland, 14 June 1807

What `field/places/friedland-1807.js` shows, where it comes from, and how far to trust it. x is east and y north of the middle of the map (54.44486 N, 21.00177 E), in metres. The picture is the late afternoon, 16:45 local sun time: hot, dry, almost no cloud, corn standing.

## Sources

| Used for | Source | Terms | How well it fits |
|---|---|---|---|
| River, brooks, banks, roads, village plans, 303 heights | Prussian survey 1:25 000 (Messtischblatt), sheets 1591, 1592, 1691, 1692, surveyed 1913 | public domain | placed by the corners of the sheets; 30 m |
| What was there in 1807: villages, roads and their trees, ponds, mills, brickworks, woods | F. L. von Schroetter, *Karte von Ost-Preussen*, 1:150 000, surveyed 1796-1802, sections VI and XI | public domain | 200 m; stretched to the survey |
| Woods, mill pond, hollows, the lines of the armies | O. von Lettow-Vorbeck, *Der Krieg von 1806 und 1807*, vol. IV, plan of Friedland 1:25 000, drawn on the survey of the 1860s (Russian edition) | public domain | 100 m, worse in the south-west corner |
| Church of St George, place | Wikidata | CC0 | 30 m |
| Church of St George, form | article on the church, news.rambler.ru/community/53084628 | facts only | words: three naves, brick, tower of six storeys, 60.6 m, battlements and spire set on after the fire of 1772, St Anne's chapel on the south side 1506 |
| Relief | Terrain Tiles (skadi N54E020, N54E021) | see `field/CREDITS.md` | radar: 2.2 m too low in the middle, 2-3 m of noise |
| Corn, clearings, bridges, weather | the record, `docs/research/battles/friedland-1807.md` | | words |

The rule followed: the older map says *what* was there, the younger one says *where*. A farm, a road or a pond that is on the sheet of 1913 but not on Schroetter's is left out.

## Sure

- The Alle: its course, a width of 50-65 m, banks 10-14 m high, steep on the outer side of each bend. The river has not moved below the town since 1800. Above the dam its old bed lies under a lake made in 1923; the line comes from the boundary of the two counties, which followed the river and is still drawn on the sheets.
- Friedland in the bend, between the river and the mill pond, so that the town is entered from the west through a neck little more than 300 m wide. One lasting bridge, of wood, at the foot of the bridge street.
- The mill stream: a cut 5-8 m deep with steep sides from Posthenen to the pond, which split the Russian army in two.
- The plain: two flat swells between 30 and 36 m above the sea. There is no commanding hill. Napoleon's place at Posthenen stands some 8-10 m over the stream beside it, and no more.
- Posthenen, Heinrichsdorf, Sortlack, Kloschenen, Allenau, Georgenau, Bothkeim and Abbarten, within 50 m.
- The Koenigsberg road with its rows of trees, past Heinrichsdorf to the west, and the road by Posthenen which forks there for Domnau (Eylau) and Bartenstein.
- The Sortlack wood, whose northern edge lay about 1650-1750 m south of the middle of the map.
- Rye and wheat over the whole plain, high enough to hide men lying down (the record).

## Guessed

- The church beyond those words: its length (about 60 m), width, windows, gables, colour and the shape of the spire. The height is today's; that the spire already stood in 1807 is likely, not proved, because the source gives no year for it.
- The three clearings in the Sortlack wood in which Ney's columns waited. Savary tells of them; no map has them. They follow the brook, the track and the places of the units.
- How many houses a village had, and which house stood where. The streets are from the sheets of 1913, when the old core of the town still lay on its medieval grid.
- The town wall: that some of it stood, and how high. Its line is the edge of the old core.
- The two bridges of boats: one above, one below the lasting bridge. The record gives only that.
- Which field bore which crop. The shape of the fields is that of open fields worked in strips.
- Kinds of trees. The maps give mixed wood; oak, lime, birch and spruce are likely here.
- The long pond that Schroetter draws west of the Russian centre. Two generations later there was marsh, and marsh is shown.
- The bed of the Alle under the lake, in its height: from 16 m at the dam to about 20 m at the southern edge.

## Not as it was

- The bridges of boats are drawn as wooden trestle bridges.
- Houses are of the Saxon kind (timber frame, thatch or tile). In the town the real ones must have stood closer together.
- The heights are stored coarsely (25 m between points before the streams are cut in), so the brinks of the Alle and of the mill stream are softer than in nature.
- The roads on the survey that were built later, the railway, the lake of 1923 and the reservoir are left out; where the radar saw them, the ground is smoothed over.
- At six of the 303 spot heights the survey was so far off that the height was not used. Over all of them the finished ground differs by 0.8 m in the mean, 1.3 m in the mean square.

## Mended in the engine

`war/battles/friedland-1807.js` had its ground from a sketch. Changed, each because the sheets of 1913 or Schroetter's map show it otherwise. No unit, village or start place was moved.

1. Heights: now 100 m means of the ground above, 13.3 to 62.7 m. Tree tops, the reservoir and a knoll of 5 m at (-780, -960) that no map knows are gone.
2. The Alle: was up to 1229 m off in the south, 152 m on average.
3. The ford of Kloschenen: was given in the coordinates of the record and so lay in the far north-east corner. Now at (1125, 1640).
4. The mill stream (up to 633 m off) and the outline of the mill pond.
5. The Eylau road (up to 1026 m off): Georgenau, the fork at Posthenen, Friedland, the bridge, then east.
6. The Koenigsberg road west of Heinrichsdorf (up to 677 m off).
7. The tracks to Sortlack, from Posthenen to the Sortlack wood, to Kloschenen and to the boats.
8. The three bridges, which now lie on the river: (1335, -21), (1085, -84), (1455, 636).
9. The outlines of the woods of Georgenau and Bothkeim; the wood of Gnatten added.

`node field/tools/same.js friedland-1807` finds no difference left that matters, and every unit stands dry.
