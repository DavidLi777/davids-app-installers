/* Harbor accounts: backend adapter, sign-up / sign-in, profile, membership entitlements, feature access.
   All server access goes through H.B so the site can later move to its own backend by replacing this one object. */
{
const {S,$,esc,today,fmtDate} = H;
const ls = {get(k){try{return localStorage.getItem(k)}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}}, del(k){try{localStorage.removeItem(k)}catch(e){}}};
H.ls = ls;

/* ---------- backend adapter ---------- */
const B = H.B = {db:null,user:null,uid:null,owner:false,canWrite:true,ready:false,site:{},grant:null,subs:[]};
const withTimeout = (p,ms=10000) => Promise.race([p,new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),ms))]);
B.on = fn => B.subs.push(fn);
const fire = () => B.subs.forEach(f=>{try{f()}catch(e){}});
B.get = async path => { if(!B.db) return null; try{ const d=await withTimeout(B.db.doc(path).get()); return d&&d.exists?d.data():null; }catch(e){ return null; } };
B.set = async (path,obj) => { if(!B.db) throw {code:'offline'}; return withTimeout(B.db.doc(path).set(obj)); };
B.del = async path => { if(!B.db) throw {code:'offline'}; return withTimeout(B.db.doc(path).delete()); };
B.list = async coll => { if(!B.db) return []; try{ const s=await withTimeout(B.db.collection(coll).get(),15000); return s.docs.filter(d=>d.exists).map(d=>({id:d.id,...d.data()})); }catch(e){ return null; } };
B.hex = s => Array.from(new TextEncoder().encode(String(s))).map(b=>b.toString(16).padStart(2,'0')).join('');
B.unhex = h => { try{ return new TextDecoder().decode(new Uint8Array((h.match(/../g)||[]).map(x=>parseInt(x,16)))); }catch(e){ return ''; } };
B.cfg = (path,def) => { let o=B.site; for(const k of path.split('.')){ if(o==null) return def; o=o[k]; } return (o===undefined||o==='')?def:o; };
B.siteUrl = () => (B.cfg('siteUrl','')||H.DEFAULT_URL).replace(/#.*$/,'');
H.DEFAULT_URL = window.HARBOR_HOST ? location.origin+'/' : 'https://claude.ai/artifact/4JioVj8rzRcLiirWVbb4CQ';
H.CONTACT = 'davidsapplicationstore@gmail.com';
async function init(){
 if(window.claude&&claude.use){
  try{ const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]); B.db=db; B.user=user;
   if(user){ try{B.uid=await user.id()}catch(e){} try{B.owner=!!(await user.isOwner())}catch(e){} try{ const c=await user.can('data.write'); B.canWrite=c!==false; }catch(e){ B.canWrite=true; } }
   if(db){ const cfg=await B.get('site/config'); if(cfg) B.site=cfg; }
  }catch(e){}
 }
 B.ready=true; fire();
 // wait for private data sync, then apply resets, grants, and refresh the account summary
 const t0=Date.now(); while(Date.now()-t0<12000 && /^Saved on this device$/.test(H.syncState())) await new Promise(r=>setTimeout(r,400));
 if(B.uid){ const r=await B.get('resets/'+B.uid); const seen=+(ls.get('harbor-reset-seen')||0);
  if(r&&r.at&&r.at>seen&&r.at>(S.account.resetSeen||0)){ applyReset(r); }
  B.grant = await B.get('grants/'+B.uid); applyGrant(); }
 if(window.HARBOR_HOST){ const u=await window.HARBOR_HOST.me(); if(u&&u.email){ const em=u.email.toLowerCase();
  if(!A.exists()||S.account.email!==em){ if(A.exists()) S.account={resetSeen:S.account.resetSeen}; await A.create({name:u.full_name||em.split('@')[0],email:em,password:'',method:'Secure sign-in',verified:true}); }
  else if(!A.signedIn()||ls.get('harbor-after-login')){ A.signIn('Secure sign-in'); }
  if(ls.get('harbor-after-login')){ ls.del('harbor-after-login'); setTimeout(()=>H.toast('Signed in — welcome, '+A.name()+'!'),600); } } }
 if(H.acct.exists()&&H.acct.signedIn()) H.acct.publish();
 fire(); H.paintBar&&H.paintBar(); if(gatedNow()) H.render();
}
function applyReset(r){ ls.set('harbor-reset-seen',String(r.at)); ls.del('harbor-session');
 if(r.wipe){ H.KEYS.forEach(k=>{S[k]=H.clone(H.DEF[k]); H.save(k);}); }
 S.account={resetSeen:r.at}; S.mygifts=[]; H.save('account'); H.save('mygifts');
 setTimeout(()=>H.toast('Your account was reset by the site administrator.'),800); }
function applyGrant(){ const g=B.grant; const a=S.account; if(!g||!a.email) return; let ch=false;
 (a.payments||[]).forEach(p=>{ if(g.confirmed&&g.confirmed[p.id]&&p.status!=='confirmed'){p.status='confirmed';ch=true;} if(g.revoked&&g.revoked[p.id]&&p.status!=='revoked'){p.status='revoked';ch=true; if(a.membership&&a.membership.ref===p.id){a.membership.status='revoked';}} });
 if(ch) H.save('account'); }
window.addEventListener('DOMContentLoaded',()=>setTimeout(init,50));

/* ---------- password hashing (PBKDF2, never stored in plain text) ---------- */
const enc=new TextEncoder();
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf)));
async function hashPw(pw,salt,iter=150000){ const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']); const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:iter},k,256); return b64(bits); }
H.sha = async s => b64(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const rid = (n=12) => { const a=new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a,b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join(''); };
H.rid = rid;
const pwScore = p => { let s=0; if(p.length>=8)s++; if(p.length>=12)s++; if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++; if(/\d/.test(p))s++; if(/[^A-Za-z0-9]/.test(p))s++; return Math.min(4,s); };
const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const device = () => { const u=navigator.userAgent; const os=/iPhone|iPad|iPod/.test(u)?'iOS':/Android/.test(u)?'Android':/Mac OS X/.test(u)?'macOS':/Windows/.test(u)?'Windows':/CrOS/.test(u)?'ChromeOS':/Linux/.test(u)?'Linux':'Other'; const br=/Edg\//.test(u)?'Edge':/OPR\//.test(u)?'Opera':/Firefox\//.test(u)?'Firefox':/SamsungBrowser/.test(u)?'Samsung Internet':/Chrome\//.test(u)?'Chrome':/Safari\//.test(u)?'Safari':'Browser'; const kind=/iPad|Tablet/.test(u)||(/Android/.test(u)&&!/Mobile/.test(u))?'Tablet':/Mobi|iPhone/.test(u)?'Phone':'Desktop'; return {os,br,kind,label:`${br} on ${os} (${kind})`}; };
H.device = device;
const tz = () => { try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''} };

/* ---------- account model ---------- */
const A = H.acct = {
 exists: () => !!S.account.email,
 signedIn: () => !!S.account.email && ls.get('harbor-session')===S.account.email,
 name: () => S.account.display||S.account.first||S.account.name||(S.account.email||'').split('@')[0]||'Account',
 initials: () => { const n=A.name().trim(); const p=n.split(/\s+/); return ((p[0]||'')[0]||'?').toUpperCase()+((p[1]||'')[0]||'').toUpperCase(); },
 log(method){ const a=S.account; a.history=(a.history||[]); a.history.unshift({at:new Date().toISOString(),method,device:device().label,tz:tz()}); a.history=a.history.slice(0,60); a.last=a.history[0].at; a.count=(a.count||0)+1; },
 async create({name,email,password,marketing,method='Email and password',verified=false}){
  const salt=rid(16); const a=S.account={...S.account,id:S.account.id||rid(10),email:email.toLowerCase(),name,display:name.split(' ')[0]||name,created:new Date().toISOString(),providers:[method],verified,
   pw:password?{salt,hash:await hashPw(password,salt),iter:150000,set:new Date().toISOString()}:null,tz:tz(),country:S.profile.region||'',lang:navigator.language||'en-US',
   notify:{account:true,product:!!marketing,newsletter:!!marketing,donations:true},address:{},emergency:{},payments:S.account.payments||[],membership:S.account.membership||null,gifts:S.account.gifts||{sent:[],received:[]},promos:[]};
  A.log(method); ls.set('harbor-session',a.email); H.save('account'); A.publish(); fire(); },
 async verify(email,password){ const a=S.account; if(!a.email||a.email!==email.toLowerCase()) return 'nouser'; if(!a.pw) return 'nopw'; const h=await hashPw(password,a.pw.salt,a.pw.iter||150000); return h===a.pw.hash?'ok':'bad'; },
 signIn(method){ A.log(method); ls.set('harbor-session',S.account.email); H.save('account'); A.publish(); fire(); },
 signOut(){ ls.del('harbor-session'); if(window.HARBOR_HOST) window.HARBOR_HOST.logout(); fire(); H.paintBar(); },
 async setPassword(pw){ const salt=rid(16); S.account.pw={salt,hash:await hashPw(pw,salt),iter:150000,set:new Date().toISOString()}; H.save('account'); },
 summary(){ const a=S.account, m=H.ent(); const pays=(a.payments||[]);
  const sum=k=>pays.filter(p=>p.kind===k&&p.status!=='revoked').reduce((t,p)=>t+(+p.amount||0),0);
  return {accountId:a.id,email:a.email,name:a.name||'',created:a.created,last:a.last||a.created,count:a.count||1,history:(a.history||[]).slice(0,40),providers:a.providers||[],
   plan:m.tier,period:m.period||'',planSource:m.source||'',planEnd:m.end||'',membership:a.membership||null,
   payments:pays.slice(0,100),paid:sum('membership')+sum('gift'),donated:sum('donation'),giftsSent:(a.gifts&&a.gifts.sent||[]).length,giftsReceived:(a.gifts&&a.gifts.received||[]).length,
   promos:(a.promos||[]).map(p=>p.hint||''),country:a.country||'',tz:a.tz||tz(),lang:a.lang||'',device:device().label,phone:a.phone?'yes':'',marketing:!!(a.notify&&a.notify.newsletter),
   progress:{moods:S.moods.length,journal:S.journal.length,screens:S.screens.length,programs:Object.keys(S.programs||{}).length,daysDone:Object.values(S.programs||{}).reduce((t,p)=>t+((p&&p.done)||[]).length,0),goals:S.goals.length,streak:H.streak()},
   updated:new Date().toISOString()}; },
 publish: (()=>{ let t; return ()=>{ clearTimeout(t); t=setTimeout(async()=>{ if(!B.db||!B.uid||!S.account.email) return; try{ await B.set('accounts/'+B.uid,A.summary()); }catch(e){} },600); }; })()
};

/* ---------- membership entitlements ---------- */
H.TIERS = {free:{n:'Free',r:0},plus:{n:'Plus',r:1},premium:{n:'Premium',r:2}};
H.PERIODS = {monthly:'Monthly membership',annual:'Annual membership',lifetime:'Lifetime ownership'};
H.periodEnd = (period,from=new Date()) => { if(period==='lifetime') return null; const d=new Date(from); if(period==='annual') d.setFullYear(d.getFullYear()+1); else d.setMonth(d.getMonth()+1); return d.toISOString(); };
const active = m => m && m.tier && m.status!=='revoked' && (!m.end || new Date(m.end)>new Date());
H.devUnlocked = () => B.owner && ls.get('harbor-unlock')==='1';
H.ent = () => {
 if(H.devUnlocked()) return {tier:'premium',period:'lifetime',source:'Developer full access'};
 if(!A.signedIn()) return {tier:'free'};
 const c=[S.account.membership, B.grant&&B.grant.tier?{...B.grant,source:'Granted by Harbor'}:null].filter(active);
 c.sort((x,y)=>H.TIERS[y.tier].r-H.TIERS[x.tier].r); return c[0]||{tier:'free'}; };
H.has = tier => H.TIERS[H.ent().tier].r >= H.TIERS[tier].r;
H.grantMembership = (tier,period,source,ref) => { const cur=S.account.membership; let start=new Date();
 if(active(cur)&&cur.tier===tier&&cur.end&&period!=='lifetime') start=new Date(cur.end);
 if(active(cur)&&!cur.end&&H.TIERS[cur.tier].r>=H.TIERS[tier].r) { H.toast('You already have lifetime access at this level.'); return; }
 S.account.membership={tier,period,source,ref:ref||'',start:new Date().toISOString(),end:H.periodEnd(period,start),status:'active'}; H.save('account'); A.publish(); fire(); };

/* ---------- feature access (crisis, safety, learning, tracking and care-finding stay free) ---------- */
H.FREE_PROGS = ['calm','lift','sleep','stress'];
H.GATES = {sessions:'plus',learn:'plus',worksheets:'plus',pro:'premium',report:'premium'};
H.TOOL_GATES = {cbti:'plus',toolkit:'plus'};
H.need = (name,arg) => { if(name==='program'&&arg&&!H.FREE_PROGS.includes(arg)) return 'plus'; if(name==='tool'&&H.TOOL_GATES[arg]) return H.TOOL_GATES[arg]; return H.GATES[name]||null; };
function gatedNow(){ const h=(location.hash||'#home').slice(1); const n=h.split('-')[0]; return !!H.need(n,h.slice(n.length+1)); }
const FREE_ALT = {sessions:['AI companion','companion'],learn:['Family and friends guide','family'],worksheets:['Tools and trackers','tools'],program:['Free programs','coaching'],pro:['Find care','care'],report:['Insights','insights'],tool:['Tools and trackers','tools']};
H.wall = (tier,name) => { const alt=FREE_ALT[name]; return `<div class="band-sea" style="margin-top:8px"><span class="kind" style="color:inherit;opacity:.85">Harbor ${esc(H.TIERS[tier].n)}</span><h1 style="color:inherit;margin:.1em 0 .3em">This is part of Harbor ${esc(H.TIERS[tier].n)}</h1><p style="max-width:60ch">Membership supports Harbor and unlocks ${tier==='plus'?'every coaching program, structured counseling sessions, courses with certificates, printable worksheets and the full sleep program':'everything in Plus, plus the counselor and coach portal and clinician-ready progress reports'}.</p><div class="row" style="margin-top:14px"><a class="btn" style="background:light-dark(#fff,#06141a);color:var(--sea);border-color:transparent" href="#plans">See plans</a>${A.signedIn()?'':`<button class="btn ghost" style="color:inherit;border-color:currentColor" data-act="authOpen" data-mode="in">Sign in</button>`}${alt?`<a class="btn ghost" style="color:inherit;border-color:currentColor" href="#${alt[1]}">${esc(alt[0])} (free)</a>`:''}</div></div>
 <div class="card section"><h3>Always free</h3><p>Crisis support, your safety plan, helplines, the encyclopedia, self-checks, mood tracking, the AI companion and finding professional care are free for everyone, always.</p></div>`; };
const gate = name => { const v=H.views[name]; if(!v||v._gated) return; const r=v.render, m=v.mount; v._gated=true;
 v.render = a => { const t=H.need(name,a); return t&&!H.has(t) ? H.wall(t,name) : r(a); };
 v.mount = (a,el) => { const t=H.need(name,a); if(t&&!H.has(t)) return; return m&&m(a,el); }; };
['sessions','learn','worksheets','pro','report','program','tool'].forEach(gate);
// small "Plus" badges on locked program and tool links
new MutationObserver(()=>{ if(H.has('plus')) return; document.querySelectorAll('#view a[href^="#program-"]:not([data-lk]),#view a[href^="#tool-cbti"]:not([data-lk]),#view a[href^="#tool-toolkit"]:not([data-lk])').forEach(a=>{ a.dataset.lk=1; const id=a.getAttribute('href').slice(1); const n=id.split('-')[0]; const t=H.need(n,id.slice(n.length+1)); if(!t) return; const h=a.querySelector('h3')||a; h.insertAdjacentHTML('beforeend',`<span class="lockbadge">${H.TIERS[t].n}</span>`); }); }).observe(document.getElementById('view'),{childList:true,subtree:true});

/* ---------- sign-in and sign-up dialog ---------- */
const PROVIDERS=[['google','Google','#4285f4','G'],['apple','Apple','#111','A'],['microsoft','Microsoft','#2f6fd6','M'],['facebook','Facebook','#1877f2','f'],['github','GitHub','#24292f','G'],['yahoo','Yahoo','#6001d2','Y']];
let authMode='up', afterAuth=null;
H.needAccount = (then,msg) => { if(A.signedIn()){ then(); return; } afterAuth=then; openAuth(A.exists()?'in':'up',msg); };
function openAuth(mode,msg){ authMode=mode; H.overlay(`<h2 id="authH">${mode==='in'?'Sign in to Harbor':mode==='reset'?'Reset your password':'Create your Harbor account'}</h2>${msg?`<p class="muted">${esc(msg)}</p>`:''}<div id="authBody"></div>`,'auth'); drawAuth(); }
H.openAuth = openAuth;
H.acts.authOpen = el => openAuth(el.dataset.mode||'up');
function drawAuth(){ const box=$('#authBody'); if(!box) return; const ex=A.exists(), em=S.account.email||'';
 const tabs=`<div class="tabs" role="tablist"><button role="tab" aria-selected="${authMode==='up'}" data-act="authTab" data-m="up">Create account</button><button role="tab" aria-selected="${authMode==='in'}" data-act="authTab" data-m="in">Sign in</button></div>`;
 const provs=(window.HARBOR_HOST?`<button type="button" class="btn" style="width:100%;margin-bottom:10px" data-act="authProv" data-p="google">Continue with secure sign-in (Google or email)</button><p class="small muted" style="margin:0 0 10px">Recommended: keeps your entries, membership and gifts synced across devices.</p>`:'')+`<div class="provs">${PROVIDERS.map(([id,n,c,l])=>`<button type="button" data-act="authProv" data-p="${id}"><b style="background:${c}">${l}</b>Continue with ${n}</button>`).join('')}</div><div class="orline">or use your email</div>`;
 if(authMode==='reset'){ box.innerHTML=`<p>${B.uid?'You’re already signed in on this device, so you can choose a new password for <strong>'+esc(em)+'</strong> right away.':'Your account is stored on this device. Choose a new password for <strong>'+esc(em)+'</strong>.'}</p><form data-submit="authReset"><label for="rp1">New password</label><input id="rp1" name="p1" type="password" autocomplete="new-password" required minlength="8"><label for="rp2">Confirm new password</label><input id="rp2" name="p2" type="password" autocomplete="new-password" required minlength="8"><button class="btn" style="margin-top:12px">Save new password</button> <button type="button" class="btn ghost" data-act="authTab" data-m="in">Back to sign in</button></form>`; return; }
 if(authMode==='in') box.innerHTML=tabs+provs+`<form data-submit="authIn" novalidate><label for="aiE">Email</label><input id="aiE" name="email" type="email" autocomplete="email" required value="${esc(em)}"><label for="aiP">Password</label><input id="aiP" name="password" type="password" autocomplete="current-password" required><label class="switch" style="margin-top:10px"><input type="checkbox" name="remember" checked> Keep me signed in on this device</label><p id="authErr" class="small" style="color:var(--coral);min-height:1.4em" role="alert"></p><div class="row"><button class="btn">Sign in</button><button type="button" class="btn ghost" data-act="authTab" data-m="reset" ${ex?'':'disabled'}>Forgot password?</button></div></form>${ex?'':'<p class="small muted" style="margin-top:12px">No account here yet — create one in seconds.</p>'}`;
 else box.innerHTML=tabs+provs+`<form data-submit="authUp" novalidate><div class="fields"><div><label for="auN">Full name</label><input id="auN" name="name" autocomplete="name" required maxlength="60"></div><div><label for="auE">Email</label><input id="auE" name="email" type="email" autocomplete="email" required maxlength="120"></div></div><div class="fields"><div><label for="auP">Password</label><input id="auP" name="password" type="password" autocomplete="new-password" required minlength="8" data-change="pwMeter"><div class="meter"><i id="pwM" style="width:0"></i></div><p class="small muted" id="pwT">At least 8 characters. Mixing cases, numbers and symbols makes it stronger.</p></div><div><label for="auP2">Confirm password</label><input id="auP2" name="password2" type="password" autocomplete="new-password" required></div></div>
 <label class="switch" style="margin-top:8px"><input type="checkbox" name="terms" required> <span>I agree to the <a href="#legal-terms" data-act="ovClose" data-go="legal-terms">Terms of Service</a> and <a href="#legal-privacy" data-act="ovClose" data-go="legal-privacy">Privacy Policy</a>, and I am at least 13 years old.</span></label>
 <label class="switch" style="margin-top:8px"><input type="checkbox" name="marketing"> <span>Send me occasional product news (optional)</span></label>
 <p id="authErr" class="small" style="color:var(--coral);min-height:1.4em" role="alert"></p><button class="btn">Create account</button></form><p class="small muted" style="margin-top:12px">Signing in is optional. It keeps your membership, payments, donations, gifts and progress together in one account.</p>`; }
H.acts.authTab = el => { authMode=el.dataset.m; const h=$('#authH'); if(h) h.textContent=authMode==='in'?'Sign in to Harbor':authMode==='reset'?'Reset your password':'Create your Harbor account'; drawAuth(); };
document.addEventListener('input',e=>{ if(e.target.id==='auP'){ const s=pwScore(e.target.value); $('#pwM').style.width=(s*25)+'%'; $('#pwT').textContent=['Too short','Weak','Fair','Good','Strong'][s]+' password'; } });
const err = m => { const e=$('#authErr'); if(e) e.textContent=m; };
const done = () => { H.closeOverlay(); H.paintBar(); H.render(); const f=afterAuth; afterAuth=null; if(f) setTimeout(f,60); };
H.acts.authUp = async f => { const o=Object.fromEntries(new FormData(f)); const email=(o.email||'').trim(), name=(o.name||'').trim();
 if(!name) return err('Please enter your name.'); if(!emailOk(email)) return err('Please enter a valid email address.');
 if((o.password||'').length<8) return err('Your password needs at least 8 characters.'); if(o.password!==o.password2) return err('The passwords don’t match.');
 if(!f.elements.terms.checked) return err('Please agree to the Terms of Service and Privacy Policy.');
 if(A.exists()&&S.account.email!==email.toLowerCase()&&!(await H.confirm(`This device already has an account for ${S.account.email}. Replace it with a new account? Membership records for the old account will stay with that account.`,'Create new account'))) return;
 if(A.exists()&&S.account.email===email.toLowerCase()) return err('An account with this email already exists. Use Sign in instead.');
 if(A.exists()) S.account={resetSeen:S.account.resetSeen};
 await A.create({name,email,password:o.password,marketing:o.marketing==='on'}); H.toast('Welcome to Harbor, '+A.name()+'!'); done(); };
H.acts.authIn = async f => { const o=Object.fromEntries(new FormData(f)); const email=(o.email||'').trim(); if(!emailOk(email)) return err('Please enter a valid email address.');
 const r=await A.verify(email,o.password||''); if(r==='nouser') return err(A.exists()?'That email doesn’t match the account on this device.':'No account found here. Create one with the tab above.');
 if(r==='nopw') return err('This account uses a sign-in provider. Choose it above, or reset your password to add one.'); if(r==='bad') return err('Incorrect password. Try again or choose “Forgot password?”.');
 A.signIn('Email and password'); H.toast('Welcome back, '+A.name()+'!'); done(); };
H.acts.authReset = async f => { const o=Object.fromEntries(new FormData(f)); if(o.p1.length<8) return; if(o.p1!==o.p2){ H.toast('The passwords don’t match.'); return; } await A.setPassword(o.p1); A.signIn('Password reset'); H.toast('Password updated. You’re signed in.'); done(); };
H.acts.authCurrent = async () => { let me={}; try{ me=await B.user.me()||{}; }catch(e){}
 const email=(me.email||'').trim(), name=(me.name||'').trim();
 if(A.exists()&&(!email||S.account.email===email.toLowerCase())){ if(!(S.account.providers||[]).includes('Current sign-in')) S.account.providers=[...(S.account.providers||[]),'Current sign-in']; A.signIn('Current sign-in'); H.toast('Signed in.'); return done(); }
 if(!email){ H.closeOverlay(); H.dialog(`<h3>We couldn’t read an email from your current sign-in</h3><p>Please create an account with your email and a password instead.</p>`); return; }
 await A.create({name:name||email.split('@')[0],email,password:'',method:'Current sign-in',verified:true}); H.toast('Welcome to Harbor, '+A.name()+'!'); done(); };
// Third-party sign-in: works when Harbor runs on its own web address with provider client IDs set in the developer page.
const SDK={google:'https://accounts.google.com/gsi/client',apple:'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js',microsoft:'https://alcdn.msauth.net/browser/2.38.3/js/msal-browser.min.js',facebook:'https://connect.facebook.net/en_US/sdk.js'};
const loadJs = src => new Promise((res,rej)=>{ if(document.querySelector(`script[src="${src}"]`)) return res(); const s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); setTimeout(()=>rej('timeout'),9000); });
const jwt = t => { try{ return JSON.parse(decodeURIComponent(escape(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))))); }catch(e){ return {}; } };
async function socialDone(p,email,name){ if(!email){ H.toast('That provider didn’t share an email address.'); return; } email=email.toLowerCase();
 const label=PROVIDERS.find(x=>x[0]===p)[1];
 if(A.exists()&&S.account.email===email){ if(!(S.account.providers||[]).includes(label)) S.account.providers=[...(S.account.providers||[]),label]; A.signIn(label); }
 else { if(A.exists()) S.account={resetSeen:S.account.resetSeen}; await A.create({name:name||email.split('@')[0],email,password:'',method:label,verified:true}); }
 H.toast('Signed in with '+label); done(); }
H.acts.authProv = async el => { if(window.HARBOR_HOST){ H.ls.set('harbor-after-login','1'); window.HARBOR_HOST.login(); return; } const p=el.dataset.p, label=PROVIDERS.find(x=>x[0]===p)[1]; const id=B.cfg('oauth.'+p,'');
 const hosted=!!(window.claude&&claude.use);
 if(hosted||!id||p==='github'||p==='yahoo'){ $('#authErr')&&err(''); H.overlayMsg(`Sign in with ${label}`,`<p>${hosted?`Sign-in with ${esc(label)} turns on when Harbor runs on its own web address and the developer has registered it with ${esc(label)}.`:`Sign-in with ${esc(label)} hasn’t been set up yet.`} For now, create an account with your email and a password — it takes a few seconds.</p>`,()=>openAuth(authMode)); return; }
 try{ el.disabled=true;
  if(p==='google'){ await loadJs(SDK.google); google.accounts.id.initialize({client_id:id,callback:r=>{ const c=jwt(r.credential); socialDone(p,c.email,c.name); }}); google.accounts.id.prompt(); }
  else if(p==='apple'){ await loadJs(SDK.apple); AppleID.auth.init({clientId:id,scope:'name email',redirectURI:B.siteUrl(),usePopup:true}); const r=await AppleID.auth.signIn(); const c=jwt(r.authorization.id_token); const nm=r.user&&r.user.name?(r.user.name.firstName+' '+r.user.name.lastName):''; socialDone(p,c.email,nm); }
  else if(p==='microsoft'){ await loadJs(SDK.microsoft); const app=new msal.PublicClientApplication({auth:{clientId:id,redirectUri:B.siteUrl()}}); await app.initialize(); const r=await app.loginPopup({scopes:['openid','email','profile']}); socialDone(p,(r.account&&r.account.username)||'',r.account&&r.account.name); }
  else if(p==='facebook'){ await loadJs(SDK.facebook); FB.init({appId:id,version:'v19.0'}); FB.login(r=>{ if(!r.authResponse) return; FB.api('/me',{fields:'name,email'},u=>socialDone(p,u.email,u.name)); },{scope:'email'}); }
 }catch(e){ err(`${label} sign-in couldn’t start. Check your connection or try email instead.`); } finally{ el.disabled=false; } };

/* ---------- overlay helper ---------- */
let ovReturn=null;
H.overlay = (html,cls='',wide=false) => { let o=$('#hOv'); if(!o){ o=document.createElement('div'); o.id='hOv'; o.className='ov'; o.hidden=true; o.innerHTML='<div class="ovbox" role="dialog" aria-modal="true"><button class="ovx" data-act="ovClose" aria-label="Close">×</button><div id="hOvBody"></div></div>'; document.body.appendChild(o); o.addEventListener('click',e=>{ if(e.target===o) H.closeOverlay(); }); }
 ovReturn=document.activeElement; $('#hOvBody').innerHTML=html; o.querySelector('.ovbox').className='ovbox '+cls+(wide?' wide':''); o.hidden=false; document.body.style.overflow='hidden'; setTimeout(()=>{ const f=o.querySelector('input,button:not(.ovx),a'); f&&f.focus(); },30); };
H.closeOverlay = () => { const o=$('#hOv'); if(!o||o.hidden) return; o.hidden=true; document.body.style.overflow=''; if(ovReturn&&ovReturn.focus) ovReturn.focus(); };
H.overlayMsg = (title,html,back) => { H.overlay(`<h2>${esc(title)}</h2>${html}<div class="row" style="margin-top:14px"><button class="btn" data-act="ovBack">OK</button></div>`); H._ovBack=back; };
H.acts.ovBack = () => { const b=H._ovBack; H._ovBack=null; if(b) b(); else H.closeOverlay(); };
H.acts.ovClose = el => { H.closeOverlay(); if(el&&el.dataset.go) location.hash=el.dataset.go; };
document.addEventListener('keydown',e=>{ if(e.key==='Escape') H.closeOverlay(); });

/* ---------- account page ---------- */
let atab='profile';
const field = (id,label,val,type='text',extra='') => `<div><label for="ac_${id}">${label}</label><input id="ac_${id}" name="${id}" type="${type}" value="${esc(val||'')}" ${extra}></div>`;
H.views.account = {title:'Your account', render(){
 if(!A.signedIn()) return `<h1>Your account</h1><p class="lead">Signing in is optional. An account keeps your membership, payments, donations, gifts and progress together.</p><div class="grid two"><div class="card"><h3>New to Harbor?</h3><p>Create a free account with your email and a password.</p><button class="btn" style="margin-top:12px" data-act="authOpen" data-mode="up">Create account</button></div><div class="card"><h3>Already have an account?</h3><p>${A.exists()?'Welcome back, '+esc(A.name())+'.':'Sign in with your email and password.'}</p><button class="btn ghost" style="margin-top:12px" data-act="authOpen" data-mode="in">Sign in</button></div></div><div class="card section"><h3>Everything works without an account</h3><p>All your entries are saved privately whether or not you sign in. An account adds membership, billing records, gift links and donation receipts.</p></div>`;
 const a=S.account, m=H.ent(); const T=[['profile','Profile'],['membership','Membership'],['billing','Billing & payments'],['gifts','Gifts'],['security','Sign-in & security'],['notify','Notifications'],['progress','Progress'],['data','Privacy & data']];
 return `<div class="row" style="justify-content:space-between"><div class="row"><span class="ab-ava" style="width:56px;height:56px;font-size:22px;background:${esc(a.color||'var(--pri)')}">${esc(A.initials())}</span><div><h1 style="margin:0">${esc(A.name())}</h1><p class="muted" style="margin:0;overflow-wrap:anywhere">${esc(a.email)} · ${esc(H.TIERS[m.tier].n)} plan</p></div></div><button class="btn ghost sm" data-act="signOut">Sign out</button></div>
 <div class="tabs section" role="tablist">${T.map(([k,n])=>`<button role="tab" aria-selected="${atab===k}" data-act="acTab" data-t="${k}">${n}</button>`).join('')}</div><div id="acBody">${acBody()}</div>`; }};
H.acts.acTab = el => { atab=el.dataset.t; H.render(); };
H.acts.signOut = () => { A.signOut(); H.toast('Signed out. Your private entries stay on this device.'); H.render(); };
const money = (n,c='USD') => { try{ return new Intl.NumberFormat('en-US',{style:'currency',currency:c}).format(+n||0); }catch(e){ return '$'+(+n||0).toFixed(2); } };
H.money = money;
const when = s => s?new Date(s).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}):'—';
H.when = when;
function acBody(){ const a=S.account, m=H.ent(); const ad=a.address||{}, em=a.emergency||{}, n=a.notify||{};
 if(atab==='profile') return `<form data-submit="acSave" class="card"><h3>Personal information</h3><div class="fields">${field('first','First name',a.first||(a.name||'').split(' ')[0],'text','autocomplete="given-name" maxlength="40"')}${field('last','Last name',a.last||(a.name||'').split(' ').slice(1).join(' '),'text','autocomplete="family-name" maxlength="40"')}${field('display','Display name',a.display,'text','maxlength="40"')}${field('pronouns','Pronouns',a.pronouns,'text','maxlength="30" placeholder="Optional"')}${field('email','Email',a.email,'email','autocomplete="email" required')}${field('phone','Phone',a.phone,'tel','autocomplete="tel" placeholder="Optional"')}${field('birth','Date of birth',a.birth,'date','autocomplete="bday"')}<div><label for="ac_color">Avatar color</label><input id="ac_color" name="color" type="color" value="${esc(a.color||'#b07a12')}" style="height:44px;padding:4px"></div></div>
 <h3 class="section">Location and language</h3><div class="fields">${field('country','Country or region',a.country||S.profile.region,'text','autocomplete="country-name"')}${field('tz','Time zone',a.tz||tz(),'text')}${field('lang','Language',a.lang||'en-US','text')}</div>
 <h3 class="section">Billing address</h3><div class="fields">${field('billName','Name on receipts',a.billName||a.name)}${field('line1','Address line 1',ad.line1,'text','autocomplete="address-line1"')}${field('line2','Address line 2',ad.line2,'text','autocomplete="address-line2"')}${field('city','City',ad.city,'text','autocomplete="address-level2"')}${field('state','State',ad.state,'text','autocomplete="address-level1"')}${field('zip','ZIP code',ad.zip,'text','autocomplete="postal-code"')}</div>
 <h3 class="section">Emergency contact <span class="small muted" style="font-weight:400">(stays private; shown on your crisis card)</span></h3><div class="fields">${field('ecName','Name',em.name)}${field('ecPhone','Phone',em.phone,'tel')}${field('ecRel','Relationship',em.rel)}</div>
 <label for="ac_bio">About me (optional)</label><textarea id="ac_bio" name="bio" maxlength="400">${esc(a.bio||'')}</textarea><button class="btn" style="margin-top:12px">Save profile</button></form>`;
 if(atab==='membership'){ const ms=a.membership; return `<div class="grid two"><div class="card"><span class="kind">Current plan</span><h2 style="margin:.1em 0">Harbor ${esc(H.TIERS[m.tier].n)}</h2><dl class="kv"><dt>Type</dt><dd>${esc(m.period?H.PERIODS[m.period]||m.period:'Free forever')}</dd><dt>Source</dt><dd>${esc(m.source||'—')}</dd><dt>${m.end?'Active until':'Expires'}</dt><dd>${m.tier==='free'?'—':m.end?when(m.end):'Never'}</dd><dt>Status</dt><dd>${m.tier==='free'?'Free plan':'<span class="tag">Active</span>'}</dd></dl><div class="row" style="margin-top:14px"><a class="btn" href="#plans">${m.tier==='free'?'Upgrade':'Change plan'}</a>${B.cfg('stripe.portal','')&&H.payContext()==='web'?`<a class="btn ghost" href="${esc(B.cfg('stripe.portal'))}" target="_blank" rel="noopener">Manage billing</a>`:''}</div></div>
 <div class="card"><h3>Redeem a code or gift</h3><p>Have a promo code or a gift link? Enter it here.</p><form data-submit="acRedeem"><label for="rdC">Promo code or gift link</label><input id="rdC" name="c" autocomplete="off" required maxlength="300"><button class="btn sm" style="margin-top:10px">Redeem</button></form>${ms&&ms.status==='revoked'?'<p class="notice small" style="margin-top:12px">Your last membership payment was reversed. Contact us if you think this is a mistake.</p>':''}</div></div>
 <div class="card section"><h3>Cancel or change</h3><p>${H.payContext()==='web'?'Website memberships are billed by Stripe. Use “Manage billing” to update your card, download invoices or cancel; access continues until the end of the period you paid for.':H.payContext()==='play'?'Manage or cancel your subscription in the Google Play Store: Profile → Payments and subscriptions → Subscriptions.':'Manage or cancel in your Apple account: Settings → your name → Subscriptions.'} Questions? Email <a href="mailto:${H.CONTACT}">${H.CONTACT}</a> (${H.CONTACT}).</p></div>`; }
 if(atab==='billing'){ const p=(a.payments||[]); const tot=k=>p.filter(x=>x.kind===k&&x.status!=='revoked').reduce((t,x)=>t+(+x.amount||0),0);
  return `<div class="stat"><div class="card"><b>${money(tot('membership'))}</b><span>Memberships</span></div><div class="card"><b>${money(tot('gift'))}</b><span>Gifts purchased</span></div><div class="card"><b>${money(tot('donation'))}</b><span>Donations</span></div><div class="card"><b>${p.length}</b><span>Transactions</span></div></div>
  <div class="card section"><h3>Payment history</h3>${p.length?`<div class="tblwrap" style="border:0"><table style="min-width:640px"><thead><tr><th>Date</th><th>Item</th><th>Method</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead><tbody>${p.map(x=>`<tr><td>${when(x.at)}</td><td>${esc(x.label||x.kind)}</td><td>${esc(x.method||'')}</td><td class="num">${money(x.amount)}</td><td><span class="tag">${esc({pending:'Awaiting confirmation',confirmed:'Confirmed',revoked:'Reversed',store:'Store purchase',free:'Free'}[x.status]||x.status)}</span></td><td><button class="btn ghost sm" data-act="receipt" data-id="${esc(x.id)}">Receipt</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No payments yet.</p>'}</div>
  <div class="card section"><h3>Payment methods</h3><p>${H.payContext()==='web'?'Harbor never sees or stores your card details. Website payments are processed by Stripe, which supports cards, Apple Pay, Google Pay, Link, PayPal, Klarna, Afterpay, Affirm, Cash App Pay, bank transfers and more, depending on your country.':'Payments in the app are handled by your app store account.'}</p></div>`; }
 if(atab==='gifts'){ const g=a.gifts||{sent:[],received:[]}; return `<div class="row"><a class="btn" href="#giftmake">Send a gift membership</a><a class="btn ghost" href="#donate">Donate</a></div><div class="grid two section"><div class="card"><h3>Gifts you sent</h3>${(g.sent||[]).length?`<ul class="clean">${g.sent.map(x=>`<li><strong>${esc(H.TIERS[x.tier]?H.TIERS[x.tier].n:x.tier)} · ${esc(H.PERIODS[x.period]||x.period)}</strong> to ${esc(x.to||'a friend')}<br><span class="small muted">${when(x.at)}</span> <button class="btn ghost sm" data-act="giftCopy" data-ref="${esc(x.ref)}">Copy link</button> <a class="btn ghost sm" href="#gift-${esc(x.ref)}">Open</a></li>`).join('')}</ul>`:'<p class="muted">None yet.</p>'}</div><div class="card"><h3>Gifts you received</h3>${(g.received||[]).length?`<ul class="clean">${g.received.map(x=>`<li><strong>${esc(H.TIERS[x.tier].n)} · ${esc(H.PERIODS[x.period]||x.period)}</strong>${x.from?' from '+esc(x.from):''}<br><span class="small muted">Claimed ${when(x.at)}</span></li>`).join('')}</ul>`:'<p class="muted">None yet.</p>'}</div></div>`; }
 if(atab==='security'){ const h=a.history||[]; return `<div class="grid two"><div class="card"><h3>Password</h3><p>${a.pw?'Last changed '+when(a.pw.set):'You sign in with a provider. Add a password to also sign in with your email.'}</p><form data-submit="acPw"><label for="pw1">New password</label><input id="pw1" name="p1" type="password" autocomplete="new-password" minlength="8" required><label for="pw2">Confirm</label><input id="pw2" name="p2" type="password" autocomplete="new-password" minlength="8" required><button class="btn sm" style="margin-top:10px">${a.pw?'Change':'Add'} password</button></form></div>
  <div class="card"><h3>Sign-in methods</h3><ul class="clean">${(a.providers||[]).map(p=>`<li>${esc(p)}</li>`).join('')}</ul><h3 class="section">Screen lock</h3><p>Protect Harbor on this device with a 4-digit code in <a href="#prefs">Preferences</a>.</p></div></div>
  <div class="card section"><h3>Recent sign-ins</h3><p class="small muted">If you see a sign-in you don’t recognize, change your password.</p><div class="tblwrap" style="border:0"><table style="min-width:520px"><thead><tr><th>When</th><th>Method</th><th>Device</th></tr></thead><tbody>${h.slice(0,20).map(x=>`<tr><td>${when(x.at)}</td><td>${esc(x.method)}</td><td>${esc(x.device)}</td></tr>`).join('')}</tbody></table></div></div>`; }
 if(atab==='notify') return `<form class="card" data-submit="acNotify"><h3>Email preferences</h3>${[['account','Account and security notices','Important messages about your account and payments.'],['donations','Receipts','Receipts for memberships, gifts and donations.'],['product','Product updates','New features and improvements.'],['newsletter','Wellbeing newsletter','Occasional tips and articles.']].map(([k,t,d])=>`<label class="switch" style="margin:12px 0"><input type="checkbox" name="${k}" ${n[k]?'checked':''}> <span><strong>${t}</strong><br><span class="small muted">${d}</span></span></label>`).join('')}<p class="small muted">Daily check-in reminders are set in <a href="#reminders">Reminders</a>.</p><button class="btn">Save preferences</button></form>`;
 if(atab==='progress'){ const s=A.summary().progress; return `<div class="stat">${[[s.moods,'Mood check-ins'],[s.streak,'Day streak'],[s.journal,'Journal entries'],[s.screens,'Self-checks'],[s.programs,'Programs started'],[s.daysDone,'Program days done'],[s.goals,'Goals']].map(([v,l])=>`<div class="card"><b>${v}</b><span>${l}</span></div>`).join('')}</div><div class="row section"><a class="btn" href="#insights">Open insights</a><a class="btn ghost" href="#manual">See your objectives</a></div>`; }
 if(atab==='data') return `<div class="grid two"><div class="card"><h3>Your data</h3><p>Your journal, moods and other entries stay private to you. The site administrator can see your account details (name, email, sign-in times, plan, payments and donations) and simple progress counts — never what you write.</p><div class="row" style="margin-top:12px"><button class="btn ghost sm" data-act="exportFile">Download my data</button><a class="btn ghost sm" href="#legal-privacy">Privacy Policy</a></div></div><div class="card"><h3>Delete account</h3><p>Removes your account, sign-in details and membership records from Harbor. Your private entries stay on this device unless you also delete them in Preferences.</p><button class="btn coral sm" style="margin-top:12px" data-act="acDelete">Delete my account</button></div></div>`;
 return ''; }
H.acts.acSave = f => { const o=Object.fromEntries(new FormData(f)); const a=S.account; if(!emailOk(o.email)){ H.toast('Please enter a valid email.'); return; }
 Object.assign(a,{first:o.first.trim(),last:o.last.trim(),display:o.display.trim(),pronouns:o.pronouns.trim(),email:o.email.trim().toLowerCase(),phone:o.phone.trim(),birth:o.birth,color:o.color,country:o.country.trim(),tz:o.tz.trim(),lang:o.lang.trim(),billName:o.billName.trim(),bio:o.bio.trim(),address:{line1:o.line1,line2:o.line2,city:o.city,state:o.state,zip:o.zip},emergency:{name:o.ecName,phone:o.ecPhone,rel:o.ecRel}});
 a.name=[a.first,a.last].filter(Boolean).join(' ')||a.name; ls.set('harbor-session',a.email); H.save('account'); A.publish(); H.paintBar(); H.toast('Profile saved'); H.render(); };
H.acts.acPw = async f => { const o=Object.fromEntries(new FormData(f)); if(o.p1!==o.p2){ H.toast('The passwords don’t match.'); return; } await A.setPassword(o.p1); if(!(S.account.providers||[]).includes('Email and password')) S.account.providers=[...(S.account.providers||[]),'Email and password']; H.save('account'); H.toast('Password saved'); H.render(); };
H.acts.acNotify = f => { S.account.notify=Object.fromEntries(['account','donations','product','newsletter'].map(k=>[k,!!f.elements[k].checked])); H.save('account'); A.publish(); H.toast('Preferences saved'); };
H.acts.acDelete = async () => { if(!(await H.confirm('Delete your Harbor account? Membership and payment records in this account will be removed. This can’t be undone.','Delete account'))) return;
 if(B.db&&B.uid){ try{ await B.del('accounts/'+B.uid); }catch(e){} } S.account={resetSeen:S.account.resetSeen}; ls.del('harbor-session'); H.save('account'); H.paintBar(); H.toast('Your account was deleted.'); location.hash='home'; };
H.acts.acRedeem = f => { const v=f.elements.c.value.trim(); const m=v.match(/gift-([A-Za-z0-9-]+)/); if(m){ location.hash='gift-'+m[1]; return; } H.redeemPromo&&H.redeemPromo(v,'membership'); };
H.acts.receipt = el => { const p=(S.account.payments||[]).find(x=>x.id===el.dataset.id); if(!p) return; const a=S.account;
 const txt=`Harbor — receipt\n\nReceipt ID: ${p.id}\nDate: ${when(p.at)}\nBilled to: ${a.billName||a.name} <${a.email}>\nItem: ${p.label}\nAmount: ${money(p.amount)}\nMethod: ${p.method}${p.ref?'\nPayment reference: '+p.ref:''}${p.promo?'\nPromo code: '+p.promo:''}\nStatus: ${p.status}\n\nQuestions: ${H.CONTACT}`;
 H.dialog(`<h3>Receipt</h3><pre style="white-space:pre-wrap;font-size:14px">${esc(txt)}</pre><div class="row"><button class="btn sm" data-act="rcDL" data-id="${esc(p.id)}">Download</button></div>`); H._rc=txt; };
H.acts.rcDL = el => H.download('harbor-receipt-'+el.dataset.id+'.txt',H._rc);
}
