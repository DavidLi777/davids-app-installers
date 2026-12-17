#!/usr/bin/env python3
# The site header, sign-in pages and browser tab always use the app's official icon (/icons/...),
# not a generated logo variant.
import os, re
out = []
if not (os.path.exists("public/icons/icon-192.png") and os.path.exists("public/icons/favicon-32.png")):
    print("OFFICON skip (no icons)"); raise SystemExit
for p in ["src/site2/Layout.jsx", "src/components/auth/AuthLayout.jsx"]:
    if not os.path.exists(p): continue
    s = open(p).read(); n = s.count("src={logoSrc(logo)}")
    if n:
        s = s.replace("src={logoSrc(logo)}", 'src="/icons/icon-192.png"')
        open(p, "w").write(s); out.append(f"{p}:{n}")
p = "src/site2/brand.js"
if os.path.exists(p):
    s = open(p).read()
    if "link.href = logoSrc(v);" in s:
        s = s.replace("link.href = logoSrc(v);", 'link.type = "image/png"; link.href = "/icons/favicon-32.png";')
        open(p, "w").write(s); out.append("brand")
print("OFFICON", ",".join(out) or "none")
