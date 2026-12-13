# Round 4 partner-page upgrade for the newer EverProsperous sites (runs after portal74.py). Idempotent.
#  • "Find anything fast" index on the first tab: one tap to every contract, guide and promo material
#  • Posters & signs: 11x17 poster, A3 poster, fold-over table tent, tear-off notice-board sign
import re, sys
P = sys.argv[1] if len(sys.argv) > 1 else "public/ep-partner.html"
h = open(P, encoding="utf-8").read()
if "EP-PORTAL75" in h:
    print("portal75 already applied"); sys.exit(0)
assert "EP-PORTAL74" in h, "portal74 first"

IDX = ('<div class="card" id="epFind" style="margin-bottom:16px"><h2 style="margin:0 0 4px">Find anything fast</h2>'
 '<p class="mute small" style="margin:0 0 12px">Everything partners and VIP influencers get, in one place. Tap a box to jump straight there.</p>'
 '<div class="ep-find">'
 + "".join('<button type="button" class="ep-fi" data-go="%s"%s><b>%s</b><span>%s</span></button>' % (t, (' data-sub="%s"' % s) if s else "", a, b) for t, s, a, b in [
   ("join", "", "Sign the agreement", "Read and e-sign the Partner Agreement"),
   ("vip", "", "VIP influencers (30%)", "Apply, proof tokens and your audience code"),
   ("docs", "", "Contracts & guides", "Signed copy, VIP addendum and the program guides"),
   ("tax", "", "Tax form", "W-9 or W-8BEN, step by step"),
   ("dash", "", "Dashboard & links", "Earnings, payouts and your referral links"),
   ("kit", "k-train", "Training guide", "How to earn, module by module"),
   ("kit", "k-msg", "Ready-made messages", "Emails, posts, DMs, scripts and replies"),
   ("kit", "k-links", "Links & QR codes", "A tracked link and QR for every tool"),
   ("kit", "k-gfx", "Social images", "7 sizes for every network"),
   ("kit", "k-logo", "Logos, badges & banner", "Badges and an email banner"),
   ("kit", "k-plan", "30-day plan", "A simple day-by-day launch plan"),
   ("handouts", "", "Handouts & flyers", "Customer sheets and a flyer per tool"),
   ("handouts", "epPosters", "Posters & signs", "Big posters, table tents, tear-off signs"),
 ])
 + '</div></div>')
CSS = ('<style id="ep-p75">.ep-find{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:10px}'
 '.ep-fi{display:flex;flex-direction:column;gap:3px;text-align:left;padding:12px 14px;border:1px solid #E5E7EB;border-radius:12px;background:#fff;cursor:pointer;font:inherit;color:inherit;min-height:64px}'
 '.ep-fi:hover,.ep-fi:focus-visible{border-color:#2563EB;background:#EFF6FF}.ep-fi b{font-size:14px}.ep-fi span{font-size:12.5px;color:#475569}</style>')
POST = ('<div class="card" id="epPosters" style="margin-top:16px"><div class="row" style="justify-content:space-between;align-items:end">'
 '<div><h2>Posters & signs</h2><p class="mute small" style="margin:4px 0 0">Large-format prints with your QR code and link built in — for shop windows, break rooms, trade-show tables and community boards. Your FTC disclosure line is included.</p></div>'
 '<div class="row"><label class="f" style="min-width:min(100%,260px)">App<select id="poApp"></select></label>'
 '<button class="btn pri" data-po="tab">Poster 11×17 in</button><button class="btn" data-po="a3">Poster A3</button>'
 '<button class="btn" data-po="tent">Table tent (fold in half)</button><button class="btn" data-po="tear">Tear-off notice-board sign</button></div></div></div>')

# 1. index on the first tab, styles in <head>
a = '<div class="card" id="startHere" style="margin-bottom:16px"></div>'
if a in h: h = h.replace(a, a + IDX, 1)
else:
    h, k = re.subn(r'(<section class="tab[^"]*" id="t-program">)', lambda m: m.group(1) + IDX, h, count=1); assert k == 1
h = h.replace("</head>", CSS + "</head>", 1)
# 2. posters card after the flyer card
a = '<button class="btn" id="flHalf">Half-page cards (2 per sheet)</button></div></div></div>'
assert h.count(a) == 1; h = h.replace(a, a + POST)
# 3. poster select joins the app lists
a = "['swApp','gApp','flApp'].forEach(function(id){var el=$('#'+id);"
assert h.count(a) == 1; h = h.replace(a, "['swApp','gApp','flApp','poApp'].forEach(function(id){var el=$('#'+id);")
# 4. poster builders + jump-to-section, next to the flyer code
JS = r"""
/* EP-PORTAL75 posters & signs */
function poHtml(kind,a,q,qs,link){var vip=(typeof isVip==='function'&&isVip()&&P&&P.vip&&P.vip.promo_code)?'<p class="po-code">Use code <b>'+esc(P.vip.promo_code)+'</b> for your discount</p>':'';
 var disc='<p class="po-disc">I may earn a commission if you subscribe through this link or code. It costs you nothing extra.</p>',p0=a.plans[0],price='Free to start · '+esc(p0.name)+' $'+p0.price+'/mo';
 if(kind==='tent'){var panel='<div class="tp"><p class="po-brand">EverProsperous</p><h2>'+esc(a.short)+'</h2><p>'+esc(a.tag)+'</p><div class="po-qr">'+q+'</div><p class="po-cta">Scan to try it free</p>'+vip+'<p class="po-price">'+price+'</p></div>';
  return '<style>@page{size:letter portrait;margin:.4in}.pg{max-width:none!important;padding:0!important}.pg>.bar{display:none}.tent{height:10.1in;display:grid;grid-template-rows:1fr 1fr}.tp{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:.3in;border-bottom:1px dashed #94A3B8}.tp:first-child{transform:rotate(180deg)}.tp h2{font-size:34px;margin:4px 0}.po-brand{color:#2563EB;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin:0}.po-qr svg{width:2.1in;height:2.1in}.po-cta{font-weight:800;font-size:20px;margin:6px 0 2px}.po-price{color:#475569;margin:2px 0}.po-code{font-size:16px}.fold{font-size:11px;color:#94A3B8;text-align:center}</style><div class="tent">'+panel+panel+'</div><p class="fold">Fold along the dashed line so both sides face out.</p>'+disc;}
 if(kind==='tear'){var tab='<div class="tt"><div>'+qs+'</div><span>'+esc(a.short)+'</span></div>',tabs='';for(var i=0;i<8;i++)tabs+=tab;
  return '<style>@page{size:letter portrait;margin:.4in}.pg{max-width:none!important;padding:0!important}.pg>.bar{display:none}.po-brand{color:#2563EB;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin:0}.top{text-align:center;padding:.2in .3in}.top h1{font-size:40px;margin:6px 0}.top .lead{font-size:20px;margin:0 0 10px}.top ul{display:inline-block;text-align:left;font-size:16px}.po-qr svg{width:2.4in;height:2.4in}.po-cta{font-weight:800;font-size:22px;margin:4px 0}.tear{display:grid;grid-template-columns:repeat(8,1fr);border-top:2px dashed #94A3B8;margin-top:.15in}.tt{border-right:1px dashed #94A3B8;height:2.2in;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6px 2px}.tt svg{width:.8in;height:.8in}.tt span{writing-mode:vertical-rl;transform:rotate(180deg);font-size:11px;font-weight:700}.po-disc{font-size:11px;color:#475569;text-align:center}.po-price{color:#475569}</style><div class="top"><p class="po-brand">EverProsperous</p><h1>'+esc(a.short)+'</h1><p class="lead">'+esc(a.tag)+'</p><ul>'+a.points.map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul><div class="po-qr">'+q+'</div><p class="po-cta">Scan to try it free</p>'+vip+'<p class="po-price">'+price+'</p></div>'+disc+'<div class="tear">'+tabs+'</div>';}
 var size=kind==='a3'?'A3 portrait':'11in 17in';
 return '<style>@page{size:'+size+';margin:.5in}.pg{max-width:none!important;padding:0!important}.pg>.bar{display:none}.po{min-height:15.4in;display:flex;flex-direction:column;align-items:center;text-align:center;border:10px solid #2563EB;border-radius:28px;padding:.6in .5in}.po-brand{color:#2563EB;font-weight:800;letter-spacing:.08em;text-transform:uppercase;font-size:24px;margin:0}.po h1{font-size:76px;line-height:1.05;margin:.2in 0 .1in}.po .lead{font-size:30px;margin:0 0 .25in}.po ul{text-align:left;font-size:24px;line-height:1.5;margin:0 0 .3in}.po-qr svg{width:4.6in;height:4.6in}.po-cta{font-size:40px;font-weight:800;margin:.1in 0}.po-link{font-size:15px;color:#475569;word-break:break-all;margin:.05in 0 .15in}.po-price{font-size:22px}.po-code{font-size:26px}.po-disc{font-size:13px;color:#475569;margin-top:auto}</style><div class="po"><p class="po-brand">EverProsperous</p><h1>'+esc(a.short)+'</h1><p class="lead">'+esc(a.tag)+'</p><ul>'+a.points.map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul><div class="po-qr">'+q+'</div><p class="po-cta">Scan to try it free</p><p class="po-link">'+esc(link)+'</p>'+vip+'<p class="po-price">'+price+'</p>'+disc+'</div>';}
function openPoster(kind){var a=LIB.apps[+($('#poApp')&&$('#poApp').value)||0],link=myLink(a);qrLib().then(function(){return [qrSvg(link,kind==='tab'||kind==='a3'?440:240),qrSvg(link,90)]},function(){return ['','']}).then(function(q){printDoc(a.name+' '+({tab:'poster 11x17',a3:'poster A3',tent:'table tent',tear:'tear-off sign'})[kind],poHtml(kind,a,q[0],q[1],link))})}
document.addEventListener('click',function(e){var b=e.target.closest('[data-po]');if(b){e.preventDefault();openPoster(b.dataset.po)}var s=e.target.closest('[data-sub]');if(s){var id=s.dataset.sub;var jump=function(){var t=document.getElementById(id);if(!t)return;if(t.tagName==='DETAILS')t.open=true;var off=0;document.querySelectorAll('header,nav,#tabs,.top').forEach(function(x){var c=getComputedStyle(x);if(c.position==='sticky'||c.position==='fixed')off=Math.max(off,x.getBoundingClientRect().bottom)});window.scrollTo(0,Math.max(0,t.getBoundingClientRect().top+window.scrollY-off-10))};setTimeout(jump,250);setTimeout(jump,800)}});
"""
a = "$('#flGo').onclick=function(){openFlyer(false)};$('#flHalf').onclick=function(){openFlyer(true)};"
assert h.count(a) == 1; h = h.replace(a, a + JS)
open(P, "w", encoding="utf-8").write(h)
print("portal75 ok")
