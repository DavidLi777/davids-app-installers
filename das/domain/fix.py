#!/usr/bin/env python3
# Usage: fix.py <slug> [custom-domain]
# 1) Checkout may return visitors to the site's own custom domain (not only *.base44.app).
# 2) With a domain given, the site's canonical address (SITE.url / SITE_URL) becomes https://<domain>.
import os, re, sys
slug = sys.argv[1]
dom = sys.argv[2] if len(sys.argv) > 2 else ""
hosts = {slug + ".base44.app"}
out = []
p = "src/lib/commerce-fns.js"
if os.path.exists(p):
    s = open(p).read()
    a = 'u.hostname.endsWith(".base44.app")'
    if a in s and "davidsapplicationstore.com" not in s:
        s = s.replace(a, '(u.hostname.endsWith(".base44.app") || u.hostname.endsWith(".davidsapplicationstore.com") || u.hostname === "davidsapplicationstore.com" || u.hostname.endsWith(".davidsmediaempire.com"))', 1)
        open(p, "w").write(s); out.append("origin")
if dom:
    url = "https://" + dom
    for p in ["src/site.config.js", "src/lib/commerce.js"]:
        if os.path.exists(p):
            m = re.search(r'https://([a-z0-9-]+\.base44\.app)', open(p).read())
            if m: hosts.add(m.group(1))
    for p, rx in [("src/site.config.js", r'("url":\s*)"https://[^"]+"'), ("src/lib/commerce.js", r'(export const SITE_URL = )"https://[^"]+"')]:
        if os.path.exists(p):
            s = open(p).read(); t = re.sub(rx, lambda m: m.group(1) + '"' + url + '"', s, count=1)
            if t != s: open(p, "w").write(t); out.append(p.split("/")[-1])
    # static pages: canonical / og:url / og:image that point at the old base44 address
    for p in ["public/index.html"]:
        if os.path.exists(p):
            s = open(p).read()
            t = s
            for h in hosts: t = t.replace('https://' + h, url)
            if t != s: open(p, "w").write(t); out.append("index.html")
print("DOMAIN", dom or "-", ",".join(out) or "none")
