// Lesson 6: a bank of earth that faces one way. The flank march takes forty minutes, the front must be held meanwhile and attack when the flank strikes. Invented; names of generals too. Ground, strengths and hours are balanced with tools/check.js: after a change run it.
(() => {
const { middle } = LESSONS;
const there = a => a.near(a.own('hohenfels'), 950, 1400, 420) || a.near(a.own('hohenfels'), 900, 900, 600);
LESSONS.add('flank', {
  number: 6, speed: 15, title: 'Front and flank', idea: 'Attack a flank while the front is held', year: 1809, minutes: [9, 17],
  invented: 'This action is invented. Regiments and strengths are those of Austrian and French troops of 1809.',
  before: ['You are General Hartig, with an Austrian corps. Two French divisions stand on the long hill, and in front of them lies a bank of earth that they threw up in the night.',
    'Kolbitz stands before the hill with most of the guns. Hohenfels is on the left, hidden by a wood. Auers and his grenadiers are in the second line.',
    'The bank looks west. To the north, by the chapel of Sankt Veit, the hill is open.'],
  goal: 'At 12:40 the long hill must be yours, and you must not have lost more than 800 men, one in ten.',
  battle: () => ({
    name: 'Front and flank', year: 1809, day: 140, start: '10:00', end: '12:45', sun: ['04:20', '19:40'], weather: [{ t: '06:00', cloud: 0.3, wind: [2, 1] }],
    about: 'A strong front, and an open flank. Invented.', ground: { ...LESSONS.land({ size: 8000, level: 250, roll: 2, ridges: [{ pts: [[900, -700], [800, 200], [900, 800]], h: 30, top: 120, front: 450, back: 600 }, { pts: [[-700, 1000], [100, 1050], [600, 1000]], h: 18, top: 80, front: 350, back: 350 }] }),
      villages: [{ name: 'Lindach', x: -1500, y: -200, r: 120, houses: 18, church: 1 }, { name: 'Höchstadt', x: 2100, y: 0, r: 130, houses: 20 }, { name: 'Sankt Veit', x: 950, y: 1400, r: 90, houses: 8, church: 1 }],
      woods: [{ density: 0.85, poly: [[-500, 800], [450, 780], [500, 1180], [-450, 1230]] }, { density: 0.85, poly: [[200, -1400], [1200, -1300], [1300, -2000], [100, -2100]] }],
      roads: [{ kind: 'high', width: 8, pts: [[-4000, -300], [-1500, -200], [830, 0], [2100, 0], [4000, 100]] }, { kind: 'track', width: 5, pts: [[-1500, -200], [-1200, 1100], [-200, 1450], [950, 1400], [1900, 900], [2100, 0]] }] },
    also: { works: [{ kind: 'work', name: 'Breastwork, north', height: 1.2, pts: [[795, 30], [795, 560]] }, { kind: 'work', name: 'Breastwork, south', height: 1.2, pts: [[825, -680], [825, -120]] }] },
    villages: { Lindach: 'lindach', Höchstadt: 'hoechstadt', 'Sankt Veit': 'sankt-veit' }, places: [['hill', 'the long hill', 840, 50, 380]], detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 7600, guns: 22, units: `
A-1|Infantry regiment 4|Kolbitz|line|3|2250||-900|100|0
A-A1|Brigade battery|Kolbitz|footGun|||8|-850|-100|0
A-A3|Position battery|Kolbitz|heavyGun|||6|-850|250|0
A-2|Infantry regiment 49|Hohenfels|line|3|2500||-900|1250|0
A-A2|Cavalry battery|Hohenfels|horseGun|||8|-1050|1200|0
A-3|Grenadiers|Auers|grenadier|3|1800||-1400|-350|0
A-H|Light horse|Kessel|lightCav|8|850||-1600|-800|0` }, { men: 5100, guns: 16, units: `
F-1|19th Line|Lacombe|line|3|1700||800|250|180
F-2|56th Line|Lacombe|line|2|900||1050|200|180
F-A1|12-pounder battery|Lacombe|heavyGun|||8|800|100|180
F-3|93rd Line|Vernet|line|3|1700||830|-450|180
F-4|2nd Line|Vernet|line|1|560||1100|-450|180
F-A2|12-pounder battery|Vernet|heavyGun|||8|830|-300|180` }] },
    sides: [{ id: 'A', name: 'Your Austrian corps', nation: 'at', facing: 0, base: { x: -4000, y: -300 }, aim: { text: 'Take the long hill.', places: ['hill'], keep: [] },
      commanders: [['hartig', 'army', null, 'General Hartig', '', { at: [-900, 500] }], ['kolbitz', 'division', 'hartig', 'General Kolbitz', 'A-1 A-A1 A-A3'], ['hohenfels', 'division', 'hartig', 'General Hohenfels', 'A-2 A-A2'], ['auers', 'division', 'hartig', 'General Auers', 'A-3'], ['kessel', 'brigade', 'hartig', 'Colonel Kessel', 'A-H']],
      units: { grade: [['trained', '*', 'armies.js'], ['veteran', 'A-3', 'grenadiers']] }, plans: { historical: { name: 'Before the hill', text: 'Only the light horse has its post.', orders: [{ to: 'kessel', task: { do: 'hold', x: -900, y: -900, facing: 0 } }] } } },
    { id: 'B', name: 'The French', nation: 'fr', facing: 180, base: { x: 4000, y: 100 }, aim: { text: 'Hold the hill.', places: [], keep: ['hill'] },
      commanders: [['castel', 'army', null, 'General Castel', '', { at: [1150, 0] }], ['lacombe', 'division', 'castel', 'General Lacombe', 'F-1 F-2 F-A1'], ['vernet', 'division', 'castel', 'General Vernet', 'F-3 F-4 F-A2']],
      units: { grade: [['trained', '*', 'armies.js']] }, plans: { historical: { name: 'Hold the hill', text: 'Behind the bank.', orders: [{ to: 'lacombe', task: { do: 'hold', x: 820, y: 300, facing: 180 } }, { to: 'vernet', task: { do: 'hold', x: 850, y: -400, facing: 180 } }] } } }],
  }),
  hints: [
    { id: 'round', when: a => !a.orders('hohenfels').length, done: a => a.orders('hohenfels').length > 0, most: 2400,
      at: () => ({ x: 950, y: 1400 }), text: 'Straight at that bank is the bloody way. Send Hohenfels round behind the wood to Sankt Veit. From there he looks along their line from its open end.', how: 'Tap Hohenfels, then Sankt Veit, then "March there".' },
    { id: 'pin', when: a => a.orders('hohenfels').length > 0 && !a.orders('kolbitz').length, done: a => a.orders('kolbitz').length > 0, most: 1200,
      text: 'If nobody troubles their front, they will simply turn round and meet him. Send Kolbitz forward to hold, half-way to the hill: near enough for his guns, too far for their muskets.', how: 'Tap Kolbitz, then the road half-way to the hill, then "Hold it".' },
    { id: 'auers', when: a => a.orders('kolbitz').length > 0 && !a.orders('auers').length && a.near(a.own('auers'), -1400, -350, 400), done: a => a.orders('auers').length > 0, most: 1200,
      text: 'Auers is more than two kilometres from the hill. Bring his grenadiers up behind Kolbitz now, and they will be at hand when you need them.', how: 'Tap Auers, then open ground a little behind Kolbitz, then "March there".' },
    { id: 'ride', when: a => a.orders('hohenfels', 'go').length > 0 && a.orders('kolbitz').length > 0 && a.t > a.v0 + 600 && !a.near(a.v.chief, 950, 1400, 700), done: a => a.orders('hartig').length > 0 || a.near(a.v.chief, 950, 1400, 700), most: 1200,
      text: 'The moment will be decided at Sankt Veit. Ride there yourself, and Hohenfels has your word at once and not after a quarter of an hour.', how: 'Tap yourself, then Sankt Veit, then "Ride there".' },
    { id: 'soon', when: a => a.orders('hohenfels', 'attack').length > 0 && !there(a) && !a.orders('hohenfels', 'attack').some(o => a.t - o.given > 1500), done: a => there(a) || (l => l[l.length - 1].task.do === 'go')(a.orders('hohenfels')), most: 900,
      text: 'Hohenfels is not at Sankt Veit yet. Told to attack now, he turns off the road and goes straight for the hill. Let him get there first.' },
    { id: 'strike', when: a => a.near(a.own('hohenfels'), 950, 1400, 420) && !a.orders('hohenfels', 'attack').length, done: a => a.orders('hohenfels', 'attack').length > 0, most: 2400,
      at: () => ({ x: 860, y: 250 }), text: 'Hohenfels is there, and their line lies open before him. He is to attack the long hill.' },
    { id: 'front', when: a => a.orders('hohenfels', 'attack').some(o => a.t - o.given > 480) && a.near(a.own('hohenfels'), 900, 900, 950) && !['kolbitz', 'auers'].every(id => a.orders(id, 'attack').length), done: a => ['kolbitz', 'auers'].every(id => a.orders(id, 'attack').length), most: 1500,
      text: 'Now the front as well, both Kolbitz and Auers. They need half an hour to get there, and by then the French must look two ways at once.', how: 'Tap Kolbitz, then the north half of the bank, then "Attack". Then Auers and the south half.' },
    { id: 'south', when: a => a.near(a.own('hohenfels'), 850, 150, 480) && a.foes(900, -400, 330, { arm: 'foot' }).length > 0, done: a => a.orders('hohenfels', 'attack').some(o => (o.task.y ?? 0) < -150) || !a.foes(900, -400, 330, { arm: 'foot' }).length, most: 1500,
      at: a => middle(a.foes(900, -400, 330, { arm: 'foot' })), text: 'Hohenfels is on the hill. But the French still stand on the south half of it. Do not give them time to turn: he is to go on along the hill and attack them from the side.', how: 'Tap Hohenfels, then the French on the south half, then "Attack".' },
  ],
  watch: (k, f) => {
    const b = k.b, at = (id, x, y, r) => { const m = k.middle(id); return !!m && (m.x - x) * (m.x - x) + (m.y - y) * (m.y - y) < r * r; };
    if (!f.chapel && at('hohenfels', 950, 1400, 420)) f.chapel = b.now; if (!f.side && f.chapel && at('hohenfels', 860, 200, 800)) f.side = b.now;
    if (!f.front && ['kolbitz', 'auers'].some(id => { const m = k.middle(id); return m && m.x > 450; })) { f.front = b.now; f.before = k.lost(k.side).n; } if (!f.pin && k.orders('kolbitz', 'hold', 'go', 'attack').length) f.pin = b.now;
    if (!f.rode && (c => (c.x - 950) * (c.x - 950) + (c.y - 1400) * (c.y - 1400) < 490000)(b.commanders.get('hartig'))) f.rode = b.now;
  },
  ends: (k, f, last) => { const h = k.holds(840, 50, 400); if (!last && !(h === k.side && k.decided()) && k.b.now < WAR.clockTime('12:40')) return null; const cost = k.lost(k.side).n; return { won: h === k.side && cost <= 800, cost, h, firm: k.firm(0), lost: k.lost(0).share, his: k.firm(1) }; },
  judge: (k, f, e, w) => {
    const well = [], badly = [];
    if (!f.chapel) badly.push(f.front ? 'You went straight at the bank, where they wanted you.' : 'Nobody went round to the open end of their line.'); else well.push(`At ${w.clock(f.chapel)} Hohenfels stood at the open end of their line.`);
    if (f.rode && f.chapel) well.push('You were there yourself, and your order cost no time.');
    if (f.chapel && !f.side) badly.push('But he did not strike in time.');
    if (f.side && !f.front) badly.push('Nobody attacked their front at the same time, so they could turn against him.');
    if (f.side && f.front) { const d = f.front - f.side; if (d < -900) badly.push(`Your front attacked ${w.minutes(-d)} before the flank. It had to take the whole fire alone.`); else if (d > 2100) badly.push(`Your front came ${w.minutes(d)} after the flank. That was too late to divide them.`); else well.push('Front and flank struck together.'); }
    if (!e.won && f.side && f.front && k.firm('vernet') > 0.5 && e.h !== k.side) badly.push('The French on the south half of the hill were never driven off. An attack must go on until the last of them is gone.');
    if (e.cost > 800) badly.push(`You lost ${w.above(e.cost, 800)} men, more than you could spare.`); else well.push(`It cost you ${w.men(e.cost)} men, the French ${w.men(k.lost(k.foe).n)}.`);
    return { title: e.won ? 'The long hill is yours' : e.h === k.side ? 'The hill is taken, at too high a price' : e.h === null ? 'The hill is still fought over' : 'The French still hold the hill', well, badly };
  },
  why: 'A line can fire only to its front. Struck from the end, one battalion after the other fights alone against many. But this works only as long as the rest of the line is held fast and cannot turn.',
  history: { text: 'At Salamanca, on 22 July 1812, Wellington saw that the French left had marched too far from the rest. He rode some four kilometres to Pakenham\'s hidden division and gave him the order himself. Pakenham struck the head of the French column while it was still marching, and Leith attacked the next division in front. In forty minutes the French left had ceased to exist.',
    source: 'Oman, A History of the Peninsular War, vol. V; Grattan, Adventures with the Connaught Rangers', url: 'https://www.gutenberg.org/ebooks/62291' },
});
})();
