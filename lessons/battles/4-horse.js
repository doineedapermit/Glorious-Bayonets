// Lesson 4: squares that horse alone cannot break, guns make them waver, horse finishes them. Brunel has foot with his guns because a battery without any goes home as soon as enemy foot comes near. Invented; names of generals too. Ground, strengths and hours are balanced with tools/check.js: after a change run it.
(() => {
const { middle } = LESSONS;
const RIDERS = ['valmont', 'tessier'], weak = a => a.v.contacts.some(c => c.arm === 'foot' && ['shaken', 'routing'].includes(c.state) && a.t - c.at < 400), last = (a, ...does) => { const l = a.orders(RIDERS), o = l[l.length - 1]; return !!o && does.includes(o.task.do); };
const gunsUp = a => a.near(a.own('brunel'), 300, 40, 1000);
LESSONS.add('horse', {
  number: 4, speed: 12, title: 'Horse and guns', idea: 'Horse against squares, then with guns', year: 1812, minutes: [9, 17],
  invented: 'This action is invented, after the fight at Krasnoi on 14 August 1812. There the French had the same means and used them badly.',
  before: ['You are General Delorme, with the French advance guard. A Russian division of recruits has stopped on the open plain to cover the road. It is 3,200 men on foot, without guns and without horse.',
    'You have two divisions of heavy horse at hand. General Brunel has just come up the road with two battalions of light foot and twelve guns.',
    'Before a quarter past four the Russians will have help. Until then they are yours, if you can break them.'],
  goal: 'By 16:15 the Russian division must be broken.',
  battle: () => ({
    name: 'Horse and guns', year: 1812, day: 227, start: '14:00', end: '16:20', sun: ['04:50', '19:30'], weather: [{ t: '06:00', cloud: 0.2, wind: [2, 1] }],
    about: 'Squares on an open plain, and every means to break them but time. Invented, after Krasnoi.', ground: { ...LESSONS.land({ size: 8000, level: 200, roll: 2.5, hills: [{ x: -1500, y: 900, h: 12, top: 200, side: 900 }] }),
      villages: [{ name: 'Krasnaya', x: -2900, y: 0, r: 130, houses: 20, church: 1 }, { name: 'Korytnya', x: 2900, y: 100, r: 130, houses: 20 }],
      woods: [{ density: 0.85, poly: [[2200, 300], [3200, 350], [3200, 1500], [2300, 1400]] }, { density: 0.85, poly: [[2200, -250], [3200, -200], [3200, -1500], [2300, -1400]] }],
      roads: [{ kind: 'high', width: 10, pts: [[-4000, 0], [-2900, 0], [0, 40], [2900, 100], [4000, 100]] }] },
    villages: { Krasnaya: 'krasnaya', Korytnya: 'korytnya' }, places: [], detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 3500, guns: 12, units: `
F-1|7th Dragoons|Valmont|heavyCav|4|560||-1500|800|0
F-2|23rd Dragoons|Valmont|heavyCav|4|540||-1500|600|0
F-3|5th Cuirassiers|Tessier|heavyCav|4|560||-1700|-500|0
F-4|8th Cuirassiers|Tessier|heavyCav|4|540||-1700|-700|0
F-5|24th Light|Brunel|light|2|1150||-1350|120|0
F-A1|Horse battery, 2nd regiment|Brunel|horseGun|||6|-1500|60|0
F-A2|Horse battery, 4th regiment|Brunel|horseGun|||6|-1500|-60|0` }, { men: 3250, guns: 0, units: `
R-1|Vilna Infantry|Belov|line|2|1100||300|250|180
R-2|Simbirsk Infantry|Belov|line|2|1100||300|-150|180
R-3|Poltava Infantry|Belov|line|2|1050||520|40|180` }] },
    sides: [{ id: 'A', name: 'Your horse', nation: 'fr', facing: 0, base: { x: -4000, y: 0 }, aim: { text: 'Break the Russian division before help comes.', places: [], keep: [] },
      commanders: [['delorme', 'army', null, 'General Delorme', '', { at: [-1000, 380] }], ['valmont', 'division', 'delorme', 'General Valmont', 'F-1 F-2'], ['tessier', 'division', 'delorme', 'General Tessier', 'F-3 F-4'], ['brunel', 'division', 'delorme', 'General Brunel', 'F-5 F-A1 F-A2']],
      units: { grade: [['trained', '*', 'armies.js']] }, plans: { historical: { name: 'On the plain', text: 'Horse on both sides, foot and guns on the road.', orders: [] } } },
    { id: 'B', name: 'The Russian rearguard', nation: 'ru', facing: 180, base: { x: 4000, y: 100 }, aim: { text: 'Get to the wood.', places: ['korytnya'] },
      commanders: [['voronin', 'army', null, 'General Voronin', '', { at: [500, 30] }], ['belov', 'division', 'voronin', 'General Belov', 'R-1 R-2 R-3']],
      units: { grade: [['young', '*', 'a division of recruits']] }, plans: { historical: { name: 'Stand', text: 'In squares across the road.', orders: [{ to: 'belov', task: { do: 'hold', x: 300, y: 40, facing: 180, form: 'squares' } }] } } }],
  }),
  hints: [
    { id: 'guns', when: a => !a.orders('brunel').length, done: a => a.orders('brunel').length > 0, off: a => last(a, 'attack', 'pursue') && a.t > a.v0 + 900, most: 2400,
      text: 'They form squares as soon as your horse comes near, and no horse runs onto bayonets. Order Brunel to attack them: guns first, then horse.', how: 'Tap Brunel, then the Russians, then "Attack".' },
    { id: 'pin', when: a => a.orders('brunel').length > 0 && !a.orders(RIDERS).length, done: a => a.orders(RIDERS).length > 0, most: 1200,
      text: 'Keep your horse in their sight, half a kilometre away, on both sides. As long as it stands there they must stay in squares, and a square is the best target a gunner can wish for.', how: 'Tap Valmont, then open ground beside the Russians, then "March there". Tessier on the other side.' },
    { id: 'early', when: a => last(a, 'attack', 'pursue') && RIDERS.some(id => a.near(a.own(id), 350, 40, 750)) && !gunsUp(a) && !weak(a), done: a => gunsUp(a) || weak(a) || last(a, 'go', 'hold', 'withdraw', 'support'), most: 1800,
      text: a => `The squares stand firm. Your riders can only trot round them, tire their horses and be shot at, and every minute brings help nearer to them. Call them back half a kilometre ${a.orders('brunel').length ? 'and let the guns speak first.' : 'and send Brunel to attack: his guns must speak first.'}`, how: 'Tap Valmont, then open ground away from the squares, then "March there". The same for Tessier.' },
    { id: 'now', when: a => gunsUp(a) && weak(a), done: (a, from) => a.orders(RIDERS, 'attack').some(o => o.given >= from - 120), off: a => !weak(a), most: 1500,
      at: a => middle(a.v.contacts.filter(c => c.arm === 'foot' && ['shaken', 'routing'].includes(c.state) && a.t - c.at < 400)), text: 'A battalion is wavering! Now, before it finds its feet: both divisions of horse are to attack.', how: 'Tap Valmont, then the Russians, then "Attack". Then Tessier.' },
    { id: 'again', when: a => a.orders(RIDERS, 'attack').length > 0 && a.told('enemy-breaks', null, a.t - 300).length > 0, done: (a, from) => a.t - from > 300, most: 360,
      text: 'One is broken. Those beside it have seen it. Keep the pressure on: guns and horse together, until the last one goes.' },
  ],
  watch: (k, f) => {
    const b = k.b, g = b.units.filter(u => u.side === k.side && u.arm === 'guns'), c = k.b.sides[k.foe];
    if (!f.fire && g.some(u => b.now - u.firedAt < 90 && k.count(u.x, u.y, 800, k.foe, 'foot') > 0)) f.fire = b.now; void c;
    const a = k.orders(RIDERS, 'attack'); if (a.length && !f.charge) f.charge = a[0].given;
    if (!f.broke && b.units.some(u => u.side === k.foe && ['routing', 'rallying', 'gone'].includes(u.state))) { f.broke = b.now; f.near = RIDERS.filter(id => { const m = k.middle(id); return m && Math.abs(m.x - 400) < 900 && Math.abs(m.y - 40) < 900; }).length; }
  },
  ends: (k, f, last) => { const lost = k.lost(1, true).share, firm = k.firm(1), p = k.middle('belov'); if (!last && firm > 0.4 && k.b.now < WAR.clockTime('16:15')) return null; return { won: firm <= 0.4, firm, lost, x: p && p.x }; },
  judge: (k, f, e, w) => {
    const well = [], badly = [], his = k.lost(k.foe, true), mine = k.lost(k.side);
    if (!f.fire) badly.push('Your guns never came into action near them. Squares that nobody shoots at can stand all day.'); else if (f.fire < k.b.start + 4200) well.push(`At ${w.clock(f.fire)} your guns were in action.`); else badly.push(`Your guns opened fire only at ${w.clock(f.fire)}. That left little time.`);
    if (f.charge && (!f.fire || f.charge < f.fire - 300)) badly.push(`You sent the horse to attack at ${w.clock(f.charge)}, before the guns had done anything. The squares did not open, and the time was lost.`);
    if (!f.charge) badly.push('You never let the horse attack. Guns alone make a square suffer, but somebody must ride in when it wavers.');
    if (f.broke) { const next = k.orders(RIDERS, 'attack').find(o => o.given > (f.fire || 0)); if (next) well.push(`The first battalion broke at ${w.clock(f.broke)}${f.near ? ', with your horse close by' : ''}.`); else badly.push(`At ${w.clock(f.broke)} a battalion broke, and no horse was sent in to use it.`); }
    if (his.n < 20) badly.push('The Russians have hardly lost a man.'); else well.push(`The Russians lost ${w.men(his.n)} men, prisoners counted, and you ${w.men(mine.n)}.`);
    return { title: e.won ? 'The squares are broken' : 'The Russians have held out', well, badly };
  },
  why: 'Each arm opens the door for the next. Horse makes the foot close up, guns tear holes in the close ranks, and then horse rides in. One arm alone can only do a third of it.',
  history: { text: 'At Krasnoi General Neverovski marched off with some 5,000 recruits in one great square. Murat\'s regiments charged it one by one, all afternoon. Nearly all the guns were stuck at a ravine behind them, only three came into action, and Ney asked in vain to bring up his foot. By eight in the evening the square was safe. It had lost about 1,500 men with its rearguard, half of them prisoners.',
    source: 'Foord, Napoleon\'s Russian Campaign of 1812', url: 'https://www.gutenberg.org/ebooks/57185' },
});
})();
