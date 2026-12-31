// The rules of the battle. No drawing, no clock, no chance: the same orders always give the same result,
// so every device and every test sees the same battle.
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], ALL8 = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];
// the eight ways a regiment can face, clockwise from the enemy side: straight or towards a corner
const FACE = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]], opposite = f => (f + 4) % 8;
const MOST = 28, CAP = 12, GOAL = 30, LAST = 15, BREAK = .6, YIELD = .5, CHASE = 2, NERVE = 2; // the classic game ends when an army has lost BREAK. In the realistic one it gives way at YIELD, and is then chased for CHASE turns

// What a general has to reckon with. One tile is about 150 metres and one turn about five minutes
const TIRED = 2, VOICE = 2, RIDE = 6, FAR = 5; // tired from here on; how far his presence steadies men, how far he rides in one order, and from where on an order needs a second rider
// 'plain' is the classic game: no general, no tiredness, no smoke, no panic and no weather
const SKY = { plain: { name: 'Classic', tip: '' }, fair: { name: 'Fair', tip: 'Dry ground and a clear view.' }, rain: { name: 'Rain', tip: 'Wet powder: muskets and rifles do 1 less. Soft ground swallows round shot: cannon do 1 less beyond 1 tile. Mud: horses and horse guns go 1 tile less.' }, fog: { name: 'Morning fog', tip: 'Nobody can shoot farther than 2 tiles until turn 5.' } }, FOG = 4;
const NATIONS = {
  fr: { name: 'France', motto: 'Columns, guns and cavalry together', color: '#2f4a8c', brigade: 3, wave: 1 },
  gb: { name: 'Britain', motto: 'Hold the ridge and out-shoot them', color: '#a62c2b', brigade: 3, wave: 1 },
  ru: { name: 'Russia', motto: 'Outlast them behind a wall of guns', color: '#3c5a3a', brigade: 4, wave: 1 },
  ot: { name: 'Ottoman Empire', motto: 'Rush before they are ready', color: '#b06a1e', brigade: 3, wave: 4 },
  at: { name: 'Austria', motto: 'Stand in masses and wear them down', color: '#8d8a7e', brigade: 4, wave: 1 },
  pr: { name: 'Prussia', motto: 'Forward, and again tomorrow', color: '#2b3557', brigade: 3, wave: 1 },
  es: { name: 'Spain', motto: 'Every house a fortress', color: '#a8791f', brigade: 3, wave: 1 },
  pl: { name: 'Duchy of Warsaw', motto: 'The lance first', color: '#9c3350', brigade: 3, wave: 1 },
};
// Training: what an army has been taught. The commander spends POINTS on it before the battle. n: only this country. Only in the realistic game
const POINTS = 4, SKILLS = {
  colonne: { n: 'fr', cost: 2, name: 'Deploy on the march', icon: 'form', tip: 'An attack column that has moved can still form line in the same turn' },
  batterie: { n: 'fr', cost: 1, name: 'Grand battery', icon: 'gun', tip: 'Massed batteries side by side do +1 damage' },
  empereur: { n: 'fr', cost: 1, name: 'The Emperor is here', icon: 'star', tip: 'The general steadies men 3 tiles away, not 2' },
  crest: { n: 'gb', cost: 1, name: 'Lie down', icon: 'cover', tip: 'Foot that has not moved this turn takes 1 less from cannon' },
  volley: { n: 'gb', cost: 2, name: 'Volley and cheer', icon: 'fire', tip: 'Foot in line that has not moved or fired gives charging foot a full volley first. If that takes their morale, the charge stops' },
  thin: { n: 'gb', cost: 1, name: 'Light companies', icon: 'light', tip: 'Foot in line takes 1 less from enemies in open order' },
  suvorov: { n: 'ru', cost: 2, name: 'Suvorov’s bayonet', icon: 'blade', tip: 'Foot does +1 damage when it charges, as long as it has morale' },
  kutuzov: { n: 'ru', cost: 2, name: 'Kutuzov’s patience', icon: 'drum', tip: 'The army gives way at 57% losses, not at half' },
  wall: { n: 'ru', cost: 1, name: 'To the last round', icon: 'gun', tip: 'A battery that has not fired yet does 3 damage to whoever charges its front' },
  gazi: { n: 'ot', cost: 2, name: 'The great rush', icon: 'charge', tip: 'Every charge in the first 5 turns does +1 damage' },
  nizam: { n: 'ot', cost: 1, name: 'The New Order', icon: 'fire', tip: 'Nizam-ı Cedid does +1 volley damage if it has not moved' },
  swarm: { n: 'ot', cost: 1, name: 'Swarm of riders', icon: 'horse', tip: 'Horses do +1 damage when they charge a side or the rear' },
  reserve: { n: 'at', cost: 2, name: 'Grenadier reserve', icon: 'charge', tip: 'Grenadiers and cuirassiers do +1 damage on every charge from turn 6 on' },
  masses: { n: 'at', cost: 1, name: 'Battalion masses', icon: 'man', tip: 'An attack column of foot takes no extra damage from muskets' },
  line09: { n: 'at', cost: 1, name: 'Archduke’s guns', icon: 'gun', tip: 'Batteries take 1 less from enemy cannon' },
  bluecher: { n: 'pr', cost: 2, name: 'Marshal Forwards', icon: 'star', tip: 'A regiment that has run comes back with 1 more morale' },
  butt: { n: 'pr', cost: 1, name: 'Butt ends', icon: 'blade', tip: 'In rain foot does +1 damage in melee' },
  landw: { n: 'pr', cost: 1, name: 'For King and Fatherland', icon: 'drum', tip: 'Landwehr has 1 more morale' },
  papers: { n: 'es', cost: 2, name: 'Captured couriers', icon: 'reach', tip: 'The enemy has 1 order less each turn' },
  knife: { n: 'es', cost: 1, name: 'War to the knife', icon: 'blade', tip: 'Foot does +1 damage in melee in a village, a redoubt or a wood' },
  bailen: { n: 'es', cost: 1, name: 'The gunners of Bailén', icon: 'gun', tip: 'Batteries have 1 more morale' },
  somo: { n: 'pl', cost: 2, name: 'Somosierra', icon: 'horse', tip: 'Light cavalry does +2 damage when it charges guns, from any side' },
  raszyn: { n: 'pl', cost: 1, name: 'The causeway of Raszyn', icon: 'cover', tip: 'Foot beside water or swamp takes 1 less from muskets' },
  legion: { n: 'pl', cost: 1, name: 'Old legionaries', icon: 'man', tip: 'Line infantry has 1 more morale' },
  march: { cost: 1, name: 'Forced march', icon: 'quick', tip: 'Columns go 1 tile farther in the first 2 turns' },
  couriers: { cost: 1, name: 'Good couriers', icon: 'reach', tip: 'Orders far from the general cost 1, not 2' },
  hardy: { cost: 1, name: 'Hardened men', icon: 'tired', tip: 'Everyone gets tired one turn later' },
  sergeants: { cost: 2, name: 'Veteran sergeants', icon: 'man', tip: 'Men find 1 morale a turn even close to the enemy' },
}, skillsOf = n => Object.keys(SKILLS).filter(k => !SKILLS[k].n || SKILLS[k].n === n), spentOn = l => l.reduce((n, k) => n + SKILLS[k].cost, 0), RUSH = 5;
// a list of skills this country may have, within the points; anything else counts as none
const trained = (n, l) => Array.isArray(l) && l.length <= POINTS && new Set(l).size === l.length && l.every(k => typeof k === 'string' && skillsOf(n).includes(k)) && spentOn(l) <= POINTS ? l.slice() : [];
const TRAITS = {
  steady: ['Steady', '+1 volley damage if it has not moved this turn'],
  stubborn: ['Stubborn', 'The first time morale breaks, 2 points come straight back'],
  rush: ['Rush', '+2 damage on its first charge of the battle'],
  elan: ['Élan', 'Its first charge from attack column is a free order'],
  aim: ['Range Drill', '+1 shooting damage'],
  melee: ['Melee Drill', '+1 damage in melee, takes 1 less when charged'],
  shock: ['Shock', '+2 damage when a charge hits'],
  skirm: ['Skirmisher', 'In open order diagonal steps are quick, and it can charge diagonally'],
  rugged: ['Rugged', 'Woods and water do not hold it, and it can enter swamp and thick forest'],
  quick: ['Quick March', '2 maneuver orders a turn'],
  load: ['Fast Loading', '2 fire orders a turn'],
  rifle: ['Rifles', '+1 range'],
  canister: ['Canister', '+2 damage to neighbouring tiles, +1 two tiles away, with heavy guns three'],
  lob: ['High Fire', 'Fires over regiments, woods and houses'],
  disorg: ['Disorganized', 'Gets back only half its morale each turn'],
  breaks: ['Breakable', 'Loses a company each turn at zero morale'],
  pikes: ['Poor Shots', '1 less damage when it shoots: little target practice, or too few muskets'],
  calm: ['In Hand', 'Halts and closes up after it has beaten an enemy. It is never carried away'],
  wild: ['Headlong', 'Always rides on after beaten men, unless the general rides with it. They lose 1 health more, but it is blown for three turns'],
  ranks: ['Closed Ranks', 'Horses do 1 less when they charge it, and gain nothing from its sides or rear'],
  rams: ['Breaks Squares', 'Its charge does 1 damage even to a square'],
  cumber: ['Cumbersome', 'Can move or fire in a turn, not both'],
};
const U_ = (n, name, cls, cost, hp, coh, range, speed, traits, max = 12) => ({ n, name, cls, cost, hp, coh, range, speed, tr: traits ? traits.split(' ') : [], max });
const TYPES = {
  frLine: U_('fr', 'Fusiliers de Ligne', 'inf', 82, 6, 4, 1, 1, 'elan'),
  fr57: U_('fr', '57e, “Le Terrible”', 'inf', 106, 6, 5, 1, 1, 'elan rush', 1),
  fr84: U_('fr', '84e, “Un contre dix”', 'inf', 119, 6, 5, 1, 1, 'steady stubborn', 1),
  frLeg: U_('fr', 'Infanterie Légère', 'inf', 82, 6, 4, 1, 1, 'elan skirm', 6),
  fr9: U_('fr', '9e Légère', 'inf', 115, 6, 5, 1, 1, 'elan skirm stubborn', 1),
  frVolt: U_('fr', 'Voltigeurs Réunis', 'light', 68, 4, 3, 1, 1, 'aim skirm rugged quick', 4),
  frGren: U_('fr', 'Grenadiers d’Oudinot', 'inf', 109, 6, 4, 1, 1, 'elan shock', 4),
  frPol: U_('fr', 'Légion de la Vistule', 'inf', 100, 6, 4, 1, 1, 'elan stubborn', 3),
  frLancer: U_('fr', 'Chevau-légers Lanciers', 'cav', 78, 4, 3, 0, 4, 'shock', 4),
  fr4L: U_('fr', '4e Lanciers', 'cav', 99, 4, 4, 0, 4, 'shock calm', 1),
  frHus: U_('fr', 'Hussards', 'cav', 86, 4, 4, 0, 4, 'rugged', 4),
  fr5H: U_('fr', '5e Hussards', 'cav', 95, 4, 4, 0, 4, 'rugged quick', 1),
  frDrag: U_('fr', 'Dragons à Cheval', 'heavy', 118, 6, 4, 0, 3, 'rush calm', 6),
  frCuir: U_('fr', 'Cuirassiers', 'heavy', 164, 6, 5, 0, 3, 'shock melee calm', 4),
  frGuard: U_('fr', 'Grenadiers à Pied', 'inf', 155, 6, 5, 1, 1, 'elan shock melee', 2),
  frYoung: U_('fr', 'Tirailleurs de la Garde', 'inf', 110, 6, 5, 1, 1, 'rush skirm', 2),
  frGuide: U_('fr', 'Chasseurs de la Garde', 'cav', 151, 6, 5, 0, 4, 'shock calm', 2),
  frLep: U_('fr', 'Grenadiers à Cheval', 'heavy', 171, 6, 6, 0, 3, 'shock stubborn calm', 2),
  frGun: U_('fr', 'Batterie de 12', 'gun', 171, 6, 3, 5, 1, 'canister cumber', 2),
  frSix: U_('fr', 'Batterie de 6', 'gun', 128, 6, 3, 4, 1, 'canister cumber', 5),
  frHorse: U_('fr', 'Artillerie à Cheval', 'gun', 131, 4, 3, 3, 2, 'canister quick', 2),
  frHow: U_('fr', 'Obusiers', 'gun', 139, 4, 3, 4, 1, 'lob cumber', 2),
  frGArt: U_('fr', 'Drouot’s Guard Guns', 'gun', 205, 6, 4, 5, 1, 'canister', 1),
  gbLine: U_('gb', 'Foot of the Line', 'inf', 90, 6, 4, 1, 1, 'steady'),
  gb57: U_('gb', '57th, the Die-Hards', 'inf', 120, 6, 5, 1, 1, 'steady stubborn', 1),
  gb88: U_('gb', '88th Connaught Rangers', 'inf', 120, 7, 4, 1, 1, 'steady rush', 1),
  gbLight: U_('gb', '52nd Light Infantry', 'inf', 126, 8, 4, 1, 1, 'steady skirm', 1),
  gbHigh: U_('gb', '42nd, the Black Watch', 'inf', 131, 6, 5, 1, 1, 'steady melee', 1),
  gbRifle: U_('gb', '95th Rifles', 'light', 134, 5, 3, 1, 1, 'rifle aim skirm rugged', 3),
  gbPort: U_('gb', 'Infantaria de Linha', 'inf', 73, 6, 3, 1, 1, '', 6),
  gbCac: U_('gb', 'Caçadores', 'light', 69, 4, 3, 1, 1, 'aim skirm rugged', 6),
  gbDrag: U_('gb', 'Light Dragoons', 'cav', 97, 4, 4, 0, 4, 'melee', 4),
  gb15: U_('gb', '15th Hussars', 'cav', 130, 6, 4, 0, 4, 'rush melee', 1),
  gb5DG: U_('gb', '5th Dragoon Guards', 'heavy', 123, 5, 4, 0, 3, 'rush shock wild', 1),
  gbGreys: U_('gb', 'Scots Greys', 'heavy', 105, 5, 4, 0, 3, 'shock wild', 1),
  gbGuard: U_('gb', '1st Foot Guards', 'inf', 186, 8, 5, 1, 1, 'steady load', 2),
  gbCold: U_('gb', 'Coldstream Guards', 'inf', 195, 8, 5, 1, 1, 'steady stubborn melee', 1),
  gbLife: U_('gb', 'Life Guards', 'heavy', 147, 6, 5, 0, 3, 'shock melee wild', 1),
  gbKgl: U_('gb', '1st Hussars, KGL', 'cav', 143, 6, 4, 0, 4, 'melee rugged calm', 1),
  gbKD: U_('gb', '1st Dragoons, KGL', 'heavy', 120, 5, 5, 0, 3, 'shock rams', 1),
  gb2L: U_('gb', '2nd Light Battalion, KGL', 'light', 117, 4, 4, 1, 1, 'rifle aim rugged stubborn', 1),
  gbBrun: U_('gb', 'Black Brunswickers', 'inf', 70, 6, 3, 1, 1, 'skirm', 3),
  gbGun: U_('gb', '9-Pounder Foot Brigade', 'gun', 127, 6, 3, 4, 1, 'canister cumber', 2),
  gbHorse: U_('gb', 'Royal Horse Artillery', 'gun', 121, 4, 3, 3, 2, 'canister quick', 2),
  gbMerc: U_('gb', 'Mercer’s G Troop', 'gun', 158, 4, 5, 3, 2, 'canister quick stubborn', 1),
  gbBull: U_('gb', 'Bull’s Howitzers', 'gun', 105, 4, 3, 4, 2, 'lob quick', 1),
  gbRock: U_('gb', 'Whinyates’ Rocket Troop', 'gun', 109, 4, 3, 4, 2, 'lob quick disorg', 1),
  ruMil: U_('ru', 'Moscow Opolchenie', 'mil', 40, 6, 3, 1, 1, 'pikes disorg breaks', 8),
  ruLine: U_('ru', 'Mushketery', 'inf', 81, 6, 4, 1, 1, 'stubborn pikes'),
  ruJag: U_('ru', 'Yegerya', 'light', 75, 4, 3, 1, 1, 'aim skirm rugged', 6),
  ruFan: U_('ru', 'Fanagoria Grenadiers', 'inf', 123, 6, 5, 1, 1, 'stubborn rush', 1),
  ruKiev: U_('ru', 'Kiev Grenadiers', 'inf', 124, 6, 5, 1, 1, 'stubborn ranks', 1),
  ruGren: U_('ru', 'Pavlovsky Grenadiers', 'inf', 157, 6, 5, 1, 1, 'stubborn melee', 1),
  ruCos: U_('ru', 'Don Cossacks', 'cav', 70, 4, 3, 0, 4, 'disorg rugged wild', 6),
  ruHus: U_('ru', 'Gusary', 'cav', 86, 4, 4, 0, 4, 'melee', 4),
  ruAkh: U_('ru', 'Akhtyrka Hussars', 'cav', 103, 5, 4, 0, 4, 'melee rugged', 1),
  ruUhl: U_('ru', 'Ulany', 'cav', 98, 4, 4, 0, 4, 'shock', 4),
  ruDrag: U_('ru', 'Draguny', 'heavy', 119, 6, 4, 0, 3, 'rush', 5),
  ruCuir: U_('ru', 'Kirasiry', 'heavy', 167, 6, 5, 0, 3, 'shock melee calm', 3),
  ruGHus: U_('ru', 'Leib-Guard Hussars', 'cav', 120, 5, 5, 0, 4, 'melee rush', 2),
  ruGuard: U_('ru', 'Leib-Guard Preobrazhensky', 'inf', 188, 7, 5, 1, 1, 'stubborn shock', 2),
  ruSem: U_('ru', 'Leib-Guard Semyonovsky', 'inf', 152, 7, 6, 1, 1, 'stubborn', 2),
  ruIzm: U_('ru', 'Izmailovsky and Litovsky', 'inf', 145, 7, 5, 1, 1, 'stubborn ranks', 2),
  ruFin: U_('ru', 'Leib-Guard Finland', 'inf', 122, 6, 5, 1, 1, 'stubborn skirm rugged', 2),
  ruGJag: U_('ru', 'Leib-Guard Yegerya', 'light', 121, 5, 4, 1, 1, 'aim skirm rugged stubborn', 2),
  ruChev: U_('ru', 'Chevalier Guards', 'heavy', 160, 6, 5, 0, 3, 'shock stubborn', 2),
  ruKon: U_('ru', 'Leib-Guard Horse', 'heavy', 169, 6, 5, 0, 3, 'shock rush calm', 2),
  ruGCos: U_('ru', 'Leib-Guard Cossacks', 'cav', 129, 5, 5, 0, 4, 'shock rugged calm', 1),
  ruGun: U_('ru', 'Batareinaya Rota', 'gun', 183, 6, 3, 5, 1, 'canister cumber', 5),
  ruSix: U_('ru', 'Lyogkaya Rota', 'gun', 144, 6, 3, 4, 1, 'canister cumber', 5),
  ruHorse: U_('ru', 'Konnaya Rota', 'gun', 142, 4, 3, 3, 2, 'canister quick', 3),
  ruUni: U_('ru', 'Edinorogi', 'gun', 143, 6, 3, 4, 1, 'lob cumber', 3),
  ruGArt: U_('ru', 'Leib-Guard Horse Guns', 'gun', 147, 4, 5, 3, 2, 'canister quick', 1),
  otIrr: U_('ot', 'Nefîr-i Âmm', 'mil', 63, 6, 3, 1, 1, 'rush disorg rugged breaks'),
  otNiz: U_('ot', 'Nizam-ı Cedid', 'inf', 81, 6, 4, 1, 1, '', 3),
  otSek: U_('ot', 'Sekban of the Ayan', 'inf', 78, 6, 4, 1, 1, 'rugged disorg'),
  otArn: U_('ot', 'Arnavut Tüfekçi', 'light', 63, 4, 3, 1, 1, 'aim skirm rugged disorg', 6),
  otMAA: U_('ot', 'Mehmed Ali’s Albanians', 'light', 80, 4, 4, 1, 1, 'aim skirm rugged rush', 2),
  otJan: U_('ot', 'Yeniçeri Orta', 'inf', 101, 6, 4, 1, 1, 'rush rugged', 6),
  otAcre: U_('ot', 'Cezzar Pasha’s Garrison', 'inf', 120, 6, 5, 1, 1, 'stubborn melee disorg', 1),
  otBos: U_('ot', 'Bosnian Kapetan’s Men', 'light', 71, 4, 3, 1, 1, 'melee skirm rugged', 6),
  otDeli: U_('ot', 'Deliler', 'cav', 101, 4, 3, 0, 4, 'rush disorg rugged wild', 6),
  otTat: U_('ot', 'Budjak Tatars', 'cav', 71, 4, 3, 0, 4, 'rugged disorg wild', 6),
  otSip: U_('ot', 'Timarlı Sipahi', 'cav', 130, 6, 4, 0, 4, 'rush rugged wild', 4),
  otBost: U_('ot', 'Kapı Halkı', 'inf', 119, 6, 5, 1, 1, 'shock', 3),
  otMam: U_('ot', 'Mamluks of Murad Bey', 'cav', 149, 6, 4, 0, 4, 'shock melee disorg wild', 2),
  otGun: U_('ot', 'Topçu Battery', 'gun', 122, 6, 2, 4, 1, 'canister cumber', 3),
  otHorse: U_('ot', 'Sürat Topçuları', 'gun', 102, 4, 2, 3, 2, 'canister quick', 2),
  otHum: U_('ot', 'Humbaracılar', 'gun', 120, 6, 2, 4, 1, 'lob cumber', 2),
  atLine: U_('at', 'Linien-Infanterie', 'inf', 81, 6, 4, 1, 1, ''),
  atGren: U_('at', 'Grenadier-Bataillon', 'inf', 120, 6, 5, 1, 1, 'shock', 4),
  atVol: U_('at', 'Wiener Freiwillige', 'inf', 86, 6, 4, 1, 1, 'stubborn', 2),
  atGrenz: U_('at', 'Grenzer', 'inf', 81, 6, 3, 1, 1, 'skirm rugged', 6),
  atJag: U_('at', 'Feldjäger', 'light', 105, 4, 3, 1, 1, 'rifle skirm rugged', 3),
  atLand: U_('at', 'Landwehr', 'mil', 43, 6, 3, 1, 1, 'disorg breaks', 8),
  atCuir: U_('at', 'Kürassiere', 'heavy', 159, 6, 5, 0, 3, 'shock calm', 4),
  atDrag: U_('at', 'Latour Dragoner', 'cav', 136, 6, 4, 0, 4, 'rush calm', 1),
  atHus: U_('at', 'Husaren', 'cav', 103, 4, 4, 0, 4, 'melee rugged', 4),
  atUhl: U_('at', 'Ulanen', 'cav', 93, 4, 4, 0, 4, 'shock', 3),
  atGun: U_('at', 'Zwölfpfünder-Batterie', 'gun', 188, 4, 3, 5, 1, 'canister cumber', 2),
  atSix: U_('at', 'Sechspfünder-Batterie', 'gun', 142, 6, 3, 4, 1, 'canister cumber', 5),
  atKav: U_('at', 'Kavallerie-Batterie', 'gun', 132, 4, 3, 3, 2, 'canister quick', 2),
  prLine: U_('pr', 'Musketiere', 'inf', 79, 6, 4, 1, 1, ''),
  prFus: U_('pr', 'Füsiliere', 'inf', 97, 6, 4, 1, 1, 'skirm rugged', 4),
  prLeib: U_('pr', 'Leib-Infanterie-Regiment', 'inf', 128, 6, 5, 1, 1, 'steady rush', 1),
  prKol: U_('pr', 'Colberg Regiment', 'inf', 125, 6, 5, 1, 1, 'stubborn', 1),
  prJag: U_('pr', 'Schlesische Schützen', 'light', 112, 4, 3, 1, 1, 'rifle skirm rugged', 2),
  prLand: U_('pr', 'Landwehr', 'mil', 54, 6, 3, 1, 1, 'rush disorg breaks', 8),
  prFrei: U_('pr', 'Lützower Jäger', 'light', 87, 4, 4, 1, 1, 'skirm rugged', 2),
  prLeibH: U_('pr', 'Leib-Husaren', 'cav', 130, 4, 5, 0, 4, 'melee rugged', 2),
  prLit: U_('pr', 'Litauische Dragoner', 'heavy', 141, 6, 5, 0, 3, 'rush rams', 1),
  prUhl: U_('pr', 'Landwehr-Kavallerie', 'cav', 71, 4, 3, 0, 4, 'shock disorg wild', 4),
  prCuir: U_('pr', 'Kürassiere', 'heavy', 169, 6, 5, 0, 3, 'shock calm', 2),
  prSix: U_('pr', 'Sechspfünder-Fußbatterie', 'gun', 135, 6, 3, 4, 1, 'canister cumber', 5),
  prHow: U_('pr', 'Zwölfpfünder-Batterie', 'gun', 180, 6, 3, 5, 1, 'canister cumber', 2),
  prHorse: U_('pr', 'Reitende Batterie', 'gun', 145, 4, 3, 3, 2, 'canister quick', 3),
  esLine: U_('es', 'Infantería de Línea', 'inf', 75, 6, 3, 1, 1, ''),
  esGuard: U_('es', 'Reales Guardias Españolas', 'inf', 113, 6, 5, 1, 1, 'stubborn', 2),
  esWal: U_('es', 'Guardias Valonas', 'inf', 114, 6, 5, 1, 1, 'steady', 1),
  esGren: U_('es', 'Granaderos Provinciales', 'inf', 101, 6, 4, 1, 1, 'shock', 2),
  esSwiss: U_('es', 'Suizos de Reding', 'inf', 103, 6, 4, 1, 1, 'steady', 2),
  esLight: U_('es', 'Voluntarios de Cataluña', 'light', 74, 4, 3, 1, 1, 'aim skirm rugged', 5),
  esMil: U_('es', 'Paisanos de Zaragoza', 'mil', 42, 6, 4, 1, 1, 'disorg pikes', 8),
  esGuer: U_('es', 'Guerrilleros', 'light', 63, 4, 3, 1, 1, 'skirm rugged quick disorg', 6),
  esSan: U_('es', 'Lanceros de Don Julián', 'cav', 92, 4, 4, 0, 4, 'shock rugged disorg', 2),
  esCav: U_('es', 'Caballería de Línea', 'heavy', 101, 6, 3, 0, 3, 'shock', 4),
  esHus: U_('es', 'Húsares', 'cav', 82, 4, 3, 0, 4, 'melee', 4),
  esGun: U_('es', 'Artillería a Pie', 'gun', 144, 6, 4, 4, 1, 'canister cumber', 4),
  esHorse: U_('es', 'Artillería a Caballo', 'gun', 130, 4, 3, 3, 2, 'canister quick', 1),
  plLine: U_('pl', 'Piechota Liniowa', 'inf', 100, 6, 4, 1, 1, 'elan'),
  pl4: U_('pl', '4. Pułk Piechoty', 'inf', 127, 6, 5, 1, 1, 'elan stubborn', 1),
  plGren: U_('pl', 'Grenadierzy', 'inf', 120, 6, 4, 1, 1, 'elan shock', 3),
  plVol: U_('pl', 'Woltyżerowie', 'light', 91, 4, 3, 1, 1, 'aim skirm rugged quick', 4),
  plNat: U_('pl', 'Gwardia Narodowa', 'mil', 60, 6, 3, 1, 1, 'stubborn disorg breaks', 5),
  plKos: U_('pl', 'Kosynierzy (1794)', 'mil', 58, 6, 4, 1, 1, 'rush pikes disorg', 4),
  plUhl: U_('pl', 'Ułani', 'cav', 118, 4, 4, 0, 4, 'shock', 5),
  plKrak: U_('pl', 'Krakusi', 'cav', 80, 4, 3, 0, 4, 'rush rugged quick', 3),
  plChas: U_('pl', 'Strzelcy Konni', 'cav', 96, 4, 4, 0, 4, 'rugged', 3),
  plCuir: U_('pl', '14. Pułk Kirasjerów', 'heavy', 157, 5, 5, 0, 3, 'shock melee calm', 1),
  plGuard: U_('pl', 'Szwoleżerowie Gwardii', 'cav', 158, 5, 5, 0, 4, 'shock melee calm', 1),
  plSix: U_('pl', 'Artyleria Piesza', 'gun', 151, 6, 3, 4, 1, 'canister cumber', 5),
  plHorse: U_('pl', 'Artyleria Konna', 'gun', 161, 4, 4, 3, 2, 'canister quick', 2),
};
// About each regiment: men (or guns) in the field, one line of history, its source, whether it stands on the Guard tab, and whose portrait it borrows until it has one of its own
const FACTS = {
  frLine: { men: 600, say: 'The common foot of the Grande Armée, trained to change from column to line and back.' },
  fr57: { men: 600, say: '“The Terrible 57th, which nothing stops”. Marshal Davout led it himself into the flèches at Borodino.', pic: 'frLine', src: 'https://en.wikipedia.org/wiki/Battle_of_Borodino' },
  fr84: { men: 600, say: 'Two battalions, 1,200 men, held a churchyard in Graz against a corps, 25-26 June 1809. “One against ten”, says their flag.', pic: 'frLine', src: 'https://en.wikipedia.org/wiki/Battle_of_Graz' },
  frLeg: { men: 600, say: 'Light regiments: they fight in line and column like the others, and send whole companies out as skirmishers.' },
  fr9: { men: 600, say: '“The Incomparable”. At Marengo it held up the Austrian column until Desaix’s counterattack was ready.', pic: 'frLeg', src: 'https://en.wikipedia.org/wiki/Battle_of_Marengo' },
  frVolt: { men: 400, say: 'The small, quick men of several regiments, put together to clear the way.' },
  frGren: { men: 600, say: 'Grenadier companies taken from many regiments and made into one hard-hitting division.' },
  frPol: { men: 600, say: 'Poles in French pay from 1808. They stormed Saragossa street by street and fought at Borodino.', src: 'https://fr.wikipedia.org/wiki/Légion_de_la_Vistule' },
  frLancer: { men: 300, say: 'Lancers of the line, raised in 1811. The first blow is the best one.' },
  fr4L: { men: 300, say: '296 lancers under Colonel Bro. At Waterloo they rode down Ponsonby’s scattered dragoons and rescued an eagle.', src: 'https://fr.wikipedia.org/wiki/4e_régiment_de_chasseurs_à_cheval' },
  frHus: { men: 300, say: 'Scouts, raiders and pursuers. At home in broken country.' },
  fr5H: { men: 300, say: 'Half of Lasalle’s “Infernal Brigade”. Its two regiments, under 600 riders, talked the fortress of Stettin into surrender in 1806.', pic: 'frHus', src: 'https://en.wikipedia.org/wiki/Capitulation_of_Stettin' },
  frDrag: { men: 400, say: 'The largest part of Napoleon’s cavalry: a sword for the charge, a musket for the road.' },
  frCuir: { men: 400, say: 'Big men on big horses, in steel on breast and back.' },
  frGuard: { men: 640, say: 'The Old Guard. Its 1st Regiment had 1,280 men in two battalions at Waterloo.', guard: 1, src: 'https://en.wikipedia.org/wiki/Order_of_battle_of_the_Waterloo_campaign' },
  frYoung: { men: 550, say: 'The Young Guard. At Waterloo the 1st Tirailleurs lost 666 of 1,109 men, most of them in Plancenoit.', guard: 1, src: 'https://en.wikipedia.org/wiki/Order_of_battle_of_the_Waterloo_campaign' },
  frGuide: { men: 400, say: 'They rode with Napoleon as his escort, and charged the Russian Guard at Austerlitz.', guard: 1, src: 'https://fr.wikipedia.org/wiki/Régiment_de_chasseurs_à_cheval_de_la_Garde_impériale' },
  frLep: { men: 400, say: '“Heads up! That is canister, not dung!” Lepic is said to have told them under fire at Eylau.', guard: 1, src: 'https://fr.wikipedia.org/wiki/Louis_Lepic' },
  frGun: { men: 8, say: 'The heavy guns of the reserve. Eight pieces.' },
  frSix: { men: 8, say: 'Every division marched with a foot battery of eight pieces.' },
  frHorse: { men: 6, say: 'Every gunner is mounted, so the guns keep up with the cavalry.' },
  frHow: { men: 8, say: 'Howitzers throw shells over hills, houses and friends.' },
  frGArt: { men: 8, say: 'At Hanau in 1813 Drouot brought fifty guns through a forest and silenced the enemy’s twenty-eight.', guard: 1, src: 'https://en.wikipedia.org/wiki/Battle_of_Hanau' },
  gbLine: { men: 600, say: 'Two ranks, held fire, then a volley and a cheer.' },
  gb57: { men: 650, say: '647 officers and men went into the line at Albuera in 1811 and died in it “without yielding an inch”.', src: 'https://archive.org/details/historyofpenins04oman' },
  gb88: { men: 680, say: '679 men threw Merle’s division off the ridge at Buçaco. “I have never witnessed a more gallant charge”, said Wellington.', pic: 'gbLine', src: 'https://archive.org/details/historyofpenin03oman' },
  gbLight: { men: 1060, say: 'Colborne swung them against the flank of the Imperial Guard at Waterloo: the strongest battalion on the field.', src: 'https://archive.org/details/historyofwarinfr02sibouoft' },
  gbHigh: { men: 590, say: 'Caught by lancers before the square was closed at Quatre Bras, they killed those who had got in, and stood.', src: 'https://archive.org/details/historyofwarinfr00sibouoft' },
  gbRifle: { men: 540, say: 'Green jackets and Baker rifles. The 1st Battalion had 542 officers and men at Waterloo.', src: 'https://en.wikipedia.org/wiki/Order_of_battle_of_the_Waterloo_campaign' },
  gbPort: { men: 600, say: 'Portuguese foot, retrained by Beresford with British drill and officers.' },
  gbCac: { men: 400, say: '“Hunters”: the brown-coated Portuguese light troops.' },
  gbDrag: { men: 300, say: 'Well mounted, good with the sabre, and hard to stop once they gallop.' },
  gb15: { men: 430, say: 'At Sahagún, on a frozen December morning in 1808, one regiment broke two.', pic: 'gbKgl', src: 'https://en.wikipedia.org/wiki/Battle_of_Sahagún' },
  gb5DG: { men: 330, say: 'At Salamanca a volley at ten yards emptied a quarter of the first squadron. The rest broke in through the bayonets.', pic: 'gbGreys', src: 'https://archive.org/details/historyofpenins05oman' },
  gbGreys: { men: 370, say: 'They took the eagle of the 45th at Waterloo, rode on too far, and lost half their men.', src: 'https://archive.org/details/historyofwarinfr00sibouoft' },
  gbGuard: { men: 960, say: 'Two battalions of about a thousand met the last attack of the Imperial Guard. They are the Grenadier Guards since.', guard: 1, src: 'https://en.wikipedia.org/wiki/Order_of_battle_of_the_Waterloo_campaign' },
  gbCold: { men: 930, say: 'They shut the gate of Hougoumont in the face of the French and held the farm all day.', guard: 1, src: 'https://en.wikipedia.org/wiki/Coldstream_Guards' },
  gbLife: { men: 420, say: 'Both regiments of Life Guards had 416 officers and men between them at Waterloo.', guard: 1, src: 'https://en.wikipedia.org/wiki/Order_of_battle_of_the_Waterloo_campaign' },
  gbKgl: { men: 580, say: 'Hanoverian exiles of the King’s German Legion. The best outpost cavalry Wellington had.', guard: 1, src: 'https://en.wikipedia.org/wiki/King\'s_German_Legion' },
  gbKD: { men: 350, say: 'García Hernández, 23 July 1812: a dying horse fell into the square, and the Germans rode in over it.', guard: 1, pic: 'gbGreys', src: 'https://archive.org/details/historyofpenins05oman' },
  gb2L: { men: 390, say: 'Baring’s 390 riflemen held La Haye Sainte until the last cartridge was gone.', guard: 1, src: 'https://en.wikipedia.org/wiki/Order_of_battle_of_the_Waterloo_campaign' },
  gbBrun: { men: 600, say: 'The Black Duke’s men, in mourning for his father’s land. He fell at their head at Quatre Bras.', guard: 1, src: 'https://archive.org/details/historyofwarinfr00sibouoft' },
  gbGun: { men: 6, say: '“Brigade” is what the Royal Artillery called a foot battery: five guns and a howitzer.' },
  gbHorse: { men: 6, say: 'Six light pieces that gallop with the cavalry.' },
  gbMerc: { men: 6, say: 'At Waterloo they stayed at their guns while heavy cavalry came on, and broke it with canister.', pic: 'gbGun', src: 'https://archive.org/details/historyofwarinfr00sibouoft' },
  gbBull: { men: 6, say: 'Six howitzers. At Waterloo they shelled the French out of the wood of Hougoumont over their own men’s heads.', pic: 'gbHorse', src: 'https://en.wikipedia.org/wiki/I_Parachute_Battery_(Bull\'s_Troop)_Royal_Horse_Artillery' },
  gbRock: { men: 6, say: 'Congreve’s rockets: loud, frightening, and never quite sure where they are going.', src: 'https://en.wikipedia.org/wiki/Order_of_battle_of_the_Waterloo_campaign' },
  ruMil: { men: 600, say: 'Townsmen and serfs of 1812 with a cross on the cap, a pike, and few muskets.' },
  ruLine: { men: 600, say: 'The musketeers of the line. Suvorov taught them: “The bullet is a fool, the bayonet is a fine fellow.”' },
  ruJag: { men: 400, say: 'Jägers in green, for woods and villages.' },
  ruFan: { men: 600, say: 'Suvorov raised it himself in 1790. That December it stormed the first batteries at Izmail for him.', src: 'https://en.wikipedia.org/wiki/Siege_of_Izmail' },
  ruKiev: { men: 600, say: 'Schöngrabern 1805: cut off with Bagration’s rearguard, “5 against 30”. Theirs was the first St George’s colour.', src: 'https://ru.wikipedia.org/wiki/Киевский_5-й_гренадерский_полк' },
  ruGren: { men: 600, say: 'By the Tsar’s order they kept the caps with the bullet holes of Friedland.', src: 'https://ru.wikipedia.org/wiki/Павловский_лейб-гвардии_полк' },
  ruCos: { men: 300, say: 'They will not ride at a square. They will find the baggage, the stragglers and the gap.' },
  ruHus: { men: 300, say: 'Hussars of the army.' },
  ruAkh: { men: 350, say: 'Denis Davydov, poet and partisan, took fifty of them behind Napoleon’s army in 1812.', pic: 'ruHus', src: 'https://ru.wikipedia.org/wiki/Ахтырский_гусарский_полк' },
  ruUhl: { men: 300, say: 'Uhlans: lancers in the Polish style.' },
  ruDrag: { men: 400, say: 'Dragoons, the working horse of the army.' },
  ruCuir: { men: 400, say: 'Cuirassiers of the army. They got their black cuirasses back in 1812.' },
  ruGHus: { men: 350, say: 'Red coats of the Guard. With the Horse Guards they broke a French battalion at Austerlitz.', src: 'https://en.wikipedia.org/wiki/His_Majesty\'s_Hussar_Life_Guards_Regiment' },
  ruGuard: { men: 700, say: 'Peter the Great’s first regiment. Sent in to restore the fight at Kulm, 29 August 1813, and given a St George’s colour for it.', guard: 1, src: 'https://ru.wikipedia.org/wiki/Битва_под_Кульмом' },
  ruSem: { men: 720, say: 'At Kulm in 1813 it lost 900 men and did not give the road away.', guard: 1, src: 'https://ru.wikipedia.org/wiki/Семёновский_лейб-гвардии_полк' },
  ruIzm: { men: 700, say: 'Kutuzov, on both regiments at Borodino: “attacked three times by cuirassiers and horse grenadiers, they stood firm”.', guard: 1, src: 'https://ru.wikisource.org/wiki/Донесение_М._И._Кутузова_Александру_I_о_сражении_при_Бородине_(Кутузов)' },
  ruFin: { men: 600, say: 'Light infantry of the Guard from 1811. Its grenadier Korennoi covered his officers alone at Leipzig.', guard: 1, pic: 'ruJag', src: 'https://ru.wikipedia.org/wiki/Финляндский_лейб-гвардии_полк' },
  ruGJag: { men: 500, say: 'They held the village of Borodino for “more than an hour” against 8,000 men, Kutuzov wrote.', guard: 1, pic: 'ruJag', src: 'https://ru.wikisource.org/wiki/Донесение_М._И._Кутузова_Александру_I_о_сражении_при_Бородине_(Кутузов)' },
  ruChev: { men: 400, say: 'At Austerlitz they rode at the French to let the Foot Guards get away across the stream.', guard: 1, src: 'https://ru.wikipedia.org/wiki/Кавалергардский_полк' },
  ruKon: { men: 400, say: 'At Austerlitz four troopers of its 2nd Squadron took the eagle of the French 4th Line.', guard: 1, src: 'https://en.wikipedia.org/wiki/Life_Guard_Horse_Regiment' },
  ruGCos: { men: 350, say: 'Leipzig, 1813: the Tsar’s own escort charged the French cuirassiers who were coming for his hill.', guard: 1, src: 'https://ru.wikipedia.org/wiki/Лейб-гвардии_Казачий_полк' },
  ruGun: { men: 12, say: 'A “position company”: twelve heavy pieces, half as many again as a French battery.' },
  ruSix: { men: 12, say: 'A “light company” of twelve guns and unicorns, marching with the foot.' },
  ruHorse: { men: 12, say: 'Horse artillery, twelve light pieces.' },
  ruUni: { men: 12, say: '“Unicorns”: the long howitzers only Russia had, firing shell and canister.' },
  ruGArt: { men: 12, say: 'Two light horse batteries of the Guard fought at Borodino under Kozen.', src: 'https://napolun.com/mirror/napoleonistyka.atspace.com/Russian_guard.htm' },
  otIrr: { men: 600, say: 'The general call to arms: every man of the district who can carry a weapon.' },
  otNiz: { men: 600, say: 'The “New Order” of Selim III, drilled in the European way from 1793. Some of them helped to hold Acre.', src: 'https://en.wikipedia.org/wiki/Nizam-i_Djedid_Army' },
  otSek: { men: 600, say: 'Paid musketmen of the great provincial lords.' },
  otArn: { men: 400, say: 'Albanian mountain riflemen for hire, called Arnauts in Europe.', src: 'https://en.wikipedia.org/wiki/Arnauts' },
  otMAA: { men: 400, say: 'They helped to beat a British force at Rosetta and El Hamed in 1807.', pic: 'otArn', src: 'https://en.wikipedia.org/wiki/Alexandria_expedition_of_1807' },
  otJan: { men: 600, say: 'The Janissary regiment, with its soup cauldron for a colour.' },
  otAcre: { men: 600, say: 'Acre, 1799: they fought Bonaparte in the breach for two months, and he had to go home.', pic: 'otBost', src: 'https://en.wikipedia.org/wiki/Siege_of_Acre_(1799)' },
  otBos: { men: 400, say: 'Frontier fighters who hold their land from the border captains.' },
  otDeli: { men: 300, say: '“Madmen”: pasha’s riders in fur and feathers who go in first.' },
  otTat: { men: 300, say: 'Steppe riders from between Danube and Dniester. Most were moved away in 1807.', src: 'https://en.wikipedia.org/wiki/Crimean_Khanate' },
  otSip: { men: 400, say: 'Landholders who owe the Sultan a horse, a sabre and themselves.', src: 'https://en.wikipedia.org/wiki/Sipahi' },
  otBost: { men: 600, say: '“People of the gate”: the household troops of a pasha.', guard: 1 },
  otMam: { men: 400, say: 'At the Pyramids in 1798 they charged the French squares again and again, and could not break them.', guard: 1, src: 'https://en.wikipedia.org/wiki/Battle_of_the_Pyramids' },
  otGun: { men: 8, say: 'The Sultan’s field artillery.' },
  otHorse: { men: 6, say: 'The “rapid artillery” begun with Baron de Tott’s help in the 1770s.', src: 'https://en.wikipedia.org/wiki/François_Baron_de_Tott' },
  otHum: { men: 8, say: 'The bombardiers’ corps with its mortars.', src: 'https://en.wikipedia.org/wiki/Humbaracı' },
  atLine: { men: 600, say: 'White coats from every corner of the Emperor’s lands. Their dense masses beat off the cuirassiers at Aspern and Wagram.', src: 'https://en.wikipedia.org/wiki/Battle_of_Wagram' },
  atGren: { men: 600, say: 'Grenadier companies joined in battalions and held back for the crisis. At Wagram they stood in squares against Nansouty’s heavy horse.', src: 'https://en.wikipedia.org/wiki/Battle_of_Wagram' },
  atVol: { men: 600, say: 'Three battalions of Vienna Volunteers were sent into Ebelsberg on 3 May 1809 to stop Masséna in the streets.', src: 'https://en.wikipedia.org/wiki/Battle_of_Ebelsberg' },
  atGrenz: { men: 600, say: 'Soldier-farmers of the Turkish border: skirmishers first, soldiers of the line second.', src: 'https://en.wikipedia.org/wiki/Grenz_infantry' },
  atJag: { men: 400, say: 'Rifle battalions raised in 1808, many of the men hunters and foresters.' },
  atLand: { men: 600, say: 'The home guard of 1808-09: willing, hardly trained, in coats of home cloth.', src: 'https://en.wikipedia.org/wiki/Landwehr' },
  atCuir: { men: 400, say: 'Their cuirass has no back plate. Marbot saw what that cost them in the turning fight at Eckmühl.', src: 'https://archive.org/details/memoirsofbarondem01marb' },
  atDrag: { men: 400, say: 'No moustaches: a privilege in memory of the beardless recruits who charged at Kolin in 1757. Vincent’s regiment from 1806.', src: 'https://de.wikipedia.org/wiki/K.u.k._Dragonerregiment_„Fürst_zu_Windisch-Graetz“_Nr._14' },
  atHus: { men: 300, say: 'Hungary’s light horse, the pattern for every hussar in Europe.' },
  atUhl: { men: 300, say: 'Lancers recruited in Galicia.' },
  atGun: { men: 6, say: 'The position battery, kept for the reserve.' },
  atSix: { men: 8, say: 'Eight light guns on yellow carriages.' },
  atKav: { men: 6, say: 'The gunners ride astride a padded seat on the gun itself, called the sausage.' },
  prLine: { men: 700, say: 'The new army after Jena: no flogging, short service, and a third rank trained to skirmish.', src: 'https://archive.org/details/napoleonslastcam00petr' },
  prFus: { men: 700, say: 'Every regiment’s third battalion, in black leather, for the outposts.' },
  prLeib: { men: 700, say: 'Made in 1808 from the defenders of Kolberg. Its light battalion was Schill’s own.', src: 'https://de.wikipedia.org/wiki/Leib-Grenadier-Regiment_„König_Friedrich_Wilhelm_III.“_(1._Brandenburgisches)_Nr._8' },
  prKol: { men: 700, say: 'Named for the fortress its first men defended in 1807. It fought at Grossbeeren, Dennewitz, Leipzig and Ligny.', src: 'https://de.wikipedia.org/wiki/Colbergsches_Grenadier-Regiment_„Graf_Gneisenau“_(2._Pommersches)_Nr._9' },
  prJag: { men: 400, say: 'Riflemen in green from Silesia. In 1814 they joined the Guard.' },
  prLand: { men: 650, say: '“With God for King and Fatherland.” In the rain at Katzbach they turned their muskets round and used the butts.', src: 'https://archive.org/details/napoleonslastcam00petr' },
  prFrei: { men: 400, say: 'Students, poets and foreigners who dyed their own coats black. About 3,600 joined.', src: 'https://en.wikipedia.org/wiki/Lützow_Free_Corps' },
  prLeibH: { men: 350, say: 'Black hussars with a skull on the cap. At Heilsberg in 1807 they took the eagle of the 55th Line.', src: 'https://de.wikipedia.org/wiki/1._Leib-Husaren-Regiment_Nr._1' },
  prLit: { men: 400, say: 'At Möckern, on the evening of 16 October 1813, they rode over a square of French Guard marines.', src: 'https://de.wikipedia.org/wiki/Dragoner-Regiment_„Prinz_Albrecht_von_Preußen“_(Litthauisches)_Nr._1' },
  prUhl: { men: 300, say: 'Farm lads with a lance and a horse from the plough.', src: 'https://archive.org/details/napoleonslastcam00petr' },
  prCuir: { men: 400, say: 'Big men in white coats. They fought the wars of 1813 without cuirasses.' },
  prSix: { men: 8, say: 'Six guns and two howitzers, one battery to a brigade.' },
  prHow: { men: 8, say: 'The few heavy batteries that were left after 1807.' },
  prHorse: { men: 8, say: 'Eight pieces with every gunner in the saddle.' },
  esLine: { men: 600, say: 'White coats, thin companies and too few trained officers. Beaten in the open again and again, they came back again and again.', src: 'https://archive.org/details/historyofpenins01oman' },
  esGuard: { men: 600, say: 'At Albuera two battalions of the Royal Guards stood on the hill with Zayas and took the first blow of a whole corps.', src: 'https://es.wikipedia.org/wiki/Batalla_de_La_Albuera' },
  esWal: { men: 600, say: 'Walloon Guards. The Low Countries once sent their recruits. By 1808 most came from elsewhere, Irish and Germans among them.', src: 'https://en.wikipedia.org/wiki/Walloon_Guards' },
  esGren: { men: 600, say: 'Grenadiers of the provincial militia, under tall fur caps with an embroidered bag.' },
  esSwiss: { men: 600, say: 'Swiss in blue. At Bailén they faced other Swiss who had been pressed into Dupont’s army.', src: 'https://archive.org/details/historyofpenins01oman' },
  esLight: { men: 400, say: 'Light infantry from the mountains.' },
  esMil: { men: 600, say: 'Asked to surrender in 1808, Palafox answered “war to the knife”. The French had to take the city house by house.', src: 'https://archive.org/details/historyofpenins01oman' },
  esGuer: { men: 300, say: 'They took couriers and convoys, and scattered when hunted, “to unite again at some distant rendezvous”.', src: 'https://archive.org/details/historyofpenin03oman' },
  esSan: { men: 300, say: 'Julián Sánchez began in 1809 with twelve men and cattle goads for lances. By 1812 they rode with Wellington.', src: 'https://es.wikipedia.org/wiki/Julián_Sánchez_García' },
  esCav: { men: 350, say: 'Fifteen thousand troopers in 1808 and nine thousand horses.', src: 'https://archive.org/details/historyofpenins01oman' },
  esHus: { men: 300, say: 'Hussars and mounted chasseurs, in green, sky blue or yellow.' },
  esGun: { men: 6, say: 'The best arm of the old army, and it held the road at Bailén all morning.', src: 'https://archive.org/details/historyofpenins01oman' },
  esHorse: { men: 6, say: 'A handful of light troops, always short of horses.' },
  plLine: { men: 600, say: 'Seventeen regiments in dark blue under Prince Poniatowski.', src: 'https://en.wikipedia.org/wiki/Army_of_the_Duchy_of_Warsaw' },
  pl4: { men: 600, say: 'At Fuengirola in 1810 some 150 of them held an old castle, and Lord Blayney, who had come to take it, was taken prisoner himself.', src: 'https://en.wikipedia.org/wiki/Battle_of_Fuengirola' },
  plGren: { men: 600, say: 'The grenadier companies, with fur caps, put together for a blow.' },
  plVol: { men: 400, say: 'The light company of every battalion.' },
  plNat: { men: 600, say: 'National Guards, called out in 1809 and 1811.', src: 'https://en.wikipedia.org/wiki/Army_of_the_Duchy_of_Warsaw' },
  plKos: { men: 500, say: 'Kościuszko’s peasants with straightened scythes. At Racławice, 4 April 1794, they ran in and took the guns.', src: 'https://en.wikipedia.org/wiki/Battle_of_Racławice' },
  plUhl: { men: 350, say: 'Ten of the Duchy’s sixteen horse regiments carried the lance.', src: 'https://en.wikipedia.org/wiki/Army_of_the_Duchy_of_Warsaw' },
  plKrak: { men: 300, say: 'Raised by a decree of December 1812 from the villages, on small farm horses, in red caps.', src: 'https://pl.wikipedia.org/wiki/Krakusi' },
  plChas: { men: 350, say: 'Mounted chasseurs in green.', src: 'https://en.wikipedia.org/wiki/Army_of_the_Duchy_of_Warsaw' },
  plCuir: { men: 300, say: 'The Duchy’s one regiment of cuirassiers. 180 men charged at Borodino; 114 officers and men were killed or wounded.', src: 'https://en.wikipedia.org/wiki/14th_Cuirassier_Regiment_(Duchy_of_Warsaw)' },
  plGuard: { men: 400, say: 'The Poles of Napoleon’s Guard. One squadron rode up the pass of Somosierra into sixteen guns, 30 November 1808.', src: 'https://en.wikipedia.org/wiki/Battle_of_Somosierra' },
  plSix: { men: 6, say: 'Twenty-five companies in dark green.' },
  plHorse: { men: 6, say: 'Four companies, and among the proudest gunners of the age.' },
};
const ready = (k, t) => { t.key = k; t.has = {}; for (const r of t.tr) t.has[r] = 1; t.horse = t.cls === 'cav' || t.cls === 'heavy'; if (['frLancer', 'fr4L', 'ruUhl', 'ruCos', 'ruGCos', 'atUhl', 'prUhl', 'esSan', 'plUhl', 'plKrak', 'plGuard'].includes(k.split('+')[0]) || t.up === 'lance') t.has.lance = 1; t.gun = t.cls === 'gun'; t.men = t.gun ? t.n === 'ru' ? 12 : t.has.quick || t.n === 'gb' ? 6 : 8 : t.horse ? t.hp < 6 ? 300 : 400 : t.hp < 6 ? 400 : 600; t.foot = !t.horse && !t.gun; const q = FACTS[k.split('+')[0]]; if (q) { t.men = q.men; t.say = q.say; t.src = q.src; t.guard = !!q.guard; t.pic = q.pic; } return t; };
for (const k in TYPES) ready(k, TYPES[k]);
// The armoury: a regiment can be bought with one of these for a few points more. An upgraded regiment is a type of its own, written
// 'frLine+vet', that does not show up when the types are listed
const UPS = {
  vet: { name: 'Veterans', cost: 12, tip: '+1 morale', ok: () => true, set: t => { t.coh++; } },
  drill: { name: 'Musketry Drill', cost: 20, tip: '+1 shooting damage', ok: t => t.foot && !t.has.aim, tr: 'aim' },
  bay: { name: 'Bayonet Drill', cost: 34, tip: '+1 damage in melee, takes 1 less when charged', ok: t => t.foot && !t.has.melee, tr: 'melee' },
  rifle: { name: 'Rifles', cost: 32, tip: 'Shoots 1 tile farther', ok: t => t.cls === 'light' && !t.has.rifle, tr: 'rifle' },
  pion: { name: 'Pioneers', cost: 8, tip: 'Woods, water and swamp do not hold it', ok: t => t.foot && !t.has.rugged, tr: 'rugged' },
  lance: { name: 'Lances', cost: 14, tip: '+2 damage on every charge', ok: t => t.horse && !t.has.shock, tr: 'shock' },
  mounts: { name: 'Fine Horses', cost: 12, tip: 'Rides 1 tile farther', ok: t => t.horse, set: t => { t.speed++; } },
  hand: { name: 'Riding School', cost: 10, tip: 'Halts after it has beaten an enemy, never carried away', ok: t => t.horse && !t.has.calm, tr: 'calm', no: 'wild' },
  team: { name: 'Strong Teams', cost: 18, tip: 'Can move and fire in the same turn', ok: t => t.gun && !!t.has.cumber, no: 'cumber' },
};
for (const k of Object.keys(TYPES)) for (const w in UPS) { const t = TYPES[k], q = UPS[w]; if (!q.ok(t)) continue; const c = { ...t, cost: t.cost + q.cost, tr: t.tr.filter(r => r !== q.no).concat(q.tr || []), base: k, up: w }; if (q.set) q.set(c); Object.defineProperty(TYPES, k + '+' + w, { value: ready(k, c), enumerable: false }); }
const plain = k => k.split('+')[0], upsOf = k => Object.keys(UPS).filter(w => TYPES[plain(k) + '+' + w]);

// move: tiles per order (0 = turn only). arc: how wide it shoots. shot: base volley. take: extra damage from shooting. hit: extra damage from charges. rush: extra charge damage
const FORMS = {
  line: { name: 'Line', move: 1, arc: 'wide', shot: 2, take: 0, hit: 0, push: 0, tip: 'Full volley, wide front. Weak on the flanks.' },
  col: { name: 'Attack column', move: 2, arc: 'thin', shot: 1, take: 1, hit: 0, push: 1, tip: 'Moves 2, +1 charge damage. Takes +1 from shooting.' },
  march: { name: 'March column', move: 2, arc: '', shot: 0, take: 1, hit: 2, push: 0, diag: 1, road: 1, tip: 'Moves 2, or 3 along a road, quick diagonally. Cannot fight.' },
  square: { name: 'Square', move: 0, arc: 'all', shot: 1, take: 1, hit: 0, push: 0, tip: 'No flanks, stops cavalry. Cannot move, takes +1 from shooting.' },
  open: { name: 'Open order', move: 1, arc: 'half', shot: 1, take: -1, hit: 2, push: 0, tip: 'Takes 1 less from shooting while morale is full. Weak to charges.' },
  cline: { name: 'Line', move: 9, arc: '', shot: 0, take: 1, hit: 0, push: 1, tip: '+1 charge damage. Takes +1 from shooting.' },
  ech: { name: 'Echelon', move: 9, arc: '', shot: 0, take: 0, hit: 0, push: 0, diag: 1, tip: 'Quick diagonal steps, and it can charge diagonally. No charge bonus.' },
  limb: { name: 'Limbered', move: 1, arc: '', shot: 0, take: 1, hit: 1, push: 0, road: 1, tip: 'The only way to move guns. Cannot fire.' },
  mass: { name: 'Massed battery', move: 0, arc: 'slim', shot: 2, take: 0, hit: 1, push: 0, far: 1, tip: '+1 range, full damage, narrow front.' },
  spread: { name: 'Spread battery', move: 0, arc: 'wide', shot: 1, take: 0, hit: 1, push: 0, tip: 'Wide front, 1 less damage.' },
};
const formsOf = t => t.gun ? ['limb', 'mass', 'spread'] : t.cls === 'heavy' ? ['cline', 'ech'] : t.cls === 'cav' ? ['cline'] : t.cls === 'mil' ? ['line', 'col', 'march'] : t.cls === 'light' ? ['line', 'col', 'march', 'open'] : ['line', 'col', 'march', 'square', 'open'];
const firstForm = t => t.gun ? 'limb' : t.horse ? 'cline' : t.cls === 'light' ? 'open' : 'col';

// . grass  R road  W woods  C crops  H hill  V village  S stream  B bridge
// D deep river  F ford  K cliffs  M swamp  T thick forest  E redoubt
const LAND = { '.': 'Open ground', R: 'Road', W: 'Woods', C: 'Tall crops', H: 'Hill', V: 'Village', S: 'Stream', B: 'Bridge', D: 'Deep river', F: 'Ford', K: 'Cliffs', M: 'Swamp', T: 'Thick forest', E: 'Redoubt' };
// Every map looks the same from both sides, turned half round, with the bridge in the exact middle. The rows give its size. goal, last, cap: points to win, turns and orders, where they differ from the usual. own: who holds a flag at the start
const turned = top => { const back = top.slice(0, -1).map(r => [...r].reverse().join('')).reverse(); return [...top, ...back]; };
const MAPS = {
  velden: { name: 'The Bridge at Velden', text: 'Open fields, a village at the crossing, a shallow stream, one bridge and two footbridges. Anyone can wade across, but it holds them up.', rows: turned(['..W....R...WW..', '.......R.......', '.CC....R....HH.', '.CC.W.HRH.WHHH.', '..W.C.VRV.C.W..', 'SSSBSS.B.SSBSSS']), goals: [{ x: 7, y: 5, v: 2, name: 'The bridge', own: -1 }, { x: 12, y: 3, v: 1, name: 'North hill', own: 1 }, { x: 2, y: 7, v: 1, name: 'South hill', own: 0 }] },
  orlau: { deep: true, lane: 1.6, name: 'The Gorge at Orlau', text: 'A deep river nobody can swim. Three bridges side by side in the middle, slow fords behind the swamp and on both flanks. A village guards the near end, a cliff guards each side.', river: [[-3, 2.500], [-1, 2.850], [1, 3], [2.300, 3], [3.050, 3.250], [3.350, 3.900], [4.050, 4.150], [4.800, 4.200], [5.300, 4.700], [6, 4.980], [7, 5]], rows: turned(['.......R.......', '..W....R.......', '.....T.R..CC...', 'DFFDTT.R.HH....', '...FMFVRW...K..', '.E.MMDBBBDMM.E.']), goals: [{ x: 7, y: 5, v: 2, name: 'The bridge', own: -1 }, { x: 13, y: 5, v: 1, name: 'North redoubt', own: 1 }, { x: 1, y: 5, v: 1, name: 'South redoubt', own: 0 }] },
  falken: { drawn: true, name: 'The Heights of Falken', text: 'No water at all. One long ridge lies across the field with an old redoubt on top of it. Whoever is up there first sees everything and is hard to move.', rows: turned(['....R....W.....', '....R....WW....', '.C...R.........', '.CCV.R.VHH..V..', '..V..R.HHHH....', 'W..HHHHEHHHH..W']), goals: [{ x: 7, y: 5, v: 2, name: 'The redoubt', own: -1 }, { x: 12, y: 3, v: 1, name: 'North village', own: 1 }, { x: 2, y: 7, v: 1, name: 'South village', own: 0 }] },
  brenau: { drawn: true, name: 'The Forest of Brenau', text: 'Woods on both sides of one road, with a village in the middle and farms in front of each army. Light troops go through the trees, horse and guns have only the clearings.', rows: turned(['.......R.......', '..WW...R...C...', '.WW....R..CC...', '.W.HHV.R.VHV.W.', '..T.V..R..VWW..', 'WWT....V....TWW']), goals: [{ x: 7, y: 5, v: 2, name: 'The village', own: -1 }, { x: 11, y: 3, v: 1, name: 'North hamlet', own: 1 }, { x: 3, y: 7, v: 1, name: 'South hamlet', own: 0 }] },
  lohe: { drawn: true, name: 'The Stream at Lohe', text: 'The stream runs across the field at a slant, so one wing of each army is close to the enemy and the other is far away. One stone bridge, two fords, and a hill that looks along the water.', rows: turned(['.......R..W....', '..HH...R.......', 'SSSH...R...CC..', '.WSFS..RVV.CC..', '....SSSR.V.HH..', '..W...SBS...W..']), goals: [{ x: 7, y: 5, v: 2, name: 'The bridge', own: -1 }, { x: 9, y: 3, v: 1, name: 'North farm', own: 1 }, { x: 5, y: 7, v: 1, name: 'South farm', own: 0 }] },
  marien: { goal: 45, last: 20, cap: 16, name: 'The Plain of Marienfeld', text: 'A wide plain for a great battle. A winding stream, two villages at the bridge, a hill and a redoubt for each side. There is room to go round, and never enough men to be everywhere.', river: [[-3, 8.3], [0, 8], [4, 8.05], [6, 7.7], [7.4, 7.1], [10, 7]], rows: turned([
    '.....WW...R.....W....',
    '..........R..........',
    '.CC....W..R.......HH.',
    '.CC.......R..W...HHHH',
    '.CC...HH..R.......HH.',
    '......HH..R..WW......',
    'W..E......RVV.SSSSSSS',
    '......SSSSBSSSS......']), goals: [{ x: 10, y: 7, v: 2, name: 'The bridge', own: -1 }, { x: 18, y: 3, v: 1, name: 'North hill', own: 1 }, { x: 2, y: 11, v: 1, name: 'South hill', own: 0 }, { x: 3, y: 6, v: 1, name: 'North redoubt', own: 1 }, { x: 17, y: 8, v: 1, name: 'South redoubt', own: 0 }] } };
const MAP = { w: 15, h: 11 }, SIZED = []; let W = 15, H = 11, T0 = ''; // SIZED: who wants to know when a map of another size comes into play
// the map in play. MAP stays the same object, so everybody who holds it sees the change
function use(id, sky) { const m = MAPS[id] ? id : 'velden'; MAP.sky = SKY[sky] ? sky : 'fair'; if (MAP.id === m) return MAP; for (const k in MAP) if (k !== 'w' && k !== 'h' && k !== 'sky') delete MAP[k]; Object.assign(MAP, MAPS[m], { id: m }); T0 = MAP.rows.join(''); const w = MAP.rows[0].length, h = MAP.rows.length; if (w !== W || h !== H) { MAP.w = W = w; MAP.h = H = h; for (const f of SIZED) f(); } return MAP; }
const sized = f => { SIZED.push(f); f(); }, goalOf = () => MAP.goal || GOAL, lastOf = () => MAP.last || LAST, middle = () => (W - 1) / 2;
use('velden'); const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H, land = (x, y) => { const c = T0[y * W + x]; return c === 'E' && MAP.open && MAP.open[y * W + x] ? 'H' : c; };
// who may stand where: D and K nobody, V foot, E foot and guns, M and T only rugged troops
const allows = (t, c) => c === 'D' || c === 'K' ? false : c === 'V' ? !!t.foot : c === 'E' ? !t.horse : c === 'M' || c === 'T' ? !!t.has.rugged : true;

// how a battle is won. 0: by the flags, or when an army gives way. 75, 90: the flags do not count, it goes on until an army has lost that much of its strength
// 1 and 2: one post in the middle of the field. 1: side 0 attacks it, 2: side 0 defends it. The defender has a smaller army, but chooses his ground
const ENDS = [0, 1, 2, 75, 90], KEEP = 4, LESS = .85, purse = (gold, less) => less ? Math.round(gold * LESS / 10) * 10 : gold, goalsOf = g => g.end ? [] : g.def == null ? MAP.goals : MAP.goals.slice(0, 1);
const inZone = (g, side, y) => { const n = side ? y : H - 1 - y; return n >= 0 && n <= (g.def === side ? (H - 1) / 2 : 1); };
function ending(g, end) { if (end > 2) g.end = end; else if (end) { const d = g.def = end === 1 ? 1 : 0; g.held = 0; g.own = MAP.goals.map((q, i) => i ? -1 : d); for (const u of g.units) if (u.side === d) { lift(g, u); u.x = u.y = -1; } place(g, d); g.gen[d] = seat(g, d); } return g; }
const lastTurn = g => g.end ? lastOf() * 2 : lastOf();
function newGame(armies, nations, map = MAP.id, sky = 'fair', skills = []) { use(map, sky); // armies: [[type, ...], [type, ...]]; side 0 stands at the bottom
  const g = { map: MAP.id, sky: MAP.sky, skills: nations.map((n, i) => sky === 'plain' ? [] : trained(n, skills[i])), smoke: new Uint8Array(W * H), gen: [-1, -1], turn: 1, units: [], front: new Int16Array(W * H).fill(-1), back: new Int16Array(W * H).fill(-1), att: new Int16Array(W * H).fill(-1), att2: new Int16Array(W * H).fill(-1), town: {}, flee: -1, chase: 0, own: MAP.goals.map(q => q.own), score: [0, 0], nations, worth: [0, 0], over: null };
  armies.forEach((list, side) => { const sort = list.slice().sort((a, b) => rank(a) - rank(b)); sort.forEach((k, i) => { const t = TYPES[k]; g.worth[side] += t.cost; const u = { id: g.units.length, side, k, x: -1, y: -1, f: side ? 4 : 0, form: firstForm(t), hp: t.hp, coh: t.coh, back: false, foe: -1, mv: 0, sh: 0, moved: false, hold: false, supp: false, went: 0, bog: 0, tire: 0, used: false, stood: false, run: false, spent: false, scar: 0, left: false, dead: false }; if (taught(g, u, 'march') && t.foot) u.fresh = 2; if (taught(g, u, 'landw') && ['prLand', 'prUhl'].includes(plain(k)) || taught(g, u, 'bailen') && t.gun || taught(g, u, 'legion') && t.cls === 'inf') { u.more = 1; u.coh++; } if (taught(g, u, 'hardy')) { u.hardy = 1; u.tire = -1; } g.units.push(u); }); place(g, side); g.gen[side] = seat(g, side); });
  return g;
}
// where the general starts: with the foot nearest to the middle
function seat(g, side) { let b = -1, v = 1e9; if (g.sky === 'plain') return b; for (const u of g.units) if (u.side === side && !u.dead && u.x >= 0) { const q = Math.abs(u.x - middle()) + (typeOf(u).foot ? 0 : 20) - (side ? -u.y : u.y) * .1; if (q < v) { v = q; b = u.id; } } return b; }
const real = g => g.sky !== 'plain';
const taught = (g, u, k) => g.skills[u.side].includes(k), breakOf = (g, side) => g.end ? g.end / 100 - 1e-6 : MAP.yields ? MAP.yields[side] + 1e-6 : (MAP.hist ? .4 : real(g) ? YIELD : BREAK) + (g.skills[side].includes('kutuzov') ? .07 : 0), cohOf = u => Math.max(1, typeOf(u).coh + (u.more || 0) - (u.scar || 0)), voiceOf = (g, side) => g.skills[side].includes('empereur') ? VOICE + 1 : VOICE;
// the side of the target that is hit, as it counts for damage
const sideOf = (g, t, x, y) => { const f = flank(t, x, y); return f; };
const genOf = (g, side) => g.gen[side] >= 0 && !g.units[g.gen[side]].dead ? g.units[g.gen[side]] : null;
// how many orders there are: fewer once he has fallen
const capOf = (g, side) => (real(g) && g.turn > 1 && g.skills[1 - side].includes('papers') ? -1 : 0) + (g.staff ? g.turn === 1 ? 40 : Math.max(MAP.cap || 0, COURIERS) - (!real(g) || genOf(g, side) ? 0 : 2) : !real(g) || genOf(g, side) ? MAP.cap || CAP : (MAP.cap || CAP) - 4);
const canLead = (g, u) => { const q = genOf(g, u.side); return !!q && q !== u && !u.dead && u.x >= 0 && dist(q, u) <= RIDE; };
const rank = k => ({ inf: 0, mil: 0, light: 1, gun: 2, cav: 3, heavy: 3 })[TYPES[k].cls];
function place(g, side) { // a sensible first line-up: foot in the middle, guns behind the centre, horse on the wings
  const up = side ? 1 : -1, held = g.def === side, y0 = held ? (H - 1) / 2 - up : side ? 1 : H - 2, y1 = held ? y0 - up : side ? 0 : H - 1, us = g.units.filter(u => u.side === side), put = (u, xs, ys) => { for (const y of ys) for (const x of xs) if (g.front[y * W + x] < 0 && allows(typeOf(u), land(x, y))) { g.front[y * W + x] = u.id; u.x = x; u.y = y; return true; } return false; };
  const mid = [...Array(W).keys()].sort((a, b) => Math.abs(a - middle()) - Math.abs(b - middle()) || a - b), wing = mid.slice().reverse();
  if (held) { const q = MAP.goals[0], best = us.filter(u => typeOf(u).foot).sort((a, b) => typeOf(b).cost - typeOf(a).cost || a.id - b.id); for (const u of best) if (put(u, [q.x], [q.y])) break; }
  const guns = us.filter(u => u.x < 0 && typeOf(u).gun && !typeOf(u).has.lob), gaps = mid.filter(x => (Math.abs(x - Math.floor(middle())) + 1) % 3 === 0); guns.forEach(u => put(u, gaps.concat(mid), [y0, y1]));
  for (const u of us) { if (u.x >= 0) continue; const t = typeOf(u); put(u, t.horse ? wing.filter(x => x > 0 && x < W - 1).concat(0, W - 1) : mid, (t.gun ? [y1, y0] : [y0, y1]).concat(held ? [y1 - up, y1 - up * 2].filter(y => y >= 0 && y < H) : [])); }
}
const OWN = {}, typeOf = u => u.own ? OWN[u.own] : TYPES[u.k]; // OWN: the named regiments of a historical battle
const clone = g => ({ ...g, units: g.units.map(u => ({ ...u })), front: g.front.slice(), back: g.back.slice(), att: g.att.slice(), att2: g.att2.slice(), town: { ...g.town }, smoke: g.smoke.slice(), gen: g.gen.slice(), own: g.own.slice(), score: g.score.slice() });
const at = (g, x, y) => on(x, y) && g.front[y * W + x] >= 0 ? g.units[g.front[y * W + x]] : null, behind = (g, u) => { const k = u.y * W + u.x, b = g.att[k] === u.id || g.att2[k] === u.id ? g.att2[k] : g.back[k]; return b >= 0 ? g.units[b] : null; };
// A melee is fought on one tile: front and back hold one side, att and att2 the other, up to two regiments each
// Russian foot two deep on a tile does not mind so much what happens beside it
const massed = (g, t) => real(g) && typeOf(t).n === 'at' && typeOf(t).foot && t.form === 'col' && !t.run;
const lanced = (g, u, t) => real(g) && typeOf(u).n === 'pl' && !!typeOf(u).has.lance && typeOf(t).horse && !typeOf(t).has.lance;
const walls = (g, u) => real(g) && typeOf(u).n === 'es' && typeOf(u).foot && 'VE'.includes(land(u.x, u.y));
const wet = (x, y) => ALL8.some(([a, b]) => on(x + a, y + b) && 'SFMD'.includes(land(x + a, y + b)));
const deep = (g, u) => { const k = u.y * W + u.x; return typeOf(u).n === 'ru' && typeOf(u).foot && (u.back || g.front[k] === u.id && g.back[k] >= 0 || g.att[k] === u.id && g.att2[k] >= 0); };
// French columns advance behind a cloud of skirmishers, which spoils the aim of muskets
const screened = (g, t) => real(g) && t.form === 'col' && typeOf(t).n === 'fr' && g.units.some(q => q !== t && !q.dead && !q.run && q.side === t.side && q.form === 'open' && q.x >= 0 && dist(q, t) <= 1);
const engaged = (g, u) => u.x >= 0 && g.att[u.y * W + u.x] >= 0;
const who = (g, x, y, side) => { if (!on(x, y)) return null; const k = y * W + x, a = g.front[k], b = g.att[k]; return a >= 0 && g.units[a].side === side ? g.units[a] : b >= 0 && g.units[b].side === side ? g.units[b] : null; };
const room = (g, u, x, y) => { const t = who(g, x, y, u.side); return !t || t === u || !behind(g, t) || behind(g, t) === u; };
const townHp = (g, x, y) => !'VE'.includes(land(x, y)) ? 0 : g.town[y * W + x] == null ? 3 : g.town[y * W + x];
// Ottoman foot and guns that stay where they are dig in: from the third turn on they have cover in front
const dug = (g, t) => real(g) && typeOf(t).n === 'ot' && !typeOf(t).horse && (t.dig || 0) >= 2 && !t.moved && t.foe < 0;
const cover = (g, x, y) => { const c = land(x, y); return c === 'W' || c === 'C' ? 1 : c === 'T' ? 2 : c === 'F' ? -1 : c === 'V' || c === 'E' ? townHp(g, x, y) > 0 ? 2 : 1 : 0; };
const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// ---------- shooting ----------
const rangeTo = (u, x, y) => { const t = typeOf(u), F = FORMS[u.form]; return t.range + (t.has.rifle ? 1 : 0) + (F.far || 0) + (t.range && land(u.x, u.y) === 'H' && land(x, y) !== 'H' ? 1 : 0); };
function inArc(u, x, y) { const [fx, fy] = FACE[u.f], dx = x - u.x, dy = y - u.y, a = dx * fx + dy * fy, b = Math.abs(dx * fy - dy * fx), k = u.form === 'col' && typeOf(u).n === 'pr' && typeOf(u).foot && MAP.sky !== 'plain' ? 'wide' : FORMS[u.form].arc; return k === 'all' ? true : k === 'wide' ? a > 0 && b <= a : k === 'half' ? a >= 0 && (a > 0 || b > 0) : k === 'thin' ? a > 0 && b === 0 : k === 'slim' ? a > 0 && b * 2 <= a : false; }
function clear(g, u, x, y) { const n = Math.max(Math.abs(x - u.x), Math.abs(y - u.y)), high = land(u.x, u.y) === 'H'; if (n < 2 || typeOf(u).has.lob) return true; // round shot flies flat: from a hill it passes over men who stand lower, on level ground nobody fires through his own
  const gun = typeOf(u).gun, wall = (X, Y) => { const c = land(X, Y), k = g.front[Y * W + X], q = k >= 0 ? g.units[k] : null, man = !!q && !(gun && real(g) && q.side !== u.side && q.form === 'open'); if (high) return man && (c === 'H' || !gun); return 'WCVHTK'.includes(c) || man; }; // a few skirmishers do not stop a cannon ball
  // a line that runs exactly between two tiles is only blocked if both are, so both ends of it see the same
  for (let i = 1; i < n; i++) { const a = u.x + (x - u.x) * i / n, b = u.y + (y - u.y) * i / n, e = 1e-6; if (wall(Math.round(a - e), Math.round(b - e)) && wall(Math.round(a + e), Math.round(b + e))) return false; } return true; }
const canShootAt = (g, u, x, y) => { if (u.back || u.foe >= 0 || u.dead) return false; const d = Math.max(Math.abs(x - u.x), Math.abs(y - u.y)); if (d > 2 && g.sky === 'fog' && g.turn <= FOG) return false; return d > (typeOf(u).has.lob && !real(g) ? 1 : 0) && d <= rangeTo(u, x, y) && inArc(u, x, y) && clear(g, u, x, y); };
// which side of the target is hit: 0 front, 1 side, 2 rear
function flank(t, x, y) { if (t.form === 'square') return 0; const [fx, fy] = FACE[t.f], a = (x - t.x) * fx + (y - t.y) * fy, b = Math.abs((x - t.x) * fy - (y - t.y) * fx); return a > 0 && a >= b ? 0 : a < 0 && -a > b ? 2 : 1; }
function shotDamage(g, u, t, hold) { const T = typeOf(u), F = FORMS[u.form], G = FORMS[t.form]; let d = (hold && hold !== 2 ? Math.min(1, F.shot) : F.shot) + (T.has.aim ? 1 : 0) + ((T.has.steady || taught(g, u, 'nizam') && plain(u.k) === 'otNiz') && !u.moved ? 1 : 0) + (T.has.canister ? dist(u, t) === 1 ? 2 : real(g) && dist(u, t) <= (T.range > 4 ? 3 : 2) ? 1 : 0 : 0) + sideOf(g, t, u.x, u.y) + (t.form === 'open' && t.coh < typeOf(t).coh ? 0 : G.take); if (!T.gun && screened(g, t)) d--; if (!T.gun && t.form === 'col' && typeOf(t).foot && taught(g, t, 'masses')) d--; if (T.gun && typeOf(t).gun && taught(g, t, 'line09')) d--; if (!T.gun && typeOf(t).foot && taught(g, t, 'raszyn') && wet(t.x, t.y)) d--; if (T.has.pikes) d--; if (T.gun && u.form === 'mass' && taught(g, u, 'batterie') && g.units.some(q => q !== u && !q.dead && q.side === u.side && q.form === 'mass' && dist(q, u) <= 1)) d++; if (T.gun && !t.moved && typeOf(t).foot && taught(g, t, 'crest')) d--; if (u.form === 'open' && t.form === 'line' && taught(g, t, 'thin')) d--; const c = Math.max(cover(g, t.x, t.y), dug(g, t) && !flank(t, u.x, u.y) ? 1 : 0), far = dist(u, t); d -= c; if (far > 3) d--; if (far > 1 && (!T.gun && g.smoke[u.y * W + u.x] || g.smoke[t.y * W + t.x])) d--; if (g.sky === 'rain' && (!T.gun || !T.has.lob && far > 1)) d--; if (real(g) && T.gun && far > 1 && typeOf(t).gun && t.form !== 'limb') d--; if (real(g) && u.hp * 2 <= T.hp) d--; return Math.max(c > 1 ? 0 : 1, d); }
// an enemy who steps in front of the target takes the shot
function inWay(g, u, t) { if (typeOf(u).has.lob) return null; const n = Math.max(Math.abs(t.x - u.x), Math.abs(t.y - u.y)); for (let i = 1; i < n; i++) { const a = u.x + (t.x - u.x) * i / n, b = u.y + (t.y - u.y) * i / n, l = [-1e-6, 1e-6].map(e => at(g, Math.round(a + e), Math.round(b + e))).filter(e => e && e.side !== u.side && canShootAt(g, u, e.x, e.y)); if (l.length) return l.sort((p, q) => p.coh + p.hp - q.coh - q.hp || p.id - q.id)[0]; } return null; }
// aiming ahead: an enemy who is not in range or in view yet, but could be by the time the order is carried out
const canAim = (g, u, t) => !u.dead && !u.back && u.foe < 0 && !t.dead && !t.back && t.foe < 0 && typeOf(u).range > 0 && !!FORMS[u.form].shot && !canShootAt(g, u, t.x, t.y) && dist(u, t) <= rangeTo(u, t.x, t.y) + 3 && (t.x - u.x) * FACE[u.f][0] + (t.y - u.y) * FACE[u.f][1] >= 0;
// ---------- charging ----------
function chargeTiles(u) { const t = typeOf(u), diag = u.form === 'ech' || u.form === 'open' && t.has.skirm; return diag ? 1 : 0; }
// a charge uses up movement: whoever has marched all the way has none left for it
const tilesLeft = u => speedOf(u) * most(typeOf(u)) - (u.went || 0);
function canCharge(g, u, t) { if (u.back || u.foe >= 0 || u.dead || t.dead || t.back || typeOf(u).gun || u.form === 'march' || u.form === 'square' && !(MAP.sq && MAP.sq[u.side] && !typeOf(t).horse) || u.bog || !room(g, u, t.x, t.y)) return false; const T = typeOf(u), [fx, fy] = FACE[u.f], dx = t.x - u.x, dy = t.y - u.y, a = dx * fx + dy * fy, b = Math.abs(dx * fy - dy * fx); if (!allows(T, land(t.x, t.y))) return false; if (a <= 0 || b > a) return false; const far = dist(u, t), corner = dx !== 0 && dy !== 0; if (u.moved && far > tilesLeft(u) || far === 1 && corner && pinched(g, u, u.x, u.y, t.x, t.y)) return false; if (far === 1) return !corner || !!chargeTiles(u); if (T.horse && far === 2 && (dx === 0 || dy === 0)) { const X = u.x + dx / 2, Y = u.y + dy / 2; return at(g, X, Y) === null && !'WSVDFKMTE'.includes(land(X, Y)); } return false; }
// an unshaken line that has kept its fire throws back horses that come from the front
const firm = (g, u, t) => real(g) && typeOf(u).horse && t.form === 'line' && !!t.hold && g.sky !== 'rain' && !t.run && t.coh === cohOf(t) && t.hp * 2 > typeOf(t).hp && !flank(t, u.x, u.y);
function chargeDamage(g, u, t) { const T = typeOf(u), V = typeOf(t); if (T.horse && t.form === 'square') return T.has.rams || g.sky === 'rain' && T.has.lance ? 1 : 0; if (firm(g, u, t)) return 0; const d = 1 + (real(g) && T.n === 'fr' && g.turn - (t.shook || -9) < 2 ? 1 : 0) + FORMS[u.form].push + (T.has.shock ? 2 : 0) + (T.has.rush && !u.used ? 2 : 0) - (u.tire >= TIRED ? 1 : 0) + (T.horse && (V.has.ranks || massed(g, t)) ? -1 : sideOf(g, t, u.x, u.y)) + (lanced(g, u, t) ? 1 : 0) + (taught(g, u, 'reserve') && g.turn > 5 && (T.key.startsWith('atGren') && T.key[6] !== 'z' || T.key.startsWith('atCuir')) ? 1 : 0) + (taught(g, u, 'somo') && T.cls === 'cav' && V.gun ? 2 : 0) + FORMS[t.form].hit - (V.has.melee ? 1 : 0) - Math.max(cover(g, t.x, t.y), dug(g, t) && !flank(t, u.x, u.y) ? 1 : 0) - (land(t.x, t.y) === 'H' && land(u.x, u.y) !== 'H' ? 1 : 0) + (taught(g, u, 'suvorov') && T.foot && u.coh > 0 || taught(g, u, 'gazi') && g.turn <= RUSH ? 1 : 0) + (T.horse && taught(g, u, 'swarm') && sideOf(g, t, u.x, u.y) ? 1 : 0); return Math.max(1, d); }
// two regiments that run into each other: a charge from the front for both
const clashDamage = (u, t) => Math.max(1, 1 - (u.tire >= TIRED ? 1 : 0) + FORMS[u.form].push + (typeOf(u).has.shock ? 2 : 0) + FORMS[t.form].hit - (typeOf(t).has.melee ? 1 : 0));
const meleeDamage = (g, u) => { const t = g.units[u.foe], b = behind(g, u); return Math.max(1, 1 + (typeOf(u).foot && (taught(g, u, 'butt') && g.sky === 'rain' || taught(g, u, 'knife') && 'VETW'.includes(land(u.x, u.y))) ? 1 : 0) + (typeOf(u).has.melee ? 1 : 0) + (b ? 1 : 0) + (typeOf(u).horse && (t.form === 'open' || typeOf(t).gun) ? 1 : 0) - (u.tire >= TIRED ? 1 : 0)); };

// ---------- moving ----------
// A diagonal step is longer. Light order pays 1 for the first and 2 for the next, everyone else pays 2, but one single step is always possible
const nimble = u => !!FORMS[u.form].diag || u.form === 'open' && !!typeOf(u).has.skirm;
const stepCost = (easy, odd, speed) => Math.min(easy && !odd ? 1 : 2, speed);
function pathCost(u, from, path) { let c = 0, odd = 0, [x, y] = from; path.forEach(([X, Y], i) => { if (X !== x && Y !== y) { c += stepCost(nimble(u), odd, i ? 9 : speedOf(u)); odd ^= 1; } else c++; x = X; y = Y; }); return c; }
// nobody squeezes past the corner of a cliff or a deep river, or between two enemies
const pinched = (g, u, x, y, X, Y) => 'DK'.includes(land(X, y)) || 'DK'.includes(land(x, Y)) || !!who(g, X, y, 1 - u.side) && !!who(g, x, Y, 1 - u.side);
// a regiment may turn any way it likes at the end of its march
const swing = (u, cost, f) => f;
function speedOf(u) { const t = typeOf(u), m = FORMS[u.form].move || (u.form === 'square' && MAP.sq && MAP.sq[u.side] || 0); const mud = MAP.sky === 'rain' ? 1 : 0; return t.horse ? Math.max(1, t.speed - mud - (u.tire >= TIRED ? 2 : 0)) : t.gun && m ? Math.max(1, t.speed - mud) : m + (u.fresh > 0 && (u.form === 'col' || u.form === 'march') ? 1 : 0); }
const near = (g, x, y, side) => { for (const [a, b] of ALL8) if (who(g, x + a, y + b, 1 - side)) return true; return false; };
const mayEnter = (g, u, x, y) => on(x, y) && allows(typeOf(u), land(x, y));
const stops = (u, x, y) => { const c = land(x, y); return c === 'M' || c === 'T' || (c === 'W' || c === 'S' || c === 'F') && !typeOf(u).has.rugged; };
const BOG = 2; // slow ground holds a regiment for the rest of this turn and all of the next one: no move, no charge, no new formation
const mayLeave = (g, u, f) => { const [a, b] = DIR[f], x = u.x + a, y = u.y + b; return a * FACE[u.f][0] + b * FACE[u.f][1] <= 0 && !typeOf(u).gun && mayEnter(g, u, x, y) && !who(g, x, y, 1 - u.side) && room(g, u, x, y); };
const mateOf = (g, u) => { const b = u.back || engaged(g, u) ? null : behind(g, u); return b && canMan(b) && !b.bog && speedOf(b) > 0 ? b : null; };
// every tile a regiment can reach with one order: Map tile -> path
// mate: the reserve that comes along on the same order. A pair goes as fast as the slower of the two and needs an empty tile
function reach(g, u, pair) { const mate = pair ? mateOf(g, u) : null, out = new Map(), n = mate ? Math.min(speedOf(u), speedOf(mate)) : speedOf(u); if (u.dead || !n) return out;
  if (engaged(g, u)) { DIR.forEach(([a, b], f) => { if (mayLeave(g, u, f)) out.set((u.y + b) * W + u.x + a, [[u.x + a, u.y + b]]); }); return out; } // out of a melee: one tile, never through the enemy
  if (u.bog) return out; const F = FORMS[u.form], easy = nimble(u) && (!mate || nimble(mate)), road = !!F.road && (!mate || !!FORMS[mate.form].road) && 'RB'.includes(land(u.x, u.y)), most = n + (road ? 1 : 0), wave = Array.from({ length: most + 1 }, () => []), seen = new Set(); wave[0].push([u.x, u.y, [], road, 0]);
  for (let c = 0; c <= most; c++) for (const [x, y, p, r, odd] of wave[c]) { const key = (y * W + x) * 4 + (r ? 2 : 0) + odd; if (seen.has(key)) continue; seen.add(key); const home = x === u.x && y === u.y; if (!home && !out.has(y * W + x)) out.set(y * W + x, p); if (p.length && (who(g, x, y, 1 - u.side) || stops(u, x, y) || mate && stops(mate, x, y))) continue;
    for (const [a, b] of ALL8) { const X = x + a, Y = y + b, slant = a !== 0 && b !== 0; if (!mayEnter(g, u, X, Y) || slant && pinched(g, u, x, y, X, Y) || mate && !(X === u.x && Y === u.y) && (!mayEnter(g, mate, X, Y) || who(g, X, Y, u.side)) || who(g, X, Y, 1 - u.side) && !who(g, X, Y, u.side) || !room(g, u, X, Y)) continue;
      const r2 = r && 'RB'.includes(land(X, Y)), d = c + (slant ? stepCost(easy, odd, p.length ? 9 : n) : 1); if (d <= (r2 ? most : n)) wave[d].push([X, Y, [...p, [X, Y]], r2, slant ? odd ^ 1 : odd]); } }
  return out;
}
// after anybody comes or goes: reserves step up, winners take the tile, and the two regiments in front fight each other
function fix(g, k) { const L = [g.front, g.back, g.att, g.att2]; if (L[0][k] < 0) { L[0][k] = L[1][k]; L[1][k] = -1; } if (L[2][k] < 0) { L[2][k] = L[3][k]; L[3][k] = -1; } if (L[0][k] < 0) { L[0][k] = L[2][k]; L[1][k] = L[3][k]; L[2][k] = L[3][k] = -1; } L.forEach((l, i) => { if (l[k] < 0) return; const u = g.units[l[k]]; u.back = i % 2 === 1; u.foe = i % 2 ? -1 : L[2 - i][k]; }); }
function lift(g, u) { const k = u.y * W + u.x; for (const l of [g.front, g.back, g.att, g.att2]) if (l[k] === u.id) l[k] = -1; u.foe = -1; u.back = false; fix(g, k); }
function drop(g, u, x, y) { const k = y * W + x, f = g.front[k]; u.x = x; u.y = y; const own = f < 0 || g.units[f].side === u.side; if (own) g[f < 0 ? 'front' : 'back'][k] = u.id; else { const a = g.att[k]; g[a < 0 ? 'att' : 'att2'][k] = u.id; if (a < 0) g.units[f].f = opposite(u.f); } fix(g, k); if (u.back) u.f = who(g, x, y, u.side).f; }
function trade(g, u) { const k = u.y * W + u.x, [p, q] = g.att[k] === u.id || g.att2[k] === u.id ? [g.att, g.att2] : [g.front, g.back], a = p[k], b = q[k]; p[k] = b; q[k] = a; g.units[b].f = g.units[a].f; fix(g, k); return [g.units[b], g.units[a]]; }
const toward = (u, x, y) => { const f = FACE.findIndex(([a, b]) => a === x - u.x && b === y - u.y); return f < 0 ? u.f : f; };
const free = (g, u, x, y) => !who(g, x, y, 1 - u.side) && room(g, u, x, y);

// can this order be given? (one maneuver and one fire order a turn; cumbersome: one or the other)
const most = (t, fire) => t.has[fire ? 'load' : 'quick'] ? 2 : 1; // orders a regiment can take in one turn
const canMan = u => !u.dead && !u.left && !u.run && u.mv < most(typeOf(u)) && !(typeOf(u).has.cumber && u.sh);
// an attack column can close up into a square even after it has marched
const lateForms = (g, u) => !u.dead && !u.left && !u.run && !u.back && u.foe < 0 && !u.bog && real(g) && u.form === 'col' && u.mv === most(typeOf(u)) ? formsOf(typeOf(u)).filter(f => f === 'square' || f === 'line' && taught(g, u, 'colonne')) : [];
const canFire = u => !u.dead && !u.left && !u.run && !u.back && u.sh < most(typeOf(u), 1) && !(typeOf(u).has.cumber && u.mv);
const costOf = (g, o) => { const u = g.units[o.us[0]], q = genOf(g, u.side); return free0(g, o) || g.staff && o.k !== 'lead' && o.us.every(i => g.units[i].sent === g.turn) ? 0 : o.k !== 'lead' && q && dist(q, u) > FAR && !taught(g, u, 'couriers') ? 2 : 1; };
const free0 = (g, o) => o.k === 'charge' && o.us.length === 1 && (u => typeOf(u).has.elan && !u.used && o.free)(g.units[o.us[0]]);
// neighbouring regiments that can share one order: same arm, same formation, joined up
function brigade(g, u, most = NATIONS[typeOf(u).n].brigade, ok = canMan) { const c = typeOf(u).cls, l = [u]; if (u.back) return l; for (let i = 0; i < l.length && l.length < most; i++) for (const [a, b] of ALL8) { const t = at(g, l[i].x + a, l[i].y + b); if (t && t.side === u.side && typeOf(t).cls === c && t.form === u.form && t.foe < 0 && !t.run && ok(t) && !l.includes(t) && l.length < most) l.push(t); } return l; }

// the way out for men who give ground: n steps, away from the enemy and towards their own side
function away(g, u, n) { const foes = g.units.filter(t => !t.dead && t.side !== u.side && t.x >= 0), home = y => u.side ? -y : y, val = (x, y) => { let d = 9; for (const t of foes) d = Math.min(d, Math.max(Math.abs(t.x - x), Math.abs(t.y - y))); return Math.min(d, 4) * 2 + home(y) * .9; }, p = [[u.x, u.y]]; let [x, y] = p[0]; for (let i = 0; i < n; i++) { let b = null, v = i || u.foe >= 0 ? val(x, y) - (i ? 0 : 9) : val(x, y); for (const [a, c] of ALL8) { const X = x + a, Y = y + c; if (!mayEnter(g, u, X, Y) || who(g, X, Y, 1 - u.side) || !room(g, u, X, Y) || a && c && pinched(g, u, x, y, X, Y)) continue; const w = val(X, Y) - (who(g, X, Y, u.side) ? .7 : 0) - (a && c ? .2 : 0); if (w > v + 1e-9) { v = w; b = [X, Y]; } } if (!b) break; p.push(b); [x, y] = b; } return p; }

// who is carried away after a success, and who rallies: the well drilled always, others if the general is near or a fresh regiment of horse stands ready behind them, the wild only if the general rides with them
// men who run find their feet again only behind somebody: far from the enemy, beside a regiment that stands, or near the general
const shelter = (g, u) => { const q = genOf(g, u.side); return !!q && dist(q, u) <= voiceOf(g, u.side) || !g.units.some(t => !t.dead && t.side !== u.side && t.x >= 0 && dist(t, u) <= 3) || g.units.some(t => t !== u && !t.dead && !t.run && t.side === u.side && t.x >= 0 && t.coh > 0 && dist(t, u) <= 1); };
// foot that charges foot in the open: before the bayonets cross one of the two has usually had enough. 1 they give way, -1 the charge stops short, 0 it comes to blows
const nerve = (g, u, t, d) => { if (!real(g) || d <= 0 || !typeOf(u).foot || !typeOf(t).foot || t.run || t.foe >= 0 || u.foe >= 0 || 'VEB'.includes(land(t.x, t.y))) return 0; const c = d < t.coh ? t.coh - d : typeOf(t).has.stubborn && !t.stood && d - t.coh < t.hp ? 2 : 0; return (c === 0 || u.coh - c >= NERVE) && away(g, t, 1).length > 1 ? 1 : c - u.coh >= NERVE ? -1 : 0; };
const rallies = (g, h) => { const q = genOf(g, h.side), T = typeOf(h).has; if (T.calm) return true; if (T.wild) return !!q && dist(q, h) === 0; return !!q && dist(q, h) <= voiceOf(g, h.side) || g.units.some(t => t !== h && !t.dead && !t.left && !t.run && !t.moved && t.foe < 0 && t.side === h.side && typeOf(t).horse && t.x >= 0 && dist(t, h) > 0 && dist(t, h) <= 3); };

// ---------- commanding like a general ----------
// g.staff: orders are wishes that last until they are changed: u.q = { k: 'go', x, y } take that ground and hold it, { k: 'hit', t } attack them, { k: 'aid', t } stand by them, nothing = hold where you are.
// The colonels do the rest in three steps a turn, each looking at the field as it is at that moment.
// u.want: the formation they were told to keep, u.face: the side they were told to face, u.save: fire held until the enemy is on the next tile. All three last until changed, beside the wish.
// A rider to a regiment far from the general needs the first third of the turn to get there (u.late: what they knew before). The plan of battle on turn 1 is known to all.
// how: 'fire' or 'charge' for an attack, 'march' for a place: an order given in so many words is carried out to the letter. Without it the colonel chooses the means himself.
const COURIERS = 12;
const wish = (g, u) => { const q = u.q; if (!q) return null; if (q.k === 'go') return q; const t = g.units[q.t]; return t && !t.dead && !t.left && t.x >= 0 && !(q.k === 'aid' && (t.run || t.done)) ? q : null; };
// the way for u until ok(x, y) holds, or as near to X, Y as it can get
function way(g, u, X, Y, ok) { const best = new Float32Array(W * H).fill(1e9), from = new Int16Array(W * H).fill(-1), k0 = u.y * W + u.x, open = [[0, k0]], foes = g.units.filter(t => !t.dead && t.side !== u.side && t.x >= 0 && !t.run); best[k0] = 0; let end = k0, near_ = Math.max(Math.abs(u.x - X), Math.abs(u.y - Y)) + .01;
  while (open.length) { let i = 0; for (let j = 1; j < open.length; j++) if (open[j][0] < open[i][0]) i = j; const [c, k] = open[i]; open[i] = open[open.length - 1]; open.pop(); if (c > best[k] + 1e-4) continue; const x = k % W, y = k / W | 0, free_ = k === k0 || room(g, u, x, y), d = Math.max(Math.abs(x - X), Math.abs(y - Y)) + .1 * (Math.abs(x - X) + Math.abs(y - Y)); if (free_ && ok(x, y)) { end = k; break; } if (free_ && d < near_) { near_ = d; end = k; }
    for (const [A, B] of ALL8) { const a = u.side ? -A : A, b = u.side ? -B : B, p = x + a, r = y + b; if (!on(p, r) || !mayEnter(g, u, p, r) || who(g, p, r, 1 - u.side) || a && b && pinched(g, u, x, y, p, r)) continue; let v = c + (a && b ? 1.45 : 1) + (stops(u, p, r) ? 2 : 0) + (who(g, p, r, u.side) ? 1.2 : 0); for (const t of foes) if (Math.max(Math.abs(t.x - p), Math.abs(t.y - r)) <= 1) v += .8; const q = r * W + p; if (v < best[q] - 1e-4) { best[q] = v; from[q] = k; open.push([v, q]); } } }
  const l = []; for (let k = end; k !== k0 && k >= 0; k = from[k]) l.push([k % W, k / W | 0]); return l.reverse(); }
const looks = (u, x, y) => { const dx = x - u.x, dy = y - u.y; return dx || dy ? (Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8 : u.f; };
// the direction from which he can really reach them, the nearest to straight at them first
const faces = (u, x, y) => { const f0 = looks(u, x, y), was = u.f; let b = f0; for (const d of [0, 1, 7, 2, 6]) { u.f = (f0 + d) % 8; if (inArc(u, x, y)) { b = u.f; break; } } u.f = was; return b; };
const sees = (g, u, x, y, t) => { const X = u.x, Y = u.y; u.x = x; u.y = y; const v = clear(g, u, t.x, t.y); u.x = X; u.y = Y; return v; };
// would he charge? Not into certain ruin, but some armies are quicker with the bayonet than others
const HEART = { fr: 1.25, gb: 1, ru: 2.2, ot: 2.2, at: .6, pr: .8 };
function dares(g, u, t) { if (!canCharge(g, u, t)) return 0; const d = chargeDamage(g, u, t); if (d <= 0) return 0; const T = typeOf(u), V = typeOf(t), n = nerve(g, u, t, d); if (n < 0) return 0; if (n > 0 || t.run || d >= t.coh + t.hp) return 3 + d; const b = behind(g, u), my = u.coh + u.hp + (b ? 3 : 0) + (T.has.melee ? 2 : 0), his = t.coh + t.hp - d + (behind(g, t) ? 3 : 0) + (V.has.melee ? 2 : 0) + cover(g, t.x, t.y) * 2; return V.gun || my * (HEART[T.n] || 1) + (u.used ? 0 : 1) + flank(t, u.x, u.y) * 1.5 >= his ? 1 + d + (V.gun ? 2 : 0) : 0; }
function colonel(g, u, c) {
  const T = typeOf(u), q = wish(g, u), one = o => ({ ...o, us: [u.id] }), foes = g.units.filter(t => !t.dead && t.side !== u.side && t.x >= 0 && !t.back); if (u.q && !q) u.q = null;
  // two on a tile: the fresh one steps to the front by itself
  if (!u.back) { const b = behind(g, u); if (b && !c.swap && !b.run && u.coh <= 1 && b.coh + b.hp > u.coh + u.hp + 2) { c.swap = 1; return one({ k: 'swap' }); } }
  if (u.foe >= 0 || u.bog && !FORMS[u.form].shot) return null; if (u.back && (!q || q.k === 'aid' && g.units[q.t].x === u.x && g.units[q.t].y === u.y)) return null;
  let near1 = null, nd = 99; for (const t of foes) { const d = dist(u, t) + (t.run ? 3 : 0); if (d < nd) { nd = d; near1 = t; } }
  let aim = q && q.k === 'hit' ? g.units[q.t] : null; if (aim && aim.back) aim = at(g, aim.x, aim.y) || aim; const forms = formsOf(T), form = (f, face) => f !== u.form || face != null && face !== u.f ? one({ k: 'form', form: f === u.form ? null : f, f: face == null ? u.f : face }) : null;
  // horse in reach: square, unless the line is steady enough to stand
  if (T.foot && !u.want && !u.back && !u.bog && forms.includes('square')) { const h = foes.filter(t => typeOf(t).horse && !t.run && t.foe < 0 && t.tire < TIRED && dist(t, u) <= 3), foot = foes.some(t => !typeOf(t).horse && !t.run && dist(t, u) <= (typeOf(t).gun ? 3 : 1)); if (h.length && !foot && !'VEF'.includes(land(u.x, u.y))) { const o = u.form !== 'square' && !h.every(t => firm(g, t, u) || dist(t, u) === 3 && u.form === 'line') ? form('square') : null; if (o) return o; if (u.form === 'square') return volley(); } }
  function volley() { if (c.vol || u.back || !FORMS[u.form].shot) return null; let b = null; for (const t of foes) if (t.foe < 0 && (!u.save || dist(u, t) <= 1) && canShootAt(g, u, t.x, t.y)) { const d = shotDamage(g, u, t), v = Math.min(d, t.coh + t.hp) + (t === aim ? 2.5 : 0) + (d >= t.coh && t.coh > 0 ? 1.2 : 0) + (typeOf(t).gun ? .6 : 0) - (t.run ? 1.5 : 0) - dist(u, t) * .05; if (d > 0 && (!b || v > b.v)) b = { v, t }; } if (!b) return null; c.vol = 1; return one({ k: 'fire', t: b.t.id, x: b.t.x, y: b.t.y }); }
  function storm(l, told) { if (c.hit || u.back) return null; let b = null; for (const t of l) { const v = told ? +(canCharge(g, u, t) && chargeDamage(g, u, t) > 0) : dares(g, u, t); if (v > 0 && (!b || v > b.v)) b = { v, t }; } if (!b) return null; c.hit = 1; return one({ k: 'charge', ts: [b.t.id], free: !!T.has.elan && !u.used && u.form === 'col' }); }
  const march = (l, last) => { if (!l.length || u.bog) return null; const fit = T.gun ? 'limb' : u.want && forms.includes(u.want) && FORMS[u.want].move ? u.want : T.horse ? 'cline' : nd > 2 || ['fr', 'ot'].includes(T.n) || !forms.includes('line') || typeOf(u).cls === 'light' ? (forms.includes('col') ? 'col' : u.form) : l.length > 2 ? 'col' : 'line'; const was = u.form, dress = forms.includes(fit) && was !== fit && (T.gun || u.want || l.length > 1 || was === 'square'); if (dress && T.gun) return form(fit); if (dress) u.form = fit; else if (!FORMS[was].move) { if (!forms.includes('col')) return null; u.form = 'col'; } const now = u.form; const m = mateOf(g, u), pace = Math.min(speedOf(u), m ? speedOf(m) : 9) / 2 + ('RB'.includes(land(u.x, u.y)) && FORMS[u.form].road ? .5 : 0); u.form = was; u.leg = Math.min(2, (u.leg || 0) + pace); const n = Math.min(l.length, Math.floor(u.leg + 1e-6)); c.go = 1; if (!n) return now !== was ? form(now) : { wait: 1 }; u.leg -= n; let p = [u.x, u.y]; const rel = []; for (const s of l.slice(0, n)) { rel.push([s[0] - p[0], s[1] - p[1]]); p = s; } const to = l[n] || last || null; return one({ k: 'move', rel, ...(now !== was ? { form: now } : {}), f: to ? looks({ x: p[0], y: p[1], f: u.f }, ...to) : null, ...(m ? { pair: 1 } : {}) }); };
  const stand = () => { u.leg = 0; const told = u.face != null, dig = told ? u.face : near1 && nd <= 5 ? looks(u, near1.x, near1.y) : u.f; if (!u.back && !u.bog && (u.want && u.want !== u.form && forms.includes(u.want) || told && u.f !== u.face)) return form(u.want && forms.includes(u.want) ? u.want : u.form === 'limb' ? 'mass' : u.form, dig); if (T.gun) { const o = u.form === 'limb' && !u.want ? form('mass', dig) : null; if (o) return o; const s = volley(); if (s) return s; return near1 && !told && nd <= T.range + 1 && !c.turn && !foes.some(t => canShootAt(g, u, t.x, t.y)) && dig !== u.f ? (c.turn = 1, form(u.form, dig)) : null; }
    if (T.foot) { const s = volley(); if (s && (u.want || u.form !== 'col')) return s; if (u.want) return null; if (s) c.vol = 0; const fit = T.cls === 'light' && forms.includes('open') ? 'open' : 'line'; if (forms.includes(fit) && u.form !== fit && !u.back) return form(fit, dig); if (near1 && !told && nd <= 3 && !c.turn && !inArc(u, near1.x, near1.y)) { c.turn = 1; return form(u.form, dig); } return null; }
    const s = MAP.hist && storm(foes.filter(t => dist(t, u) <= 2)); if (s) return s; return near1 && nd <= 4 && dig !== u.f && !c.turn ? (c.turn = 1, form(u.form, dig)) : null; };
  if (!q) return stand();
  if (q.k === 'hit' && q.how && !T.gun) { const d = dist(u, aim), near_ = (n, ok) => march(way(g, u, aim.x, aim.y, (x, y) => Math.max(Math.abs(x - aim.x), Math.abs(y - aim.y)) <= n && (!ok || ok(x, y))), [aim.x, aim.y]), face = faces(u, aim.x, aim.y), turn = () => face !== u.f ? form(u.form, face) : null;
    if (q.how === 'charge') { const straight = (x, y) => x === aim.x || y === aim.y; if (d > (T.horse ? 2 : 1)) return near_(T.horse ? 2 : 1, straight); return storm([aim], 1) || (d === 1 ? turn() || (u.form === 'square' ? form(T.horse ? 'cline' : 'line', face) : volley() || (u.x === aim.x || u.y === aim.y ? null : near_(1, straight))) : near_(1, straight) || turn()); }
    if (c.vol) return null; const n = Math.max(1, rangeTo(u, aim.x, aim.y)), best = u.want || (T.cls === 'light' && forms.includes('open') ? 'open' : 'line'); if (d <= n && !c.dep && !u.bog && u.form !== best && forms.includes(best) && clear(g, u, aim.x, aim.y)) { c.dep = 1; return form(best, face); } if (canShootAt(g, u, aim.x, aim.y)) return volley(); if (d <= n && clear(g, u, aim.x, aim.y)) { const o = turn(); if (o) return o; if (!FORMS[u.form].shot && !u.want && forms.includes('line')) return form('line', face); } return near_(n, (x, y) => (x !== u.x || y !== u.y) && sees(g, u, x, y, aim)) || volley(); }
  if (q.k === 'hit') { const d = dist(u, aim);
    if (T.gun) { const r = rangeTo(u, aim.x, aim.y); if (u.form !== 'limb' && canShootAt(g, u, aim.x, aim.y)) return volley(); if (d <= r && clear(g, u, aim.x, aim.y)) { const o = form(u.want && u.want !== 'limb' ? u.want : u.form === 'limb' ? 'mass' : u.form, faces(u, aim.x, aim.y)); if (o) return o; } if (u.form !== 'limb' && foes.some(t => canShootAt(g, u, t.x, t.y)) && d <= r + 1) return volley(); return march(way(g, u, aim.x, aim.y, (x, y) => Math.max(Math.abs(x - aim.x), Math.abs(y - aim.y)) <= Math.max(1, Math.min(T.range - 1, 3)) && (x !== u.x || y !== u.y) && sees(g, u, x, y, aim)), [aim.x, aim.y]); }
    if (T.foot) { if (canCharge(g, u, aim) && (c.vol || T.n === 'ru' && T.cls !== 'light' || u.form === 'col' || aim.run || typeOf(aim).gun || aim.coh <= 2)) { const s = storm([aim]); if (s) return s; } const s = u.form === 'col' && d === 1 && forms.includes('line') && !dares(g, u, aim) ? form('line', looks(u, aim.x, aim.y)) : volley(); if (s) return s; if (d <= T.range + (T.has.rifle ? 1 : 0)) { if (!inArc(u, aim.x, aim.y)) return form(u.form, faces(u, aim.x, aim.y)); return storm([aim]) || (d <= 1 ? null : march(way(g, u, aim.x, aim.y, (x, y) => Math.max(Math.abs(x - aim.x), Math.abs(y - aim.y)) <= 1), [aim.x, aim.y])); } }
    else { const s = storm(d <= 2 ? [aim] : foes.filter(t => t.run || typeOf(t).gun)); if (s) return s; if (d <= 2 && !inArc(u, aim.x, aim.y)) return form(u.form, faces(u, aim.x, aim.y)); if (d <= 2) return null; }
    const r = T.horse ? 2 : 1; return march(way(g, u, aim.x, aim.y, (x, y) => Math.max(Math.abs(x - aim.x), Math.abs(y - aim.y)) <= r), [aim.x, aim.y]); }
  if (q.k === 'aid') { const t = g.units[q.t], l = way(g, u, t.x, t.y, (x, y) => x === t.x && y === t.y); return l.length ? march(l) : stand(); }
  if (u.x === q.x && u.y === q.y) { u.q = null; return stand(); }
  // on the march: whoever stands in the way is dealt with, the rest is left alone
  const e = who(g, q.x, q.y, 1 - u.side), l = way(g, u, q.x, q.y, (x, y) => x === q.x && y === q.y); if (q.how) { if (l.length) return march(l); if (!e) u.q = null; else if (dist(u, e) <= rangeTo(u, e.x, e.y) && !inArc(u, e.x, e.y)) return form(u.form, looks(u, e.x, e.y)); return e ? volley() : stand(); } const hot = foes.filter(t => dist(t, u) === 1 && !t.run && !typeOf(t).horse && inArc(u, t.x, t.y)); if (!T.gun && (e && dist(u, e) <= 2 || hot.length)) { const s = storm(e ? [e, ...hot] : hot) || (T.foot && u.form === 'col' && forms.includes('line') ? form('line') : volley()); if (s) return s; if (hot.length || e) return null; }
  if (!l.length) { if (!e) u.q = null; return stand(); } return march(l); }
function staff(g, i, T) { const l = []; for (const u of g.units) { if (u.dead || u.left || u.run || u.x < 0) continue; const c = T[u.id] || (T[u.id] = {}); u.mv = u.sh = 0; let o; if (u.late && i === 0) { const now = { q: u.q, want: u.want, face: u.face, save: u.save }; Object.assign(u, u.late); o = colonel(g, u, c); Object.assign(u, now); } else o = i < 3 ? colonel(g, u, c) : null; u.late = null; if (!o || o.wait) continue; if (o.k !== 'move') u.leg = 0; if (o.k === 'move') c.gone = 1; l.push({ s: u.side, o }); }
  // last of all everybody fires who can and has not yet, also after a march
  if (i === 3) for (const u of g.units) { const c = T[u.id]; if (!c || c.vol || c.hit || u.dead || u.left || u.run || u.x < 0 || u.back || u.foe >= 0 || !FORMS[u.form].shot) continue; if (u.q && u.q.how === 'charge') continue; let b = null; for (const t of g.units) if (t.side !== u.side && !t.dead && t.x >= 0 && !t.back && t.foe < 0 && (!u.save || dist(u, t) <= 1) && canShootAt(g, u, t.x, t.y)) { const d = shotDamage(g, u, t), v = Math.min(d, t.coh + t.hp) + (u.q && u.q.t === t.id ? 3 : 0) - (t.run ? 1.5 : 0) - dist(u, t) * .05; if (d > 0 && (!b || v > b.v)) b = { v, t }; } if (b) { c.vol = 1; l.push({ s: u.side, o: { k: 'fire', us: [u.id], t: b.t.id, x: b.t.x, y: b.t.y } }); } }
  // whoever stands ready keeps his fire for those who come at him
  for (const u of g.units) if (!u.dead && !u.run && u.foe < 0 && !u.back && !typeOf(u).gun && FORMS[u.form].shot) u.hold = !(T[u.id] || {}).vol && !(T[u.id] || {}).go; return l; }

// ---------- one turn ----------
// plans: [orders of side 0, orders of side 1]. log collects what happened, for the picture; leave it out to only get the result.
// Orders: { k: 'move', us, path (of the first), f } { k: 'form', us, form, f } { k: 'swap', us } { k: 'fire', us, t, x, y } { k: 'charge', us, ts } { k: 'hold', us }
function resolve(g, plans, log) {
  const say = log ? e => log.push(e) : () => {}, say1 = (e, u) => { if (log) log.push({ e, u: u.id, x: u.x, y: u.y, f: u.f, form: u.form, hp: u.hp, coh: u.coh, back: u.back, eng: engaged(g, u) }); };
  for (const u of g.units) { u.mv = u.sh = u.went = u.hot = 0; u.moved = u.supp = u.shot = false; } for (const p of plans) for (const o of p) if (o.k === 'fire' || o.k === 'charge') for (const id of o.us) g.units[id].hold = false; // another fire order ends fire at will
  const kill = u => { u.dead = true; u.hp = 0; const k = u.y * W + u.x, won = u.foe >= 0 ? g.units[u.foe] : null; lift(g, u); say1('die', u); const f = at(g, u.x, u.y); if (f) say1('up', f);
    // fear runs through the regiments beside it, courage through the one that beat it
    if (!real(g)) return; for (const t of g.units) if (!t.dead && t.side === u.side && t.x >= 0 && dist(t, u) <= 1 && t.coh > 0) { t.coh = Math.max(0, t.coh - (deep(g, t) ? 1 : 2)); say({ e: 'panic', u: t.id, coh: t.coh }); } if (won && !won.dead && won.coh < typeOf(won).coh) { won.coh++; say1('rally', won); }
    if (g.gen[u.side] === u.id) { g.gen[u.side] = -1; say({ e: 'fall', u: u.id, side: u.side }); for (const t of g.units) if (!t.dead && t.side === u.side && t.coh > 0) { t.coh--; say({ e: 'panic', u: t.id, coh: t.coh, all: 1 }); } } };
  const hurt = (u, d) => { if (u.dead || d <= 0) return; u.spent = true; const c = Math.min(u.coh, d), T = typeOf(u); u.coh -= c; u.hp -= d - c; if (g.miss && u.run && d > c) g.miss = g.miss.map((v, s) => s === u.side ? v + T.men * Math.min(d - c, u.hp + d - c) / T.hp : v);
    // a regiment that has lost two thirds of its men is finished, but it leaves the field: only one that is ridden down or shut in dies to the last man
    if (real(g) && !T.gun && u.x >= 0 && u.coh === 0 && u.hp * 3 <= T.hp) { if (u.hp <= 0 && !(u.run && g.units.some(t => !t.dead && !t.run && t.side !== u.side && typeOf(t).horse && t.x >= 0 && dist(t, u) <= 1)) && !(u.foe >= 0 && 'VEB'.includes(land(u.x, u.y))) && away(g, u, 1).length > 1) u.hp = 1; if (u.hp > 0 && !u.done) { u.done = true; say1('done', u); if (g.gen[u.side] === u.id) { const q = g.units.filter(t => !t.dead && !t.done && !t.run && t.side === u.side && t.x >= 0).sort((a, b) => dist(a, u) - dist(b, u) || a.id - b.id)[0]; if (q) { g.gen[u.side] = q.id; say1('lead', q); } } } }
    if (u.coh === 0 && u.hp > 0 && !u.done && T.has.stubborn && !u.stood) { u.stood = true; u.coh = 2; say1('stand', u); } say({ e: 'hurt', u: u.id, d, hp: Math.max(0, u.hp), coh: u.coh }); if (u.hp <= 0) kill(u); };
  const shoot = (u, t, hold) => { const d = shotDamage(g, u, t, hold), gun = typeOf(u).gun; if (real(g)) u.shot = true; say({ e: 'shot', u: u.id, t: t.id, x: t.x, y: t.y, d, gun, hold }); return () => { if (gun) { t.supp = true; t.shook = g.turn; t.hold = false; const k = t.y * W + t.x; if ('VE'.includes(land(t.x, t.y))) { const h = townHp(g, t.x, t.y); if (h > 0) { g.town[k] = h - 1; say({ e: 'town', x: t.x, y: t.y, hp: h - 1 }); } } } const b = real(g) && gun && !typeOf(u).has.lob && dist(u, t) > 1 && g.sky !== 'rain' && !(land(t.x, t.y) === 'H' && land(u.x, u.y) !== 'H') ? behind(g, t) : null; hurt(t, d); if (b && !b.dead && b.coh > 0) hurt(b, 1); }; }; // round shot goes on into the men behind
  const watch = u => { for (const o of g.units) if (o.hold && !o.dead && o.side !== u.side && !u.dead && canShootAt(g, o, u.x, u.y)) { o.hold = false; shoot(o, u, true)(); } }; // regiments holding fire shoot at what comes into view
  let salt = 0; for (const u of g.units) salt = Math.imul(salt ^ (u.dead ? 0 : u.hp * 8 + u.coh + 1), 0x5bd1e995) + u.id | 0; // which side comes first where it cannot be at once: no pattern, but the same on both devices
  const coin = (x, y) => { let h = Math.imul(salt ^ g.turn * 73 ^ x * 19 ^ y * 151, 0x9E3779B1); h ^= h >>> 15; h = Math.imul(h, 0x85EBCA6B); return (h ^ h >>> 13) & 1; };
  const colonels = {}; if (g.staff) for (const p of plans) for (const o of p) order(g, o, e => say(e));
  const n = g.staff ? 4 : Math.max(plans[0].length, plans[1].length);
  for (let i = 0; i < n; i++) {
    say({ e: 'step', i }); const os = g.staff ? staff(g, i, colonels) : [0, 1].filter(s => plans[s][i]).map(s => ({ s, o: plans[s][i] }));
    // maneuvers first
    const movers = [];
    for (const { s, o } of os) {
      if (o.k === 'lead') { const u = g.units[o.us[0]]; if (!canLead(g, u)) { if (!u.dead) say1('stuck', u); continue; } const from = g.gen[s]; g.gen[s] = u.id; say({ e: 'lead', u: u.id, from }); }
      else if (o.k === 'move') { if (o.form && o.rel) { const u = g.units[o.us[0]]; u.form = o.form; say1('form', u); } const [dx0, dy0] = [g.units[o.us[0]].x, g.units[o.us[0]].y], rel = o.rel ? o.rel : o.from ? o.path.map(([x, y], j) => [x - (j ? o.path[j - 1][0] : o.from[0]), y - (j ? o.path[j - 1][1] : o.from[1])]) : []; const l = o.us.map(id => g.units[id]).filter(u => canMan(u)); const [vx, vy] = rel[0] || [0, 0]; l.sort((a, b) => (b.x * vx + b.y * vy) - (a.x * vx + a.y * vy)); for (const u of l) { u.mv++; if (engaged(g, u)) { const f = DIR.findIndex(([a, b]) => a === vx && b === vy); if (f < 0 || !mayLeave(g, u, f)) { say1('stuck', u); continue; } lift(g, u); drop(g, u, u.x + vx, u.y + vy); u.moved = true; u.went++; say1('retreat', u); if (u.coh === 0) hurt(u, 1); continue; } const mate = o.pair ? mateOf(g, u) : null; if (mate) mate.mv++; movers.push({ u, mate, rel, f: o.f, p: [[u.x, u.y]], i: 0, on: speedOf(u) > 0 && rel.length > 0 && !u.bog }); } }
      else if (o.k === 'form') for (const id of o.us) { const u = g.units[id]; if (!canMan(u) && !lateForms(g, u).includes(o.form) || u.foe >= 0 || u.bog && o.form) { if (!u.dead) say1('stuck', u); continue; } u.mv++; if (o.form && formsOf(typeOf(u)).includes(o.form)) u.form = o.form; if (o.f != null) u.f = o.f; u.hold = false; say1('form', u); const b = !u.back && behind(g, u); if (b && b.f !== u.f) { b.f = u.f; say1('form', b); } }
      else if (o.k === 'swap') { const u = g.units[o.us[0]]; if (u.dead || !canMan(u)) continue; if (!behind(g, u)) { say1('stuck', u); continue; } u.mv++; for (const q of trade(g, u)) say1('swap', q); } }
    for (let s = 0; s < 3 && movers.some(m => m.on); s++) {
      const go = movers.filter(m => m.on && m.i < m.rel.length && !m.u.dead); for (const m of go) m.to = [m.u.x + m.rel[m.i][0], m.u.y + m.rel[m.i][1]];
      const halt = u => { const m = movers.find(m => m.u === u); if (m) m.on = false; }, meet = (u, t) => { const a = clashDamage(u, t), b = clashDamage(t, u); say({ e: 'clash', u: u.id, t: t.id, x: u.x, y: u.y, f: t.f }); halt(u); halt(t); hurt(t, a); hurt(u, b); };
      // head on: they meet on the tile of one of them
      for (const a of go) for (const b of go) if (a.u.side < b.u.side && a.on && b.on && a.to[0] === b.u.x && a.to[1] === b.u.y && b.to[0] === a.u.x && b.to[1] === a.u.y) (coin(...a.to) ? a : b).on = false;
      const enter = m => { const u = m.u, [x, y] = m.to; if (!m.on || u.dead) return; if (engaged(g, u)) { m.on = false; return; } const foe = who(g, x, y, 1 - u.side), own = who(g, x, y, u.side); if (m.mate && (m.mate.dead || behind(g, u) !== m.mate)) m.mate = null; const b = m.mate, down = () => { if (b) lift(g, b); lift(g, u); drop(g, u, x, y); if (b) { drop(g, b, x, y); b.moved = true; m.pb = [...m.p, [x, y]]; } };
        if (!mayEnter(g, u, x, y) || !room(g, u, x, y) || b && (own || !mayEnter(g, b, x, y)) || x !== u.x && y !== u.y && pinched(g, u, u.x, u.y, x, y)) { m.on = false; m.stop = true; return; }
        if (foe) { if (typeOf(u).gun || !own && foe.form === 'square' && typeOf(u).horse) { m.on = false; m.stop = true; return; } u.f = toward(u, x, y); down(); u.moved = true; m.p.push([x, y]); m.on = false; if (!own) meet(u, foe); return; }
        const last = m.i === m.rel.length - 1 || stops(u, x, y) || b && stops(b, x, y); if (own && !last) { lift(g, u); const k = y * W + x; // passing through friends: only if the way beyond is open
          const nx = x + m.rel[m.i + 1][0], ny = y + m.rel[m.i + 1][1]; if (stops(u, x, y) || !mayEnter(g, u, nx, ny) || g.front[ny * W + nx] >= 0) { drop(g, u, x, y); m.p.push([x, y]); m.on = false; u.moved = true; return; } }
        down(); u.moved = true; if (stops(u, x, y)) u.bog = BOG; if (b && stops(b, x, y)) b.bog = BOG; m.p.push([x, y]); m.i++; if (last) m.on = false; if (!u.back && !g.staff) watch(u); if (u.dead) m.on = false; };
      // who makes room goes first, so nobody runs into somebody who is just leaving
      let wait = go.filter(m => m.on).sort((a, b) => (a.u.side - b.u.side) * (coin(i, s) ? 1 : -1) || a.u.id - b.u.id); while (wait.length) { const i = Math.max(0, wait.findIndex(m => !wait.some(o => o !== m && o.on && o.u.x === m.to[0] && o.u.y === m.to[1]))); enter(wait[i]); wait.splice(i, 1); }
    }
    for (const { u, mate, pb, f: want, p, stop } of movers) { const cost = pathCost(u, p[0], p.slice(1)), f = want == null ? null : swing(u, cost, want), b = pb && mate; u.went += cost; if (b) b.went += cost; if (b && !b.dead) { if (f != null && !engaged(g, b)) b.f = f; b.hold = false; say({ e: 'move', u: b.id, p: pb, f: b.f, back: b.back, eng: engaged(g, b) }); if (b.coh === 0) hurt(b, 1); } if (u.dead) { say({ e: 'move', u: u.id, p, f: u.f, dead: true }); continue; } if (f != null && !engaged(g, u)) u.f = f; u.hold = false; say({ e: 'move', u: u.id, p, f: u.f, back: u.back, eng: engaged(g, u), stop }); if (p.length > 1 && u.coh === 0) { hurt(u, 1); } }
    // then fire, both sides at once
    const hits = [], shocks = [];
    for (const { o } of os) { if (!['fire', 'charge', 'hold'].includes(o.k)) continue;
      o.us.forEach((id, j) => { const u = g.units[id]; if (u.dead) return; if (!canFire(u)) { say1('stuck', u); return; }
        if (o.k === 'hold') { u.sh++; if (u.foe < 0 && FORMS[u.form].shot) { u.hold = true; say1('hold', u); } return; }
        if (o.k === 'fire') { u.sh++; let t = g.units[o.t]; if (!t || t.dead || t.back || !canShootAt(g, u, t.x, t.y)) t = inWay(g, u, t && !t.dead ? t : o) || at(g, o.x, o.y); if (!t || t.side === u.side || t.foe >= 0 || !canShootAt(g, u, t.x, t.y)) { say1('stuck', u); return; } hits.push(shoot(u, t)); return; }
        const t = g.units[o.ts[j]]; u.sh++; if (!t || !canCharge(g, u, t)) { say1('stuck', u); return; } shocks.push([u, t]); }); }
    for (const h of hits) h();
    // a charge ends on the tile of the enemy. Whoever is charged himself cannot charge somebody else; two that charge each other both strike
    const blows = []; for (const [u, t] of shocks) { if (u.dead || t.dead || t.back) continue; const q = shocks.find(o => o[1] === u && o[0] !== t); if (q && !shocks.some(o => o[1] === u && o[0] === t)) { say1('stuck', u); continue; } const stood = firm(g, u, t), front = !flank(t, u.x, u.y) && !t.run && t.foe < 0; if (front && taught(g, t, 'wall') && typeOf(t).gun && !t.hold && t.form !== 'limb' && !t.sh) { t.sh++; say({ e: 'shot', u: t.id, t: u.id, x: u.x, y: u.y, d: 3, gun: true, hold: 2 }); hurt(u, 3); if (u.dead) continue; } if (front && taught(g, t, 'volley') && t.form === 'line' && typeOf(u).foot && !t.moved && (t.hold || !t.sh)) { t.hold = false; t.sh++; shoot(t, u, 2)(); if (u.dead) continue; if (u.coh === 0) { say1('stuck', u); continue; } } if (t.hold && canShootAt(g, t, u.x, u.y)) { t.hold = false; shoot(t, u, true)(); if (u.dead) continue; } blows.push([u, t, stood ? 0 : chargeDamage(g, u, t), stood ? 1 : 2]); }
    const back2 = ([u, t]) => blows.find(o => o[0] === t && o[1] === u); blows.sort((a, b) => { const q = back2(a) === b; return q ? b[2] - a[2] || (a[0].side - b[0].side) * (coin(a[0].x, a[0].y) ? 1 : -1) : 0; });
    for (const b of blows) { const [u, t, d] = b, two = back2(b); if (b.done || u.dead) continue; const ox = u.x, oy = u.y, f = toward(u, Math.sign(t.x - u.x) + u.x, Math.sign(t.y - u.y) + u.y); u.used = u.spent = true; u.moved = true; u.hot += typeOf(u).horse ? 2 : 1;
      if (dist(u, t) === 2 && at(g, u.x + FACE[f][0], u.y + FACE[f][1])) { say1('stuck', u); continue; }
      if (d === 0) { if (dist(u, t) === 2) { lift(g, u); drop(g, u, u.x + FACE[f][0], u.y + FACE[f][1]); } say({ e: 'charge', u: u.id, t: t.id, p: [[ox, oy], [u.x, u.y]], x: t.x, y: t.y, d }); hurt(u, b[3]); continue; }
      const n = two ? 0 : nerve(g, u, t, d); if (n) { const X = t.x, Y = t.y, b = behind(g, t), p = n > 0 ? away(g, t, 1) : null, near_ = dist(u, t) === 2 ? [ox + FACE[f][0], oy + FACE[f][1]] : [ox, oy], to = n > 0 && !b ? [X, Y] : near_; u.f = f; say({ e: 'charge', u: u.id, t: t.id, p: [[ox, oy], to], x: X, y: Y, d, nerve: n, f: t.f }); hurt(t, d); if (n < 0) hurt(u, 1); else if (!t.dead) { lift(g, t); drop(g, t, ...p[1]); say({ e: 'retreat', u: t.id, x: t.x, y: t.y, back: t.back, nerve: 1 }); if (b) say1('up', b); } if (u.dead) continue; const go = who(g, ...to, 1 - u.side) || !room(g, u, ...to) ? near_ : to; if (go[0] !== ox || go[1] !== oy) { lift(g, u); drop(g, u, ...go); } continue; }
      if (!room(g, u, t.x, t.y)) { say1('stuck', u); continue; } u.f = f; lift(g, u); drop(g, u, t.x, t.y); say({ e: 'charge', u: u.id, t: t.id, p: [[ox, oy], [u.x, u.y]], x: t.x, y: t.y, d, eng: engaged(g, u), back: u.back, f: t.f }); if (two) { two.done = true; t.used = true; } hurt(t, d); if (two) hurt(u, two[2]); }
  }
  if (g.staff) for (const u of g.units) { const c = colonels[u.id]; if (c && c.vol && !c.gone && !c.hit && !u.dead && !u.run && u.foe < 0 && FORMS[u.form].shot) u.hold = true; } // whoever does nothing else keeps up his fire
  // regiments still holding fire shoot at the nearest enemy in view
  say({ e: 'step', i: -1 }); const late = []; for (const u of g.units) if (u.hold && !u.dead) { let b = null; for (const t of g.units) if (!t.dead && !t.back && t.side !== u.side && t.foe < 0 && canShootAt(g, u, t.x, t.y) && (!b || dist(u, t) < dist(u, b))) b = t; if (b) { u.hold = false; late.push(shoot(u, b, true)); } } for (const h of late) h();
  // melee, all at once, every turn until one side is gone or steps back
  say({ e: 'step', i: -2 }); const mel = []; for (const u of g.units) if (!u.dead && u.foe >= 0) { const t = g.units[u.foe]; mel.push([u, t, meleeDamage(g, u)]); u.hot++; } for (const [u, t, d] of mel) say({ e: 'melee', u: u.id, t: t.id, d }); for (const [, t, d] of mel) hurt(t, d);
  // in the open nobody stands long at bayonet's length: whoever has less heart left is thrown back. Only houses, earthworks and bridges are fought over for hours
  if (real(g)) for (let k = 0; k < W * H; k++) { if (g.att[k] < 0 || g.front[k] < 0) continue; const a = g.units[g.front[k]], b = g.units[g.att[k]], x = k % W, y = k / W | 0; if (a.coh === 0 && b.coh === 0) { const w = a.hp >= b.hp ? a : b; w.coh = 1; say1('rally', w); continue; } if (!a.coh || !b.coh || a.coh === b.coh || 'VEB'.includes(land(x, y))) continue; const lose = a.coh < b.coh ? a : b, l = [lose, behind(g, lose)].filter(Boolean); for (const u of l) { const f = away(g, u, typeOf(u).gun ? 0 : typeOf(u).n === 'ot' && typeOf(u).horse ? 2 : 1); if (f.length < 2) { hurt(u, 1); continue; } lift(g, u); drop(g, u, ...f[f.length - 1]); if (!u.back) u.f = toward(u, x, y); say1('retreat', u); } if (!lose.dead && !(typeOf(lose).n === 'ot' && typeOf(lose).horse)) hurt(lose, 1); { const h = lose === a ? b : a; if (typeOf(h).horse && !h.dead && !lose.dead && !h.back && !rallies(g, h)) { h.tire = 3; h.hot = 0; say({ e: 'chase', u: h.id, p: [[x, y], [x, y]], x, y, f: h.f }); hurt(lose, typeOf(h).has.wild ? 2 : 1); } } }
  // breakable troops melt, everyone else rallies
  const idle = g.units.filter(t => !t.dead && !t.left && !t.run && !t.spent && !t.shot && !typeOf(t).gun && t.x >= 0); // fresh regiments: their neighbours take heart from them
  say({ e: 'step', i: -3 }); for (const u of g.units) { if (u.dead || u.left) continue; const T = typeOf(u), full = cohOf(u); if (u.done) { u.coh = 0; continue; } if (u.coh === 0 && T.has.breaks) { hurt(u, 1); if (u.dead) continue; } const was = u.coh; if (real(g) && u.run && !shelter(g, u)) continue; if (!engaged(g, u) && !near(g, u.x, u.y, u.side)) u.coh = Math.min(full, u.coh + (u.supp ? real(g) ? 0 : 1 : u.run ? (q => q && dist(q, u) <= voiceOf(g, u.side) ? 3 : 1)(genOf(g, u.side)) : real(g) ? T.has.disorg ? 1 : 2 : T.has.disorg ? Math.ceil(T.coh / 2) : T.coh)); { const q = genOf(g, u.side); if (q && u.coh === was && u.coh < full && dist(q, u) <= voiceOf(g, u.side) && !engaged(g, u)) u.coh++; if (real(g) && u.coh === was && u.coh > 0 && u.coh < full && !engaged(g, u) && idle.some(t => t !== u && t.side === u.side && dist(t, u) <= 1)) u.coh++; if (u.coh === was && u.coh < full && (taught(g, u, 'sergeants') || walls(g, u)) && !engaged(g, u)) u.coh++; if (u.run && was === 0 && u.coh > 0 && u.coh < full && taught(g, u, 'bluecher')) u.coh++; } if (u.coh !== was) say1('rally', u); }
  // men without heart do not die where they stand: they run, and take no orders until they have found it again
  if (real(g)) { if (g.flee >= 0) for (const u of g.units) if (u.side === g.flee && !u.dead && u.x >= 0) { if (u.y === (u.side ? 0 : H - 1) && u.foe < 0) { lift(g, u); say({ e: 'leave', u: u.id, x: u.x, y: u.y }); u.x = u.y = -1; u.left = u.back = true; u.run = u.hold = false; if (u.coh < 1) u.coh = 1; } else if (u.coh <= 1 || u.hp * 2 <= typeOf(u).hp) u.coh = 0; }
    const gone = [], after = []; for (const u of g.units) { if (u.dead || u.x < 0) continue; if (u.done && u.run && u.foe < 0 && u.y === (u.side ? 0 : H - 1)) { lift(g, u); say({ e: 'leave', u: u.id, x: u.x, y: u.y, done: 1 }); u.x = u.y = -1; u.left = u.back = true; u.run = false; u.coh = 1; continue; } if (u.coh > 0) { u.run = false; continue; } const first = !u.run, chased = u.foe >= 0 || near(g, u.x, u.y, u.side); if (first) u.scar = u.scar == null && typeOf(u).n === 'ot' && typeOf(u).horse ? 0 : Math.min(2, (u.scar || 0) + 1); u.run = true; u.hold = false; const by = u.foe >= 0 ? g.units[u.foe] : null; if (chased && (!MAP.hist || u.foe >= 0 && typeOf(g.units[u.foe]).horse || g.units.some(t => !t.dead && !t.run && t.side !== u.side && t.x >= 0 && typeOf(t).horse && dist(t, u) <= 1))) hurt(u, 1); if (u.dead) continue; if (first) gone.push(u); const p = away(g, u, typeOf(u).gun ? 0 : 2); if (p.length > 1) { if (by && typeOf(by).horse) after.push([by, u, p]); lift(g, u); drop(g, u, ...p[p.length - 1]); if (!u.back) u.f = u.side ? 0 : 4; } if (first || p.length > 1) say({ e: 'rout', u: u.id, p, f: u.f, x: u.x, y: u.y, back: u.back, eng: engaged(g, u), first }); }
    // horses that have broken somebody ride on after him until they are blown, unless the general is near enough to call them back
    for (const [h, u, p] of after) { if (h.dead || h.run || h.foe >= 0 || h.back) continue; const wild = typeOf(h).has.wild; if (rallies(g, h)) continue; const from = [h.x, h.y], [X, Y] = p[1]; if (p.length < 3 || g.front[Y * W + X] >= 0 || !mayEnter(g, h, X, Y)) continue; const b = behind(g, h); lift(g, h); drop(g, h, X, Y); if (b) say1('up', b); h.f = toward(h, ...p[2]); h.tire = 3; h.hot = 0; say({ e: 'chase', u: h.id, p: [from, [X, Y]], x: X, y: Y, f: h.f }); if (!u.dead) hurt(u, wild ? 2 : 1); }
    for (const u of gone) for (const t of g.units) if (!t.dead && !t.run && t.side === u.side && t.x >= 0 && dist(t, u) <= 1 && t.coh > 1 && !deep(g, t)) { t.coh--; say({ e: 'panic', u: t.id, coh: t.coh }); } }
  // who fought gets tired, who did not gets his breath back. The smoke of this turn hangs over the next
  g.smoke.fill(0); for (const u of g.units) { if (u.dead) continue; if (u.fresh) u.fresh--; u.tire = Math.max(u.hardy ? -1 : 0, Math.min(4, u.tire + (real(g) && u.hot || -1))); if (u.shot) { g.smoke[u.y * W + u.x] = 1; u.spent = true; } delete u.hot; delete u.shot; }
  goalsOf(g).forEach((q, i) => { const t = at(g, q.x, q.y); if (t && !typeOf(t).gun && t.foe < 0) { if (g.own[i] !== t.side) say({ e: 'take', i, side: t.side }); g.own[i] = t.side; } if (g.own[i] >= 0 && g.def == null) g.score[g.own[i]] += q.v; }); if (g.def != null) g.held = g.own[0] === 1 - g.def ? g.held + 1 : 0;
  const lost = [0, 1].map(s => lossOf(g, s)); g.turn++; const gone = lost.map((l, s) => l >= breakOf(g, s)); if (!g.end && real(g) && g.flee < 0 && gone[0] !== gone[1]) { g.flee = gone[0] ? 0 : 1; g.chase = CHASE + 1; say({ e: 'yield', side: g.flee }); }
  if (g.def != null && g.held >= KEEP) g.over = { win: 1 - g.def, why: 'post' }; else if (g.flee >= 0) { if (--g.chase <= 0 || !g.units.some(u => u.side === g.flee && !u.dead && u.x >= 0)) g.over = { win: 1 - g.flee, why: 'break' }; } else if (gone[0] || gone[1]) g.over = { win: gone[0] && gone[1] ? lost[0] < lost[1] ? 0 : lost[1] < lost[0] ? 1 : -1 : gone[0] ? 1 : 0, why: 'break' }; else if (!g.end && Math.max(...g.score) >= goalOf() || g.turn > lastTurn(g)) g.over = g.def != null ? { win: g.own[0] === g.def ? g.def : 1 - g.def, why: 'time' } : { win: g.score[0] > g.score[1] ? 0 : g.score[1] > g.score[0] ? 1 : lost[0] < lost[1] ? 0 : lost[1] < lost[0] ? 1 : -1, why: g.turn > lastTurn(g) ? 'time' : 'ground' };
  for (const u of g.units) { u.dig = u.moved || u.foe >= 0 || u.run || ['march', 'limb', 'col'].includes(u.form) ? 0 : (u.dig || 0) + 1; u.mv = u.sh = u.went = 0; u.moved = false; if (u.bog) u.bog--; if (u.foe >= 0 || u.back || !FORMS[u.form].shot) u.hold = false; }
  return g;
}
function lossOf(g, s) { let v = 0; for (const u of g.units) if (u.side === s) { const t = typeOf(u); v += u.done ? t.cost : t.cost * (1 - Math.max(0, u.hp) / t.hp * (u.run ? .5 : 1)); } return v / (g.worth[s] || 1); }
// what the board looks like once your own orders are carried out and the enemy stands still: used while planning
const order = (g, o, say) => { if (o.k === 'lead') { const u = g.units[o.us[0]]; if (canLead(g, u)) { const from = g.gen[u.side]; g.gen[u.side] = u.id; if (say) say({ e: 'lead', u: u.id, from }); } return g; } o.us.forEach((id, j) => { const u = g.units[id]; if (u.dead || u.left) return; if (u.sent !== g.turn) { u.sent = g.turn; const c = genOf(g, u.side); u.late = g.turn > 1 && c && dist(c, u) > FAR && !taught(g, u, 'couriers') ? { q: u.q, want: u.want, face: u.face, save: u.save } : null; } if (o.k === 'set') { if ('form' in o) u.want = o.form === 'own' || !formsOf(typeOf(u)).includes(o.form) ? null : o.form; if ('f' in o) u.face = o.f; if ('save' in o) u.save = o.save; return; } u.leg = 0; if (o.k === 'go') u.face = o.f == null ? null : o.f; if (o.k === 'hit') { u.face = null; if (o.how === 'fire') u.save = false; } u.q = o.k === 'go' ? { k: 'go', x: o.at[j][0], y: o.at[j][1], ...(o.how ? { how: 'march' } : {}) } : o.k === 'hit' || o.k === 'aid' ? { k: o.k, t: o.t, ...(o.k === 'hit' && o.how ? { how: o.how } : {}) } : null; }); return g; };
function ahead(g, o) { for (const id of o.us) { const u = g.units[id]; if (u.dead) return; } if (g.staff) return order(g, o);
  if (o.k === 'move') { const [bx, by] = o.from; const rel = o.path.map(([x, y]) => [x - bx, y - by]), l = o.us.map(id => g.units[id]), [vx, vy] = rel[0]; l.sort((a, b) => (b.x * vx + b.y * vy) - (a.x * vx + a.y * vy)); for (const u of l) { const m = o.pair ? mateOf(g, u) : null; u.mv++; if (m) m.mv++; let to = null, X = u.x, Y = u.y, px = X, py = Y, n = 0; const out = engaged(g, u); for (const [a, b] of rel) { const x = X + a, y = Y + b; if (x !== px && y !== py && pinched(g, u, px, py, x, y)) break; const foe = who(g, x, y, 1 - u.side); if (!mayEnter(g, u, x, y) || foe && !who(g, x, y, u.side) || m && (!mayEnter(g, m, x, y) || who(g, x, y, u.side))) break; n++; px = x; py = y; if (room(g, u, x, y)) to = [x, y, n]; if (foe || stops(u, x, y) || m && stops(m, x, y)) break; } if (to) { if (m) lift(g, m); lift(g, u); drop(g, u, to[0], to[1]); if (m) drop(g, m, to[0], to[1]); u.moved = true; if (!out && stops(u, to[0], to[1])) u.bog = BOG; if (m && stops(m, to[0], to[1])) m.bog = BOG; } const cost = to ? pathCost(u, [X, Y], rel.slice(0, to[2]).map(([a, b]) => [X + a, Y + b])) : 0; u.went += cost; if (m) m.went += cost; u.hold = false; if (!engaged(g, u) && o.f != null) { u.f = swing(u, cost, o.f); const b = !u.back && behind(g, u); if (b) b.f = u.f; } } }
  else if (o.k === 'form') for (const id of o.us) { const u = g.units[id]; u.mv++; u.hold = false; if (o.form) u.form = o.form; if (o.f != null) u.f = o.f; const b = !u.back && behind(g, u); if (b) b.f = u.f; }
  else if (o.k === 'swap') { const u = g.units[o.us[0]], b = behind(g, u); u.mv++; if (b) trade(g, u); }
  else if (o.k === 'lead') g.gen[g.units[o.us[0]].side] = o.us[0];
  else for (const id of o.us) { g.units[id].sh++; g.units[id].hold = o.k === 'hold'; }
  return g; }
const RULES = { ENDS, KEEP, LESS, purse, goalsOf, inZone, ending, lastTurn, order, wish, way, colonel, staff, COURIERS, NERVE, nerve, shelter, rallies, YIELD, CHASE, cohOf, FACTS, UPS, plain, upsOf, TIRED, VOICE, RIDE, FAR, SKY, FOG, SKILLS, POINTS, skillsOf, spentOn, trained, taught, breakOf, voiceOf, sideOf, real, seat, genOf, capOf, canLead, free0, DIR, FACE, opposite, ALL8, CAP, get GOAL() { return goalOf(); }, get LAST() { return lastOf(); }, BREAK, NATIONS, TRAITS, TYPES, FORMS, LAND, MAP, MAPS, OWN, use, allows, get W() { return W; }, get H() { return H; }, sized, MOST, newGame, place, typeOf, clone, at, behind, land, townHp, cover, dist, rangeTo, inArc, canShootAt, clear, flank, shotDamage, canCharge, chargeDamage, meleeDamage, speedOf, reach, near, engaged, who, room, clashDamage, fix, lift, drop, trade, mateOf, canAim, swing, pathCost, pinched, tilesLeft, nimble, free, mayEnter, stops, most, canMan, canFire, lateForms, screened, dug, firm, away, costOf, brigade, formsOf, firstForm, resolve, lossOf, ahead, on };
if (typeof module !== 'undefined') module.exports = RULES;
