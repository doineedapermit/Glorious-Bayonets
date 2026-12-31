import json,sys,math
r=sum((json.load(open(f)) for f in sys.argv[1:]),[])
for w in sorted({q[0] for q in r}):
    z=[q for q in r if q[0]==w]; n=len(z); print(w,n,'win %d%% ±%d'%(100*sum(q[2] for q in z)/n,50/math.sqrt(n)),'avg regiments %.1f'%(sum(q[1] for q in z)/n),'points spent %d vs %d'%(sum(q[3] for q in z)/n,sum(q[4] for q in z)/n))
