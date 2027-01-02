# Plants of single countries

`field/plants-regions.js`, read by the ground and by `plants.js`. It adds trees, groves, rows, grass and crops that belong to one country, and lets corn ripen by the day. Trees are grown, pictured from afar and lit by the same code as all others.

## What a place gets by itself, from its `region`

| region | trees | fields |
|---|---|---|
| `egypt` | date palms (tall, leaning, twin stools, young), sycamore figs, acacias, tamarisk on the banks; loose palm groves round every village. No trees along roads | short burnt grass |
| `andalusia` | old olives on two or three limbs, holm oaks, pine, a few poplars | as before |
| `piedmont-lombardy` | vines on maples, elms and poles; pollarded mulberries; Lombardy and black poplars, oaks, willows | `vines` (from `vineyards`) become rows of vines on trees, 9 m apart. About a third of the other furlongs have such rows, or mulberries, on their strip borders |
| `danube-marchfeld` | black poplar, white willow, alder, oak, pollard willow. In a wood's own `mix`, `lime` becomes black poplar, `birch` alder, `willow` white willow, so Aspern's islands needed no change | green corn in May |
| `moldavia-wallachia` | oak, lime, black poplar, willow, mulberry, wild fruit. No trees along roads | `grass` and `pasture` are feather grass, `rough` and `fallow` wormwood and thistles; burnt pale from July |
| `east-prussia` | birch, alder, oak, lime, spruce, pine. From mid-December to mid-March spruce and pine carry snow | |
| `belgium` | as before | rye 1.6-1.7 m to the ears, half ripe on 18 June, laid in swathes by rain |

All other regions keep their trees. Wherever a place names a `region`, rye, wheat and oats are green until about 50 days before its `harvest` and gold a week before it.

## How to ask for more

| in `map()` | |
|---|---|
| `woods: [{ kind: 'olive', density: .2, poly }]` | a grid, 10 x 10 m. Also `'palm'` (8 x 8 m, loose, with gaps), `'mulberry'` (9 x 7 m), `'alberata'` (rows 14 m apart). `grid: [between, along]` and `dir` (radians) change it; else it follows the longest side. Keep `density` under .3, or the ground becomes forest floor |
| `woods: [{ kind: 'au' }]` or `'alder'` | river wood; alder wood. Ordinary woods, density .5-.8 |
| `rows: [{ pts, kind, step, gaps, w, h }]` | trees along any line: `poplar lime mulberry willow palm alberata blackpoplar`. `step` metres, `gaps` share missing (.06). Draw one line for each side of a road |
| `trees: [{ x, y, kind, w, h }]` | single trees |
| `roads: [{ ..., plain: 1 }]` | no trees along this high road |
| `alberata: .3` or `[[x, y, radius, share], ...]` | Piedmont: share of furlongs with vines on trees; a list means only there. 0: none |
| `lodged: 0..1` | how much tall corn lies flat (.55 in Belgium in June, .12 elsewhere) |
| `fields.courses: [{ maize: 5 }]` | crops `maize`, `olives`, `alberata`. Maize grows with the day: knee-high in early June, 2.1 m from late July, withered by late September. Bake the plan again afterwards |

`map.clear` keeps every one of these away. For Marengo: leave the ground between the town and the Fontanone to Castel Ceriolo open with `alberata: [[x, y, r, .8]]` round the eastern belt only. For Rymnik give `maize` in the courses. For Novi use `vineyards`.

## Lombardy poplars on roads

Not settled. What was found says only that the tree came from Lombardy by about 1700, that engineered roads north of the Alps were planted from the later 18th century, and, in a 19th-century remark, that Napoleon liked to line his roads with it. No source was found that names a road near Marengo, Novi or the Trebbia planted in 1799-1800. So: high roads of Piedmont keep loose, gappy poplar rows as they had before this work (a guess); Egypt, Andalusia and Moldavia have none; anywhere else ask with `rows`, and only with a map or a witness.

## Sources

- Tall rye: W. Siborne, *The Waterloo Campaign* ("remarkably tall rye", squares hidden by it at Quatre Bras); E. Cotton, *A Voice from Waterloo* (rye, wheat, barley, oats, beans, peas, potatoes, tares, clover, "some of great height"). Project Gutenberg 58268 and 69670, searched for these words.
- Olives: articles of the Spanish ministry of agriculture, seen as search summaries: traditional Andalusian groves under 100 trees to the hectare, 10 x 10 m, two or three trunks.
- What stood on each field: `docs/research/battles/` (trellised vines and mulberries at Marengo, vines hung on trees on the Trebbia, maize at Rymnik and Novi, olive and holm oak at Bailén, birch wood at Eylau).

**No pictures were compared.** Wikimedia Commons refused every request (too many from this address) and the Metropolitan Museum's interface no longer answers. Shapes and colours of palm, olive, vine, steppe and snow are from general knowledge. They should be held against photographs and period plates.

## Guessed

Height of palms (4-16 m) and of vines on trees (fork 2.4-3.1 m, trees 6 m apart); share of a third of the furlongs; which trees stand in which parts; days on which corn and maize change; where rain laid the rye; thickness of snow on boughs; feather grass and wormwood at Kagul and Rymnik.

## Weak

- From the side the near edge of a maize field shows its three layers as steps, and its cobs and tassels repeat.
- Snow on spruces reads as separate pads within some 60 m. Snow on conifers is part of the tree: it stays if the weather says there is none.
- Steppe grass stands only within 90 m (high), 50 m (medium), not at all at low; beyond, the ground's colour stands for it.
- Alberata rows follow strip borders, not ditches or farm tracks.
- At the lowest level far trees have 64-point pictures; palms there are drawn with fewer fronds.
- Egypt, Andalusia, Piedmont, Moldavia and East Prussia were seen only on the bench and on the plain: they have no places yet.

- Draws at medium are over the plants' proportional share of 60: 76 with Piedmont's plants on the plain, 69 before this work.
- From 400-600 m the vine rows read as joined lines; single garlands show only through a glass.

## Figures (plants only, shadows included)

| | draws | triangles |
|---|---|---|
| Waterloo, hill, high | 81 (before 81) | 460 000 (before 460 000) |
| Aspern, far, high | 62 (before 60) | 360 000 (before 337 000) |
| Plain as Piedmont, high, worst view | 90 | 713 000 |
| Plain as Piedmont, medium | 76 | 315 000 |
| Plain as Piedmont, low | 28-36 | 160 000 |

Textures were not measured for plants alone. Reckoned from sizes, a country with 14 tree forms takes some 65 MB at high, a little over the share of 60, as before.

## Bench

`--scene parade --woodcam fields --region NAME --day N --sights "x,y,h|x,y,h|fov;..."`, or `--scene plain --woodcam trees --region NAME` for a whole country.
