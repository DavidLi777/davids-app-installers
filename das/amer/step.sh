#!/bin/bash
# step.sh <appId> <commit>: fix package files, undo earlier converter edits, convert with current converter
C=$2
for f in pkgfix.sh redo.sh; do curl -sfA curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/amer/$f -o /tmp/$f; done
bash /tmp/pkgfix.sh
bash /tmp/redo.sh $1 $C
