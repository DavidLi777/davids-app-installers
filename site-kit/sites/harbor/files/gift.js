/* Harbor gift memberships: 10 premium 16:9 card designs in an envelope, a rich-text letter, confetti, and links that never expire until claimed.
   Developer gifts are free (any tier: monthly, annual or lifetime). Members buy gifts for friends (monthly or annual). */
{
const {S,$,esc,B} = H; const ls=H.ls;

/* ---------- designs ---------- */
const orn = c => `radial-gradient(circle at 0 0,${c} 0 7%,transparent 7.4%),radial-gradient(circle at 100% 0,${c} 0 7%,transparent 7.4%),radial-gradient(circle at 0 100%,${c} 0 7%,transparent 7.4%),radial-gradient(circle at 100% 100%,${c} 0 7%,transparent 7.4%)`;
const G = H.GIFT_DESIGNS = [
 {id:'ivory',n:'Gilded Ivory',cbg:'radial-gradient(ellipse at 30% 20%,#fffdf6,#f4e8cc 70%,#ead9b0)',cink:'#3a2e1a',cacc:'#a2781a',cframe:'3px double #c9a227',corn:orn('#c9a22733'),envbg:'#efe3c6',envbg2:'linear-gradient(160deg,#f6ecd5,#e4d2a8)',envink:'#7a5a16',seal:'#8b1e2d'},
 {id:'midnight',n:'Midnight Gold',cbg:'linear-gradient(160deg,#0c0c11,#1c1b26 60%,#121119)',cink:'#f3e9d2',cacc:'#d9b74a',cframe:'1.5px solid #d4af37',corn:'repeating-linear-gradient(45deg,#d4af370d 0 2px,transparent 2px 16px),'+orn('#d4af3722'),envbg:'#14141b',envbg2:'linear-gradient(160deg,#22212c,#121118)',envink:'#d4af37',seal:'#b8922e'},
 {id:'champagne',n:'Champagne Pearl',cbg:'linear-gradient(150deg,#fff8ee,#f2dfc4 55%,#ecd3b0)',cink:'#4a3622',cacc:'#9a7440',cframe:'2px solid #d8bf94',corn:'radial-gradient(ellipse at 80% 10%,#ffffffaa,transparent 40%),'+orn('#d8bf9440'),envbg:'#f1e2cc',envbg2:'linear-gradient(160deg,#f7ead8,#e6cfac)',envink:'#8a6638',seal:'#c9a46a'},
 {id:'emerald',n:'Emerald Velvet',cbg:'radial-gradient(ellipse at 30% 20%,#13704f,#063a2b 75%)',cink:'#f4ecd6',cacc:'#e5c46b',cframe:'2px solid #e5c46b',corn:orn('#e5c46b2a'),envbg:'#0b4a37',envbg2:'linear-gradient(160deg,#0f5a43,#073a2b)',envink:'#e5c46b',seal:'#c9a13d'},
 {id:'sapphire',n:'Royal Sapphire',cbg:'radial-gradient(ellipse at 30% 15%,#1a3d8f,#0a1c4a 75%)',cink:'#eef2ff',cacc:'#e6c675',cframe:'3px double #e6c675',corn:'repeating-radial-gradient(circle at 50% 120%,#e6c67510 0 2px,transparent 2px 22px)',envbg:'#10306f',envbg2:'linear-gradient(160deg,#173b84,#0b2257)',envink:'#e6c675',seal:'#9c1f2e'},
 {id:'rose',n:'Rose Gold Blush',cbg:'linear-gradient(150deg,#fff4f1,#f7d9d2 60%,#efc4bb)',cink:'#4a2b27',cacc:'#b06a58',cframe:'2px solid #d39a8a',corn:orn('#b76e5d2a'),envbg:'#f3d0c9',envbg2:'linear-gradient(160deg,#f8dcd5,#e8b8ad)',envink:'#9a5546',seal:'#b76e5d'},
 {id:'marble',n:'Marble & Gold',cbg:'repeating-linear-gradient(118deg,transparent 0 46px,#9a9a9a18 46px 48px,transparent 48px 90px),repeating-linear-gradient(28deg,transparent 0 70px,#b0b0b014 70px 71px),linear-gradient(150deg,#ffffff,#eceae5)',cink:'#2b2b2b',cacc:'#a8832a',cframe:'2px solid #c7a24a',corn:orn('#c7a24a22'),envbg:'#f4f3f0',envbg2:'linear-gradient(160deg,#fbfaf8,#e3e0da)',envink:'#8c6d22',seal:'#b8912f'},
 {id:'burgundy',n:'Burgundy & Wax',cbg:'radial-gradient(ellipse at 30% 20%,#7a1c31,#3d0a17 80%)',cink:'#fbeee6',cacc:'#e8c27a',cframe:'2px solid #e8c27a',corn:orn('#e8c27a26'),envbg:'#6b1a2c',envbg2:'linear-gradient(160deg,#7c2135,#4f0f1f)',envink:'#e8c27a',seal:'#c79a3c'},
 {id:'sage',n:'Sage Botanical',cbg:'radial-gradient(circle at 92% 88%,#a88a3d22 0 18%,transparent 18.5%),radial-gradient(circle at 8% 12%,#7d8f5522 0 14%,transparent 14.5%),linear-gradient(150deg,#f5f8ef,#dfe7d3)',cink:'#2e3a26',cacc:'#8a7432',cframe:'2px solid #a88a3d',corn:'',envbg:'#e3ead8',envbg2:'linear-gradient(160deg,#ecf1e3,#cfdbbd)',envink:'#5f6e35',seal:'#6c7d3c'},
 {id:'opal',n:'Aurora Opal',cbg:'linear-gradient(135deg,#fdfbff,#efe4ff 32%,#e0f2ff 62%,#fff1e2)',cink:'#2f2a3d',cacc:'#7d5fb3',cframe:'2px solid #b9a5e0',corn:'radial-gradient(ellipse at 20% 10%,#ffffffb0,transparent 45%)',envbg:'#efe8fb',envbg2:'linear-gradient(160deg,#f6f1ff,#dccff5)',envink:'#6a4fa0',seal:'#9b8ac4'}];
const vars = d => `--cbg:${d.cbg};--cink:${d.cink};--cacc:${d.cacc};--cframe:${d.cframe};--corn:${d.corn||'none'};--envbg:${d.envbg};--envbg2:${d.envbg2};--envink:${d.envink};--seal:${d.seal}`;

/* ---------- fonts (all open-licensed Google Fonts, safe for commercial use) ---------- */
const FONTS = ['Great Vibes','Dancing Script','Parisienne','Allura','Alex Brush','Pinyon Script','Tangerine','Sacramento','Satisfy','Italianno','Pacifico','Lobster','Caveat','Kalam','Homemade Apple','Playfair Display','Cormorant Garamond','Cinzel','Libre Baskerville','Lora','EB Garamond','Merriweather','Bodoni Moda','Marcellus','Abril Fatface','Montserrat','Raleway','Josefin Sans','Poppins','Lato','Open Sans','Quicksand','Amatic SC'];
let fontsOn=false; const loadFonts = () => { if(fontsOn) return; fontsOn=true; const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?'+FONTS.map(f=>'family='+f.replace(/ /g,'+')).join('&')+'&display=swap'; document.head.appendChild(l); };
H.GIFT_FONTS=FONTS;

/* ---------- safe rich text ---------- */
const TAGS={B:'b',STRONG:'b',I:'i',EM:'i',U:'u',BR:'br',DIV:'div',P:'p',SPAN:'span',FONT:'span'};
const PROPS=['font-family','color','font-size','font-weight','font-style','text-decoration','text-decoration-line','text-align'];
const okVal = v => v && v.length<120 && /^[#\w\s,.'"%()-]+$/.test(v) && !/url|expression|javascript|@import/i.test(v);
const FSIZE={1:'x-small',2:'small',3:'medium',4:'large',5:'x-large',6:'xx-large',7:'xxx-large'};
function walk(src,dst){ for(const n of src.childNodes){ if(n.nodeType===3){ dst.appendChild(document.createTextNode(n.nodeValue)); continue; } if(n.nodeType!==1) continue;
 const t=TAGS[n.tagName]; if(!t){ walk(n,dst); continue; } const e=document.createElement(t); const st=[];
 if(n.tagName==='FONT'){ const f=n.getAttribute('face'), c=n.getAttribute('color'), z=n.getAttribute('size'); if(okVal(f)) st.push('font-family:'+f); if(okVal(c)) st.push('color:'+c); if(FSIZE[z]) st.push('font-size:'+FSIZE[z]); }
 PROPS.forEach(p=>{ const v=n.style&&n.style.getPropertyValue(p); if(okVal(v)) st.push(p+':'+v); }); const al=n.getAttribute('align'); if(/^(left|right|center|justify)$/.test(al||'')) st.push('text-align:'+al);
 if(st.length&&t!=='br') e.setAttribute('style',st.join(';')); if(t!=='br') walk(n,e); dst.appendChild(e); } }
H.cleanHTML = html => { const doc=new DOMParser().parseFromString('<div>'+String(html||'').slice(0,60000)+'</div>','text/html'); const out=document.createElement('div'); walk(doc.body.firstChild,out); return out.innerHTML.slice(0,40000); };

/* ---------- card ---------- */
const planLine = g => `Harbor ${H.TIERS[g.tier]?H.TIERS[g.tier].n:''} · ${H.PERIODS[g.period]||''}`;
const face = (g,edit) => { const d=G.find(x=>x.id===g.design)||G[0];
 return `<div class="gface"><div class="ghead"><span>HARBOR · A GIFT FOR YOU</span><span>${esc(new Date(g.created||Date.now()).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}))}</span></div><div class="gtitle">${g.to?'For '+esc(g.to):'A Gift For You'}</div><div class="gplan">${esc(planLine(g))}</div><div class="gmsg" id="${edit?'gMsg':''}" ${edit?'contenteditable="true" spellcheck="true" role="textbox" aria-multiline="true" aria-label="Your message" data-ph="Write your letter here… choose fonts, colors, bold and italics from the toolbar above."':''}>${edit?(g.msg||''):H.cleanHTML(g.msg||'')}</div><div class="gsign">${g.from?'— '+esc(g.from):''}</div></div>`; };
const stage = (g,mode,edit) => { const d=G.find(x=>x.id===g.design)||G[0];
 return `<div class="gstage ${mode}" id="gStage" style="${vars(d)}"><div class="env" aria-hidden="true"><div class="env-back"></div><div class="env-pocket"></div><div class="env-flap"></div><div class="env-seal">H</div><div class="env-label">${g.to?'For '+esc(g.to):'For you'}</div></div><div class="gcard">${face(g,edit)}</div></div>`; };
H.giftStage = stage;

/* ---------- confetti ---------- */
H.confetti = host => { if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c=document.createElement('canvas'); c.className='gconf'; if(host===document.body){ c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90'; } host.appendChild(c);
 const r=c.getBoundingClientRect(), W=c.width=r.width*devicePixelRatio, Hh=c.height=r.height*devicePixelRatio, x=c.getContext('2d'); const cols=['#d4af37','#f5d76e','#fff4c2','#e8b04b','#f29e8e','#9ec9e8','#ffffff','#c9a227'];
 const P=Array.from({length:220},()=>({x:W/2+(Math.random()-.5)*W*.3,y:Hh*.55,vx:(Math.random()-.5)*W*.018,vy:-(Math.random()*Hh*.028+Hh*.01),s:(Math.random()*6+4)*devicePixelRatio,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:cols[Math.random()*cols.length|0],sh:Math.random()<.3}));
 const t0=performance.now(); (function f(t){ x.clearRect(0,0,W,Hh); const k=(t-t0)/4200; P.forEach(p=>{ p.vy+=Hh*.0009; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; x.save(); x.globalAlpha=Math.max(0,1-k); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle=p.c; if(p.sh){ x.beginPath(); x.arc(0,0,p.s/2,0,7); x.fill(); } else x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); x.restore(); }); if(k<1) requestAnimationFrame(f); else c.remove(); })(t0); };
const lastStage = () => [...document.querySelectorAll('#gStage')].pop();
H.playGift = () => { const s=lastStage(); if(!s||s.classList.contains('open')) return; const b=$('#gOpenBtn'); if(b) b.hidden=true;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches; if(reduce){ s.classList.add('open','rise','front'); const n=$('#gAfter'); if(n) n.hidden=false; return; }
 s.classList.add('open'); setTimeout(()=>s.classList.add('rise'),700); setTimeout(()=>{ s.classList.add('front'); H.confetti(document.body); const n=$('#gAfter'); if(n) n.hidden=false; },1650); };
H.acts.giftOpen = () => H.playGift();
H.acts.giftReplay = () => { const s=lastStage(); if(!s) return; s.classList.remove('open','rise','front'); const n=$('#gAfter'); if(n) n.hidden=true; setTimeout(H.playGift,350); };
document.addEventListener('click',e=>{ const s=e.target.closest('#gStage:not(.static):not(.open)'); if(s) H.playGift(); });

/* ---------- composer ---------- */
const draft = () => { try{ return JSON.parse(ls.get('harbor-giftdraft')||'null')||{}; }catch(e){ return {}; } };
let gd = Object.assign({tier:'premium',period:'annual',design:'ivory',to:'',from:'',msg:''},draft());
const saveDraft = () => ls.set('harbor-giftdraft',JSON.stringify(gd));
H.giftCtx = {promo:null,started:''};
let made=null, savedRange=null;
const isDev = arg => arg==='dev' && B.owner;
H.views.giftmake = {title:'Gift a membership', render(arg){ const dev=isDev(arg); loadFonts(); if(!dev&&gd.period==='lifetime') gd.period='annual';
 if(made) return `<h1>Your gift is ready</h1><p class="lead">Send this link to ${esc(made.to||'your friend')}. It never expires until they claim it.</p><div class="card"><label for="gLink">Gift link</label><div class="row"><input id="gLink" readonly value="${esc(made.url)}" style="flex:1;min-width:0"><button class="btn" data-act="giftCopyMade">Copy link</button></div><div class="row" style="margin-top:12px"><a class="btn ghost sm" href="mailto:?subject=${encodeURIComponent('A gift for you')}&body=${encodeURIComponent('I sent you a gift: '+made.url)}">Email</a><a class="btn ghost sm" href="https://wa.me/?text=${encodeURIComponent('I sent you a gift 🎁 '+made.url)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost sm" href="sms:?&body=${encodeURIComponent('I sent you a gift: '+made.url)}">Text message</a><a class="btn ghost sm" href="#gift-${esc(made.ref)}">Preview as recipient</a></div><p class="small muted" style="margin-top:8px">Email: open your mail app and paste the link if the button doesn’t open it.</p></div><div class="row section"><button class="btn ghost" data-act="giftNew">Create another gift</button>${dev?'<a class="btn ghost" href="#developer">Back to developer</a>':'<a class="btn ghost" href="#account">My gifts</a>'}</div>`;
 const periods=dev?['monthly','annual','lifetime']:['monthly','annual'];
 return `<p class="small">${dev?'<a href="#developer">Developer</a> / Gift a membership':'<a href="#plans">Plans</a> / Gift'}</p><h1>${dev?'Create a developer gift':'Give Harbor to a friend'}</h1><p class="lead">${dev?'Free for you to send — no payment details needed by you or the recipient.':'Choose a membership, design a card and write a letter. After payment you’ll get a gift link to send.'}</p>
 <div class="card"><h3>1. Choose the gift</h3><div class="row"><div class="seg" role="group" aria-label="Tier">${['plus','premium'].map(t=>`<button data-act="gdSet" data-k="tier" data-v="${t}" aria-pressed="${gd.tier===t}">${H.TIERS[t].n}</button>`).join('')}</div><div class="seg" role="group" aria-label="Duration">${periods.map(p=>`<button data-act="gdSet" data-k="period" data-v="${p}" aria-pressed="${gd.period===p}">${p==='lifetime'?'Lifetime ownership':p==='annual'?'Annual':'Monthly'}</button>`).join('')}</div>${dev?'<span class="tag">Free developer gift</span>':`<strong>${H.money(H.price(gd.tier,gd.period))}</strong><span class="small muted">one-time, no auto-renewal</span>`}</div></div>
 <div class="card section"><h3>2. Choose a design</h3><div class="gdesigns">${G.map(d=>`<button data-act="gdSet" data-k="design" data-v="${d.id}" aria-pressed="${gd.design===d.id}"><div class="sw" style="${vars(d)};background:${d.cbg}"><div style="position:absolute;inset:6px;border:${d.cframe};border-radius:4px"></div><div style="position:absolute;inset:0;display:grid;place-items:center;color:${d.cacc};font:600 15px 'Cinzel',serif">Harbor</div></div><span class="nm">${esc(d.n)}</span></button>`).join('')}</div></div>
 <div class="card section"><h3>3. Write your card</h3><div class="fields"><div><label for="gTo">To</label><input id="gTo" maxlength="60" value="${esc(gd.to)}" data-change="gdText" data-k="to" placeholder="Their name"></div><div><label for="gFrom">From</label><input id="gFrom" maxlength="60" value="${esc(gd.from)}" data-change="gdText" data-k="from" placeholder="Your name"></div></div>
 <div class="gtools" role="toolbar" aria-label="Text formatting" style="margin-top:12px"><select id="gFont" aria-label="Font" data-change="gFmt" data-cmd="fontName"><option value="">Font…</option>${FONTS.map(f=>`<option value="${esc(f)}" style="font-family:'${esc(f)}'">${esc(f)}</option>`).join('')}</select><select aria-label="Size" data-change="gFmt" data-cmd="fontSize"><option value="">Size…</option>${[['2','Small'],['3','Normal'],['4','Large'],['5','Larger'],['6','Huge'],['7','Giant']].map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select>
 <button data-act="gCmd" data-cmd="bold" aria-label="Bold"><b>B</b></button><button data-act="gCmd" data-cmd="italic" aria-label="Italic"><i>I</i></button><button data-act="gCmd" data-cmd="underline" aria-label="Underline"><u>U</u></button><button data-act="gCmd" data-cmd="justifyLeft" aria-label="Align left">⟸</button><button data-act="gCmd" data-cmd="justifyCenter" aria-label="Center">≡</button><button data-act="gCmd" data-cmd="justifyRight" aria-label="Align right">⟹</button>
 <input type="color" aria-label="Text color" value="#7a5a16" data-change="gFmt" data-cmd="foreColor">${['#1d1d1f','#7a5a16','#a2781a','#8b1e2d','#0b4a37','#1a3d8f','#b06a58','#ffffff'].map(c=>`<button class="gsw" data-act="gCmd" data-cmd="foreColor" data-v="${c}" aria-label="Color ${c}" style="background:${c}"></button>`).join('')}<button data-act="gCmd" data-cmd="removeFormat" aria-label="Clear formatting">Clear</button></div>
 ${stage(gd,'static',true)}<p class="small muted" style="margin-top:8px">The letter area scrolls if your message is long. Tip: select text, then pick a font, size or color.</p></div>
 <div class="row section"><button class="btn ghost" data-act="gPreview">Preview the envelope opening</button></div>
 <div class="card section"><h3>4. ${dev?'Create the gift link':'Pay and get your gift link'}</h3>${dev?`<p>Creates a link for Harbor ${H.TIERS[gd.tier].n} — ${H.PERIODS[gd.period]}. It works for one person and never expires until claimed.</p><button class="btn" style="margin-top:12px" data-act="gCreateDev">Create gift link</button>`:'<div id="gPay"></div>'}</div>`; },
 mount(arg){ if(made) return; const m=$('#gMsg'); if(!m) return; try{ document.execCommand('styleWithCSS',false,true); }catch(e){}
  m.addEventListener('input',()=>{ gd.msg=m.innerHTML; saveDraft(); }); document.addEventListener('selectionchange',H._gsel=()=>{ const s=getSelection(); if(s.rangeCount&&m.contains(s.anchorNode)) savedRange=s.getRangeAt(0).cloneRange(); });
  H.cleanup=()=>document.removeEventListener('selectionchange',H._gsel); if(!isDev(arg)) drawPay(); }};
const restore = () => { const m=$('#gMsg'); if(!m) return; m.focus(); if(savedRange){ const s=getSelection(); s.removeAllRanges(); s.addRange(savedRange); } };
document.addEventListener('mousedown',e=>{ if(e.target.closest('.gtools button')) e.preventDefault(); });
H.acts.gCmd = el => { restore(); document.execCommand(el.dataset.cmd,false,el.dataset.v||null); const m=$('#gMsg'); if(m){ gd.msg=m.innerHTML; saveDraft(); } };
H.changes.gFmt = el => { if(!el.value) return; restore(); document.execCommand(el.dataset.cmd,false,el.value); const m=$('#gMsg'); if(m){ gd.msg=m.innerHTML; saveDraft(); } if(el.tagName==='SELECT') el.value=''; };
H.acts.gdSet = el => { gd[el.dataset.k]=el.dataset.v; saveDraft(); const y=scrollY; H.render(); scrollTo(0,y); };
H.changes.gdText = el => { gd[el.dataset.k]=el.value.trim(); saveDraft(); const s=$('#gStage'); if(s){ s.querySelector('.gtitle').textContent=gd.to?'For '+gd.to:'A Gift For You'; s.querySelector('.gsign').textContent=gd.from?'— '+gd.from:''; } };
document.addEventListener('input',e=>{ if(e.target.id==='gTo'||e.target.id==='gFrom') H.changes.gdText(e.target); });
H.acts.gPreview = () => { const g={...gd,msg:H.cleanHTML(gd.msg),created:Date.now()}; H.overlay(`<h2>Preview</h2>${stage(g,'',false)}<div class="row" style="justify-content:center;margin-top:16px"><button class="btn" id="gOpenBtn" data-act="giftOpen">Open the envelope</button></div><div class="row" id="gAfter" hidden style="justify-content:center;margin-top:12px"><button class="btn ghost" data-act="giftReplay">Replay</button></div>`,'',true); };
H.acts.giftNew = () => { made=null; gd={tier:gd.tier,period:gd.period,design:gd.design,to:'',from:gd.from,msg:''}; saveDraft(); H.render(); };
H.acts.giftCopyMade = () => H.copy(made.url);
H.giftUrl = ref => B.siteUrl()+'#gift-'+ref;
H.acts.giftCopy = el => H.copy(H.giftUrl(el.dataset.ref));

function giftDoc(extra){ return {tier:gd.tier,period:gd.period,design:gd.design,to:gd.to.slice(0,60),from:gd.from.slice(0,60),msg:H.cleanHTML(gd.msg),created:Date.now(),...extra}; }
H.acts.gCreateDev = async el => { if(!B.owner||!B.db){ H.toast('Only the site owner can create free gifts.'); return; } el.disabled=true; const gid=H.rid(10);
 try{ await B.set('gifts/'+gid,giftDoc({gid,by:'developer'})); made={ref:'d'+gid,url:H.giftUrl('d'+gid),to:gd.to}; gd.msg=''; saveDraft(); H.render(); H.confetti(document.body); }catch(e){ H.toast('Couldn’t save the gift. Please try again.'); el.disabled=false; } };
function drawPay(){ const box=$('#gPay'); if(!box) return;
 if(!H.acct.signedIn()){ box.innerHTML=`<p>Sign in or create a free account so your gift purchase and receipt stay with you.</p><button class="btn" style="margin-top:10px" data-act="authOpen" data-mode="up">Create account or sign in</button>`; return; }
 if(!B.db||!B.uid||!B.canWrite){ box.innerHTML=`<p class="notice">Gift links can’t be created from this view of Harbor right now, so you won’t be charged. Please try again later or email <a href="mailto:${H.CONTACT}">${H.CONTACT}</a> (${H.CONTACT}).</p>`; return; }
 const k=H.payKey('gift',gd.tier,gd.period), amt=H.price(gd.tier,gd.period), ctx=H.payContext();
 box.innerHTML=`<dl class="kv"><dt>Gift</dt><dd>Harbor ${H.TIERS[gd.tier].n} — ${H.PERIODS[gd.period]}</dd><dt>Price</dt><dd>${H.money(amt)} one-time</dd></dl>
 <details class="section"><summary><strong>Have a promo code?</strong></summary><form data-submit="promoApply" data-applies="gift" style="margin-top:10px"><div class="row"><input id="prC" name="c" maxlength="40" style="flex:1;min-width:0;text-transform:uppercase" aria-label="Promo code"><button class="btn sm">Apply</button></div><p class="small" id="prMsg"></p></form></details>
 ${ctx==='web'?(()=>{ const url=H.stripeUrl(k,H.giftCtx.promo); return url?`<p style="margin-top:10px">Pay securely on Stripe (cards, Apple Pay, Google Pay, PayPal, Klarna and more).</p><a class="btn" style="margin-top:10px" href="${esc(url)}" target="_blank" rel="noopener" data-act="stripeGo" data-k="${esc(k)}" data-amt="${amt}">Pay ${H.money(amt)} with Stripe</a><div id="paidBox" class="notice section" hidden><p><strong>Finished paying?</strong> Confirm to create your gift link.</p><form data-submit="stripeDone" data-k="${esc(k)}" data-kind="gift"><label for="sRef">Receipt number (optional)</label><input id="sRef" name="ref" maxlength="80"><button class="btn sm" style="margin-top:10px">I’ve completed payment</button></form></div>`:`<p class="notice" style="margin-top:12px">Gift checkout isn’t open yet. Please check back soon${B.owner?' — add a Stripe Payment Link for “'+esc(k)+'” on the Developer page':''}.</p>`; })()
 :`<button class="btn" style="margin-top:12px" data-act="gStore" data-k="${k}">Buy with ${ctx==='play'?'Google Play':'the App Store'} — ${H.money(amt)}</button>`}`; }
H.giftPaid = async ({method,ref}) => { if(!B.db||!B.uid){ H.toast('Harbor’s online service isn’t reachable. Your payment is recorded; try creating the link again shortly.'); return; }
 const gid=H.rid(10), uref='u'+B.hex(B.uid)+'-'+gid; const p=H.recordPayment({kind:'gift',tier:gd.tier,period:gd.period,amount:H.price(gd.tier,gd.period),method,status:method==='Stripe'?'pending':'store',ref,promo:H.giftCtx.promo?H.giftCtx.promo.code:''});
 try{ const cur=(await B.get('usergifts/'+B.uid))||{gifts:{}}; cur.gifts=cur.gifts||{}; cur.gifts[gid]=giftDoc({gid,by:'member',buyer:S.account.id,payment:p.id}); await B.set('usergifts/'+B.uid,cur);
  S.account.gifts=S.account.gifts||{sent:[],received:[]}; S.account.gifts.sent=[{ref:uref,tier:gd.tier,period:gd.period,to:gd.to,at:new Date().toISOString()},...(S.account.gifts.sent||[])]; H.save('account'); H.acct.publish();
  made={ref:uref,url:H.giftUrl(uref),to:gd.to}; gd.msg=''; saveDraft(); if(location.hash!=='#giftmake') location.hash='giftmake'; else H.render(); H.confetti(document.body); }
 catch(e){ H.toast('Couldn’t save the gift link. Please try again — your payment is recorded in your account.'); } };
H.acts.gStore = el => H.storeBuy(el.dataset.k,r=>H.giftPaid(r));

/* ---------- recipient ---------- */
const parseRef = ref => { if(/^d[a-z0-9]+$/.test(ref)) return {dev:true,gid:ref.slice(1)}; const m=String(ref).match(/^u([0-9a-f]+)-([a-z0-9]+)$/); return m?{uid:B.unhex(m[1]),gid:m[2]}:null; };
async function loadGift(ref){ const r=parseRef(ref); if(!r) return null; if(r.dev) return await B.get('gifts/'+r.gid); const d=await B.get('usergifts/'+r.uid); return d&&d.gifts?d.gifts[r.gid]||null:null; }
async function claimedBy(ref){ const all=await B.list('claims'); if(!all) return null; const hits=all.filter(c=>c.gifts&&c.gifts[ref]).sort((a,b)=>a.gifts[ref].at.localeCompare(b.gifts[ref].at)); return hits[0]?hits[0].id:''; }
H.claimedBy = claimedBy; H.loadGift = loadGift;
let gstate={};
H.views.gift = {title:'Your gift', render(ref){ loadFonts(); return `<div id="gView" style="max-width:980px;margin:0 auto"><p class="muted">Opening your gift…</p></div>`; },
 async mount(ref){ const box=$('#gView'); const show=html=>{ if($('#gView')===box) box.innerHTML=html; };
  const wait=Date.now(); while(!B.ready&&Date.now()-wait<11000) await new Promise(r=>setTimeout(r,200));
  if(!B.db){ show(`<div class="card"><h1>You’ve received a gift!</h1><p>Please sign in to open it. If you’re already signed in, refresh the page.</p></div>`); return; }
  const g=await loadGift(ref); if(!g){ show(`<div class="card"><h1>We couldn’t find this gift</h1><p>Check that the whole link was copied. If it still doesn’t work, email <a href="mailto:${H.CONTACT}">${H.CONTACT}</a> (${H.CONTACT}).</p></div>`); return; }
  const by=await claimedBy(ref); gstate={ref,g,by};
  show(`<h1 style="text-align:center">${g.to?esc(g.to)+', you':'You'}’ve received a gift</h1><p class="lead" style="text-align:center">${g.from?'From '+esc(g.from)+'. ':''}Tap the envelope to open it.</p>${stage(g,'',false)}<div class="row" style="justify-content:center;margin-top:18px"><button class="btn" id="gOpenBtn" data-act="giftOpen">Open your gift</button></div><div id="gAfter" hidden><div id="gClaim" class="card section" style="text-align:center"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn ghost sm" data-act="giftReplay">Replay</button></div></div>`);
  drawClaim(); }};
function drawClaim(){ const box=$('#gClaim'); if(!box) return; const {ref,g,by}=gstate; const mine=by&&by===B.uid;
 if(by&&!mine){ box.innerHTML=`<h3>This gift has already been claimed</h3><p>Each gift link works for one account. If you think this is a mistake, contact <a href="mailto:${H.CONTACT}">${H.CONTACT}</a>.</p>`; return; }
 if(mine){ box.innerHTML=`<h3>Your gift is active</h3><p>Harbor ${esc(H.TIERS[g.tier].n)} — ${esc(H.PERIODS[g.period])} is on your account.</p><div class="row" style="justify-content:center;margin-top:10px"><a class="btn" href="#plans">See what’s included</a><a class="btn ghost" href="#start">Start exploring</a></div>`; return; }
 if(!B.canWrite){ box.innerHTML=`<h3>Harbor ${esc(H.TIERS[g.tier].n)} — ${esc(H.PERIODS[g.period])}</h3><p>This gift can’t be claimed from this view of Harbor yet. Your link stays valid — please email <a href="mailto:${H.CONTACT}">${H.CONTACT}</a> (${H.CONTACT}) and we’ll add it to your account.</p>`; return; }
 box.innerHTML=`<h3>Harbor ${esc(H.TIERS[g.tier].n)} — ${esc(H.PERIODS[g.period])}</h3><ul style="text-align:left;max-width:460px;margin:10px auto;list-style:none;padding:0">${(H.FEAT[g.tier]||[]).map(f=>`<li>✓ ${esc(f)}</li>`).join('')}</ul>${H.acct.signedIn()?`<p>Claim it on <strong>${esc(S.account.email)}</strong>.</p><button class="btn" style="margin-top:10px" data-act="giftClaim">Claim my gift</button>`:`<p>Create a free account (or sign in) to claim it. No payment details needed.</p><button class="btn" style="margin-top:10px" data-act="giftClaim">Create account and claim</button>`}`; }
H.acts.giftClaim = () => H.needAccount(async()=>{ const {ref,g}=gstate; if(!B.uid){ H.toast('Please sign in to claim your gift.'); return; }
 const by=await claimedBy(ref); if(by&&by!==B.uid){ gstate.by=by; drawClaim(); return; }
 try{ const cur=(await B.get('claims/'+B.uid))||{gifts:{}}; cur.gifts=cur.gifts||{}; if(!cur.gifts[ref]){ cur.gifts[ref]={at:new Date().toISOString(),tier:g.tier,period:g.period}; await B.set('claims/'+B.uid,cur); }
  H.grantMembership(g.tier,g.period,'Gift'+(g.from?' from '+g.from:''),ref); S.account.gifts=S.account.gifts||{sent:[],received:[]}; if(!(S.account.gifts.received||[]).some(x=>x.ref===ref)) S.account.gifts.received=[{ref,tier:g.tier,period:g.period,from:g.from||'',at:new Date().toISOString()},...(S.account.gifts.received||[])];
  H.recordPayment({kind:'membership',tier:g.tier,period:g.period,amount:0,method:'Gift',status:'free',ref}); H.save('account'); H.acct.publish(); gstate.by=B.uid; drawClaim(); H.confetti(document.body); H.toast('Gift claimed — enjoy Harbor '+H.TIERS[g.tier].n+'!'); }
 catch(e){ H.toast('Couldn’t claim the gift right now. Please try again.'); } },'Create a free account to claim your gift.');
}
