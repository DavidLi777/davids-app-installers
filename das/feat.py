#!/usr/bin/env python3
# Lists an app's feature names (views, tools, tabs, section headings) found in its own public files.
import os, re, glob
files = [f for f in glob.glob("public/**/*", recursive=True) if f.endswith((".js", ".html")) and not re.search(r"public/(kit|prem)/|noai\.js|sw\.js|offline\.html|vendor|\.min\.js", f)]
txt = ""
for f in files:
    try: txt += open(f, errors="ignore").read() + "\n"
    except: pass
views = set(re.findall(r"""href=\\?["']#([a-z][a-z0-9-]{2,30})""", txt))
views |= set(re.findall(r"""data-(?:view|tab|go|nav|route|page|tool|sec)=\\?["']([a-z][a-z0-9-]{2,30})""", txt))
heads = set(h.strip() for h in re.findall(r"<h[23][^>]*>([A-Za-z][^<$`{]{2,40})</h[23]>", txt))
print("FILES", len(files), "BYTES", len(txt))
print("VIEWS", len(views), " ".join(sorted(views))[:1500])
print("HEADINGS", len(heads), " | ".join(sorted(heads))[:1800])
