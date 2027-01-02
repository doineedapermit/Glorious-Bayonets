# The field of Auerstedt (Hassenhausen), 14 October 1806

`field/places/auerstedt-1806.js` draws it, `field/data/auerstedt-1806-heights.js` and `-plan.js` are baked from it (`node field/tools/heights.js auerstedt-1806`). The square is 12.8 km wide, from Eckartsberga to the far side of the Saale at Kösen. Its middle is 51.12279 N, 11.64510 E, as in the engine.

## Sources

1. **Plan des Treffens bey Auerstädt am 14ten October 1806**, Weimar, Verlag des Geographischen Instituts, 1807. Public domain. Scan of the University Library in Toruń: archive.org/details/kpbc.umk.pl.Kartografia_044_POWER_005_01_265640, page 35 of the PDF. Drawn within a year of the battle, a day's ride from it: it says **what stood there**. Bent onto the survey through 39 villages (thin plate); in the middle it then lies 30 to 80 m right, at the rim worse.
2. **Prussian survey 1:25 000**, sheets Eckartsberga (1906), Naumburg (1905), Apolda (1912), Camburg (1905), and the railway map "Jena bis Leipzig" of 1846 at the same scale for the rivers before the railway. Seen in the Virtual Map Forum of SLUB Dresden. Read by eye, nothing copied. They say **where exactly**, to about 15 m.
3. **Heights**: Terrain Tiles on AWS (skadi, tile N51E011), 30 m.
4. **Words**: Davout's journal, Foucart, Höpfner and Petre, as collected in `docs/research/battles/auerstedt-1806.md`.

The rule: a road or wood is drawn if the plan of 1807 has it, at the place the survey gives it. What only the later maps have is listed as a guess.

## Sure

- All villages and their churches' places; the Saale and its loops; the Ilm, Emsbach, Lissbach and the brook from Spielberg by Poppel and Rehehausen to the Emsen mill.
- The high road: up from the bridge of Kösen in a hairpin, over the plateau, past the south edge of Hassenhausen, by Taugwitz and Poppel to the fork above Gernstedt, where one branch goes to Auerstedt and the other along the ridge to Eckartsberga.
- The road ran in a cutting 10 to 12 feet deep along Hassenhausen, and was sunk again some 300 yards west of it (Petre). The hollow way from Rehehausen up to the plateau is on the plan of 1807.
- The steep wooded bank of the Saale and Ilm, the wood above Spielberg and Lissdorf, the wood on the Eckartsberg south of the ridge road.
- The ruins of Saaleck, Rudelsburg and Eckartsburg; one windmill, at Burkersroda.
- Fog till after nine; stubble, autumn plough and young rye in the middle of October.

## Guessed

- Number and place of single houses, gardens and hedges (the builder scatters them along the real streets). The closes west of Hassenhausen are told of, their lines are estimated.
- Depth of the hollow way of Rehehausen (2.2 m), of the road at Poppel (1 m) and above Auerstedt (1.8 m); the height of the ruined towers.
- Which field was stubble and which plough: three great fields round each village, shared out by chance. No map shows them.
- Trees along the high road, and willows along the brooks. The latter are told of for Poppel to Rehehausen, elsewhere taken for granted.
- The lane from Poppel to Lissdorf: it is not on the plan of 1807, but on the map of 1846.
- Rims of the woods: the shape of 1905, where the plan of 1807 has a wood of about that size. The plan also has a wood north-west of Sulza; it is left out, because the survey has none there and the regiments before Sulza would stand in it.
- Vineyards under the Saalhäuser near Kösen: in the survey of 1905, for 1806 taken for granted.
- Course of the smaller Ilm bends; the river has been straightened since.

## Taken out of the modern ground

The quarry of the cement works at Kösen is closed again. Railway banks along Saale and Ilm are too low to show in a 30 m survey and were smoothed with the river meadows. The present town of Kösen, the railway and the federal road are simply not drawn.

## Corrected in the engine (`war/battles/auerstedt-1806.js`)

All against sources 1 and 2, which agree with each other on every point below.

| what | was | is |
|---|---|---|
| Hassenhausen | 882, 528 | 985, 560 (108 m) |
| Gernstedt | -2263, -673: on the high road | -2225, -830: south of it (162 m) |
| Reisdorf | -6190, -2350 | -6050, -2330 |
| Sonnendorf | -383, -1741 | -400, -1640 |
| Saale | a rough line, up to 1.4 km off | its real loops; still through the engine's bridge |
| Brook "Lissbach" | rose at Benndorf, ran on over the hill of the Sonnenberg | rises at Spielberg, turns west below Sonnendorf to the Emsen mill |
| Wood on the Saale bank | at 3000, -1000, half in the river valley | on the slope, 1600 to 3150 east |
| Puckholz | -5000, 0, north of the ridge road | on the Eckartsberg south of it |
| High road | straight pieces, up to 1 km off beyond Auerstedt | as above |
| Lane by Punschrau | to Nieder-Möllern | back to the high road above Kösen: the way round the village |
| Roads Rehehausen and Auerstedt to Sulza | straight | as on the maps |
| New roads | - | ridge road to Eckartsberga, hollow way of Rehehausen, Hassenhausen to Sonnendorf, Rehehausen to Auerstedt |
| Nine Prussian columns | beside the new road | moved 80 to 570 m, back onto it, in the same order |

Left as they are: Zeckwar, Taugwitz and Lissdorf (66 to 88 m off, no matter for the fight), and the one bank by which the engine knows the sunken roads; the picture cuts the real ones into the ground. The engine has neither Ilm nor Emsbach: both lie behind the Prussian left and nobody crosses them in the historical plans.

Twelve games before and twelve after (`war/tools/all.js`, seeds 1 to 12). With the historical orders alone the French win 3 of 12 before and 3 of 12 after; the record's checks met rise from 3.2 to 4.2 of 13, which is within chance. With the computer general following on they win 0 of 12 before and after. So the corrected ground neither mends nor worsens it: the engine's Auerstedt still goes to the Prussians far too often, and the cause is not the map.

## Weak points

- The survey is a 30 m one: small ravines on the Saale slope are softer than in nature.
- The trees of the high road are all of one age.
