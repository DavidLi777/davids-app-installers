#!/usr/bin/env python3
# 1) public/kit/shell.js: developer-only links and buttons stay hidden unless the visitor is the site admin.
# 2) public/prem/prem.js: Plus/Pro tool cards keep the icon in its own column (never on top of the text),
#    whatever the host page's button styles are.
import os
out = []
p = "public/kit/shell.js"
if os.path.exists(p):
    s = open(p).read()
    if "/*devhide*/" not in s:
        s += r'''
/*devhide*/(function () {
  var d = document.documentElement;
  try {
    var st = document.createElement("style");
    st.textContent = 'html:not(.kit-admin) a[href="/developer"],html:not(.kit-admin) a[href^="/developer?"],html:not(.kit-admin) a[href^="/developer#"],html:not(.kit-admin) .dev-only,html:not(.kit-admin) [data-dev-only],html:not(.kit-admin) [data-devhide]{display:none!important}';
    (document.head || d).appendChild(st);
  } catch (e) { /* ignore */ }
  var RX = /^([^\w\s]{1,4}\s*)?(developer|developer dashboard|developer page|developer tools|developer settings|developer mode|developer panel|dev tools|dev mode|dev panel|dev)$/i;
  function mark() {
    var bs = document.querySelectorAll("button,a,[role=button],[role=tab],[role=menuitem],summary");
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i]; if (b.hasAttribute("data-devhide")) continue;
      var t = (b.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length < 32 && RX.test(t)) b.setAttribute("data-devhide", "");
    }
  }
  var q = 0;
  function sched() { if (q) return; q = 1; setTimeout(function () { q = 0; mark(); }, 400); }
  function admin(me) { if (me && me.isAdmin) d.classList.add("kit-admin"); }
  try { new MutationObserver(sched).observe(d, { childList: true, subtree: true }); } catch (e) { /* ignore */ }
  sched();
  if (window.KIT && window.KIT.loaded) admin(window.KIT.me);
  window.addEventListener("kit:member", function (ev) { admin(ev.detail); });
})();
'''
        open(p, "w").write(s); out.append("devhide")
p = "public/prem/prem.js"
if os.path.exists(p):
    s = open(p).read()
    if "/*cardfix*/" not in s:
        css = (".pm-card{display:grid!important;grid-template-columns:36px minmax(0,1fr)!important;column-gap:12px!important;"
               "align-items:start!important;justify-items:stretch!important;text-align:left!important;white-space:normal!important}"
               ".pm-card>.pm-ic{position:static!important;grid-column:1!important;grid-row:1!important;width:36px!important;"
               "font-size:26px!important;line-height:1.2!important;margin:0!important;transform:none!important;text-align:center!important}"
               ".pm-card>.pm-ct{position:static!important;grid-column:2!important;grid-row:1!important;min-width:0!important;margin:0!important;padding:0!important}"
               ".pm-card>.pm-tag{position:absolute!important;top:10px!important;right:10px!important}"
               ".pm-card b{padding-right:70px!important;margin-top:0!important}")
        s += "\n/*cardfix*/(function(){try{var st=document.createElement('style');st.textContent='" + css + "';(document.head||document.documentElement).appendChild(st)}catch(e){}})();\n"
        open(p, "w").write(s); out.append("cardfix")
print("FIX3", ",".join(out) or "none")
