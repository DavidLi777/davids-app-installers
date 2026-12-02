/* Harbor core: storage, AI, routing, and the main views. Tools and coaching live in tools.js. */
{
const H = window.H = {views:{}, acts:{}, changes:{}, observers:[]};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2,'0');
const dstr = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today = () => dstr(new Date());
const addDays = (s,n) => {const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return dstr(d)};
const daysBetween = (a,b) => Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
const fmtDate = s => new Date((s.length===10?s+'T12:00:00':s)).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const uid = () => Math.random().toString(36).slice(2,9)+Date.now().toString(36);
Object.assign(H,{$,esc,today,addDays,daysBetween,fmtDate,uid,dstr});

/* ---------- storage: this device first, then the viewer's private account space ---------- */
const DEF = {account:{},mygifts:[],scripts:[],copes:[],sorter:{items:[]},trials:[],dates:[],bodymap:[],network:[],capsules:[],wins:[],reviews:[],srs:{},profile:{name:'',region:'United States',freq:1,count:3,topics:[],start:today(),personal:true,voice:'buttery'},
 moods:[],journal:[],thoughts:[],sleep:[],habits:{list:[],log:{}},worries:[],ladders:[],acts:[],values:{},problems:[],
 screens:[],programs:{},goals:[],safety:{},care:{team:[],appts:[],meds:[],notes:''},favs:[],
 sessions:[],intake:{},careplan:{text:'',ts:''},medlog:{},sober:{start:'',label:'Alcohol-free',log:[]},panic:[],triggers:[],diary:{},symptoms:{list:[],log:{}},relapse:{},quiz:{},practice:0,a11y:{size:16,contrast:false,motion:false},lang:'',handle:'',daily:{},jar:[],couples:[],chall:{},remind:{},pro:{clients:[]},onboard:{},hope:[],urges:[],experiments:[],erp:[],breaths:[],needs:[],mins:[],contacts:[],customActs:[],customEmos:[],health:{},lock:{},theme:'',font:'',dq:{},minGoal:10,buddy:{friends:[]},cards:[],medPresets:[],harborStyle:{},chats:[],pins:[],recent:[],course:{},chal2:{},wheel:[],spoons:{},advance:{},work:{},design:''};
const KEYS = Object.keys(DEF);
const S = H.S = {}; let meta = {};
const clone = o => JSON.parse(JSON.stringify(o));
try{const o=JSON.parse(localStorage.getItem('harbor-v1')||'null'); if(o){meta=o.meta||{}; for(const k of KEYS) if(o.data&&o.data[k]!==undefined) S[k]=o.data[k];}}catch(e){}
for(const k of KEYS) if(S[k]===undefined) S[k]=clone(DEF[k]);
S.profile = Object.assign(clone(DEF.profile), S.profile);
for(const k of ['care','sober','symptoms','a11y']) S[k]=Object.assign(clone(DEF[k]),S[k]);
function saveLocal(){try{localStorage.setItem('harbor-v1',JSON.stringify({data:S,meta}))}catch(e){}}
let coll=null; const timers={}, writing={}, pending={};
let syncText='Saved on this device';
H.syncState = () => syncText;
H.save = key => {meta[key]=Date.now(); saveLocal(); if(coll){pending[key]=true; clearTimeout(timers[key]); timers[key]=setTimeout(()=>flush(key),700);}};
async function flush(k){
 if(writing[k]) return; writing[k]=true; pending[k]=false;
 try{const v=JSON.stringify(S[k]); if(v.length>250000) H.toast('This section is very large — consider exporting and trimming old entries.');
  await coll.doc(k).set({v,u:meta[k]||Date.now()});}
 catch(e){ if(e&&e.code==='quota_exceeded') H.toast('Your storage is full. Export and delete old entries to keep syncing.'); }
 finally{writing[k]=false; if(pending[k]) flush(k);}
}
async function initDb(){
 if(!window.claude||!claude.use) return;
 try{
  const [db,user] = await Promise.all([claude.use('db'),claude.use('user')]);
  if(!db||!user) return; const id = await user.id(); if(!id) return;
  coll = db.collection('data/users/'+id);
  const snap = await Promise.race([coll.get(), new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),10000))]);
  const remote={}; snap.docs.forEach(d=>{if(d.exists) remote[d.id]=d.data()});
  let changed=false;
  for(const k of KEYS){const r=remote[k], lu=meta[k]||0;
   if(r && (r.u||0)>lu){try{S[k]=JSON.parse(r.v); meta[k]=r.u; changed=true}catch(e){}}
   else if(lu && (!r||(r.u||0)<lu)){pending[k]=true; flush(k);} }
  S.profile=Object.assign(clone(DEF.profile),S.profile);
  syncText='Synced privately to your account'; for(const k of ['care','sober','symptoms','a11y']) S[k]=Object.assign(clone(DEF[k]),S[k]); if(changed){saveLocal(); H.applyA11y&&H.applyA11y(); render();} else updateSync();
 }catch(e){ coll=coll||null; syncText = coll? 'Saved on this device — account sync will retry' : 'Saved on this device'; updateSync(); }
}
function updateSync(){const el=$('#syncState'); if(el) el.textContent=syncText;}

/* ---------- AI, text to speech ---------- */
const SAFETY_BASE = `You are part of Harbor, a mental health education and self-help website. You are an AI, not a licensed clinician. Be warm, plain-spoken, accurate and evidence-informed (CBT, DBT, ACT, motivational interviewing, behavioral activation, mindfulness, psychoeducation from bodies like NIMH, NHS and WHO). Never diagnose; you may describe what symptoms can be consistent with and recommend a professional assessment. Don't recommend specific medication doses. If the person mentions suicide, self-harm, harming others, abuse, psychosis, or a medical emergency: respond with care first, ask directly about their immediate safety, and give crisis options (US/Canada call or text 988; UK/Ireland Samaritans 116 123; Australia Lifeline 13 11 14; elsewhere findahelpline.com or local emergency number), and encourage reaching a trusted person now. Never provide information about methods of self-harm or suicide. For eating concerns, avoid numbers for calories, weights or exercise targets. Use plain text with short paragraphs or simple dash lists; no markdown headings or bold.`;
Object.defineProperty(H,'SAFETY',{get(){return SAFETY_BASE+(S.lang?` Always reply in ${S.lang}.`:' Reply in the language the person writes in.');}});
H.ai = async (input,opts={}) => {
 const s = window.claude&&claude.use ? await claude.use('sample') : null;
 if(!s) throw {code:'not_granted',message:'AI features are not available in this view.'};
 return s(input,{onText:opts.onText,signal:opts.signal,modelTier:opts.tier||'default',cache:false});
};
H.aiError = e => e&&e.code==='rate_limited' ? 'The AI is busy right now. Please wait a minute and try again.' : e&&e.code==='not_granted' ? 'AI features are unavailable here. Make sure you are signed in and allow AI access when asked.' : 'Something went wrong reaching the AI. Please try again.';
H.aiInto = async (el,prompt,opts={}) => {
 if(!el) return; el.textContent='Thinking…'; const btn=opts.btn; if(btn) btn.disabled=true;
 try{const r=await H.ai(prompt,{tier:opts.tier,onText:({text})=>{el.textContent=text}}); el.textContent=r.text; opts.done&&opts.done(r.text); return r.text;}
 catch(e){el.textContent=H.aiError(e);} finally{if(btn) btn.disabled=false;}
};
H.context = () => {
 if(!S.profile.personal) return 'The person has chosen not to share their Harbor data.';
 const m=S.moods.slice(-14); const avg=m.length?(m.reduce((a,b)=>a+b.v,0)/m.length).toFixed(1):'none';
 const emos={}; m.forEach(x=>(x.emo||[]).forEach(e=>emos[e]=(emos[e]||0)+1));
 const topE=Object.entries(emos).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]).join(', ')||'none logged';
 const sc=SCREENERS.map(s=>{const l=[...S.screens].reverse().find(x=>x.id===s.id);return l?`${s.n} ${l.score} (${l.band}, ${fmtDate(l.ts.slice(0,10))})`:null}).filter(Boolean).join('; ')||'none';
 const progs=Object.keys(S.programs).map(id=>{const p=PROGRAMS.find(x=>x.id===id);return p?`${p.n} day ${(S.programs[id].done||[]).length}/${p.len}`:''}).filter(Boolean).join('; ')||'none';
 const goals=S.goals.filter(g=>!g.done).map(g=>`${g.t} (${g.progress||0}%)`).join('; ')||'none';
 const sl=S.sleep.slice(-7); const sAvg=sl.length?(sl.reduce((a,b)=>a+(b.hours||0),0)/sl.length).toFixed(1)+' h':'not logged';
 return `Name: ${S.profile.name||'not given'}. Mood last 14 entries average ${avg}/5; frequent emotions: ${topE}. Average sleep last week: ${sAvg}. Latest self-checks: ${sc}. Programs: ${progs}. Goals: ${goals}.`;
};
H.speak = async (text,btn) => {
 const t = window.claude&&claude.use ? await claude.use('tts') : null;
 if(!t){H.toast('Read-aloud isn’t available in this browser.');return;}
 if(btn&&btn.dataset.speaking==='1'){t.stop();return;}
 try{ if(btn){btn.dataset.speaking='1'; btn.dataset.label=btn.textContent; btn.textContent='Stop';}
  await t.speak(String(text).slice(0,2000),{voice:S.profile.voice||'buttery'}); }
 catch(e){ if(e&&e.code==='rate_limited') H.toast('Read-aloud is busy; try again shortly.'); }
 finally{ if(btn){btn.dataset.speaking='0'; btn.textContent=btn.dataset.label||'Read aloud';} }
};
H.acts.speak = el => { const src = el.dataset.text || (document.getElementById(el.dataset.src)||{}).innerText || ''; H.speak(src,el); };

/* ---------- UI helpers ---------- */
H.toast = msg => {const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(H._tt); H._tt=setTimeout(()=>t.classList.remove('show'),2600);};
H.dialog = html => {$('#dlgBody').innerHTML=html; $('#dlg').showModal();};
$('#dlgClose').onclick = () => $('#dlg').close();
H.confirm = (msg,yes='Yes, continue') => new Promise(res=>{
 H.dialog(`<h3>${esc(msg)}</h3><div class="row" style="margin-top:12px"><button class="btn coral" id="cfYes">${esc(yes)}</button></div>`);
 $('#cfYes').onclick=()=>{$('#dlg').close();res(true)}; $('#dlg').addEventListener('close',()=>res(false),{once:true});
});
H.copy = async text => { try{await navigator.clipboard.writeText(text); H.toast('Copied');}
 catch(e){ H.dialog(`<h3>Copy this text</h3><textarea style="min-height:240px" readonly>${esc(text)}</textarea>`); } };
H.MOODS = [['Awful',-10],['Low',-5],['Okay',0],['Good',6],['Great',11]];
H.face = (v,size=30) => {const c=H.MOODS[v-1][1]; const col=['#c9584a','#e08a5b','#d6b25a','#6fb38a','#3f9a7a'][v-1];
 return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="${col}"/><circle cx="14" cy="16" r="2.4" fill="#123"/><circle cx="26" cy="16" r="2.4" fill="#123"/><path d="M12 ${26-c/4} Q20 ${26+c/2.2} 28 ${26-c/4}" stroke="#123" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;};
H.chart = (el, pts, o={}) => { // pts: [{label,y}] y may be null
 const draw=()=>{const W=el.clientWidth,Hh=el.clientHeight; if(!W) return; const pl=30,pr=10,pt=12,pb=26;
  const min=o.min??0,max=o.max??Math.max(1,...pts.map(p=>p.y||0)); const n=pts.length; const x=i=>pl+(n<2?0:(W-pl-pr)*i/(n-1)); const y=v=>pt+(Hh-pt-pb)*(1-(v-min)/(max-min||1));
  let grid=''; const ticks=o.ticks||[min,(min+max)/2,max]; ticks.forEach(t=>{grid+=`<line x1="${pl}" x2="${W-pr}" y1="${y(t)}" y2="${y(t)}" stroke="currentColor" opacity=".12"/><text x="${pl-6}" y="${y(t)+4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${esc(o.fmt?o.fmt(t):Math.round(t*10)/10)}</text>`});
  let d='',dots=''; pts.forEach((p,i)=>{if(p.y==null) return; d+=(d?'L':'M')+x(i).toFixed(1)+' '+y(p.y).toFixed(1); dots+=`<circle cx="${x(i)}" cy="${y(p.y)}" r="3.5" fill="var(--sea)"><title>${esc(p.label)}: ${esc(p.y)}</title></circle>`});
  const every=Math.ceil(n/(W<520?4:8)); let lab=''; pts.forEach((p,i)=>{if(i%every===0||(i===n-1&&(n-1)%every>=every/2)) lab+=`<text x="${x(i)}" y="${Hh-6}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${esc(p.short||p.label)}</text>`});
  el.innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.aria||'Chart')}">${grid}<path d="${d}" fill="none" stroke="var(--sea)" stroke-width="2.5" stroke-linejoin="round"/>${dots}${lab}</svg>`;
  if(!pts.some(p=>p.y!=null)) el.innerHTML=`<p class="muted" style="padding:20px">No entries yet.</p>`;};
 const ro=new ResizeObserver(draw); ro.observe(el); H.observers.push(ro); draw();
};
H.empty = (t,link,label) => `<div class="card"><p>${esc(t)}</p>${link?`<p style="margin-top:10px"><a class="btn sm" href="#${link}">${esc(label)}</a></p>`:''}</div>`;

/* ---------- navigation ---------- */
const IC = {home:'<path d="M3 11l9-7 9 7v9H15v-6H9v6H3z"/>',feed:'<path d="M4 5h16M4 10h16M4 15h10M4 20h7"/>',companion:'<path d="M4 5h16v11H9l-5 4z"/>',library:'<path d="M5 4h4v16H5zM11 4h4v16h-4zM17 5l3 .8-3.6 14.2-3-.8"/>',screen:'<path d="M9 4h6v3H9zM6 6h12v15H6zM9 12l2 2 4-4"/>',coaching:'<path d="M12 3l2.6 5.6 6 .6-4.5 4 1.3 6-5.4-3.2-5.4 3.2 1.3-6-4.5-4 6-.6z"/>',tools:'<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9a4 4 0 0 1-2-2zM4 4l4 4"/>',care:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',insights:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',resources:'<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',sessions:'<path d="M7 8h10M7 12h6"/><path d="M3 4h18v13H8l-5 4z"/>',careplan:'<path d="M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4"/>',community:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c1-4 4-6 6-6s5 2 6 6M12 20c1-4 2.5-6 4-6 2 0 5 2 6 6"/>',family:'<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/><path d="M9 12h6"/>',navigator:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',guides:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>',quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 16.5v.5"/>',relax:'<path d="M3 15c3-3 6-3 9 0s6 3 9 0M3 10c3-3 6-3 9 0s6 3 9 0"/>',match:'<circle cx="9" cy="8" r="3"/><path d="M3 20c1-4 3-6 6-6s5 2 6 6"/><path d="M16 11l2 2 4-4"/>',events:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',buddies:'<circle cx="9" cy="9" r="3"/><path d="M3 20c1-4 3-6 6-6s5 2 6 6M17 8v6M14 11h6"/>',need:'<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',saved:'<path d="M6 3h12v18l-6-4-6 4z"/>',rooms:'<path d="M4 5h12v8H8l-4 3zM20 9v9l-3-2h-6"/>',kids:'<circle cx="12" cy="7" r="3"/><path d="M6 21c0-4 3-7 6-7s6 3 6 7M12 14v7"/>',pro:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',challenges:'<path d="M4 21V4h11l-1 4h6v9H9l1-4H4"/>',learn:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',work:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',developer:'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.4"/><circle cx="12" cy="7.5" r="1.4"/><circle cx="16" cy="10" r="1.4"/><path d="M12 21a3 3 0 0 1 0-6h2"/>',sitemap:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',reminders:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>',prefs:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',about:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'};
const NAV = [['','Today'],['home','Home'],['search','Search Harbor'],['feed','Daily feed'],['need','I need help with…'],['saved','My saved library'],['events','Live events'],['buddies','Buddies'],['','Support'],['companion','AI companion'],['sessions','Counseling sessions'],['careplan','My care plan'],['community','Community'],['rooms','Live support rooms'],['care','Find care'],['match','Therapist match'],['family','For family & friends'],['kids','Kids & teens'],['work','Work & school'],['','Learn'],['library','Encyclopedia'],['navigator','Symptom navigator'],['guides','Guides & medications'],['screen','Self-checks'],['quiz','Quizzes & glossary'],['resources','Library & helplines'],['','Grow'],['coaching','Coaching'],['challenges','Challenges'],['learn','Courses'],['tools','Tools & trackers'],['calc','Calculators'],['relax','Sounds & sleep stories'],['insights','Insights & badges'],['','Professionals'],['pro','Counselor & coach portal'],['','Settings'],['developer','Developer: designs'],['sitemap','Site map'],['reminders','Reminders'],['prefs','Preferences'],['about','About Harbor']];
$('#navlinks').innerHTML = NAV.map(([k,l])=>k?`<a class="nl" href="#${k}" data-nav="${k}"><svg viewBox="0 0 24 24">${IC[k]}</svg>${l}</a>`:`<div class="grp">${l}</div>`).join('');
$('#menuBtn').onclick = () => $('#side').classList.toggle('open');
$('#side').addEventListener('click', e => { if(e.target.closest('a')) $('#side').classList.remove('open'); });
const parent = {condition:'library',screener:'screen',program:'coaching',tool:'tools',goals:'coaching',crisis:'',guide:'guides',meds:'guides',glossary:'quiz',quizrun:'quiz',session:'sessions',worksheets:'tools',badges:'insights',stories:'relax',apps:'resources',client:'pro',report:'care'};

function render(){
 H.observers.forEach(o=>o.disconnect()); H.observers=[]; if(H.cleanup){H.cleanup(); H.cleanup=null;}
 const h=(location.hash||'#home').slice(1)||'home'; const name=h.split('-')[0]; const arg=h.slice(name.length+1);
 const v=H.views[name]||H.views.home;
 const main=$('#view'); main.innerHTML = v.render(arg) + footer();
 const nav=parent[name]!==undefined?parent[name]:name;
 document.querySelectorAll('[data-nav]').forEach(a=>a.toggleAttribute('aria-current',a.dataset.nav===nav)&&a.setAttribute('aria-current','page'));
 document.title = (v.title?(typeof v.title==='function'?v.title(arg):v.title)+' — ':'')+'Harbor';
 v.mount&&v.mount(arg,main);
}
H.render = render;
function footer(){return `<footer class="foot"><p>Harbor offers education, self-help tools and AI support. It is not a substitute for diagnosis or treatment from a qualified professional, and its AI companion is not a therapist. If you are in danger, call your local emergency number or <a href="#crisis">see crisis lines</a>.</p><p><span id="syncState">${esc(syncText)}</span> · <a href="#about">About, privacy and sources</a></p></footer>`;}
window.addEventListener('hashchange',()=>{render(); window.scrollTo(0,0); $('#view').focus({preventScroll:true});});
document.addEventListener('click', e => { const el=e.target.closest('[data-act]'); if(!el) return; const f=H.acts[el.dataset.act]; if(f){e.preventDefault(); f(el,e);} });
document.addEventListener('change', e => { const el=e.target.closest('[data-change]'); if(el&&H.changes[el.dataset.change]) H.changes[el.dataset.change](el,e); });
document.addEventListener('submit', e => { const f=e.target; if(f.dataset.submit&&H.acts[f.dataset.submit]){e.preventDefault(); H.acts[f.dataset.submit](f,e);} });
H.acts.jump = el => { const t=document.getElementById(el.dataset.to); t&&t.scrollIntoView({behavior:'smooth'}); };
H.acts.chip = el => { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed')==='true'?'false':'true'); };
H.acts.pick = el => { el.parentElement.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed','false')); el.setAttribute('aria-pressed','true'); };

H.streak = () => {let n=0,d=today(); const set=new Set(S.moods.map(m=>m.d)); if(!set.has(d)) d=addDays(d,-1); while(set.has(d)){n++; d=addDays(d,-1);} return n;};
H.clone=clone; H.KEYS=KEYS; H.DEF=DEF;
/* ---------- HOME ---------- */
const greet = () => {const h=new Date().getHours(); return h<5?'Still up':h<12?'Good morning':h<18?'Good afternoon':'Good evening';};
H.views.home = {title:'Home', render(){
 const p=S.profile, t=today(), todays=S.moods.filter(m=>m.d===t), last=todays[todays.length-1];
 const streak=(()=>{let n=0,d=t; const set=new Set(S.moods.map(m=>m.d)); if(!set.has(d)) d=addDays(d,-1); while(set.has(d)){n++; d=addDays(d,-1);} return n;})();
 const feed=H.feedItems(H.deliveryIndex()).slice(0,3);
 const active=Object.keys(S.programs).map(id=>PROGRAMS.find(x=>x.id===id)).filter(Boolean);
 return `<section class="hero">
  <div class="txt"><h1>${greet()}${p.name?', '+esc(p.name):''}.</h1>
   <p class="lead">How are you, right now? One tap logs it. You can add detail later.</p>
   <div class="faces">${[1,2,3,4,5].map(v=>`<button class="face" data-act="quickMood" data-v="${v}" aria-pressed="${last&&last.v===v}">${H.face(v)}${H.MOODS[v-1][0]}</button>`).join('')}</div>
   <p class="small muted" id="qmNote">${last?`Logged ${esc(H.MOODS[last.v-1][0].toLowerCase())} today · <a href="#tool-mood">add emotions and notes</a>`:'Your check-ins stay private to you.'}${streak>1?` · ${streak}-day streak`:''}</p>
   <div class="row" style="margin-top:14px"><a class="btn" href="#companion">Talk it through</a><a class="btn ghost" href="#tool-breathe">Breathing exercise</a></div>
  </div>
  <div class="scene" aria-label="A harbor at dawn. The sun grows and shrinks to pace your breathing.">${H.sceneSVG()}<div class="breathcue" id="cue">Breathe with the sun</div></div>
 </section>
 <div class="section"><div class="row" style="justify-content:space-between"><h2>Today’s feed</h2><a href="#feed">Open feed and frequency settings</a></div>
  <div class="grid">${feed.map(H.feedCard).join('')}</div></div>
 <div class="section"><h2>Keep going</h2><div class="grid">
  ${active.length?active.map(pr=>{const done=(S.programs[pr.id].done||[]).length;return `<a class="card" href="#program-${pr.id}"><span class="kind">Coaching program</span><h3>${esc(pr.n)}</h3><div class="bar" style="margin:10px 0"><i style="width:${Math.round(done/pr.len*100)}%"></i></div><p>Day ${Math.min(done+1,pr.len)} of ${pr.len}</p></a>`}).join(''):`<a class="card" href="#coaching"><span class="kind">Coaching</span><h3>Start a program</h3><p>Guided 5–7 day programs for anxiety, mood, sleep, stress, self-compassion and more.</p></a>`}
  <a class="card" href="#tool-journal"><span class="kind">Reflect</span><h3>Journal</h3><p>${esc(PROMPTS[daysBetween('2024-01-01',t)%PROMPTS.length])}</p></a>
  <a class="card" href="#screen"><span class="kind">Self-check</span><h3>Check in on your mental health</h3><p>Validated questionnaires for depression, anxiety, trauma, alcohol, ADHD and wellbeing.</p></a>
  <a class="card" href="#tool-safety"><span class="kind">Be prepared</span><h3>Safety plan</h3><p>${S.safety&&Object.values(S.safety).some(Boolean)?'Review your plan.':'Write a plan for hard moments, before you need it.'}</p></a>
 </div></div>
 <div class="section"><h2>Support for you</h2><div class="grid"><a class="card" href="#sessions"><span class="kind">AI counseling</span><h3>Start a session</h3><p>Structured sessions with an agenda, notes and between-session practice.</p></a><a class="card" href="#careplan"><span class="kind">Treatment</span><h3>My care plan</h3><p>A personalized plan built from your check-ins and self-checks.</p></a><a class="card" href="#navigator"><span class="kind">Learn</span><h3>Symptom navigator</h3><p>Describe what you’re experiencing and find relevant topics and checks.</p></a><a class="card" href="#community"><span class="kind">Peer support</span><h3>Community</h3><p>Share and support others anonymously, with moderation.</p></a></div></div>
 <div class="section"><h2>Quick tools</h2><div class="grid">${[['tool-grounding','5-4-3-2-1 grounding','Pull attention back to the present.'],['tool-thoughts','Thought record','Untangle a difficult thought with CBT.'],['tool-sleep','Sleep diary','Track nights and spot patterns.'],['tool-meditate','Meditation timer','Sit for a few quiet minutes.'],['tool-worry','Worry time','Park worries for later.'],['tool-skills','DBT and ACT skills','Fast skills for strong emotions.']].map(([h,t,d])=>`<a class="card" href="#${h}"><h3>${t}</h3><p>${d}</p></a>`).join('')}</div></div>
 <div class="section notice"><strong>Need to talk to someone now?</strong> In the US or Canada call or text 988. UK and Ireland: Samaritans 116 123. Australia: Lifeline 13 11 14. <a href="#crisis">More helplines</a></div>`;},
 mount(){ H.breathScene(); }};
H.acts.quickMood = el => { const v=+el.dataset.v; const t=today(); const ex=S.moods.find(m=>m.d===t&&m.quick);
 if(ex){ex.v=v; ex.ts=new Date().toISOString();} else S.moods.push({id:uid(),d:t,ts:new Date().toISOString(),v,emo:[],act:[],note:'',quick:true});
 H.save('moods'); el.parentElement.querySelectorAll('.face').forEach(b=>b.setAttribute('aria-pressed',b===el));
 $('#qmNote').innerHTML=`Logged ${esc(H.MOODS[v-1][0].toLowerCase())} · <a href="#tool-mood">add emotions and notes</a>${v<=2?' · <a href="#companion">talk it through</a>':''}`; };
H.sceneSVG = () => `<svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs><radialGradient id="sg"><stop offset="0" stop-color="#fff3d6"/><stop offset=".6" stop-color="#ffc46b"/><stop offset="1" stop-color="#f39a55"/></radialGradient><radialGradient id="glow"><stop offset="0" stop-color="#ffd590" stop-opacity=".7"/><stop offset="1" stop-color="#ffd590" stop-opacity="0"/></radialGradient>
 <clipPath id="sky"><rect width="600" height="212"/></clipPath></defs>
 <g clip-path="url(#sky)"><circle cx="290" cy="200" r="140" fill="url(#glow)" id="glow"/><g id="sun" style="transform-origin:290px 205px"><circle cx="290" cy="205" r="52" fill="url(#sg)"/></g></g>
 <path d="M0 196 C60 186 110 192 170 184 S280 190 330 182 S430 192 480 186 L600 190 V212 H0z" style="fill:var(--hill)" opacity=".7"/>
 <rect y="211" width="600" height="130" style="fill:var(--water)"/>
 <g fill="#ffd9a0" opacity=".55"><rect x="256" y="222" width="68" height="3" rx="1.5"/><rect x="246" y="236" width="88" height="3" rx="1.5" opacity=".7"/><rect x="266" y="252" width="48" height="3" rx="1.5" opacity=".6"/><rect x="252" y="270" width="76" height="2.5" rx="1.2" opacity=".4"/></g>
 <g stroke="#cfe8ec" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"><path d="M30 240 q20 -6 40 0 t40 0"/><path d="M380 262 q20 -6 40 0 t40 0"/><path d="M90 300 q20 -6 40 0 t40 0"/><path d="M420 316 q20 -6 40 0 t40 0"/></g>
 <path d="M380 214 C410 194 470 188 600 194 V242 H370z" style="fill:var(--rock)"/><path d="M392 214 C420 202 480 198 600 202 V214z" style="fill:var(--rock2)"/>
 <g transform="translate(445 94)"><path d="M-14 104 L-9 24 H9 L14 104z" fill="#f4f1ea"/><path d="M-12 76 H12 L13 90 H-13z M-10 44 H10 L11 58 H-11z" fill="#e2553f"/><rect x="-12" y="12" width="24" height="12" fill="#173d47"/><rect x="-8" y="2" width="16" height="12" fill="#ffd590"/><path d="M-12 2 L0 -10 L12 2z" fill="#173d47"/><path d="M-8 8 L-170 -14 L-170 34z" fill="#fff3d6" opacity=".18" id="beam"/></g>
 <g transform="translate(185 238)"><path d="M-30 0 H30 L22 12 H-22z" fill="#f4f1ea"/><path d="M0 0 V-40 L22 -4z" fill="#ffe7c2"/><path d="M-2 0 V-34 L-20 -4z" fill="#f6d2a2"/></g>
 <g stroke="#173d47" stroke-width="1.6" fill="none"><path d="M200 120 q6 -5 12 0 q6 -5 12 0"/><path d="M232 100 q5 -4 10 0 q5 -4 10 0"/></g></svg>`;
H.breathScene = () => { const sun=$('#sun'), cue=$('#cue'); if(!sun) return; const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches; let raf, start=performance.now();
 const step=now=>{ if(!document.body.contains(sun)) return; const t=((now-start)/1000)%10; const inh=t<4; const k=inh?t/4:1-(t-4)/6; const e=0.5-0.5*Math.cos(Math.PI*k);
  if(!reduce) sun.style.transform=`scale(${0.82+0.36*e})`; cue.textContent=inh?'Breathe in… '+Math.ceil(4-t):'Breathe out… '+Math.ceil(10-t); raf=requestAnimationFrame(step); };
 raf=requestAnimationFrame(step); H.cleanup=()=>cancelAnimationFrame(raf); };

/* ---------- FEED ---------- */
const FREQS=[[1,'Daily'],[2,'Every other day'],[3,'Twice a week (every 3 days)'],[7,'Weekly'],[14,'Every two weeks'],[30,'Monthly']];
const TOPICS=[...new Set(FEED.map(f=>f[3]))].sort();
H.deliveryIndex = () => Math.max(0,Math.floor(daysBetween(S.profile.start||today(),today())/(S.profile.freq||1)));
H.feedItems = i => { const tp=S.profile.topics||[]; let pool=FEED.map((f,ix)=>({f,ix})).filter(x=>!tp.length||tp.includes(x.f[3])); if(pool.length<3) pool=FEED.map((f,ix)=>({f,ix}));
 let seed=(i+1)*9301+49297; const rnd=()=>(seed=(seed*9301+49297)%233280)/233280; const sh=[...pool]; const cycle=Math.floor(i*(S.profile.count||3)/sh.length);
 seed=(cycle+7)*7919; for(let k=sh.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));[sh[k],sh[j]]=[sh[j],sh[k]];}
 const c=S.profile.count||3, out=[]; for(let k=0;k<c;k++) out.push(sh[(i*c+k)%sh.length]); return out; };
H.feedCard = ({f,ix}) => { const [k,t,b,topic,tool]=f; const saved=S.favs.includes('feed:'+ix);
 return `<div class="card"><span class="kind">${esc(k)} · ${esc(topic)}</span><h3>${esc(t)}</h3><p>${esc(b)}</p><div class="row" style="margin-top:12px">${tool?`<a class="btn sm" href="#${tool==='care'||tool==='safety'?(tool==='care'?'care':'tool-safety'):'tool-'+tool}">Try it</a>`:''}<button class="btn ghost sm" data-act="speak" data-text="${esc(t+'. '+b)}">Read aloud</button><button class="btn ghost sm" data-act="fav" data-id="feed:${ix}">${saved?'Saved':'Save'}</button></div></div>`; };
H.acts.fav = el => { const id=el.dataset.id; const i=S.favs.indexOf(id); if(i>=0){S.favs.splice(i,1); el.textContent='Save';} else {S.favs.push(id); el.textContent='Saved';} H.save('favs'); };
H.views.feed = {title:'Daily feed', render(){
 const p=S.profile, i=H.deliveryIndex(), next=addDays(p.start,(i+1)*p.freq);
 const saved=S.favs.filter(x=>x.startsWith('feed:')).map(x=>({f:FEED[+x.slice(5)],ix:+x.slice(5)})).filter(x=>x.f);
 return `<h1>Your feed</h1><p class="lead">Short, evidence-based tips, facts, skills and reflections, delivered as often as suits you.</p>
 <div class="card"><h3>Delivery settings</h3><div class="grid two"><div><label for="fFreq">How often</label><select id="fFreq" data-change="feedFreq">${FREQS.map(([v,l])=>`<option value="${v}" ${p.freq==v?'selected':''}>${l}</option>`).join('')}${FREQS.some(f=>f[0]==p.freq)?'':`<option value="${p.freq}" selected>Every ${p.freq} days</option>`}<option value="custom">Custom: every N days…</option></select></div>
 <div><label for="fCount">Items per delivery</label><select id="fCount" data-change="feedCount">${[1,2,3,4,5,7,10].map(n=>`<option ${p.count==n?'selected':''}>${n}</option>`).join('')}</select></div></div>
 <label>Topics (leave all off for everything)</label><div class="chips">${TOPICS.map(t=>`<button class="chip" data-act="feedTopic" data-t="${esc(t)}" aria-pressed="${(p.topics||[]).includes(t)}">${esc(t)}</button>`).join('')}</div>
 <p class="small muted" style="margin-top:12px">Next delivery: ${p.freq===1?'tomorrow':fmtDate(next)}. Want more depth? Each card links to a tool, and the AI can write a personalized piece any time. Harbor can’t send push notifications from this page; open it whenever you like and your delivery will be waiting.</p></div>
 <div class="section"><div class="row" style="justify-content:space-between"><h2>${p.freq===1?'Today':'This delivery'}</h2><button class="btn sm" data-act="feedAI" id="feedAIbtn">Write me a personalized piece</button></div>
 <div class="ai-out" id="feedAI"></div><div class="grid" style="margin-top:14px">${H.feedItems(i).map(H.feedCard).join('')}</div></div>
 ${i>0?`<div class="section"><h2>Earlier deliveries</h2>${[1,2,3].filter(k=>i-k>=0).map(k=>`<h3 style="margin-top:18px">${fmtDate(addDays(p.start,(i-k)*p.freq))}</h3><div class="grid">${H.feedItems(i-k).map(H.feedCard).join('')}</div>`).join('')}</div>`:''}
 <div class="section"><h2>Saved</h2>${saved.length?`<div class="grid">${saved.map(H.feedCard).join('')}</div>`:'<p class="muted">Tap Save on any card to keep it here.</p>'}</div>`;}};
H.changes.feedFreq = el => { if(el.value==='custom'){ H.dialog(`<h3>Custom frequency</h3><label for="cf">Deliver every how many days? (1–90)</label><input id="cf" type="number" min="1" max="90" value="${S.profile.freq}"><button class="btn" style="margin-top:10px" id="cfGo">Save</button>`); $('#cfGo').onclick=()=>{const n=Math.max(1,Math.min(90,+$('#cf').value||1)); S.profile.freq=n; S.profile.start=today(); H.save('profile'); $('#dlg').close(); render(); H.toast('Delivering every '+n+' day'+(n>1?'s':''));}; return; } S.profile.freq=+el.value; S.profile.start=addDays(today(),0); H.save('profile'); render(); H.toast('Delivery frequency updated'); };
H.changes.feedCount = el => { S.profile.count=+el.value; H.save('profile'); render(); };
H.acts.feedTopic = el => { const t=el.dataset.t; const a=S.profile.topics||(S.profile.topics=[]); const i=a.indexOf(t); i>=0?a.splice(i,1):a.push(t); H.save('profile'); render(); };
H.acts.feedAI = el => H.aiInto($('#feedAI'), `${H.SAFETY}\n\nWrite one short, warm, practical mental health piece (120–180 words) for this person's daily feed. Topics they chose: ${(S.profile.topics||[]).join(', ')||'any'}. Context: ${H.context()}\nInclude a title on the first line, one evidence-based insight, and one small action for today. Plain text.`, {btn:el});

/* ---------- ENCYCLOPEDIA ---------- */
const CATS=[...new Set(CONDITIONS.map(c=>c.c))];
let libQ='', libCat='';
H.views.library = {title:'Encyclopedia', render(){
 return `<h1>Mental health encyclopedia</h1><p class="lead">${CONDITIONS.length} conditions and challenges: what they are, signs and symptoms, causes, how they’re diagnosed, treatments that work, self-management, how to help someone, and myths.</p>
 <div class="row"><input id="libQ" type="search" placeholder="Search conditions, symptoms or treatments (try ‘panic’, ‘sleep’, ‘EMDR’)" value="${esc(libQ)}" aria-label="Search the encyclopedia" style="flex:1 1 320px"></div>
 <div class="chips" style="margin-top:12px"><button class="chip" data-act="libCat" data-c="" aria-pressed="${!libCat}">All</button>${CATS.map(c=>`<button class="chip" data-act="libCat" data-c="${esc(c)}" aria-pressed="${libCat===c}">${esc(c)}</button>`).join('')}</div>
 <div id="libRes" class="section" style="margin-top:20px"></div>`;},
 mount(){ const inp=$('#libQ'); const run=()=>{libQ=inp.value; H.libResults();}; inp.addEventListener('input',run); H.libResults(); }};
H.libResults = () => { const q=libQ.trim().toLowerCase();
 const list=CONDITIONS.filter(c=>(!libCat||c.c===libCat)&&(!q||[c.n,c.a,c.s,c.c,...c.sy,...c.tx].join(' ').toLowerCase().includes(q))).sort((a,b)=>a.n.localeCompare(b.n));
 const groups={}; list.forEach(c=>(groups[c.c]=groups[c.c]||[]).push(c));
 $('#libRes').innerHTML = list.length ? Object.entries(groups).map(([g,cs])=>`<h2 style="margin-top:24px">${esc(g)}</h2><div class="grid">${cs.map(c=>`<a class="card" href="#condition-${c.id}"><h3>${esc(c.n)}</h3>${c.a?`<p class="small" style="margin-bottom:6px">${esc(c.a)}</p>`:''}<p>${esc(c.s.slice(0,130))}…</p></a>`).join('')}</div>`).join('')
  : `<div class="card"><p>Nothing matches “${esc(libQ)}”.</p><p style="margin-top:10px"><button class="btn sm" data-act="askAI" data-q="${esc('Tell me about '+libQ+' in mental health: what it is, signs, and evidence-based treatments.')}">Ask the AI companion instead</button></p></div>`; };
H.acts.libCat = el => { libCat=el.dataset.c; render(); };
H.acts.askAI = el => { H.pendingPrompt=el.dataset.q; H.pendingMode='learn'; location.hash='companion'; };
const SECS=[['sy','Symptoms'],['ws','Signs others may notice'],['ca','Causes and risk factors'],['dx','Diagnosis'],['tx','Treatments that work'],['sm','Self-management'],['hp','Helping someone'],['m','Myths and facts'],['o','Outlook']];
H.views.condition = {title:a=>(CONDITIONS.find(c=>c.id===a)||{}).n||'Condition', render(id){
 const c=CONDITIONS.find(x=>x.id===id); if(!c) return H.empty('That page doesn’t exist.','library','Back to the encyclopedia');
 const scr=SCREENERS.find(s=>s.link===c.id); const rel=CONDITIONS.filter(x=>x.c===c.c&&x.id!==c.id).slice(0,6); const fav=S.favs.includes('cond:'+c.id);
 const li=a=>`<ul class="clean">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 const txLi=a=>`<ul class="clean">${a.map(x=>{const [h,...r]=x.split(' — ');return `<li><strong>${esc(h)}</strong>${r.length?' — '+esc(r.join(' — ')):''}</li>`}).join('')}</ul>`;
 return `<p class="small"><a href="#library">Encyclopedia</a> / ${esc(c.c)}</p>
 <div class="cond-head"><h1>${esc(c.n)}</h1>${c.a?`<p class="muted">Also known as: ${esc(c.a)}</p>`:''}<p id="condSum" style="font-size:18px;max-width:72ch">${esc(c.s)}</p><p class="small muted">${esc(c.p)}</p>
 <div class="row" style="margin-top:14px"><button class="btn ghost sm" style="border-color:currentColor;color:inherit" data-act="speak" data-src="condSum">Read aloud</button><button class="btn ghost sm" style="border-color:currentColor;color:inherit" data-act="askAI" data-q="${esc('I just read about '+c.n+'. Can you explain it simply and answer my questions?')}">Ask the AI about this</button>${scr?`<a class="btn ghost sm" style="border-color:currentColor;color:inherit" href="#screener-${scr.id}">Take the ${esc(scr.n)} self-check</a>`:''}<button class="btn ghost sm" style="border-color:currentColor;color:inherit" data-act="fav" data-id="cond:${c.id}">${fav?'Saved':'Save'}</button></div></div>
 <div class="toc">${SECS.map(([k,l])=>`<button class="chip" data-act="jump" data-to="sec-${k}">${l}</button>`).join('')}</div>
 <div class="cols">
  <div class="card" id="sec-sy"><h3>Symptoms</h3>${li(c.sy)}</div>
  <div class="card" id="sec-ws"><h3>Signs others may notice</h3>${li(c.ws)}</div>
  <div class="card" id="sec-ca"><h3>Causes and risk factors</h3>${li(c.ca)}</div>
  <div class="card" id="sec-dx"><h3>How it’s diagnosed</h3><p>${esc(c.dx)}</p></div></div>
 <div class="card section" id="sec-tx"><h3>Treatments that work</h3>${txLi(c.tx)}<p class="small muted" style="margin-top:10px">Treatment decisions should be made with a qualified professional. <a href="#care">How to find care</a></p></div>
 <div class="cols section"><div class="card" id="sec-sm"><h3>Self-management and coping</h3>${li(c.sm)}</div><div class="card" id="sec-hp"><h3>How to help someone</h3>${li(c.hp)}</div></div>
 <div class="notice section"><strong>When to get help urgently.</strong> ${esc(c.u)}</div>
 <div class="card section" id="sec-m"><h3>Myths and facts</h3>${c.m.map(([m,f])=>`<div class="myth"><p><strong>Myth:</strong> ${esc(m)}</p><p style="margin:0"><strong>Fact:</strong> ${esc(f)}</p></div>`).join('')}</div>
 <div class="card section" id="sec-o"><h3>Outlook</h3><p>${esc(c.o)}</p></div>
 ${rel.length?`<div class="section"><h2>Related</h2><div class="grid">${rel.map(r=>`<a class="card" href="#condition-${r.id}"><h3>${esc(r.n)}</h3><p>${esc(r.s.slice(0,100))}…</p></a>`).join('')}</div></div>`:''}
 <p class="small muted section">Content is general education summarized from clinical guidelines (such as DSM-5-TR, ICD-11, NICE, NIMH and WHO) and may not reflect every country’s practice. It doesn’t replace professional advice.</p>`;}};

/* ---------- SELF-CHECKS ---------- */
H.views.screen = {title:'Self-checks', render(){
 return `<h1>Self-checks</h1><p class="lead">Validated questionnaires used by clinicians worldwide. They take two to five minutes and can help you decide whether to seek an assessment. They are not diagnoses.</p>
 <div class="grid">${SCREENERS.map(s=>{const l=[...S.screens].reverse().find(x=>x.id===s.id);return `<a class="card" href="#screener-${s.id}"><span class="kind">${esc(s.t)}</span><h3>${esc(s.n)}</h3><p>${esc(s.d)}</p>${l?`<p class="small" style="margin-top:8px"><span class="pill">Last: ${l.score} · ${esc(l.band)}</span></p>`:''}</a>`}).join('')}</div>
 <div class="section card"><h3>Your history</h3>${S.screens.length?`<table class="stack"><thead><tr><th>Date</th><th>Check</th><th class="n">Score</th><th>Result</th></tr></thead><tbody>${[...S.screens].reverse().slice(0,30).map(x=>`<tr><td>${fmtDate(x.ts.slice(0,10))}</td><td>${esc((SCREENERS.find(s=>s.id===x.id)||{}).n)}</td><td class="n">${x.score}</td><td>${esc(x.band)}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">Your results will appear here so you can track change over time.</p>'}</div>`;}};
H.views.screener = {title:a=>(SCREENERS.find(s=>s.id===a)||{}).n||'Self-check', render(id){
 const s=SCREENERS.find(x=>x.id===id); if(!s) return H.empty('Not found.','screen','All self-checks');
 const items = s.multi ? s.multi.map(([q,o])=>({q,o})) : s.items.map(q=>({q,o:s.opts}));
 return `<p class="small"><a href="#screen">Self-checks</a></p><h1>${esc(s.n)} · ${esc(s.t)}</h1><p class="lead">${esc(s.d)}</p>
 <form data-submit="scoreScreen" data-id="${s.id}" class="card"><p><strong>${esc(s.q)}</strong></p>
 ${items.map((it,i)=>`<div class="q"><div>${i+1}. ${esc(it.q)}</div><div class="opts">${it.o.map((o,j)=>`<button type="button" class="chip" data-act="pick" data-q="${i}" data-v="${j}" aria-pressed="false">${esc(o)}</button>`).join('')}</div></div>`).join('')}
 <div class="row" style="margin-top:16px"><button class="btn" type="submit">See my result</button><span class="small muted" id="scrMsg"></span></div></form><div id="scrOut" class="section"></div>`;}};
H.acts.scoreScreen = f => { const s=SCREENERS.find(x=>x.id===f.dataset.id); const n=s.multi?s.multi.length:s.items.length; const ans=[];
 for(let i=0;i<n;i++){const b=f.querySelector(`[data-q="${i}"][aria-pressed="true"]`); if(!b){$('#scrMsg').textContent='Please answer every question.'; return;} ans.push(+b.dataset.v);}
 $('#scrMsg').textContent='';
 let score; if(s.score) score=s.score(ans); else if(s.asrs) score=ans.filter((v,i)=>i<3?v>=2:v>=3).length; else score=ans.reduce((a,b)=>a+b,0);
 let disp=score; if(s.scale) disp=score*s.scale;
 const band=(s.bands.find(([mx])=>disp<=mx)||s.bands[s.bands.length-1])[1];
 S.screens.push({id:s.id,ts:new Date().toISOString(),score:disp,band}); H.save('screens');
 const crisis = s.crisisItem!=null && ans[s.crisisItem]>0;
 const high = s.high ? s.high(disp) : (s.id==='phq9'&&score>=10)||(s.id==='gad7'&&score>=10)||(s.id==='who5'&&disp<=50)||(s.id==='pcptsd5'&&score>=3)||(s.id==='auditc'&&score>=3)||(s.id==='asrs'&&score>=4);
 $('#scrOut').innerHTML = `${crisis?`<div class="notice" style="margin-bottom:16px"><strong>You mentioned thoughts of being better off dead or hurting yourself.</strong> That matters, and you deserve support right now. Please reach out: call or text 988 (US/Canada), Samaritans 116 123 (UK/Ireland), Lifeline 13 11 14 (Australia), or your local emergency number. <a href="#crisis">All crisis lines</a> · <a href="#tool-safety">Your safety plan</a></div>`:''}
 <div class="band-sea"><span class="small">Your ${esc(s.n)} result</span><h2 style="margin:6px 0">${s.unit?s.unit(disp):disp+(s.asrs?' of 6 key answers':s.scale?'%':' of '+s.max)} · ${esc(band)}</h2>
 <p style="margin:0">${high?'Your answers suggest it would be worth talking with a doctor or mental health professional about how you’ve been feeling.':'Your answers don’t suggest a significant concern on this measure right now. If something still feels wrong, trust that and talk to someone.'}</p></div>
 <div class="row" style="margin-top:16px">${s.link?`<a class="btn ghost" href="#condition-${s.link}">Learn about this condition</a>`:''}<a class="btn ghost" href="#care">Find professional care</a><button class="btn" data-act="askAI" data-q="${esc(`I just took the ${s.n} and scored ${disp} (${band}). What does that mean, and what are sensible next steps?`)}">Talk through my result</button></div>
 ${s.extra?s.extra(ans):''}<p class="small muted" style="margin-top:12px">Screeners can't diagnose. A clinician considers your full history.</p>`;
 $('#scrOut').scrollIntoView({behavior:'smooth'}); };

/* ---------- AI COMPANION ---------- */
const MODES = {listen:['Listen','A supportive listener who reflects and validates, and gently asks open questions. Prioritize empathy over advice unless asked.'],
 cbt:['CBT coach','A CBT-informed guide. Help the person identify situations, thoughts, feelings and behaviors; spot thinking traps; build balanced thoughts and small experiments. One step at a time.'],
 coach:['Life coach','A motivating, practical coach. Help clarify goals, values, obstacles and next steps using SMART goals and motivational interviewing. End with one concrete action.'],
 skills:['Skills in the moment','Help the person regulate right now with brief, concrete skills (breathing, grounding, TIPP, STOP, urge surfing). Short sentences. Check how they feel after.'],
 learn:['Learn','An accurate, plain-language mental health educator. Explain conditions, treatments and research clearly, note uncertainty, and suggest Harbor encyclopedia topics when useful.'],
 prep:['Therapy prep','Help the person prepare for a therapy or doctor appointment: summarize what they want to discuss, symptoms and changes, questions to ask, and goals.']};
H.chat = H.chat || {mode:'listen',msgs:[]};
const CRISIS_RE=/suicid|kill (my|him|her|them)self|end (it all|my life)|want(ed)? to die|better off dead|self[- ]?harm|hurt(ing)? myself|cut(ting)? myself|overdos|no reason to live|can'?t go on|kill (him|her|them|someone)/i;
H.views.companion = {title:'AI companion', render(){
 if(H.pendingMode){H.chat.mode=H.pendingMode; H.pendingMode=null;}
 return `<h1>AI companion</h1><p class="lead">A private space to think out loud, practice skills, learn, or prepare for therapy — any time of day.</p>
 <div class="chips" role="group" aria-label="Mode">${Object.entries(MODES).map(([k,[l]])=>`<button class="chip" data-act="chatMode" data-m="${k}" aria-pressed="${H.chat.mode===k}">${l}</button>`).join('')}</div>
 <p class="small muted" style="margin:10px 0">${esc(MODES[H.chat.mode][1].split('.')[0])}. Harbor’s companion is an AI — supportive, but not a therapist and not for emergencies.</p>
 <div id="crisisBanner"></div>
 <div class="chat" id="chat" aria-live="polite">${H.chat.msgs.length?H.chat.msgs.map(m=>`<div class="msg ${m.role==='user'?'u':'a'}">${esc(m.content)}</div>`).join(''):`<div class="msg a">Hi${S.profile.name?' '+esc(S.profile.name):''}. I’m here to listen and help. What’s on your mind today?</div>`}</div>
 <form class="composer" data-submit="chatSend"><textarea id="chatIn" placeholder="Type how you’re feeling or what you’d like help with…" aria-label="Message"></textarea><button class="btn" id="chatBtn" type="submit">Send</button></form>
 <div class="row small" style="margin-top:10px"><label style="margin:0;display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" style="width:auto;min-height:0" data-change="personal" ${S.profile.personal?'checked':''}> Use my Harbor data (moods, goals, results) to personalize replies</label></div>
 <div class="row" style="margin-top:10px">${H.mic('chatIn')}<button class="btn ghost sm" data-act="chatNew">New conversation</button><a class="btn ghost sm" href="#sessions">Structured counseling session</a><button class="btn ghost sm" data-act="chatSpeak">Read last reply aloud</button><button class="btn ghost sm" data-act="chatSave">Save summary to journal</button></div>
 <div class="section"><h3>Try asking</h3><div class="chips">${['I feel anxious and can’t switch off','Help me challenge a negative thought','I’m struggling to get out of bed','How does EMDR work?','Help me set a goal for this month','Prepare me for my first therapy session'].map(q=>`<button class="chip" data-act="chatSuggest" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`;},
 mount(){ const c=$('#chat'); c.scrollTop=c.scrollHeight; const inp=$('#chatIn');
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault(); H.acts.chatSend();}});
  if(H.pendingPrompt){inp.value=H.pendingPrompt; H.pendingPrompt=null; H.acts.chatSend();} }};
H.changes.personal = el => { S.profile.personal=el.checked; H.save('profile'); };
H.acts.chatMode = el => { H.chat.mode=el.dataset.m; render(); };
H.acts.chatSuggest = el => { $('#chatIn').value=el.dataset.q; H.acts.chatSend(); };
H.acts.chatNew = () => { H.chat.msgs=[]; render(); };
H.acts.chatSpeak = el => { const a=[...H.chat.msgs].reverse().find(m=>m.role==='assistant'); a?H.speak(a.content,el):H.toast('No reply yet.'); };
let chatAbort=null;
H.acts.chatSend = async () => { const inp=$('#chatIn'); const text=inp.value.trim(); if(!text) return; inp.value='';
 H.chat.msgs.push({role:'user',content:text}); const chat=$('#chat');
 const u=document.createElement('div'); u.className='msg u'; u.textContent=text; chat.appendChild(u);
 if(CRISIS_RE.test(text)) $('#crisisBanner').innerHTML=`<div class="notice" style="margin-bottom:12px"><strong>You don’t have to go through this alone.</strong> If you might act on thoughts of suicide or harm, please contact a crisis line now: call or text 988 (US/Canada), Samaritans 116 123 (UK/Ireland), Lifeline 13 11 14 (Australia), or your local emergency number. <a href="#crisis">More helplines</a> · <a href="#tool-safety">Open your safety plan</a></div>`;
 const a=document.createElement('div'); a.className='msg a'; a.textContent='…'; chat.appendChild(a); chat.scrollTop=chat.scrollHeight;
 const sys=`${H.SAFETY}\nYour role right now: ${MODES[H.chat.mode][1]}\nKeep replies under about 170 words unless asked for more, and usually ask one question at a time. Person's context: ${H.context()}`;
 const msgs=H.chat.msgs.slice(-16).map(m=>({...m})); msgs[0]={role:'user',content:sys+'\n\n---\n'+msgs[0].content};
 if(msgs[0].role!=='user') msgs.shift();
 const btn=$('#chatBtn'); btn.disabled=true;
 try{ const r=await H.ai(msgs,{onText:({text})=>{a.textContent=text; chat.scrollTop=chat.scrollHeight;}}); a.textContent=r.text; H.chat.msgs.push({role:'assistant',content:r.text}); if(H.chat.voice) H.speak(r.text); }
 catch(e){ a.textContent=H.aiError(e); H.chat.msgs.pop(); }
 finally{ btn.disabled=false; chat.scrollTop=chat.scrollHeight; } };
H.acts.chatSave = async el => { if(H.chat.msgs.length<2){H.toast('Have a conversation first.');return;}
 el.disabled=true; el.textContent='Summarizing…';
 try{ const r=await H.ai(`${H.SAFETY}\n\nSummarise this conversation as a private journal entry in the person's own first-person voice, 80–140 words: what I talked about, what I noticed, and one thing I'll try. Conversation:\n${H.chat.msgs.map(m=>(m.role==='user'?'Me: ':'Companion: ')+m.content).join('\n')}`);
  S.journal.push({id:uid(),ts:new Date().toISOString(),title:'Companion conversation',text:r.text}); H.save('journal'); H.toast('Saved to your journal'); }
 catch(e){H.toast(H.aiError(e));} finally{el.disabled=false; el.textContent='Save summary to journal';} };

/* ---------- CRISIS ---------- */
const helplineHTML = region => HELPLINES.map(g=>`<div class="card" ${g.r===region?'style="border-color:var(--coral);border-width:2px"':''}><h3>${esc(g.r)}</h3><ul class="clean">${g.items.map(([n,d,u])=>`<li><strong>${esc(n)}</strong> — ${esc(d)}${u?` · <a href="${u}" target="_blank" rel="noopener">website</a>`:''}</li>`).join('')}</ul></div>`).join('');
H.views.crisis = {title:'Get help now', render(){
 const mine=HELPLINES.find(g=>g.r===S.profile.region)||HELPLINES[0];
 return `<div class="band-sea" style="background:var(--coral);color:#fff"><h1 style="color:#fff">You matter. Help is available right now.</h1>
 <p style="font-size:18px">If you are in immediate danger or have hurt yourself, call your local emergency number now.</p>
 <h2 style="color:#fff;margin-top:14px">${esc(mine.r)}</h2><ul class="clean" style="font-size:18px">${mine.items.slice(0,3).map(([n,d])=>`<li><strong>${esc(n)}:</strong> ${esc(d)}</li>`).join('')}</ul></div>
 <div class="grid two section"><div class="card"><h3>Getting through the next few minutes</h3><ul class="clean"><li>Put distance between you and anything you could use to hurt yourself.</li><li>Go to where other people are, or call or text someone you trust and say, “I’m not okay. Can you stay with me?”</li><li>Breathe slowly: in for 4, out for 6. Feel your feet on the floor.</li><li>Remind yourself: this feeling is intense, and it will pass. You don’t have to act on it.</li></ul>
 <div class="row" style="margin-top:12px"><a class="btn" href="#tool-safety">My safety plan</a><a class="btn ghost" href="#tool-grounding">Grounding</a><a class="btn ghost" href="#tool-breathe">Breathing</a></div></div>
 <div class="card"><h3>Worried about someone else?</h3><ul class="clean"><li>Ask directly: “Are you thinking about suicide?” Asking does not put the idea in their head.</li><li>Listen without judging. Take what they say seriously.</li><li>Help keep them safe: reduce access to means and stay with them.</li><li>Help them connect to a crisis line, doctor, or emergency services.</li><li>Follow up in the days after.</li></ul></div></div>
 <h2 class="section">Helplines</h2><p class="muted">Your region is set to ${esc(S.profile.region)} (change it in <a href="#prefs">Preferences</a>). Phone links may not open from this page, so numbers are shown in full.</p><div class="grid two">${helplineHTML(S.profile.region)}</div>`;}};

/* ---------- RESOURCES ---------- */
H.views.resources = {title:'Library & helplines', render(){
 return `<h1>Library and helplines</h1><p class="lead">Trusted organizations, helplines, books and podcasts. Links open in a new tab.</p>
 <div class="toc">${[['res-help','Helplines'],['res-org','Organizations'],['res-book','Books'],['res-pod','Podcasts'],['res-skill','Skills library'],['res-ther','Therapy types']].map(([k,l])=>`<button class="chip" data-act="jump" data-to="${k}">${l}</button>`).join('')}</div>
 <h2 id="res-help">Helplines</h2><div class="grid two">${helplineHTML(S.profile.region)}</div>
 <h2 id="res-org" class="section">Organizations</h2><div class="grid">${LIBRARY.orgs.map(([n,d,u])=>`<a class="card" href="${u}" target="_blank" rel="noopener"><h3>${esc(n)}</h3><p>${esc(d)}</p></a>`).join('')}</div>
 <h2 id="res-book" class="section">Books</h2><div class="card"><table class="stack"><thead><tr><th>Title</th><th>Author</th><th>Why read it</th></tr></thead><tbody>${LIBRARY.books.map(([t,a,d])=>`<tr><td><strong>${esc(t)}</strong></td><td>${esc(a)}</td><td>${esc(d)}</td></tr>`).join('')}</tbody></table></div>
 <h2 id="res-pod" class="section">Podcasts</h2><div class="grid">${LIBRARY.podcasts.map(([t,d])=>`<div class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
 <h2 id="res-skill" class="section">Skills library</h2><p><a href="#tool-skills">Open the full skills library</a> — DBT, ACT and CBT skills with step-by-step guidance.</p>
 <h2 id="res-ther" class="section">Types of therapy</h2><div class="grid">${THERAPIES.map(([t,d])=>`<div class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>`;}};

/* ---------- FIND CARE ---------- */
H.views.care = {title:'Find care', render(){
 const c=S.care;
 return `<h1>Find counseling and care</h1><p class="lead">Harbor helps you learn, practice and prepare. For diagnosis, therapy and medication, a licensed professional is the right partner. Here’s how to find one and get the most from it.</p>
 <div class="grid two"><div class="card"><h3>Five steps to finding a therapist</h3><ol style="padding-left:20px;margin:0"><li>Start with your primary care doctor, your insurer’s directory, or an employee assistance program (EAP).</li><li>Use a directory below and filter by issue, approach, cost and identity.</li><li>Contact two or three people. Ask about experience with your concern, their approach, fees and availability.</li><li>Book a first session. It’s fine to “shop around” — fit matters for outcomes.</li><li>Review after 4–6 sessions: are you moving toward your goals?</li></ol></div>
 <div class="card"><h3>Questions to ask a potential therapist</h3><ul class="clean"><li>What experience do you have with what I’m dealing with?</li><li>What approaches do you use, and what’s the evidence for them?</li><li>How will we know if therapy is working?</li><li>What are your fees? Do you offer sliding scale or accept my insurance?</li><li>Do you offer online sessions?</li><li>How do you handle crises between sessions?</li></ul></div></div>
 <h2 class="section">Directories and services</h2><div class="grid">${CARE_LINKS.map(([n,d,u])=>`<a class="card" href="${u}" target="_blank" rel="noopener"><h3>${esc(n)}</h3><p>${esc(d)}</p></a>`).join('')}</div>
 <p class="small muted">Listing isn’t endorsement. Harbor has no commercial relationships with these services.</p>
 <h2 class="section">Who does what</h2><div class="card"><table class="stack"><thead><tr><th>Professional</th><th>What they do</th></tr></thead><tbody>${PROFESSIONALS.map(([p,d])=>`<tr><td><strong>${esc(p)}</strong></td><td>${esc(d)}</td></tr>`).join('')}</tbody></table></div>
 <h2 class="section">Therapy approaches</h2><div class="grid">${THERAPIES.map(([t,d])=>`<div class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
 <h2 class="section">My care</h2><div class="grid two">
 <div class="card"><h3>Care team</h3>${c.team.length?c.team.map((t,i)=>`<div class="list-item"><div><strong>${esc(t.name)}</strong> · ${esc(t.role)}<div class="small muted">${esc(t.contact)}</div></div><button class="btn ghost sm" data-act="careDel" data-k="team" data-i="${i}">Remove</button></div>`).join(''):'<p class="muted">Add your therapist, doctor or other supports.</p>'}
  <form data-submit="careAdd" data-k="team"><label>Name</label><input name="name" required><label>Role</label><input name="role" placeholder="e.g. therapist, psychiatrist, primary care doctor"><label>Contact</label><input name="contact" placeholder="phone, email or clinic"><button class="btn sm" style="margin-top:10px">Add to team</button></form></div>
 <div class="card"><h3>Appointments</h3>${c.appts.length?[...c.appts].sort((a,b)=>a.date.localeCompare(b.date)).map(t=>`<div class="list-item"><div><strong>${fmtDate(t.date)}</strong> · ${esc(t.with)}<div class="small muted">${esc(t.note)}</div></div><button class="btn ghost sm" data-act="careDel" data-k="appts" data-i="${c.appts.indexOf(t)}">Remove</button></div>`).join(''):'<p class="muted">Keep track of upcoming sessions.</p>'}
  <form data-submit="careAdd" data-k="appts"><label>Date</label><input type="date" name="date" required><label>With</label><input name="with"><label>Notes</label><input name="note"><button class="btn sm" style="margin-top:10px">Add appointment</button></form></div>
 <div class="card"><h3>Medications</h3>${c.meds.length?c.meds.map((m,i)=>`<div class="list-item"><div><strong>${esc(m.name)}</strong> ${esc(m.dose)}<div class="small muted">${esc(m.when)} ${m.note?'· '+esc(m.note):''}</div></div><button class="btn ghost sm" data-act="careDel" data-k="meds" data-i="${i}">Remove</button></div>`).join(''):'<p class="muted">A simple record to share with your prescriber. Never change medication without talking to them.</p>'}
  <form data-submit="careAdd" data-k="meds"><label>Medication</label><input name="name" required><label>Dose (as prescribed)</label><input name="dose"><label>When</label><input name="when" placeholder="e.g. mornings"><label>Side effects or notes</label><input name="note"><button class="btn sm" style="margin-top:10px">Add medication</button></form></div>
 <div class="card"><h3>Session prep</h3><p>Write what you want to discuss, or let the AI draft a summary of your last two weeks from your Harbor data.</p><textarea id="prepNotes" data-change="prepNotes" placeholder="What I want to talk about…">${esc(c.notes)}</textarea>
  <div class="row" style="margin-top:10px"><button class="btn sm" data-act="prepAI">Draft from my data</button><button class="btn ghost sm" data-act="prepCopy">Copy</button></div><div class="ai-out" id="prepOut"></div></div></div>`;}};
H.acts.careAdd = f => { const o=Object.fromEntries(new FormData(f)); S.care[f.dataset.k].push(o); H.save('care'); render(); H.toast('Saved'); };
H.acts.careDel = el => { S.care[el.dataset.k].splice(+el.dataset.i,1); H.save('care'); render(); };
H.changes.prepNotes = el => { S.care.notes=el.value; H.save('care'); };
H.acts.prepCopy = () => H.copy(($('#prepNotes').value||'')+'\n\n'+($('#prepOut').textContent||''));
H.acts.prepAI = el => { const moods=S.moods.filter(m=>daysBetween(m.d,today())<=14).map(m=>`${m.d}: ${H.MOODS[m.v-1][0]} ${(m.emo||[]).join('/')} ${m.note||''}`).join('\n');
 const jr=S.journal.slice(-5).map(j=>j.text.slice(0,300)).join('\n---\n');
 H.aiInto($('#prepOut'),`${H.SAFETY}\n\nDraft concise therapy-session prep notes in the first person (under 220 words) with: how my last two weeks went, patterns noticed, what I want to discuss, and 2–3 questions to ask. Use only this data; don't invent facts.\nContext: ${H.context()}\nMood log:\n${moods||'none'}\nRecent journal excerpts:\n${jr||'none'}\nMy own notes: ${S.care.notes||'none'}`,{btn:el}); };

/* ---------- INSIGHTS ---------- */
H.views.insights = {title:'Insights', render(){
 const m=S.moods; const days=[...Array(30)].map((_,i)=>addDays(today(),i-29));
 const acts={}; m.forEach(x=>(x.act||[]).forEach(a=>{(acts[a]=acts[a]||[]).push(x.v)}));
 const avgAll=m.length?m.reduce((a,b)=>a+b.v,0)/m.length:0;
 const impact=Object.entries(acts).filter(([,v])=>v.length>=2).map(([a,v])=>[a,v.reduce((x,y)=>x+y,0)/v.length,v.length]).sort((a,b)=>b[1]-a[1]);
 const emo={}; m.slice(-60).forEach(x=>(x.emo||[]).forEach(e=>emo[e]=(emo[e]||0)+1)); const emoT=Object.entries(emo).sort((a,b)=>b[1]-a[1]).slice(0,8); const emoMax=emoT[0]?emoT[0][1]:1;
 return `<h1>Insights</h1><p class="lead">Patterns from your check-ins, sleep, and self-checks. Everything here stays private to you.</p>
 <div class="grid"><div class="card"><span class="kind">Check-ins</span><h2 style="margin:0">${m.length}</h2><p>${m.length?`Average mood ${avgAll.toFixed(1)} of 5`:'Start with the mood tracker'}</p></div>
 <div class="card"><span class="kind">Journal entries</span><h2 style="margin:0">${S.journal.length}</h2><p>${S.thoughts.length} thought records</p></div>
 <div class="card"><span class="kind">Sleep logged</span><h2 style="margin:0">${S.sleep.length}</h2><p>${S.sleep.length?`Average ${(S.sleep.reduce((a,b)=>a+(b.hours||0),0)/S.sleep.length).toFixed(1)} hours`:'Try the sleep diary'}</p></div>
 <div class="card"><span class="kind">Programs</span><h2 style="margin:0">${Object.values(S.programs).reduce((a,p)=>a+(p.done||[]).length,0)}</h2><p>coaching days completed</p></div></div>
 <div class="card section"><h3>Mood, last 30 days</h3><div class="fig" id="moodFig"></div></div>
 <div class="grid two section"><div class="card"><h3>What goes with better days</h3>${impact.length?impact.map(([a,v,n])=>`<div style="margin:10px 0"><div class="row" style="justify-content:space-between"><span>${esc(a)}</span><span class="small muted">${v.toFixed(1)} avg · ${n} days</span></div><div class="bar"><i style="width:${v/5*100}%;${v<avgAll?'background:var(--coral)':''}"></i></div></div>`).join('')+`<p class="small muted">Overall average ${avgAll.toFixed(1)}. Coral bars are below your average. Patterns aren’t proof of cause.</p>`:'<p class="muted">Tag activities when you log your mood to see which ones go with better days.</p>'}</div>
 <div class="card"><h3>Most frequent emotions</h3>${emoT.length?emoT.map(([e,n])=>`<div style="margin:10px 0"><div class="row" style="justify-content:space-between"><span>${esc(e)}</span><span class="small muted">${n}</span></div><div class="bar"><i style="width:${n/emoMax*100}%"></i></div></div>`).join(''):'<p class="muted">Name emotions in your check-ins to see them here.</p>'}</div></div>
 <div class="card section"><h3>Sleep, last 30 days</h3><div class="fig" id="sleepFig"></div></div>
 <div class="card section"><h3>Self-check trends</h3>${SCREENERS.filter(s=>S.screens.some(x=>x.id===s.id)).map(s=>`<p><strong>${esc(s.n)}:</strong> ${S.screens.filter(x=>x.id===s.id).slice(-6).map(x=>`${x.score} (${fmtDate(x.ts.slice(0,10))})`).join(' → ')}</p>`).join('')||'<p class="muted">Take a self-check to start tracking.</p>'}</div>
 <div class="card section"><h3>AI weekly reflection</h3><p>A gentle summary of patterns, wins and one suggestion, written from your data.</p><button class="btn sm" data-act="insAI">Write my reflection</button><div class="ai-out" id="insOut"></div></div>`;},
 mount(){ const R=H.insRange||30; const days=[...Array(R)].map((_,i)=>addDays(today(),i-R+1));
  H.chart($('#moodFig'),days.map(d=>{const e=S.moods.filter(x=>x.d===d);return {label:fmtDate(d),short:d.slice(5),y:e.length?+(e.reduce((a,b)=>a+b.v,0)/e.length).toFixed(1):null}}),{min:1,max:5,ticks:[1,3,5],aria:'Mood over the last 30 days'});
  H.chart($('#sleepFig'),days.map(d=>{const e=S.sleep.find(x=>x.d===d);return {label:fmtDate(d),short:d.slice(5),y:e?e.hours:null}}),{min:0,max:12,ticks:[0,4,8,12],fmt:v=>v+'h',aria:'Hours of sleep over the last 30 days'}); }};
H.acts.insAI = el => { const m=S.moods.slice(-21).map(x=>`${x.d} ${H.MOODS[x.v-1][0]} [${(x.act||[]).join(',')}] ${(x.emo||[]).join(',')}`).join('\n');
 H.aiInto($('#insOut'),`${H.SAFETY}\n\nWrite a warm weekly reflection (under 200 words) from this person's data: patterns noticed, wins to celebrate, gentle observations about what seems to help, and one small suggestion for next week. Don't overclaim causation.\nContext: ${H.context()}\nRecent check-ins:\n${m||'none'}\nSleep: ${S.sleep.slice(-7).map(s=>s.d+' '+s.hours+'h q'+s.q).join('; ')||'none'}`,{btn:el}); };

/* ---------- PREFERENCES ---------- */
H.views.prefs = {title:'Preferences', render(){
 const p=S.profile;
 return `<h1>Preferences</h1><div class="grid two"><div class="card"><h3>You</h3><label for="pName">What should Harbor call you?</label><input id="pName" data-change="pName" value="${esc(p.name)}" placeholder="Optional">
 <label for="pRegion">Region for crisis lines</label><select id="pRegion" data-change="pRegion">${HELPLINES.map(g=>`<option ${p.region===g.r?'selected':''}>${esc(g.r)}</option>`).join('')}</select>
 <label for="pVoice">Read-aloud voice</label><select id="pVoice" data-change="pVoice">${['buttery','airy','glassy','rounded'].map(v=>`<option ${p.voice===v?'selected':''}>${v}</option>`).join('')}</select>
 <label style="display:flex;gap:8px;align-items:center;font-weight:500;margin-top:16px"><input type="checkbox" style="width:auto;min-height:0" data-change="personal" ${p.personal?'checked':''}> Let the AI use my Harbor data to personalize replies</label></div>
 <div class="card"><h3>Feed</h3><p>Currently: ${esc((FREQS.find(f=>f[0]==p.freq)||FREQS[0])[1])}, ${p.count} items per delivery.</p><a class="btn sm" href="#feed">Change feed settings</a>
 <h3 style="margin-top:20px">Reminders</h3><p class="muted">This page can’t send notifications. A simple tip: set a recurring phone alarm labeled “Harbor check-in” at a time that suits you.</p></div>
 <div class="card"><h3>Accessibility and language</h3><label for="aSize">Text size: <span id="aSizeL">${S.a11y.size}</span>px</label><input type="range" id="aSize" min="14" max="22" value="${S.a11y.size}" data-change="aSize" style="padding:0">
 <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" style="width:auto;min-height:0" data-change="aContrast" ${S.a11y.contrast?'checked':''}> Higher contrast</label><label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" style="width:auto;min-height:0" data-change="aMotion" ${S.a11y.motion?'checked':''}> Reduce motion</label>
 <label for="aLang">Language for AI replies</label><select id="aLang" data-change="aLang"><option value="">Match the language I write in</option>${['English','Español','Français','Deutsch','Português','Italiano','Nederlands','Polski','Türkçe','Русский','Українська','العربية','हिन्दी','বাংলা','اردو','中文','日本語','한국어','Tiếng Việt','Tagalog','Bahasa Indonesia','Kiswahili'].map(l=>`<option ${S.lang===l?'selected':''}>${l}</option>`).join('')}</select><p class="small muted">The AI companion, counseling sessions and all AI features reply in this language.</p></div>
 <div class="card"><h3>Your data</h3><p>${esc(syncText)}. Your entries are stored in a private space tied to your account that even the page’s owner can’t read, with a copy in this browser.</p>
 <div class="row"><button class="btn sm" data-act="exportFile">Download my data</button><button class="btn ghost sm" data-act="exportData">Copy all my data</button><button class="btn ghost sm" data-act="importOpen">Import</button><button class="btn coral sm" data-act="wipe">Delete everything</button></div></div></div>`;}};
H.changes.aSize = el => { S.a11y.size=+el.value; $('#aSizeL').textContent=el.value; H.save('a11y'); H.applyA11y(); };
H.changes.aContrast = el => { S.a11y.contrast=el.checked; H.save('a11y'); H.applyA11y(); };
H.changes.aMotion = el => { S.a11y.motion=el.checked; H.save('a11y'); H.applyA11y(); };
H.changes.aLang = el => { S.lang=el.value; H.save('lang'); };
H.applyA11y = () => { const r=document.documentElement; r.style.fontSize=S.a11y.size+'px'; document.body.style.fontSize=S.a11y.size+'px'; r.classList.toggle('hc',!!S.a11y.contrast); r.classList.toggle('rm',!!S.a11y.motion); };
H.download = async (filename,data,btn) => { const d = window.claude&&claude.use ? await claude.use('downloads') : null; if(!d){ H.copy(data); return; } try{ await d.save({filename,data}); }catch(e){ H.toast('Download was canceled or unavailable — copying instead.'); H.copy(data);} };
H.acts.exportFile = () => H.download('harbor-data-'+today()+'.json', JSON.stringify(S,null,1));
H.changes.pName = el => { S.profile.name=el.value.trim().slice(0,40); H.save('profile'); };
H.changes.pRegion = el => { S.profile.region=el.value; H.save('profile'); };
H.changes.pVoice = el => { S.profile.voice=el.value; H.save('profile'); };
H.acts.exportData = () => H.copy(JSON.stringify(S,null,1));
H.acts.importOpen = () => { H.dialog(`<h3>Import data</h3><p>Paste data previously copied from Harbor. This replaces matching sections.</p><textarea id="impTxt" style="min-height:200px"></textarea><button class="btn" style="margin-top:10px" id="impGo">Import</button>`);
 $('#impGo').onclick=()=>{ try{const o=JSON.parse($('#impTxt').value); KEYS.forEach(k=>{if(o[k]!==undefined){S[k]=o[k]; H.save(k);}}); $('#dlg').close(); render(); H.toast('Imported');}catch(e){H.toast('That doesn’t look like Harbor data.');} }; };
H.acts.wipe = async () => { if(!(await H.confirm('Delete all your Harbor data? This can’t be undone.','Delete everything'))) return;
 KEYS.forEach(k=>{S[k]=clone(DEF[k]); H.save(k);}); render(); H.toast('All data deleted'); };

/* ---------- ABOUT ---------- */
H.views.about = {title:'About', render(){
 return `<h1>About Harbor</h1><p class="lead">Harbor brings together an encyclopedia, validated self-checks, coaching programs, evidence-based tools and an AI companion in one calm place.</p>
 <div class="grid two"><div class="card"><h3>What Harbor is — and isn’t</h3><ul class="clean"><li>It is education, self-help and AI-guided support based on established approaches (CBT, DBT, ACT, behavioral activation, CBT-I, mindfulness).</li><li>It isn’t a licensed counseling service, a diagnosis, or emergency care. The AI companion is not a therapist; it can make mistakes.</li><li>For counseling and treatment, Harbor helps you find and prepare for professional care.</li></ul></div>
 <div class="card"><h3>Privacy</h3><ul class="clean"><li>Your entries are saved to a private space under your own account and in this browser.</li><li>AI features send only what you type, plus a short summary of your data if you allow personalization.</li><li>You can download, copy or delete all your data in <a href="#prefs">Preferences</a>.</li><li>Community posts are the one exception: they are visible to everyone who can open Harbor, under the anonymous name you choose, and the page owner moderates them.</li></ul></div></div>
 <h2 class="section">Feature coverage</h2><p class="muted">Features commonly offered across leading mental health apps and sites, and where to find each in Harbor. App names are listed only as examples of where a feature is common.</p>
 <div class="card"><table class="stack"><thead><tr><th>Feature</th><th>Commonly found in</th><th>In Harbor</th></tr></thead><tbody>${FEATURES.map(([f,a,l])=>`<tr><td>${esc(f)}</td><td class="muted">${esc(a)}</td><td><a href="#${l.startsWith('tool-')?l:H.views[l]?l:l==='settings'?'prefs':'tool-'+l}">Open</a></td></tr>`).join('')}</tbody></table></div>
 <h2 class="section">Sources and approach</h2><p>Condition summaries are written from widely accepted clinical sources including DSM-5-TR, ICD-11, NICE guidelines, NIMH, the NHS and WHO. Prevalence figures are approximate and vary by country and study. Screeners used: PHQ-9 and GAD-7 (developed by Spitzer, Kroenke, Williams and colleagues, free to use), WHO-5, PC-PTSD-5 (US National Center for PTSD), AUDIT-C (WHO), and the WHO ASRS v1.1 screener.</p>`;}};

window.addEventListener('DOMContentLoaded',()=>{ H.applyA11y(); render(); initDb(); });
}
