// Lesson 1: an order needs time. Two bridges, two divisions, one enemy on the march. Invented; the country and the numbers are those of Bavaria, April 1809.
(() => {
const { middle } = LESSONS;
const TOWN = { id: 'town', name: 'Altdorf', x: 560, y: 250 }, MILL = { id: 'mill', name: 'the mill', x: 600, y: -1750 }, BRIDGES = [TOWN, MILL], near = (t, p, r) => t.x !== undefined && Math.abs(t.x - p.x) < r && Math.abs(t.y - p.y) < r;
const toMill = a => a.orders(null, 'go', 'hold', 'attack').some(o => o.to !== 'valory' && near(o.task, MILL, 500));
LESSONS.add('order', {
  number: 1, speed: 15, title: 'Two bridges', idea: 'Send a division to a place', year: 1809, minutes: [9, 17],
  invented: 'This action is invented. Strengths, arms and marching times are those of the French and Austrian armies of 1809.',
  before: ['You are General Valory. An Austrian column is marching on the bridge at Altdorf. There is a second bridge in the south, at the mill. Nobody must cross before your army is up.',
    'Your two divisions, under Perrin and Duclos, are in camp well behind the river. You stand on the hill between them. Moret\'s hussars watch the far bank.',
    'Every order rides on a horse. Then the men must pack and fall in, and a kilometre on foot takes a quarter of an hour. So decide early.'],
  goal: 'At 10:00 your men must hold Altdorf and the mill.',
  battle: () => ({
    name: 'Two bridges', year: 1809, day: 111, start: '08:00', end: '10:05', sun: ['05:05', '19:10'], weather: [{ t: '06:00', cloud: 0.4, wind: [2, 1] }],
    about: 'Two bridges over one river, and an enemy on the march. Invented.',
    ground: { ...LESSONS.land({ size: 8000, level: 360, roll: 3, hills: [{ x: -1750, y: -350, h: 22, top: 120, side: 700 }, { x: 2100, y: -500, h: 26, top: 200, side: 1100 }, { x: -700, y: 2300, h: 24, top: 300, side: 900 }],
        ridges: [{ pts: [[750, -4000], [800, 4000]], h: -9, top: 60, front: 500, back: 500 }] }),
      water: [{ kind: 'river', name: 'the Ach', width: 22, ford: false, pts: [[820, -4000], [760, -2800], [790, -1750], [880, -900], [780, 250], [860, 1300], [740, 2600], [820, 4000]] }],
      bridges: [{ x: 780, y: 250 }, { x: 790, y: -1750 }],
      villages: [{ name: 'Altdorf', x: 560, y: 250, r: 170, houses: 38, church: 1 }, { name: 'the mill', x: 620, y: -1750, r: 90, houses: 9 }, { name: 'Hof', x: -1500, y: 1300, r: 110, houses: 14 }],
      woods: [{ density: 0.8, poly: [[-900, -900], [-300, -820], [-200, -1250], [-750, -1400]] }, { density: 0.8, poly: [[1700, 1500], [2600, 1400], [2700, 2100], [1800, 2300]] }],
      roads: [{ kind: 'high', width: 8, pts: [[-4000, 700], [-2400, 800], [-1200, 450], [400, 250], [780, 250], [2200, 500], [4000, 700]] }, { kind: 'track', width: 5, pts: [[-4000, -1700], [-2300, -1650], [-900, -1750], [400, -1750], [790, -1750], [2200, -1500], [4000, -1400]] },
        { kind: 'track', width: 5, pts: [[-1700, 620], [-1900, -400], [-1800, -1680]] }, { kind: 'track', width: 4, pts: [[330, 250], [150, -700], [350, -1750]] }] },
    villages: { Altdorf: 'altdorf', 'the mill': 'mill', Hof: 'hof' }, detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 5600, guns: 12, units: `
F-1|11th Line|Perrin|line|2|1300||-1550|950|0
F-2|25th Light|Perrin|light|2|1200||-1650|800|0
F-A1|Foot battery, 7th regiment|Perrin|footGun|||6|-1750|870|0
F-3|37th Line|Duclos|line|2|1300||-1750|-1350|0
F-4|56th Line|Duclos|line|2|1250||-1850|-1500|0
F-A2|Foot battery, 5th regiment|Duclos|footGun|||6|-1950|-1430|0
F-H|5th Hussars|Moret|lightCav|4|500||1700|-700|0` }, { men: 5800, guns: 12, units: `
A-1|Infantry regiment 15|Hohenfels|line|3|1850||3900|720|180
A-A1|Brigade battery|Hohenfels|footGun|||6|3900|720|180
A-2|Infantry regiment 20|Weyer|line|3|2100||3900|-1420|180
A-3|Infantry regiment 38|Weyer|line|2|1250||3900|-1420|180
A-A2|Brigade battery|Weyer|footGun|||6|3900|-1420|180
A-H|Light horse|Kessel|lightCav|4|450||3900|-400|180` }] },
    sides: [{ id: 'A', name: 'Your advance guard', nation: 'fr', facing: 0, base: { x: -4000, y: 0 }, aim: { text: 'Keep both bridges, at Altdorf and at the mill, until the army comes up.', places: [], keep: ['altdorf', 'mill'] },
      commanders: [['valory', 'army', null, 'General Valory', '', { at: [-1750, -350] }], ['perrin', 'division', 'valory', 'General Perrin', 'F-1 F-2 F-A1'], ['duclos', 'division', 'valory', 'General Duclos', 'F-3 F-4 F-A2'], ['moret', 'brigade', 'valory', 'Colonel Moret', 'F-H']],
      units: { grade: [['trained', '*', 'the French army of 1809: good cadres, many young soldiers']] },
      plans: { historical: { name: 'In camp', text: 'Your divisions are in camp. The hussars watch the other bank.', orders: [{ to: 'moret', task: { do: 'screen', x: 1700, y: -700, facing: 0 } }] } } },
    { id: 'B', name: 'The Austrian column', nation: 'at', facing: 180, base: { x: 4000, y: 0 }, aim: { text: 'Take the bridges before the French are up.', places: ['altdorf', 'mill'] },
      commanders: [['rosenau', 'army', null, 'General Rosenau', '', { at: [3900, -300] }], ['hohenfels', 'division', 'rosenau', 'General Hohenfels', 'A-1 A-A1'], ['weyer', 'division', 'rosenau', 'General Weyer', 'A-2 A-3 A-A2'], ['kessel', 'brigade', 'rosenau', 'Colonel Kessel', 'A-H']],
      units: { grade: [['trained', '*', 'Austrian line of 1809, armies.js']], arrives: { 'A-H': { t: '08:00' }, 'A-1': { t: '08:06' }, 'A-A1': { t: '08:16' }, 'A-2': { t: '08:22' }, 'A-3': { t: '08:38' }, 'A-A2': { t: '08:46' } } },
      plans: { historical: { name: 'Both bridges', text: 'The smaller part goes to Altdorf and holds the French there. The greater part takes the mill.', orders: [
        { to: 'kessel', task: { do: 'hold', x: 3500, y: -400, facing: 180 } }, { to: 'hohenfels', task: { do: 'attack', place: 'altdorf', effort: 0.6 } }, { to: 'weyer', task: { do: 'attack', place: 'mill', effort: 0.7 } }] } } }],
  }),
  hints: [
    { id: 'send', when: a => !a.orders(['perrin', 'duclos']).length, done: a => a.orders(['perrin', 'duclos']).length > 0, most: 2400,
      text: 'The Austrians are marching on Altdorf. Send General Perrin there now, to hold the village.', how: 'Tap Perrin, then Altdorf, then "Hold it". Then let time run.' },
    { id: 'rider', most: 480, when: a => a.orders(['perrin', 'duclos']).some(o => !o.receipt), done: a => a.orders(['perrin', 'duclos']).some(o => o.receipt) || ['perrin', 'duclos'].some(id => a.own(id).state === 'marching'),
      text: 'The gold dot is your officer with the order. He rides, he looks for the general, the men fall in: about ten minutes before the first man moves.' },
    { id: 'second', when: a => !toMill(a) && a.foes(2600, -1400, 1700, { arm: 'foot' }).length > 0, done: toMill, most: 2400,
      at: a => middle(a.foes(2600, -1400, 1700, { arm: 'foot' })),
      text: 'Troops in the south as well! Nobody can say yet how many. They can be at the mill in less than an hour. Your own men need nearly as long. Who shall hold the mill?' },
    { id: 'ride', when: a => a.t > a.v0 + 1800 && toMill(a) && a.orders(['perrin', 'duclos']).length > 1, done: a => a.orders('valory').length > 0 || BRIDGES.some(p => a.near(a.v.chief, p.x, p.y, 1100)),
      text: 'You are far from both bridges. From here each new order takes a quarter of an hour. Ride nearer to the one that worries you more.', how: 'Tap yourself, then a place, then "Ride there".', most: 600 },
    { id: 'moret', when: a => toMill(a) && a.own('moret') && a.own('moret').x > 900 && !a.orders('moret').length && a.foes(a.own('moret').x + 300, a.own('moret').y, 1000, { arm: 'foot' }).length > 0, done: a => a.orders('moret').length > 0, most: 900,
      text: 'Moret has shown you what you had to know, and now their foot is close to him. Five hundred hussars cannot stop it. Bring them back over the river.', how: 'Tap Moret, then open ground on your side of the river, then "March there".' },
    { id: 'help', when: a => a.told('help', ['perrin', 'duclos'], a.t - 600).length > 0, done: (a, from) => a.orders(null).some(o => o.given >= from), most: 480,
      text: 'One of your generals asks for help. Help takes as long to come as everything else. What is near him, and is it free?' },
  ],
  watch: (k, f) => {
    for (const p of BRIDGES) { const g = f[p.id] ||= { sent: null, in: null, foe: null }, o = k.orders().find(o => ['go', 'hold', 'attack', 'support'].includes(o.task.do) && o.to !== 'valory' && near(o.task, p, 500));
      if (o && g.sent === null) g.sent = o.given; if (g.in === null && k.count(p.x, p.y, 260, k.side, 'foot') > 500) g.in = k.b.now; if (g.foe === null && k.count(p.x + 180, p.y, 600, k.foe, 'foot') > 300) g.foe = k.b.now; }
  },
  ends: (k, f, last) => { if (k.b.now < WAR.clockTime('10:00') && !last) return null; const a = k.keeps(TOWN.x, TOWN.y, 260), c = k.keeps(MILL.x, MILL.y, 260); return { won: a && c, town: a, mill: c }; },
  judge: (k, f, e, w) => {
    const well = [], badly = [];
    for (const p of BRIDGES) { const g = f[p.id];
      if (g.sent === null) badly.push(`You sent nobody to ${p.name}.`);
      else if (g.in === null) badly.push(`Your order for ${p.name} went out at ${w.clock(g.sent)}. Nobody was there in time.`);
      else if (g.foe !== null && g.in > g.foe) badly.push(`Your men came to ${p.name} at ${w.clock(g.in)}, ${w.minutes(g.in - g.foe)} after the Austrians.`);
      else well.push(`The order for ${p.name} went out at ${w.clock(g.sent)}, and your men stood there at ${w.clock(g.in)}${g.foe === null ? '' : `, ${w.minutes(g.foe - g.in)} before the Austrians were near`}.`);
      if (g.in !== null && !(p.id === 'town' ? e.town : e.mill)) badly.push(`But ${p.name} was not held to the end.`); }
    return { title: e.won ? 'Both bridges are yours' : e.town || e.mill ? 'One bridge is lost' : 'Both bridges are lost', well, badly };
  },
  why: 'A general is always half an hour ahead of his men. What you order now will happen when the enemy is somewhere else, so order for the place where he will be.',
  history: { text: 'At Eylau, in February 1807, Napoleon needed Marshal Ney on the field. The officer with the order, Fezensac, left about nine in the morning on a horse that could hardly walk and had to buy another from a soldier. He found Ney at two in the afternoon. Ney turned at once, but he came into line only as it grew dark.',
    source: 'Fezensac, Souvenirs militaires', url: 'https://www.gutenberg.org/ebooks/30363' },
});
})();
