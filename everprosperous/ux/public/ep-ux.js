/* EverProsperous — easier-to-use layer (all 16 sites). Reorganizes, never removes:
   • top bar: Download + Sign in stay visible; Share, Gift, Settings, Help and Developer move into a labeled “More” menu
   • labels stay visible on phones; cut-off menus scroll with arrow buttons
   • “How it works” strip under the main headline (from the app’s own manual steps)
   • tap-to-explain help on technical words (the original words stay) */
(function () {
  "use strict";
  if (window.EPUX) return;
  var CSS = "" +
    ".epux-more{position:relative;display:inline-flex}" +
    ".epux-more>.epux-mbtn{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px;border:1px solid #E5E7EB;border-radius:9px;background:#fff;color:#0F172A;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer}" +
    ".epux-more>.epux-mbtn:hover{border-color:#CBD5E1}.epux-more>.epux-mbtn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2}" +
    ".epux-panel{position:absolute;right:0;top:calc(100% + 6px);min-width:230px;background:#fff;border:1px solid #E5E7EB;border-radius:12px;box-shadow:0 14px 40px rgba(15,23,42,.16);padding:6px;z-index:1000;display:none;flex-direction:column;gap:2px}" +
    ".epux-more.open .epux-panel{display:flex}" +
    ".epux-panel .ux-b{width:100%!important;justify-content:flex-start!important;gap:10px!important;height:auto!important;min-height:40px;padding:8px 10px!important;border:0!important;background:none!important;border-radius:8px!important;color:#0F172A!important;font:500 14px Inter,system-ui,sans-serif!important;text-align:left}" +
    ".epux-panel .ux-b:hover,.epux-panel .ux-b:focus-visible{background:#F1F5F9!important}" +
    ".epux-panel .ux-b .ux-l,.epux-panel .ux-b>span{display:block!important}.epux-panel .ux-b .epux-hint{display:block!important;margin-top:1px}" +
    ".epux-panel .epux-hint{display:block;font-size:12px;color:#64748B;font-weight:400}" +
    ".epux-panel hr{border:0;border-top:1px solid #E5E7EB;margin:4px 2px}" +
    "@media (max-width:720px){.ux-ctl .ux-b.ux-keep .ux-l{display:inline!important}.ux-ctl .ux-b.ux-keep{width:auto!important;padding:0 10px!important}}" +
    "@media (max-width:380px){.ux-ctl .ux-b.ux-keep{padding:0 8px!important;font-size:12.5px}.epux-more>.epux-mbtn{padding:0 9px}}" +
    ".epux-sx{position:relative}.epux-sx-btn{position:absolute;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:999px;border:1px solid #E5E7EB;background:#fff;color:#0F172A;box-shadow:0 2px 8px rgba(15,23,42,.12);display:none;align-items:center;justify-content:center;cursor:pointer;z-index:5;font:700 14px/1 system-ui;padding:0}" +
    ".epux-sx-btn.l{left:2px}.epux-sx-btn.r{right:2px}.epux-sx.can-l .epux-sx-btn.l,.epux-sx.can-r .epux-sx-btn.r{display:flex}" +
    ".epux-how{max-width:1180px;margin:18px auto 8px;padding:0 clamp(14px,3vw,28px)}" +
    ".epux-how-in{border:1px solid #E5E7EB;border-radius:14px;background:#fff;padding:16px 18px}" +
    ".epux-how h2{font:700 17px/1.3 Inter,system-ui,sans-serif!important;color:#0F172A!important;margin:0 0 4px!important;letter-spacing:0!important}.epux-how .sub{color:#475569!important;font:14px/1.5 Inter,system-ui,sans-serif!important;margin:0 0 12px!important;max-width:none!important}" +
    ".epux-how ol{list-style:none;margin:0;padding:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));counter-reset:s}" +
    ".epux-how li{counter-increment:s;display:flex;gap:10px;align-items:flex-start;font:14px/1.45 Inter,system-ui,sans-serif!important;color:#0F172A!important;margin:0!important}" +
    ".epux-how li:before{content:counter(s);flex:none;width:26px;height:26px;border-radius:999px;background:#EFF6FF;color:#1D4ED8;font-weight:700;display:grid;place-items:center;font-size:13px}" +
    ".epux-how .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.epux-how .row button{border:1px solid #E5E7EB;background:#fff;border-radius:9px;padding:7px 12px;font:600 13px Inter,system-ui,sans-serif;color:#0F172A;cursor:pointer}.epux-how .row button.p{background:#2563EB;border-color:#2563EB;color:#fff}" +
    ".epux-how .x{float:right;border:0;background:none;color:#64748B;cursor:pointer;font-size:18px;line-height:1;padding:2px 4px}" +
    ".epux-term{text-decoration:underline dotted #94A3B8;text-underline-offset:3px;cursor:help;white-space:nowrap}" +
    ".epux-tip{position:absolute;z-index:2147483000;max-width:min(300px,calc(100vw - 24px));background:#0F172A;color:#fff;border-radius:10px;padding:9px 12px;font:13.5px/1.45 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(15,23,42,.25)}" +
    ".epux-tip b{display:block;margin-bottom:2px}" +
    "@media (max-width:480px){.ux-pc .ux-pc-main>p.epux-clamp{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.epux-readmore{border:0;background:none;color:#2563EB;font:600 13px Inter,system-ui,sans-serif;padding:0;margin:-4px 0 8px;cursor:pointer}}" +
    "@media (min-width:481px){.epux-readmore{display:none}}" +
    "@media print{.epux-how,.epux-more,.epux-tip{display:none!important}}";
  var st = document.createElement("style"); st.id = "epux-css"; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);

  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function key(combo) { var k = combo.split("+").pop(); (document.body || document.documentElement).dispatchEvent(new KeyboardEvent("keydown", { key: k, code: "Key" + k.toUpperCase(), ctrlKey: true, altKey: true, bubbles: true })); }

  /* ---------- 1. Top bar “More” menu ---------- */
  var MOVE = { share: "Share this site", gift: "Give a gift membership", settings: "Settings", dev: "Developer" };
  var HINT = { share: "Email, text or social media", gift: "Send a paid plan as a present", settings: "Theme, text size, saving", dev: "Owner tools and console" };
  function moreMenu() {
    var ctl = $(".ux-bar .ux-ctl"); if (!ctl) return;
    var wrap = $(".epux-more", ctl);
    if (!wrap) {
      wrap = document.createElement("div"); wrap.className = "epux-more";
      wrap.innerHTML = '<button type="button" class="epux-mbtn" aria-haspopup="true" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>More</span></button><div class="epux-panel" role="menu"></div>';
      ctl.appendChild(wrap);
      var btn = $(".epux-mbtn", wrap);
      btn.addEventListener("click", function (e) { e.stopPropagation(); var o = !wrap.classList.contains("open"); wrap.classList.toggle("open", o); btn.setAttribute("aria-expanded", o); });
      document.addEventListener("click", function (e) { if (!wrap.contains(e.target) || e.target.closest(".epux-panel .ux-b,.epux-panel [data-epux]")) { wrap.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); } }, true);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") wrap.classList.remove("open"); });
      var help = document.createElement("button"); help.type = "button"; help.className = "ux-b"; help.setAttribute("data-epux", "help");
      help.innerHTML = '<svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17h.01"/></svg><span>Help &amp; user manual<span class="epux-hint">Step-by-step guide, shortcuts, FAQ</span></span>';
      help.addEventListener("click", function () { key("Ctrl+Alt+h"); });
      $(".epux-panel", wrap).appendChild(help);
      var partner = document.createElement("a"); partner.className = "ux-b"; partner.href = "/ep-partner.html"; partner.setAttribute("data-epux", "partner"); partner.style.textDecoration = "none";
      partner.innerHTML = '<svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2"><path d="M16 11a4 4 0 1 0-8 0M3 21a9 9 0 0 1 18 0"/></svg><span>Partner Program (earn 30%)<span class="epux-hint">Join, your link, earnings</span></span>';
      $(".epux-panel", wrap).appendChild(partner);
      var hr = document.createElement("hr"); $(".epux-panel", wrap).appendChild(hr);
    }
    var panel = $(".epux-panel", wrap), hr = $("hr", panel);
    Object.keys(MOVE).forEach(function (a) {
      var b = $('.ux-b[data-ux-a="' + a + '"]', ctl);
      if (!b || panel.contains(b)) return;
      var l = $(".ux-l", b); if (!l) { l = document.createElement("span"); l.className = "ux-l"; b.appendChild(l); }
      l.innerHTML = esc(MOVE[a]) + '<span class="epux-hint">' + esc(HINT[a]) + "</span>";
      b.setAttribute("role", "menuitem");
      if (a === "dev") panel.appendChild(b); else panel.insertBefore(b, hr);
    });
  }

  /* ---------- 2. cut-off horizontal menus scroll, with arrows ---------- */
  function scrollers() {
    $$("header nav, header .nav, header [role=tablist], .tabs, nav").forEach(function (n) {
      if (n.dataset.epuxSx || n.closest(".epux-panel,.ux-ov")) return;
      var cs = getComputedStyle(n);
      if (n.scrollWidth <= n.clientWidth + 4 || cs.display === "none") return;
      if (cs.flexWrap === "wrap") return;
      n.dataset.epuxSx = "1";
      if (cs.overflowX === "hidden" || cs.overflowX === "visible") { n.style.overflowX = "auto"; n.style.scrollbarWidth = "none"; }
      var host = n.parentNode; if (getComputedStyle(host).position === "static") host.style.position = "relative";
      host.classList.add("epux-sx");
      var l = document.createElement("button"), r = document.createElement("button");
      l.type = r.type = "button"; l.className = "epux-sx-btn l"; r.className = "epux-sx-btn r"; l.textContent = "‹"; r.textContent = "›"; l.setAttribute("aria-label", "Scroll menu left"); r.setAttribute("aria-label", "Scroll menu right");
      var top = n.offsetTop + n.offsetHeight / 2; l.style.top = r.style.top = top + "px";
      host.appendChild(l); host.appendChild(r);
      var upd = function () { host.classList.toggle("can-l", n.scrollLeft > 4); host.classList.toggle("can-r", n.scrollLeft + n.clientWidth < n.scrollWidth - 4); };
      l.onclick = function () { n.scrollBy({ left: -n.clientWidth * 0.7, behavior: "smooth" }); };
      r.onclick = function () { n.scrollBy({ left: n.clientWidth * 0.7, behavior: "smooth" }); };
      n.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
    });
  }

  /* ---------- 3. “How it works” strip ---------- */
  function howItWorks() {
    if ($(".epux-how")) return;
    var C = window.UX_CFG || {}, steps = (C.manual && C.manual.steps) || [];
    if (steps.length < 2) return;
    try { if (localStorage.getItem("epux_how_hidden") === "1") return; } catch (e) {}
    var h1 = $("main h1") || $("h1"); if (!h1) return;
    if (h1.closest(".ux-promo,.ux-ov")) return;
    // the hero = the largest block around the main headline that holds no other section heading
    var sec = h1;
    var cnt = function (n) { return n.querySelectorAll("h1,h2").length + (n.matches("h1,h2") ? 1 : 0); };
    while (sec.parentElement && sec.parentElement !== document.body && !sec.parentElement.matches("main,.view,[class~=view]") && cnt(sec.parentElement) <= cnt(sec)) sec = sec.parentElement;
    if (!sec.parentNode) return;
    var d = document.createElement("section"); d.className = "epux-how"; d.setAttribute("aria-label", "How it works");
    d.innerHTML = '<div class="epux-how-in"><button class="x" type="button" aria-label="Hide this guide" title="Hide">×</button><h2>How it works</h2><p class="sub">' + esc(C.name || "This app") + " in " + steps.length + " simple steps — free to start, no download needed.</p><ol>" + steps.map(function (s) { return "<li><span>" + esc(s) + "</span></li>"; }).join("") + '</ol><div class="row"><button type="button" class="p" data-epux="start">Start now — it’s free</button><button type="button" data-epux="manual">Read the full guide</button></div></div>';
    sec.parentNode.insertBefore(d, sec.nextSibling);
    $(".x", d).onclick = function () { d.remove(); try { localStorage.setItem("epux_how_hidden", "1"); } catch (e) {} };
    $('[data-epux="manual"]', d).onclick = function () { key("Ctrl+Alt+h"); };
    $('[data-epux="start"]', d).onclick = function () {
      var go = $('.ux-promo [data-pr="go"]'); if (go) { go.click(); return; }
      var cta = $$("main a, main button").find(function (b) { return /get started|start free|try it|start now|create/i.test(b.textContent) && !d.contains(b); });
      if (cta) cta.click(); else window.scrollTo({ top: d.offsetTop + d.offsetHeight, behavior: "smooth" });
    };
  }

  /* ---------- 4. welcome box: shorter on phones (nothing removed) ---------- */
  function promo() {
    var p = $(".ux-pc .ux-pc-main > p"); if (!p || p.dataset.epux) return;
    p.dataset.epux = "1"; p.classList.add("epux-clamp");
    var b = document.createElement("button"); b.type = "button"; b.className = "epux-readmore"; b.textContent = "Read more";
    b.onclick = function () { var c = p.classList.toggle("epux-clamp"); b.textContent = c ? "Read more" : "Show less"; };
    p.parentNode.insertBefore(b, p.nextSibling);
  }

  /* ---------- 5. tap-to-explain words ---------- */
  var G = window.EPUX_GLOSSARY || {};
  var tip = null;
  function hideTip() { if (tip) { tip.remove(); tip = null; } }
  function showTip(el) {
    hideTip(); var t = G[el.dataset.term]; if (!t) return;
    tip = document.createElement("div"); tip.className = "epux-tip"; tip.setAttribute("role", "tooltip");
    tip.innerHTML = "<b>" + esc(el.textContent) + "</b>" + esc(t);
    document.body.appendChild(tip);
    var r = el.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - w - 8)) + "px";
    tip.style.top = (window.scrollY + r.bottom + 6) + "px";
  }
  document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest(".epux-term"); if (t) { e.preventDefault(); e.stopPropagation(); if (tip && tip._for === t) { hideTip(); return; } showTip(t); tip._for = t; } else hideTip(); }, true);
  document.addEventListener("mouseover", function (e) { var t = e.target.closest && e.target.closest(".epux-term"); if (t && matchMedia("(hover:hover)").matches) { showTip(t); tip._for = t; } });
  document.addEventListener("mouseout", function (e) { if (e.target.closest && e.target.closest(".epux-term") && matchMedia("(hover:hover)").matches) hideTip(); });
  window.addEventListener("scroll", hideTip, { passive: true });
  var used = {};
  function glossary(root) {
    var terms = Object.keys(G).filter(function (k) { return !used[k]; }).sort(function (a, b) { return b.length - a.length; });
    if (!terms.length) return;
    var re = new RegExp("\\b(" + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")\\b", "i");
    $$("h1,h2,h3,p,li", root).forEach(function (el) {
      if (el.closest("input,textarea,select,[contenteditable],form,.paper,.ux-ov,.epux-tip,.epux-panel,.epaff-sync,.epaff-join,button,a,label,.no-epux")) return;
      var sec = el.closest("section"); if (sec && sec.querySelector("input,textarea,select")) return;
      if (el.textContent.trim().length < 40) return; // short labels and chips stay as they are
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (tn) {
        if (tn.parentNode.closest(".epux-term,a,button")) return;
        var m = tn.nodeValue.match(re); if (!m) return;
        var k = terms.find(function (t) { return t.toLowerCase() === m[1].toLowerCase(); }); if (!k || used[k]) return;
        used[k] = 1;
        var after = tn.splitText(m.index), rest = after.splitText(m[1].length);
        var s = document.createElement("span"); s.className = "epux-term"; s.tabIndex = 0; s.dataset.term = k; s.title = G[k]; s.textContent = after.nodeValue;
        after.parentNode.replaceChild(s, after);
      });
    });
  }


  /* ---------- 6. old built-in checkout → the real (Stripe) checkout ---------- */
  // The original page design had its own checkout window (Lemon Squeezy / Paddle) that was never connected.
  // Whenever any button opens it, close it and open the site's working secure checkout for the same plan.
  var bridging = false;
  function legacyCheckout() {
    if (bridging) return;
    var hit = $$("button,label,span").find(function (e) { var t = e.textContent.trim(); return (t === "Lemon Squeezy" || t === "Paddle") && e.offsetParent !== null && !e.closest(".epux-panel"); });
    if (!hit) return;
    var dlg = hit.closest(".modal,.md,.mdl,.overlay,[role=dialog],dialog,.sheet") || hit.parentNode;
    var C = window.UX_CFG || {}, P = C.plans || {};
    var txt = (($$(".on,.sel,.active,[aria-pressed=true],[aria-checked=true],input:checked", dlg).map(function (e) { return e.closest("label,button,div") || e; }).map(function (e) { return e.textContent; }).join(" ")) + " " + (dlg.querySelector("h2,h3") || {}).textContent).toLowerCase();
    var plan = P.business && P.business.name && txt.indexOf(String(P.business.name).toLowerCase()) >= 0 ? "business" : (P.pro ? "pro" : "business");
    bridging = true;
    var x = dlg.querySelector("[data-close],[aria-label='Close'],[aria-label='close'],.close,.x,.m-h .btn.icon");
    try { if (x) x.click(); else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); } catch (e) {}
    if (dlg.tagName === "DIALOG" && dlg.open) try { dlg.close(); } catch (e) {}
    setTimeout(function () {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-checkout", plan); b.style.display = "none";
      (document.querySelector("main") || document.body).appendChild(b); b.click(); b.remove();
      setTimeout(function () { bridging = false; }, 800);
    }, 120);
  }

  function run() { try { moreMenu(); } catch (e) {} try { scrollers(); } catch (e) {} try { howItWorks(); } catch (e) {} try { promo(); } catch (e) {} try { glossary(document.body); } catch (e) {} }
  function boot() {
    run(); setTimeout(run, 800); setTimeout(run, 2500);
    var pend = false;
    new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; try { moreMenu(); } catch (e) {} try { legacyCheckout(); } catch (e) {} }, 80); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "open", "hidden", "style"] });
    window.addEventListener("resize", function () { try { scrollers(); } catch (e) {} });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.EPUX = { run: run };
})();
