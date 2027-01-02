# Two players, one battle

Two browsers play the same battle over the net, by the clock or in turns. Each computes the whole battle with the engine in `war/`; only orders go over the wire. One opens a room, the other joins by a code of six letters or a link.

Try it on one machine: `node online/tools/server.js`, then open the printed address in two windows. Two tabs without any server: `online/test.html?wire=tabs`. `test.html` opened as it is, also from `file://`, uses the address in `config.js`.

## Hook it in

```html
<script src="config.js"></script>          <!-- window.GB_ONLINE = { url, key }, as now -->
<script src="war/load.js"></script>
<script src="online/wire.js"></script>
<script src="online/words.js"></script>
<script src="online/seal.js"></script>           <!-- before check.js and room.js -->
<script src="online/check.js"></script>
<script src="online/keep.js"></script>
<script src="online/room.js"></script>
```

```js
const on = {
  change(state) {},      // something to show has changed: state.text, state.tone, state.can
  turn(film) {},         // a turn has been fought: { frames, reports, over }, as from WAR.turns. frames is empty after a reload in the middle of a turn
  stop(reports) {},      // the clock stands because these reports need me
  note(note) {},         // { key, text }: an order was refused, his time was up, somebody is at the door ...
};
let room = ONLINE.enter(location.hash, { name, on });                // #join=CODE, #room=CODE, #back=...; null: nothing about a room
room = ONLINE.create({ name, battle: 'salamanca', side: 0, mode: 'clock', speed: 10, minutes: 10, level: 'reports', think: 60, on });
room = ONLINE.join('K7M2PQ', { name, on });                           // null: no such code is possible
ONLINE.rooms();  room = ONLINE.back(ONLINE.rooms()[0], { on });        // battles kept in this browser
```

Before the battle: `room.code`, `room.link`, `room.choose(planId | 'none')` (each his own plan of the evening before), for the host `room.set({...})` and `room.start()`.
In the battle: every picture `field.show(room.frame())`; maps and panels read `room.battle` as always. Buttons: `room.order(order)` -> `{ ok, text }`, `begin()` (after the evening orders), `pause()`, `resume()`, `endTurn()`, `push()` (after two minutes of waiting: his device goes on, begins or ends his turn), `alone()` (the computer takes the other army; the other player is told), `let()`, `speed(n)` (host), `leave()`, `forget()`. `room.state.can` says which of them make sense now. `room.pending` are orders given but not yet carried out. `page.js` is a complete small example.

Four rules for the page:
1. Read `room.battle` afresh each time. It is replaced when a battle is taken up or put right.
2. Change nothing in it. Never call `WAR.command`, `WAR.answer` or `WAR.step`. To answer a report: `room.order(report.answers[n].order)`, then `room.resume()`.
3. Names of players may come from a stranger: write them as text, never as HTML. (They are also stripped of `< > & " '` and cut to 20 letters.)
4. If the page puts anything of its own into the battle before it begins (knowledge of the evening before, for instance), it must replace `ONLINE.open(WAR, setup)` -> battle, and for both sides alike.

`think`: seconds for a question or a turn, 0 for no limit; then time goes on by itself. `stops: false`: reports never stop the clock.

## States

`room.state` = `{ key, tone, text, n, left, lag, he, code, host, side, can }`. All keys and words are in `words.js`; `tone` is `go`, `wait`, `you` or `bad`; `left` = seconds to think; `lag` = real seconds until an order leaves.
Meeting: opening noline shut alone looking nobody ready hoststarts full double edition. Preparing: fetching nobattle hefetches back catching hecatches fetchsave givesave mending. Evening: evening eveningheready eveningwait. Clock: running slow paused hepauses reading hereads. Turns: orders heisready hisorders fighting. Trouble: cut silent away left went failed apart broken lost old foul. End: over closed solo.

## How it works

- `seal.js`: each player has a secret of 20 letters (kept with his seat). Both make one key from it over the open line (X25519) and seal every message with it (HMAC-SHA-256). Messages travel as one text, because the service takes objects apart and gives their fields back in another sequence.
- Every order has a number and the step at whose start both devices carry it out. Every message says "nothing more from me before step N beyond my first M orders", and which orders its sender has. What is missing is sent again. So each message stands for itself: lost, doubled, late or mixed up does no harm, and a broken line or a closed page needs nothing special. `WAR.link` was not used, because its numbers of messages do not survive a closed page and its lag is fixed; `WAR.clock` and `WAR.turns` are used, with a link of the same shape.
- A device never computes beyond the other's word. Who is ahead slows down a little, so the picture does not jerk; the faster one is told if the other is slow.
- Lag follows the line: half the way there and back + the pause between messages + the worst recent gap. Measured on Waterloo: on a good line an order leaves after 1.5 s at 10 times the speed and 0.9 s at 60 times; with 300 to 500 ms one way and every tenth message lost, 2.5 s and 1.8 s. The battle kept 95 to 100% of the chosen speed; on the bad line it stood still for up to a second now and then, when two messages in a row were lost.
- A message goes at most every 450 ms, every 1.5 s when nothing happens. Measured: 2.1 to 2.2 a second from each player in clock play, 1 to 2 in turns, less than 3 KB each; never more than 4 a second while a battle goes over.
- Either side can stop the clock. A question stops it for both, and both can give orders meanwhile. Whoever has waited for two minutes may ask to go on (`push`), in the evening and in turns too; if that does not help within 15 seconds, he may go on against the computer.
- Kept: the seat and all orders in localStorage, now and then the whole battle in IndexedDB (every 90 s when it stands still anyway, for it takes up to half a second; else every 5 minutes; the rest is computed again from the orders). If that is forbidden or full, the seat lives in the name of the window (survives a reload, not a closed tab) and the other device gives back the rest. `room.wayBack` is the player's own link for going on with another device; whoever has it can take his seat.
- Every 12 steps both compare `WAR.digest`. If it differs, the host's battle goes over in pieces of 30 to 60 KB (0.4 to 1.5 MB and some seconds in most battles. Measured in two browsers: Waterloo at its end 2 MB, 10 s; Borodino after eleven hours 2.6 MB in 43 pieces, 15 s with every tenth message lost) and both go on from there. If both have lost the battle as it was but still have the orders, the host plays them again. After five repairs close together the game says that it cannot go on.
- A new version of the game while a battle is kept: the host's last whole battle goes on by the new rules; if there is none, both are told.

## What it does not do

- **Going back to a battle fought on alone.** What happens after `alone()` is not kept: after a reload the battle stands again where the two parted.
- **Taking an order back.** An order goes over at once, also in turns. If the page wants to let a player change his mind before the end of a turn, it must keep the orders on his desk and give them with `endTurn()`.
- **Cheating.** Each device knows everything, so a player who changes his own program can see the whole field. Nothing here prevents it. The host's battle counts when the two differ, so a dishonest host could also send a changed one (a guest cannot). A player who changes his program can also say false things to one who has just loaded his page again and has nothing kept. What comes from the other side is checked so that it cannot break the page or bring in HTML. Play with people you trust.
- Who knows the code can listen, or take the empty seat before your friend does: look at the name before you begin. The channel is public, as in the old game. But he cannot speak for one of the two, once they have found each other (`seal.js`): each has a secret, every message carries a seal, and ids cannot be taken. He could still disturb by sending so much that the service closes the room.
- If both close the page and both lose what was kept, the battle is lost.
- From `file://` the link names a path on the host's own disk: send the code.

## Hidden tabs and sleeping devices

Measured in Chromium with a tab that was really hidden: after some minutes its own timers ran once a minute, but the battle went on at 10.0 times the speed, because the beat comes from a worker; a broken line was back after 0.6 s. A phone that sleeps stops everything: the other is told after 9 seconds that he is away, and the battle waits. Not tried: Safari and Firefox.

## The hosted line

Nothing has to be deployed: no table, no function, no new key. It uses public broadcast, like `net.js`, in channels `glorious-bayonets-war-1:CODE`, so old and new rooms cannot meet. **This path has never been tried against the hosted project**; only the local server was used. It was compared with the documentation and the published source of the service (January 2027): how to join, heartbeats, refusals, closing for too many messages, 256 KB, and that it reorders fields. Check once by hand: two devices, one short battle. Look also at two settings of the project: Realtime enabled, and "Allow public access to channels" on.

Limits, from the service's documentation (January 2027): the free plan allows 100 messages a second for the whole project, sent and delivered counted together, and 2 million a month, 256 KB each. One battle costs about 4 x 2 = 8 a second: some 12 battles at once, and about 70 hours of play a month. If the limit is hit, the line is closed, the room waits, comes back and talks more slowly for a minute.

Another service: write an object with `make(code, { line, message })` -> `{ send, beat, close, poke }` (see `wire.js`; the room calls `beat()` 20 times a second, also in a hidden tab) and set `ONLINE.wire`.

## Tests

- `node online/tools/test.js`: two real browsers (Playwright) play whole battles in both modes over the local server. `only=clock,smooth` picks some.
- `node online/tools/storm.js runs=2000`: thousands of short battles with the real rooms and a tiny engine: every kind of misfortune at random moments, each step and each order checked.
- `node online/tools/line.js`: the wire alone: joining, heartbeats, dead line, refusals.
- `node online/tools/soak.js runs=12`: whole battles in node with loss, delay, broken lines, closed pages, spoiled battles.
- `node online/tools/fuzz.js`: a hostile partner, and a hostile third person in the room.
- `node online/tools/server.js lag=300 jitter=200 loss=0.1 dup=0.05 cut=60 rate=100`: try a bad line by hand.
