# Reads pictures/CREDITS.md and writes credits.js, the list behind "Art credits" in the menu. Run it after every change to CREDITS.md.
import json, pathlib, re
root = pathlib.Path(__file__).resolve().parents[2]
rows = {}
for l in (root / 'pictures/CREDITS.md').read_text().splitlines():
    if not l.startswith('| ') or l.startswith('| File'): continue
    key, what, artist, title, year, source, rights, match = [c.strip() for c in l.strip().strip('|').split(' | ')]
    a = re.split(r';|, signed|, hand|, aquatint|, not confirmed|, with ', artist)[0].strip()
    if a.startswith('Unsigned') or a == 'Unknown' or a.startswith('Unknown artist'): a = 'Artist unknown'
    if a.startswith('Monogram'): a = 'Signed "E.T."' if 'E.T.' in a else 'Signed with a monogram'
    if 'McLean' in artist: a += ', published by T. McLean'
    y = re.split(r';|: | by |, same|, published', year)[0].strip()
    museum = 'New York Public Library' if source.startswith('NYPL') else re.sub(r'^The ', '', source.split(',')[0])
    rows[key] = [what, a, 'undated' if y == 'not dated' else y, museum, re.search(r'https?://[^\s,)]+', source)[0], 0 if match.startswith('Exact') else 1]
assert len(rows) == 166, len(rows)
(root / 'credits.js').write_text('// Written by tools/plates/credits.py from pictures/CREDITS.md. what, artist, year, collection, link, 1 = close to the regiment but not exactly it\nwindow.CREDITS = {\n' + ''.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n' for k, v in rows.items()) + '};\n')
