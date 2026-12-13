/* EverProsperous · adds "App Icon Studio" to this site's Developer Console. */
(function () {
  "use strict";
  if (window.__epDevIcons) return; window.__epDevIcons = 1;
  function card() {
    var d = document.createElement("div");
    d.setAttribute("data-epicon-link", "1");
    d.style.cssText = "border:1px solid #BFDBFE;background:#EFF6FF;border-radius:12px;padding:14px 16px;margin:12px 0;font:14px/1.45 Inter,system-ui,sans-serif;color:#0F172A;text-align:left";
    d.innerHTML = '<b style="display:block;font-size:15px;margin-bottom:4px">App Icon Studio</b><span style="color:#475569">20 simple square icons for this website. Edit every shape, color, gradient and layer, download large PNG or SVG files, and choose the website icon.</span><div style="margin-top:10px"><a href="/ep-icons.html" style="display:inline-block;background:#2563EB;color:#fff;border-radius:9px;padding:8px 14px;font-weight:700;text-decoration:none">Open App Icon Studio</a></div>';
    return d;
  }
  function scan() {
    var heads = Array.prototype.slice.call(document.querySelectorAll("h1,h2,h3,h4,.mh,.title,b,strong")).filter(function (h) { return /^\s*Developer Console\b/i.test(h.textContent || "") && (h.textContent || "").length < 60; });
    heads.forEach(function (h) {
      var box = h.closest('[role=dialog],.modal,.ovl,.layer,.ov,dialog,section,.card,.panel,#developer,[id*=dev]') || h.parentElement;
      if (!box || box.querySelector("[data-epicon-link]") || box.offsetParent === null && getComputedStyle(box).position !== "fixed") return;
      var body = box.querySelector(".mb,.modal-body,.body,.bd,.content") || box;
      var c = card();
      var hd = h.closest(".mh,.hd,header") ;
      if (hd && body.contains(hd)) hd.parentNode.insertBefore(c, hd.nextSibling); else if (body === box) h.parentNode.insertBefore(c, h.nextSibling); else body.insertBefore(c, body.firstChild);
    });
  }
  var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 150); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "style", "open"] });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan); else scan();
})();
