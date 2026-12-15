#!/usr/bin/env python3
# EP-NOCOUNT: the hub never states how many apps there are.
import re, glob, os
os.chdir("public")
log = []
def sub(s, a, b, flags=0, cnt=0):
    n = len(re.findall(a, s, flags))
    if n: log.append("%s×%d" % (a[:28], n))
    return re.sub(a, b, s, count=cnt, flags=flags)

p = "index.html"; s = open(p).read()
s = sub(s, r"Browse All <span data-n>\d+</span> Tools", "Browse All Tools")
s = sub(s, r"All <span data-n>\d+</span> Apps", "All Apps")
s = sub(s, r"<h1><span data-n>\d+</span> Simple Business Tools", "<h1>Simple Business Tools")
s = sub(s, r"<span><span data-n>\d+</span> standalone apps</span>", "<span>Standalone apps</span>")
s = sub(s, r"Test any of our <span data-n>\d+</span> apps free", "Test any of our apps free")
s = sub(s, r"<span data-n>\d+</span> standalone, browser-local", "Standalone, browser-local")
s = sub(s, r"Request App #<span id=\"nextN\">\d+</span>", "Request a New App")
s = sub(s, r"\$\('#nextN'\)\.textContent=PUB\(\)\.length\+1;?", "")
s = sub(s, r"\$\$\('#nextN'\)\.forEach\([^;]*\);?", "")
s = sub(s, r"\$\$\('\[data-n\]'\)\.forEach\(e=>e\.textContent=PUB\(\)\.length\);", "")
s = sub(s, r"placeholder=`Search \$\{PUB\(\)\.length\} apps, features, or industries\.\.\.`", "placeholder=`Search apps, features, or industries...`")
s = sub(s, r"document\.title=`\$\{S\.brand\} — \$\{PUB\(\)\.length\} Zero-Bloat Web Tools`", "document.title=`${S.brand} — Zero-Bloat Web Tools`")
s = sub(s, r"\$\('#rcount'\)\.textContent=`Showing \$\{L\.length\} of \$\{PUB\(\)\.length\} standalone apps\$\{Q\?`for “\$\{Q\}”`:''\}`;",
        "$('#rcount').textContent=(L.length===PUB().length&&!Q)?'Showing every app':`Showing ${L.length} matching app${L.length===1?'':'s'}${Q?` for “${Q}”`:''}`;")
s = sub(s, r"\$\('#rcount'\)\.textContent=`Showing \$\{L\.length\} of \$\{PUB\(\)\.length\} standalone apps\$\{Q\?` for “\$\{Q\}”`:''\}`;",
        "$('#rcount').textContent=(L.length===PUB().length&&!Q)?'Showing every app':`Showing ${L.length} matching app${L.length===1?'':'s'}${Q?` for “${Q}”`:''}`;")
s = sub(s, r"const items=\[\['all','All Apps',base\.length\]", "const items=[['all','All Apps',null]")
s = sub(s, r"\$\{esc\(n\)\} <b>\(\$\{c\}\)</b>", "${esc(n)}${c===null?'':` <b>(${c})</b>`}")
s = sub(s, r"\$\{esc\(n\)\} \(\$\{c\}\)</button>", "${esc(n)}${c===null?'':` (${c})`}</button>")
s = sub(s, r"<span class=\"num\">#\$\{String\(PUB\(\)\.indexOf\(a\)\+1\)\.padStart\(2,'0'\)\}</span>", "")
s = sub(s, r"(<title>[^<]*?— )\d+ (Zero-Bloat Web Tools</title>)", r"\1\2")
s = sub(s, r"A directory of \d+ standalone", "A directory of standalone")
s = sub(s, r"content=\"\d+ zero-bloat web tools", "content=\"Zero-bloat web tools")
s = sub(s, r"placeholder=\"Search \d+ apps,", "placeholder=\"Search apps,")
s = sub(s, r"\"tagline\": \"\d+ zero-bloat web tools", "\"tagline\": \"Zero-bloat web tools")
s = sub(s, r"\"headline\": \"\d+ simple business tools in one place\.", "\"headline\": \"Simple business tools in one place.")
s = sub(s, r"\b\d{2} (simple|standalone|zero-bloat|focused) ((?:business )?(?:tools|apps|web tools))\b", r"\1 \2")
open(p, "w").write(s)

# partner and admin pages of the hub
COUNT = r"(?:\d{2}|fifteen|seventy-four)"
for p in ["ep-partner.html", "ep-command.html", "ep-aff-content.js"] + glob.glob("ep/ep-aff-content*.js"):
    if not os.path.exists(p): continue
    s = open(p).read(); o = s
    s = re.sub(r"seventy-four \(74\) standalone websites", "standalone websites", s)
    s = re.sub(r"\(hub — all \d+ apps\)", "(hub — every app)", s)
    s = re.sub(r"\ball %s (apps|tools|Apps|Tools)\b" % COUNT, lambda m: "all " + m.group(1).lower() if m.group(1)[0].islower() else "All " + m.group(1), s)
    s = re.sub(r"\b(our|the|of the|any of the|of our) %s (simple business tools|standalone business tools|apps|tools|business tools)\b" % COUNT, r"\1 \2", s)
    s = re.sub(r"\b%s focused tools instead of one bloated suite" % COUNT, "Focused tools instead of one bloated suite", s)
    s = re.sub(r"a family of %s standalone business tools" % COUNT, "a family of standalone business tools", s)
    s = re.sub(r"\b%s-app (financial table|spec cards)" % COUNT, r"per-app \1", s)
    s = re.sub(r"Prices of all %s apps" % COUNT, "Prices of every app", s)
    s = re.sub(r"\b%s simple business tools — free to start" % COUNT, "Simple business tools — free to start", s)
    s = re.sub(r"\(All %s Apps\)" % COUNT, "(All Apps)", s)
    s = re.sub(r"Money overview — all %s apps" % COUNT, "Money overview — all apps", s)
    if s != o: open(p, "w").write(s); log.append(p)
print("EP-NOCOUNT", " ".join(log))
