// A drawn badge for a commander of whom no free portrait was found: the cockade of his side over the arms of his troops. Plainly not a portrait.
// MARKS.svg(nation, arm) -> SVG text; MARKS.url(nation, arm) -> address for <img src>. arm: 'foot', 'horse', 'guns', 'staff' (batons of a chief). 192 x 240.
(() => {
const INK = '#3b3226', PAPER = '#e8dcc2', RINGS = {          // cockades from the outside in
  fr: ['#f4f0e6', '#b3322c', '#2b4a80'], ru: ['#f4f0e6', '#d9822b', '#23201c'], at: ['#23201c', '#e0b23c', '#23201c'], pr: ['#f4f0e6', '#23201c', '#f4f0e6'], uk: ['#23201c', '#3d3833', '#23201c'],
  es: ['#b3322c', '#c9503f', '#b3322c'], tr: ['#2f6b46', '#2f6b46', '#2f6b46'], pl: ['#f4f0e6', '#b3322c', '#f4f0e6'], nl: ['#d9822b', '#e9a04f', '#d9822b'], sx: ['#f4f0e6', '#d8d2c2', '#f4f0e6'],
  by: ['#f4f0e6', '#7ba3cc', '#f4f0e6'], wp: ['#2b4a80', '#f4f0e6', '#2b4a80'], it: ['#2f6b46', '#b3322c', '#f4f0e6'], bw: ['#e0b23c', '#2b4a80', '#e0b23c'], he: ['#b3322c', '#f4f0e6', '#b3322c'],
};
const cross = one => `<g transform="translate(96 158)"><g transform="rotate(42)">${one}</g><g transform="scale(-1 1) rotate(42)">${one}</g></g>`;
const ARMS = {
  foot: cross(`<path d="M-3 -74h2.4l.6 60 3 4v30l6 34-9 3-7-36v-32l3-3z" fill="${INK}"/><path d="M-3.4 -98l1.2 24h1.6z" fill="#77705f"/><path d="M-4 -40h6M-4.5 -18h7" stroke="#b08a3e" stroke-width="2.4"/>`),
  horse: cross(`<path d="M-2 40C-10 0 -8 -44 10 -84C2 -42 2 0 5 38z" fill="#77705f" stroke="${INK}" stroke-width="1.6"/><path d="M-7 38h19l-2 5H-4c-3 12 4 22 12 22 6 0 8-10 7-22h3c2 16-2 28-11 28C-5 71-12 56-7 38z" fill="#b08a3e" stroke="${INK}" stroke-width="1.2"/>`),
  guns: `${cross(`<path d="M-6 -62h12l2 44 3 54c0 5-3 8-6 9l-1 5a4 4 0 0 1-8 0l-1-5c-3-1-6-4-6-9l3-54z" fill="#9a7a3a" stroke="${INK}" stroke-width="2"/><path d="M-7.4 -30H7.4M-9.5 6H9.5M-10.5 30h21" stroke="${INK}" stroke-width="1.8"/>`)}<g fill="${INK}"><circle cx="84" cy="214" r="7"/><circle cx="108" cy="214" r="7"/><circle cx="96" cy="201" r="7"/></g>`,
  staff: cross(`<path d="M-7 -66h14v124H-7z" fill="#7a2f2b" stroke="${INK}" stroke-width="2"/><path d="M-8.5 -72h17v10h-17zM-8.5 54h17v10h-17z" fill="#b08a3e" stroke="${INK}" stroke-width="1.4"/><path d="M0 -50v96" stroke="#b08a3e" stroke-width="3" stroke-dasharray="4 9"/>`),
};
const svg = (nation = 'fr', arm = 'foot') => { const r = RINGS[nation] || RINGS.fr;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 240" width="192" height="240"><path fill="${PAPER}" d="M0 0h192v240H0z"/><path d="M8 8h176v224H8z" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".55"/><path d="M13 13h166v214H13z" fill="none" stroke="${INK}" stroke-width=".7" opacity=".55"/>${ARMS[arm] || ARMS.foot}<g stroke="${INK}" stroke-width="1"><circle cx="96" cy="56" r="28" fill="${r[0]}"/><circle cx="96" cy="56" r="19" fill="${r[1]}"/><circle cx="96" cy="56" r="10" fill="${r[2]}"/></g>${nation === 'tr' ? '<path d="M103 44a14 14 0 1 0 0 24 11 11 0 1 1 0-24z" fill="#f4f0e6"/>' : ''}</svg>`; };
globalThis.MARKS = { svg, url: (nation, arm) => `data:image/svg+xml,${encodeURIComponent(svg(nation, arm))}`, nations: Object.keys(RINGS), arms: Object.keys(ARMS) };
if (typeof module === 'object') module.exports = globalThis.MARKS;
})();
