#!/bin/bash
# inventory of AI features (read-only)
cd /app 2>/dev/null || true
F=$(grep -rlIE "hostAI|use\(['\"]sample|\bAI\b|InvokeLLM|aiGateway" public src base44 2>/dev/null | grep -v node_modules | grep -vE "\.(json|map|svg)$|ai\.server\.js|/vendor/|\.min\.js")
echo "FILES: $(echo $F | tr ' ' ',')"
for f in $F; do
  n1=$(grep -cE "hostAI|use\(['\"]sample|InvokeLLM|aiGateway" $f); n2=$(grep -oE "\bAI\b" $f | wc -l)
  echo "== $f calls=$n1 aiwords=$n2"
  grep -noE ".{0,70}\bAI\b.{0,70}" $f | head -${MAX:-12} | cut -c1-170
done
