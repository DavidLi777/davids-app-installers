/* EverProsperous · layout guard: keeps every heading, tab, button and line of text inside its box on any
   screen size and orientation, and stops parts of the top bar from running into each other. */
(function () {
  "use strict";
  if (window.__epLayout) return; window.__epLayout = 1;
  var CSS =
    /* gift card: plan badge and brand share the top line and wrap instead of running off the card */
    ".ux-gc-top{flex-wrap:wrap;row-gap:1cqw}.ux-gc-top>*{min-width:0}.ux-gc-brand{flex:1 1 40%;overflow-wrap:anywhere}" +
    ".ux-gc-badge{flex:0 1 auto;max-width:100%;white-space:normal!important;text-align:center;line-height:1.2!important;overflow-wrap:anywhere}" +
    /* text never runs out of its box */
    "h1,h2,h3,h4,h5,h6,p,li,dt,dd,th,td,label,figcaption,blockquote,summary,legend{overflow-wrap:break-word}select,input,textarea{max-width:100%}" +
    /* top bar, stacked: brand and buttons on the first rows, the section tabs on their own row(s) below */
    "html:not(#epLx) body .epL-stack{padding-top:6px!important;padding-bottom:6px!important;display:flex!important;flex-wrap:wrap!important;align-items:center!important;row-gap:8px!important;height:auto!important;min-height:0!important;grid-template-columns:none!important}" +
    "html:not(#epLx) body .epL-stack>*{min-width:0;max-width:100%}" +
    "html:not(#epLx) body .epL-stack>.epL-full{flex:1 1 100%!important;width:100%!important}" +
    "html:not(#epLx) body .epL-stack>.epL-ctl{margin-left:auto!important;flex:0 1 auto!important;flex-wrap:wrap!important;justify-content:flex-end!important;overflow:visible!important;height:auto!important;row-gap:6px}" +
    "html:not(#epLx) body .epL-stack>.epL-nav{order:50!important;flex:1 1 100%!important;width:100%!important;max-width:100%!important;overflow:visible!important;flex-wrap:wrap!important;justify-content:flex-start!important;-webkit-mask-image:none!important;mask-image:none!important;height:auto!important;grid-column:auto!important;grid-row:auto!important}" +
    "html:not(#epLx) body .epL-stack>.epL-nav>*{flex:0 1 auto!important;max-width:100%!important;min-width:0!important;height:auto!important}" +
    "html:not(#epLx) body .epL-stack>.epL-nav>*,html:not(#epLx) body .epL-stack>.epL-nav>* *{white-space:normal!important}" +
    "html:not(#epLx) body .epL-stack>[class*=sx-btn],html:not(#epLx) body .epL-stack [class*=-sx-btn]{display:none!important}" +
    "html:not(#epLx) body .epL-stack::before,html:not(#epLx) body .epL-stack::after{display:none!important}" +
    "html:not(#epLx) body .epL-wrapx{flex-wrap:wrap!important;overflow:visible!important;height:auto!important;row-gap:6px;-webkit-mask-image:none!important;mask-image:none!important}html:not(#epLx) body .epL-wrapx>*{flex-shrink:1;min-width:0;max-width:100%}" +
    "html:not(#epLx) body .epL-auto{height:auto!important;max-height:none!important}" +
    "html:not(#epLx) body .epL-stack>.epL-nav{position:static!important;top:auto!important;left:auto!important;right:auto!important;transform:none!important}" +
    "@media (max-width:600px){html:not(#epLx) body .epL-stack>.epL-ctl{margin-left:0!important;justify-content:flex-start!important}}" +
    ".epux2-how,.epux2-how>.in,.epux3-how,.epux3-how>.in{height:auto!important;max-height:none!important;min-height:0}" +
    "html:not(#epLx) body .epL-stack2>*{flex:1 1 100%!important;margin-left:0!important}html:not(#epLx) body .epL-stack2>.epL-ctl{justify-content:flex-start!important}" +
    "html:not(#epLx) body .epL-wrapy{flex-wrap:wrap!important;row-gap:6px;height:auto!important;grid-template-columns:none!important;display:flex!important;align-items:center}html:not(#epLx) body .epL-wrapy>*{flex:0 0 auto!important;max-width:100%!important;min-width:0}" +
    "html:not(#epLx) body .epL-stack>.epL-ctl>*{flex:0 0 auto!important;max-width:100%}" +
    "html:not(#epLx) body .epL-nosx>[class*=-sx-btn],html:not(#epLx) body .epL-wrapx>[class*=-sx-btn]{display:none!important}html:not(#epLx) body .epL-nosx{-webkit-mask-image:none!important;mask-image:none!important}html:not(#epLx) body .epL-nosx::before,html:not(#epLx) body .epL-nosx::after{display:none!important}" +
    "html:not(#epLx) body .epL-nofix{position:relative!important;top:auto!important}" +
    /* install window: official Apple and Android marks */
    "html:not(#epLx) body .epL-os{display:flex!important;align-items:center;justify-content:center;min-height:30px;min-width:30px}html:not(#epLx) body .epL-os svg{flex:none}";
  function css() { if (document.getElementById("epL-css")) return; var s = document.createElement("style"); s.id = "epL-css"; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }

  var R = function (el) { return el.getBoundingClientRect(); };
  var vis = function (el) { if (!el || !el.isConnected) return false; var cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden") return false; var r = R(el); return r.width > 1 && r.height > 1; };
  var ownText = function (el) { for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.textContent.trim().length > 1) return true; return false; };

  // ---------- the top bar ----------
  function topBar() {
    var c = document.querySelectorAll("body header, body .topbar, body [role=banner]"), first = null;
    for (var i = 0; i < c.length; i++) {
      var e = c[i]; if (e.closest("main,article,section,[role=dialog],.ux-ov,dialog")) continue;
      var r = R(e); if (!(r.top < 200 && r.width > innerWidth * 0.8 && r.height > 20 && vis(e))) continue;
      if (/(sticky|fixed)/.test(getComputedStyle(e).position)) return e;
      if (!first) first = e;
    }
    return first;
  }
  function isSx(el) { return /(^|\s)[\w-]*sx-btn(\s|$)/.test(el.className || "") && el.tagName === "BUTTON"; }
  function clickables(el) { var n = 0; for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (/^(BUTTON|A)$/.test(c.tagName) || c.getAttribute("role") === "tab") n++; return n; }
  function findNav(h) {
    var best = null, bn = 1, all = h.querySelectorAll("nav,[role=tablist],div,ul");
    for (var i = 0; i < all.length; i++) {
      var e = all[i]; if (e.closest(".eps-bar-host,.ux-bar,[class*=eps-more]") || /eps-bar-host|ux-bar/.test(e.className || "")) continue;
      var n = clickables(e); if (e.tagName === "NAV" || e.getAttribute("role") === "tablist") n += 2;
      if (n > bn && vis(e)) { best = e; bn = n; }
    }
    return best;
  }
  function overlaps(a, b) { var x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return x > 2 && y > 2; }
  function crowded(row, nav) {
    if (overflowsX(nav)) return true;
    var rr = R(row), kids = [];
    for (var c = row.firstElementChild; c; c = c.nextElementSibling) {
      if (isSx(c) || !vis(c)) continue; var cs = getComputedStyle(c); if ((cs.position === "absolute" && c !== nav) || cs.position === "fixed") continue;
      var r = R(c); if (r.right > rr.right + 2 || r.left < rr.left - 2 || r.bottom > rr.bottom + 2) return true;
      if (c.scrollWidth > c.clientWidth + 2 && !/(auto|scroll)/.test(cs.overflowX) ? true : (/(auto|scroll|hidden)/.test(cs.overflowX) && c.scrollWidth > c.clientWidth + 2)) return true;
      kids.push(r);
    }
    for (var i = 0; i < kids.length; i++) for (var j = i + 1; j < kids.length; j++) if (overlaps(kids[i], kids[j])) return true;
    if (leafClash(row)) return true;
    // a tab whose words are cut off
    for (var t = nav.firstElementChild; t; t = t.nextElementSibling) { if (t.scrollWidth > t.clientWidth + 2 && getComputedStyle(t).textOverflow !== "ellipsis") return true; var tr = R(t); if (tr.right > R(nav).right + 2) return true; }
    return false;
  }
  // Buttons, menus and words that belong to different parts of the bar and sit on top of each other.
  function leafClash(row) {
    var L = [], q = row.querySelectorAll("button,a,select,input,label,span,b,strong,small,svg,img");
    for (var i = 0; i < q.length && L.length < 160; i++) {
      var e = q[i]; if (isSx(e) || e.closest("[role=menu],.eps-menu,[class*=dropdown]")) continue;
      var top = e; while (top.parentElement && top.parentElement !== row) top = top.parentElement;
      if (top.parentElement !== row) continue;
      var cs = getComputedStyle(e); if (cs.visibility === "hidden" || +cs.opacity === 0 || cs.position === "fixed") continue;
      var r = R(e); if (r.width < 3 || r.height < 3) continue;
      if (/^(SPAN|B|STRONG|SMALL|LABEL)$/.test(e.tagName)) { if (!ownText(e)) continue; var rg = document.createRange(); rg.selectNodeContents(e); r = rg.getBoundingClientRect(); }
      L.push([e, top, r]);
    }
    for (var a = 0; a < L.length; a++) for (var b = a + 1; b < L.length; b++) {
      if (L[a][1] === L[b][1] || L[a][0].contains(L[b][0]) || L[b][0].contains(L[a][0])) continue;
      if (overlaps(L[a][2], L[b][2])) return true;
    }
    return false;
  }
  var bar = null;
  function clearBar(h) {
    unstack(bar);
    var q = h.querySelectorAll(".epL-wrapx,.epL-auto,.epL-wrapy"); for (var i = 0; i < q.length; i++) q[i].classList.remove("epL-wrapx", "epL-auto", "epL-wrapy");
    h.classList.remove("epL-auto", "epL-wrapy");
  }
  function markAuto(el, h) { for (var a = el; a; a = a.parentElement) { a.classList.add("epL-auto"); if (a === h) break; } }
  function layoutBar() {
    var h = topBar(); if (!h) return;
    if (bar && bar.h !== h) clearBar(bar.h);
    clearBar(h);
    var nav = findNav(h); var row = nav && nav.parentElement;
    bar = { h: h, row: null, nav: nav };
    if (nav && row && (row === h || h.contains(row))) {
      bar.row = row;
      if (crowded(row, nav)) { stack(bar); markAuto(row, h); if (leafClash(row)) row.classList.add("epL-stack2"); }
    }
    wrapScrollers(h, nav);
    clashRows(h);
    growHeights(h);
    stickyCheck(h);
    try { document.documentElement.style.scrollPaddingTop = (/(sticky|fixed)/.test(getComputedStyle(h).position) ? Math.ceil(R(h).height) + 8 : 0) + "px"; } catch (e) {}
  }
  function stack(b) {
    var row = b.row, rw = R(row).width;
    for (var c = row.firstElementChild; c; c = c.nextElementSibling) {
      if (c === b.nav) { c.classList.add("epL-nav"); continue; }
      if (!vis(c) || isSx(c)) continue;
      var cs = getComputedStyle(c); if (cs.position === "absolute" || cs.position === "fixed") continue;
      if (cs.display === "block" && R(c).width >= rw * 0.95) c.classList.add("epL-full");
      else if (/eps-bar-host|ctrl|ctl|act|right|tools|hctl|hdr-r|tright|power|nr\b/.test(c.className || "") || clickables(c) >= 2 || c.querySelector("select,button")) c.classList.add("epL-ctl");
    }
    row.classList.add("epL-stack");
  }
  function unstack(b) {
    if (!b || !b.row) return; b.row.classList.remove("epL-stack", "epL-stack2");
    var q = b.row.querySelectorAll(".epL-nav,.epL-ctl,.epL-full"); for (var i = 0; i < q.length; i++) q[i].classList.remove("epL-nav", "epL-ctl", "epL-full");
  }
  // A row of buttons in the top bar that would scroll sideways (cutting buttons off) wraps instead.
  function wrapScrollers(h, nav) {
    var q = h.querySelectorAll(".epL-wrapx"); for (var i = 0; i < q.length; i++) q[i].classList.remove("epL-wrapx");
    var all = h.querySelectorAll("div,nav,ul,span");
    for (var j = 0; j < all.length; j++) {
      var e = all[j]; if (e.closest("[class*=eps-more] .eps-menu,[role=menu]") || (nav && !(bar && bar.row && bar.row.classList.contains("epL-stack")) && (e === nav || nav.contains(e)))) continue;
      if (e.clientWidth === 0 || !overflowsX(e)) continue;
      var cs = getComputedStyle(e); if (!/(auto|scroll|hidden|clip)/.test(cs.overflowX) || !/flex/.test(cs.display)) continue;
      e.classList.add("epL-wrapx"); markAuto(e, h);
    }
  }
  // Any row in the top bar whose parts run into each other wraps onto more lines instead.
  function clashRows(h) {
    var q = h.querySelectorAll("div,nav,span,ul"), list = [h];
    for (var i = 0; i < q.length && list.length < 60; i++) list.push(q[i]);
    for (var j = 0; j < list.length; j++) {
      var e = list[j]; if (e.classList.contains("epL-stack") || e.closest("[role=menu],.eps-menu")) continue;
      var cs = getComputedStyle(e); if (!/(flex|grid)/.test(cs.display) || e.childElementCount < 2 || !vis(e)) continue;
      if (/column/.test(cs.flexDirection) && /flex/.test(cs.display)) continue;
      if (leafClash(e)) { e.classList.add("epL-wrapy"); markAuto(e, h); }
    }
  }
  // Boxes in the top bar that are too short for what they hold grow to fit it.
  function growHeights(h) {
    var q = [h].concat(Array.prototype.slice.call(h.querySelectorAll("div,nav")));
    for (var i = 0; i < q.length && i < 80; i++) {
      var e = q[i]; if (!vis(e) || e.closest("[role=menu],.eps-menu")) continue;
      var cs = getComputedStyle(e); if (cs.overflowY !== "visible" || /(absolute|fixed)/.test(cs.position)) continue;
      if (e.scrollHeight > e.clientHeight + 3) markAuto(e, h);
    }
  }
  // A sticky top bar that takes up more than a third of a short screen stops following the page.
  function stickyCheck(h) {
    h.classList.remove("epL-nofix");
    var cs = getComputedStyle(h);
    if (/(sticky|fixed)/.test(cs.position) && R(h).height > innerHeight * 0.34) {
      if (cs.position === "sticky") h.classList.add("epL-nofix");
    }
  }

  function overflowsX(e) {
    if (e.scrollWidth > e.clientWidth + 2) return true;
    var r = R(e);
    for (var c = e.firstElementChild; c; c = c.nextElementSibling) { var cr = R(c); if (cr.width > 0 && (cr.left < r.left - 2 || cr.right > r.right + 2)) return true; }
    return false;
  }
  function inScroller(el) { for (var a = el.parentElement; a && a !== document.body; a = a.parentElement) { var o = getComputedStyle(a).overflowX; if ((o === "auto" || o === "scroll") && a.scrollWidth > a.clientWidth + 2) return true; } return false; }
  // ---------- words that are cut off or run out of their box ----------
  function unclip() {
    var VW = document.documentElement.clientWidth, H = innerHeight;
    var all = document.body.getElementsByTagName("*"), todo = [];
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.clientWidth === 0 || el.scrollWidth <= el.clientWidth + 2) continue;
      if (/^(INPUT|SELECT|TEXTAREA|PRE|CODE|svg|CANVAS|IFRAME|TABLE|TBODY|THEAD|TR|OPTION)$/i.test(el.tagName) || !ownText(el)) continue;
      if (el.closest("[contenteditable],pre,code,svg,[data-kit-nofit],.ux-gc,.ux-stage")) continue;
      if (el.clientWidth < 24 || el.scrollWidth > el.clientWidth * 3) continue;
      var cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowX) || cs.textOverflow === "ellipsis" || /^pre/.test(cs.whiteSpace) || +cs.opacity < 0.1 || cs.visibility === "hidden" || parseFloat(cs.fontSize) < 2 || inScroller(el)) continue;
      todo.push([el, cs.whiteSpace]);
    }
    var bq = document.body.querySelectorAll("button,a,[role=button]");
    for (var bi = 0; bi < bq.length; bi++) {
      var bb = bq[bi]; if (bb.clientWidth === 0 || bb.scrollWidth <= bb.clientWidth + 2) continue;
      if (bb.closest("[data-kit-nofit],.ux-gc,.ux-stage,nav.epL-nav") || inScroller(bb)) continue;
      var bcs = getComputedStyle(bb); if (bcs.textOverflow === "ellipsis" || /(auto|scroll)/.test(bcs.overflowX)) continue;
      todo.push([bb, bcs.whiteSpace]);
    }
    for (var k = 0; k < todo.length; k++) {
      var e = todo[k][0];
      // a button squeezed by its row: let the row wrap and keep the button's words on one line
      var btn = e.closest("button,a,[role=button]"), p = btn && btn.parentElement;
      if (btn && !btn.hasAttribute("data-epl-grow") && p) {
        var ps = getComputedStyle(p);
        if (/flex/.test(ps.display) && ps.flexDirection.indexOf("row") === 0) { btn.setAttribute("data-epl-grow", ""); btn.style.flexShrink = "0"; btn.style.maxWidth = "100%"; if (/px$/.test(getComputedStyle(btn).width) && btn.scrollWidth > btn.clientWidth + 2) { btn.style.setProperty("width", "auto", "important"); } if (ps.flexWrap === "nowrap") { p.style.flexWrap = "wrap"; if (!p.style.rowGap) p.style.rowGap = "8px"; } continue; }
      }
      if (e.hasAttribute("data-epl-wrap")) { e.style.setProperty("overflow-wrap", "anywhere", "important"); continue; }
      if (todo[k][1] === "nowrap") e.style.setProperty("white-space", "normal", "important");
      e.style.setProperty("overflow-wrap", "break-word", "important");
      e.setAttribute("data-epl-wrap", "");
    }
  }

  // ---------- small corner buttons (×, Hide) that sit on top of a heading ----------
  function nudge() {
    var bs = document.querySelectorAll("button,a,[role=button]");
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i]; var bcs = getComputedStyle(b);
      if (!/(absolute|fixed)/.test(bcs.position) || !vis(b)) continue;
      var lab = ((b.getAttribute("aria-label") || "") + " " + (b.textContent || "")).trim();
      if (isSx(b) || !/^(×|✕|✖|x|close|hide|dismiss|skip)\b/i.test(lab) && !/^(×|✕|✖)$/.test((b.textContent || "").trim())) continue;
      var br = R(b); if (br.width > 140 || br.height > 64 || br.bottom < 0 || br.top > innerHeight * 3) continue;
      var box = b.offsetParent || b.parentElement; if (!box || box === document.body || bcs.position === "fixed") continue;
      var ts = box.querySelectorAll("h1,h2,h3,h4,h5,h6,p,span,b,strong,small,label,div");
      for (var j = 0; j < ts.length; j++) {
        var t = ts[j]; if (t === b || t.contains(b) || b.contains(t) || !ownText(t)) continue;
        var rg = document.createRange(); rg.selectNodeContents(t); var tr = rg.getBoundingClientRect(); if (!overlaps(tr, br)) continue;
        var tcs = getComputedStyle(t); if (/(absolute|fixed)/.test(tcs.position) || tcs.display === "inline" || inScroller(t) || t.closest("nav,[role=tablist],button")) continue;
        if (br.left + br.width / 2 > tr.left + tr.width / 2) { var need = Math.ceil(tr.right - br.left + 6), cur = parseFloat(tcs.paddingRight) || 0; t.style.setProperty("padding-right", (cur + need) + "px", "important"); }
        else { var need2 = Math.ceil(br.right - tr.left + 6), cur2 = parseFloat(tcs.paddingLeft) || 0; t.style.setProperty("padding-left", (cur2 + need2) + "px", "important"); }
      }
    }
  }

  // install window keeps its original device icons
  function osIcons() {}

  // Rows of section tabs elsewhere on the page wrap onto more lines instead of scrolling sideways under arrows.
  function wrapTabRows(h) {
    var q = document.querySelectorAll("nav,[role=tablist],[class*=tabs],[class*=-sx]");
    for (var i = 0; i < q.length; i++) {
      var e = q[i]; if ((h && h.contains(e)) || e.closest("[role=dialog],.ux-ov,[role=menu]")) continue;
      if (e.classList.contains("epL-wrapx")) continue;
      if (!vis(e) || clickables(e) < 2) continue;
      var ok = true; for (var c = e.firstElementChild; c; c = c.nextElementSibling) { if (!/^(BUTTON|A)$/.test(c.tagName) && c.getAttribute("role") !== "tab" && !isSx(c) && vis(c)) { ok = false; break; } }
      if (!ok || !overflowsX(e)) continue;
      var cs = getComputedStyle(e); if (!/flex/.test(cs.display)) continue;
      e.classList.add("epL-wrapx"); if (e.parentElement) e.parentElement.classList.add("epL-nosx");
    }
  }
  // Fields wider than the screen shrink to fit it.
  function fitFields() {
    var VW = document.documentElement.clientWidth, q = document.querySelectorAll("select,input,textarea");
    for (var i = 0; i < q.length; i++) {
      var e = q[i]; if (!e.offsetWidth) continue; var r = R(e);
      if (r.right > VW + 1 && r.left >= 0 && r.left < VW - 60 && !inScroller(e)) { e.style.maxWidth = Math.max(60, Math.floor(VW - r.left - 8)) + "px"; e.style.minWidth = "0"; }
    }
  }
  var busy = false, last = 0;
  function run() {
    if (busy || !document.body) return; busy = true;
    try { css(); osIcons(); layoutBar(); wrapTabRows(bar && bar.h); fitFields(); unclip(); nudge(); } catch (e) { window.__epLErr = String(e && e.stack || e); /* never break the app */ }
    last = Date.now(); busy = false;
  }
  var t1, t2;
  function soon(ms) { clearTimeout(t1); t1 = setTimeout(run, ms); }
  css();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { run(); }); else run();
  window.addEventListener("load", function () { run(); setTimeout(run, 900); setTimeout(run, 2500); });
  window.addEventListener("resize", function () { soon(180); });
  window.addEventListener("orientationchange", function () { soon(350); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { soon(50); });
  new MutationObserver(function (m) {
    for (var i = 0; i < m.length; i++) for (var j = 0; j < m[i].addedNodes.length; j++) { var n = m[i].addedNodes[j]; if (n.nodeType === 1 && (n.querySelector && n.querySelector("[data-dl]"))) osIcons(); }
    clearTimeout(t2); t2 = setTimeout(run, Math.max(400, 1200 - (Date.now() - last)));
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.EP_LAYOUT = run;
})();
