#!/usr/bin/env python3
"""Add the ease-of-use scripts to public/index.html (idempotent)."""
p = "public/index.html"; s = open(p, encoding="utf-8").read()
TAG = '<script src="/ep-ux-glossary.js" defer></script><script src="/ep-ux.js" defer></script><!-- EP-UX -->'
if "EP-UX -->" not in s:
    i = s.lower().find("</head>"); s = s[:i] + TAG + "\n" + s[i:]; open(p, "w", encoding="utf-8").write(s); print("ux scripts added")
else: print("ux scripts present")
