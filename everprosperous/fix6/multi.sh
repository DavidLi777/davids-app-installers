# multi.sh "id w h clipH" ... ; prints IMG lines
for spec in "$@"; do set -- $spec; U=$(grep "^$1 " /tmp/pw/u74.txt|cut -d' ' -f2); node /tmp/pw/shot2.js $U $2 $3 /tmp/m.png ${INJ:--} $4 >/dev/null 2>&1; echo "IMG $1_$2x$3 $(base64 -w0 /tmp/m.png)"; done
