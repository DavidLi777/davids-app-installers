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
