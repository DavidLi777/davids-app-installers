# multi.sh "id w h clipH" ... ; prints IMG lines
for spec in "$@"; do TXT=$(echo "$spec"|cut -s -d"|" -f2); spec=$(echo "$spec"|cut -d"|" -f1); export TXT; set -- $spec; U=$(grep "^$1 " /tmp/pw/u74.txt|cut -d' ' -f2); node /tmp/pw/shot2.js $U $2 $3 /tmp/m.jpg ${INJ:--} $4 >/dev/null 2>&1; echo "IMG $1_$2x$3 $(base64 -w0 /tmp/m.jpg)"; done
