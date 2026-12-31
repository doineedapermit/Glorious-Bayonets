# ch.py "Category:X" | "s:query" : reads the ordinary html page
import sys,re,html,time,urllib.request,urllib.parse
def page(u):
    for i in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'uniform-research/1.0 (python-urllib)'}),timeout=40).read().decode('utf8','replace')
        except Exception as e: err=e; time.sleep(8)
    print('FAILED',err); return ''
for a in sys.argv[1:]:
    print('==',a)
    u='https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&limit=40&search='+urllib.parse.quote(a[2:]) if a.startswith('s:') else 'https://commons.wikimedia.org/wiki/'+urllib.parse.quote(a.replace(' ','_'),safe=':/(),?=&')
    h=page(u); l=[]
    for m in re.findall(r'href="(?:https://commons.wikimedia.org)?/wiki/((?:File|Category):[^"#]+)"',h):
        t=html.unescape(urllib.parse.unquote(m)).replace('_',' ')
        if t not in l and not t.startswith('Category:CC') : l.append(t)
    print(len(l)); print('\n'.join(l)); time.sleep(2)
