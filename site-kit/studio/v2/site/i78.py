#!/usr/bin/env python3
# EP-ICON78: live website icon follows the ☆ choice in the hub Icon Studio; newer sites get 20 one-of-a-kind icons.
#   python3 i78.py <kit_dir> <site_id> <newer|orig|hub> [slug]
import base64, json, os, re, shutil, sys
K, SID, KIND = sys.argv[1], sys.argv[2], sys.argv[3]
SLUG = sys.argv[4] if len(sys.argv) > 4 else ""
log = []
idx = open("public/index.html").read()
if KIND == "newer":
    fb = {"32": "/favicon.ico", "180": "/apple-touch-icon.png", "192": "/icon-192.png", "512": "/icon-512.png", "svg": "/icon.svg"}
else:
    m = re.search(r'<link rel="icon" type="image/svg\+xml" href="data:image/svg\+xml;base64,([A-Za-z0-9+/=]+)">', idx)
    if m:
        open("public/ep-brand-icon.svg", "wb").write(base64.b64decode(m.group(1)))
    png = "/share/icon.png" if os.path.exists("public/share/icon.png") else "/favicon.ico"
    fb = {"32": png, "180": png, "192": png, "512": png, "svg": "/ep-brand-icon.svg" if m or os.path.exists("public/ep-brand-icon.svg") else png}
srv = open(os.path.join(K, "ep-icon.server.js")).read().replace("__EP_SITE_ID__", SID).replace("__EP_FALLBACK__", json.dumps(fb))
open("src/lib/ep-icon.server.js", "w").write(srv); log.append("server")
if not os.path.exists("src/routes/api/ep-icon.js"):
    shutil.copy(os.path.join(K, "ep-icon.route.js"), "src/routes/api/ep-icon.js"); log.append("route")
if not os.path.exists("base44/entities/EpSiteIcon.jsonc"):
    shutil.copy(os.path.join(K, "EpSiteIcon.jsonc"), "base44/entities/EpSiteIcon.jsonc"); log.append("entity")
if KIND != "newer" and "EP-LIVE-ICON" not in idx:
    idx = re.sub(r'<link rel="icon" type="image/svg\+xml" href="data:image/svg\+xml;base64,[A-Za-z0-9+/=]+">', '<link rel="icon" type="image/png" sizes="32x32" href="/api/ep-icon?s=32">', idx, 1)
    idx = re.sub(r'<link rel="icon" type="image/png" sizes="512x512" href="[^"]*share/icon\.png">', '<link rel="icon" type="image/png" sizes="192x192" href="/api/ep-icon?s=192">', idx, 1)
    idx = re.sub(r'<link rel="apple-touch-icon" href="[^"]*share/icon\.png">', '<link rel="apple-touch-icon" href="/api/ep-icon?s=180">', idx, 1)
    log.append("links:%d" % idx.count("/api/ep-icon?s="))
if "EP-LIVE-ICON" not in idx:
    js = ("<script>/*EP-LIVE-ICON*/(function(){function go(j){if(!j||!j.set||j.source!=='hub')return;window.__epLiveIcon=1;var v='&v='+encodeURIComponent(j.updated||'');"
          "[].slice.call(document.querySelectorAll('link[data-ux]')).forEach(function(l){l.remove()});"
          "[].slice.call(document.querySelectorAll('link[rel=\"icon\"],link[rel=\"apple-touch-icon\"]')).forEach(function(l){var s=l.rel==='apple-touch-icon'?180:(/32/.test(l.sizes&&l.sizes.value||'')||/s=32/.test(l.href)?32:192);l.href='/api/ep-icon?s='+s+v});"
          "var M=window.__uxMan;if(M&&M.m){M.m.icons=[{src:location.origin+'/api/ep-icon?s=192'+v,sizes:'192x192',type:'image/png'},{src:location.origin+'/api/ep-icon?s=512'+v,sizes:'512x512',type:'image/png',purpose:'any maskable'}];M.l.href=URL.createObjectURL(new Blob([JSON.stringify(M.m)],{type:'application/manifest+json'}))}}"
          "fetch('/api/ep-icon?meta=1',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){window.__epIconMeta=j;go(j);window.addEventListener('load',function(){setTimeout(function(){go(j)},400)})}).catch(function(){})})();</script>")
    idx = idx.replace("</head>", js + "</head>", 1); log.append("live-script")
if "function applyIcon(){var ic=chosenIcon();" in idx:
    idx = idx.replace("function applyIcon(){var ic=chosenIcon();", "function applyIcon(){if(window.__epLiveIcon)return;var ic=chosenIcon();", 1); log.append("applyIcon")
if KIND == "newer":
    shutil.copy(os.path.join(K, "ep-icons.js"), "public/ep-icons.js")
    U = json.load(open(os.path.join(K, "uniq.json")))
    p = open("public/ep-icons.html").read()
    m = re.search(r"window\.EPICON_SITE=(\{.*?\})</script>", p)
    site = json.loads(m.group(1))
    SLUG = SLUG or site.get("slug", "")
    if SLUG == "preventive-maintenance-new": site["motifs"] = ["wrenchgear", "calendar", "gear"]
    if SLUG == "packing-slips": site["motifs"] = ["packslip", "package", "barcode"]
    site["uniq"] = U[SLUG]
    p = p[:m.start(1)] + json.dumps(site) + p[m.end(1):]
    p = re.sub(r'/ep-icons\.js\?v=\d+', '/ep-icons.js?v=3', p)
    open("public/ep-icons.html", "w").write(p); log.append("uniq20")
open("public/index.html", "w").write(idx)
print("EP-ICON78", SID, KIND, SLUG, " ".join(log))
