#!/usr/bin/env python3
"""Print the visible headline / heading / paragraph text of public/index.html (static HTML only)."""
import html.parser, json, re, sys
src = open("public/index.html", encoding="utf-8").read()
class P(html.parser.HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.stack=[]; s.skip=0; s.out=[]; s.cur=None
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in("script","style","template","svg","noscript","textarea","select"): s.skip+=1
        if t in("h1","h2","h3","p","li","button","summary","label","th") and not s.skip and s.cur is None:
            cls=(a.get("class") or "")
            s.cur=[t,cls,[]]
        s.stack.append(t)
    def handle_endtag(s,t):
        if t in("script","style","template","svg","noscript","textarea","select") and s.skip: s.skip-=1
        if s.cur and t==s.cur[0]:
            txt=re.sub(r"\s+"," ","".join(s.cur[2])).strip()
            if len(txt)>=3: s.out.append((s.cur[0],txt))
            s.cur=None
        if s.stack: s.stack.pop()
    def handle_data(s,d):
        if s.cur is not None and not s.skip: s.cur[2].append(d)
p=P(); p.feed(src)
seen=set(); n=0; LIM=int(sys.argv[1]) if len(sys.argv)>1 else 9000
for t,x in p.out:
    if x in seen or t in("label","th") and len(x)<4: continue
    seen.add(x)
    line=f"{t}|{x}"
    n+=len(line)
    if n>LIM: print("…truncated"); break
    print(line)
