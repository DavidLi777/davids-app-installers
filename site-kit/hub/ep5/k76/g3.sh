#!/bin/bash
set -e
curl -sfL -A curl/8 "https://everprosperous-business-studios.base44.app/ep/ep-gift.js?g3=$RANDOM" -o /tmp/g.js
grep -q "Redeem a gift code or see other" /tmp/g.js && node --check /tmp/g.js
cp /tmp/g.js public/ep-gift.js
sed -i 's#/ep-gift.js?v=[0-9]*#/ep-gift.js?v=3#' public/index.html
grep -o 'ep-gift.js?v=3' public/index.html | head -1
