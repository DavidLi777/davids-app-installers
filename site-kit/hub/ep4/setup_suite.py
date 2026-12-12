#!/usr/bin/env python3
"""Add the EverProsperous platform suite to an EP site. Run from the app root with the kit folder as argv[1]. Safe to run twice."""
import os, re, shutil, sys
K = sys.argv[1]
for f in ["public/ep-suite.js", "public/ep-pay.js", "public/ep-qr.png", "src/routes/api/ep-suite.js", "base44/entities/EpGift.jsonc", "base44/entities/EpPresence.jsonc"]:
    os.makedirs(os.path.dirname(f), exist_ok=True); shutil.copy(os.path.join(K, f), f)
p = "src/lib/ep-stripe.server.js"; s = open(p).read()
a = 'const days = g.plan === "yearly" ? 365 : 30;'
if a in s: s = s.replace(a, 'const days = g.plan === "lifetime" ? 36500 : g.plan === "yearly" ? 365 : 30; // EP-SUITE lifetime gifts'); open(p, "w").write(s)
elif "EP-SUITE lifetime" not in s: sys.exit("gift days line not found")
p = "public/index.html"; s = open(p, encoding="utf-8").read()
s = re.sub(r'<script src="/ep-suite\.js[^"]*"></script>', "", s)
m = re.search(r'<script src="/ep-pay\.js(\?v=\d+)?"', s)
if not m: sys.exit("ep-pay tag not found")
s = s[:m.start()] + '<script src="/ep-suite.js?v=2"></script>' + '<script src="/ep-pay.js?v=3"' + s[m.end():]
open(p, "w", encoding="utf-8").write(s)
print("EP-SUITE ok")
