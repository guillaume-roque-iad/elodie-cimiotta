"""Verify published metadata, internal paths and article dates with Python stdlib."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit,unquote
from collections import Counter
import json,re,sys
from generate_sitemap import BASE,ROOT,generate
errors=[]
class Page(HTMLParser):
 def __init__(self,src):
  super().__init__()
  self.h1=0;self.ids=set();self.urls=[];self.langs=[];self.images=0
  self.feed(src)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='h1':self.h1+=1
  if 'id' in a:
   if a['id'] in self.ids:errors.append((path,'duplicate id',a['id']))
   self.ids.add(a['id'])
  if tag=='img':
   self.images+=1
   if 'alt' not in a:errors.append((path,'alt'))
  if tag=='a' and 'hreflang' in a:self.langs.append(a['hreflang'])
  if tag in ['a','link','script','img','video','iframe','source']:
   self.urls.extend(a[attr] for attr in ['href','src','poster'] if attr in a)
def plain(s):
 import html
 return ' '.join(html.unescape(re.sub('<[^>]*>',' ',s)).split())
def test():
 global path
 pages={};titles=set();words=[];dates=Counter();faq=0
 xml,state,count=generate()
 assert xml==(ROOT/'sitemap.xml').read_bytes() and state==(ROOT/'seo/content-dates.json').read_text()
 for path in json.loads(state):
  s=(ROOT/path).read_text()
  canonical=re.search('<link rel="canonical" href="([^"]+)"',s)[1]
  d=pages[canonical]=Page(s)
  title=plain(re.search('<title>(.*?)</title>',s)[1])
  desc=re.search('<meta name="description" content="(.*?)"',s)[1]
  if title in titles or len(title)>60 or len(desc)>160:errors.append((path,title,len(title),len(desc)))
  titles.add(title)
  if d.h1!=1:errors.append((path,'H1',d.h1))
  if sorted(d.langs)!=sorted('fr es it de pt ca en'.split()):errors.append((path,'lang',d.langs))
  if 'À COMPLÉTER' in s or '/simulateur?profil=' in s or 'meet.google.com/' in s:errors.append((path,'draft or noncanonical'))
  if re.search(r'<script>',s):errors.append((path,'CSP'))
  main=s.split('<main',1)[1].split('</main>')[0]
  visible=plain(main)
  graphs=re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S)
  if len(graphs)!=1:errors.append((path,'graph count',len(graphs)))
  for node in json.loads(graphs[0])['@graph']:
   if node['@type']=='Article':
    dates[node['datePublished']]+=1
    if node['dateModified']!=json.loads(state)[path]['lastmod']:errors.append((path,'modification date'))
    if node['author'].get('name')!='Élodie Cimiotta' or not node['publisher'].get('name'):errors.append((path,'byline'))
    wc=len(visible.split());words.append(wc)
    if ('simuladorRETAPublico' in main or 'dispositif-production-plus' in main) and wc<600:errors.append((path,wc))
   if node['@type']=='FAQPage':
    faq+=1
    for q in node['mainEntity']:
     if not all(' '.join(t.split()) in visible for t in (q['name'],q['acceptedAnswer']['text'])):errors.append((path,'FAQ',q['name']))
 for url,d in pages.items():
  for dest in d.urls:
   u=urlsplit(urljoin(url,dest))
   if u.netloc!='team-lucky.com':continue
   target=BASE+u.path
   if target in pages:
    if u.fragment and unquote(u.fragment) not in pages[target].ids and not(target==BASE+'/simulateur' and u.fragment in ('profil-debutant','profil-conseiller','profil-equipe')):errors.append((url,'fragment',dest))
   elif not (ROOT/u.path.lstrip('/')).is_file() and u.path!='/simulateur-outil':errors.append((url,'target',dest))
 print(f'{count} canonical URLs, {sum(len(d.urls) for d in pages.values())} references, {sum(d.images for d in pages.values())} images, {len(words)} articles, {len(dates)} publication dates, {faq} FAQs. Shortest main: {min(words)} words.')
 print(len(errors),'errors')
 for e in errors[:20]:print(*e)
 return len(errors)>0
if __name__=='__main__':sys.exit(test())
