// Lesson 2: a line behind the crest loses half as much as one on the slope. 32 guns, a guard for them (without it the battery rides away from foot), two attacks one after the other. Invented; names of generals too. Ground, strengths and hours are balanced with tools/check.js: after a change run it.
(() => {
const { middle } = LESSONS;
const hid = (a, id) => a.orders(id, 'hold').some(o => o.task.behind);
// has this man an order towards the north (1) or the south (-1) end of the ridge?
const to = (a, id, side) => a.orders(id).some(o => o.task.who === (side > 0 ? 'ashby' : 'lockhart') || (o.task.y ?? 0) * side > 250);
LESSONS.add('ridge', {
  number: 2, speed: 15, title: 'The far slope', idea: 'Hold a ridge and use its far slope', year: 1811, minutes: [9, 17],
  invented: 'This action is invented. The regiments are those of a division of 1811; strengths and ranges are those of the time.',
  before: ['You are General Penrose, with a British and Portuguese division on a bare ridge. The French have brought up 32 guns in the night, and behind them stand two columns of foot.',
    'Your front brigades, under Ashby and Lockhart, stand on the open slope and are under fire already. Barros and his Portuguese wait behind, on the road.',
    'A cannon ball does not reach men behind a crest.'],
  goal: 'At 10:05 both heights must be yours, and you must not have lost more than 700 men, one in eight.',
  battle: () => ({
    name: 'The far slope', year: 1811, day: 250, start: '08:00', end: '10:10', sun: ['05:40', '18:30'], weather: [{ t: '06:00', cloud: 0.2, wind: [1, 2] }],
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
B-8|21st Portuguese Line|Barros|line|2|1000||-1000|-60|0` }, { men: 5000, guns: 32, units: `
F-A1|Reserve battery, 12-pounders|Sorel|heavyGun|||8|780|300|180
F-A2|Foot battery, 3rd regiment|Sorel|footGun|||8|790|100|180
F-A4|Reserve battery, 12-pounders|Sorel|heavyGun|||8|790|-100|180
F-A3|Foot battery, 6th regiment|Sorel|footGun|||8|780|-300|180
F-G|Grenadiers, guard of the guns|Sorel|grenadier|2|1000||930|0|180
F-1|36th Line|Lacombe|line|2|1000||2000|800|180
F-2|2nd Light|Lacombe|light|2|880||2100|800|180
F-3|47th Line|Vernet|line|2|1080||2000|-900|180
F-4|70th Line|Vernet|line|1|500||2100|-900|180` }] },
    sides: [{ id: 'A', name: 'Your division', nation: 'uk', facing: 0, base: { x: -4000, y: 300 }, aim: { text: 'Keep the ridge.', places: [], keep: ['north', 'south'] },
      commanders: [['penrose', 'army', null, 'General Penrose', '', { at: [-120, 0] }], ['ashby', 'division', 'penrose', 'General Ashby', 'B-1 B-2 B-3 B-A1'], ['lockhart', 'division', 'penrose', 'General Lockhart', 'B-4 B-5 B-6 B-A2'], ['barros', 'division', 'penrose', 'General Barros', 'B-7 B-8']],
      units: { nation: [['pt', 'B-7 B-8']], grade: [['trained', '*', 'armies.js']] },
      plans: { historical: { name: 'On the open slope', text: 'Your men stand where the night found them.', orders: [] } } },
    { id: 'B', name: 'The French', nation: 'fr', facing: 180, base: { x: 4000, y: -500 }, aim: { text: 'Take the ridge.', places: ['north', 'south'] },
      commanders: [['castel', 'army', null, 'General Castel', '', { at: [2000, 0] }], ['sorel', 'division', 'castel', 'General Sorel', 'F-A1 F-A2 F-A3 F-A4 F-G'], ['lacombe', 'division', 'castel', 'General Lacombe', 'F-1 F-2'], ['vernet', 'division', 'castel', 'General Vernet', 'F-3 F-4']],
      units: { set: { 'F-A1': { form: 'battery' }, 'F-A2': { form: 'battery' }, 'F-A3': { form: 'battery' }, 'F-A4': { form: 'battery' } }, grade: [['trained', '*', 'armies.js']] },
      plans: { historical: { name: 'Guns, then columns', text: 'First the guns, then one height after the other.', orders: [
        { to: 'sorel', task: { do: 'hold', x: 780, y: 0, facing: 180, width: 900 } }, { to: 'lacombe', task: { do: 'go', x: 1350, y: 700, facing: 180 } }, { to: 'vernet', task: { do: 'go', x: 1400, y: -750, facing: 180 } },
        { to: 'lacombe', when: { kind: 'at', t: '08:30' }, task: { do: 'attack', place: 'north', effort: 0.7 } }, { to: 'vernet', when: { kind: 'at', t: '09:05' }, task: { do: 'attack', place: 'south', effort: 0.7 } }] } } }],
  }),
  hints: [
    { id: 'hide', when: a => !hid(a, 'ashby') || !hid(a, 'lockhart'), done: a => hid(a, 'ashby') && hid(a, 'lockhart'), most: 2700,
      text: a => hid(a, 'ashby') ? 'And Lockhart too: behind the crest of the south height.' : 'Your men stand in the open under 32 guns. Take Ashby and Lockhart out of sight, behind the crest. They come up again by themselves when the French foot is near.',
      how: a => hid(a, 'ashby') ? 'Tap Lockhart, then the south height, then "More", and farther down "Hide behind the crest".' : 'Tap Ashby, then the north height, then "More", and farther down "Hide behind the crest".' },
    { id: 'barros', when: a => a.t > a.v0 + 240 && !a.orders('barros').length, done: a => a.orders('barros').length > 0, most: 1500,
      text: 'Barros is too far back to help anybody. Bring him up close behind the middle of the ridge, out of sight.', how: 'Tap Barros, then the ground just behind the ridge, near you, then "March there".' },
    { id: 'north', when: a => a.t > a.v0 + 1200 && a.foes(480, 650, 560, { arm: 'foot' }).length > 0, done: a => to(a, 'barros', 1), most: 1500,
      at: a => middle(a.foes(480, 650, 560, { arm: 'foot' })), text: 'French columns are coming at the north height. Now you know where: send Barros there, but behind the crest as well.', how: 'Tap Barros, then the ridge a little south of Ashby, then "More" and "Hide behind the crest".' },
    { id: 'south', when: a => a.t > a.v0 + 3000 && a.foes(480, -650, 560, { arm: 'foot' }).length > 0, done: a => to(a, 'barros', -1), most: 900,
      at: a => middle(a.foes(480, -650, 560, { arm: 'foot' })), text: 'A second attack, at the south height. Is the north safe enough? Then Barros should go over, behind the ridge, where nobody sees him.' },
    { id: 'stay', when: a => a.told('enemy-breaks', null, a.t - 200).length > 0, done: (a, from) => a.t - from > 360, most: 400,
      text: 'They are running down the slope. Let them go: down there the guns are waiting for you.' },
  ],
  watch: (k, f) => {
    const b = k.b, lost = k.lost(k.side).n, hidden = ['ashby', 'lockhart'].filter(id => { const t = b.commanders.get(id).task; return t && t.behind; }).length;
    if (hidden === 2 && !f.hid) { f.hid = b.now; f.before = lost; } if (!f.met && k.count(350, 650, 380, k.foe, 'foot') + k.count(350, -650, 380, k.foe, 'foot') > 300) { f.met = b.now; f.guns = lost; }
    if (!f.down && ['ashby', 'lockhart', 'barros'].some(id => { const m = k.middle(id); return m && m.x > 450; })) f.down = b.now;
  },
  ends: (k, f, last) => { if (!last && !k.decided() && k.b.now < WAR.clockTime('10:05')) return null; const a = k.keeps(0, 650, 340), c = k.keeps(0, -650, 340); const cost = k.lost(k.side).n; return { won: (k.b.sides[1].state !== 'fighting' || a && c) && cost <= 700, cost, a, c, firm: k.firm(0), lost: k.lost(0).share }; },
  judge: (k, f, e, w) => {
    const well = [], badly = [], guns = f.guns ?? k.lost(k.side).n;
    if (f.hid && f.hid < k.b.start + 2100) well.push(`At ${w.clock(f.hid)} your front went behind the crest. In the whole cannonade you lost only ${w.men(guns)} men.`); else if (f.hid) badly.push(`Your front went behind the crest only at ${w.clock(f.hid)}. Until then the guns had cost you ${w.men(f.before)} men.`);
    else badly.push(`Your front stayed on the open slope. The guns alone cost you ${w.men(guns)} men before the French foot had fired a shot.`);
    if (f.down) badly.push(`At ${w.clock(f.down)} your men were down on the plain, in front of the guns, and no longer on the ridge.`);
    if (e.a && e.c) well.push('Both heights are yours.'); else badly.push(e.a ? 'The south height was lost.' : e.c ? 'The north height was lost.' : 'Both heights were lost.');
    if (e.cost > 700) badly.push(`You lost ${w.above(e.cost, 700)} men, more than you could spare.`); else well.push(`It cost you ${w.men(e.cost)} men.`);
    return { title: e.won ? f.hid ? 'The ridge is yours, at a fair price' : 'The ridge is yours, but it was luck' : e.a && e.c ? 'The ridge is held, at too high a price' : 'The ridge is lost', well, badly };
  },
  why: 'Guns kill what they see. A line behind the crest is fresh when the enemy arrives out of breath at the top, and he does not know where it stands until it fires.',
  history: { text: 'At Bussaco, on 27 September 1810, two battalions of Craufurd\'s Light Division lay in a hollow road behind the edge of the slope. The French saw only skirmishers and guns. When their columns were twenty yards from the top, Craufurd waved his hat; the line stood up and fired at ten paces. The columns broke and went down the hill. Near the bottom the French guns began to play on the pursuers.',
    source: 'Oman, A History of the Peninsular War, vol. III', url: 'https://www.gutenberg.org/ebooks/55231' },
});
})();
