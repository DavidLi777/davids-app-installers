#!/bin/bash
# ai.sh : real AI calls in this app (read-only). Ignores the unused kit adapter src/lib/ai.server.js.
cd /app 2>/dev/null || cd .
P='aiGateway|gatewayModel|InvokeLLM|integrations\.Core|GenerateImage|ExtractDataFromUploadedFile|/api/(ai|llm|chat|assist|ask|gpt|claude|gen)[a-z0-9_./-]*|api\.openai\.com|api\.anthropic\.com|generativelanguage|huggingface|replicate\.com|base44\.agents'
FILES=$(grep -rlE "$P" src public base44 2>/dev/null | grep -v node_modules | grep -v "src/lib/ai.server.js" | head -30)
echo "CALLS IN: $(echo "$FILES" | grep -c .)"
for f in $FILES; do echo "  $f: $(grep -oE "$P" "$f" | sort | uniq -c | tr -s ' ' | tr '\n' ';' | cut -c1-160)"; done
echo "AI WORDS: $(grep -rhoE "\bAI\b" public src --include=*.html --include=*.js --include=*.jsx 2>/dev/null | wc -l)"
grep -rhoE "[^<>\"'\`]{0,40}\bAI\b[^<>\"'\`]{0,40}" public src --include=*.html --include=*.js --include=*.jsx 2>/dev/null | grep -v "AI chat adapter\|AI gateway\|AI credits" | sort | uniq -c | sort -rn | head -6 | cut -c1-110
