#!/bin/bash
# Usage: apply.sh <set> <commit>   (run from the app root)
# Puts the official icon set everywhere the site shows an icon: favicons, app icons, header logos,
# the manifest, and the link-preview (Open Graph / Twitter) image.
set -e
SET=$1; C=$2; B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/icons
for f in install.py officon.py innerbrand.py; do curl -sfL $B/$f -o /tmp/$f; done
python3 /tmp/install.py $SET $B
[ -f public/favicon.ico ] || { curl -sfL $B/$SET/favicon.ico -o public/favicon.ico; echo "added public/favicon.ico"; }
mkdir -p public/icons; curl -sfL $B/$SET/icon.svg -o public/icons/icon.svg
python3 /tmp/officon.py
[ -f public/index.html ] && python3 /tmp/innerbrand.py || true
python3 - <<'P'
import re, os
url = None
if os.path.exists("src/site.config.js"):
    m = re.search(r'"url":\s*"([^"]+)"', open("src/site.config.js").read()); url = m and m.group(1).rstrip("/")
for p in ["src/routes/__root.jsx", "src/routes/__root.tsx"]:
    if not os.path.exists(p): continue
    s = open(p).read(); o = s
    og = '{ property: "og:image", content: `${SITE.url}/icons/icon-512.png` },'
    if og in s and "twitter:image" not in s:
        s = s.replace(og, og + '\n      { property: "og:image:width", content: "512" },\n      { property: "og:image:height", content: "512" },\n      { property: "og:image:alt", content: `${SITE.name} logo` },\n      { name: "twitter:image", content: `${SITE.url}/icons/icon-512.png` },', 1)
    a = '{ rel: "icon", type: "image/png", sizes: "32x32"'
    if a in s and '"/favicon.ico"' not in s:
        s = s.replace(a, '{ rel: "icon", href: "/favicon.ico", sizes: "any" },\n      ' + a, 1)
    if s != o: open(p, "w").write(s); print("HEAD", p, "updated")
    else: print("HEAD", p, "ok")
# Static pages: share image on the site's own address
for root, dirs, files in os.walk("public"):
    if root.count(os.sep) > 2: continue
    for f in files:
        if not f.endswith(".html"): continue
        fp = os.path.join(root, f); s = open(fp, errors="ignore").read(); o = s
        if url: s = re.sub(r'(property="og:image" content=")[^"]*(")', r'\g<1>' + url + r'/icons/icon-512.png\2', s)
        if s != o: open(fp, "w").write(s); print("STATIC", fp)
# Other routes that set their own share image
for root, dirs, files in os.walk("src"):
    for f in files:
        if f.endswith((".jsx", ".tsx", ".js", ".ts")):
            fp = os.path.join(root, f); s = open(fp, errors="ignore").read()
            for m in re.finditer(r'og:image"[^}]{0,140}', s):
                if "/icons/icon-512.png" not in m.group(0): print("OTHER-OG", fp, m.group(0)[:140])
P
echo DONE
