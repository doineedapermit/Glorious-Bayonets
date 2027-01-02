// Lesson 5: a gap in the line, a third French division that comes for it after about an hour, and one reserve. Invented; names of generals too. Ground, strengths and hours are balanced with tools/check.js: after a change run it.
(() => {
const { middle } = LESSONS;
const KEPT = ['steinau', 'ahlen'], centre = a => a.foes(0, 0, 560, { arm: 'foot', age: 400 }).length > 0;
// is the reserve given away? An order to march or to wait behind the heights is not that
const spent = a => { const l = a.orders('steinau'), o = l[l.length - 1]; return !!o && (['attack', 'support', 'pursue'].includes(o.task.do) || (o.task.x ?? -2000) > -820); };
LESSONS.add('reserve', {
  number: 5, speed: 15, title: 'The last reserve', idea: 'Commit the reserve at the right moment', year: 1813, minutes: [9, 17],
  invented: 'This action is invented. Regiments and strengths are those of Prussian and French troops in Silesia in 1813.',
  before: ['You are General von Brandt, with a Prussian corps on low heights. Tarnow stands on the left, Retzin on the right, and between them there is a gap.',
    'Behind them you have kept the best you have: Steinau\'s grenadiers and the horse of Count Ahlen.',
    'The French have three divisions. Two are about to attack. The third, their grenadiers, waits behind the windmill hill.'],
  goal: 'By 11:50 the French army must be beaten, and the heights must still be yours.',
  battle: () => ({
    name: 'The last reserve', year: 1813, day: 240, start: '09:00', end: '11:55', sun: ['05:10', '18:55'], weather: [{ t: '06:00', cloud: 0.6, wind: [2, 1] }],
    about: 'Two lines that wear each other down, and one reserve behind each. Invented.', ground: { ...LESSONS.land({ size: 8000, level: 180, roll: 3, ridges: [{ pts: [[-650, -1200], [-550, 0], [-650, 1200]], h: 20, top: 120, front: 600, back: 500 }], hills: [{ x: 950, y: 50, h: 22, top: 130, side: 550 }, { x: -2300, y: -200, h: 15, top: 200, side: 700 }] }),
      villages: [{ name: 'Seedorf', x: -1700, y: 400, r: 120, houses: 18, church: 1 }, { name: 'Rabenau', x: 2200, y: -200, r: 120, houses: 18 }],
      woods: [{ density: 0.85, poly: [[200, 1500], [1100, 1450], [1200, 2200], [100, 2300]] }, { density: 0.85, poly: [[100, -1500], [1000, -1450], [1100, -2200], [0, -2300]] }],
      roads: [{ kind: 'high', width: 8, pts: [[-4000, 500], [-1700, 400], [-550, 100], [950, 50], [2200, -200], [4000, -300]] }] },
    villages: { Seedorf: 'seedorf', Rabenau: 'rabenau' }, places: [['mill', 'the windmill hill', 950, 50, 260], ['heights', 'the heights', -580, 0, 300]], detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 7000, guns: 24, units: `
P-1|7th Reserve Infantry|Tarnow|line|3|2000||-560|650|0
P-A1|Foot battery no. 11|Tarnow|footGun|||8|-540|500|0
P-2|10th Silesian Landwehr|Retzin|line|3|1950||-560|-650|0
P-A2|Foot battery no. 13|Retzin|footGun|||8|-540|-500|0
P-3|Grenadiers|Steinau|grenadier|3|2070||-1500|50|0
P-A3|Horse battery no. 7|Steinau|horseGun|||8|-1600|-50|0
P-H1|Dragoons|Ahlen|heavyCav|4|580||-1700|-500|0
P-H2|Uhlans|Ahlen|lancer|4|560||-1700|-650|0` }, { men: 8600, guns: 24, units: `
F-1|13th Line|Lacombe|line|4|2400||1000|600|180
F-A1|Foot battery|Lacombe|footGun|||8|1100|500|180
F-2|22nd Line|Vernet|line|4|2400||1000|-550|180
F-A2|Foot battery|Vernet|footGun|||8|1100|-450|180
F-3|Grenadiers|Tavernier|grenadier|4|2480||1700|0|180
F-H1|4th Chasseurs|Sorel|lightCav|4|450||1500|-250|180
F-H2|7th Dragoons|Sorel|heavyCav|4|450||1500|250|180
F-A3|Reserve battery|Tavernier|heavyGun|||8|1200|50|180` }] },
    sides: [{ id: 'A', name: 'Your Prussian corps', nation: 'pr', facing: 0, base: { x: -4000, y: 500 }, aim: { text: 'Hold your heights, then take the windmill hill.', places: ['mill'], keep: ['heights'] },
      commanders: [['brandt', 'army', null, 'General von Brandt', '', { at: [-900, 0] }], ['tarnow', 'division', 'brandt', 'General von Tarnow', 'P-1 P-A1'], ['retzin', 'division', 'brandt', 'General von Retzin', 'P-2 P-A2'], ['steinau', 'division', 'brandt', 'General von Steinau', 'P-3 P-A3'], ['ahlen', 'division', 'brandt', 'Count Ahlen', 'P-H1 P-H2']],
      units: { grade: [['trained', '*', 'armies.js'], ['veteran', 'P-3', 'grenadiers']] }, plans: { historical: { name: 'On the heights', text: 'Two divisions in front, the best behind.', orders: [{ to: 'tarnow', task: { do: 'hold', x: -560, y: 600, facing: 0 } }, { to: 'retzin', task: { do: 'hold', x: -560, y: -600, facing: 0 } }] } } },
    { id: 'B', name: 'The French', nation: 'fr', facing: 180, base: { x: 4000, y: -300 }, aim: { text: 'Drive the Prussians from the heights.', places: ['heights'], keep: ['mill'] },
      commanders: [['castel', 'army', null, 'General Castel', '', { at: [1300, 0] }], ['lacombe', 'division', 'castel', 'General Lacombe', 'F-1 F-A1'], ['vernet', 'division', 'castel', 'General Vernet', 'F-2 F-A2'], ['tavernier', 'division', 'castel', 'General Tavernier', 'F-3 F-A3'], ['sorel', 'brigade', 'castel', 'Colonel Sorel', 'F-H1 F-H2']],
      units: { grade: [['trained', '*', 'armies.js'], ['veteran', 'F-3', 'the reserve']] }, plans: { historical: { name: 'Two, then one', text: 'Two divisions attack the heights, the third goes for the gap.', orders: [
        { to: 'lacombe', when: { kind: 'at', t: '09:05' }, task: { do: 'attack', x: -560, y: 600, effort: 0.7 } }, { to: 'vernet', when: { kind: 'at', t: '09:15' }, task: { do: 'attack', x: -560, y: -600, effort: 0.7 } }, { to: 'sorel', task: { do: 'hold', x: 1150, y: 50, facing: 180 } }, { to: 'tavernier', when: { kind: 'at', t: '09:45' }, task: { do: 'attack', x: -560, y: 0, effort: 0.8 } }] } } }],
  }),
  hints: [
    { id: 'place', when: a => !a.orders(KEPT).length, done: a => a.orders(KEPT).length > 0, most: 900,
      text: 'Your reserve is the only thing you can still decide about when the fight has begun. Bring it closer behind the gap, so that it needs minutes and not half an hour. But do not send it in yet.', how: 'Tap Steinau, then the ground near you, then "March there". The same for Ahlen.' },
    { id: 'early', when: a => a.t < a.v0 + 2700 && spent(a), done: a => !spent(a) || a.t > a.v0 + 3600, most: 600,
      text: 'Steinau is going into the fight, and the French third division has not moved yet. What will you have left when it comes? There is still time to hold him back.' },
    { id: 'cry', when: a => !spent(a) && !centre(a) && (a.told(['help', 'engaged', 'commander-hit'], ['tarnow', 'retzin'], a.t - 400).length > 0), done: a => spent(a) || centre(a), most: 900,
      text: 'The front is fighting hard. It will shout for help before it needs it. Ask yourself one thing only: where is their third division? As long as you do not know, keep Steinau.' },
    { id: 'now', when: a => a.t > a.v0 + 2700 && centre(a) && !spent(a), done: spent,
      at: a => middle(a.foes(0, 0, 560, { arm: 'foot', age: 400 })), text: 'There they are: their last division is coming at the gap. Now they have nothing left behind them, and you have. Steinau is to attack them!', how: 'Tap Steinau, then the French before the gap, then "Attack".' },
    { id: 'horse', when: a => a.orders('steinau', 'attack').some(o => a.t - o.given > 900) && !a.orders('ahlen', 'attack', 'support', 'pursue').length, done: a => a.orders('ahlen', 'attack', 'support', 'pursue').length > 0, most: 900,
      text: 'The grenadiers are at them. Send Ahlen with the horse after them, into whatever gives way.' },
  ],
  watch: (k, f) => {
    const b = k.b, t = k.middle('tavernier'); if (!f.last && t && t.x < 450) f.last = b.now;
    for (const id of KEPT) { const o = k.orders(id).find(o => o.task.do !== 'go' && o.task.do !== 'withdraw' && !(o.task.do === 'hold' && (o.task.x ?? 0) < -820)); if (o && !f[id]) f[id] = { t: o.given, do: o.task.do }; }
    if (!f.won && b.sides[k.foe].state !== 'fighting') f.won = b.sides[k.foe].since; if (!f.hole && k.count(-580, 0, 350, k.foe, 'foot') > 600 && k.count(-580, 0, 350, k.side, 'foot') < 300) f.hole = b.now;
  },
  ends: (k, f, last) => { const mill = k.holds(950, 50, 300), h = k.keeps(-580, 0, 900); if (!last && !k.decided() && k.b.now < WAR.clockTime('11:50')) return null; const beaten = k.b.sides[1].state !== 'fighting'; return { won: beaten && k.b.sides[0].state === 'fighting' && h, beaten, mill, h, firm: k.firm(0), lost: k.lost(0).share, his: k.firm(1) }; },
  judge: (k, f, e, w) => {
    const well = [], badly = [], s = f.steinau;
    if (!s) badly.push('Steinau\'s grenadiers, the best you had, did not fight at all.');
    else if (!f.last || s.t < f.last - 900) badly.push(`You gave the reserve away at ${w.clock(s.t)}${f.last ? `. Their last division came at ${w.clock(f.last)}` : ''}, and you had nobody left to answer it.`);
    else if (s.t - f.last < 1500) well.push(`Their last division came at ${w.clock(f.last)}. At ${w.clock(s.t)} you sent Steinau against it: the last fresh troops on the field were yours.`);
    else badly.push(`Their last division came at ${w.clock(f.last)}, but Steinau had his order only at ${w.clock(s.t)}.`);
    if (f.hole && !e.won) badly.push(`At ${w.clock(f.hole)} the French stood in the gap and nobody was there.`);
    if (f.ahlen && s && s.t >= (f.last ?? 1e9) - 900 && f.ahlen.t >= s.t - 60) well.push('The horse went in behind the grenadiers.');
    if (f.won) well.push(`At ${w.clock(f.won)} the French army gave way.`);  else if (k.b.sides[k.side].state === 'fighting') badly.push('The French are still in order. They will be there tomorrow.');
    if (e.beaten && !e.h && k.b.sides[k.side].state === 'fighting') badly.push('But nobody was left on the heights that you had to keep.');
    return { title: e.won ? 'The French are beaten' : e.beaten && k.b.sides[k.side].state === 'fighting' ? 'The French are beaten, but the heights stand empty' : k.b.sides[k.side].state !== 'fighting' ? 'Your corps is beaten' : 'Nobody has won', well, badly };
  },
  why: 'In the last hour all are tired on both sides, and a small fresh body weighs more than a large one in the morning. Who still has one when the other has none wins. Until you know where his last troops are, keep yours.',
  history: { text: 'At Marengo, on 14 June 1800, the French had been driven back all day. About six in the evening fresh men under Desaix met the Austrian head of column. They were being thrown back in their turn when Kellermann, who had kept his 400 to 600 horsemen in hand, saw that the Austrian grenadiers had just fired and lost their order. He rode into their flank without waiting for orders. Within minutes the column was gone, and the day was won.',
    source: 'Reports of Kellermann and others', url: 'https://www.wtj.com/articles/marengo/support_research/kellermann_01.htm' },
});
})();
