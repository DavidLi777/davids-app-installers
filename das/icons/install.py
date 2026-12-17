#!/usr/bin/env python3
# Usage: install.py <set> <base-url>   (run from the app root)
# Replaces every app icon file under public/ (favicons, app icons, apple-touch, maskable, logo images)
# with the official icon set, at each file's own size. Prints what it replaced.
import os, re, struct, sys, urllib.request
SET, BASE = sys.argv[1], sys.argv[2].rstrip("/") + "/" + sys.argv[1]
SIZES = [16, 32, 48, 64, 96, 128, 144, 152, 167, 180, 192, 256, 384, 512, 1024]
cache = {}
def get(name):
    if name not in cache:
        req = urllib.request.Request(BASE + "/" + name, headers={"User-Agent": "curl/8"})
        cache[name] = urllib.request.urlopen(req, timeout=60).read()
    return cache[name]
def png_size(b):
    if b[:8] == b"\x89PNG\r\n\x1a\n": return struct.unpack(">II", b[16:24])
    return None
NAME = re.compile(r"(icon|favicon|apple-touch|maskable|app-logo|logo-\d+|^logo\.|brand-mark|appicon)", re.I)
SKIP = re.compile(r"(qr|davidsapplicationstore|screenshot|og-|social|thumb)", re.I)
done = []
for root, dirs, files in os.walk("public"):
    depth = root.count(os.sep)
    if depth > 2: continue
    rel = root.replace("\\", "/")
    if not (rel in ("public", "public/icons", "public/brand", "public/img", "public/images", "public/assets") ): continue
    for f in files:
        fp = os.path.join(root, f)
        if not NAME.search(f) or SKIP.search(f): continue
        ext = f.lower().rsplit(".", 1)[-1]
        if ext == "ico":
            open(fp, "wb").write(get("favicon.ico")); done.append(fp)
        elif ext == "svg":
            open(fp, "wb").write(get("icon.svg")); done.append(fp)
        elif ext in ("png", "webp", "jpg", "jpeg"):
            b = open(fp, "rb").read(); sz = png_size(b)
            w = sz[0] if sz else 512
            pick = min(SIZES, key=lambda s: (s < w, abs(s - w)))
            data = get(f"s{pick}.png")
            if ext != "png":
                fp2 = fp  # keep the name; browsers sniff PNG content fine
            open(fp, "wb").write(data); done.append(f"{fp}@{pick}")
# Social preview image used by the app (if the page points at one)
for cand in ["public/og.png", "public/og-image.png", "public/social.png", "public/brand/og.png", "public/brand/social.png", "public/icons/og.png"]:
    if os.path.exists(cand):
        open(cand, "wb").write(get("social.png")); done.append(cand)
os.makedirs("public/brand", exist_ok=True)
open("public/brand/social-card.png", "wb").write(get("social.png"))
open("public/brand/app-icon-512.png", "wb").write(get("s512.png"))
print("ICONS", SET, len(done), " ".join(done))
