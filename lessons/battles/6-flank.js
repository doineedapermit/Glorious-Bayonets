(() => {
LESSONS.add('flank', {
  number: 6, title: 'Front and flank', idea: 'Attack a flank while the front is held', year: 1809, minutes: [10, 18],
  invented: '', before: [], goal: '',
  battle: () => ({
    name: 'Front and flank', year: 1809, day: 140, start: '10:00', end: '12:25', sun: ['04:20', '19:40'], weather: [{ t: '06:00', cloud: 0.3, wind: [2, 1] }],
    about: '', ground: { ...LESSONS.land({ size: 8000, level: 250, roll: 2, ridges: [{ pts: [[900, -700], [800, 200], [900, 800]], h: 30, top: 120, front: 450, back: 600 }, { pts: [[-700, 1000], [100, 1050], [600, 1000]], h: 18, top: 80, front: 350, back: 350 }] }),
      villages: [{ name: 'Lindach', x: -1500, y: -200, r: 120, houses: 18, church: 1 }, { name: 'Höchstadt', x: 2100, y: 0, r: 130, houses: 20 }, { name: 'Sankt Veit', x: 950, y: 1400, r: 90, houses: 8, church: 1 }],
      woods: [{ density: 0.85, poly: [[-500, 800], [450, 780], [500, 1180], [-450, 1230]] }, { density: 0.85, poly: [[200, -1400], [1200, -1300], [1300, -2000], [100, -2100]] }],
      roads: [{ kind: 'high', width: 8, pts: [[-4000, -300], [-1500, -200], [830, 0], [2100, 0], [4000, 100]] }, { kind: 'track', width: 5, pts: [[-1500, -200], [-1200, 1100], [-200, 1450], [950, 1400], [1900, 900], [2100, 0]] }] },
    also: { works: [{ kind: 'work', name: 'Breastwork, north', height: 1.2, pts: [[795, 30], [795, 560]] }, { kind: 'work', name: 'Breastwork, south', height: 1.2, pts: [[825, -680], [825, -120]] }] },
    villages: { Lindach: 'lindach', Höchstadt: 'hoechstadt', 'Sankt Veit': 'sankt-veit' }, places: [['hill', 'the long hill', 840, 50, 380]], detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 9000, guns: 24, units: `
A-1|Infantry regiment 4|Kolbitz|line|3|2250||-900|100|0
A-A1|Brigade battery|Kolbitz|footGun|||8|-850|-100|0
A-A3|Position battery|Kolbitz|heavyGun|||6|-850|250|0
A-2|Infantry regiment 49|Radetz|line|3|2500||-900|1250|0
A-A2|Cavalry battery|Radetz|horseGun|||8|-1050|1200|0
A-3|Grenadiers|Auers|grenadier|3|1800||-1400|-350|0
A-H|Light horse|Kessel|lightCav|8|850||-1600|-800|0` }, { men: 6400, guns: 16, units: `
F-1|19th Line|Lacombe|line|3|1700||800|250|180
F-2|56th Line|Lacombe|line|2|1100||1050|200|180
F-A1|Foot battery|Lacombe|heavyGun|||8|800|100|180
F-3|93rd Line|Vernet|line|3|1700||830|-450|180
F-4|2nd Line|Vernet|line|2|1100||1100|-450|180
F-A2|Foot battery|Vernet|footGun|||8|830|-300|180` }] },
    sides: [{ id: 'A', name: 'Your Austrian corps', nation: 'at', facing: 0, base: { x: -4000, y: -300 }, aim: { text: 'Take the long hill.', places: ['hill'], keep: [] },
      commanders: [['lindenau', 'army', null, 'General Lindenau', '', { at: [-900, 500] }], ['kolbitz', 'division', 'lindenau', 'General Kolbitz', 'A-1 A-A1 A-A3'], ['radetz', 'division', 'lindenau', 'General Hohenfels', 'A-2 A-A2'], ['auers', 'division', 'lindenau', 'General Auers', 'A-3'], ['kessel', 'brigade', 'lindenau', 'Colonel Kessel', 'A-H']],
      units: { grade: [['trained', '*', 'armies.js'], ['veteran', 'A-3', 'grenadiers']] }, plans: { historical: { name: '', text: '', orders: [] } } },
    { id: 'B', name: 'The French', nation: 'fr', facing: 180, base: { x: 4000, y: 100 }, aim: { text: 'Hold the hill.', places: [], keep: ['hill'] },
      commanders: [['castel', 'army', null, 'General Castel', '', { at: [1150, 0] }], ['lacombe', 'division', 'castel', 'General Lacombe', 'F-1 F-2 F-A1'], ['vernet', 'division', 'castel', 'General Vernet', 'F-3 F-4 F-A2']],
      units: { grade: [['trained', '*', 'armies.js']] }, plans: { historical: { name: '', text: '', orders: [{ to: 'lacombe', task: { do: 'hold', x: 820, y: 300, facing: 180 } }, { to: 'vernet', task: { do: 'hold', x: 850, y: -400, facing: 180 } }] } } }],
  }),
  hints: [], watch: () => {},
  ends: (k, f, last) => { const h = k.holds(840, 50, 400); if (!last && k.b.now < WAR.clockTime('12:20')) return null; const cost = k.lost(k.side).n; return { won: h === k.side && cost <= 850, cost, h, firm: k.firm(0), lost: k.lost(0).share, his: k.firm(1) }; },
  judge: () => ({ title: '', well: [], badly: [] }), why: '', history: { text: '', source: '' },
});
})();
