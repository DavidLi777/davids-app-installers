window.__FAB = async function () {
  var W = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await W(500);
  for (var t = 0; t < 3; t++) {
    var dlg = [].filter.call(document.querySelectorAll('dialog[open],[aria-modal="true"],[role="dialog"]'), function (d) { var r = d.getBoundingClientRect(); return !d.closest(".pm-root") && r.width > 150 && r.height > 100 && getComputedStyle(d).visibility !== "hidden"; });
    if (!dlg.length) break;
    dlg.forEach(function (d) { var b = [].filter.call(d.querySelectorAll("button"), function (b) { return /^(✕|×|Close|Not now|Skip|Maybe later|Continue|Got it|No thanks)$/i.test((b.getAttribute("aria-label") || b.textContent || "").trim()); })[0]; if (b) b.click(); else if (d.close) try { d.close(); } catch (x) {} });
    await W(700);
  }
  var f = document.querySelector(".pm-fab"), out = { site: location.host, w: innerWidth, overflowX: document.documentElement.scrollWidth - innerWidth };
  if (!f) { out.fab = "none"; return out; }
  f.style.visibility = "hidden";
  var r = f.getBoundingClientRect(), hits = {};
  [[.1, .5], [.5, .5], [.9, .5], [.5, .1], [.5, .9]].forEach(function (p) {
    var x = r.left + r.width * p[0], y = r.top + r.height * p[1];
    document.elementsFromPoint(x, y).forEach(function (el) {
      if (el === f || el.closest(".pm-root")) return;
      var c = el.closest("a,button,input,select,textarea,[role=button],[onclick],label");
      if (c) hits[(c.tagName + ":" + (c.getAttribute("aria-label") || c.textContent || "").trim().slice(0, 30))] = 1;
    });
  });
  f.style.visibility = "";
  out.fab = [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)];
  out.under = Object.keys(hits);
  // fixed elements near the bottom (bottom nav bars, chat bubbles)
  out.bottomFixed = [].filter.call(document.querySelectorAll("body *"), function (el) { if (el.closest(".pm-root")) return false; var cs = getComputedStyle(el); if (cs.position !== "fixed" && cs.position !== "sticky") return false; var b = el.getBoundingClientRect(); return b.bottom > innerHeight - 90 && b.top < innerHeight && b.width > 30 && b.height > 20 && cs.display !== "none" && cs.visibility !== "hidden"; }).map(function (el) { var b = el.getBoundingClientRect(); return (el.id || el.className || el.tagName).toString().slice(0, 24) + "@" + Math.round(b.left) + "," + Math.round(b.top) + " " + Math.round(b.width) + "x" + Math.round(b.height); }).slice(0, 6);
  return out;
};
