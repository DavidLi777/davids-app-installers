#!/bin/sh
# pass 2: any-screen CSS v2, share image on the always-working Base44 address. Usage: pass2.sh <base44 host>
set -e
cd /app
curl -fsSL "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$REV/site-kit/hub/ep2/ep-screen.css" -o public/ep-screen.css
python3 - "$1" <<'P'
import re,sys
h=sys.argv[1]; p='public/index.html'; s=open(p).read()
s=re.sub(r'https://everprosperous-[a-z-]+\.everprosperouscompany\.com/share/og\.png','https://'+h+'/share/og.png',s)
s=re.sub(r'<meta property="og:url" content="https://everprosperous-[a-z-]+\.everprosperouscompany\.com/">','<meta property="og:url" content="https://'+h+'/">',s)
s=s.replace('/ep-screen.css?v=1','/ep-screen.css?v=2')
open(p,'w').write(s); print('pass2', h, s.count(h))
P
