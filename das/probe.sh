#!/bin/bash
# usage: probe.sh pending.tsv -> json lines
while IFS=$'\t' read id name sub wave; do
  h=$(curl -sL -m 20 -A curl/8 "https://$sub.base44.app/")
  desc=$(printf '%s' "$h" | grep -oiE '<meta[^>]+name="description"[^>]*>' | head -1 | sed -E 's/.*content="([^"]*)".*/\1/')
  og=$(printf '%s' "$h" | grep -oiE '<meta[^>]+property="og:image"[^>]*>' | head -1 | sed -E 's/.*content="([^"]*)".*/\1/')
  ic=$(printf '%s' "$h" | grep -oiE '<link[^>]+rel="(apple-touch-icon|icon)"[^>]*>' | grep -oE 'href="[^"]*"' | head -3 | tr '\n' ' ')
  c512=$(curl -s -o /dev/null -w '%{http_code}' -m 15 "https://$sub.base44.app/icons/icon-512.png")
  fav=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' -m 15 "https://$sub.base44.app/favicon.ico")
  python3 -c 'import json,sys;print(json.dumps(dict(zip(["id","name","sub","wave","len","desc","og","icons","i512","fav"],sys.argv[1:]))))' "$id" "$name" "$sub" "$wave" "${#h}" "$desc" "$og" "$ic" "$c512" "$fav"
done < "$1"
