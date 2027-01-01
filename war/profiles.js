// The commanders as men: what each was known to prefer and the habits he showed again and again. No profile changes what troops can do.
// traits: 0..10 as the historians of docs/research/generals graded them; reserveShare = middle of the range they give.
// rules: a habit. when(s) says how strongly it applies (0..1) in the situation s as HE sees it (general.js, WAR.assess); `leans` says which
// kinds of action he then prefers, in the unit of WAR.values.judge. `source` = file in docs/research/generals and number of the rule in it.
// The strength of every lean (mostly 1) is an estimate; they were written from the rules of those files, not fitted to single decisions.
// Situation words, 0..1 (odds -1..1): odds chance beaten danger strong good help need time worn unsure late, see WAR.assess.
// Actions: attack turn counter hold wait retreat send keep pursue observe join guns talk.
(() => {
const { min, max } = Math, no = v => 1 - v, weak = s => max(0, -s.odds), superior = s => max(0, s.odds);
const P = WAR.profiles = {};
const man = (id, name, years, file, [aggression, patience, risk, delegation, pursuit, artilleryMassing, reserveShare], rules, more = {}) => {
  P[id] = { id, name, years, traits: { aggression, patience, risk, delegation, pursuit, artilleryMassing, reserveShare }, ...more,
    rules: rules.map(([rule, when, leans, n]) => ({ id: rule, when, leans, source: `generals/${file} rule ${n}` })) };
};

// ---------- France ----------
const NAPOLEON = [
  ['lets a blunder ripen', s => s.chance * s.help, { wait: 1, attack: -0.6 }, 2],
  ['strikes at the crossing behind the enemy', s => s.chance * superior(s), { turn: 0.8, attack: 0.4 }, 3],
  ['holds one wing, strikes with the other', s => s.strong * no(s.need), { turn: 0.5 }, 4],
  ['refuses early calls for help', s => s.need * no(s.danger), { keep: 1, send: -0.8 }, 5],
  ['strikes when the enemy has spent himself', s => s.beaten * no(s.need), { attack: 0.8 }, 6],
  ['fills a gap with guns', s => s.need * s.danger, { guns: 1, counter: 0.6, retreat: -0.8 }, 7],
  ['throws in the horse to win time', s => s.need * s.danger, { counter: 1 }, 8],
  ['one enemy after the other', s => s.chance * weak(s), { turn: 1, hold: -0.4 }, 9],
  ['stays on the field', s => s.worn, { hold: 0.5, retreat: -0.8 }, 14],
];
man('napoleon-young', 'Napoleon Bonaparte to 1807', '1796-1807', 'napoleon', [9, 7, 8, 4, 8, 9, 0.25], NAPOLEON.concat([
  ['turns what he need not storm', s => s.strong, { turn: 1, attack: -0.3 }, 13],
]));
man('napoleon-late', 'Napoleon from 1809', '1809-1815', 'napoleon', [9, 6, 8, 4, 7, 9, 0.35], NAPOLEON.concat([   // patience, pursuit one less: blind/02 "less mobile and blunter"
  ['storms what he could turn', s => s.strong, { guns: 0.6, attack: 0.4 }, 13],
  ['keeps the belief he has', s => s.unsure, { hold: 0.4, observe: -0.6 }, 16],
  ['saves the Guard', s => s.need, { keep: 0.6 }, 5],
]), { belief: 0.7 });
man('davout', 'Louis-Nicolas Davout', '1805-1815', 'davout', [7, 7, 6, 6, 5, 6, 0.22], [
  ['feels his way in fog', s => s.unsure * s.unsure, { observe: 1.2 }, 1],
  ['marches to a hard-pressed neighbour', s => s.need * no(s.beaten), { send: 1 }, 2],
  ['covers a threatened flank with whole divisions', s => s.danger * s.help, { send: 0.8 }, 3],
  ['strikes first when surprised', s => s.danger * weak(s) * no(s.good), { attack: 0.7, counter: 0.9 }, 4],
  ['pins the front and works round', s => s.strong, { turn: 1 }, 6],
  ['holds and tells what he sees', s => s.worn * s.strong, { hold: 0.8, observe: 0.4 }, 8],
  ['rests the foot after victory', s => s.beaten * s.worn, { observe: 0.8, pursue: -0.6 }, 10],
  ['stops at night', s => s.late * s.strong, { hold: 0.6, retreat: 0.5 }, 14],
  ['narrow front against more guns and horse', s => weak(s) * s.good, { hold: 0.8, keep: 0.4 }, 13],
]);
man('lannes', 'Jean Lannes', '1800-1809', 'lannes-ney-murat', [9, 6, 7, 7, 7, 4, 0.15], [
  ['attacks what bars his road', s => no(s.time) * no(s.worn), { attack: 0.8 }, 0],
  ['works round while the front holds', s => s.strong, { turn: 0.5 }, 1],
  ['holds thinly until the army comes', s => s.time * s.help, { hold: 1.2 }, 3],
  ['falls back slowly and turns to strike', s => s.danger * s.time, { counter: 1 }, 5],
]);
man('ney', 'Michel Ney', '1805-1815', 'lannes-ney-murat', [9, 4, 9, 4, 6, 4, 0.2], [
  ['goes straight at one clear aim', s => no(s.unsure) * superior(s), { attack: 1 }, 0],
  ['will not wait for his divisions', s => s.help * no(s.danger), { attack: 0.8, wait: -0.8 }, 2],
  ['retires by divisions behind each other', s => s.danger * weak(s), { retreat: 0.8 }, 3],
  ['draws others to where he stands', s => s.need, { send: 0.8 }, 5],
  ['launches horse without foot', s => s.beaten * no(s.help), { attack: 0.8 }, 6],
]);
man('murat', 'Joachim Murat', '1805-1813', 'lannes-ney-murat', [10, 2, 9, 5, 10, 2, 0.3], [
  ['rides for the next bridge ahead of a retreat', s => s.beaten, { turn: 0.8, pursue: 0.5 }, 0],
  ['commits all the horse in waves', s => s.need, { counter: 1 }, 3],
  ['talks when he lacks foot', s => s.help * s.late, { talk: 0.8 }, 5],
]);
man('marmont', 'Auguste de Marmont', '1809-1814', 'marmont-eugene', [6, 7, 6, 6, 6, 8, 0.3], [
  ['waits behind a river', s => weak(s) * s.help, { hold: 0.6, wait: 0.6 }, 0],
  ['turns the same flank again', s => s.strong, { turn: 1 }, 2],
  ['strikes between careless columns', s => s.chance * weak(s), { turn: 1 }, 6],
  ['strikes the careless pursuer', s => s.beaten * s.late, { counter: 0.6, attack: 0.4 }, 8],
]);
man('eugene', 'Eugene de Beauharnais', '1809-1814', 'marmont-eugene', [6, 5, 5, 6, 6, 6, 0.18], [
  ['attacks first', s => s.help * no(s.danger), { attack: 0.5 }, 1],
  ['breaks off with a blow', s => s.danger * s.worn, { retreat: 0.8, counter: 0.5 }, 3],
  ['one reserve brigade, and goes himself', s => s.need, { send: 0.6 }, 6],
  ['suspends the attack for an open flank', s => s.danger * s.unsure, { send: 0.8, attack: -0.5 }, 7],
]);
man('massena', 'Andre Massena', '1796-1811', 'massena-soult', [8, 8, 7, 7, 5, 5, 0.22], [
  ['pins one, strikes the other', s => s.chance, { attack: 0.5, turn: 0.5 }, 0],
  ['retakes a key point at once', s => s.need, { counter: 0.8, attack: 0.5 }, 1],
  ['slips away after a won day', s => s.worn * weak(s), { retreat: 0.8 }, 2],
  ['shifts to the flank when the front failed', s => s.worn * s.strong, { turn: 1 }, 4],
  ['leaves the impregnable alone', s => max(0, s.strong - 0.8) * 5, { wait: 1, attack: -1 }, 6],
  ['holds on, brigade by brigade', s => s.time, { hold: 0.6, counter: 0.4 }, 7],
]);
man('soult', 'Jean-de-Dieu Soult', '1799-1815', 'massena-soult', [6, 6, 5, 5, 4, 6, 0.28], [
  ['masses against one part', s => s.chance, { attack: 0.4, turn: 0.6 }, 0],
  ['shows here and goes round there', s => s.strong, { turn: 1 }, 2],
  ['holds what he has when surprised', s => s.unsure * s.need, { hold: 1 }, 3],
  ['waits for the full array', s => s.help * no(s.need), { wait: 0.6 }, 4],
  ['keeps the reserve back, then late', s => s.need * s.strong, { wait: 0.5, send: -0.5 }, 5],
]);
// ---------- Russia ----------
man('suvorov', 'Alexander Suvorov', '1773-1799', 'suvorov', [10, 4, 8, 7, 9, 4, 0.25], [
  ['strikes before the enemy is ready', s => s.chance, { attack: 1 }, 0],
  ['masks one army, marches at the other', s => s.chance * s.danger, { attack: 0.6, join: 0.4 }, 1],
  ['lets a landing come close', s => s.good * s.help, { wait: 0.8, counter: 0.5 }, 2],
  ['storms at once after one rehearsal', s => s.strong * superior(s), { attack: 1, guns: -0.4, hold: -0.4 }, 5],
  ['goes again with any fresh body', s => s.help * s.worn, { attack: 1, send: 0.6, retreat: -1 }, 10],
  ['rides ahead and feeds in what arrives', s => s.need, { send: 1 }, 12],
  ['day and night after the beaten', s => s.beaten * no(s.danger), { pursue: 1 }, 13],
  ['saves the army when nothing is left', s => s.worn * s.danger * weak(s), { retreat: 0.8 }, 15],
]);
man('kutuzov', 'Mikhail Kutuzov', '1805-1812', 'kutuzov', [3, 10, 2, 8, 4, 4, 0.28], [
  ['will not move before he knows', s => s.unsure, { wait: 1, observe: 0.6, attack: -0.6 }, 0],
  ['goes back to his reinforcements', s => weak(s) * s.help, { retreat: 0.8 }, 1],
  ['traps one lost division', s => s.chance * superior(s), { turn: 1 }, 2],
  ['buys time with a rearguard', s => weak(s) * s.danger, { retreat: 0.8 }, 3],
  ['does not storm works', s => s.strong, { attack: -0.6, hold: 0.4 }, 4],
  ['stops at the edge of a won field', s => s.beaten, { pursue: -0.8, wait: 0.5 }, 5],
  ['holds in front, secret corps behind', s => s.chance * s.strong, { turn: 0.8 }, 7],
  ['feeds a beaten wing early', s => s.need, { send: 0.8 }, 9],
  ['leaves by night', s => s.worn * s.late, { retreat: 1 }, 10],
]);
man('bagration', 'Pyotr Bagration', '1799-1812', 'bagration-barclay', [8, 4, 7, 8, 7, 4, 0.22], [
  ['stands to buy time', s => s.time, { hold: 0.8, wait: 0.5 }, 0],
  ['uses a repulse to withdraw', s => s.time * s.danger, { retreat: 0.6, counter: 0.5 }, 4],
  ['goes round when alone', s => weak(s) * s.danger * s.unsure, { retreat: 1 }, 6],
  ['calls all neighbours early', s => s.need, { send: 1 }, 7],
  ['hides his strength, then turns', s => s.chance, { turn: 0.7 }, 9],
]);
man('barclay', 'Mikhail Barclay de Tolly', '1807-1813', 'bagration-barclay', [4, 9, 3, 4, 3, 6, 0.25], [
  ['gives up a battle without purpose', s => weak(s) * s.danger * no(s.time), { retreat: 0.8 }, 0],
  ['shifts toward a threat', s => s.danger * no(weak(s)), { join: 0.7 }, 2],
  ['makes a line of the first regiments', s => s.time * s.need, { hold: 0.8 }, 4],
  ['moves the idle wing across', s => s.need * s.good, { send: 0.6, keep: 0.6 }, 6],
  ['will not leave ground he cannot regain', s => s.good * s.strong, { hold: 0.8, attack: -0.8 }, 9],
]);
man('bennigsen', 'Levin Bennigsen', '1806-1813', 'bennigsen-miloradovich', [5, 7, 5, 6, 2, 8, 0.28], [
  ['one day on chosen ground', s => s.help * weak(s), { hold: 0.8 }, 0],
  ['feeds a pressed wing in steps', s => s.need * no(s.danger), { send: 0.5 }, 2],
  ['swings the wing back and enfilades', s => s.danger * s.good, { counter: 1 }, 3],
  ['deep reserve in the centre', s => weak(s) * s.good, { keep: 1 }, 4],
  ['leaves in the dark', s => s.late * s.worn, { retreat: 1 }, 6],
  ['guns first, then the army', s => s.danger * weak(s), { guns: 0.6, retreat: 0.4 }, 7],
  ['halts for an absent neighbour', s => s.help * s.danger, { wait: 0.8 }, 10],
]);
man('miloradovich', 'Mikhail Miloradovich', '1799-1813', 'bennigsen-miloradovich', [8, 4, 8, 8, 6, 5, 0.22], [
  ['fights the first day', s => s.time, { hold: 0.6 }, 0],
  ['bluffs when he cannot win', s => s.time * weak(s), { talk: 1 }, 1],
  ['meets the pursuer with fresh men', s => s.need * s.chance, { counter: 0.8, wait: 0.4 }, 2],
  ['the nearer danger first', s => s.danger * s.chance, { attack: 0.6 }, 3],
  ['mauls a column on the road', s => s.chance, { turn: 0.5, wait: 0.3 }, 6],
]);
// ---------- Prussia ----------
man('bluecher', 'Gebhard von Bluecher', '1806-1815', 'bluecher-gneisenau', [10, 4, 9, 8, 9, 4, 0.25], [
  ['lets enough across, then strikes', s => s.chance * s.good, { wait: 0.9, counter: 0.9 }, 2],
  ['attacks because a friend is fighting', s => s.need * s.help, { attack: 1, wait: -0.6 }, 4],
  ['drives on the same night', s => s.beaten, { pursue: 1 }, 5],
  ['seeks the next way forward', s => s.worn * s.help, { join: 0.8, attack: 0.3 }, 6],
  ['gives nothing away from the chosen point', s => s.need * superior(s), { keep: 0.8, send: -0.8 }, 8],
]);
man('gneisenau', 'August von Gneisenau', '1813-1815', 'bluecher-gneisenau', [8, 5, 8, 6, 10, 5, 0.25], [
  ['the bolder of two plans', s => no(weak(s)) * no(s.unsure), { attack: 0.5 }, 0],
  ['writes the pursuit within the hour', s => s.beaten * no(s.strong), { pursue: 1 }, 2],
  ['keeps the corps together', s => s.danger * s.help, { join: 1 }, 3],
  ['careful when alone in command', s => s.unsure * s.strong, { hold: 0.6, retreat: 0.5 }, 5],
]);
man('brunswick', 'Karl Wilhelm Ferdinand of Brunswick', '1792-1806', 'brunswick-hohenlohe', [4, 8, 2, 4, 3, 7, 0.28], [
  ['cannonades, then calls it off', s => s.strong, { guns: 1, attack: -0.8 }, 0],
  ['holds the last reserve until sure', s => s.need * s.unsure, { keep: 1, send: -0.5 }, 2],
  ['rides there with a large reserve', s => s.need * no(s.unsure), { send: 0.8 }, 4],
  ['stops after a short pursuit', s => s.beaten, { pursue: -1, retreat: 0.5 }, 5],
  ['consults instead of acting', s => s.unsure, { wait: 0.9, talk: 0.5 }, 7],
]);
man('hohenlohe', 'Friedrich Ludwig of Hohenlohe', '1793-1806', 'brunswick-hohenlohe', [7, 3, 6, 7, 6, 4, 0.08], [
  ['halts in line for the promised help', s => s.help * s.strong, { wait: 1.2, attack: -0.5 }, 5],
  ['gives a successful subordinate more', s => s.beaten, { turn: 0.5 }, 2],
  ['gives way when spent', s => s.worn * s.danger * weak(s), { talk: 1 }, 7],
]);
man('kalckreuth', 'Friedrich Adolf von Kalckreuth', '1793-1807', 'brunswick-hohenlohe', [4, 7, 3, 4, 2, 6, 0.4], [
  ['strikes those who climb his slope', s => s.good * s.chance, { counter: 1 }, 2],
  ['leads the counter-stroke for a flank village', s => s.danger * s.good * no(s.time), { counter: 0.8 }, 3],
  ['halts without an order', s => s.need * s.unsure, { wait: 1.2, send: -0.8 }, 4],
  ['covers the beaten', s => s.time, { hold: 0.8 }, 5],
  ['talks when cut off', s => s.danger * s.worn, { talk: 0.8 }, 7],
]);
// ---------- Austria ----------
man('charles', 'Archduke Charles', '1796-1809', 'charles', [5, 8, 3, 5, 3, 5, 0.2], [
  ['feels first, attacks tomorrow', s => s.unsure * no(s.strong), { observe: 1 }, 1],
  ['waits for the guns of the other column', s => s.unsure * s.help, { wait: 1 }, 2],
  ['horse threatens until the foot is up', s => s.help * s.need, { observe: 0.6, wait: 0.4 }, 3],
  ['leads the grenadiers to the break', s => s.need * s.danger * no(s.help), { counter: 1 }, 4],
  ['front attack with one wing refused', s => s.strong * superior(s), { attack: 0.3 }, 6],
  ['strikes a half-crossed army', s => s.chance * s.good, { counter: 0.9, wait: 0.5 }, 8],
  ['breaks off while in order', s => s.danger * weak(s), { retreat: 0.8 }, 9],
  ['stops on the won field', s => s.beaten, { hold: 0.5, guns: 0.5, pursue: -0.6 }, 10],
]);
man('schwarzenberg', 'Karl Philipp zu Schwarzenberg', '1809-1814', 'schwarzenberg-austrians', [4, 9, 3, 7, 3, 5, 0.18], [
  ['gives ground before Napoleon', s => s.danger * s.worn, { retreat: 0.7 }, 0],
  ['puts the attack off for missing corps', s => s.help, { wait: 0.8, attack: -0.4 }, 2],
  ['pins in front, goes round', s => s.chance * superior(s), { turn: 0.7 }, 3],
  ['marches the others to the one attacked', s => s.need, { send: 0.9 }, 4],
  ['half a pursuit', s => s.beaten, { wait: 0.4, pursue: -0.3 }, 7],
]);
man('melas', 'Michael von Melas', '1799-1800', 'schwarzenberg-austrians', [6, 4, 6, 8, 3, 4, 0.2], [
  ['attacks to reopen his road', s => s.danger, { attack: 0.8 }, 0],
  ['detaches too much for the rear', s => s.danger * s.unsure, { send: 0.7 }, 3],
  ['thinks the day won', s => s.beaten, { wait: 0.6, pursue: -0.3 }, 5],
  ['saves the army by convention', s => s.danger * s.worn, { talk: 1.2 }, 6],
]);
man('mack', 'Karl Mack von Leiberich', '1805', 'schwarzenberg-austrians', [6, 2, 8, 3, 2, 3, 0.12], [
  ['plans to strike, then drops it', s => s.danger, { counter: 0.5, retreat: 0.3 }, 0],
  ['believes what he hopes', s => s.unsure, { pursue: 0.8, attack: 0.3 }, 3],
  ['defies, then bargains', s => s.danger * s.worn, { hold: 0.7, talk: 0.7 }, 5],
]);
// ---------- Britain ----------
man('wellington', 'Arthur Wellesley, Wellington', '1803-1815', 'wellington', [6, 9, 5, 3, 4, 2, 0.22], [
  ['no battle without lasting gain', s => s.danger * no(s.chance) * no(s.need), { retreat: 0.7, wait: 0.5 }, 0],
  ['attack is safer than retreat', s => s.chance * weak(s), { attack: 0.8, turn: 0.6 }, 1],
  ['hides behind the crest', s => s.good * no(s.chance), { hold: 1 }, 2],
  ['slides brigades behind the ridge', s => s.danger * s.good, { send: 0.6, hold: 0.4 }, 5],
  ['strikes an army strung out', s => max(0, s.chance - 0.5) * 2, { attack: 1.2, turn: 0.8 }, 6],
  ['gives up the lesser of two aims', s => s.danger * s.need, { hold: 0.5 }, 7],
  ['converging columns at the one road', s => superior(s) * s.strong, { turn: 0.8 }, 9],
  ['wants a firm promise from the ally', s => s.help * weak(s), { retreat: 0.4, join: 0.6 }, 11],
  ['measured help to a hole in the line', s => s.need, { send: 0.9 }, 14],
], { behind: true, reverse: true });                                        // stands behind the crest, generals/wellington rule 2; blind/06
// ---------- Spain, Poland, Ottoman Empire ----------
man('castanos', 'Francisco Javier Castanos', '1808', 'spain-poland', [3, 8, 3, 9, 2, 4, 0.45], [
  ['shows in front, goes round behind', s => s.strong, { turn: 0.8, guns: 0.5 }, 1],
  ['checks the news, then sends one column', s => s.unsure * s.beaten, { observe: 1 }, 4],
]);
man('reding', 'Teodoro Reding', '1808-1809', 'spain-poland', [7, 5, 7, 5, 3, 8, 0.2], [
  ['feints at the ferry, uses the ford', s => s.strong, { turn: 1 }, 0],
  ['rests tired men even after success', s => s.worn, { hold: 0.6, wait: 0.5 }, 1],
  ['deploys on the nearest ridge', s => s.unsure * s.danger, { hold: 1 }, 2],
  ['stays for honour', s => weak(s), { hold: 0.5, retreat: -0.5 }, 5],
]);
man('cuesta', 'Gregorio Garcia de la Cuesta', '1808-1809', 'spain-poland', [8, 3, 9, 2, 6, 3, 0.08], [
  ['a general action in the open', s => no(s.danger), { attack: 1 }, 0],
  ['puts off an ally\'s hour', s => superior(s) * s.unsure, { wait: 1, attack: -1 }, 3],
  ['follows alone', s => s.beaten, { pursue: 1 }, 4],
]);
man('blake', 'Joaquin Blake', '1808-1811', 'spain-poland', [4, 6, 5, 4, 2, 5, 0.3], [
  ['hills and guns in the centre', s => s.good, { hold: 0.9 }, 0],
  ['retreats early', s => s.danger * weak(s), { retreat: 0.8 }, 1],
  ['sends a part and asks for proof', s => s.danger * s.unsure, { send: 0.5, observe: 0.5 }, 3],
]);
man('poniatowski', 'Jozef Poniatowski', '1792-1813', 'spain-poland', [7, 6, 7, 8, 3, 7, 0.2], [
  ['one day of battle for honour', s => weak(s) * s.time, { hold: 0.9 }, 0],
  ['leads a fresh battalion back', s => s.need, { counter: 0.6 }, 1],
  ['empty provinces, not the army', s => s.chance * weak(s), { turn: 1 }, 3],
  ['holds a flank to the last', s => s.time * s.need, { hold: 0.8 }, 6],
]);
man('dabrowski', 'Jan Henryk Dabrowski', '1797-1812', 'spain-poland', [7, 5, 7, 6, 5, 2, 0.25], [
  ['bends the line outward', s => s.danger * no(weak(s)), { turn: 0.5 }, 0],
  ['covers the train on both wings', s => s.time * s.danger, { retreat: 0.6, hold: 0.4 }, 3],
  ['invades in turn', s => s.chance * weak(s), { turn: 1 }, 4],
]);
man('koca-yusuf', 'Koca Yusuf Pasha', '1788-1791', 'ottoman', [6, 7, 4, 6, 2, 6, 0.45], [
  ['bombards, then one key point', s => s.strong, { guns: 1 }, 2],
  ['halts until the flank is safe', s => s.beaten * s.unsure, { wait: 1, pursue: -0.6 }, 3],
  ['digs in and asks for peace', s => s.worn * weak(s), { hold: 0.7, talk: 0.5 }, 6],
]);
man('aziz', 'Laz Aziz Ahmed Pasha', '1809-1811', 'ottoman', [7, 6, 7, 5, 2, 7, 0.5], [
  ['entrenches every halt', s => s.good, { hold: 0.8 }, 0],
  ['feints first', s => superior(s) * no(s.good), { turn: 0.8 }, 1],
  ['breaks off and waits to be stormed', s => s.worn, { retreat: 0.7 }, 3],
]);
man('murad', 'Murad Bey', '1798-1800', 'ottoman', [8, 5, 6, 4, 3, 2, 0.28], [
  ['charges the exposed wing', s => s.chance, { attack: 1 }, 0],
  ['leaves early for the desert', s => s.worn, { retreat: 1 }, 2],
  ['keeps out of another man\'s battle', s => s.unsure * superior(s), { talk: 0.8 }, 4],
]);
man('hasan', 'Kethuda Hasan Pasha', '1788-1789', 'ottoman', [5, 6, 5, 7, 2, 5, 0.4], [
  ['camps and prepares first', s => superior(s) * no(s.need), { wait: 0.8 }, 2],
  ['throws horse into a gap', s => s.chance * s.need, { counter: 1 }, 3],
]);
man('ziya', 'Koer Yusuf Ziya Pasha', '1799-1810', 'ottoman', [4, 6, 4, 8, 1, 3, 0.6], [
  ['a strong part out, the rest at home', s => s.good * s.need, { send: 0.8, keep: 0.6 }, 0],
  ['takes advice and delays', s => no(s.need) * no(s.strong), { wait: 0.7 }, 1],
  ['a general charge round the enemy', s => s.strong * superior(s), { attack: 0.6 }, 3],
]);

// other spellings, and a plain sound general for anybody without a file
const also = { napoleon: 'napoleon-young', bonaparte: 'napoleon-young', blucher: 'bluecher', 'blücher': 'bluecher', charles_archduke: 'charles',
  barclay_de_tolly: 'barclay', wellesley: 'wellington', soult_nicolas: 'soult' };
for (const [k, v] of Object.entries(also)) Object.defineProperty(P, k, { value: P[v], enumerable: false });
man('sound', 'A sound general', '', 'none', [5, 5, 5, 5, 5, 5, WAR.values.general.reserve], []);
// the profile of a commander or an army: by name, by object, or the sound one. Napoleon's two ages are told apart by the year if it is given.
WAR.profile = (who, year) => {
  if (who && typeof who === 'object') return who;
  if (who === 'napoleon' && year >= 1809) return P['napoleon-late'];
  return who && P[who] || P.sound;
};
})();
