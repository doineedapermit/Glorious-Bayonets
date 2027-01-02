(() => {
LESSONS.add('relief', {
  number: 3, title: 'The tired line', idea: 'Support a line and relieve it', year: 1807, minutes: [10, 18],
  invented: '', before: [], goal: '',
  battle: () => ({
    name: 'The tired line', year: 1807, day: 160, start: '08:00', end: '10:35', sun: ['03:20', '20:40'], weather: [{ t: '06:00', cloud: 0.5, wind: [2, 1] }],
    about: '', ground: { ...LESSONS.land({ size: 8000, level: 60, roll: 3, ridges: [{ pts: [[-150, -900], [0, 0], [-120, 1000]], h: 16, top: 120, front: 600, back: 600 }], hills: [{ x: -2200, y: 200, h: 14, top: 200, side: 800 }, { x: 1200, y: -300, h: 12, top: 150, side: 600 }] }),
      villages: [{ name: 'Grünhof', x: -120, y: 120, r: 130, houses: 20, church: 1 }, { name: 'Lauken', x: 1900, y: 300, r: 110, houses: 14 }],
      woods: [{ density: 0.8, poly: [[-500, 1300], [400, 1250], [500, 2000], [-600, 2100]] }, { density: 0.8, poly: [[-500, -1300], [500, -1350], [600, -2100], [-700, -2000]] }],
      roads: [{ kind: 'high', width: 8, pts: [[-4000, 500], [-2000, 300], [-120, 120], [1900, 300], [4000, 200]] }] },
    villages: { Grünhof: 'gruenhof', Lauken: 'lauken' }, walls: { gruenhof: 2 }, places: [], detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 6000, guns: 24, units: `
R-1|Azov Musketeers|Orlov|line|3|950||-100|300|180
R-2|Pskov Musketeers|Orlov|line|3|900||-100|-150|180
R-A1|Foot battery, Light|Orlov|footGun|||12|-60|60|180
R-3|Kaluga Musketeers|Markov|line|3|1500||1100|350|180
R-4|Sevsk Musketeers|Markov|line|3|1450||1100|-100|180
R-A2|Foot battery, Light|Markov|footGun|||12|1250|100|180
R-H|Hussars|Denisov|lightCav|8|700||1300|-700|180` }, { men: 9000, guns: 24, units: `
F-1|26th Light|Lacombe|light|2|1200||-1500|300|0
F-2|57th Line|Lacombe|line|2|1200||-1600|0|0
F-A1|Foot battery|Lacombe|footGun|||8|-1400|150|0
F-3|24th Line|Vernet|line|2|1420||-2000|250|0
F-4|4th Line|Vernet|line|2|1420||-2000|-50|0
F-A2|Foot battery|Vernet|footGun|||8|-1950|420|0
F-5|18th Line|Rigaud|line|2|1200||-2300|200|0
F-6|75th Line|Rigaud|line|2|1200||-2300|-100|0
F-H|Chasseurs|Sorel|lightCav|4|500||-1700|-700|0
F-D1|Dragoons|Sorel|heavyCav|4|480||-1800|-500|0
F-D2|Dragoons|Sorel|heavyCav|4|460||-1900|-600|0` }] },
    sides: [{ id: 'A', name: 'The Russian rearguard', nation: 'ru', facing: 180, base: { x: 4000, y: 200 }, aim: { text: 'Keep Grünhof.', places: [], keep: ['gruenhof'] },
      commanders: [['barsukov', 'army', null, 'General Barsukov', '', { at: [700, 100] }], ['orlov', 'division', 'barsukov', 'General Orlov', 'R-1 R-2 R-A1'], ['markov', 'division', 'barsukov', 'General Markov', 'R-3 R-4 R-A2'], ['denisov', 'brigade', 'barsukov', 'Colonel Denisov', 'R-H']],
      units: { grade: [['trained', '*', 'armies.js']], fatigue: [[0.4, 'R-1 R-2 R-A1', 'in action since dawn']] }, plans: { historical: { name: '', text: '', orders: [{ to: 'orlov', task: { do: 'hold', place: 'gruenhof', facing: 180 } }] } } },
    { id: 'B', name: 'The French', nation: 'fr', facing: 0, base: { x: -4000, y: 500 }, aim: { text: 'Take Grünhof.', places: ['gruenhof'] },
      commanders: [['castel', 'army', null, 'General Castel', '', { at: [-2200, 200] }], ['lacombe', 'division', 'castel', 'General Lacombe', 'F-1 F-2 F-A1'], ['vernet', 'division', 'castel', 'General Vernet', 'F-3 F-4 F-A2'], ['rigaud', 'division', 'castel', 'General Rigaud', 'F-5 F-6'], ['sorel', 'brigade', 'castel', 'Colonel Sorel', 'F-H F-D1 F-D2']],
      units: { grade: [['trained', '*', 'armies.js']] }, plans: { historical: { name: '', text: '', orders: [
        { to: 'lacombe', when: { kind: 'at', t: '08:04' }, task: { do: 'attack', place: 'gruenhof', effort: 0.7 } }, { to: 'vernet', when: { kind: 'at', t: '08:45' }, task: { do: 'attack', place: 'gruenhof', effort: 0.7 } }, { to: 'rigaud', when: { kind: 'at', t: '09:25' }, task: { do: 'attack', place: 'gruenhof', effort: 0.8 } },
        { to: 'sorel', task: { do: 'hold', x: -1400, y: -600, facing: 0 } }] } } }],
  }),
  trim: data => { for (const u of data.units) if (u.commander === 'orlov') { if (u.arm === 'foot') u.rounds = 25; } },
  hints: [], watch: () => {},
  ends: (k, f, last) => { if (!last && k.b.now < WAR.clockTime('10:30')) return null; const a = k.holds(-120, 120, 190); return { won: k.b.sides[1].state !== 'fighting' || k.keeps(-120, 120, 200), a, firm: k.firm(0), lost: k.lost(0).share }; },
  judge: () => ({ title: '', well: [], badly: [] }), why: '', history: { text: '', source: '' },
});
})();
