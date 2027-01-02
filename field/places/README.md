# How to make a battlefield

One battle, one file: `field/places/KEY.js`, where KEY is the engine's name (`war/battles/KEY.js`). Nobody else edits it. Two baked files go with it: `field/data/KEY-heights.js` and `field/data/KEY-plan.js`. All are read only when the battle is opened. `waterloo-1815.js` is the pattern; copy it.

The fifteen names already stand in the pickers (top of `places.js`). Without a file the page says "This battle has no landscape yet. Play it on the map." and the map goes on working.

## Step by step

1. **Origin and size.** Take both from the engine: `size` is `WAR.prepare(KEY).ground.size`; the origin is the middle of its square. The research file (`docs/research/battles/KEY.json`, `originNote`) gives the corner; add half the size. x east, y north, metres; 111 132 m to a degree of latitude, 111 320 x cos(lat) to one of longitude. The size must be a multiple of 200. If the engine's battle is not drawn north up, give `turn`, the compass bearing of its +y (Kagul: -25): x and y are then the engine's everywhere, and sun and survey are turned to fit.
2. **Places first.** Get villages and farms from Wikidata (CC0) and compare them with the engine's. Three that agree within 30 m prove the origin. Only then fit an old map to those points and read roads, woods, streams and hedges from it. Do not copy OpenStreetMap (its licence does not suit us).
3. **Write the file** (see below), then `node field/tools/heights.js KEY`. It fetches the elevation tiles into the system's temporary folder (about 6-25 MB, once) or reads them from a folder given as the next word. It takes some ten seconds. Read what it prints: for each `mend` how much was taken away, for each stream whether it runs downhill and how far the survey had to give way. More than 5-6 m means that the line is not in the valley.
4. **Mend the survey.** Draw the relief as a picture and look for what is straight: motorways, railway banks, tips, reservoirs, towns. Put each into `survey.mend` and run again.
5. **Compare with the engine:** `node field/tools/same.js KEY`. For every line that says DIFFERS find out which is nearer the truth. If yours is wrong, mend it. If the engine's is, write the reason into `settled` and report it. Do not settle a height or a unit in the water without having looked.
6. **Look at it:** `node field/tools/shot.js --scene KEY --out FILE.png --size 960x540 --eye "x,y,h" --at "x,y,h"`, h above the ground. From 250 m up first, then from the saddle, at the three or four places for which the battle is known.
7. After any change of roads, woods, villages, water or fields bake the plan again: `node field/tools/heights.js KEY plan`. An old plan is noticed and laid out anew while the page loads, which costs seconds.
8. Add the sources to `field/CREDITS.md`. Commit only your own files.

## What the file says

`FIELD.place(KEY, { ... })` with

| | |
|---|---|
| `name year lat lon size turn day start` | `day` of the year and `start` in seconds of local sun time, as in the engine |
| `season` | `summer`, `high summer`, `autumn`, `winter` |
| `region` | a style of country, below |
| `demo` | `{ at, axis, a, b, weather }`: where demo.html plays its little battle; `axis` is the compass bearing in which army a looks |
| `fields` | only if the region's are wrong: `along deep wide common courses` (three great fields, each `{ crop: weight }`) |
| `survey` | `smooth` (cells), `woods` (cells; takes forests off a survey that saw their tops), `mend`, `streams` |
| `settled` | `{ 'village Name': 'why the engine is off' }`, the beginning of the line that same.js prints |
| `map: pen => ({ ... })` | the lines: `roads woods villages farms mills walls hedges works water bridges cuts mounds tables floors vineyards clear` |
| `extra: (map, FIELD) => {}` | a last word, when all is read |

The pen has `at(lat, lon)`, `road(kind, width, pts, name)` with kinds `high track path`, `village(name, lat, lon, houses, radius, more)`, `spot(name, x, y, houses, radius, more)`, `ring(x, y, rx, ry, seed)` for a wood of no known shape, `box(x, y, length, width, degrees)`, `curve(pts)`, `style`.

`survey.mend`, a list:
- `{ name, poly }` or `{ name, line, width }`: forget the ground inside and stretch it anew from the rim.
- the same with `add: metres` (and `soft`, metres of fading): raise or lower the ground inside. For a crest since dug away.

`survey.streams`: `{ kind: 'stream' | 'river', name, width, pts }`. A rough line near the valley will do; the tool looks for the valley floor beside it and makes it fall steadily. Ponds and lakes go into `map.water` as polygons (`poly`).

`cuts`: `{ pts, width, depth, side }`: sunken lanes, ditches; a depth below nought heaps up a dam or dyke. The ground has a point every 6 m (8 m in fields over 16 km), so nothing narrower than some 12 m from lip to lip can be shown, and a lane comes out wider than it was.

A walled farm is a village with `{ kind: 'farm', yaw }` and one house; a hamlet has `houses` and a radius; `{ church: 1 }` gives a church. `farms: [{ x, y, yaw, style, plan }]` sets one building group exactly (`plan: 'haye'` is La Haye Sainte).

## Regions

`FIELD.REGIONS` in `places.js`: moravia, russia, castile, saxony-thuringia, silesia, east-prussia, piedmont-lombardy, belgium, danube-marchfeld, andalusia, egypt, moldavia-wallachia. Each gives houses, plants, shape of the fields, corn and day of harvest. Until a style has its own builders the nearest existing one is used (Silesia and East Prussia: Saxon houses; Andalusia: Castilian; the Marchfeld: Moravian; Egypt: Egyptian houses but Iberian plants).

Who builds a style: make `village.style` (or `map.region`) of exactly that name known to buildings.js (or plants.js), and say `FIELD.built.houses.push('silesia')` or `FIELD.built.plants.push('egypt')` in a file loaded after `places.js`. From then on every place of that region uses it. No place needs to be changed, but plans must be baked again only if fields change.

## Sizes

Up to 16 km: a height every 25 m, ground drawn every 6 m, plan of the fields in 1024 cells. Above: a height every 40 m, drawn every 8 m, 1280 cells, textures of the ground half as large again at the highest level. Waterloo (12 km) weighs 518 KB, a trial of 23 km 600 KB. If yours is over 600 KB, raise `survey.smooth`: noise is what weighs.

## Pitfalls

- **Two origins.** Most mistakes look like "everything is 300 m off". same.js tries shifts, mirrors and turns of the heights and says which would fit better. On flat ground (the Marchfeld, Egypt, the Trebbia) heights prove nothing: trust the villages.
- **The engine's heights may come from a sketch or from hills in a list.** Where they do, the survey is the nearer truth; say so, do not bend it.
- **The survey is today's.** The mound of the Lion, the lignite pits, the dammed Goldbach, the regulated Danube. Rivers that have moved since must be drawn from an old map, and the old bed cut with `cuts` if the survey no longer has it.
- **It is radar here and there**: 2-3 m of noise and the tops of woods. `smooth` 1 to 2.5. Woods that stand today but not then need a `mend` with `add`, or `woods`.
- **Engine units in your wood or pond.** same.js names them. A wood may be open there, or the engine's place may be wrong; the man in the pond is always wrong.
- **Hedges and walls** want points every 10-20 m where the ground rolls. A hedge along a road must keep off it by half its width and 2 m.
- **Roads meet** only if they share a point. Roads through villages become the streets, so draw them before you place houses.
- The names of crops, woods and works are those of CONTRACT.md. An unknown one falls back silently.


> Dress, houses and plants: see docs/world/DRESS-ELSEWHERE.md before building any of them.
- **Frozen lakes that bore troops**: give the pond `firm: 1`. Its bed is then filled up to just under the ice, so that men stand on it and not waist-deep in it. Under full snow cover (`snowcover` near 1) the ice is snowed over and the beaten roads show grey.

> Plants of the regions are built (branch helper2, file `field/plants-regions.js`, merged here soon). How to ask for palms, olives, mulberry rows, vines on trees, river woods, maize, lodged rye: `docs/world/plants-regions.md`. Rymnik must put `maize` into `fields.courses` itself; Marengo gives `alberata` as a list, so that the open ground east of the town stays open. After any change of map run `node field/tools/heights.js KEY plan`, or the plan is laid out anew at every load (Waterloo's is out of date now: its checker mends it).

> Houses of the regions and the monuments are built (branch helper2, merged here soon): `docs/world/buildings-regions.md`. A monument stands up by itself from the name of the village or farm, at its true place and bearing, and takes away what the place file had drawn there; `monuments: [{ kind, x, y, yaw }]` asks for one, `monument: 0` for none. Waterloo: the orchards and hedges of Hougoumont are drawn at 16 degrees, the standing walls lie at 23.5; in HOUG `.41` would fit in place of `.28` (check against a plan, then bake the plan again).
