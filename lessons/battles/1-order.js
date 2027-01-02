// Lesson 1: an order needs time. Two bridges, two divisions, one enemy on the march. Invented; the country and the numbers are those of Bavaria, April 1809.
(() => {
const W = LESSONS.words, TOWN = { x: 560, y: 250, r: 190 }, MILL = { x: 600, y: -1750, r: 170 };
LESSONS.add('order', {
  number: 1, title: 'Two bridges', idea: 'Send a division to a place', year: 1809, minutes: [10, 18],
  invented: 'This action is invented. Strengths, arms and marching times are those of the French and Austrian armies of 1809.',
  before: ['You are General Valory. An Austrian column is marching on the river, and you have to keep both bridges, at Altdorf and at the mill, until the army comes up.',
    'Your two divisions, Perrin and Duclos, camp well behind the river. You stand on a hill between them.',
    'An officer must ride to each man, the man must get his troops ready, and a mile on foot takes 25 minutes. Order early.'],
  goal: 'At 10:15 your men must stand in Altdorf and at the mill.',
  battle: () => ({
    name: 'Two bridges', year: 1809, day: 111, start: '08:00', end: '10:20', sun: ['05:05', '19:10'], weather: [{ t: '06:00', cloud: 0.4, wind: [2, 1] }],
    about: 'Two bridges over one river, and an enemy on the march. Invented.',
    ground: { ...LESSONS.land({ size: 8000, level: 360, roll: 3, hills: [{ x: -1750, y: -350, h: 22, top: 120, side: 700 }, { x: 2100, y: -500, h: 26, top: 200, side: 1100 }, { x: -700, y: 2300, h: 24, top: 300, side: 900 }],
        ridges: [{ pts: [[750, -4000], [800, 4000]], h: -9, top: 60, front: 500, back: 500 }] }),
      water: [{ kind: 'river', name: 'the Ach', width: 22, ford: false, pts: [[820, -4000], [760, -2800], [790, -1750], [880, -900], [780, 250], [860, 1300], [740, 2600], [820, 4000]] }],
      bridges: [{ x: 780, y: 250 }, { x: 790, y: -1750 }],
      villages: [{ name: 'Altdorf', x: 560, y: 250, r: 170, houses: 38, church: 1 }, { name: 'the mill', x: 620, y: -1750, r: 90, houses: 9 }, { name: 'Hof', x: -1500, y: 1300, r: 110, houses: 14 }],
      woods: [{ density: 0.8, poly: [[-900, -900], [-300, -820], [-200, -1250], [-750, -1400]] }, { density: 0.8, poly: [[1700, 1500], [2600, 1400], [2700, 2100], [1800, 2300]] }],
      roads: [{ kind: 'high', width: 8, pts: [[-4000, 700], [-2400, 800], [-1200, 450], [400, 250], [780, 250], [2200, 500], [4000, 700]] }, { kind: 'track', width: 5, pts: [[-4000, -1700], [-2300, -1650], [-900, -1750], [400, -1750], [790, -1750], [2200, -1500], [4000, -1400]] },
        { kind: 'track', width: 5, pts: [[-2350, 800], [-2250, -400], [-2300, -1650]] }, { kind: 'track', width: 4, pts: [[330, 250], [150, -700], [350, -1750]] }] },
    villages: { Altdorf: 'altdorf', 'the mill': 'mill', Hof: 'hof' }, detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 5600, guns: 12, units: `
F-1|11th Line|Perrin|line|2|1300||-2350|950|0
F-2|25th Light|Perrin|light|2|1200||-2450|800|0
F-A1|Foot battery, 7th regiment|Perrin|footGun|||6|-2550|870|0
F-3|37th Line|Duclos|line|2|1300||-2350|-1600|0
F-4|56th Line|Duclos|line|2|1250||-2450|-1750|0
F-A2|Foot battery, 5th regiment|Duclos|footGun|||6|-2550|-1680|0
F-H|5th Hussars|Moret|lightCav|4|500||1000|-500|0` }, { men: 7300, guns: 12, units: `
A-1|Infantry regiment 15|Hohenfels|line|3|2100||3900|720|180
A-A1|Brigade battery|Hohenfels|footGun|||6|3900|720|180
A-2|Infantry regiment 20|Wrede|line|3|2250||3900|-1420|180
A-3|Infantry regiment 38|Wrede|line|2|1400||3900|-1420|180
A-A2|Brigade battery|Wrede|footGun|||6|3900|-1420|180
A-H|Light horse|Kessel|lightCav|4|450||3900|-400|180` }] },
    sides: [{ id: 'A', name: 'Your advance guard', nation: 'fr', facing: 0, base: { x: -4000, y: 0 }, aim: { text: 'Keep both bridges, at Altdorf and at the mill, until the army comes up.', places: [], keep: ['altdorf', 'mill'] },
      commanders: [['valory', 'army', null, 'General Valory', '', { at: [-1750, -350] }], ['perrin', 'division', 'valory', 'General Perrin', 'F-1 F-2 F-A1'], ['duclos', 'division', 'valory', 'General Duclos', 'F-3 F-4 F-A2'], ['moret', 'brigade', 'valory', 'Colonel Moret', 'F-H']],
      units: { grade: [['trained', '*', 'the French army of 1809: good cadres, many young soldiers']] },
      plans: { historical: { name: 'In camp', text: 'Your divisions are in camp. The hussars watch the other bank.', orders: [{ to: 'moret', task: { do: 'screen', x: 1000, y: -500, facing: 0 } }] } } },
    { id: 'B', name: 'The Austrian column', nation: 'at', facing: 180, base: { x: 4000, y: 0 }, aim: { text: 'Take the bridges before the French are up.', places: ['altdorf', 'mill'] },
      commanders: [['lindenau', 'army', null, 'General Lindenau', '', { at: [3900, -300] }], ['hohenfels', 'division', 'lindenau', 'General Hohenfels', 'A-1 A-A1'], ['wrede', 'division', 'lindenau', 'General Weyer', 'A-2 A-3 A-A2'], ['kessel', 'brigade', 'lindenau', 'Colonel Kessel', 'A-H']],
      units: { grade: [['trained', '*', 'Austrian line of 1809, armies.js']], arrives: { 'A-H': { t: '08:10' }, 'A-1': { t: '08:22' }, 'A-A1': { t: '08:40' }, 'A-2': { t: '08:40' }, 'A-3': { t: '09:00' }, 'A-A2': { t: '09:10' } } },
      plans: { historical: { name: 'Both bridges', text: 'The smaller part goes to Altdorf and holds the French there. The greater part takes the mill.', orders: [
        { to: 'kessel', task: { do: 'screen', x: 2000, y: -500, facing: 180 } }, { to: 'hohenfels', task: { do: 'attack', place: 'altdorf', effort: 0.6 } }, { to: 'wrede', task: { do: 'attack', place: 'mill', effort: 0.7 } }] } } }],
  }),
  hints: [
    { id: 'choose', when: a => !a.orders(['perrin', 'duclos']).length, done: a => a.orders(['perrin', 'duclos']).length > 0, text: 'Tap General Perrin, then the village of Altdorf, then "Hold it". Nobody moves before he has your order.' },
  ],
  watch: (k, f, minute) => { void minute; for (const [id, p] of [['town', TOWN], ['mill', MILL]]) { const h = k.holds(p.x, p.y, p.r); if (h === 0 && !f[id]) f[id] = k.b.now; } },
  ends: (k, f, last) => { if (k.b.now < WAR.clockTime('10:15') && !last) return null; const a = k.holds(TOWN.x, TOWN.y, TOWN.r), c = k.holds(MILL.x, MILL.y, MILL.r); return { won: a === k.side && c === k.side, town: a, mill: c }; },
  judge: (k, f, e, w) => ({ title: e.won ? 'Both bridges are yours' : 'A bridge is lost', well: [], badly: [] }),
  why: '', history: { text: '', source: '' },
});
})();
