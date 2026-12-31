import json,sys
from collections import defaultdict
d=defaultdict(list);w=defaultdict(list)
for f in sys.argv[1:]:
    for r in json.load(open(f))['rows']:
        for n,o,A,s in((r[0],r[1],r[6],0),(r[1],r[0],r[7],1)):
            if r[2]!='marien': d[n].append(len(A))
            if n!=o:
                for k in set(A): w[k.split('+')[0]].append(r[4]==s)
print({k:round(sum(v)/len(v),1) for k,v in d.items()})
print(sorted((round(100*sum(v)/len(v)),k,len(v)) for k,v in w.items()))
