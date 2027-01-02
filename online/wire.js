// The line between two devices. A line carries small pieces of plain data to everybody else in the same room and promises nothing: they may be lost, doubled, late or out of order.
// make(code, on) -> { send(data) -> was it sent?, beat(), close(), poke() }; on.line(up, bad, why) when it opens or breaks, on.message(data) for what comes in.
// beat() is called by the room some 20 times a second, also in a tab that is not looked at: there the browser lets the timers of a page run only once a minute, so a line must not count on timers of its own.
// ONLINE.wires.realtime: Supabase Realtime, public broadcast only, with the address in window.GB_ONLINE, as net.js of the old game uses it, but in rooms of its own.
// ONLINE.wires.tabs: two tabs of one browser, without any network. Any other object with the same make() will do: new wires need no change in room.js.
(() => {
const ONLINE = globalThis.ONLINE ||= {}, PREFIX = ONLINE.PREFIX = 'glorious-bayonets-war-1:', BEAT = 20000, QUIET = 4000, DEAF = 12000;      // ms: a heartbeat at least so often; one at once when nothing has come for so long; and then the line is dead

const realtime = (given = null) => ({
  make(code, on) {
    const topic = `realtime:${PREFIX}${code}`; let ws = null, ref = 0, up = false, shut = false, tries = 0, opensAt = 0, since = 0, heard = 0, beatAt = 0, last = Date.now();
    const put = (to, event, payload) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: to, event, payload, ref: String(++ref), join_ref: '1' })); };
    const drop = () => { const w = ws; ws = null; up = false; if (w) { w.onopen = w.onclose = w.onerror = w.onmessage = null; try { w.close(); } catch { /* closed already */ } } };
    // why: 'rate' too many messages, 'refused' the service does not want this room, so asking quickly again helps nobody
    const down = why => { drop(); if (shut) return; tries++; opensAt = Date.now() + Math.min(why ? 15000 : 8000, (why ? 2000 : 300) * 2 ** tries) * (0.8 + Math.random() * 0.4); on.line(false, tries >= 4 || why === 'refused', why); };
    const open = () => {
      const { url, key } = given || globalThis.GB_ONLINE || {}; opensAt = Infinity; if (!url || typeof WebSocket === 'undefined') { on.line(false, true, 'none'); return; }
      try { ws = new WebSocket(`${url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(key || '')}&vsn=1.0.0`); } catch { down(); return; } since = heard = beatAt = Date.now();
      ws.onopen = () => put(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, postgres_changes: [], private: false } }); ws.onclose = ws.onerror = () => down();
      ws.onmessage = e => {
        heard = Date.now(); let m; if (typeof e.data !== 'string' || e.data.length > 300000) return; try { m = JSON.parse(e.data); } catch { return; } if (!m || m.topic !== topic) return; const p = m.payload, said = p && String(p.message || p.response && p.response.reason || ''), why = /too many|rate ?limit/i.test(said) ? 'rate' : 'refused';
        if (m.event === 'broadcast') { if (up && p && p.event === 'm') on.message(p.payload); }
        else if (m.event === 'phx_reply' && !up) { if (p && p.status === 'ok') { up = true; tries = 0; on.line(true); } else { console.warn('the room was refused:', said.slice(0, 200)); down(why); } }
        else if (m.event === 'system' && p && p.status === 'error') { console.warn('the line was closed:', said.slice(0, 200)); down(/restart|disconnect|in time/i.test(said) ? undefined : why); } else if (m.event === 'phx_error' || m.event === 'phx_close') down();
      };
    };
    const beat = () => {
      const now = Date.now(), gap = now - last; last = now; if (shut) return; if (gap < 0) { opensAt = Math.min(opensAt, now + 8000); since = heard = beatAt = now; }      // somebody has set the clock back
      if (!ws) { if (now >= opensAt) open(); return; } if (!up) { if (now - since > 9000) down(); return; }
      if (gap > 3000) heard = Math.max(heard, now - DEAF + 3000);      // the device was asleep or very busy: what has come meanwhile is not read yet
      if (now - heard > DEAF) down(); else if (now - beatAt > (now - heard > QUIET ? QUIET : BEAT)) { beatAt = now; put('phoenix', 'heartbeat', {}); }
    };
    // the network is back, or the page is looked at again: try at once
    const poke = () => { if (!shut && !up && !(ws && Date.now() - since < 2000)) { tries = 0; drop(); opensAt = 0; beat(); } }, seen = () => { if (!document.hidden) poke(); };
    if (typeof document !== 'undefined') { addEventListener('online', poke); document.addEventListener('visibilitychange', seen); }
    return { send(m) { if (!up || ws.readyState !== 1) return false; put(topic, 'broadcast', { type: 'broadcast', event: 'm', payload: m }); return true; }, beat, poke,
      close() { shut = true; if (typeof document !== 'undefined') { removeEventListener('online', poke); document.removeEventListener('visibilitychange', seen); } setTimeout(drop, 100); } };
  },
});

const tabs = () => ({
  make(code, on) {
    let c = null; setTimeout(() => { try { c = new BroadcastChannel(PREFIX + code); } catch { on.line(false, true, 'none'); return; } c.onmessage = e => on.message(e.data); on.line(true); });
    return { send(m) { if (c) c.postMessage(JSON.parse(JSON.stringify(m))); return !!c; }, beat() {}, poke() {}, close() { if (c) setTimeout(() => c.close(), 100); } };
  },
});
ONLINE.wires = { realtime, tabs };
})();
