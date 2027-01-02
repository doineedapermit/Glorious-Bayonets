// Writes credits/credits.js: the hand-written book.js and the tables of pictures/CREDITS.md and people/CREDITS.md in one. node credits/tools/build.js [--root FOLDER]
const fs = require('fs'), path = require('path'), at = process.argv.indexOf('--root'), B = require('./book.js'), root = at > 0 ? path.resolve(process.argv[at + 1]) : B.root, nypl = require('./nypl.json');
const read = f => fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8') : '';
const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(s => s.trim()), bare = s => s.replace(/"/g, '').replace(/^(.)/, c => c.toUpperCase());
const ENGLISH = { 'Не ранее 1815': 'not before 1815', 'um 1810, Buch 1828': 'about 1810',  'не позднее XIX в': 'not after the 19th century', 'Конец XVIII века': 'end of the 18th century', 'Gavure du 19eme siècle': '19th century', 'XIXe siècle': '19th century', 'unbekannter Maler': 'artist not known', 'unbekannter Künstler': 'artist not known', 'portrait gravé du 19e siècle': 'artist not known', 'op unknown': 'artist not known', unsigned: 'artist not known', 'oil paint, author unknown': 'artist not known' };
const english = s => ENGLISH[s] || s, short = y => y.replace(/[;:].*| by (its|dress|publisher|the artist).*|, same series.*/, '').replace(/\bcirca\b/gi, 'about').replace(/\bXIX century/, '19th century').replace(/ \(in Julian.*/, '');
// a date of the scan or of the upload is not the date of the picture; notes in brackets and words of other languages do not help a player
const aged = y => { const t = y.replace(/^an X \((.*)\)$/, '$1').replace(/ \[\d+\]$/, '').replace(/^Early to mid-19th Century print$/i, 'first half of the 19th century').replace(/^(\d{4})-\d\d-\d\d$/, '$1').replace(/^(No|After|Before|Between|Early) /, w => w.toLowerCase()).replace(/^19th c\./, '19th century'); return /\b20\d\d\b|^\d\d?[\/.-]\d\d?[\/.-]\d\d/.test(t) ? 'not dated' : t; };
const person = s => s.replace(/^J\.M\.N\. Frémy \(graveur\), d'après Robert Lefèvre \(peintre\)\.?$/, 'J. M. N. Frémy, after Robert Lefèvre').replace(/^Ambroise Tardieu \(directeur de publication\) et Forestier \(dessinateur\)$/, 'Forestier, published by Ambroise Tardieu').replace(/ \(Stecher\)/, ', engraver').replace(/, Druck A\. Mahek, Prag$/, '; printed by A. Mahek, Prague').replace(/^Serie Portraits.*/, 'Ambroise Tardieu').replace(/; After /g, ', after ').replace(/\) After /, '), after ').replace(/^French artist, not known, early 19th century$|^artist not known, 19th century$/, m => m.replace(/, [e1].*/, '')).replace(/^(After [^;]+); (.+)$/, '$2, a$1').replace(/, aAfter /, ', after ').replace(/^Engraving by (Elisabeth G\. Herhan).*/, '$1, after Jean-Urbain Guérin').replace(/^Unknown( French)? artist/, (m, f) => f ? 'French artist, not known' : 'artist not known').replace(/^unknown painter/, 'artist not known').replace(/HÖFEL/, 'Höfel').replace(/^Forestier, 1818$/, 'Forestier').replace(/^Artist not named on the page.*/, 'artist not known').replace(/^Signed at the lower left, not read$/, 'signed, but the name cannot be read');
const undated = y => /^not dated|^undated|^not given|^unknown/i.test(y) ? 'not dated' : y.replace(/ on the (record|page)/, '').replace(/(\d)(?= th century)/, '$1').replace(/ th century/, 'th century');
const problems = [];

// ---------- plates and paintings ----------
const plates = [], paintings = [];
for (const l of read('pictures/CREDITS.md').split('\n')) { const c = cells(l); if (!/^[a-z][\w-]*$/.test(c[0]) || c.length < 8) continue;
  const [key, what, artist, title, year, source, rights, match] = c, image = (source.match(/NYPL image (\d+)/) || [])[1], url = (source.match(/https?:\/\/\S+/) || [''])[0].replace(/[,;)]+$/, '');
  const where = image ? 'The New York Public Library, Vinkhuijzen Collection, image ' + image : /^Brown/.test(source) ? 'Brown University Library, Anne S.K. Brown Military Collection' : /Polona/.test(source) ? 'National Library of Poland, polona.pl' : source.split(/,? ?https?:/)[0].replace(/[;,] image from .*/, '').trim();
  if (image && !nypl[image]) problems.push(`${key}: NYPL image ${image} is not in the library's list of free pictures (nypl.json)`);
  const item = { key, what, by: bare(artist), title: /^"[^"]*"$/.test(title) ? title.slice(1, -1) : title.replace(/"([^"]*)"/g, '“$1”'), year: short(undated(year)), at: where, from: image ? `https://digitalcollections.nypl.org/items/${nypl[image]}` : url.replace('/item/x,ODM3Nzk4MQ', '/item/l-armee-du-duche-de-varsovie,ODM3Nzk4MQ').replace('/item/x,MTIxNDIwMDYw', '/item/kosynier,MTIxNDIwMDYw').replace('/item/x,MTAzOTQ0NjY5', '/item/wojsko-polskie-z-okresu-ksiestwa-warszawskiego-woltyzerery-1-2-3-dywizjii,MTAzOTQ0NjY5'), licence: 'pd', near: /^Exact/.test(match) || /^(art|scene)-/.test(key) ? undefined : 1, files: [`pictures/${key}.webp`], ...B.better[key] };
  (/^(art|scene)-/.test(key) ? paintings : plates).push(item); }

// ---------- portraits ----------
const portraits = [];
for (const l of read('people/CREDITS.md').split('\n')) { const c = cells(l); if (!/\.webp$/.test(c[0]) || c.length < 6) continue;
  const key = c[0].replace('.webp', ''), licence = /^cc0/i.test(c[5]) ? 'cc0' : /^public domain/i.test(c[5]) ? 'pd' : /BY-SA 4/i.test(c[5]) ? 'bysa4' : /BY 4/i.test(c[5]) ? 'by4' : /BY 3/i.test(c[5]) ? 'by3' : '';
  if (!licence && !B.betterPeople[key]) problems.push(`${key}: unknown licence "${c[5]}"`);
  const { of, ...more } = B.betterPeople[key] || {}, same = of && c[4].toLowerCase().includes(of.toLowerCase()); if (of && !same) problems.push(`${key}: the picture is another one now; take its words out of betterPeople in book.js, after a look at the new source page`);
  portraits.push({ key, what: c[1], by: /^(unknown author|not named|неизвестный|unidentified|anonym)/i.test(c[2]) ? 'artist not known' : person(english(c[2]).replace(/\s*\/\s*/g, '; ')), year: aged(short(english(undated(c[3])))), at: 'Wikimedia Commons', from: c[4], licence, files: [`people/portraits/${key}.webp`], ...(same ? more : {}) }); }

const pic = (title, short, items, changed) => ({ title, short, changed, items });
const G = B.groups, groups = {
  paintings: pic('Paintings', `${paintings.length} pictures of battles and camps, most of them from Brown University Library.`, paintings, 'Cut out, light and colour changed a little.'),
  plates: pic('Soldiers', `${plates.length} old prints and drawings of uniforms, from the New York Public Library, Brown University Library and the National Library of Poland.`, plates, 'Cut out, cleaned, paper and colour made alike. Nothing was drawn into them, save a small spot of colour on the sleeve of one lancer.'),
  portraits: pic('Commanders', `${portraits.length} portraits, all from Wikimedia Commons. ${portraits.filter(p => /Dawe/.test(p.by)).length} of them are by George Dawe, from his workshop or after him.`, portraits, 'Cut to head and shoulders and made smaller.'), ...G };
const order = ['paintings', 'plates', 'portraits', 'music', 'sound', 'land', 'field', 'symbols', 'letters', 'code', 'study'];
for (const g of order) for (const i of groups[g].items) { for (const k of ['what', 'by', 'at', 'from', 'licence', 'files']) if (!i[k] || !i[k].length) problems.push(`${g}, ${i.key || i.what}: no ${k}`); if (i.licence && !B.licences[i.licence]) problems.push(`${i.what}: no such licence ${i.licence}`); }
const out = `// The credits of the whole game. Written by credits/tools/build.js; do not edit by hand: change tools/book.js, pictures/CREDITS.md or people/CREDITS.md and run it again.
// THANKS.groups: [{ key, title, short, changed, items: [{ what, by, title, year, at, from, licence, changed, note, files }] }], THANKS.licences: key -> { name, url, plain, text }
globalThis.THANKS = {
licences: ${JSON.stringify(B.licences, null, 1)},
symbols: ${JSON.stringify(B.symbols)},
made: ${JSON.stringify(B.made, null, 1)},
groups: [
${order.map(k => { const { items, ...g } = groups[k]; return `${JSON.stringify({ key: k, ...g }).slice(0, -1)},"items":[\n${items.map(i => JSON.stringify(i)).join(',\n')}]}`; }).join(',\n')}
] };
`;
if (problems.length) console.log(problems.join('\n'));
if (process.argv.includes('--dry')) { const f = path.join(__dirname, '..', 'credits.js'), same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === out; console.log(same ? 'credits.js is up to date' : 'credits.js is out of date: run build.js'); process.exit(problems.length || !same ? 1 : 0); }
fs.writeFileSync(path.join(__dirname, '..', 'credits.js'), out); console.log(order.map(k => `${k} ${groups[k].items.length}`).join(', ')); process.exit(problems.length ? 1 : 0);
