set -e
cd /tmp && rm -rf dry && mkdir dry && cp raw/* dry/ 2>/dev/null; cp /home/user/public/ep/ep-aff-content-74.js dry/HUBcontent.js 2>/dev/null || true
for f in ep-partner.html ep-command.html index.html ep-aff-content.js ep-aff.js; do cp ~/public/$f dry/HUB_$f 2>/dev/null || cp $PWD/public/$f dry/HUB_$f 2>/dev/null || true; done
