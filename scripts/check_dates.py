"""Check dates at publication. Run with the previous Git revision as argument."""
import json
import re
import subprocess
import sys
from pathlib import Path
from datetime import date
from xml.etree import ElementTree

ROOT = 'https://elodie-cimiotta-iad.com/'
BASE = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'
if not re.fullmatch(r'HEAD(?:~[0-9]+)?|[a-f0-9]{7,40}', BASE):
    raise ValueError('Provide HEAD or a commit SHA')

def graph(html):
    return json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)[1])['@graph']

def editorial(html):
    # Compare article text without the site's header, footer, credits and shared notices.
    part = html.split('<div class="article-body">', 1)[-1].split('<footer', 1)[0]
    part = re.sub(r'<(?:aside|figure)\b[^>]*>.*?</(?:aside|figure)>', '', part, flags=re.S)
    part = part.split('<div class="article-auteur">')[0]
    return ' '.join(re.sub('<[^>]*>', ' ', part).split())

old_files = set(subprocess.check_output(['git', 'ls-tree', '-r', '--name-only', BASE], text=True).splitlines())
errors = []
count = 0
for item in ElementTree.parse('sitemap.xml').iterfind('.//{*}url'):
    url = item.findtext('{*}loc')
    assert url.startswith(ROOT)
    path = url[len(ROOT):] + ('index' if url.endswith('/') else '') + '.html'
    html = Path(path).read_text(encoding='utf-8')
    data = graph(html)
    # A sitemap may omit lastmod when the editorial date is uncertain.
    lastmod = item.findtext('{*}lastmod')
    modified = next(node['dateModified'] for node in data
                    if node['@type'] in ('WebPage', 'CollectionPage', 'AboutPage', 'Article'))
    if lastmod is not None and lastmod != modified:
        errors.append(f'{path} / lastmod and dateModified differ')
    date.fromisoformat(modified)
    for node in data:
        if node['@type'] in ('WebPage', 'CollectionPage', 'AboutPage', 'Article') and node.get('dateModified') != modified:
            errors.append(f'{path} / inconsistent dateModified')
        if node['@type'] != 'Article':
            continue
        count += 1
        if not node['datePublished'] <= modified or f'datetime="{node["datePublished"]}"' not in html:
            errors.append(f'{path} / check publication date')
        if path not in old_files:
            continue
        old = subprocess.check_output(['git','show',BASE+':'+path], text=True)
        previous = next((x for x in graph(old) if x['@type']=='Article'), {})
        if node['datePublished'] != previous.get('datePublished'):
            errors.append(f'{path} / publication date changed')
        if previous.get('dateModified') != modified and editorial(old) == editorial(html):
            errors.append(f'{path} / modification date changed without a change to the article text')
print(f'{count} articles, {len(errors)} date errors')
if errors:
    raise SystemExit('\n'.join(errors))
