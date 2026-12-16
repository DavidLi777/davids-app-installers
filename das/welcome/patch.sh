# bash patch.sh <key>   — welcome popup: always show, no "don't show again" (except emerg), square QR
cd /app 2>/dev/null || cd ~
K=$1 python3 - <<'PY'
import os,re,glob
K=os.environ['K']; f='public/kit/shell.js'
if os.path.exists(f):
    s=open(f,encoding='utf-8').read(); o=s
    if K!='emerg':
        s=re.sub(r',\s*h\("div", \{ class: "kit-row", style: "justify-content:flex-start" \}, \[\s*h\("label", \{[^\]]*\[dont, "Don\'t show this again"\]\)\s*\]\)','',s)
        s=re.sub(r'h\("label", \{ class: "kit-muted", style: "[^"]*" \}, \[dont, "Don\'t show this again"\]\)','null',s)
        s=s.replace('var off = false; try { off = localStorage.getItem(WKEY) === "off" || sessionStorage.getItem(WKEY); sessionStorage.setItem(WKEY, "1"); } catch (x) { /* ignore */ }','var off = false; try { localStorage.removeItem(WKEY); } catch (x) { /* ignore */ }')
    else:
        s=s.replace('off = localStorage.getItem(WKEY) === "off" || sessionStorage.getItem(WKEY); sessionStorage.setItem(WKEY, "1");','off = localStorage.getItem(WKEY) === "off";')
    if 'KIT-QR-SQUARE' not in s:
        s+='''
/* KIT-QR-SQUARE: the store QR code is always a full square and never overlaps the text */
(function () { try { var st = document.createElement("style"); st.id = "kit-qr-square"; st.textContent =
".kit-store{display:flex!important;align-items:center!important;gap:16px!important;overflow:hidden}" +
".kit-store>a:first-child{flex:0 0 auto!important;display:block!important;line-height:0!important;width:auto!important;height:auto!important}" +
".kit-store img{box-sizing:border-box!important;display:block!important;width:112px!important;height:112px!important;min-width:112px!important;max-width:none!important;min-height:112px!important;max-height:none!important;aspect-ratio:1/1!important;object-fit:contain!important;padding:8px!important;margin:0!important;transform:none!important}" +
".kit-store p{flex:1 1 auto!important;min-width:0!important;overflow-wrap:break-word}" +
"@media (max-width:420px){.kit-store{flex-direction:column!important;text-align:center!important}.kit-store img{width:132px!important;height:132px!important;min-width:132px!important;min-height:132px!important}}";
(document.head || document.documentElement).appendChild(st); } catch (e) {} })();
'''
    if s!=o: open(f,'w',encoding='utf-8').write(s)
    print('shell', 'patched' if s!=o else 'same', 'dont-left' if "Don't show this again" in s else 'no-dont')
else: print('shell none')

# ---- React site2 layout (pricing/account pages) ----
L='src/site2/Layout.jsx'
if os.path.exists(L):
    t=open(L,encoding='utf-8').read(); o=t
    if K!='emerg':
        t=re.sub(r'\n[ \t]*<label className="check"[^\n]*?checked=\{dontShow\}[^\n]*?Don\'t show this again</label>','',t)
        t=t.replace('const close = () => { if (dontShow) update({ welcome: false }); onClose(); };','const close = () => { onClose(); };')
        t=re.sub(r'\n[ \t]*<label className="check"><input type="checkbox" checked=\{settings\.welcome !== false\}[^\n]*?Show the welcome window when I visit</label>','',t)
        t=t.replace('if (!loaded || settings.welcome === false) return;','if (!loaded) return;')
        t=t.replace('try { if (sessionStorage.getItem("uv.welcomed")) return; sessionStorage.setItem("uv.welcomed", "1"); } catch { /* ignore */ }','')
        t=t.replace('}, [loaded, settings.welcome]);','}, [loaded]);')
    if t!=o: open(L,'w',encoding='utf-8').write(t)
    print('site2', 'patched' if t!=o else 'same', 'dont-left' if "Don't show this again" in t else 'no-dont')
# ---- plain HTML pages with their own checkbox ----
if K!='emerg':
    for g in glob.glob('public/**/*.html',recursive=True)+glob.glob('public/**/*.js',recursive=True):
        if g.endswith('kit/shell.js') or g.endswith('noai.js'): continue
        t=open(g,encoding='utf-8',errors='ignore').read(); o=t
        ids=re.findall(r'<label[^>]*>\s*<input type="checkbox" id="([\w-]+)"[^>]*>\s*(?:Don.?t|Do not|Never) show (?:this|it|me this)? ?again\.?\s*</label>',t,flags=re.I)
        t=re.sub(r'<label[^>]*>\s*<input type="checkbox" id="[\w-]+"[^>]*>\s*(?:Don.?t|Do not|Never) show (?:this|it|me this)? ?again\.?\s*</label>','',t,flags=re.I)
        for i in ids:
            t=re.sub(r"\$\(['\"]#?%s['\"]\)\.checked"%re.escape(i),'false',t)
            t=re.sub(r"document\.getElementById\(['\"]%s['\"]\)\.checked"%re.escape(i),'false',t)
        if t!=o: open(g,'w',encoding='utf-8').write(t); print('html patched',g,ids)
hits=[]
for g in glob.glob('public/**/*',recursive=True)+glob.glob('src/**/*.js*',recursive=True):
    if os.path.isdir(g) or g.endswith('kit/shell.js') or not re.search(r'\.(js|jsx|html|ts|tsx)$',g): continue
    try: t=open(g,encoding='utf-8',errors='ignore').read()
    except: continue
    for m in re.finditer(r"(?i)(don.?t|never|do not) show (this|it|again|me)|show (this|it) again",t):
        hits.append(g+': '+t[max(0,m.start()-90):m.end()+40].replace('\n',' '))
for h in hits[:8]: print('  HIT',h[:240])
PY
