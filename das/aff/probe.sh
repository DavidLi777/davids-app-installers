#!/bin/bash
node --input-type=module -e '
const m=await import(process.cwd()+"/src/site.config.js");const S=m.SITE;
console.log("JSON"+JSON.stringify({name:S.name,url:S.url,tagline:S.tagline,description:S.description,chips:S.chips,terms:S.terms,tiers:(S.tiers||[]).map(t=>({id:t.id,name:t.name,blurb:t.blurb,features:t.features}))}));
' 2>&1 | head -c 4000
echo; echo "CK $(sed -n '/^export const createCheckout/,/^});/p' src/lib/commerce-fns.js | md5sum | cut -c1-8) FIN $(sed -n '/^export const finalizeCheckout/,/^  });/p' src/lib/commerce-fns.js | md5sum | cut -c1-8)"
