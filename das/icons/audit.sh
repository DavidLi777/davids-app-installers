#!/bin/bash
# Lists every place the site names an icon, logo or share image.
echo "== files"; ls public public/icons public/brand 2>/dev/null | tr '\n' ' '; echo
echo "== meta/link"; grep -rnoE '(og:image|twitter:image|rel="(icon|shortcut icon|apple-touch-icon|mask-icon)"|"image":|"logo":|application/ld\+json)[^>]{0,200}' index.html public/*.html src/routes/__root.* src/*.html 2>/dev/null | cut -c1-260 | head -30
echo "== media urls"; grep -rnoE 'https://(media|base44)[^"'"'"' )]*\.(png|jpg|jpeg|svg|webp|ico)' src public index.html --include=*.js --include=*.jsx --include=*.ts --include=*.tsx --include=*.html --include=*.json --include=*.webmanifest 2>/dev/null | cut -c1-220 | head -20
echo "== manifest"; for m in public/manifest.json public/manifest.webmanifest public/site.webmanifest; do [ -f $m ] && grep -o '"src"[^,]*' $m | head; done
echo "== logo refs"; grep -rnoE '(logo|icon)[A-Za-z]*\.(png|svg|jpg|webp)' src index.html public/*.html 2>/dev/null | sort -u | head -20
