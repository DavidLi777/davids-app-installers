#!/usr/bin/env python3
"""Hub: Show/Hide switches for every site right inside the Developer Console. Run from /app. Safe to run twice."""
import sys
p = "public/index.html"
s = open(p).read()
if "EP-HUB-VIS-DEV" in s: print("already"); sys.exit(0)
def once(a, b, what):
    global s
    if s.count(a) != 1: sys.exit(f"{what}: found {s.count(a)}x")
    s = s.replace(a, b)
PANEL = r"""
/* EP-HUB-VIS-DEV: Developer Console panel — show or hide each site on the hub for every visitor */
window.hubVisPanel=function(el){
  const draw=()=>{const n=S.apps.length,h=S.apps.filter(isHid).length;
    el.innerHTML=`<p class="ux-mut" style="margin:0 0 10px">${n-h} of ${n} sites are shown to visitors. Switches save on the server straight away (you must be signed in as the site admin). <button type="button" class="ux-b sm" data-hv-all="show">Show all</button> <button type="button" class="ux-b sm" data-hv-all="hidenew">Hide the new series (#16+)</button></p>`+
    `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px">`+S.apps.map((a,i)=>`<label style="display:flex;align-items:center;gap:10px;border:1px solid #E5E7EB;border-radius:10px;padding:8px 10px;background:${isHid(a)?'#FFFBEB':'#fff'}"><input type="checkbox" data-hv="${esc(String(a.id))}" ${isHid(a)?'':'checked'} style="width:18px;height:18px;flex:none"><span style="min-width:0"><b style="display:block;font-size:13.5px">#${i+1} ${esc(a.s||a.t)}</b><small class="ux-mut">${isHid(a)?'Hidden from visitors':'Shown on hub'} · <a href="${esc(safeUrl(a.url))}" target="_blank" rel="noopener">open site</a></small></span></label>`).join('')+`</div>`;
    el.querySelectorAll('[data-hv]').forEach(c=>c.onchange=async()=>{c.disabled=true;const ok=await hubVisSet(c.dataset.hv,!c.checked);if(!ok)c.checked=!c.checked;draw()});
    el.querySelectorAll('[data-hv-all]').forEach(b=>b.onclick=async()=>{const hide=b.dataset.hvAll==='hidenew'?S.apps.filter(a=>+a.id>=16).map(a=>String(a.id)):[];const r=await fetch('/api/ep-hub-vis',{method:'POST',headers:hubHdr(),credentials:'same-origin',body:JSON.stringify({hidden:hide})});if(!r.ok){toast(r.status===403?'Sign in to the hub as the site admin first.':'Could not save — try again.');return}const j=await r.json();HUBHID=new Set((j.hidden||[]).map(String));try{renderAll()}catch(e){}draw();toast(hide.length?'The new series is hidden':'All sites are shown')});
  };
  draw();hubVisLoad().then(draw);
};
"""
once("hubVisLoad();\n", "hubVisLoad();\n" + PANEL, "panel")
once("function openDev(){\n", "function openDev(){\n  setTimeout(function(){var el=document.getElementById('ux-hubvis');if(el&&window.hubVisPanel)window.hubVisPanel(el)},0);\n", "openDev hook")
once("'<h4 id=\"ux-sec-users\" style=\"margin-top:20px\">Website metrics &amp; registered users</h4>'+",
     "'<h4 id=\"ux-sec-hub\" style=\"margin-top:20px\">Sites shown on everprosperouscompany.com</h4><div class=\"ux-card\" id=\"ux-hubvis\"></div>'+\n   '<h4 id=\"ux-sec-users\" style=\"margin-top:20px\">Website metrics &amp; registered users</h4>'+", "dev section")
once("var id={users:'ux-sec-users',", "var id={hub:'ux-sec-hub',users:'ux-sec-users',", "dev url")
s = s.replace("openModal(head('15-App Admin Catalog &amp; Live URL Manager'),'');", "openModal(head(S.apps.length+'-App Admin Catalog &amp; Live URL Manager'),'');")
open(p, "w").write(s); print("patched")
