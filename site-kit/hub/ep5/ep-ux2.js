/* EverProsperous — easier-to-use layer for the newer sites. Reorganizes, never removes:
   • "Start here" strip under the main headline, built from the page itself (example data, where to start,
     where to save / print / export, the full guide) plus quick links to every main section
   • cut-off horizontal menus and tab rows scroll, with arrow buttons
   • tap-to-explain help on technical words (the original words stay) */
(function () {
  "use strict";
  if (window.EPUX2) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var css = document.createElement("style");
  css.textContent =
    ".epux2-how{max-width:1180px;margin:14px auto 10px;padding:0 16px;box-sizing:border-box;font:14px/1.5 Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:#0F172A}" +
    ".epux2-how .in{position:relative;background:#fff;border:1px solid #E5E7EB;border-radius:14px;padding:16px 18px;box-shadow:0 1px 2px rgba(15,23,42,.04)}" +
    ".epux2-how h2{margin:0 0 2px;font-size:17px;font-weight:700;letter-spacing:-.01em}.epux2-how .sub{margin:0 0 12px;color:#475569;font-size:13.5px}" +
    ".epux2-how ol{list-style:none;margin:0;padding:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr))}" +
    ".epux2-how li{display:flex;gap:10px;align-items:flex-start;border:1px solid #E5E7EB;border-radius:11px;padding:11px 12px;background:#F8FAFC;min-width:0}" +
    ".epux2-how li .n{flex:none;width:24px;height:24px;border-radius:999px;background:#2563EB;color:#fff;font-weight:700;font-size:12.5px;display:grid;place-items:center}" +
    ".epux2-how li b{display:block;font-size:14px}.epux2-how li span{display:block;color:#475569;font-size:12.5px;overflow-wrap:anywhere}" +
    ".epux2-how li button{margin-top:7px;border:1px solid #BFDBFE;background:#EFF6FF;color:#1D4ED8;border-radius:8px;padding:5px 10px;font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer}" +
    ".epux2-how li button:hover{background:#DBEAFE}" +
    ".epux2-how .jump{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;align-items:center}.epux2-how .jump em{font-style:normal;color:#64748B;font-size:12.5px;margin-right:2px}" +
    ".epux2-how .jump button{border:1px solid #E5E7EB;background:#fff;color:#0F172A;border-radius:999px;padding:4px 11px;font:500 12.5px Inter,system-ui,sans-serif;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".epux2-how .jump button:hover{border-color:#2563EB;color:#1D4ED8}" +
    ".epux2-how .x{position:absolute;top:8px;right:8px;width:30px;height:30px;border:0;border-radius:8px;background:none;color:#64748B;font-size:20px;cursor:pointer}.epux2-how .x:hover{background:#F1F5F9}" +
    ".epux2-sx{position:relative}.epux2-sx-btn{position:absolute;transform:translateY(-50%);width:28px;height:28px;border-radius:999px;border:1px solid #E5E7EB;background:#fff;color:#0F172A;font:700 16px/1 system-ui;box-shadow:0 2px 8px rgba(15,23,42,.12);cursor:pointer;z-index:5;display:none;align-items:center;justify-content:center}" +
    ".epux2-sx-btn.l{left:2px}.epux2-sx-btn.r{right:2px}.epux2-sx.can-l>.epux2-sx-btn.l,.epux2-sx.can-r>.epux2-sx-btn.r{display:flex}" +
    ".epux-term{border-bottom:1.5px dotted #2563EB;cursor:help}.epux-term:focus-visible{outline:2px solid #2563EB;outline-offset:2px;border-radius:3px}" +
    ".epux-tip{position:absolute;z-index:2147483005;max-width:min(320px,calc(100vw - 16px));background:#0F172A;color:#F8FAFC;border-radius:10px;padding:9px 12px;font:13px/1.45 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(15,23,42,.3)}.epux-tip b{display:block;margin-bottom:2px;color:#93C5FD}" +
    "@media print{.epux2-how,.epux2-sx-btn,.epux-tip{display:none!important}.epux-term{border:0}}";
  document.head.appendChild(css);

  var NAME = (function () { try { return localStorage.getItem("ep_site_name") || ""; } catch (e) { return ""; } })() || document.title.split(/[—|–]/)[0].trim() || "This app";
  var vis = function (el) { if (!el || !el.isConnected) return false; var r = el.getBoundingClientRect(); return (r.width > 0 || r.height > 0) && getComputedStyle(el).visibility !== "hidden"; };
  var mine = ".eps,.eps-ov,.eps-strip,.eps-topbar,.epux2-how,.eppay-ov,.epaff-join,header,footer,dialog,[role=dialog],.modal,.overlay";
  var SKIP = /pricing|plans?\b|upgrade|faq|frequently|about|partner|affiliate|gift|donat|support|testimonial|contact|privacy|terms|follow|developer|why .*switch|what you get|questions/i;
  function scrollToEl(el) {
    var top = el.getBoundingClientRect().top + scrollY;
    var hdr = $$("header,.eps-strip").reduce(function (m, h) { var cs = getComputedStyle(h); return /sticky|fixed/.test(cs.position) ? Math.max(m, h.getBoundingClientRect().bottom) : m; }, 0);
    scrollTo({ top: Math.max(0, top - hdr - 12), behavior: "smooth" });
    el.setAttribute("tabindex", el.getAttribute("tabindex") || "-1"); try { el.focus({ preventScroll: true }); } catch (e) {}
  }
  var label = function (el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); };

  /* ---------- 1. "Start here" strip ---------- */
  function startHere() {
    if ($(".epux2-how")) return;
    try { if (localStorage.getItem("epux2_how_hidden") === "1") return; } catch (e) {}
    var h1 = $$("main h1, h1").find(function (h) { return vis(h) && !h.closest(mine); });
    if (!h1) return;
    var heads = $$("h2,h3").filter(function (h) { return vis(h) && !h.closest(mine) && label(h).length > 2 && label(h).length < 90 && !SKIP.test(label(h)) && !/\$\{/.test(label(h)); });
    var sample = $$("button,a").find(function (b) { return !b.closest(mine) && /(load|try|see).{0,30}(sample|example|demo)|sample data|example data|demo data/i.test(label(b)) && label(b).length < 80; });
    var formHead = heads.find(function (h) { var box = h.closest("section,article,.card,.panel,div"); return box && box.querySelector("input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea"); });
    var outHead = heads.find(function (h) { return /export|print|pdf|vault|ledger|history|records|report|register|archive|saved|log\b/i.test(label(h)); })
      || $$("button").find(function (b) { return !b.closest(mine) && vis(b) && /export|print|download (?:pdf|csv)|save as pdf/i.test(label(b)); });
    var steps = [];
    if (sample) steps.push(["See it in action", "Load ready-made example entries to see how everything works. Clear them any time.", "Load example data", function () { sample.click(); }]);
    if (formHead) steps.push(["Add your own", "Start in “" + label(formHead).slice(0, 60) + "” — everything saves on this device as you go.", "Take me there", function () { scrollToEl(formHead); }]);
    if (outHead) steps.push(["Save, print or export", outHead.tagName === "BUTTON" ? "Use “" + label(outHead).slice(0, 50) + "” to keep a copy, print it or send it on." : "Find everything you saved in “" + label(outHead).slice(0, 60) + "”, then print or export it.", "Show me", function () { scrollToEl(outHead); }]);
    steps.push(["Need a hand?", "The User's Manual explains every button, step by step. Press ? any time to open it.", "Open the guide", function () { if (window.EPSUITE && EPSUITE.manual) EPSUITE.manual(); }]);
    if (steps.length < 3) return;
    var jumps = []; heads.forEach(function (h) { if (h.tagName === "H2" && jumps.length < 9 && !jumps.some(function (j) { return label(j) === label(h); })) jumps.push(h); });
    var sec = h1, cnt = function (n) { return n.querySelectorAll("h1,h2").length + (n.matches("h1,h2") ? 1 : 0); };
    while (sec.parentElement && sec.parentElement !== document.body && !sec.parentElement.matches("main,[role=main]") && cnt(sec.parentElement) <= cnt(sec)) sec = sec.parentElement;
    if (!sec.parentNode || sec.closest("header")) return;
    var d = document.createElement("section"); d.className = "epux2-how"; d.setAttribute("aria-label", "Start here");
    d.innerHTML = '<div class="in"><button class="x" type="button" aria-label="Hide this guide" title="Hide this guide">×</button><h2>Start here</h2><p class="sub">' + esc(NAME) + " in " + steps.length + " easy steps — free to start, nothing to install.</p><ol>" +
      steps.map(function (s, i) { return '<li><i class="n">' + (i + 1) + "</i><div><b>" + esc(s[0]) + "</b><span>" + esc(s[1]) + '</span><button type="button" data-i="' + i + '">' + esc(s[2]) + "</button></div></li>"; }).join("") + "</ol>" +
      (jumps.length > 1 ? '<div class="jump"><em>Jump to:</em>' + jumps.map(function (h, i) { return '<button type="button" data-j="' + i + '" title="' + esc(label(h)) + '">' + esc(label(h).slice(0, 48)) + "</button>"; }).join("") + "</div>" : "") + "</div>";
    sec.parentNode.insertBefore(d, sec.nextSibling);
    $(".x", d).onclick = function () { d.remove(); try { localStorage.setItem("epux2_how_hidden", "1"); } catch (e) {} };
    $$("[data-i]", d).forEach(function (b) { b.onclick = function () { steps[+b.dataset.i][3](); }; });
    $$("[data-j]", d).forEach(function (b) { b.onclick = function () { var h = jumps[+b.dataset.j]; if (h && h.isConnected) scrollToEl(h); }; });
  }
  window.EPUX2_SHOW_START = function () { try { localStorage.removeItem("epux2_how_hidden"); } catch (e) {} startHere(); var d = $(".epux2-how"); if (d) scrollToEl(d); };

  /* ---------- 2. cut-off horizontal menus and tab rows scroll, with arrows ---------- */
  function scrollers() {
    $$("nav, [role=tablist], .tabs, .tab-row, .tabbar, .seg, .segmented").forEach(function (n) {
      if (n.dataset.epux2Sx || n.closest(".eps,.eps-ov,.eppay-ov,.epux2-how") || !vis(n)) return;
      var cs = getComputedStyle(n);
      if (n.scrollWidth <= n.clientWidth + 4 || cs.flexWrap === "wrap" || cs.display === "grid") return;
      n.dataset.epux2Sx = "1";
      if (cs.overflowX === "hidden" || cs.overflowX === "visible") { n.style.overflowX = "auto"; n.style.scrollbarWidth = "none"; }
      var host = n.parentNode; if (getComputedStyle(host).position === "static") host.style.position = "relative";
      host.classList.add("epux2-sx");
      var l = document.createElement("button"), r = document.createElement("button");
      l.type = r.type = "button"; l.className = "epux2-sx-btn l"; r.className = "epux2-sx-btn r"; l.textContent = "‹"; r.textContent = "›";
      l.setAttribute("aria-label", "Scroll left"); r.setAttribute("aria-label", "Scroll right");
      var place = function () { var t = n.offsetTop + n.offsetHeight / 2; l.style.top = r.style.top = t + "px"; };
      host.appendChild(l); host.appendChild(r); place();
      var upd = function () { host.classList.toggle("can-l", n.scrollLeft > 4); host.classList.toggle("can-r", n.scrollLeft + n.clientWidth < n.scrollWidth - 4); };
      l.onclick = function () { n.scrollBy({ left: -n.clientWidth * 0.7, behavior: "smooth" }); };
      r.onclick = function () { n.scrollBy({ left: n.clientWidth * 0.7, behavior: "smooth" }); };
      n.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", function () { place(); upd(); }); upd();
    });
  }

  /* ---------- 3. tap-to-explain words ---------- */
  var G = window.EPUX_GLOSSARY || {}, tip = null, used = {};
  function hideTip() { if (tip) { tip.remove(); tip = null; } }
  function showTip(el) {
    hideTip(); var t = G[el.dataset.term]; if (!t) return;
    tip = document.createElement("div"); tip.className = "epux-tip"; tip.setAttribute("role", "tooltip");
    tip.innerHTML = "<b>" + esc(el.textContent) + "</b>" + esc(t); tip._for = el;
    document.body.appendChild(tip);
    var r = el.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(scrollX + r.left, scrollX + document.documentElement.clientWidth - w - 8)) + "px";
    tip.style.top = (scrollY + r.bottom + 6) + "px";
  }
  document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest(".epux-term"); if (t) { e.preventDefault(); e.stopPropagation(); if (tip && tip._for === t) return hideTip(); showTip(t); } else hideTip(); }, true);
  document.addEventListener("keydown", function (e) { var t = e.target.closest && e.target.closest(".epux-term"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); showTip(t); } if (e.key === "Escape") hideTip(); });
  document.addEventListener("mouseover", function (e) { var t = e.target.closest && e.target.closest(".epux-term"); if (t && matchMedia("(hover:hover)").matches) showTip(t); });
  document.addEventListener("mouseout", function (e) { if (e.target.closest && e.target.closest(".epux-term") && matchMedia("(hover:hover)").matches) hideTip(); });
  addEventListener("scroll", hideTip, { passive: true });
  function glossary(root) {
    var terms = Object.keys(G).filter(function (k) { return !used[k]; }).sort(function (a, b) { return b.length - a.length; });
    if (!terms.length) return;
    var re = new RegExp("(^|[^A-Za-z0-9])(" + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")(?![A-Za-z0-9])", "i");
    $$("h2,h3,p,li", root).forEach(function (el) {
      if (el.closest("input,textarea,select,[contenteditable],form,.paper,.print,.doc,.preview,.eps-ov,.eppay-ov,.epux-tip,.eps-more-p,.epaff-join,button,a,label,table,.no-epux,[aria-hidden=true]")) return;
      var sec = el.closest("section"); if (sec && sec.querySelector("input,textarea,select")) return;
      if (label(el).length < 40) return; // short labels stay exactly as they are
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (tn) {
        if (!tn.parentNode || tn.parentNode.closest(".epux-term,a,button,code")) return;
        var m = tn.nodeValue.match(re); if (!m) return;
        var word = m[2], k = terms.find(function (t) { return t.toLowerCase() === word.toLowerCase(); }); if (!k || used[k]) return;
        used[k] = 1;
        var after = tn.splitText(m.index + m[1].length), rest = after.splitText(word.length);
        var s = document.createElement("span"); s.className = "epux-term"; s.tabIndex = 0; s.dataset.term = k; s.title = G[k]; s.textContent = after.nodeValue;
        after.parentNode.replaceChild(s, after);
      });
    });
  }

  function run() { try { scrollers(); } catch (e) {} try { startHere(); } catch (e) {} try { glossary(document.body); } catch (e) {} }
  function boot() { setTimeout(run, 600); setTimeout(run, 2200); addEventListener("resize", function () { try { scrollers(); } catch (e) {} }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.EPUX2 = { run: run };
})();
