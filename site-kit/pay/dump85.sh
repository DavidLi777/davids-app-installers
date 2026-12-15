P='for as long as|as long as (that|the|they|your|it)[^.]{0,40}(subscri|pay|active)|every renewal|each renewal|keep paying|every month (they|it) stay|month after month|stays? subscribed|forever|recurring commission|% recurring|\$600|600\+|600 or more|lifetime'
while read n u; do
  for f in / /ep-aff.js /ep-aff-content.js /ep-suite.js; do
    curl -s -A curl/8 "$u$f" < /dev/null | grep -oiE "[^.!?\"<>]{0,90}($P)[^.!?\"<>]{0,90}" | grep -viE "free forever|forever to start|\\\$0 forever|free-forever|lifetime (ownership|gift|pass|access)|Lifetime Ownership|allowLifetime|=== ?'lifetime'|\['lifetime'\]|d==='lifetime'|lifetime\)|\.lifetime|lifetime\|\||lifetime:" | sed "s/^/$f\t/"
  done
done < "$1" | sort | uniq -c | sort -rn
