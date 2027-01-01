// Army lists by nation and year: how strong a battalion, a regiment of horse or a battery really was in the field, and what its men had behind them.
// Used for everything a battle's own record does not say. Strengths are men present, not paper. Every row ends with its source or "estimate".
// WAR.armies.find('fr', 1805, 'line') -> { men, ranks, grade, rifles, source, from, nation } ; of a battery also guns, pounder, howitzers, crew, rounds.
// Grade is the only thing here that makes one man fight better than another (values.grade). It says what the men had behind them on the
// day: years of drill, campaigns. Never nation, never the result of a battle. Worn or hungry men get `fatigue` in the battle file instead.
(() => {
const E = 'estimate';
// foot: [men a battalion, ranks, grade, source, share of rifles]; horse: [men a regiment, ranks, grade, source]
// guns: [pieces, pounder, howitzers among them, men at the guns for each piece, rounds a piece, source]
const LISTS = {
  fr: { name: 'France', years: {
    1792: {
      way: 'Volunteers and old regulars mixed; columns behind clouds of skirmishers.',
      line: [600, 3, 'young', E], light: [600, 3, 'trained', E], grenadier: [500, 3, 'veteran', E], guard: [500, 3, 'elite', E], militia: [700, 3, 'raw', E],
      cuirassier: [350, 2, 'young', E], dragoon: [350, 2, 'young', E], hussar: [400, 2, 'trained', E],
      foot: [8, 8, 2, 13, 193, 'blind/03 (battery of 8), blind/10 2 (rounds); crew estimate'], heavy: [8, 12, 2, 15, 213, 'the same'], mounted: [6, 8, 2, 13, 193, 'the same'] },
    1796: {
      way: 'Hard campaigners, thin battalions; the mixed order of line and column appears.',
      line: [550, 3, 'veteran', 'blind/03 1 (Italy 1797); men estimate'], light: [550, 3, 'veteran', E], grenadier: [450, 3, 'elite', E], guard: [500, 3, 'elite', E],
      cuirassier: [350, 2, 'trained', E], dragoon: [350, 2, 'trained', E], hussar: [400, 2, 'veteran', E],
      foot: [8, 8, 2, 13, 193, 'blind/03, blind/10 2; crew estimate'], heavy: [8, 12, 2, 15, 213, 'the same'], mounted: [6, 8, 2, 13, 193, 'the same'] },
    1805: {
      way: 'Two years together in the camps on the Channel; half had seen war, nearly all officers and sergeants had.',
      line: [700, 3, 'veteran', 'blind/03 2: 800 on paper, 42.5% had seen war, full cadres'], light: [650, 3, 'veteran', 'the same'], grenadier: [570, 3, 'elite', 'battles/austerlitz-1805: 5,700 in 10 battalions'],
      guard: [880, 3, 'elite', 'battles/austerlitz-1805'], cuirassier: [300, 2, 'veteran', 'battles/austerlitz-1805: 181-388 a regiment'], dragoon: [340, 2, 'trained', 'battles/austerlitz-1805: good, some lately dismounted'],
      hussar: [330, 2, 'veteran', 'blind/03 2: 52.8% of the light horse had seen war'], horseguard: [550, 2, 'elite', 'battles/austerlitz-1805'],
      foot: [8, 8, 2, 13, 193, 'blind/03 2, blind/10 2; crew estimate after Mercer, 80 gunners for 6'], heavy: [8, 12, 2, 15, 213, 'the same'], mounted: [6, 8, 2, 13, 193, 'the same'] },
    1808: {
      way: 'Good cadres, more and more conscripts; the best regiments are in Spain.',
      line: [600, 3, 'trained', 'blind/03 2: "never more than 600 in line"'], light: [600, 3, 'trained', 'the same'], grenadier: [550, 3, 'veteran', E], guard: [600, 3, 'elite', E],
      cuirassier: [550, 2, 'veteran', E], dragoon: [450, 2, 'trained', E], hussar: [500, 2, 'trained', E], lancer: [550, 2, 'trained', E], horseguard: [900, 2, 'elite', E],
      foot: [8, 6, 2, 13, 193, 'blind/03 2, blind/10 2; crew estimate'], heavy: [8, 12, 2, 15, 213, 'the same'], mounted: [6, 6, 2, 13, 193, 'the same'] },
    1812: {
      way: 'Veteran corps beside new regiments and allies of a dozen nations; horses worn out early.',
      line: [500, 3, 'trained', 'battles/borodino-1812: about 2,500 in 5 battalions'], light: [500, 3, 'trained', 'the same'], grenadier: [500, 3, 'veteran', E], guard: [580, 3, 'elite', 'battles/borodino-1812'],
      cuirassier: [360, 2, 'veteran', 'battles/borodino-1812: about 90 a squadron'], dragoon: [330, 2, 'trained', 'the same'], hussar: [350, 2, 'trained', 'the same'], lancer: [380, 2, 'trained', 'the same'], horseguard: [900, 2, 'elite', 'the same'],
      foot: [8, 6, 2, 13, 193, 'blind/03 2, blind/10 2; crew estimate'], heavy: [8, 12, 2, 15, 213, 'the same'], mounted: [6, 6, 2, 13, 193, 'the same'] },
    1813: {
      way: 'Boys of eighteen in a frame of old sergeants; little horse; great batteries.',
      line: [550, 3, 'young', 'blind/03 2: 500-600 in August 1813'], light: [550, 3, 'young', 'the same'], grenadier: [500, 3, 'trained', E], guard: [600, 3, 'veteran', E], militia: [500, 3, 'raw', E],
      cuirassier: [350, 2, 'trained', E], dragoon: [350, 2, 'trained', E], hussar: [350, 2, 'young', E], lancer: [350, 2, 'young', E], horseguard: [700, 2, 'veteran', E],
      foot: [8, 6, 2, 13, 193, 'blind/03 2, blind/10 2; crew estimate'], heavy: [8, 12, 2, 15, 213, 'the same'], mounted: [6, 6, 2, 13, 193, 'the same'] },
    1815: {
      way: 'Old soldiers back with the colours, short of trust in each other and in their chiefs.',
      line: [500, 3, 'veteran', 'blind/03 2: army average 500'], light: [500, 3, 'veteran', 'the same'], grenadier: [500, 3, 'veteran', E], guard: [540, 3, 'elite', 'blind/03 2: 543'],
      cuirassier: [400, 2, 'veteran', 'blind/11 2: squadrons of 135'], dragoon: [400, 2, 'veteran', 'the same'], hussar: [420, 2, 'trained', 'the same'], lancer: [400, 2, 'veteran', 'the same'], horseguard: [800, 2, 'elite', E],
      foot: [8, 6, 2, 13, 193, 'blind/03 2, blind/10 2; crew estimate'], heavy: [8, 12, 2, 15, 213, 'the same'], mounted: [6, 6, 2, 13, 193, 'the same'] } } },
  ru: { name: 'Russia', years: {
    1768: {
      way: 'Men who serve for life; squares against horse, the bayonet, guns between the squares.',
      line: [600, 3, 'trained', E], light: [450, 2, 'veteran', E], grenadier: [400, 3, 'veteran', E], militia: [500, 3, 'raw', E],
      cuirassier: [500, 2, 'trained', E], dragoon: [500, 2, 'trained', E], hussar: [600, 2, 'trained', E], cossack: [470, 2, 'trained', 'blind/01 2: a Don regiment of 472 in 1799'],
      foot: [8, 6, 2, 10, 120, 'blind/01 2: crew 10, 120 rounds a gun; pieces estimate'], heavy: [8, 12, 2, 13, 120, 'the same'], mounted: [6, 6, 2, 10, 120, 'the same'] },
    1789: {
      way: 'Suvorov\'s and Rumyantsev\'s soldiers: many wars, quick columns, the charge after a short fire.',
      line: [500, 3, 'veteran', 'blind/01 2: regiments of 891-1,479 in 1799'], light: [550, 2, 'veteran', 'blind/01 2: 496 and 697'], grenadier: [360, 3, 'elite', 'blind/01 2: combined battalions of 326-397'],
      cuirassier: [500, 2, 'trained', E], dragoon: [500, 2, 'trained', E], hussar: [600, 2, 'trained', E], cossack: [470, 2, 'trained', 'blind/01 2: 472'],
      foot: [12, 6, 4, 10, 120, 'blind/01 2'], heavy: [12, 12, 4, 13, 120, 'blind/01 2'], mounted: [12, 6, 6, 10, 120, 'blind/01 2'] },
    1801: {
      way: 'Steady and obedient, drilled for parade and the bayonet; generals short of practice with all arms together.',
      line: [600, 3, 'trained', 'battles/austerlitz-1805: 2,000 or fewer in 3 battalions'], light: [430, 3, 'trained', 'the same'], grenadier: [500, 3, 'trained', 'the same: ordinary regiments under an old name'],
      guard: [700, 3, 'veteran', 'battles/austerlitz-1805: picked and drilled, little war'], militia: [500, 3, 'raw', E],
      cuirassier: [500, 2, 'trained', 'battles/austerlitz-1805'], dragoon: [500, 2, 'trained', 'the same'], hussar: [1000, 2, 'trained', 'the same: 10 squadrons'], lancer: [1000, 2, 'trained', 'the same'], cossack: [500, 2, 'trained', 'the same'], horseguard: [850, 2, 'veteran', 'the same: picked, little war'],
      foot: [12, 6, 4, 10, 120, 'blind/01 2'], heavy: [12, 12, 4, 13, 120, 'blind/01 2'], mounted: [12, 6, 6, 10, 120, 'blind/01 2'] },
    1810: {
      way: 'Divisions of all arms, two battalions a regiment in the field, a strong artillery, columns with reserves close behind.',
      line: [520, 3, 'trained', 'battles/borodino-1812: about 1,040 in 2 battalions'], light: [520, 3, 'trained', 'the same'], grenadier: [480, 3, 'veteran', 'the same; picked men with two or more campaigns'],
      guard: [690, 3, 'elite', 'battles/borodino-1812'], militia: [600, 3, 'raw', 'battles/borodino-1812: pikes, untrained'],
      cuirassier: [400, 2, 'veteran', 'battles/borodino-1812: 100 a squadron, an assumption there'], dragoon: [400, 2, 'trained', 'the same'], hussar: [800, 2, 'trained', 'the same'], lancer: [800, 2, 'trained', 'the same'], cossack: [500, 2, 'trained', E], horseguard: [380, 2, 'elite', 'the same'],
      foot: [12, 6, 4, 10, 120, 'blind/01 2'], heavy: [12, 12, 4, 13, 120, 'blind/01 2'], mounted: [12, 6, 6, 10, 120, 'blind/01 2'] } } },
  at: { name: 'Austria', years: {
    1770: {
      way: 'A careful old line army, long service, slow to change front.',
      line: [700, 3, 'trained', E], light: [800, 3, 'trained', E], grenadier: [500, 3, 'veteran', E], militia: [600, 3, 'raw', E],
      cuirassier: [600, 2, 'trained', E], dragoon: [600, 2, 'trained', E], hussar: [900, 2, 'veteran', E], lancer: [800, 2, 'trained', E],
      foot: [6, 6, 2, 9, 212, 'blind/10 2: crew 8+1, rounds'], heavy: [6, 12, 2, 11, 138, 'the same'], mounted: [6, 6, 2, 9, 212, 'the same'] },
    1804: {
      way: 'Good horse and gunners; the foot of 1805 half recruits and depot battalions.',
      line: [600, 3, 'young', 'battles/austerlitz-1805: 400-1,000 a battalion, recruits and depots'], light: [1000, 3, 'trained', 'the same: border foot'], grenadier: [600, 3, 'veteran', E], militia: [600, 3, 'raw', E],
      cuirassier: [350, 2, 'veteran', 'battles/austerlitz-1805: 300-500'], dragoon: [500, 2, 'trained', E], hussar: [600, 2, 'veteran', 'the same'], lancer: [600, 2, 'trained', E],
      foot: [6, 6, 2, 9, 212, 'blind/10 2'], heavy: [6, 12, 2, 11, 138, 'blind/10 2'], mounted: [6, 6, 2, 9, 212, 'blind/10 2'] },
    1809: {
      way: 'Corps, closed masses on the centre against horse, batteries of their own; the changes three years old, no practice in large bodies.',
      line: [900, 3, 'trained', 'blind/04 1; men estimate'], light: [900, 3, 'trained', 'the same', 0.2], grenadier: [700, 3, 'veteran', E], militia: [700, 3, 'raw', 'blind/04 1: drilled on Sundays'],
      cuirassier: [750, 2, 'veteran', 'blind/04 2: 842 horses on paper'], dragoon: [750, 2, 'trained', 'the same'], hussar: [1000, 2, 'veteran', 'blind/04 2: 1,240 horses on paper'], lancer: [1000, 2, 'veteran', 'the same'],
      foot: [8, 6, 0, 9, 212, 'blind/04 2, blind/10 2'], heavy: [6, 12, 2, 11, 138, 'the same'], mounted: [6, 6, 2, 9, 212, 'the same'] },
    1813: {
      way: 'The same army filled up with recruits; the horse still very good.',
      line: [800, 3, 'young', E], light: [700, 3, 'trained', E, 0.3], grenadier: [600, 3, 'veteran', E], militia: [700, 3, 'raw', E],
      cuirassier: [500, 2, 'trained', E], dragoon: [550, 2, 'trained', E], hussar: [750, 2, 'veteran', E], lancer: [700, 2, 'veteran', E],
      foot: [8, 6, 2, 9, 212, 'blind/10 2; pieces estimate'], heavy: [6, 12, 2, 11, 138, 'the same'], mounted: [6, 6, 2, 9, 212, 'the same'] } } },
  pr: { name: 'Prussia', years: {
    1770: {
      way: 'A superb drill, quick to fire, slow to change a plan; old colonels.',
      line: [700, 3, 'trained', 'blind/05 1; men estimate'], light: [600, 3, 'trained', E, 0.1], grenadier: [700, 3, 'veteran', E], guard: [750, 3, 'veteran', E],
      cuirassier: [700, 2, 'trained', E], dragoon: [700, 2, 'veteran', 'blind/05 1: better mounted than the French'], hussar: [1000, 2, 'veteran', 'the same'],
      foot: [8, 6, 2, 11, 180, 'blind/05 2, blind/10 2; crew estimate'], heavy: [8, 12, 2, 13, 150, 'the same'], mounted: [8, 6, 2, 11, 180, 'the same'] },
    1813: {
      way: 'A small trained core, reserve regiments a few months old and militia beside it; columns behind skirmishers.',
      line: [700, 3, 'trained', E], light: [650, 3, 'trained', E, 0.2], grenadier: [700, 3, 'veteran', E], guard: [700, 3, 'veteran', E], militia: [600, 3, 'raw', 'blind/05 1: Landwehr, rawer than the book'],
      cuirassier: [450, 2, 'trained', E], dragoon: [450, 2, 'trained', E], hussar: [500, 2, 'trained', E], lancer: [450, 2, 'trained', E], horsemilitia: [350, 2, 'raw', E],
      foot: [8, 6, 2, 11, 180, 'blind/05 2, blind/10 2; crew estimate'], heavy: [8, 12, 2, 13, 150, 'the same'], mounted: [8, 6, 2, 11, 180, 'the same'] } } },
  uk: { name: 'Britain', years: {
    1793: {
      way: 'Lines two deep; companies of light foot; slow to learn war in Flanders.',
      line: [600, 2, 'trained', E], light: [600, 2, 'trained', E, 0.2], guard: [800, 2, 'veteran', E], dragoon: [400, 2, 'trained', E], hussar: [400, 2, 'trained', E],
      foot: [6, 6, 1, 13, 180, 'blind/10 2, blind/06 2; rounds estimate after Sandham, 183'], heavy: [6, 9, 1, 13, 180, 'the same'], mounted: [6, 6, 1, 13, 180, 'the same'] },
    1808: {
      way: 'The line behind the crest, a strong screen of light troops, short fire and short charge. Long service, paid and fed.',
      line: [600, 2, 'trained', 'battles/salamanca-1812: 445-650 a battalion'], light: [550, 2, 'veteran', 'the same', 0.3], guard: [950, 2, 'veteran', 'the same'],
      dragoon: [340, 2, 'trained', 'battles/salamanca-1812: 1,032 in 3 regiments'], hussar: [340, 2, 'trained', 'the same'],
      foot: [6, 6, 1, 13, 180, 'blind/10 2 (Mercer: 80 gunners for 6); rounds after blind/06 2'], heavy: [6, 9, 1, 13, 180, 'the same'], mounted: [6, 6, 1, 13, 180, 'the same'] },
    1815: {
      way: 'Peninsular battalions beside second battalions of boys.',
      line: [550, 2, 'trained', E], light: [600, 2, 'veteran', E, 0.4], guard: [950, 2, 'veteran', E], militia: [550, 2, 'raw', E],
      dragoon: [400, 2, 'trained', 'blind/11 2: squadrons of 145'], hussar: [420, 2, 'veteran', 'the same'], horseguard: [240, 2, 'veteran', E],
      foot: [6, 9, 1, 13, 180, 'blind/10 2, blind/06 2'], heavy: [6, 9, 1, 13, 180, 'the same'], mounted: [6, 6, 1, 13, 180, 'the same'] } } },
  pt: { name: 'Portugal', years: {
    1808: { way: 'Being made anew under British officers.',
      line: [550, 2, 'young', 'blind/06 2: 1,000-1,200 in 2 battalions'], light: [480, 2, 'young', 'blind/06 2: about 500 or fewer', 0.4], militia: [600, 2, 'raw', E], dragoon: [300, 2, 'young', 'blind/06 2: about 300'],
      foot: [6, 6, 1, 12, 180, E], heavy: [6, 9, 1, 12, 180, E], mounted: [6, 6, 1, 12, 180, E] },
    1811: { way: 'Trained and paid like the British and brigaded with them.',
      line: [510, 2, 'trained', 'blind/06 1 and 2'], light: [440, 2, 'trained', 'the same', 0.4], militia: [600, 2, 'raw', E], dragoon: [240, 2, 'trained', 'battles/salamanca-1812: 482 in 2 regiments'],
      foot: [6, 6, 1, 12, 180, E], heavy: [6, 9, 1, 12, 180, E], mounted: [6, 6, 1, 12, 180, E] } } },
  es: { name: 'Spain', years: {
    1793: { way: 'Brave foot, good gunners, each colonel with a drill of his own; horse without horses.',
      line: [600, 3, 'young', 'blind/08 2: 58,000 in 147 battalions, the field battalions fuller'], light: [700, 3, 'young', 'the same'], grenadier: [500, 3, 'trained', E], guard: [700, 3, 'veteran', E], militia: [550, 3, 'raw', 'blind/08 2'],
      dragoon: [250, 2, 'young', 'blind/08 2: 202-259 horses a regiment'], hussar: [250, 2, 'young', 'the same'], lancer: [250, 2, 'raw', E], cuirassier: [250, 2, 'young', E],
      foot: [6, 8, 2, 12, 150, 'blind/08 1 (good gunners); numbers estimate'], heavy: [6, 12, 2, 13, 150, E], mounted: [6, 6, 2, 12, 150, E] },
    1812: { way: 'Few, hardened, still short of officers, horses and bread.',
      line: [600, 3, 'young', E], light: [550, 3, 'trained', E], grenadier: [500, 3, 'trained', E], militia: [550, 3, 'raw', E],
      dragoon: [300, 2, 'young', E], hussar: [300, 2, 'young', E], lancer: [300, 2, 'young', E],
      foot: [6, 6, 2, 12, 150, E], heavy: [6, 12, 2, 13, 150, E], mounted: [6, 6, 2, 12, 150, E] } } },
  pl: { name: 'Poland', years: {
    1792: { way: 'A small regular army; peasants with scythes behind it.',
      line: [600, 3, 'trained', 'blind/08 1; men estimate'], light: [500, 3, 'trained', E, 0.3], militia: [600, 3, 'raw', 'blind/08 1: pikes and scythes'], lancer: [500, 2, 'trained', E], dragoon: [400, 2, 'trained', E],
      foot: [6, 6, 1, 12, 150, E], heavy: [6, 12, 1, 13, 150, E], mounted: [6, 6, 1, 12, 150, E] },
    1807: { way: 'French drill, old legionaries as sergeants, horsemen born.',
      line: [550, 3, 'trained', 'blind/08 2: 1,335-2,855 in 3 battalions'], light: [550, 3, 'trained', E], grenadier: [550, 3, 'veteran', E], cuirassier: [270, 2, 'trained', 'battles/borodino-1812'],
      lancer: [550, 2, 'veteran', 'blind/08 1: scouted and screened well'], hussar: [500, 2, 'trained', 'the same'], dragoon: [500, 2, 'trained', E],
      foot: [8, 6, 2, 13, 193, 'blind/08 2: foot company of 8, horse of 6'], heavy: [6, 12, 2, 15, 213, E], mounted: [6, 6, 2, 13, 193, 'blind/08 2'] } } },
  tr: { name: 'The Ottoman Empire', years: {
    1768: { way: 'A coalition of household troops, pashas\' men and volunteers: bold, strong behind a trench, hard to direct, quick to run when the road home closes.',
      line: [1000, 6, 'young', 'blind/07 1: provincial foot; men and depth estimate'], light: [800, 4, 'trained', 'blind/07 1: Albanians and Bosnians, best in broken ground'], guard: [1000, 6, 'trained', 'blind/07 1: janissaries'], grenadier: [1000, 6, 'trained', E], militia: [1000, 6, 'raw', 'blind/07 1: levies'],
      cossack: [1000, 4, 'young', 'blind/07 1: provincial horse in swarms'], hussar: [800, 3, 'trained', 'blind/07 1: household horse'], cuirassier: [800, 3, 'trained', 'the same: sipahis, Mamluks'], dragoon: [800, 3, 'young', E], lancer: [800, 3, 'young', E],
      foot: [10, 6, 2, 10, 120, 'blind/07 2: crew of 10; rest estimate'], heavy: [10, 16, 0, 12, 60, 'blind/07 2: heavy, up to 20 oxen; rest estimate'], mounted: [10, 4, 2, 10, 120, E] } } },
};
// Allies and contingents: the army whose drill and establishment they had. What is their own stands in the battle file.
const LIKE = { it: 'fr', wf: 'fr', wb: 'fr', bv: 'fr', sx: 'fr', ch: 'fr', nl: 'fr', hr: 'fr', bd: 'fr', bw: 'uk', hn: 'uk', ns: 'uk' };
const NAMES = { it: 'Kingdom of Italy', wf: 'Westphalia', wb: 'Württemberg', bv: 'Bavaria', sx: 'Saxony', ch: 'Switzerland', nl: 'Holland', hr: 'Croatia', bd: 'Baden', bw: 'Brunswick', hn: 'Hanover', ns: 'Nassau' };
const ARM = { foot: ['line', 'light', 'grenadier', 'guard', 'militia'], horse: ['cuirassier', 'dragoon', 'hussar', 'lancer', 'cossack', 'horseguard', 'horsemilitia'], guns: ['foot', 'heavy', 'mounted'] };
// where a nation has no such troops: the next best word
const NEXT = { light: 'line', grenadier: 'line', guard: 'grenadier', militia: 'line', cuirassier: 'dragoon', dragoon: 'cuirassier', hussar: 'dragoon', lancer: 'hussar', cossack: 'hussar', horseguard: 'cuirassier', horsemilitia: 'hussar', heavy: 'foot', mounted: 'foot' };
const list = (nation, year) => {
  const code = LISTS[nation] ? nation : LIKE[nation], all = LISTS[code]; if (!all) throw Error(`no army list for ${nation}`);
  const years = Object.keys(all.years).map(Number).sort((a, b) => a - b); let from = years[0];
  for (const y of years) if (y <= year) from = y;
  return { nation, from, name: NAMES[nation] || all.name, ...all.years[from] };
};
const find = (nation, year, kind) => {
  const army = list(nation, year); let k = kind, steps = 0;
  while (!army[k]) { k = NEXT[k]; if (!k || ++steps > 4) throw Error(`${nation} ${year} has no ${kind}`); }
  const row = army[k], arm = Object.keys(ARM).find(a => ARM[a].includes(k)), from = { from: army.from, nation, kind: k, arm };
  if (arm === 'guns') { const [guns, pounder, howitzers, crew, rounds, source] = row; return { ...from, guns, pounder, howitzers, crew, rounds, men: guns * crew, source }; }
  const [men, ranks, grade, source, rifles = 0] = row; return { ...from, men, ranks, grade, rifles, source };
};
WAR.armies = { lists: LISTS, list, find, arm: ARM };
})();
