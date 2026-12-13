from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
import re, subprocess
root=Path(__file__).resolve().parent
html=(root/"admin.html").read_text(encoding="utf-8")
assert "DS-TEST 관리자 | R614" in html
assert "version:\'R614\'" in html
class Check(HTMLParser):
 def __init__(self): super().__init__(); self.ids=[]; self.srcs=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if "id" in a:self.ids.append(a["id"])
  if tag.lower()=="script" and a.get("src"):self.srcs.append(a["src"].split("?",1)[0])
p=Check();p.feed(html)
dup={k:v for k,v in Counter(p.ids).items() if v>1}
assert not dup,dup
for src in p.srcs:
 if src in ("config.js","shared.js"):continue
 if src.endswith(".js"):assert (root/src).is_file(),src
for f in root.glob("*.js"):
 r=subprocess.run(["node","--check",str(f)],capture_output=True,text=True)
 assert r.returncode==0,(f.name,r.stderr)
print("R614 static validation passed")
