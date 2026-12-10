#!/bin/sh
# Wraps an existing static site in the Site Kit, after setup.sh. Usage: sh upgrade.sh <key> <sha> <old-host>
set -e
KEY="$1"; SHA="$2"; OLD="$3"
R="https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$SHA/site-kit"
curl -fsSL "$R/wrap.py" -o /tmp/wrap.py
curl -fsSL "$R/sites/$KEY/site.json" -o /tmp/site.json
SRC=index; [ "$KEY" = ultima-journal ] && SRC=journal
curl -fsSL "https://$OLD/_src/$SRC.txt" -o /tmp/src.html
[ -s /tmp/src.html ] || { echo "no source"; exit 1; }
OUTF=public/index.html; [ "$KEY" = ultima-journal ] && { mkdir -p public/journal; OUTF=public/journal/index.html; }
python3 /tmp/wrap.py /tmp/site.json /tmp/src.html > $OUTF
get() { mkdir -p "public/$(dirname "$2")"; curl -fsSL "https://$OLD/$1" -o "public/$2"; }
stub() { printf '<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/"><title>Moved</title></head><body><script>location.replace("/"+location.search+location.hash)</script><a href="/">Open the app</a></body></html>' > "public/$1"; }
case "$KEY" in
  screen-enlarger-caster)
    for f in icon.svg maskable.svg robots.txt icon-192.png icon-512.png icon-maskable.png apple-touch-icon.png favicon.ico; do get $f $f; done
    cp public/icon-192.png public/icons/icon-192.png; cp public/icon-512.png public/icons/icon-512.png
    cp public/icon-maskable.png public/icons/icon-maskable-512.png; cp public/apple-touch-icon.png public/icons/apple-touch-icon.png ;;
  screen-enlarger-max)
    for f in az.js icon.svg icons.js logo-editor.js pagetools.js vendor/LICENSE-jszip.md vendor/LICENSE-tesseract-core.txt vendor/LICENSE.md vendor/core/tesseract-core-lstm.wasm.js vendor/core/tesseract-core-simd-lstm.wasm.js vendor/jszip.min.js vendor/lang/eng.traineddata.gz vendor/tesseract.min.js vendor/worker.min.js icons/apple-touch-icon.png icons/favicon-32.png icons/icon-192.png icons/icon-512.png; do get $f $f; done ;;
  my-parking-finder)
    for f in icons.js logo.js sf3.json; do get $f $f; done; get _src/developers.txt developers.html ;;
  candy-land-odyssey)
    for f in 01-main 02-menu 03-exa 04-exb 05-exc 06-exd 07-exe 08-night 09-townday 10-townnight 11-battle 12-boss 13-rival 14-final 15-action 16-ending; do get music/$f.mp3 music/$f.mp3; done
    for f in icons/apple-touch-icon.png icons/favicon-32.png icons/icon-192.png icons/icon-512.png; do get $f $f; done ;;
  med-regimen-tracker) stub med-regimen-tracker.html; stub dosekeeper.html ;;
  study-helper) stub study-helper.html ;;
  ultima-journal)
    curl -fsSL "https://$OLD/_src/files.txt" -o /tmp/files.txt
    while read f; do [ "$f" = journal/index.html ] && continue; get "$f" "$f"; done < /tmp/files.txt
    printf '<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/journal/index.html"><title>UltimaJournal</title></head><body><script>location.replace("/journal/index.html"+location.search+location.hash)</script><a href="/journal/index.html">Open UltimaJournal</a></body></html>' > public/index.html
    sed -i "s/'Claude artifact'/'a standalone page'/; s/(onB44 ? 'Base44 AI (backend function)' : 'Claude')/(onB44 ? 'Built-in AI' : 'Built-in AI')/" public/journal/icons.js
    sed -i 's/Your entry is sent to Claude only when you click/Your entry is sent to the AI only when you click/' public/journal/extras.js
    grep -rl Claude public/journal || echo "no Claude mentions" ;;
esac
grep -c "KIT_SITE" $OUTF
echo "upgrade done for $KEY"
