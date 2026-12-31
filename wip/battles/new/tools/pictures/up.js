// A small web server and a browser for the picture scripts. Needs playwright: npm i playwright, or set PLAYWRIGHT to its folder.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' };
exports.up = async (o = {}) => {
  const s = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: o.w || 400, height: o.h || 300 }, deviceScaleFactor: o.dpr || 1 }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.stack.slice(0, 700))); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text()) || /ERROR/.test(m.text())) errs.push(m.text().slice(0, 900)); });
  return { p, url: 'http://localhost:' + s.address().port, done: async () => { if (errs.length) console.log('ERRORS', errs.slice(0, 3).join('\n')); await b.close(); s.close(); } };
};
