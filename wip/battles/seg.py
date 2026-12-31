import re,sys
f,rx,n,k,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
t=re.sub(r'[ \t]+',' ',open('/tmp/claude-0/s/959194309783/scratchpad/battles/web/'+f,errors='replace').read()); m=list(re.finditer(rx,t)); print('#####',f,rx,len(m),[x.start() for x in m][:20])
if len(m)>k: s=m[k].start(); print(re.sub(r'\n\s*\n+','\n',t[max(0,s-b):s+n]))
