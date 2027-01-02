// The Trebbia, third day, 19 June 1799, from 10:00. By hand: chain of command, grades, ground, plans, history. Generated below: the record and heights drawn through its village points.
// Evidence: docs/research/battles/trebbia-1799.md (M = Milyutin, G = Gachot, Mac = Macdonald, C = Clausewitz) and .json. The record gives places for this day only, so only this day is played. Places good to 300-700 m.
// An honest test: written before the first run, no strength, grade or order was changed after a result was seen.
// Nobody held more ground at dusk; the French went in the night, without cartridges. So "undecided at dark" is the real end of this day, an allied victory is what came of it, a French victory would be wrong.
(() => {
const O = [12000, 10000], P = (x, y) => ({ x: x - O[0], y: y - O[1] }), L = (...pts) => pts.map(([x, y]) => [x - O[0], y - O[1]]), place = (id, name, x, y, r) => [id, name, x - O[0], y - O[1], r], area = (...pts) => L(...pts), names = text => text.split(', ');
const village = (name, x, y, houses = 30) => ({ name, ...P(x, y), r: 200, houses });      // size nominal in the record; houses estimate
const GROUND = () => ({
  size: 24000, heights: HEIGHTS,
  // vines on trees, hedges, ditches: one sees 100-300 m and horse could still charge (md, ground). Density .27 gives a sight of some 200 m in the engine; estimate
  woods: [{ density: 0.27, name: 'vines south of the road', poly: area([6500, 3000], [13500, 3000], [13900, 7000], [14100, 9000], [14700, 10800], [15600, 12300], [9500, 12700], [7500, 9000]) }, { density: 0.27, name: 'gardens north of the road', poly: area([9500, 13300], [16400, 13000], [17700, 15600], [15500, 17400], [10500, 17600]) },
    { density: 0.27, name: 'vines on the east bank', poly: area([14900, 3000], [19500, 3000], [20000, 11500], [17000, 11600], [15300, 9900]) }],
  villages: [village('Rottofreno', 10240, 13080, 40), village('San Nicolo', 14900, 12690, 40), village('Borgo Sant Antonio', 17980, 12770, 40), village('Gossolengo', 15500, 6670), village('Casaliggio', 12010, 6080), village('Gragnano', 11720, 8130), village('Campremoldo di Sopra', 8820, 6520, 15), village('Campremoldo di Sotto', 10240, 9600, 15), village('Tuna', 12300, 4690, 20),
    village('Gazzola', 10150, 2230, 20), village('Rivalta', 13110, 1370, 25), village('Calendasco', 13960, 16370), village('Santimento', 11690, 15260, 15), village('Centora', 9880, 10950, 15), village('Settima', 18420, 3890, 20), village('Pittolo', 19280, 8200, 20), village('Puglia', 17740, 14790, 15), { name: 'Piacenza', ...P(21450, 12470), r: 750, houses: 900 }],
  water: [{ kind: 'river', name: 'Trebbia', width: 600, ford: 0.5, pts: L([13600, 100], [13600, 1400], [13800, 2550], [14150, 4100], [14400, 6200], [14400, 7750], [14550, 9150], [15200, 10750], [16250, 11650], [16800, 12600], [17300, 13750], [18000, 14450], [18700, 15450]) },       // open gravel, shallow arms, fordable almost everywhere
    { kind: 'stream', name: 'Tidone', width: 100, ford: 0.6, pts: L([3200, 4100], [5750, 5950], [7250, 7100], [8150, 8100], [8750, 9000], [8350, 10100], [9050, 11900], [8950, 12850], [9150, 13550], [8900, 14450], [9550, 15700], [10850, 18100]) },
    { kind: 'river', name: 'Po', width: 350, ford: false, pts: L([13700, 19700], [15100, 20100], [15950, 19200], [15900, 17850], [17850, 17600], [18750, 15950], [19950, 14700], [22250, 14550], [24000, 14500]) }],
  bridges: [], roads: [{ kind: 'high', width: 10, name: 'the highroad', pts: L([1120, 13240], [8400, 12950], [10240, 13080], [14900, 12690], [16500, 12720]) }, { kind: 'high', width: 10, pts: L([17150, 12750], [17980, 12770], [21450, 12470], [23900, 10500]) },        // forded at the river: G
    { kind: 'track', width: 4, pts: L([8820, 6520], [12010, 6080], [13700, 6300]) }, { kind: 'track', width: 4, pts: L([10240, 9600], [11720, 8130], [13900, 8300]) }, { kind: 'track', width: 4, pts: L([13110, 1370], [12300, 4690], [12010, 6080], [11720, 8130], [14900, 12690]) }, { kind: 'track', width: 4, pts: L([15500, 6670], [19280, 8200], [21000, 12000]) }],       // field tracks: estimate
});
const SPEC = () => ({
  name: 'The Trebbia, third day', year: 1799, day: 170, start: '10:00', end: '20:25', sun: ['04:11', '19:49'],
  weather: [{ t: '09:00', cloud: 0.05, haze: 0.25, wet: 0, wind: [0.5, 0] }, { t: '20:30', cloud: 0.1, haze: 0.35, wet: 0, wind: [0.5, 0] }],       // great heat on all three days; numbers estimate
  about: 'The third day. Both armies have marched and fought until the companies are forty men. Both mean to attack.',
  ground: GROUND(), detail: 'battalion',
  villages: { 'San Nicolo': 'san-nicolo', Casaliggio: 'casaliggio', Tuna: 'tuna', Rivalta: 'rivalta', Calendasco: 'calendasco', Gragnano: 'gragnano' },
  places: [place('west-centre', 'the west bank before Gragnano', 13750, 9100, 400), place('west-right', 'the west bank before Casaliggio', 13600, 6600, 400), place('east-centre', 'the east bank opposite Gragnano', 15500, 9500, 400), place('east-left', 'Gossolengo bank', 15300, 7000, 400), place('east-road', 'the highroad on the east bank', 17500, 12800, 350)],
  record: RECORD,
  sides: [{
    id: 'A', name: 'The Austro-Russian army', nation: 'at', facing: 0,
    base: P(900, 13250), roads: [],                                // Castel San Giovanni and the way it came
    aim: { text: 'Cross above, turn their left, and throw them into the Po or back over the mountains before Moreau comes.', places: ['east-left', 'east-centre', 'east-road'], keep: ['casaliggio', 'san-nicolo'] },
    commanders: [
      ['suvorov', 'army', null, 'Field Marshal Suvorov', 'A42.4', { profile: 'suvorov', at: [12300 - O[0], 6900 - O[1]] }],
      ['rosenberg', 'corps', 'suvorov', 'General Rosenberg', '', { at: [13100 - O[0], 6700 - O[1]] }],
      ['bagration', 'division', 'rosenberg', 'Prince Bagration', 'A01 A02 A03 A04 A05 A06 A07 A08 A37 A38', { profile: 'bagration' }], ['shveikovsky', 'division', 'rosenberg', 'General Povalo-Shveikovsky', 'A09 A10 A11 A39 A42.1'],
      ['foerster', 'division', 'suvorov', 'General Foerster', 'A14 A15 A16 A18 A19 A40'], ['chasteler', 'brigade', 'suvorov', 'General Chasteler, two battalions of the centre', 'A13 A17'],       // which battalions he took is not recorded; estimate
      ['melas', 'corps', 'suvorov', 'General Melas', 'A41 A42.3', { profile: 'melas', at: [14700 - O[0], 12600 - O[1]] }],
      ['froehlich', 'division', 'melas', 'General Froehlich', 'A20 A21 A22 A23 A24 A25 A26'], ['ott', 'division', 'melas', 'General Ott', 'A27 A28 A29 A30 A31 A32 A33 A42.2'],
      ['liechtenstein', 'brigade', 'melas', 'Prince Liechtenstein, reserve horse', 'A12 A35'], ['stuart', 'brigade', 'melas', 'The Stuart regiment', 'A34'], ['chubarov', 'brigade', 'rosenberg', 'Chubarov\'s jaegers', 'A36']],
    units: {
      absent: [['north of the Po, cannot cross', 'A43']],
      nation: [['ru', 'A01 A02 A03 A04 A05 A06 A07 A09 A10 A11 A13 A14 A15 A16 A17 A18 A33 A36 A37 A39 A40']],
      // what the two days before had cost: 5,425 in all three days and the 20th, by day not known. 2,400 for the 17th and 18th is an estimate; shared out among those who were there
      lost: [[1300, 'A0* A10 A11 A13 A14 A15 A16 A17 A18'], [1100, 'A12 A19 A2* A30 A31 A32']],
      set: { A34: { ...P(12600, 12750) }, A38: { guns: 6 },                // use of Stuart not found, kept behind the left centre: estimate; battery of 6 estimate
        A42: { guns: 43, parts: [{ name: 'Guns behind the right', share: 14, ...P(13300, 6500) }, { name: 'Ott\'s guns', share: 12, ...P(16700, 13850) }, { name: 'Melas\'s guns', share: 12, ...P(15500, 12200) }, { name: 'Army reserve guns', share: 5, ...P(12400, 7600) }] } },        // 62 less those named; 14 and 12: json
      arrives: { A36: { t: '18:00', ...P(10800, 6300), facing: 0 } },       // in the evening: M
      grade: [['trained', '*', 'Austrian regulars'], ['veteran', 'A01 A02 A03 A04 A05 A09 A10 A11 A13 A14 A15 A16 A17 A36', 'Russians: life service, Turkish and Polish wars; blind/01 2'], ['elite', 'A01 A02 A03 A04 A05 A09 A36', 'jaegers and grenadiers of the same'], ['veteran', 'A20 A21 A22 A23 A24 A25 A26 A08 A12 A19 A32 A35 A37 A38 A39 A40 A41 A42', 'grenadiers, horse and gunners of long service'], ['trained', 'A20', 'line'], ['trained', 'A06 A07 A18 A33', 'Cossacks']],
      fatigue: [[0.25, '*', 'three days of marching and fighting in the heat; estimate'], [0.35, 'A0* A10 A11 A13 A14 A15 A16 A17 A18 -A08', '85 km in 36 hours, then two battles; estimate'], [0.05, 'A34 A35 A36', 'fresh: json']] },
    plans: {
      historical: { name: 'As it happened', text: 'The weight was to go on the right. Dombrowski came first; Bagration went to meet him and a gap opened. Then every reserve at hand closed it.', orders: [
        { to: 'shveikovsky', task: { do: 'hold', ...P(13500, 6700), facing: 0 } }, { to: 'foerster', task: { do: 'hold', ...P(13900, 9900), facing: 0 } }, { to: 'chasteler', task: { do: 'support', who: 'foerster' } },
        { to: 'bagration', when: { kind: 'at', t: '10:15' }, task: { do: 'attack', ...P(13350, 2300), effort: 0.9 }, why: 'south against the Poles at Rivalta' },
        { to: 'ott', task: { do: 'hold', ...P(16700, 14000), facing: 0 } }, { to: 'froehlich', task: { do: 'hold', ...P(15300, 12300), facing: 0 } }, { to: 'stuart', task: { do: 'support', who: 'froehlich' } },
        { to: 'liechtenstein', task: { do: 'hold', ...P(14600, 11700), facing: 315 } }, { to: 'liechtenstein', when: { kind: 'enemy', ...P(13900, 9400), r: 600, till: '13:00', else: 'act' }, task: { do: 'attack', ...P(13900, 9400), effort: 1 }, why: 'through the vines into the flank of the 5th Light', then: [{ task: { do: 'attack', place: 'san-nicolo', effort: 1 } }] },
        { to: 'froehlich', when: { kind: 'enemy', ...P(15400, 12650), r: 450 }, task: { do: 'attack', ...P(15700, 12700), effort: 0.8 }, why: 'the grenadiers with Liechtenstein against Olivier' },
        { to: 'bagration', when: { kind: 'at', t: '14:00' }, task: { do: 'attack', ...P(13000, 5200), effort: 1 }, why: 'Suvorov leads him into the flank of Rusca' }, { to: 'chasteler', when: { kind: 'at', t: '14:00' }, task: { do: 'attack', ...P(12700, 6000), effort: 1 }, why: 'from the centre into the gap' },
        { to: 'bagration', when: { kind: 'at', t: '18:00' }, task: { do: 'hold', ...P(13500, 5400), facing: 0 } }] } },
  }, {
    id: 'B', name: 'The Army of Naples', nation: 'fr', facing: 180,
    base: P(23800, 10550), roads: [],                              // the road to Parma
    aim: { text: 'Beat Suvorov before Moreau is lost, and open the way to Genoa. There are cartridges for one more day.', places: ['casaliggio', 'san-nicolo', 'gragnano'], keep: ['east-centre', 'east-road'] },
    commanders: [
      ['macdonald', 'army', null, 'General Macdonald', '', { at: [18400 - O[0], 12000 - O[1]] }],
      ['victor', 'wing', 'macdonald', 'General Victor, the left', '', { at: [15700 - O[0], 8000 - O[1]] }],
      ['charpentier', 'division', 'victor', 'Victor\'s division', 'F29 F30 F31 F32 F33 F34 F40.5'], ['rusca', 'division', 'victor', 'General Rusca', 'F21 F22 F23 F24 F25 F40.4'], ['dombrowski', 'division', 'victor', 'General Dombrowski', 'F26 F27 F28', { profile: 'dabrowski' }],
      ['montrichard', 'division', 'macdonald', 'General Montrichard', 'F12 F13 F14 F15 F16 F17 F18 F19 F20 F40.3'], ['olivier', 'division', 'macdonald', 'General Olivier', 'F07 F08 F09 F10 F11 F40.2'],
      ['watrin', 'division', 'macdonald', 'General Watrin', 'F04 F05 F06 F40.1'], ['salme', 'brigade', 'watrin', 'Salme\'s brigade', 'F01 F02 F03']],
    units: {
      absent: [['gunners and sappers, counted with the guns', 'F35 F36 F37 F38 F39']],
      // 35,684 on paper in mid-May, 26,000-32,000 on this day (G, M). Lost since: Salme's rearguard 1,500 and the Poles 1,000 (md, 18 June), the rest to Modena, the march and the two days: brought to about 29,000, the middle
      lost: [[1500, 'F01 F02'], [1000, 'F26 F27'], [3500, 'F0* F1* F2* F30 F31 F32 F33 F34 -F01 -F02 -F03 -F26 -F27 -F28']],
      set: { F40: { men: null, parts: [{ name: 'Guns with Watrin', share: 5, ...P(18450, 14300) }, { name: 'Guns with Olivier', share: 7, ...P(17300, 12600) }, { name: 'Guns with Montrichard', share: 5, ...P(15800, 10000) }, { name: 'Guns with Rusca', share: 5, ...P(15250, 6900) }, { name: 'Guns with Victor', share: 6, ...P(15300, 8800) }] },       // 28 guns: G only; split estimate
        F16: { type: 'dragoon' }, F24: {} },
      grade: [['trained', '*', 'good demi-brigades; one hard campaign'], ['veteran', 'F01 F02 F04 F05 F07 F08 F09 F12 F21 F22 F23 F29 F30 F31 F32 F33 F40', 'years of war in Italy: json'], ['trained', 'F26 F27', 'twice broken before this day: motivated, no more']],
      fatigue: [[0.25, '*', 'weeks of marching, two days of battle; estimate'], [0.1, 'F04 F05 F06', 'not yet engaged']] },
    plans: {
      historical: { name: 'As Macdonald did it', text: 'All along ten kilometres, no reserve: Dombrowski round by Rivalta, Victor and Rusca at Casaliggio, Montrichard and Olivier in the centre, Watrin along the Po.', orders: [
        { to: 'dombrowski', task: { do: 'attack', ...P(13000, 2300), effort: 0.8 }, why: 'over at Rivalta and into their flank' },
        { to: 'rusca', when: { kind: 'at', t: '11:45' }, task: { do: 'attack', place: 'tuna', effort: 0.8 }, then: [{ task: { do: 'attack', place: 'casaliggio' } }], why: 'into the gap' }, { to: 'charpentier', when: { kind: 'at', t: '11:45' }, task: { do: 'attack', place: 'west-right', effort: 0.8 }, then: [{ task: { do: 'attack', place: 'casaliggio' } }] },
        { to: 'montrichard', when: { kind: 'at', t: '12:00' }, task: { do: 'attack', place: 'west-centre', effort: 0.7 }, why: 'late: the men would not leave their bivouacs' },
        { to: 'olivier', when: { kind: 'at', t: '11:45' }, task: { do: 'attack', place: 'san-nicolo', effort: 0.8 } },
        { to: 'watrin', when: { kind: 'at', t: '12:00' }, task: { do: 'attack', place: 'calendasco', effort: 0.6 } }, { to: 'salme', when: { kind: 'at', t: '12:00' }, task: { do: 'support', who: 'watrin' } },
        { to: 'watrin', when: { kind: 'at', t: '16:00' }, task: { do: 'hold', ...P(18500, 14000), facing: 180 }, why: 'the firing on his left goes the wrong way' },
        ...[['rusca', 15350, 6700], ['charpentier', 15400, 8600], ['montrichard', 16100, 10000], ['olivier', 17500, 12700]].map(([to, x, y]) => ({ to, when: { kind: 'at', t: '18:00' }, task: { do: 'hold', ...P(x, y), facing: 180 }, why: 'back on their own bank' }))] } },
  }],
  history: {
    winner: null, accept: [null, 'A'], source: 'trebbia-1799.md', text: 'The French nearly cut the allied right in two; their own centre ran from Liechtenstein\'s horse. At dusk each army stood on its own bank. The French had no cartridges left and went in the night.',
    gives: null, turning: 'about 13:00-14:00: Montrichard breaks, the gap at Tuna is closed',
    losses: { A: { killedWounded: [1800, 3600], prisoners: [0, 500], guns: [0, 2], source: '5,425 for 17-20 June, the day\'s share not recorded; estimate' }, B: { killedWounded: [3000, 7000], prisoners: [300, 2000], guns: [1, 7], source: '8,783-13,183 and about 5,000 prisoners for 17-20 June; the day\'s share an estimate after C: 8,000 by the evening of the 19th' } },
    moments: [
      { what: 'the French reach Tuna', kind: 'takes', place: 'tuna', side: 'B', between: ['11:45', '14:00'], source: 'json timeline' },
      { what: 'San Nicolo is allied at dusk', kind: 'keeps', place: 'san-nicolo', side: 'A', till: '12:30', source: 'md: Olivier reaches it about noon' },
      { what: 'Montrichard, all causes', kind: 'loses', who: 'montrichard', all: true, share: [0.15, 0.6], source: 'the centre collapsed; share estimate' }, { what: 'Dombrowski, all causes', kind: 'loses', who: 'dombrowski', all: true, share: [0.3, 1], source: 'md: the Polish division is finished; share estimate' },
      { what: 'Bagration\'s killed and wounded', kind: 'loses', who: 'bagration', share: [0.15, 0.5], source: 'md: "half his men down"' }] },
});
// The record marks the French corps "very short of ammunition by 19 June" and out of cartridges that evening (json quality, md): they start with half of their rounds; the half is an estimate
WAR.scene('trebbia-1799', SPEC);
const full = WAR.scenes['trebbia-1799'];
WAR.scenes['trebbia-1799'] = options => { const data = full(options); for (const u of data.units) if (u.side === 'B' && u.arm === 'foot') u.rounds = 30; else if (u.side === 'B' && u.arm === 'guns') u.rounds = Math.round(u.rounds / 2); return data; };

// ===== generated from the research file; heights from its village points: do not edit by hand =====
const RECORD = { file: "docs/research/battles/trebbia-1799.json", origin: [12000, 10000], sides: [
  { name: "Austro-Russian army", men: 28829, guns: 62, units: `
A01|Jaeger Regiment Bagration (7th)|1st Column (Rosenberg), advance guard Bagration|light|2|624|0|1900|-4200|0
A02|Combined Grenadiers Lomonosov|1st Column (Rosenberg), advance guard Bagration|grenadier|1|501|0|1650|-4450|0
A03|Combined Grenadiers Kalemin|1st Column (Rosenberg), advance guard Bagration|grenadier|1|491|0|1850|-4500|0
A04|Combined Grenadiers Sanaev|1st Column (Rosenberg), advance guard Bagration|grenadier|1|515|0|1550|-4850|0
A05|Combined Grenadiers Dendrygin|1st Column (Rosenberg), advance guard Bagration|grenadier|1|453|0|1750|-4900|0
A06|Cossacks Pozdeev|1st Column (Rosenberg), advance guard Bagration|irregularCav||409|0|1650|-5900|0
A07|Cossacks Grekov|1st Column (Rosenberg), advance guard Bagration|irregularCav||414|0|1600|-6300|0
A08|Karaczay Light Dragoons no. 4 (Austrian)|1st Column (Rosenberg), advance guard Bagration|lightCav|6|950|0|1750|-5250|0
A09|Grenadier Regiment Rosenberg (Moscow)|1st Column (Rosenberg), division Povalo-Shveikovsky|grenadier|2|1255|0|1900|-3650|0
A10|Musketeer Regiment Shveikovsky|1st Column (Rosenberg), division Povalo-Shveikovsky|line|2|1280|0|1900|-3150|0
A11|Musketeer Regiment Dalheim|1st Column (Rosenberg), division Povalo-Shveikovsky|line|1|734|0|1850|-2700|0
A12|Lobkowitz Dragoons no. 10 (Austrian)|Reserve cavalry Prince Liechtenstein (2 squadrons lent to Bagration on 19 June)|lightCav|6|793|0|3150|2200|0
A13|Musketeer Regiment Young-Baden|2nd Column, division Foerster|line|1|620|0|2000|-1650|0
A14|Musketeer Regiment Tyrtov (Tula)|2nd Column, division Foerster|line|2|1264|0|2600|450|315
A15|Musketeer Regiment Foerster (Tambov)|2nd Column, division Foerster|line|1|757|0|2450|150|315
A16|Musketeer Regiment Miloradovich|2nd Column, division Foerster|line|2|1372|0|2700|750|315
A17|Musketeer Regiment Baranovsky|2nd Column, division Foerster|line|1|698|0|2250|700|315
A18|Cossacks Molchanov|2nd Column, division Foerster|irregularCav||435|0|2350|1350|0
A19|Levenehr Light Dragoons no. 14 (Austrian)|2nd Column, division Foerster|lightCav|6|841|0|1900|-650|0
A20|Infantry Regiment Froehlich no. 28 (Austrian)|3rd Column (Melas), reserve division Froehlich|line|2|1619|0|3250|1750|315
A21|Grenadier Battalion Schiaffinati (Austrian)|3rd Column (Melas), reserve division Froehlich|grenadier|1|661|0|3900|3000|0
A22|Grenadier Battalion Paar (Austrian)|3rd Column (Melas), reserve division Froehlich|grenadier|1|487|0|3750|2700|0
A23|Grenadier Battalion Morzin (Austrian)|3rd Column (Melas), reserve division Froehlich|grenadier|1|556|0|3550|2350|0
A24|Grenadier Battalion Weber (Austrian)|3rd Column (Melas), reserve division Froehlich|grenadier|1|591|0|3400|2100|0
A25|Grenadier Battalion Pertusi (Austrian)|3rd Column (Melas), reserve division Froehlich|grenadier|1|528|0|3300|1900|0
A26|Grenadier Battalion Wouwermann (remnant) (Austrian)|3rd Column (Melas), reserve division Froehlich|grenadier|1|269|0|3250|1600|0
A27|Feldjaeger Corps d'Aspre (Austrian), 6 companies|3rd Column (Melas), division Ott|light||705|0|5800|4700|0
A28|6th Battalion Banat Grenz (Austrian), 4 companies|3rd Column (Melas), division Ott|light||412|0|5950|5350|0
A29|Infantry Regiment Nadasdy no. 39 (Austrian)|3rd Column (Melas), division Ott|line|3|2036|0|5100|4150|315
A30|Infantry Regiment Mittrowsky no. 40 (Austrian)|3rd Column (Melas), division Ott|line|2|1254|0|4800|3950|315
A31|Light Battalion Mihanovich no. 15 (Austrian)|3rd Column (Melas), division Ott|light|1|704|0|5600|4500|0
A32|Archduke Joseph Hussars no. 2 (Austrian)|3rd Column (Melas), division Ott|lightCav|6|1090|0|4600|3450|0
A33|Cossacks Semernikov|3rd Column (Melas), division Ott|irregularCav||416|0|6050|5750|0
A34|Infantry Regiment Stuart no. 18 (Austrian)|Reinforcement|line|3|1830|0|||
A35|Wuerttemberg Dragoons no. 8 (Austrian)|Reinforcement, with Liechtenstein (Milyutin's inference)|lightCav|6|710|0|2850|2050|0
A36|Jaeger Regiment Chubarov (8th)|Reinforcement for Bagration|light|2|555|0|||
A37|Advance guard guns: 2 six-pounders, 1 howitzer|1st Column (Rosenberg), advance guard Bagration|footGun|||3|1950|-4400|0
A38|Austrian horse battery with Karaczay|1st Column (Rosenberg), advance guard Bagration|horseGun||||1800|-5300|0
A39|Shveikovsky guns: 2 six-pounders, 2 twelve-pounders|1st Column (Rosenberg), division Povalo-Shveikovsky|footGun|||4|2100|-3250|0
A40|Foerster guns: 2 six-pounders, 2 twelve-pounders|2nd Column, division Foerster|footGun|||4|2750|650|315
A41|Froehlich heavy guns: 2 twelve-pounders|3rd Column (Melas), reserve division Froehlich|heavyGun|||2|3950|2500|0
A42|All other allied guns (horse battery, Ott, Austrian reserve and battalion guns)|Army|footGun|||49|||
A43|Detachment with guns north of the Po, about 500 Austrian foot|Flank guard|line||||8800|5200|270` },
  { name: "French Army of Naples with Victor", men: 35684, guns: 28, units: `
F01|15th Light|Advance guard Salme (19 June: Sarrazin or Lahure; command disputed)|light||1390|0|5700|3550|180
F02|11th Line|Advance guard Salme (19 June: Sarrazin or Lahure; command disputed)|line||1440|0|5900|3900|180
F03|25th Chasseurs, detachment|Advance guard Salme (19 June: Sarrazin or Lahure; command disputed)|lightCav||94|0|6000|3650|180
F04|62nd Line|Division Watrin|line||2426|0|6200|4050|180
F05|78th Line|Division Watrin|line||2137|0|6700|4600|180
F06|25th Chasseurs, 3 squadrons|Division Watrin|lightCav|3|284|0|6450|4250|180
F07|12th Line|Division Olivier|line||1374|0|5600|3000|180
F08|30th Line|Division Olivier|line||1480|0|5350|2950|180
F09|73rd Line|Division Olivier|line||1980|0|4900|2000|180
F10|7th Chasseurs|Division Olivier|lightCav||327|0|5250|2450|180
F11|19th Chasseurs|Division Olivier|lightCav||361|0|5250|2200|180
F12|5th Light|Division Montrichard|light||1900|0|3600|0|135
F13|3rd Line (2nd in another list)|Division Montrichard|line||730|0|4350|400|135
F14|21st Line|Division Montrichard|line||1000|0|4400|0|135
F15|68th Line|Division Montrichard|line||900|0|4400|-400|135
F16|1st Cavalry|Division Montrichard|heavyCav||263|0|4700|350|135
F17|12th Dragoons|Division Montrichard|heavyCav||200|0|4700|100|135
F18|11th Hussars|Division Montrichard|lightCav||250|0|4750|-100|135
F19|Cisalpine Dragoons|Division Montrichard|heavyCav||100|0|4750|-350|135
F20|Cisalpine Hussars|Division Montrichard|lightCav||308|0|4800|-600|135
F21|17th Light|Division Rusca|light||1883|0|3250|-2750|180
F22|55th Line|Division Rusca|line||880|0|3200|-3350|180
F23|97th Line|Division Rusca|line||1755|0|3200|-3800|180
F24|16th Dragoons|Division Rusca|heavyCav||490|0|3500|-3150|180
F25|19th Dragoons|Division Rusca|heavyCav||339|0|3450|-3600|180
F26|Polish Legion|Division Dombrowski|line||2800|0|2300|-7500|180
F27|8th Light|Division Dombrowski|light||555|0|2500|-7400|180
F28|Polish cavalry|Division Dombrowski|lancer||200|0|2250|-7800|180
F29|5th Line|Division Victor|line||1300|0|3350|-950|180
F30|39th Line|Division Victor|line||1225|0|3550|-1200|180
F31|92nd Line|Division Victor|line||1240|0|3350|-1400|180
F32|93rd Line|Division Victor|line||1265|0|3500|-1600|180
F33|99th Line|Division Victor|line||1320|0|3300|-1800|180
F34|15th Chasseurs|Division Victor|lightCav||400|0|3600|-1750|180
F35|Divisional gunners and sappers|Advance guard Salme (19 June: Sarrazin or Lahure; command disputed)|footGun||53||5700|3300|180
F36|Divisional gunners and sappers|Division Olivier|footGun||304||4700|1650|180
F37|Divisional gunners and sappers|Division Rusca|footGun||50||3050|-3000|180
F38|Divisional gunners and sappers|Division Montrichard|footGun||122||3600|350|180
F39|Divisional gunners and sappers|Division Watrin|footGun||33||6450|4350|180
F40|Artillery park and all French guns|Army|footGun||526|28|7750|2900|180` },
] };
const HEIGHTS = {"n":33,"low":400,"unit":0.1,"z":"dgRtBGQEWwRSBEoERAREBEoEVQRhBGoEbgRwBG8EbARnBGAEVwRKBDgEHgT7A9IDrQOTA4MDeQNxA2kDYQNZA1ADUQRIBD8ENgQuBCcEJQQrBDgESARTBFgEWQRXBFMETgRJBEIEOQQtBB0EBATfA7EDhgNoA1YDTANFA0ADOgMzAyoDLAQkBBsEEwQLBAYECAQUBCYENQQ8BD0EOgQ1BC8EKQQjBBwEEwQIBPgD3gO3A4UDVwM5AycDHQMXAxQDEAMLAwQDCQQBBPkD8gPsA+gD7AP7Aw0EGQQcBBoEFQQNBAYE/gP3A+8D5wPcA8sDrwODA1ADJQMKA/oC8ALqAuYC5QLiAt4C5wPiA90D2APSA84D0QPdA+sD9AP1A/AD6QPgA9YDzAPEA7wDswOoA5YDdwNJAxgD9ALeAtACxgK/ArsCuQK4ArYCywPJA8gDxAO+A7cDswO3A78DxAPEA78DtgOrA54DkgOIA38DdgNqA1cDNwMMA+MCxgK0AqcCngKWApECjgKPAo4CswO1A7QDsAOpA58DkwOKA4gDigOIA4MDeQNsA14DTwNCAzgDLgMjAxED9QLRArECmwKMAoECdwJvAmkCZgJlAmYCnQOfA50DlwOOA4EDcANcA04DRwNDAz0DMwMmAxYDBQP3AusC4gLYAsoCtAKbAoQCcwJmAlsCUQJJAkMCPgI+Aj8ChAOEA4ADeANuA18DSgMwAxcDBQP7AvMC6QLcAswCvAKtAqICmQKRAogCfAJrAlsCTQJAAjYCLAIkAh0CGAIXAhgCZgNlA18DVgNKAzoDJAMGA+YCzQK8ArACpAKXAogCeQJsAmICWwJWAlICSwJBAjUCKAIcAhECCAL/AfgB8wHxAfEBRgNDAzwDMgMlAxQD+wLcAroCnQKIAngCawJdAk8CQgI3Ai4CKQImAiUCIgIbAhACBAL4Ae0B5AHbAdMBzQHKAcoBIwMeAxcDDAP+AusC0QKxAo8CcgJcAkoCPAIuAiACFAIKAgMC/gH9Af4B/AH2AewB4AHUAckBvwG2Aa4BqAGkAaMB/QL4AvAC5QLWAsACpQKEAmQCSQIzAiICEwIFAvkB7QHkAd0B2QHYAdkB2AHSAcgBvAGwAaUBmwGSAYkBggF+AX0B1ALQAsgCvAKrApMCdgJWAjgCIAIMAvsB7QHgAdQByQHAAbkBtgG2AbYBtQGvAaUBmQGNAYEBdwFtAWUBXgFZAVcBpQKiApsCjwJ9AmMCRQInAgwC9gHkAdUByAG8AbEBpwGeAZgBlQGVAZYBlQGOAYQBeAFrAV8BVQFLAUEBOgE1ATIBcQJvAmkCXgJLAjECEwL3AeABzAG9Aa8BpAGZAY8BhgF+AXgBdgF3AXoBeQFyAWgBWwFOAUEBNQEqASABGAESARABPwI6AjQCKQIYAv8B5AHLAbcBpgGXAYsBgQF3AW4BZgFfAVwBXAFfAWIBYQFbAVEBRAE2ASgBGwEOAQMB+QDyAO8AEgILAgMC+AHpAdMBvAGmAZMBggF1AWoBYAFXAU8BSAFEAUIBRQFJAUsBSgFEAToBLwEiARQBBgH4AOsA3wDWANAA6gHiAdkBzwHBAa4BmgGFAXMBYwFWAUsBQQE5ATMBLQErASsBLgEyATIBLgEoASABFgELAf8A8QDkANYAyAC8ALEAxAG8AbIBqAGcAY0BegFoAVYBRgE5AS4BJQEeARgBFAETARUBFwEYARUBEAEJAQEB+ADvAOQA2QDMAL8AsAChAJIAnwGWAY0BhAF5AWsBWwFKATkBKgEdARIBCQEDAf8A/AD9AP4A/wD9APcA8ADoAOAA2ADOAMUAugCvAKIAkwCCAHEAegFxAWgBXwFVAUkBOgErARsBDQEAAfYA7gDoAOUA5ADmAOcA5gDhANoA0QDHAL4AtQCsAKMAmQCOAIEAcwBhAE4AVQFMAUMBOgEwASUBGAEKAfwA7gDiANgA0QDNAMsAywDNAM4AzADGAL0AsgCnAJ0AkwCJAH8AdQBqAF4ATwA8ACkALwEmAR4BFQEMAQEB9QDoANsAzgDDALoAtACxALAAsQCzALQAsQCrAKEAlACHAHsAcABmAFsAUQBGADkAKQAWAAMACQEBAfgA7wDmAN0A0QDFALkArQCjAJsAlgCTAJQAlgCXAJcAlACOAIQAdgBoAFoATQBCADcALAAgABMAAgAAAAAA4wDaANIAyQDAALcArQChAJYAiwCCAHsAdwB1AHYAeAB6AHkAdgBvAGUAWABIADgAKgAeABIABgAAAAAAAAAAAAAAvACzAKsAogCZAJAAhwB8AHIAaABgAFoAVgBWAFgAWgBaAFkAVQBPAEUANwAnABYABwAAAAAAAAAAAAAAAAAAAAAAkwCLAIIAegBxAGgAYABWAE0ARAA9ADgANQA2ADcAOQA5ADcAMwAsACIAFQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAawBiAFkAUQBIAD8ANwAvACYAHgAYABMAEgASABQAFgAWABMADgAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARAA7ADIAKQAgABcADwAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgAVAAsAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"};
// ===== end generated =====
})();
