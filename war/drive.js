// Two ways to play the same engine. Both only call WAR.run; the same orders at the same battle time give the same battle.
(() => {
// reports delivered in the last step that ask this side for a decision
const asks = (battle, side) => battle.fresh.filter(r => r.side === side && r.needs);

// CLOCK: call advance(real seconds) every frame.
WAR.clock = (battle, { side = 0, level, speed = 10 } = {}) => {
  const show = () => WAR.show(battle, { side, level });
  let a = show(), b = a, wait = 0;
  const me = {
    battle, speed, paused: true, stopped: [],            // stopped: the reports that stopped the clock
    order: o => WAR.command(battle, side, o),            // also while paused; the rider leaves when time runs
    advance(real) {
      if (!me.paused) wait += Math.min(real, 0.25) * me.speed;
      while (!me.paused && !battle.over && wait >= battle.dt) {
        wait -= battle.dt; a = b; WAR.step(battle); b = show();
        me.stopped = asks(battle, side);
        if (me.stopped.length || battle.over) { me.paused = true; a = b; wait = 0; }
      }
      return WAR.between(a, b, battle.over ? 1 : Math.min(1, wait / battle.dt));
    },
  };
  return me;
};

// TURNS: give orders, then end(). The turn is fought at once; frames lets the screen play it back at any speed.
WAR.turns = (battle, { side = 0, level, minutes = 10, frames = true } = {}) => {
  const show = () => WAR.show(battle, { side, level });
  const me = {
    battle, minutes, number: 0,
    order: o => WAR.command(battle, side, o),
    end() {
      const until = battle.now + me.minutes * 60, film = frames ? [show()] : [], news = [];
      WAR.run(battle, until, () => { news.push(...battle.fresh.filter(r => r.side === side)); if (frames) film.push(show()); return false;
        });
      me.number++;
      return { frames: film, reports: news, over: battle.over };
    },
  };
  return me;
};
})();
