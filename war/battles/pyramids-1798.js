// The Pyramids (Embabeh), 21 July 1798, from 14:20, as the Mamluks mount. By hand: chain of command, grades, weather, plans, history. Generated below: the record and the ground.
// Evidence: docs/research/battles/pyramids-1798.md (La Jonquiere, Berthier, Savary, Bertrand, Langlois) and .json; blind/16. The clock is doubtful by two hours: the early one is used.
// Ground: flat, from the record's features, no height data; the centre of our map is 3200, 3000 of the record. Egyptian strengths are estimates of the record, not returns.
(() => {
const SPEC = () => ({
  name: 'The Pyramids', year: 1798, day: 202, start: '14:20', end: '18:30', sun: ['05:05', '18:54'],     // json
  weather: [{ t: '12:00', cloud: 0, haze: 0.25, wet: 0, wind: [0, -4] }, { t: '18:00', cloud: 0, haze: 0.2, wet: 0, wind: [0, -2] }],      // json: very hot, strong north wind with dust, dropping towards evening; numbers estimates
  about: 'Bonaparte has to get to Cairo. Before him Murad\'s horsemen, the best riders in the world, and a fortified village with its back to the Nile.',
  ground: GROUND, detail: 'battalion',
  villages: { 'Embabeh, south hamlet': 'embabeh-south', 'Embabeh, middle hamlet': 'embabeh', 'Embabeh, north hamlet': 'embabeh-north', Bechtil: 'bechtil' },
  places: [['works', 'the works of Embabeh', 950, -150, 420], ['camp', 'the camp of the beys', 300, -1100, 400], ['desaix-post', 'the squares by Bechtil', -950, 1050, 250], ['giza-road', 'the road to Giza', 700, -1700, 250]],
  record: RECORD,
  sides: [{
    id: 'A', name: 'The Army of the Orient', nation: 'fr', facing: 270,
    base: { x: -500, y: 4300 },                                                        // the road from the Delta
    roads: [[[1500, 3300], [1600, 4400]]],
    aim: { text: 'Stand in squares against the horse, take the village with its guns, and drive Murad from his road to Upper Egypt.', places: ['works', 'camp'], keep: ['desaix-post'] },
    commanders: [
      ['bonaparte', 'army', null, 'General Bonaparte', '', { profile: 'napoleon-young', at: [-60, 1680] }],
      ['desaix', 'division', 'bonaparte', 'General Desaix', 'F-61 F-88 F-21L F-A4'],
      ['reynier', 'division', 'bonaparte', 'General Reynier', 'F-9 F-85 F-A3'],
      ['dugua', 'division', 'bonaparte', 'General Dugua', 'F-2L F-25 F-75 F-A1 F-CAV'],
      ['vial', 'division', 'bonaparte', 'General Vial', 'F-22L F-13 F-A5'],
      ['bon', 'division', 'bonaparte', 'General Bon', 'F-32 F-18 F-4L F-A2']],
    units: {
      absent: [['dismounted troopers, number not known', 'F-DIS']],
      merge: [['F-61', 'F-S4'], ['F-9', 'F-S3'], ['F-25', 'F-S1'], ['F-13', 'F-S5'], ['F-32', 'F-S2']],       // sappers stood inside the squares
      // 42 guns in all, 6 of them Bon's (json); the other 36 shared equally, estimate
      set: { 'F-A4': { guns: 9, pounder: 8 }, 'F-A3': { guns: 9, pounder: 8 }, 'F-A1': { guns: 9, pounder: 8 }, 'F-A5': { guns: 9, pounder: 8 }, 'F-A2': { pounder: 5 } },
      grade: [['veteran', '*', 'json: veteran; the men of Italy and the Rhine'], ['trained', 'F-CAV', 'good riders on worn-out horses']],
      fatigue: [[0.3, '*', 'json: tired and hungry, a night and a morning of marching in the heat'], [0.5, 'F-CAV', 'horses worn out by the sea voyage']] },
    plans: { historical: { name: 'As Bonaparte did it', text: 'The right cuts the road to Upper Egypt and stands in squares; when the horse is spent, the left storms the village.', orders: [
      { to: 'desaix', task: { do: 'hold', x: -1050, y: 1000, facing: 290 }, why: 'halted by Bechtil, across the road to Upper Egypt' },
      { to: 'reynier', task: { do: 'hold', x: -800, y: 1080, facing: 290 } },
      { to: 'dugua', task: { do: 'hold', x: -100, y: 1500, facing: 290 }, why: 'the centre, with the general in its square' },
      { to: 'dugua', when: { kind: 'at', t: '15:00' }, task: { do: 'go', x: 150, y: 500, facing: 280 }, why: 'forward between the two fights; place estimate' },
      { to: 'vial', when: { kind: 'at', t: '14:50' }, task: { do: 'attack', x: 700, y: -500, effort: 0.7 }, why: 'pass between the horse and the camp' },
      { to: 'bon', when: { kind: 'at', t: '15:00' }, task: { do: 'attack', place: 'works', effort: 0.9 }, why: 'storm the works' },
      { to: 'vial', when: { kind: 'falls', place: 'works' }, task: { do: 'hold', place: 'giza-road', facing: 270 }, why: 'shuts the narrow way by the river' },
      { to: 'desaix', when: { kind: 'falls', place: 'works' }, task: { do: 'attack', place: 'camp' }, why: 'on towards Giza' }, { to: 'reynier', when: { kind: 'falls', place: 'works' }, task: { do: 'support', who: 'desaix' } }] } },
  }, {
    id: 'B', name: 'Mamluks and Ottoman Egypt', nation: 'tr', facing: 90,
    base: { x: 100, y: -4300 },                                                        // Giza and Upper Egypt
    roads: [[[700, -1700], [350, -4300]]],
    aim: { text: 'Ride these foot soldiers down in the open. The village and its guns hold the river side.', places: ['desaix-post'], keep: ['works'] },
    commanders: [
      ['murad', 'army', null, 'Murad Bey', '', { profile: 'murad', at: [100, -650] }],
      ['ayyub', 'division', 'murad', 'Ayyub Bey and the charging body', 'E-MUR'],       // Langlois and Jabarti name him among the dead of the charge; command of the body estimate
      ['embabeh-horse', 'brigade', 'murad', 'The beys by Embabeh', 'E-EMB'],
      ['garrison', 'division', 'murad', 'The garrison of Embabeh', 'E-INF E-AUX E-ART']],
    units: {
      absent: [['servants on foot, not a fighting body', 'E-SRV'], ['Bedouin watched and did not fight, strength not known', 'E-ARB'], ['boats on the Nile, strength not known: not played', 'E-FLT'], ['across the Nile with Ibrahim, never engaged', 'E-IBR']],
      set: {
        'E-MUR': { x: 100, y: -500, list: 'cuirassier', type: 'hussar', name: 'Mamluks of the western bank' }, 'E-EMB': { x: 650, y: -900, list: 'cuirassier', type: 'hussar', name: 'Mamluks by Embabeh' },
        // 40 guns of all sizes on ship carriages, half of them poor small pieces (json): a mean of 8 pounds and few rounds, estimate
        'E-ART': { pounder: 8, rounds: 40, howitzers: 6, form: 'battery', parts: [{ name: 'Guns of the north front', share: 1, x: 1120, y: 300 }, { name: 'Guns of the north-west front', share: 1, x: 900, y: 120 }, { name: 'Guns of the west front', share: 1, x: 720, y: -230 }, { name: 'Guns of the south-west', share: 1, x: 760, y: -560 }] } },
      grade: [['veteran', 'E-MUR E-EMB', 'json: superb horsemen, but without drill in a formed shock; the grade is their nerve'], ['young', 'E-INF', 'json: poor; would fight only behind works'], ['raw', 'E-AUX', 'json: untrained, badly armed'], ['raw', 'E-ART', 'json: no second loading against the rush']],
      fatigue: [[0.05, '*', 'rested in camp']] },
    plans: { historical: { name: 'As Murad did it', text: 'The horse feints at the centre and falls on the French right, still in march; the garrison sits behind its trench.', orders: [
      { to: 'garrison', task: { do: 'hold', place: 'works', facing: 110 }, why: 'the guns cannot be moved' },
      { to: 'ayyub', when: { kind: 'at', t: '14:30' }, task: { do: 'attack', x: -950, y: 1050, effort: 1 }, why: 'before they are formed' },
      { to: 'embabeh-horse', task: { do: 'hold', x: 650, y: -900, facing: 110 } },
      { to: 'embabeh-horse', when: { kind: 'enemy', x: 950, y: 300, r: 500 }, task: { do: 'attack', x: 1150, y: 600, effort: 0.8 }, why: '300-400 of them charged Rampon\'s column from behind' }] } },
  }],
  history: {
    winner: 'A', source: 'pyramids-1798.md', text: 'The horse poured round the squares, was shot to pieces and rode off. The village fell in less than an hour; half its garrison went into the Nile.',
    ends: ['15:45', '18:30'], turning: 'Bon\'s division enters the works, about 15:15',
    losses: { A: { killedWounded: [100, 400], prisoners: null, guns: [0, 0], source: 'json checks' }, B: { killedWounded: [700, 5000], prisoners: null, guns: [37, 50], source: 'json checks: 1,000-3,000 likely, drowned included' } },
    moments: [
      { what: 'the works of Embabeh fall', kind: 'takes', place: 'works', side: 'A', between: ['15:00', '16:45'], source: 'json checks: 30-120 minutes after the charge' },
      { what: 'the squares by Bechtil stand', kind: 'keeps', place: 'desaix-post', side: 'A', till: '18:30', source: 'json checks' },
      { what: 'Desaix, killed and wounded', kind: 'loses', who: 'desaix', share: [0, 0.03], source: 'estimate from the army\'s 120-300' }] },
});
WAR.scene('pyramids-1798', SPEC);

// ===== generated from the research file and open elevation tiles: do not edit by hand =====
const RECORD = { file: 'docs/research/battles/pyramids-1798.json', origin: [3200, 3000], sides: [
  { name: "French Army of the Orient", men: 18964, guns: 42, losses: {"killedWounded":[120,300],"prisoners":[null,null],"guns":[0,0]}, units: `
F-61|61st demi-brigade de ligne|4th Div Desaix|line|3|1690||-1050|950|292.5
F-88|88th demi-brigade de ligne|4th Div Desaix|line|3|1164||-1050|1100|112.5
F-21L|21st demi-brigade legere|4th Div Desaix|light|3|1629||-1050|1025|0
F-A4|Artillery, 11th coy 1st Foot and 5th coy 1st Horse|4th Div Desaix|footGun||80||-1050|1025|
F-S4|Sapper detachment|4th Div Desaix|line||49||-1184|1350|
F-9|9th demi-brigade de ligne|3rd Div Reynier|line|3|1430||-810|1020|
F-85|85th demi-brigade de ligne|3rd Div Reynier|line|3|1488||-810|1160|
F-A3|Artillery, dets 4th Foot and 4th Horse|3rd Div Reynier|footGun||62||-810|1090|
F-S3|Sappers, 4 coys 5th Bn|3rd Div Reynier|line||249||-810|1090|
F-2L|2nd demi-brigade legere|1st Div (Kleber) Dugua|light|3|1194||-100|1450|270
F-25|25th demi-brigade de ligne|1st Div (Kleber) Dugua|line|3|1296||-100|1520|
F-75|75th demi-brigade de ligne|1st Div (Kleber) Dugua|line|3|1692||-100|1590|
F-A1|Artillery and howitzer|1st Div (Kleber) Dugua|footGun||51||-100|1520|
F-S1|Sappers|1st Div (Kleber) Dugua|line||41||-100|1520|
F-22L|22nd demi-brigade legere|5th Div (Menou) Vial|light|3|1123||650|1650|315
F-13|13th demi-brigade de ligne|5th Div (Menou) Vial|line|3|1580||650|1750|315
F-A5|3rd coy 4th Horse Artillery|5th Div (Menou) Vial|horseGun||73||650|1700|
F-S5|Sappers, 5th coy 6th Bn|5th Div (Menou) Vial|line||49||650|1700|
F-32|32nd demi-brigade de ligne|2nd Div Bon|line|3|1450||1500|1930|270
F-18|18th demi-brigade de ligne|2nd Div Bon|line|3|1271||1500|2070|90
F-4L|4th demi-brigade legere|2nd Div Bon|light|3|973||1500|2000|0
F-A2|Artillery, 6th coy 4th Foot and det 8th Horse|2nd Div Bon|footGun||86|6|1500|2000|
F-S2|Sappers, 5th Bn|2nd Div Bon|line||44||1500|2000|
F-CAV|Mounted cavalry of the army, shared among the squares|Cavalry|lightCav||200||-100|1520|
F-DIS|Dismounted troopers with the divisions|Cavalry|line||||-1184|1396|` },
  { name: "Mamluk beys and Ottoman Egypt", men: 28750, guns: 40, losses: {"killedWounded":[700,10000],"prisoners":[null,null],"guns":[37,50]}, units: `
E-MUR|Mamluks of the western bank, charging body, in three columns|Murad Bey|heavyCav||4250||100|-500|135
E-EMB|Mamluks left by Embabeh|Murad Bey|heavyCav||2000||800|-850|90
E-INF|Regular infantry, janissaries and Albanians|Embabeh garrison|militia||4000||950|-100|90
E-AUX|Fellahin and Cairo auxiliaries in the lines|Embabeh garrison|militia||6000||1050|-300|90
E-SRV|Armed servants on foot (sais)|Murad Bey|militia||11000||300|-1100|135
E-ART|Guns in the entrenchments|Embabeh garrison|heavyGun|||40|850|150|90
E-ARB|Bedouin horse|Murad Bey|irregularCav||||-2600|-500|90
E-FLT|Nile flotilla: two brigs in action, one frigate, many boats|River|heavyGun||||1800|-300|180
E-IBR|Ibrahim Bey's Mamluks|East bank|heavyCav||1500||2750|-700|180` },
] };
const GROUND = {
  size: 9000, level: 20,
  villages: [
    {"name":"Embabeh, south hamlet","x":950,"y":-600,"r":150,"houses":25},
    {"name":"Embabeh, middle hamlet","x":1220,"y":-240,"r":160,"houses":28},
    {"name":"Embabeh, north hamlet","x":1500,"y":120,"r":150,"houses":25},
    {"name":"Bechtil","x":-1184,"y":1396,"r":210,"houses":49},
    {"name":"Warraq","x":470,"y":2590,"r":150,"houses":25},
    {"name":"North village","x":730,"y":3050,"r":170,"houses":32},
    {"name":"River village","x":1590,"y":3280,"r":170,"houses":32},
    {"name":"Village north of Bechtil","x":-1050,"y":2585,"r":175,"houses":34},
    {"name":"South village","x":-590,"y":-1678,"r":150,"houses":25}],
  woods: [
    {"name":"Palm grove near Bechtil","density":0.25,"poly":[[-1650,1600],[-1150,1600],[-1150,1900],[-1650,1900]]}],
  water: [
    {"kind":"river","name":"Nile","width":0,"ford":false,"poly":[[400,-4450],[600,-3000],[730,-1680],[900,-1080],[1130,-750],[1960,170],[2390,570],[2450,1500],[2250,2690],[1920,3350],[1700,4450],[3400,4450],[3800,1800],[3700,500],[2800,-700],[2300,-2000],[2100,-4450]]},
    {"kind":"stream","name":"Canal Bechtil to Embabeh","width":6,"dry":true,"pts":[[-690,1100],[100,350],[750,-250]]},
    {"kind":"stream","name":"Canal Warraq to Embabeh","width":6,"dry":true,"pts":[[900,2750],[1400,1500],[1850,350]]},
    {"kind":"stream","name":"Canal south of Embabeh","width":6,"dry":true,"pts":[[-70,-1000],[450,-750],[850,-920]]},
    {"kind":"stream","name":"Ditch before Desaix","width":3,"dry":true,"pts":[[-1220,920],[-830,930]]}],
  roads: [
    {"kind":"track","width":5,"name":"Bechtil causeway","pts":[[-2800,4100],[-1120,1690],[-1200,1150],[-2600,-600],[-3200,-1300]]},
    {"kind":"track","width":5,"name":"River road to Giza","pts":[[950,-1000],[700,-1700],[500,-3000],[300,-4400]]}],
  works: [
    {"kind":"work","name":"Trench of Embabeh, north","height":1,"pts":[[1800,300],[1450,480],[1100,380]]},
    {"kind":"work","name":"Trench of Embabeh, north-west","height":1,"pts":[[1030,320],[780,80],[620,-200]]},
    {"kind":"work","name":"Trench of Embabeh, west","height":1,"pts":[[600,-280],[590,-550],[700,-770]]}],
};
// ===== end generated =====
})();
