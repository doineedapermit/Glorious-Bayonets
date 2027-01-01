// Kagul, 21 July (1 August new style) 1770, from 05:00, when the five Russian squares stood south of Trajan's Wall. By hand: chain of command, grades, ground, plans, history. Generated below: the record.
// Evidence: docs/research/battles/kagul-1770.md (D = Rumyantsev's papers, P = Petrov, B = Bogdanovich, E = Efe) and .json. Places are those of Petrov's plan, whose "north" is 25 degrees west of true north; good to 300-700 m.
// An honest test: written before the first run, no strength, grade or order was changed after a result was seen.
// What the engine cannot say: a division in ONE square on the march. Here every battalion looks after itself. The khan's Tatars and the convoy guard were not on the field.
(() => {
const O = [3235, 6500], P = (x, y) => ({ x: x - O[0], y: y - O[1] }), L = (...pts) => pts.map(([x, y]) => [x - O[0], y - O[1]]), place = (id, name, x, y, r) => [id, name, x - O[0], y - O[1], r];      // metres of the record -> metres from the middle
// a ridge or a hollow along a line: round bumps half a radius apart, so that their sum is `h` all along
const ridge = (h, r, ...pts) => { const out = [], step = r / 2; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.round(WAR.math.len(bx - ax, by - ay) / step)); for (let k = i > 1 ? 1 : 0; k <= n; k++) out.push({ ...P(ax + (bx - ax) * k / n, ay + (by - ay) * k / n), r, h: h / 2.125 }); } return out; };
const GROUND = () => ({
  size: 12800, level: 50,                                        // floors of the hollows 42-60 m: json. Crests: 85 Bauer, 95 Olits and Bruce, 110-120 Repnin. Widths estimate after "30-50 m over 500-750 m"
  hills: [...ridge(33, 750, [960, 10600], [970, 8870], [790, 7000], [900, 6500]), ...ridge(45, 850, [2450, 10600], [2560, 8600], [3000, 7000], [2650, 5900]), ...ridge(45, 800, [4560, 10400], [4590, 7100], [3900, 5900], [4030, 4700]),
    ...ridge(62, 850, [5710, 9900], [5520, 6670], [4860, 5190], [5000, 2000]), ...ridge(-28, 700, [100, 12400], [150, 5300], [900, 3900], [1900, 2900]),
    { ...P(2210, 6015), r: 480, h: -18 }],                       // the janissaries' hollow: its depth is not recorded, the record asks for an assumption; estimate
  water: [{ kind: 'river', name: 'Cahul', width: 15, pts: L([60, 12480], [120, 8800], [60, 5300], [500, 4200], [1100, 3300], [1950, 2870], [2000, 100]) }],       // width estimate, in flood
  villages: [{ name: 'Vulcanesti', ...P(515, 6045), r: 300, houses: 50 }, { name: 'Greceni', ...P(665, 12000), r: 250, houses: 40 }],        // houses estimate
  woods: [], roads: [], bridges: [],
  works: [{ kind: 'line', name: 'Trajan\'s Wall', height: 1.2, pts: L([300, 9180], [2300, 8865], [4400, 8540], [6440, 8220]) },         // old bank, height disputed; horse crossed it in both directions: md 7
    { kind: 'line', name: 'the entrenchment', height: 1.2, pts: L([1350, 6000], [1620, 5860], [2050, 5570], [2350, 5560], [2680, 5500], [2910, 5630], [3200, 5900]) }],   // three or four feet, or deep ditches: md 4; dug in one night
});
const SPEC = () => ({
  name: 'Kagul', year: 1770, day: 213, start: '05:00', end: '12:00', sun: ['04:42', '19:29'],
  weather: [{ t: '04:30', cloud: 0.2, haze: 0.2, wet: 0.05, wind: [1, 0] }, { t: '12:00', cloud: 0.3, haze: 0.3, wet: 0, wind: [1.5, 0] }],      // no record of the day; estimate
  about: 'The bread is gone, the khan may come in your rear tomorrow. The Grand Vizier has pitched his camp seven versts away. You marched at one in the morning to attack him.',
  ground: GROUND(), detail: 'battalion',
  villages: {},
  places: [place('left-battery', 'the great battery on the Ottoman left', 1620, 5770, 250), place('work-centre', 'the middle of the entrenchment', 2600, 5480, 300), place('work-right', 'the right of the entrenchment', 3100, 5780, 250), place('hollow', 'the hollow before the work', 2210, 6015, 400),
    place('camp', 'the Grand Vizier\'s camp', 2900, 4400, 600), place('camp-height', 'the height beside the camp', 4030, 5120, 400), place('crest', 'the middle ridge', 2950, 7300, 300), place('wall', 'Trajan\'s Wall', 2560, 8830, 300)],
  record: { ...RECORD, sides: [{ ...RECORD.sides[0], units: RECORD.sides[0].units + '\n' + [      // the 106 battalion guns, two to a battalion: md 5; placed with their divisions
    ['R-OB', 'Battalion guns of Olits', 32, 2560, 8500], ['R-PB', 'Battalion guns of Plemyannikov', 20, 1360, 8740], ['R-BB', 'Battalion guns of Bruce', 20, 4490, 7940], ['R-AB', 'Battalion guns of Bauer', 16, 960, 8780], ['R-RB', 'Battalion guns of Repnin', 18, 5480, 7770]]
    .map(([id, name, n, x, y]) => `${id}|${name}||footGun|||${n}|${x - O[0]}|${y - O[1]}|270`).join('\n') }, RECORD.sides[1]] },
  sides: [{
    id: 'A', name: 'The Russian 1st Army', nation: 'ru', facing: 270,
    base: P(900, 12300), roads: [],
    aim: { text: 'Drive the Grand Vizier from his camp before the khan can strike your rear. Waiting means hunger.', places: ['work-centre', 'left-battery', 'camp'], keep: ['crest'] },
    commanders: [
      ['rumyantsev', 'army', null, 'Count Rumyantsev', '', { at: [2560 - O[0], 8600 - O[1]] }],       // no profile in the research: the plain sound general
      ['olits', 'division', 'rumyantsev', 'General Olits', 'R-O* -R-O1'],
      ['ozerov', 'brigade', 'rumyantsev', 'Brigadier Ozerov, 1st Grenadiers', 'R-O1'],
      ['plemyannikov', 'division', 'rumyantsev', 'General Plemyannikov', 'R-P*'],
      ['bruce', 'division', 'rumyantsev', 'Count Bruce', 'R-B*'],
      ['bauer', 'division', 'rumyantsev', 'General Bauer', 'R-A* -R-A2'],
      ['vorontsov', 'brigade', 'bauer', 'Count Semyon Vorontsov', 'R-A2'],
      ['repnin', 'division', 'rumyantsev', 'Prince Repnin', 'R-R*'],
      ['saltykov', 'brigade', 'rumyantsev', 'Count Saltykov, heavy horse', 'R-C1 R-C2 R-C3'],
      ['engelhardt', 'brigade', 'rumyantsev', 'Colonel Engelhardt, horse between the squares', 'R-C4 R-C5'],
      ['dolgorukov', 'brigade', 'rumyantsev', 'Prince Dolgorukov, horse', 'R-C6 R-C7'],
      ['serbs', 'brigade', 'rumyantsev', 'The Serbian Hussars', 'R-C8']],
    units: {
      absent: [], gunnersInside: ['R-O*', 'R-P*', 'R-B*', 'R-A*', 'R-R*'],      // 17,000 foot with gunners: json
      set: Object.fromEntries(['R-OB', 'R-PB', 'R-BB', 'R-AB', 'R-RB'].map(id => [id, { pounder: 3, howitzers: 0 }])),      // calibre estimate
      grade: [['veteran', '*', 'life service; the war of 1756-62 behind many, the campaign of 1769, the Larga a fortnight ago; "veteran" in the record'], ['elite', 'R-O1 R-O4 R-P3 R-B1 R-B2 R-A* R-R1 R-R2 R-R3', 'picked grenadiers and jaegers of the same army'],
        ['veteran', 'R-AA R-AB', 'gunners'], ['trained', 'R-OC R-AC R-RC', 'Cossacks: good riders, no drill in ranks']],
      fatigue: [[0.15, '*', 'afoot since one in the morning; estimate']] },
    plans: {
      historical: { name: 'As Rumyantsev did it', text: 'Five bodies along the ridges. Beat off the horse first, then all at once at the entrenchment; Bauer on its left end, Repnin round its right.', orders: [
        { to: 'olits', task: { do: 'go', ...P(2950, 7400), facing: 270 }, why: 'along the middle ridge, slowly, beating off the horse' },
        { to: 'plemyannikov', task: { do: 'go', ...P(1750, 7350), facing: 270 }, why: 'through the first hollow beside Olits' },
        { to: 'bauer', task: { do: 'go', ...P(830, 7300), facing: 270 } }, { to: 'bruce', task: { do: 'go', ...P(4550, 7300), facing: 270 } }, { to: 'repnin', task: { do: 'go', ...P(5500, 7000), facing: 270 }, why: 'by the outer ridge, round their right' },
        { to: 'ozerov', task: { do: 'support', who: 'olits' }, why: 'the reserve in the square' }, { to: 'vorontsov', task: { do: 'support', who: 'bauer' } },
        { to: 'saltykov', task: { do: 'support', who: 'olits' } }, { to: 'dolgorukov', task: { do: 'support', who: 'plemyannikov' } }, { to: 'engelhardt', task: { do: 'support', who: 'bruce' } }, { to: 'serbs', task: { do: 'support', who: 'bauer' } },
        // between seven and eight the horse was beaten and the army doubled its pace
        { to: 'bauer', when: { kind: 'at', t: '08:00' }, task: { do: 'attack', place: 'left-battery', effort: 0.8 } },
        { to: 'olits', when: { kind: 'at', t: '08:00' }, task: { do: 'attack', place: 'work-centre', effort: 0.7 } },
        { to: 'plemyannikov', when: { kind: 'at', t: '08:00' }, task: { do: 'attack', ...P(2250, 5520), effort: 0.8 }, why: 'past the hollow at the left centre' },
        { to: 'bruce', when: { kind: 'at', t: '08:00' }, task: { do: 'attack', place: 'work-right', effort: 0.7 } },
        { to: 'repnin', when: { kind: 'at', t: '08:00' }, task: { do: 'attack', place: 'camp-height', effort: 0.7 }, then: [{ task: { do: 'attack', place: 'camp' } }], why: 'into their rear' },
        { to: 'ozerov', when: { kind: 'enemy', ...P(2250, 6450), r: 350 }, task: { do: 'attack', ...P(2250, 6300), effort: 1 }, why: 'Stop, lads! The fresh regiment against the janissaries' },
        { to: 'vorontsov', when: { kind: 'enemy', ...P(2250, 6450), r: 350 }, task: { do: 'attack', place: 'hollow', effort: 1 }, why: 'clears the hollow from the side' },
        ...['saltykov', 'dolgorukov', 'serbs', 'engelhardt'].map(to => ({ to, when: { kind: 'falls', place: 'camp' }, task: { do: 'pursue', ...P(2900, 2500) }, why: 'after them' }))] } },
  }, {
    id: 'B', name: 'The Grand Vizier\'s army', nation: 'tr', facing: 90,
    base: P(3600, 400), roads: [],                                 // the road to the Danube at Isaccea and Izmail
    aim: { text: 'The Russians are few and starving. Hold the camp, surround them with the horse, and let the khan take them from behind.', places: ['crest', 'wall'], keep: ['work-centre', 'left-battery', 'camp'] },
    commanders: [
      ['halil', 'army', null, 'Grand Vizier Halil Pasha', '', { at: [2680 - O[0], 4700 - O[1]] }],
      ['hasan-horse', 'corps', 'halil', 'Hasan Pasha, horse of the left', 'T-L1'], ['hasan-foot', 'corps', 'halil', 'Foot of the left', 'T-L2 T-G1'],
      ['abdi-horse', 'corps', 'halil', 'Abdi Pasha, horse of the centre', 'T-C1'], ['abdi-foot', 'corps', 'halil', 'Foot of the centre', 'T-C2 T-G2'],
      ['abaza-horse', 'corps', 'halil', 'Abaza Pasha, horse of the right', 'T-R1'], ['abaza-foot', 'corps', 'halil', 'Albanians and Laz of the right', 'T-R2 T-G3'],
      ['aga', 'corps', 'halil', 'The Aga of the Janissaries', 'T-J'], ['mustafa', 'corps', 'halil', 'Mustafa Pasha, camp and rearguard', 'T-H T-D']],
    units: {
      // 15,000 of the 70,000 are household, gunners, retinues and rearguard together: json; their split is an estimate
      absent: [], set: { 'T-H': { men: 8000 }, 'T-D': { men: 7000 }, 'T-G2': { pounder: 3, howitzers: 4 }, 'T-G3': { pounder: 3, howitzers: 3 }, 'T-G1': { list: 'foot' } },       // 120 of some 132 pieces were light shahi, 7-8 mortars: md 5
      grade: [['young', '*', 'provincial horse: bold, no drill; blind/07 1'], ['raw', 'T-L2 T-C2 T-R2 T-H T-D', 'levies'], ['trained', 'T-J', 'janissaries; blind/07 1'], ['young', 'T-G*', 'short-lived fire: json']],
      fatigue: [[0.15, '*', 'ten hours of flooded roads the day before, a night of digging and alarm: md 3; estimate']] },
    plans: {
      historical: { name: 'As it happened', text: 'All the horse out at once along the whole front; the foot in the trenches; the janissaries hidden in the hollow before them.', orders: [
        { to: 'abdi-horse', task: { do: 'attack', ...P(2700, 8300), effort: 1 }, why: 'straight at the middle square and down the hollow beside it' },
        { to: 'hasan-horse', task: { do: 'attack', ...P(950, 8600), effort: 1 } }, { to: 'abaza-horse', task: { do: 'attack', ...P(5000, 7900), effort: 1 }, why: 'round the two squares on their left' },
        { to: 'hasan-foot', task: { do: 'hold', ...P(1680, 5700), facing: 90 } }, { to: 'abdi-foot', task: { do: 'hold', ...P(2600, 5430), facing: 90 } }, { to: 'abaza-foot', task: { do: 'hold', ...P(3080, 5720), facing: 90 } },
        { to: 'aga', when: { kind: 'at', t: '07:30' }, task: { do: 'hold', place: 'hollow', facing: 90 }, why: 'unseen into the hollow' },
        { to: 'aga', when: { kind: 'enemy', ...P(2200, 6550), r: 350, till: '09:10', else: 'act' }, task: { do: 'attack', ...P(2200, 6700), effort: 1 }, why: 'sabre in hand at the corner of the nearest square' },
        { to: 'mustafa', task: { do: 'hold', ...P(2800, 3800), facing: 90 } }] } },
  }],
  history: {
    winner: 'A', source: 'kagul-1770.md', text: 'The horse was beaten off in three hours. Ten thousand janissaries broke one square; a fresh regiment, the guns and the horse broke them. By half past nine it was over.',
    gives: { side: 'B', between: ['09:00', '10:00'] }, turning: 'the janissaries against the reserve, about 09:00',
    losses: { A: { killedWounded: [650, 1300], prisoners: [0, 20], guns: [0, 0], source: 'json checks: killed 250-500, wounded 400-800' }, B: { killedWounded: [3000, 20000], prisoners: [null, 2000], guns: [130, 140], source: 'json' } },
    moments: [
      { what: 'Bauer takes the left battery', kind: 'takes', place: 'left-battery', side: 'A', between: ['08:00', '09:20'], source: 'json timeline' },
      { what: 'the Russians are in the work', kind: 'takes', place: 'work-centre', side: 'A', between: ['08:45', '09:45'], source: 'json timeline' },
      { what: 'Plemyannikov\'s killed and wounded', kind: 'loses', who: 'plemyannikov', share: [0.1, 0.25], source: 'md 8: most of the 353 dead by inference; the share is an estimate' },
      { what: 'Repnin, attacked by horse alone', kind: 'loses', who: 'repnin', share: [0, 0.06], source: 'md 10; estimate' }] },
});
WAR.scene('kagul-1770', SPEC);

// ===== generated from the research file: do not edit by hand =====
const RECORD = { file: "docs/research/battles/kagul-1770.json", origin: [3235, 6500], sides: [
  { name: "Russian 1st Army", men: 23391, guns: 255, units: `
R-O1|1st Grenadier Regiment (Brig. Ozerov)|Olits 1st Division (centre square)|grenadier|2|750|4|-975|2040|270
R-O2|Novgorod Infantry Regiment|Olits 1st Division (centre square)|line|2|750|4|-775|2040|270
R-O3|Yaroslavl Infantry Regiment|Olits 1st Division (centre square)|line|2|750|4|-575|2040|270
R-O4|2nd Grenadier Regiment|Olits 1st Division (centre square)|grenadier|2|750|4|-375|2040|270
R-O5|Vyborg Infantry Regiment|Olits 1st Division (centre square)|line|2|750|4|-975|2160|270
R-O6|Kura Infantry Regiment|Olits 1st Division (centre square)|line|2|750|4|-775|2160|270
R-O7|Smolensk Infantry Regiment|Olits 1st Division (centre square)|line|2|750|4|-575|2160|270
R-O8|2nd Moscow Infantry Regiment|Olits 1st Division (centre square)|line|2|750|4|-375|2160|270
R-OA|Olits's field artillery, including Melissino's main battery|Olits 1st Division (centre square)|footGun|||45|-675|1960|270
R-OC|Cossacks with Olits|Olits 1st Division (centre square)|irregularCav||216|0|-225|2250|270
R-P1|Astrakhan Infantry Regiment (Gudovich's brigade)|Plemyannikov 2nd Division (right-centre square)|line|2|600|4|-1955|2270|270
R-P2|1st Moscow Infantry Regiment|Plemyannikov 2nd Division (right-centre square)|line|2|600|4|-1975|2340|270
R-P3|4th Grenadier Regiment|Plemyannikov 2nd Division (right-centre square)|grenadier|2|600|4|-1795|2270|270
R-P4|Murom Infantry Regiment|Plemyannikov 2nd Division (right-centre square)|line|2|600|4|-1755|2360|270
R-P5|Butyrsk Infantry Regiment|Plemyannikov 2nd Division (right-centre square)|line|2|600|4|-1855|2380|270
R-PA|Plemyannikov's field artillery|Plemyannikov 2nd Division (right-centre square)|footGun|||26|-1855|2200|270
R-B1|Begichev's Grenadier Battalion|Bruce 3rd Division (left-centre square)|grenadier|1|300|2|1135|1480|270
R-B2|Lieven's Grenadier Battalion|Bruce 3rd Division (left-centre square)|grenadier|1|300|2|1375|1480|270
R-B3|St Petersburg Infantry Regiment|Bruce 3rd Division (left-centre square)|line|2|600|4|1205|1480|270
R-B4|Apsheron Infantry Regiment|Bruce 3rd Division (left-centre square)|line|2|600|4|1305|1480|270
R-B5|Kabarda Infantry Regiment|Bruce 3rd Division (left-centre square)|line|2|600|4|1205|1580|270
R-B6|Koporye Infantry Regiment|Bruce 3rd Division (left-centre square)|line|2|600|4|1305|1580|270
R-BA|Bruce's field artillery|Bruce 3rd Division (left-centre square)|footGun|||26|1255|1410|270
R-A0|Jaeger battalion|Bauer's corps (right flank square)|light|1|300|2|-2385|2250|270
R-A1|Menshikov's Grenadier Battalion|Bauer's corps (right flank square)|grenadier|1|300|2|-2355|2320|270
R-A2|Vorontsov's Grenadier Battalion|Bauer's corps (right flank square)|grenadier|1|300|2|-2295|2320|270
R-A3|Neibush's Grenadier Battalion|Bauer's corps (right flank square)|grenadier|1|300|2|-2235|2320|270
R-A4|Peutling's Grenadier Battalion|Bauer's corps (right flank square)|grenadier|1|300|2|-2175|2320|270
R-A5|Peterson's Grenadier Battalion|Bauer's corps (right flank square)|grenadier|1|300|2|-2355|2420|270
R-A6|Arshenevsky's Grenadier Battalion|Bauer's corps (right flank square)|grenadier|1|300|2|-2295|2420|270
R-A7|Fersen's Grenadier Battalion|Bauer's corps (right flank square)|grenadier|1|300|2|-2235|2420|270
R-AA|Bauer's field artillery|Bauer's corps (right flank square)|footGun|||26|-2265|2250|270
R-AC|Cossacks with Bauer|Bauer's corps (right flank square)|irregularCav||1164|0|-2465|2570|270
R-R1|Tolstoy's Grenadier Battalion|Repnin's corps (left flank square)|grenadier|1|286|2|2165|1310|270
R-R2|Oettingen's Grenadier Battalion|Repnin's corps (left flank square)|grenadier|1|287|2|2245|1310|270
R-R3|Kolyupanov's Grenadier Battalion|Repnin's corps (left flank square)|grenadier|1|287|2|2325|1310|270
R-R4|Kiev Infantry Regiment|Repnin's corps (left flank square)|line|2|580|4|2165|1410|270
R-R5|Shirvan Infantry Regiment|Repnin's corps (left flank square)|line|2|580|4|2245|1410|270
R-R6|Archangelgorod Infantry Regiment|Repnin's corps (left flank square)|line|2|580|4|2325|1410|270
R-RA|Repnin's field artillery|Repnin's corps (left flank square)|footGun|||26|2245|1240|270
R-RC|Cossacks and arnauts with Repnin (incl. Ilovaisky's Don regiment)|Repnin's corps (left flank square)|irregularCav||1516|0|2495|1510|270
R-C1|Novotroitsk Cuirassier Regiment|Saltykov's cavalry|heavyCav|5|372|0|-1305|2100|270
R-C2|Astrakhan Carabinier Regiment|Saltykov's cavalry|heavyCav|5|372|0|-1245|2100|270
R-C3|Ryazan Carabinier Regiment|Saltykov's cavalry|heavyCav|5|372|0|-1185|2100|270
R-C4|Heir's (Naslednik) Cuirassier Regiment|Saltykov's cavalry|heavyCav|5|372|0|1690|1445|270
R-C5|Nizhny Novgorod Carabinier Regiment|Saltykov's cavalry|heavyCav|5|372|0|1810|1445|270
R-C6|Dolgorukov's six carabinier squadrons (composite)|Dolgorukov's cavalry|heavyCav|6|446|0|-1415|2210|270
R-C7|Akhtyrka Hussar Regiment|Dolgorukov's cavalry|lightCav|8|595|0|-1295|2290|270
R-C8|Serbian Hussar Regiment|Bauer/Plemyannikov interval|lightCav|8|594|0|-2060|2380|270` },
  { name: "Ottoman main army", men: 70000, guns: 140, units: `
T-L1|Left wing cavalry|Karslizade Hasan Pasha, governor of Adana|irregularCav||10000|0|-2275|200|90
T-C1|Centre/van cavalry|Abdi Pasha, governor of Rumelia|irregularCav||10000|0|-295|1060|90
T-R1|Right wing cavalry|Abaza Pasha|irregularCav||10000|0|1885|10|90
T-L2|Left wing foot in the entrenchment|Karslizade Hasan Pasha|militia||5000|0|-1555|-850|90
T-C2|Centre foot in the entrenchment|Abdi Pasha|militia||5000|0|-555|-1080|90
T-R2|Right wing foot: Albanians, Laz, Canikli Ali Bey's men|Abaza Pasha|militia||5000|0|-135|-720|90
T-J|Janissary corps, the sortie force|Aga Kapikiran Mehmed Pasha|guard||10000|0|-895|-1020|90
T-H|Grand Vizier's household, retinues, gunners, armourers and others|Ivazzade Halil Pasha|militia|||0|-555|-2370|90
T-D|Rearguard, Albanians|Mustafa Pasha|militia|||0|-295|-3230|90
T-G1|Left battery stormed by Bauer|Topchi corps|heavyGun|||25|-1615|-730|90
T-G2|Other guns on the sector overrun by Bauer|Topchi corps|footGun|||68|-1185|-1020|90
T-G3|Guns of the centre and right|Topchi corps|footGun|||47|-325|-950|90` },
] };
// ===== end generated =====
})();
