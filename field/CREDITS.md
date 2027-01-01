# Sources and licences of the field

Each builder appends his own lines below.

## Code
- `lib/three.js`: three.js r180, MIT licence, text in `lib/three-LICENSE.txt`. Bundled whole from the npm package `three@0.180.0` with esbuild, as one classic script (`export * from 'three'`, format iife, global name THREE).

## Terrain heights
- `data/austerlitz-heights.js`, `data/borodino-heights.js`, `data/salamanca-heights.js`: cut by `tools/heights.js` from the Terrain Tiles on AWS Open Data, `s3.amazonaws.com/elevation-tiles-prod/skadi/` (N49E016, N55E035, N40W006), 25 m grid, lightly smoothed. Terrain Tiles are open data gathered by Mapzen / Tilezen; credit: "Terrain Tiles was accessed from https://registry.opendata.aws/terrain-tiles". Sources for these areas: SRTM, courtesy of the U.S. Geological Survey, and possibly EU-DEM, produced using Copernicus data and information funded by the European Union. Full list: https://github.com/tilezen/joerd/blob/master/docs/attribution.md. To confirm before release.

## Made in code
- `maps.js`: positions of villages, roads, streams and works are a first approximation from memory, not traced from any map.
- All stand-in models, textures and smoke.
