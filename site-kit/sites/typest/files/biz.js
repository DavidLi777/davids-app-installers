/* typest — business: config, tiers, gating, contextual payments, promo codes, donations, accounts, developer page */
{
const {$, $$, esc, S, P, store, saveS, toast, modal, closeModal, snd} = T;
T.views = T.views || {};

/* ---------- backend abstraction (platform db here; Firebase when self-hosted, see backend.js) ---------- */
const be = () => T.backend || {db: T.caps && T.caps.db, uid: T.caps && T.caps.uid, isOwner: async () => { try { return !!(T.caps && T.caps.user && await T.caps.user.isOwner()); } catch (e) { return false; } }, email: async () => '', kind: 'platform'};
T.be = be;
const timed = (p, ms = 10000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);

/* ---------- site configuration ---------- */
const DEFAULT_CFG = {
  appName: 'typest', siteUrl: '', contact: 'davidsapplicationstore@gmail.com', paywall: false, devPage: 'everyone', provisionalDays: 3,
  tiers: {plus: {name: 'Plus', m: 4.99, y: 39.99, l: 99}, pro: {name: 'Pro', m: 9.99, y: 79.99, l: 199}, ultimate: {name: 'Ultimate', m: 14.99, y: 119.99, l: 299}}, currency: 'USD',
  stripe: {portal: ''}, play: {packageName: ''}, apple: {appId: ''}
};
let CFG = JSON.parse(JSON.stringify(DEFAULT_CFG)); Object.assign(CFG, store.get('cfg', {}));
T.cfg = () => CFG;
async function loadCfg() { const b = be(); if (!b.db) return; try { const s = await timed(b.db.collection('config').doc('site').get()); if (s.exists) { CFG = Object.assign(JSON.parse(JSON.stringify(DEFAULT_CFG)), s.data()); store.set('cfg', CFG); } } catch (e) {} }
const siteUrl = () => CFG.siteUrl || (location.href.split('#')[0]);
T.siteUrl = siteUrl;
const money = v => (+v || 0).toLocaleString(undefined, {style: 'currency', currency: CFG.currency || 'USD'});
const DUR = {m: 'Monthly', y: 'Annual', l: 'Lifetime'};

/* ---------- tiers & gating ---------- */
const RANK = {free: 0, plus: 1, pro: 2, ultimate: 3};
const FEATURES = [
  ['Speed tests (all modes), adaptive trainer, daily challenge', 'free'], ['Courses: Novice and Beginner stages', 'free'], ['8 games with infinite levels', 'free'], ['Reference library, key tester, progress stats', 'free'],
  ['All 17 course units up to Expert', 'plus'], ['All 24 games and every keyboard configuration', 'plus'], ['Training programs and Story mode', 'plus'], ['Books & files, challenges, two-player versus', 'plus'], ['Certificates and share cards', 'plus'],
  ['Backup and history downloads', 'pro'],
  ['Double coins in the shop and every future feature', 'ultimate'], ['Priority email support', 'ultimate']];
const FREE_GAMES = ['rain', 'shooter', 'race', 'zombie', 'bubbles', 'tower', 'mole', 'shortcut'];
const NEED = {stage2: 'plus', stage3: 'plus', stage4: 'plus', games: 'plus', programs: 'plus', story: 'plus', books: 'plus', challenges: 'plus', versus: 'plus', certificate: 'plus', ai: 'pro', race: 'pro', classes: 'pro', downloads: 'pro'};
function planTier() { if (window.KIT && KIT.isMember()) return KIT.me.isAdmin ? 'ultimate' : (['free', 'plus', 'pro', 'ultimate'][KIT.me.rank] || 'plus'); const a = acct(); const p = a && a.plan; if (!p || !p.tier) return 'free'; if (p.until !== 'lifetime' && +p.until < Date.now()) return 'free'; return p.tier; }
T.planTier = planTier;
T.can = f => { if (!CFG.paywall || S.devUnlock) return true; const need = NEED[f] || 'free'; return RANK[planTier()] >= RANK[need]; };
T.gate = (f, label) => { if (T.can(f)) return true; upsell(NEED[f], label); return false; };
function upsell(tier, label) { const t = CFG.tiers[tier] || {name: tier};
  const m = modal(`<h3>${esc(label || 'This feature')} is part of ${esc(t.name)}</h3><p>Upgrade to ${esc(t.name)} from ${money(t.m)} a month to unlock it, along with everything else in the plan.</p><div class="row"><button class="btn sun" id="upGo">See plans</button><button class="btn ghost" data-close>Not now</button></div>`);
  $('#upGo', m).onclick = () => { closeModal(); location.hash = '#pricing'; }; }

/* ---------- payment context ---------- */
function context() {
  const ua = navigator.userAgent || '';
  if ((window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.typestIAP) || /TypestiOS/i.test(ua)) return 'apple';
  if (document.referrer.startsWith('android-app://') || /TypestAndroid/i.test(ua) || 'getDigitalGoodsService' in window) return 'play';
  return 'web';
}
T.payContext = context;

/* ---------- accounts ---------- */
let ACCT = store.get('account', null);
const acct = () => ACCT;
T.account = acct;
const acctDoc = () => { const b = be(); return b.db && b.uid ? b.db.collection('accounts').doc(b.uid) : null; };
async function loadAcct() { const d = acctDoc(); if (!d) return; try { const s = await timed(d.get()); if (s.exists && !(s.metadata && s.metadata.fromCache)) { ACCT = JSON.parse(JSON.stringify(s.data())); ACCT.lastSeen = Date.now(); ACCT.signIns = (ACCT.signIns || 0) + (sessionStorage.getItem('typest:seen') ? 0 : 1); sessionStorage.setItem('typest:seen', '1'); store.set('account', ACCT); saveAcct(); } else if (ACCT && ACCT.uid !== be().uid) { ACCT = null; store.set('account', null); } } catch (e) {} renderHeader(); }
let saveTimer = null;
function saveAcct(now) { if (!ACCT) return; ACCT.stats = {best: Math.round(T.best()), tests: P.tests.length, time: Math.round(P.totalTime), lvl: T.lvlOf(P.xp), streak: T.streak()}; store.set('account', ACCT);
  clearTimeout(saveTimer); const go = () => { const d = acctDoc(); if (d) d.set(JSON.parse(JSON.stringify(ACCT))).catch(e => { ACCT._denied = true; }); }; now ? go() : saveTimer = setTimeout(go, 1500); }
T.saveAcct = saveAcct;
const prevSave = T.onSave; T.onSave = () => { prevSave && prevSave(); if (ACCT) saveAcct(); };
function signUpModal(after) {
  const b = be(), plat = b.kind !== 'firebase';
  const m = modal(`<h3>${ACCT ? 'Your account' : 'Create your free account'}</h3><p class="mute small">An account is optional. It keeps your membership, payment and gift records, and syncs your progress across devices.</p>
    ${b.kind === 'firebase' ? `<div class="authbtns">${['google', 'apple', 'microsoft', 'facebook', 'github', 'twitter'].map(p => `<button class="btn ghost" data-prov="${p}">Continue with ${p[0].toUpperCase() + p.slice(1).replace('twitter', 'X')}</button>`).join('')}</div><p class="center small mute">or with email</p>
      <label>Email <input type="email" id="suEmail" autocomplete="email" style="width:100%"></label><label>Password <input type="password" id="suPass" autocomplete="new-password" minlength="8" style="width:100%"></label>
      <div class="row" style="margin-top:8px"><button class="btn" id="suEmailUp">Create account</button><button class="btn ghost" id="suEmailIn">Sign in</button><button class="btn ghost sm" id="suReset">Forgot password?</button></div>` :
      `${b.db && b.uid ? '<p class="small">You are signed in on this platform; we just need a few details.</p>' : '<p class="small">Accounts need a signed-in visit. Your progress is still saved on this device.</p>'}
      <label>Display name <input type="text" id="suName" maxlength="40" style="width:100%" value="${esc(S.name || '')}"></label>
      <label>Email <input type="email" id="suEmail" autocomplete="email" style="width:100%" placeholder="you@example.com"></label>`}
    <label class="row small" style="margin-top:10px"><input type="checkbox" id="suTerms"> I agree to the <a href="#terms" data-close>Terms of Service</a> and <a href="#privacy" data-close>Privacy Policy</a>.</label>
    <label class="row small"><input type="checkbox" id="suNews"> Send me occasional news and offers (optional).</label>
    ${plat ? `<div class="row" style="margin-top:12px"><button class="btn sun" id="suGo">Create account</button><button class="btn ghost" data-close>Not now</button></div>` : ''}
    <p class="small mute">Your name and email are visible to the site operator for account, billing and support purposes. See the Privacy Policy.</p>`);
  const finish = (email, name) => { if (!$('#suTerms', m).checked) return toast('Please accept the Terms and Privacy Policy'); const now = Date.now();
    ACCT = Object.assign(ACCT || {created: now, signIns: 1, payments: [], gifts: [], redeemed: [], plan: {tier: 'free'}}, {uid: be().uid || 'local', lastSeen: now}); ACCT.profile = Object.assign(ACCT.profile || {}, {name: name || (ACCT.profile && ACCT.profile.name) || 'Typist', email: email || '', marketing: $('#suNews', m).checked}); ACCT.consents = {terms: now, privacy: now};
    saveAcct(true); closeModal(); renderHeader(); toast('Account ready'); after && after(); };
  if ($('#suGo', m)) $('#suGo', m).onclick = () => { const e = $('#suEmail', m).value.trim(); if (e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return toast('That email does not look right'); finish(e, $('#suName', m).value.trim()); };
  if (b.kind === 'firebase') { $$('[data-prov]', m).forEach(x => x.onclick = () => b.signIn(x.dataset.prov).then(u => finish(u.email, u.name)).catch(e => toast(e.message || 'Sign-in failed')));
    $('#suEmailUp', m).onclick = () => b.signUpEmail($('#suEmail', m).value, $('#suPass', m).value).then(u => finish(u.email, u.name)).catch(e => toast(e.message || 'Could not create account'));
    $('#suEmailIn', m).onclick = () => b.signInEmail($('#suEmail', m).value, $('#suPass', m).value).then(u => finish(u.email, u.name)).catch(e => toast(e.message || 'Could not sign in'));
    $('#suReset', m).onclick = () => b.resetPassword($('#suEmail', m).value).then(() => toast('Password reset email sent')).catch(e => toast(e.message || 'Could not send reset email')); }
}
T.signUp = signUpModal;

/* ---------- header: Download + Account ---------- */
function renderHeader() {
  let box = $('#hdrActs'); if (!box) { box = document.createElement('div'); box.id = 'hdrActs'; box.className = 'hdr-acts'; $('#me').before(box); }
  const a = ACCT, t = planTier();
  box.innerHTML = `<button class="hbtn" id="hdrDl" aria-label="Download the app"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 19h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Download</span></button>
    <button class="hbtn acct" id="hdrAcct">${a ? `<i class="av">${esc(((a.profile && a.profile.name) || 'T')[0].toUpperCase())}</i><span>${esc((a.profile && a.profile.name) || 'Account')}</span>${t !== 'free' ? `<em>${esc(CFG.tiers[t] ? CFG.tiers[t].name : t)}</em>` : ''}` : '<span>Sign in</span>'}</button>`;
  $('#hdrDl').onclick = () => T.openDownload && T.openDownload();
  $('#hdrAcct').onclick = () => a ? (location.hash = '#account') : signUpModal(() => { location.hash = '#account'; });
}
T.renderHeader = renderHeader;

/* ---------- checkout ---------- */
function stripeLink(key, extra = {}) { const base = (CFG.stripe || {})[key]; if (!base) return null; const u = new URL(base); const b = be();
  if (b.uid) u.searchParams.set('client_reference_id', String(b.uid).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 200));
  if (ACCT && ACCT.profile && ACCT.profile.email) u.searchParams.set('prefilled_email', ACCT.profile.email);
  if (extra.promo) u.searchParams.set('prefilled_promo_code', extra.promo); return u.toString(); }
function recordPayment(p) { if (!ACCT) { ACCT = {created: Date.now(), uid: be().uid || 'local', signIns: 1, payments: [], gifts: [], redeemed: [], plan: {tier: 'free'}, profile: {name: S.name || 'Typist'}}; } ACCT.payments = ACCT.payments || []; ACCT.payments.unshift(Object.assign({id: 'p' + Date.now().toString(36), at: Date.now(), status: 'pending', currency: CFG.currency}, p)); }
function grant(tier, dur, source, provisional) { const now = Date.now(), cur = ACCT.plan && ACCT.plan.until !== 'lifetime' && +ACCT.plan.until > now && ACCT.plan.tier === tier ? +ACCT.plan.until : now;
  ACCT.plan = {tier, dur, source, provisional: !!provisional, since: now, until: dur === 'l' ? 'lifetime' : provisional ? now + (CFG.provisionalDays || 3) * 864e5 : cur + (dur === 'y' ? 365 : 31) * 864e5}; }
T.grantPlan = (tier, dur, source) => { if (!ACCT) return; grant(tier, dur, source, false); saveAcct(true); renderHeader(); };
async function buy(kind, tier, dur, opts = {}) {
  const ctx = context(), key = kind === 'donate' ? 'donate' + (opts.amount === 'custom' ? 'Custom' : opts.amount) : kind === 'gift' ? `gift-${tier}-${dur}` : `${tier}-${dur}`;
  if (ctx === 'web') { const link = stripeLink(key, {promo: opts.promo}); if (!link) return toast('Checkout is not set up yet. The site owner adds Stripe Payment Links in the developer page.');
    store.set('pendingCheckout', {kind, tier, dur, amount: opts.amount, promo: opts.promo || '', draft: opts.draft || null, at: Date.now()}); const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    toast('Stripe checkout opened in a new tab. Come back here when you have paid.'); afterCheckoutPrompt(); return; }
  if (ctx === 'play') return playBuy(key, kind, tier, dur, opts);
  if (ctx === 'apple') return appleBuy(key, kind, tier, dur, opts);
}
T.buy = buy;
function afterCheckoutPrompt() { const m = modal(`<h3>Finishing your purchase</h3><p>Complete the payment in the Stripe tab. If Stripe brings you back here automatically, everything activates on its own. If not, press the button once you have paid.</p><div class="row"><button class="btn sun" id="ckDone">I have paid</button><button class="btn ghost" id="ckCancel">I cancelled</button></div>`);
  $('#ckDone', m).onclick = () => { closeModal(); completeCheckout('manual'); }; $('#ckCancel', m).onclick = () => { store.set('pendingCheckout', null); closeModal(); }; }
function completeCheckout(via) {
  const pc = store.get('pendingCheckout', null); if (!pc || Date.now() - pc.at > 864e5 * 2) return; store.set('pendingCheckout', null);
  const t = CFG.tiers[pc.tier] || {};
  if (pc.kind === 'membership') { recordPayment({kind: 'membership', tier: pc.tier, dur: pc.dur, amount: t[pc.dur], via: 'stripe', promo: pc.promo, ref: via}); grant(pc.tier, pc.dur, 'stripe', true); toast(`${t.name} unlocked. Welcome aboard!`); T.celebrate && T.celebrate(); }
  else if (pc.kind === 'donate') { recordPayment({kind: 'donation', amount: pc.amount === 'custom' ? +store.get('donateCustom', 0) : +pc.amount, via: 'stripe', promo: pc.promo, ref: via}); toast('Thank you so much for your donation!'); T.celebrate && T.celebrate(); }
  else if (pc.kind === 'gift') { recordPayment({kind: 'gift', tier: pc.tier, dur: pc.dur, amount: t[pc.dur], via: 'stripe', promo: pc.promo, ref: via}); T.finishGiftPurchase && T.finishGiftPurchase(pc); }
  saveAcct(true); renderHeader();
}
T.completeCheckout = completeCheckout;
async function playBuy(key, kind, tier, dur, opts) {
  const sku = (CFG.play || {})[key]; if (!sku) return toast('This product is not set up in Google Play yet.');
  try { const svc = await window.getDigitalGoodsService('https://play.google.com/billing'); const req = new PaymentRequest([{supportedMethods: 'https://play.google.com/billing', data: {sku}}], {total: {label: 'Total', amount: {currency: CFG.currency, value: '0'}}});
    const res = await req.show(); const token = res.details && res.details.purchaseToken; await res.complete('success'); if (svc.acknowledge && token) { try { await svc.acknowledge(token, kind === 'membership' ? 'repeatable' : 'onetime'); } catch (e) {} }
    store.set('pendingCheckout', {kind, tier, dur, amount: opts.amount, promo: '', draft: opts.draft || null, at: Date.now()}); completeCheckout('play:' + (token || '').slice(0, 24));
    if (ACCT && ACCT.payments[0]) { ACCT.payments[0].via = 'play'; ACCT.payments[0].status = 'pending'; saveAcct(true); }
  } catch (e) { toast('Purchase cancelled or unavailable'); }
}
function appleBuy(key, kind, tier, dur, opts) {
  const pid = (CFG.apple || {})[key]; if (!pid) return toast('This product is not set up in the App Store yet.');
  window.typestIAPResult = r => { if (!r || !r.ok) return toast('Purchase cancelled'); store.set('pendingCheckout', {kind, tier, dur, amount: opts.amount, promo: '', draft: opts.draft || null, at: Date.now()}); completeCheckout('apple:' + String(r.transactionId || '').slice(0, 24)); if (ACCT && ACCT.payments[0]) { ACCT.payments[0].via = 'apple'; saveAcct(true); } };
  try { window.webkit.messageHandlers.typestIAP.postMessage({action: 'buy', productId: pid}); } catch (e) { toast('In-app purchase is not available in this build.'); }
}
function restore() { const c = context(); if (c === 'apple') { try { window.webkit.messageHandlers.typestIAP.postMessage({action: 'restore'}); toast('Restoring purchases…'); } catch (e) { toast('Restore is not available in this build.'); } }
  else if (c === 'play') { (async () => { try { const svc = await window.getDigitalGoodsService('https://play.google.com/billing'); const list = await svc.listPurchases(); toast(list.length ? `Found ${list.length} purchase(s)` : 'No purchases found'); } catch (e) { toast('Restore is not available here.'); } })(); } }
const manageUrl = () => context() === 'play' ? 'https://play.google.com/store/account/subscriptions' : context() === 'apple' ? 'https://apps.apple.com/account/subscriptions' : (CFG.stripe || {}).portal || '';
function promoRedeemUrl(code) { const c = context(); if (c === 'play') return 'https://play.google.com/redeem?code=' + encodeURIComponent(code); if (c === 'apple' && CFG.apple && CFG.apple.appId) return `https://apps.apple.com/redeem?ctx=offercodes&id=${encodeURIComponent(CFG.apple.appId)}&code=${encodeURIComponent(code)}`; return null; }
const promoBox = id => `<div class="promo"><label for="${id}">Coupon or promo code</label><div class="row"><input type="text" id="${id}" autocomplete="off" autocapitalize="characters" placeholder="Enter code" maxlength="40"><button class="btn ghost sm" type="button" data-promo="${id}">Apply</button></div><p class="small mute" data-promo-note="${id}">${context() === 'web' ? 'Codes are checked securely at checkout.' : context() === 'play' ? 'Google Play codes are redeemed in the Play Store.' : 'App Store offer codes are redeemed in the App Store.'}</p></div>`;
function bindPromo(root) { $$('[data-promo]', root).forEach(b => b.onclick = () => { const id = b.dataset.promo, code = $('#' + id, root).value.trim().toUpperCase(); const note = root.querySelector(`[data-promo-note="${id}"]`); if (!code) return toast('Type a code first');
  const url = promoRedeemUrl(code); if (url) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.click(); note.textContent = 'Opening the store to redeem your code…'; } else note.textContent = `Code ${code} will be applied at checkout.`; }); }
const promoVal = (root, id) => { const i = $('#' + id, root); return i ? i.value.trim().toUpperCase() : ''; };
const ctxBanner = () => { const c = context(); return `<p class="ctxnote small">${c === 'web' ? 'Secure checkout by Stripe: cards, Apple Pay, Google Pay, Link, PayPal, Klarna, Afterpay, Cash App Pay, bank transfers and more, depending on your country.' : c === 'play' ? 'Purchases are handled by Google Play.' : 'Purchases are handled by the App Store.'}</p>`; };

/* ---------- PRICING ---------- */
let billDur = 'y';
T.views.pricing = () => { location.href = '/pricing'; return;
  const B = $('#pricingBody'), cur = planTier(), tiers = ['plus', 'pro', 'ultimate'];
  B.innerHTML = `<div class="head-row"><div><h2>Membership</h2><p class="mute">typest is free to use. A membership unlocks everything else and supports independent development.${CFG.paywall ? '' : ' <b>Right now every feature is free for everyone.</b>'}</p></div>
    <div class="seg" role="group" aria-label="Billing period"><button data-d="m" class="${billDur === 'm' ? 'on' : ''}">Monthly</button><button data-d="y" class="${billDur === 'y' ? 'on' : ''}">Annual · save ~33%</button></div></div>${ctxBanner()}
    <div class="tiers"><div class="tier"><h3>Free</h3><p class="price">${money(0)}</p><p class="small mute">forever</p><ul>${FEATURES.filter(f => f[1] === 'free').map(f => `<li>${esc(f[0])}</li>`).join('')}</ul><button class="btn ghost" disabled>${cur === 'free' ? 'Current plan' : 'Included'}</button></div>
    ${tiers.map(k => { const t = CFG.tiers[k]; return `<div class="tier ${k === 'pro' ? 'best' : ''}">${k === 'pro' ? '<span class="tag">Most popular</span>' : ''}<h3>${esc(t.name)}</h3><p class="price">${money(t[billDur])}</p><p class="small mute">per ${billDur === 'm' ? 'month' : 'year'}</p>
      <ul>${FEATURES.filter(f => RANK[f[1]] <= RANK[k] && f[1] !== 'free').map(f => `<li>${esc(f[0])}</li>`).join('')}</ul><button class="btn ${k === 'pro' ? 'sun' : ''}" data-buy="${k}">${cur === k ? 'Renew' : 'Choose ' + esc(t.name)}</button></div>`; }).join('')}</div>
    <div class="two mt"><div class="card">${promoBox('prPromo')}</div><div class="card"><h3>Already a member?</h3><div class="row">${manageUrl() ? `<a class="btn ghost" href="${esc(manageUrl())}" target="_blank" rel="noopener">Manage subscription</a>` : ''}${context() !== 'web' ? '<button class="btn ghost" id="prRestore">Restore purchases</button>' : ''}<a class="btn ghost" href="#gifts">Gift a membership</a><a class="btn ghost" href="#donate">Donate</a></div><p class="small mute">Prices in ${esc(CFG.currency)}. Taxes may apply. See the <a href="#refunds">refund policy</a>.</p></div></div>`;
  $$('[data-d]', B).forEach(b => b.onclick = () => { billDur = b.dataset.d; T.views.pricing(); });
  $$('[data-buy]', B).forEach(b => b.onclick = () => buy('membership', b.dataset.buy, billDur, {promo: promoVal(B, 'prPromo')}));
  bindPromo(B); if ($('#prRestore')) $('#prRestore').onclick = restore;
};

/* ---------- DONATE ---------- */
T.views.donate = () => { location.href = '/donate'; return;
  const B = $('#donateBody'); let amt = 50;
  B.innerHTML = `<div class="head-row"><div><h2>Support typest</h2><p class="mute">typest is built by one independent developer. Donations keep it growing, ad-free and kind to learners.</p></div></div>${ctxBanner()}
    <div class="card" style="max-width:640px"><div class="amts">${[25, 50, 100].map(v => `<button data-a="${v}" class="${v === 50 ? 'on' : ''}">${money(v).replace(/\.00$/, '')}</button>`).join('')}<button data-a="custom">Custom</button></div>
    <div id="dnCustom" hidden><label>Amount (${esc(CFG.currency)}) <input type="number" id="dnAmt" min="1" step="1" value="10"></label></div>
    <label style="display:block;margin-top:10px">Message (optional) <input type="text" id="dnMsg" maxlength="140" style="width:100%"></label>${promoBox('dnPromo')}
    <button class="btn sun big" id="dnGo" style="margin-top:12px">Donate ${money(50).replace(/\.00$/, '')}</button><p class="small mute">Donations are voluntary, do not purchase goods or services, and are not tax-deductible.</p></div>`;
  const setAmt = v => { amt = v; $$('[data-a]', B).forEach(b => b.classList.toggle('on', b.dataset.a === String(v))); $('#dnCustom').hidden = v !== 'custom'; $('#dnGo').textContent = v === 'custom' ? 'Donate a custom amount' : `Donate ${money(v).replace(/\.00$/, '')}`; };
  $$('[data-a]', B).forEach(b => b.onclick = () => setAmt(b.dataset.a === 'custom' ? 'custom' : +b.dataset.a));
  $('#dnGo').onclick = () => { if (amt === 'custom') { const v = +$('#dnAmt').value; if (!(v >= 1)) return toast('Enter an amount of at least 1'); store.set('donateCustom', v); } store.set('donateMsg', $('#dnMsg').value.slice(0, 140)); buy('donate', null, null, {amount: amt, promo: promoVal(B, 'dnPromo')}); };
  bindPromo(B);
};

/* ---------- ACCOUNT ---------- */
let acctTab = 'profile';
T.views.account = () => { location.href = '/account'; return;
  const B = $('#accountBody');
  if (!ACCT) { B.innerHTML = `<h2>Your account</h2><div class="card"><p>You are using typest without an account. Everything still works and your progress is saved on this device.</p><p>Create a free account to keep membership, payment and gift records, and to sync progress across devices.</p><button class="btn sun" id="acSign">Create account or sign in</button></div>`; $('#acSign').onclick = () => signUpModal(() => T.views.account()); return; }
  const a = ACCT, pr = a.profile || {}, t = planTier(), plan = a.plan || {}, pays = a.payments || [];
  const TABS = [['profile', 'Profile'], ['account', 'Account'], ['membership', 'Membership'], ['billing', 'Billing & payments'], ['gifts', 'Gifts'], ['privacy', 'Privacy & data'], ['security', 'Security']];
  const f = (id, lab, val, type = 'text', extra = '') => `<label class="fld">${lab}<input type="${type}" id="${id}" value="${esc(val || '')}" ${extra}></label>`;
  const body = {
    profile: `<div class="formgrid">${f('pfName', 'Display name', pr.name, 'text', 'maxlength="40"')}${f('pfUser', 'Username', pr.username, 'text', 'maxlength="24"')}${f('pfEmail', 'Email', pr.email, 'email')}${f('pfPhone', 'Phone (optional)', pr.phone, 'tel')}${f('pfCountry', 'Country / region', pr.country)}${f('pfTz', 'Time zone', pr.tz || Intl.DateTimeFormat().resolvedOptions().timeZone)}${f('pfLang', 'Preferred language', pr.lang || navigator.language)}${f('pfBday', 'Birthday (optional)', pr.bday, 'date')}</div>
      <label class="fld">About me<textarea id="pfBio" rows="3" maxlength="280">${esc(pr.bio || '')}</textarea></label><label class="row small"><input type="checkbox" id="pfNews" ${pr.marketing ? 'checked' : ''}> Email me news and offers</label><button class="btn" id="pfSave">Save profile</button>`,
    account: `<table class="hist"><tbody><tr><td>Account ID</td><td><code>${esc(String(a.uid || 'local').slice(0, 40))}</code></td></tr><tr><td>Created</td><td>${new Date(a.created).toLocaleString()}</td></tr><tr><td>Last sign-in</td><td>${new Date(a.lastSeen || a.created).toLocaleString()}</td></tr><tr><td>Sign-ins</td><td>${a.signIns || 1}</td></tr><tr><td>Sign-in method</td><td>${be().kind === 'firebase' ? 'Email or social account' : 'Platform account'}</td></tr><tr><td>Level</td><td>${T.lvlOf(P.xp)} (${P.xp} XP)</td></tr><tr><td>Best speed</td><td>${Math.round(T.best())} wpm</td></tr><tr><td>Practice time</td><td>${T.fmtTime(P.totalTime)}</td></tr><tr><td>Day streak</td><td>${T.streak()}</td></tr><tr><td>Terms accepted</td><td>${a.consents ? new Date(a.consents.terms).toLocaleDateString() : '—'}</td></tr></tbody></table>`,
    membership: `<p>Current plan: <b>${t === 'free' ? 'Free' : esc(CFG.tiers[t].name)}</b>${plan.dur && t !== 'free' ? ` · ${DUR[plan.dur]}` : ''}${plan.until && t !== 'free' ? ` · ${plan.until === 'lifetime' ? 'lifetime access' : 'until ' + new Date(+plan.until).toLocaleDateString()}` : ''}${plan.provisional ? ' · <span class="badge">payment being verified</span>' : ''}${plan.source ? ` · via ${esc(plan.source)}` : ''}</p>
      <div class="row"><a class="btn" href="#pricing">${t === 'free' ? 'See plans' : 'Change plan'}</a>${manageUrl() ? `<a class="btn ghost" href="${esc(manageUrl())}" target="_blank" rel="noopener">Manage or cancel subscription</a>` : ''}${context() !== 'web' ? '<button class="btn ghost" id="acRestore">Restore purchases</button>' : ''}</div>`,
    billing: `<div class="today"><div class="stat"><b>${money(pays.filter(p => p.kind !== 'donation' && p.status !== 'revoked').reduce((s, p) => s + (+p.amount || 0), 0))}</b><span>spent on memberships & gifts</span></div><div class="stat"><b>${money(pays.filter(p => p.kind === 'donation').reduce((s, p) => s + (+p.amount || 0), 0))}</b><span>donated</span></div><div class="stat"><b>${pays.length}</b><span>transactions</span></div></div>
      <div class="scroll" style="margin-top:12px"><table class="hist stack"><thead><tr><th>Date</th><th>Item</th><th>Amount</th><th>Via</th><th>Promo</th><th>Status</th></tr></thead><tbody>${pays.map(p => `<tr><td>${new Date(p.at).toLocaleDateString()}</td><td>${p.kind === 'donation' ? 'Donation' : `${p.kind === 'gift' ? 'Gift: ' : ''}${esc((CFG.tiers[p.tier] || {}).name || p.tier || '')} ${DUR[p.dur] || ''}`}</td><td class="n">${money(p.amount)}</td><td>${esc(p.via || '')}</td><td>${esc(p.promo || '—')}</td><td>${esc(p.status)}</td></tr>`).join('') || '<tr><td colspan="6" class="mute">No payments yet.</td></tr>'}</tbody></table></div>
      <p class="small mute">Receipts and invoices are emailed by ${context() === 'web' ? 'Stripe' : context() === 'play' ? 'Google Play' : 'Apple'}. ${(CFG.stripe || {}).portal && context() === 'web' ? `<a href="${esc(CFG.stripe.portal)}" target="_blank" rel="noopener">Open the billing portal</a> to update cards, download invoices or cancel.` : ''}</p>`,
    gifts: `<div class="row"><a class="btn" href="#gifts">Send a gift membership</a></div><h3 class="mt">Gifts you sent</h3><ul>${(a.gifts || []).map(g => `<li>${esc((CFG.tiers[g.tier] || {}).name || g.tier)} · ${DUR[g.dur]} · ${new Date(g.at).toLocaleDateString()} · <a href="${esc(siteUrl())}#gift-${esc(g.id)}" target="_blank" rel="noopener">gift link</a></li>`).join('') || '<li class="mute">None yet.</li>'}</ul><h3>Gifts you received</h3><ul>${(a.redeemed || []).map(id => `<li>Gift ${esc(id)}</li>`).join('') || '<li class="mute">None yet.</li>'}</ul>`,
    privacy: `<p>You can download everything typest stores about you, or delete your account. Deleting removes your profile, membership and payment records from our records; your payment provider keeps its own records as required by law.</p><div class="row"><button class="btn ghost" id="acExport">Download my data</button><button class="btn coral" id="acDelete">Delete my account</button></div><p class="small mute">Read the <a href="#privacy">Privacy Policy</a> and <a href="#cookies">cookie notice</a>.</p>`,
    security: `<p>${be().kind === 'firebase' ? 'You signed in with email or a social account.' : 'You are signed in through the platform this site runs on.'}</p><div class="row"><button class="btn ghost" id="acOut">Sign out on this device</button>${be().kind === 'firebase' ? '<button class="btn ghost" id="acPw">Send password reset email</button>' : ''}</div><p class="small mute">Signing out keeps your progress on this device but hides your account details until you sign in again.</p>`
  };
  B.innerHTML = `<div class="head-row"><div><h2>${esc(pr.name || 'Your account')}</h2><p class="mute">${esc(pr.email || 'No email added')} · ${t === 'free' ? 'Free plan' : esc(CFG.tiers[t].name) + ' member'}</p></div></div>
    <div class="tabs scroll">${TABS.map(([k, v]) => `<button data-t="${k}" class="${k === acctTab ? 'on' : ''}">${v}</button>`).join('')}</div><div class="card">${body[acctTab]}</div>`;
  $$('[data-t]', B).forEach(b => b.onclick = () => { acctTab = b.dataset.t; T.views.account(); });
  const on = (id, fn) => { const el = $('#' + id, B); if (el) el.onclick = fn; };
  on('pfSave', () => { const email = $('#pfEmail').value.trim(); if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast('That email does not look right');
    a.profile = {name: $('#pfName').value.trim() || 'Typist', username: $('#pfUser').value.trim(), email, phone: $('#pfPhone').value.trim(), country: $('#pfCountry').value.trim(), tz: $('#pfTz').value.trim(), lang: $('#pfLang').value.trim(), bday: $('#pfBday').value, bio: $('#pfBio').value.trim(), marketing: $('#pfNews').checked};
    S.name = a.profile.name; saveS(); saveAcct(true); renderHeader(); toast('Profile saved'); });
  on('acRestore', restore);
  on('acExport', () => { const data = JSON.stringify({account: a, progress: P, settings: S}, null, 2); if (T.caps && T.caps.downloads) T.caps.downloads.save({filename: 'typest-my-data.json', data: new Blob([data], {type: 'application/json'})}).catch(() => {}); else navigator.clipboard?.writeText(data).then(() => toast('Your data was copied to the clipboard')); });
  on('acDelete', () => { const m = modal(`<h3>Delete your account?</h3><p>This removes your profile, membership and payment records. Active subscriptions must be cancelled with your payment provider. This cannot be undone.</p><div class="row"><button class="btn coral" id="dlGo">Delete account</button><button class="btn ghost" data-close>Cancel</button></div>`);
    $('#dlGo', m).onclick = async () => { const d = acctDoc(); if (d) { try { await d.delete(); } catch (e) {} } ACCT = null; store.set('account', null); closeModal(); renderHeader(); toast('Account deleted'); T.views.account(); }; });
  on('acOut', () => { store.set('account', null); ACCT = null; if (be().signOut) be().signOut(); renderHeader(); toast('Signed out on this device'); location.hash = '#home'; });
  on('acPw', () => be().resetPassword && be().resetPassword(pr.email).then(() => toast('Reset email sent')).catch(() => toast('Could not send email')));
};

/* ---------- DEVELOPER ---------- */
let devTab = 'tools';
T.views.developer = async () => { location.href = '/developer'; return;
  const B = $('#developerBody'), owner = await be().isOwner();
  if (CFG.devPage === 'owner' && !owner) { B.innerHTML = '<h2>Developer</h2><div class="card"><p>The developer page is limited to the site owner.</p></div>'; return; }
  const TABS = [['tools', 'Tools'], ['users', 'Users & metrics'], ['gifts', 'Gift links'], ['config', 'Site & payments setup']];
  B.innerHTML = `<div class="head-row"><div><h2>Developer</h2><p class="mute">${owner ? 'Signed in as the site owner.' : 'Tools are open to everyone. User data, gifting and setup are visible only to the site owner.'}</p></div></div>
    <div class="tabs scroll">${TABS.map(([k, v]) => `<button data-t="${k}" class="${k === devTab ? 'on' : ''}">${v}</button>`).join('')}</div><div id="devBody"></div>`;
  $$('[data-t]', B).forEach(b => b.onclick = () => { devTab = b.dataset.t; T.views.developer(); });
  const D = $('#devBody');
  if (devTab === 'tools') {
    D.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><div><b>Everything unlocked &amp; full access</b><p class="small mute" style="margin:4px 0 0">Unlocks every lesson, game, plan feature and shop item on this device.</p></div><label class="switch"><input type="checkbox" id="dvAll" aria-label="Everything unlocked and full access" ${S.devUnlock ? 'checked' : ''}><span></span></label></div></div>
      <div class="two mt"><div class="card"><h3>Quick actions</h3><div class="row"><button class="btn ghost sm" id="dvCoins">+1,000 coins</button><button class="btn ghost sm" id="dvLetters">Unlock all trainer letters</button><button class="btn ghost sm" id="dvSplash">Show welcome screen</button><button class="btn ghost sm" id="dvOnb">Run setup wizard</button><button class="btn ghost sm" id="dvPlan">Test a paid checkout return</button></div></div>
      <div class="card"><h3>Environment</h3><p class="small">Payment context: <b>${context()}</b><br>Backend: <b>${be().kind}</b> · database ${be().db ? 'connected' : 'not available'}<br>Paywall: <b>${CFG.paywall ? 'on' : 'off'}</b> · Site URL: ${esc(siteUrl())}</p></div></div>`;
    $('#dvAll').onchange = e => { S.devUnlock = e.target.checked; saveS(); toast(S.devUnlock ? 'Everything unlocked on this device' : 'Normal access restored'); };
    $('#dvCoins').onclick = () => { P.spent = (P.spent || 0) - 1000; T.saveP(); T.renderMe(); toast('+1,000 coins'); };
    $('#dvLetters').onclick = () => { P.trainer[S.lang] = 99; T.saveP(); toast('All trainer letters unlocked'); };
    $('#dvSplash').onclick = () => T.splash && T.splash(true); $('#dvOnb').onclick = () => T.onboard && T.onboard(true);
    $('#dvPlan').onclick = () => { store.set('pendingCheckout', {kind: 'membership', tier: 'pro', dur: 'm', at: Date.now()}); completeCheckout('test'); };
    return;
  }
  if (!owner) { D.innerHTML = '<div class="card"><p>Only the site owner can see this section. It contains other people\'s personal and payment information.</p></div>'; return; }
  if (devTab === 'config') return renderConfig(D);
  if (devTab === 'gifts') return T.devGifts ? T.devGifts(D) : null;
  D.innerHTML = '<p class="mute">Loading users…</p>';
  const b = be(); let users = [];
  if (b.db) { try { const snap = await timed(b.db.collection('accounts').limit(1000).get()); users = snap.docs.map(d => Object.assign({id: d.id}, d.data())); } catch (e) { D.innerHTML = '<p class="mute">Could not load accounts.</p>'; return; } }
  else if (ACCT) users = [Object.assign({id: 'local'}, ACCT)];
  const now = Date.now(), day = 864e5, sum = (arr, k) => arr.reduce((s, p) => s + (+p.amount || 0), 0);
  const all = users.map(u => { const pays = (u.payments || []).filter(p => p.status !== 'revoked'); const tier = u.plan && u.plan.tier && (u.plan.until === 'lifetime' || +u.plan.until > now) ? u.plan.tier : 'free';
    return Object.assign(u, {tier, paid: sum(pays.filter(p => p.kind !== 'donation')), donated: sum(pays.filter(p => p.kind === 'donation')), pending: pays.filter(p => p.status === 'pending').length}); });
  const kpi = [['Registered users', all.length], ['New in 7 days', all.filter(u => now - u.created < 7 * day).length], ['New in 30 days', all.filter(u => now - u.created < 30 * day).length], ['Active today', all.filter(u => now - (u.lastSeen || 0) < day).length], ['Active in 7 days', all.filter(u => now - (u.lastSeen || 0) < 7 * day).length],
    ['Paying members', all.filter(u => u.tier !== 'free').length], ['Revenue recorded', money(all.reduce((s, u) => s + u.paid, 0))], ['Donations', money(all.reduce((s, u) => s + u.donated, 0))], ['Payments to verify', all.reduce((s, u) => s + u.pending, 0)], ['Gifts sent', all.reduce((s, u) => s + (u.gifts || []).length, 0)]];
  const byTier = ['free', 'plus', 'pro', 'ultimate'].map(k => [k, all.filter(u => u.tier === k).length]);
  D.innerHTML = `<div class="today">${kpi.map(([k, v]) => `<div class="stat"><b>${esc(String(v))}</b><span>${k}</span></div>`).join('')}</div>
    <div class="card mt"><b>Plans</b><div class="bars">${byTier.map(([k, n]) => `<div style="grid-template-columns:90px 1fr 40px"><span>${k === 'free' ? 'Free' : esc(CFG.tiers[k].name)}</span><i style="width:${all.length ? n / all.length * 100 : 0}%"></i><em>${n}</em></div>`).join('')}</div></div>
    <div class="row mt"><input type="search" id="duQ" placeholder="Search name or email" style="flex:1;min-width:200px"><button class="btn ghost" id="duCsv">Download CSV</button></div>
    <div class="scroll" style="margin-top:10px"><table class="hist stack" id="duT"></table></div><p class="small mute">Payments recorded here come from the visitor's browser. Confirm them against your Stripe, Google Play or App Store dashboard (Stripe's client reference ID matches the account ID), then mark them verified.</p>`;
  const draw = () => { const q = $('#duQ').value.toLowerCase(); const rows = all.filter(u => !q || JSON.stringify(u.profile || {}).toLowerCase().includes(q)).sort((x, y) => (y.lastSeen || 0) - (x.lastSeen || 0));
    $('#duT').innerHTML = `<thead><tr><th>Name</th><th>Email</th><th>Signed up</th><th>Last sign-in</th><th>Sign-ins</th><th>Plan</th><th>Paid</th><th>Donated</th><th>Best wpm</th><th></th></tr></thead><tbody>${rows.map(u => `<tr><td>${esc((u.profile || {}).name || '—')}</td><td>${esc((u.profile || {}).email || '—')}</td><td>${new Date(u.created).toLocaleDateString()}</td><td>${new Date(u.lastSeen || u.created).toLocaleString()}</td><td class="n">${u.signIns || 1}</td><td>${u.tier === 'free' ? 'Free' : esc(CFG.tiers[u.tier].name)}${u.plan && u.plan.provisional ? ' *' : ''}</td><td class="n">${money(u.paid)}</td><td class="n">${money(u.donated)}</td><td class="n">${(u.stats || {}).best || 0}</td><td><button class="btn sm ghost" data-u="${esc(u.id)}">Manage</button></td></tr>`).join('') || '<tr><td colspan="10" class="mute">No accounts yet.</td></tr>'}</tbody>`;
    $$('[data-u]', D).forEach(x => x.onclick = () => manageUser(all.find(u => u.id === x.dataset.u))); };
  $('#duQ').oninput = draw; draw();
  $('#duCsv').onclick = () => { const csv = 'id,name,email,signed_up,last_sign_in,sign_ins,plan,until,paid,donated,best_wpm\n' + all.map(u => [u.id, (u.profile || {}).name, (u.profile || {}).email, new Date(u.created).toISOString(), new Date(u.lastSeen || u.created).toISOString(), u.signIns || 1, u.tier, u.plan && u.plan.until === 'lifetime' ? 'lifetime' : u.plan && u.plan.until ? new Date(+u.plan.until).toISOString() : '', u.paid, u.donated, (u.stats || {}).best || 0].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    if (T.caps && T.caps.downloads) T.caps.downloads.save({filename: `typest-users-${T.today()}.csv`, data: new Blob([csv], {type: 'text/csv'})}).catch(() => {}); else navigator.clipboard?.writeText(csv).then(() => toast('CSV copied')); };
};
function manageUser(u) {
  if (!u) return; const b = be(), doc = b.db ? b.db.collection('accounts').doc(u.id) : null;
  const m = modal(`<h3>${esc((u.profile || {}).name || 'User')}</h3><p class="small mute">${esc((u.profile || {}).email || '')} · ID <code>${esc(u.id)}</code></p>
    <div class="scroll"><table class="hist"><tbody>${(u.payments || []).map((p, i) => `<tr><td>${new Date(p.at).toLocaleDateString()}</td><td>${esc(p.kind)} ${esc(p.tier || '')} ${esc(DUR[p.dur] || '')}</td><td class="n">${money(p.amount)}</td><td>${esc(p.via || '')}</td><td>${esc(p.status)}</td><td>${p.status === 'pending' ? `<button class="btn sm" data-v="${i}">Verify</button>` : ''}${p.status !== 'revoked' ? `<button class="btn sm ghost" data-r="${i}">Revoke</button>` : ''}</td></tr>`).join('') || '<tr><td class="mute">No payments.</td></tr>'}</tbody></table></div>
    <h3 class="mt">Grant a plan</h3><div class="row"><select id="muT">${Object.entries(CFG.tiers).map(([k, t]) => `<option value="${k}">${esc(t.name)}</option>`).join('')}</select><select id="muD"><option value="m">Monthly</option><option value="y">Annual</option><option value="l">Lifetime</option></select><button class="btn sm" id="muG">Grant</button></div>
    <h3 class="mt">Reset</h3><p class="small">Erase this account so it returns to its original state: no membership, no sign-up, ready to register again. Their scores on leaderboards are removed too.</p><div class="row"><button class="btn coral" id="muX">Erase and reset account</button><button class="btn ghost" data-close>Close</button></div>`);
  const save = async () => { if (!doc) return toast('No database here'); const copy = JSON.parse(JSON.stringify(u)); ['id', 'tier', 'paid', 'donated', 'pending'].forEach(k => delete copy[k]); try { await doc.set(copy); toast('Saved'); closeModal(); T.views.developer(); } catch (e) { toast('Could not save'); } };
  $$('[data-v]', m).forEach(x => x.onclick = () => { const p = u.payments[+x.dataset.v]; p.status = 'verified'; if (p.kind === 'membership' && u.plan && u.plan.provisional) { u.plan.provisional = false; u.plan.until = u.plan.dur === 'l' ? 'lifetime' : Date.now() + (u.plan.dur === 'y' ? 365 : 31) * 864e5; } save(); });
  $$('[data-r]', m).forEach(x => x.onclick = () => { const p = u.payments[+x.dataset.r]; p.status = 'revoked'; if (p.kind === 'membership') u.plan = {tier: 'free'}; save(); });
  $('#muG', m).onclick = () => { const d = $('#muD', m).value; u.plan = {tier: $('#muT', m).value, dur: d, source: 'developer', since: Date.now(), until: d === 'l' ? 'lifetime' : Date.now() + (d === 'y' ? 365 : 31) * 864e5}; save(); };
  $('#muX', m).onclick = async () => { if (!doc) return; try { await doc.delete(); await b.db.collection('lb').doc(u.id).delete().catch(() => {}); await b.db.collection('redeem').doc(u.id).delete().catch(() => {}); await b.db.collection('clsm').doc(u.id).delete().catch(() => {}); toast('Account erased'); closeModal(); T.views.developer(); } catch (e) { toast('Could not erase this account'); } };
}
function renderConfig(D) {
  const c = CFG, keys = []; ['plus', 'pro', 'ultimate'].forEach(t => ['m', 'y'].forEach(d => keys.push([`${t}-${d}`, `${c.tiers[t].name} ${DUR[d]}`])));
  const giftKeys = []; ['plus', 'pro', 'ultimate'].forEach(t => ['m', 'y'].forEach(d => giftKeys.push([`gift-${t}-${d}`, `Gift: ${c.tiers[t].name} ${DUR[d]}`])));
  const don = [['donate25', 'Donation $25'], ['donate50', 'Donation $50'], ['donate100', 'Donation $100'], ['donateCustom', 'Donation, customer chooses amount']];
  const inp = (path, lab, val, ph = '') => `<label class="fld">${esc(lab)}<input type="text" data-cfg="${path}" value="${esc(val || '')}" placeholder="${esc(ph)}"></label>`;
  D.innerHTML = `<div class="card"><h3>General</h3><div class="formgrid">${inp('siteUrl', 'Public site URL (used in share and gift links)', c.siteUrl, 'https://your-domain.com')}${inp('contact', 'Contact email', c.contact)}${inp('currency', 'Currency', c.currency)}${inp('provisionalDays', 'Provisional access days before verification', c.provisionalDays)}</div>
     <label class="row"><input type="checkbox" id="cfPay" ${c.paywall ? 'checked' : ''}> Paywall on (members-only features need a plan)</label><label class="row"><input type="checkbox" id="cfDev" ${c.devPage === 'owner' ? 'checked' : ''}> Limit the developer page to the owner</label></div>
    <div class="card mt"><h3>Plans &amp; prices</h3><div class="formgrid">${['plus', 'pro', 'ultimate'].map(t => inp(`tiers.${t}.name`, `${t} name`, c.tiers[t].name) + inp(`tiers.${t}.m`, `${c.tiers[t].name} monthly price`, c.tiers[t].m) + inp(`tiers.${t}.y`, `${c.tiers[t].name} annual price`, c.tiers[t].y)).join('')}</div></div>
    <div class="card mt"><h3>Stripe (website)</h3><p class="small mute">In Stripe, create a Payment Link for each item, turn on "Allow promotion codes", and set the after-payment redirect to <code>${esc(siteUrl())}#paid</code>. Paste the links here. Enable payment methods (cards, Apple Pay, Google Pay, Link, PayPal, Klarna, Afterpay, Cash App, bank debits…) in Stripe's dashboard.</p>
     <div class="formgrid">${keys.concat(giftKeys, don).map(([k, l]) => inp(`stripe.${k}`, l, (c.stripe || {})[k], 'https://buy.stripe.com/…')).join('')}${inp('stripe.portal', 'Customer billing portal link', (c.stripe || {}).portal, 'https://billing.stripe.com/p/login/…')}</div></div>
    <div class="card mt"><h3>Google Play (Android app)</h3><div class="formgrid">${inp('play.packageName', 'Package name', (c.play || {}).packageName, 'com.example.typest')}${keys.concat(giftKeys, don).map(([k, l]) => inp(`play.${k}`, `${l} product ID`, (c.play || {})[k])).join('')}</div></div>
    <div class="card mt"><h3>Apple App Store (iPhone / iPad app)</h3><div class="formgrid">${inp('apple.appId', 'App Store app ID (numbers)', (c.apple || {}).appId)}${keys.concat(giftKeys, don).map(([k, l]) => inp(`apple.${k}`, `${l} product ID`, (c.apple || {})[k])).join('')}</div></div>
    <div class="row mt"><button class="btn sun" id="cfSave">Save setup</button><span class="small mute" id="cfMsg"></span></div>`;
  $('#cfSave').onclick = async () => { const n = JSON.parse(JSON.stringify(CFG)); $$('[data-cfg]', D).forEach(i => { const path = i.dataset.cfg.split('.'); let o = n; while (path.length > 1) { const k = path.shift(); o = o[k] = o[k] || {}; } const v = i.value.trim(); o[path[0]] = /^(m|y|l|provisionalDays)$/.test(path[0]) && v !== '' && !isNaN(+v) ? +v : v; });
    for (const [k, v] of Object.entries(n.stripe || {})) if (v && !/^https:\/\//.test(v)) return toast(`The Stripe link for ${k} must start with https://`);
    n.paywall = $('#cfPay').checked; n.devPage = $('#cfDev').checked ? 'owner' : 'everyone'; CFG = n; store.set('cfg', n);
    const b = be(); if (b.db) { try { await b.db.collection('config').doc('site').set(n); $('#cfMsg').textContent = 'Saved for everyone.'; } catch (e) { $('#cfMsg').textContent = 'Saved on this device only (no permission to save for everyone).'; } } else $('#cfMsg').textContent = 'Saved on this device.'; };
}

/* ---------- return from checkout (#paid…) and gating hooks ---------- */
function checkHash() { const h = location.hash; if (h.startsWith('#paid')) { completeCheckout('redirect'); history.replaceState(null, '', location.href.split('#')[0] + '#account'); T.route && T.route(); } }
window.addEventListener('hashchange', checkHash);
const wrapView = (name, feat, label) => { const v = T.views[name]; if (!v) return; T.views[name] = (...a) => T.gate(feat, label) ? v(...a) : (location.hash = '#pricing'); };
T.onCaps && T.onCaps(async () => { await loadCfg(); await loadAcct(); renderHeader(); });
setTimeout(() => { [['programs', 'programs', 'Training programs'], ['story', 'story', 'Story mode'], ['books', 'books', 'Books & files'], ['race', 'race', 'Online races'], ['classes', 'classes', 'Classes']].forEach(([v, f, l]) => wrapView(v, f, l));
  const og = T.openGame; if (og) T.openGame = (id, pre) => { if (!FREE_GAMES.includes(id) && !T.gate('games', 'This game')) return; og(id, pre); };
  const ch = T.challenges; if (ch) T.challenges = () => T.gate('challenges', 'Challenges') && ch();
  const vs = T.versus; if (vs) T.versus = () => T.gate('versus', 'Two-player versus') && vs();
  const sl = T.startLesson; if (sl) T.startLesson = (si, ui, li) => (si < 2 || T.gate('stage' + si, 'Advanced course stages')) && sl(si, ui, li);
  const cert = T.certificate; if (cert) T.certificate = (...a) => T.gate('certificate', 'Certificates') && cert(...a);
}, 0);
T.onBackendReady = async () => { await loadCfg(); await loadAcct(); renderHeader(); };
if (T.backend) loadCfg();
renderHeader(); checkHash();
}
