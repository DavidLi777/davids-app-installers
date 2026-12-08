#!/usr/bin/env python3
"""List headline/heading/paragraph text of public/index.html that can be safely reworded:
only whole-element text (no inline tags) found as  >text<  outside <script>. Usage: extract.py [maxchars]"""
import html, html.parser, re, sys
src = open("public/index.html", encoding="utf-8").read()
nos = re.sub(r"<script\b[\s\S]*?</script>", "", src, flags=re.I)
nos = re.sub(r"<style\b[\s\S]*?</style>", "", nos, flags=re.I)
items = []
for m in re.finditer(r"<(h1|h2|h3|p)\b[^>]*>([^<]{12,})</\1>", nos):
    raw = m.group(2); txt = html.unescape(raw).strip()
    if txt and txt not in [i[1] for i in items]: items.append((m.group(1), txt))
n = 0; LIM = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
for t, x in items:
    line = f"{t}|{x}"; n += len(line)
    if n > LIM: print("…more"); break
    print(line)

import json as _j
for m in re.finditer(r"<h1\b[^>]*>([\s\S]*?)</h1>", nos):
    if "<" in m.group(1): print("H1RAW|" + m.group(1).strip())
mm = re.search(r'<script id="ux-cfg">window.UX_CFG=(\{[\s\S]*?\});?\s*</script>', src)
if mm:
    try:
        c = _j.JSONDecoder().raw_decode(mm.group(1))[0]
        for k in ("headline", "value"): print(f"CFG.{k}|{c.get(k)}")
    except Exception as e: print("CFG parse error", e)
