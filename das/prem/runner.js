/* Test runner: opens every Plus & Pro tool, fills inputs, clicks every button, reports errors. */
window.__RUN = async function (opts) {
  opts = opts || {};
  var W = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var errs = [], log = [];
  window.addEventListener("error", function (e) { errs.push("ERR " + String(e.message).slice(0, 160)); });
  window.addEventListener("unhandledrejection", function (e) { errs.push("REJ " + String(e.reason && (e.reason.message || e.reason)).slice(0, 160)); });
  var ce = console.error; console.error = function () { errs.push("CE " + [].map.call(arguments, function (a) { return a && a.stack ? a.message : String(a); }).join(" ").slice(0, 160)); ce.apply(console, arguments); };
  // stubs: no real windows, downloads, dialogs, pickers, fullscreen, mic, navigation
  var opened = 0, downloads = 0, prints = 0;
  window.open = function () { opened++; var d = { write: function (x) { if (/print\(\)/.test(x)) prints++; }, close: function () {} }; return { document: d, close: function () {}, focus: function () {}, print: function () {} }; };
  var aclick = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download || /^blob:|^data:|^mailto:/.test(this.href)) { downloads++; return; } return aclick.call(this); };
  var iclick = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { if (this.type === "file") { log.push("filepicker"); return; } return iclick.call(this); };
  window.alert = window.confirm = function () { return true; }; window.prompt = function () { return "Test"; };
  Element.prototype.requestFullscreen = function () { return Promise.resolve(); };
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = function () { return Promise.reject(new Error("test: no mic")); };
  try { Object.defineProperty(window, "Notification", { value: { permission: "denied", requestPermission: function () { return Promise.resolve("denied"); } }, configurable: true }); } catch (x) { /* ignore */ }
  try { navigator.clipboard.writeText = function () { return Promise.resolve(); }; } catch (x) { /* ignore */ }
  KIT.me = Object.assign({}, KIT.me, { signedIn: true, member: true, rank: 3 });
  PREM.open(); await W(300);
  var n = document.querySelectorAll(".pm-ov .pm-card").length, report = [];
  for (var i = 0; i < n; i++) {
    PREM.open(); await W(250);
    var card = document.querySelectorAll(".pm-ov .pm-card")[i], name = card.querySelector("b").textContent, e0 = errs.length;
    card.click(); await W(500);
    var body = document.querySelector(".pm-ov .pm-body");
    if (!body) { report.push(name + ": DID NOT OPEN"); continue; }
    body.querySelectorAll("input,textarea,select").forEach(function (el) {
      if (el.type === "checkbox" || el.type === "radio" || el.type === "file" || el.type === "color" || el.type === "range") return;
      if (el.tagName === "SELECT") return;
      if (el.value) return;
      if (el.type === "number") el.value = el.min && +el.min > 0 ? el.min : "5";
      else if (el.type === "date") el.value = new Date(Date.now() + 864e5 * 3).toISOString().slice(0, 10);
      else if (el.type === "time") el.value = "18:30";
      else if (el.tagName === "TEXTAREA") el.value = "Sample line one\nSecond line\n\nAnother block, word, test";
      else el.value = "Test " + (el.placeholder || "").slice(0, 10);
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await W(150);
    var clicked = 0, seen = {};
    for (var pass = 0; pass < 2; pass++) {
      var bs = [].slice.call((document.querySelector(".pm-ov .pm-body") || document.createElement("div")).querySelectorAll("button"));
      for (var k = 0; k < bs.length && clicked < 40; k++) {
        var b = bs[k], t = (b.textContent || "").trim();
        if (!b.isConnected || seen[t + k] || /Delete|Remove|✕|Reset|Take photo|screenshot|Use current view|Email|Stop|■|Start \(30|▶ Start$|Play sweep/.test(t)) continue;
        seen[t + k] = 1;
        try { b.click(); clicked++; } catch (x) { errs.push("CLICK " + t + ": " + x.message); }
        await W(120);
        if (!document.querySelector(".pm-ov .pm-body")) { PREM.openTool && 0; break; }
      }
    }
    await W(300);
    var bodyNow = document.querySelector(".pm-ov .pm-body");
    report.push(name.slice(0, 22) + ": " + clicked + " clicks, " + (bodyNow ? bodyNow.innerText.length : 0) + " chars" + (errs.length > e0 ? " ⚠ " + errs.slice(e0).join(" | ") : ""));
    PREM.api.close(); await W(150);
  }
  try { speechSynthesis.cancel(); } catch (x) { /* ignore */ }
  return { site: location.host, tools: n, opened: opened, prints: prints, downloads: downloads, report: report, errs: errs.length };
};
