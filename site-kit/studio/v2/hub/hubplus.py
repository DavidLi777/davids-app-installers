#!/usr/bin/env python3
# EP-HUBPLUS: app-store style features for everprosperouscompany.com, in the hub's own style.
#   Recently opened ("Jump back in"), favorites, New / Favorites / Recently opened filters, sorting, curated collections,
#   side-by-side app comparison (up to 3), share links and deep links (?cat= ?q= ?sort= ?app=), "/" to search,
#   back-to-top, and each app's live website icon (the one chosen with ☆ in the Icon Studio) on its card.
import re, sys
P = "public/index.html"
s = open(P).read()
if "EP-HUBPLUS" in s:
    print("already"); sys.exit(0)
def rep(o, n, cnt=1):
    global s
    c = s.count(o)
    if c != cnt: sys.exit("pattern count %d != %d: %s" % (c, cnt, o[:90]))
    s = s.replace(o, n)

CSS = r"""<style>/*EP-HUBPLUS*/
.hp-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:14px 0 0}
.hp-row label{font-size:14px;color:var(--mute);display:inline-flex;align-items:center;gap:8px}
.hp-row select{height:40px;border:1px solid var(--line);border-radius:10px;background:#fff;padding:0 12px;font:500 14px inherit;color:var(--ink)}
.hp-sec{margin:26px 0 4px}.hp-sec h3{font-size:16px;font-weight:600;margin:0 0 10px;display:flex;align-items:center;gap:10px}.hp-sec h3 button{margin-left:auto;background:none;border:0;color:var(--blue);font:500 14px inherit;cursor:pointer;padding:6px}
.hp-strip{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:thin}
.hp-mini{flex:none;width:236px;display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:12px;padding:12px;background:#fff}
.hp-mini .ico{width:40px;height:40px}.hp-mini b{display:block;font-size:14px;font-weight:600;line-height:1.25}.hp-mini small{display:block;color:var(--soft);font-size:12.5px;margin-top:2px}
.hp-mini .hp-go{margin-left:auto;flex:none}
.hp-cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.hp-col{border:1px solid var(--line);border-radius:12px;padding:14px;background:#fff;text-align:left;cursor:pointer;font:inherit;color:inherit;transition:border-color .15s,box-shadow .15s}
.hp-col:hover,.hp-col[aria-pressed=true]{border-color:var(--blue);box-shadow:0 6px 18px rgba(37,99,235,.08)}
.hp-col b{display:block;font-size:15px;font-weight:600}.hp-col p{margin:4px 0 10px;color:var(--mute);font-size:13.5px}
.hp-col .hp-th{display:flex;gap:6px}.hp-col .hp-th span{width:28px;height:28px;border-radius:7px;overflow:hidden;background:var(--tint);color:var(--blue);display:grid;place-items:center}.hp-col .hp-th svg,.hp-col .hp-th img{width:100%;height:100%;display:block}
.hp-col small{display:block;margin-top:10px;color:var(--blue);font-weight:600;font-size:13px}
.hp-ic{display:inline-flex;gap:4px;margin-left:auto}.ct .hp-ic+.pill{margin-left:0}
.hp-ic button{width:32px;height:32px;border-radius:8px;border:1px solid var(--line);background:#fff;color:var(--soft);display:grid;place-items:center;cursor:pointer;padding:0}
.hp-ic button:hover{color:var(--blue);border-color:#CBD5E1}.hp-ic button[aria-pressed=true]{color:var(--blue);border-color:var(--blue);background:var(--tint)}
.hp-ic button[data-fav][aria-pressed=true]{color:#DC2626;border-color:#FCA5A5;background:#FEF2F2}
.hp-ic svg{width:16px;height:16px}
.hp-new{font-size:12px;font-weight:600;color:var(--blue);background:var(--tint);border:1px solid #BFDBFE;border-radius:99px;padding:3px 8px;white-space:nowrap}
.ico img{width:100%;height:100%;display:block;border-radius:inherit}
.hp-cmpbar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:10px;background:#0F172A;color:#fff;border-radius:14px;padding:10px 12px 10px 16px;box-shadow:0 12px 32px rgba(15,23,42,.3);font-size:14px;max-width:calc(100vw - 24px)}
.hp-cmpbar[hidden]{display:none}.hp-cmpbar .btn{min-height:38px}.hp-cmpbar button.lnk{background:none;border:0;color:#CBD5E1;cursor:pointer;font:500 14px inherit}
.hp-cmp{width:100%;border-collapse:collapse;font-size:14px}.hp-cmp th,.hp-cmp td{border-bottom:1px solid var(--line);padding:12px;vertical-align:top;text-align:left}
.hp-cmp th{width:150px;color:var(--soft);font-weight:600;font-size:13px}.hp-cmp td ul{margin:0;padding-left:18px}.hp-cmp .ico{width:44px;height:44px}
.hp-top{position:fixed;left:18px;bottom:18px;z-index:55;width:44px;height:44px;border-radius:12px;border:1px solid var(--line);background:#fff;color:var(--ink);display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 18px rgba(15,23,42,.12)}
.hp-top[hidden]{display:none}.hp-top svg{width:20px;height:20px}
@media(max-width:600px){.hp-mini{width:210px}.hp-cmpbar{bottom:10px}}
</style>
"""
rep('<section id="apps" class="wrap" aria-labelledby="appsh">', CSS + '<section id="apps" class="wrap" aria-labelledby="appsh">')
rep('''    <button type="button" class="sw" id="freeT" role="switch" aria-checked="false"><i></i>Free Forever Starter Available</button>
  </div>''', '''    <button type="button" class="sw" id="freeT" role="switch" aria-checked="false"><i></i>Free Forever Starter Available</button>
  </div>
  <div class="hp-row"><label for="hpSort">Sort by <select id="hpSort"><option value="rec">Recommended</option><option value="new">Newest first</option><option value="az">Name (A–Z)</option><option value="plo">Pro price: low to high</option><option value="phi">Pro price: high to low</option><option value="free">Free starter first</option></select></label></div>
  <div id="hpRecent" class="hp-sec" hidden></div>
  <div id="hpCols" class="hp-sec"></div>''')

JS = r"""
/* EP-HUBPLUS: favorites, recently opened, sorting, collections, compare, share & deep links, live icons */
const HP={fav:get('ep_hub_fav',[]).map(String),rec:get('ep_hub_recent',[]).map(String),cmp:[],sort:get('ep_hub_sort','rec'),live:{}};
const HP_NEW=51;
const hpIsNew=a=>+a.id>=HP_NEW;
const HP_COLS=[
 ['retail','Retail store kit','Shelves, pricing, signs, till and the daily open and close.',[51,52,53,54,61,62,64,65,69,73,74]],
 ['food','Restaurant & café kit','Menus, prep, costing, tips, seating and delivery.',[5,11,57,58,59,66,68,71,70]],
 ['ship','Warehouse & shipping','Stock, bins, packing, shipping papers and returns.',[16,37,43,47,49,63,40,60,45,38]],
 ['money','Billing & getting paid','Quotes, invoices, receipts, collections and cash flow.',[7,8,24,25,27,29,35,18,34,22]],
 ['safety','Maintenance & safety','Equipment, checklists, work orders, incidents and quality.',[13,14,17,44,50,23,21,39,46,48,19,41]],
 ['people','People & scheduling','Shifts, timesheets, handbooks, onboarding and SOPs.',[32,36,67,70,72,15,33,20,26,12]],
 ['brand','Brand & marketing','Signatures, cards, brand kits, reviews and signs.',[1,3,4,2,56,61,9,10,6]],
 ['legal','Contracts & paperwork','Documents, NDAs, waivers, lien waivers and policies.',[6,28,31,42,26,30,21]]];
const hpSvg={heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 heartOn:'<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 cmp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'};
const hpIcon=a=>{const v=HP.live[String(a.id)];return v?`<img src="/api/ep-site-icon?site=${encodeURIComponent(a.id)}&s=192&v=${encodeURIComponent(v)}" alt="" loading="lazy">`:icon(a.demo)};
const hpPrice=a=>{const p=plans(a);return p.length?Math.min(...p.map(x=>x.p)):9999};
function hpSort(L){const o=PUB(),k=HP.sort;const by=f=>L.slice().sort((x,y)=>f(x,y)||o.indexOf(x)-o.indexOf(y));
 if(k==='new')return by((x,y)=>(+y.id)-(+x.id));if(k==='az')return by((x,y)=>String(x.t).localeCompare(String(y.t)));
 if(k==='plo')return by((x,y)=>hpPrice(x)-hpPrice(y));if(k==='phi')return by((x,y)=>hpPrice(y)-hpPrice(x));
 if(k==='free')return by((x,y)=>(hasFree(y)?1:0)-(hasFree(x)?1:0));return L}
function hpCatOk(a){
 if(cat==='fav')return HP.fav.includes(String(a.id));if(cat==='recent')return HP.rec.includes(String(a.id));if(cat==='new')return hpIsNew(a);
 if(cat.startsWith('col:')){const c=HP_COLS.find(x=>x[0]===cat.slice(4));return !!c&&c[3].includes(+a.id)}
 return cat==='all'||a.cat===cat}
function hpTrack(id){id=String(id);if(!appById(id))return;HP.rec=[id,...HP.rec.filter(x=>x!==id)].slice(0,8);put('ep_hub_recent',HP.rec);renderRecent()}
function renderRecent(){const el=$('#hpRecent');if(!el)return;const L=HP.rec.map(appById).filter(a=>a&&PUB().includes(a));el.hidden=!L.length;if(!L.length){el.innerHTML='';return}
 el.innerHTML=`<h3>Jump back in <button type="button" data-hpclear-rec>Clear</button></h3><div class="hp-strip">${L.map(a=>`<div class="hp-mini"><span class="ico">${hpIcon(a)}</span><span style="min-width:0"><b>${esc(a.s||a.t)}</b><small>${esc(CATS[a.cat]||'')}</small></span><span class="hp-go">${launch(a,'Open','sm')}</span></div>`).join('')}</div>`}
function renderCols(){const el=$('#hpCols');if(!el)return;const P=PUB();const C=HP_COLS.map(c=>[c,c[3].map(appById).filter(a=>a&&P.includes(a))]).filter(x=>x[1].length>=2);
 el.innerHTML=C.length?`<h3>Collections <span style="font-weight:400;color:var(--soft);font-size:13.5px">— ready-made sets for your kind of business; each app is still priced on its own</span></h3><div class="hp-cols">${C.map(([c,L])=>`<button type="button" class="hp-col" data-hpcol="${c[0]}" aria-pressed="${cat==='col:'+c[0]}"><b>${esc(c[1])}</b><p>${esc(c[2])}</p><span class="hp-th">${L.slice(0,6).map(a=>`<span>${hpIcon(a)}</span>`).join('')}</span><small>${cat==='col:'+c[0]?'Showing below · click to clear':`View ${L.length} apps →`}</small></button>`).join('')}</div>`:''}
function renderCmpBar(){let b=$('#hpCmpBar');if(!b){b=document.createElement('div');b.id='hpCmpBar';b.className='hp-cmpbar';b.setAttribute('role','region');b.setAttribute('aria-label','Compare apps');document.body.appendChild(b)}
 const n=HP.cmp.length;b.hidden=!n;b.innerHTML=n?`<span>${n} of 3 selected to compare</span><button type="button" class="btn sm pri" data-hpcmp-open ${n<2?'disabled':''}>Compare ${n<2?'(pick 2+)':'now'}</button><button type="button" class="lnk" data-hpcmp-clear>Clear</button>`:''}
function openCompare(){const L=HP.cmp.map(appById).filter(Boolean);if(L.length<2)return toast('Pick at least two apps to compare');
 const row=(h,f)=>`<tr><th>${h}</th>${L.map(a=>`<td>${f(a)}</td>`).join('')}</tr>`;
 openModal(head('Compare apps side by side')+`<div style="padding:4px 22px 22px;overflow-x:auto"><table class="hp-cmp"><tbody>${row('App',a=>`<span class="ico">${hpIcon(a)}</span><div style="margin-top:8px;font-weight:600">${esc(a.t)}</div>`)}${row('What it does',a=>esc(a.tag))}${row('Category',a=>esc(CATS[a.cat]||a.cat))}${row('Free Starter',a=>esc(a.free||'—'))}${row('Standalone Pro',a=>`<b>${esc(a.price)}</b>`)}${row('Highlights',a=>`<ul>${(a.hl||[]).map(h=>`<li>${esc(h)}</li>`).join('')}</ul>`)}${row('',a=>`<div style="display:flex;gap:8px;flex-wrap:wrap">${launch(a,'Launch →','sm')}<button type="button" class="btn sm" data-prev="${esc(a.id)}">Preview</button></div>`)}</tbody></table><p style="color:var(--soft);font-size:13px;margin:12px 0 0">Every app is subscribed to and billed on its own — there are no bundles.</p></div>`)}
function hpUrl(){try{const u=new URL(location.href);const set=(k,v)=>{if(v)u.searchParams.set(k,v);else u.searchParams.delete(k)};set('cat',cat!=='all'?cat:'');set('q',Q);set('sort',HP.sort!=='rec'?HP.sort:'');if(u.href!==location.href)history.replaceState(history.state,'',u.href)}catch(e){}}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-fav],[data-cmp],[data-share],[data-hpcol],[data-hpcmp-open],[data-hpcmp-clear],[data-hpclear-rec],[data-prev],a.btn.pri[href]');if(!t)return;
 if(t.dataset.prev!=null){hpTrack(t.dataset.prev);return}
 if(t.matches('a.btn.pri[href]')){const a=S.apps.find(x=>safeUrl(x.url)===t.getAttribute('href'));if(a)hpTrack(a.id);return}
 if(t.dataset.fav!=null){const id=t.dataset.fav,i=HP.fav.indexOf(id);if(i>=0)HP.fav.splice(i,1);else HP.fav.push(id);put('ep_hub_fav',HP.fav);toast(i>=0?'Removed from your favorites':'Saved to your favorites');renderPills();renderList();return}
 if(t.dataset.cmp!=null){const id=t.dataset.cmp,i=HP.cmp.indexOf(id);if(i>=0)HP.cmp.splice(i,1);else{if(HP.cmp.length>=3)return toast('You can compare up to 3 apps at a time');HP.cmp.push(id)}renderCmpBar();renderList();return}
 if(t.dataset.share!=null){const a=appById(t.dataset.share);return copy(location.origin+'/?app='+encodeURIComponent(t.dataset.share),'Link to '+(a?a.t:'this app')+' copied')}
 if(t.dataset.hpcol){const k='col:'+t.dataset.hpcol;cat=cat===k?'all':k;renderPills();renderList();if(cat!=='all')$('#rcount').scrollIntoView({block:'start'});return}
 if(t.hasAttribute('data-hpcmp-open'))return openCompare();
 if(t.hasAttribute('data-hpcmp-clear')){HP.cmp=[];renderCmpBar();renderList();return}
 if(t.hasAttribute('data-hpclear-rec')){HP.rec=[];put('ep_hub_recent',HP.rec);renderRecent();renderPills();return}
},true);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')&&!document.activeElement?.isContentEditable&&ov.hidden){e.preventDefault();$('#q').focus()}});
"""
rep("function renderAll(){renderText();renderTiles();renderPills();renderList();renderInd()}",
    JS + "function renderAll(){renderText();renderTiles();renderPills();renderList();renderInd();renderRecent();renderCols()}")
# filters
rep("function matches(a){\n  if(cat!=='all'&&a.cat!==cat)return false;", "function matches(a){\n  if(!hpCatOk(a))return false;")
# pills: special filters + footer keeps real categories
rep("const items=[['all','All Apps',base.length],...ORDER.map(k=>[k,CATS[k],base.filter(a=>a.cat===k).length])];",
    "const items=[['all','All Apps',base.length],...ORDER.map(k=>[k,CATS[k],base.filter(a=>a.cat===k).length])];\n  const spec=[['new','New',base.filter(hpIsNew).length],['fav','♥ Favorites',base.filter(a=>HP.fav.includes(String(a.id))).length],['recent','Recently opened',base.filter(a=>HP.rec.includes(String(a.id))).length]].filter(x=>x[2]>0||cat===x[0]);")
rep("$('#pills').innerHTML=items.map(([k,n,c])=>", "$('#pills').innerHTML=[items[0],...spec,...items.slice(1)].map(([k,n,c])=>")
# list: sort, live icons, card actions
rep("function renderList(){\n  const L=PUB().filter(matches);", "function renderList(){\n  const L=hpSort(PUB().filter(matches));hpUrl();try{renderCols()}catch(e){}")
rep("$('#clr').hidden=!(cat!=='all'||free||Q);", "$('#clr').hidden=!(cat!=='all'||free||Q);const cn=cat.startsWith('col:')?(HP_COLS.find(x=>'col:'+x[0]===cat)||[])[1]:{fav:'your favorites',recent:'recently opened',new:'new apps'}[cat];if(cn)$('#rcount').textContent+=` · ${cn}`;")
rep("<tr><td><div class=\"tn\"><span class=\"ico\">${icon(a.demo)}</span><span>${esc(a.t)}", "<tr><td><div class=\"tn\"><span class=\"ico\">${hpIcon(a)}</span><span>${esc(a.t)}${hpIsNew(a)?' <span class=\"hp-new\">New</span>':''}")
rep("<div class=\"ta\">${launch(a,'Launch →','sm')}<button type=\"button\" class=\"btn sm\" data-prev=\"${esc(a.id)}\">Preview</button></div>",
    "<div class=\"ta\">${launch(a,'Launch →','sm')}<button type=\"button\" class=\"btn sm\" data-prev=\"${esc(a.id)}\">Preview</button><span class=\"hp-ic\"><button type=\"button\" data-fav=\"${esc(a.id)}\" aria-pressed=\"${HP.fav.includes(String(a.id))}\" aria-label=\"Favorite ${esc(a.t)}\" title=\"Favorite\">${HP.fav.includes(String(a.id))?hpSvg.heartOn:hpSvg.heart}</button><button type=\"button\" data-cmp=\"${esc(a.id)}\" aria-pressed=\"${HP.cmp.includes(String(a.id))}\" aria-label=\"Compare ${esc(a.t)}\" title=\"Compare\">${hpSvg.cmp}</button></span></div>")
rep("<article class=\"card\"><div class=\"ct\"><span class=\"ico\">${icon(a.demo)}</span><span class=\"num\">#${String(PUB().indexOf(a)+1).padStart(2,'0')}</span>",
    "<article class=\"card\"><div class=\"ct\"><span class=\"ico\">${hpIcon(a)}</span><span class=\"num\">#${String(PUB().indexOf(a)+1).padStart(2,'0')}</span>${hpIsNew(a)?'<span class=\"hp-new\">New</span>':''}<span class=\"hp-ic\"><button type=\"button\" data-fav=\"${esc(a.id)}\" aria-pressed=\"${HP.fav.includes(String(a.id))}\" aria-label=\"${HP.fav.includes(String(a.id))?'Remove from favorites':'Add to favorites'}: ${esc(a.t)}\" title=\"Favorite\">${HP.fav.includes(String(a.id))?hpSvg.heartOn:hpSvg.heart}</button><button type=\"button\" data-cmp=\"${esc(a.id)}\" aria-pressed=\"${HP.cmp.includes(String(a.id))}\" aria-label=\"Compare ${esc(a.t)}\" title=\"Compare\">${hpSvg.cmp}</button><button type=\"button\" data-share=\"${esc(a.id)}\" aria-label=\"Copy a link to ${esc(a.t)}\" title=\"Copy link\">${hpSvg.share}</button></span>")
rep("$('#tiles').innerHTML=PUB().slice(0,15).map(a=>`<button type=\"button\" class=\"tile\" data-prev=\"${esc(a.id)}\" title=\"${esc(a.t)}\">${icon(a.demo||'custom')}",
    "$('#tiles').innerHTML=PUB().slice(0,15).map(a=>`<button type=\"button\" class=\"tile\" data-prev=\"${esc(a.id)}\" title=\"${esc(a.t)}\">${HP.live[String(a.id)]?hpIcon(a):icon(a.demo||'custom')}")
rep("$('#clr').onclick=()=>{cat='all';free=false;Q='';", "$('#clr').onclick=()=>{cat='all';free=false;Q='';HP.sort='rec';put('ep_hub_sort','rec');$('#hpSort').value='rec';")
# boot: sort control, deep links, back-to-top, live icons
rep("$('#q').addEventListener('input',e=>{Q=e.target.value.trim();renderList()});",
    r"""$('#q').addEventListener('input',e=>{Q=e.target.value.trim();renderList()});
{const sel=$('#hpSort');sel.value=HP.sort;sel.onchange=()=>{HP.sort=sel.value;put('ep_hub_sort',HP.sort);renderList()};
 try{const u=new URLSearchParams(location.search),c=u.get('cat'),q=u.get('q'),so=u.get('sort'),ap=u.get('app');
  if(c&&(CATS[c]||['new','fav','recent'].includes(c)||(c.startsWith('col:')&&HP_COLS.some(x=>'col:'+x[0]===c))))cat=c;
  if(q){Q=q.slice(0,80);$('#q').value=Q}if(so&&sel.querySelector(`option[value="${so}"]`)){HP.sort=so;sel.value=so}
  if(c||q||so){renderPills();renderList()}if(ap&&appById(ap))setTimeout(()=>{preview(ap);hpTrack(ap)},400)}catch(e){}
 renderRecent();renderCols();renderCmpBar();
 const tb=document.createElement('button');tb.type='button';tb.className='hp-top';tb.hidden=true;tb.setAttribute('aria-label','Back to top');tb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';tb.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});document.body.appendChild(tb);
 addEventListener('scroll',()=>{tb.hidden=scrollY<900},{passive:true});
 fetch('/api/ep-site-icon?all=1',{cache:'no-store'}).then(r=>r.json()).then(j=>{const m={};Object.entries(j.sites||{}).forEach(([k,v])=>m[k]=v.updated||'1');HP.live=m;if(Object.keys(m).length){renderTiles();renderList();renderRecent()}}).catch(()=>{});}""")
open(P, "w").write(s)
print("EP-HUBPLUS installed")
