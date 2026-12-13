#!/usr/bin/env python3
"""Static R612 package validator; does not execute browser or server features."""
from pathlib import Path
from bs4 import BeautifulSoup
import subprocess, sys, tinycss2
root=Path(__file__).resolve().parent
h=root/'admin.html'
if not h.exists(): raise SystemExit('admin.html missing')
soup=BeautifulSoup(h.read_text(encoding='utf-8'),'html.parser')
errors=[]
for i,t in enumerate(soup.find_all('script')):
    if t.get('src'): continue
    code=t.string if t.string is not None else t.get_text()
    if not code.strip() or (t.get('type') or '').lower() in ('application/json','application/ld+json','importmap'): continue
    p=root/'.r612-check.js';p.write_text(code,encoding='utf-8')
    r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
    if r.returncode: errors.append(f'inline script {i}: {r.stderr}')
for p in root.glob('*.js'):
    r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
    if r.returncode: errors.append(f'{p.name}: {r.stderr}')
for i,t in enumerate(soup.find_all('style')):
    css=t.string if t.string is not None else t.get_text()
    if any(x.type=='error' for x in tinycss2.parse_stylesheet(css,skip_whitespace=True,skip_comments=True)): errors.append(f'CSS block {i}')
ids=[x.get('id') for x in soup.find_all(id=True)]
if len(ids)!=len(set(ids)): errors.append('duplicate HTML IDs')
for t in soup.find_all('script',src=True):
    src=t['src'].split('?',1)[0]
    if src.endswith('.js') and src not in ('config.js','shared.js') and not src.startswith(('http://','https://','//')) and not (root/src).exists(): errors.append(f'missing module {src}')
(root/'.r612-check.js').unlink(missing_ok=True)
if errors: print('FAILED');print('\n'.join(errors));sys.exit(1)
print('R612 static package checks: PASS')
