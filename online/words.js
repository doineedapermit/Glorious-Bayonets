// Every state of a room, in words for the player. room.state gives { key, text, tone, ... }; a page may use the text as it is or write its own for the key.
// {he} is the other player's name, {code} the code of the room, {n} a number that belongs to the state. tone: go (all is well), wait (somebody is awaited), you (you are awaited), bad (the battle cannot go on like this).
(() => {
const ONLINE = globalThis.ONLINE ||= {};
ONLINE.WORDS = {
  // finding each other
  opening: ['wait', 'Connecting…'],
  noline: ['bad', 'The meeting place cannot be reached. The game keeps trying. Is your internet working?'],
  shut: ['bad', 'The meeting place does not let the game in at the moment. The game tries again from time to time.'],
  alone: ['wait', 'Room {code}. Send the code or the link to your friend, then wait here.'],
  looking: ['wait', 'Looking for room {code}. Your friend must have the page open.'],
  nobody: ['wait', 'Nobody answers in room {code}. Is the code right? Does your friend have the page open?'],
  ready: ['you', '{he} is here. You can begin.'],
  hoststarts: ['wait', '{he} is choosing the battle and will begin.'],
  full: ['bad', 'This room already has two players. If one of them is you on another device, your friend can let you in.'],
  double: ['bad', 'This battle is open in another window. Go on there, or close it and load this page again.'],
  edition: ['bad', 'You and {he} have different versions of the game. Both load the page again, then it goes on.'],
  // getting the battle onto both devices
  fetching: ['wait', 'The battle is being prepared…'],
  nobattle: ['bad', 'The battle could not be loaded. Load the page again.'],
  hefetches: ['wait', '{he} is still preparing the battle…'],
  back: ['wait', 'Your battle is kept. Waiting for {he} to open the room again.'],
  catching: ['wait', 'Your device works out what has happened since: {n}%.'],
  hecatches: ['wait', '{he} is back. Their device works out what has happened since…'],
  fetchsave: ['wait', 'The battle comes over from {he}: {n}%.'],
  givesave: ['wait', 'The battle goes over to {he}: {n}%.'],
  mending: ['wait', 'The two devices did not agree. The battle is being put right: {n}%.'],
  // the evening before
  evening: ['you', 'The evening before the battle. Give your orders, then begin.'],
  eveningheready: ['you', '{he} is ready. Give your orders, then begin.'],
  eveningwait: ['wait', 'You are ready. {he} is still giving orders.'],
  // the clock
  running: ['go', 'The battle is on.'],
  slow: ['go', 'The device of {he} is slower. The battle goes at its pace.'],
  paused: ['you', 'You have stopped the clock.'],
  hepauses: ['wait', '{he} has stopped the clock. You can still give orders.'],
  reading: ['you', 'A report needs your decision. The clock stands still.'],
  hereads: ['wait', '{he} has a decision to make. The clock stands still. You can still give orders.'],
  // turns
  orders: ['you', 'Give your orders, then end your turn.'],
  heisready: ['you', '{he} has ended the turn. Now you.'],
  hisorders: ['wait', 'Your orders are on their way. {he} is still giving orders.'],
  fighting: ['go', 'The turn is being fought.'],
  // trouble
  cut: ['wait', 'Your line is broken. The game connects again by itself. Nothing is lost.'],
  silent: ['wait', 'Waiting for the device of {he}…'],
  away: ['wait', '{he} has been away for {n} seconds. The battle waits. Nothing is lost.'],
  left: ['wait', '{he} has closed the battle. It is kept on both devices: you can wait, or go on another day with the same code.'],
  went: ['wait', '{he} now plays on alone against the computer. You can do the same.'],
  failed: ['bad', 'On the device of {he} the battle could not go on. Both load the page again to try once more.'],
  apart: ['bad', 'The two devices do not agree about the battle, and it could not be put right. It cannot go on.'],
  broken: ['bad', 'The battle has come to a fault in the game and cannot go on.'],
  lost: ['bad', 'Neither device has this battle any more. Please begin a new one.'],
  old: ['bad', 'The game has been renewed since, and this battle cannot be taken up again. Please begin a new one.'],
  foul: ['bad', 'The other device sent something that is not part of the game. The battle has been stopped.'],
  over: ['go', 'The battle is over.'],
  closed: ['bad', 'You have left the room.'],
  solo: ['go', 'The computer now commands the other army.'],
};
// short notes beside the state: WORDS for things that are not a state of their own
ONLINE.NOTES = {
  refused: '{text}', late: 'You had {n} seconds. Time goes on.', door: '{name} is at the door with the code of this room, but the other seat is kept for {he}. Let {name} in only if you know that {he} plays on with another device.',
  nokeep: 'This browser does not let the game keep anything. If you close the page, {he} must stay, or the battle is lost.', pushed: '{he} has waited long and asked to go on. Time goes on.',
};
ONLINE.say = (text, o) => text.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
})();
