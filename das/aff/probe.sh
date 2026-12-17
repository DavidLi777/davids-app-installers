#!/bin/bash
# prints site name, tiers, terms, checksum of createCheckout block, presence of shell.js hooks
node -e '
const fs=require("fs");
let c=fs.readFileSync("src/site.config.js","utf8");
const name=(c.match(/name:\s*"([^"]+)"/)||[])[1];
const tiers=[...c.matchAll(/\{\s*id:\s*"(Core|Plus|Ultimate)",\s*name:\s*"([^"]+)"/g)].map(m=>m[1]+"="+m[2]);
const terms=(c.match(/terms:\s*\[([^\]]*)\]/)||[])[1];
console.log("NAME",name,"| TIERS",tiers.join(","),"| TERMS",terms);
'
md5sum src/lib/commerce-fns.js | cut -c1-8
grep -c "allow_promotion_codes" src/lib/commerce-fns.js
grep -n "payment_intent_data\|getCookie\|das_aff" src/lib/commerce-fns.js | head -3
ls public/kit/shell.js 2>/dev/null; grep -o "SITE_URL\|url: \"[^\"]*\"" src/site.config.js | head -2
grep -n "createCheckout" -r src --include=*.jsx -l | head -5
