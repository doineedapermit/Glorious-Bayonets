// Lesson 3: fresh men beside the tired ones first, then the tired ones out, and back again before the last attack. Invented; names of generals too. Ground, strengths and hours are balanced with tools/check.js: after a change run it.
(() => {
const left = a => a.orders('zorin', 'go', 'withdraw', 'support')[0] || null, leaves = a => { const l = a.orders('zorin'), o = l[l.length - 1]; return !!o && ['go', 'withdraw'].includes(o.task.do); };
const lastOf = a => { const l = a.orders('belsky'), o = l[l.length - 1]; return o ? o.task.do : ''; }, helps = a => ['support', 'go'].includes(lastOf(a));      // he stands near the village, but it is not his to hold
const up = a => a.near(a.own('belsky'), -120, 120, 420), close = a => a.foes(-420, 120, 420, { arm: 'foot', age: 900 }).length > 0, again = a => { const o = left(a); return !!o && a.orders('zorin', 'hold', 'support', 'attack').some(q => q.given > o.given + 300); };
// he has stood behind the line for a good ten minutes, by his own letter; or so long ago sent that he must have
const rested = a => { const o = left(a), r = o && a.told(['arrived', 'done'], 'zorin').find(r => r.seen > o.given); return !!o && (r ? a.t - r.seen > 480 : a.t - o.given > 2700); };
LESSONS.add('relief', {
  number: 3, speed: 15, title: 'The tired line', idea: 'Support a line and relieve it', year: 1807, minutes: [9, 17],
  invented: 'This action is invented. The regiments and their strengths are those of the Russian and French armies in East Prussia in 1807.',
  before: ['You are General Barsukov, with the rearguard of the Russian army. The army is crossing a river behind you and needs until twenty past ten.',
    'General Zorin has held the stone houses of Grünhof since dawn. His men are tired and have fired more than half their cartridges. General Belsky is fresh, a kilometre behind.',
    'Three French divisions stand before you. They come one after the other.'],
  goal: 'At 10:20 Grünhof must be yours.',
  battle: () => ({
    name: 'The tired line', year: 1807, day: 160, start: '08:00', end: '10:25', sun: ['03:20', '20:40'], weather: [{ t: '06:00', cloud: 0.5, wind: [2, 1] }],
    about: 'One village, and three attacks upon it. Invented.', ground: { ...LESSONS.land({ size: 8000, level: 60, roll: 3, ridges: [{ pts: [[-150, -900], [0, 0], [-120, 1000]], h: 16, top: 120, front: 600, back: 600 }], hills: [{ x: -2200, y: 200, h: 14, top: 200, side: 800 }, { x: 1200, y: -300, h: 12, top: 150, side: 600 }] }),
      villages: [{ name: 'Grünhof', x: -120, y: 120, r: 220, houses: 44, church: 1 }, { name: 'Lauken', x: 1900, y: 300, r: 110, houses: 14 }],
      woods: [{ density: 0.8, poly: [[-500, 1300], [400, 1250], [500, 2000], [-600, 2100]] }, { density: 0.8, poly: [[-500, -1300], [500, -1350], [600, -2100], [-700, -2000]] }],
      roads: [{ kind: 'high', width: 8, pts: [[-4000, 500], [-2000, 300], [-120, 120], [1900, 300], [4000, 200]] }] },
    villages: { Grünhof: 'gruenhof', Lauken: 'lauken' }, walls: { gruenhof: 2 }, places: [], detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 6000, guns: 24, units: `
R-1|Azov Musketeers|Zorin|line|3|950||-100|300|180
R-2|Pskov Musketeers|Zorin|line|3|900||-100|-150|180
R-A1|Foot battery, Light|Zorin|footGun|||12|-60|60|180
R-3|Kaluga Musketeers|Belsky|line|3|1500||1100|350|180
R-4|Sevsk Musketeers|Belsky|line|3|1450||1100|-100|180
R-A2|Foot battery, Light|Belsky|footGun|||12|1250|100|180
R-H|Hussars|Lugin|lightCav|8|700||1300|-700|180` }, { men: 10000, guns: 16, units: `
F-1|26th Light|Lacombe|light|2|1200||-1500|300|0
F-2|57th Line|Lacombe|line|2|1200||-1600|0|0
F-A1|Foot battery|Lacombe|footGun|||8|-1400|150|0
F-3|24th Line|Vernet|line|2|1420||-2000|250|0
F-4|4th Line|Vernet|line|2|1420||-2000|-50|0
F-A2|Foot battery|Vernet|footGun|||8|-1950|420|0
F-5|18th Line|Tavernier|line|2|1040||-2300|250|0
F-6|75th Line|Tavernier|line|2|1040||-2300|-150|0
F-7|43rd Line|Tavernier|line|2|1040||-2400|50|0
F-H|Chasseurs|Sorel|lightCav|4|500||-1700|-700|0
F-D1|Dragoons|Sorel|heavyCav|4|480||-1800|-500|0
F-D2|Dragoons|Sorel|heavyCav|4|460||-1900|-600|0` }] },
    sides: [{ id: 'A', name: 'The Russian rearguard', nation: 'ru', facing: 180, base: { x: 4000, y: 200 }, aim: { text: 'Keep Grünhof.', places: [], keep: ['gruenhof'] },
      commanders: [['barsukov', 'army', null, 'General Barsukov', '', { at: [450, -420] }], ['zorin', 'division', 'barsukov', 'General Zorin', 'R-1 R-2 R-A1'], ['belsky', 'division', 'barsukov', 'General Belsky', 'R-3 R-4 R-A2'], ['lugin', 'brigade', 'barsukov', 'Colonel Lugin', 'R-H']],
      units: { grade: [['trained', '*', 'armies.js']], fatigue: [[0.4, 'R-1 R-2 R-A1', 'in action since dawn']] }, plans: { historical: { name: 'Since dawn', text: 'Zorin holds Grünhof.', orders: [{ to: 'zorin', task: { do: 'hold', place: 'gruenhof', facing: 180 } }, { to: 'lugin', task: { do: 'hold', x: 1000, y: -700, facing: 180 } }] } } },
    { id: 'B', name: 'The French', nation: 'fr', facing: 0, base: { x: -4000, y: 500 }, aim: { text: 'Take Grünhof.', places: ['gruenhof'] },
      commanders: [['castel', 'army', null, 'General Castel', '', { at: [-2200, 200] }], ['lacombe', 'division', 'castel', 'General Lacombe', 'F-1 F-2 F-A1'], ['vernet', 'division', 'castel', 'General Vernet', 'F-3 F-4 F-A2'], ['tavernier', 'division', 'castel', 'General Tavernier', 'F-5 F-6 F-7'], ['sorel', 'brigade', 'castel', 'Colonel Sorel', 'F-H F-D1 F-D2']],
      units: { grade: [['trained', '*', 'armies.js']] }, plans: { historical: { name: 'Three attacks', text: 'One division after the other.', orders: [
        { to: 'lacombe', when: { kind: 'at', t: '08:04' }, task: { do: 'attack', place: 'gruenhof', effort: 0.7 } }, { to: 'vernet', when: { kind: 'at', t: '08:45' }, task: { do: 'attack', place: 'gruenhof', effort: 0.7 } }, { to: 'tavernier', when: { kind: 'at', t: '09:15' }, task: { do: 'attack', place: 'gruenhof', effort: 0.8 } },
        { to: 'sorel', task: { do: 'hold', x: -1400, y: -600, facing: 0 } }] } } }],
  }),
  trim: data => { for (const u of data.units) if (u.commander === 'zorin') { if (u.arm === 'foot') u.rounds = 15; } },
  hints: [
    { id: 'bring', when: a => !a.orders('belsky').length, done: a => a.orders('belsky').length > 0, most: 1800,
      text: 'Zorin cannot stand another long fight alone. Send Belsky up to Grünhof, to hold it with him.', how: 'Tap Belsky, then the houses of Grünhof left or right of Zorin, then "Hold it".' },
    { id: 'both', when: a => helps(a) && a.near(a.own('belsky'), -120, 120, 700), done: a => !helps(a), most: 2400,
      text: a => lastOf(a) === 'go' ? 'Belsky has marched up, as you told him, but nobody told him to fight for the houses. Give him the village: he is to hold Grünhof together with Zorin.' : 'Belsky stands behind Zorin now, and goes wherever Zorin goes. Give him the village itself: he is to hold Grünhof too.', how: 'Tap Belsky, then the houses left or right of Zorin, then "Hold it".' },
    { id: 'wait', when: a => leaves(a) && !up(a), done: a => up(a) || !leaves(a), most: 600,
      text: 'Zorin has orders to leave, and Belsky is not there yet. A village stands empty very quickly. Tell Zorin to hold until Belsky is beside him.' },
    { id: 'rest', when: a => up(a) && !helps(a) && !close(a) && a.t > a.v0 + 1500 && !left(a), done: left, off: close, most: 1500,
      text: 'Belsky is in line, and the French have not closed in yet. Use the moment: send Zorin a few hundred metres back to rest and to fill his pouches.', how: 'Tap Zorin, then the road half-way back to where Belsky stood, then "March there".' },
    { id: 'again', when: a => left(a) && up(a) && rested(a) && !again(a), done: again, most: 1500,
      text: 'Zorin has had his rest and has new cartridges. The French are not finished. Bring him back into line before their last attack, not after it.', how: 'Tap Zorin, then the houses, then "Hold it".' },
    { id: 'third', when: a => a.t > a.v0 + 5100 && up(a) && (!left(a) || again(a)) && a.foes(-950, 150, 560, { arm: 'foot', age: 600 }).length > 0, done: (a, from) => a.t - from > 420, most: 480,
      at: a => LESSONS.middle(a.foes(-950, 150, 560, { arm: 'foot', age: 600 })), text: 'Here they come once more, and this should be the last of them. You have two divisions in Grünhof and nothing more to give. Let them fight, and do not pull anybody out now.' },
    { id: 'help', when: a => !close(a) ? false : a.told('help', null, a.t - 500).length > 0, done: (a, from) => a.orders(null).some(o => o.given >= from), most: 420,
      text: 'They are hard pressed. Who is behind them? Let him come up beside them first. Nobody goes back while the enemy is at the door.' },
  ],
  watch: (k, f) => {
    const b = k.b, z = k.middle('zorin'), y = k.middle('belsky'), d = m => m ? Math.sqrt((m.x + 120) * (m.x + 120) + (m.y - 120) * (m.y - 120)) : 1e9, own = k.count(-120, 120, 220, k.side, 'foot');
    if (!f.belsky && d(y) < 420) f.belsky = b.now; if (!f.back && d(z) > 480) { f.back = b.now; f.alone = own < 400; } if (f.back && !f.again && d(z) < 320) f.again = b.now;
    if (own < 200 && !k.keeps(-120, 120, 200)) { f.empty ||= b.now; f.gap = (f.gap || 0) + 1; }
  },
  ends: (k, f, last) => { if (!last && !k.decided() && k.b.now < WAR.clockTime('10:20')) return null; const a = k.holds(-120, 120, 190); return { won: k.b.sides[1].state !== 'fighting' || k.keeps(-120, 120, 200), a, firm: k.firm(0), lost: k.lost(0).share }; },
  judge: (k, f, e, w) => {
    const well = [], badly = [], cost = k.lost(k.side);
    if (!f.belsky) badly.push('Belsky never came to Grünhof. Zorin had to do it alone, with tired men and few cartridges.'); else if (f.belsky < k.b.start + 2400) well.push(`Belsky stood beside Zorin at ${w.clock(f.belsky)}, before the first division was used up.`); else if (f.back && f.back < f.belsky) badly.push(`Belsky came at ${w.clock(f.belsky)}, after Zorin had gone.`); else badly.push(`Belsky came only at ${w.clock(f.belsky)}. Zorin had been alone for too long.`);
    if (f.back && f.alone) badly.push(`At ${w.clock(f.back)} Zorin's men were going back and nobody had taken their place.`); else if (f.back && f.again && f.again - f.back > 600) well.push(`Zorin rested for ${w.minutes(f.again - f.back)} and came back with full pouches.`); else if (f.back && !f.again && f.belsky) well.push('You took Zorin out of the line after Belsky had come.');
    if (!f.back && f.belsky && !e.won) badly.push('Zorin had no rest all morning, and his men were at the end of their strength when the last attack came.'); else if (!f.back && f.belsky) well.push('Zorin stood it without a rest. With a rest his men would have been safer.');
    if (f.empty && !e.won) badly.push(`From ${w.clock(f.empty)} the French were masters of the village.`);
    well.push(`You lost ${w.men(cost.n)} men, the French ${w.men(k.lost(k.foe).n)}.`);
    return { title: e.won ? 'Grünhof is yours' : 'Grünhof is lost', well, badly };
  },
  why: 'A battalion has cartridges for half an hour of hard fire. Who relieves it in time has a fresh line again and again; who waits for the cry has a hole. And the fresh men must be there before the tired ones go.',
  history: { text: 'At Czarnowo, in the night of 23 December 1806, the French 17th Line took the batteries before the village, was attacked in flank and fell back in order to the edge of the wood. It had fired all its cartridges. General Morand had it relieved by the 30th, and then went forward again with his whole division.',
    source: 'Davout, Opérations du 3e corps 1806-1807', url: 'https://archive.org/details/oprationsdeecor00davogoog' },
});
})();
