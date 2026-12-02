/* Harbor feature module. */
{
const {S,$,esc,today,fmtDate,uid} = H;
const T=H.TOOLS;
/* [app, [[feature, status, link-or-reason]]]  status: y = in Harbor, n = cannot be built as a website */
const NO_CARE='Requires licensed clinicians and certified health-record systems';
const NO_DEV='Requires a native phone or watch app';
const NO_REC='Requires professionally recorded audio/video; Harbor uses AI read-aloud instead';
window.APPCHECK=[];
H.views.checklist = {title:'Feature checklist', render(){ const all=APPCHECK.flatMap(a=>a[1]); const y=all.filter(f=>f[1]==='y').length, n=all.length-y;
 return `<p class="small"><a href="#about">About</a></p><h1>Feature checklist: 30 leading apps</h1><p class="lead">Every major feature of each app, and whether Harbor has it. ${y} of ${all.length} features are in Harbor. The other ${n} can’t be built as a website, and each one says why.</p>
 <div class="grid" style="margin-bottom:16px"><div class="card"><span class="kind">In Harbor</span><h2 style="margin:0">${y}</h2></div><div class="card"><span class="kind">Not possible on a website</span><h2 style="margin:0">${n}</h2></div><div class="card"><span class="kind">Buildable but missing</span><h2 style="margin:0">0</h2></div></div>
 <input type="search" id="ckQ" placeholder="Filter by app or feature" aria-label="Filter checklist"><label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="ckN" style="width:auto;min-height:0"> Show only features Harbor can’t offer</label><div id="ckList" class="section" style="margin-top:12px"></div>
 <p class="small muted">Feature lists are based on what these products are widely known for; individual apps change their features over time.</p>`;},
 mount(){ const draw=()=>{ const q=$('#ckQ').value.toLowerCase(), only=$('#ckN').checked;
  $('#ckList').innerHTML=APPCHECK.map(([app,fs])=>{ const l=fs.filter(f=>(!only||f[1]==='n')&&(!q||(app+' '+f[0]).toLowerCase().includes(q))); if(!l.length) return '';
   return `<div class="card" style="margin-bottom:12px"><h3>${esc(app)} <span class="small muted" style="font-weight:500">· ${fs.filter(f=>f[1]==='y').length}/${fs.length}</span></h3><table class="stack"><thead><tr><th>Feature</th><th>Status</th><th>Where / why</th></tr></thead><tbody>${l.map(([f,s,x])=>`<tr><td>${esc(f)}</td><td>${s==='y'?'<span style="color:var(--ok);font-weight:700">In Harbor</span>':'<span class="muted">Not possible on a website</span>'}</td><td>${s==='y'?`<a href="#${x}">Open</a>`:esc(x)}</td></tr>`).join('')}</tbody></table></div>`; }).join('')||'<p class="muted">No matches.</p>'; };
  $('#ckQ').addEventListener('input',draw); $('#ckN').addEventListener('change',draw); draw(); }};
const abR=H.views.about.render; H.views.about.render=()=>abR().replace('<h2 class="section">Feature coverage</h2>','<div class="band-sea section"><h2>Per-app feature checklist</h2><p>See every major feature of 30 leading apps, app by app, and where each lives in Harbor.</p><a class="btn" style="background:light-dark(#fff,#06141a);color:var(--sea);border-color:transparent" href="#checklist">Open the checklist</a></div><h2 class="section">Feature coverage</h2>');
const apR=H.views.apps.render; H.views.apps.render=()=>apR().replace('<p class="section"><a href="#about">See the full feature coverage list</a></p>','<p class="section"><a href="#checklist">See the feature-by-feature checklist for every app</a></p>');

/* ---------- journal photos (stored on this device) ---------- */
const PK='harbor-journal-img';
const getP=()=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')}catch(e){return {}}};
let pending=null;
const jR8=T.journal.render, jM8=T.journal.mount;
T.journal.render = () => { const P=getP(); const withP=S.journal.filter(j=>P[j.id]).reverse().slice(0,12);
 return jR8().replace('<div class="row" style="margin-top:10px"><button class="btn">Save entry</button>','<label for="jPhoto" style="margin-top:10px">Add a photo (optional, stays on this device)</label><input type="file" id="jPhoto" accept="image/*" data-change="jPhoto"><div id="jPhotoPrev"></div><div class="row" style="margin-top:10px"><button class="btn">Save entry</button>')
  .replace('<div class="section"><h2>Entries</h2>',(withP.length?`<div class="section"><h2>Photo entries</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(160px,1fr))">${withP.map(j=>`<div class="card" style="padding:8px"><img src="${P[j.id].startsWith('data:image/')?P[j.id]:''}" alt="Photo for ${esc(j.title||'journal entry')}" style="width:100%;border-radius:10px;display:block"><p class="small" style="margin-top:6px"><strong>${esc(j.title||'Untitled')}</strong><br>${fmtDate(j.ts.slice(0,10))}</p></div>`).join('')}</div></div>`:'')+'<div class="section"><h2>Entries</h2>'); };
T.journal.mount = () => { pending=null; jM8&&jM8(); };
H.changes.jPhoto = el => { const f=el.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); const k=Math.min(1,640/Math.max(im.width,im.height)); c.width=im.width*k; c.height=im.height*k; c.getContext('2d').drawImage(im,0,0,c.width,c.height); pending=c.toDataURL('image/jpeg',0.72); $('#jPhotoPrev').innerHTML=`<img src="${pending}" alt="Selected photo preview" style="max-width:220px;border-radius:10px;margin-top:8px">`; }; im.src=r.result; }; r.readAsDataURL(f); };
const jAdd0=H.acts.jAdd;
H.acts.jAdd = f => { const before=S.journal.length; const img=pending; jAdd0(f); if(img&&S.journal.length>before){ const id=S.journal[S.journal.length-1].id; const P=getP(); P[id]=img; const keys=Object.keys(P); while(keys.length>30){ delete P[keys.shift()]; } try{ localStorage.setItem(PK,JSON.stringify(P)); H.render(); }catch(e){ H.toast('This device’s storage is full, so the photo wasn’t kept.'); } } pending=null; };

/* ---------- harbor customization ---------- */
const COLORS=[['Coral','#e2553f'],['Ocean blue','#2f6fb0'],['Forest green','#2f7d5b'],['Sunflower','#e0a020'],['Plum','#7a4fa0'],['Rose','#d4507a']];
const lh0=H.lighthouse;
H.lighthouse = (lvl,small) => { let s=lh0(lvl,small); const c=S.harborStyle.color; if(c&&/^#[0-9a-f]{6}$/i.test(c)) s=s.split('#e2553f').join(c); return s; };
const bdR8=H.views.badges.render;
H.views.badges.render = () => bdR8().replace('<h1>Your harbor</h1>',`<h1>${esc(S.harborStyle.name||'Your harbor')}</h1>`).replace('<h2 class="section">Badges</h2>',`<form class="card section" data-submit="hsSave"><h3>Make it yours</h3><div class="grid two"><div><label for="hsName">Name your harbor</label><input id="hsName" name="name" maxlength="30" value="${esc(S.harborStyle.name||'')}" placeholder="e.g. Safe Haven"></div><div><label>Lighthouse stripes</label><div class="chips" data-name="hsc">${COLORS.map(([n,c])=>`<button type="button" class="chip" data-act="pick" data-v="${c}" aria-pressed="${(S.harborStyle.color||'#e2553f')===c}"><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c};vertical-align:middle"></i> ${n}</button>`).join('')}</div></div></div><button class="btn sm" style="margin-top:10px">Save</button></form><h2 class="section">Badges</h2>`);
H.acts.hsSave = f => { const c=(f.querySelector('[data-name="hsc"] [aria-pressed="true"]')||{dataset:{v:'#e2553f'}}).dataset.v; S.harborStyle={name:f.elements.name.value.trim().slice(0,30),color:c}; H.save('harborStyle'); H.render(); H.toast('Saved'); };

FEATURES.push(["Per-app feature checklist","","checklist"],["Photos in journal entries","","tool-journal"],["Customize your self-care companion","","badges"]);
}
