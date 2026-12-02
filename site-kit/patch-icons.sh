#!/bin/sh
# Adds the 20-icon picker to a Site Kit app's developer page. Usage: sh patch-icons.sh <sha>
set -e
curl -fsSL "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$1/site-kit/iconkit.jsx" -o src/site2/iconkit.jsx
F=src/routes/developer.jsx
grep -q 'iconkit' $F || {
  sed -i 's#^import { giftUrl } from "@/site2/giftlink";#&\nimport { IconPicker } from "@/site2/iconkit";\nimport { SITE } from "@/site.config";#' $F
  sed -i 's#\["look", "Site look"\], #&["icons", "App icons"], #' $F
  sed -i 's#      {tab === "look" ? <Look /> : null}#&\n      {tab === "icons" ? <IconPicker name={SITE.name} seal={SITE.seal} color={SITE.themeColor} siteKey={SITE.key} /> : null}#' $F
}
grep -c 'IconPicker' $F
