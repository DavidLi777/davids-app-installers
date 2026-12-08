#!/usr/bin/env python3
"""EverProsperous: any screen, any orientation. Installs public/ep-fit.js (downloaded beside this script)
and loads it from the page; normalises the viewport tag. Safe to run twice."""
import re, sys
p = "public/index.html"
s = open(p).read()
vp = '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">'
tags = re.findall(r'<meta name="viewport"[^>]*>', s)
if tags:
    s = s.replace(tags[0], vp, 1)
    for t in tags[1:]: s = s.replace(t, "", 1)
else:
    s = re.sub(r"<head[^>]*>", lambda m: m.group(0) + "\n" + vp, s, count=1)
s = s.replace("/ep-fit.js?v=1", "/ep-fit.js?v=3").replace("/ep-fit.js?v=2", "/ep-fit.js?v=3")
if "/ep-fit.js" not in s:
    i = s.rfind("</body>")
    if i < 0: sys.exit("no </body>")
    s = s[:i] + '<script src="/ep-fit.js?v=3" defer></script>\n' + s[i:]
open(p, "w").write(s)
print("fit ok, viewport tags:", len(re.findall(r'<meta name="viewport"', s)))
