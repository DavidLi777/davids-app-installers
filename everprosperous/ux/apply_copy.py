#!/usr/bin/env python3
"""Apply plain-language rewrites to public/index.html. Usage: apply_copy.py map.json
Each entry {"old": "...", "new": "..."} replaces whole element text  >old<  outside <script>/<style> only.
Keeps an untouched copy at .ux-backup/index.html (not public) the first time. Safe to run twice."""
import html, json, os, re, sys, shutil
p = "public/index.html"
os.makedirs(".ux-backup", exist_ok=True)
if not os.path.exists(".ux-backup/index.html"): shutil.copy(p, ".ux-backup/index.html")
src = open(p, encoding="utf-8").read()
pairs = json.load(open(sys.argv[1], encoding="utf-8"))
parts = re.split(r"(<script\b[\s\S]*?</script>|<style\b[\s\S]*?</style>)", src, flags=re.I)
done = miss = 0
for e in pairs:
    old, new = e["old"], e["new"]
    news = html.escape(new, quote=False)
    hit = False
    for i in range(0, len(parts), 2):  # even indexes = outside script/style
        seg = parts[i]
        for cand in {old, html.escape(old, quote=False)}:
            pat = re.compile(r">(\s*)" + re.escape(cand) + r"(\s*)<")
            seg2, k = pat.subn(lambda m: ">" + m.group(1) + news + m.group(2) + "<", seg)
            if k: seg = seg2; hit = True
        parts[i] = seg
    if hit: done += 1
    elif html.escape(new, quote=False) in "".join(parts[0::2]): done += 1
    else: miss += 1; print("MISS:", old[:70])
open(p, "w", encoding="utf-8").write("".join(parts))
print(f"applied {done}, missed {miss}")
