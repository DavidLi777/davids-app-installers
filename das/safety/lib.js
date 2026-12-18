/* DAS safety layer: safety notices, first-use acknowledgement, age check, crisis button and copyright policy.
   Configured by window.DAS_SAFETY (set at the top of this file by the installer). No tracking; choices stay on this device. */
(function () {
  "use strict";
  if (window.__dasSafety) return; window.__dasSafety = 1;
  var C = window.DAS_SAFETY || {}, K = "das-safety." + (C.id || location.host) + ".";
  var get = function (k) { try { return localStorage.getItem(K + k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(K + k, v); } catch (e) {} };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var CSS = ".dss-bar{position:fixed;left:8px;bottom:8px;z-index:2147483000;max-width:min(560px,calc(100vw - 16px));background:rgba(17,17,17,.92);color:#fff;font:600 12.5px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;padding:7px 10px;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.25);display:flex;gap:8px;align-items:center}" +
    ".dss-bar a{color:#ffd76a;text-decoration:underline}.dss-bar button{all:unset;cursor:pointer;color:#bbb;font-size:12px;padding:0 2px}.dss-mini{padding:6px 9px}" +
    ".dss-crisis{position:fixed;right:10px;bottom:10px;z-index:2147483001;background:#b91c1c;color:#fff!important;font:700 13px system-ui,sans-serif;padding:9px 12px;border-radius:999px;text-decoration:none!important;box-shadow:0 2px 10px rgba(0,0,0,.3)}" +
    ".dss-ov{position:fixed;inset:0;z-index:2147483002;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:16px}" +
    ".dss-box{background:#fff;color:#111;max-width:520px;width:100%;max-height:90vh;overflow:auto;border-radius:12px;padding:22px;font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif}" +
    ".dss-box h2{font-size:20px;margin:0 0 10px}.dss-box ul{padding-left:20px;margin:8px 0}.dss-box li{margin:4px 0}.dss-box label{display:flex;gap:8px;align-items:flex-start;margin:12px 0;font-weight:600}" +
    ".dss-box .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.dss-box button{font:600 15px system-ui,sans-serif;padding:10px 16px;border-radius:8px;border:1px solid #111;background:#111;color:#fff;cursor:pointer}" +
    ".dss-box input[type=checkbox]{-webkit-appearance:checkbox;appearance:auto;width:18px!important;height:18px!important;min-width:18px;min-height:0!important;margin:2px 0 0!important;padding:0!important;flex:none;border:0;box-shadow:none;accent-color:#111}.dss-box label span{flex:1}" +
    ".dss-box button.alt{background:#fff;color:#111}.dss-box button[disabled]{opacity:.4;cursor:not-allowed}.dss-box small{color:#555}";
  function style() { var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }
  function modal(html, onReady) { var o = document.createElement("div"); o.className = "dss-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.innerHTML = '<div class="dss-box">' + html + "</div>"; document.body.appendChild(o); onReady && onReady(o); return o; }
  function crisisLinks() { return '<p><b>In crisis or thinking about suicide?</b> In the US call or text <a href="tel:988">988</a> (Suicide &amp; Crisis Lifeline). In an emergency call <a href="tel:911">911</a>. Outside the US: <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>.</p>'; }

  function bar() {
    if (!C.bar) return;
    var b = document.createElement("div"); b.className = "dss-bar"; b.setAttribute("role", "note");
    var full = esc(C.bar) + (C.barLink ? ' <a href="' + esc(C.barLink[1]) + '"' + (/^https?:/.test(C.barLink[1]) ? ' target="_blank" rel="noopener"' : "") + ">" + esc(C.barLink[0]) + "</a>" : "");
    var mini = esc(C.barShort || "Safety info");
    var small = !C.barPinned && get("barmin") === "1";
    function draw() { b.className = "dss-bar" + (small ? " dss-mini" : ""); b.innerHTML = small ? '<button type="button" aria-label="Show safety notice">ⓘ ' + mini + "</button>" : "<span>" + full + "</span>" + (C.barPinned ? "" : '<button type="button" aria-label="Make smaller">–</button>'); var x = b.querySelector("button"); if (x) x.onclick = function () { small = !small; set("barmin", small ? "1" : "0"); draw(); }; }
    draw(); document.body.appendChild(b);
    if (C.crisis) b.style.bottom = "8px";
  }
  function crisis() {
    if (!C.crisis) return;
    var a = document.createElement("a"); a.className = "dss-crisis"; a.href = "tel:988"; a.textContent = "Crisis? Call or text 988";
    a.onclick = function (e) { if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) { e.preventDefault(); modal("<h2>Get help now</h2>" + crisisLinks() + '<div class="row"><button type="button">Close</button></div>', function (o) { o.querySelector("button").onclick = function () { o.remove(); }; }); } };
    document.body.appendChild(a);
  }
  function age(next) {
    if (!C.age || get("age") === String(C.age)) return next();
    modal("<h2>How old are you?</h2><p>" + esc(C.name || "This app") + " is for people aged <b>" + C.age + " or older</b>" + (C.ageWhy ? " " + esc(C.ageWhy) : "") + ".</p>" +
      '<div class="row"><button type="button" id="dssY">I am ' + C.age + ' or older</button><button type="button" class="alt" id="dssN">I am under ' + C.age + "</button></div>", function (o) {
      o.querySelector("#dssY").onclick = function () { set("age", String(C.age)); o.remove(); next(); };
      o.querySelector("#dssN").onclick = function () { o.querySelector(".dss-box").innerHTML = "<h2>Sorry, this app isn’t for you yet</h2><p>Please ask a parent or guardian about apps made for your age.</p>" + (C.crisis ? crisisLinks() : ""); };
    });
  }
  function ack(next) {
    var A = C.ack; if (!A || get("ack") === String(A.v || 1)) return next();
    modal("<h2>" + esc(A.title || "Before you start") + "</h2>" + (A.intro ? "<p>" + esc(A.intro) + "</p>" : "") + "<ul>" + (A.items || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" + (C.crisis ? crisisLinks() : "") +
      '<label><input type="checkbox" id="dssC"> <span>' + esc(A.check || "I understand") + '</span></label><div class="row"><button type="button" id="dssOk" disabled>Continue</button></div>' + (A.foot ? "<small>" + esc(A.foot) + "</small>" : ""), function (o) {
      var c = o.querySelector("#dssC"), b = o.querySelector("#dssOk"); c.onchange = function () { b.disabled = !c.checked; };
      b.onclick = function () { set("ack", String(A.v || 1)); o.remove(); next(); };
    });
  }
  function dmca() {
    if (!C.dmca) return;
    window.DAS_COPYRIGHT = function () {
      modal("<h2>Uploads and copyright</h2><ul><li>Only upload pictures and files you own or have permission to use.</li><li>Don’t upload pictures of other people without their permission, or anything illegal.</li><li>We remove material when we receive a valid copyright (DMCA) notice. Repeat infringers lose their account.</li></ul>" +
        '<p>To report material that infringes your copyright, send the page address, a description of your work, your contact details and a statement that you believe in good faith the use is not authorized, through <a href="https://davidsapplicationstore.com/contact" target="_blank" rel="noopener">our contact page</a> (subject: “Copyright notice”).</p><div class="row"><button type="button">Close</button></div>', function (o) { o.querySelector("button").onclick = function () { o.remove(); }; });
    };
    if (C.uploadNote !== false) document.addEventListener("change", function (e) { var t = e.target; if (t && t.type === "file" && t.files && t.files.length && get("upl") !== "1") { set("upl", "1"); window.DAS_COPYRIGHT(); } }, true);
  }
  function start() { style(); bar(); crisis(); dmca(); age(function () { ack(function () {}); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
