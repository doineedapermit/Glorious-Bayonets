// Is every event heard once, whatever the clock does? Counts what reaches the ear in Chromium, without sound. node sound/tools/once.js
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../test.html')); await p.waitForFunction('globalThis.TEST'); await p.evaluate('EARS.load().then(() => 1)');
  const run = (name, when, want, shift = 0) => p.evaluate(`(async () => {
    const all = []; for (let t = 5; t < 3000; t += 5) for (let g = 0; g < 4; g++) all.push({ t: t + ${shift} * (.1 + g), kind: 'gun', unit: 'a', gun: g, pounder: 6, shot: 'ball', x: 300, y: g * 11, facing: 1.57 });      // 4 guns in each step of 5 s
    const when = ${when}, make = EARS.make, got = {}; let most = 0, second = {}; EARS.make = (...a) => { const m = make(...a), f = m.say.gun; m.say.gun = (q, at) => { const k = q.e.t + '/' + q.e.gun; got[k] = (got[k] || 0) + 1; const s = Math.floor(a[1].clock()); second[s] = (second[s] || 0) + 1; f(q, at); }; return m; };
    await TEST.render(20, n => { const t = when(n / 30), step = Math.floor(t / 5) * 5; return { s: { now: t, units: [], fallen: [], fires: [], weather: {}, events: all.filter(e => e.t <= step && e.t > t - 900).map(e => ({ ...e })) }, view: { x: 0, y: 0, h: 2, yaw: 0, pitch: 0 } }; }); EARS.make = make;      // new objects in every frame
    return { heard: Object.keys(got).length, twice: Object.values(got).filter(n => n > 1).length, inOneSecond: Math.max(...Object.values(second)) }; })()`).then(r => { const ok = r.heard >= want[0] && r.heard <= want[1] && r.twice <= (want[2] || 0) && r.inOneSecond <= (want[3] || 99); console.log(ok ? 'ok  ' : 'FAIL', name.padEnd(34), JSON.stringify(r), 'expected', want.slice(0, 2).join('-')); if (!ok) process.exitCode = 1; });
  // the step at the first moment counts as past, and a shot needs up to 5 s of its step and .9 s of distance to arrive: so three steps of four guns at most in 20 s
  await run('1x, 20 s', 's => 1000 + s', [10, 12]); await run('10x', 's => 1000 + s * 10', [150, 160]); await run('60x', 's => 1000 + s * 60', [930, 960]); await run('stands still from 5 s to 15 s', 's => 1000 + (s < 5 ? s : s < 15 ? 5 : s - 10)', [3, 5]);
  await run('jump of 1000 s forward', 's => 1000 + s + (s > 10 ? 1000 : 0)', [5, 8, 0, 5]); await run('jump of 500 s back', 's => 1000 + s - (s > 10 ? 500 : 0)', [5, 8, 0, 5]); await run('back 6 s: these are heard again', 's => 1000 + s - (s > 10 ? 6 : 0)', [5, 12, 8, 8]); await run('opened in the middle', 's => 2000', [0, 0]); await run('leaps of 50 s a frame', 's => 1000 + Math.floor(s * 30) * 50', [0, 0]);
  await run('true moments, not whole steps', 's => 1000 + s', [12, 17], .9); await run('the same at 10x', 's => 1000 + s * 10', [150, 164], .9);
  await b.close();
})();
