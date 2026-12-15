#!/usr/bin/env python3
# EP-ICON81: apply the icon chosen with ☆ in the hub Icon Studio to the whole website, as static files:
# tab icons (favicon.ico, 32/192 PNG), home-screen icon (apple-touch-icon), app manifest, search-result favicon,
# Open Graph / Twitter link-preview image (1200×630), structured-data logo and the logo shown in the page itself.
# Also: referral links to every EverProsperous site, American spelling, updated Developer-page pictures.
#   python3 i81.py <kit_dir> <site_id> <newer|orig>
import json, os, re, struct, sys, urllib.request, shutil, subprocess
K, SID, KIND = sys.argv[1], sys.argv[2], sys.argv[3]
HUB = "https://everprosperous-business-studios.base44.app/api/ep-site-icon?site=" + SID
log = []
def get(u, raw=True):
    b = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "curl/8"}), timeout=60).read()
    return b if raw else b.decode("utf-8", "ignore")
idx = open("public/index.html").read()
meta = json.loads(get(HUB + "&meta=1", False))
if meta.get("set"):
    ver = re.sub(r"\D", "", meta.get("updated", ""))[:14] or "1"
    png = {z: get(HUB + "&s=%d&v=%s" % (z, ver)) for z in (32, 180, 192, 512)}
    og = get(HUB + "&f=og&v=" + ver)
    svg = get(HUB + "&f=svg&v=" + ver).decode("utf-8", "ignore")
    for z, b in png.items():
        if b[:8] != b"\x89PNG\r\n\x1a\n": sys.exit("bad png %d" % z)
    if og[:8] != b"\x89PNG\r\n\x1a\n": og = png[512]
    os.makedirs("public/share", exist_ok=True)
    W = lambda p, b: open(p, "wb").write(b)
    W("public/share/icon.png", png[512]); W("public/share/og.png", og)
    W("public/icon-32.png", png[32]); W("public/apple-touch-icon.png", png[180]); W("public/icon-192.png", png[192]); W("public/icon-512.png", png[512])
    W("public/favicon.ico", struct.pack("<HHH", 0, 1, 1) + struct.pack("<BBBBHHII", 32, 32, 0, 0, 1, 32, len(png[32]), 22) + png[32])
    if svg.lstrip().startswith("<svg"): open("public/icon.svg", "w").write(svg)
    for f in ("public/share/icon.b64", "public/share/og.b64"):
        if os.path.exists(f): os.remove(f)
    v = "?v=" + ver
    # origin of this site, from its own Open Graph tags
    m = re.search(r'property="og:url" content="(https://[^/"]+)', idx) or re.search(r'content="(https://[^/"]+)/share/og\.png', idx) or re.search(r'content="(https://[^/"]+)[^"]*" property="og:url"', idx)
    origin = m.group(1) if m else ""
    ogurl = origin + "/share/og.png" + v
    # Open Graph / Twitter preview image
    idx = re.sub(r'(<meta[^>]*property="og:image"[^>]*content=")[^"]*(")', lambda mm: mm.group(1) + ogurl + mm.group(2), idx)
    idx = re.sub(r'(<meta[^>]*content=")[^"]*("[^>]*property="og:image")', lambda mm: mm.group(1) + ogurl + mm.group(2), idx)
    idx = re.sub(r'(<meta[^>]*name="twitter:image"[^>]*content=")[^"]*(")', lambda mm: mm.group(1) + ogurl + mm.group(2), idx)
    idx = re.sub(r'(<meta[^>]*content=")[^"]*("[^>]*name="twitter:image")', lambda mm: mm.group(1) + ogurl + mm.group(2), idx)
    if 'property="og:image"' not in idx and origin:
        idx = idx.replace("</head>", '<meta property="og:image" content="%s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="%s"></head>' % (ogurl, ogurl), 1)
    if 'og:image:width' not in idx:
        idx = re.sub(r'(<meta[^>]*property="og:image"[^>]*>)', r'\1<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">', idx, 1)
    if 'og:image:type' not in idx:
        idx = re.sub(r'(<meta[^>]*property="og:image"[^>]*>)', r'\1<meta property="og:image:type" content="image/png">', idx, 1)
    # tab / home-screen icons: static files (search engines and link previews read these)
    idx = idx.replace('href="/api/ep-icon?s=32"', 'href="/icon-32.png%s"' % v).replace('href="/api/ep-icon?s=192"', 'href="/icon-192.png%s"' % v).replace('href="/api/ep-icon?s=180"', 'href="/apple-touch-icon.png%s"' % v)
    idx = re.sub(r'(href="/(?:icon-32|icon-192|apple-touch-icon)\.png)\?v=\d+', r'\1' + v, idx)
    if 'rel="shortcut icon"' not in idx and 'href="/favicon.ico' not in idx:
        idx = idx.replace("</head>", '<link rel="shortcut icon" href="/favicon.ico%s"></head>' % v, 1)
    else:
        idx = re.sub(r'href="/favicon\.ico(\?v=\d+)?"', 'href="/favicon.ico%s"' % v, idx)
    # structured data logo / image
    idx = re.sub(r'("(?:logo|image)"\s*:\s*")https://[^"]+?/(?:share/(?:icon|og)\.png|icon-512\.png|api/ep-icon[^"]*)(")', lambda mm: mm.group(1) + origin + "/share/icon.png" + v + mm.group(2), idx)
    # the logo shown in the page itself (header, footer): the first picture inside every brand mark
    inner = re.sub(r"^\s*<svg[^>]*>|</svg>\s*$", "", svg.strip())
    vb = (re.search(r'viewBox="([^"]+)"', svg) or [None, "0 0 512 512"])[1]
    inner = re.sub(r'id="([^"]+)"', r'id="epb-\1"', inner); inner = re.sub(r'url\(#([^)]+)\)', r'url(#epb-\1)', inner); inner = re.sub(r'href="#([^"]+)"', r'href="#epb-\1"', inner)
    def _logo(attrs):
        keep = " ".join(m.group(0) for m in re.finditer(r'\b(?:width|height|class|style)="[^"]*"', attrs))
        return '<svg %s viewBox="%s" aria-hidden="true" data-ep-logo="1" preserveAspectRatio="xMidYMid meet">%s</svg>' % (keep, vb, inner)
    BR = r'(<(?:a|div|span)\b[^>]*\bclass="(?:[^"]*\s)?(?:brand|brand-mark|brand-logo|logo|logo-mark|nav-brand|site-logo)(?:\s[^"]*)?"[^>]*>\s*)<svg\b([^>]*)>.*?</svg>'
    idx, c1 = re.subn(BR, lambda mm: mm.group(1) + _logo(mm.group(2)), idx, flags=re.S)
    c2 = 0
    # sites built on the window.APP template: header/footer logo and the phone-install icons made at runtime
    def _appicon(mm):
        return mm.group(1) + _logo(mm.group(2)).replace("`", "") + mm.group(3)
    idx, c3 = re.subn(r'(window\.APP=\{.*?\bicon:`)<svg\b([^>]*)>.*?</svg>(`)', _appicon, idx, count=1, flags=re.S)
    c2 += c3
    if "function pwa(" in idx:
        idx, n1 = re.subn(r"icons:\[\{src:png\(192\).*?image/svg\+xml'\}\]", "icons:[{src:'/icon-192.png%s',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/icon-512.png%s',sizes:'512x512',type:'image/png',purpose:'any maskable'}]" % (v, v), idx, count=1, flags=re.S)
        idx, n2 = re.subn(r"ap\.href=png\(180\)", "ap.href='/apple-touch-icon.png%s'" % v, idx, count=1)
        if n1 or n2: log.append("pwa:%d%d" % (n1, n2))
    # brand tile drawn as <span class="mk"> (a blue square with a white glyph): the chosen icon replaces the whole tile
    idx, c4 = re.subn(r'<span class="mk">\s*<svg\b[^>]*>.*?</svg>\s*</span>', lambda mm: _logo('width="34" height="34" style="border-radius:9px;flex:none;display:block"'), idx, flags=re.S)
    c2 += c4
    # brand logo drawn by a script helper: LOGO = (s = 28) => `<svg ...>`
    idx, c5 = re.subn(r'(\bLOGO\s*=\s*\([^)]*\)\s*=>\s*`)<svg\b([^>]*)>.*?</svg>(`)', lambda mm: mm.group(1) + _logo(mm.group(2)) + mm.group(3), idx, count=1, flags=re.S)
    c2 += c5
    if c1 or c2: log.append("page-logo:%d" % (c1 + c2))
    # original sites draw their brand marks from UX_CFG.appIconSvg
    m2 = re.search(r"window\.UX_CFG=(\{)", idx)
    if m2:
        st = m2.start(1)
        cfg, end = json.JSONDecoder().raw_decode(idx[st:])
        s0 = svg.strip()
        if s0.startswith("<svg"):
            head, rest = s0.split(">", 1)
            head = re.sub(r'\s(width|height)="[^"]*"', "", head).replace("<svg", '<svg width="1024" height="1024"', 1)
            cfg["appIconSvg"] = head + ">" + rest
        idx = idx[:st] + json.dumps(cfg, ensure_ascii=False).replace("</", "<\\/") + idx[st + end:]
        log.append("ux-brand")
    # app manifests
    for mf in ("public/manifest.webmanifest", "public/manifest.json"):
        if os.path.exists(mf):
            try:
                M = json.load(open(mf))
                M["icons"] = [{"src": "/icon-192.png" + v, "sizes": "192x192", "type": "image/png", "purpose": "any"}, {"src": "/icon-512.png" + v, "sizes": "512x512", "type": "image/png", "purpose": "any"}, {"src": "/icon-512.png" + v, "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]
                json.dump(M, open(mf, "w"), indent=2); log.append(os.path.basename(mf))
            except Exception as e: log.append("manifest-err")
    log.append("icon:" + meta.get("name", "")[:40])
else:
    log.append("no-star (original icon kept)")
open("public/index.html", "w").write(idx)
# referral links reach every EverProsperous site (both address styles)
for f in ("public/ep-aff.js",):
    if os.path.exists(f):
        t = open(f).read(); t2 = t.replace(r"/^everprosperous-[a-z0-9-]+\.base44\.app$/i.test(host)", r"/^ever-?prosperous-[a-z0-9-]+\.base44\.app$/i.test(host)")
        if t2 != t: open(f, "w").write(t2); log.append("ref-fix")
# American spelling
for f in ["public/index.html"] + [os.path.join("public", x) for x in os.listdir("public") if x.endswith(".js")]:
    t = open(f).read(); t2 = t.replace("Stripe catalogue", "Stripe catalog")
    if t2 != t: open(f, "w").write(t2)
subprocess.run(["python3", os.path.join(K, "amspell.py"), "public/index.html"] + [os.path.join("public", x) for x in os.listdir("public") if x.endswith(".js")], capture_output=True)
# Developer page pictures (magnet, symmetric gear, new pictures)
if KIND == "newer" and os.path.exists("public/ep-icons.js"):
    shutil.copy(os.path.join(K, "ep-icons.js"), "public/ep-icons.js")
    p = open("public/ep-icons.html").read(); p = re.sub(r"/ep-icons\.js\?v=\d+", "/ep-icons.js?v=5", p); open("public/ep-icons.html", "w").write(p); log.append("devicons")
print("EP-ICON81", SID, KIND, " ".join(log))
