import re,sys
def k(f,p,n=5,b=250,a=450):
    s=open('/tmp/claude-0/s/959194309783/scratchpad/w/'+f+'.txt',errors='replace').read();print('=====',f,p)
    last=-9999;c=0
    for m in re.finditer(p,s,re.I):
        if m.start()-last<a: continue
        last=m.start();c+=1
        print('*',s[max(0,m.start()-b):m.end()+a])
        if c>=n:break
k('cav','standard intervals and speeds',1,50,1800)
k('cav','(meters|metres|yards|paces) (per|a|in one) minute|speeds?:',6)
k('ww1','minute',4);k('ww2','minute',4)
k('cb','strict orders|1200 paces|return fire|not to',4,300,600)
k('ref','mud|soft ground|bounce',5);k('natg','mud|bounc',4)
k('dun','not to fire|enemy.s Artillery',6,300,500)
k('slo','square|cavalry|entrench|camp',6)
k('jan','square|cavalry|entrench|camp',4)
k('jom','Rumelia',2,900,300)
k('inf4','skirmish.{0,80}artillery|artillery.{0,80}skirmish',4)
k('watw','Kempt.{0,40}line|mounted officer|orders? (was|were) (mis|not)|guns could (not|only)|masked',4)
k('inf2','Bayonet Fight\.',1,10,1500)
k('art1812','canister',4,100,600)
k('rusart','front of infantry',1,10,900)
