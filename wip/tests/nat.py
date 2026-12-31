import json,sys,numpy as np
for f in sys.argv[1:]:
    r=json.load(open(f))['rows']
    for m in sorted({q[2] for q in r}):
        z=[q for q in r if q[2]==m and q[0]!=q[1]]; print(f,m,len(z),{n:round(100*np.mean([(q[4]==0)==(q[0]==n) for q in z if n in q[:2]])) for n in ('fr','gb','ru','ot')})
