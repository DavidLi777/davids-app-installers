#!/bin/bash
# put package.json / package-lock.json back to the platform's latest "Update base44 packages" commit (if after 15:15 UTC today)
H=$(git log --since="2026-12-15 15:15:00 +0000" --format=%H --grep="Update base44 packages" -1)
if [ -n "$H" ]; then git checkout $H -- package.json package-lock.json 2>/dev/null; echo "pkg from $H: $(git status --short package.json package-lock.json | wc -l) changed"; else echo "no pkg update"; fi
