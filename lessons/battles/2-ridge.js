(() => {
const NORTH = { x: 0, y: 650, r: 330 }, SOUTH = { x: 0, y: -650, r: 330 };
LESSONS.add('ridge', {
  number: 2, title: 'The far slope', idea: 'Hold a ridge and use its far slope', year: 1810, minutes: [10, 18],
  invented: '', before: [], goal: '',
  battle: () => ({
    name: 'The far slope', year: 1811, day: 250, start: '08:00', end: '10:35', sun: ['05:40', '18:30'], weather: [{ t: '06:00', cloud: 0.2, wind: [1, 2] }],
    about: 'A bare ridge, and many French guns before it. Invented.',
    ground: { ...LESSONS.land({ size: 8000, level: 300, roll: 2, ridges: [{ pts: [[0, -2400], [-60, -1200], [30, 0], [-40, 1200], [0, 2400]], h: 52, top: 50, front: 480, back: 560 }, { pts: [[820, -900], [860, 900]], h: 14, top: 60, front: 260, back: 500 }] }),
      villages: [{ name: 'Santa Cruz', x: -1250, y: 150, r: 110, houses: 16, church: 1 }, { name: 'Casal', x: 2300, y: -300, r: 100, houses: 12 }],
      roads: [{ kind: 'track', width: 5, pts: [[-4000, 300], [-1250, 150], [0, 50], [1300, -100], [2300, -300], [4000, -500]] }, { kind: 'track', width: 4, pts: [[-620, 1900], [-560, 700], [-600, -700], [-640, -1900]] }] },
    villages: { 'Santa Cruz': 'santa-cruz', Casal: 'casal' }, places: [['north', 'the north height', 0, 650, 260], ['south', 'the south height', 0, -650, 260]], detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 6000, guns: 12, units: `
B-1|45th Foot|Ashby|line|1|620||210|850|0
B-2|88th Foot|Ashby|line|1|600||210|650|0
B-3|74th Foot|Ashby|line|1|580||210|450|0
B-A1|Foot battery, Thompson|Ashby|footGun|||6|60|650|0
B-4|5th Foot|Lockhart|line|1|600||210|-450|0
B-A2|Foot battery, Arriaga|Lockhart|footGun|||6|60|-650|0
B-5|83rd Foot|Lockhart|line|1|580||210|-650|0
B-6|94th Foot|Lockhart|line|1|560||210|-850|0
B-7|9th Portuguese Line|Barros|line|2|1050||-1000|60|0
B-8|21st Portuguese Line|Barros|line|2|1000||-1000|-60|0` }, { men: 8600, guns: 28, units: `
F-A1|Reserve battery, 12-pounders|Sorel|heavyGun|||12|780|230|180
F-A2|Foot battery, 3rd regiment|Sorel|footGun|||12|790|0|180
F-A3|Foot battery, 6th regiment|Sorel|footGun|||12|780|-230|180
F-G|Grenadiers, guard of the guns|Sorel|grenadier|2|1000||930|0|180
F-1|36th Line|Lacombe|line|2|1000||2000|800|180
F-2|2nd Light|Lacombe|light|2|880||2100|800|180
F-3|47th Line|Vernet|line|2|1080||2000|-900|180
F-4|70th Line|Vernet|line|1|500||2100|-900|180` }] },
    sides: [{ id: 'A', name: 'Your division', nation: 'uk', facing: 0, base: { x: -4000, y: 300 }, aim: { text: 'Keep the ridge.', places: [], keep: ['north', 'south'] },
      commanders: [['harcourt', 'army', null, 'General Harcourt', '', { at: [-120, 0] }], ['ashby', 'division', 'harcourt', 'General Ashby', 'B-1 B-2 B-3 B-A1'], ['lockhart', 'division', 'harcourt', 'General Lockhart', 'B-4 B-5 B-6 B-A2'], ['barros', 'division', 'harcourt', 'General Barros', 'B-7 B-8']],
      units: { nation: [['pt', 'B-7 B-8']], grade: [['trained', '*', 'armies.js']] },
      plans: { historical: { name: 'On the ridge', text: '', orders: [] } } },
    { id: 'B', name: 'The French', nation: 'fr', facing: 180, base: { x: 4000, y: -500 }, aim: { text: 'Take the ridge.', places: ['north', 'south'] },
      commanders: [['montbrun', 'army', null, 'General Castel', '', { at: [2000, 0] }], ['sorel', 'division', 'montbrun', 'General Sorel', 'F-A1 F-A2 F-A3 F-G'], ['lacombe', 'division', 'montbrun', 'General Lacombe', 'F-1 F-2'], ['vernet', 'division', 'montbrun', 'General Vernet', 'F-3 F-4']],
      units: { set: { 'F-A1': { form: 'battery' }, 'F-A2': { form: 'battery' }, 'F-A3': { form: 'battery' } }, grade: [['trained', '*', 'armies.js']] },
      plans: { historical: { name: 'Guns, then columns', text: '', orders: [
        { to: 'sorel', task: { do: 'hold', x: 780, y: 0, facing: 180, width: 900 } }, { to: 'lacombe', task: { do: 'go', x: 1350, y: 700, facing: 180 } }, { to: 'vernet', task: { do: 'go', x: 1400, y: -750, facing: 180 } },
        { to: 'lacombe', when: { kind: 'at', t: '08:45' }, task: { do: 'attack', place: 'north', effort: 0.7 } }, { to: 'vernet', when: { kind: 'at', t: '09:20' }, task: { do: 'attack', place: 'south', effort: 0.7 } }] } } }],
  }),
  hints: [], watch: () => {},
  ends: (k, f, last) => { if (!last && k.b.now < WAR.clockTime('10:30')) return null; const a = k.keeps(0, 650, 340), c = k.keeps(0, -650, 340); const cost = k.lost(k.side).n; return { won: (k.b.sides[1].state !== 'fighting' || a && c) && cost <= 700, cost, a, c, firm: k.firm(0), lost: k.lost(0).share }; },
  judge: (k, f, e) => ({ title: '', well: [], badly: [] }), why: '', history: { text: '', source: '' },
});
})();
