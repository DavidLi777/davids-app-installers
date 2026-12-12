/* EverProsperous contact line: adds the official contact email to the About section and footer. */
(function () {
  "use strict";
  var MAIL = "davidsapplicationstore@gmail.com";
  function line(center) {
    var p = document.createElement("p"); p.className = "ep-contact";
    p.style.cssText = "margin:12px 0 0;font-size:14px;color:inherit;" + (center ? "text-align:center" : "");
    p.innerHTML = 'Questions or feedback? Email <a href="mailto:' + MAIL + '" style="color:#2563EB;font-weight:600;text-decoration:underline">' + MAIL + "</a>";
    return p;
  }
  function run() {
    if (document.querySelector(".ep-contact")) return;
    if ((document.body.innerText || "").indexOf(MAIL) >= 0) return;
    var hit = null;
    var all = document.querySelectorAll("b,strong,h2,h3,h4,p,div,span");
    for (var i = 0; i < all.length; i++) { var t = all[i].textContent.trim(); if (/^Follow the developer David Li$/i.test(t)) { hit = all[i]; break; } }
    if (hit) { var box = hit.closest("section,article,.card,div") || hit.parentNode; box.appendChild(line(true)); }
    var f = document.querySelector("footer");
    if (f) f.appendChild(line(true));
    if (!hit && !f) document.body.appendChild(line(true));
  }
  var n = 0; (function tick() { run(); if (!document.querySelector(".ep-contact") && ++n < 20) setTimeout(tick, 500); })();
})();
