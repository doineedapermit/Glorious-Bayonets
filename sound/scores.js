// What the drums, fifes, trumpets and bands play. Notes are in ABC notation (c is one octave above C), drums one word a step (the letters: see forge.js, band).
// true: 'whole'  the notes stand so in a source of the period, or are the well-known tune
//       'start'  the opening notes are from the source (an index gives them by their scale steps, without the lengths); lengths and ending are ours
//       'free'   our own, after what is known of that army's instruments and manner. Say so to the player: nothing here pretends to be what it is not
// pace: steps (or beats) a minute. The marches go at the pace of the engine's men (war/values.js: 65, 78 and 90 m a minute, at about .75 m a step), a little quicker than some of the rule books.
(() => {
const E = globalThis.EARS = globalThis.EARS || {};
const NICE = 'Instruction des tambours et diverses batteries de l\'ordonnance, France, about 1754-1774, plate 2 (Gallica, bpt6k15020356): the beats of 1754, kept in the rule of 1791',
  BUHL = 'David Buhl, Ordonnance des trompettes, 1804, by the index of Early American Secular Music and its European Sources (EASMES)', LIGHT = 'French light cavalry ordinance, 1803 (EASMES index)', VOLT = 'Ordinance for the horns of the voltigeurs, 1806 (EASMES index)', GUARD = 'Ordinance of the Imperial Guard, 1804 (EASMES index)',
  HYDE = 'James Hyde, A New and Complete Preceptor for the Trumpet and Bugle Horn, London 1798 (EASMES index)';
const fife = (abc, sharps, more) => ({ inst: 'fife', players: 3, vol: .2, up: 12, abc, key: sharps, ...more }), trumpet = (abc, more) => ({ inst: 'trumpet', players: 3, vol: .4, up: 3, abc, ...more }), bugle = (abc, more) => ({ inst: 'bugle', players: 2, vol: .42, up: 2, abc, ...more });
const S = E.scores = {
  // ---------- France (and the Poles and Germans in French service, who beat the French ordinance) ----------
  fr_march: { title: 'La Marche', true: 'whole', from: NICE, pace: 86, unit: 2, sharps: 1, drummers: 6, drum: .8,
    parts: [fife('G3/2A/2|BBAG|d3/2c/6B/6A/6 G3/2A/2|BBAG|F3/2E/2 F/2G/2A|D3/2E/2 E3/2D/2|D3/2 z/2 A3/2B/2|cBAd|B3/2A/6G/6F/6 E3/2F/2|GFEA|F3/2A/2 Bc|dG/2A/2 A3/2G/2|G3/2z/2', 1)],
    steps: ['X.......', 'f.......', 'f...f...', 'f....rrr', 'X.......', 'f.......', 'f...f...', 'f....rrr', 'X...f...', 'f....rrr', 'X...f...', 'f....rrr'], rolls: [[4, 8, .13], [16, 20, .13]] },
  fr_quick: { title: 'Pas redoublé', true: 'start', from: GUARD, pace: 104, unit: 3, drummers: 6, drum: .8, parts: [fife('d2Ad2A|d2efde|fdef2d|a2fe2c|d2Ad2A|d2efde|fdef2e|d3d3|a2fa2f|g2eg2e|f2dfed|e3A3|d2Ad2A|d2efde|fdef2e|d3z3', 2)], steps: ['X.x', 'x.x', 'X.x', 'f.f', 'X.x', 'xxx', 'X.r', 'f..'] },
  fr_charge: { title: 'La Charge', true: 'whole', from: NICE, pace: 120, unit: 3, sharps: 1, drummers: 7, drum: .95,
    parts: [fife('z2d g2g|f2fe2e|d2dc2c|Bcd^c3|d2dg2g|f2fe2e|d2dc2c|Bcd^c3|d2de2d|e2dc2c|B2ABcd|d2dB3|A2de2d|e2dc2c|B2ABcd|c2BA3|G3', 1, { vol: .22 })], steps: ['Xx.'], rolls: [[0, 8, .3], [8, 16, .13], [16, 24, .3], [24, 33, .2]] },
  fr_charge2: { title: 'La Charge of the Imperial Guard', true: 'start', from: GUARD, pace: 120, unit: 3, drummers: 7, drum: .95, parts: [fife('f2fgfg|b2aa2a|bc\'d\' d\'c\'b|a2fg2e|f2fgfg|b2aa2a|bc\'d\'a2g|f2ed3', 2, { vol: .22, up: 0 })], steps: ['Xx.'], rolls: [[0, 8, .3], [8, 16, .15]] },
  fr_retreat: { title: 'La Retraite', true: 'start', from: 'Batteries d\'ordonnance, 1791 (EASMES index)', pace: 86, unit: 2, drummers: 5, drum: .8, parts: [fife('d2BB/2c/2|A2AB|FDGA|B2A2|d2BB/2c/2|A2AB|FDGA|G4', 1)], steps: ['X.......', 'f...x.x.', 'X....rrr', 'X...f...'] },
  fr_walk: { title: 'Marche of the light cavalry', true: 'start', from: LIGHT, pace: 108, unit: 2, parts: [trumpet('G/2c/2c/2c/2c2|c/2c/2c/2c/2c/2c/2c/2c/2|c/2c/2c/2e/2c/2c/2c/2c/2|G2c2|G/2c/2c/2c/2c2|c/2c/2c/2c/2c/2c/2c/2c/2|c/2c/2c/2e/2c/2c/2c/2c/2|e2c2', { vol: .34 })] },
  fr_trot: { title: 'À cheval', true: 'start', from: BUHL + '. Used here for going forward: we did not find a signal of 1804 for the trot', pace: 126, unit: 2, parts: [trumpet('CE/2G/2c2|cE/2C/2G2|G/2G/2GG2|c/2c/2GE/2E/2C|G2c2')] },
  fr_gallop: { title: 'La Charge, the first couplet', true: 'start', from: BUHL, pace: 138, unit: 2, parts: [trumpet('c2ccc2|c2ccc2|c2ccc2|G6')] },
  fr_attack: { title: 'La Charge', true: 'start', from: BUHL, pace: 150, unit: 2, parts: [trumpet('c2ccc2|c2ccc2|c2ccc2|G6|e2eee2|c2ccc2|G2GGG2|c6', { vol: .46 })] },
  fr_rally: { title: 'Le Ralliement', true: 'start', from: BUHL, pace: 104, unit: 2, parts: [trumpet('cc c/3c/3c/3c/3c/3c/3|cc c/3c/3c/3c/3c/3c/3|cc c/3c/3c/3c/3c/3c/3|c4')] },
  fr_skirmish: { title: 'En avant', true: 'start', from: VOLT, pace: 112, unit: 2, parts: [bugle('G/2c/2c/2c/2 c2|c/2c/2c/2c/2 c/2c/2c/2c/2|c/2c/2c/2E/2 c/2c/2c/2c/2|G2c2')] },
  fr_back: { title: 'En arrière', true: 'start', from: VOLT, pace: 108, unit: 2, parts: [bugle('c2cccc|c2cccc|G2GGGG|G6')] },
  // ---------- Britain and Portugal ----------
  uk_march: { title: 'The British Grenadiers', true: 'whole', from: 'in print since about 1740-1750; here after Kerr\'s Merry Melodies (19th century), as given in Wikipedia', pace: 86, unit: 1, drummers: 5, drum: .7,
    parts: [fife('zzzD|GDGA|B2AB/2c/2|dGB/2A/2G/2F/2|G3D|GDGA|B2AB/2c/2|dGB/2A/2G/2F/2|G3e/2e/2|d3/2e/2dc|B3/2c/2dd|eed/2c/2B/2A/2|G2FD/2D/2|GDGA|B2AB/2c/2|dGB/2A/2G/2F/2|G3', 1)], steps: ['X...', 'f.xx', 'X...', 'f...', 'X.xx', 'X...', 'rrX.', 'f...'] },
  uk_quick: { title: 'The Girl I Left Behind Me', true: 'whole', from: 'traditional, known in the army since the 18th century; printed 1808 and later; the version in Wikipedia', pace: 104, unit: 2, drummers: 5, drum: .7,
    parts: [fife('z3d/2c/2|BAFD|EDB,3/2C/2|DDD/2E/2F/2G/2|A2Fd/2c/2|BAFD|EDB,D/2D/2|CEA,B,/2C/2|D2DA/2G/2|FABc|dAFA/2G/2|FABc|d2cd/2c/2|BAFD|EDB,D/2D/2|CEA,B,/2C/2|D2D', 2)], steps: ['X.x.', 'f.xx', 'X.x.', 'f.f.', 'X.x.', 'xxxx', 'X.rr', 'f...'] },
  uk_charge: { title: 'Drums for the charge', true: 'free', from: 'ours: the British went in with a cheer, and the drums with them', pace: 120, unit: 2, drummers: 6, drum: .9, long: 48, steps: ['X.xx', 'X.xx', 'X.X.', 'oooo'] },
  uk_retreat: { title: 'Drums for falling back', true: 'free', from: 'ours', pace: 84, unit: 2, drummers: 4, drum: .75, long: 32, steps: ['f...', 'f...', 'f.xx', 'X...'] },
  uk_walk: { title: 'March', true: 'start', from: HYDE, pace: 104, unit: 2, parts: [trumpet('CC/2C/2CC|CC/2C/2CC|CC/2C/2CC|E4', { vol: .34 })] },
  uk_trot: { title: 'Trot', true: 'start', from: HYDE, pace: 120, unit: 2, parts: [trumpet('EG/2G/2Gc|GG2z|EG/2G/2Gc|G4')] },
  uk_gallop: { title: 'Gallop', true: 'start', from: HYDE, pace: 132, unit: 3, parts: [trumpet('ECGECG|ECGGGG|GGGG3')] },
  uk_attack: { title: 'Charge', true: 'start', from: HYDE, pace: 144, unit: 3, parts: [trumpet('CCCEEE|GGGccc|GGGEEE|GGGGGG|G3c3', { vol: .46 })] },
  uk_rally: { title: 'Rally', true: 'start', from: HYDE, pace: 112, unit: 2, parts: [trumpet('CGc2|CGc2|CGGc|CGc2')] },
  uk_back: { title: 'Retreat', true: 'start', from: HYDE, pace: 96, unit: 2, parts: [trumpet('c2G2|E2C2|GGcc|G4|c2G2|E2C2')] },
  uk_skirmish: { title: 'Advance, for the light infantry', true: 'start', from: HYDE, pace: 120, unit: 3, parts: [bugle('GecGec|Gecezc|gec GzcGzcGzc|c3')] },
  uk_fire: { title: 'Extend and begin firing', true: 'start', from: HYDE, pace: 112, unit: 2, parts: [bugle('cGGc|c4')] },
  // ---------- Prussia, Austria, Russia, Spain ----------
  pr_march: { title: 'Der Hohenfriedberger, first part', true: 'whole', from: 'about 1745, attributed to Frederick II of Prussia; the melody as given in Wikipedia', pace: 86, unit: 1, drummers: 6, drum: .75,
    parts: [fife('zzzG|cc3/4c/4cd|e3/4d/4c3/4B/4cG|AA3/4A/4A3/4B/4c3/4A/4|G3/4F/4E3/4F/4G2|AA3/4A/4A3/4B/4c/2A/2|G/2E/4G/4c/2G/4c/4ee/2g/2|f/2e/2d/2c/2d3/4c/4d3/4e/4|czzG|cc3/4c/4cd|e3/4d/4c3/4B/4cG|AA3/4A/4A3/4B/4c3/4A/4|G3/4F/4E3/4F/4G2|AA3/4A/4A3/4B/4c/2A/2|G/2E/4G/4c/2G/4c/4ee/2g/2|f/2e/2d/2c/2d3/4c/4d3/4e/4|cc3/4c/4c', 0)], steps: ['X...', 'x.xx', 'X...', 'f...', 'X...', 'x.xx', 'X.xx', 'f...'] },
  pr_charge: { title: 'Drums for the assault', true: 'free', from: 'ours: a hard even beat, as the Prussian storm beat is described', pace: 120, unit: 2, drummers: 8, drum: 1, long: 64, steps: ['X.X.', 'X.X.', 'X.X.', 'XxxX'] },
  at_march: { title: 'Prinz Eugen', true: 'whole', from: 'the soldiers\' song of 1717-1719; the melody as given in Wikipedia', pace: 84, unit: 1, drummers: 5, drum: .7, big: 'bass',
    parts: [fife('D/2D/2|GGG/2A/2|B/2B3/2G/2A/2|Bd|d/2c/2c/2B/2|A/2G/2A/2B/2c/2B/2|A2|d/2c/2|Bd|e/2d/2c/2B/2A/2G/2|Ac|d/2c/2B/2A/2G/2G/2|GBA/2A/2|G2', 1), { inst: 'clarinet', players: 2, vol: .16, abc: 'D/2D/2|GGG/2A/2|B/2B3/2G/2A/2|Bd|d/2c/2c/2B/2|A/2G/2A/2B/2c/2B/2|A2|d/2c/2|Bd|e/2d/2c/2B/2A/2G/2|Ac|d/2c/2B/2A/2G/2G/2|GBA/2A/2|G2', key: 1 }], steps: ['X.xx', 'f.x.'] },
  at_charge: { title: 'Drums for the assault', true: 'free', from: 'ours', pace: 120, unit: 2, drummers: 6, drum: .95, long: 56, steps: ['X.x.', 'X.x.', 'oooo', 'X.X.'] },
  ru_march: { title: 'A march in the Russian manner', true: 'free', from: 'ours: the guard marches of that army could not be had in notes free of doubt', pace: 84, unit: 1, drummers: 6, drum: .8, parts: [fife('zzzD|GG/2A/2BG|AA/2B/2cA|Bd/2c/2BA|G2DD|GG/2A/2BG|cc/2d/2ec|dB/2c/2AF|G3d|eecc|ddBG|cc/2B/2AG|F2DD|GG/2A/2BG|cc/2d/2ec|dB/2c/2AF|G3', 1)], steps: ['X...', 'X...', 'f.xx', 'X...', 'X.xx', 'X...', 'rrrr', 'X...'] },
  ru_charge: { title: 'Drums for the bayonet', true: 'free', from: 'ours', pace: 120, unit: 2, drummers: 8, drum: 1, long: 64, steps: ['X.xx', 'X.xx', 'X.xx', 'X.X.'], rolls: [[8, 16, .2], [24, 32, .25]] },
  es_march: { title: 'A slow march in the Spanish manner', true: 'free', from: 'ours: the Marcha Granadera (1761) is not copied here', pace: 82, unit: 1, drummers: 5, drum: .75, parts: [fife('zzzA|d2f3/2d/2|A2d2|gfed|e2A2|f2a3/2f/2|d2f2|edcB|A3A|d2f3/2d/2|A2d2|gbag|f2e2|fdec|d3', 2)], steps: ['X...', 'x.rr', 'X...', 'f.f.'] },
  es_charge: { title: 'Drums for the attack', true: 'free', from: 'ours, after the Spanish ataque in triplets', pace: 120, unit: 3, drummers: 6, drum: .95, long: 96, steps: ['Xxx', 'X.x', 'Xxx', 'X..'] },
  xx_retreat: { title: 'Drums for falling back', true: 'free', from: 'ours', pace: 84, unit: 2, drummers: 5, drum: .75, long: 32, steps: ['X...', 'f...', 'oooo', 'X...'] },
  xx_trot: { title: 'Cavalry trot', true: 'free', from: 'ours, on the notes a trumpet without valves has', pace: 120, unit: 2, parts: [trumpet('GcGc|eccG|GcGc|e2c2')] },
  xx_gallop: { title: 'Cavalry gallop', true: 'free', from: 'ours', pace: 132, unit: 3, parts: [trumpet('GGcGGc|GGcece|c3G3')] },
  xx_attack: { title: 'Cavalry charge', true: 'free', from: 'ours', pace: 144, unit: 3, parts: [trumpet('GGGccc|eeeccc|GGGccc|eeeggg|g3c3', { vol: .46 })] },
  xx_rally: { title: 'Cavalry rally', true: 'free', from: 'ours', pace: 108, unit: 2, parts: [trumpet('G2c2|e2c2|GGce|c4')] },
  xx_skirmish: { title: 'Horn of the riflemen', true: 'free', from: 'ours', pace: 112, unit: 3, parts: [bugle('GGGc3|GGGe3|ccceee|c3G3')] },
  // ---------- the Ottoman army ----------
  tr_march: { title: 'A mehter in the metre düyek', true: 'free', from: 'ours. Real are the instruments (zurna, davul with its big stick and its thin one, kettledrums, cymbals, jingles) and the metre: düm tek - tek düm - tek -. The famous mehter marches sung today are of the 19th and 20th centuries', pace: 72, unit: 2, drum: .9, big: 'davul',
    parts: [{ inst: 'zurna', players: 4, vol: .24, abc: 'A2A/2B/2A|^c3/2B/2A2|d2e/2d/2^c|B/2^c/2B/2A/2B2|A2^c/2d/2e|f3/2e/2d2|e/2d/2^c/2B/2^cB|A4|e2e/2f/2e|g3/2f/2e2|f/2e/2d/2^c/2d2|^c3/2B/2A2|d2e/2d/2^c|B/2^c/2d/2^c/2B2|^c/2B/2A/2G/2AB|A4', key: -1 }],
    steps: ['Bs', '.s', 'b.', 's.', 'Bs', '.s', 'bb', 's.'], more: [['k.', 'kk', 'k.', 'kk'], ['j.', 'j.', 'j.', 'jj'], ['c.', '..', '..', '..']] },
  tr_charge: { title: 'The mehter for the assault', true: 'free', from: 'ours', pace: 104, unit: 2, drum: 1, big: 'davul', parts: [{ inst: 'zurna', players: 5, vol: .26, abc: 'eeee|f/2e/2d/2e/2f2|eeee|d/2^c/2B/2^c/2d2|eef/2e/2d|^c/2d/2ee2|f/2e/2d/2^c/2BA|A4', key: -1 }], steps: ['Bs', 'bs', 'Bs', 'bb'], more: [['kk'], ['j.']] },
  // ---------- the band, for the menu ----------
  beethoven: { title: 'March in B flat for winds, WoO 29', true: 'whole', from: 'Ludwig van Beethoven, 1807; notes set by Stelios Samelis for the Mutopia Project (Mutopia-2007/06/19-991), public domain', pace: 126, unit: 1, slow: true, lens: [32, 48], order: [0, 0, 1, 1], parts: [
  /*W29*/
    { inst: 'clarinet', players: 1, vol: 0.2, pack: ["#,A,&A&/>#/F/,>#,F,&>#&F&/?#/E/,?#,E,&?#&E%$H$/>#,F,&E&,F,&H&,F#,J,&E#&H&,F#,J,&H#&K&;J#;M;)K#)O))J#)M))H#)K))F#)J)/E#/H//E#/H//E#/H/,C,&C&/?#/H/,?#,H,&?#&H&/>#/G/,>#,G,&>#&G%$J$/?#,H,&G&,H,&J&AK//E//F))J)/?#)C))H),>#/F,&A&,?#/E,&<&/>#/F//>#/F//>#/F", "#,A#,M,&A#&M&AA5&C&&E&)F))E#)H))F#)J)(H#(K($F#$J$/E#/H//E#/H//E#/H/,A#,M,&A#&M&AA5&C&&E&)F))E#)H))F#)J)(H#(K($F#$J$/E#/H//E#/H//E#/H/,A,&A&/>#/F/,>#,F,&>#&F&/<#/E/,C,&C&/?#/H/,?#,H,&?#&H&/>#/G/,F,&F&/K#/O/,K#,O,&K#&O&)K#)O))J#)M))H#)K))G#)J)/H#)M))K)/E#)J))H)/>#/F/,:#,F,&:#&F&;C#;O;;@#;L;;A#;M;;>#;J;/?#/K//<#/H//A#/M//5#/A//:#/F//:#/F//:#/F"] },
    { inst: 'horn', players: 1, vol: 0.17, pack: ["//5#/A/,5#,A,&5#&A&/5#/A/,5#,A,&5#&A&/5#/A_/://://://5#/A//5#/A//5#/A}$#5;5#;A;/<#/?//:#/>//5#/<//2#/://2#/://2#/:", "#,5#,A,&5#&A&Y5#YAY)5#)A))5#)A))5#)A))5#)A))5#)A))2#)>)).#):)Y5#YAY)5#)A))5#)A))5#)A);5#;A;/5#/A/,5#,A,&5#&A&/5#/A_,:#,F,&:#&F&/:#/F/,:#,F,&:#&F&/:#/F//C//<#/?//5#/<//2#/:/,.#,:,&.#&:&/.#/:/;.#;:;;.#;:;;.#;:;/.#/://<#/?//<#/?//5#/<//5#/<//2#/://2#/://2#/:"] },
    { inst: 'bassoon', players: 1, vol: 0.3, pack: ["//.#/:/,.#,:,&.#&:&/)#/</,)#,<,&)#&<&/.#/:_/.#/://3#/?//4#/@//5#/A//)#/5//)#/5;/0#/7/,0#,7,&0#&7&/+#/7/,+#,7,&+#&7&/0#/7/,<,&>&A?//0//2))>)/3#)7))<)/5#/://)#/5//.#/://.#/://.#/:", "//5#/A//3#/?//2#/>//.#/://)#/5//)#/5//)#/5;/5#/A//3#/?//2#/>//.#/://)#/5//)#/5//)#/5;/.#/:/,.#,:,&.#&:&/)#/5/,7,&7&/0#/7/,0#,7,&0#&7&/+#/7/,:,&:&/3#/?/,3#,?,&3#&?&/.#/://7#;C//3//5#)A))?)/.#/>/,.,&.&;+#;7;;(#;4;;)#;5;;&#;2;/'#/3//$#/0//)#/5//)#/5//\"#/.//\"#/.//\"#/."] }
  /*END*/
  ] },
  haydn: { title: 'Gott erhalte Franz den Kaiser', true: 'whole', from: 'Joseph Haydn, 1797; the melody as given in Wikipedia, the lower parts ours', pace: 84, unit: 1, slow: true, parts: [{ inst: 'clarinet', players: 2, vol: .2, key: 1, abc: 'G3/2A/2|BAcB|A/2F/2Ged|cBAB/2G/2|d2G3/2A/2|BAcB|A/2F/2Ged|cBAB/2G/2|d2AB|A/2F/2DcB|A/2F/2Ddc|B3/2B/2^c^c/2d/2|d2g3/2f/2|f/2e/2de3/2d/2|d/2c/2BA3/2B/4c/4|d/2e/2c/2A/2GA/2G/2|G2' },
    { inst: 'horn', players: 2, vol: .15, key: 1, abc: 'D2|GDDG|DDGG|ADDD|D2D2|GDDG|DDGG|ADDD|D2DD|D2DD|D2DD|D2EE|F2G2|G2G2|D2D2|GEDD|D2' }, { inst: 'bassoon', players: 2, vol: .28, up: -12, key: 1, abc: 'G2|GFAG|DECB,|CGFG|D2G2|GFAG|DECB,|CGFG|D2DG|D2FG|D2FD|G2A2|D2B,2|CGCG|DGFD|B,CDD|G2' }] },
};
for (const k in S) S[k].key = k;
// who plays what: the nation's own, then that of his friends, then anybody's
const KIN = { pt: 'uk', gb: 'uk', bw: 'uk', hn: 'uk', nl: 'uk', ns: 'uk', br: 'uk', pl: 'fr', it: 'fr', wf: 'fr', bv: 'fr', sx: 'fr', wb: 'fr', wr: 'fr', bd: 'fr', hr: 'fr', ot: 'tr', ba: 'pr' };
E.kin = n => KIN[n] || n;
E.score = (nation, what) => { const n = E.kin(nation); for (const k of [`${n}_${what}`, ...(n === 'tr' ? [] : [`xx_${what}`])]) if (S[k]) return k; return what === 'quick' ? E.score(nation, 'march') : n !== 'fr' && !S[`${n}_march`] && /march|charge/.test(what) ? `fr_${what}` : null; };
// what this unit has to sound it with, or null. Cavalry has trumpets, but cossacks and Ottoman horse obey no trumpet call of ours; horns belong to light infantry; British, Portuguese and Austrian riflemen have horns and no drums; guns have neither
E.signal = (u, what) => {
  if (u.arm === 'horse') return u.type === 'cossack' || E.kin(u.nation) === 'tr' ? null : E.score(u.nation, what); if (u.arm !== 'foot') return null;
  const light = u.type === 'light'; if (what === 'skirmish' || what === 'fire') return light || E.kin(u.nation) === 'fr' && u.type === 'line' ? E.score(u.nation, what) : null;      // voltigeurs are companies of the line
  const key = light && /^(uk|pt|bw|hn|at)$/.test(u.nation) ? null : E.score(u.nation, what); return key === 'fr_charge' && u.nation === 'fr' && u.type === 'guard' ? 'fr_charge2' : key; };
// who has fifes beside the drums: the French line of these years is heard with drums alone, its Guard with fifes; the small states that marched by British or French rule get the drums without the foreign tune; raw militia has drums
E.fifes = u => u.type !== 'militia' && (/^(uk|pt|at|pr|ru|es)$/.test(u.nation) || u.nation === 'fr' && u.type === 'guard');
})();
