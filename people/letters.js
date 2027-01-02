// The letters of the commanders: a report of the engine in the words of the man who sends it. Written for the game; none of it is a quotation.
// LETTERS.word(report, { battle, commander }) -> text. report.text, the plain report, is never changed and always at hand: LETTERS.plain(report).
// How: the plain text is taken apart into known sentences with their facts (CLAUSES), each sentence is said again in another way (SAY), and the facts
// are put in as they were. One sentence that is not known: the whole report stays as the engine wrote it. So a new kind of report is never lost.
(() => {
// ---------- 1 the sentences of the engine, each with its facts ----------
const AT = '((?:at|near) .+?|on my ground|[\\d,]+ m to the [a-z-]+ of (?:me|this hill))', N = '(about [\\d,]+|[\\d,]+)';
const CLAUSES = [
  // what he sees (know.js sentence, colonel.js)
  ['before', `I see ${N} of the enemy before me\\.`, 'n'],
  ['see', `I see (.+?),? ${AT}(, moving [a-z-]+)?\\.`, 'what at move'],
  ['strange', `Troops ${AT}\\. I cannot tell whether they are ours\\.`, 'at'],
  ['running', `The enemy ${AT} is running\\.`, 'at'],
  ['none', 'I see no enemy\\.', ''],
  ['gone', 'The enemy has left the ground in front of me\\.', ''],
  ['nothing', 'Nothing new in front of me\\.', ''],
  ['strength', `${N.replace('about', 'About')} of the enemy, ([\\d,]+) metres from me\\.`, 'n m'],
  ['prisoners', 'Prisoners of (.+?) say they belong to (.+?); (\\d+) units of his are here\\.', 'unit boss n'],
  ['papers', 'We have taken an enemy officer\\. (He carried .+)$', 'rest'],
  ['looked', 'Your officer, back from (.+?): (.+)$', 'place rest'],
  ['round', 'The enemy is coming round my (right|left)\\.', 'side'],
  ['roundHelp', 'The enemy is coming round my (right|left) and I have nobody to send against him\\.', 'side'],
  ['rearguard', 'A formed rearguard stands before me; I have stopped the pursuit\\.', ''],
  ['tooMany', 'They are too many for me\\. I am falling back before them\\.', ''],
  ['squares', 'Their horse is all round me\\. I am going on in squares\\.', ''],
  // how he stands (know.js standing, orders.js)
  ['state', `I have about ([\\d,]+) men with me of ([\\d,]+)(?:, and ([\\d,]+) still on the road)?(?:, and (\\d+ guns?))?\\.(?: (Cartridges are plenty|About half the cartridges are left|Cartridges are few)\\.)?(?: My men are (fresh|tired|worn out)\\.)?(?: We have taken ((?:about )?[^.]+)\\.)?`, 'men of road guns shots legs took'],
  ['own', 'I have ([\\d,]+) men with me\\.', 'n'],
  // what he does (colonel.js, orders.js)
  ['action', `I am in action ${AT}\\.`, 'at'],
  ['attacking', 'I am going forward to the attack\\.', ''],
  ['up', 'My men are up\\. I am going forward\\.', ''],
  ['weak', 'The enemy before me is weak\\. I am attacking him\\.', ''],
  ['across', 'They march across my front and show me their side\\. I am falling on them\\.', ''],
  ['guns', 'Their guns stand alone before me\\. I am sending two battalions to take them\\.', ''],
  ['sentIn', '(I have sent in .+)\\.', 'all'],
  ['relieving', 'I am relieving my first line\\.', ''],
  ['toHelp', 'I am going on to help (.+?)\\.', 'who'],
  ['inPlace', '(.+?) is giving way; I am taking his place\\.', 'who'],
  ['trouble', '(.+?) is in trouble; I am going to him\\.', 'who'],
  ['noCover', 'There is no cover behind this crest\\. I stand on it\\.', ''],
  ['ally', `(.+?) goes forward (to the sound of your guns|against the enemy) ${AT}\\.`, 'who how at'],
  ['wontStand', 'I do not stand by while you are fighting\\. I go forward\\.', ''],
  ['wontAttack', 'They are stronger than I am here\\. I shall attack when you do, or when my other troops are up\\.', ''],
  // what is done
  ['arrive', `The head of my column has come on the field ${AT}\\. I bring ${N} men\\.`, 'at n'],
  ['orders', 'What are your orders\\?', ''],
  ['stand', `I stand ${AT} as ordered\\.`, 'at'],
  ['done', 'I have done what you ordered\\.', ''],
  ['reached', 'I have reached the place you gave me\\.', ''],
  ['back', 'My men are back where you ordered\\.', ''],
  ['bank', 'The bank is up\\. My men have cover as high as their belts\\.', ''],
  ['walls', '(.+?) is ready: doors barred, holes in the walls\\.', 'place'],
  ['down', '(.+?) is down\\.', 'place'],
  ['ground', 'The ground is ours\\.', ''],
  ['ours', '(.+?) is ours\\.', 'place'],
  ['lost', 'We have lost (.+?)\\.', 'place'],
  ['driven', 'I have been driven from the place\\.', ''],
  // what he needs
  ['worse', 'It has become worse\\.', ''],
  ['pressed', `I am hard pressed ${AT} and have lost about (\\d+) men in a hundred\\. I need support\\.`, 'at n'],
  ['fit', 'I have (\\d+) in a hundred of my men fit to fight and no reserve left\\.', 'n'],
  ['half', "More than half of (.+?)'s men have given way\\. He cannot hold without help\\.", 'who'],
  ['few', 'My men have few cartridges left\\. They must be relieved\\.', ''],
  ['most', 'Most of my battalions have few cartridges left\\.', ''],
  ['soundGo', `I hear heavy firing ${AT}\\. I have no orders and march to it\\.`, 'at'],
  ['soundAsk', `I hear heavy firing ${AT}\\. I have no orders\\. Shall I go there\\?`, 'at'],
  // who breaks
  ['gives', 'The enemy before me gives way\\.', ''],
  ['armyRuns', 'Their whole army is going back in disorder\\. Shall we go after them\\?', ''],
  ['armyGoes', 'Their whole army is marching off\\. Shall we go after them\\?', ''],
  ['broke', 'My command is broken\\. I can do no more today\\.', ''],
  ['unitBroke', '(.+?) (has|have) broken and (?:is|are) going back\\.', 'who verb'],
  ['unitStands', '(.+?) (stands|stand) again\\.', 'who verb'],
  ['unitOrder', `(.+?) is in order again, ${N} men\\.`, 'who n'],
  ['unitWavers', '(.+?) (wavers|waver)\\.', 'who verb'],
  ['unitShort', '(.+?) (is|are) short of cartridges\\.', 'who verb'],
  ['hitHeir', '(.+?) has been (killed|wounded)\\. (.+) takes over\\.', 'who fate heir'],
  ['hit', '(.+?) is hit\\.', 'who'],
  ['willNot', 'The army will not stand much longer\\. (The enemy is near our road|There is no fresh reserve left|Too much has broken)\\. If it is to be saved, it must break off now\\.', 'why'],
  ['offGround', 'Most of the army is off the ground it held, and the enemy is not following\\. If we do not go back, the field is his\\.', ''],
].map(([id, re, slots]) => ({ id, re: new RegExp(`^${re}(?= |$)`), slots: slots.split(' ').filter(Boolean) }));

const parse = text => {                                      // [{ id, facts }] or null when one sentence is not known
  const out = []; let rest = String(text || '').trim();
  while (rest) {
    let hit = null; for (const c of CLAUSES) { const m = c.re.exec(rest); if (m) { hit = { id: c.id, facts: Object.fromEntries(c.slots.map((s, i) => [s, m[i + 1]])) }; rest = rest.slice(m[0].length).trim(); break; } }
    if (!hit) return null; out.push(hit);
  }
  return out.length ? out : null;
};

// ---------- 2 the same said in other ways ----------
// {at} a fact, {At} the same with a capital. `any` fits every man. Each way keeps every fact of its sentence, and its question or its request.
const SAY = {
  see: { any: ['I see {what,} {at}{move}.', '{At}: {what}{move}.', 'There is something {at}: {what}{move}.'],
    terse: ['{At}: {what}{move}.', '{What} {at}{move}.', 'Seen {at}: {what}{move}.'],
    plain: ['I see {what,} {at}{move}.', 'In sight {at}: {what}{move}.', 'I make out {what,} {at}{move}.'],
    formal: ['I have to report {what,} {at}{move}.', 'I beg to report {what,} {at}{move}.', 'In sight {at}: {what}{move}.'],
    courtly: ['I have the honour to report {what,} {at}{move}.', 'Allow me to report {what,} {at}{move}.', 'May it please you to know: {what} {at}{move}.'],
    warm: ['There they are: {what} {at}{move}.', 'Look {at}: {what}{move}.', 'I see them: {what} {at}{move}.'],
    fiery: ['There they are! {What} {at}{move}.', '{What} {at}{move}!', 'I have them in sight {at}: {what}{move}.'],
    proud: ['I have before my eyes {what,} {at}{move}.', 'From here I see {what,} {at}{move}.', 'My officers and I see {what,} {at}{move}.'],
    cautious: ['I can report {what,} {at}{move}.', 'I have {what,} in sight {at}{move}.', 'So far I see {what,} {at}{move}.'],
    dry: ['I observe {what,} {at}{move}.', 'We have company {at}: {what}{move}.', '{What} {at}{move}.'] },
  before: { any: ['{N} of the enemy are before me.', 'I see {n} of the enemy before me.', 'Before me: {n} of the enemy.'],
    terse: ['Before me: {n} of the enemy.', '{N} of the enemy in front.', 'Enemy before me: {n}.'],
    formal: ['I have to report {n} of the enemy before me.', 'I beg to report {n} of the enemy in my front.', 'The enemy before me: {n} men.'],
    courtly: ['I have the honour to report {n} of the enemy before me.', 'Allow me to report {n} of the enemy in my front.', 'The enemy before me shows {n} men.'],
    warm: ['{N} of them stand before me.', 'I have {n} of the enemy in front of me.', 'There are {n} of the enemy before me.'],
    fiery: ['{N} of the enemy, here before me!', 'I have the enemy before me, {n} of them.', 'There is the enemy: {n}, before me.'],
    proud: ['I face {n} of the enemy.', 'The enemy has set {n} men before me.', 'Before my troops stand {n} of the enemy.'],
    cautious: ['I can report {n} of the enemy before me.', 'I have counted {n} of the enemy before me.', 'So far I see {n} of the enemy before me.'],
    dry: ['I observe {n} of the enemy before me.', 'The enemy before me: {n}.', '{N} of the enemy have come to call on me.'] },
  strange: { any: ['Troops {at}. I cannot tell whether they are ours.', 'There are troops {at}: ours or theirs, I cannot tell.', 'I see troops {at} and do not know whose they are.'],
    terse: ['Troops {at}. Ours or theirs, unknown.', 'Troops {at}. I cannot tell whose.', 'Unknown troops {at}.'],
    cautious: ['There are troops {at}. I would not swear that they are ours.', 'Troops {at}; I cannot yet say whether they are ours.', 'I see troops {at} but cannot tell whether they are ours.'],
    fiery: ['Troops {at}! Are they ours? I cannot tell.', 'Somebody is {at}. Ours or theirs, I cannot tell.', 'Troops {at}. I cannot tell whether they are ours!'],
    dry: ['Troops {at}. I should like to know whether they are ours.', 'Troops {at}, ours or theirs; they have not said.', 'Unknown troops {at}.'] },
  running: { any: ['The enemy {at} is running.', 'The enemy {at} has taken to his heels.', 'The enemy {at} is in full flight.'],
    fiery: ['The enemy {at} is running!', 'They run {at}!', 'The enemy {at} shows us his back!'],
    warm: ['The enemy {at} is running at last.', 'They are running {at}!', 'The enemy {at} has had enough and runs.'],
    dry: ['The enemy {at} is leaving in haste.', 'The enemy {at} is running.', 'The enemy {at} has thought better of it and runs.'],
    cautious: ['The enemy {at} is in flight.', 'The enemy {at} is running.', 'I can report that the enemy {at} is running.'] },
  none: { any: ['I see no enemy.', 'No enemy in sight.', 'There is no enemy to be seen.'], terse: ['No enemy in sight.', 'No enemy.', 'I see no enemy.'], cautious: ['So far I see no enemy.', 'I can see no enemy.', 'No enemy that I can see.'] },
  gone: { any: ['The enemy has left the ground in front of me.', 'The ground in front of me is empty. The enemy has gone.', 'The enemy has gone from my front.'],
    terse: ['Enemy gone from my front.', 'My front is clear. The enemy has left.', 'The enemy has left my front.'],
    formal: ['I have to report that the enemy has left the ground in front of me.', 'I beg to report my front free of the enemy. He has left.', 'The enemy has quitted the ground before me.'],
    courtly: ['I have the honour to report that the enemy has left my front.', 'Allow me to report that the enemy has left the ground before me.', 'The enemy has withdrawn from my front.'],
    fiery: ['They have gone! My front is empty.', 'The enemy will not wait for me: he has left my front.', 'Nobody in front of me any more. The enemy has left.'],
    proud: ['The enemy has not stayed to face me. He has left my front.', 'The enemy has yielded the ground in front of me.', 'The ground before me is free. The enemy has left it.'],
    cautious: ['I can report that the enemy has left the ground in front of me.', 'I no longer see the enemy in front of me. He has left.', 'The enemy has left my front.'],
    dry: ['The enemy has left my front without a word.', 'My front is empty. The enemy has gone elsewhere.', 'The enemy has gone from before me.'] },
  nothing: { any: ['Nothing new in front of me.', 'No change before me.', 'All as before in my front.'] },
  strength: { any: ['{N} of the enemy, {m} metres from me.', 'I count {n} of the enemy at {m} metres.', 'The enemy is {m} metres from me, {n} men.'], cautious: ['I count {n} of them, {m} metres from me.', 'The enemy is {m} metres from me, {n} men.', '{N} of the enemy, {m} metres from me.'] },
  prisoners: { any: ['Prisoners of {unit} say they belong to {boss}; {n} units of his are here.', 'We have prisoners of {unit}. They say they belong to {boss}, who has {n} units here.', 'From prisoners of {unit}: they are of {boss}, and {n} units of his are here.'] },
  papers: { any: ['We have taken an enemy officer. {rest}', 'An enemy officer is in our hands. {rest}', 'We have caught an enemy officer on the road. {rest}'] },
  looked: { any: ['Back from {place}. {rest}', 'I have been to look at {place}. {rest}', 'From {place}, as you ordered. {rest}'] },
  round: { any: ['The enemy is coming round my {side}.', 'They are working round my {side}.', 'The enemy is turning my {side}.'],
    terse: ['They are turning my {side}.', 'Enemy round my {side}.', 'My {side} is being turned.'],
    formal: ['I have to report that the enemy is coming round my {side}.', 'The enemy is trying to turn my {side}.', 'I beg to report a movement of the enemy round my {side}.'],
    courtly: ['I must report that the enemy is coming round my {side}.', 'Allow me to report that my {side} is being turned.', 'The enemy is making his way round my {side}.'],
    fiery: ['They are coming round my {side}!', 'Now they try my {side}: they are coming round it!', 'The enemy wants my {side} and is coming round it.'],
    cautious: ['I must report that the enemy is coming round my {side}.', 'The enemy is feeling his way round my {side}.', 'My {side} is in danger: the enemy is coming round it.'],
    dry: ['The enemy is coming round my {side}.', 'The enemy has found his way round my {side}.', 'I observe the enemy going round my {side}.'] },
  roundHelp: { any: ['The enemy is coming round my {side} and I have nobody to send against him.', 'My {side} is being turned and I have no one left to stop it.', 'They are coming round my {side}. I have nobody to put in their way.'],
    terse: ['My {side} is being turned. I have nobody to meet it.', 'Enemy round my {side}. Nobody left to send.', 'They turn my {side}. I have no troops to stop them.'],
    fiery: ['They are coming round my {side} and I have not a man to send!', 'My {side} is being turned! I have nobody left to send.', 'The enemy is round my {side}. Nobody left to throw at him!'],
    formal: ['I have to report that the enemy is turning my {side} and that I have nobody to send against him.', 'My {side} is being turned. I have no troops at my disposal to meet it.', 'The enemy is coming round my {side}; I have nobody left to oppose him.'],
    courtly: ['I must confess that my {side} is being turned and that I have nobody to send.', 'The enemy is coming round my {side}. I have, to my regret, nobody to send.', 'Allow me to report: the enemy is round my {side}, and I have nobody to send against him.'] },
  rearguard: { any: ['A formed rearguard stands before me; I have stopped the pursuit.', 'Their rearguard is formed and stands. I have halted the pursuit.', 'I have stopped the pursuit before a formed rearguard.'] },
  tooMany: { any: ['They are too many for me. I am falling back before them.', 'I am falling back: they are too many for me.', 'Too many of them. I give ground before them.'] },
  squares: { any: ['Their horse is all round me. I am going on in squares.', 'I am going on in squares with their horse all round me.', 'Their horse is on every side. We go on in squares.'] },
  own: { any: ['I have {n} men with me.', 'With me: {n} men.', 'I count {n} men with me.'] },
  action: { any: ['I am in action {at}.', 'The fight has begun {at}. I am in it.', 'We are engaged {at}.'],
    terse: ['In action {at}.', 'Engaged {at}.', 'I am engaged {at}.'],
    plain: ['I am in action {at}.', 'We are fighting {at}.', 'My troops are engaged {at}.'],
    formal: ['I have to report that I am in action {at}.', 'I beg to report my troops engaged {at}.', 'The action has begun {at}.'],
    courtly: ['I have the honour to report that I am in action {at}.', 'Allow me to report my troops engaged {at}.', 'We have the honour to be engaged {at}.'],
    warm: ['We are at it {at}.', 'My boys are fighting {at}.', 'We have begun {at}, and in earnest.'],
    fiery: ['I am at them {at}!', 'The fight is on {at}!', 'I have my teeth in them {at}.'],
    proud: ['My troops are in action {at}, and I am with them.', 'I am fighting {at}.', 'I have opened the fight {at}.'],
    cautious: ['I find myself in action {at}.', 'I am now engaged {at}.', 'I must report that I am in action {at}.'],
    dry: ['We are engaged {at}.', 'We are rather busy {at}: I am in action.', 'The enemy has given me work {at}. I am in action.'] },
  attacking: { any: ['I am going forward to the attack.', 'I am attacking now.', 'We go forward to the attack.'],
    terse: ['I attack.', 'I am attacking.', 'Going forward to the attack.'],
    formal: ['I have to report that I am going forward to the attack.', 'I beg to report that my attack begins.', 'My troops are going forward to the attack.'],
    courtly: ['I have the honour to go forward to the attack.', 'Allow me to report that I am attacking.', 'I am going forward to the attack as you would wish.'],
    warm: ['Forward! We are going to the attack.', 'My boys are going in. We attack.', 'We are going at them now.'],
    fiery: ['Forward! I attack!', 'We go straight at them. I attack!', 'No more waiting. I attack!'],
    proud: ['I am leading my troops to the attack.', 'You will see my colours go forward. I attack.', 'I attack, and I go with them.'],
    cautious: ['I have considered it, and I am going forward to the attack.', 'I am now going forward to the attack.', 'My troops go forward to the attack.'],
    dry: ['I am going forward to attack.', 'I am about to trouble the enemy: I attack.', 'We are going forward to the attack.'] },
  up: { any: ['My men are up. I am going forward.', 'All my men are up, and I go forward.', 'I have my men together and go forward.'], terse: ['My men are up. I advance.', 'All up. Going forward.', 'We are up. I go forward.'], fiery: ['My men are up. Forward!', 'Everybody is up. I go forward!', 'All up at last. I go forward!'] },
  weak: { any: ['The enemy before me is weak. I am attacking him.', 'They are weak before me, and I attack.', 'I find the enemy weak here and am attacking.'],
    terse: ['Enemy weak here. I attack.', 'They are weak before me. Attacking.', 'The enemy before me is weak. I attack.'],
    fiery: ['They are weak here. I am at them!', 'The enemy before me is weak. In we go!', 'They are weak before me, and I attack at once!'],
    warm: ['There are few enough of them here. I am going for them.', 'They are weak before me. My boys are going in.', 'The enemy here is weak, and I am attacking him.'],
    formal: ['I find the enemy before me weak and am attacking him.', 'I beg to report the enemy weak in my front. I am attacking.', 'As the enemy before me is weak, I attack.'],
    cautious: ['The enemy before me is weak. I am attacking him.', 'I have found the enemy here weak and am attacking.', 'The enemy before me is weak. I have thought it right to attack.'] },
  across: { any: ['They march across my front and show me their side. I am falling on them.', 'The enemy offers me his flank on the march. I am falling on him.', 'They are passing before me, side on. I go for them.'] },
  guns: { any: ['Their guns stand alone before me. I am sending two battalions to take them.', 'I see their guns without cover. Two battalions are going to take them.', 'Nobody guards the guns before me. I am sending two battalions for them.'] },
  sentIn: { any: ['{all}.', 'To keep up the fight: {all}.', 'To report: {all}.'] },
  relieving: { any: ['I am relieving my first line.', 'My second line is taking over from the first.', 'I am changing my first line for fresh men.'] },
  toHelp: { any: ['I am going on to help {who}.', '{Who} {needs} me. I am going on to help.', 'I march to the help of {who}.'] },
  inPlace: { any: ['{Who} {is} giving way; I am taking {his} place.', 'I am taking the place of {who}, who {is} giving way.', '{Who} {is} giving way. I step into {his} place.'] },
  trouble: { any: ['{Who} {is} in trouble; I am going to {him}.', 'I am going to {who}, who {is} in trouble.', '{Who} {is} in trouble. I will not leave {him} so and am going to {him}.'] },
  noCover: { any: ['There is no cover behind this crest. I stand on it.', 'The crest hides nothing. I have to stand on top of it.', 'I found no cover behind this crest and stand on it.'] },
  ally: { any: ['{Who} {goes} forward {how} {at}.', '{Who} {is} going forward {how} {at}.', '{Who} {is} on {his} way, {how} {at}.'] },
  wontStand: { any: ['I do not stand by while you are fighting. I go forward.', 'You are fighting, and I am to stand still? No. I go forward.', 'I cannot obey this. You are fighting, so I go forward.'] },
  wontAttack: { any: ['They are stronger than I am here. I shall attack when you do, or when my other troops are up.', 'I cannot attack alone: they are stronger here. I shall do it with you, or when my other troops are up.', 'Not yet. They are stronger than I am; I attack when you do, or when the rest of my troops are up.'] },
  arrive: { any: ['The head of my column has come on the field {at}. I bring {n} men.', 'I am here {at} with the head of my column: {n} men in all.', 'My column is coming on the field {at}, {n} men.'],
    terse: ['Head of my column {at}. {N} men.', 'Arriving {at} with {n} men.', 'My column arrives {at}: {n} men.'],
    formal: ['I have to report the head of my column {at}. I bring {n} men.', 'I beg to report my arrival {at} with {n} men.', 'The head of my column has reached the field {at}. Strength: {n} men.'],
    courtly: ['I have the honour to report my arrival {at}. I bring you {n} men.', 'The head of my column has come on the field {at}, with {n} men at your service.', 'Allow me to report my column on the field {at}: {n} men.'],
    warm: ['Here I am! The head of my column is {at}, and I bring {n} men.', 'You have been waiting for me: I am coming on {at} with {n} men.', 'Here we come {at}, {n} of us, with our head on the field.'],
    fiery: ['I am here! {N} men, coming on {at}.', 'The head of my column is {at}. {N} men, and I am with them.', '{N} men, and the first of them are {at}!'],
    proud: ['You see my column come on the field {at}. I bring {n} men.', 'I am on the field {at} with {n} men.', 'I bring you {n} men. The head of my column is {at}.'],
    cautious: ['The head of my column has come up {at}. I have {n} men.', 'I have arrived {at}. I bring {n} men.', 'My column begins to arrive {at}; {n} men in all.'],
    dry: ['I have arrived {at} with {n} men.', 'The head of my column is {at}. {N} men to follow your wishes.', 'I am here {at}, at your service, with {n} men.'] },
  orders: { any: ['What are your orders?', 'Where do you want me?', 'I await your orders.'], terse: ['Orders?', 'Your orders?', 'What are my orders?'], formal: ['I ask for your orders.', 'I await your commands.', 'What do you command?'],
    courtly: ['What do you wish of me?', 'I am at your command.', 'May I have your orders?'], warm: ['Where do you want us?', 'Tell me where to go.', 'What shall we do for you?'], fiery: ['Where do I strike?', 'Where do you want me?', 'Give me my orders!'],
    proud: ['Show me my place.', 'Where is my place in the line?', 'I expect your orders.'], cautious: ['I shall do nothing until I have your orders.', 'May I ask for your orders?', 'What are your wishes?'], dry: ['Where would you like us?', 'Your orders, if you please.', 'What are your orders?'] },
  stand: { any: ['I stand {at} as ordered.', 'As you ordered, I am {at}.', 'I have taken my place {at}.'],
    terse: ['I am {at}, as ordered.', 'In place {at}.', 'Standing {at} as ordered.'],
    formal: ['I have to report myself in place {at}, as ordered.', 'I beg to report that I stand {at} as ordered.', 'Your order is carried out. I stand {at}.'],
    courtly: ['I have the honour to stand {at}, as you ordered.', 'As you wished, I stand {at}.', 'Allow me to report myself {at} as ordered.'],
    warm: ['Here we are {at}, as you wanted.', 'We have come to {where}, as ordered, and stand there.', 'You will find us {at}, as ordered.'],
    fiery: ['I am {at} as ordered. What next?', 'I stand {at}, as ordered. And now?', 'We are {at}. Your order is done.'],
    cautious: ['I stand {at}, as you ordered.', 'I have gone where you ordered, and stand {at}.', 'As ordered, I have halted {at}.'] },
  done: { any: ['I have done what you ordered.', 'Your order is carried out.', 'It is done as you ordered.'], terse: ['Done as ordered.', 'Order carried out.', 'It is done.'], formal: ['I have to report your order carried out.', 'I beg to report that your order is carried out.', 'What you ordered has been done.'],
    courtly: ['I have the honour to report that your order is carried out.', 'What you wished is done.', 'Allow me to report your order carried out.'], warm: ['It is done, just as you wanted.', 'We have done what you ordered.', 'Your order is done, and gladly.'], fiery: ['Done! What next?', 'I have done what you ordered. Give me more.', 'Your order is done. We are ready for another.'],
    proud: ['You gave me an order. It is done.', 'I have done what you asked of me.', 'My troops have done what you ordered.'] },
  reached: { any: ['I have reached the place you gave me.', 'I am at the place you gave me.', 'We have come to the place you named.'], terse: ['In place.', 'I am where you ordered.', 'Place reached.'], formal: ['I have to report that I have reached the place you gave me.', 'I beg to report myself at the place you gave me.', 'The place you ordered is reached.'],
    courtly: ['I have the honour to report that I am at the place you gave me.', 'I am where you wished me to be.', 'Allow me to report myself in the place you gave me.'], warm: ['Here we are, at the place you gave me.', 'We have got there. I am in my place.', 'You will find us where you wanted us.'], fiery: ['I am in my place. What now?', 'I have reached the place you gave me. Use me!', 'We are there!'] },
  back: { any: ['My men are back where you ordered.', 'We have gone back to the place you ordered.', 'I have brought my men back, as ordered.'], terse: ['Back in place, as ordered.', 'My men are back.', 'We are back where you ordered.'], fiery: ['You wanted my men back, and they are back.', 'My men are back where you ordered, though I like it little.', 'We are back where you ordered. I would sooner go forward.'] },
  bank: { any: ['The bank is up. My men have cover as high as their belts.', 'We have dug. The bank covers my men to the belt.', 'The earth is thrown up, and my men have cover as high as their belts.'] },
  walls: { any: ['{Place} is ready: doors barred, holes in the walls.', 'The doors are barred and the walls have holes to fire through. {Place} is ready.', 'We have barred the doors and pierced the walls. {Place} is ready.'] },
  down: { any: ['{Place} is down.', 'The work is done: {place} is down.', 'Nobody will cross there now. {Place} is down.'] },
  ground: { any: ['The ground is ours.', 'We have the ground.', 'The ground is taken.'], terse: ['Ground taken.', 'The ground is ours.', 'We have it.'], formal: ['I have to report that the ground is ours.', 'I beg to report the ground in our hands.', 'The ground has been taken.'],
    courtly: ['I have the honour to report that the ground is ours.', 'The ground is yours.', 'Allow me to report the ground taken.'], warm: ['We have it! The ground is ours.', 'My boys have taken the ground.', 'The ground is ours, and well won.'], fiery: ['The ground is ours!', 'We have it! They are off the ground.', 'I told you we would: the ground is ours.'],
    proud: ['The ground is ours. I am standing on it.', 'I have taken the ground.', 'My colours stand on the ground you wanted.'], cautious: ['I can tell you that the ground is ours.', 'The ground is now in our hands.', 'I can report that the ground is ours.'], dry: ['The ground is ours.', 'The enemy has let us have the ground.', 'We have relieved the enemy of the ground.'] },
  ours: { any: ['{Place} is ours.', 'We have {place}.', '{Place} is in our hands.'], terse: ['{Place} is ours.', '{Place} taken.', 'I have {place}.'], formal: ['I have to report that {place} is ours.', 'I beg to report {place} in our hands.', '{Place} has been taken.'],
    courtly: ['I have the honour to report that {place} is ours.', '{Place} is yours.', 'Allow me to report that {place} is in our hands.'], warm: ['We have {place}!', 'My boys are in {place}. It is ours.', '{Place} is ours, and a fine thing it is.'], fiery: ['{Place} is ours!', 'We have {place}! They are out.', 'I have {place}, and I mean to keep it.'],
    proud: ['{Place} is mine, and therefore yours.', 'I have taken {place}.', 'My colours are on {place}.'], cautious: ['I can tell you that {place} is ours.', '{Place} is now in our hands.', 'I can report that {place} is ours.'], dry: ['{Place} is ours.', 'The enemy has let us have {place}.', 'We have relieved the enemy of {place}.'] },
  lost: { any: ['We have lost {place}.', '{Place} is lost.', 'The enemy has {place}.'], terse: ['{Place} is lost.', 'Lost: {place}.', 'The enemy has {place}.'], formal: ['I have to report the loss of {place}.', 'I regret to report that we have lost {place}.', 'The enemy has taken {place}.'],
    courtly: ['It is my painful duty to report the loss of {place}.', 'I must tell you, with regret, that {place} is lost.', 'To my sorrow we have lost {place}.'], warm: ['Bad news: we have lost {place}.', 'They have got {place}. I am sorry for it.', 'I am sorry. {Place} is lost.'], fiery: ['They have taken {place}! It burns me to write it.', 'We have lost {place}. That cannot stay so!', '{Place} is lost. I am furious.'],
    proud: ['I do not hide it: {place} is lost.', '{Place} is lost. I feel it.', 'We have lost {place}. I hide nothing from you.'], cautious: ['I am obliged to report that {place} is lost.', 'We could not keep {place}. It is lost.', '{Place} is lost. I have to tell you so.'], dry: ['I regret to say that we have lost {place}.', '{Place} is no longer ours.', 'The enemy has {place}, for the moment.'] },
  driven: { any: ['I have been driven from the place.', 'They have driven me from the place.', 'The place is lost. I have been driven out.'], terse: ['Driven out. The place is lost.', 'I have been driven from the place.', 'We are driven back. The enemy has the place.'], formal: ['I regret to report that I have been driven from the place.', 'I have to report that the enemy has driven me from the place.', 'The place is lost; I have been driven from it.'],
    courtly: ['It is my painful duty to report that I have been driven from the place.', 'I must confess that I have been driven from the place.', 'To my sorrow the enemy has driven me from the place.'], fiery: ['They have thrown me out of the place!', 'I have been driven out of the place. I am furious.', 'They have driven me from the place! I take it ill.'], warm: ['They have pushed us out. I have been driven from the place.', 'I am sorry: I have been driven from the place.', 'It hurts to write it: I have been driven from the place.'],
    dry: ['I regret to say that I have been driven from the place.', 'I have been driven from the place, and not gently.', 'The enemy has the place. I have been driven from it.'] },
  worse: { any: ['It has become worse.', 'Things are worse than when I last wrote.', 'It is worse now.'] },
  pressed: { any: ['I am hard pressed {at} and have lost about {n} men in a hundred. I need support.', 'About {n} in a hundred of my men are down, and they press me hard {at}. Send support.', 'They press me hard {at}. About {n} in a hundred are lost; I need support.'],
    terse: ['Hard pressed {at}. About {n} in a hundred lost. Send support.', 'I need support {at}. Hard pressed, about {n} in a hundred lost.', 'About {n} in a hundred lost, hard pressed {at}. I need support.'],
    formal: ['I have to report that I am hard pressed {at} and have lost about {n} men in a hundred. I ask for support.', 'I am hard pressed {at}; my loss is about {n} in a hundred. I request support.', 'My loss is about {n} in a hundred, and I am hard pressed {at}. I ask for support.'],
    courtly: ['I am hard pressed {at} and have lost about {n} men in a hundred. I beg you for support.', 'My troops do their duty {at}, but are hard pressed; about {n} in a hundred are lost. Be so good as to support me.', 'I must confess myself hard pressed {at}, with about {n} in a hundred lost. May I ask for support?'],
    warm: ['They are giving it to us hard {at}. About {n} in a hundred are gone. Send me support.', 'My poor fellows are hard pressed {at}; about {n} in a hundred are down. We need support.', 'It is hot {at} and we are hard pressed: about {n} in a hundred lost. Help us.'],
    fiery: ['They press me hard {at}! About {n} in a hundred gone. Send me men!', 'I am hard pressed {at}. About {n} in a hundred are down. Support me, and quickly!', 'Hard pressed {at}, about {n} in a hundred lost. Give me support and I can go on!'],
    proud: ['I do not ask lightly: I am hard pressed {at} and about {n} in a hundred are lost. I need support.', 'My troops {at} are hard pressed and have paid with about {n} in a hundred. Now they need support.', 'About {n} in a hundred of my men have fallen out, and I am hard pressed {at}. Support me.'],
    cautious: ['I must warn you: I am hard pressed {at} and have lost about {n} in a hundred. I need support.', 'I am hard pressed {at}, with about {n} in a hundred lost. I need support.', 'About {n} in a hundred are lost and I am hard pressed {at}. I should be glad of support.'],
    dry: ['It is warm work {at}. I am hard pressed, about {n} in a hundred are lost, and I need support.', 'I am hard pressed {at} and about {n} in a hundred the poorer. Support would be welcome.', 'About {n} in a hundred lost, and hard pressed {at}. I must ask for support.'] },
  fit: { any: ['I have {n} in a hundred of my men fit to fight and no reserve left.', 'Only {n} in a hundred of my men can still fight. My reserve is used up.', 'No reserve left, and {n} in a hundred fit to fight.'],
    terse: ['{N} in a hundred fit to fight. No reserve.', 'My reserve is gone. {N} in a hundred can still fight.', 'No reserve left. {N} in a hundred fit.'],
    formal: ['I have to report {n} in a hundred of my men fit to fight, and no reserve.', 'My reserve is used up; {n} in a hundred of my men are fit to fight.', 'Of my men {n} in a hundred are fit to fight. I have no reserve left.'],
    courtly: ['I must confess that {n} in a hundred of my men are fit to fight, and that I have no reserve left.', 'I have no reserve left, and {n} in a hundred of my men fit to fight.', 'Of a hundred of my men {n} can still fight. There is no reserve left.'],
    warm: ['My poor fellows are used up: {n} in a hundred can still fight, and there is no reserve left.', 'I have {n} in a hundred left who can fight, and nobody behind them.', 'No reserve any more, and {n} in a hundred fit to fight.'],
    fiery: ['My reserve is gone and {n} in a hundred can still fight!', '{N} in a hundred still fit to fight, and not a man in reserve!', 'I have {n} in a hundred who can fight. My reserve is spent!'],
    dry: ['I have {n} in a hundred fit to fight, and the reserve is a memory.', '{N} in a hundred are fit to fight. I have no reserve left.', 'My reserve is used up and {n} in a hundred can still fight.'] },
  half: { any: ['More than half of my men have given way. I cannot hold without help.', 'I have lost hold of more than half my men. Without help I cannot stand here.', 'More than half of my command has given way. I need help to hold.'],
    terse: ['More than half of my men have given way. Without help I cannot hold.', 'Over half my command has given way. Help, or I cannot hold.', 'More than half gone back. I need help to hold.'],
    fiery: ['More than half of my men have given way! I cannot hold without help!', 'Over half of them have given way. Help me, or this place is gone!', 'More than half have run from me! Help, or I cannot hold!'],
    formal: ['I regret to report that more than half of my men have given way. I cannot hold without help.', 'More than half of my command has given way. I ask for help; without it I cannot hold.', 'I have to report more than half of my men giving way. Without help I cannot hold.'],
    courtly: ['It is my painful duty to report that more than half of my men have given way. I cannot hold without help.', 'More than half of my men have given way. I beg for help, without which I cannot hold.', 'I must confess that more than half of my men have given way. Without help I cannot hold.'] },
  few: { any: ['My men have few cartridges left. They must be relieved.', 'Few cartridges left. My men must be relieved.', 'We have nearly fired ourselves out: few cartridges left. Relieve us.'], terse: ['Few cartridges. Relieve us.', 'Few cartridges left. We must be relieved.', 'Short of cartridges. My men must be relieved.'],
    formal: ['I have to report few cartridges left. I ask that my men be relieved.', 'My men have few cartridges left and must be relieved.', 'Cartridges are few. I request that my men be relieved.'], fiery: ['Few cartridges left! Soon we have only the bayonet. Relieve my men!', 'My pouches are nearly empty. Relieve us!', 'Few cartridges left. Relieve us, and quickly!'],
    warm: ['My boys have few cartridges left. They must be relieved.', 'We have few cartridges left between us. Please relieve us.', 'The pouches are nearly empty. My men must be relieved.'], dry: ['We are down to a few cartridges and should be relieved.', 'Few cartridges left. One cannot fight on good will; relieve us.', 'My men have few cartridges left and must be relieved.'] },
  most: { any: ['Most of my battalions have few cartridges left.', 'In most of my battalions the cartridges are running out.', 'Few cartridges left in most of my battalions.'] },
  soundGo: { any: ['I hear heavy firing {at}. I have no orders and march to it.', 'Heavy firing {at}. Without orders, I march to it.', 'There is heavy firing {at}. Nobody has sent me orders, so I am marching there.'],
    terse: ['Heavy firing {at}. No orders. I march to it.', 'I march to the heavy firing {at}. I had no orders.', 'No orders. Heavy firing {at}. Marching there.'],
    fiery: ['Heavy firing {at}! I have no orders, so I march to it!', 'I hear heavy firing {at}, and I will not sit here. Without orders, I march to it.', 'No orders, but heavy firing {at}. That is order enough: I march!'],
    warm: ['There is heavy firing {at}, and I have no orders. I am going where my friends are fighting.', 'I hear heavy firing {at}. No orders have come, so off we go to it.', 'Heavy firing {at}. I have no orders and will not be missing there: I march.'] },
  soundAsk: { any: ['I hear heavy firing {at}. I have no orders. Shall I go there?', 'Heavy firing {at}, and I have no orders. Do you want me there?', 'I have no orders and hear heavy firing {at}. Shall I march to it?'],
    terse: ['Heavy firing {at}. I have no orders. Shall I go?', 'No orders. Heavy firing {at}. Do I march there?', 'Heavy firing {at}. Shall I go? I have no orders.'],
    formal: ['I hear heavy firing {at} and have no orders. I ask whether I am to go there.', 'There is heavy firing {at}. Being without orders, I ask: am I to march there?', 'I am without orders and hear heavy firing {at}. Do you command me to go there?'],
    courtly: ['I hear heavy firing {at} and am without orders. Do you wish me to go there?', 'There is heavy firing {at}. I have no orders; may I march to it?', 'Allow me to ask, as I have no orders: there is heavy firing {at}. Shall I go there?'],
    warm: ['There is heavy firing {at}, and here we sit without orders. Shall we go there?', 'I hear heavy firing {at}. No orders yet; will you let me go there?', 'Heavy firing {at}! I have no orders. Shall I go and help?'],
    fiery: ['Heavy firing {at}, and I have no orders! May I go there?', 'I hear heavy firing {at}. I have no orders. Say the word: shall I go?', 'No orders, and heavy firing {at}! Shall I march to it?'],
    proud: ['I hear heavy firing {at} and have no orders. Is my place not there?', 'There is heavy firing {at}. I have no orders. Shall I go there?', 'Without orders, I listen to heavy firing {at}. Do you want me there?'],
    cautious: ['I hear heavy firing {at}, but I have no orders and will not leave without them. Shall I go there?', 'There is heavy firing {at}. I have no orders. Would you have me go there?', 'I have no orders. There is heavy firing {at}; should I go there?'],
    dry: ['There is heavy firing {at}. I have no orders. Am I wanted there?', 'Somebody is busy {at}: heavy firing. I have no orders. Shall I go there?', 'Heavy firing {at}, and I have no orders. Shall I go there?'] },
  gives: { any: ['The enemy before me gives way.', 'They are giving way before me.', 'The enemy in front of me is going back.'], terse: ['Enemy before me gives way.', 'They give way.', 'The enemy before me is going back.'], formal: ['I have to report that the enemy before me gives way.', 'I beg to report the enemy before me giving way.', 'The enemy in my front gives way.'],
    courtly: ['I have the honour to report that the enemy before me gives way.', 'Allow me to report that the enemy before me gives way.', 'The enemy before me gives way.'], warm: ['They are giving way before me! Good.', 'The enemy before me has had enough: he gives way.', 'See how they give way before me.'], fiery: ['They give way before me!', 'The enemy before me gives way! Forward!', 'I have shaken them: they give way before me!'],
    proud: ['The enemy gives way before my troops.', 'They could not stand before me. They give way.', 'The enemy before me yields.'], cautious: ['I see the enemy before me give way.', 'The enemy before me is giving way.', 'I can report that the enemy before me gives way.'], dry: ['The enemy before me is giving way.', 'The enemy before me has begun to leave.', 'The enemy before me gives way, and with good reason.'] },
  armyRuns: { any: ['Their whole army is going back in disorder. Shall we go after them?', 'The whole enemy army is falling back in disorder. Do we go after them?', 'Disorder in their whole army: it is going back. Shall we follow?'], fiery: ['Their whole army is going back in disorder! Shall we go after them?', 'They are going back in disorder, the whole army! Do we go after them?', 'Disorder everywhere: their whole army is going back! May we go after them?'],
    formal: ['I have to report that their whole army is going back in disorder. Are we to go after them?', 'The whole enemy army is going back in disorder. I ask whether we are to follow.', 'Their whole army goes back in disorder. Do you order the pursuit?'], cautious: ['Their whole army is going back in disorder. Should we go after them?', 'Their whole army is going back in disorder. Do you think it wise to follow?', 'I can report their whole army going back in disorder. Shall we go after them?'] },
  armyGoes: { any: ['Their whole army is marching off. Shall we go after them?', 'The whole enemy army is leaving the field. Do we follow?', 'They are marching off, the whole army. Shall we go after them?'], fiery: ['Their whole army is marching off! Shall we go after them?', 'They are off, the whole army! Do we go after them?', 'Their whole army marches away. May we go after them?'],
    formal: ['I have to report that their whole army is marching off. Are we to go after them?', 'The whole enemy army is marching off. I ask whether we are to follow.', 'Their whole army marches off. Do you order the pursuit?'] },
  broke: { any: ['My command is broken. I can do no more today.', 'I have no command left that can fight. It is broken, and can do no more today.', 'We are broken and can do no more today.'], terse: ['My command is broken. It can do no more today.', 'We are broken. No more today.', 'Broken. I can do no more today.'],
    formal: ['I regret to report that my command is broken. It can do no more today.', 'It is my duty to report my command broken. I can do no more today.', 'My command is broken and can do no more today.'], courtly: ['It is my painful duty to report my command broken. I can do no more today.', 'I must confess that my command is broken and can do no more today.', 'To my sorrow my command is broken. I can do no more today.'],
    warm: ['My poor fellows are broken. We can do no more today.', 'It is over with us: my command is broken. I can do no more today.', 'They gave what they had. My command is broken and can do no more today.'], fiery: ['My command is broken! I can do no more today.', 'They have broken my command, and I can do no more today.', 'Broken! I can do no more today.'],
    proud: ['My command is broken, but not ashamed. I can do no more today.', 'My troops have spent themselves. The command is broken; I can do no more today.', 'I have nothing left to lead. My command is broken; I can do no more today.'] },
  unitBroke: { any: ['{Who} {has} broken and {is} going back.', 'I could not keep {who} together: broken, and going back.', 'Broken and going back: {who}.', '{Who} {is} broken. I see them going back.', 'I have to tell you that {who} {has} broken and {is} going back.'], terse: ['{Who} broken, going back.', 'Broken and going back: {who}.', '{Who} {has} broken and {is} going back.'] },
  unitStands: { any: ['{Who} {stands} again.', '{Who} {has} been brought to a stand again.', 'Once more in hand: {who}.', 'I have {who} in hand again.', '{Who} {has} rallied and {stands} again.'], terse: ['{Who} {stands} again.', 'Rallied: {who}.', 'In hand again: {who}.'] },
  unitOrder: { any: ['{Who} is in order again, {n} men.', '{Who} is formed again, {n} strong.', 'I have {who} in order again: {n} men.'] },
  unitWavers: { any: ['{Who} {wavers}.', 'I do not trust the look of {who}: {it} {wavers}.', 'Wavering: {who}.'] },
  unitShort: { any: ['{Who} {is} short of cartridges.', 'Short of cartridges: {who}.', 'Few cartridges left with {who}.'] },
  hitHeir: { any: ['{Who} has been {fate}. {Heir} takes over.', '{Heir} takes over: {who} has been {fate}.', 'Sad news. {Who} has been {fate}; {heir} takes over.'] },
  hit: { any: ['{Who} is hit.', 'A shot has found {who}: hit.', '{Who} has been hit.'] },
  willNot: { any: ['The army will not stand much longer. {Why}. If it is to be saved, it must break off now.', 'The army is near its end. {Why}. To save it, we must break off now.', '{Why}, and the army will not stand much longer. Only breaking off now can save it.'] },
  offGround: { any: ['Most of the army is off the ground it held, and the enemy is not following. If we do not go back, the field is his.', 'The field will be his if we do not go back: most of the army is off its ground, and he is not following.', 'Most of our army has left the ground it held. The enemy does not follow; unless we go back, the field is his.'] },
};
const CROWD = ['Prisoners of {unit} say they belong to {boss}; {n} units of that body are here.', 'We have prisoners of {unit}. They belong to {boss}, they say, and {n} units of that body are here.'];      // the troops of no named leader
const NONE_LOST = { pressed: ['I am hard pressed {at}. I have lost hardly a man yet, but I need support.', 'They press me hard {at}. Hardly a man is lost so far, but I need support.'] };      // "about 0 in a hundred"
// Ways of one nation, added to those of his temper.
const NATION = {
  ru: { ours: ['{Place} is ours, thank God.'], ground: ['Thank God, the ground is ours.'], gives: ['God be thanked, the enemy before me gives way.'] },
  tr: { ours: ['God has given us {place}. It is ours.'], ground: ['By God\'s favour the ground is ours.'], gives: ['God be praised, the enemy before me gives way.'] },
  at: { done: ['Your order has been carried out to the letter.'], ours: ['{Place} is occupied and ours.'] },
  pr: { done: ['Order carried out.'], ours: ['{Place} has been stormed and is ours.'] },
  uk: { ours: ['{Place} is carried. It is ours.'], ground: ['We have carried the ground.'], lost: ['I am sorry to say that {place} is lost.'] },
  fr: { ours: ['{Place} is carried.'], ground: ['The position is carried.'], orders: ['I wait for a word from you.'] },
  es: { ours: ['{Place} is ours, by the grace of God.'], gives: ['They yield! The enemy before me gives way.'] },
};
// Ways of one man only. They follow what the sources of people.js say of his manner; the words are ours.
const OWN = {
  davout: { pressed: ['They press me hard {at}. About {n} in a hundred are lost. I need support, and soon.'], see: ['To be exact. {At}: {what}{move}.'], orders: ['Tell me the place, and I hold it.'], ours: ['{Place} is ours and will be put in order.'], action: ['Engaged {at}. My divisions know their work.'] },
  ney: { attacking: ['I am in front. We attack!', 'I go in with the first of my men. We attack.'], pressed: ['Hard pressed {at}, about {n} in a hundred down. Send me infantry!'], action: ['I am in the thick of it {at}.'], orders: ['Point me at them.'] },
  lannes: { attacking: ['My grenadiers are going in. I attack.'], pressed: ['They want to swallow me {at}. Hard pressed, about {n} in a hundred gone; support me.'], see: ['{What} {at}{move}. Good.'], weak: ['They are weak here. Why wait? I attack.'] },
  murat: { attacking: ['Sabres out! I attack.', 'I am at the head. We charge.'], gives: ['They give way before my horse!'], armyRuns: ['Their whole army is going back in disorder! Let me loose: shall we go after them?'], orders: ['My squadrons are waiting. Where?'], see: ['From the saddle I see {what,} {at}{move}.'] },
  soult: { attacking: ['All is arranged as written. I attack.'], done: ['Done, exactly as you laid it down.'], see: ['For your plan: {what} {at}{move}.'], stand: ['My columns stand {at}, as ordered, and in the order you gave.'] },
  massena: { lost: ['They have {place}. It is lost, for the moment.'], pressed: ['They press me hard {at} and about {n} in a hundred are lost. I am still here. Send support.'], action: ['The guns are talking {at} and my head is clear. I am in action.'] },
  bernadotte: { orders: ['I am ready, and my troops are superb. What are your orders?'], ours: ['My brave men have given you {place}. It is ours.'], pressed: ['I must protest that I stand alone. Hard pressed {at}, about {n} in a hundred lost: I need support.'] },
  augereau: { attacking: ['My old fellows are going in. We attack.'], pressed: ['I am hard pressed {at}! About {n} in a hundred lost. Support!'] },
  oudinot: { pressed: ['My grenadiers are hard pressed {at}; about {n} in a hundred are down, and for once not I. Send support.'], attacking: ['My grenadiers are going in. We attack.'] },
  lasalle: { attacking: ['My hussars are bored. We attack.', 'Pipes out! We attack.'], gives: ['They give way before me. We shall be there first.'], action: ['We are dancing {at}: in action.'] },
  vandamme: { attacking: ['Enough talk. I attack.'], lost: ['{Place} is lost, and somebody will hear from me about it.'] },
  friant: { attacking: ['My regiments are going in. I attack.'], done: ['Done as ordered. I expected no less of my men.'] },
  'saint-hilaire': { attacking: ['The bayonet will settle it. I attack.'] },
  desaix: { arrive: ['You shall not have waited in vain. The head of my column is {at}; I bring {n} men.'], orders: ['I am at your side. What are your orders?'] },
  eugene: { ours: ['{Place} is ours. The troops have done finely.'], orders: ['I am ready to do my duty. What are your orders?'] },
  marmont: { see: ['I have them in my glass: {what} {at}{move}.'], attacking: ['The moment is right. I attack.'] },
  macdonald: { pressed: ['I shall be frank. I am hard pressed {at}, about {n} in a hundred are lost, and I need support.'], orders: ['Tell me plainly what you want of me.'] },
  drouot: { done: ['Your order is carried out. I take no credit for it.'] },
  bagration: { pressed: ['We stand with the bayonet {at}. Hard pressed, about {n} in a hundred gone; I need support.'], lost: ['{Place} is lost. It burns me.'], attacking: ['Forward with the bayonet! I attack.'], see: ['{What} {at}{move}. Let them come.'], orders: ['My men are waiting. Where is the enemy?'] },
  barclay: { pressed: ['I report the facts: hard pressed {at}, about {n} in a hundred lost. I need support.'], lost: ['{Place} is lost. I state it without excuse.'], see: ['To be exact: {what} {at}{move}.'] },
  miloradovich: { attacking: ['A fine day for it! I attack.'], action: ['They are firing at me {at}. I am flattered. We are in action.'] },
  platov: { see: ['My Cossacks have seen it. {At}: {what}{move}.'], orders: ['The Don is in the saddle. Where to?'], gives: ['They give way before me. My lads see it too.'] },
  raevsky: { pressed: ['My place {at} is hard pressed and I have lost about {n} in a hundred. I am still in it. Send support.'] },
  dokhturov: { pressed: ['I stand {at}, hard pressed, with about {n} in a hundred lost. I am not a man to cry out early. Send support.'], stand: ['I am {at}, as ordered, and here I stay.'] },
  langeron: { see: ['You will forgive my frankness: {what} {at}{move}.'], orders: ['I should be glad to understand your orders. What are they?'] },
  constantine: { attacking: ['The Guard goes forward! We attack.'], arrive: ['The Guard is here! Its head is {at}, {n} men.'] },
  bluecher: { attacking: ['Enough talking. I attack.', 'I have waited long enough. We attack, and I ride in front.'], action: ['I am at them {at}, and it does my old heart good.'], arrive: ['Here I am {at}, with {n} men. Show me the enemy.'], wontStand: ['Hold? While you are fighting? Not I. I go forward.'], gives: ['They give way before me! After them, I say.'], pressed: ['They are giving me trouble {at}. I am hard pressed, about {n} in a hundred are gone; send me support.'], orders: ['Where do I hit them?'] },
  yorck: { attacking: ['I do not like it, but I attack.'], orders: ['I ask for a clear order.'], ours: ['{Place} is ours, whatever they say at headquarters.'] },
  buelow: { arrive: ['You may count on my corps. Its head is {at}; I bring {n} men.'] },
  'hiller-johann': { orders: ['I am ready, and have been for some time. What are your orders?'] },
  liechtenstein: { attacking: ['The horse goes in, and I with it. We attack.'] },
  melas: { orders: ['An old soldier awaits your orders.'] },
  kray: { lost: ['{Place} is lost. I am not done with it.'], attacking: ['I am going in again. We attack.'] },
  picton: { attacking: ['We are going in, and they may look out. I attack.'], pressed: ['They are hard at us {at} and have had about {n} in a hundred. Send me support, and no fine words.'], ours: ['We have {place}, and we did not ask for it politely.'] },
  pakenham: { attacking: ['We shall go at them at once. I attack.'], orders: ['Say the word and we go. What are your orders?'] },
  hill: { stand: ['We are {at}, as ordered. Pray do not trouble about us.'], pressed: ['I am sorry to trouble you. We are hard pressed {at}, about {n} in a hundred lost, and need support.'] },
  uxbridge: { attacking: ['The cavalry is going in, and I lead it. We attack.'] },
  ponsonby: { attacking: ['The heavy horse is going in. We attack.'] },
  'le-marchant': { attacking: ['The heavy horse is going in. We attack.'] },
  baring: { few: ['I must press the point: few cartridges left. My men must be relieved.'] },
  macdonell: { stand: ['We are {at}, as ordered. It is a good place to be stubborn in.'] },
  poniatowski: { orders: ['The Poles are ready. What are your orders?'], ours: ['The Poles have {place}. It is ours.'] },
  dombrowski: { orders: ['My Poles are ready. What are your orders?'] },
  dupont: { pressed: ['It is hot work {at}. I am hard pressed, about {n} in a hundred lost; I need support.'] },
  coupigny: { orders: ['My division is ready. What does the General wish?'] },
  venegas: { stand: ['I stand {at} as ordered, and shall not stir from it.'] },
};

// ---------- 3 how he is addressed ----------
const SIR = {                                               // the man at the head of each side; a second word only where the first would be stiff
  austerlitz: ['Sire', 'Your Excellency'], salamanca: ['my Lord', 'Marshal'], borodino: ['Sire', 'Your Serene Highness'], 'kagul-1770': ['Your Excellency', 'my lord Vizier'],
  'rymnik-1789': ['Your Excellency', 'my lord Vizier'], 'pyramids-1798': ['General', 'Murad Bey'], 'trebbia-1799': ['Your Excellency', 'General'], 'novi-1799': ['Your Excellency', 'General'],
  'marengo-1800': ['Your Excellency', 'Citizen Consul'], 'jena-1806': ['Sire', 'Your Serene Highness'], 'auerstedt-1806': ['Marshal', 'Your Serene Highness'], 'eylau-1807': ['Sire', 'Your Excellency'],
  'friedland-1807': ['Sire', 'Your Excellency'], 'bailen-1808': ['my General', 'General'], 'aspern-1809': ['Your Imperial Highness', 'Sire'], 'wagram-1809': ['Your Imperial Highness', 'Sire'],
  'katzbach-1813': ['Your Excellency', 'Marshal'], 'waterloo-1815': ['Your Grace', 'Sire'],
};
const OFTEN = { terse: 0.1, plain: 0.2, formal: 0.5, courtly: 0.6, warm: 0.35, fiery: 0.2, proud: 0.3, cautious: 0.4, dry: 0.25, staff: 0.1 };
const SOFT = /^(I|My|The|We|They|Their|There|Before|Few|Most|More|Nobody|Your|Nothing|Heavy|Hard|About|Troops|All|No|So|As|It|In|Here|What|Where|Only|Of) /;      // a word that may lose its capital behind "Sire,"

// ---------- 4 putting it together ----------
const mix = (id, salt) => { let h = 2166136261; for (const c of `${id}/${salt}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; };
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
// one or many: "4th Dragoons stand", "4th Dragoons, 1st wing stands", "the wells by Caiata are ours"
const plural = name => /(?:[^s]s|'s)$/.test(name) && !/corps$/i.test(name), noun = name => name.split(/ (?:of|du|des?|by|from|in|at|on|near|behind|above|below|between|towards|before|formed|No) /)[0].replace(/ \d+$/, '');
const many = (who, verb) => { if (/^(have|stand|waver|are)$/.test(verb || '')) return true; const parts = who.split(', '), last = parts[parts.length - 1]; return (parts.length < 2 || !/\b(battalion|wing|battery|part|company|half|squadron|brigade|regiment|division|bn)$/i.test(last)) && plural(noun(parts[0].replace(/^.*: /, ''))); };
const places = p => /^the /i.test(p) && plural(noun(p));
const fill = (way, f) => way.replace(/\{([Ww]hat)\} \{at\}/, '{$1,} {at}').replace(/\{([^}]+)\}/g, (all, key) => {
  const big = /^[A-Z]/.test(key), k = key.toLowerCase(), v = k === 'what,' ? /, /.test(f.what) && /mass/.test(f.what) ? `${f.what},` : f.what : k === 'where' ? f.at.replace(/^(at|near|on) /, '') : f[k] ?? ''; return big ? cap(v) : v; });
const wayIn = (k, f) => k !== '{where}' || /^(at|near) /.test(f.at);
const state = (f, voice, h) => {                             // the return of a command: figures first, whatever his temper
  const short = voice === 'terse' || voice === 'dry' || h % 3 === 0, road = f.road ? short ? `; ${f.road} still on the road` : `, and ${f.road} still on the road` : '', guns = f.guns ? `${short ? ',' : ', and'} ${f.guns}` : '';
  const shots = { 'Cartridges are plenty': 'cartridges plenty', 'About half the cartridges are left': 'about half the cartridges left', 'Cartridges are few': 'cartridges few' }[f.shots], legs = f.legs && (short ? `men ${f.legs}` : `my men are ${f.legs}`);
  const head = short ? `About ${f.men} men of ${f.of}${guns}${road}` : h % 3 === 1 ? `I have about ${f.men} men of ${f.of}${guns}${road}` : `With me: about ${f.men} men of ${f.of}${guns}${road}`, body = [shots, legs].filter(Boolean).join(', ');
  return `${head}.${body ? ` ${cap(body)}.` : ''}${f.took ? ` ${short ? 'Taken:' : 'We have taken'} ${f.took}.` : ''}`;
};
const memory = new Map();                                    // what was said last, so that the same turn of phrase does not come twice running
const comma = s => s.replace(/\d{4,}/g, d => d.replace(/\B(?=(\d{3})+$)/g, ','));
// "General Cooke, the Guards" is a name for a list; in a letter he is General Cooke, unless two men share the name
const heads = new Map(), short = (s, key) => {
  if (!key || !globalThis.PEOPLE) return s; let h = heads.get(key);
  if (!h) { const all = PEOPLE.list.filter(p => !p.body).flatMap(p => p.posts).filter(q => q.battle === key).map(q => q.name), head = n => n.split(', ')[0]; heads.set(key, h = all.filter(n => n.includes(', ') && all.filter(m => head(m) === head(n)).length === 1).sort((a, b) => b.length - a.length).map(n => [n, head(n)])); }
  for (const [n, head] of h) if (s.includes(n)) s = s.split(n).join(head); return s; };
const troops = new Map(), bodies = key => {                  // names of bodies of troops that the game lists without a leader: no "he" for them
  if (!key || !globalThis.PEOPLE) return NONE; let s = troops.get(key); if (!s) troops.set(key, s = new Set(PEOPLE.list.filter(p => p.body).flatMap(p => p.posts).filter(q => q.battle === key).map(q => q.name))); return s; }, NONE = new Set();
const clause = (c, who, id, n, used) => {
  const f = { ...c.facts }; for (const k of ['who', 'boss', 'all', 'heir']) if (f[k]) f[k] = short(f[k], who.battle); if (f.heir) f.heir = f.heir.replace(/^The /, 'the '); if (f.n) f.n = comma(f.n.replace(/^About/, 'about')); if (f.m) f.m = comma(f.m); if (f.all) f.all = f.all.replace(/^(I have sent in [^,]+), ([^,]+)'s men are spent$/, '$1; the men of $2 are spent');
  const set = SAY[c.id], voice = who.voice;
  if (c.id === 'see' && f.what) { f.what = f.what.replace(/,$/, ''); f.move = f.move || ''; }
  if (f.who) { const group = bodies(who.battle).has(c.facts.who), p = many(f.who, f.verb) && (c.id.startsWith('unit') || group); Object.assign(f, { has: p ? 'have' : 'has', is: p ? 'are' : 'is', stands: p ? 'stand' : 'stands', wavers: p ? 'waver' : 'wavers', needs: p ? 'need' : 'needs', it: p ? 'they' : 'it', his: group ? 'their' : 'his', him: group ? 'them' : 'him', goes: p ? 'go' : 'goes' }); if (group) { f.who = f.who.replace(/^The /, 'the '); if (f.fate) f.who = `the commander of ${f.who}${/, /.test(f.who) ? ',' : ''}`; } }
  const crowd = f.boss && bodies(who.battle).has(c.facts.boss); if (crowd) f.boss = f.boss.replace(/^The /, 'the '); const spread = f.place && places(f.place);
  if (c.id === 'state') return state(f, voice, mix(id, n));
  if (f.rest && c.id === 'looked') { const inner = parse(f.rest.replace(/^(I could not get there\.) ?/, '')), cut = /^I could not get there\./.test(f.rest); f.rest = f.rest === 'no enemy there.' ? 'No enemy there.' : f.rest === 'I could not get there. no enemy there.' ? 'I could not get there. No enemy there.' : inner ? `${cut ? 'I could not get there. ' : ''}${inner.map((q, i) => clause(q, { ...who, voice: 'plain' }, id, n + 9 + i, used)).join(' ')}` : f.rest; }
  const own = who.key && OWN[who.key] && OWN[who.key][c.id] || [], land = NATION[who.nation] && NATION[who.nation][c.id] || [];
  const base = crowd ? CROWD : f.n === '0' && NONE_LOST[c.id] || null, pool = (base || own.concat(own.length ? own : [], set[voice] || set.any, land)).filter(w => (!/\{where\}/.test(w) || wayIn('{where}', f)) && !(spread && /\bit\b|\bmine\b/i.test(w)));
  const last = used.get(c.id) || []; let free = pool.filter(w => !last.includes(w)); if (!free.length) free = pool.filter(w => w !== last[0]); if (!free.length) free = pool;
  const way = free[mix(id, `${c.id}${n}`) % free.length]; used.set(c.id, [way, last[0]]);
  let text = fill(way, f).replace(/([^.])\.\.$/, '$1.'); if (spread) for (const [one, two] of [['is', 'are'], ['has', 'have']]) { const i = text.toLowerCase().indexOf(`${f.place.toLowerCase()} ${one} `); if (i >= 0) { const e = i + f.place.length + 1; text = text.slice(0, e) + two + text.slice(e + one.length); } }
  return text;
};
const address = (text, sir, h) => {
  if (!sir) return text; const end = text[text.length - 1];
  if (h % 2 && SOFT.test(text)) return `${cap(sir)}, ${/^I /.test(text) ? text : text[0].toLowerCase() + text.slice(1)}`;
  return /^[.?]$/.test(end) && text.length < 130 && !/"/.test(text) ? `${text.slice(0, -1)}, ${sir}${end}` : text;
};

const keyOf = b => typeof b === 'string' ? b : b && (b.key || b.data && b.data.key) || (b && b.data && globalThis.PEOPLE && PEOPLE.battleOf ? PEOPLE.battleOf(b.data.name, b.data.year) : null);
// who holds the pen? A colonel's news comes from his general; the word of a general's wound, and an officer's ride, from the staff
const writer = (report, o) => {
  const live = o.battle && typeof o.battle === 'object' ? o.battle : null, key = keyOf(o.battle), P = globalThis.PEOPLE; let id = o.commander && o.commander.id || o.commander || report.from, c = o.commander && o.commander.id ? o.commander : live && live.commanders && live.commanders.get(id);
  if (!c && live && live.byId && live.byId.get(id)) { id = live.byId.get(id).commander; c = live.commanders.get(id); }
  const side = report.side ?? (c ? c.side : 0), man = P && key ? P.find(key, id) : null, chief = live ? live.sides[side].chief === id : !!(man && man.posts && man.posts.some(p => p.battle === key && p.rank === 'army'));
  const nation = man && man.nation || live && live.sides[side].nation || null, staff = { key: null, voice: 'plain', nation, sir: null, battle: key };
  const sir = key && SIR[key] ? SIR[key][typeof side === 'number' ? side : side === 'B' ? 1 : 0] : null;
  if (chief) return { ...staff, chief: true }; if (!man || report.kind === 'commander-hit') return { ...staff, sir };
  if (c && c.acting && c.acting !== c.name) { const heir = P.named && P.named(key, c.acting); return heir ? { key: heir.key, voice: heir.voice, nation: heir.nation, sir, rank: c.rank, battle: key } : { ...staff, sir }; }
  return { key: man.key, voice: man.voice || 'plain', nation, sir, rank: c && c.rank || man.rank, battle: key };
};
const letter = (report, o, used, bare) => {
  const plain = String(report && report.text || ''); if (!report) return '';
  if (report.kind === 'sheet') return sheet(report, o, used);
  const parts = parse(plain); if (!parts) return plain;
  const who = writer(report, o), id = report.id ?? plain, h = mix(id, 'sir'), key = `last ${report.from}`; let text = '';
  if (bare && used.has(`bare ${id} ${report.from}`)) return used.get(`bare ${id} ${report.from}`);                         // he has read it already: on the sheet it says the same
  for (let k = 0; k < 4; k++) { text = parts.map((c, i) => clause(c, who, id, i + k * 20, used)).join(' '); if (text !== used.get(key)) break; } used.set(key, text); used.set(`bare ${id} ${report.from}`, text);
  return bare || (h >>> 8) % 1000 / 1000 > (OFTEN[who.voice] ?? 0.2) * (who.rank === 'brigade' ? 1.3 : 1) ? text : address(text, who.sir, h);
};
// several letters on one sheet: each in the words of its man, if the letters are at hand
const sheet = (report, o, used) => {
  const live = o.battle && typeof o.battle === 'object' ? o.battle : null, list = o.reports || live && live.sides[report.side].reports; if (!list || !report.of) return report.text;
  const all = report.of.map(id => list.find(r => r.id === id)).filter(Boolean); if (all.length !== report.of.length) return report.text; let out = report.text;
  for (const r of all.slice(0, 4)) { const i = out.indexOf(r.text); if (i < 0) return report.text; out = out.slice(0, i) + letter(r, { ...o, commander: null }, used, true) + out.slice(i + r.text.length); }
  return out;
};

const LETTERS = {
  // the one call. o: battle = key ('jena-1806') or the running battle; commander = his id or object, by default report.from; reports = the list, for a sheet
  word(report, o = {}) {
    if (!report) return ''; const tag = `${keyOf(o.battle) || ''}/${report.side ?? ''}`; let m = memory.get(tag); if (!m) memory.set(tag, m = { used: new Map(), said: new Map() });
    const k = `${report.id}/${report.from}/${report.text}`; if (report.id !== undefined && m.said.has(k)) return m.said.get(k);
    let text; try { text = letter(report, o, m.used); } catch (e) { text = report.text; }
    if (report.id !== undefined) m.said.set(k, text); return text;
  },
  // all letters of a list at once; depends on nothing but the list, so it is the same on every device and after loading a saved battle
  all(reports, o = {}) { const used = new Map(), out = new Map(); for (const r of reports) { let t; try { t = letter(r, o, used); } catch (e) { t = r.text; } out.set(r.id, t); } return out; },
  plain: report => report ? report.text : '',
  forget() { memory.clear(); },                              // at the beginning of a new battle
  known: text => !!parse(text), parse, short, clauses: CLAUSES, say: SAY, own: OWN, nations: NATION, sir: SIR, voices: Object.keys(OFTEN).filter(v => v !== 'staff'),
};
globalThis.LETTERS = LETTERS; if (typeof module === 'object') module.exports = LETTERS;
})();
