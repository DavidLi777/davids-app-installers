#!/bin/bash
# ai.sh : AI features in this app (read-only)
cd /app 2>/dev/null || cd .
LIVE='aiGateway|gatewayModel|InvokeLLM|integrations\.Core|GenerateImage|ExtractDataFromUploadedFile|/api/(ai|llm|chat|assist|ask|gpt|claude|gen)[a-z0-9_./-]*|api\.openai\.com|api\.anthropic\.com|generativelanguage|base44\.agents'
DEAD="hostAI|capP\(['\\"]sample|cap\(['\\"]sample|\(['\\"]sample['\\"]\)|window\.claude|claude\.complete|capabilities\.sample|CAP\.sample|caps\.sample|\.sample\(\{"
L=$(grep -rlE "$LIVE" src public base44 2>/dev/null | grep -v node_modules | grep -v "src/lib/ai.server.js" | tr '\n' ' ')
D=$(grep -rlE "$DEAD" src public 2>/dev/null | grep -v node_modules | tr '\n' ' ')
echo "LIVE_AI_FILES: ${L:-none}"
echo "ARTIFACT_AI_FILES(not working on Base44): ${D:-none}"
echo "DEAD_CALLS: $(grep -rhoE "$DEAD" src public 2>/dev/null | wc -l)"
grep -rhoE "[^<>\"'\`]{0,50}\b(AI|A\.I\.)\b[^<>\"'\`]{0,50}" public src --include=*.html --include=*.js --include=*.jsx 2>/dev/null | grep -viE "AI client|AI chat adapter|AI gateway|AI credits|let AI=|AI=I|AI\.calculate|null===AI|AI=null" | sort | uniq -c | sort -rn | head -8 | cut -c1-120
