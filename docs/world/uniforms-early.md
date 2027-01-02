# Dress before 1807, and the nations of the older wars

`field/uniforms-early.js` dresses, by nation, year and regiment: Russians of 1770, 1789, 1799, 1805-07; Austrians of 1789, 1799-1800, 1805; French of 1798, 1799, 1800, 1805-06, the Old and the Young Guard later too; Prussians of 1806; Ottomans, Mamluks, Tatars; Spaniards of 1808 and 1812; and puts right the British (Belgic cap in 1815, light dragoons, heavy dragoons, facings), and the Portuguese (facings, two kinds of cap). Men on foot, gunners, drummers, officers, horsemen, generals, gun crews, drivers and colours. Eleven hats and twenty riders were added. All is made in code; nothing is downloaded.

Look at it: `demo.html?scene=parade&only=crowd&year=1799&tailors=ru:f:line:Musketeer Regiment Shveikovsky;at:h:hussar:5th Hussars;...` (`nation:arm:type:Regiment[:role]`, arm f h g s; `uniforms-proof.js`). With `&real=1` each entry is a unit of the true crowd.

## The year

`F.year(field)` in `uniforms.js` is the one rule for men and horses: `&year=1799` in the address, else `map.year` (set by `field/places/KEY.js`), else the four digits at the end of the scene's name, else 1805 for Austerlitz, else 1812. The game opens a battle with `FIELD.open({ scene: KEY })`, so every one of the eighteen battles now gets its year even if its place forgets to say it. A battle without a landscape cannot be opened in 3D at all. `F.day` tells February 1807 (Eylau) from June.

## Hooks for tailors (`F.tailors`)

| | |
|---|---|
| `man(u, role, i, flank, year)` | `[cut, colours, name]` or null |
| `horse(u, year)` | list of riders' dresses as in table L of `horses-dress.js`, or null. `more: { slot: colour }` changes single colours |
| `staff(u, role, year)` | one such dress for a general or staff officer |
| `crew(u, year)`, `crews` | dress of a foot gun's eight men, its drivers and paint |
| `flag(u, year, i)`, `cloth(u, year)` | name of a painter in `F.wardrobe.paint`; side of the colour in metres |
| `sew(A)`, `saddle(S, RIDERS)` | called once: add hats, extras, kinds of riders |

**Colours are painted when a unit first shows them.** The texture starts with 8 layers of 256 x 256 (about 2.7 MB with mip levels) and doubles when full. Before, all 14 were always there. No battle needs more than 16.

## Sources

- Russia 1796-1807: A. V. Viskovatov, *Historical Description of the Clothing and Arms of the Russian Army*, volumes 7b, 10b and 11 (the passages on cut, hats, hair and facings), in Mark Conrad's English (marksrussianmilitaryhistory.info); the plates of volume 7 (edition of 1899-1902) in the electronic library of the State Public Historical Library, Moscow, seen as a sheet, a dozen of them enlarged.
- Austria: facings after the table of the War Times Journal; T. H. Turner's drawing of Austrian caps, 1799 (Royal Collection) is known to me only by its title.
- Prussian dragoons and Spanish facings of the 1790s: tables of napoleonguide.com. British, French, Prussian foot, Ottomans, Spain 1808: common knowledge of the standard works (Haythornthwaite, Funcken, Knötel, Hofschröer, Bueno), from memory.

## What is sure

- **Russians 1799.** Green coat with flat collar, lapels by regiment, white or straw waistcoat, white linen breeches from 1 June to 1 September, black gaiters, red neck-cloth, tricorne with white braid and coloured tassels, tall brass caps for grenadiers, powder, curls and queue. The regiments went by their colonels; Shveikovsky (Smolensk, puce), Dalheim (Archangelgorod, grey, straw waistcoat), Young-Baden (Butyrsk, plank), Tyrtov (Tambov, celadon), Baranovsky (Nizov), Foerster (Tula, no lapels), Miloradovich (Apsheron, neither collar nor lapels), Rosenberg (Moscow Grenadiers, brick, lemon waistcoat). Jaegers light green with a plain hat.
- **Russians 1805-07.** Double-breasted coat, standing collar and cuffs in the colour of the inspection (rose, turquoise, pale yellow, lilac ...), cylindrical cap of 1803 with cockade and pompon, grenadiers' huge black plume from February 1805, Pavlovsk caps, round hats of the jaegers, queue until December 1806, trousers in boots. Hussars of 1802-08 by regiment.
- **Pyramids, 21 July 1798.** The French had landed three weeks before in the blue woollen coats and hats they had worn in Italy. The cotton clothing in colours came only later (blue cotton with the leather cap from the autumn of 1798, the many-coloured issue with Kléber, autumn 1799). So: blue wool, hats, linen trousers. I could not open a primary order; the landing in wool is agreed by all accounts I know.
- **Prussians 1806.** Hats, powder and queues, open lapels in regimental colours, white smallclothes, black gaiters; fusiliers and jaegers in green; cuirassiers in white without breastplates; dragoons in light blue; hussars mostly still in the winged cap.
- **Waterloo.** British line and Guards in the cap with a false front, light infantry and rifles in the old one; Highland facings; light dragoons in the new jacket and wide shako; heavy dragoons in helmets, Life Guards and Blues with the woollen crest.

## What is guessed

- Kagul: the form of the grenadier cap (black leather, high brass front); regimental shoulder cords are left out. The men fight in their coats: in August they may have stripped to the waistcoat.
- Rymnik: cloth jackets with brick trousers; white linen kitels are as likely in that heat.
- Austrians in Italy 1799: German regiments in the helmet of 1798, Hungarian regiments and Grenzers still in the casquet. The change took years and I found no list. Facings of grenadier battalions are drawn by lot among those of likely regiments.
- Prussian facings of some regiments; lace and buttons by lot. Spanish regiments in the white dress of 1805: Jaén and Órdenes Militares by analogy, Ceuta still in green facings of 1797. The garrocha lancers wear their own clothes: brown jacket, red sash, herdsman's hat.
- Portuguese of 1812: two regiments in three in the old cap with the high front, one in the British cap.
- Ottomans: cut and colours after the usual costume books; who stood where is not known. Each unit draws its dress by lot within what such troops wore.
- Colours: Russian flags of before 1797 (white with the eagle; red with green corners and a shield), and the French ones of 1794 stand for many different patterns.

## Weak

- An Ottoman unit draws one dress for all its men. In truth no two irregulars looked alike; the crowd knows dress by role only.
- Viskovatov's plates of 1763-1796 could not be seen: the picture archive refused further requests. Kagul and Rymnik rest on memory of them and should be compared once more.
- The long Spanish grenadier's bag and the janissary's sleeve cap are stiff; they do not swing.
- Trumpeters of the new kinds of riders carry a sabre, not a trumpet.
- Triangles of a man on foot at the nearest level: most 4300-5300, the Russian of 1799 with hat, curls, waistcoat, pack and flask 5600, as the Russian guardsman of 1812 already had (5700); the contract asks for 5000. Levels 1-3: up to about 1080 / 190 / 42. Riders 3700-5060 / 800-1050 / 131 / 42.
- Shades that differ little share a row of the palette in 1805-07 (lilac and raspberry with rose, yellow and plank with straw).
- Battles with many facings (Austerlitz, Salamanca, Waterloo) have more dresses than the far atlas has room for (64); beyond 160 m some regiments then wear the coat of a neighbour of their own army.
