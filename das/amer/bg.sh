#!/bin/bash
# bg.sh <appId> <commit>: same as step.sh but without time limits, in the background; log in /tmp/conv.log
C=$2
for f in pkgfix.sh redo.sh run.sh; do curl -sfA curl/8 https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$C/das/amer/$f -o /tmp/$f; done
sed -i 's/timeout 200 //; s#^curl -sfA curl/8 .*run.sh -o /tmp/run.sh$##' /tmp/redo.sh
( bash /tmp/pkgfix.sh; bash /tmp/redo.sh $1 $C; echo DONE ) > /tmp/conv.log 2>&1
