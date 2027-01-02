# The field: contract for its builders

The renderer shows one moment of a battle. The game says what that moment is. **The renderer never decides anything**, so the same code serves the running clock, the pause, the turns mode, replays and rewinding.

Look at it: serve the repository folder and open `field/demo.html`, or open that file directly. Take pictures only with `field/tools/shot.js` (section 9).

## 1. Files and owners

| Builder | Files |
|---|---|
| architect | `shared.js` `core.js` `standin.js` `demo.html` `demo.js` `tools/shot.js` `lib/` this file |
| terrain | `land.js` `maps.js` `tools/heights.js` `data/*-heights.js`, ground textures `data/land-*.js` |
| sky-water-weather | `sky.js` `water.js` `weather.js`, `data/sky-*.js` |
| vegetation | `plants.js`, `data/plants-*.js` |
| buildings-works | `buildings.js`, `data/buildings-*.js` |
| infantry | `men.js` `uniforms.js`, `data/men-*.js` |
| horse-guns | `horses.js` `guns.js`, `data/horses-*.js` `data/guns-*.js` |
| crowds | `crowd.js` `formations.js` |
| smoke-fire | `smoke.js` `fire.js`, `data/smoke-*.js` |
| camera-picture | `camera.js` `picture.js` |

Write only in your own files. If you need a change in someone else's (shared.js and core.js included), work round it and name the exact change in your final report. `CREDITS.md` is shared: append your own lines, never rewrite the file. Your file starts almost empty; until it registers a module, the stand-in works in its place. Read your stand-in in `standin.js` first: it is the shortest correct example of your interface.

Plain scripts, no imports. Each file is one `(() => { ... })()`; the only globals are `THREE` and `FIELD`.

**Three.js.** `field/lib/three.js` is the whole of r180 as one classic script. The game's old `lib/three.js` holds only 51 names and no release number, so never load both. `ColorManagement` is off.

**Assets.** A page opened from `file://` may not fetch files or read image pixels. So every asset is a `.js` file that calls `FIELD.asset('land/grass', 'data:image/webp;base64,...')`. Load it with `await FIELD.need('data/land-grass.js')`, then `await FIELD.texture(key or [keys], { size, srgb, repeat })` (a list gives one texture array). Binary: gzip + base64 + `FIELD.unzip`. If an asset is missing, carry on without it.

Download shares in MB, base64 counted: terrain 9, vegetation 5, buildings 3, infantry 2, horses and guns 2, sky and water 2, smoke 1. Total under 25 with three.js.

## 2. Space, units, time

- Metres, seconds, radians. The simulation plane is **x east, y north**; origin is the scene's `lat, lon` in `maps.js`, the middle of a 12 800 m square. Origins never move: units are placed by them.
- Three.js world: `X = x`, `Y = height above the sea`, `Z = -y`.
- **Facing** is the angle from east, anticlockwise: 0 east, PI/2 north. `FIELD.bearing(compassDegrees)` converts. It equals `rotation.y` for a model built looking along +X.
- Every model is built in metres, looking along **+X**, standing on Y = 0, right hand at **+Z**.
- In a formation, positions are `(right, forward)` of the middle of the front rank.
- `state.now` is battle time in seconds since midnight. In shaders it is `uTime` (made small; convert event times with `field.rel(t)`).
- **Two clocks.** `uTime` drives everything that belongs to the battle: marching, loading, smoke, shot, clouds. `uWall` is real seconds and drives idle life: leaves, grass, flags, ripples, fidgeting. At 60x the flags must not go mad, and in a pause the grass still moves.
- **Everything is a function of (state, now, uWall).** Never add up `dt` to make smoke, dust or falling men. Jumping to any time must show the right picture at once. Only the camera and cosmetic fades may remember.

## 3. The state

`field.show(state)` before each frame. Nothing in it is changed by the renderer. Arrays may be new objects every frame: compare contents, not identity.

```js
{ now: 32940, day: 336,                        // seconds since midnight (local solar time), day of the year
  weather: { cloud: 0..1, fog: 0..1, fogtop: metres above the sea, haze: 0..1, rain: 0..1, snow: 0..1,
             wind: [x, y],                     // m/s, the way the air moves
             wet: 0..1, snowcover: 0..1 },
  units: [Unit], events: [Event], fallen: [Fallen], fires: [{ id, x, y, size, since, until }] }
```

**Unit**

| Field | Meaning |
|---|---|
| `id, side, nation, type, arm` | nation `fr ru at uk pr pt es pl tr` (more may come: fall back politely). arm `foot horse guns staff train`. type foot: `line light grenadier guard militia`; horse: `hussar dragoon cuirassier lancer chasseur cossack guard`; guns: `foot horse` |
| `name, regiment` | optional, for facings and colours |
| `men, start` | now, and at the beginning |
| `guns` | pieces, for `arm: 'guns'` |
| `x, y, facing` | middle of the front rank |
| `form` | `{ kind, ranks, front, file, rank, gap, width }`, lengths in metres, all but kind optional |
| `was, mix` | while changing form: the form it leaves, and how far it has got, 0..1. Men walk from the one place to the other. Afterwards `was` is absent |
| `act, since` | what it is doing and since when |
| `gone` | metres marched so far. Legs follow this, so feet do not slide. Above about 3x speed the crowd may cap the pace of the legs |
| `trail` | on a road: `[[x, y], ...]` behind the head, newest first; the column bends along it |
| `disorder` | 0 dressed ranks .. 1 a mob |
| `volley` | true: all fire together; false: each man at his own pace |

Form kinds: `line`, `column` (companies behind each other; `front` files), `mass` (closed up), `march` (road column), `square`, `open` (skirmish pairs), `crowd` (rout), `battery` (guns in action), `limbered`.
Acts on foot: `stand march quick run charge present fire melee rout`; mounted: `stand walk trot gallop charge melee rout`; guns: `stand march fire` and `limber unlimber` with `since`.

**Event** (kept about fifteen minutes, sorted by `t`, with the place as it was at that moment because units move on):

```js
{ t, kind: 'volley', unit, x, y, facing, front: metres, shots, lasts: seconds }   // also file fire (lasts 3) and skirmish shots (shots 2)
{ t, kind: 'gun', unit, gun: index, x, y, facing, pounder, shot: 'ball' | 'canister' | 'shell' | 'rocket', to: [x, y], flight: seconds }
{ t, kind: 'burst', x, y, h }        // a shell bursting
{ t, kind: 'explosion', x, y, size } // a caisson or magazine
```

**Fallen**: `{ id, nation, type, arm, x, y, facing, wide, deep, n }`: n men (or horses with riders, `arm: 'horse'`) lying within that patch. `n` only grows, and man i must always lie in the same place.

**What the game does**: gives positions for the `now` of every frame. If it steps more slowly, `FIELD.between(a, b, f)` gives the moment between two states. Turns mode plays the turn through the same states.

```js
const field = await FIELD.open(canvas, { scene, look, level });
field.show(state); field.frame(dt);          // each animation frame; dt = real seconds
field.setLook('painting'); field.camera.go({ eye: [x, y, metresAboveGround], at: [x, y, h], fov }, seconds);
field.ground(px, py); field.screen(x, y, h); field.stats(); field.close();
```

## 4. A module

```js
FIELD.module('plants', async (field, own) => {          // may be async; throw if you cannot start
  const mesh = own.add(new THREE.Mesh(geometry, material), { cast: true });   // solid; cast = throws a shadow
  own.veil(mesh2);                                       // half-size blended pass: smoke, rain, dust, flame
  return { update(dt) {}, look(v) {}, dispose() {}, /* and the calls of section 5 */ };
});
```

- Add meshes only with `own.add` and `own.veil`, take them off with `own.remove`. This is how draws are counted, and how a failed module is cleared away. For a shadow off at a distance set `mesh.userData.cast = false`.
- A module that throws at start, throws three times in `update`, or whose shader fails is replaced by its stand-in. Its error shows in the picture tool's output.
- Start order: `land sky weather water plants buildings uniforms men horses guns formations crowd smoke fire camera picture`. At start use only modules to your left; in `update` any, but check that it is there (`field.plants &&`).
- Each frame: camera, all `update`s, shadows, solid pass (multisampled, linear HDR), veil pass, `picture.draw`.
- `field` has: `gl` (renderer), `lens` (the THREE camera), `map`, `level`, `look` (0 or 1), `state`, `U` (shared uniforms), `t0`, `rel(t)`, `reach(x, y, h)` (distance corrected for zoom: **use it for every level of detail**, so a spyglass brings detail), `sees(x, y, h, radius)` (in view?), `say(where, error)`, and every module by name.
- `update` should allocate nothing it can avoid. Build big things once, in chunks of a few hundred metres, so they can be culled.

`field.map`: `{ name, lat, lon, day, start, season, size, n, z, water: [{ kind, width, pts | poly, dry }], roads: [{ kind, width, pts }], woods: [{ kind, density, poly }], fields: [{ crop, pts, dir }], villages: [{ name, x, y, r, houses, church, style }], works: [{ kind, pts, height, guns }] }`. Terrain may add fields (`hedges`, `walls`, `bridges`, `vines`, and ready sites for houses) but must not rename these. Everyone else must manage when a list is empty or absent.

## 5. What each module gives the others

**land**: `height(x, y)`, `normal(x, y)` (THREE.Vector3, world axes), `cover(x, y)` -> `grass wheat rye oats stubble plough fallow vines road wood village water marsh ...`. Sets `uHeight` (R32F, n x n, south-west first), `uLand` (size, n). **`height()` and GLSL `landHeight()` must agree within 3 cm, and the drawn ground within 10 cm near the eye**, or men float. Put ruts and small relief into normals, not into height; raise `n` if you need finer true relief (stream beds belong in it). May set `uLandSun` (red = share of sun reaching the ground, over the whole square) for hills' shadows beyond the shadow maps. Draw the ground to the horizon, past the square's edge.

**sky**: sets every light uniform of section 6 each frame, draws the dome. While loading it may replace `FIELD.glsl.sky`, `.air`, `.clouds` (same signatures; cheap, they run for every pixel).
**water**: rivers, ponds and streams; `level(x, y)` -> surface height or null.
**weather**: rain, snow and wet ground. Visibility itself belongs to sky (`uAir`, `uMist`).
**plants**: woods, single trees, hedges, standing crops, grass near the eye. Trampled ground is welcome where `state.units` stand. Keep off roads, water, villages (`land.cover`) and `buildings.blocks` (ask for these in the first `update`, buildings start later).
**buildings**: `blocks: [{ x, y, l, w, yaw }]` footprints. Includes walls, bridges, churches, windmills, earthworks with embrasures. Burning is smoke-fire's, from `state.fires`.

**uniforms**: `palette` (32 x 256 RGBA8 texture, sRGB colour, alpha = gloss, above .5 = metal; one row per dress, columns `FIELD.SLOT`). `dress(unit, role)` -> `[{ source: 'men'|'horses'|'guns', kind, row }]`: the figures that make up one man (a rider is a horse and a man). `role` is an index into `FIELD.ROLE`. It must be pure and quick: same unit and role, same answer. Optional `variants` of a row for weather-worn coats. Optional `flags`: texture array, and `flag(unit)` -> layer.

**men, horses, guns** are model sources, data only; the crowd draws them:

```js
{ nb, bones, clips,             // from FIELD.bake(nb, { march: { frames, seconds, stride: metres per cycle, loop, pose: t => [Matrix4 x nb] } })
  mesh(kind, lod),              // BufferGeometry, lod 0..3; attributes: position, normal (3), part (4: slot, bone A, bone B, weight of A), ao (1)
  surface }                     // optional GLSL: void dressed(inout Surf s, vec3 local, int slot, float seed) for cloth, leather, folds close by
```

- Triangles per figure: lod 0 up to 5000 (men) / 6000 (horses) / 8000 (guns); lod 1 900 / 1100 / 2000; lod 2 130 / 160 / 300; lod 3 24 / 32 / 60. Silhouette and the big colour areas must survive every step, so that nobody sees the change.
- Clips a man must have: `stand march quick run charge present fire melee kneel serve ram fall dead cheer`, and `ride_` + `stand walk trot gallop charge melee`, matching the horse's clip frame by frame (same seconds and stride as in `horses`: stand, walk 1.1 s / 1.9 m, trot .7 / 2.6, gallop .5 / 4.6, plus `charge melee fall dead`). Walk of a man on foot 1.05 s / 1.5 m, run .7 / 2.3. Saddle: seat at 1.47 m above the ground. `fire` is the full loading drill: 22 s (rifles longer), shot at 12 per cent of it. Missing clips fall back to `stand`. `dead2`, `dead3`... are welcome.
- Kinds: infantry decides the men's (rider, gunner and colour bearer included); horse-guns has at least `riding`, `draught` and `gun`, `limber`, `caisson`, `wagon`. A gun's muzzle is at about (1.3, 1, 0), axle at the origin; recoil and wheel-roll are clips.
- The old `art/men.js`, `art/troops.js` and `art/kit.js` have good hats, guns and poses, in their own small units. Copy what is good into your files, scaled to metres. Their bone rows are in the same order as `FIELD.bake` (three RGBA texels, a 3 x 4 matrix).

**formations**: `slots(unit, form)` -> `{ n, role: Uint8Array, at: Float32Array(3n) (right, forward, turn), world }`. Pure and repeatable: the order must let man i of one form become man i of the next without the ranks passing through each other. `world: true` (columns on a trail) means offsets are already turned to east and north.
**crowd**: draws all units and the fallen; owns the figure shader, flags on their poles, and levels of detail including the far one (ranks as strips or sprites beyond `level.man[3]`). Losses close up towards the colours.
**smoke**: powder smoke, dust of marching columns and horse, smoke of fires. Optional `thickness(x, y, h, x2, y2, h2)` 0..1 for hiding labels behind smoke.
**fire**: muzzle flash, pan flash, shot in flight, grazes, shell bursts, rockets, burning.
**camera**: `go(to, seconds)`, `view` ({ x, y, h, yaw, pitch, fov }), `update(dt)` moves `field.lens` (never below 1.5 m above the ground). Mouse, touch and keys.
**picture**: `draw({ colour, depth, veil })` to the screen: composite (premultiplied `veil`), exposure, tone, grading, the two looks.

## 6. Light and materials

`FIELD.material({...})` makes the colour and the shadow material together (`material.depth`). Options are described above it in `shared.js`. You write `place()` for the vertex and `surface(inout Surf s)` for the look; light, shadow, clouds, air and mist are added for you, so that all things sit in the same air. Write your own RawShaderMaterial only for a good reason, starting from `FIELD.glsl.head`.

- All colour is **linear**; `FIELD.rgb('#aabbcc')` converts. Colour textures are sRGB-decoded by the card.
- Albedo must be true: grass about .06-.15, dry wheat .3, dry earth .15-.25, white breeches .6, blue coat .03, red coat .15. Nothing above .8 but snow. Never brighten an albedo to fix the light; tell sky.
- Light (sky sets it, in units where full sun on white is about 3): `uSunDir` (towards the sun), `uSunColor`, `uSkyColor` (light from above), `uGroundColor` (light from below), `uAirColor` and `uAirSun` (colour of haze away from and towards the sun), `uAir` (loss per metre, r g b), `uMist` (loss per metre, top in metres above the sea, softness), `uCloud` (cover, height), `uExposure`.
- Also shared: `uEye` (the eye; **not** cameraPosition, which is the lamp in the shadow pass), `uTime`, `uWall`, `uLook`, `uWet`, `uSnow`, `uWind` (world x, z), `uNoise` (256 tiling: smooth, middle, fine, cells).
- The common code uses 4 texture units (noise, height, land sun, shadow). You have 12; use arrays.
- The shader language leaves `smoothstep(high, low, x)` undefined; write `1. - smoothstep(low, high, x)`.

## 7. Two looks

`field.setLook('living' | 'painting')`. `uLook` glides from 0 to 1 in .8 s, and no shader is recompiled. Everything must look right at both ends.

- **living**: neutral light, true air, colours as a good photograph of a re-enactment would have them.
- **painting**: Lejeune, Vernet, Gros, Kotzebue. Warm low light, umber and green-grey shadows that stay transparent, a dark foreground and a lit middle distance, large calm skies, aerial perspective in clear steps, smoke lit as a mass, local colour held back except uniforms. Done mostly by sky (light, air, clouds) and picture (palette, tone). Others use `uLook` for surface: less fine noise, broader forms. No brush-stroke filter, no canvas texture, no vignette one notices.

Do not use fantasy, glow, bloom, lens dirt or colour fringes. Keep wounds and the fallen sober.

## 8. Levels and budgets

Detail distances are in `FIELD.LEVELS` (core.js): `man` and `tree` are the ends of lod 0, 1, 2, 3; `grass` in metres; `puffs` a count. Whole frame for two corps (45 000 men), all passes, shadows included:

| | high | medium | low (phone) |
|---|---|---|---|
| draw calls | 600 | 400 | 200 |
| triangles | 5.0 M | 2.2 M | 0.6 M |
| texture memory | 450 MB | 220 MB | 90 MB |
| script per frame | 8 ms | 8 ms | 8 ms (on that device) |

Shares at high (draws / triangles / textures). Medium and low in proportion:

| land | sky, water, weather | plants | buildings | crowd and models | smoke, fire | picture |
|---|---|---|---|---|---|---|
| 30 / .35 M / 110 MB | 20 / .05 M / 30 MB | 90 / 1.0 M / 60 MB | 50 / .3 M / 40 MB | 380 / 3.2 M / 40 MB | 10 / .05 M / 20 MB | 15 / 0 / 20 MB |

The targets and shadow maps take about 130 MB at high. Draws are counted once in the picture and once in each shadow map you cast into (3 at high and medium, 2 at low), so shut off casting where a shadow cannot be seen. The stand-in crowd on `level=low` is far over budget (1.4 M triangles): the far level must fix this. Overdraw counts as much as triangles: smoke filling the screen must stay under about 15 layers.

Software rendering tells nothing about frame rate. Report draws, triangles, memory and script time; never a frame rate that was not measured on a real graphics card.

## 9. Demo and pictures

`demo.html?scene=plain|austerlitz|borodino|salamanca|parade&cam=far|hill|mid|close|charge|battery|road|rout&look=living|painting&level=high|medium|low&time=09:20:00` or `time=+640` (seconds after the start) and also:

- `only=plants` shows your module with land, sky, camera and picture (models bring the crowd along). Lists work.
- `standin=crowd` (or `all`) forces stand-ins, to see whose fault a thing is.
- `hour=17.5` plays the same battle under another sun. `fog rain snow wet snowcover cloud haze fogtop wind=3,-1` change the air.
- `eye=x,y,h&at=x,y,h&fov=12` any view; heights are above the ground.
- `speed=10` starts running. `parade` shows eight nations by eight arms on a flat ground, for model builders.

Script of the demo, seconds after the start: 0-250 columns come up, 255-300 they deploy, 362 the firefight opens at 80 m, 520-570 a battalion forms square, 560 one battalion breaks and runs, 690-760 the charge at the square. Battle middles (x, y, axis by compass): austerlitz 100, 1200, 115; borodino 90, 0, 105; salamanca -600, -800, 175; plain 0, 0, 0. It is a test of the renderer, not an order of battle.

```
node /home/user/gb-field/field/tools/shot.js --out /tmp/claude-0/s/050480729580/scratchpad/field/NAME.png --scene borodino --cam hill,mid --look living,painting
```

Use a timeout of 600000 ms. Add `--json` for start and script times by module, `--file` to run from `file://`, `--page` for the page with its bar, `--size 1280x720`, `--frames 4`. Any other `--key value` goes into the address. It waits its turn for up to nine minutes, prints every problem, and ends with code 1 if there was one. A picture takes 10-45 s. Still pictures hold `now`; to measure script time while men march, use `--page --speed 1`.

## 10. Before you hand over

Your module in all four fields that concern it, both looks, high and low; no problems printed; within your share; runs with `--file`; correct after jumping in time both ways; sources and licences in `CREDITS.md` (CC0 only, or made in code).

> Builders of uniforms, houses or plants: read docs/world/DRESS-ELSEWHERE.md first.
