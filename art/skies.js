// The light and weather of the day.
(() => {
// ---------- light and weather ----------
// sun: where it stands (x, height, z). sunC, sky, gnd: light from the sun, from above and from below. haze: colour and strength of the distance.
// air: snow, dust, embers or leaves in the wind (kind, how much). mist: thin layers lying on the ground (colour, strength). moon: the night glow map is on.
const SKIES = {
  day: { name: 'Clear day', sun: [-.56, .72, .40], sunC: [3.25, 2.8, 2.15], sky: [.42, .56, .78], gnd: [.27, .22, .16], haze: [.62, .72, .80, .7], expo: .66, glow: .045, sat: .98, warm: 1, cool: 1, night: .12, wet: 0, cloud: .34, wind: [1, .25], blur: 1, dust: 0, fall: 0 },
  dusk: { name: 'Dusk', sun: [-.86, .36, .34], sunC: [3.5, 1.85, .98], sky: [.25, .31, .46], gnd: [.17, .13, .13], haze: [.72, .42, .36, .85], expo: .88, glow: .085, sat: .9, warm: 1, cool: 2, night: .85, wet: 0, cloud: .25, wind: [.7, .1], blur: 1, dust: 0, fall: 0 },
  rain: { name: 'Rain', sun: [-.5, .8, .3], sunC: [.72, .82, .95], sky: [.47, .56, .66], gnd: [.19, .19, .19], haze: [.46, .52, .56, .95], expo: .92, glow: .07, sat: .9, warm: .35, cool: 1.5, night: .5, wet: 1, cloud: .3, wind: [2.1, .5], blur: 1, dust: 0, fall: 0 },
};
const sky = (id, from, o) => { SKIES[id] = { ...SKIES[from], ...o }; };
sky('morning', 'day', { name: 'Early morning', sun: [-.78, .48, .42], sunC: [3.3, 2.5, 1.62], sky: [.40, .50, .68], haze: [.80, .74, .66, .8], expo: .74, cloud: .22, warm: 1.3 });
sky('golden', 'day', { name: 'Late afternoon', sun: [.80, .50, .36], sunC: [3.5, 2.5, 1.45], sky: [.36, .44, .62], gnd: [.25, .19, .13], haze: [.86, .70, .52, .8], expo: .72, warm: 1.5, cloud: .26 });
sky('overcast', 'day', { name: 'Overcast', sun: [-.45, .82, .36], sunC: [1.55, 1.52, 1.46], sky: [.60, .66, .72], gnd: [.25, .23, .2], haze: [.66, .69, .70, .9], expo: .82, cloud: .42, warm: .5, cool: 1.2, sat: .93, wind: [1.5, .3] });
sky('misty', 'overcast', { name: 'Morning mist', sun: [-.7, .55, .4], sunC: [2.2, 1.9, 1.45], sky: [.52, .57, .62], haze: [.78, .77, .72, 1], expo: .78, cloud: .3, warm: .8, wind: [.5, .1] });
sky('leaden', 'overcast', { name: 'Heavy sky', sunC: [1.35, 1.24, 1.08], sky: [.50, .52, .54], gnd: [.21, .18, .15], haze: [.50, .47, .43, .95], expo: .86, sat: .88, cool: 1, warm: .7 });

// the days of this game: a low sun behind thin cloud, nothing sweet about them
sky('field', 'day', { name: 'Cold clear day', sun: [-.80, .43, .36], sunC: [3.5, 2.7, 1.75], sky: [.34, .41, .52], gnd: [.19, .16, .125], haze: [.66, .64, .58, .95], expo: .80, glow: .05, warm: .8, cool: .9, cloud: .5 });
for (const k in SKIES) SKIES[k] = { ember: 0, moon: 0, ...SKIES[k] };
ART.SKIES = SKIES;
})();
