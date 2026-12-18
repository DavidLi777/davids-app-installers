#!/bin/bash
# Lists places where a "Developer" button or link could show to the public.
SH=$( [ -f public/kit/shell.js ] && grep -c "devhide" public/kit/shell.js || echo 0 )
echo "APP shellDevhide=$SH"
for f in $(grep -rlIE '>\s*(🛠️\s*)?Developer(s| page| dashboard| mode| tools)?\s*<|"Developer( page| dashboard)?"|href="/developer"|data-tab="dev"|#developers"' public src index.html 2>/dev/null | grep -vE 'node_modules|/developer\.jsx|DevGifting|/routes/developer|vault/|components/developer/|\.map$'); do
  inc=$(grep -c "kit/shell.js" "$f" 2>/dev/null)
  n=$(grep -oE '>\s*(🛠️\s*)?Developer(s| page| dashboard| mode| tools)?\s*<|href="/developer"|data-tab="dev"' "$f" | wc -l)
  echo "  $f hits=$n loadsShell=$inc"
done
