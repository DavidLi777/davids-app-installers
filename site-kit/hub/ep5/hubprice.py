#!/usr/bin/env python3
# EP-PRICE76 hub side: DEF.apps price strings (ids 16-74) + shared partner catalog
import re, json, sys
sys.argv = ["x", "survey"]
src = open("/tmp/price.py").read()
NEW = eval(re.search(r"NEW = (\{.*?\n\})", src, re.S).group(1))
ids = list(range(16, 75))
NEWBYID = dict(zip(ids, NEW.values()))
s = open("public/index.html").read()
changes = 0
def fixrow(m):
    global changes
    row = m.group(0); i = int(m.group(1)); new = [x for x in NEWBYID[i] if x is not None]
    pm = re.search(r'"(\$\d+/mo[^"]*)"', row)
    if not pm: print("NO PRICE STRING", i); return row
    ps = pm.group(1); olds = [int(x) for x in re.findall(r"\$(\d+)/mo", ps)]
    if len(olds) != len(new): print("MISMATCH", i, olds, new); return row
    it = iter(new)
    nps = re.sub(r"\$(\d+)/mo", lambda q: "$%d/mo" % next(it), ps)
    if nps != ps: changes += 1; print(i, ps, "->", nps)
    return row.replace('"' + ps + '"', '"' + nps + '"', 1)
STR = r'"(?:[^"\\]|\\.)*"'
s = re.sub(r'\[(1[6-9]|[2-6]\d|7[0-4]), "EverProsperous' + r'(?:[^"\\]|\\.)*", ' + STR + ', ' + STR + ', ' + STR + ', ' + STR + ', ' + STR, fixrow, s)
s = re.sub(r"priceV=11\b", "priceV=12", s)
s = s.replace("priceV!==11", "priceV!==12") if "priceV!==11" in s else s
open("public/index.html", "w").write(s)
print("DEF rows changed", changes)

c = open("public/ep/ep-aff-content-74.js").read()
n2 = 0
def fixapp(m):
    global n2
    o = json.loads(m.group(0)); i = o.get("id")
    if not isinstance(i, int) or i not in NEWBYID: return m.group(0)
    new = [x for x in NEWBYID[i] if x is not None]
    if len(o.get("plans", [])) != len(new): print("PLANS MISMATCH", i); return m.group(0)
    for p, n in zip(o["plans"], new):
        if p["price"] != n:
            o["value"] = re.sub(r"\$%s/month" % p["price"], "$%d/month" % n, o["value"])
            p["price"] = n; n2 += 1
    return json.dumps(o, ensure_ascii=False)
c2 = re.sub(r'\{"slug": "[a-z0-9-]+", "id": \d+, (?:[^{}]|\{[^{}]*\}|\[(?:[^\[\]]|\[[^\]]*\])*\])*\}', fixapp, c)
open("public/ep/ep-aff-content-74.js", "w").write(c2)
print("catalog prices changed", n2)
