#!/usr/bin/env python3
# EP-PITCH82: a sales section on each EverProsperous website, in the same style as the original sites:
# benefit headline, why-use-it points, how it works in 3 steps and a Start free button above the tool;
# a savings calculator (where the site has none) and a short FAQ below it. Static HTML, so search engines read it.
#   python3 p82.py <content.json> <site_number>
import json, re, sys, html as H
C = json.load(open(sys.argv[1]))
n = sys.argv[2]
c = C.get(n)
if not c: sys.exit("no content for site " + n)
P = "public/index.html"
s = open(P, encoding="utf-8").read()
e = lambda t: H.escape(t, quote=True)
show = {"head": 1, "why": 1, "steps": 1, "calc": 1, "faq": 1}
show.update(c.get("show", {}))
name = c["name"]

STD_FAQ = [
    ["Is it really free to start?", "Yes. The Starter plan is free and needs no credit card. Upgrade only if you need the extra features listed under the plans."],
    ["Where is my work saved?", "In this browser, on your own device, so it opens instantly and works without a sign-up. Export or print your records regularly, especially before clearing your browser data or switching computers."],
]

top = []
if show["head"]:
    top.append('<div class="epp-hero"><p class="epp-eyebrow">%s</p><h2 class="epp-h">%s</h2><p class="epp-sub">%s</p>'
               '<div class="epp-cta"><button type="button" class="epp-btn" data-epp="start">%s</button>'
               '<button type="button" class="epp-btn2" data-epp="plans">See plans</button></div></div>'
               % (e(name), e(c["head"]), e(c["sub"]), e(c.get("cta", "Start free"))))
if show["why"]:
    top.append('<div class="epp-why" aria-label="Why use %s">%s</div>' % (e(name), "".join(
        '<div class="epp-card"><span class="epp-tick" aria-hidden="true">✓</span><h3>%s</h3><p>%s</p></div>' % (e(t), e(d)) for t, d in c["why"])))
if show["steps"]:
    top.append('<div class="epp-steps"><h3 class="epp-h3">How it works</h3><ol>%s</ol></div>' % "".join(
        '<li><span class="epp-num">%d</span><div><b>%s</b><p>%s</p></div></li>' % (i + 1, e(t), e(d)) for i, (t, d) in enumerate(c["steps"])))

more = []
k = c.get("calc")
if show["calc"] and k:
    more.append('<div class="epp-calc" data-epps="%s" data-eppr="%s"><h3 class="epp-h3">How much could %s save you?</h3>'
                '<div class="epp-grid"><label>%s<input type="number" min="0" step="0.5" value="%s" data-eppk="h"></label>'
                '<label>Your cost per hour of staff time ($)<input type="number" min="0" step="1" value="%s" data-eppk="w"></label>'
                '<label>%s ($ per month)<input type="number" min="0" step="10" value="%s" data-eppk="l"></label></div>'
                '<div class="epp-out"><div><span data-eppo="hrs">–</span><small>hours saved a year</small></div>'
                '<div><span data-eppo="usd">–</span><small>estimated yearly savings</small></div></div>'
                '<p class="epp-note">Estimate only. Assumes %s cuts that time by %d%% and that loss by %d%%. Change the numbers to match your business.</p></div>'
                % (k["s"], k["r"], e(name), e(k["task"]), k["h"], k.get("w", 25), e(k["loss"]), k["L"], e(name), round(k["s"] * 100), round(k["r"] * 100)))
faq = []
if show["faq"]:
    faq = c.get("faq", []) + STD_FAQ
    more.append('<div class="epp-faq"><h3 class="epp-h3">Common questions</h3>%s</div>' % "".join(
        '<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(a)) for q, a in faq))
    more.append('<div class="epp-cta epp-cta-solo"><button type="button" class="epp-btn" data-epp="start">%s</button></div>' % e(c.get("cta", "Start free")))

CSS = """<style id="epp-css">
.epp{--b:#2563EB;--bl:#BFDBFE;--ink:#0F172A;--bg:#EFF6FF;--mu:#475569;font-family:inherit;color:var(--ink);box-sizing:border-box;width:100%;max-width:1160px;margin:0 auto;padding:28px 20px}
.epp *{box-sizing:border-box}.epp h2,.epp h3,.epp p{margin:0}
#ep-pitch{position:relative}#ep-pitch:empty,#ep-pitch-more:empty{display:none}
.epp-hero{background:var(--bg);border:1px solid var(--bl);border-radius:16px;padding:28px 26px}
.epp-eyebrow{color:var(--b);font-weight:700;font-size:14px;letter-spacing:.02em;margin-bottom:6px!important}
.epp-h{font-size:clamp(24px,3.4vw,34px);line-height:1.18;font-weight:800;letter-spacing:-.01em;max-width:820px}
.epp-sub{color:var(--mu);font-size:17px;line-height:1.5;margin-top:10px!important;max-width:760px}
.epp-cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}.epp-cta-solo{justify-content:center;margin-top:20px}
.epp-btn,.epp-btn2{font:inherit;font-weight:700;font-size:16px;border-radius:10px;padding:12px 22px;cursor:pointer;border:1px solid var(--b)}
.epp-btn{background:var(--b);color:#fff}.epp-btn:hover{filter:brightness(1.08)}
.epp-btn2{background:#fff;color:var(--b)}.epp-btn2:hover{background:var(--bg)}
.epp-why{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:18px}@media(max-width:980px){.epp-why{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.epp-why{grid-template-columns:1fr}}
.epp-card{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:18px}
.epp-card h3{font-size:16px;font-weight:800;margin:8px 0 6px!important}.epp-card p{color:var(--mu);font-size:14.5px;line-height:1.5}
.epp-tick{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;background:var(--b);color:#fff;font-weight:800;font-size:14px}
.epp-h3{font-size:20px;font-weight:800;margin-bottom:12px!important}
.epp-steps{margin-top:22px}.epp-steps ol{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}@media(max-width:760px){.epp-steps ol{grid-template-columns:1fr}}
.epp-steps li{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px}
.epp-num{flex:none;width:32px;height:32px;border-radius:50%;background:var(--bg);border:2px solid var(--b);color:var(--b);display:grid;place-items:center;font-weight:800}
.epp-steps b{display:block;font-size:15.5px;margin-bottom:4px}.epp-steps p{color:var(--mu);font-size:14.5px;line-height:1.5}
.epp-hide{position:absolute;top:34px;right:30px;background:none;border:0;color:var(--mu);font:inherit;font-size:13px;cursor:pointer;text-decoration:underline}
#ep-pitch.epp-min .epp-why,#ep-pitch.epp-min .epp-steps,#ep-pitch.epp-min .epp-sub{display:none}
#ep-pitch.epp-min .epp-hero{padding:14px 20px}#ep-pitch.epp-min .epp-h{font-size:18px}#ep-pitch.epp-min .epp-cta{margin-top:10px}
.epp-calc{background:var(--bg);border:1px solid var(--bl);border-radius:16px;padding:24px}
.epp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.epp-grid label{display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600;color:var(--ink)}
.epp-grid input{font:inherit;font-size:16px;padding:10px 12px;border:1px solid #CBD5E1;border-radius:10px;background:#fff;color:var(--ink);width:100%}
.epp-out{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-top:16px}
.epp-out div{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;text-align:center}
.epp-out span{display:block;font-size:28px;font-weight:800;color:var(--b)}.epp-out small{color:var(--mu);font-size:13.5px}
.epp-note{color:var(--mu);font-size:13px;margin-top:12px!important}
.epp-faq{margin-top:24px}.epp-faq details{background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:14px 16px;margin-bottom:10px}
.epp-faq summary{cursor:pointer;font-weight:700;font-size:15.5px}.epp-faq details p{color:var(--mu);font-size:14.5px;line-height:1.55;margin-top:8px!important}
@media print{.epp{display:none!important}}
</style>"""

JS = r"""<script id="epp-js">(function(){
var P=document.getElementById('ep-pitch'),M=document.getElementById('ep-pitch-more');if(!P)return;
var KEY='epp-min-'+location.host,HB=null;
function vis(e){var r=e.getBoundingClientRect();return r.height>0&&r.width>0}
function hdr(){var c=document.querySelectorAll('header,#hdr,.hdr,.topbar,.app-header,.site-header,.ep-header,nav.top');for(var i=0;i<c.length;i++){var e=c[i];if(P.contains(e)||(M&&M.contains(e))||!vis(e))continue;var t=e.getBoundingClientRect().top+window.scrollY;if(t<160)return e}return null}
function ftr(){var f=document.querySelector('#pricing,#plans,[id^="pricing"],section.pricing');if(f&&vis(f))return f;var c=document.querySelectorAll('footer,#ft,.ft,.site-footer');for(var i=c.length-1;i>=0;i--)if(vis(c[i])&&!P.contains(c[i]))return c[i];return null}
function own(x){return /(^| )epp-/.test(x.className||'')}
function evict(){[P,M].forEach(function(S){if(!S)return;[].slice.call(S.children).forEach(function(x){if(!own(x)){var t=M||P;t.parentNode.insertBefore(x,t.nextSibling)}})})}
function big(){var b=null,bh=0,x=P.nextElementSibling;while(x){if(x!==M&&!own(x)&&!/^(FOOTER|SCRIPT|STYLE)$/.test(x.tagName)){var h=x.getBoundingClientRect().height;if(h>bh){bh=h;b=x}}x=x.nextElementSibling}return bh>300?b:null}
function place(){try{
 if(P.getAttribute('data-after')==='hero'){var g=[].filter.call(document.querySelectorAll('section.hero,.hero,#hero,#home,.view-home'),function(x){return !P.contains(x)&&vis(x)})[0]||[].filter.call(document.querySelectorAll('h1'),function(x){return !P.contains(x)&&vis(x)})[0];if(g){var a2=g;var hp=(hdr()||{}).parentElement||document.body;while(a2.parentElement&&a2.parentElement!==hp&&a2.parentElement!==document.body&&a2.parentElement.tagName!=='MAIN')a2=a2.parentElement;if(a2.nextElementSibling!==P)a2.parentNode.insertBefore(P,a2.nextSibling)}}else{
 var h=hdr();if(h){var a=h;while(a.parentElement&&a.parentElement!==document.body&&a.parentElement.children.length===1)a=a.parentElement;
  if(HB){}else if(getComputedStyle(a.parentElement||document.body).display.indexOf('flex')>=0&&getComputedStyle(a.parentElement).flexDirection==='row'){}else if(a.nextElementSibling!==P)a.parentNode.insertBefore(P,a.nextSibling)}
 else if(P.parentNode===document.body&&document.body.firstElementChild!==P){var m=document.querySelector('main');if(m)m.parentNode.insertBefore(P,m)}
 }
 evict();var tb=big();if(M&&tb){if(tb.nextElementSibling!==M)tb.parentNode.insertBefore(M,tb.nextSibling)}else{var f=ftr();if(M&&f&&f.previousElementSibling!==M&&!f.contains(M))f.parentNode.insertBefore(M,f)}
 if(!HB){var h1=[].filter.call(document.querySelectorAll('h1'),function(x){return !P.contains(x)&&!(M&&M.contains(x))&&vis(x)&&x.textContent.trim().length>30})[0];
  if(h1&&P.parentNode){var b=h1;while(b.parentElement&&b.parentElement!==P.parentNode)b=b.parentElement;
   if(b.parentElement===P.parentNode&&b!==P&&(P.compareDocumentPosition(b)&4)){var d=b.getBoundingClientRect().top-P.getBoundingClientRect().bottom,bh=b.getBoundingClientRect().height;if(d>-50&&d<700&&bh<1100){HB=b;var hr=P.querySelector('.epp-hero');if(hr)hr.style.display='none';var hx=P.querySelector('.epp-hide');if(hx)hx.remove()}}}}
 var gd=document.querySelector('.epux2-how');var st=P.querySelector('.epp-steps');if(st&&gd&&vis(gd))st.style.display='none';
 if(HB&&document.contains(HB)&&HB.nextElementSibling!==P)HB.parentNode.insertBefore(P,HB.nextSibling);
}catch(e){}}

function ux(){try{
 var phone=innerWidth<700;
 [].forEach.call(document.querySelectorAll('header,#hdr,.hdr,.top,.topbar,.cmd,.app-header,.site-header'),function(h){if(!vis(h))return;var cs=getComputedStyle(h);if(phone&&(cs.position==='sticky'||cs.position==='fixed')&&h.getBoundingClientRect().height>innerHeight*0.28){h.setAttribute('data-epp-unstick',cs.position);h.style.setProperty('position','relative','important');h.style.setProperty('top','auto','important')}else if(!phone&&h.hasAttribute('data-epp-unstick')){h.style.removeProperty('position');h.style.removeProperty('top');h.removeAttribute('data-epp-unstick')}});
 [].forEach.call(document.querySelectorAll('button,[role=button]'),function(b){if((b.innerText||'').trim()||b.getAttribute('aria-label')||b.title)return;var c=(b.className+' '+b.id).toLowerCase();var l=/burger|menu|hamb|nav/.test(c)||b.closest('header,.hdr,#hdr')?'Menu':/close|x-btn|dismiss/.test(c)?'Close':/search/.test(c)?'Search':/share/.test(c)?'Share':/setting|gear/.test(c)?'Settings':/del|trash|remove/.test(c)?'Delete':/edit/.test(c)?'Edit':'';if(l)b.setAttribute('aria-label',l)});
 [].forEach.call(document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea'),function(i){if(i.getAttribute('aria-label')||i.placeholder||(i.id&&document.querySelector('label[for="'+i.id+'"]'))||i.closest('label'))return;var t='';var pv=i.previousElementSibling;if(pv&&pv.tagName!=='INPUT')t=(pv.innerText||'').trim();if(!t){var td=i.closest('td');if(td){var tb=td.closest('table'),ix=[].indexOf.call(td.parentElement.children,td),th=tb&&tb.querySelectorAll('thead th')[ix];if(th)t=(th.innerText||'').trim()}}if(!t&&i.parentElement)t=(i.parentElement.innerText||'').trim().split('\n')[0];if(t&&t.length<60)i.setAttribute('aria-label',t)});
 if(![].some.call(document.querySelectorAll('h1'),function(x){return !P.contains(x)&&vis(x)})){var hh=P.querySelector('h2.epp-h');if(hh&&vis(hh)){var h1=document.createElement('h1');h1.className=hh.className;h1.innerHTML=hh.innerHTML;hh.parentNode.replaceChild(h1,hh)}}
}catch(e){}}
function tool(){var b2=big();if(b2)return b2;var n=P.nextElementSibling;while(n&&(n===M||!vis(n)))n=n.nextElementSibling;return n}
P.addEventListener('click',function(ev){var b=ev.target.closest('[data-epp]');if(!b)return;var k=b.getAttribute('data-epp');
 if(k==='start'){var t=tool();if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}
 if(k==='plans'){var f=document.querySelector('#pricing,#plans,[id^="pricing"],section.pricing');if(!f){var hs=document.querySelectorAll('h2,h3');for(var i=0;i<hs.length;i++){if(/pric|plans/i.test(hs[i].textContent)&&!P.contains(hs[i])){f=hs[i];break}}}if(f)f.scrollIntoView({behavior:'smooth',block:'start'})}
 if(k==='hide'){var mn=P.classList.toggle('epp-min');b.textContent=mn?'Show more':'Hide';try{localStorage.setItem(KEY,mn?'1':'0')}catch(e){}}
});
if(M)M.addEventListener('click',function(ev){var b=ev.target.closest('[data-epp="start"]');if(b){var t=tool();if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}});
if(P.querySelector('.epp-hero')){var hb=document.createElement('button');hb.type='button';hb.className='epp-hide';hb.setAttribute('data-epp','hide');hb.textContent='Hide';P.appendChild(hb);
try{if(localStorage.getItem(KEY)==='1'){P.classList.add('epp-min');hb.textContent='Show more'}}catch(e){}}
var C=M&&M.querySelector('.epp-calc');if(C){var s=+C.getAttribute('data-epps'),r=+C.getAttribute('data-eppr');
 var calc=function(){var g=function(k){return Math.max(0,+C.querySelector('[data-eppk="'+k+'"]').value||0)};var hrs=g('h')*52*s;var usd=hrs*g('w')+g('l')*12*r;
  C.querySelector('[data-eppo="hrs"]').textContent=Math.round(hrs).toLocaleString('en-US');C.querySelector('[data-eppo="usd"]').textContent='$'+Math.round(usd).toLocaleString('en-US')};
 C.addEventListener('input',calc);calc()}
place();ux();var n=0,iv=setInterval(function(){place();if(n%5===4)ux();if(++n>25)clearInterval(iv)},400);window.addEventListener('resize',function(){clearTimeout(window.__eppR);window.__eppR=setTimeout(ux,300)});try{new MutationObserver(evict).observe(P,{childList:true});if(M)new MutationObserver(evict).observe(M,{childList:true})}catch(e){}
window.addEventListener('load',place);
})();</script>"""

block = ('<!--EP-PITCH82-->\n<section id="ep-pitch" class="epp"%s aria-label="Why use %s">%s</section>\n'
         '<section id="ep-pitch-more" class="epp" aria-label="%s savings and questions">%s</section>\n%s\n<!--/EP-PITCH82-->'
         % (' data-after="hero"' if show.get("after") == "hero" else "", e(name), "".join(top), e(name), "".join(more), JS)) if (top or more) else ""
s = re.sub(r"<!--EP-PITCH82-->.*?<!--/EP-PITCH82-->\n?", "", s, flags=re.S)
s = re.sub(r'<style id="epp-css">.*?</style>', "", s, flags=re.S)
s = re.sub(r'<script type="application/ld\+json" id="epp-faq">.*?</script>', "", s, flags=re.S)
if block:
    i = s.rfind("</body>")
    s = s[:i] + block + "\n" + s[i:]
    ld = ""
    if faq:
        ld = '<script type="application/ld+json" id="epp-faq">%s</script>' % json.dumps(
            {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]},
            ensure_ascii=False).replace("</", "<\\/")
    s = s.replace("</head>", CSS + ld + "</head>", 1)
open(P, "w", encoding="utf-8").write(s)
print("EP-PITCH82", n, "parts:", ",".join(k for k in ("head", "why", "steps", "calc", "faq") if show[k] and (k != "calc" or k and c.get("calc"))))
