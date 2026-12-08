/* Abode core: utilities, state, formatting, router, dialogs */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sum=a=>a.reduce((x,y)=>x+y,0);
function rng(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const between=(r,a,b)=>a+(b-a)*r();
const ibetween=(r,a,b)=>Math.floor(a+(b-a+1)*r());
function hashStr(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}

const store={get(k,d){try{const v=localStorage.getItem('abode.'+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem('abode.'+k,JSON.stringify(v))}catch(e){}}};
const S={};
['saved','searches','compare','recent','hidden','tours','offers','apps','myListings','alerts','collections','leads','inventory','quotes','readAlerts'].forEach(k=>S[k]=store.get(k,[]));
['notes','msgs','designs','prefs','plans','bids'].forEach(k=>S[k]=store.get(k,{}));
S.prefs=Object.assign({cur:'USD',unit:'ft'},S.prefs);
function save(k){store.set(k,S[k]);updCounts()}
function updCounts(){const a=$('#savedCnt'),b=$('#cmpCnt');if(a)a.textContent=S.saved.length;if(b)b.textContent=S.compare.length}

const CUR={USD:{s:'$',r:1},EUR:{s:'€',r:.92},GBP:{s:'£',r:.79},CAD:{s:'C$',r:1.37},AUD:{s:'A$',r:1.52},INR:{s:'₹',r:83.5},JPY:{s:'¥',r:151},AED:{s:'AED ',r:3.67},MXN:{s:'MX$',r:17.1}};
function money(usd,short){const c=CUR[S.prefs.cur]||CUR.USD;const v=usd*c.r;
 if(short){const a=Math.abs(v);if(a>=1e9)return c.s+(v/1e9).toFixed(2)+'B';if(a>=1e6)return c.s+(v/1e6).toFixed(a>=1e7?1:2).replace(/\.?0+$/,'')+'M';if(a>=1e3)return c.s+Math.round(v/1e3)+'K';return c.s+Math.round(v)}
 return c.s+Math.round(v).toLocaleString('en-US')}
const fromMoney=v=>v/(CUR[S.prefs.cur]||CUR.USD).r;
function area(sqft){return S.prefs.unit==='m'?Math.round(sqft*0.092903).toLocaleString()+' m²':Math.round(sqft).toLocaleString()+' sq ft'}
function ppa(usd,sqft){return S.prefs.unit==='m'?money(usd/(sqft*0.092903))+'/m²':money(usd/sqft)+'/sq ft'}
function len(inches){if(S.prefs.unit==='m'){const cm=inches*2.54;return cm>=100?(cm/100).toFixed(2)+' m':Math.round(cm)+' cm'}const f=Math.floor(inches/12),i=Math.round(inches-f*12);return i===12?(f+1)+"′":f?(f+"′"+(i?" "+i+"″":"")):i+"″"}
function dims(w,d){return len(w)+' × '+len(d)}
const pct=v=>(v*100).toFixed(1).replace(/\.0$/,'')+'%';
const fmtDate=d=>new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const isoLocal=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

/* payments */
function pmt(principal,ratePct,years){const r=ratePct/100/12,n=years*12;if(!r)return principal/n;return principal*r/(1-Math.pow(1+r,-n))}

/* dialogs */
function openModal(html,opt={}){const m=$('#modal');m.innerHTML=`<div class="mbg" data-close></div><div class="mdl ${opt.wide?'wide':''} ${opt.full?'full':''}" role="dialog" aria-modal="true" aria-label="${esc(opt.label||'Dialog')}"><button class="btn sm ghost mx" data-close aria-label="Close">✕</button><div class="mbody">${html}</div></div>`;
 m.classList.add('on');document.body.style.overflow='hidden';const d=$('.mdl',m);setTimeout(()=>{const f=d.querySelector('input,select,textarea,button:not(.mx)');f&&f.focus()},30);return d}
function closeModal(){const m=$('#modal');m.classList.remove('on');m.innerHTML='';document.body.style.overflow=''}
document.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal.on'))closeModal()});
function toast(msg,kind){const t=document.createElement('div');t.className='toast '+(kind||'');t.textContent=msg;$('#toasts').appendChild(t);setTimeout(()=>t.classList.add('out'),2600);setTimeout(()=>t.remove(),3100)}
async function copyText(txt){try{await navigator.clipboard.writeText(txt);toast('Copied to clipboard')}catch(e){openModal(`<h3>Copy this</h3><textarea class="inp" style="min-height:220px" readonly>${esc(txt)}</textarea>`)}}

/* router */
const ROUTES={};const route=(name,fn)=>ROUTES[name]=fn;
let curRoute='';
function go(h){if(location.hash==='#'+h)render();else location.hash=h}
function render(){const raw=(location.hash||'#home').slice(1)||'home';let name=raw,arg='';
 const m=raw.match(/^(listing|agent|design|hood|plan|community|learn|aff)-(.+)$/);if(m){name=m[1];arg=m[2]}
 const fn=ROUTES[name]||ROUTES.home;curRoute=name;
 $$('#nav a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+raw?'page':'false'));
 $('#nav').classList.remove('open');
 const app=$('#app');app.innerHTML='';
 try{fn(app,arg,name)}catch(err){console.error(err);app.innerHTML=`<div class="band"><div class="wrap"><h2>Something went wrong</h2><p class="mute">${esc(err.message)}</p><a class="btn" href="#home">Go home</a></div></div>`}
 if(!['buy','rent','sold','studio'].includes(name)||!window._keepScroll)window.scrollTo(0,0);window._keepScroll=false}
window.addEventListener('hashchange',render);
