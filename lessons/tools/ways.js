// Players made of a few lines, for check.js: for each lesson the sensible way and some foolish ones. They see only know.view and give orders with WAR.command, like a person.
// A way is called once a minute of battle: (a, give, mem, minute). a = what hints may ask too; give(to, task, when); mem = his own memory.
module.exports = WAR => {
const once = (mem, key, yes) => { if (mem[key] || !yes) return false; mem[key] = true; return true; };
// an order that nobody has answered is sent again: one rider in thirty does not arrive
const again = (a, give) => { for (const o of a.v.orders) if (o.overdue && !['replaced', 'refused', 'done', 'acting'].includes(o.state)) give(o.to, { ...o.task }); };
const ways = {
  order: {
    sound: (a, give, m, t) => { again(a, give); if (once(m, 'a', t >= 1)) give('perrin', { do: 'hold', place: 'altdorf' }); if (once(m, 'b', t >= 30 || a.foes(2600, -1500, 1500, { arm: 'foot' }).length)) give('duclos', { do: 'hold', place: 'mill' }); if (once(m, 'c', t >= 33)) give('valory', { do: 'rally', x: -350, y: -1500 }); },
    nothing: () => {},
    onebridge: (a, give, m, t) => { if (once(m, 'a', t >= 1)) for (const id of ['perrin', 'duclos', 'moret']) give(id, { do: 'hold', place: 'altdorf' }); },
    late: (a, give, m, t) => { if (once(m, 'a', t >= 1)) give('perrin', { do: 'hold', place: 'altdorf' }); if (once(m, 'b', a.foes(790, -1750, 700, { arm: 'foot' }).length)) give('duclos', { do: 'hold', place: 'mill' }); },
    across: (a, give, m, t) => { if (once(m, 'a', t >= 1)) for (const id of ['perrin', 'duclos', 'moret']) give(id, { do: 'attack', x: 2500, y: 0 }); },
  },
  ridge: {
    sound: (a, give, m, t) => {
      again(a, give); if (once(m, 'a', t >= 1)) { give('ashby', { do: 'hold', x: 0, y: 650, facing: 0, behind: true }); give('lockhart', { do: 'hold', x: 0, y: -650, facing: 0, behind: true }); } if (once(m, 'b', t >= 2)) give('barros', { do: 'go', x: -400, y: 0 });
      if (once(m, 'c', t > 30 && a.foes(600, 650, 620, { arm: 'foot' }).length)) give('barros', { do: 'hold', x: 0, y: 350, facing: 0, behind: true });
      if (once(m, 'd', t > 60 && a.foes(600, -650, 620, { arm: 'foot' }).length)) give('barros', { do: 'hold', x: 0, y: -350, facing: 0, behind: true });
    },
    open: (a, give, m, t) => { if (once(m, 'b', t >= 2)) give('barros', { do: 'hold', x: 180, y: 0, facing: 0 }); },
    nothing: () => {},
    down: (a, give, m, t) => { if (once(m, 'a', t >= 1)) for (const id of ['ashby', 'lockhart', 'barros']) give(id, { do: 'attack', x: 1200, y: id === 'ashby' ? 500 : id === 'barros' ? 0 : -500 }); },
  },
  relief: {
    sound: (a, give, m, t) => { again(a, give); const k = a.own('belsky'), close = a.foes(-350, 120, 420, { arm: 'foot', age: 400 }).length;
      if (once(m, 'a', t >= 2)) give('belsky', { do: 'hold', place: 'gruenhof', facing: Math.PI });
      if (once(m, 'c', t >= 30 && a.near(k, -120, 120, 420) && !close)) { give('zorin', { do: 'go', x: 750, y: 120, facing: Math.PI }); m.t = t; }
      if (once(m, 'd', m.c && t > m.t + 22)) give('zorin', { do: 'hold', place: 'gruenhof', facing: Math.PI }); },
    helped: (a, give, m, t) => { again(a, give); if (once(m, 'a', t >= 2)) give('belsky', { do: 'support', who: 'zorin' }); if (once(m, 'b', t >= 30 && a.near(a.own('belsky'), -120, 120, 520))) give('belsky', { do: 'hold', place: 'gruenhof', facing: Math.PI }); },
    nothing: () => {},
    wrongorder: (a, give, m, t) => { const o = a.own('zorin'); if (once(m, 'b', t >= 2)) { give('zorin', { do: 'withdraw', x: 1300, y: 150 }); m.t = t; } if (once(m, 'c', m.t && t > m.t + 20)) give('belsky', { do: 'hold', place: 'gruenhof', facing: Math.PI }); },
    forward: (a, give, m, t) => { if (once(m, 'a', t >= 1)) for (const id of ['zorin', 'belsky', 'lugin']) give(id, { do: 'attack', x: -2300, y: 100 }); },
  },
  horse: {
    sound: (a, give, m, t) => { again(a, give);
      if (once(m, 'a', t >= 1)) { give('brunel', { do: 'attack', x: 300, y: 40 }); give('valmont', { do: 'go', x: 100, y: 750, facing: -1.4 }); give('tessier', { do: 'go', x: -500, y: -650, facing: 0.7 }); }
      const weak = a.v.contacts.some(c => c.arm === 'foot' && ['shaken', 'routing'].includes(c.state) && a.v.now - c.at < 400);
      if ((!m.h || t - m.h > 15) && weak) { m.h = t; for (const id of ['tessier', 'valmont']) give(id, { do: 'attack', x: 300, y: 40 }); }
    },
    nothing: () => {},
    charge: (a, give, m, t) => { for (const k of [1, 40, 80]) if (once(m, k, t >= k)) for (const id of ['valmont', 'tessier']) give(id, { do: 'attack', x: 300, y: 40 }); },
    gunsonly: (a, give, m, t) => { if (once(m, 'a', t >= 1)) give('brunel', { do: 'attack', x: 300, y: 40 }); },
  },
  reserve: {
    sound: (a, give, m, t) => { again(a, give);
      if (once(m, 'a', t >= 2)) { give('steinau', { do: 'go', x: -1050, y: 0, facing: 0 }); give('ahlen', { do: 'go', x: -1250, y: -200, facing: 0 }); }
      if (once(m, 'b', t >= 55 && a.foes(-150, 0, 420, { arm: 'foot', age: 400 }).length)) { give('steinau', { do: 'attack', x: -250, y: 0 }); give('ahlen', { do: 'support', who: 'steinau' }); m.t = t; }
      if (once(m, 'c', m.t && t > m.t + 25)) { give('ahlen', { do: 'attack', x: 0, y: 0 }); } },
    nothing: () => {},
    early: (a, give, m, t) => { if (once(m, 'a', t >= 1)) { give('steinau', { do: 'attack', place: 'mill' }); give('ahlen', { do: 'attack', place: 'mill' }); } },
    all: (a, give, m, t) => { if (once(m, 'a', t >= 1)) for (const id of ['steinau', 'ahlen', 'tarnow', 'retzin']) give(id, { do: 'attack', place: 'mill' }); },
  },
  flank: {
    sound: (a, give, m, t) => { again(a, give);
      if (once(m, 'a', t >= 1)) { give('kolbitz', { do: 'hold', x: 50, y: 50, facing: 0 }); give('hohenfels', { do: 'go', x: 950, y: 1400, facing: -1.6 }); give('auers', { do: 'go', x: -400, y: -100 }); }
      if (once(m, 'r', t >= 14)) give('hartig', { do: 'rally', x: 700, y: 1450 });
      if (once(m, 'b', a.told(['arrived', 'done'], 'hohenfels').length || a.near(a.own('hohenfels'), 950, 1400, 250))) { give('hohenfels', { do: 'attack', x: 860, y: 250 }); m.t = t; } if (once(m, 'c', m.t && t >= m.t + 10)) { give('auers', { do: 'attack', x: 840, y: -100 }); give('kolbitz', { do: 'attack', x: 840, y: 250 }); } },
    nothing: () => {},
    front: (a, give, m, t) => { if (once(m, 'a', t >= 1)) { give('kolbitz', { do: 'attack', x: 840, y: 250 }); give('hohenfels', { do: 'attack', x: 840, y: 0 }); give('auers', { do: 'attack', x: 840, y: -350 }); } },
    flankonly: (a, give, m, t) => { if (once(m, 'a', t >= 1)) give('hohenfels', { do: 'go', x: 950, y: 1400, facing: -1.6 }); if (once(m, 'b', a.near(a.own('hohenfels'), 950, 1400, 400))) give('hohenfels', { do: 'attack', x: 860, y: 250 }); },
  },
};
const play = (WAR, L, b, side, way, mem, log = () => {}) => {
  const a = L.ask(b.mods.know.view(b, side, 'reports'), b.start), give = (to, task, when = { kind: 'now' }) => { try { WAR.command(b, side, { to, task, when }); log('  ORDER', to, JSON.stringify(task)); return true; } catch (e) { log('  REFUSED', to, e.message); return false; } };
  way(a, give, mem, Math.round((b.now - b.start) / 60));
};
return { ways, play };
};
