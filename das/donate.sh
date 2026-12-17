# Sets donation presets to $25 / $50 / $100 and reports Stripe secret names + whether a donate page exists.
cd /app 2>/dev/null || cd ~
R=""
if [ -f src/lib/commerce.js ] && grep -q "DONATION_PRESETS" src/lib/commerce.js; then
  sed -i -E 's/export const DONATION_PRESETS = \[[^]]*\];/export const DONATION_PRESETS = [2500, 5000, 10000];/' src/lib/commerce.js
  R="kit:$(grep -o 'DONATION_PRESETS = \[[^]]*\]' src/lib/commerce.js)"
  D=src/routes/donate.jsx
  if [ -f $D ]; then sed -i -E 's/const \[preset, setPreset\] = useState\([0-9]+\)/const [preset, setPreset] = useState(5000)/' $D; P=$(grep -o 'const \[preset, setPreset\] = useState([^)]*)' $D); R="$R donate:yes $P"; else R="$R donate:NO"; fi
fi
for f in src/lib/commerce.server.js; do [ -f $f ] && grep -q donation_presets $f && R="$R custom:$(grep -o 'donation_presets: \[[^]]*\]' $f | head -1)"; done
grep -rlo "DEFAULT_PRICES\|PRICES_DEF" src public 2>/dev/null | head -2 | tr '\n' ' ' | sed 's/^/other:/' 
echo "$R"
