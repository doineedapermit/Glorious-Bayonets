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
- `data/*-heights.js` (made by `tools/heights.js`): Terrain Tiles as above, tiles N49E016 N49E017 N48E016 N48E017 (Austerlitz), N55E035 N55E036 (Borodino), N40W006 N41W006 (Salamanca). Each holds the field on a 25 m grid, the country round it on a 160 m grid, and the streams, which the tool traces along the valley floors. At Borodino woods and the modern reservoir shore are softened; the reservoir itself still lies in the data as flat ground in the far north-east. The fall of each stream is a least-squares line along the valley floor; within 60-150 m of it the survey is raised or lowered to meet the line, by up to 8 m at a few false dams or holes of the 30 m survey (most near Kobelnitz and Sokolnitz), so the ground there is a likely one, not a measured one. Small relief, stream beds, ponds and mounds are added in code.
- `data/*-plan.js` (made by `tools/heights.js SCENE plan`): which furlong each 12.5 m belongs to. Invented in code from the roads, streams, woods and villages of `maps.js`; it is not a survey.
- `maps.js`: places of villages and monuments from Wikidata (CC0). Roads, woods and works drawn by hand after three plans in the public domain, seen on Wikimedia Commons and used only as references: Buturlin and Darmet, Plan de la bataille de Borodino, Paris 1824; a Russian plan of Borodino of the 19th century; A. K. Johnston, Battle of Salamanca, 1850. Good to about 100-200 m. Austerlitz roads, ponds and the run of the Goldbach follow a Czech plan of the battle at 1:60 000 (a modern schematic plan, used as a reference only, nothing copied; fitted to 27 surveyed places with errors of 40-600 m, then drawn to the villages: take roads as good to 150-350 m); woods and vineyards there are still from general knowledge. Kobelnitz, Bosenitz, the post house and Zbischow were moved by 100-900 m to their places in OpenStreetMap (place points only, looked up; (c) OpenStreetMap contributors, ODbL). The division into strips and crops is invented in the manner of each country and season; it is not a survey.
- `data/land-colour.js`, `data/land-form.js` (made by `tools/ground-bake.py`), all CC0:
  - polyhaven.com: grass_ground (pasture), withered_grass (dry grass, and the base of stubble), brown_mud_dry (ploughland, earth under stubble), brown_mud_02 (mud), park_dirt (dust), forest_leaves_03 (woodland floor), snow_02 (snow)
  - ambientcg.com: Grass004 (turf)
  - the cut straw of the stubble is drawn in code.
- Salamanca: the flat rocky tops of the two Arapiles, which the 30 m survey blurs, their ledges and scree are shaped by hand over the survey (tops at 900 and 888 m above the sea, estimated from the survey, with no measured plan); the rocks are made in code; single oaks and clumps are placed freely after the photographs.
- Looked at for the look only, nothing copied: photographs of the field of Los Arapiles from the Arapil Grande (Wikimedia Commons, "Battle of Salamanca battlefield panorama photos", panoramio), Lejeune's "Bataille de la Moskova".

## Vegetation
All pictures are CC0 (public domain dedication); nothing else was taken from outside.
- `data/plants-cards.js` (made by `tools/plants-bake.py`): branch ends composed from single leaves of ambientCG (https://ambientcg.com) LeafSet004, LeafSet014, LeafSet016, LeafSet019, LeafSet024, LeafSet025, LeafSet030, and of Poly Haven (https://polyhaven.com) models `shrub_02` and `shrub_04`. Pine needles, bare twigs, grass, wheat, rye, oats, barley, stubble and weeds are drawn in code.
- `data/plants-bark.js` (made by `tools/plants-bark.py`): Poly Haven textures `bark_willow_02`, `pine_bark`, `bark_willow`; birch bark drawn in code.
- All trees, bushes, shocks of corn, fields of corn and their far pictures are grown in code (`plants-trees.js`, `plants-crops.js`) when the field opens.
- Wheat, rye, oats, barley, birch boughs and winter vine stocks were drawn anew in true measure by the same script (birch leaves from LeafSet004 and LeafSet014). Hedges and birches are grown in code. That vines in Lower Austria stood as low stocks with a stake each, close to the ground, until the 1950s: museum village Niedersulz, "Weinbau im Weinviertel anno dazumal" (read only, nothing copied).
- Looked at, not used: Lejeune, Battle of Borodino and Battle of Marengo; Vernet, Battle of Valmy; Shishkin, A Rye Field (all on Wikimedia Commons, public domain). Photograph "Dehesa1.jpg" on Wikimedia Commons, for the shape and tone of holm oaks.

## Buildings and works (buildings-works)
- `data/buildings-textures.js`: packed by `tools/buildings-pack.py` from 13 textures of Poly Haven (polyhaven.com), licence CC0 1.0: `reed_roof_04`, `roof_slates_02`, `clay_roof_tiles_02`, `roof_09`, `roof_slates_03`, `white_rough_plaster`, `clay_plaster`, `red_brick_plaster_patch_02`, `wood_trunk_wall`, `wood_planks_grey`, `old_stone_wall`, `sandstone_blocks_05`, `brown_mud_dry` (colour and displacement, 1k). The fourteenth, wattle, is made in code by the same script. Log ends, spoil, trodden ground, limewash and the dismantled houses are made in code, no outside files.
- All buildings, churches, mills, bridges, fences and earthworks are made in code (`buildings-*.js`). Pictures on Wikipedia and Wikimedia Commons were only looked at, none is used: izbas in museums, the churches of Borodino, Prace and Arapiles, La Haye Sainte and Hougoumont in prints of 1815-16, post mills, houses of the Village Museum in Bucharest, paintings of Borodino by Lejeune and Hess.

- **Crowds** (`crowd.js`, `formations.js`, `crowd-proof.js`): made in code, no outside files. Measures after the French drill regulation of 1791. Looked at for reference only, nothing copied: Lejeune, *Bataille de la Moskowa* (1822, public domain, Wikimedia Commons) and re-enactment photographs.

## Horses, riders and guns (horse-guns)
- Everything in `horses.js`, `horses-kit.js`, `horses-dress.js` and `guns.js` is made in code: the horses' bodies and gaits, saddlery, riders, cannon, limbers, caissons, wagons and the crew's drill. No downloads, no outside textures or models. The sewing tools and hats in `horses-kit.js` began as a copy of this project's own `men.js` / `men-kit.js`.
- Looked at only, nothing copied (Wikimedia Commons): Stubbs, "The Anatomy of the Horse"; Muybridge, "The Horse in Motion" and the plates of the gallop; a chart of the points of the horse; photographs of Gribeauval pieces and a caisson in the Musee de l'Armee; Meissonier, "1807, Friedland"; Detaille's cavalry; period prints of Cossacks; photographs of re-enacted cuirassiers and artillery trains.

## Camera and picture (camera.js, picture.js, picture-signs.js, picture-proof.js)
- Everything is made in code; nothing downloaded.
- Measured and looked at only, nothing copied: the values (light, middle, dark) of Lejeune, "Bataille de la Moskowa" and "Bataille de Marengo", and Gros, "Napoleon sur le champ de bataille d'Eylau" (Wikimedia Commons, public domain). The coloured plan follows the manner of hand-coloured battle plans of the time.

## Infantry, second pass (men*.js, uniforms.js)
- Everything is still made in code; nothing downloaded. Read only, through search summaries and not the pages themselves: for the Russian greatcoat rolled over the left shoulder (order of July 1808) and linen trousers in one piece with their gaiters, Viskovatov as quoted on marksrussianmilitaryhistory.info, vonpeterhimself.com and scribd.com; for British plumes by company, britishempire.co.uk and theminiaturespage.com.

## Battlefields with a file of their own (places/*.js)
- Waterloo: heights from Terrain Tiles on AWS (skadi, tile N50E004; same terms as above); farms and villages from Wikidata (CC0); roads, woods, hedges and hamlets read by eye from W. B. Craan, Plan du champ de bataille de Waterloo, Brussels 1816 (public domain). The mound of 1826, motorway, ring road and railway are taken out by tools/mend.js.
- Auerstedt: heights from Terrain Tiles on AWS (skadi, tile N51E011; same terms as above); villages, roads, brooks and woods read by eye from the Plan des Treffens bey Auerstädt am 14ten October 1806, Weimar, Geographisches Institut 1807 (public domain; scan of the University Library in Toruń on archive.org), set in place by the Prussian survey 1:25 000, sheets Eckartsberga, Naumburg, Apolda and Camburg, 1905-1912, and the railway map Jena bis Leipzig, 1846 (SLUB Dresden, Virtuelles Kartenforum: looked at only, nothing copied).
- Aspern and Essling: heights from Terrain Tiles on AWS (skadi, tile N48E016; same terms as above); churches, castles, farms and the granary placed from Wikidata (CC0); roads, houses, arms of the Danube, woods, gardens and terrace edges read by eye from F. Pasetti, Wien und die Donau in Niederösterreich, about 1862 (Wien Museum 106298/1, CC0); the state of 1809 from K. Timlich and J. Eder, Plan der Schlacht bei Aspern (Wien Museum 32470/3, CC0), A. K. Johnston, Battle of Aspern or Essling, sheets 1 and 2 (archive.org, public domain), and the Josephinische Landesaufnahme, section 72, 1773-81 (Wikimedia Commons, public domain); Batailles d'Essling et de Wagram (Wien Museum 37779, CC0) was looked at. No picture of any map is in the game. The buildings of its own are made in code.

## Plants of single countries (plants-regions.js)
- Everything is made in code: palm fronds, olive twigs, maize, feather grass, wormwood and thistles are drawn when the field opens. Vine, poplar, mulberry, alder and willow use the CC0 leaves listed under Vegetation. Nothing downloaded. Read only: Siborne and Cotton on Waterloo (Project Gutenberg).

Allied uniforms and colours (field/uniforms-allies.js): made in code. Seen for reference, nothing copied: plates of A. Sauerweid (1810), R. Knoetel (1890-1914, public domain), H. Knoetel; A. Cabaret, centjours.mont-saint-jean.com. See docs/world/uniforms-allies.md.

## Dress before 1807 (uniforms-early.js)
- All hats, cuts, riders and colours are made in code. Read for facts: A. V. Viskovatov, Historical Description of the Clothing and Arms of the Russian Army (1841-62 and 1899-1902, public domain), text in Mark Conrad's translation, plates in the electronic library of the State Public Historical Library of Russia; tables of facings of the War Times Journal and napoleonguide.com (facts only). Nothing of them is in the files.
- Houses of nine countries and the buildings known by name (`buildings-regions.js`): made in code, no outside file is in the game. Looked at only: prints of Hougoumont and La Haye Sainte (Rijksmuseum RP-P-OB-87.234, 87.241, 87.253, RP-P-1908-2537, RP-P-1909-1950, RP-P-1944-1808, public domain); plan of La Haye Sainte in N. L. Beamish, History of the King's German Legion (public domain); plans of Hougoumont, photographs of the granary of Essling and of the tower of Novi (Wikimedia Commons); A. Boetticher, Die Bau- und Kunstdenkmäler der Provinz Ostpreussen II, 1892 (public domain); aerial pictures of Esri World Imagery for places and bearings of buildings that still stand.
