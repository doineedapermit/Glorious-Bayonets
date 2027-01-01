# Sources and licences of the field

Each builder appends his own lines below.

## Code
- `lib/three.js`: three.js r180, MIT licence, text in `lib/three-LICENSE.txt`. Bundled whole from the npm package `three@0.180.0` with esbuild, as one classic script (`export * from 'three'`, format iife, global name THREE).

## Terrain heights
- `data/austerlitz-heights.js`, `data/borodino-heights.js`, `data/salamanca-heights.js`: cut by `tools/heights.js` from the Terrain Tiles on AWS Open Data, `s3.amazonaws.com/elevation-tiles-prod/skadi/` (N49E016, N55E035, N40W006), 25 m grid, lightly smoothed. Terrain Tiles are open data gathered by Mapzen / Tilezen; credit: "Terrain Tiles was accessed from https://registry.opendata.aws/terrain-tiles". Sources for these areas: SRTM, courtesy of the U.S. Geological Survey, and possibly EU-DEM, produced using Copernicus data and information funded by the European Union. Full list: https://github.com/tilezen/joerd/blob/master/docs/attribution.md. To confirm before release.

## Made in code
- All stand-in models, textures and smoke.

## Smoke and fire (smoke.js, fire.js)
- `data/smoke-puffs.js`: eight puffs of smoke, made in code by `tools/smoke-bake.py`. The noise block, flashes, flames and shot are made in code when the page starts. Nothing downloaded.
- Looked at only, nothing copied: Lejeune, "Bataille de Marengo" and "Bataille de la Moskowa" (Versailles, public domain, seen on Wikimedia Commons).

## Foot soldiers and dress (men.js, men-kit.js, men-body.js, men-moves.js, uniforms.js)
- All figures, movements, palettes and the painted regimental colours are made in code when the page starts. Nothing downloaded, no scan, no motion capture.
- Looked at only, nothing copied: Lejeune's "Marengo" and "La Moskowa" (Versailles, public domain) and photographs of re-enactors on Wikimedia Commons, for proportion, wear and colour.

## Sky, water, weather (`sky.js`, `water.js`, `weather.js`)
- Made in code: the colours of the sky (worked out from the scattering of light in the air), clouds, mist, rain, snow, water, ice, banks and reeds. No downloads, no outside textures or models.
- Looked at only, nothing copied: Lejeune, "Bataille de la Moskowa" and "Bataille de Marengo"; Gros, "Napoléon sur le champ de bataille d'Eylau" (Wikimedia Commons, public domain); re-enactment photographs.

## Terrain (terrain builder)
- `data/*-heights.js` (made by `tools/heights.js`): Terrain Tiles as above, tiles N49E016 N49E017 N48E016 N48E017 (Austerlitz), N55E035 N55E036 (Borodino), N40W006 N41W006 (Salamanca). Each holds the field on a 25 m grid, the country round it on a 160 m grid, and the streams, which the tool traces along the valley floors. At Borodino woods and the modern reservoir shore are softened; the reservoir itself still lies in the data as flat ground in the far north-east. Small relief, stream beds, ponds and mounds are added in code.
- `maps.js`: places of villages and monuments from Wikidata (CC0). Roads, woods and works drawn by hand after three plans in the public domain, seen on Wikimedia Commons and used only as references: Buturlin and Darmet, Plan de la bataille de Borodino, Paris 1824; a Russian plan of Borodino of the 19th century; A. K. Johnston, Battle of Salamanca, 1850. Austerlitz roads, woods and ponds are from general knowledge of the field, no plan could be fetched. Good to about 100-200 m. The division into strips and crops is invented in the manner of each country and season; it is not a survey.
- `data/land-colour.js`, `data/land-form.js` (made by `tools/ground-bake.py`), all CC0:
  - polyhaven.com: grass_ground (pasture), withered_grass (dry grass, and the base of stubble), brown_mud_dry (ploughland, earth under stubble), brown_mud_02 (mud), park_dirt (dust), forest_leaves_03 (woodland floor), snow_02 (snow)
  - ambientcg.com: Grass004 (turf)
  - the cut straw of the stubble is drawn in code.
- Salamanca: the flat rocky tops of the two Arapiles, which the 30 m survey blurs, are raised by hand by 9 and 7 m; single oaks and clumps are placed freely after the photographs.
- Looked at for the look only, nothing copied: photographs of the field of Los Arapiles from the Arapil Grande (Wikimedia Commons, "Battle of Salamanca battlefield panorama photos", panoramio), Lejeune's "Bataille de la Moskova".

## Vegetation
All pictures are CC0 (public domain dedication); nothing else was taken from outside.
- `data/plants-cards.js` (made by `tools/plants-bake.py`): branch ends composed from single leaves of ambientCG (https://ambientcg.com) LeafSet004, LeafSet014, LeafSet016, LeafSet019, LeafSet024, LeafSet025, LeafSet030, and of Poly Haven (https://polyhaven.com) models `shrub_02` and `shrub_04`. Pine needles, bare twigs, grass, wheat, rye, oats, barley, stubble and weeds are drawn in code.
- `data/plants-bark.js` (made by `tools/plants-bark.py`): Poly Haven textures `bark_willow_02`, `pine_bark`, `bark_willow`; birch bark drawn in code.
- All trees, bushes, shocks of corn, fields of corn and their far pictures are grown in code (`plants-trees.js`, `plants-crops.js`) when the field opens.
- Looked at, not used: Lejeune, Battle of Borodino and Battle of Marengo; Vernet, Battle of Valmy; Shishkin, A Rye Field (all on Wikimedia Commons, public domain).

## Buildings and works (buildings-works)
- `data/buildings-textures.js`: packed by `tools/buildings-pack.py` from 13 textures of Poly Haven (polyhaven.com), licence CC0 1.0: `reed_roof_04`, `roof_slates_02`, `clay_roof_tiles_02`, `roof_09`, `roof_slates_03`, `white_rough_plaster`, `clay_plaster`, `red_brick_plaster_patch_02`, `wood_trunk_wall`, `wood_planks_grey`, `old_stone_wall`, `sandstone_blocks_05`, `brown_mud_dry` (colour and displacement, 1k). The fourteenth, wattle, is made in code by the same script.
- All buildings, churches, mills, bridges, fences and earthworks are made in code (`buildings-*.js`). Pictures on Wikipedia and Wikimedia Commons were only looked at, none is used: izbas in museums, the churches of Borodino, Prace and Arapiles, La Haye Sainte and Hougoumont in prints of 1815-16, post mills, houses of the Village Museum in Bucharest, paintings of Borodino by Lejeune and Hess.

- **Crowds** (`crowd.js`, `formations.js`, `crowd-proof.js`): made in code, no outside files. Measures after the French drill regulation of 1791. Looked at for reference only, nothing copied: Lejeune, *Bataille de la Moskowa* (1822, public domain, Wikimedia Commons) and re-enactment photographs.

## Horses, riders and guns (horse-guns)
- Everything in `horses.js`, `horses-kit.js`, `horses-dress.js` and `guns.js` is made in code: the horses' bodies and gaits, saddlery, riders, cannon, limbers, caissons, wagons and the crew's drill. No downloads, no outside textures or models. The sewing tools and hats in `horses-kit.js` began as a copy of this project's own `men.js` / `men-kit.js`.
- Looked at only, nothing copied (Wikimedia Commons): Stubbs, "The Anatomy of the Horse"; Muybridge, "The Horse in Motion" and the plates of the gallop; a chart of the points of the horse; photographs of Gribeauval pieces and a caisson in the Musee de l'Armee; Meissonier, "1807, Friedland"; Detaille's cavalry; period prints of Cossacks; photographs of re-enacted cuirassiers and artillery trains.
