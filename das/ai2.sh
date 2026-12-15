#!/bin/bash
# ai2.sh : one-line AI summary (read-only)
cd /app 2>/dev/null || cd .
S=$(grep -rhoE "use\(['\"]sample['\"]\)|CAP\.sample|capP\(['\"]sample|caps\.sample|claude\.complete" public src 2>/dev/null | wc -l)
L=$(grep -rlE "aiGateway|gatewayModel|InvokeLLM|integrations\.Core\.(InvokeLLM|GenerateImage|ExtractDataFromUploadedFile)|base44\.agents" src public base44 2>/dev/null | grep -v node_modules | grep -v "src/lib/ai.server.js" | tr '\n' ' ')
F=$(grep -rhoE "(Ask (the )?AI|AI [a-z]+ (coach|assistant|tutor|companion|expert|inspector)|AI (coach|assistant|tutor|companion|expert|inspector|briefing|explanations|helpers?|restyling|translate)|[A-Z][a-z]+ with AI|uses AI|by AI)" public src 2>/dev/null | sort | uniq -c | sort -rn | head -4 | awk '{$1="";print}' | tr '\n' ';')
echo "SAMPLE=$S LIVE=[${L}] FEATURES=${F}"
