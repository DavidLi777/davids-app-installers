#!/bin/bash
# redo.sh <appId> <commit> : undo earlier converter commits (made after 15:15 UTC today), then convert again with the current converter
APP=$1; C=$2
FIRST=$(git log --since="2026-12-15 15:15:00 +0000" --reverse --format=%H | head -1)
if [ -n "$FIRST" ]; then
  FILES=$(git diff --name-only $FIRST~1 HEAD | grep -v "package\(-lock\)\?\.json$")
  [ -n "$FILES" ] && git checkout $FIRST~1 -- $FILES
  echo "restored $(echo "$FILES" | grep -c .) files from before $FIRST"
fi
curl -sfA curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/amer/run.sh -o /tmp/run.sh
timeout 200 bash /tmp/run.sh $APP $C --apply 2>&1 | tail -1 | cut -c1-240
