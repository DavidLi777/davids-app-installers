#!/usr/bin/env python3
# Usage: install.py <app_id> <commit>  (run from the app root). Writes public/das-devhide.js and loads it on every page.
import os, re, sys, urllib.request
APP, C = sys.argv[1], sys.argv[2]
src = urllib.request.urlopen(urllib.request.Request("https://raw.githubusercontent.com/DavidLi777/davids-app-installers/%s/das/devhide/lib.js" % C, headers={"User-Agent": "curl/8"}), timeout=60).read().decode()
os.makedirs("public", exist_ok=True)
open("public/das-devhide.js", "w").write("window.__BASE44_APP_ID__=%r;\n" % APP + src)
TAG = '<script src="/das-devhide.js?v=%s"></script>' % C
done = []
cands = ["index.html", "public/index.html", "src/site/index.html"]
for base in ["public", "src/site", "src/assets"]:
    if os.path.isdir(base):
        for f in os.listdir(base):
            if f.endswith(".html") and f != "offline.html": cands.append(os.path.join(base, f))
for p in dict.fromkeys(cands):
    if not os.path.exists(p): continue
    s = open(p, errors="ignore").read()
    if "<html" not in s.lower() and "<body" not in s.lower(): continue
    if "das-devhide.js" in s: s2 = re.sub(r'<script src="/das-devhide\.js[^"]*"></script>', TAG, s)
    elif re.search(r"<head[^>]*>", s, re.I): s2 = re.sub(r"(<head[^>]*>)", lambda m: m.group(1) + TAG, s, count=1, flags=re.I)
    else: s2 = s.replace("</body>", TAG + "</body>", 1)
    if s2 != s: open(p, "w").write(s2); done.append(p)
for p in ["src/routes/__root.jsx", "src/routes/__root.tsx"]:
    if not os.path.exists(p): continue
    s = open(p).read(); jsx = '<script src="/das-devhide.js?v=%s" />' % C
    s2 = re.sub(r'<script src="/das-devhide\.js[^"]*" />', jsx, s) if "das-devhide.js" in s else s.replace("<Scripts />", jsx + "\n        <Scripts />", 1)
    if s2 != s: open(p, "w").write(s2); done.append(p)
print("DEVHIDE", APP, done or "NO-INJECTION-POINT")
