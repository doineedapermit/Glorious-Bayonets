// Does the computer general decide like the man? node war/tools/decide.js [aside] [man=davout] [list] [cases]
// 327 recorded decisions (decisions.json, from docs/research/generals/*.json). Each tells the general only what the man knew, as a few
// numbers, and asks him to choose among the options the historian wrote down. The same WAR.weigh decides in a battle.
// A third (109, named by `list`) is set aside: nobody may tune on it. Without the word `aside` this tool does not even count it.
//
// How the cases were coded: situation and options first, without looking at the choice (codes frozen), then the choice by number. For 50 cases
// the coder had already seen the choice; none of those is among the cases set aside. The coder knows the history of these wars, and the
// habits in profiles.js come from the same research files as the cases, so even the cases set aside are not a fully independent test.
// `sees`: letter + tenths: o odds, c chance, b beaten, d danger, s strong, g good, h help, e need, t time, w worn, u unsure, l late.
// Option code: one or two kinds of action and the stake 0..9. A attack F turn C counter H hold W wait R retreat S send K keep P pursue
// O observe J join G guns X talk.
const load = require('../load.js'), path = require('path'), fs = require('fs');
const SEES = { o: 'odds', c: 'chance', b: 'beaten', d: 'danger', s: 'strong', g: 'good', h: 'help', e: 'need', t: 'time', w: 'worn', u: 'unsure', l: 'late' };
const KIND = { A: 'attack', F: 'turn', C: 'counter', H: 'hold', W: 'wait', R: 'retreat', S: 'send', K: 'keep', P: 'pursue', O: 'observe', J: 'join', G: 'guns', X: 'talk' };
const read = text => { const s = {}; for (const w of Object.values(SEES)) s[w] = 0;
  for (const [, k, v] of text.matchAll(/([a-z])(-?\d+)/g)) s[SEES[k]] = v / 10; return s; };
const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'decisions.json'), 'utf8')).map(c => ({ ...c, s: read(c.sees),
  choices: c.options.map(([code]) => ({ kinds: [...code.replace(/\d+/, '')].map(k => KIND[k]), stake: +code.match(/\d+/)[0] })) }));
// Napoleon is two men: cases up to Friedland, and from Aspern on
const who = c => c.man === 'napoleon' ? (+c.id.split('-').pop() <= 8 ? 'napoleon-young' : 'napoleon-late') : c.man;
const best = worth => worth.reduce((b, v, i) => v > worth[b] ? i : b, 0);

const judge = (WAR, set, profileOf) => {
  let hit = 0, chance = 0, second = 0; const wrong = [];
  for (const c of set) {
    const { worth, why } = WAR.weigh(c.s, c.choices, profileOf(c)), pick = best(worth);
    chance += 1 / worth.length;
    const order = worth.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]), place = order.findIndex(o => o[1] === c.chose - 1);
    if (pick === c.chose - 1) hit++; else wrong.push({ c, pick, why: why[pick] });
    if (place < 2) second++;
  }
  return { n: set.length, hit, chance, second, wrong };
};
module.exports = { cases, judge, who, best };
if (require.main !== module) return;

const WAR = load(), args = process.argv.slice(2), man = (args.find(a => a.startsWith('man=')) || '').slice(4);
if (WAR.problems.length) { console.log('the engine does not load:', WAR.problems.join('\n')); process.exit(1); }
if (args.includes('list')) { console.log(cases.filter(c => c.aside).map(c => `${c.id}  ${c.battle}`).join('\n')); process.exit(0); }
const aside = args.includes('aside'), set = cases.filter(c => c.aside === aside && (!man || c.man === man));
const wilson = (k, n) => { const z = 1.96, p = k / n, d = 1 + z * z / n, m = p + z * z / 2 / n, r = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n);
  return `${Math.round((m - r) / d * 100)}-${Math.round((m + r) / d * 100)}%`; };
const line = (name, k, n) => console.log(`${name.padEnd(44)} ${String(Math.round(k)).padStart(4)} of ${n}  ${String(Math.round(k / n * 100)).padStart(3)}%   95%: ${wilson(k, n)}`);
console.log(aside ? `SET ASIDE, never tuned on: ${set.length} decisions` : `tuning cases: ${set.length} decisions`);
const own = judge(WAR, set, who), names = Object.keys(WAR.profiles).filter(n => n !== 'sound');
line('guessing', own.chance, own.n);
line('always the last option written down', set.filter(c => c.chose === c.options.length).length, own.n);
line('a sound general without character', judge(WAR, set, () => 'sound').hit, own.n);
let others = 0, tries = 0;
for (let k = 1; k < names.length; k++) { others += judge(WAR, set, c => names[(names.indexOf(who(c)) + k) % names.length]).hit; tries += set.length; }
line('another man\'s profile (mean of all others)', others / tries * own.n, own.n);
line('HIS OWN PROFILE', own.hit, own.n);
line('his choice among its first two', own.second, own.n);
if (!man) {
  const rows = names.map(n => { const mine = set.filter(c => who(c) === n), r = judge(WAR, mine, who); return `${n} ${r.hit}/${r.n}`; });
  console.log('by man: ' + rows.join(', '));
}
if (args.includes('cases') || man) for (const { c, pick, why } of own.wrong) console.log(`- ${c.id} ${c.battle}: he chose "${c.options[c.chose - 1][1]}", the profile "${c.options[pick][1]}"${why.length ? ` (${why.join('; ')})` : ''}`);
