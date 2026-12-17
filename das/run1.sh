#!/bin/bash
# one-shot: social sign-in buttons + square QR + survey
B=https://raw.githubusercontent.com/DavidLi777/davids-app-installers/$1/das
curl -sfL -A curl/8 $B/auth/social.py -o /tmp/social.py && curl -sfL -A curl/8 $B/qr/fix.py -o /tmp/qrfix.py && curl -sfL -A curl/8 $B/auth/survey.sh -o /tmp/survey.sh || { echo DLFAIL; exit 1; }
[ -f src/components/auth/parts.jsx ] && python3 /tmp/social.py
python3 /tmp/qrfix.py
bash /tmp/survey.sh
