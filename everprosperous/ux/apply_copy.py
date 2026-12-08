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
cfgs = [e for e in pairs if "cfg" in e]; raws = [e for e in pairs if "raw" in e]
pairs = [e for e in pairs if "old" in e]
for e in raws:
    hit = False
    for i in range(0, len(parts), 2):
        if e["raw"] in parts[i]: parts[i] = parts[i].replace(e["raw"], e["new"]); hit = True
    if hit or e["new"] in "".join(parts[0::2]): done += 1
    else: miss += 1; print("MISS raw:", e["raw"][:70])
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
out = "".join(parts)
if cfgs:
    k = out.find('<script id="ux-cfg">window.UX_CFG=')
    if k >= 0:
        st = k + len('<script id="ux-cfg">window.UX_CFG=')
        c, end = json.JSONDecoder().raw_decode(out, st)
        for e in cfgs:
            parts_ = [int(x) if x.isdigit() else x for x in e["cfg"].split(".")]
            try:
                tgt = c
                for x in parts_[:-1]: tgt = tgt[x]
                tgt[parts_[-1]]; tgt[parts_[-1]] = e["new"]; done += 1
            except (KeyError, IndexError, TypeError): miss += 1; print("MISS cfg:", e["cfg"])
        out = out[:st] + json.dumps(c, ensure_ascii=False) + out[end:]
    else: print("no ux-cfg script"); miss += len(cfgs)
open(p, "w", encoding="utf-8").write(out)
print(f"applied {done}, missed {miss}")
