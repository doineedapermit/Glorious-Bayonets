// Every number of the engine that somebody may want to tune. One line, one thing, with its source or the word "estimate".
// Sources: PLAN = docs/PLAN.md section 4; blind/NN, aware/NN = docs/research/blind or game-aware, file NN.
// Each owner edits only between his own marks. Units of measure are in the comment. Tests change values with WAR.tune().
(() => {
WAR.values = {
  // ===== core (architect) =====
  core: {
    dt: 5,                     // s, one step; estimate: a third of a volley, 50 m of gallop
    cell: 250,                 // m, cell of the neighbour grid; no effect on results
    lookEvery: 15,             // s between two looks around by one unit; estimate
    thinkEvery: 10,            // s between two decisions of one colonel; estimate
    deputyEvery: 60,           // s between two looks of a corps or division commander at his command; estimate
    generalEvery: 300,         // s between two reviews by a computer general; estimate, PLAN 3 uses turns of 5-10 min
    killedShare: 0.22,         // killed among killed and wounded, 10 : 35; blind/14 2c
    unitGone: 0.1,             // a unit below this share of its start no longer counts as a unit; estimate
    unitLeast: 30,             // men, same purpose; estimate
    pursuit: 3600,             // s the battle goes on after an army has broken, for prisoners; estimate
    bothSpent: 120,            // s; two armies that give way within this time have both lost; estimate
    yieldBack: 1500,           // m behind the best ground he held: out of cannon shot of it, blind/10; estimate
    yieldAside: 3500,          // m to the side of where he came in: more than a turning march; estimate
    yieldNear: 1000,           // m, an enemy so near is still being fought; estimate
    yieldShare: 0.7,           // share of an army that must be off its ground; estimate
    yieldLead: 0.3,            // more than the same share of the enemy, or both have parted; estimate
    yieldFor: 1800,            // s before it counts; estimate
    yieldWait: 7200,           // s, who is to come so soon is waited for; same as morale.expect
    duskOff: 0.5,              // at the end of the day: the share off the field of him who has lost it; estimate
    duskOn: 0.3,               // and of him who keeps it; estimate
    nightWill: 0.3,            // will at which the staff calls for breaking off (army.lost): such an army is gone in the morning; estimate
    nightLead: 0.3,            // and the other must have so much more, or nobody can say who goes; estimate
    twilight: 2100,            // s of useful light before sunrise and after sunset; blind/15 2
    eventsKept: 900,           // s an event stays in the list; gb-field CONTRACT 3
    fallenPatch: 30,           // m a unit may shift before a new patch of fallen begins; estimate
  },
  space: {
    fileFoot: 0.56,            // m of front per man on foot; blind/09 2.5
    fileHorse: 1.0,            // m of front per horseman; blind/11 2 (200 in two ranks just under 100 m)
    rankFoot: 0.75,            // m from rank to rank; estimate after blind/03 2 (0.32 m chest to back)
    rankHorse: 3,              // m from rank to rank; blind/11 2 (depth 6 m in two ranks)
    gun: 11,                   // m of front per gun in battery; blind/10 1 (7-15 m)
    batteryDepth: 55,          // m; blind/10 1 (53-60 m)
    interval: 16,              // m between battalions in line; blind/03 2 (15.6 m in 1791)
    between: 250,              // m between first and second line; estimate
    columnFiles: 72,           // men in front of a column of divisions; blind/09 2.5
    squadronGap: 12,           // m between squadrons; blind/11 2
    marchFiles: 4,             // men abreast on a road; estimate after blind/13 2 (column of fours)
    gunRoad: 20,               // m of road per gun with its wagons; estimate
  },
  // Light guns that marched with the battalions, where a battle gives their number (units.battalionGuns)
  battalionGuns: {
    crew: 8,                   // men of the battalion at each piece; estimate
    most: 8,                   // battalions whose pieces are kept as one body; estimate, to spare units
    rounds: 120,               // rounds a piece; estimate
    before: 45,                // m in front of the foot, 60 paces; docs/research/battles/kagul-1770.md (a marching order, not a battle order)
  },
  watch: {
    atFirst: 900,              // s from the start in which entering a place counts as standing there already, not as taking it; a battalion marches 900 m in it; estimate
  },
  // Training and temper by grade. The only source of difference between equal units of two nations.
  grade: {                     // drill, fire, nerve: factors on speed of evolution, hits and firmness; rally: chance per minute
    raw:     { drill: 0.6,  fire: 0.6,  nerve: 0.6,  rally: 0.04 },   // estimate; militia, recruits of weeks
    young:   { drill: 0.8,  fire: 0.8,  nerve: 0.8,  rally: 0.07 },   // estimate; conscripts of one campaign
    trained: { drill: 1,    fire: 1,    nerve: 1,    rally: 0.10 },   // the ordinary battalion all figures refer to
    veteran: { drill: 1.15, fire: 1.15, nerve: 1.3,  rally: 0.15 },   // estimate; good troops hold to 50% with support, blind/14 2b
    elite:   { drill: 1.25, fire: 1.25, nerve: 1.6,  rally: 0.20 },   // estimate; grenadiers and guards with war behind them
  },
  // ===== end core =====

  // ===== ground and move (ground-move) =====
  pace: {                      // m a minute on firm open ground
    foot:  { march: 65, quick: 78, charge: 90, rout: 120 },           // PLAN; blind/03 2; charge blind/06 2; rout estimate
    horse: { march: 100, trot: 220, gallop: 300, charge: 450, rout: 260 },  // PLAN; charge estimate after blind/11 2 (600 at most)
    guns:  { march: 60, trot: 200, rout: 120 },                       // blind/10 2; march estimate; only horse guns trot
    lineFoot: 0.8,             // a deployed line against a column; blind/03 2 and blind/09 2.5 (49-57 to 65)
    square: 0.5,               // a marching square; aware/01 4 "squares slow", the number is an estimate
    open: 1.2,                 // skirmishers; aware/09 (91 m a minute at most, Prussian and French rule)
    road: 0.92,                // march column, its hourly halts of 5 minutes counted in; aware/13 (British rule)
    limp: 0.3,                 // share of pace that wholly spent men or horses lose; estimate fitted to aware/13 (22 km, head in 8 h)
    change: 0.5,               // pace while changing form; estimate
    shuffle: 0.4,              // pace sideways or backwards without turning; estimate
    blown: 0.25,               // wind below which horses do no more than trot, below half of it walk; estimate after blind/11 2
  },
  climb: {                     // slope (rise per metre) against factor on pace; uphill as given, downhill counts for half
    foot:  [[0.09, 1], [0.135, 0.6], [0.225, 0.4], [0.32, 0.2], [0.48, 0.1]],   // aware/15 1: 250, 150, 100 paces in 2 min to 9, 18, 27%
    horse: [[0.09, 1], [0.135, 0.76], [0.225, 0.4], [0.32, 0.1], [0.48, 0]],    // aware/15 1 (800-900 to 600-700 paces at 9-18%), rest estimate
    guns:  [[0.05, 1], [0.08, 0.8], [0.16, 0.35], [0.32, 0.1], [0.48, 0]],      // aware/15 1: 16% "only with great effort", 32% double teams
    gallopUp: 0.18,            // slope beyond which no horse gallops in ranks uphill; aware/15 1
    gallopDown: 0.16,          // the same downhill; aware/15 1 (Austrian manual 1808)
  },
  ground: {                    // factor on pace; "half to two thirds on broken ground", PLAN and blind/09 2.5
    wood: 0.6,                 // closed foot in a thick wood, a park less in proportion; PLAN (half to two thirds, of which disorder takes its part besides)
    woodHorse: 0.4,            // estimate
    woodGuns: 0.15,            // off the road; blind/15 1 "woods blocked guns", the number is an estimate
    woodLoose: 0.7,            // skirmishers in a thick wood; estimate after aware/15 1
    thick: 0.7,                // density of trees (field map) from which a wood counts as thick; estimate
    village: 0.6,              // off the street; estimate
    marsh: 0.3,                // foot; estimate after aware/15 1 (no ranks at all)
    marshHorse: 0.25,          // estimate
    marshGuns: 0.1,            // estimate; guns left behind in deep clay, blind/15 1
    stream: 0.3,               // wading a brook with soft banks, foot and horse; estimate; guns need a bridge, blind/15 1
    ford: 0.5,                 // a good ford, all arms; estimate
    dry: 0.6,                  // dry stream bed or ditch; estimate
    bridge: 0.25,              // any body wider than a road column, filing over; estimate: 600 men in fours are 150 m long and need 2-3 min
    mud: 0.7,                  // off the road when wet = 1; aware/03 (76 steps on mud against 100-120), blind/15 1
    mudHorse: 0.55,            // aware/15 1: at the Katzbach horses came on at a walk
    mudGuns: 0.45,             // blind/15 1 and aware/15 1 (Waterloo: guns could not manoeuvre)
    mudRoad: 0.85,             // a road when wet = 1; estimate after aware/13 (about 0.7 for heavy rain or bad road)
    snow: 0.7,                 // off the road when snowcover = 1; estimate
    bank: 13,                  // m to each side of a stream that count as its bed and banks; estimate
    workFoot: 40,              // s for foot to get over ditch and bank of a field work; estimate
    workHorse: 20,             // s for horse to clear an unfinished one; estimate after Rymnik, blind/15 5.3
    workHigh: 1.5,             // m of bank from which horse must go round by the open side; estimate after blind/15 2 and 5.3
    workOrder: 0.15,           // disorder from getting over it, twice that for horse; estimate
    woodSight: 80,             // m one sees in a thick wood; estimate
    villageSight: 80,          // m one sees among houses; estimate
    treeHigh: 12,              // m a wood stands above the ground; estimate
    houseHigh: 6,              // m the same for a village; estimate
    wallMusket: 0.33,          // share of what houses let through that still tells behind loopholed walls (walls 2 and 3): a tenth of the hits in all, the low end of blind in PLAN 4
    wallGun: 0.7,              // the same for round shot; estimate
    wallMen: 0.5,              // men inside for each metre of wall below which it can be climbed somewhere; estimate (Hougoumont: about 700 m of wall, 1,000-2,000 men)
    breachFrom: 700,           // m from which field guns can open a farm wall; estimate
    breach: 480,               // minutes times 12-pounders that takes, a 6-pounder counting half: a battery of eight one hour; estimate. The wall of a town resists them, battles/novi-1799
    offRoad: 1.12,             // what a way across country counts against a road when choosing a route; estimate
  },
  order: {                     // disorder gained per second of marching by a trained unit (1 = a mob)
    line: 0.00035,             // foot in line: a third in about 1000 m; estimate after aware/03 (Jomini, Duhesme) and blind/09 4
    column: 0.0001,            // small columns cross ground in order; estimate after blind/03 4
    mostRoad: 0.15,            // disorder that plain marching on easy ground cannot exceed: on the road, in column, in line; estimates
    mostColumn: 0.35,          // estimate
    mostLine: 0.8,             // estimate
    horseWalk: 0.0001,         // estimate
    horseTrot: 0.0004,         // estimate
    horseGallop: 0.0015,       // half a minute of gallop costs little, a long chase all order; estimate after blind/11 1
    horseCharge: 0.004,        // estimate; same
    quick: 1.5,                // factor at the quick step; estimate
    charge: 5,                 // factor at the charge step: "so for long loses its order"; blind/03 2, number estimate
    wood: 0.0003,              // added in a thick wood for a column; estimate after blind/15 1
    village: 0.0006,           // estimate after blind/09 1
    stream: 0.0012,            // while in the bed: about a tenth for one brook; estimate
    marsh: 0.002,              // estimate
    steep: 0.006,              // times slope beyond 9%; estimate
    lineBroken: 2,             // a line suffers that much more on broken ground than a column; estimate after blind/09 4
    loose: 0.3,                // open order suffers that much less; estimate
    pastGuns: 0.25,            // share of that where only the pieces of a battery stand in the way; estimate
    through: 0.0015,           // friends passing through each other, both; about 0.1 a passage; estimate after blind/09 4
    mostThrough: 0.6,          // disorder beyond which filing through friends makes it no worse; estimate
    dressMarch: 0.3,           // share of form.dress regained on the march out of fire, down to what the ground allows; estimate
    change: 0.0015,            // changing form under fire; estimate after blind/03 5
    dress: 0.3,                // share of form.dress while under fire or rallying; estimate
  },
  tired: {                     // fatigue per minute, 0 fresh .. 1 spent
    foot: 0.0012,              // a march of 22 km leaves about 0.45; estimate after blind/13 2
    horse: 0.0010,             // at the walk; estimate after blind/11 2 (46 km a day at most)
    guns: 0.0008,              // estimate
    offRoad: 1.4,              // factor across country, rising to twice that in full mud; estimate
    quick: 1.6,                // factor at the quick step or the trot; estimate
    fast: 5,                   // factor at charge, gallop and flight; estimate
    climb: 10,                 // added per unit of slope uphill; estimate
    fight: 0.004,              // firing or fighting; relief after 30-40 min, blind/09 4; the number is an estimate
    rest: 0.0025,              // regained a minute standing out of fire; estimate after blind/01 (Rymnik, over half an hour)
  },
  form: {                      // s a trained battalion, regiment or battery needs to change into this form
    line: 120,                 // blind/09 2.5 (1-3 min)
    column: 90,                // estimate
    mass: 45,                  // closing up from column; estimate
    square: 60,                // from line; estimate
    squareClosed: 30,          // from column or mass; estimate
    march: 120,                // breaking off by fours; estimate. Forming up again adds the time until the tail is up
    open: 60,                  // estimate
    horse: 60,                 // any change by a regiment of horse; estimate
    battery: 45,               // blind/10 2 (30 s at drill, 1-3 min under fire)
    limbered: 60,              // estimate
    underFire: 1.6,            // times longer under fire; blind/10 2 (30 s to 1-3 min), blind/03 5
    turn: 140,                 // s for a quarter turn of a battalion line of 600; blind/03 2 (2-3 min to change front)
    turnFront: 168,            // m of front that time belongs to, narrower ones turn faster; blind/09 2.5 (600 men two deep)
    turnHorse: 0.35,           // share of that time for horse, which wheels by squadrons; estimate
    about: 15,                 // s to face about; estimate
    dress: 0.004,              // disorder lost per second when standing unhurt; estimate
  },
  way: {
    march: 1500,               // m from which a route looks for roads; estimate
    roadFrom: 3000,            // m from which a body with no enemy near goes by fours on the road by itself; estimate
    marchSees: 1200,           // m, an enemy nearer than this and it stays in column; PLAN 4 (arm told at 1,200 m)
    stretch: 1.25,             // a road column grows by this; aware/13 (17-67%, a later writer takes 25%)
    gap: 20,                   // m between two bodies on a road; estimate
    file: 15,                  // m before and behind a deployed line in which files are opened and closed for a passage; estimate
    enemy: 8,                  // m from an enemy rank at which nobody gets farther; estimate
    wait: 90,                  // s a unit waits for friends to clear its way before it files through them; estimate
    queue: 900,                // s the same for a road column behind another that is held up; estimate
    through: 0.6,              // pace of a column filing through friends; estimate
    throughGuns: 0.75,         // past the pieces of one's own battery, whose intervals are wide; estimate
    throughLine: 0.35,         // the same for a deployed line; estimate after blind/09 4 (costs order for minutes)
  },
  // ===== end ground and move =====

  // ===== fire (fire) =====
  musket: {
    reach: 250,                // m at which colonels may open fire; estimate after blind/09 2.6
    good: 100,                 // m at which a sound colonel opens fire; estimate after blind/09 4
    men: 600,                  // men of the unit both tables refer to, two deep; blind/09 2.6
    volley: [[30, 60], [62, 30], [92, 18], [150, 8], [225, 3], [300, 1]],      // m, hits of the first volley; blind/09 2.6
    steady: [[30, 18], [62, 9], [92, 4], [150, 1.5], [225, 0.4], [300, 0.1]],  // m, hits a minute; blind/09 2.6
    shots: 1.5,                // rounds a man fires in a minute of hot fire; blind/09 2.4 and 2.6
    tire: [[300, 1], [1200, 0.65]],  // s of fire without a pause, share of rate and hits left (fouling, flints, heat); blind/09 2.6 (0.4-0.7 smoke included)
    loaded: 180,               // s without firing after which the next volley is again a calm one; estimate
    rounds: 60,                // rounds on the man; PLAN
    threeDeep: 0.8,            // blind/09 2.6 (0.7-0.9)
    column: 0.22,              // share of fire from a column of divisions; blind/09 2.6
    square: 0.25,              // share of fire towards one side; estimate
    open: 0.85,                // fire of a battalion of skirmishers against a line; blind/09 2.6 (0.5-1.0), aware/09 1 (each man twice as well)
    atColumn: 1.25,            // blind/09 2.6 (1.0-1.5)
    atOpen: 0.3,               // blind/09 2.6 (0.15-0.4), aware/09 5 (0.3)
    atGuns: 0.3,               // at the crew of guns in action; estimate: 130 men on 90 m of front
    atHorse: 1.3,              // estimate after blind/10 2 (1.5 for guns)
    atLying: 0.5,              // estimate
    atFlank: 1.25,             // more men hit by the same fire from the side; aware/09 5
    oblique: 0.7,              // m to either side a man can fire per metre of distance; estimate (35 degrees)
    spread: 0.5,               // random spread of one burst, 1 +- this; estimate after blind/09 2.1
    burst: 120,                // s such luck lasts; estimate
    smoke: 0.3,                // share of hits lost in thick smoke; aware/09 5 (factor 0.8)
    rain: [[0, 1], [0.2, 0.7], [0.5, 0.25], [0.8, 0.05], [1, 0.03]],  // rain 0..1, share of muskets that fire; blind/15 1, blind/09 2.6 (near 0), steps estimate
    shaken: 0.7,               // fire of a shaken unit; estimate
    disorder: 0.5,             // share of fire lost in full disorder; estimate
    fatigue: 0.3,              // share of fire lost by spent men; aware/09 5 (0.8 when tired)
  },
  rifle: {
    far: 0.6,                  // a rifle at 1 m hits like a musket at this many m; estimate after blind/09 2.1 (49 : 21 at 150 m, 31 : 4 at 225 m)
    rate: 0.4,                 // rounds against the musket in the same time; blind/09 2.1 (equal effect in equal time)
    reach: 350,                // m; estimate after blind/09 2.1
  },
  screen: {
    out: 100,                  // m skirmishers stand before their battalion; blind/09 1 (100-300 m)
    least: 80,                 // m between formed bodies at which they fall back into the ranks; estimate
    rate: 0.7,                 // rounds a minute of a skirmisher; estimate: aims, takes cover
    hides: 0.5,                // share of formed fire that still finds the body behind a full screen; estimate
    full: 0.15,                // share of the men that makes a full screen; blind/09 4 (a company or so)
  },
  cartridges: {                // blind/13: units were relieved, seldom supplied in the line
    store: 40,                 // rounds a man in the wagons of his division; estimate after blind/09 2.4 (100 a man, half on wagons)
    quiet: 180,                // s without fire or loss before the pouches are filled; estimate
    wait: 720,                 // s until wagons have closed up; aware/10 3 (10-15 min)
    foe: 500,                  // m, no enemy seen nearer; estimate
    rate: 8,                   // rounds a man handed out in a minute; estimate
    gunWait: 2400,             // s to send to the park; aware/10 3 (30-60 min)
    gunFoe: 900,               // m; estimate
    gunRate: 4,                // rounds a gun and minute; aware/10 5 (60 in 15 min)
    gunStore: 60,              // rounds a gun the park can spare; estimate after aware/10 5 (100)
  },
  gun: {
    hits: [[50, 48], [150, 25], [300, 16], [450, 7.2], [600, 3.2], [900, 1.6], [1200, 0.4], [1500, 0.1]],
                               // m, men hit a minute by 8 light guns firing at a line; PLAN; at 150 m aware/10 5 (120 in 5 min), at 50 m blind/10 2 (40-100)
    guns: 8,                   // guns the table refers to; PLAN
    heavy: [[150, 1], [300, 1.2], [450, 1.65], [600, 1.9], [900, 1.35], [1500, 1.7]],  // m, 12-pounder against 6-pounder; aware/10 5, blind/10 2 (1.2-2)
    light: [[150, 0.6], [300, 0.5], [900, 0.5], [1200, 0.3]],                         // m, 3- and 4-pounder; aware/10 5, blind/10 2 (0.3-0.6)
    howitzer: 0.6,             // howitzer or licorne against the gun of its battery; aware/10 5
    canister: 400,             // m, canister inside this range; blind/10 2 (255-390 by calibre, 450 in Prussia)
    canisterHeavy: 500,        // m, 12-pounder; aware/10 1 (450-600)
    canisterLight: 300,        // m, 3- and 4-pounder; blind/10 2 (235 in the French rule, 450 claimed)
    reach: 1200,               // m at which batteries open fire; blind/10 2 (675-1050 useful)
    reachHeavy: 1500,          // m; aware/10 5
    reachLight: 900,           // m; aware/10 1
    rate: [1, 2],              // rounds a minute and gun, ball and canister; blind/10 2
    rateHeavy: 0.75,           // 12-pounder against 6-pounder; blind/10 2 (1.5 against 2)
    tire: [[900, 1], [2700, 0.4]],   // s of fire without a pause, share of the rate; estimate from 20-25 rounds an hour over a day, aware/10 1
    far: 900,                  // m beyond which a battery fires slowly; aware/10 5
    farRate: 0.5,              // share of the rate there; estimate
    laying: [[0, 0.7], [180, 1.1]],  // s on the same target beyond canister range, share of hits; aware/10 2 (right after 3-4 shots); mean 1 over the 5 min of the table
    field: [[180, 1], [900, 0.5]],   // s of fire without a pause, share of the hits for a battery nobody troubles: the trials of the table last minutes, in a battle 10-50% is left (blind/10 5)
                               // by smoke before the muzzles, foul barrels and hurry; times estimate
    pressed: 0.35,             // hits of a battery that is under fire or has the enemy near; blind/10 5: trial hits come down to 10-50% by fear, smoke and ground; 0.1-0.5 a round over a battle
    pressedFrom: 250,          // m, formed foot or horse so near; estimate
    spare: 0.25,               // share of the rounds below which nothing is fired beyond 600 m; estimate after aware/10 5
    last: 8,                   // rounds kept for canister; aware/10 1 (4-6), 5 (8)
    rounds: 180,               // rounds a gun, wagons included; blind/10 2 (6-pdr 180-212)
    crew: 0.6,                 // share of the men at which every gun is still served; estimate
    arc: 0.8,                  // cosine of the widest angle a battery fires to without turning; estimate
    atColumn: 2,               // blind/10 2 (2-6 against 1-2)
    atOpen: 0.3,               // estimate
    atGuns: 0.25,              // blind/10 2
    atHorse: 1.5,              // blind/10 2
    atLying: [0.15, 0.5],      // ball and canister; blind/10 2 (0-0.3 of 1-2), canister estimate
    depth: [[2, 0.8], [3, 1], [8.4, 2.2], [12, 2.5], [20, 3]],   // men behind each other, hits of a ball; blind/10 2, flank 3 blind/10 2, two deep aware/10 5
    depthCanister: [[2, 0.95], [3, 1], [8.4, 1.25], [20, 1.3]],  // blind/10 2 (20-50 against 15-40), aware/10 5
    behind: 0.3,               // share of the ball hits that also falls on a body up to behindFar further back; estimate after blind/10 2
    behindFar: 400,            // m; blind/10 1 (bounds of 300-450 m)
    wet: [[300, 0.2], [900, 0.6]],   // m, share of hits lost on soaked ground; aware/10 5 (0.4 left), blind/10 2
    uphill: 0.5,               // blind/10 4 (canister), aware/10 5 (ball); in full at a slope of 0.1, estimate
    downhill: 0.67,            // canister; blind/10 4; same
    smoke: 0.5,                // share of ball hits lost in thick smoke; estimate
    smokeCanister: 0.25,       // the same for canister; estimate
    teams: 1.6,                // horses lost for each gunner; blind/10 6 (529 to 332 at Waterloo)
    horses: 18,                // horses a gun with its limber and wagons; estimate after blind/10 2 (4-8 a gun without wagons, Mercer 38 with riders)
    dismount: 0.015,           // guns silenced for each gunner hit by artillery; estimate
    caisson: 0.002,            // chance that a wagon blows up for each such man; estimate
    caissonHits: 10,           // men hit by it; estimate
    carryFoot: 900,            // s until guns are drawn away by foot that stays with them and nobody near to hinder it; aware/11 6 (three steps)
    carryHorse: 1800,          // s, by horse; estimate, blind/11 (needs teams and drivers)
    carryLeft: 2400,           // s until guns left beyond the enemy's line are his; estimate
    crewFar: 700,              // m within which friends in order must stand for the crews to come back; estimate after blind/10 5.8 (Waterloo: from the squares)
    crewBack: 200,             // m, no enemy on foot or horse nearer; estimate
    unspike: 1800,             // s a spiked battery stays silent after it is retaken; aware/11 6 (30 minutes)
    spikeFoot: 300,            // s formed foot needs in a battery to spike or turn the guns; aware/10 5 (1 turn)
    spikeHorse: 1800,          // s, horse; estimate after blind/10 5.8 (Waterloo: overrun often, never spiked)
    shelter: 120,              // s after the enemy has gone until the crews are back; estimate after blind/10 5.8
  },
  shelter: {                   // share of hits that still tell
    villageMusket: 0.3,        // PLAN: open, start at 30%
    villageNew: 0.8,           // the same, and for balls, for men who have only just got in among the houses; estimate
    villageGun: 0.5,           // estimate
    works: 0.3,                // estimate after blind/15 1
    wood: 0.5,                 // estimate
    shell: 0.8,                // a howitzer's shell finds men behind walls and crests; aware/10 5
  },
  smoke: {
    life: 180,                 // s until smoke of a volley has thinned to a third in still air; estimate
    windLife: 4,               // m/s of wind that halve this; estimate
    drift: 0.6,                // share of the wind near the ground; estimate
    musket: 0.01,              // kg of powder a shot; estimate
    gun: 0.15,                 // kg of powder for each pound of the ball (a third of its weight); estimate
    rises: 0.4,                // share of gun smoke that stays low between the pieces; estimate
    thick: 22,                 // thickness per kg and metre of front; estimate so that one or two rounds blind a line, blind/09 1
  },
  blaze: { chance: 0.006, lasts: 5400 },   // chance that a howitzer firing into a village sets a house alight in a minute, s it burns; estimate
  // ===== end fire =====

  // ===== horse (horse) =====
  horse: {                     // a charge succeeds with the chance 1 / (1 + e^-(steep * (sum of the horse - sum of the foe)))
    chargeFrom: 400,           // m at which a charge may start; estimate after blind/11 2
    gallopFrom: 180,           // m; blind/11 2 (75-229 m)
    fullFrom: 60,              // m; blind/11 2 (22-75 m)
    contact: 25,               // m, a charge is decided; aware/11 1 (one side turns at 50-60 paces)
    steep: 1.8,                // estimate, fitted to under 2% for a steady square and 25-50% for a shaken one, aware/11 1
    // the foot; points after the table of aware/11 5.1
    nerve: 4,                  // points for full nerve; aware/11 5.1
    skill: 2.5,                // points per unit of grade.nerve above 1; aware/11 5.1 (recruits -1, guard +1)
    form: { square: 5, mass: 3, line: 1, column: 0, open: -2, march: -3, limbered: -3, battery: -2, crowd: -3, changing: -2 },   // aware/11 5.1; line (0), battery, changing estimate
    covered: 1,                // each covered flank of a line; aware/11 5.1 (both +2)
    loaded: 1,                 // muskets loaded and dry; aware/11 5.1
    rain: 2,                   // full rain; aware/11 5.1
    gunned: 2,                 // under cannon just now; aware/11 5.1
    gunnedFull: 0.05,          // share of men lost to guns within some 4 minutes that counts as the whole of it; estimate
    panic: 2,                  // a friend beside it has just broken; aware/11 5.1
    busy: 1,                   // fighting foot at the same time; aware/11 5.1
    flank: 3,                  // struck from the side; aware/11 5.1
    rear: 1,                   // more, from behind; aware/11 5.1
    surprise: 2,               // not seen in time; estimate after blind/11 6 (Marengo, Albuera, Haynau)
    warning: 60,               // s of warning that remove the surprise; estimate, time to form square
    disorder: 3,               // a mob against a dressed line; estimate
    // the horse against foot
    base: 2,                   // aware/11 5.1
    own: 2,                    // full nerve; aware/11 5.1
    order: 1,                  // dressed ranks, and as much less for a mob; aware/11 5.1
    heavy: 1,                  // cuirassiers and guards; aware/11 5.1
    lance: 0.5,                // against all but squares; estimate after blind/11 1
    lanceRain: 3,              // against a square that cannot fire; aware/11 5.1
    wave: 1,                   // a second charge within 5 minutes; aware/11 5.1
    few: 4,                    // points lost when the riders are almost none against the battalion; estimate
    wind: [[0.1, -3], [0.5, 0], [0.8, 1]],   // breath of the horses, points; aware/11 5.1 (blown -3, fresh +1)
    gallop: 2,                 // gait on arrival; aware/11 5.4
    trot: 1,                   // same; standing 0
    // horse against horse
    steepHorse: 0.9,           // estimate; even fights stay open, a flank or a halt decides
    orderHorse: 3,             // dressed ranks, and as much less for a mob; aware/11 5.3 (a formed regiment beats a disordered one)
    flankHorse: 3,             // aware/11 5.4
    support: 1,                // a formed second line; aware/11 5.4
    numbers: 4,                // times (a - b) / (a + b); estimate
    through: 0.35,             // chance that even lines ride through each other; estimate after blind/11 1 (Mercer)
    passed: 0.02,              // share hit in it; estimate, "few fell" aware/11 1
    beaten: 0.04,              // share hit of the one who turns; aware/11 5.4 (3-5%)
    turned: 0.35,              // blow to his nerve if a support stands behind him; estimate
    // what a charge costs and brings
    heldSquare: 0.045,         // share of riders hit at the bayonets of a square, besides its fire; estimate so that all comes to 5-10%, aware/11 5.1
    heldLine: 0.05,            // same, a line; estimate so that all comes to 10-15%, aware/11 5.1
    hurtSquare: 0.01,          // men of a square that holds hit by pistol and sabre, for each rider; estimate, aware/11 5.1 (1-2% of the foot)
    hurtLine: 0.04,            // same for a line that holds; aware/11 5.1 (3-5%)
    repulse: 0.15,             // blow to the nerve of horse turned back; estimate
    yield: 0.4,                // share of a battalion, at most one man a rider, that gives up at once: 6 tenths of it if shaken before, 3.5 if struck in flank, 2.5 if surprised; estimate, blind/11 6 (Marengo, Albuera), Salamanca
    sabre: 0.2,                // men cut down a minute by one rider among running foot; estimate after Albuera, blind/14 2b
    sabreMost: 0.12,           // of them a minute at most; estimate
    taken: 0.12,               // prisoners a minute and rider; same, and Salamanca aware/11 1
    takenMost: 0.12,           // of them a minute at most; estimate
    alone: 4,                  // times more prisoners when no formed friend of theirs is near; estimate after Marengo, Margalef, blind/11 6
    aloneFar: 400,             // m; estimate
    guard: 10,                 // prisoners one rider guards; aware/11 5.5
    won: 0.35,                 // disorder after a won charge; blind/11 1 (almost as much as after a lost one)
    takeGuns: 0.15,            // of a running battery a minute, by horse among it; estimate
    shelter: 150,              // m, gunners run to foot within this distance; aware/11 5.6
    onGuns: 45,                // s horse stays among guns whose crews shelter, twice that where nobody defends them; estimate
    // breath, 1 .. 0
    windTrot: 0.02,            // lost a minute; aware/11 5.2 (1 of 6 in 10 minutes)
    windGallop: 0.25,          // aware/11 5.2 (2 of 6 in 300 m)
    windCharge: 0.6,           // estimate
    windBack: 0.05,            // regained a minute at rest; blind/11 2 (10-20 min)
    windBlown: 0.01,           // same after they were ridden out; blind/11 2 (an hour or more)
    blown: 0.12,               // wind below which they are ridden out; estimate
    wear: 0.08,                // of the best wind lost for the day with each charge; aware/11 5.2 (1 of 6 after two)
    melee: 0.05,               // wind a contact costs; estimate
    // rally, pursuit, answers
    back: 300,                 // m a repulsed regiment rides back; blind/11 2 (distance of the second line)
    rally: 300,                // s to re-form at least; estimate, with the breath 10-20 min, blind/11 2
    chaseShort: 300,           // m of pursuit with a support behind; aware/11 5.3
    chaseLong: 1500,           // m without; aware/11 5.3
    stopWind: 0.2,             // wind at which the chase ends; estimate
    again: 0.4,                // wind needed to ride on at a second target; estimate after Le Marchant, aware/11 1
    stopFar: 300,              // m, formed enemy horse ahead ends the chase; aware/11 5.5
    stopFoot: 120,             // m, the same for a square or a steady line: its musket range; estimate, aware/11 5.5 has 300 for all
    supportFar: 600,           // m; blind/11 2 (300 m or more), aware/11 1 (400-500 yards)
    meetFrom: 350,             // m at which squadrons ride to meet a charge; estimate after aware/11 1 (when he has ridden a quarter)
    meets: 6,                  // chance a minute that they do, trained; estimate
    evade: 700,                // m a screen or Cossacks draw back before a charge; estimate after aware/11 1
  },
  // ===== end horse =====

  // ===== morale and assault (morale) =====
  morale: {                    // nerve = 1 - loss / limit - fright; limit = breakAt x grade.nerve x the man's day x circumstances
    breakAt: 0.28,             // limit of ordinary troops, in front and alone; aware/14 5 (trained line 0.28); PLAN 0.25, which gave too low a median in play
    day: 0.3,                  // spread of that limit from unit to unit, drawn once; estimate after blind/14 2b (broke at 2%, stood at 67%)
    flank: 2,                  // a hit in flank or rear frightens as much as this many more; estimate after blind/14 2b (under 10%)
    fastFree: 0.05,            // share lost within fastFor that men bear without fright; aware/14 1 (8-13% in 5 min was the top, and was borne)
    fastFor: 180,              // s; estimate
    fast: 1,                   // weight of what is lost faster; estimate after blind/09 6 (one volley decides)
    shaken: 0.5,               // nerve below which a unit is shaken; estimate
    wavering: 0.25,            // nerve below which it may go at any moment; estimate
    go: 0.15,                  // chance a minute that it goes, just above 0; estimate
    settle: [0.03, 0.08],       // fright lost a minute under fire, and out of it; estimate after blind/14 1 (re-forms in minutes)
    lookEvery: 20,             // s between two looks at who stands beside and behind; estimate
    support: 400,              // m, a formed friend behind within this counts; aware/14 5 (2 tiles)
    behind: 0.3,               // gain in limit by support behind; aware/14 5 (+0.08 of 0.28)
    beside: 0.1,               // both flanks covered by neighbours; estimate
    besideFar: 200,            // m, a neighbour no farther off, to the side or in depth, covers the flank: his muskets reach across the gap; blind/09 2.6, estimate
    upper: 0.3,                // the enemy in front shaken or running; aware/14 5 (+0.08 of 0.28)
    leader: 0.18,              // his general within leaderNear; aware/14 5 (+0.05 of 0.28)
    leaderNear: 200,           // m; estimate
    cover: 0.45,               // in a village or work; aware/14 5 (+0.10 of 0.28), raised to hold two assaults: aware/09 2
    wood: 0.15,                // estimate
    turned: 0.35,              // formed enemy on an open flank; aware/14 5 (-0.10 of 0.28)
    rear: 0.7,                 // formed enemy behind; aware/14 5 (-0.20 of 0.28)
    many: 0.15,                // twice as many enemies as friends about; estimate
    caught: 0.3,               // caught in march column, or while changing form; estimate after blind/14 2b (Thomieres)
    retreating: 0.3,           // going back with the enemy on his heels; blind/14 2b ("already retreating": under 10%)
    dry: [15, 0.25],           // rounds a man at which they begin to cry for more, and loss of limit at none; blind/09 2.4; figures estimate
    worn: 0.18,                // over an hour of close fighting; aware/14 5 (-0.05 of 0.28)
    wornAfter: 3600,           // s; same
    tired: 0.3,                // loss of limit at fatigue 1; estimate
    disorder: 0.3,             // loss of limit at disorder 1; estimate
    heartFar: 700,             // m within which men see how it goes with the others; estimate
    heartFree: 0.2,           // share of those about them that may run without spoiling the heart of the rest: a battalion of a division; estimate
    heartRun: 2,               // weight of a greater share; estimate. With heartShare this makes the turn: below about a quarter the line carries it, above it runs on
    heartSees: 300,            // s a battalion that ran is a sight that frightens, if it has come to a stand by then; estimate
    heartHome: 0.5,            // formed enemy between them and the way home, as many as they are; estimate after blind/14 6 (Waterloo, Austerlitz), blind/14 3 (Clausewitz's signs)
    heartWorn: 0.1,            // when all about them, themselves too, have run or are burnt out and nobody fresh stands by: the last reserve, blind/14 3; estimate
    wornFree: 0.33,            // such a share is carried by the rest; estimate
    heartArmy: 0.1,            // when the army is at its end: such news runs along the whole line, blind/14 6 (Waterloo: 4 km in less than an hour); estimate
    heartPressed: 0.5,         // formed enemy about them, as a share of themselves, at which their own weariness and the army's bad state weigh in full; estimate after blind/14 1 (heart comes back in minutes out of the fight)
    guardMen: 300,             // foot or horse that guard one battery: half a battalion; estimate after blind/10 5.6
    heartRan: -0.3,            // what a battalion that has run brings back into the line; estimate
    heartShare: 0.85,          // how far they take over the mood of those beside them; estimate, below 1 so that it fades by itself
    heartFall: 300,            // s in which bad news works; estimate after blind/14 6 (Waterloo: an army in less than an hour, over 4 km)
    heartRise: 300,            // s in which good news works; estimate
    heartLow: 0.75,            // share of the limit lost when all seems lost; estimate after blind/14 2b ("under 10%" against 15-35%)
    heartHigh: 0.5,            // gained when they are winning; blind/14 2b (good troops hold to 50% and more), aware/14 1 ("the best stood past 50% while they were winning")
    alone: 0.4,                // guns with nobody to guard them and the enemy near; blind/10 5.6 and 5.7; figure estimate
    aloneFar: 300,             // m, foot or horse of ours within this guards a battery; estimate
    bareFoe: 120,              // m, formed enemy so near a battery without guard, and its crews may leave it at any moment; estimate after blind/10 5.6
    bareGo: 0.5,               // chance a minute that they do, trained; estimate: a battalion needs about two minutes for these metres
    aloneFoe: 600,             // m, and an enemy nearer than this is felt; estimate
    panic: 0.3,                // most fright when those beside them run, in proportion to their share; aware/14 5 (-0.06 of 0.28 for one of several)
    panicFar: 200,             // m; estimate (about one neighbour)
    panicMost: 0.3,            // most of it within ten minutes; aware/14 5 (twice at most)
    press: 300,                // m, an enemy on foot this near keeps them running; estimate after blind/14 4 (behind troops, out of fire)
    pressHorse: 600,           // m, same for horse; estimate
    behindFar: 500,            // m, friends behind whom they run must have the enemy no nearer than this; estimate after blind/14 4 (behind formed troops, out of fire)
    behindBy: 200,             // m behind them; estimate
    quiet: 90,                 // s without a hit before a running unit can be formed; same
    runLeast: [120, 420],      // s a rout lasts at least, with and without formed friends to run to; blind/14 1 ("re-form in minutes")
    rallyBehind: 4,            // times the grade's chance a minute when formed friends are near; blind/14 1 (Clausewitz: "easily"); figure estimate
    rallyLeader: 2,            // times, with a general there; estimate after aware/14 1 (Talavera, Percy at Eylau)
    rallyFor: 480,             // s until a rallied unit stands in ranks again; aware/14 5 (10 min, defend and shoot)
    rallied: 0.6,              // share of its limit a unit keeps with each rally, for new losses; estimate
    ralliedLeast: 0.25,        // estimate
    burnt: 0.5,                // share lost after which nobody forms it again that day; estimate after blind/14 1 (cinders), aware/14 4
    rest: 1800,                // s after which it may attack again; aware/14 5 (30 min)
    strayed: 0.01,             // share of men who leave a running unit a minute; estimate after aware/14 1 (10,000 dispersed, Salamanca)
    back: 0.03,                // share of the strayed who find their unit again a minute once it stands; estimate
    handsFull: 60,             // s after a hit in which a unit takes nobody prisoner; estimate
    caughtFoot: 0.015,         // share of a running unit taken a minute by foot at its heels; aware/14 5 (5% in 5 min)
    caughtRider: 0.25,         // the same for a rider against a man on foot: blind/11 tells of thousands of foot taken, of horse 118 in a whole brigade chased two leagues (Maguilla); figure estimate
    trapped: 0.12,             // share that surrenders a minute when its road is closed; estimate after aware/14 5 (2 turns)
    spent: 0.25,               // share lost at which a unit is fit to hold only; estimate after aware/14 4 (30-40%), 5 (20%)
    recover: 0.02, rallyAfter: 600, rallyFar: 500,           // used by the stand-in alone; estimate
    leaderRisk: 1.5,           // danger of a general against that of the men round him; aware/14 1 (officers 2-3 times, generals less: estimate)
    leaderHit: 0.15,           // fright of his men when he falls; aware/14 5 (-0.05 of 0.28)
  },
  assault: {
    from: 100,                 // m at which foot may charge; blind/09 1 (the decision falls between 100 and 20 m)
    decides: [25, 80],         // m from the enemy, where one side's will gives; same
    contact: 20,               // m; same
    bayonet: 0.02,             // share of the loser hit when a charge goes home; estimate, most loss comes after
    round: 300,                // m round the point of a charge within which both sides count how many they are; estimate
    odds: 1.6,                 // most that numbers there can add to one side's will; estimate after blind/09 1 (a fresh unit or a threat to the flank ends the firefight)
    stands: 1.25,              // gain of a defender who stands and waits; estimate after blind/09 5.5
    loaded: 1.25,              // and who still has his fire, in line and facing; estimate after blind/09 5.4
    cover: 1.6,                // village or work; aware/09 5 (+2 of about 5)
    surprised: 0.6,            // caught in column or changing form; estimate
    goes: 0.54,                // share of the joint will from which the defender goes; estimate
    fails: 0.44,               // share below which the attacker recoils; between the two he stops and fires; estimate
    again: [600, 180],         // s until he may try again after recoiling, after stopping; estimate
    recoil: 0.2,               // fright of a repulse; estimate, was 0.35: with it the first battalion broke at 0.10 lost, sources say 0.15-0.35
    disorder: 0.55,            // of the winner, who must re-form before he can do it again; blind/09 1.6, figure estimate
    loose: 0.8,                // will lost in full disorder; estimate after blind/09 1.6, 6 (the last formed reserve usually wins)
    street: [0.012, 0.009],    // share lost a minute hand to hand in a village by attacker and defender; aware/09 2 (15% and 17-20% in 10-20 min)
    housed: 1.5,               // what the attacker loses more against a village made ready; estimate so that the first assault costs him twice the defender's loss, blind/09 6 (Fuentes 652:259), aware/09 3 (the third or fourth succeeds)
    housedIn: 1800,            // s to make it ready, and of fighting until nothing is left of it; estimate
    enough: 0.4,               // nerve at which an attacker gives up an assault and goes back; estimate
    streetFar: 70,             // m between the middles at which they are among the houses; estimate
    lasts: 1200,               // s one assault on a village lasts at most; aware/09 3 (10-20 min)
    gunners: 0.1,              // share of a crew hit when foot runs over the battery, the rest get away; estimate after blind/10 5.8
    quarter: 0.05,             // share of the loser taken on the spot; estimate (in a village more: morale.trapped)
  },
  army: {                      // W = (broken + half x spent + quarter x shaken - half x fresh) / army + road + chief; will = 1 - W / breakAt
    breakAt: 0.5,              // W at which the army dissolves; aware/14 5 (rout at 0.50)
    lost: 0.35,                // W at which the staff tells the chief to break off; aware/14 5
    rallying: 0.7,             // weight of a unit that is being rallied; estimate
    spent: 0.5,                // weight of a spent unit; aware/14 5
    shaken: 0.25,              // estimate
    fresh: 0.5,                // what an unused unit makes good; aware/14 5
    freshLoss: 0.03,           // share lost up to which a unit is fresh; aware/14 5
    expect: 5400,              // s, troops known to arrive within this count as fresh; estimate
    road: 0.15,                // retreat road closed by the enemy; aware/14 5 (0.10), raised: estimate
    roadNear: 700,             // m from the road at which formed enemies threaten it; estimate
    roadShare: 0.15,           // enemy there as a share of the army that closes it wholly; estimate
    heart: 0.15,               // weight of the mood of those who stand, for the better as for the worse; estimate: as much as a closed road
    chief: 0.05,               // chief hit, fading in an hour; aware/14 5
    dissolve: 0.75,            // limit of units in a broken army; estimate: Ferey at Salamanca and the Old Guard still held for an hour, battles/
  },
  // ===== end morale =====

  // ===== know and orders (know-command) =====
  sight: {
    masses: 1500,              // m, formed bodies seen with the eye; PLAN
    arm: 1200,                 // m, foot told from horse; PLAN
    form: 800,                 // m, line, column or battery, which way they face, whether they waver; blind/12 2.1 (De Brack: movements at 800)
    coat: 500,                 // m, whose they are; blind/12 2.1
    lace: 250,                 // m, which regiment; blind/12 2.1 (225-300 m lace and lapels show)
    scope: 3,                  // times as far with a telescope at rest; estimate after blind/12 2.1 and blind/16 3 (2-4 km in clear air)
    eye: 2,                    // m, height of an eye above the ground (mounted 2.4); estimate
    lying: 0.5,                // m, height of men lying down; estimate
    close: 40,                 // m one always sees, in the darkest fog; estimate (Austerlitz "ten paces", Auerstedt pistol shot, blind/15 1)
    flash: 150,                // m at which smoke no longer hides that somebody fires at you; estimate
    fog: [[0, 30000], [0.1, 5000], [0.3, 1500], [0.5, 600], [0.7, 250], [0.85, 100], [1, 30]],   // m seen in it; ends blind/15 1, rest estimate
    rain: 1500,                // m seen through the heaviest rain; estimate
    snow: 200,                 // m seen in a snowstorm; estimate after Eylau, where a corps lost its way
    haze: 3000,                // m seen in the thickest haze; estimate
    dark: [[0, 0.06], [0.5, 0.35], [0.8, 0.8], [1, 1]],   // light, share of the distances above; estimate
    crops: 0.6,                // share of the distance at which foot in standing corn is seen; estimate after blind/16 3 (corn hides)
    dust: 4000,                // m at which the dust of a large column shows on dry ground; aware/12 5.1, estimate
    dustHeight: 15,            // m; estimate
    dustMen: 1000,             // foot needed for dust to be seen at half that; horse counts three times; estimate
    dustDays: [105, 290],      // days of the year on which roads can be dusty; estimate
    fires: 4000,               // m at which camp fires show at night; estimate after blind/12 2.1
    chiefEvery: 15,            // s between two looks of the army's general; estimate
    scopeEvery: 120,           // s between two looks of a corps commander through his telescope; estimate
    vedettes: 700,             // m a screen of horse pushes its vedettes forward; estimate after blind/11 (sentries far ahead)
    error: [0, 0.5, 0.35, 0.25, 0.15, 0.1],   // wrong strength, 1 +- this, by what is seen: nothing, mass, arm, form, coat, regiment; blind/12 2.4 (10-25%; half to double of a bare mass)
    fear: 1.35,                // factor on the strength told by men under fire; estimate after blind/12 2.4 (half to double in contact)
    wrongArm: 0.04,            // chance that foot is taken for horse at the far limit; estimate
    stranger: 5400,            // s after his coming on the field in which a distant body may be friend or enemy; estimate after blind/12 3 (Waterloo)
    lost: 600,                 // s without sight after which a body seen again is news; estimate
    other: 1000,               // m; a body seen that far from its last place after that time is counted as another one; estimate
    newPlace: 600,             // m a body must move before it is reported again; estimate
    atOnce: 600,               // s at least between two reports of one general about the enemy; estimate
    worth: 1000,               // men (a far mass counts 300, a gun 100) that must be new to be worth a letter before its time, or a line in the book; estimate
    routine: 900,              // s between his reports when nothing is new; aware/12 5.1
    alarm: 2500,               // men never heard of before that stop the clock; estimate
    forget: 7200,              // s after which a contact is dropped; estimate
    nightNear: 2500,           // m to which outposts told the evening before where a division lay, if they looked at it; estimate after blind/12 (officer with a glass, patrols)
    nightFar: 6000,            // m to which its camp fires and its march by daylight showed that it was there; estimate after battles/austerlitz-1805 5 (Napoleon watched them pass)
    nightTold: 9000,           // m to which deserters, peasants and patrols told of it at all; estimate
    nightError: [0.2, 0.35, 0.5],   // wrong strength of such news, 1 +- this: watched, seen by its fires, only told; blind/12 2.4
    nightPlace: [150, 350, 700],    // m, wrong place, in the same order; estimate
    nightAbout: 1500,          // m round such a place within which a body seen in the morning counts as part of it; estimate
    again: 1800,               // s before he is stopped again for troops nobody can name; estimate
    nightKept: 10800,          // s after the beginning for which such news is believed if nobody has looked; estimate
    nightLate: 7200,           // s after sunrise; battles that begin later still start with what was seen an hour before; estimate
    plenty: 0.66,              // share of the first issue of cartridges that a general calls enough
    half: 0.33,                // and below this few; both estimates
    tired: [0.3, 0.6],         // fatigue from which he calls his men tired, and worn out; estimate
  },
  sound: {
    guns: 15000,               // m at which a cannonade is heard on a dry still day; estimate after battles/waterloo (heard at Walhain)
    muskets: 3000,             // m; estimate
    snow: 0.35,                // share of that with snow in the air and on the ground; estimate after battles/eylau (not heard by Ney)
    wind: 0.3,                 // change by a strong wind, up or down; estimate
    error: 0.2,                // error of the place, share of the distance, if the smoke is not seen; estimate
    heavy: 8,                  // guns that make a heavy fire; estimate
    kept: 600,                 // s a sound stays on the map; estimate
  },
  rider: {
    minutePerKm: 5,            // min a kilometre; PLAN
    write: [60, 300],          // s to give an order by word or in writing; blind/12 4 (writing 5-20 min), word estimate
    find: 120,                 // s to find the man; estimate
    act: [300, 60],            // s until a corps, and a single unit, begins to act (stand-in only); estimate
    start: { army: 900, wing: 900, corps: 900, division: 300, brigade: 180, unit: 60 },   // s from reading to marching; blind/12 2.2 and aware/12 5.2
    prepared: 0.3,             // share of that if the order was known beforehand and only waited for its moment; estimate
    lost: 0.03,                // chance that one rider never arrives; blind/12 9 (2-5%)
    caught: 0.1,               // chance a minute to be taken while close to enemy horse; set so that passing one regiment costs 10-25%, blind/12 9
    danger: 300,               // m from formed enemy horse at which that counts; 100 m from foot; estimate
    dark: 0.55,                // share of the pace at night or in thick fog; blind/12 2.2 (4-7 against 8-12 km/h)
    near: 250,                 // m within which a general simply speaks to a man; estimate
    farthest: 30000,           // m from the middle of the field: no order names a place beyond; a day's march
    widest: 8000,              // m, widest front an order may give; estimate (front of an army)
    pool: 12,                  // officers an army's general can have on the road; blind/12 2.3 (12 orderly officers, 1813)
    relay: 180,                // s a report from a division spends at its corps; estimate
    again: 900,                // s in which the same man does not send the same news twice; estimate
    plead: 2700,               // s before the same general sends the same cry again, unless it has become worse; estimate
    worse: 0.15,               // share of his command more lost or wavering that makes it worse; estimate
    stays: 180,                // s a place must stay in one hand before anybody writes that it is taken or lost; estimate
    sheet: 600,                // s for which dispatches are gathered after one that stopped the clock; estimate, PLAN 3 uses turns of 5-10 min
    chief: 220,                // m a minute, the general himself riding; estimate after blind/11 2 (trot)
    talk: 600,                 // s to question prisoners; estimate after blind/12 3 (minutes to hours)
  },
  leader: {
    hit: 0.9,                  // chance to be hit against that of the men about him; estimate after blind/12 2.3 (37% of a staff) and blind/14 3
    about: 250,                // m; estimate
    heir: [600, 1500],         // s until the next man has taken over; estimate after Auerstedt, blind/12 5
    alone: 1800,               // s without a task before he thinks of marching to the guns; aware/12 5.5
    hears: 6000,               // m he would march for that; estimate
    bold: 6,                   // aggression (0-10) from which he does it without asking; estimate
    help: 0.4,                 // share of his command wavering or running at which he calls for help; estimate
    spent: 0.2,                // share of his men lost at which he calls for help while engaged; estimate after PLAN (battalion breaks at 25%)
    ammo: 15,                  // rounds left at which he asks for relief; estimate, 10 minutes of fire
    ally: 0.6,                 // share of another nation in a wing that makes its chief an ally with a will of his own; estimate
    allyMen: 4000,             // men of his on the field before such a chief begins anything by himself; estimate (one brigade of Bluecher's)
    allyEnemy: 3500,           // m to which he goes for an enemy he knows of by his own judgment; estimate after battles/waterloo-1815
  },
  labour: {                    // work that changes the ground
    earth: 14400,              // s for a division to throw up musket cover; estimate, blind/15 (thin cover in a night, a strong redoubt in days)
    bank: 0.8,                 // m high it then is; estimate, below the 1.2 that stops a ball
    nightBank: 1,              // m, if the evening before was used for it; blind/15 (thin musket cover in a night)
    bankWide: 300,             // m of front it covers; estimate
    walls: 3600,               // s to bar the doors of a village and knock loopholes in the walls; estimate
    bridge: 2700,              // s to break up a wooden bridge; estimate
    reach: 500,                // m from where a division lies in which it can work in the night; estimate
    watched: 600,              // m from the enemy's outposts nobody works unheard; estimate
    hands: 400,                // men at work for these times; fewer take longer, more do not help; estimate
    enemy: 500,                // m, a formed enemy so near stops the work; estimate
    there: 300,                // m from the place within which a battalion can work at it; estimate
    crest: 400,                // m he looks back for a place out of sight behind the crest; estimate after blind/06
    watch: 700,                // m before the crest, where the enemy's guns would stand; blind/10 2
  },
  // ===== end know and orders =====

  // ===== commanders (commanders) =====
  judge: {
    // How a sound general of no special character weighs a kind of action: worth = base + sum of weight x what he sees (0..1, odds -1..1).
    // Estimates after blind/02 4, blind/12 4, blind/14 4; then moved a little by the 218 decisions of tools/decide.js that are not set aside.
    attack:  { base: 0.21,    odds: 0.49,    chance: 0.79, beaten: 0.59, danger: -0.58, strong: -0.68, help: -0.41, worn: -0.72, unsure: -0.54, late: -0.33 },   // estimate, fitted
    turn:    { base: 0.38,  odds: 0.3,  chance: 0.89, danger: -0.39, strong: 0.51, worn: -0.35, unsure: -0.22 },   // estimate, fitted
    counter: { base: 0.24,  need: 0.62,  chance: 0.55, danger: 0.31, good: 0.33, worn: -0.41 },   // estimate, fitted
    hold:    { base: -0.17,    odds: -0.11, beaten: -0.41, danger: -0.16, good: 0.63, help: 0.42, time: 0.56 },   // estimate, fitted
    wait:    { base: -0.05, chance: -0.16, beaten: -0.35, strong: -0.04, help: 0.69, need: -0.45, unsure: 0.82 },   // estimate, fitted
    retreat: { base: -0.69, odds: -0.73,   beaten: -0.7, danger: 0.69, good: -0.44, help: -0.24, time: -0.48, worn: 0.59, late: 0.26 },   // estimate, fitted
    send:    { base: 0,    need: 0.95 },   // estimate, fitted
    keep:    { base: 0.23,  need: -0.4, unsure: 0.49 },   // estimate, fitted
    pursue:  { base: -0.43, beaten: 1, worn: -0.54, late: -0.36 },   // estimate, fitted
    observe: { base: 0.11,  unsure: 0.71 },   // estimate, fitted
    join:    { base: 0,  danger: 0.43, help: 0.51 },   // estimate, fitted
    guns:    { base: 0.01,    strong: 0.44 },   // estimate, fitted
    talk:    { base: -0.54, danger: 0.59, time: 0.34, worn: 0.57 },   // estimate, fitted
  },
  temper: {                    // what one man's traits add: weight x (trait - 5) / 5; estimates, same fitting
    aggression: 0.2,           // towards attack, away from retreat and waiting
    patience: 0.09,             // towards waiting, holding, observing
    pursuit: 0.34,             // towards pursuit
    artilleryMassing: 0.48,     // towards guns first
    reserve: 1,                // towards keeping, per share of the army above a quarter
    stake: 0.03,               // dislike of a stake far from the one he likes, per square of the distance (stakes 0..9)
    likes: [2.5, 0.4],         // the stake he likes = first + second x risk
    habit: 1.16,                // weight of his named habits (profiles.js)
  },
  colonel: {
    squareAt: 500,             // m, horse trotting at him: form square; estimate after blind/11 2
    squareNear: 150,           // m, formed horse facing him so near keeps him in square even if it stands; estimate after blind/11 2
    squareStay: 300,           // m, once in square he stays while formed horse faces him so near; estimate
    trots: 2,                  // m/s, a horseman faster than this and towards us is coming (trot 3.5-4, walk 1.6); blind/11 2
    massFrom: 1000,            // m, formed enemy horse so near keeps foot in close column; battles/salamanca 6 (Maucune "in squares or dense columns, for they had seen cavalry"), blind/11 6; figure estimate
    massIf: 0.4,               // riders a man of the battalion needed for that; estimate
    massClose: 600,            // m, and while it is so near they do not deploy before foot until that is within
    massTo: 150,               // m; both estimates, same case
    massShare: 0.7,            // horse of their own against that of the enemy which sets them free of it; estimate
    massOwn: 600,              // m, unless horse of their own stands so near; estimate after blind/11 (horse behind the intervals)
    squareSees: 1800,          // m, formed horse so near keeps a battalion in square that was ordered to march in squares; estimate after battles/rymnik-1789
    squareHalt: 120,           // m, and so near it halts even if they only stand there; estimate
    squareKeep: 60,            // s he stays in square after the horse is gone; estimate
    squareHaste: 0.5,          // he tries if at least this share of the usual time is left: a half-made square is worth more than a line; estimate
    liesDown: 1.15,            // drill from which men are made to lie down under guns and get up again in order: veterans; blind/06 (Wellington's practice, not usual elsewhere)
    liesToo: 1,                // drill from which men lie down when their general has them do so in reserve: trained; estimate after blind/06
    roadHorse: 2000,           // m, formed enemy horse nearer than this and foot does not march by fours; battles/rymnik-1789, figure estimate
    gunsAlone: [400, 700, 2500],   // m: no foot or horse of ours within the first, enemy foot or horse within the second: back to the nearest foot within the third; estimates after blind/10 (Boudet's guns at Wagram)
    gunsHome: 150,             // m from that foot where he unlimbers again; estimate
    gunsStay: 1200,            // s he stays there before he listens to his old order again; estimate
    gunsAfter: 30,             // s of fire at the gunners before he runs at them; estimate: canister kills most at this range, nobody stands there by choice
    looseDrill: 0.8,           // drill a battalion needs to go at guns in open order: not recruits of weeks; estimate
    looseFoot: 800,            // m, no formed enemy foot nearer than this while it does so; estimate (ten minutes of their march)
    looseHorse: 1200,          // m, and no horse: a loose battalion on a plain is lost to it; estimate after blind/11 2
    gunsRush: 130,             // m from which he runs at them without a halt; estimate: two rounds of canister, a halt costs ten
    gunsFirst: 0.8,            // a battery in front counts as so much nearer when foot chooses whom to fight; estimate
    openGuns: 900,             // m, range at which a battery on its own judgment opens fire; PLAN, blind/10 2
    attackGuns: 600,           // m, to which guns go up in an attack; blind/10 2 (effect doubles from 900 to 600)
    gunsFlee: 220,             // m, enemy foot so near to guns without foot beside them is danger; estimate
    chargeNerve: 0.5,          // stand-in only: charge when the enemy's nerve looks below this; estimate
    fireAt: { raw: 180, young: 140, trained: 100, veteran: 75, elite: 65 },   // m at which he lets them fire; blind/09 4 ("far off is the type of bad infantry", best under 75)
    deployAt: 300,             // m, column into line before this; blind/09 4
    formAt: 150,               // m before his place he forms line; estimate
    formedFrom: 750,           // m from the nearest enemy he sees, from which a battalion of an attacking line goes in line; farther off it marches in column; blind/09 4, blind/03 3 (columns up to the edge of canister), figure estimate
    roadAt: 1500,              // m, on longer ways he goes in march column if no enemy is near; estimate
    behind: 150,               // m he keeps behind a friend who is fighting; estimate
    screenFrom: 600,           // m, skirmishers go out; estimate after blind/09 4
    screen: 0.14,              // share of a line battalion sent out: one company of six; blind/09 4, blind/03 2
    screenLight: 0.3,          // the same of light troops; estimate
    chargeAfter: 480,          // s of close fire before he charges men who do not waver, if he is the stronger; estimate after blind/09 1
    stormAfter: 180,           // s of the same before houses or works, where fire does little; estimate
    chargeLeast: 0.5,          // share of the joint will, judged by eye, without which he goes on firing all the same: men who stand unshaken throw a charge back; blind/09 1, figure estimate
    chargeOdds: 1.3,           // foot beside him against foot before him needed for that; estimate
    chargeFor: 120,            // s a charge may last before he halts it; estimate (100 m take 65 s)
    chargeAgain: 300,          // s before he tries again; estimate
    chargeHope: 0.56,          // share of the joint will, judged by eye, from which he charges at once after his first fire; a little above assault.goes, estimate
    counterHope: 0.64,         // the same for a battalion told to hold, which gives up its ground and its fire for it; estimate: at 0.56 and 0.60 first battalions broke after 6-8 min and 0.10 lost, sources (blind/14 2b, 2d) say 10-60 min and 0.15-0.35
    volleyFirst: 20,           // s of close fire before that: one volley, then the bayonet; blind/09 5.4
    keepLine: 600,             // m from the enemy within which a battalion once in line does not go back into column; estimate after blind/09 4
    counterFrom: 80,           // m, a defender goes for waverers only so near, and comes back; blind/09 4
    chargeSee: 500,            // m at which a squadron leader goes for a mark; horse.chargeFrom and a little trot; estimate
    chargeIf: 0.5,             // chance of success he wants, judged by eye; estimate
    windFor: 0.5,              // wind of the horses he wants first; estimate after blind/11 5
    horseFromFoot: 300,        // m idle horse keeps from steady foot; blind/11 4 (300-400 yards behind)
    horseFromGuns: 700,        // m the same from guns; estimate after blind/11 4
  },
  deputy: {
    reserve: 0.33,             // share kept in second line; estimate after blind/09 4
    shaken: 240,               // s a battalion may waver before it is relieved; estimate, so that relief comes after 10-40 min of fire, blind/09 4
    spent: 0.7,                // a battalion with fewer of its men than this is relieved; estimate after blind/14 2b (unreliable from 15-35% loss)
    rounds: 15,                // rounds a man below which it is relieved (guns: half); estimate after blind/09 4 (at the first cry for cartridges)
    fresh: 30,                 // rounds a man needed to go into the first line; estimate
    weak: 0.6,                 // a division with less than this share fit is replaced by the reserve; estimate after blind/14 2a
    help: 0.55,                // he asks for help below this share fit with no reserve left; estimate
    askEvery: 1800,            // s between two such requests; estimate
    stuck: 2400,               // s an attack may stand before the reserve goes in; estimate after blind/16 (20-90 min decide)
    press: 600,                // m from the goal: formed enemies nearer than this are attacked too before he calls it done; estimate
    commit: 900,               // s of close fight before his second line goes in beside the first; estimate after blind/09 4 (30-40 min till relief)
    superior: 1.2,             // his fit foot against what he sees, to do that; estimate
    calm: 300,                 // s without an enemy in sight after which the ground is his though half his men lag behind; estimate
    strikeTo: 500,             // m: foot marching past so near is struck in its side; estimate, musket range and a run
    strikeSide: 0.35,          // cosine between his march and the line to us below which it is his side; estimate
    strikeNear: 250,           // m about him in which the others are counted; estimate
    strikeIf: 0.9,             // own fit men for each of theirs there; estimate
    mainFar: 3000,             // m to the goal of his corps to which he goes on when his own is reached; estimate
    sallyTo: 700,              // m: guns so near with nobody to guard them are attacked by two battalions; estimate (10 min at the quick step)
    guard: 350,                // m within which formed foot or horse guards a battery; estimate
    sallyFor: 1200,            // s after which they give it up; estimate
    sallyAgain: 900,           // s until he tries again; estimate
    pressFar: 1000,            // m: formed enemies so near are attacked by a general who has done what he was told; estimate
    pressAfter: 600,           // s he first stands and re-forms; estimate after blind/09 4
    pressIf: 1.5,              // times as strong as what he sees, by men and quality; a bold man less; estimate after blind/16
    joins: 300,                // s of close fight of the division before him after which a supporting division goes in with it; estimate after blind/09 4
    joinNext: 900,             // s until the next one does; estimate: one reserve after another
    room: 25,                  // m2 of a village for each man of a garrison; estimate (Hougoumont with garden about 1,500 men)
    clear: 300,                // m from where the head of a column comes on the field that it forms up, so that the rest can follow; estimate
    gather: 1800,              // s he waits at most for battalions still on the road before an attack; estimate
    up: 0.6,                   // share of his men with which he begins; estimate
    apart: 900,                // m at most between two divisions sent to the same spot, side by side; estimate
    together: 1600,            // m between the goals of two attacks that are made as one; estimate
    waits: 1500,               // s a division ready to attack waits for its neighbour; estimate (two attacks within 20 minutes help each other, blind/16)
    hideAfter: 3,              // minutes under round shot after which reserves are moved; estimate
    hideBack: 200,             // m they go back where the ground hides nobody; estimate
    hidFor: 900,               // s until they are moved again; estimate
    safe: 1000,                // m from the nearest enemy to which beaten men go to rest and fill their pouches, or `back` metres; estimate after blind/10 2
    guardFrom: 1000,           // m, enemy foot or horse so near to guns without foot beside them: they get a battalion; estimate
    squaresSee: 2500,          // m within which a general counts the enemy's horse; estimate
    squaresIf: 1,              // riders for each man of his foot from which he marches in squares, without horse of his own; battles/rymnik-1789, pyramids-1798; figure estimate
    crestFrom: [500, 800, 1100],   // m before him where he supposes the guns from which the crest shall hide him; estimate
    crestBack: 250,            // m behind the named line at most; estimate after blind/06
    crestStep: 1,              // share of the way to the crest the line then comes up; estimate
    crestUp: 300,              // m from the crest: enemy foot so near brings the line up; estimate (four minutes of their march, two of ours)
    settle: 600,               // s before he changes anything in a new disposition; estimate
    prepare: 1500,             // s his guns work before the foot goes in, times temper; blind/02 2 (30 min at Waterloo and Wagram)
    prepareFrom: 1000,         // m from the enemy at which the foot waits for that, behind its own guns and nearly out of reach of his; estimate after blind/10 2
    formFrom: 600,             // m from the enemy at which an attacking division forms its lines; estimate after blind/09 4 (out of canister)
    formFar: 900,              // m, the same before guns that are far the stronger: beyond good round shot; estimate after blind/10 2
    outgunned: 1.5,            // their weight of metal against his from which he does not wait for a cannonade; estimate (Suvorov: under the shot, not before it)
    outLeast: 90,              // pounds of shot: fewer pieces than about two batteries do not change his plan; estimate
    formLeast: 350,            // m, nearer than this there is no time for it; estimate
    formFor: 720,              // s it waits for stragglers at most; estimate after blind/09 2.5 (1-3 min to form, the rest to come up)
    formed: 0.75,              // share of the first line in place that is enough; estimate
    gunsNear: 350,             // m from the goal, closest place he gives a battery in an attack; blind/10 2 (canister inside 400)
    gunsFar: 650,              // m, farthest; blind/10 2
    horseBehind: 350,          // m his horse stands behind his foot; blind/11 4 (300-400 yards)
    horseFar: 400,             // m a cavalry division stands behind the corps it supports; estimate
    behind: 350,               // m a supporting division stands behind another; estimate
    beside: 600,               // m between two divisions that support the same one, side by side; estimate (front of a division of 8 battalions, two in depth)
    back: 350,                 // m a relieved battalion goes back; estimate
    rideTo: 1100,              // m at which a general of horse sees a chance for his regiments; estimate (4-5 min at the trot)
    rideGuns: 1800,            // m, the same when the mark is a battery without guard: horse's best prey, blind/10 5.6, blind/11; figure estimate (8 min at the trot)
    rideSaved: 350,            // m, the same while he marches to his place or has an order to attack still to come; estimate
    rideIf: 0.4,               // chance times nearness he wants; estimate
    rideFor: 600,              // s such a ride may take before he calls them back; estimate
    windFor: 0.7,              // wind he wants in the horses for it; estimate after blind/11 5
    bound: 360,                // s between two bounds of a retreat by halves; estimate (300 m and a halt)
    boundWay: 300,             // m of one bound; estimate
    screenFar: 800,            // m, a screen gives way before strength so near; estimate
    freeHand: 6,               // delegation from which a man without orders goes to a neighbour in trouble; estimate
    neighbour: 2000,           // m, how near that neighbour must be; estimate
  },
  general: {
    reserve: 0.25,             // share kept by a man of no special character; estimate between blind/09 4 (a third) and blind/16
    bodies: 5,                 // he gives orders to corps, and to divisions if there are fewer bodies than this; estimate
    hill: 30,                  // m of height that make a place as strong as works; estimate
    main: 0.55,                // share of the foot in the main effort; estimate after blind/16
    abreast: 500,              // m between two divisions of the main effort; estimate (a division in two lines takes 600-900 m)
    pin: 750,                  // m from the enemy for those who only hold him: their guns reach, his muskets do not; estimate after blind/10 2
    battery: 600,              // m from the goal for the guns of the army; blind/10 2
    round: 350,                // m outside his last men when going round a wing; estimate
    short: 700,                // m short of the goal where such a march turns inward; estimate
    aim: 0.35,                 // worth, in units of judge, of doing what he was sent for; estimate
    stay: 0.5,                 // worth of leaving a plan alone; estimate after blind/12 4 (order, counter-order, disorder)
    again: 1500,               // s after which one who holds or waits thinks it over; estimate
    onward: 1800,              // m: a division whose work is done is sent against enemies within this; estimate
    hold: 3600,                // s before an attack under way is thought over without special news; estimate (order to effect 30-60 min, blind/12 4)
    breath: 2400,              // s a new plan is left alone even when something is done or fails: orders take as long to arrive; blind/12 4
    failed: 0.6,               // main effort failed if half its bodies have fewer of their men than this; estimate after blind/14 2a
    goesOn: 0.8,               // an attacking body with more of its men than this is not called back when he goes over to parrying; estimate
    walk: 0.95,                // m/s he counts on for a division across country; pace 65 m a minute less halts, blind/09 4
    together: 480,             // s by which two attacks may differ before he makes the nearer one wait; estimate
    nature: 1,                 // who begins a battle: worth of standing for a man of all patience and no aggression, above judge, which was fitted to moments of decision; estimate
    need: 0.45,                // a cry for help below this does not count; estimate
    ripe: 0.35,                // enemy so far shaken: now the reserve may strike; estimate after blind/16
    between: 1500,             // s between two bodies sent from the reserve; estimate
    rear: 1200,                // s the rearguard stands while the others leave; estimate
    same: 300,                 // m: an order that differs by less is not sent; estimate
    tied: 800,                 // m from a formed enemy a body is no longer free to be sent elsewhere; estimate after blind/12 (engaged troops can rarely be recalled)
    own: 1600,                 // m in front of it to which such a body may still be sent forward; estimate
    alarm: 0.5,                // danger from which he drops a plan that has gone wrong; estimate
    ruined: 0.34,              // share of the bodies of his plan broken or hard pressed that means the same; estimate
    scratch: 0.12,             // no plan has failed while hardly anybody is lost: twice the share of the army (so 6 in 100); estimate
    loose: 0.3,                // share for which horse in his rear counts in cutting his road: it rides about and does not stand there; estimate after blind/07
    lostPlace: 0.1,            // danger that one named place lost adds, twice that for one he was to keep; estimate
    cut: 0.5,                  // danger if the whole army had the enemy between itself and its road; estimate
    spent: [0.3, 0.85],        // what a broken and a hard pressed body of his own count for, in share of their men; he sees that of the enemy less well, so not too little; estimate
    march: 5000,               // m, longest way a body is sent to strike a flank; estimate (80 minutes)
    clear: 700,                // m such a march keeps from formed enemies: nobody files past their muskets; blind/10 2 (canister)
    daylight: 5400,            // s of light that must be left when it arrives; estimate
    tried: 0.35,               // worth lost by each blow at the same place that has failed; estimate
    rash: 0.8,                 // worth lost by a blow when his own line is giving way: first the house, then the enemy's; estimate after blind/14
    whole: 0.85,               // a body with more of its men than this, and not hard pressed, counts as unused; estimate
    fresh: 0.3,                // share of the army unused above which he neither leaves nor shrinks from a blow, fully so at twice this; estimate after blind/14 (armies were given up with a fifth to a quarter down and no reserve left)
    helpFar: 3500,             // m from which a body is sent to help; farther, it comes too late; estimate (an hour with the rider)
    helpLast: 2500,            // m, the same for the last one in hand; estimate
    largest: 0.35,             // share of the army above which he gives orders to the parts of a body, not to it; estimate
    follow: 0.9,               // worth of following an army that leaves; estimate after PLAN 2
    left: 0.5,                 // share of it gone from before him that makes him think so; estimate
    step: 2500,                // m the foot goes forward at a time when it follows; estimate
    across: 1500,              // m to which he strikes a column that shows him its flank; estimate
    acrossIf: 0.9,             // strongest such column, in times the men of the body sent against it, a bold man more; estimate
  },  // share of the army kept in hand if the profile says nothing; generals/ (15-35%)
  // ===== end commanders =====

  // ===== test map ===== (play.js: when the clock stops for news; nothing here changes the battle)
  table: {
    gap: 600,                  // s between two stops when somebody asks; what comes sooner waits for the next; estimate after PLAN 3, turns of 5-10 min
    calm: 1200,                // s, the same when the news asks nothing; estimate
    hour: 3600,                // s after which "until something happens" stops all the same; estimate
  },
  // ===== end test map =====
};
})();
