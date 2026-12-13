#!/bin/bash
set -e
curl -sfL -A curl/8 "https://everprosperous-business-studios.base44.app/ep/ep-aff-content-74.js?v=76$RANDOM" -o /tmp/cat.js
grep -q '"quickstart"' /tmp/cat.js
python3 -c "
import re;s=open('/tmp/cat.js').read()
assert re.findall(r'\"id\": 16, \"name\": \"EverProsperous Inventory\".{0,400}?\"price\": (\d+)',s)==['24']"
node --check /tmp/cat.js
if cmp -s /tmp/cat.js public/ep-aff-content.js; then echo "CAT SAME"; else cp /tmp/cat.js public/ep-aff-content.js; echo "CAT UPDATED"; fi
sed -i "s/ep-aff-content.js?v=75/ep-aff-content.js?v=76/g" public/ep-partner.html public/index.html; grep -c "ep-aff-content.js?v=76" public/ep-partner.html || true
grep -q "EP-PRICE76" src/lib/ep-stripe.server.js && grep -q "EP-PRICE76" public/index.html && echo "P76 PRESENT"
