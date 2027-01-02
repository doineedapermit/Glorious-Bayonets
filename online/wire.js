// The line between two devices. A line carries small pieces of plain data to everybody else in the same room and promises nothing: they may be lost, doubled, late or out of order.
// make(code, on) -> { send(data) -> was it sent?, close(), poke() }; on.line(up, bad, why) when it opens or breaks, on.message(data) for what comes in.
// ONLINE.wires.realtime: Supabase Realtime, public broadcast only, with the address in window.GB_ONLINE, as net.js of the old game uses it, but in rooms of its own.
// ONLINE.wires.tabs: two tabs of one browser, without any network. Any other object with the same make() will do: new wires need no change in room.js.
(() => {
const ONLINE = globalThis.ONLINE ||= {}, PREFIX = ONLINE.PREFIX = 'glorious-bayonets-war-1:', BEAT = 10000, DEAF = 23000;

const realtime = (given = null) => ({
  make(code, on) {
    const topic = `realtime:${PREFIX}${code}`; let ws = null, ref = 0, up = false, shut = false, tries = 0, again = 0, heart = 0, slow = 0, heard = 0;
    const put = (to, event, payload) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: to, event, payload, ref: String(++ref), join_ref: '1' })); };
    const down = why => {
      clearInterval(heart); clearTimeout(slow); clearTimeout(again); const w = ws; ws = null; if (w) { w.onopen = w.onclose = w.onerror = w.onmessage = null; try { w.close(); } catch { /* closed already */ } }
      up = false; if (shut) return; tries++; on.line(false, tries >= 4, why); again = setTimeout(open, Math.min(8000, 300 * 2 ** tries) * (0.8 + Math.random() * 0.4));
    };
    const open = () => {
      const { url, key } = given || globalThis.GB_ONLINE || {}; if (shut) return; if (!url || typeof WebSocket === 'undefined') { on.line(false, true, 'none'); return; }
      try { ws = new WebSocket(`${url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(key || '')}&vsn=1.0.0`); } catch { down(); return; }
      heard = Date.now(); slow = setTimeout(() => { if (!up) down(); }, 9000); heart = setInterval(() => { if (Date.now() - heard > DEAF) down(); else put('phoenix', 'heartbeat', {}); }, BEAT);
      ws.onopen = () => put(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }); ws.onclose = ws.onerror = () => down();
      ws.onmessage = e => {
        heard = Date.now(); let m; if (typeof e.data !== 'string' || e.data.length > 300000) return; try { m = JSON.parse(e.data); } catch { return; } if (!m || m.topic !== topic) return; const p = m.payload;
        if (m.event === 'broadcast') { if (p && p.event === 'm') on.message(p.payload); }
        else if (m.event === 'phx_reply' && !up) { if (p && p.status === 'ok') { clearTimeout(slow); up = true; tries = 0; on.line(true); } else down(); }
        else if (m.event === 'system' && p && p.status === 'error') down(/too many|rate/i.test(String(p.message)) ? 'rate' : 'refused'); else if (m.event === 'phx_error' || m.event === 'phx_close') down();
      };
    };
    // the network is back, or the page is looked at again: try at once
    const poke = () => { if (!shut && !up) { tries = 0; clearTimeout(again); if (ws) down(); else open(); } }, seen = () => { if (!document.hidden) poke(); };
    if (typeof document !== 'undefined') { addEventListener('online', poke); document.addEventListener('visibilitychange', seen); } again = setTimeout(open);
    return { send(m) { if (up) put(topic, 'broadcast', { type: 'broadcast', event: 'm', payload: m }); return up; }, poke,
      close() { shut = true; if (typeof document !== 'undefined') { removeEventListener('online', poke); document.removeEventListener('visibilitychange', seen); } setTimeout(down, 100); } };
  },
});

const tabs = () => ({
  make(code, on) {
    let c = null; setTimeout(() => { try { c = new BroadcastChannel(PREFIX + code); } catch { on.line(false, true, 'none'); return; } c.onmessage = e => on.message(e.data); on.line(true); });
    return { send(m) { if (c) c.postMessage(JSON.parse(JSON.stringify(m))); return !!c; }, poke() {}, close() { if (c) setTimeout(() => c.close(), 100); } };
  },
});
ONLINE.wires = { realtime, tabs };
})();
