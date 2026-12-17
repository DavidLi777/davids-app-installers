window.__BADGES = function () {
  return [].map.call(document.querySelectorAll(".pm-lockbadge"), function (b) { var p = b.parentElement; return (p.closest("[data-noai]") ? "NOAI-HIDDEN " : "") + (p.id ? "#" + p.id + " " : "") + (p.textContent || "").replace(/🔒.*$/, "").trim().slice(0, 28) + " [" + b.textContent.replace("🔒 ", "") + "]"; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
};
