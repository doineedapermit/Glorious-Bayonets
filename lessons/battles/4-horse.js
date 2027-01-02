(() => {
LESSONS.add('horse', {
  number: 4, title: 'Horse and guns', idea: 'Horse against squares, then with guns', year: 1812, minutes: [10, 18],
  invented: '', before: [], goal: '',
  battle: () => ({
    name: 'Horse and guns', year: 1812, day: 227, start: '14:00', end: '16:05', sun: ['04:50', '19:30'], weather: [{ t: '06:00', cloud: 0.2, wind: [2, 1] }],
    about: '', ground: { ...LESSONS.land({ size: 8000, level: 200, roll: 2.5, hills: [{ x: -1500, y: 900, h: 12, top: 200, side: 900 }] }),
      villages: [{ name: 'Krasnaya', x: -2900, y: 0, r: 130, houses: 20, church: 1 }, { name: 'Korytnya', x: 2900, y: 100, r: 130, houses: 20 }],
      woods: [{ density: 0.85, poly: [[2200, 300], [3200, 350], [3200, 1500], [2300, 1400]] }, { density: 0.85, poly: [[2200, -250], [3200, -200], [3200, -1500], [2300, -1400]] }],
      roads: [{ kind: 'high', width: 10, pts: [[-4000, 0], [-2900, 0], [0, 40], [2900, 100], [4000, 100]] }] },
    villages: { Krasnaya: 'krasnaya', Korytnya: 'korytnya' }, places: [], detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 3500, guns: 12, units: `
F-1|7th Dragoons|Valmont|heavyCav|4|560||-1500|800|0
F-2|23rd Dragoons|Valmont|heavyCav|4|540||-1500|600|0
F-3|5th Cuirassiers|Tessier|heavyCav|4|560||-1700|-500|0
F-4|8th Cuirassiers|Tessier|heavyCav|4|540||-1700|-700|0
F-5|24th Light|Brunet|light|2|1150||-1900|120|0
F-A1|Horse battery, 2nd regiment|Brunet|horseGun|||6|-2050|60|0
F-A2|Horse battery, 4th regiment|Brunet|horseGun|||6|-2050|-60|0` }, { men: 4000, guns: 0, units: `
R-1|Vilna Infantry|Belov|line|2|1100||300|250|180
R-2|Simbirsk Infantry|Belov|line|2|1100||300|-150|180
R-3|Poltava Infantry|Belov|line|2|1050||520|40|180` }] },
    sides: [{ id: 'A', name: 'Your horse', nation: 'fr', facing: 0, base: { x: -4000, y: 0 }, aim: { text: 'Stop them.', places: ['korytnya'], keep: [] },
      commanders: [['delmas', 'army', null, 'General Delmas', '', { at: [-1400, 100] }], ['valmont', 'division', 'delmas', 'General Valmont', 'F-1 F-2'], ['tessier', 'division', 'delmas', 'General Tessier', 'F-3 F-4'], ['brunet', 'division', 'delmas', 'General Brunet', 'F-5 F-A1 F-A2']],
      units: { grade: [['trained', '*', 'armies.js']] }, plans: { historical: { name: '', text: '', orders: [] } } },
    { id: 'B', name: 'The Russian rearguard', nation: 'ru', facing: 180, base: { x: 4000, y: 100 }, aim: { text: 'Get to the wood.', places: ['korytnya'] },
      commanders: [['neledinsky', 'army', null, 'General Voronin', '', { at: [500, 30] }], ['belov', 'division', 'neledinsky', 'General Belov', 'R-1 R-2 R-3']],
      units: { grade: [['young', '*', 'a division of recruits']] }, plans: { historical: { name: '', text: '', orders: [{ to: 'belov', task: { do: 'hold', x: 300, y: 40, facing: 180, form: 'squares' } }] } } }],
  }),
  hints: [], watch: () => {},
  ends: (k, f, last) => { const lost = k.lost(1, true).share, firm = k.firm(1), p = k.middle('belov'); if (!last && firm > 0.4 && k.b.now < WAR.clockTime('16:00')) return null; return { won: firm <= 0.4, firm, lost, x: p && p.x }; },
  judge: () => ({ title: '', well: [], badly: [] }), why: '', history: { text: '', source: '' },
});
})();
