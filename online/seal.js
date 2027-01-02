// Who is speaking? The line is public: whoever has the code can speak in the room. So each player has a secret, and every message carries a seal that only the two players can make.
// The secret is a word of 20 letters kept with the seat. From it come a private and a public number (X25519, RFC 7748); the two public numbers go over the line, and both sides compute the same key from them,
// which a listener cannot. The seal is HMAC-SHA-256 with that key. The player's id is a print of his public number, so nobody can take the id of another. This proves who speaks; it hides nothing: who listens can read.
// Plain JavaScript, because the browser's own functions are missing on pages without https and answer too late for a page that is being closed.
(() => {
const ONLINE = globalThis.ONLINE ||= {}, ABC = ONLINE.ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', enc = new TextEncoder(), hex = a => Array.from(a, x => x.toString(16).padStart(2, '0')).join('');

// ---------- SHA-256 and HMAC ----------
const K = new Int32Array(64), H0 = new Int32Array(8); { const root = (p, q) => { const n = p ** q; return (n - Math.floor(n)) * 2 ** 32 | 0; }; let n = 0; for (let p = 2; n < 64; p++) { let prime = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) prime = false; if (prime) { if (n < 8) H0[n] = root(p, 1 / 2); K[n++] = root(p, 1 / 3); } } }
const W = new Int32Array(64), sha = bytes => {
  const n = bytes.length, all = new Uint8Array((n + 72 >> 6) << 6), view = new DataView(all.buffer), h = H0.slice(); all.set(bytes); all[n] = 128; view.setUint32(all.length - 8, Math.floor(n / 2 ** 29)); view.setUint32(all.length - 4, n << 3);
  for (let at = 0; at < all.length; at += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getInt32(at + i * 4); for (let i = 16; i < 64; i++) { const a = W[i - 15], b = W[i - 2]; W[i] = W[i - 16] + W[i - 7] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ a >>> 3) + ((b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ b >>> 10) | 0; }
    let [a, b, c, d, e, f, g, q] = h; for (let i = 0; i < 64; i++) { const t = q + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[i] + W[i] | 0, u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0; q = g; g = f; f = e; e = d + t | 0; d = c; c = b; b = a; a = t + u | 0; }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += q;
  }
  const out = new Uint8Array(32), v = new DataView(out.buffer); h.forEach((x, i) => v.setInt32(i * 4, x)); return out;
};
const join = (a, b) => { const c = new Uint8Array(a.length + b.length); c.set(a); c.set(b, a.length); return c; }, pad = (key, x) => { const a = new Uint8Array(64).fill(x); key.forEach((v, i) => { a[i] ^= v; }); return a; };
const hmac = (key, text) => sha(join(pad(key, 0x5c), sha(join(pad(key, 0x36), text))));

// ---------- X25519 ----------
const P = 2n ** 255n - 19n, mod = a => { const r = a % P; return r < 0n ? r + P : r; }, number = b => { let n = 0n; for (let i = 31; i >= 0; i--) n = n << 8n | BigInt(b[i]); return n; }, bytes = n => { const b = new Uint8Array(32); for (let i = 0; i < 32; i++) { b[i] = Number(n & 255n); n >>= 8n; } return b; };
const power = (a, e) => { let r = 1n; for (; e; e >>= 1n) { if (e & 1n) r = mod(r * a); a = mod(a * a); } return r; };
const times = (secret, point) => {
  const s = secret.slice(), q = point.slice(); s[0] &= 248; s[31] = s[31] & 127 | 64; q[31] &= 127; const k = number(s), x = mod(number(q)); let a = 1n, b = 0n, c = x, d = 1n, was = 0n;
  for (let t = 254n; t >= 0n; t--) { const bit = k >> t & 1n; if (bit !== was) { [a, c] = [c, a]; [b, d] = [d, b]; } was = bit; const A = a + b, AA = mod(A * A), B = a - b, BB = mod(B * B), E = AA - BB, D = mod((c - d) * A), C = mod((c + d) * B); c = mod((D + C) * (D + C)); d = mod(x * mod((D - C) * (D - C))); a = mod(AA * BB); b = mod(E * mod(AA + 121665n * E)); }
  if (was) { [a, c] = [c, a]; [b, d] = [d, b]; } return bytes(mod(a * power(b, P - 2n)));
};
const BASE = new Uint8Array(32); BASE[0] = 9;

const idOf = open => { const h = sha(enc.encode(`id ${open}`)); return Array.from(h.slice(0, 10), x => ABC[x % ABC.length]).join(''); }, isOpen = s => typeof s === 'string' && /^[0-9a-f]{64}$/.test(s), isSecret = s => typeof s === 'string' && /^[A-Z0-9]{20}$/.test(s);
// one player's own things: id, his public number, key(public number of the other) -> the key both have, or null for a number with which there is none
const self = secret => { const mine = sha(enc.encode(`key ${secret}`)), open = hex(times(mine, BASE)), own = sha(enc.encode(`own ${secret}`)); return { id: idOf(open), open, own, key(other) { if (!isOpen(other)) return null; const s = times(mine, Uint8Array.from(other.match(/../g), x => parseInt(x, 16))); return s.some(x => x) ? sha(join(enc.encode('bayonets '), s)) : null; } }; };
// from: 'h' or 'g', so that nothing one has said can be sent back to him as the word of the other
const print = text => sha(enc.encode(text)), seal = (key, from, print) => hex(hmac(key, join(enc.encode(from), print)).slice(0, 16));
ONLINE.seal = { sha, hmac, times, hex, idOf, isOpen, isSecret, self, print, seal };
})();
