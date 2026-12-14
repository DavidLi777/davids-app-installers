#!/usr/bin/env python3
# Icon Studio v3: ☆ is authoritative (sync + retry + status), edited stars update the live icon, revert to original,
# combine parts into one unit, stretch without thickening, one control for round line ends, requested icons (90+).
import sys
s = open("app2.tpl.js").read()
p = open("page2.tpl.html").read()
def rep(o, n, cnt=1, where="s"):
    global s, p
    t = s if where == "s" else p
    c = t.count(o)
    if c != cnt: sys.exit("count %d != %d: %s" % (c, cnt, o[:100]))
    t = t.replace(o, n)
    if where == "s": s = t
    else: p = t

# ---------- requested icons at 90+ ----------
rep("(EXTRA[s.id]||[]).forEach((f,k)=>a[90+k]=f(s));", "(REQ[s.id]||[]).forEach(([n,els],k)=>a[90+k]=els.map(e=>({...JSON.parse(JSON.stringify(e)),uid:newId()})));")
rep("i>=90?'New wheel '+(i-89)+' · '+SITES[si].mn[3+i-90].replace('Wheel · ',''):", "i>=90?((REQ[SITES[si].id]||[])[i-90]||['Made for you '+(i-89)])[0]:")
rep("i>=90?`${s.slug}-wheel-${i-89}`:", "i>=90?`${s.slug}-made-for-you-${i-89}`:")
rep("+(A.some(i=>i>=90&&i<FC)?sec('New wheel designs — 5 icons','Curved spokes: the outer end of every spoke follows the round rim instead of a flat edge.',A.filter(i=>i>=90&&i<FC)):'')",
    "+(A.some(i=>i>=90&&i<FC)?sec('Made for you — '+A.filter(i=>i>=90&&i<FC).length+' icons','Designed from your requests. Press ☆ to make one the live icon.',A.filter(i=>i>=90&&i<FC)):'')")

# ---------- ☆ is authoritative ----------
rep("function setFinal(si,i,quiet){const id=SITES[si].id;ST0.fsrc=ST0.fsrc||{};if(!quiet&&ST0.finals[id]===i&&LIVE[id]&&LIVE[id].idx===i){toast('This is already the live icon of '+SITES[si].name+'.');return}ST0.finals[id]=i;",
    "function setFinal(si,i,quiet){const id=SITES[si].id;ST0.fsrc=ST0.fsrc||{};ST0.fts=ST0.fts||{};if(!quiet&&i===LV){if(LIVE[id]){restoreLive(si,true)}else{ST0.finals[id]=LV;ST0.fts[id]=Date.now();persist();renderSites();renderGrid();toast('This is already the live icon of '+SITES[si].name+'.')}return}if(!quiet&&ST0.finals[id]===i&&LIVE[id]&&LIVE[id].idx===i&&!liveStale(si,i)){toast('This is already the live icon of '+SITES[si].name+'.');return}ST0.finals[id]=i;if(!quiet)ST0.fts[id]=Date.now();")
# embed every picture, report the server's reason, keep a status per site
rep("async function pushLive(si,i){const s=SITES[si],els=iconsOf(si)[i];if(!els)return;toast('Making it the live icon of '+s.name+'…',0);\n try{const svg=",
    "const LIVEERR={};\nasync function embedImgs(els){for(const e of els)if(e.k==='img'&&!IMG[e.href]){try{const b=await (await fetch(e.href)).blob();IMG[e.href]=await b64of(b)}catch(x){}}}\nconst sigOf=els=>{let h=0;const t=JSON.stringify(els);for(let k=0;k<t.length;k++)h=(h*31+t.charCodeAt(k))|0;return String(h)};\nconst liveStale=(si,i)=>{const s=SITES[si],v=LIVE[s.id],els=iconsOf(si)[i];return !!(v&&els&&v.sig&&v.sig!==sigOf(els))};\nasync function pushLive(si,i,silent){const s=SITES[si],els=iconsOf(si)[i];if(!els)return false;if(!silent)toast('Making it the live icon of '+s.name+'…',0);\n try{await embedImgs(els);const svg=")
rep("if(!r.ok||!j.ok)throw new Error(j.error||'Could not save the live icon.');\n  LIVE[s.id]={idx:i,name:body.name,updated:j.updated};IMG[s.live]='data:image/png;base64,'+body.png512;renderSites();renderGrid();\n  toast('Done — this is now the live icon of '+s.name+' (tab, home-screen and app icon). The old one is replaced.',5000)}\n catch(e){toast(e.message+' Your pick is kept here; press ☆ again to retry.',7000)}}",
    "if(!r.ok||!j.ok)throw new Error(j.error||('Could not save the live icon (error '+r.status+').'));\n  LIVE[s.id]={idx:i,name:body.name,updated:j.updated,sig:sigOf(els)};ST0.lsig=ST0.lsig||{};ST0.lsig[s.id]=LIVE[s.id].sig;persist();delete LIVEERR[s.id];IMG[s.live]='data:image/png;base64,'+body.png512;renderSites();renderGrid();\n  if(!silent)toast('Done — this is now the live icon of '+s.name+' (tab, home-screen and app icon). The old one is replaced.',5000);return true}\n catch(e){LIVEERR[s.id]=e.message;renderSites();if(!silent)toast(e.message+' Press ☆ again to retry.',7000);return false}}")
rep("async function restoreLive(si){const s=SITES[si];if(!confirm('Go back to the original website icon of '+s.name+'?'))return;",
    "async function restoreLive(si,noAsk){const s=SITES[si];if(!noAsk&&!confirm('Go back to the original website icon of '+s.name+'?'))return;")
rep("delete LIVE[s.id];delete ST0.finals[s.id];persist();", "delete LIVE[s.id];ST0.finals[s.id]=LV;ST0.fts=ST0.fts||{};ST0.fts[s.id]=Date.now();persist();")
# load: server wins unless the local star is newer; local stars that never reached the server are pushed now
rep("(async()=>{try{const j=await (await fetch('/api/ep-site-icon?all=1',{cache:'no-store'})).json();const S=j.sites||{};await Promise.all(SITES.map(async(s,si)=>{const v=S[s.id.slice(2)];if(!v)return;LIVE[s.id]=v;",
    "(async()=>{try{const j=await (await fetch('/api/ep-site-icon?all=1',{cache:'no-store'})).json();const S=j.sites||{};const fts=ST0.fts||{},Q=[];SITES.forEach((s,si)=>{const v=S[s.id.slice(2)],f=ST0.finals[s.id],t=fts[s.id]||0,vt=v?Date.parse(v.updated+(/Z|[+-]\\d\\d:?\\d\\d$/.test(v.updated)?'':'Z'))||0:0;if(v&&f!=null&&t>vt){if(f===LV)Q.push([si,'del']);else if(f!==v.idx)Q.push([si,f]);return}if(!v&&f!=null&&f!==LV)Q.push([si,f]);if(v&&f!=null&&f===v.idx&&ST0.lsig&&ST0.lsig[s.id]&&iconsOf(si)[f]&&ST0.lsig[s.id]!==sigOf(iconsOf(si)[f]))Q.push([si,f])});window.__epQ=Q;\n await Promise.all(SITES.map(async(s,si)=>{const v=S[s.id.slice(2)];if(!v||Q.some(q=>q[0]===si))return;LIVE[s.id]={...v,sig:ST0.lsig&&ST0.lsig[s.id]};")
rep("if(v.idx!=null&&iconsOf(si)[v.idx]){ST0.finals[s.id]=v.idx;if(v.idx<20){ST0.fsrc=ST0.fsrc||{};ST0.fsrc[s.id]=v.idx}}}));persist();renderSites();renderGrid()}catch(e){}})();",
    "if(v.idx!=null&&iconsOf(si)[v.idx]){ST0.finals[s.id]=v.idx;if(v.idx<20){ST0.fsrc=ST0.fsrc||{};ST0.fsrc[s.id]=v.idx}}}));SITES.forEach((s,si)=>{const v=S[s.id.slice(2)];if(v&&!LIVE[s.id]&&Q.some(q=>q[0]===si&&q[1]==='del'))LIVE[s.id]=v});persist();renderSites();renderGrid();\n if(Q.length){let ok=0;toast('Making '+Q.length+' starred icon'+(Q.length>1?'s':'')+' live…',0);for(const [si,f] of Q){if(f==='del'){try{const h={},t=tok();if(t)h.Authorization='Bearer '+t;const r=await fetch('/api/ep-site-icon?site='+SITES[si].id.slice(2),{method:'DELETE',headers:h});if(r.ok){delete LIVE[SITES[si].id];ok++}else LIVEERR[SITES[si].id]='Could not restore the original icon (error '+r.status+').'}catch(x){}}else if(await pushLive(si,f,true))ok++}persist();renderSites();renderGrid();const bad=Q.length-ok;toast(bad?ok+' starred icon'+(ok===1?' is':'s are')+' now live. '+bad+' could not be saved — see the red notes in the website list (sign in on everprosperouscompany.com as the owner, then reload).':'All your starred icons are now the live icons of their websites.',bad?9000:5000)}}catch(e){}})();")
# website list: say plainly what is live and what is not
o = "'Live icon: '+labelOf(i,f)"
if s.count(o) != 1: sys.exit("label")
s = s.replace(o, "(LIVEERR[SITES[i].id]?'<span style=\"color:#B91C1C\">★ Not live: '+esc(LIVEERR[SITES[i].id])+'</span> · ':'')+(f===LV?'Original icon (live)':(LIVE[SITES[i].id]&&LIVE[SITES[i].id].idx===f?'Live ✓ ':'★ Starred · not live yet · ')+labelOf(i,f))")

# ---------- edits to the starred icon go live; revert to original ----------
rep("$('#edSave').onclick=()=>{const s=SITES[ED.si],k=s.id+':'+ED.i;ST0.edits[k]=ED.els;persist();closeEd();renderSites();renderGrid();toast('Saved')};",
    "$('#edSave').onclick=()=>{const s=SITES[ED.si],si=ED.si,i=ED.i,k=s.id+':'+i;ST0.edits[k]=ED.els;persist();closeEd();renderSites();renderGrid();const f=ST0.finals[s.id];if(f===i||(f===FC&&fsrcOf(s)===i)){toast('Saved — updating the live icon…',0);pushLive(si,f)}else toast('Saved')};\nasync function revertIcon(si,i){const s=SITES[si],k=s.id+':'+i;if(!ST0.edits[k])return toast('This icon has no edits.');if(!confirm('Revert “'+labelOf(si,i)+'” to its original design? Your edits to it will be removed.'))return;delete ST0.edits[k];if(i<20&&fsrcOf(s)===i)delete ST0.edits[s.id+':'+FC];persist();renderSites();renderGrid();const f=ST0.finals[s.id];if(f===i||(f===FC&&fsrcOf(s)===i)){toast('Reverted — updating the live icon…',0);pushLive(si,f)}else toast('Reverted to the original design')}")
rep("${ST0.edits[s.id+':'+i]?'<span class=\"tag\">edited</span>':''}",
    "${ST0.edits[s.id+':'+i]?'<span class=\"tag\">edited</span>':''}${fin===i&&LIVE[s.id]&&LIVE[s.id].idx===i?'<span class=\"tag\" style=\"background:#DCFCE7;color:#166534\">live</span>':''}")
rep("<button class=\"btn sm\" data-svg=\"${i}\">SVG</button></div></div>`};",
    "<button class=\"btn sm\" data-svg=\"${i}\">SVG</button>${ST0.edits[s.id+':'+i]?`<button class=\"btn sm\" data-revert=\"${i}\" title=\"Remove your edits and go back to the original design\">Revert</button>`:''}</div></div>`};")
rep("$('#grid').addEventListener('click',e=>{if(e.target.closest('[data-restore]'))return restoreLive(cur);",
    "$('#grid').addEventListener('click',e=>{if(e.target.closest('[data-restore]'))return restoreLive(cur);{const rv=e.target.closest('[data-revert]');if(rv)return revertIcon(cur,+rv.dataset.revert)}")
rep("toast('Back to the original — press Save to keep it')", "toast('Back to the original design — press Save to keep it (a starred icon then updates on the website)')")
rep('<button class="btn sm" id="edReset">Reset icon</button>', '<button class="btn sm" id="edReset">Revert to original</button>', 1, "p")
rep("function finBtn(){const on=ST0.finals[SITES[ED.si].id]===ED.i;$('#edFinal').textContent=on?'★ Final icon':'☆ Make final'}",
    "function finBtn(){const on=ST0.finals[SITES[ED.si].id]===ED.i;$('#edFinal').textContent=on?'★ Live website icon':'☆ Make it the website icon'}")

# ---------- shapes: round line ends (one control), straight lines drawn as rounded bars ----------
rep("  default:return `<path d=\"${e.d}\"${a}/>`}}",
    "  default:{if(e.capR!=null&&e.s&&e.w&&e.f==='none'){const m=/^\\s*M\\s*(-?[\\d.]+)[ ,]+(-?[\\d.]+)\\s*L\\s*(-?[\\d.]+)[ ,]+(-?[\\d.]+)\\s*$/i.exec(e.d||'');if(m){const[x1,y1,x2,y2]=m.slice(1).map(Number),L=Math.hypot(x2-x1,y2-y1),w=e.w,ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI,rr=Math.max(0,Math.min(1,e.capR/100))*w/2;return `<rect x=\"${n2(-L/2-w/2)}\" y=\"${n2(-w/2)}\" width=\"${n2(L+w)}\" height=\"${n2(w)}\" rx=\"${n2(rr)}\" transform=\"translate(${n2((x1+x2)/2)} ${n2((y1+y2)/2)}) rotate(${n2(ang)})\" fill=\"${e.s}\"${e.o!=null&&e.o!==1?` opacity=\"${n2(e.o)}\"`:''}/>`}}return `<path d=\"${e.d}\"${a}/>`}}}")
rep("<div class=\"f\" style=\"margin-top:8px\">Thickness of every line &amp; curve<div class=\"in\"><button class=\"btn sm\" data-a=\"thinAll\">− Thinner</button><button class=\"btn sm\" data-a=\"thickAll\">+ Thicker</button></div></div>",
    "<div class=\"f\" style=\"margin-top:8px\">Thickness of every line &amp; curve<div class=\"in\"><button class=\"btn sm\" data-a=\"thinAll\">− Thinner</button><button class=\"btn sm\" data-a=\"thickAll\">+ Thicker</button></div></div>${(()=>{const L=ED.els.filter(isBar);return L.length?`<div class=\"f\">Roundness of every line end (${L.length} straight line${L.length>1?'s':''}, e.g. barcode bars)<div class=\"in\"><input type=\"range\" min=\"0\" max=\"100\" value=\"${L[0].capR!=null?L[0].capR:(L[0].cap?100:0)}\" data-capall style=\"flex:1\"><span data-capv>${L[0].capR!=null?L[0].capR:(L[0].cap?100:0)}%</span></div></div>`:''})()}")
rep("function colorsHtml(){", "const isBar=e=>e.k==='path'&&e.s&&e.w&&e.f==='none'&&/^\\s*M\\s*-?[\\d.]+[ ,]+-?[\\d.]+\\s*L\\s*-?[\\d.]+[ ,]+-?[\\d.]+\\s*$/i.test(e.d||'');\nfunction colorsHtml(){")
rep("$('#props').addEventListener('input',e=>{const t=e.target;if(t.dataset.rpc==null)return;",
    "$('#props').addEventListener('input',e=>{const t=e.target;if(t.dataset.capall==null)return;if(!t.dataset.sn){snap();t.dataset.sn=1}const v=+t.value;ED.els.forEach(x=>{if(isBar(x))x.capR=v});const lb=t.parentNode.querySelector('[data-capv]');if(lb)lb.textContent=v+'%';quick()},true);\n$('#props').addEventListener('change',e=>{if(e.target.dataset.capall!=null){e.target.dataset.sn='';draw()}},true);\n$('#props').addEventListener('input',e=>{const t=e.target;if(t.dataset.rpc==null)return;")

# ---------- stretch without thickening; combine / separate parts ----------
rep("function props(){", r"""function geoScale(e,fx,fy){if(e.k==='rect'){const cx=e.gx+e.gw/2,cy=e.gy+e.gh/2;e.gw*=fx;e.gh*=fy;e.gx=cx-e.gw/2;e.gy=cy-e.gh/2;return true}
 if(e.k==='circle'){if(Math.abs(fx-fy)<1e-6){e.r*=fx;return true}e.k='ellipse';e.rx=e.r*fx;e.ry=e.r*fy;delete e.r;return true}
 if(e.k==='ellipse'){e.rx*=fx;e.ry*=fy;return true}
 if(e.k==='path'||e.k==='poly'){const g=cv.querySelector(`[data-i="${sel}"] path,[data-i="${sel}"] polygon,[data-i="${sel}"] rect`);let bx={x:0,y:0,width:0,height:0};try{bx=g.getBBox()}catch(x){}const ox=bx.x+bx.width/2,oy=bx.y+bx.height/2;
  if(e.k==='poly'){e.pts=String(e.pts).trim().split(/\s+/).map(p=>{const[a,b]=p.split(',').map(Number);return n2(ox+(a-ox)*fx)+','+n2(oy+(b-oy)*fy)}).join(' ');return true}
  const t=String(e.d).match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g)||[];let i=0,cmd='',o=[];const N={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};const nx=()=>parseFloat(t[i++]);
  while(i<t.length){if(/[A-Za-z]/.test(t[i])){cmd=t[i++];o.push(cmd);if(/z/i.test(cmd))continue}const C=cmd.toUpperCase(),rel=cmd!==C,n=N[C];if(!n){i++;continue}const v=[];for(let k=0;k<n;k++)v.push(nx());if(v.some(isNaN))break;
   const X=a=>rel?a*fx:ox+(a-ox)*fx,Y=a=>rel?a*fy:oy+(a-oy)*fy;
   if(C==='H')o.push(n2(X(v[0])));else if(C==='V')o.push(n2(Y(v[0])));else if(C==='A')o.push(n2(v[0]*fx),n2(v[1]*fy),v[2],v[3],v[4],n2(X(v[5]))+','+n2(Y(v[6])));else for(let k=0;k<n;k+=2)o.push(n2(X(v[k]))+','+n2(Y(v[k+1])));
   if(C==='M')cmd=rel?'l':'L'}e.d=o.join(' ');return true}
 return false}
function combineDown(){const i=sel;if(i<1)return toast('Pick a part that has another part under it in Layers.');const a=ED.els[i-1],b=ED.els[i];if(a.name==='Background')return toast('The part under it is the background — pick a different part.');snap();
 const parts=[a,b].flatMap(x=>x.parts&&x.k==='raw'&&x.grp?x.parts:[x]).map(x=>JSON.parse(JSON.stringify(x)));
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${parts.map((x,k)=>{const g=gradOf(x);return (g&&x.f!=='none'?`<defs>${gradDef('cg'+k+'g'+k,g)}</defs>`:'')+elSvg(x,k,'cg'+k,true)}).join('')}</svg>`;
 const inner=svg.replace(/^<svg[^>]*>|<\/svg>$/g,'');
 const u={k:'raw',grp:1,vb:512,svg:inner,parts,x:256,y:256,sc:5.12,z:1,sx:1,sy:1,rot:0,orot:0,f:'none',s:null,w:0,o:1,name:'Unit · '+[a.name,b.name].filter(Boolean).join(' + ').slice(0,60),uid:newId()};
 ED.els.splice(i-1,2,u);sel=i-1;draw();toast('Combined into one unit — move, resize, rotate or recolor it together. “Separate” splits it again.')}
function separateUnit(){const u=ED.els[sel];if(!u||!u.grp||!u.parts)return;snap();ensureC(sel);const f=(u.sc/5.12)*(u.z||1),dx=u.x-256,dy=u.y-256,c=u.c||[0,0],cx=256+dx,cy=256+dy,r=(u.rot||0)*Math.PI/180;
 const parts=u.parts.map(p=>{const q=JSON.parse(JSON.stringify(p));let px=(q.x-256)*f*(u.sx||1),py=(q.y-256)*f*(u.sy||1);const rx=px*Math.cos(r)-py*Math.sin(r),ry=px*Math.sin(r)+py*Math.cos(r);q.x=cx+rx;q.y=cy+ry;q.sc=q.sc*f;q.rot=(q.rot||0)+(u.rot||0);if(u.o!=null&&u.o!==1)q.o=(q.o==null?1:q.o)*u.o;q.uid=newId();return q});
 ED.els.splice(sel,1,...parts);sel=-1;draw();toast('Separated into its parts')}
function props(){""")
rep(" ${num('Size %','z',Math.round((e.z||1)*100),5,400)}",
    " ${['rect','circle','ellipse','path','poly'].includes(e.k)?`<div class=\"f\">Stretch the shape itself (line thickness stays the same)<div class=\"in\"><button class=\"btn sm\" data-a=\"strW-\">− Shorter</button><button class=\"btn sm\" data-a=\"strW+\">+ Longer</button><button class=\"btn sm\" data-a=\"strH-\">− Lower</button><button class=\"btn sm\" data-a=\"strH+\">+ Taller</button></div></div>`:''}\n <div class=\"f\">Combine parts<div class=\"in\">${sel>0&&ED.els[sel-1].name!=='Background'?'<button class=\"btn sm\" data-a=\"combine\" title=\"Join this part with the part just under it in Layers, so they move and resize as one\">⊕ Combine with the part below</button>':''}${e.grp&&e.parts?'<button class=\"btn sm\" data-a=\"separate\">Separate parts</button>':''}</div></div>\n ${num('Size %','z',Math.round((e.z||1)*100),5,400)}")
open("app3.tpl.js", "w").write(s)
open("page3.tpl.html", "w").write(p)
print("ok")
