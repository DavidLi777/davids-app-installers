#!/usr/bin/env python3
# Link previews use the 1200x630 share card (the official icon on its own background).
import re, os, sys
url = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else None
for p in ["src/routes/__root.jsx", "src/routes/__root.tsx"]:
    if not os.path.exists(p): continue
    s = open(p).read(); o = s
    s = s.replace('{ property: "og:image", content: `${SITE.url}/icons/icon-512.png` }', '{ property: "og:image", content: `${SITE.url}/brand/social-card.png` }')
    s = s.replace('{ name: "twitter:image", content: `${SITE.url}/icons/icon-512.png` }', '{ name: "twitter:image", content: `${SITE.url}/brand/social-card.png` }')
    s = s.replace('{ property: "og:image:width", content: "512" }', '{ property: "og:image:width", content: "1200" }').replace('{ property: "og:image:height", content: "512" }', '{ property: "og:image:height", content: "630" }')
    s = s.replace('{ name: "twitter:card", content: "summary" }', '{ name: "twitter:card", content: "summary_large_image" }')
    if "og:image" not in s and url:
        a = '{ name: "apple-mobile-web-app-title"'
        i = s.find(a)
        if i > 0:
            j = s.find("\n", i)
            add = ('\n      { property: "og:type", content: "website" },\n      { property: "og:url", content: "%s" },\n      { property: "og:image", content: "%s/brand/social-card.png" },\n      { property: "og:image:width", content: "1200" },\n      { property: "og:image:height", content: "630" },\n      { name: "twitter:card", content: "summary_large_image" },\n      { name: "twitter:image", content: "%s/brand/social-card.png" },' % (url, url, url))
            s = s[:j] + add + s[j:]
    if s != o: open(p, "w").write(s); print("OGCARD", p)
for root, dirs, files in os.walk("public"):
    if root.count(os.sep) > 2: continue
    for f in files:
        if not f.endswith(".html"): continue
        fp = os.path.join(root, f); s = open(fp, errors="ignore").read(); o = s
        if url: s = re.sub(r'(property="og:image" content=")[^"]*(")', r'\g<1>' + url + r'/brand/social-card.png\2', s)
        s = re.sub(r'(name="twitter:card" content=")summary(")', r'\1summary_large_image\2', s)
        if url: s = re.sub(r'(name="twitter:image" content=")[^"]*(")', r'\g<1>' + url + r'/brand/social-card.png\2', s)
        if s != o: open(fp, "w").write(s); print("OGCARD", fp)
print("OGCARD done")
