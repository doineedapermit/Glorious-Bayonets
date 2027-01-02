// The part of the credits that is written by hand. build.js joins it with pictures/CREDITS.md and people/CREDITS.md and writes credits.js.
// An item: { what, by, year, from (address of the source page), at (who keeps or publishes it), licence (a key of `licences`), changed, note, files }.
// files: paths from the root of the game. 'made' lists what was made for this game and needs no credit; scan.js reads both.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..');
const text = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r/g, '').trim();

// ---------- licences. text: must be shown or shipped with the game; the others ask only for the name and the link ----------
const mit = text('lib/three-LICENSE.txt'), ofl = text('fonts/alegreya-LICENSE.txt');
const licences = {
  own: { name: 'Made for this game', url: '', plain: 'Our own work.' },
  pd: { name: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', plain: 'Too old for copyright. Anybody may use it. We name the artist and the source all the same.' },
  usgov: { name: 'Work of the US government', url: 'https://www.law.cornell.edu/uscode/text/17/105', plain: 'Free of copyright in the United States. Its makers ask to be named. Naming them does not mean that they support this game.' },
  cc0: { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', plain: 'The maker gave up all rights. No credit is asked for; we give it with thanks.' },
  by3: { name: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/', plain: 'Free to use and to change, if the maker is named, the licence is linked and changes are told.' },
  by3at: { name: 'CC BY 3.0 Austria', url: 'https://creativecommons.org/licenses/by/3.0/at/deed.en', plain: 'As CC BY 3.0.' },
  by4: { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/', plain: 'Free to use and to change, if the maker is named, the licence is linked and changes are told.' },
  bysa4: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/', plain: 'As CC BY. A changed copy of the picture stays under the same licence, so our cut of it may be used by everybody under CC BY-SA 4.0. It does not touch the rest of the game.' },
  odbl: { name: 'ODbL 1.0', url: 'https://opendatacommons.org/licenses/odbl/1-0/', plain: 'Open data. OpenStreetMap and its contributors must be named. The data of OpenStreetMap can be had by everybody under this licence.' },
  credit: { name: 'Free use with credit', url: 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md', plain: 'The tiles are put together from open data of many countries. Everybody may use them if the makers of the data are named.' },
  eu: { name: 'Free use with credit (European Union)', url: 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md', plain: 'The European Union lets everybody use these data if it is named as the source.' },
  mit: { name: 'MIT licence', url: 'https://github.com/mrdoob/three.js/blob/dev/LICENSE', plain: 'Free to use. This text must go with it.', text: mit },
  mit2: { name: 'MIT licence (Dave Hoskins)', url: 'https://www.shadertoy.com/view/4djSRW', plain: 'Free to use. This text must go with it.', text: mit.replace(/Copyright .*/, 'Copyright (c) 2014 David Hoskins') },
  formula: { name: 'A short formula', url: '', plain: 'One line of arithmetic, written anew. A formula has no copyright; we name its finder with thanks.' },
  isc: { name: 'ISC licence', url: 'https://github.com/mapbox/earcut/blob/main/LICENSE', plain: 'Free to use. This text must go with it.', text: `ISC License

Copyright (c) 2024, Mapbox

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.` },
  ofl: { name: 'SIL Open Font License 1.1', url: 'https://openfontlicense.org/', plain: 'Free to use, also in a program. This text must go with the letters.', text: `Alegreya: Copyright 2011 The Alegreya Project Authors (https://github.com/huertatipografica/Alegreya)
Alegreya Sans: Copyright 2013 The Alegreya Sans Project Authors (https://github.com/huertatipografica/Alegreya-Sans)
Forum: Copyright (c) 2011, Denis Masharov, with Reserved Font Name "Forum". (His notice in full stands in fonts/forum-LICENSE.txt.)

` + ofl.slice(ofl.indexOf('This Font Software is licensed')) },
};

// ---------- symbols: key in icons.js -> [name on game-icons.net, its maker] ----------
const WHO = { l: ['Lorc', 'lorc'], d: ['Delapouite', 'delapouite'], s: ['Skoll', 'skoll'], b: ['Sbed', 'sbed'], q: ['Quoting', 'quoting'] };
const symbols = { lance: 'barbed-spear l', lob: 'mortar d', musket: 'musket s', heavy: 'crossed-sabres l', cav: 'horse-head l', light: 'hunting-horn l', mil: 'pitchfork d', gun: 'cannon l', man: 'leather-boot l', fire: 'gunshot l', charge: 'crossed-swords l', hold: 'archery-target l', swap: 'cycle l', behind: 'shield b', team: 'three-friends d', right: 'clockwise-rotation d', left: 'anticlockwise-rotation d', heart: 'hearts s', drum: 'drum d', reach: 'spyglass l', flag: 'flying-flag l', skull: 'death-skull b', clock: 'hourglass l', tree: 'pine-tree l', crack: 'broken-heart l', diag: 'striking-arrows l', canister: 'cannon-shot l', blade: 'bayonet s', horse: 'cavalry d', halt: 'halt s', blind: 'sight-disabled s', eye: 'semi-closed-eye l', hills: 'hills d', stream: 'waves l', bridge: 'stone-bridge d', village: 'village d', ruin: 'damaged-house q', crops: 'wheat l', woods: 'forest d', road: 'trail d', grass: 'grass d', deep: 'big-wave l', ford: 'water-splash l', cliff: 'peaks l', swamp: 'swamp d', thick: 'pine-tree l', fort: 'stone-wall d', quick: 'run l', load: 'bullets l', ammo: 'bullets l', tired: 'tired-eye d', star: 'ribbon-medal d', rain: 'raining l', fog: 'fog d', sun: 'sun l', smoke: 'dust-cloud l' };
const symbolItems = Object.entries(WHO).map(([k, [by, dir]]) => { const names = [...new Set(Object.values(symbols).filter(v => v.endsWith(' ' + k)).map(v => v.slice(0, -2)))].sort();
  return { what: names.join(', '), by, at: 'game-icons.net', from: `https://game-icons.net/tags/${dir}.html`, links: names.map(n => [n, `https://game-icons.net/1x1/${dir}/${n}.html`]), licence: 'by3', changed: 'the black ground taken away, the colour of the page given', files: ['icons.js'] }; });
for (const i of symbolItems) i.from = i.links[0][1];

const march = (what, by, year, at, from, file, licence = 'pd', note) => ({ what, by, year, at, from, licence, changed: 'cut to about a minute, faded, packed smaller', note, files: [`music/${file}.mp3`] });
const jukebox = n => `https://www.loc.gov/item/jukebox-${n}/`, LOC = 'Library of Congress, National Jukebox, courtesy of Sony Music Entertainment';
const heaven = (names, what, files) => names.map(([id, name, by]) => ({ what: `${name} (${id})`, by, at: 'Poly Haven', from: `https://polyhaven.com/a/${id}`, licence: 'cc0', changed: what, files }));
const ground = 'made smaller, toned, packed into the file of the field';

const tiles = ['aspern-1809', 'auerstedt-1806', 'austerlitz', 'bailen-1808', 'borodino', 'eylau-1807', 'friedland-1807', 'jena-1806', 'katzbach-1813', 'marengo-1800', 'novi-1799', 'rymnik-1789', 'salamanca', 'wagram-1809', 'waterloo-1815'].map(k => `war/battles/${k}.js`);
const heights = ['field/data/austerlitz-heights.js', 'field/data/borodino-heights.js', 'field/data/salamanca-heights.js', ...tiles];

const groups = {
  music: { title: 'Marches', short: 'Recordings of 1903 to 1923, and two by bands of the US forces. From the Library of Congress, the Internet Archive and Phonobase.', items: [
    march('Le chant du départ, by Étienne-Nicolas Méhul (1794)', 'Pathé Military Band', '1920', 'Internet Archive, transfer by George Blood, L.P.', 'https://archive.org/details/78_chant-du-dpart_path-military-band-mhul_gbia0298180b', 'fr'),
    march('Garryowen, Irish tune of the 18th century', 'United States Air Force Heritage of America Band', '', 'Internet Archive', 'https://archive.org/details/Garryowen', 'gb', 'usgov'),
    march('March of the Preobrazhensky Regiment', 'Garde républicaine, Paris', '1903', 'Phonobase, transfer by Henri Chamoux', 'https://www.phonobase.org/en/fiche/15657', 'ru'),
    march('Turkish March, by Wolfgang Amadeus Mozart: a European picture of Ottoman music', "Creatore's Band", '1911', LOC, jukebox(763067), 'ot'),
    march('Gott erhalte Franz den Kaiser, by Joseph Haydn (1797)', "Victor Band and Pryor's Band", '1904', LOC, jukebox(120650), 'at'),
    march('Hohenfriedberger Marsch (about 1745)', 'Victor Military Band, led by Nathaniel Shilkret', '1923', LOC, jukebox(66875), 'pr'),
    march('Marcha Granadera (1761), the later Spanish royal march', 'United States Navy Band', 'about 1998', 'Internet Archive', 'https://archive.org/details/us-navy-band-national-anthems-public-domain', 'es', 'usgov', 'The tune and the recording are free. Who wrote this setting for band is not named.'),
    march('Mazurek Dąbrowskiego (1797), in the setting of Adam Wroński', 'Victor Band, led by Josef Pasternack', '1917', LOC, jukebox(23043), 'pl'),
  ] },
  sound: { title: 'Sounds and signals of the field', short: 'Every shot, step and drum beat is made by the game itself. The notes come from old books.', items: [
    { what: 'La Marche and La Charge, notes of drum and fife', by: 'Instruction des tambours et diverses batteries de l\'ordonnance, plate 2', year: '18th century', at: 'Source gallica.bnf.fr / Bibliothèque nationale de France', from: 'https://gallica.bnf.fr/ark:/12148/bpt6k15020356', licence: 'pd', files: ['sound/scores.js'] },
    { what: 'March in B flat, WoO 29, by Ludwig van Beethoven (1807)', by: 'set by Stelios Samelis', year: '2007', at: 'Mutopia Project, piece 991', from: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=991', licence: 'pd', files: ['sound/scores.js'] },
    { what: 'The British Grenadiers, The Girl I Left Behind Me, Hohenfriedberger, Prinz Eugen, Haydn\'s hymn: the melodies', by: 'old tunes, compared with the notes in Wikipedia', year: '18th century', at: 'the drums and lower parts are ours', from: 'https://en.wikipedia.org/wiki/The_British_Grenadiers', licence: 'pd', files: ['sound/scores.js'] },
    { what: 'First notes of French calls of 1791 to 1806 and British calls of 1798', by: 'David Buhl, James Hyde and others', year: '1791 to 1806', at: 'after the index Early American Secular Music and its European Sources (EASMES)', from: 'https://cdss.org/', licence: 'pd', note: 'Only the facts of the index are used; lengths and endings are ours.', files: ['sound/scores.js'] },
  ] },
  land: { title: 'Land and maps', short: 'Heights from Terrain Tiles (US Geological Survey, Copernicus, Austria) and Open-Meteo, places from © OpenStreetMap contributors, roads and woods after old plans.', items: [
    { what: 'Terrain Tiles: the heights of fifteen battlefields', by: 'Mapzen, Tilezen and the Linux Foundation', year: '2017', at: 'Terrain Tiles was accessed in December 2026 and January 2027 from https://registry.opendata.aws/terrain-tiles', from: 'https://registry.opendata.aws/terrain-tiles/', licence: 'credit', changed: 'cut out, laid on a new grid, smoothed; stream beds, ponds and mounds added', note: 'The makers of the data are named in the next three lines. At Kagul and the Pyramids the ground is drawn without measured heights.', files: heights },
    { what: 'SRTM, GMTED2010', by: 'Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey', year: '2000 to 2014', at: 'U.S. Geological Survey, NASA', from: 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md', licence: 'usgov', files: heights },
    { what: 'EU-DEM', by: 'Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers', at: 'European Environment Agency', from: 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md', licence: 'eu', files: heights },
    { what: 'Austria, for Aspern and Wagram', by: 'Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich', at: 'data.gv.at', from: 'https://www.data.gv.at/katalog/dataset/b5de6975-417b-4320-afdb-eb2a9e2a1dbf', licence: 'by3at', changed: 'cut out, laid on a new grid, smoothed', files: ['war/battles/aspern-1809.js', 'war/battles/wagram-1809.js'] },
    { what: 'Heights of the villages on the Trebbia', by: 'Open-Meteo.com. Produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved', at: 'Open-Meteo', from: 'https://open-meteo.com/en/docs/elevation-api', licence: 'by4', note: 'The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of these data.', changed: 'heights of the villages read, the ground between them drawn by the game', files: ['war/battles/trebbia-1799.js'] },
    { what: 'OpenStreetMap: places of villages and some streams', by: '© OpenStreetMap contributors', at: 'OpenStreetMap', from: 'https://www.openstreetmap.org/copyright', licence: 'odbl', changed: 'single points looked up and moved to the ground of the time', files: ['war/battles/', 'field/maps.js'] },
    { what: 'Wikidata: places of villages and monuments', by: 'Wikidata contributors', at: 'Wikidata', from: 'https://www.wikidata.org/', licence: 'cc0', files: ['field/maps.js'] },
    { what: 'Plans of the battles, looked at for roads, woods and lines', by: 'Buturlin and Darmet (Borodino, 1824), A. K. Johnston (Salamanca, 1850), A. N. Petrov (Kagul, 1866) and others', year: '19th century', at: 'Wikimedia Commons', note: 'The chapters of the study name the plan of each battle.', from: 'https://commons.wikimedia.org/wiki/Category:Maps_of_the_Battle_of_Borodino', licence: 'pd', changed: 'drawn anew, nothing copied', files: ['field/maps.js', 'field/data/austerlitz-plan.js', 'field/data/borodino-plan.js', 'field/data/salamanca-plan.js', 'field/data/plain-plan.js'] },
  ] },
  field: { title: 'Grass, bark and walls', short: 'Pictures of ground, leaves and walls from Poly Haven and ambientCG, who give them to everybody.', items: [
    ...heaven([['grass_ground', 'Grass Ground', 'Charlotte Baglioni'], ['withered_grass', 'Withered Grass', 'Charlotte Baglioni'], ['brown_mud_dry', 'Brown Mud Dry', 'Rob Tuytel'], ['brown_mud_02', 'Brown Mud 02', 'Rob Tuytel'], ['park_dirt', 'Park Dirt', 'Christopher Melani'], ['forest_leaves_03', 'Forest Leaves 03', 'Rob Tuytel, Dimitrios Savva'], ['snow_02', 'Snow 02', 'Rob Tuytel']], ground, ['field/data/land-colour.js', 'field/data/land-form.js']),
    { what: 'Grass 004 (Grass004)', by: 'ambientCG', at: 'ambientCG', from: 'https://ambientcg.com/a/Grass004', licence: 'cc0', changed: ground, files: ['field/data/land-colour.js', 'field/data/land-form.js'] },
    ...['004', '014', '016', '019', '024', '025', '030'].map(n => ({ what: `Leaf Set ${n} (LeafSet${n})`, by: 'ambientCG', at: 'ambientCG', from: `https://ambientcg.com/a/LeafSet${n}`, licence: 'cc0', changed: 'single leaves cut out and put together to branches', files: ['field/data/plants-cards.js'] })),
    ...heaven([['shrub_02', 'Shrub 02', 'Rico Cilliers'], ['shrub_04', 'Shrub 04', 'Rico Cilliers']], 'leaves cut out and put together to branches', ['field/data/plants-cards.js']),
    ...heaven([['bark_willow_02', 'Bark Willow 02', 'Charlotte Baglioni'], ['pine_bark', 'Pine Bark', 'Dimitrios Savva'], ['bark_willow', 'Bark Willow', 'Dario Barresi, Dimitrios Savva']], ground, ['field/data/plants-bark.js']),
    ...heaven([['reed_roof_04', 'Reed Roof 04', 'Rob Tuytel'], ['roof_slates_02', 'Roof Slates 02', 'Rob Tuytel'], ['clay_roof_tiles_02', 'Clay Roof Tiles 02', 'Amal Kumar'], ['roof_09', 'Roof 09', 'Rob Tuytel'], ['roof_slates_03', 'Roof Slates 03', 'Rob Tuytel'], ['white_rough_plaster', 'White Rough Plaster', 'Rob Tuytel'], ['clay_plaster', 'Clay Plaster', 'Amal Kumar'], ['red_brick_plaster_patch_02', 'Red Brick Plaster Patch 02', 'Rob Tuytel'], ['wood_trunk_wall', 'Wood Trunk Wall', 'Amal Kumar'], ['wood_planks_grey', 'Wood Planks Grey', 'Rob Tuytel'], ['old_stone_wall', 'Old Stone Wall', 'Charlotte Baglioni'], ['sandstone_blocks_05', 'Sandstone Blocks 05', 'Rob Tuytel'], ['brown_mud_dry', 'Brown Mud Dry', 'Rob Tuytel']], ground, ['field/data/buildings-textures.js']),
  ] },
  symbols: { title: 'Symbols', short: 'Small signs from game-icons.net, by Lorc, Delapouite, Skoll, Sbed and Quoting. CC BY 3.0.', items: symbolItems },
  letters: { title: 'Fonts', short: 'Forum by Denis Masharov, Alegreya and Alegreya Sans by Juan Pablo del Peral.', items: [
    { what: 'Alegreya, medium and italic', by: 'Juan Pablo del Peral, Huerta Tipográfica; The Alegreya Project Authors', year: '2011', at: 'Alegreya, by way of Fontsource', from: 'https://github.com/huertatipografica/Alegreya', licence: 'ofl', changed: 'only the Latin letters', files: ['fonts/alegreya-latin-400-italic.woff2', 'fonts/alegreya-latin-500-normal.woff2', 'fonts/alegreya-LICENSE.txt'] },
    { what: 'Alegreya Sans, medium and bold', by: 'Juan Pablo del Peral, Huerta Tipográfica; The Alegreya Sans Project Authors', year: '2013', at: 'Alegreya Sans, by way of Fontsource', from: 'https://github.com/huertatipografica/Alegreya-Sans', licence: 'ofl', changed: 'only the Latin letters', files: ['fonts/alegreya-sans-latin-500-normal.woff2', 'fonts/alegreya-sans-latin-700-normal.woff2', 'fonts/alegreya-sans-LICENSE.txt'] },
    { what: 'Forum', by: 'Denis Masharov', year: '2011', at: 'Google Fonts, by way of Fontsource', from: 'https://fonts.google.com/specimen/Forum', licence: 'ofl', changed: 'only the Latin letters', files: ['fonts/forum-latin-400-normal.woff2', 'fonts/forum-LICENSE.txt'] },
  ] },
  code: { title: 'Program', short: 'The rules, the field and the sounds are written for this game. One library draws in three dimensions; a few short formulas come from others.', items: [
    { what: 'three.js, releases 180 and 188', by: 'three.js authors', year: '2010 to 2026', at: 'threejs.org', from: 'https://github.com/mrdoob/three.js', licence: 'mit', changed: 'packed into one file', files: ['lib/three.js', 'lib/three-LICENSE.txt', 'field/lib/three.js', 'field/lib/three-LICENSE.txt'] },
    { what: 'earcut, a part of three.js', by: 'Mapbox', at: 'GitHub', from: 'https://github.com/mapbox/earcut', licence: 'isc', files: ['lib/three.js', 'field/lib/three.js'] },
    { what: 'Hash without Sine: chance numbers on the graphics card', by: 'Dave Hoskins', year: '2014', at: 'Shadertoy', from: 'https://www.shadertoy.com/view/4djSRW', licence: 'mit2', changed: 'names of the variables', files: ['field/shared.js', 'art/shade.js'] },
    { what: 'Mulberry32: chance numbers', by: 'Tommy Ettinger', year: '2017', at: 'GitHub Gist', from: 'https://gist.github.com/tommyettinger/46a874533244883189143505d203312c', licence: 'cc0', changed: 'put into JavaScript', files: ['field/shared.js', 'sound/forge.js', 'war/core.js', 'art/kit.js', 'ai.js'] },
    { what: 'Interleaved gradient noise: a fine grain that hides steps of light', by: 'Jorge Jimenez', year: '2014', at: 'talk "Next Generation Post Processing in Call of Duty: Advanced Warfare"', from: 'https://www.iryoku.com/next-generation-post-processing-in-call-of-duty-advanced-warfare/', licence: 'formula', files: ['field/sky.js', 'field/buildings.js', 'field/plants.js', 'field/plants-trees.js'] },
    { what: 'Chance numbers for the corners of a grid', by: 'an answer on Stack Overflow, with numbers of xxHash by Yann Collet', year: '2016', at: 'Stack Overflow', from: 'https://stackoverflow.com/a/37221804', licence: 'formula', changed: 'joined in another way, a seed added', files: ['field/maps.js', 'art/kit.js'] },
  ] },
  study: { title: 'Books and quotations', short: 'Every chapter of the study names its sources. Every quotation in the game is older than 1903.', items: [
    { what: 'Words of Napoleon, Davout, Macdonald, Wellington, Grattan, Suvorov, Yermolov, Serov and Alimqul', by: 'from their letters, orders, reports and memoirs', year: '1789 to 1902', at: 'the book and page stand beside each quotation', from: 'https://archive.org/details/correspondancede11napouoft', licence: 'pd', changed: 'put into English for this game where no old translation is named', files: ['battles.js'] },
    { what: 'The chapters of the study, the lives of the commanders and their letters', by: 'written for this game from more than 150 books, reports and pages', year: '2026', at: 'facts only; no text is copied', from: 'study/read.html', licence: 'own', files: ['study/', 'people/people.js', 'people/letters.js'] },
  ] },
};

// ---------- made for this game: [pattern, how] ----------
const made = [
  ['^pictures/form-[a-z]{2}-[a-z]+\\.webp$', 'formations: pictures of the game\'s own soldiers, taken by tools/pictures'],
  ['^pictures/map(-[a-z_]+)?\\.webp$', 'maps: pictures of the game\'s own ground, and a sheet drawn by tools/pictures/ink.py'],
  ['^pictures/(paper|wood|wear|blood1|blood2)\\.webp$', 'paper, wood, wear and blood: drawn by tools/pictures'],
  ['^(icon\\.svg|icon-180\\.png|favicon\\.png)$', 'the sign of the game'],
  ['^field/data/smoke-puffs\\.js$', 'smoke: made by field/tools/smoke-bake.py'],
  ['^people/marks\\.js$', 'the badges in place of missing portraits'],
  ['^(desk|main)\\.js$', 'small line drawings of the buttons'],
  ['^field/picture-proof\\.js$|^style\\.css$|^battle\\.css$', 'corners, lines and papers of the page'],
  ['^(game\\.json|credits/|war/|study/|online/|sound/|lessons/|ui/|docs/|tools/|[a-z]+/tools/|art/)', 'written for this game'],
];

// ---------- what this check found out beyond pictures/CREDITS.md: key of the picture -> better words ----------
const BNF = 'Source gallica.bnf.fr / Bibliothèque nationale de France, by way of the Internet Archive';
const better = {
  frGuide: { by: 'Eugène Lami (1800-1890), signed E.L.' }, frVolt: { by: 'R. de Moraine' }, frLancer: { by: 'R. de Moraine' },
  frLine: { by: 'Signed E.T., perhaps Eugène Titeux' }, frGren: { by: 'Signed E.T., perhaps Eugène Titeux' }, frHus: { by: 'Signed E.T., perhaps Eugène Titeux' },
  fr4L: { by: 'M. Hugo Fichtner' }, gbHorse: { by: 'Captain Reginald James Macdonald, Royal Artillery' },
  atGrenz: { by: 'Artist not named; published by Franz Karl Wolf (1764-1836)' }, prFrei: { by: 'Signed C.K.' },
  ...Object.fromEntries(['esGuard', 'esWal', 'esGren', 'esSwiss', 'esHorse'].map(k => [k, { year: 'printed about 1910' }])),
  'art-hanau': { by: 'After Horace Vernet (1789-1863), copied by Francisque Grenier de Saint-Martin (1793-1867) and J. P. Quénot; lithograph by Charles Motte (1785-1836)' },
  esCav: { what: 'Spanish cavalry, 1807. The library calls it light cavalry' }, esSan: { what: 'Spanish horseman with a lance. The library calls him a hussar' }, esGuer: { by: 'Alphonse Charles Masson (1814-1898)' },
  plVol: { by: 'Artist not named; drawing in pencil and watercolour' },
  frPol: { at: BNF }, gbBrun: { at: BNF },
  'scene-fr': { files: ['pictures/scene-fr.webp', 'thumb.jpg'] },
};
// the same for people/CREDITS.md. of: a piece of the address of the picture that is meant; another picture of the man does not get these words
const betterPeople = {
  verdier: { of: 'AduC_118', note: 'Photograph of the print by the Wikimedia user Havang(nl), free for everybody.' },
  wacquant: { of: 'Wacquant', note: 'Photograph of the painting by the Wikimedia user Jebulon.' },
};
module.exports = { root, licences, groups, symbols, made, better, betterPeople };
