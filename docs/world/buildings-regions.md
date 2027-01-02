# Houses of nine countries, and the buildings known by name

`field/buildings-regions.js`, loaded by `buildings.js` after the kit. Everything is made in code out of the fourteen surfaces that were there before: no new texture, no new download. `buildings-regions-proof.js` is only for looking.

## For the builders of landscapes

**Houses.** Nothing to do. A village of region `silesia` is handed the style `silesia`, one of `east-prussia` the style `prussia`, and so on (the names in `FIELD.REGIONS`); the full names of the regions work too. `FIELD.built.houses` was left empty on purpose: the style stands in the checksum of the baked plans, and a new name would make every baked plan worthless.
Villages of 90 to 160 houses and more are built as small towns, in closed rows of two and three storeys. A church comes with `church: 1`; in Egypt every village over twelve houses gets a mosque unless you say `church: 0`.
A farm by itself (`kind: 'farm'`, or an entry in `farms`) is a court in the manner of the country, 46 by 40 m.
Any single building may be set by itself through `mills: [{ kind, x, y, yaw, style }]`: `saxhof saxtown silhof pruhof prulaube prutown fienile ligtown longere strecker zwerch danutown andaluz pigeontower maizecrib poiata pigeonpole church barn`. `yaw` 0 looks south, anticlockwise. Each such entry costs a draw, so use it for a few things only.

**Monuments** come by themselves when a village or a farm bears the name. They stand at their true latitude and longitude (turned with `turn`), at their true bearing. If the true place is farther from your village than its radius x 1.3 + 250 m, the middle of your village is taken instead.

| key | answers to the names | latitude, longitude of its origin | long axis, degrees of the compass | origin and extent |
|---|---|---|---|---|
| `hougoumont` | Hougoumont, Hougomont, Goumont | 50.670345, 4.394617 | south front 66.5 | south-western corner of the south front; farm 50 x 90 m, garden wall to 232 m east |
| `lahayesainte` | La Haye Sainte, La Haie Sainte, Haye-Sainte | 50.677985, 4.411942 | barn and house 87 | middle of the court; 50 x 62 m |
| `plancenoit` | Plancenoit, Planchenoit, Plancenois | 50.66077, 4.42998 | nave 75 | church in an oval yard of 66 x 56 m |
| `essling` | Essling (the granary) | 48.21624, 16.52398 | 12 | 36.6 x 17.6 m, doors to the east |
| `aspern` | Aspern, Gross-Aspern (the church only) | 48.21804, 16.48301 | 13 | 30 x 10 m, tower on the east side at the northern end |
| `eylau` | ... Eylau | 54.38442, 20.64165 (a guess, good to 100 m at best) | 84 (a guess) | church in a yard of 84 x 68 m |
| `marengo` | Marengo | 44.89576, 8.66973 (the tower) | lane 40 | tower, silk house, two dwellings, barn; 60 x 35 m |
| `novi` | Novi, Novi Ligure | 44.75777, 8.78711 | 75 | tower of the castle on the hill south of the town, with remains of its walls |
| pyramids | any field within 40 km of Giza | 29.97915, 31.13422 (the Great one) | north | see below |

To ask for one plainly: `monuments: [{ kind: 'hougoumont', x, y, yaw }]` in the map, or the same `kind` in `villages`, `farms` or `mills`. `x, y` is the origin of the table and `yaw` (radians from east, anticlockwise) the way its own east points; leave `yaw` out for the true bearing. To have none although the name fits, give the village `monument: 0`.

**What is taken away so that nothing stands twice** (only inside the monument's own ground): `farms`, `mills` and whole `walls` at Hougoumont and La Haye Sainte; `church` of the village and any entry of `mills`/`farms` with a kind that holds "church" at Plancenoit, Aspern and Eylau; any granary at Essling; a `tower`, `grange` or `church` at Marengo; a `tower` or `castle` at Novi. Where you had put a church or granary of your own near by, the monument takes your place for it, because your streets lead there, but its own bearing. Villages of fewer than seven houses become the monument alone. Hedges, orchards, woods and crops stay yours.

Seen against the places as they are now:
- Waterloo: orchards and hedges of Hougoumont are drawn at 16 degrees; the walls that stand lie at 23.5. At the eastern end of the garden that makes some 30 m. `HOUG` would fit with .41 in place of .28. The great orchard then begins at the garden's eastern wall.
- Aspern: the granary lay east and west in the place; it stands nearly north and south. Its northern end comes close to the lane behind.

## Houses: what was built and from what

| country | silhouette | sure | guessed |
|---|---|---|---|
| Saxony, Thuringia | three-sided court: gable and high arched gate to the street, stone below, timber frame above, tile at 50 degrees, barn across the back | plan, pitch, frame | shares of thatch (a third to a half of small houses), colour of the beams |
| Silesia | long low house, gable to the lane, logs or limewash, deep thatch with hipped top, boarded barns, white church with double onion | type | shares |
| East Prussia | broad log house, boarded gable with crossed boards, thatch nearly to the door head, some with an arcade; towns with tall gables; brick churches on field stone with stepped gables | the house near Eylau in Boetticher (1892) is one of them | how many had the arcade |
| Piedmont, Lombardy | two storeys, ochre or bare brick, low tile, gallery, open hay loft on piers, tall bell tower | type | colours |
| Brabant | the kit's brick houses, and the long farm under one roof | type | |
| Danube, Marchfeld | clay walls limewashed, gable and gate by turns in a closed row, barns behind the gardens | type | share of shingle |
| Andalusia | closed white rows, grilles, tile nearly flat; church of stone with a belfry of brick | type | |
| Egypt | mud brick, flat roofs with straw, upper room on part of the roof, towers of pots, small mosque | type | heights |
| Moldavia, Wallachia | the kit's reed-hipped houses and bordei; maize cribs of wattle, yard shelters, a wooden church and a three-lobed one of stone | type | |

These are types as open-air museums and survey works of each country show them, drawn from knowledge, not measured house by house.

## Monuments: sources, sure, guessed

- **Hougoumont.** Plan of its buildings (foundations and standing walls) on Wikimedia Commons, scaled by the walls that stand today as seen from the air: south front 48.8 m, great barn about 31 m. Looks: Gerard's lithograph, the aquatint of 1816-17, a watercolour from the wood, all in the Rijksmuseum (public domain). Sure: place, bearing, plan to 2-3 m, chapel, which gates there were, garden wall about 2.1 m. Guessed: height of chateau and tower, roofs (which were slate and which tile), arrangement of doors and windows, the two yard gates' exact form. Shown before the fire. Scaffolds behind the loopholes are left out. The northern side of the garden was a hedge and is the place's.
- **La Haye Sainte.** Plan in Beamish, *History of the King's German Legion* (1832-37), laid on the roofs of today; Mogford's and Gerard's prints. The western barn door is gone, as on the morning of the 18th. Guessed: roof coverings, exact lengths of stable and sties, the form of the gate (a dovecote gate after Mogford).
- **Plancenoit.** Today's church is of 1857. Place and axis from it, white stone from descriptions, tower and roof after its neighbours of that age. Elsholtz's picture of 1843 shows a low pyramid on the tower. Otherwise a guess.
- **Essling.** From photographs and its outline of today. Dormers and roof may have been renewed.
- **Aspern.** Rebuilt 1813-14 on the old site. Axis and place of the tower from today's, the rest the usual church of the Marchfeld. Shot holes follow the village's `battered`.
- **Eylau.** Length 39.86 m with the tower, breadth 13.7, walls 9.73 m, bare brick, no choir, tent roof with a small onion: A. Boetticher, *Bau- und Kunstdenkmaeler der Provinz Ostpreussen* II (1892), page 76. The eastern gable was new in 1879. Where exactly it stood is not proved; give the place yourself if you know it.
- **Marengo.** Three buildings and a tower of 10 m by local tradition (research file); the small square tower north of today's villa is taken for it. The shapes are the country's.
- **Novi.** Tower of 1233, 30 m, square, brick, tapering, corbels at the top: photograph and an engraving of about 1890. Side of 8.6 m judged by eye. The ring of ruins is a suggestion.
- **Pyramids.** Known places, sides and heights (Khufu 230.3 m and 138 m without its point, Khafre 215.3 and 136.4 with the casing at its top, Menkaure 103 and 64, five small ones), standing on ground of 60-72 m, lowered by the curve of the earth. From the middle hamlet of Embabeh the Great one lies some 12 km off, about 0.65 degrees high, in the south-west. Where the graphics level sees less far, they are brought nearer and made smaller alike.

## Weak

- Window and door patterns are regular; close up the towns repeat themselves.
- The bell openings have louvres but no bells; no house has an inside.
- Hougoumont's formal garden has no beds or paths.
- A burnt state of Hougoumont is not drawn: `state.fires` near its buildings burns them like any house.

## Figures (level high, shadows counted)

| view | draws | triangles |
|---|---|---|
| Hougoumont from 300 m, before / after | 20 / 11 | 71 k / 76 k |
| La Haye Sainte from the crossroads, before / after | 18 / 19 | 83 k / 85 k |
| Plancenoit from 200 m | 17 | 222 k |
| Hassenhausen from the air, every village of the field loaded | 10 | 140 k |
| Essling by day from the east | 37 | 191 k |
| a village of 50 houses from its street | 12-16 | 100-150 k |
| an East Prussian town of 130 houses from within | 15 | about 300 k: at the limit |
| Hougoumont at level low | 3 | 11 k |

No texture was added. Single buildings of `mills` and `farms` within 350 m of each other now share one mesh, which saves a draw each.
