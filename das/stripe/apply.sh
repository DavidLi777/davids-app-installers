cd /app 2>/dev/null || cd ~
C=$1; R=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/stripe
[ -f src/lib/commerce-fns.js ] || { echo NO_KIT; exit 0; }
curl -sfL -A curl/8 $R/stripe-catalog.server.js -o src/lib/stripe-catalog.server.js
curl -sfL -A curl/8 $R/patch.py -o /tmp/sp.py && python3 /tmp/sp.py
grep -c "membershipPrice\|donationLine" src/lib/commerce-fns.js
