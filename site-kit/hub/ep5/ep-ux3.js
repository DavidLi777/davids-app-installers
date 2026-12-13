/* EverProsperous — easier-to-use layer, round 3 (newer sites). Adds, never removes:
   • every field and icon button gets a spoken/hover name (from its column, label or placeholder)
   • number fields open the number keypad on phones; Enter moves on to the next field
   • bigger tap targets and readable text sizes on phones (paper previews are left as they are)
   • "swipe sideways" hint on tables wider than the phone screen
   • a back-to-top button on long pages, and a clear keyboard focus ring */
(function () {
  "use strict";
  if (window.EPUX3) return;
  var PHONE = function () { return innerWidth <= 640; };
  var css = document.createElement("style");
  css.textContent =
    ":focus-visible{outline:2px solid #2563EB!important;outline-offset:2px}html{-webkit-text-size-adjust:100%;text-size-adjust:100%}img,video{max-width:100%}@media (orientation:landscape) and (max-height:500px){dialog,[role=dialog]{max-height:100dvh;overflow-y:auto}}" +
    "@media (max-width:640px){button:not(.epux3-top):not(.epux2-sx-btn),[role=button],a.btn,.btn{min-height:36px}" +
    ".epux3-1c{min-width:36px}" +
    ".epux3-12{font-size:12px!important;line-height:1.4}}" +
    ".epux3-hint{display:none;align-items:center;gap:6px;margin:4px 0 6px;font:600 12px Inter,system-ui,sans-serif;color:#475569}" +
    ".epux3-hint.on{display:flex}.epux3-hint b{color:#2563EB}" +
    ".epux3-top{position:fixed;left:14px;bottom:16px;z-index:900;width:42px;height:42px;border-radius:999px;border:1px solid #E5E7EB;background:#fff;color:#0F172A;" +
    "box-shadow:0 6px 18px rgba(15,23,42,.14);display:none;align-items:center;justify-content:center;cursor:pointer;font:700 18px Inter,system-ui,sans-serif}" +
    ".epux3-top.on{display:flex}@media print{.epux3-top,.epux3-hint{display:none!important}}";
  document.head.appendChild(css);

  var vis = function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  var clean = function (t) { return String(t || "").replace(/\s+/g, " ").replace(/[*:]+\s*$/, "").trim().slice(0, 80); };
  var human = function (s) { return clean(String(s || "").replace(/^(btn|inp|in|f|fld|txt|sel|r)(?=[A-Z_-])/, "").replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2")).toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }); };
  var named = function (e) { return e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || (e.labels && e.labels.length) || e.closest("label") || e.title; };
  var PAPER = /(^|[\s_-])(sheet|paper|preview|print|placard|page|doc|receipt|slip|label|tag|poster|sign|card|voucher|cert)([\s_-]|$)/i;
  var inPaper = function (e) { for (var n = e; n && n !== document.body; n = n.parentElement) { if (n.tagName === "svg" || PAPER.test((n.className && n.className.baseVal != null ? n.className.baseVal : n.className) || "") || PAPER.test(n.id || "")) return true; } return false; };

  function colName(e) {
    var td = e.closest("td,th"); if (!td) return "";
    var tr = td.parentElement, tb = td.closest("table"); if (!tb) return "";
    var idx = 0; for (var c = tr.firstElementChild; c && c !== td; c = c.nextElementSibling) idx += c.colSpan || 1;
    var hr = tb.tHead && tb.tHead.rows[tb.tHead.rows.length - 1]; if (!hr) return "";
    var k = 0; for (var i = 0; i < hr.cells.length; i++) { if (k >= idx && k <= idx) return clean(hr.cells[i].textContent); k += hr.cells[i].colSpan || 1; if (k > idx) return clean(hr.cells[i].textContent); }
    return "";
  }
  function nearText(e) {
    var p = e.previousElementSibling; if (p && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(p.tagName) && clean(p.textContent).length > 1 && clean(p.textContent).length < 60) return clean(p.textContent);
    var par = e.parentElement; if (par) { var t = ""; for (var n = par.firstChild; n && n !== e; n = n.nextSibling) if (n.nodeType === 3) t += n.textContent; t = clean(t); if (t.length > 1) return t; }
    return "";
  }
  function names(root) {
    (root.querySelectorAll ? root : document).querySelectorAll("input:not([type=hidden]),select,textarea").forEach(function (e) {
      if (!named(e)) {
        var n = colName(e) || nearText(e) || clean(e.placeholder) || human(e.name || e.id || (e.dataset && (e.dataset.f || e.dataset.k)));
        if (n) { e.setAttribute("aria-label", n); if (e.closest("td")) e.title = n; }
      }
      if (e.type === "number" && !e.inputMode) e.inputMode = /^\d+$/.test(e.step || "") && !(+e.min < 0) ? "numeric" : "decimal";
      if (e.tagName === "INPUT" && !e.enterKeyHint && /^(text|number|email|tel|url|search|)$/.test(e.type)) e.enterKeyHint = e.closest("form") ? "next" : "done";
    });
    (root.querySelectorAll ? root : document).querySelectorAll("button,[role=button],a.btn").forEach(function (b) {
      var t = clean(b.innerText || b.textContent);
      if (t.length === 1) b.classList.add("epux3-1c");
      if (!t && !b.getAttribute("aria-label") && !b.title) {
        var hid = clean(b.textContent); if (hid) { b.setAttribute("aria-label", hid); b.title = hid; return; }
        var r = b.getAttribute("data-eps-role"), id = b.id || "";
        var n = r === "download" || /dl|download|install/i.test(id) ? "Download the app" : /acct|account|login|user/i.test(id + " " + b.className) ? "Account — sign in or sign up" : human(id || r || "");
        var st = b.querySelector("svg title"); if (st) n = clean(st.textContent);
        if (n) { b.setAttribute("aria-label", n); b.title = n; }
      }
    });
  }
  function sizes() {
    if (!PHONE()) return;
    document.querySelectorAll("p,li,td,th,label,span,small,div,b,em,a").forEach(function (e) {
      if (e.classList.contains("epux3-12") || e.childElementCount > 1 || !vis(e)) return;
      var t = (e.textContent || "").trim(); if (t.length < 3) return;
      if (parseFloat(getComputedStyle(e).fontSize) < 12 && !inPaper(e)) e.classList.add("epux3-12");
    });
  }
  function scroller(t) { for (var n = t.parentElement; n && n !== document.body; n = n.parentElement) { var o = getComputedStyle(n).overflowX; if (o === "auto" || o === "scroll") return n; } return null; }
  function tables() {
    document.querySelectorAll("table").forEach(function (t) {
      if (!vis(t) || inPaper(t)) return;
      var s = scroller(t);
      if (!s && t.getBoundingClientRect().width > t.parentElement.getBoundingClientRect().width + 2) { s = document.createElement("div"); s.style.overflowX = "auto"; s.style.maxWidth = "100%"; t.parentNode.insertBefore(s, t); s.appendChild(t); }
      if (!s) return;
      var h = s.previousElementSibling && s.previousElementSibling.classList.contains("epux3-hint") ? s.previousElementSibling : null;
      if (!h) { h = document.createElement("div"); h.className = "epux3-hint"; h.innerHTML = "<b>⇆</b> Swipe sideways to see every column"; s.parentNode.insertBefore(h, s); }
      h.classList.toggle("on", s.scrollWidth > s.clientWidth + 4);
    });
  }
  function topBtn() {
    var b = document.createElement("button"); b.type = "button"; b.className = "epux3-top"; b.textContent = "↑";
    b.setAttribute("aria-label", "Back to top"); b.title = "Back to top";
    b.onclick = function () { scrollTo({ top: 0, behavior: "smooth" }); };
    document.body.appendChild(b);
    var f = function () { b.classList.toggle("on", document.documentElement.scrollHeight > innerHeight * 3 && scrollY > innerHeight * 1.5); };
    addEventListener("scroll", f, { passive: true }); addEventListener("resize", f); f();
  }
  function enterNext() {
    document.addEventListener("keydown", function (ev) {
      var e = ev.target; if (ev.defaultPrevented || ev.key !== "Enter" || ev.isComposing || !e || e.tagName !== "INPUT" || e.closest("form") || !/^(text|number|email|tel|url|)$/.test(e.type) || !e.closest("td")) return;
      var all = [].slice.call(document.querySelectorAll("td input:not([type=hidden]):not([disabled]),td select")).filter(vis);
      var i = all.indexOf(e); if (i >= 0 && all[i + 1]) { ev.preventDefault(); all[i + 1].focus(); if (all[i + 1].select) try { all[i + 1].select(); } catch (x) {} }
    });
  }

  /* round 4: every size and orientation */
  function underFixed(e) { for (var n = e; n && n !== document.body; n = n.parentElement) { var c = getComputedStyle(n); if (c.position === "fixed" || (c.transform && c.transform !== "none" && /drawer|drw|modal|sheet|panel/i.test(n.className + " " + n.id))) return true; } return false; }
  function unclip() {
    var W = document.documentElement.clientWidth;
    document.querySelectorAll("body *").forEach(function (e) {
      if (e.childElementCount || !vis(e)) return;
      var r = e.getBoundingClientRect(); if (r.right <= W + 1 || underFixed(e)) return;
      var fixed = 0;
      for (var n = e.parentElement; n && n !== document.body && fixed < 2; n = n.parentElement) {
        var c = getComputedStyle(n), ox = c.overflowX;
        if (ox === "auto" || ox === "scroll") return;
        if (c.display.indexOf("flex") >= 0 && c.flexWrap === "nowrap" && c.flexDirection.indexOf("row") === 0) { n.style.flexWrap = "wrap"; n.style.rowGap = n.style.rowGap || "6px"; n.style.minWidth = "0"; n.style.flexShrink = "1"; n.style.maxWidth = "100%"; fixed++; }
      }
      if (!fixed && /^(BUTTON|A|SPAN|B|STRONG|SMALL|LABEL)$/.test(e.tagName)) { e.style.whiteSpace = "normal"; e.style.maxWidth = "100%"; e.style.overflowWrap = "anywhere"; if (e.tagName === "BUTTON" || e.tagName === "A") e.style.height = "auto"; }
    });
    document.querySelectorAll("button,a.btn,.btn").forEach(function (b) {
      if (!vis(b) || b.scrollWidth <= b.clientWidth + 2 || getComputedStyle(b).overflow === "visible") return;
      b.style.whiteSpace = "normal"; b.style.height = "auto"; b.style.lineHeight = "1.25";
    });
  }
  var shortFixed = [];
  function landscape() {
    var shortL = innerWidth > innerHeight && innerHeight <= 500, phone = innerWidth <= 640;
    shortFixed.forEach(function (x) { x.el.style.position = x.pos; }); shortFixed = [];
    if (!shortL && !phone) return;
    document.querySelectorAll("body > *, body > * > *, header").forEach(function (e) {
      var c = getComputedStyle(e); if (c.position !== "sticky" && c.position !== "fixed") return;
      var r = e.getBoundingClientRect();
      if (r.top < 4 && r.width > innerWidth * 0.6 && r.height > innerHeight * (shortL ? 0.22 : 0.28) && r.height < innerHeight * 0.9) { shortFixed.push({ el: e, pos: e.style.position }); e.style.position = c.position === "fixed" ? "absolute" : "relative"; }
    });
    document.querySelectorAll("dialog,[role=dialog],.modal,.mdl,.sheet").forEach(function (d) {
      var c = getComputedStyle(d); if (!vis(d)) return;
      if (d.getBoundingClientRect().height > innerHeight && c.overflowY === "visible") { d.style.maxHeight = "100dvh"; d.style.overflowY = "auto"; }
    });
  }
  var busy = 0, lastSz = 0;
  function run() { try { names(document); } catch (e) {} if (Date.now() - lastSz > 3000) { lastSz = Date.now(); try { sizes(); } catch (e) {} } try { tables(); } catch (e) {} try { unclip(); } catch (e) {} try { landscape(); } catch (e) {} }
  function later() { if (busy) return; busy = setTimeout(function () { busy = 0; run(); }, 400); }
  function boot() {
    run(); setTimeout(run, 1500); topBtn(); enterNext();
    addEventListener("resize", later); addEventListener("orientationchange", function () { setTimeout(run, 300); });
    try { new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { later(); break; } }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.EPUX3 = { run: run };
})();
