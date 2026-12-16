cd /app 2>/dev/null || cd ~
echo "kit: $(ls public/kit/shell.js 2>/dev/null)"
grep -rIl -i -E "show (this|it) again|never show|don.?t show" public src 2>/dev/null | grep -v node_modules | head
grep -rIo -i -E ".{60}(show (this|it) again|never show|don.?t show).{40}" public src 2>/dev/null | grep -v node_modules | grep -v 'kit/shell.js' | head -6 | cut -c1-260
