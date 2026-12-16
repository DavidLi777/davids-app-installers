#!/usr/bin/env python3
# EP-HUB-BG-V1 + EP-HUB-CMPFIT: 20 tile-pane backgrounds chosen in the Developer Console; card action buttons always fit.
import sys
p = "public/index.html"; s = open(p, encoding="utf-8").read()
if "EP-HUB-BG-V1" in s: print("ALREADY"); sys.exit(0)
L = "rgba(148,163,184,.28)"; L2 = "rgba(148,163,184,.16)"; B = "rgba(37,99,235,.18)"
D = [
 ("graph", "Graph paper (classic)", "#fff", f"linear-gradient({L} 1px,transparent 1px),linear-gradient(90deg,{L} 1px,transparent 1px)", "24px 24px"),
 ("graph-fine", "Fine graph paper", "#fff", f"linear-gradient({L2} 1px,transparent 1px),linear-gradient(90deg,{L2} 1px,transparent 1px)", "12px 12px"),
 ("engineering", "Engineering grid", "#fff", f"linear-gradient({L} 1px,transparent 1px),linear-gradient(90deg,{L} 1px,transparent 1px),linear-gradient({L2} 1px,transparent 1px),linear-gradient(90deg,{L2} 1px,transparent 1px)", "60px 60px,60px 60px,12px 12px,12px 12px"),
 ("blueprint", "Blueprint", "#EFF6FF", "linear-gradient(rgba(37,99,235,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,.22) 1px,transparent 1px),linear-gradient(rgba(37,99,235,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,.1) 1px,transparent 1px)", "48px 48px,48px 48px,12px 12px,12px 12px"),
 ("dots", "Dot grid", "#fff", "radial-gradient(rgba(100,116,139,.35) 1.2px,transparent 1.4px)", "20px 20px"),
 ("dots-dense", "Dense dots", "#fff", "radial-gradient(rgba(100,116,139,.28) 1px,transparent 1.2px)", "10px 10px"),
 ("isometric", "Isometric paper", "#fff", f"linear-gradient(30deg,{L2} 1px,transparent 1px),linear-gradient(150deg,{L2} 1px,transparent 1px),linear-gradient(90deg,{L2} 1px,transparent 1px)", "28px 16px,28px 16px,28px 16px"),
 ("diagonal", "Diagonal grid", "#fff", f"repeating-linear-gradient(45deg,{L2} 0 1px,transparent 1px 18px),repeating-linear-gradient(-45deg,{L2} 0 1px,transparent 1px 18px)", "auto"),
 ("ledger", "Ledger lines", "#fff", f"linear-gradient({L} 1px,transparent 1px)", "100% 26px"),
 ("notebook", "Notebook page", "#fff", "linear-gradient(90deg,transparent 30px,rgba(239,68,68,.35) 30px,rgba(239,68,68,.35) 32px,transparent 32px),linear-gradient(rgba(59,130,246,.22) 1px,transparent 1px)", "100% 100%,100% 26px"),
 ("plus", "Plus marks", "#fff", "linear-gradient(rgba(100,116,139,.32),rgba(100,116,139,.32)),linear-gradient(rgba(100,116,139,.32),rgba(100,116,139,.32))", "9px 1px,1px 9px"),
 ("plain", "Plain white", "#fff", "none", "auto"),
 ("tint", "Soft blue", "#F5F8FF", "none", "auto"),
 ("mint", "Mint graph paper", "#F0FDF8", "linear-gradient(rgba(16,185,129,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(16,185,129,.2) 1px,transparent 1px)", "24px 24px"),
 ("cream", "Cream paper grid", "#FFFBF2", "linear-gradient(rgba(180,140,80,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(180,140,80,.2) 1px,transparent 1px)", "24px 24px"),
 ("checker", "Soft checkerboard", "#fff", "conic-gradient(rgba(148,163,184,.1) 25%,transparent 0 50%,rgba(148,163,184,.1) 0 75%,transparent 0)", "40px 40px"),
 ("millimeter", "Millimeter paper", "#FFFDF8", "linear-gradient(rgba(234,88,12,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(234,88,12,.28) 1px,transparent 1px),linear-gradient(rgba(234,88,12,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(234,88,12,.12) 1px,transparent 1px)", "50px 50px,50px 50px,10px 10px,10px 10px"),
 ("large", "Large squares", "#fff", f"linear-gradient({L} 1px,transparent 1px),linear-gradient(90deg,{L} 1px,transparent 1px)", "48px 48px"),
 ("pinstripe", "Pinstripe", "#fff", f"linear-gradient(90deg,{L2} 1px,transparent 1px)", "14px 100%"),
 ("wash", "Blue wash with grid", "#fff", f"linear-gradient({L2} 1px,transparent 1px),linear-gradient(90deg,{L2} 1px,transparent 1px),linear-gradient(160deg,rgba(219,234,254,.9),rgba(255,255,255,0) 70%)", "24px 24px,24px 24px,100% 100%"),
]
assert len(D) == 20
import json
arr = json.dumps([{"k": k, "n": n, "c": c, "i": i, "z": z} for k, n, c, i, z in D])
js = r"""
/* EP-HUB-BG-V1: background of the app tile pane, chosen in the Developer Console (saved on the server for every visitor) */
const EP_BG=__ARR__;
const epBgCss=d=>`background-color:${d.c}!important;background-image:${d.i}!important;background-size:${d.z}!important;background-position:0 0!important`;
function epBgApply(k){const d=EP_BG.find(x=>x.k===k)||EP_BG[0];let st=document.getElementById('ep-bg-style');if(!st){st=document.createElement('style');st.id='ep-bg-style';document.head.appendChild(st)}st.textContent='.tiles{'+epBgCss(d)+'}';try{localStorage.setItem('ep_hub_bg',d.k)}catch(e){}window.EP_BG_CUR=d.k}
try{const c=localStorage.getItem('ep_hub_bg');if(c)epBgApply(c)}catch(e){}
function epBgLoad(){return fetch('/api/ep-hub-bg',{headers:hubHdr(),cache:'no-store',credentials:'same-origin'}).then(r=>r.json()).then(j=>{if(j&&j.ok)epBgApply(j.bg||'graph');return j}).catch(()=>null)}
epBgLoad();
window.hubBgPanel=function(el){
  const draw=()=>{const cur=window.EP_BG_CUR||'graph';
    el.innerHTML=`<p class="ux-mut" style="margin:0 0 10px">Pick the background behind the app tiles at the top of the hub. Your choice is saved on the server and shown to every visitor (sign in as the site admin).</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">`+
    EP_BG.map((d,i)=>`<button type="button" data-bg="${d.k}" aria-pressed="${d.k===cur}" style="text-align:left;border:2px solid ${d.k===cur?'#2563EB':'#E5E7EB'};border-radius:12px;padding:8px;background:#fff;cursor:pointer;font:inherit;min-width:0"><span style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;height:74px;border-radius:8px;border:1px solid #E5E7EB;padding:8px;${epBgCss(d).replace(/!important/g,'')}"><i style="background:#2563EB;border-radius:5px"></i><i style="background:#fff;border:1px solid #E5E7EB;border-radius:5px"></i><i style="background:#2563EB;border-radius:5px"></i></span><b style="display:block;font-size:13px;margin-top:6px;overflow-wrap:break-word">${i+1}. ${esc(d.n)}</b>${d.k===cur?'<small style="color:#2563EB;font-weight:600">In use</small>':''}</button>`).join('')+`</div>`;
    el.querySelectorAll('[data-bg]').forEach(b=>b.onclick=async()=>{const k=b.dataset.bg;const prev=window.EP_BG_CUR;epBgApply(k);draw();const r=await fetch('/api/ep-hub-bg',{method:'POST',headers:hubHdr(),credentials:'same-origin',body:JSON.stringify({bg:k})}).catch(()=>null);if(!r||!r.ok){epBgApply(prev||'graph');draw();toast(r&&r.status===403?'Sign in to the hub as the site admin to change the background.':'Could not save — try again.');return}toast('Background saved for every visitor')});
  };
  draw();epBgLoad().then(draw);
};
""".replace("__ARR__", arr)
anchor = "/* global text */"
assert s.count(anchor) == 1
s = s.replace(anchor, js + "\n" + anchor)
# Developer Console section
a = '<h4 id="ux-sec-hub" style="margin-top:20px">Sites shown on everprosperouscompany.com</h4><div class="ux-card" id="ux-hubvis"></div>\'+'
assert s.count(a) == 1
s = s.replace(a, a + "\n   '<h4 id=\"ux-sec-hubbg\" style=\"margin-top:20px\">App tiles background</h4><div class=\"ux-card\" id=\"ux-hubbg\"></div>'+")
a = "setTimeout(function(){var el=document.getElementById('ux-hubvis');if(el&&window.hubVisPanel)window.hubVisPanel(el)},0);"
assert s.count(a) == 1
s = s.replace(a, a + "setTimeout(function(){var el=document.getElementById('ux-hubbg');if(el&&window.hubBgPanel)window.hubBgPanel(el)},0);")
# Compare/Save/Link buttons fit
a = '<div class="hp-ia">'
assert s.count(a) >= 1
s = s.replace(a, '<div class="hp-ia" data-kit-nofit>')
css = "<style>/*EP-HUB-CMPFIT*/.hp-ia{flex-wrap:wrap}.hp-ia button{flex:1 1 0;min-width:max-content;white-space:nowrap!important;overflow:visible}.hp-ia button span{white-space:nowrap!important;overflow-wrap:normal!important}.card .acts{flex-wrap:wrap}.card .acts>*{flex:1 1 auto;min-width:max-content;white-space:nowrap}</style>"
s = s.replace("</head>", css + "\n</head>", 1)
open(p, "w", encoding="utf-8").write(s)
print("ok")
