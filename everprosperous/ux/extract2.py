#!/usr/bin/env python3
"""Round 2: list remaining hard-to-read text in public/index.html.
Prints only items that are long and hard (grade >= 9.5) or contain jargon, skipping legal wording.
  T|<text>              whole-element plain text (use {"old","new"})
  R|<inner html>        element with inline tags (use {"raw","new"}, keep the tags)
  C|<path>|<text>       UX_CFG text (use {"cfg": path, "new"})
Usage: extract2.py [maxchars]"""
import html, json, re, sys
src = open("public/index.html", encoding="utf-8").read()
nos = re.sub(r"<script\b[\s\S]*?</script>|<style\b[\s\S]*?</style>|<template\b[\s\S]*?</template>", "", src, flags=re.I)
JARGON = re.compile(r"\b(CSV|JSON|SOP|schema|JSON-LD|embed|snippet|widget|vault|metadata|B2B|localStorage|local storage|client-side|white-label|CTA|vCard|NFC|PII|DPI|dpi|iframe|webhook|CRM|timebox|deflect|conversion|ingest|parsing|encode|API|URL|HTML|PWA|merchant of record|SKU|placard|roster|cohort|toggle|preset|kiosk|audit|ledger|accrual|statutory)\b", re.I)
LEGAL = re.compile(r"liabil|warrant|indemn|“as[ -]is”|\"as[ -]is\"|as-is|jurisdiction|governed by|merchantab|consequential|aggregate liability|terms of service|hereby|herein", re.I)
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    if len(w) <= 3: return 1
    w = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", w); w = re.sub(r"^y", "", w)
    return max(1, len(re.findall(r"[aeiouy]{1,2}", w)))
def grade(t):
    sents = [s for s in re.split(r"[.!?]+\s", t) if s.strip()] or [t]
    words = [w for w in t.split() if re.search(r"[a-z]", w, re.I)]
    if not words: return 0
    return 0.39 * len(words) / len(sents) + 11.8 * sum(map(syl, words)) / len(words) - 15.59
def keep(t):
    if LEGAL.search(t): return False
    n = len(t.split())
    return (n >= 8 and grade(t) >= 9.5) or (n >= 3 and JARGON.search(t))
out, seen = [], set()
import urllib.request
try:
    SLUG = re.search(r'"slug": "([a-z-]+)"', open("src/lib/ep-stripe.server.js").read()).group(1)
    SHA = sys.argv[2] if len(sys.argv) > 2 else "main"
    for d in ("copy", "copy2"):
        try:
            for e in json.load(urllib.request.urlopen(f"https://raw.githubusercontent.com/DavidLi777/davids-app-installers/{SHA}/everprosperous/ux/{d}/{SLUG}.json", timeout=15)):
                seen.add(re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", e.get("new", "")))).strip())
        except Exception: pass
except Exception: pass
for m in re.finditer(r"<(h1|h2|h3|h4|p|li|dd|summary|figcaption|td)\b[^>]*>([\s\S]*?)</\1>", nos):
    inner = m.group(2).strip()
    if not inner or "<div" in inner or "<p" in inner or "<ul" in inner or "<li" in inner or "<input" in inner or "<button" in inner or "<select" in inner: continue
    txt = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", inner))).strip()
    if len(txt) < 12 or txt in seen or not keep(txt): continue
    seen.add(txt)
    out.append(("R|" + inner) if "<" in inner else ("T|" + txt))
k = src.find('<script id="ux-cfg">window.UX_CFG=')
if k >= 0:
    c = json.JSONDecoder().raw_decode(src, k + len('<script id="ux-cfg">window.UX_CFG='))[0]
    def walk(v, path):
        if isinstance(v, str):
            if v not in seen and keep(v) and len(v) > 12 and not v.startswith(("<", "#", "http")): out.append(f"C|{path}|{v}"); seen.add(v)
        elif isinstance(v, list):
            for i, x in enumerate(v): walk(x, f"{path}.{i}")
        elif isinstance(v, dict):
            for kk, x in v.items():
                if kk in ("appIconSvg", "glyphs", "extraIcons", "marks", "view", "viewUrl", "key", "plans"): continue
                walk(x, f"{path}.{kk}" if path else kk)
    walk(c, "")
n, LIM = 0, int(sys.argv[1]) if len(sys.argv) > 1 else 12000
for line in out:
    n += len(line)
    if n > LIM: print(f"…{len(out)} items total, truncated"); break
    print(line)
