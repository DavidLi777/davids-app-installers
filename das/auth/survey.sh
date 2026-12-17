#!/bin/bash
# Prints which in-app (public/) account systems a site has, besides the kit's real sign-in.
cd "${1:-.}"
f=$(grep -rlE "stored securely on this device|hasn't been set up yet|has not been set up yet|GithubAuthProvider|turns on once the site owner connects|openAuth *=|Sign in with Google" public 2>/dev/null | grep -v "/kit/" | head -5 | tr '\n' ' ')
t=$(grep -rlE ">TEST<|'TEST'|\"TEST\"|>Test mode<|data-test-badge" public src 2>/dev/null | grep -v node_modules | head -3 | tr '\n' ' ')
echo "AUTHFILES[$f] TEST[$t] parts=$( [ -f src/components/auth/parts.jsx ] && echo y || echo n)"
