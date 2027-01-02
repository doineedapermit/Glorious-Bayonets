# Dress of the allies (field/uniforms-allies.js)

Before this, every nation unknown to `uniforms.js` marched in French blue. Now these have their own dress by year: Westphalia (wf), Kingdom of Italy (it), Württemberg (wb), Saxony (sx), Bavaria (bv), the Netherlands (nl), Baden and Hesse-Darmstadt (both are `bd` in the orders of battle; a name with "Hess" decides), Hanover (hn), Brunswick (bw), Nassau (ns), Croats in French service (hr). Also the King's German Legion inside `uk`, the Dutch 3rd Grenadiers of the French Guard (until 1812; the 3rd Grenadiers of 1815 were Frenchmen in blue), the Saxon battalion in Dupas's division at Wagram, and two Prussian battalions in Saxon brigades at Jena (only as a stopgap, if nobody else dresses them).

## How it works

- One tailor is pushed into `F.tailors`. `FOOT[nation](unit, name, year, flank)` gives `[cut, colours, name]`; officer, drummer, colour bearer and pioneer are made from it. `HORSE` gives riders in the form of table L of `horses-dress.js`, `ART` the gunners, drivers and paint of the guns, `STAFF` the generals.
- The regiment is read from `u.regiment` and `u.name`: number, name of the chief, "Landwehr", "Jäger", "Militia", "KGL".
- **Units of several regiments** ("Detmers: 35th Jager, 2nd Line, 4 militia bns, 3rd battalion") are told apart by the list `MIXED`: each part of the unit is one of its regiments. `F.dressKey(unit)` returns the number of the part and is joined to the three caches of dresses. A new mixed unit needs one line there.
- New hats: `raupe` (the crested leather helmet of Bavaria; `low` for Baden and Württemberg; `comb` and a fur turban for the metal helmets of Saxon, Westphalian, Italian and Belgian heavy horse) and `tail` (the Brunswick shako with its falling horsehair). They serve foot and riders alike, with a far shape.
- New riders: `rider-al-raupe crest honour lance cuirassier half heavy carabinier hussar pelisse braid light lapel tail`.
- Colours painted when needed: wf it bv wb sx bd hs nl hn kg bw ns. Battalions that carried none (Brunswick light battalions, KGL light battalions, jägers) have a soldier in that place instead of a bearer.
- Look at it: `node field/tools/shot.js --scene parade --allies 1 --cam wf` and the other sets in `field/allies-proof.js`; `--cam wf.b` shows the backs.

**Palette.** Only 256 rows serve men and horses. Centre company, officers, pioneers and colour bearer of a regiment share one row, grenadiers and drummers another. Two rows that no eye can tell apart are one: for men on foot in `uniforms.js` (every slot within 12 of 255), for riders and horses in `horses-dress.js` (within 20; small things and the shade of a horse, which the crowd varies by itself, a little more). A cavalry officer's lace and epaulettes have the metal of his regiment, so that in a regiment of white buttons he shares the row of his men. All roles of the whole order of battle, asked at once:

| | before the allies had their dress | first version | now |
|---|---|---|---|
| Waterloo | 192 | 283 | 250 |
| Borodino | 287 | 255 | 228 |
| Austerlitz | | 240 | 211 |
| Salamanca | | 230 | 209 |
| Friedland | | 197 | 172 |
| Wagram | 168 | 173 | 151 |
| Jena | 127 | 146 | 135 |
| Aspern | | 121 | 107 |
| Katzbach | | 115 | 99 |

The far pictures of the crowd (`crowd.js`) had 64 places (48 on a phone), and Borodino and Waterloo need over 100: whole French regiments were seen in Russian green or Westphalian white from 160 m. Now there are 96 (80); once the places fill up, dresses that differ only in small things (a plume, a shade) share a picture, and when all are taken the nearest in coat, breeches, facings, hat and shape is used. Counted over the orders of battle: no poor match at either level. Cost: some 13 MB of texture at high, 10 MB at low, only in battles with so many dresses.

**Cloth, near and far.** Blue and green coats were as full of colour as a paint box, and from 200 m on `crowd.js` made them more so: its far pictures multiplied the saturation by 1.25 to 1.8, a dark coat's lightness by up to 2.7 and the light of the sky by 1.55 (CLEAR = 1). That, not the dyes, turned green lines emerald, blue ones violet and red ones crimson. CLEAR is now .2 and nothing is added to the saturation near by. In both `uniforms.js` and `horses-dress.js` wool loses 40 per cent of its saturation if blue or green, 18 if red, yellow or brown; the infantry had no such rule before, the cavalry a weaker one. This holds for all nations.

All colours used to hang upside down in `crowd.js`; that is put right.

## Sources

Pictures were looked at, not copied.

- Saxony 1810-12: A. Sauerweid's plates of 1810 and R. Knötel's Uniformenkunde (public domain), both at befreiungskriege.wordpress.com. Facings 1765-1809: table at blundersonthedanube.blogspot.com (after Nafziger, Pivka, Knötel).
- Westphalia 1808-13: H. Knötel's drawings with J. Elting's notes.
- Bavaria 1809: table of collars, lapels and buttons, same blog. Baden and Hesse 1809: same blog after Gill.
- Italy: two lists of facings that contradict each other; the Italian one is used.
- Württemberg: list of 1813 at miniatures.de; horse after Rawkins as summed up at thenapoleonicwargamer.blogspot.com.
- Waterloo, all contingents: A. Cabaret, centjours.mont-saint-jean.com (plates unit by unit); Siborne's notes on the Hanoverians at generalpicton.blogspot.com.
- Croats: croatia.org, after Boppe.

## Sure

Bavarian facings of 1809; Saxon facings before and after 1810, bicorne until 1810, Württemberg's crested leather helmet until 1813, Garde du Corps in straw yellow and blue with crested brass helmet, Zastrow in white and yellow with a black breastplate; Westphalian line white and blue, light infantry green and sky blue, 2nd Hussars sky blue; Waterloo: Belgian shako with a high front, Dutch without; white facings of the line, orange of the militia, yellow of the jägers; 2nd Carabiniers in helmets, 1st and 3rd in hats; Nassau green with yellow-brown leather, white shako covers of the 1st regiment, fur caps of the grenadiers; Brunswick black with its facings; Hanoverian facings battalion by battalion.

## Guessed or simplified

- Westphalia: in 1810 all regiments were ordered into dark blue facings; whether it was done by 1812 is doubtful. The 3rd and 4th keep sky blue, the others are dark blue. The cuirassier unit stands for two regiments; it wears the white coat of the 1st with the cuirass of the 2nd.
- Italy: facings disputed. Conscripts of the Guard in green with red: weak.
- Württemberg: the three composite battalions at Borodino mixed several regiments; they wear the yellow of the 1st. Light horse: one dress for three regiments.
- Bavarian Chevaulegers of 1812: black, red and crimson are right as colours, which regiment had which is from memory.
- Which Saxon battalion stands in which part of a mixed brigade at Jena and Wagram; the grenadier battalions' facings.
- Hesse: bicorne still worn at Aspern and Wagram.
- Sources disagree whether the 1st or the 3rd Carabiniers had pink; here the 1st. Ghigny's and van Merlen's brigades are one unit each in the engine and wear the dress of their light dragoons; the hussars appear only if a unit is named so. The Brunswick brigade wears the dress of its hussars, three in four of its men.
- All colours (flags) are in the spirit of the originals, not copies. Least sure: Württemberg and Hanover. Only one pattern for each country, two for Hesse (the Guard brigade white, the others black). The Netherlands battalions carry none in 1815: none had been given out yet, or nobody can prove one.
- Paint of gun carriages: grey for Baden is from a source; Saxon dark grey, Bavarian blue-grey, Hessian blue, Württemberg wood are common statements, not checked.
- Generals wear one plain form for each country.

## Weak

- Officers of foot wear gold epaulettes everywhere, also where the buttons were silver (one row saved).
- The Royal Horse Artillery still wears the shako of the foot; only the King's German Legion's horse gunners have the crested leather helmet.
- A brigade that the engine keeps as one unit of horse wears one regiment's dress.
- No lace of the Saxon heavy horse, no Landwehr caps, no cords of the Nassau leather breeches, no striped comb of the Baden helmet.
- Trumpeters of all horse wear the common trumpeter's shako.
- Guns are the French, or for Hanover and Brunswick the British, models.
