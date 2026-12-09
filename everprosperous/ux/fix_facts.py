#!/usr/bin/env python3
"""Correct outdated payment wording everywhere in public/index.html (text and JS strings). Safe to run twice."""
import re
p = "public/index.html"; s = open(p, encoding="utf-8").read(); n0 = s
R = [(r"\(e\.g\.? Lemon Squeezy or Paddle\)", "(Stripe)"),
     (r"our merchant of record \(Lemon Squeezy or Paddle\)", "Stripe, our payment processor"),
     (r"\(Lemon Squeezy or Paddle\)", "(Stripe)"),
     (r"Lemon Squeezy or Paddle", "Stripe"),
     (r"Paddle or Lemon Squeezy", "Stripe"),
     (r"\b[Mm]erchant of [Rr]ecord\b", "payment processor (Stripe)"),
     (r"payment processor \(Stripe\) \(Stripe\)", "payment processor (Stripe)")]
cnt = 0
for a, b in R:
    s, k = re.subn(a, b, s); cnt += k
if s != n0: open(p, "w", encoding="utf-8").write(s)
print("payment wording fixes:", cnt, "| remaining mentions:", len(re.findall(r"Lemon Squeezy|Paddle\b", s)))
