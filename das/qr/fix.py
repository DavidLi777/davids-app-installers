#!/usr/bin/env python3
# Keeps the davidsapplicationstore.com QR code square everywhere (never squished by a flex row).
import re, os
out = []
p = "src/site2/Layout.jsx"
if os.path.exists(p):
    s = open(p).read()
    old = re.search(r'<a className="qrbox"[^\n]*\n\s*<img src="/brand/davidsapplicationstore-qr\.png"[^\n]*\n', s)
    if old and "aspectRatio" not in old.group(0):
        new = ('<a className="qrbox" href={STORE_URL} target="_blank" rel="noopener noreferrer" style={{ width: size + 28, height: "auto", aspectRatio: "1 / 1", flex: "0 0 auto", maxWidth: "70vw", boxSizing: "border-box" }}>\n'
               '      <img src="/brand/davidsapplicationstore-qr.png" width={size} height={size} alt="QR code for davidsapplicationstore.com" style={{ imageRendering: "pixelated", display: "block", width: "100%", height: "auto", aspectRatio: "1 / 1", objectFit: "contain" }} />\n')
        s = s[:old.start()] + new + s[old.end():]
        open(p, "w").write(s); out.append("layout")
p = "src/site2/site.css"
if os.path.exists(p):
    s = open(p).read()
    if ".qrbox{flex-shrink:0" not in s:
        s += "\n.qrbox{flex-shrink:0;aspect-ratio:1/1;box-sizing:border-box}\n.qrbox img{display:block;aspect-ratio:1/1;object-fit:contain;max-width:100%;height:auto}\n"
        open(p, "w").write(s); out.append("css")
# Static pages under public/ that show the QR image: same rule.
for root, _, files in os.walk("public"):
    for f in files:
        if not f.endswith((".html", ".css")): continue
        fp = os.path.join(root, f)
        s = open(fp, errors="ignore").read()
        if "davidsapplicationstore-qr" in s and "/*qrfix*/" not in s:
            rule = "/*qrfix*/img[src*=\"davidsapplicationstore-qr\"]{aspect-ratio:1/1!important;object-fit:contain!important;flex:0 0 auto!important;height:auto!important;max-width:100%}"
            if f.endswith(".css"):
                s += "\n" + rule + "\n"
            elif "</head>" in s:
                s = s.replace("</head>", "<style>" + rule + "</style></head>", 1)
            else:
                continue
            open(fp, "w").write(s); out.append(fp)
# JS that builds the QR (public/kit/*.js etc.): inject the same rule once at load.
for root, _, files in os.walk("public"):
    for f in files:
        if not f.endswith(".js"): continue
        fp = os.path.join(root, f)
        s = open(fp, errors="ignore").read()
        if "davidsapplicationstore-qr" in s and "/*qrfix*/" not in s:
            s = ("/*qrfix*/(function(){try{var st=document.createElement('style');st.textContent='img[src*=\"davidsapplicationstore-qr\"]{aspect-ratio:1/1!important;object-fit:contain!important;flex:0 0 auto!important;height:auto!important;max-width:100%}';(document.head||document.documentElement).appendChild(st)}catch(e){}})();\n") + s
            open(fp, "w").write(s); out.append(fp)
print("QR", ",".join(out) or "none")
