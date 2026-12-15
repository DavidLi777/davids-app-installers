# usage: scan85.sh sites.txt   -> per site, files containing lifetime-commission wording
P='for as long as|as long as (that|the|they|your|it)[^.]{0,40}(subscri|pay|active)|every renewal|each renewal|keep paying|every month (they|it) stay|month after month|stays? subscribed|forever|recurring commission|% recurring|\$600|600\+|600 or more'
while read n u; do
  out=""
  for f in / /ep-aff.js /ep-partner.html /ep-aff-content.js /ep-suite.js /ep-uxkit.js /ep-command.html; do
    c=$(curl -s -A curl/8 "$u$f" < /dev/null | grep -oiE "[^.\"<>]{0,40}($P)[^.\"<>]{0,40}" | grep -viE "free forever|forever to start|\\\$0 forever|free-forever" | wc -l)
    [ "$c" -gt 0 ] && out="$out $f:$c"
  done
  echo "$n$out"
done < "$1"
