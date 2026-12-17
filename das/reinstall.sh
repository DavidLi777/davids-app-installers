# usage: bash reinstall.sh <commit>  — reads the pack slug saved by the previous install
S=$(cat public/prem/slug.txt 2>/dev/null)
[ -z "$S" ] && { echo NO_SLUG; exit 1; }
curl -sfL -A curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$1/das/prem/install.sh | bash -s $1 $S | tail -1
