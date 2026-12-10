import json, re, sys, html
def page(s, src):
    for a, b in s.get("patches", []):
        if a not in src: raise SystemExit(f"patch not found in {s['key']}: {a[:60]}")
        src = src.replace(a, b, 1)
    url = f"https://{s['key']}.base44.app"
    # drop the app's own icon/manifest links (they pointed at Claude files), but keep ones its scripts update by id
    out = re.sub(r'<link(?![^>]*\bid=)[^>]+rel=["\'](?:icon|shortcut icon|apple-touch-icon|manifest)["\'][^>]*>\s*', "", src, flags=re.I)
    esc = html.escape
    head = (f'<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/favicon.ico" sizes="any">'
            f'<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">'
            f'<meta name="apple-mobile-web-app-title" content="{esc(s["name"])}"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">')
    if not re.search(r'name=["\']theme-color', out): head += f'<meta name="theme-color" content="{s["color"]}">'
    if not re.search(r'name=["\']description', out): head += f'<meta name="description" content="{esc(s["description"])}">'
    if not re.search(r'property=["\']og:', out):
        head += (f'<meta property="og:title" content="{esc(s["name"] + " — " + s["tagline"])}"><meta property="og:description" content="{esc(s["description"])}">'
                 f'<meta property="og:url" content="{url}/"><meta property="og:type" content="website"><meta property="og:image" content="{url}/icons/icon-512.png">'
                 f'<meta name="twitter:card" content="summary">')
    m = re.search(r'<meta[^>]+charset[^>]*>', out, re.I)
    if m: out = out[:m.end()] + head + out[m.end():]
    else: out = re.sub(r'<head[^>]*>', lambda x: x.group(0) + head, out, count=1, flags=re.I)
    kit = {k: s[k] for k in ("name", "key", "tagline", "description", "chips", "share")}
    kit["freeNote"] = s["free"]
    if s.get("hostWelcome"): kit["hostWelcome"] = s["hostWelcome"]
    tail = f'<script>window.KIT_SITE={json.dumps(kit, ensure_ascii=False)};</script><script src="/kit/shell.js?v=3"></script>\n'
    if s.get("adapter"): tail += '<script>' + s["adapter"] + '</script>\n'
    if s.get("noWelcome"): tail = tail.replace('"share":', '"welcome": false, "share":', 1)
    i = out.lower().rfind("</body>")
    out = out[:i] + tail + out[i:] if i >= 0 else out + tail
    return out

if __name__ == "__main__":
    s = json.load(open(sys.argv[1], encoding="utf8"))
    sys.stdout.write(page(s, open(sys.argv[2], encoding="utf8").read()))
