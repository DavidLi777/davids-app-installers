#!/usr/bin/env python3
# Usage: all.py <custom-domain> [extra-own-host ...]
# Every mention of this site's own base44.app address (links, share text, canonical, og tags,
# install files, Stripe return fallbacks) becomes https://<custom-domain>. Other sites' addresses are left alone.
import os, re, sys, json
dom = sys.argv[1]; url = "https://" + dom
own = set(sys.argv[2:])
# the site's own hosts: from site.config / commerce.js / manifest / index.html og:url
for p in ["src/site.config.js", "src/lib/commerce.js", "public/manifest.webmanifest", "index.html", "public/index.html"]:
    if os.path.exists(p):
        s = open(p).read()
        for m in re.finditer(r'og:url" content="https://([a-z0-9-]+\.base44\.app)', s): own.add(m.group(1))
        for m in re.finditer(r'(?:"url"|SITE_URL\s*=)\s*:?\s*"https://([a-z0-9-]+\.base44\.app)', s): own.add(m.group(1))
n = 0; files = []
for root, _, fs in os.walk("."):
    if any(x in root for x in ("node_modules", "/.git", "./dist", "/.vite")): continue
    for f in fs:
        if not f.endswith((".js", ".jsx", ".ts", ".html", ".json", ".webmanifest", ".md", ".txt", ".xml", ".css")) or f == "routeTree.gen.ts": continue
        p = os.path.join(root, f)
        try: s = open(p).read()
        except Exception: continue
        t = s
        for h in own: t = t.replace("https://" + h, url).replace("http://" + h, url).replace("//" + h, "//" + dom)
        # endsWith(".base44.app") origin guards also accept the custom domain
        t = t.replace('origin.endsWith(".base44.app") ? origin', '(origin.endsWith(".base44.app") || origin.endsWith(".davidsapplicationstore.com")) ? origin')
        if t != s: open(p, "w").write(t); n += 1; files.append(p)
left = set()
for root, _, fs in os.walk("."):
    if any(x in root for x in ("node_modules", "/.git", "./dist")): continue
    for f in fs:
        if f.endswith((".js", ".jsx", ".html", ".json", ".webmanifest")) and f != "routeTree.gen.ts":
            try: left |= set(re.findall(r'https://([a-z0-9-]+\.base44\.app)', open(os.path.join(root, f), errors="ignore").read()))
            except Exception: pass
print("ALLDOM", dom, "own=", ",".join(sorted(own)), "files=", n, "other_base44_hosts_left=", ",".join(sorted(left))[:300])
