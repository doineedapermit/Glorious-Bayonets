# cm.py s "query" [n] | c "Category" ; polite, one request at a time
import sys,json,re,time,urllib.request,urllib.parse
def get(**k):
    u="https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode({**k,'format':'json','maxlag':5})
    for i in range(7):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'uniform-research/1.0 (python-urllib)'}),timeout=40).read(); d=json.loads(r)
            if 'error' not in d: return d
        except Exception as e: err=e
        time.sleep(3*(i+1))
    print('FAILED',err); return {}
c=lambda s:re.sub(r"\s+"," ",re.sub("<[^>]+>","",s or "")).strip()
def show(d):
    for p in sorted(d.get('query',{}).get('pages',{}).values(),key=lambda p:p.get('index',0)):
        if 'imageinfo' not in p: continue
        i=p['imageinfo'][0];m=i['extmetadata'];g=lambda k:c(m.get(k,{}).get('value'))[:80]
        print(p['title'][5:],'|',i['width'],'x',i['height'],'|',g('Artist'),'|',g('DateTimeOriginal'),'|',g('LicenseShortName'))
if __name__=='__main__':
    n=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 15
    for a in sys.argv[2:]:
        if a.isdigit(): continue
        print('==',a)
        if sys.argv[1]=='s': show(get(action='query',generator='search',gsrnamespace=6,gsrsearch=a,gsrlimit=n,prop='imageinfo',iiprop='url|size|extmetadata'))
        elif sys.argv[1]=='c':
            for p in get(action='query',list='categorymembers',cmtitle='Category:'+a,cmlimit=400).get('query',{}).get('categorymembers',[]): print(p['title'])
        time.sleep(1.5)
