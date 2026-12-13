#!/usr/bin/env python3
"""Local SEO invariants. Requires lxml; pip install lxml."""
import argparse,json,re,subprocess
from datetime import datetime
from pathlib import Path
from urllib.parse import urlsplit,unquote,urljoin
from lxml import html
from generate_sitemap import ROOT,BASE,generate
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--baseline',default='HEAD',help='Git revision used to protect existing forms and inline styles')
parser.add_argument('--allow-agenda-options',action='store_true',help='Allow generated presentation options; all other form fields and settings remain protected')
parser.add_argument('--allow-added-style',action='append',default=[],help='ID of a reviewed new style block; existing style blocks remain protected')
args=parser.parse_args()
try:
 subprocess.run(['git','rev-parse','--verify','--end-of-options',args.baseline+'^{commit}'],cwd=ROOT,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
except subprocess.CalledProcessError:
 parser.error('Baseline must resolve to an existing Git commit: '+args.baseline)

def protected_markup(document,xpath):
 result=[]
 for original in document.xpath(xpath):
  if xpath=='//style' and original.get('id') in args.allow_added_style:continue
  node=html.fromstring(html.tostring(original,with_tail=False))
  if xpath=='//form' and args.allow_agenda_options:
   for option in node.xpath('.//select[@name="presentation"]//option[@data-poa-option]'):
    option.getparent().remove(option)
   for group in node.xpath('.//select[@name="presentation"]//optgroup[@data-meeting-format and not(option)]'):
    group.getparent().remove(group)
   for link in node.xpath('.//a[contains(@href,"/mentions-legales") or contains(@href,"/aviso-legal") or contains(@href,"/legal-notice") or contains(@href,"/note-legali") or contains(@href,"/rechtliche-hinweise")]'):
    href=urlsplit(link.get('href'))
    link.set('href','/legal-notice'+('#'+href.fragment if href.fragment else ''))
  for element in node.iter():
   if element.text is not None and not element.text.strip():element.text=None
   if element.tail is not None and not element.tail.strip():element.tail=None
  result.append(html.tostring(node,with_tail=False))
 return result

errors=[];count=0
for p in sorted(ROOT.rglob('*.html')):
 rel=p.relative_to(ROOT).as_posix()
 if rel.startswith(('seo/','node_modules/','.git/')):continue
 raw=p.read_text();s=html.fromstring(raw);count+=1
 lang=rel.split('/')[0] if rel.split('/')[0] in ['es','ca','pt','it','de','en'] else 'fr'
 if s.get('lang')!=lang:errors.append(rel+': html lang')
 for node in s.xpath('//script[@type="application/ld+json"]'):
  obj=json.loads(node.text)
  for n in obj.get('@graph',[obj]):
   if '@type' not in n:errors.append(rel+': missing @type')
   if n.get('@type')=='Article':
    for k in ['headline','datePublished','dateModified','inLanguage','author','image','publisher','mainEntityOfPage']:
     if not n.get(k):errors.append(rel+': Article '+k)
   if n.get('@type')=='FAQPage':
    visible=' '.join(s.xpath('//main')[0].text_content().split())
    for q in n['mainEntity']:
     if not all(' '.join(t.split()) in visible for t in (q['name'],q['acceptedAnswer']['text'])):errors.append(rel+': FAQ differs from HTML')
 for tag,attr in [('a','href'),('iframe','src'),('script','src'),('link','href'),('img','src')]:
  for n in s.xpath('//'+tag+'[@'+attr+']'):
   v=n.get(attr);u=urlsplit(v)
   if u.scheme and u.scheme not in ['http','https'] or u.netloc and u.netloc!='team-lucky.com':continue
   if not u.path:continue
   path=unquote(u.path)
   if path.startswith('//'):continue
   if not path.startswith('/'):
    parent='/'+str(p.relative_to(ROOT).parent)+'/'
    path=urlsplit(urljoin(parent,path)).path
   target=ROOT/path.lstrip('/')
   if path.endswith('.html'):errors.append(rel+': redirecting .html '+v)
   exists=target.is_file() or path.endswith('/') and (target/'index.html').is_file() or not path.endswith('/') and Path(str(target)+'.html').is_file()
   if not exists:errors.append(rel+': missing/redirecting target '+v)
 # Check same-origin fragment targets, including cross-page contact links.
 for a in s.xpath('//a[@href]'):
  u=urlsplit(a.get('href'))
  if not u.fragment or u.netloc and u.netloc!='team-lucky.com' or u.scheme and u.scheme not in ['http','https']:continue
  if u.path=='/simulateur' and u.fragment in {'profil-debutant','profil-conseiller','profil-equipe'}:continue
  target=p if not u.path else ROOT/u.path.lstrip('/')
  if target.is_dir():target=target/'index.html'
  elif not target.suffix:target=Path(str(target)+'.html')
  if target.exists() and not html.fromstring(target.read_text()).xpath('//*[@id=$v or @name=$v]',v=unquote(u.fragment)):errors.append(rel+': missing anchor '+a.get('href'))
 for x in s.xpath('//article[@data-poa-start]'):
  if datetime.fromisoformat(x.get('data-poa-start'))<datetime.now().astimezone():errors.append(rel+': past session in upcoming cards')
 if 'meet.google.com/' in raw:errors.append(rel+': raw Meet URL')
 if rel in ['simulateur.html','preparer-mon-projet.html'] and s.xpath('//head/link[@hreflang]'):errors.append(rel+': fabricated alternates')
 # Existing noindex on the embedded simulator tool is preserved, never added.
 if 'noindex' in raw.lower() and rel not in ['404.html','simulateur-outil.html']:errors.append(rel+': unexpected noindex')
 # Compare forms and visual styles to pre-change Git revision when available.
 try:
  old=subprocess.check_output(['git','show',args.baseline+':'+rel],cwd=ROOT,stderr=subprocess.DEVNULL).decode();before=html.fromstring(old)
  for style_id in args.allow_added_style:
   if before.xpath('//style[@id=$value]',value=style_id):errors.append(rel+': allowed style ID already exists in baseline: '+style_id)
  for xp in ['//form','//style']:
   if protected_markup(s,xp)!=protected_markup(before,xp):errors.append(rel+': modified '+xp)
 except subprocess.CalledProcessError:pass
xml,_,n=generate()
if (ROOT/'sitemap.xml').read_bytes()!=xml:errors.append('stale sitemap')
if errors:
 print('\n'.join(errors));raise SystemExit(1)
print(f'OK: {count} pages, {n} sitemap URLs; links, JSON-LD, FAQ parity, forms, styles, languages and sessions')
