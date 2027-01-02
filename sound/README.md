# The sound of the field

What the general hears from where his eye stands, told only by the state `WAR.show` gives and the place of the camera. Everything is made in code: no sound files, nothing to fetch, works from `file://`. The old `sound.js` (global `SOUND`) is not touched; this folder's only global is `EARS`.

| File | What it does |
|---|---|
| `forge.js` | makes the 82 sounds and plays the scores, from noise and tones; runs in a worker, or in the page where there is none |
| `scores.js` | the notes of drums, fifes, trumpets and bands, each with its source and how true it is |
| `ears.js` | hears: which event sounds, when, how loud, from where; the mixing desk; settings |
| `hook.js` | joins it to `battle.html` without a change in `battle.js` |
| `test.html`, `test.js` | a button for every sound, and a real battle with a listener to walk about |
| `tools/measure.js` | renders scenes without loudspeakers, writes WAV files, prints delays, loudness, spectrum, voices |
| `tools/once.js` | checks that each event is heard exactly once |
| `CREDITS.md` | sources of the notes |

## Hooking it in

In `battle.html`, after `battle.js`, in this order:

```html
<script src="sound/forge.js"></script><script src="sound/scores.js"></script><script src="sound/ears.js"></script><script src="sound/hook.js"></script>
```

That is all. Any other page calls it itself, without `hook.js`:

```js
EARS.load();                                        // early: makes the sounds (3-4 s in a worker), 33 MB of memory
EARS.hear(state, field.camera.view);                // every frame, also while the battle stands still; before or after field.show(state)
EARS.quiet();                                       // the battle is left
somewhere.append(EARS.panel());                     // four sliders and a button to turn the sound off; or EARS.set({ master, battle, music, air, mute }), EARS.get()
EARS.menu('fr');  EARS.menu(null);                  // the march of a nation in the menu (music/*.mp3), or a piece of EARS.scores: 'beethoven', 'haydn'
```

Settings are kept in `localStorage.ears`. Nothing sounds before the first click or key (browsers forbid it), and nothing is saved up for then. If `hear` is not called for a second (a dialog is open), the battle falls silent; so does a hidden tab.

## How it decides

- **Once.** An event is known by kind, moment, place, gun and unit, so new lists and new objects every frame do no harm. A jump of the clock, back or forward (loading, scrubbing, "until something happens"), stops all sounds on their way, and all that is past counts as heard. Running at up to 130 battle seconds a second is not a jump, so a turn played back at 100x sounds.
- **Delay.** Seconds = metres / 340 / speed^0.5. At 1x it is the truth: 2 km are 5.9 s. By battle time the same shot would come after .59 s at 10x, as from 200 m: the ear would be told a wrong distance. By real time it would come a battle minute late. Between the two: 1.9 s at 10x, .8 s at 60x. Sounds themselves never run faster. (`EARS.values.lag`: 1 is battle time, 0 real time.)
- **Strewn.** The engine stamps all shots of a 5 s step with one moment. Beyond about 320 m they are strewn evenly over the step; within 110 m they stay with their flash.
- **Near and far.** Two sounds for each gun and volley, a crack and a roll, melting into each other between 250 and 1250 m, and the air takes the high notes as it does in nature (5 dB a kilometre at 1000 Hz, more above). Loudness falls about half as steeply as in nature: no loudspeaker in a room can show the whole. Wind carries or lifts the sound.
- **One by one, or the murmur.** About 5 guns, 3.5 volleys and 7 shots a second are heard for themselves, the loudest first. The rest feeds a murmur of guns and one of muskets, left, middle and right.
- **What lasts** (file fire, steps, hooves, wheels, steel, cries, fire) hangs on a unit and is cut at random places out of a long stretch, so it does not come round again.
- **Music.** At most one band at a time, with rests of 14-38 s. Foot that marches plays its nation's march, in the charge the charge, going back before the enemy the retreat. Horse sounds its calls when it changes its gait.
- **From above** 60 m the ear moves towards what one looks at, and height counts for a third.
- **The desk.** At most 40 single sounds; a gun close by pushes the rest back for a moment; the longer it is loud, the more the battle is turned down; then a soft press, a limiter and a curve that cannot pass .97.
- **Thunder** only if `weather.thunder` (or `weather.storm`) is above 0. No battle has it yet.

## Testing

`node sound/tools/measure.js --out FOLDER --only guns,field,battle,jump --battle borodino --after 7200 --secs 30`. `node sound/tools/once.js` counts that every event is heard once at 1x, 10x, 60x, in a pause and after jumps. The engine runs first, so a battle takes a minute. The numbers to turn are at the top of `ears.js`.
