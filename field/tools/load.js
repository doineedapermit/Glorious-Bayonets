// The plain-data half of the renderer in node: the maps, and every battlefield's own file. const F = require('./load.js')(); await F.map('waterloo-1815')
const fs = require('fs'), path = require('path'), zlib = require('zlib'), root = path.join(__dirname, '..');
module.exports = ({ plan = true } = {}) => { class V {} const stub = { ColorManagement: {}, Vector2: V, Vector3: V, Vector4: V, Matrix4: V, DataTexture: V }, F = new Function('THREE', 'document', fs.readFileSync(root + '/shared.js', 'utf8') + ';return FIELD')(stub, {}), run = u => new Function('FIELD', fs.readFileSync(root + '/' + u, 'utf8'))(F);
  F.unzip = async b => new Uint8Array(zlib.gunzipSync(Buffer.from(b, 'base64'))); F.need = async u => { if (!plan && /-plan\.js$/.test(u)) throw Error('not wanted'); run(u); }; run('maps.js'); run('places.js');
  F.read = key => { const p = F.PLACE[key]; if (!p) throw Error('no battlefield ' + key); if (p.own && p.lat === undefined) run('places/' + key + '.js'); return F.PLACE[key]; };      // the place's own words, without its heights
  return F; };
