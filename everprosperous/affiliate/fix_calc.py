#!/usr/bin/env python3
"""Two-tier program: partner earnings calculators in public/index.html still multiply by 0.3.
Change those multipliers to 0.25 — only inside code that mentions partner / commission."""
import re
p = "public/index.html"; s = open(p).read()
KW = re.compile(r"partner|commission|refer|affil|earn", re.I)
pat = re.compile(r"(\*\s*)(0?\.30?)(?![\d])|(?<![\w.])(0?\.30?)(\s*\*)")
out, last, n = [], 0, 0
for m in pat.finditer(s):
    a, b = m.start(), m.end()
    if not KW.search(s[max(0, a - 400): b + 200]): continue
    rep = (m.group(1) + ".25") if m.group(1) is not None else (".25" + m.group(4))
    out.append(s[last:a]); out.append(rep); last = b; n += 1
    print("  >", re.sub(r"\s+", " ", s[max(0, a - 60):b + 40]))
out.append(s[last:]); open(p, "w").write("".join(out))
print(f"fix_calc: {n} change(s)")
