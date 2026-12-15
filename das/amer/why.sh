#!/bin/bash
# why.sh <appId> <commit> <pattern> : dry run and show skipped entries matching pattern
curl -sfA curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$2/das/amer/run.sh -o /tmp/run.sh
timeout 190 bash /tmp/run.sh $1 $2 2>&1 | tail -1 | cut -c1-150
node -e "const r=require('/tmp/amt/amer-report.json');const re=new RegExp(process.argv[1],'i');r.skipped.filter(s=>re.test(s[2])).slice(0,15).forEach(s=>console.log(s[1],s[0].slice(-30),'|',s[2].slice(0,110)))" "$3"
