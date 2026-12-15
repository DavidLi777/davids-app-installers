#!/bin/bash
# review.sh <appId> <commit> : dry run + compact review output
curl -sfA curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$2/das/amer/run.sh -o /tmp/run.sh; bash /tmp/run.sh $1 $2 2>&1 | tail -1 | cut -c1-600
node -e "
const r=require('/tmp/amt/amer-report.json');
const seen=new Set();let shown=0;
for(const e of r.edits){const k=e[1]+e[2];if(seen.has(k))continue;seen.add(k);if(shown++<${3:-25})console.log('  E',e[0].slice(-28),'|',e[1],'->',e[2],'|',e[3].replace(/\s+/g,' ').slice(0,100))}
const sk={};for(const s of r.skipped){sk[s[1]]=(sk[s[1]]||0)+1};console.log('skipped',JSON.stringify(sk));
r.skipped.slice(0,${4:-25}).forEach(s=>console.log('  SK',s[1],s[0].slice(-25),'|',s[2].slice(0,90)))
"
