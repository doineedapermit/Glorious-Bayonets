import os
os.chdir('/home/user/gb-general')
def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('main.js',[(": `of ${S.LAST}, first to ${S.GOAL}`; }",": g.flee >= 0 && !g.over ? `${g.flee ? 'They retreat' : 'Your army retreats'}, ${many(g.chase, 'turn')} left` : `of ${S.LAST}, first to ${S.GOAL}`; }")])
ed('README.md',[
("- Melee is fought on one tile. It starts with a charge, or when two regiments run into each other: both then stop, take the damage of a charge from the front and are locked. Every turn both lose at least 1,","- Melee is fought on one tile. It starts with a charge, or when two regiments run into each other: both then stop, take the damage of a charge from the front and are locked. In the realistic game the side with less morale is thrown back at the end of the turn, except in a village, in a redoubt or on a bridge. Every turn both lose at least 1,"),
("- **General:**","- **Rout:** a regiment without morale runs two tiles towards its own side and takes no orders until it rallies: 1 morale a turn, 3 near the general, none with the enemy next to it. Every rout costs it 1 morale for good, at most 2. Cavalry that breaks somebody rides on after him, unless the general is near.\n- **Retreat:** an army gives way when it has lost half (a running regiment counts as half lost). Then the winner is settled, but two more turns are played: the beaten side saves what reaches its own edge, the winner rides down what he can.\n- **Fresh reserves:** a regiment that has not fought yet gives its neighbours 1 morale a turn, even close to the enemy.\n- **Recovery:** 2 morale a turn with no enemy next to it, 1 for disorganized troops, none on a turn it was hit by cannon.\n- **Cannon:** no direct fire through your own men, except from a hill. Howitzers, mortars, unicorns and rockets fire over everybody. Canister does +2 next to the guns and +1 two tiles away. Round shot also takes 1 morale from the reserve behind its target. Open order does not stop it. Guns do 1 less to other guns.\n- **Steady lines:** a line at full morale that is on fire at will throws horses back from its front.\n- **Squares:** an attack column can still form square after it has moved.\n- **Thin ranks:** at half health or less a regiment shoots 1 weaker.\n- **General:**"),
("or the side that destroys 60% of the enemy army.","or the side that destroys 60% of the enemy army (see *Retreat* for the realistic game)."),
("rain (muskets do 1 less,","rain (muskets do 1 less, round shot does 1 less beyond 1 tile,"),
("a shot from or into a tile where men fired last turn does 1 less at more than 1 tile.","a shot from or into a tile where men fired last turn does 1 less at more than 1 tile. Guns are not blinded by their own smoke."),
])
