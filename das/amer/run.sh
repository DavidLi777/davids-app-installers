#!/bin/bash
# run.sh <appId> <commit> [--apply]   (run inside the app's sandbox, from the app root)
set -e
APP=$1; C=$2; MODE=$3
mkdir -p /tmp/amt && cd /tmp/amt
[ -f node_modules/@babel/parser/package.json ] || (curl -sfA curl/8 https://registry.npmjs.org/@babel/parser/-/parser-7.26.3.tgz -o p.tgz && mkdir -p node_modules/@babel/parser && tar xzf p.tgz -C node_modules/@babel/parser --strip-components=1)
for f in amer.mjs words.mjs configs.json; do curl -sfA curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/amer/$f -o $f; done
node -e "const c=require('./configs.json');require('fs').writeFileSync('cfg.json',JSON.stringify(c['$APP']||c.default))"
cd - >/dev/null
OUT=/tmp/amt node /tmp/amt/amer.mjs "$PWD" /tmp/amt/cfg.json $MODE
