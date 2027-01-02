(() => {
LESSONS.add('reserve', {
  number: 5, title: 'The last reserve', idea: 'Commit the reserve at the right moment', year: 1813, minutes: [10, 18],
  invented: '', before: [], goal: '',
  battle: () => ({
    name: 'The last reserve', year: 1813, day: 240, start: '09:00', end: '11:45', sun: ['05:10', '18:55'], weather: [{ t: '06:00', cloud: 0.6, wind: [2, 1] }],
    about: '', ground: { ...LESSONS.land({ size: 8000, level: 180, roll: 3, ridges: [{ pts: [[-650, -1200], [-550, 0], [-650, 1200]], h: 20, top: 120, front: 600, back: 500 }], hills: [{ x: 950, y: 50, h: 22, top: 130, side: 550 }, { x: -2300, y: -200, h: 15, top: 200, side: 700 }] }),
      villages: [{ name: 'Seedorf', x: -1700, y: 400, r: 120, houses: 18, church: 1 }, { name: 'Rabenau', x: 2200, y: -200, r: 120, houses: 18 }],
      woods: [{ density: 0.85, poly: [[200, 1500], [1100, 1450], [1200, 2200], [100, 2300]] }, { density: 0.85, poly: [[100, -1500], [1000, -1450], [1100, -2200], [0, -2300]] }],
      roads: [{ kind: 'high', width: 8, pts: [[-4000, 500], [-1700, 400], [-550, 100], [950, 50], [2200, -200], [4000, -300]] }] },
    villages: { Seedorf: 'seedorf', Rabenau: 'rabenau' }, places: [['mill', 'the windmill hill', 950, 50, 260], ['heights', 'your heights', -580, 0, 300]], detail: 'battalion',
    record: { origin: [0, 0], sides: [{ men: 7000, guns: 24, units: `
P-1|7th Reserve Infantry|Hagen|line|3|2000||-560|650|0
P-A1|Foot battery no. 11|Hagen|footGun|||8|-540|500|0
P-2|10th Silesian Landwehr|Wedel|line|3|1950||-560|-650|0
P-A2|Foot battery no. 13|Wedel|footGun|||8|-540|-500|0
P-3|Grenadiers|Steinau|grenadier|3|2070||-1500|50|0
P-A3|Horse battery no. 7|Steinau|horseGun|||8|-1600|-50|0
P-H1|Dragoons|Dohna|heavyCav|4|450||-1700|-500|0
P-H2|Uhlans|Dohna|lancer|4|430||-1700|-650|0` }, { men: 8600, guns: 24, units: `
F-1|13th Line|Lacombe|line|4|2400||1000|600|180
F-A1|Foot battery|Lacombe|footGun|||8|1100|500|180
F-2|22nd Line|Vernet|line|4|2400||1000|-550|180
F-A2|Foot battery|Vernet|footGun|||8|1100|-450|180
F-3|Grenadiers|Rigaud|grenadier|4|2700||1700|0|180
F-H1|4th Chasseurs|Sorel|lightCav|4|450||1500|-250|180
F-H2|7th Dragoons|Sorel|heavyCav|4|450||1500|250|180
F-A3|Reserve battery|Rigaud|heavyGun|||8|1200|50|180` }] },
    sides: [{ id: 'A', name: 'Your Prussian corps', nation: 'pr', facing: 0, base: { x: -4000, y: 500 }, aim: { text: 'Hold your heights, then take the windmill hill.', places: ['mill'], keep: ['heights'] },
      commanders: [['brandt', 'army', null, 'General von Brandt', '', { at: [-900, 0] }], ['hagen', 'division', 'brandt', 'General von Hagen', 'P-1 P-A1'], ['wedel', 'division', 'brandt', 'General von Wedel', 'P-2 P-A2'], ['steinau', 'division', 'brandt', 'General von Steinau', 'P-3 P-A3'], ['dohna', 'division', 'brandt', 'Count Dohna', 'P-H1 P-H2']],
      units: { grade: [['trained', '*', 'armies.js'], ['veteran', 'P-3', 'grenadiers']] }, plans: { historical: { name: '', text: '', orders: [{ to: 'hagen', task: { do: 'hold', x: -560, y: 600, facing: 0 } }, { to: 'wedel', task: { do: 'hold', x: -560, y: -600, facing: 0 } }] } } },
    { id: 'B', name: 'The French', nation: 'fr', facing: 180, base: { x: 4000, y: -300 }, aim: { text: 'Drive the Prussians from the heights.', places: ['heights'], keep: ['mill'] },
      commanders: [['castel', 'army', null, 'General Castel', '', { at: [1300, 0] }], ['lacombe', 'division', 'castel', 'General Lacombe', 'F-1 F-A1'], ['vernet', 'division', 'castel', 'General Vernet', 'F-2 F-A2'], ['rigaud', 'division', 'castel', 'General Rigaud', 'F-3 F-A3'], ['sorel', 'brigade', 'castel', 'Colonel Sorel', 'F-H1 F-H2']],
      units: { grade: [['trained', '*', 'armies.js'], ['veteran', 'F-3', 'the reserve']] }, plans: { historical: { name: '', text: '', orders: [
        { to: 'lacombe', when: { kind: 'at', t: '09:05' }, task: { do: 'attack', x: -560, y: 600, effort: 0.7 } }, { to: 'vernet', when: { kind: 'at', t: '09:15' }, task: { do: 'attack', x: -560, y: -600, effort: 0.7 } }, { to: 'sorel', task: { do: 'hold', x: 1150, y: 50, facing: 180 } }, { to: 'rigaud', when: { kind: 'at', t: '09:45' }, task: { do: 'attack', x: -560, y: 0, effort: 0.8 } }] } } }],
  }),
  hints: [], watch: () => {},
  ends: (k, f, last) => { const mill = k.holds(950, 50, 300), h = k.keeps(-580, 0, 900); if (!last && k.b.now < WAR.clockTime('11:40')) return null; const beaten = k.b.sides[1].state !== 'fighting'; return { won: beaten && k.b.sides[0].state === 'fighting', beaten, mill, h, firm: k.firm(0), lost: k.lost(0).share, his: k.firm(1) }; },
  judge: () => ({ title: '', well: [], badly: [] }), why: '', history: { text: '', source: '' },
});
})();
