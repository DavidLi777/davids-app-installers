# bash runall.sh <commit> [filter-regex]  -> /tmp/res/<name>.json
C=$1; F=${2:-.}; mkdir -p /tmp/res; cd /tmp
curl -sfL -A curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/noai/noai.js -o /tmp/noai.js
curl -sfL -A curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/noai/test.js -o /tmp/test.js
curl -sfL -A curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/noai/urls.txt -o /tmp/urls.txt
curl -sfL -A curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/noai/cfg.json -o /tmp/cfg.json || echo '{}' > /tmp/cfg.json
grep -E "$F" /tmp/urls.txt | xargs -P 3 -L 1 sh -c 'cfg=$(python3 -c "import json,sys;print(json.dumps(json.load(open(\"/tmp/cfg.json\")).get(sys.argv[1],{})))" $0); timeout 170 node /tmp/test.js $1 "$cfg" /tmp/res/$0 > /tmp/res/$0.json 2>&1'
for f in /tmp/res/*.json; do python3 -c "
import json,sys
try: d=json.load(open('$f'))
except Exception as e: print('$f','BAD',open('$f').read()[:200]); sys.exit()
print('##',d['url'].split('//')[1][:30],'hidden',d['hidden'],'errs',d['errs'][:2]); [print('   ',x) for x in d['left']];[print('   H',x) for x in d.get('hl',[])]"; done
