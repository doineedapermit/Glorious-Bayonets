// What is kept in the browser, so that a battle can be taken up after the page was closed. Small things (the seat, the choices, all orders) in localStorage,
// the whole battle now and then in IndexedDB. Everything works without them too: the seat then lives in the name of the window, which a reload leaves alone,
// and the other device gives back the rest. Nothing here ever throws.
(() => {
const ONLINE = globalThis.ONLINE ||= {}, ROOM = 'gb-war-room:', MOST = 12;
const page = () => {
  const tries = [() => globalThis.localStorage, () => globalThis.sessionStorage]; let full = false;
  const read = key => { for (const t of tries) try { const v = t().getItem(key); if (v) return JSON.parse(v); } catch { /* forbidden or damaged */ } return null; };
  const write = (key, v) => { const text = JSON.stringify(v); for (const t of tries) for (let i = 0; i < 2; i++) try { t().setItem(key, text); full = false; return true; } catch { if (!i && !tidy(t, key)) break; } full = true; return false; };
  const names = () => { const out = new Set(); for (const t of tries) try { const s = t(); for (let i = 0; i < s.length; i++) if (s.key(i).startsWith(ROOM)) out.add(s.key(i)); } catch { /* forbidden */ } return [...out]; };
  const drop = key => { for (const t of tries) try { t().removeItem(key); } catch { /* forbidden */ } put(key, null); };
  // the oldest rooms make place
  const tidy = (t, mine) => { const old = names().filter(k => k !== mine).map(k => [k, (read(k) || {}).saved || 0]).sort((a, b) => a[1] - b[1]); if (!old.length) return false; drop(old[0][0]); return true; };
  // the seat alone, for a browser that keeps nothing: in the name of the window
  const seat = v => { try { if (v === undefined) { const s = String(globalThis.name || ''); return s.startsWith(ROOM) ? JSON.parse(s.slice(ROOM.length)) : null; } if (v) globalThis.name = ROOM + JSON.stringify(v); else if (String(globalThis.name || '').startsWith(ROOM)) globalThis.name = ''; } catch { /* no window */ } return null; };
  let base = null; const open = () => base ||= new Promise(done => { try { const q = indexedDB.open('gb-war', 1); q.onupgradeneeded = () => q.result.createObjectStore('battles'); q.onsuccess = () => { q.result.onversionchange = () => { q.result.close(); base = null; }; done(q.result); }; q.onerror = q.onblocked = () => done(null); } catch { done(null); } });
  const ask = (way, f) => open().then(db => new Promise(done => { if (!db) { done(null); return; } try { const t = db.transaction('battles', way), q = f(t.objectStore('battles')); t.oncomplete = () => done(q.result ?? null); t.onerror = t.onabort = () => done(null); } catch { base = null; done(null); } }));
  const put = (key, v) => ask('readwrite', s => v ? s.put(v, key) : s.delete(key)), get = key => ask('readonly', s => s.get(key));
  return { read, write, drop, names, seat, put, get, get full() { return full; }, tidy() { const all = names().map(k => [k, read(k)]).sort((a, b) => ((b[1] || {}).saved || 0) - ((a[1] || {}).saved || 0)); for (const [k] of all.slice(MOST)) drop(k); } };
};
// the same in memory, for tests and for node
const memory = (box = new Map(), deep = new Map()) => ({ read: k => box.has(k) ? JSON.parse(box.get(k)) : null, write: (k, v) => { box.set(k, JSON.stringify(v)); return true; }, drop: k => { box.delete(k); deep.delete(k); }, names: () => [...box.keys()], seat: () => null, put: async (k, v) => { deep.set(k, JSON.stringify(v)); }, get: async k => deep.has(k) ? JSON.parse(deep.get(k)) : null, full: false, tidy() {} });
ONLINE.keep = { page, memory, ROOM };
})();
