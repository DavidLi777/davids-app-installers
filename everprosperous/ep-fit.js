/* EverProsperous · any screen, any orientation (same fit layer as the David's Application Store sites) */
(function(){
  if (window.KIT_FIT) return;
  var st=document.createElement('style');st.id='ep-fit-css';st.textContent="html{-webkit-text-size-adjust:100%;text-size-adjust:100%}img,video{max-width:100%}.pill{max-width:100%;white-space:normal}.ux-site-a,.ux-site a,a[href*=\"davidsapplicationstore\"]{overflow-wrap:anywhere;word-break:break-word;min-width:0}.ux-site,.ux-site>*{min-width:0}.ux-ov{padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))!important}.ux-ov>*{max-height:calc(100dvh - 16px);max-width:calc(100vw - 16px);overflow:auto;overscroll-behavior:contain}@media (max-width:480px){.btn,.ux-b{white-space:normal;height:auto;text-align:center}}@media (min-width:2200px) and (min-height:1100px){body{zoom:1.2}}@media (min-width:3000px) and (min-height:1500px){body{zoom:1.5}}@media (min-width:3800px) and (min-height:2000px){body{zoom:1.8}}";document.head.appendChild(st);
  // ---- fit every screen: phones, tablets, desktops, TVs; portrait and landscape ----
  (function fit() {
    // One permissive viewport: full width, safe areas, pinch-zoom allowed, keyboard resizes content.
    var metas = document.querySelectorAll('meta[name="viewport"]');
    for (var i = 1; i < metas.length; i++) metas[i].remove();
    var vm = metas[0] || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "viewport" }));
    vm.setAttribute("content", "width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content");
    var base = document.createElement("style"); base.id = "kit-fit";
    base.textContent = "html{-webkit-text-size-adjust:100%;text-size-adjust:100%}" +
      "html,body{max-width:100%}" +
      "@supports not (height:100dvh){:root{--kit-dvh:calc(var(--kit-vh,1vh)*100)}}";
    document.head.insertBefore(base, document.head.firstChild);
    var setVh = function () { document.documentElement.style.setProperty("--kit-vh", (window.innerHeight * 0.01) + "px"); document.documentElement.setAttribute("data-orient", window.innerWidth >= window.innerHeight ? "landscape" : "portrait"); };
    setVh();
    // Let the app re-measure after a rotation or a fold/unfold, once the new size has settled.
    var t1, t2, lastW = window.innerWidth, lastH = window.innerHeight;
    var settle = function () {
      clearTimeout(t1); clearTimeout(t2);
      t1 = setTimeout(function () { setVh(); guard(); }, 120);
      t2 = setTimeout(function () { if (window.innerWidth !== lastW || window.innerHeight !== lastH) { lastW = window.innerWidth; lastH = window.innerHeight; try { window.dispatchEvent(new Event("resize")); } catch (x) { /* ignore */ } } setVh(); guard(); }, 450);
    };
    window.addEventListener("orientationchange", settle);
    if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", settle);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", function () { setVh(); });
    window.addEventListener("resize", function () { setVh(); clearTimeout(t1); t1 = setTimeout(guard, 200); });
    // Keep pop-ups (tips, menus, dialogs) on screen: a box that sticks partly past an edge is
    // slid back in and, if it is bigger than the screen, made to fit and scroll. Boxes fully
    // off screen (closed drawers) and boxes that are moving are left alone.
    var busy = false;
    function guard() {
      if (busy) return; busy = true;
      try {
        // Tables wider than the screen scroll inside their own box instead of widening the page.
        var VW = document.documentElement.clientWidth || window.innerWidth;
        var tbs = document.getElementsByTagName("table");
        for (var ti = 0; ti < tbs.length; ti++) {
          var tb = tbs[ti], tr = tb.getBoundingClientRect();
          if (tr.width > 0 && tr.right > VW + 1 && !tb.hasAttribute("data-ep-scroll")) {
            tb.setAttribute("data-ep-scroll", ""); tb.style.display = "block"; tb.style.maxWidth = "100%"; tb.style.overflowX = "auto"; tb.style.webkitOverflowScrolling = "touch";
          }
        }
        var W = document.documentElement.clientWidth || window.innerWidth, H = window.innerHeight, M = 8;
        var all = [], walk = function (n, d) { for (var c = n.firstElementChild; c; c = c.nextElementSibling) { if (/^(SCRIPT|STYLE|LINK|META|SVG|CANVAS|VIDEO|svg)$/.test(c.tagName)) continue; all.push(c); if (d < 4 && all.length < 1500) walk(c, d + 1); } };
        if (document.body) walk(document.body, 1);
        for (var i = 0; i < all.length; i++) {
          var el = all[i];
          if (el.closest && el.closest(".ux-ov,.ux-gift,[data-kit-nofit]")) continue;
          var cs = getComputedStyle(el);
          if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden") continue;
          if (el.getAnimations && el.getAnimations().length) continue;
          if (cs.transform !== "none" && !el.hasAttribute("data-kit-fit")) continue;
          var r = el.getBoundingClientRect();
          if (r.width < 4 || r.height < 4) continue;
          if (r.right <= 0 || r.left >= W || r.bottom <= 0 || r.top >= H) continue;   // fully off screen = hidden on purpose
          if (r.left > -2 && r.left <= 1 && r.right >= W - 1 && r.right <= W + 2) { /* full-width bar */ } else if (r.left < -1 || r.right > W + 1) {
            if (r.width > W - 2 * M) { el.style.maxWidth = "calc(100vw - " + 2 * M + "px)"; el.style.boxSizing = "border-box"; r = el.getBoundingClientRect(); }
            var dx = 0;
            if (r.left < M && r.right < W) dx = Math.min(M - r.left, W - M - r.right);
            else if (r.right > W - M && r.left > 0) dx = -Math.min(r.right - (W - M), r.left - M);
            if (Math.abs(dx) >= 1) {
              var cur = parseFloat(el.getAttribute("data-kit-dx") || "0") + dx;
              el.setAttribute("data-kit-dx", cur); el.setAttribute("data-kit-fit", "");
              el.style.translate = Math.round(cur) + "px " + (el.getAttribute("data-kit-dy") || "0") + "px";
            }
          }
          if (r.height > H - 2 * M && !(r.top <= 1 && r.height >= H - 1) && !/(auto|scroll)/.test(cs.overflowY)) {
            el.style.maxHeight = "calc(100dvh - " + 2 * M + "px)"; el.style.overflowY = "auto";
          }
        }
      } catch (x) { /* never break the app */ }
      busy = false;
    }
    var mt;
    var lastRun = 0;
    var mo = new MutationObserver(function () { if (mt) return; var wait = Math.max(350, 1200 - (Date.now() - lastRun)); mt = setTimeout(function () { mt = 0; lastRun = Date.now(); guard(); }, wait); });
    var startObs = function () { if (document.body) { mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class", "hidden", "open"] }); guard(); } };
    if (document.body) startObs(); else document.addEventListener("DOMContentLoaded", startObs);
    window.addEventListener("load", function () { setTimeout(guard, 600); });
    window.KIT_FIT = guard;
  })();

  // Rows that don't fit the screen wrap onto the next line; anything wider than the screen shrinks to fit.
  (function flow() {
    function scroller(el) { for (var a = el.parentElement; a && a !== document.body; a = a.parentElement) { var o = getComputedStyle(a); if (/(auto|scroll|hidden|clip)/.test(o.overflowX) || o.position === "fixed") return true; } return false; }
    function fix() {
      try {
        var VW = document.documentElement.clientWidth || window.innerWidth;
        if (document.documentElement.scrollWidth <= VW + 1) return;
        var els = document.body.getElementsByTagName("*");
        for (var i = 0; i < els.length; i++) {
          var el = els[i], r = el.getBoundingClientRect();
          if (r.width < 2 || r.right <= VW + 1 || r.left < -2) continue;
          var cs = getComputedStyle(el);
          if (cs.position === "fixed" || cs.position === "absolute" || el.closest(".ux-ov,[data-kit-nofit]") || scroller(el)) continue;
          var p = el.parentElement, ps = p && getComputedStyle(p);
          if (ps && /flex/.test(ps.display) && ps.flexWrap === "nowrap" && ps.flexDirection.indexOf("row") === 0) { p.style.flexWrap = "wrap"; p.style.rowGap = p.style.rowGap || "6px"; }
          if (r.width > VW - 8) { el.style.maxWidth = "100%"; el.style.boxSizing = "border-box"; if (/^(BUTTON|A|SPAN|LABEL)$/.test(el.tagName)) { el.style.whiteSpace = "normal"; el.style.overflowWrap = "anywhere"; } }
        }
      } catch (e) { /* never break the app */ }
    }
    var t; var later = function () { clearTimeout(t); t = setTimeout(fix, 400); };
    window.addEventListener("load", function () { setTimeout(fix, 300); setTimeout(fix, 2000); });
    window.addEventListener("resize", later);
    window.addEventListener("orientationchange", later);
    setTimeout(fix, 1200);
  })();
})();
