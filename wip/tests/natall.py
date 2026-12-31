import json,sys,numpy as np
r=sum((json.load(open(f))['rows'] for f in sys.argv[2:]),[]); z=[q for q in r if q[0]!=q[1]]
print(sys.argv[1],len(z),{n:round(100*np.mean([(q[4]==0)==(q[0]==n) for q in z if n in q[:2]])) for n in ('fr','gb','ru','ot')},'turns %.1f'%np.mean([q[8] for q in r]))
