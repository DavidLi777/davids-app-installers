#!/bin/sh
set -e
cd /app
curl -fsSL "https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$REV/site-kit/hub/ep2/ep-install.js" -o public/ep-install.js
sed -i 's#/ep-install.js?v=1#/ep-install.js?v=2#' public/index.html
grep -c "ep-install.js?v=2" public/index.html
