#!/usr/bin/env python3
# verify.py <set>=<site url> ... : checks the live icon files and share tags against the official set.
import sys, re, hashlib, urllib.request, random
B = "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/" + sys.argv[1] + "/das/icons/"
def get(u):
    r = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (compatible; facebookexternalhit/1.1)"})
    return urllib.request.urlopen(r, timeout=40).read()
md = lambda b: hashlib.md5(b).hexdigest()[:8]
for arg in sys.argv[2:]:
    s, url = arg.split("=", 1); url = url.rstrip("/")
    ref = {n: md(get(B + s + "/" + n)) for n in ["s32.png", "s180.png", "s192.png", "s512.png", "social.png", "favicon.ico"]}
    nc = "?nc=%d" % random.randint(1, 10**9)
    html = get(url + "/" + nc).decode("utf8", "ignore")
    out = []
    for path, want in [("/icons/favicon-32.png", "s32.png"), ("/icons/apple-touch-icon.png", "s180.png"), ("/icons/icon-192.png", "s192.png"), ("/icons/icon-512.png", "s512.png"), ("/brand/social-card.png", "social.png"), ("/favicon.ico", "favicon.ico")]:
        try: got = md(get(url + path + nc)); out.append(f"{path}:{'OK' if got == ref[want] else 'DIFF'}")
        except Exception as e: out.append(f"{path}:ERR")
    og = re.findall(r'<meta[^>]+property="og:image"[^>]+content="([^"]+)"|<meta[^>]+content="([^"]+)"[^>]+property="og:image"', html)
    tw = re.findall(r'name="twitter:image"[^>]+content="([^"]+)"', html)
    ic = re.findall(r'<link[^>]+rel="(?:shortcut )?icon"[^>]*href="([^"]+)"', html)
    print(s, url, " ".join(out)); print("   og:", [a or b for a, b in og], "tw:", tw, "icons:", ic)
