#!/bin/bash
# live check of every new-series site
bad=0
while read n id h; do
  p=$(curl -s -m 25 "https://$h/?v=$RANDOM")
  aff=$(echo "$p" | grep -c 'ep-aff.js'); s5=$(echo "$p" | grep -c 'ep-suite.js?v=7'); ux=$(echo "$p" | grep -c 'ep-ux2.js?v=2'); cl=$(echo "$p" | grep -ci 'claude')
  sj=$(curl -s -m 25 "https://$h/ep-suite.js?v=7" | grep -c 'eps-more-p'); gl=$(curl -s -m 25 "https://$h/ep-ux-glossary.js?v=2" | grep -c 'lockout/tagout')
  pj=$(curl -s -m 25 "https://$h/ep-pay.js?v=$RANDOM" | grep -ci 'claude')
  po=$(curl -sL -m 25 "https://$h/ep-partner.html" | grep -c 'ep_site_name')
  au=$(curl -s -m 15 "https://app.base44.com/api/apps/public/login-info/by-id/$id" | python3 -c "import sys,json;a=json.load(sys.stdin).get('auth_config',{});print(''.join('1' if a.get(k) else '0' for k in ['enable_username_password','enable_google_login','enable_microsoft_login','enable_apple_login','enable_facebook_login']))" 2>/dev/null)
  ok=OK; [ "$aff" -ge 1 ] && [ "$s5" -ge 1 ] && [ "$ux" -ge 1 ] && [ "$gl" -ge 1 ] && [ "$cl" = 0 ] && [ "$sj" -ge 1 ] && [ "$pj" = 0 ] && [ "$po" -ge 1 ] && [ "$au" = 11111 ] || { ok=BAD; bad=$((bad+1)); }
  [ $ok = BAD ] && echo "$ok $n aff=$aff suite7=$s5 ux2=$ux gloss=$gl claude=$cl suitejs=$sj payclaude=$pj portal=$po auth=$au"
done < sites.txt
echo "checked $(wc -l < sites.txt), problems: $bad"
