#!/bin/bash
# Size and feature metrics for comparing two versions of a site.
pub=$(find public -type f \( -name "*.js" -o -name "*.html" -o -name "*.css" \) ! -path "public/kit/*" ! -path "public/prem/*" ! -name "noai.js" ! -name "sw.js" ! -name "offline.html" -print0 | xargs -0 cat 2>/dev/null | wc -c)
src=$(find src -type f \( -name "*.jsx" -o -name "*.js" \) ! -path "src/components/ui/*" ! -path "src/components/auth/*" ! -name "routeTree.gen.ts" -print0 | xargs -0 cat 2>/dev/null | wc -c)
routes=$(find src/routes -name "*.jsx" | wc -l)
hashes=$(cat $(find public -name "*.js" -o -name "*.html" | grep -v -E "kit/|prem/") 2>/dev/null | grep -oE "href=\\\\?[\"']#[a-z][a-z0-9-]{2,}" | sort -u | wc -l)
echo "PUBLIC_BYTES=$pub SRC_BYTES=$src ROUTES=$routes HASHVIEWS=$hashes"
git log --format='%ad' --date=short 2>/dev/null | tail -1 | sed 's/^/FIRST_COMMIT=/'
git log --format='%ad' --date=short 2>/dev/null | head -1 | sed 's/^/LAST_COMMIT=/'
git log --oneline 2>/dev/null | wc -l | sed 's/^/COMMITS=/'
