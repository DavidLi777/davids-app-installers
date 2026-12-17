#!/usr/bin/env python3
# The app's own header (inside public/index.html) shows the official icon instead of a drawn logo.
import re
p = "public/index.html"; s = open(p).read(); out = []
IMG = '<img src="/icons/icon-192.png" width="{w}" height="{w}" alt="" style="border-radius:22%;display:inline-block;vertical-align:middle;flex:none">'
def sub_svg(cls):
    global s
    rx = re.compile(r'(class="' + cls + r'"[^>]*>\s*)<svg\b[^>]*>(?:(?!</svg>).){0,1500}</svg>', re.S)
    def f(m):
        w = re.search(r'width="(\d+)"', m.group(0)); return m.group(1) + IMG.format(w=(w.group(1) if w else "28"))
    s, k = rx.subn(f, s); 
    if k: out.append(f"{cls}-svg:{k}")
for c in ["brand", "logo", "app-logo", "brandmark"]: sub_svg(c)
if re.search(r'class="brand"[^>]*><i></i>', s) and "/*brandicon*/" not in s:
    s = s.replace("</head>", '<style>/*brandicon*/.brand i{background:url(/icons/icon-192.png) center/cover no-repeat!important;border-radius:22%!important}.brand i::after,.brand i::before{display:none!important}</style></head>', 1); out.append("brand-i")
s2 = re.sub(r'(APPICON=\([^)]*\)=>\{)(?!return "/icons)', r'\1return "/icons/icon-192.png";', s, count=1)
if s2 != s: s = s2; out.append("APPICON")
open(p, "w").write(s); print("INNERBRAND", ",".join(out) or "none")
