#!/usr/bin/env python3
# Usage: install.py <app_id> <commit>  (run from the app root). Writes public/das-safety.js and loads it on every page.
import json, os, re, sys, urllib.request
APP, C = sys.argv[1], sys.argv[2]
B = "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/%s/das/safety/" % C
get = lambda n: urllib.request.urlopen(urllib.request.Request(B + n, headers={"User-Agent": "curl/8"}), timeout=60).read().decode()
cfg = json.loads(get("configs.json"))[APP]
os.makedirs("public", exist_ok=True)
open("public/das-safety.js", "w").write("window.DAS_SAFETY=" + json.dumps(cfg, ensure_ascii=False) + ";\n" + get("lib.js"))
TAG = '<script src="/das-safety.js?v=%s" defer></script>' % C
done = []
for p in ["index.html", "public/index.html", "src/site/index.html"] + [os.path.join("public", f) for f in os.listdir("public") if f.endswith(".html") and f not in ("index.html", "offline.html")]:
    if not os.path.exists(p): continue
    s = open(p).read()
    if "<html" not in s.lower(): continue
    s2 = re.sub(r'<script src="/das-safety\.js[^"]*" defer></script>', TAG, s) if "das-safety.js" in s else s.replace("</body>", TAG + "\n</body>", 1)
    if s2 != s: open(p, "w").write(s2); done.append(p)
for p in ["src/routes/__root.jsx", "src/routes/__root.tsx"]:
    if not os.path.exists(p): continue
    s = open(p).read(); jsx = '<script src="/das-safety.js?v=%s" defer />' % C
    if "das-safety.js" in s: s2 = re.sub(r'<script src="/das-safety\.js[^"]*" defer />', jsx, s)
    else: s2 = s.replace("<Scripts />", jsx + "\n        <Scripts />", 1)
    if s2 != s: open(p, "w").write(s2); done.append(p)
print("SAFETY", cfg["id"], done or "NO-INJECTION-POINT")
