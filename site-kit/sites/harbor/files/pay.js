/* Harbor payments: shows exactly one payment method for where Harbor is running.
   Website → Stripe (hosted Checkout through Payment Links). Android app → Google Play Billing. iPhone/iPad app → Apple In-App Purchase.
   Prices, links and product IDs are set by the developer in the Developer page (stored in site/config). No secret keys live in the page. */
{
const {S,$,esc,B} = H;
const ls=H.ls;
H.PRICES_DEF = {plus:{monthly:7.99,annual:59.99,lifetime:149},premium:{monthly:14.99,annual:119.99,lifetime:249}};
H.price = (tier,period) => +B.cfg(`prices.${tier}.${period}`,H.PRICES_DEF[tier][period]);
H.DONATIONS = [25,50,100];

/* ---------- where are we running? ---------- */
H.payContext = () => { const o=ls.get('harbor-paycontext'); if(o&&B.owner) return o;
 try{ if(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.harborStore) return 'apple'; }catch(e){}
 if(/HarborApp-iOS/.test(navigator.userAgent)) return 'apple';
 if('getDigitalGoodsService' in window || /^android-app:\/\//.test(document.referrer) || /HarborApp-Android/.test(navigator.userAgent) || ls.get('harbor-twa')==='1'){ ls.set('harbor-twa','1'); return 'play'; }
 return 'web'; };
H.CTX = {web:'Website (Stripe)',play:'Google Play app',apple:'Apple App Store app'};

/* ---------- product keys ---------- */
const key = (kind,tier,period) => kind==='donation'?'donate_'+tier:(kind==='gift'?'gift_':'')+tier+'_'+period;
const label = (kind,tier,period,amt) => kind==='donation'?`Donation to Harbor (${H.money(amt)})`:`${kind==='gift'?'Gift: ':''}Harbor ${H.TIERS[tier].n} — ${H.PERIODS[period]}`;
H.payKey = key;

/* ---------- promo codes (stored only as hashes; the developer creates them) ---------- */
H.findPromo = async (code,applies) => { const c=String(code||'').trim().toUpperCase(); if(!c) return null; const h=await H.sha('harbor:'+c);
 const p=(B.cfg('promos',[])||[]).find(x=>x.h===h); if(!p) return {code:c,unknown:true};
 if(p.exp&&new Date(p.exp+'T23:59:59')<new Date()) return {code:c,expired:true};
 if(p.applies&&p.applies.length&&!p.applies.includes(applies)) return {code:c,wrong:true};
 if(p.once&&(S.account.promos||[]).some(x=>x.h===h)) return {code:c,used:true};
 return {...p,code:c}; };
const promoText = p => !p?'':p.expired?'This code has expired.':p.wrong?'This code can’t be used here.':p.used?'You’ve already used this code.':p.unknown?'We’ll pass this code to checkout. If it’s valid there, the discount will apply.':p.kind==='percent'?`${p.value}% off will apply at checkout.`:p.kind==='amount'?`${H.money(p.value)} off will apply at checkout.`:p.kind==='free'?`This code unlocks Harbor ${H.TIERS[p.tier].n} (${H.PERIODS[p.period]}) — no payment needed.`:'Code accepted.';
const promoBox = (ctx,applies) => `<details class="card section" ${ctx.promo?'open':''}><summary><strong>Have a promo code?</strong></summary><form data-submit="promoApply" data-applies="${applies}" style="margin-top:10px"><label for="prC">Promo or coupon code</label><div class="row"><input id="prC" name="c" autocomplete="off" maxlength="40" style="flex:1;min-width:0;text-transform:uppercase" value="${esc(ctx.promo?ctx.promo.code:'')}"><button class="btn sm">Apply</button></div><p class="small" id="prMsg" style="margin-top:6px">${esc(promoText(ctx.promo))}</p>${H.payContext()==='play'?'<p class="small muted">Google Play promo codes can also be redeemed in the Play Store app.</p>':H.payContext()==='apple'?'<p class="small muted">Apple offer codes are redeemed through your Apple account.</p>':''}</form></details>`;
H.acts.promoApply = async f => { const p=await H.findPromo(f.elements.c.value,f.dataset.applies); const ctx=f.dataset.applies==='donation'?dctx:f.dataset.applies==='gift'?(H.giftCtx||{}):pctx; ctx.promo=p;
 if(p&&p.kind==='free'&&!p.unknown&&!p.expired&&!p.wrong&&!p.used){ H.redeemPromo(p.code,f.dataset.applies); return; }
 if(H.payContext()==='play'&&p&&p.unknown){ location.href='https://play.google.com/redeem?code='+encodeURIComponent(p.code); return; }
 if(H.payContext()==='apple'&&p&&p.unknown){ storeCall({action:'redeemOfferCode',code:p.code}); return; }
 const m=$('#prMsg'); if(m) m.textContent=promoText(p); };
H.redeemPromo = async (code,applies='membership') => { const p=await H.findPromo(code,applies);
 if(!p||p.unknown){ H.toast('That code isn’t recognized here. If it’s a Stripe code, enter it at checkout.'); return; }
 if(p.expired||p.wrong||p.used){ H.toast(promoText(p)); return; }
 if(p.kind!=='free'){ H.toast(promoText(p)+' Choose a plan to continue.'); pctx.promo=p; location.hash='plans'; return; }
 H.needAccount(()=>{ S.account.promos=[...(S.account.promos||[]),{h:p.h,hint:p.code.slice(0,2)+'•••',at:new Date().toISOString()}];
  record({kind:'membership',tier:p.tier,period:p.period,amount:0,method:'Promo code',status:'free',promo:p.code});
  H.grantMembership(p.tier,p.period,'Promo code'); H.toast(`Harbor ${H.TIERS[p.tier].n} unlocked!`); location.hash='account'; },'Create a free account to redeem your code.'); };

/* ---------- payment records ---------- */
function record({kind,tier,period,amount,method,status,ref,promo,extra}){ const p={id:'H'+H.rid(9).toUpperCase(),kind,tier,period,amount:+amount||0,method,status,ref:ref||'',promo:promo||'',at:new Date().toISOString(),label:label(kind,tier,period,amount),context:H.payContext(),...(extra||{})};
 S.account.payments=[p,...(S.account.payments||[])]; H.save('account'); H.acct.publish(); return p; }
H.recordPayment = record;

/* ---------- Stripe (website) ---------- */
H.STRIPE_METHODS = ['Credit and debit cards','Apple Pay','Google Pay','Link','PayPal','Klarna','Afterpay / Clearpay','Affirm','Cash App Pay','Amazon Pay','ACH bank transfer','SEPA Direct Debit','iDEAL','Bancontact','Alipay','WeChat Pay'];
H.stripeUrl = (k,promo) => { const base=B.cfg('stripe.links.'+k,''); if(!/^https:\/\//.test(base)) return ''; const u=new URL(base); const a=S.account;
 if(a.email) u.searchParams.set('prefilled_email',a.email); if(a.id) u.searchParams.set('client_reference_id',('harbor_'+a.id).replace(/[^A-Za-z0-9_-]/g,'').slice(0,200));
 if(promo&&!promo.expired&&!promo.wrong) u.searchParams.set('prefilled_promo_code',promo.code); u.searchParams.set('locale','en'); return u.toString(); };
const stripePanel = (k,amount,kind,applies,ctx) => { const url=H.stripeUrl(k,ctx.promo);
 return `<div class="card section"><h3>Pay securely with Stripe</h3><p>You’ll finish on Stripe’s secure checkout page in a new tab. Harbor never sees your card details.</p><div class="pmlist" style="margin:10px 0">${H.STRIPE_METHODS.map(m=>`<span>${m}</span>`).join('')}</div><p class="small muted">Available options depend on your country and device. You can also enter promo codes on the checkout page.</p>
 ${url?`<div class="row" style="margin-top:12px"><a class="btn" href="${esc(url)}" target="_blank" rel="noopener" data-act="stripeGo" data-k="${esc(k)}" data-amt="${amount}">Continue to checkout — ${H.money(amount)}</a></div>
 <div id="paidBox" class="notice section" ${ctx.started===k?'':'hidden'}><p><strong>Finished paying?</strong> Confirm below to activate it now. We’ll match it to your Stripe receipt.</p><form data-submit="stripeDone" data-k="${esc(k)}" data-kind="${kind}"><label for="sRef">Receipt number or the email used at checkout (optional)</label><input id="sRef" name="ref" maxlength="80" autocomplete="off"><button class="btn sm" style="margin-top:10px">I’ve completed payment</button></form></div>`
 :`<p class="notice" style="margin-top:12px">Online checkout isn’t open yet. Please check back soon${B.owner?' — add your Stripe Payment Link for “'+esc(k)+'” on the Developer page':''}.</p>`}</div>`; };
H.acts.stripeGo = el => { const k=el.dataset.k; const c=k.startsWith('donate')?dctx:k.startsWith('gift')?(H.giftCtx||{}):pctx; c.started=k;
 const kind=k.startsWith('donate')?'donation':k.startsWith('gift')?'gift':'membership'; ls.set('harbor-pending',JSON.stringify({k,kind,amount:kind==='donation'?dctx.amount:+el.dataset.amt||0,promo:c.promo?c.promo.code:'',at:Date.now()}));
 const b=$('#paidBox'); if(b) b.hidden=false; return true; };
const pending = () => { try{ return JSON.parse(ls.get('harbor-pending')||'null'); }catch(e){ return null; } };
// let the anchor open normally
document.addEventListener('click',e=>{ const a=e.target.closest('a[data-act="stripeGo"]'); if(a){ e.stopImmediatePropagation(); H.acts.stripeGo(a); } },true);
H.acts.stripeDone = f => { const k=f.dataset.k, kind=f.dataset.kind, ref=f.elements.ref.value.trim(); const pd=pending()||{}; ls.del('harbor-pending');
 if(!H.acct.signedIn()){ H.needAccount(()=>{ ls.set('harbor-pending',JSON.stringify(pd)); H.render(); },'Sign in to the account you paid with.'); return; }
 if(kind==='membership'){ const [tier,period]=k.split('_'); const promo=pd.promo||(pctx.promo?pctx.promo.code:''); const p=record({kind,tier,period,amount:H.price(tier,period),method:'Stripe',status:'pending',ref,promo}); H.grantMembership(tier,period,'Website (Stripe)',p.id); pctx.started=''; H.toast('Thank you! Harbor '+H.TIERS[tier].n+' is active.'); location.hash='account'; return; }
 if(kind==='donation'){ const amt=pd.amount||dctx.amount; record({kind,tier:k.replace('donate_',''),period:'',amount:amt,method:'Stripe',status:'pending',ref,promo:pd.promo||''}); dctx.started=''; thanks(amt); return; }
 if(kind==='gift'&&H.giftPaid){ H.giftPaid({method:'Stripe',ref}); } };

/* ---------- Google Play Billing (Android app built as a Trusted Web Activity) ---------- */
let dgs=null; const PLAY='https://play.google.com/billing';
async function playSvc(){ if(dgs) return dgs; if(!('getDigitalGoodsService' in window)) return null; try{ dgs=await window.getDigitalGoodsService(PLAY); }catch(e){ dgs=null; } return dgs; }
const sku = k => B.cfg('play.'+k, k);
async function playBuy(k,onOk){ const svc=await playSvc(); if(!svc||!window.PaymentRequest){ H.toast('Purchases are available in the Harbor app from Google Play.'); return; }
 try{ const pr=new PaymentRequest([{supportedMethods:PLAY,data:{sku:sku(k)}}]); const r=await pr.show(); const token=r.details&&r.details.purchaseToken; await r.complete('success');
  if(k.startsWith('donate')){ try{ await svc.consume(token); }catch(e){} } onOk({method:'Google Play',ref:token?token.slice(0,24)+'…':''}); }
 catch(e){ if(e&&e.name!=='AbortError') H.toast('The purchase didn’t go through. You haven’t been charged.'); } }
H.acts.playRestore = async () => { const svc=await playSvc(); if(!svc){ H.toast('Open Harbor from the Google Play app to restore purchases.'); return; }
 try{ const list=await svc.listPurchases(); let n=0; list.forEach(p=>{ const k=Object.keys(B.cfg('play',{})).find(x=>B.cfg('play.'+x)===p.itemId)||p.itemId; const m=k.match(/^(plus|premium)_(monthly|annual|lifetime)$/); if(m){ H.grantMembership(m[1],m[2],'Google Play'); n++; } }); H.toast(n?'Purchases restored.':'No active purchases found.'); }catch(e){ H.toast('Couldn’t reach Google Play. Try again.'); } };

/* ---------- Apple In-App Purchase (iPhone/iPad app; native StoreKit bridge) ---------- */
const pendingApple={};
function storeCall(msg){ try{ window.webkit.messageHandlers.harborStore.postMessage(msg); return true; }catch(e){ H.toast('Purchases are available in the Harbor app from the App Store.'); return false; } }
window.HarborStore = { onResult(r){ const cb=pendingApple[r&&r.productId]; if(!r||!r.ok){ if(r&&r.error!=='cancelled') H.toast('The purchase didn’t go through. You haven’t been charged.'); return; } if(cb){ delete pendingApple[r.productId]; cb({method:'App Store',ref:r.transactionId||''}); } },
 onRestore(list){ let n=0; (list||[]).forEach(id=>{ const k=Object.keys(B.cfg('apple.products',{})).find(x=>B.cfg('apple.products.'+x)===id)||id; const m=String(k).match(/^(plus|premium)_(monthly|annual|lifetime)$/); if(m){ H.grantMembership(m[1],m[2],'App Store'); n++; } }); H.toast(n?'Purchases restored.':'No active purchases found.'); H.render(); } };
const appleId = k => B.cfg('apple.products.'+k, 'com.harbor.'+k);
function appleBuy(k,onOk){ const id=appleId(k); pendingApple[id]=onOk; storeCall({action:'purchase',productId:id,accountToken:S.account.id||''}); }
H.acts.appleRestore = () => storeCall({action:'restore'});
H.storeBuy = (k,onOk) => H.payContext()==='play'?playBuy(k,onOk):appleBuy(k,onOk);

/* ---------- plans page ---------- */
const pctx = H.pctx = {period:'annual',promo:null,started:''};
const FEAT = {
 free:['Crisis support, SOS calm mode and helplines','Safety plan, coping cards and hope box','Encyclopedia of 121 conditions, guides and self-checks','Mood, sleep and symptom tracking with insights','AI companion','4 coaching programs, tools, sounds and community'],
 plus:['Everything in Free','All 20 coaching programs','Structured counseling sessions with notes','Courses with certificates','Printable worksheets and the full CBT-I sleep program','Downloadable personal toolkit'],
 premium:['Everything in Plus','Counselor and coach portal','Clinician-ready progress reports','Supports Harbor’s free crisis features for everyone']};
H.FEAT=FEAT;
H.views.plans = {title:'Plans & membership', render(){ const ctx=H.payContext(), cur=H.ent(); const per=pctx.period;
 const card = t => { const price=t==='free'?0:H.price(t,per); const mo=t!=='free'&&per==='annual'?H.price(t,'annual')/12:0; const isCur=cur.tier===t;
  return `<div class="card plan ${t==='plus'?'hl':''}"><span class="kind">${t==='plus'?'Most popular':t==='premium'?'Everything':'Start here'}</span><h2 style="margin:0">Harbor ${H.TIERS[t].n}</h2><div class="price">${t==='free'?'$0':H.money(price)}<small>${t==='free'?' forever':per==='annual'?' / year':' / month'}</small></div>${mo?`<p class="small muted" style="margin:0">That’s ${H.money(mo)} a month — save ${Math.round((1-H.price(t,'annual')/(H.price(t,'monthly')*12))*100)}%</p>`:'<p class="small muted" style="margin:0">&nbsp;</p>'}<ul>${FEAT[t].map(f=>`<li>${esc(f)}</li>`).join('')}</ul>${t==='free'?`<button class="btn ghost" disabled>${isCur?'Your plan':'Included'}</button>`:isCur&&cur.period===per?'<button class="btn ghost" disabled>Your plan</button>':`<button class="btn" data-act="planPick" data-t="${t}">${cur.tier!=='free'&&H.TIERS[t].r>H.TIERS[cur.tier].r?'Upgrade':'Choose'} ${H.TIERS[t].n}</button>`}</div>`; };
 return `<h1>Plans &amp; membership</h1><p class="lead">Harbor is free to use, and always free in a crisis. Membership unlocks more programs and tools and keeps Harbor running.</p>
 <div class="row" style="justify-content:space-between"><div class="seg" role="group" aria-label="Billing period"><button data-act="perPick" data-p="monthly" aria-pressed="${per==='monthly'}">Monthly</button><button data-act="perPick" data-p="annual" aria-pressed="${per==='annual'}">Annual — save more</button></div><span class="small muted">Paying through: <strong>${esc(H.CTX[ctx])}</strong></span></div>
 <div class="plans section" style="margin-top:16px">${['free','plus','premium'].map(card).join('')}</div>
 <div id="checkout"></div>
 <div class="grid two section"><div class="card"><h3>Give Harbor to someone</h3><p>Send a beautiful gift card with a membership inside.</p><a class="btn ghost sm" style="margin-top:10px" href="#giftmake">Send a gift</a></div><div class="card"><h3>Support Harbor</h3><p>Donations help keep crisis features free for everyone.</p><a class="btn ghost sm" style="margin-top:10px" href="#donate">Donate</a></div></div>
 ${ctx!=='web'?`<div class="row section"><button class="btn ghost sm" data-act="${ctx==='play'?'playRestore':'appleRestore'}">Restore purchases</button></div>`:''}
 <details class="card section"><summary><strong>Billing questions</strong></summary><ul class="clean" style="margin-top:10px"><li><strong>Can I cancel any time?</strong> Yes. You keep access until the end of the period you paid for.</li><li><strong>Do memberships renew?</strong> Monthly and annual memberships renew automatically until you cancel. You’ll get a receipt each time.</li><li><strong>Refunds?</strong> See our <a href="#legal-refunds">Refund and Cancellation Policy</a>. App store purchases are refunded through Apple or Google.</li><li><strong>Is my payment information safe?</strong> Harbor never sees or stores card numbers. ${ctx==='web'?'Stripe':'Your app store'} handles all payment details.</li></ul></details>`; },
 mount(){ if(pctx.tier) drawCheckout(); }};
H.acts.perPick = el => { pctx.period=el.dataset.p; H.render(); };
H.acts.planPick = el => { pctx.tier=el.dataset.t; H.needAccount(()=>{ if(location.hash!=='#plans') location.hash='plans'; else drawCheckout(); setTimeout(()=>{ const c=$('#checkout'); c&&c.scrollIntoView({behavior:'smooth'}); },120); },'Create a free account so your membership and receipts stay with you.'); };
function drawCheckout(){ const box=$('#checkout'); if(!box||!pctx.tier) return; if(!H.acct.signedIn()){ box.innerHTML=''; return; } const t=pctx.tier, per=pctx.period, k=key('membership',t,per), amt=H.price(t,per), ctx=H.payContext();
 box.innerHTML=`<h2 class="section" id="coH">Checkout</h2><div class="card"><dl class="kv"><dt>Plan</dt><dd>Harbor ${H.TIERS[t].n} — ${H.PERIODS[per]}</dd><dt>Price</dt><dd>${H.money(amt)} ${per==='annual'?'per year':'per month'}, renews until canceled</dd><dt>Account</dt><dd>${esc(S.account.email)}</dd></dl></div>${promoBox(pctx,'membership')}
 ${ctx==='web'?stripePanel(k,amt,'membership','membership',pctx):`<div class="card section"><h3>Pay with ${ctx==='play'?'Google Play':'the App Store'}</h3><p>Your ${ctx==='play'?'Google Play':'Apple'} account will be charged. Manage or cancel any time in your ${ctx==='play'?'Play Store':'Apple account'} subscriptions.</p><button class="btn" style="margin-top:12px" data-act="storeMember" data-k="${k}">Subscribe — ${H.money(amt)}</button></div>`}
 <p class="small muted section">By continuing you agree to the <a href="#legal-terms">Terms of Service</a> and <a href="#legal-refunds">Refund Policy</a>.</p>`; }
H.drawCheckout = drawCheckout;
H.acts.storeMember = el => { const k=el.dataset.k, [tier,period]=k.split('_'); H.storeBuy(k,r=>{ const p=record({kind:'membership',tier,period,amount:H.price(tier,period),method:r.method,status:'store',ref:r.ref}); H.grantMembership(tier,period,r.method,p.id); H.toast('Welcome to Harbor '+H.TIERS[tier].n+'!'); location.hash='account'; }); };

/* ---------- donations ---------- */
const dctx = {amount:50,key:'50',promo:null,started:''};
H.views.donate = {title:'Donate', render(){ const ctx=H.payContext(); const custom=dctx.key==='custom';
 return `<h1>Support Harbor</h1><p class="lead">Your donation keeps crisis support, the encyclopedia and core tools free for everyone, everywhere.</p>
 <div class="card"><h3>Choose an amount</h3><div class="amts" role="group" aria-label="Donation amount">${H.DONATIONS.map(a=>`<button data-act="donPick" data-k="${a}" aria-pressed="${dctx.key===String(a)}">$${a}</button>`).join('')}${ctx==='web'?`<button data-act="donPick" data-k="custom" aria-pressed="${custom}" style="font-size:18px">Custom</button>`:''}</div>
 ${custom?`<label for="donAmt" style="margin-top:12px">Your amount (USD)</label><input id="donAmt" type="number" min="1" max="100000" step="1" inputmode="decimal" value="${esc(dctx.amount)}" data-change="donAmt" style="max-width:220px">`:''}
 ${ctx!=='web'?'<p class="small muted" style="margin-top:10px">Custom amounts are available on the Harbor website.</p>':''}<p style="margin-top:12px">You’re giving <strong>${H.money(dctx.amount)}</strong>.</p></div>
 ${promoBox(dctx,'donation')}
 ${ctx==='web'?stripePanel(custom?'donate_custom':'donate_'+dctx.key,dctx.amount,'donation','donation',dctx):`<div class="card section"><h3>Give with ${ctx==='play'?'Google Play':'the App Store'}</h3><button class="btn" data-act="donStore">Donate ${H.money(dctx.amount)}</button></div>`}
 <p class="small muted section">${H.acct.signedIn()?'Your donation receipt will appear in your account.':'Signed-in donors get receipts in their account. <button class="btn ghost sm" data-act="authOpen" data-mode="in">Sign in</button>'} Harbor is not a registered charity, so donations are not tax-deductible.</p>`; }};
H.acts.donPick = el => { dctx.key=el.dataset.k; if(dctx.key!=='custom') dctx.amount=+dctx.key; dctx.started=''; H.render(); };
H.changes.donAmt = el => { dctx.amount=Math.max(1,Math.min(100000,Math.round(+el.value||1))); H.render(); };
H.acts.donStore = () => H.storeBuy('donate_'+dctx.key,r=>{ record({kind:'donation',tier:dctx.key,period:'',amount:dctx.amount,method:r.method,status:'store',ref:r.ref}); thanks(dctx.amount); });
function thanks(amt){ H.overlay(`<h2>Thank you!</h2><p class="lead">Your ${H.money(amt)} donation helps keep Harbor free for people who need it most.</p>${H.acct.signedIn()?'<p>A receipt is saved in your account under Billing &amp; payments.</p>':''}<div class="row" style="margin-top:14px"><button class="btn" data-act="ovClose">Close</button></div>`); H.confetti&&H.confetti(document.body); }

/* ---------- return from Stripe (set success URLs to the site address + #paid-membership, #paid-donation or #paid-gift) ---------- */
H.views.paid = {title:'Payment received', render(){ const pd=pending();
 if(!pd) return `<h1>Thank you!</h1><p class="lead">If you just paid, your receipt is on its way from Stripe.</p><div class="row"><a class="btn" href="#account">Go to my account</a></div>`;
 return `<h1>Payment received — thank you!</h1><p class="lead">Confirm to activate your ${pd.kind==='donation'?'donation receipt':pd.kind==='gift'?'gift link':'membership'} on this account.</p><form class="card" data-submit="stripeDone" data-k="${esc(pd.k)}" data-kind="${esc(pd.kind)}"><label for="sRef">Receipt number or the email used at checkout (optional)</label><input id="sRef" name="ref" maxlength="80"><button class="btn" style="margin-top:12px">Confirm and continue</button></form>`; }};
}
