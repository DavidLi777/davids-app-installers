#!/bin/sh
# usage (app root): contact.sh <commit>
set -e
cd /app
curl -fsSL https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$1/site-kit/hub/ep4/ep-contact.js -o public/ep-contact.js
python3 - <<'P'
p = "public/index.html"; s = open(p, encoding="utf-8").read()
tag = '<script src="/ep-contact.js?v=1" defer></script>'
if tag not in s:
    i = s.lower().rfind("</body>"); s = (s[:i] + tag + s[i:]) if i >= 0 else s + tag
    open(p, "w", encoding="utf-8").write(s)
print("contact", s.count(tag))
P
