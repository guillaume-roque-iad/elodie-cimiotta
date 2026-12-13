import http.client,time,concurrent.futures as cf
from xml.etree import ElementTree as ET
import re
host = 'elodie-cimiotta-iad.com'
base = 'https://' + host
def get(path,method='GET'):
    c=http.client.HTTPSConnection(host,timeout=15)
    try:
        c.request(method,path,headers={'User-Agent':'ElodieCimiotta-DeploymentCheck/1.0'})
        r=c.getresponse()
        return r.status,r.read(),r.getheader('Location','')
    finally:
        c.close()
for attempt in range(13):
    res=get('/sitemap.xml')
    if res[0]==200 and b'/en/about-elodie-cimiotta' in res[1]: break
    time.sleep(12)
urls=[node.text[len(base):] for node in ET.fromstring(res[1]).iterfind('.//{*}loc')]
print('Live URLs',len(urls),flush=True)
assert len(urls)==204
def check(path):
    if path.endswith('/'): return True
    for _ in range(2):
        try:
            code,_,loc=get(path+'/?utm_source=test','HEAD')
            if code in [301,308] and loc.removeprefix(base)==path+'?utm_source=test': return True
        except OSError: pass
        time.sleep(1)
    print('Redirect error',path,code,loc,flush=True)
    return False
for path in ('/','/article-rosas-elodie','/es/agente-inmobiliario-roses','/ca/agent-immobiliari-roses','/en/guides/buying-property-in-spain','/a-propos-elodie-cimiotta','/assets/lieux/roses.webp','/assets/iad-home.webp','/llms.txt','/absente-verification-seo-1412'):
    code,body,loc=get(path)
    print(path,code,len(body),flush=True)
    assert code == (404 if 'absente-' in path else 200)
    if path.endswith('.webp'):assert body[8:12]==b'WEBP'
    elif path.endswith('txt'):assert b'## Catal' in body
    elif code==200:assert b'ec-20261213f' in body
with cf.ThreadPoolExecutor(max_workers=3) as pool:
    results=list(pool.map(check,[u for u in urls if not u.endswith('/')]))
    print('permanent redirects',sum(results),'of',len(results))
    assert all(results)
