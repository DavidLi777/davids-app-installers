#!/usr/bin/env python3
# Builds the EverProsperous Icon Studio page for the hub's developer console.
#   python3 build.py <kit_dir> <sites.json from gather.py> <gather out dir with live/> <public out dir>
import json, os, re, sys, shutil, subprocess, urllib.request
K, SITES_JSON, GDIR, OUT = sys.argv[1:5]
sites = json.load(open(SITES_JSON))
src76 = open(os.path.join(K, "i76.py")).read()
MOTIFS = eval(re.search(r"MOTIFS = (\{.*?\n\})", src76, re.S).group(1))
order = list(MOTIFS.keys())  # inserted in site order 16..74
assert len(order) == 59
ORIG = {1: ["pen", "doc", "star"], 2: ["star", "people", "badge"], 3: ["idcard", "people", "pen"], 4: ["star", "tag", "target"],
        5: ["qr", "fork", "doc"], 6: ["doc", "stack", "pen"], 7: ["doc", "percent", "check"], 8: ["receipt", "cash", "doc"],
        9: ["bubble", "people", "check"], 10: ["question", "book", "search"], 11: ["tag", "fork", "star"], 12: ["calendar", "checklist", "clock"],
        13: ["tools", "wrench", "barcode"], 14: ["checklist", "search", "shield"], 15: ["sun", "calendar", "star"]}
HUB = {"id": 0, "name": "EverProsperous Business Studios", "url": "https://everprosperous-business-studios.base44.app/", "motifs": ["star", "chart", "people"]}
NICE = {"return": "Return arrow", "idcard": "ID card", "qr": "QR code", "hardhat": "Hard hat", "markdown": "Markdown tag", "bubble": "Speech bubble", "question": "Question mark", "fork": "Fork & spoon"}
PALS = [["#1D4ED8", "#F59E0B", "#0B1B3F", "#DBEAFE"], ["#047857", "#FBBF24", "#022C22", "#D1FAE5"], ["#B91C1C", "#F59E0B", "#3F0D0D", "#FEE2E2"],
        ["#6D28D9", "#F472B6", "#2E1065", "#EDE9FE"], ["#0F766E", "#F97316", "#042F2E", "#CCFBF1"], ["#C2410C", "#1E3A8A", "#431407", "#FFEDD5"],
        ["#0369A1", "#84CC16", "#082F49", "#E0F2FE"], ["#BE185D", "#FACC15", "#500724", "#FCE7F3"], ["#4338CA", "#22D3EE", "#1E1B4B", "#E0E7FF"],
        ["#15803D", "#DC2626", "#052E16", "#DCFCE7"], ["#A16207", "#0F766E", "#422006", "#FEF9C3"], ["#9333EA", "#F59E0B", "#3B0764", "#F3E8FF"],
        ["#0E7490", "#F43F5E", "#083344", "#CFFAFE"], ["#7C2D12", "#D4AF37", "#2A0F06", "#FBEBDD"], ["#1E40AF", "#10B981", "#172554", "#DBEAFE"],
        ["#9F1239", "#0EA5E9", "#4C0519", "#FFE4E6"], ["#166534", "#A855F7", "#052E16", "#DCFCE7"], ["#334155", "#F59E0B", "#0F172A", "#E2E8F0"]]

def get(u, raw=False):
    r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "curl/8"}), timeout=40)
    b = r.read(); return b if raw else b.decode("utf-8", "ignore")

def short(name): return re.sub(r"^EverProsperous\s+", "", name)
def mono(name):
    w = [x for x in re.split(r"[\s&/-]+", re.sub(r"[^A-Za-z0-9 &/-]", "", short(name))) if x and x.lower() not in ("of", "and", "the", "to", "a")]
    return (w[0][0] + w[1][0]).upper() if len(w) > 1 else (w[0][0].upper() if w else "EP")
def slugify(n): return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", n.lower().replace("&", "and")))

# ---------- the original 15: the icons offered on their Developer pages ----------
def orig_icons(url, name):
    h = get(url)
    i = h.find("UX_CFG=")
    C, _ = json.JSONDecoder().raw_decode(h[i + 7:])
    g0 = h.find("GLYPH={"); g1 = h.find("};", g0)
    GLY = dict(re.findall(r"(\w+):'([^']*)'", h[g0:g1]))
    sc = re.search(r"SCHEMES=(\[\[.*?\]\]);", h).group(1)
    SCH = json.loads(sc.replace("'", '"'))
    nm = C.get("name") or name
    letter = (re.sub(r"[^A-Za-z0-9]", "", nm)[:1] or "A").upper()
    gl = (C.get("glyphs") or ["grid4", "star", "layers"])[:3] + ["mono"]
    out = []
    for bg, fg, label in SCH:
        for g in gl:
            if g == "mono":
                inner = f'<text x="512" y="540" text-anchor="middle" dominant-baseline="middle" font-family="Inter,Helvetica,Arial,sans-serif" font-weight="800" font-size="600" fill="{fg}">{letter}</text>'
            else:
                inner = f'<g transform="translate(232 232) scale(23.333)" fill="none" stroke="{fg}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="{GLY.get(g, "")}"/></g>'
            out.append([f"{(g if g != 'mono' else 'Letter').capitalize()} · {label}", f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="{bg}"/>{inner}</svg>'])
    for x in C.get("extraIcons") or []:
        out.append([x.get("label") or "Extra icon", x["svg"]])
    if C.get("appIconSvg"):
        out.insert(0, ["Brand icon chosen on the Developer page", C["appIconSvg"]])
    return out

# ---------- motif conversion + the newer sites' Developer page icons (node) ----------
NODE = r"""
const fs=require('fs'),vm=require('vm');
const src0=fs.readFileSync(process.argv[2],'utf8');
const EXTRA=`
    bubble: function () { return [P(8, 12, 84, 74, "M10 0L90 0C96 0 100 4 100 10L100 64C100 70 96 74 90 74L40 74L16 100L18 74L10 74C4 74 0 70 0 64L0 10C0 4 4 0 10 0Z", "ink", "fill"), L(26, 34, 74, 34, "acc"), L(26, 52, 58, 52, "acc")]; },
    question: function () { return [SC(50, 50, 42, "ink"), P(36, 26, 28, 34, "M0 30C0 10 14 0 50 0C86 0 100 14 100 30C100 50 50 52 50 80L50 100", "acc"), C(50, 74, 4.5, "acc")]; },
    qr: function () { return [SR(8, 8, 32, 32, "ink"), SR(60, 8, 32, 32, "ink"), SR(8, 60, 32, 32, "ink"), R(19, 19, 10, 10, "acc"), R(71, 19, 10, 10, "acc"), R(19, 71, 10, 10, "acc"), R(60, 60, 12, 12, "ink"), R(80, 80, 12, 12, "acc"), R(80, 60, 12, 12, "soft")]; },
    idcard: function () { return [SR(6, 20, 88, 60, "ink"), SC(30, 46, 9, "acc"), P(16, 58, 28, 14, "M0 100C0 30 100 30 100 100", "acc"), L(56, 40, 82, 40, "ink"), L(56, 56, 76, 56, "soft")]; },
`;
const src=src0.replace('var M = {','var M = {'+EXTRA).replace('var STYLES','window.__M=M;var STYLES');
function run(site){const store={};const win={EPICONS_NO_MOUNT:1,EPICON_SITE:site,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v}};
 win.window=win;const ctx=vm.createContext({window:win,localStorage:win.localStorage,document:{readyState:'complete'},location:{hostname:'x'},console});vm.runInContext(src,ctx);return win}
const req=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const w0=run({slug:'x',name:'x',short:'x',motifs:['box','check','chart']});const M=w0.__M;
const r1=v=>Math.round(v*100)/100,u=c=>r1((c-512)/6.4),k=v=>r1(v/6.4);
const ROLE={ink:['m',1],acc:['a',1],soft:['m',.55]};
function tpath(d,x0,y0,sx,sy){const t=String(d).match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g)||[];let i=0,cmd='',o=[];const n=()=>parseFloat(t[i++]);
 while(i<t.length){if(/[A-Za-z]/.test(t[i])){cmd=t[i++];o.push(cmd);if(/[Zz]/.test(cmd))continue}const C=cmd.toUpperCase();
  if(C==='H')o.push(r1(x0+n()*sx));else if(C==='V')o.push(r1(y0+n()*sy));
  else if(C==='A'){const rx=n(),ry=n(),rot=n(),la=n(),sw=n(),x=n(),y=n();o.push(r1(rx*sx),r1(ry*sy),rot,la,sw,r1(x0+x*sx)+','+r1(y0+y*sy))}
  else{const x=n(),y=n();if(isNaN(x)||isNaN(y))break;o.push(r1(x0+x*sx)+','+r1(y0+y*sy))}}return o.join(' ')}
function conv(name){return M[name]().map((e,j)=>{const[rl,op]=ROLE[e.role]||ROLE.ink,st=e.mode==='stroke',sw=st?k(e.stroke&&e.stroke.w>0?e.stroke.w:46):0;
 const base={f:st?'none':rl,...(st?{s:rl,w:sw,cap:1}:{}),...(op!==1?{o:op}:{})};let q;
 if(e.t==='rect')q={k:'rect',gx:u(e.x),gy:u(e.y),gw:k(e.w),gh:k(e.h),gr:0};
 else if(e.t==='ellipse'){const cx=u(e.x+e.w/2),cy=u(e.y+e.h/2);q=Math.abs(e.w-e.h)<.01?{k:'circle',cx,cy,r:k(e.w/2)}:{k:'ellipse',cx,cy,rx:k(e.w/2),ry:k(e.h/2)}}
 else if(e.t==='line'){const x1=u(e.x),x2=u(e.x+e.w),y1=u(e.flip?e.y+e.h:e.y),y2=u(e.flip?e.y:e.y+e.h);q={k:'path',d:`M${x1},${y1} L${x2},${y2}`};base.f='none';base.s=rl;base.w=sw||k(46);base.cap=1}
 else if(e.t==='path')q={k:'path',d:tpath(e.d,u(e.x),u(e.y),k(e.w)/100,k(e.h)/100)};
 else return null;
 return {...q,...base,name:'part '+(j+1)}}).filter(Boolean)}
const mot={};req.motifs.forEach(m=>{if(!M[m])throw new Error('no motif '+m);mot[m]=conv(m)});
const dev={};req.newer.forEach(s=>{const w=run(s);dev[s.slug]=w.EPICONS.defaults().map(ic=>[ic.name,w.EPICONS.svgOf(ic,'d')])});
fs.writeFileSync(process.argv[4],JSON.stringify({mot,dev}));
"""

newer = [s for s in sites if s["id"] >= 16]
ep_req = {"motifs": sorted({m for v in list(MOTIFS.values()) + list(ORIG.values()) + [HUB["motifs"]] for m in v}),
          "newer": [{"slug": order[s["id"] - 16], "name": s["name"], "short": short(s["name"]), "motifs": MOTIFS[order[s["id"] - 16]]} for s in newer]}
os.makedirs("/tmp/stb", exist_ok=True)
open("/tmp/stb/n.js", "w").write(NODE); json.dump(ep_req, open("/tmp/stb/req.json", "w"))
subprocess.run(["node", "/tmp/stb/n.js", os.path.join(K, "ep-icons.js"), "/tmp/stb/req.json", "/tmp/stb/out.json"], check=True)
R = json.load(open("/tmp/stb/out.json"))

# ---------- assemble SITES ----------
os.makedirs(OUT + "/live", exist_ok=True)
rows, sets, mot_js = [], {}, {}
def add(id_, b, name, url, url_show, motifs, live_png, sp, devlist, devnote):
    sid = "ep" + str(id_)
    rows.append({"id": sid, "b": b, "name": name, "mono": mono(name), "pal": PALS[(id_ * 7) % len(PALS)], "sp": sp,
                 "mn": [NICE.get(m, m.capitalize()) for m in motifs], "url": url_show, "liveUrl": url_show,
                 "live": live_png, "shot": None, "vault": [], "slug": slugify(short(name)) if id_ else "everprosperous-business-studios", "devNote": devnote})
    mot_js[sid] = motifs
    if devlist: sets[sid] = devlist
# hub
hub_live = None
try:
    hh = get(HUB["url"])
    for c in [HUB["url"] + "apple-touch-icon.png", HUB["url"] + "icon-512.png"] + [HUB["url"].rstrip("/") + "/" + m.lstrip("/") for m in re.findall(r'<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]*href="([^"]+)"', hh) if not m.startswith(("data:", "http"))]:
        try:
            b = get(c, True)
            if b[:8] == b"\x89PNG\r\n\x1a\n": open(OUT + "/live/0.png", "wb").write(b); hub_live = "live/0.png"; break
        except Exception: pass
except Exception: pass
add(0, 3, HUB["name"], HUB["url"], "https://everprosperouscompany.com/", HUB["motifs"], hub_live, None, None, "")
for s in sites:
    i = s["id"]
    if s.get("live"): shutil.copy(os.path.join(GDIR, s["live"]), OUT + "/live/%d.png" % i)
    live = "live/%d.png" % i if s.get("live") else None
    if i <= 15:
        show = s["url"].replace(".base44.app", ".everprosperouscompany.com")
        try: dl = orig_icons(s["url"], s["name"])
        except Exception as e: print("orig icons failed", i, e); dl = []
        add(i, 1, s["name"], s["url"], show, ORIG[i], live, s.get("sp"), dl, "The App Icons offered on this website’s Developer page (20 options plus any extra or brand icons). Every part is its own layer you can move, resize and recolour.")
    else:
        slug = order[i - 16]
        add(i, 2, s["name"], s["url"], s["url"], MOTIFS[slug], live, s.get("sp"), R["dev"][slug], "The 20 icons from the Icon Studio on this website’s Developer page. Every part is its own layer you can move, resize and recolour.")

J = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
sites_js = ("const SITES=" + J(rows) + ";\nconst GROUPS={1:'Original websites — 15',2:'Newer websites — 59',3:'Main website'},GZIP={1:'original-15',2:'newer-59',3:'main-website'};\n"
            "const SPAL={},SHOTURL={},NOTE={},VAULT={},LIVEHOST={};")
mot_lines = ["const MOTLIB=" + J(R["mot"]) + ";", "const MOT={};"]
mot_lines.append("Object.entries(" + J(mot_js) + ").forEach(([id,ms])=>MOT[id]=ms.map(m=>()=>JSON.parse(JSON.stringify(MOTLIB[m]))));")
sets_js = "const SVGSETS=" + J(sets) + ";"
app = open(os.path.join(K, "app.tpl.js")).read().replace("/*@SITES@*/", sites_js).replace("/*@MOT@*/", "\n".join(mot_lines)).replace("/*@SETS@*/", sets_js)
page = open(os.path.join(K, "page.tpl.html")).read().replace("/*@APP@*/", app.replace("</script", "<\\/script"))
assert "claude" not in page.lower()
open(OUT + "/index.html", "w").write(page)
print("sites", len(rows), "dev icon sets", len(sets), "sizes", {k: len(v) for k, v in list(sets.items())[:16]}, "page bytes", len(page), "live", len(os.listdir(OUT + "/live")))
