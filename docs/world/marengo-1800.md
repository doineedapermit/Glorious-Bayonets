# The ground at Marengo, 14 June 1800

What `field/places/marengo-1800.js` shows, where it comes from, and how far to trust it. x is east and y north of the middle of the map (44.8966 N, 8.7041 E), in metres. The picture is the morning, 08:00: cool and clear after a day of heavy rain, ground wet, wind from the west.

## Sources

| Used for | Source | Terms | How well it fits |
|---|---|---|---|
| Sites of churches and castles | Wikidata | CC0 | the yardstick |
| Rivers, brooks, roads, farms, marshes, vines, bridgehead | J. B. David and Mras, *Plan der Schlacht von Marengo*, Vienna 1823 (Polona, ZZK 1 818) | public domain | up to 190 m off before stretching |
| The same, independently drawn for print | A. K. Johnston, *Battle of Marengo*, sheets 1 and 2, Edinburgh 1852 (David Rumsey Map Collection) | public domain | up to 210 m off before stretching |
| Looked at, not measured | F. von Kausler, plate of Marengo (Rumsey) | public domain | |
| Look of the country: farms, walls, ditch, trees with vines | A. Herrmann, *Marengo*, 1903, pp. 125-129; Stutterheim in Hüffer; Furse; through the research files | | words |
| Heights | Terrain Tiles (skadi N44E008, N45E008) | see `field/CREDITS.md` | radar, two metres of noise |

Each plan was fitted to the villages and then stretched between them. After that the two agree within 50-100 m in the middle of the field and about 200 m at its edges. The lines here lie between them. Johnston may have drawn in part on older plans of the battle, so the two are not fully independent witnesses.

## Sure

- The plain: nearly level, falling to the north-west. The only swell, from Castel Ceriolo to Cascina Grossa, rises so gently that it is felt rather than seen. Nothing has been raised to please the eye.
- The villages, within about 50 m: Marengo, Spinetta, Castel Ceriolo, Cascina Grossa, San Giuliano Vecchio, Lobbi, Litta Parodi, Mandrogne.
- The Bormida wound in great loops and fell into the Tanaro north of the bridges. Today it is straight.
- The Fontanone: from the springs south of La Bolla, past Marengo and La Barbotta, to an old arm of the Tanaro; about 7.5 m wide, scrub and willow on the banks, marsh on its lower course (Herrmann, and both plans).
- One high road, straight through Marengo to San Giuliano, and the older road south of it, which joins it near the middle of the field.
- Scattered farms, each a closed court with walls 2-3 m high (Herrmann).
- Wheat standing, nearly ripe; trees and vines in full leaf.
- One bridgehead with one way out.

## Guessed

- The exact course of every river loop, to 100 m. Near the edges of the field, to 200 m.
- How deep the Fontanone was at each place. The survey no longer has the old bed by Marengo; it has been cut anew along the line of the plans.
- The lay-out of each court (house on the north, byre and barn round the yard, gate on the east) and how many houses each village had. Only the number and place of the courts are from the plans. Names of a few small farms are hard to read on the plans; "La Cascinetta" is a name given here to one without a legible one.
- Marengo itself: two dwellings and a silk-worm house with an old tower about 10 m high are recorded; how they stood to one another is not known to us.
- Which field bore which crop, and which had vines or a row of trees. The plans give the belts, chance the fields.
- The shape and height of the bridgehead's rampart, its guns by side, the two bridges' form, and that the trees before it had been felled.
- The marshes: the plans give their outline. Within it the picture has wet meadow, willow scrub and a few pools; where each pool lay is a guess.
- The river woods: the plans show scrub in the loops, not its kind. Willow, poplar, oak and bush are mixed for it.
- The eastern works of Alessandria, at the very edge, are a plain wall of brick.

## Not as it was

- No mulberry and no elm with vines hung in it: small fruit trees and limes stand for them. Young maize is drawn as low green corn.
- The bridges are trestle bridges. The real ones were of boats and pontoons.
- The Fontanone is shown with gentler banks than Herrmann describes: the ground has a point only every six metres.
- The houses have the plaster and tiles of Lombardy.

## Where picture and engine differ

Mended in `war/battles/marengo-1800.js`, because both plans show it otherwise:

1. The Bormida ran on due north to the edge of the map, and there was no Tanaro. It now turns into the Tanaro at about (-4700, 3640), and the Tanaro is there.
2. Its upper end at the western edge lay 400-500 m too far south.
3. The road to Sale: up to 300 m off.
4. The old road: up to 220 m off at its western end.
5. Marengo to Castel Ceriolo: a straight line, up to 370 m off; it goes by La Barbotta.
6. Castel Ceriolo to San Giuliano: a straight line, up to 300 m off; it goes by Villanova.

Left as they are, and settled in the place file: seven farms and two villages 90-200 m off, La Ghilina (the engine's point is its garden), the loops of the Bormida and the ditch (70-90 m on average), the bridgehead (the engine's stands 200 m too far east, but its gate and the hours of march hang on it). No unit had to be moved; all stand dry.
