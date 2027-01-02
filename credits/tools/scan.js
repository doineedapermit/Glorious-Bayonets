// Lists every file of the game that somebody else made, with its entry in the credits, and fails (exit 1) when one has none.
//   node credits/tools/scan.js [--root FOLDER] [--list] [--accept]
// --list: print every such file with its source and licence. --root: look at another copy of the game with these credits.
// --accept: the files have been checked by a person; write their fingerprints to checked.json, so that the next scan tells which have changed since.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { createHash } = require('crypto');
const arg = k => process.argv.includes(k), at = process.argv.indexOf('--root'), root = at > 0 ? path.resolve(process.argv[at + 1]) : path.join(__dirname, '..', '..');
require('../credits.js'); const T = globalThis.THANKS, bad = [], warn = [];

// ---------- all files, as git sees them: also those not yet added, without what is ignored ----------
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.name === '.git' || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(d + e.name + '/') : [d + e.name]);
let files; try { files = execFileSync('git', ['-c', 'core.quotepath=off', 'ls-files', '-co', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(f => f && fs.existsSync(path.join(root, f))); if (!files.length) throw 0; } catch { files = walk(''); }
files = [...new Set(files)].sort();

// ---------- the entries: exact files only count as credit; an entry for a whole folder (war/battles/) is information ----------
const entry = new Map(); for (const g of T.groups) for (const i of g.items) for (const f of i.files) { if (!entry.has(f)) entry.set(f, []); entry.get(f).push({ ...i, group: g.key }); }
const made = T.made.map(([r, how]) => [new RegExp(r), how]), ours = f => made.find(([r]) => r.test(f));
const MEDIA = /\.(webp|png|jpe?g|gif|avif|bmp|ico|svg|mp3|ogg|oga|opus|wav|flac|m4a|mp4|webm|mid|midi|woff2?|ttf|otf|eot|glb|gltf|obj|fbx|stl|ktx2?|hdr|exr|dds|bin|wasm|pdf|zip|gz|hgt|tiff?|geojson|csv)$/i, TEXT = /\.(js|mjs|css|html?|json)$/i;
const checkedAt = path.join(__dirname, 'checked.json'), checked = fs.existsSync(checkedAt) ? JSON.parse(fs.readFileSync(checkedAt, 'utf8')) : {}, prints = {};
const body = f => { const b = fs.readFileSync(path.join(root, f)); if (!/\.js$/.test(f)) return b; const l = b.toString('utf8').match(/[A-Za-z0-9+\/=]{400,}/g); return l ? l.join() : b; };
const print = f => createHash('sha1').update(body(f)).digest('hex').slice(0, 12), rows = [];
// pieces of code that go from hand to hand and have a known maker: each needs its line under "Program" (what begins so). Not in lib/, where the library has its own
const KNOWN = [[/\.1031\b/, 'Hash without Sine'], [/>>> ?7, ?61 ?\|/, 'Mulberry32'], [/52\.9829189/, 'Interleaved gradient noise'], [/374761393/, 'Chance numbers for the corners'], [/mod289|taylorInvSqrt/, 'Simplex noise (Ashima Arts, MIT)'], [/iquilezles|iquilez/i, 'a formula of Inigo Quilez'], [/FxaaPixelShader|FXAA_/, 'FXAA'], [/freeverb/i, 'Freeverb'], [/agxDefaultContrast|RRTAndODTFit|ACESInputMat/, 'a film curve with a maker']];
// the print of a script that holds pictures or heights is that of its long strings: a changed order of battle is no reason to look at the source of the heights again
const LAW = /@license|@copyright|\bcopyright\b|SPDX-License|\(c\) ?(19|20)\d\d|©|\bMIT licen[cs]e|licensed under|all rights reserved|shadertoy\.com|stackoverflow\.com|codepen\.io|gist\.github\.com|unpkg\.com|cdnjs|jsdelivr/i;

const PLAIN = /\.(js|mjs|cjs|ts|css|html?|json|md|txt|py|sh|gitignore|webmanifest|xml|ya?ml|toml|sql)$|(^|\/)(LICEN[CS]E|\.git[a-z]+|CNAME|\.nojekyll)$/i, binary = f => { const b = Buffer.alloc(4096), h = fs.openSync(path.join(root, f), 'r'), n = fs.readSync(h, b, 0, 4096, 0); fs.closeSync(h); return b.subarray(0, n).includes(0); };
for (const f of files) {
  if (!MEDIA.test(f) && (!PLAIN.test(f) || binary(f))) { if (!entry.has(f)) { bad.push(`${f}: a kind of file this scan does not know, or data under the name of a text; say in book.js whose it is`); continue; } }
  if (f.startsWith('docs/') && TEXT.test(f) || /\.(md|txt|py)$/i.test(f) && !entry.has(f) && !/licen[cs]e/i.test(f)) continue;
  const e = entry.get(f), own = ours(f), media = MEDIA.test(f); let why = media ? 'picture, sound, font or data' : /licen[cs]e/i.test(f) ? 'text of a licence' : '';
  if (!why && TEXT.test(f) && !f.startsWith('credits/')) { const s = fs.readFileSync(path.join(root, f), 'utf8');
    if (/data:(image\/(?!svg)|audio|font|model|application\/(?!json))[^"'`]{400}|[A-Za-z0-9+/]{2000}|([A-Za-z0-9+/=]{60,}["'`\\+,\s]{1,12}){20}|((0x[0-9a-f]{1,8}|\d{1,3})\s*,\s*){1500}/i.test(s)) why = 'holds pictures or data inside';
    else if (/(^|\/)(lib|vendor|third_party)\//.test(f)) why = 'library';
    else if (/data:image\/svg/.test(s) && !e && !own && !/^(people|field|study|online|sound|war|ui|lessons)\//.test(f)) why = 'holds a drawing inside';
    else { const m = s.match(LAW); if (m && !/\/(tools|test)\//.test(f)) why = `speaks of rights: "${m[0]}"`; }
    if (!/(^|\/)(lib|tools|test)\//.test(f)) for (const [re, name] of KNOWN) if (re.test(s) && !(e || []).some(i => i.what.startsWith(name))) bad.push(`${f}: holds "${name}" (${s.match(re)[0]}), without a credit under code in book.js`);
    for (const m of s.matchAll(/<(?:script|link|img|audio|iframe)[^>]+(?:src|href)=["']?(https?:\/\/[^"'\s>]+)|@import\s+(?:url\()?["']?(https?:\/\/[^"')\s]+)|url\(["']?(https?:\/\/[^"')\s]+)|(?:\bfetch|\bimport|importScripts|new Worker|new Audio|new Image)\(\s*["'`](https?:\/\/[^"'`\s]+)|\.src\s*=\s*["'`](https?:\/\/[^"'`\s]+)/gi)) { const u = m.slice(1).find(Boolean); if (!/\/\/(localhost|127\.)/.test(u)) bad.push(`${f}: loads something from outside: ${u}`); }; }
  if (!why && !e) continue;
  if (e) { prints[f] = print(f); rows.push([f, why || 'named in the credits', e.map(i => `${i.what} | ${i.by} | ${i.licence && T.licences[i.licence].name} | ${i.from}`)]); if (!checked[f]) warn.push(`${f}: new, not checked yet (--accept after you have looked at its source page)`); else if (checked[f] !== prints[f]) (media || /^(library|holds)/.test(why) ? bad : warn).push(`${f}: has changed since it was checked. Look at its source page again, then --accept`); }
  else if (own && !/^speaks|^library/.test(why) && !(media && /^(docs|tools|war|study|online|sound|lessons|ui|art|credits)\//.test(f)) && !(why.startsWith('holds pictures') && !/data\/smoke|marks/.test(f))) rows.push([f, why, ['made for this game: ' + own[1]]]);
  else if (/^(tools|[a-z]+\/tools)\//.test(f) && !media) continue;
  else bad.push(`${f}: no credit (${why})`);
}

// ---------- entries without a file, and entries that are not complete ----------
for (const [f, l] of entry) if (f.endsWith('/') ? !files.some(x => x.startsWith(f)) : !files.includes(f)) (at > 0 ? warn : bad).push(`${f}: in the credits, but there is no such file (${l[0].what})`);
for (const g of T.groups) for (const i of g.items) { for (const k of ['what', 'by', 'at', 'from', 'licence']) if (!i[k]) bad.push(`${g.key}, ${i.what}: no ${k}`);
  const l = T.licences[i.licence]; if (!l) bad.push(`${i.what}: unknown licence`); else { if (/^(mit|isc|ofl|bsd|apache)/.test(i.licence) && !l.text) bad.push(`${i.what}: the text of ${l.name} must be shown`); if (/^by/.test(i.licence) && !(i.changed || g.changed)) bad.push(`${i.what}: ${l.name} asks to say what was changed`); if (/nc|nd/.test(i.licence)) bad.push(`${i.what}: ${l.name} forbids selling or changing`); } }
// every symbol, every texture
if (files.includes('icons.js')) { const w = globalThis.window; globalThis.window = {}; try { eval(fs.readFileSync(path.join(root, 'icons.js'), 'utf8')); for (const k in globalThis.window.SYMBOLS) if (globalThis.window.SYMBOLS[k] && !T.symbols[k]) bad.push(`icons.js: the symbol "${k}" has no maker in credits/tools/book.js`); } finally { globalThis.window = w; } }
// what people/CREDITS.md and pictures/CREDITS.md say now must be in credits.js
try { execFileSync(process.execPath, [path.join(__dirname, 'build.js'), '--dry', '--root', root], { stdio: 'pipe', encoding: 'utf8' }); } catch (e) { (at > 0 ? warn : bad).push(String(e.stdout || e.message).trim()); }

if (arg('--list')) for (const [f, why, l] of rows) console.log(`${f}  (${why})\n${l.map(x => '    ' + x).join('\n')}`);
if (arg('--accept')) { fs.writeFileSync(checkedAt, JSON.stringify(prints, null, 0).replace(/,/g, ',\n') + '\n'); console.log(`wrote ${Object.keys(prints).length} fingerprints`); for (const l of [warn, bad]) l.splice(0, l.length, ...l.filter(w => !/not checked yet|has changed since/.test(w))); }
const mine = rows.filter(r => r[2][0].startsWith('made for')).length;
for (const w of warn) console.log('look: ' + w); for (const b of bad) console.log('FAIL: ' + b);
console.log(`${files.length} files; ${rows.length - mine} with an entry, ${mine} made for this game, ${warn.length} to look at, ${bad.length} without a proper entry`); process.exitCode = bad.length ? 1 : 0;
