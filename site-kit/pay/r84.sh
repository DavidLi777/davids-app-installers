#!/bin/bash
set -e
C=$1; curl -sfL -A curl/8 "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/site-kit/pay/ep-stripe-check.js" -o src/routes/api/ep-stripe-check.js
node --input-type=module --check < src/routes/api/ep-stripe-check.js && echo "EP-CHECK84 ok $(ls src/lib/ep-stripe.server.js 2>/dev/null)"
