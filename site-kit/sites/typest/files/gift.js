/* typest — gifting: luxury gift cards, envelope animation, rich-text letters, gift links & redemption */
{
const {$, $$, esc, S, store, toast, modal, closeModal, snd} = T;
T.views = T.views || {};
const be = () => T.be(), CFG = () => T.cfg(), DUR = {m: 'Monthly membership', y: 'Annual membership', l: 'Lifetime ownership'};

/* ---------- fonts ---------- */
const FONTS = ['Playfair Display', 'Great Vibes', 'Dancing Script', 'Parisienne', 'Allura', 'Pinyon Script', 'Alex Brush', 'Sacramento', 'Tangerine', 'Italianno', 'Cormorant Garamond', 'EB Garamond', 'Libre Baskerville', 'Lora', 'Merriweather', 'Cinzel', 'Cinzel Decorative', 'Marcellus', 'Bodoni Moda', 'Abril Fatface', 'Italiana', 'Josefin Sans', 'Montserrat', 'Raleway', 'Poppins', 'Nunito', 'Quicksand', 'Lato', 'Open Sans', 'Pacifico', 'Satisfy', 'Kaushan Script', 'Caveat', 'Indie Flower', 'Amatic SC', 'Lobster'];
let fontsLoaded = false;
function loadFonts() { if (fontsLoaded) return; fontsLoaded = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + FONTS.map(f => 'family=' + encodeURIComponent(f).replace(/%20/g, '+')).join('&') + '&display=swap'; document.head.appendChild(l); }

/* ---------- 10 premium designs ---------- */
const svg = s => `url('data:image/svg+xml,${encodeURIComponent(s)}')`;
const DESIGNS = [
 {id: 'midnight', name: 'Midnight Gold', bg: 'radial-gradient(120% 90% at 20% 10%,#2a2750 0%,#12112a 55%,#07061a 100%)', ink: '#f6e7bf', acc: '#d4af37', env: '#1b1938', liner: 'linear-gradient(135deg,#d4af37,#f7e7a1,#b8902a)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><path d="M20 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#d4af37" opacity=".18"/></svg>')},
 {id: 'rose', name: 'Rose Marble', bg: 'linear-gradient(135deg,#fbe9ea 0%,#f3d3d6 50%,#fbeeee 100%)', ink: '#4a2730', acc: '#b9787f', env: '#e9c4c8', liner: 'linear-gradient(135deg,#c98b8b,#f6dede)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><path d="M0 120 C60 90 90 140 150 100 S220 60 240 80" stroke="#b9787f" stroke-width="1.2" fill="none" opacity=".35"/><path d="M0 40 C50 60 100 10 160 40 S220 30 240 20" stroke="#c9a0a4" stroke-width=".8" fill="none" opacity=".4"/></svg>')},
 {id: 'emerald', name: 'Emerald Velvet', bg: 'radial-gradient(120% 100% at 80% 0%,#145c45 0%,#0b3d2e 50%,#04211a 100%)', ink: '#f3ead2', acc: '#d9b45a', env: '#0e4a38', liner: 'linear-gradient(135deg,#d9b45a,#f5e3a8)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36"><circle cx="18" cy="18" r="1.4" fill="#d9b45a" opacity=".3"/></svg>')},
 {id: 'sapphire', name: 'Royal Sapphire', bg: 'linear-gradient(160deg,#1a3a99 0%,#0f2466 55%,#081440 100%)', ink: '#eef2ff', acc: '#c9d4f2', env: '#132e7a', liner: 'linear-gradient(135deg,#dfe6f5,#9fb0dc,#ffffff)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><path d="M24 4 L44 24 L24 44 L4 24Z" stroke="#c9d4f2" stroke-width=".8" fill="none" opacity=".18"/></svg>')},
 {id: 'champagne', name: 'Champagne Pearl', bg: 'linear-gradient(135deg,#fbf3e4 0%,#f1dfc0 60%,#f8ecd6 100%)', ink: '#3b2f22', acc: '#b08a52', env: '#ead6b4', liner: 'linear-gradient(135deg,#b08a52,#f1dfc0)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30"><circle cx="15" cy="15" r="2.4" fill="#fff" opacity=".55"/></svg>')},
 {id: 'onyx', name: 'Onyx Foil', bg: 'linear-gradient(135deg,#1a1a1a 0%,#0a0a0a 100%)', ink: '#f1e3b5', acc: '#cfa94a', env: '#141414', liner: 'repeating-linear-gradient(45deg,#cfa94a 0 6px,#8a6d22 6px 12px)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><path d="M0 22L22 0" stroke="#cfa94a" stroke-width=".7" opacity=".25"/></svg>')},
 {id: 'blush', name: 'Blush Silk', bg: 'linear-gradient(120deg,#fde7ea 0%,#f8cbd5 45%,#fde9ee 70%,#f4c3cf 100%)', ink: '#5a2a3a', acc: '#c46a86', env: '#f3c1cd', liner: 'linear-gradient(135deg,#ffffff,#f7d5de)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><path d="M30 18c4-8 16-4 12 6-2 6-12 12-12 12s-10-6-12-12c-4-10 8-14 12-6z" fill="#c46a86" opacity=".12"/></svg>')},
 {id: 'aurora', name: 'Aurora Glass', bg: 'linear-gradient(135deg,#1d2b64 0%,#6a3093 50%,#e98cb1 100%)', ink: '#ffffff', acc: '#fbe6ff', env: '#3a2a7a', liner: 'linear-gradient(135deg,#a1ffce,#faffd1,#f8cdda)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><circle cx="20" cy="20" r="14" fill="#fff" opacity=".06"/><circle cx="60" cy="58" r="20" fill="#fff" opacity=".05"/></svg>')},
 {id: 'ivory', name: 'Ivory Botanical', bg: 'linear-gradient(135deg,#fdfbf4 0%,#f5f0e1 100%)', ink: '#2f3326', acc: '#6b7c4b', env: '#ece5d0', liner: 'linear-gradient(135deg,#6b7c4b,#c2cca5)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><path d="M10 110 C30 80 40 60 70 40" stroke="#6b7c4b" stroke-width="1.5" fill="none" opacity=".35"/><ellipse cx="34" cy="78" rx="10" ry="4" transform="rotate(-40 34 78)" fill="#6b7c4b" opacity=".25"/><ellipse cx="52" cy="58" rx="10" ry="4" transform="rotate(-50 52 58)" fill="#6b7c4b" opacity=".25"/></svg>')},
 {id: 'crimson', name: 'Crimson Damask', bg: 'radial-gradient(120% 100% at 50% 0%,#7a1428 0%,#4a0a18 60%,#2a040d 100%)', ink: '#f6e3c0', acc: '#d8b26a', env: '#5c0f1e', liner: 'linear-gradient(135deg,#d8b26a,#f6e3c0)', pat: svg('<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56"><path d="M28 6c6 8 6 14 0 22-6-8-6-14 0-22zM28 50c-6-8-6-14 0-22 6 8 6 14 0 22z" fill="#d8b26a" opacity=".14"/></svg>')}
];
const design = id => DESIGNS.find(d => d.id === id) || DESIGNS[0];

/* ---------- sanitize letter HTML ---------- */
const ALLOW = {B: 1, STRONG: 1, I: 1, EM: 1, U: 1, BR: 1, DIV: 1, P: 1, SPAN: 1, FONT: 1};
function clean(html) {
  const doc = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html'), out = document.createElement('div');
  const walk = (src, dst) => src.childNodes.forEach(n => { if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; } if (n.nodeType !== 1) return;
    const tag = n.tagName; if (!ALLOW[tag]) { walk(n, dst); return; } const el = document.createElement(tag === 'FONT' ? 'span' : tag);
    const st = []; const face = n.getAttribute('face'), color = n.getAttribute('color'), size = n.getAttribute('size'), style = n.getAttribute('style') || '';
    if (face && FONTS.concat(['serif', 'sans-serif', 'cursive']).some(f => face.replace(/['"]/g, '').startsWith(f))) st.push(`font-family:'${face.replace(/['";]/g, '')}'`);
    if (color && /^#[0-9a-f]{3,8}$|^rgb\([\d ,]+\)$/i.test(color)) st.push('color:' + color);
    if (size && /^[1-7]$/.test(size)) st.push('font-size:' + [0, .7, .85, 1, 1.25, 1.6, 2.1, 2.8][+size] + 'em');
    const ta = style.match(/text-align:\s*(left|right|center|justify)/i); if (ta) st.push('text-align:' + ta[1]);
    const cs = style.match(/(?:^|;)\s*color:\s*(#[0-9a-f]{3,8}|rgb\([\d ,]+\))/i); if (cs) st.push('color:' + cs[1]);
    const ff = style.match(/font-family:\s*([^;]+)/i); if (ff && FONTS.some(f => ff[1].includes(f))) st.push('font-family:' + ff[1].replace(/[^a-zA-Z0-9 ,'"-]/g, ''));
    if (st.length) el.setAttribute('style', st.join(';')); const al = n.getAttribute('align'); if (al && /^(left|right|center)$/.test(al)) el.style.textAlign = al;
    walk(n, el); dst.appendChild(el); });
  walk(doc.body.firstChild, out); return out.innerHTML.slice(0, 20000);
}
T.cleanLetter = clean;

/* ---------- card markup ---------- */
function cardHTML(g, editable) { const d = design(g.design), t = (CFG().tiers || {})[g.tier] || {name: g.tier};
  return `<div class="gcard16" style="--gbg:${d.bg};--gink:${d.ink};--gacc:${d.acc};--gpat:${d.pat}"><div class="gframe"></div><div class="ghead"><span class="gbrand">${esc(CFG().appName || 'typest')}</span><span class="gtier">${esc(t.name)} · ${esc(DUR[g.dur] || '')}</span></div>
    ${g.to ? `<div class="gto">For ${esc(g.to)}</div>` : ''}<div class="gmsg" ${editable ? 'contenteditable="true" id="gMsg" aria-label="Your message" spellcheck="true"' : ''}>${editable ? (g.html || '') : clean(g.html || '')}</div>${g.from ? `<div class="gfrom">— ${esc(g.from)}</div>` : ''}</div>`; }
function envelopeHTML(g) { const d = design(g.design);
  return `<div class="gstage" id="gStage" style="--genv:${d.env};--gliner:${d.liner};--gacc:${d.acc}"><div class="genv"><div class="gback"></div><div class="gletter">${cardHTML(g, false)}</div><div class="gpocket"></div><div class="gflap"></div><button class="gseal" id="gSeal" aria-label="Open your gift">Open</button></div><canvas class="gconf" id="gConf"></canvas></div>`; }
function confetti(cv) { const r = cv.getBoundingClientRect(), W = cv.width = r.width * devicePixelRatio, H = cv.height = r.height * devicePixelRatio, g = cv.getContext('2d');
  const ps = Array.from({length: 220}, () => ({x: W / 2, y: H * .55, vx: (Math.random() - .5) * W * .025, vy: -Math.random() * H * .03 - H * .01, s: (4 + Math.random() * 7) * devicePixelRatio, c: `hsl(${Math.random() * 360},90%,${55 + Math.random() * 20}%)`, r: Math.random() * 6, vr: (Math.random() - .5) * .3, l: 1}));
  let t = 0; const step = () => { g.clearRect(0, 0, W, H); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += H * .0006; p.vx *= .99; p.r += p.vr; p.l -= .004; g.save(); g.globalAlpha = Math.max(0, p.l); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); }); if (++t < 260) requestAnimationFrame(step); else g.clearRect(0, 0, W, H); }; step(); }
function playOpen(stage) { if (stage.classList.contains('open')) return; stage.classList.add('open'); snd('ok'); setTimeout(() => stage.classList.add('rise'), 650); setTimeout(() => { stage.classList.add('front'); confetti($('#gConf', stage)); snd('lvl'); }, 1450); }

/* ---------- editor ---------- */
function editor(host, opts) {
  loadFonts(); const st = Object.assign({tier: 'pro', dur: 'y', design: 'midnight', to: '', from: '', html: '<div style="text-align:center"><font face="Great Vibes" size="6">Happy typing!</font></div><div style="text-align:center">A little gift so you can type anything, fast.</div>'}, store.get('giftDraft:' + opts.mode, {}));
  const tiers = Object.entries(CFG().tiers || {}), durs = opts.mode === 'dev' ? ['m', 'y', 'l'] : ['m', 'y'];
  host.innerHTML = `<div class="geditor"><div class="gcontrols">
    <label class="fld">Plan<select id="geT">${tiers.map(([k, t]) => `<option value="${k}" ${k === st.tier ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
    <label class="fld">Length<select id="geD">${durs.map(d => `<option value="${d}" ${d === st.dur ? 'selected' : ''}>${DUR[d]}</option>`).join('')}</select></label>
    <label class="fld">To<input type="text" id="geTo" maxlength="40" value="${esc(st.to)}" placeholder="Their name"></label><label class="fld">From<input type="text" id="geFrom" maxlength="40" value="${esc(st.from)}" placeholder="Your name"></label>
    <p class="small" style="margin:8px 0 4px"><b>Card design</b></p><div class="gdesigns">${DESIGNS.map(d => `<button type="button" data-ds="${d.id}" class="${d.id === st.design ? 'on' : ''}" style="background:${d.bg}" title="${esc(d.name)}"><span style="color:${d.ink}">${esc(d.name)}</span></button>`).join('')}</div></div>
    <div class="gpreview"><div class="gtools" role="toolbar" aria-label="Text formatting"><select id="geFont" aria-label="Font">${FONTS.map(f => `<option style="font-family:'${f}'">${f}</option>`).join('')}</select><select id="geSize" aria-label="Size">${[['1', 'Tiny'], ['2', 'Small'], ['3', 'Normal'], ['4', 'Large'], ['5', 'Larger'], ['6', 'Huge'], ['7', 'Giant']].map(([v, l]) => `<option value="${v}" ${v === '3' ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <input type="color" id="geColor" value="#d4af37" aria-label="Text colour"><button type="button" data-cmd="bold" aria-label="Bold"><b>B</b></button><button type="button" data-cmd="italic" aria-label="Italic"><i>I</i></button><button type="button" data-cmd="underline" aria-label="Underline"><u>U</u></button>
      <button type="button" data-cmd="justifyLeft" aria-label="Align left">⟸</button><button type="button" data-cmd="justifyCenter" aria-label="Centre">≡</button><button type="button" data-cmd="justifyRight" aria-label="Align right">⟹</button><button type="button" data-cmd="removeFormat" aria-label="Clear formatting">⌫</button></div>
      <div id="geCard"></div><p class="small mute">Click the card to write your letter. Select text, then choose a font, size, colour, bold or italic.</p></div></div>
    <div class="row" style="margin-top:12px"><button class="btn ghost" id="gePrev">Preview the envelope</button><button class="btn sun big" id="geGo">${opts.mode === 'dev' ? 'Create gift link' : 'Pay & create gift link'}</button><span class="small mute" id="gePrice"></span></div>`;
  const draw = () => { $('#geCard', host).innerHTML = cardHTML(st, true); const ed = $('#gMsg', host); ed.oninput = () => { st.html = ed.innerHTML; save(); }; };
  const save = () => { store.set('giftDraft:' + opts.mode, st); const t = (CFG().tiers || {})[st.tier] || {}; $('#gePrice', host).textContent = opts.mode === 'dev' ? 'Free for the developer — no payment details needed.' : `${(+t[st.dur] || 0).toLocaleString(undefined, {style: 'currency', currency: CFG().currency || 'USD'})}, one-time. The link never expires until it is redeemed.`; };
  ['geT', 'geD', 'geTo', 'geFrom'].forEach(id => $('#' + id, host).oninput = $('#' + id, host).onchange = e => { const k = {geT: 'tier', geD: 'dur', geTo: 'to', geFrom: 'from'}[id]; st[k] = e.target.value; save(); if (k === 'to' || k === 'from' || k === 'tier' || k === 'dur') { const html = st.html; draw(); st.html = html; } });
  $$('[data-ds]', host).forEach(b => b.onclick = () => { st.design = b.dataset.ds; $$('[data-ds]', host).forEach(x => x.classList.toggle('on', x === b)); save(); draw(); });
  const ex = (c, v) => { const ed = $('#gMsg', host); ed.focus(); document.execCommand('styleWithCSS', false, false); document.execCommand(c, false, v); st.html = ed.innerHTML; save(); };
  $$('[data-cmd]', host).forEach(b => b.onmousedown = e => { e.preventDefault(); ex(b.dataset.cmd); });
  $('#geFont', host).onchange = e => ex('fontName', e.target.value); $('#geSize', host).onchange = e => ex('fontSize', e.target.value); $('#geColor', host).oninput = e => ex('foreColor', e.target.value);
  $('#gePrev', host).onclick = () => { const m = modal(`<div class="gwrap">${envelopeHTML(Object.assign({}, st, {html: clean(st.html)}))}</div><div class="row" style="margin-top:12px;justify-content:center"><button class="btn ghost" data-close>Close preview</button></div>`); m.classList.add('gmodal'); const sg = $('#gStage', m); $('#gSeal', m).onclick = () => playOpen(sg); };
  $('#geGo', host).onclick = () => opts.onCreate(Object.assign({}, st, {html: clean(st.html)}));
  draw(); save();
}

/* ---------- storage ---------- */
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const giftLink = id => T.siteUrl() + '#gift-' + id;
async function saveDevGift(g) { const b = be(); if (b.db) await b.db.collection('gifts').doc(g.id).set(g); const loc = store.get('localGifts', {}); loc[g.id] = g; store.set('localGifts', loc); }
async function saveUserGift(g) { const b = be(); const loc = store.get('localGifts', {}); loc[g.id] = g; store.set('localGifts', loc); if (b.db && b.uid) { const ref = b.db.collection('ugifts').doc(b.uid); let list = []; try { const s = await ref.get(); if (s.exists) list = (s.data().list || []).slice(); } catch (e) {} list.push(g); await ref.set({list}); } }
async function findGift(id) {
  const loc = store.get('localGifts', {}); const b = be();
  if (b.db) { try { const s = await b.db.collection('gifts').doc(id).get(); if (s.exists) return s.data(); } catch (e) {}
    try { const snap = await b.db.collection('ugifts').limit(1000).get(); for (const d of snap.docs) { const g = (d.data().list || []).find(x => x.id === id); if (g) return g; } } catch (e) {} }
  return loc[id] || null;
}
async function redeemedBy(id) { const b = be(); if (!b.db) { const r = store.get('localRedeem', {}); return r[id] || null; } try { const snap = await b.db.collection('redeem').limit(2000).get(); for (const d of snap.docs) if ((d.data().ids || []).includes(id)) return d.id; } catch (e) {} return null; }
async function redeem(g) {
  const who = await redeemedBy(g.id), b = be(), me = b.uid || 'local';
  if (who && who !== me) return toast('This gift has already been redeemed by another account.');
  if (!T.account()) return T.signUp(() => redeem(g));
  const a = T.account(); a.redeemed = a.redeemed || []; if (!a.redeemed.includes(g.id)) a.redeemed.push(g.id);
  T.grantPlan(g.tier, g.dur, 'gift'); a.plan.giftId = g.id; T.saveAcct(true);
  if (b.db && b.uid) { const ref = b.db.collection('redeem').doc(b.uid); let ids = []; try { const s = await ref.get(); if (s.exists) ids = (s.data().ids || []).slice(); } catch (e) {} if (!ids.includes(g.id)) ids.push(g.id); await ref.set({ids}).catch(() => {}); }
  else { const r = store.get('localRedeem', {}); r[g.id] = me; store.set('localRedeem', r); }
  toast('Gift redeemed — enjoy your membership!'); T.celebrate && T.celebrate(); location.hash = '#account';
}

/* ---------- link sharing modal ---------- */
function linkModal(g) { const url = giftLink(g.id), msg = `${g.from ? g.from + ' sent' : 'You have'} you a typest gift: ${(CFG().tiers[g.tier] || {}).name} · ${DUR[g.dur]}. Open your envelope: ${url}`;
  const m = modal(`<h3>Your gift link is ready</h3><p class="small mute">It never expires and works once: the first account to redeem it gets the membership.</p><input type="text" readonly value="${esc(url)}" id="glUrl" style="width:100%">
    <div class="row" style="margin-top:10px"><button class="btn" id="glCopy">Copy link</button><a class="btn ghost" href="mailto:?subject=${encodeURIComponent('A gift for you')}&body=${encodeURIComponent(msg)}">Email</a><a class="btn ghost" href="sms:?&body=${encodeURIComponent(msg)}">Text message</a><a class="btn ghost" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Telegram</a></div>
    <div class="row" style="margin-top:12px"><a class="btn ghost" href="#gift-${esc(g.id)}" data-close>Open it myself</a><button class="btn ghost" data-close>Done</button></div>`);
  $('#glCopy', m).onclick = () => navigator.clipboard?.writeText(url).then(() => toast('Link copied'), () => { $('#glUrl', m).select(); toast('Press Ctrl+C to copy'); }); }

/* ---------- views ---------- */
T.views.gifts = () => { location.href = '/gifts/new'; return; const B = $('#giftsBody');
  B.innerHTML = `<div class="head-row"><div><h2>Gift a membership</h2><p class="mute">Choose a plan, pick one of ten premium cards and write a letter. After payment you get a link that opens as an envelope with confetti. It never expires until a friend redeems it.</p></div></div><div id="gEd"></div>`;
  editor($('#gEd'), {mode: 'user', onCreate: g => { if (!T.account()) return T.signUp(() => T.views.gifts()); const draft = Object.assign(g, {id: 'u' + rid(), created: Date.now(), by: 'user', buyer: be().uid || 'local'}); store.set('giftDraftPending', draft); T.buy('gift', g.tier, g.dur, {draft: draft.id}); }}); };
T.finishGiftPurchase = async pc => { const g = store.get('giftDraftPending', null); if (!g) return; store.set('giftDraftPending', null); g.paid = true; g.verified = false;
  try { await saveUserGift(g); } catch (e) {} const a = T.account(); if (a) { a.gifts = a.gifts || []; a.gifts.unshift({id: g.id, tier: g.tier, dur: g.dur, at: Date.now()}); T.saveAcct(true); } setTimeout(() => linkModal(g), 300); };
T.devGifts = async D => {
  D.innerHTML = `<div class="card"><h3>Create a gift</h3><p class="small mute">Free for you. Choose any plan, including lifetime ownership.</p><div id="dgEd"></div></div><h3 class="mt">All gift links</h3><div id="dgList"><p class="mute">Loading…</p></div>`;
  editor($('#dgEd'), {mode: 'dev', onCreate: async g => { const gift = Object.assign(g, {id: 'd' + rid(), created: Date.now(), by: 'developer'}); try { await saveDevGift(gift); linkModal(gift); T.devGifts(D); } catch (e) { toast('Could not save the gift'); } }});
  const b = be(); let list = Object.values(store.get('localGifts', {})), red = {};
  if (b.db) { try { const s1 = await b.db.collection('gifts').limit(1000).get(); const s2 = await b.db.collection('ugifts').limit(1000).get(); const s3 = await b.db.collection('redeem').limit(2000).get();
    const map = {}; s1.docs.forEach(d => map[d.id] = d.data()); s2.docs.forEach(d => (d.data().list || []).forEach(g => map[g.id] = Object.assign({buyer: d.id}, g))); list = Object.values(map); s3.docs.forEach(d => (d.data().ids || []).forEach(id => red[id] = d.id)); } catch (e) {} }
  list.sort((x, y) => y.created - x.created);
  $('#dgList').innerHTML = `<div class="scroll"><table class="hist stack"><thead><tr><th>Created</th><th>From</th><th>To</th><th>Plan</th><th>Type</th><th>Status</th><th></th></tr></thead><tbody>${list.map(g => `<tr><td>${new Date(g.created).toLocaleDateString()}</td><td>${esc(g.from || '')}</td><td>${esc(g.to || '')}</td><td>${esc((CFG().tiers[g.tier] || {}).name || g.tier)} · ${esc(DUR[g.dur] || '')}</td><td>${g.by === 'developer' ? 'Developer gift' : 'Purchased'}${g.by === 'user' && !g.verified ? ' (verify payment)' : ''}</td><td>${red[g.id] ? 'Redeemed' : 'Waiting'}</td><td><button class="btn sm ghost" data-gl="${esc(g.id)}">Link</button></td></tr>`).join('') || '<tr><td colspan="7" class="mute">No gifts yet.</td></tr>'}</tbody></table></div>`;
  $$('[data-gl]', D).forEach(x => x.onclick = () => linkModal(list.find(g => g.id === x.dataset.gl)));
};
T.openGift = async id => {
  T.show('gift'); const B = $('#giftBody'); B.innerHTML = '<p class="mute center">Opening your gift…</p>'; loadFonts();
  const g = await findGift(id.replace(/[^a-z0-9]/gi, '')); if (!g) { B.innerHTML = '<div class="card center"><h2>Gift not found</h2><p>Check that the whole link was copied. Gift links never expire.</p><a class="btn" href="#home">Go to typest</a></div>'; return; }
  const who = await redeemedBy(g.id);
  B.innerHTML = `<div class="gwrap">${envelopeHTML(g)}</div><p class="center mute small" id="gHint">Tap the seal to open your envelope.</p><div class="row" id="gAct" style="justify-content:center;margin-top:10px" hidden>${who && who !== (be().uid || 'local') ? '<p>This gift has already been redeemed.</p>' : `<button class="btn sun big" id="gRedeem">Redeem ${esc((CFG().tiers[g.tier] || {}).name || '')} · ${esc(DUR[g.dur])}</button>`}<a class="btn ghost" href="#home">Explore typest</a></div>`;
  const sg = $('#gStage'), open = () => { playOpen(sg); $('#gHint').hidden = true; setTimeout(() => { $('#gAct').hidden = false; }, 1700); };
  $('#gSeal').onclick = open; sg.addEventListener('click', e => { if (!sg.classList.contains('open')) open(); });
  if ($('#gRedeem')) $('#gRedeem').onclick = () => redeem(g);
};
}
