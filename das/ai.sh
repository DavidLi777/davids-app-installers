#!/bin/bash
# ai.sh : summarize AI usage in this app (read-only)
cd /app 2>/dev/null || cd .
P='InvokeLLM|invokeLLM|integrations\.Core\.(InvokeLLM|GenerateImage|ExtractDataFromUploadedFile)|GenerateImage|InvokeLLM|openai|anthropic|claude-|gpt-[0-9]|gemini|/api/ai\b|api/ai/|aiChat|askAI|ask_ai|callAI|useAI|ai\.invoke|base44\.agents|llm'
FILES=$(grep -rlE "$P" src public base44 2>/dev/null | grep -v node_modules | grep -v "\.min\." | head -40)
echo "FILES: $(echo "$FILES" | grep -c .)"
for f in $FILES; do echo "== $f $(grep -oE "$P" "$f" | sort | uniq -c | tr '\n' ' ' | cut -c1-200)"; done | head -25
# visible AI feature labels
grep -rhoE "(AI [A-Z][a-z]+( [a-z]+){0,3}|[A-Z][a-z]+ with AI|Ask AI[^\"'<]{0,30}|AI (coach|assistant|helper|chat|writer|tutor|suggest\w*|summar\w*|generat\w*|draft\w*)[^\"'<]{0,20})" public src 2>/dev/null | sort | uniq -c | sort -rn | head -12
