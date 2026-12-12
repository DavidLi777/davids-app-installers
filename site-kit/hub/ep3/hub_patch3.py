#!/usr/bin/env python3
"""Hub: add the third series (ids 37-74), hidden by default; switches send the catalog max id. Run from /app."""
import json, sys
MARK = "EP-HUB-VIS-V3"
p = "public/index.html"; s = open(p).read()
if MARK in s: print("already patched"); sys.exit(0)
N = json.load(open(sys.argv[1]))
def once(a, b, what):
    global s
    if s.count(a) != 1: sys.exit(f"{what}: found {s.count(a)}x")
    s = s.replace(a, b)
once("const icon=k=>APPICONS[k]", "Object.assign(APPICONS," + json.dumps(N["icons"], ensure_ascii=False) + ");\nconst icon=k=>APPICONS[k]", "icons")
once("const mk=(id,s,t,cat,tag,free,price,hl,rows,demo,slug)=>", "Object.assign(EPURL," + json.dumps(N["urls"]) + ");\nconst mk=(id,s,t,cat,tag,free,price,hl,rows,demo,slug)=>", "urls")
once("\nconst IND=[", "\n/* " + MARK + ": the third series (hidden on the hub until switched on) */\nDEF.apps.push(..." + json.dumps(N["apps"], ensure_ascii=False) + ".map(a=>mk(...a)));\nconst IND=[", "apps")
once("s.priceV!==6", "s.priceV!==7", "priceV check")
once("s.priceV=6;", "s.priceV=7;", "priceV set")
once("{priceV:6}", "{priceV:7}", "priceV default")
once("const isHid=a=>", "const HUBMAX=()=>Math.max(0,...S.apps.map(a=>+a.id||0));\nconst isHid=a=>", "max fn")
once("body:JSON.stringify({id:String(id),hidden:!!hide})", "body:JSON.stringify({id:String(id),hidden:!!hide,max:HUBMAX()})", "set max")
n = s.count("body:JSON.stringify({hidden:hide})")
if n != 2: sys.exit(f"visall: {n}")
s = s.replace("body:JSON.stringify({hidden:hide})", "body:JSON.stringify({hidden:hide,max:HUBMAX()})")
open(p, "w").write(s); print("patched", len(s))
