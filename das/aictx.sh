#!/bin/bash
# aictx.sh : show what each AI call is used for (read-only)
cd /app 2>/dev/null || cd .
grep -rnoE ".{0,90}(hostAI|use\(.sample.\)|CAP\.sample|capP\(.sample|InvokeLLM|aiGateway|integrations\.Core\.[A-Za-z]+|atlas-ask|/api/ai).{0,90}" public src 2>/dev/null | grep -v node_modules | grep -v "ai.server.js" | cut -c1-260 | head -${1:-6}
