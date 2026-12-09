#!/usr/bin/env python3
"""Two-tier program: change the old '30%' partner-commission wording in public/index.html to 25%
(Standard) and mention the 30% VIP tier. Only touches '30%' inside partner/commission sentences."""
import re, os, shutil
p = "public/index.html"; s = open(p).read()
os.makedirs(".ep-aff-backup", exist_ok=True)
if not os.path.exists(".ep-aff-backup/index.html"): shutil.copy(p, ".ep-aff-backup/index.html")
KW = re.compile(r"\b(commission|commissions|earn|earns|earning|earnings|partner|partners|affiliate|affiliates|referr\w*|refer|recurring|payout)\b", re.I)
out, last, n = [], 0, 0
for m in re.finditer(r"30(\s?%|\s?percent)", s):
    a, b = m.start(), m.end()
    ctx = s[max(0, a - 160): b + 160]
    if not KW.search(ctx) or re.search(r"(off|discount|save|saving)", s[b:b + 14], re.I): continue
    out.append(s[last:a]); out.append("25" + m.group(1)); last = b; n += 1
    print("  >", re.sub(r"\s+", " ", s[max(0, a - 70):b + 50]))
out.append(s[last:]); s = "".join(out)
# one VIP mention next to the first headline-style claim, if present
s2, k = re.subn(r"(Earn <b>25% of every monthly payment</b>)", r"\1 <span style=\"opacity:.8\">(30% for VIP Top Influencers)</span>", s, count=1)
open(p, "w").write(s2)
print(f"fix_rates: {n} change(s){' + VIP note' if k else ''}")
