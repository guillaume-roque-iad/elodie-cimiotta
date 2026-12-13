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
for path in ('/','/en/','/es/','/ca/','/article-rosas-elodie','/a-propos-elodie-cimiotta'):
    code,body,loc=get(path)
    print(path,code,len(body),'Cloudflare beacon =',b'static.cloudflareinsights.com' in body,'Fresh assets =',b'ec-20261213f' in body,flush=True)
    assert code==200
