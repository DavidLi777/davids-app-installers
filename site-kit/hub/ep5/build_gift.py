#!/usr/bin/env python3
# Builds public/ep/ep-gift.js on the hub from an original EverProsperous site's live gift system
# (10 card designs, composer + letter editor, live preview, envelope reveal) with a server adapter.
import re, sys, urllib.request, json
SRC = sys.argv[1] if len(sys.argv) > 1 else "https://everprosperous-checklists.everprosperouscompany.com/"
OUT = sys.argv[2] if len(sys.argv) > 2 else "public/ep/ep-gift.js"
html = urllib.request.urlopen(urllib.request.Request(SRC, headers={"User-Agent": "curl/8"}), timeout=40).read().decode("utf-8", "ignore")
a = html.find('<script id="ux-platform">'); P = html[a:html.find("</script>", a)]
g0 = P.find("var FONTS="); g1 = P.find("/* ---------- app icons")
assert g0 > 0 and g1 > g0, "gift block not found"
GIFT = P[g0:g1].replace("function cardSVG(", "function cardSVG0(")
# helpers copied verbatim from the same platform layer
def fn(name):
    i = P.find("function " + name + "(")
    assert i >= 0, name
    j = P.find("\nfunction ", i + 10); k = P.find("\nvar ", i + 10)
    ends = [x for x in (j, k) if x > 0]
    return P[i:min(ends)]
MODAL = fn("modal") + "\n" + P[P.find("function closeModal("):P.find("\n", P.find("function closeModal("))]
xi = re.search(r"\bx:'(<svg[^']*</svg>)'", P)
XICON = xi.group(1) if xi else '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>'
# CSS rules for the dialog, controls and gift classes
cs = html.find('<style id="ux-css">'); CSS = html[cs:html.find("</style>", cs)].split(">", 1)[1]
KEEP = re.compile(r"\.ux-(ov|dlg|hd|bd|ft|x|b|in|lbl|seg|grid|mut|card|row|toast|gc|dz|cmp|env|gift|stage|tb|sws|cf|letter)\b|@keyframes ux-?(g|env|pop|fl|seal|rise|card)")
out = []
i = 0
css = re.sub(r"/\*.*?\*/", "", CSS, flags=re.S)
depth = 0; buf = ""; blocks = []
for ch in css:
    buf += ch
    if ch == "{": depth += 1
    elif ch == "}":
        depth -= 1
        if depth == 0: blocks.append(buf.strip()); buf = ""
for b in blocks:
    sel = b.split("{", 1)[0]
    if b.startswith("@media") or b.startswith("@supports"):
        inner = b[b.find("{") + 1:-1]
        keep_inner = [r for r in re.findall(r"[^{}]+\{[^{}]*\}", inner) if KEEP.search(r.split("{")[0])]
        if keep_inner: out.append(sel + "{" + "".join(keep_inner) + "}")
    elif sel.startswith("@keyframes"):
        if re.search(r"ux", sel): out.append(b)
    elif KEEP.search(sel):
        out.append(b)
CSSOUT = "\n".join(out)

ADAPTER_HEAD = r"""/* EverProsperous · Gift a Membership — the same card designs, letter editor and envelope reveal as the
   original EverProsperous sites. Checkout and redemption use this site's secure server (sign-in required). */
(function(){
'use strict';
if(window.EPGIFT)return;
var PAY=function(){return window.EPPAY||null};
var CFG=window.EPPAY_CFG||{};
var NAME=CFG.name||document.title||'EverProsperous';
var APP=location.hostname;
var C={plans:{pro:{name:(CFG.low||[])[1]||'Pro',price:+((CFG.low||[])[2]||0)},business:CFG.high?{name:CFG.high[1],price:+CFG.high[2]}:null}};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function money(n){return '$'+(Math.round((+n||0)*100)/100).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}
function uid(p){return (p||'')+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function toast(m){var p=PAY();if(p&&p.toast)return p.toast(m);alert(m)}
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){try{var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');ta.remove();return ok}catch(e2){return false}}}
var G={get:function(k,d){try{var v=JSON.parse(localStorage.getItem('epg_'+k));return v==null?d:v}catch(e){return d}},set:function(k,v){try{localStorage.setItem('epg_'+k,JSON.stringify(v))}catch(e){}}};
var I={x:'__XICON__'};
var ME=null;function me(){return ME}
function refreshMe(){var p=PAY();if(!p||!p.me)return Promise.resolve(null);return p.me().then(function(u){ME=u?{id:u.id,email:u.email,name:u.name||''}:null;return ME}).catch(function(){return null})}
function shareUrl(){return location.origin+'/'}
var lastFocus=null;
"""
MODAL_JS = MODAL + "\n" + r"""document.addEventListener('keydown',function(e){var ov=document.getElementById('ux-ov');if(ov&&e.key==='Escape'){e.stopPropagation();closeModal()}},true);
"""
TAIL = r"""
/* each card gets its own gradient names, so many cards on one page keep their own colours */
var _svgN=0;function cardSVG(id){var n='c'+(++_svgN)+'_';return cardSVG0(id).replace(/id="([\w-]+)"/g,'id="'+n+'$1"').replace(/url\(#([\w-]+)\)/g,'url(#'+n+'$1)').replace(/href="#([\w-]+)"/g,'href="#'+n+'$1"')}
/* ---------- this site's secure server ---------- */
function tierList(){var L=[{k:'pro',name:C.plans.pro.name,price:C.plans.pro.price}];if(C.plans.business)L.push({k:'business',name:C.plans.business.name,price:C.plans.business.price});return L}
function itemFor(st){return 'gift_'+(st.t==='business'?'biz':'pro')+'_'+(st.d==='monthly'?'month':'year')}
function openGiftBuy(orig){
 var st=G.get('draft',null)||newGift('paid');if(st.d==='lifetime')st.d='annual';if(st.t==='business'&&!C.plans.business)st.t='pro';
 var vip=typeof orig==='function'?orig:null;
 modal({title:'Gift a Membership',size:'xw',body:
  '<p class="ux-mut" style="margin-top:-4px">Choose a plan, design the card and write a letter. After checkout you get a gift link to send — it never expires until your friend claims it.</p>'+tierDurFields(st,false)+'<div id="ux-gcmp"></div>'+
  (vip?'<p class="ux-mut" style="margin-top:12px"><button type="button" class="ux-b sm" id="ux-gvip">Redeem a gift code, VIP passes &amp; other gift options</button></p>':''),
  foot:'<span class="ux-mut" style="margin-right:auto;align-self:center">Gift total: <b id="ux-gtot" style="color:#0F172A;font-size:15px"></b> <span style="font-size:12px">+ sales tax where it applies</span></span><button class="ux-b g" data-ux="close">Cancel</button><button class="ux-b p" id="ux-gbuy">Continue to payment</button>',
  on:function(d){
   function tot(){$('#ux-gtot',d).textContent=money(giftPrice(st));G.set('draft',st)}
   $$('[data-gt]',d).forEach(function(b){b.onclick=function(){st.t=b.dataset.gt;$$('[data-gt]',d).forEach(function(x){x.setAttribute('aria-pressed',x===b)});tot();var pv=$('#ux-g-pv',d);if(pv)pv.innerHTML=cardHTML(st,false)}});
   $$('[data-gd]',d).forEach(function(b){b.onclick=function(){st.d=b.dataset.gd;$$('[data-gd]',d).forEach(function(x){x.setAttribute('aria-pressed',x===b)});tot();var pv=$('#ux-g-pv',d);if(pv)pv.innerHTML=cardHTML(st,false)}});
   composer($('#ux-gcmp',d),st,function(){G.set('draft',st)});tot();
   var v=$('#ux-gvip',d);if(v)v.onclick=function(){closeModal(true);vip()};
   var bb=$('#ux-gbuy',d);refreshMe().then(function(u){if(!u)bb.textContent='Sign in to continue'});
   bb.onclick=async function(){
    st.tn=(tierList().find(function(t){return t.k===st.t})||{}).name;G.set('draft',st);
    var p=PAY();if(!p){toast('Payments are loading — please try again in a moment.');return}
    var u=await refreshMe();
    if(!u){try{sessionStorage.setItem('epg_resume','1')}catch(e){}toast('Please sign in to your account to continue to payment.');setTimeout(function(){p.login()},600);return}
    bb.disabled=true;bb.textContent='Opening secure Stripe checkout…';
    try{var r=await p.post('ep-checkout',{item:itemFor(st),playerKey:(localStorage.getItem('ep_pkey')||''),gift:st});try{sessionStorage.setItem('ep_pending',JSON.stringify({kind:'gift',t:Date.now()}))}catch(e){}location.href=r.url}
    catch(e){bb.disabled=false;bb.textContent='Continue to payment';toast(e.message)}
   };
  }});
}
function ready(sv){
 var g={};try{g=JSON.parse(sv.card||'{}')||{}}catch(e){g={}}
 if(!g.g)g.g='obsidian';g.k=sv.code;g.id='k'+sv.code;g.t=sv.tier==='business'||sv.tier==='biz'?'business':'pro';g.d=sv.plan==='yearly'?'annual':'monthly';g.s='paid';g.a=APP;
 g.tn=(tierList().find(function(t){return t.k===g.t})||{}).name||g.tn;
 var link=shareUrl()+'#gift='+b64e(g);
 var list=G.get('gifts',[]);list.unshift({id:g.id,t:g.t,tn:g.tn,d:g.d,to:g.to,s:'paid',ts:Date.now(),link:link});G.set('gifts',list.slice(0,200));G.set('draft',null);
 modal({title:'Your gift is ready',size:'w',body:'<div style="max-width:640px;margin:0 auto">'+cardHTML(g,false)+'</div><div id="ux-gout"></div><p class="ux-mut" style="margin-top:10px">Send this link to '+esc(g.to||'your friend')+'. It opens a sealed envelope with your card and letter, and can be claimed once.</p>',foot:'<button class="ux-b p" data-ux="close">Done</button>',on:function(d){showLink($('#ux-gout',d),link,g)}});
}
function redeemed(id){return G.get('redeemed',{})[id]||null}
function openAuth(){var p=PAY();try{sessionStorage.setItem('epg_claim',location.hash)}catch(e){}if(p)p.login('up')}
function claim(g){
 var p=PAY();if(!p)return;
 if(!g.k){toast('This gift link looks incomplete — ask the sender to copy it again');return}
 if(!p.tok()){openAuth();return}
 p.redeem(g.k).then(function(){var R=G.get('redeemed',{});R[g.id]={user:(ME&&ME.id)||'account',t:Date.now()};G.set('redeemed',R);toast('Gift activated — enjoy '+(g.tn||'your membership')+'!');try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}setTimeout(function(){location.reload()},900)}).catch(function(e){toast(e.message)});
}
function checkGiftUrl(){
 var m=(location.hash||'').match(/[#&]gift=([A-Za-z0-9_-]+)/);if(!m)return;
 try{var g=b64d(m[1]);if(!g||!g.id||!g.t)throw 0;closeModal(true);refreshMe().then(function(){showGift(g)})}catch(e){toast('This gift link looks incomplete — ask the sender to copy it again')}
}
/* every gift button on the page opens this composer */
var OPEN_SEL='[data-ep-gift],[data-open="gift"],[data-open="gifts"],[data-open="giftcards"],[data-act="gift"],[data-act="gifts"],[data-act="giftcards"],[data-act="openGift"],[data-go="gift"],[data-nav="gift"],a[href="#gift"],a[href="#gifts"]';
var OPEN_TXT=/^\s*(🎁\s*)?(gift cards?( (&|and) vip passes)?|gift a membership|send a gift|buy a gift( card)?|gift( this| a)? (plan|pro)|give (a|as a) gift|gift)\s*$/i;
function isOpener(el){if(!el||el.closest('#ux-ov,.ux-gift,.eppay-ov,[data-epg-keep]'))return false;if(el.matches(OPEN_SEL))return true;var t=(el.textContent||'').trim();return t.length<40&&OPEN_TXT.test(t)&&/^(BUTTON|A)$/.test(el.tagName)}
window.addEventListener('click',function(e){
 if(window.__epgBypass)return;
 var el=e.target&&e.target.closest&&e.target.closest('button,a,[role=button],[data-open],[data-act]');
 if(!isOpener(el))return;
 e.preventDefault();e.stopImmediatePropagation();
 openGiftBuy(function(){window.__epgBypass=true;try{el.click()}finally{setTimeout(function(){window.__epgBypass=false},0)}});
},true);
/* a gift section built into the page shows the same composer */
function mountInline(){
 var OTHER=/donat|voluntary|contribut|tip jar|leave a tip|choose your plan|pricing|partner program/i;
 var hits=$$('h1,h2,h3,h4,h5,label,div,span,b,strong,p,legend').filter(function(n){return n.childElementCount===0&&/^\s*Envelope( design| style|s)?:?\s*$/i.test(n.textContent||'')&&!n.closest('#ux-ov,.eppay-ov,[data-epg-done]')});
 hits.forEach(function(h){
  var blk=h;
  while(blk.parentElement&&blk.parentElement!==document.body){
   var p=blk.parentElement;
   if(OTHER.test(p.innerText||'')&&!OTHER.test(blk.innerText||''))break;
   if(/^(SECTION|MAIN)$/.test(p.tagName)&&!/gift/i.test((p.id||'')+' '+(p.className||'')))break;
   if(p.matches('[role=dialog],.modal,.ovl,.layer,.ov,dialog'))break;
   blk=p;if(blk.tagName==='SECTION')break;
  }
  if(blk.dataset.epgDone||blk.closest('[data-epg-done]'))return;
  blk.dataset.epgDone='1';
  var card=document.createElement('div');card.className='ux-card';card.setAttribute('data-epg-done','1');card.style.cssText='margin:16px auto;padding:20px;text-align:left';
  card.innerHTML='<h2 style="margin:0 0 6px;font:700 22px/1.25 inherit">Gift a membership</h2><p class="ux-mut" style="margin:0 0 12px">Choose one of 10 premium card designs, write a letter, and send a gift link that opens with an envelope animation. Priced exactly like the plan, plus sales tax where it applies.</p><div class="ux-row"><button type="button" class="ux-b p" data-epg-open>Design a gift card</button><button type="button" class="ux-b" data-epg-pv>&#9654; Preview the opening animation</button></div><div class="ux-dz" style="margin-top:14px">'+DESIGNS.map(function(d,i){return '<div class="ux-dz-w"><button type="button" data-epg-d="'+d.id+'" title="'+esc(d.name)+'"><span class="ux-dz-t">'+cardSVG(d.id)+'</span><span class="ux-dz-n">'+(i+1)+'. '+esc(d.name)+'</span></button></div>'}).join('')+'</div>';
  if(blk.tagName==='SECTION'){var inner=blk.querySelector('.wrap,.container,.inner')||blk;Array.prototype.slice.call(inner.children).forEach(function(c){if(c!==card){c.style.display='none';c.setAttribute('data-epg-hidden','1')}});inner.appendChild(card)}
  else{blk.style.display='none';blk.setAttribute('data-epg-hidden','1');blk.parentElement.insertBefore(card,blk)}
  var prev=[];if(blk.tagName==='SECTION'){prev=Array.prototype.slice.call((blk.querySelector('.wrap,.container,.inner')||blk).children).filter(function(c){return c!==card})}else prev=[blk];
  var more=document.createElement('button');more.type='button';more.className='ux-b sm';more.style.marginTop='12px';more.textContent='Redeem a gift code or see other gift options';more.setAttribute('aria-expanded','false');
  more.onclick=function(){var open=more.getAttribute('aria-expanded')!=='true';prev.forEach(function(c){c.style.display=open?'':'none'});more.setAttribute('aria-expanded',String(open));more.textContent=open?'Hide the other gift options':'Redeem a gift code or see other gift options'};
  card.appendChild(more);
  $('[data-epg-open]',card).onclick=function(){openGiftBuy()};
  $('[data-epg-pv]',card).onclick=function(){var st=newGift('paid');previewGift(st,st.g)};
  $$('[data-epg-d]',card).forEach(function(b){b.onclick=function(){var st=G.get('draft',null)||newGift('paid');st.g=b.dataset.epgD;G.set('draft',st);openGiftBuy()}});
 });
}
function boot(){
 refreshMe();checkGiftUrl();mountInline();
 window.addEventListener('hashchange',checkGiftUrl);
 try{var c=sessionStorage.getItem('epg_claim');if(c&&PAY()&&PAY().tok()){sessionStorage.removeItem('epg_claim');if(!location.hash)location.hash=c;checkGiftUrl()}
  if(sessionStorage.getItem('epg_resume')&&PAY()&&PAY().tok()){sessionStorage.removeItem('epg_resume');openGiftBuy()}}catch(e){}
}
var css=document.createElement('style');css.id='ux-gift-css';css.textContent=__CSS__;document.head.appendChild(css);
window.EPGIFT={buy:openGiftBuy,ready:ready,show:showGift,preview:previewGift,cardHTML:cardHTML,designs:DESIGNS};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();
"""
js = ADAPTER_HEAD.replace("__XICON__", XICON.replace("'", "\\'")) + MODAL_JS + GIFT + TAIL.replace("__CSS__", json.dumps(CSSOUT))
open(OUT, "w").write(js)
print("ep-gift.js", len(js), "css rules", len(out))
