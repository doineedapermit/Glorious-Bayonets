# Glorious Bayonets

A turn-based strategy game set in 1805 to 1815. Both sides give secret orders, then everything plays out at the same time. This is the first small demo: six maps, eight nations, three ways to win, you against the computer or against a friend on another device.

## Play

It is a plain website with no build step. Put the folder on any web host, such as Vercel with the "Other" preset, or run `npx serve` here and open the address it prints.

## How to play a turn

1. Choose your army on the title page, buy regiments, then drag their cards onto the two lit rows. "Place for me" does it for you.
2. Click a regiment. Green tiles show where it can go, red seals show whom it can hit and for how much. Click a tile to move, click an enemy to attack.
3. Facing is part of the move: hold on the tile and pull toward the way it should face (on a phone, tap the tile again to turn it). The round buttons by the cards are always in the same place: red for shooting and charging, green for moving, formation, reserve and brigade. Regiments with "Quick March" get two moves a turn, and those with "Fast Loading" get two shots.
4. The list on the left shows your orders in the order they happen. Cancel or move them up there.
5. "Suggest" fills in the rest. "Battle" (Enter) plays the turn. Space opens the list of orders: drag one to change when it happens.

The Menu button has the rules, the keys, the graphics level and the guide.

## Rules in short

- Each regiment can get one maneuver order (move, turn, change formation, swap with the reserve) and one fire order (volley, fire at will, charge) a turn.
- A regiment can face eight ways, straight or towards a corner. Its front is what it can hit; from the side it takes 1 more damage, from behind 2 more.
- Melee is fought on one tile. It starts with a charge, or when two regiments run into each other: both then stop, take the damage of a charge from the front and are locked. In the realistic game the side with less morale is thrown back at the end of the turn, except in a village, in a redoubt or on a bridge. Every turn both lose at least 1, and nobody in it can shoot, rest or change formation. Up to two regiments a side: a second one joins as the reserve and adds 1 damage. It ends when one side is destroyed or steps back with a maneuver order, never forward through the enemy. Guns cannot step back.
- Anyone can step diagonally, but it is longer: 2 tiles of movement, or 1 then 2 for march columns, echelons and skirmishers in open order. A single step is always possible. Nobody squeezes past the corner of a cliff or deep river, or between two enemies.
- A regiment can face any way at the end of its march.
- A charge uses movement that is left. A regiment that has marched all the way cannot charge that turn.
- Slow ground (woods, streams, fords, swamp, thick forest) holds a regiment for the rest of the turn and all of the next: no move, charge or new formation. It can turn and shoot. Rugged troops are not held by woods and water.
- Muskets reach 1 tile, rifles 2, horse guns 3, field guns 4 and heavy guns (French 12-pounders, Russian Batareinaya Rota) 5. A massed battery and a hill each add 1.
- A shot can be aimed ahead at an enemy who is not in range yet. It is fired only if they are in range and view when the order comes up. An enemy who steps in between takes it instead.
- Fire at will stays on, over the turns, until the regiment shoots, moves, gets another fire order or is hit by guns.
- Two regiments can share a tile, one in front and one behind it. In the line-up, put one on the other; click the tile again to change who is in front. In battle the pair moves on one order, as fast as the slower one, and *Front and back* swaps them, in a melee too. *Front*, *Both* and *Back* above the order buttons choose who gets the order. Formations can be chosen in the line-up too.
- Any bought regiment can get one upgrade: click it in your army row. The list is `UPS` in `sim.js`.
- Each side has 12 orders a turn, 16 on the big map. A brigade, neighbours of the same kind and formation, moves together for one order.
- There is no luck. Hits take cohesion first, then health. Attacks from the side do +1, from behind +2.
- Hold the flags to score. The first to 30 wins, or the side that destroys 60% of the enemy army (see *Retreat* for the realistic game). A battle lasts at most 15 turns.

## Classic and Realistic

The title page has a switch. Classic is the rules above. Realistic adds what a general had to reckon with. One tile stands for about 150 metres and one turn for about five minutes.

- **Rout:** a regiment without morale runs two tiles towards its own side and takes no orders until it rallies: 1 morale a turn, 3 near the general, none with the enemy next to it. Every rout costs it 1 morale for good, at most 2. Cavalry that beats somebody rides on after him and is blown for three turns. *In hand* regiments always rally, *Headlong* ones only if the general rides with them, all others if he is near or a fresh regiment of horse stands within 3 tiles.
- **Retreat:** an army gives way when it has lost half (a running regiment counts as half lost). Then the winner is settled, but two more turns are played: the beaten side saves what reaches its own edge, the winner rides down what he can.
- **Fresh reserves:** a regiment that has not fought yet gives its neighbours 1 morale a turn, even close to the enemy.
- **Recovery:** 2 morale a turn with no enemy next to it, 1 for disorganized troops, none on a turn it was hit by cannon.
- **Cannon:** no direct fire through your own men, except from a hill. Howitzers, mortars, unicorns and rockets fire over everybody. Canister does +2 next to the guns and +1 two tiles away, heavy guns also at three. Round shot also takes 1 morale from the reserve behind its target. Not when it is fired up a hill or into wet ground. Open order does not stop it. Guns do 1 less to other guns.
- **Steady lines:** a line at full morale that is on fire at will throws horses back from its front, but not in the rain. In the rain lancers can also hurt a square.
- **Nerve:** when foot charges foot in the open, the bayonets seldom cross. If one side has at least 2 morale more after the last volley, the other gives way: the defenders go back a tile, or the charge stops short and loses 1. Otherwise, and always in villages, redoubts and on bridges, it comes to a melee.
- **Finished:** a regiment that has lost two thirds of its men and its morale leaves the field for good. Only men who are ridden down or shut in die to the last.
- **Rallying:** running men find their feet only near the general, beside a regiment that stands, or more than 3 tiles from the enemy.
- **Each army:** French charges do +1 on men hit by cannon this turn or the last, and skirmishers beside a French column take 1 off musket fire. Russian foot two deep on a tile feels half the panic. Ottoman foot and guns that stay put for two turns have cover 1 in front, and Ottoman horse thrown back goes two tiles and loses nobody.
- **Squares:** an attack column can still form square after it has moved.
- **Thin ranks:** at half health or less a regiment shoots 1 weaker.
- **General:** he rides with one regiment. Men within 2 tiles of him regain 1 morale a turn even close to the enemy. Orders to regiments more than 5 tiles away cost 2. If his regiment is destroyed the army has 8 orders a turn instead of 12.
- **Tiredness:** after 2 turns of melee a regiment is tired: 1 less damage in charges and melee, and horses are 2 tiles slower. Rest brings it back.
- **Smoke:** a shot from or into a tile where men fired last turn does 1 less at more than 1 tile. Guns are not blinded by their own smoke.
- **Panic:** when a regiment is destroyed, the ones beside it lose 2 morale.
- **Weather:** fair, rain (muskets do 1 less, round shot does 1 less beyond 1 tile, horses and horse guns are slower) or morning fog (nobody shoots farther than 2 tiles until turn 5).
- **Training:** 4 points to spend on skills before the battle. Three skills belong to each country, five are open to all. The list is `SKILLS` in `sim.js`. You see what the enemy chose after the battle.

## Real battles

**Real battles** on the title page starts a historical battle: the ground, the regiments with their names and strength, and where they stood. Choose either side. The enemy follows the plan of that day, and Suggest gives you the orders of your own side. At the end your result stands next to what happened.

Rymnik, the Tidone, Austerlitz, Auerstedt, Borodino, Salamanca and Ikan (1864) can be played. Waterloo is in `battles.js` too and appears by itself as soon as the regiments it needs (Netherlands, Nassau, Hanover) are in `sim.js`. Each army gives way near the losses at which it really did (`givesWayAt`).

`node tools/battles.js 20 steps` (or `general`) plays both sides after their plans and prints the result next to history. `docs/battles.md` has the sources, what was simplified and what could not be verified. Known limits: at Ikan the Kokand troops use Ottoman figures and portraits. Salamanca is only offered step by step, because with lasting orders the wrong side wins.

## Regiments

Each army has its real regiments: the common troops under their own army's name (Fusiliers de Ligne, Mushketery, Yeniçeri Orta), and famous ones that can be bought once or twice. The fourth tab holds the Guard, for Russia the Leib-Guard. `FACTS` in `sim.js` has the strength, a line of history and the source of each. A regiment without its own plate shows the portrait of a sister regiment (`pic`). `pictures/CREDITS.md` says which portraits are exact and which are only near.

## Two ways to command

The army page has a switch, and so has the room for a battle against a friend.

**General** (the usual way): you command like a general of the time.

- Choose a regiment and click the ground, an enemy, or drag it onto a regiment of yours. That means: go there and hold, attack, or support.
- An order lasts until you change it. Whoever has none holds his ground, faces the enemy and fires when he comes close.
- The colonels do the rest in three steps a turn, each looking at the field at that moment: which formation to march in, when to form square, when to fire, when to charge, when the fresh regiment behind steps up.
- An order given by a player is carried out to the letter: Shoot never charges, Charge does not stop to shoot, a march goes on. Orders of the computer leave the means to the colonel (`how` in the order). After the three steps everybody who can still fire does.
- Beside where they go, regiments keep three standing orders until told otherwise: a formation (`u.want`), a side to face (`u.face`) and held fire (`u.save`), all sent as `{ k: 'set' }`. One rider carries everything for the same regiment in one turn. A rider to a far regiment needs the first third of the turn to arrive (`u.late`).
- Every order shows the time by which it will be done, worked out by playing it through on an empty field (`due()` in `main.js`). An order that could not be carried out is reported with the reason.
- Victory: flags, attack or defend one post (`g.def`), or until 75% or 90% are lost (`g.end`).
- The plan of battle, before the first shot, is free. After that you have 6 riders a turn, 8 on the big map. One rider brings the same order to as many as 6 regiments. Without the general it is 2 fewer, and far from him an order needs 2.
- **Together** takes in the neighbours, Shift-click adds any regiment.
- **Let it run** carries on turn after turn until something happens that a general should know.
- In code: `g.staff`, the lasting order of a regiment is `u.q`, the colonel is `colonel()` in `sim.js`, the computer general is `general()` in `ai.js`.

**Steps**: you give every move, turn and volley yourself, as described above.

**Tutorial** on the title page is a small battle that explains the orders, then each of these rules on the turn it first matters.

## Files

| File | What it does |
|---|---|
| `sim.js` | All rules, units, prices and the maps. No drawing and no chance, so it can also run on a server. |
| `ai.js` | The computer commander. It only sees the board at the start of the turn, never your orders. |
| `desk.js` | The title page, the army page, emblems, flags and tooltips |
| `duel.js` | One battle on two devices: turning the board round, and checking what the other side sent |
| `net.js`, `config.js` | Rooms for two players over Supabase Realtime. Only live messages, no tables |
| `main.js`, `style.css`, `index.html` | Orders, controls, panels and playback |
| `pictures/` | Portraits and title scenes, cropped from historical prints and paintings (every source is in `pictures/CREDITS.md`), plus formation pictures, map and paper made in code |
| `credits.js` | The "Art credits" page. Written from `pictures/CREDITS.md` by `tools/plates/credits.py`; not edited by hand |
| `tools/plates/` | Crops the historical pictures again from their sources |
| `art/` | The 3D battlefield, all made in code |
| `tools/pictures/` | Makes the pictures again: `forms.js`, `wood.py`. Figures are modelled in `sculpt.js` and `scenes.js`, `ink.py` draws them as ink and wash. Needs playwright, and Python with numpy, scipy, opencv and pillow |
| `tools/balance.js` | Plays many computer battles: `node tools/balance.js [battles per pair] [points]` |
| `tools/check.js` | Tests the rules with random and illegal orders, then compares the AI levels |
| `tools/trace.js` | Writes one battle out in words |

## Not in the demo yet

2v2 and 3v3, custom maps, historical battles, scouting, and the other nations.

Uses [three.js](https://threejs.org) (MIT) and the fonts Forum, Alegreya and Alegreya Sans (SIL Open Font License).

## Credits

Symbols (`icons.js`) are from [game-icons.net](https://game-icons.net) by Lorc, Delapouite and others, used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The wear and blood on hurt portraits come from `tools/pictures/wounds.py`.

## Playing a friend

Press **Play a friend**, make a room and send the link. Both players buy an army, line up and give orders in secret. Each device sends a fingerprint of its choice first and the choice itself only when the other one is locked in too, so nobody can peek. Both devices then work out the same turn themselves. Closing or reloading the page does not lose the battle.

`node tools/duel-check.js` plays many battles the way two devices would and checks that they never disagree.

## Badges, facing and sound
- Every regiment has a small tag behind it: its symbol, health as the upper bar, morale as the lower one. The arrowhead on the ground shows which way it looks. Dots at the end of the tag: green for a maneuver order, red for a fire order.
- While a turn plays, only the regiments that act carry a tag, and the camera shows one fight after another. The losses appear over the regiment that was hit.
- After you click a tile the regiment looks at the cursor, and the next click sets it. To turn one that stands still, click it twice, then point and click. Q and E work too. A second click on another tile replaces its move.
- `sound.js` makes every sound from noise and tones, so there are no sound files.
