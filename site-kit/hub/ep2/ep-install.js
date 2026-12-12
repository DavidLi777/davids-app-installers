/* EverProsperous · Install the app (second-series sites).
   EP-DOWNLOADS-V1: the same six options, file names and file formats as the David's Application Store sites
   (.url for Windows, .mobileconfig for iPhone/iPad, .apk for Android, .webloc for Mac, -install.sh for Linux,
   Chromebook install) plus the same manual steps. Settings: window.EPINST_CFG = {name, key}. */
(function () {
  "use strict";
  if (window.EPINST) return;
  var C = window.EPINST_CFG || {};
  var NAME = C.name || document.title || "EverProsperous";
  var KEY = C.key || "everprosperous-app";
  var O = location.origin;
  var EPNM = NAME.replace(/[\\/:*?"<>|]/g, ""), EPNS = NAME.replace(/\s+/g, "");
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) { deferred = e; });

  function esc(s) { return String(s == null ? "" : s).replace(/[<>&"']/g, function (c) { return { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function xmlEsc(s) { return esc(s); }
  function uuid() { try { return crypto.randomUUID().toUpperCase(); } catch (e) { return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); }).toUpperCase(); } }
  function toast(m) { if (window.EPPAY && EPPAY.toast) EPPAY.toast(m); }
  function dlFile(name, text, type) { var b = new Blob([text], { type: type || "application/octet-stream" }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast("Downloading " + name); }
  function dev() { var u = navigator.userAgent || ""; if (/iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return "ios"; if (/Android/.test(u)) return "android"; if (/CrOS/.test(u)) return "chromeos"; if (/Windows/.test(u)) return "win"; if (/Macintosh|Mac OS X/.test(u)) return "mac"; if (/Linux/.test(u)) return "linux"; return "win"; }
  function framed() { try { return window.self !== window.top; } catch (e) { return true; } }
  async function icon64() { try { var r = await fetch("/share/icon.png"); if (!r.ok) throw 0; var b = new Uint8Array(await r.arrayBuffer()), t = ""; for (var i = 0; i < b.length; i += 8192) t += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(t); } catch (e) { return ""; } }

  async function shortcut(os) {
    var u = O + "/?source=desktop";
    if (os === "win") return dlFile(EPNM + ".url", "[InternetShortcut]\r\nURL=" + u + "\r\nIconFile=" + O + "/favicon.ico\r\nIconIndex=0\r\n", "application/internet-shortcut");
    if (os === "mac") return dlFile(EPNM + ".webloc", '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>URL</key><string>' + xmlEsc(u) + "</string></dict></plist>\n", "application/x-apple-plist");
    if (os === "linux") { var k = KEY, N = NAME.replace(/[\n\r"]/g, ""); return dlFile(EPNS + "-install.sh", '#!/bin/sh\n# Installs a ' + N + ' launcher in your applications menu.\nset -e\nURL="' + u + '"\nDIR="$HOME/.local/share/applications"\nICON_DIR="$HOME/.local/share/icons"\nmkdir -p "$DIR" "$ICON_DIR"\n(curl -fsSL "' + O + '/share/icon.png" -o "$ICON_DIR/' + k + '.png" || wget -qO "$ICON_DIR/' + k + '.png" "' + O + '/share/icon.png") 2>/dev/null || true\nBROWSER="$(command -v google-chrome || command -v chromium || command -v chromium-browser || command -v microsoft-edge || true)"\nif [ -n "$BROWSER" ]; then EXEC="$BROWSER --app=$URL"; else EXEC="xdg-open $URL"; fi\ncat > "$DIR/' + k + '.desktop" <<EOF\n[Desktop Entry]\nType=Application\nName=' + N + '\nExec=$EXEC\nIcon=$ICON_DIR/' + k + '.png\nTerminal=false\nCategories=Utility;\nEOF\nchmod +x "$DIR/' + k + '.desktop"\necho "' + N + ' was added to your applications menu."\n', "application/x-sh"); }
    if (os === "ios") { var ic = await icon64(), id = KEY; return dlFile(EPNM + ".mobileconfig", '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>PayloadContent</key><array><dict><key>FullScreen</key><true/><key>IsRemovable</key><true/><key>Label</key><string>' + xmlEsc(NAME) + "</string><key>URL</key><string>" + xmlEsc(u) + "</string>" + (ic ? "<key>Icon</key><data>" + ic + "</data>" : "") + "<key>PayloadType</key><string>com.apple.webClip.managed</string><key>PayloadVersion</key><integer>1</integer><key>PayloadIdentifier</key><string>com.everprosperous." + id + ".webclip</string><key>PayloadUUID</key><string>" + uuid() + "</string><key>PayloadDisplayName</key><string>" + xmlEsc(NAME) + "</string></dict></array><key>PayloadDisplayName</key><string>" + xmlEsc(NAME) + "</string><key>PayloadIdentifier</key><string>com.everprosperous." + id + "</string><key>PayloadType</key><string>Configuration</string><key>PayloadUUID</key><string>" + uuid() + "</string><key>PayloadVersion</key><integer>1</integer></dict></plist>\n", "application/x-apple-aspen-config"); }
    if (os === "android") { toast("Downloading " + EPNM + ".apk"); location.href = "https://github.com/DavidLi777/davids-app-installers/releases/latest/download/" + KEY + "-android.apk"; }
  }

  var CSS = ".epin-ov{position:fixed;inset:0;z-index:2147482999;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));font:15px/1.5 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0F172A}" +
    ".epin-m{background:#fff;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.25);width:min(560px,100%);max-height:calc(100dvh - 20px);overflow:auto;overscroll-behavior:contain}.epin-h{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid #E5E7EB}.epin-h b{flex:1;font-size:17px}" +
    ".epin-x{border:0;background:#F1F5F9;border-radius:8px;width:34px;height:34px;font-size:18px;cursor:pointer}.epin-b{padding:16px 18px}.epin-k{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#2563EB;margin:6px 0}" +
    ".epin-r{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid #E5E7EB;background:#fff;border-radius:12px;padding:10px 12px;margin:6px 0;cursor:pointer;font:inherit;color:inherit}.epin-r.rec{border:2px solid #2563EB;background:#EFF6FF}.epin-r i{font-style:normal;font-size:22px;width:30px;text-align:center}.epin-r span{flex:1;min-width:0}.epin-r b{display:block}.epin-r small{color:#64748B;overflow-wrap:anywhere}" +
    ".epin-mut{color:#64748B;font-size:13.5px}.epin-ok{background:#ECFDF5;border:1px solid #A7F3D0;color:#065F46;border-radius:10px;padding:8px 12px}.epin-go{width:100%;border:0;border-radius:10px;background:#2563EB;color:#fff;font:700 15px inherit;padding:11px;cursor:pointer;margin:4px 0 12px}" +
    ".epin-fab{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:2147482000;border:1px solid #BFDBFE;background:#fff;color:#1D4ED8;border-radius:999px;padding:7px 13px;font:600 13px Inter,system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,.12);cursor:pointer}@media print{.epin-fab{display:none}}";
  function css() { if (document.getElementById("epin-css")) return; var s = document.createElement("style"); s.id = "epin-css"; s.textContent = CSS; document.head.appendChild(s); }

  function open() {
    css(); var os = dev(), can = !!deferred, standalone = window.matchMedia && matchMedia("(display-mode: standalone)").matches;
    var D = { win: ["🖥️", "Download for Windows", EPNM + ".url", "Save it to your Desktop (or pin it to Start). Double-click to open " + NAME + "."],
      ios: ["📱", "Download for iPhone / iPad", EPNM + ".mobileconfig", "After downloading, open Settings → Profile Downloaded → Install. " + NAME + " appears on your Home Screen."],
      android: ["🤖", "Download for Android", EPNM + ".apk", "Open the downloaded " + EPNM + ".apk and tap Install. If asked, allow installs from your browser."],
      mac: ["💻", "Download for Mac", EPNM + ".webloc", "Drag it to your Dock or Applications. In Safari you can also choose File → Add to Dock."],
      linux: ["🐧", "Download for Linux", EPNS + "-install.sh", "Run: sh " + EPNS + "-install.sh — adds " + NAME + " to your applications menu."],
      chromeos: ["💻", "Install on Chromebook", can ? "Install app" : "Install from Chrome", NAME + " installs like any Chromebook app."] };
    var ORD = ["win", "ios", "android", "mac", "linux", "chromeos"];
    function row(k, rec) { var x = D[k]; return '<button class="epin-r' + (rec ? " rec" : "") + '" data-dl="' + k + '"><i aria-hidden="true">' + x[0] + "</i><span><b>" + esc(x[1]) + "</b><small>" + esc(x[2]) + '</small></span><i aria-hidden="true">⬇</i></button>'; }
    var man = "<li><b>Chrome / Edge (Windows, Mac, Linux, Chromebook):</b> click the install icon in the address bar, or ⋮ → Install " + esc(NAME) + ".</li><li><b>Android (Chrome):</b> ⋮ → Install app. <b>Samsung Internet:</b> ☰ → Add page to → Home screen.</li><li><b>iPhone / iPad (Safari):</b> Share → Add to Home Screen.</li><li><b>Mac (Safari 17+):</b> File → Add to Dock.</li><li><b>Firefox:</b> bookmark the site or use the Windows/Mac/Linux file above.</li>";
    var o = document.createElement("div"); o.className = "epin-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
    o.innerHTML = '<div class="epin-m"><div class="epin-h"><b>Install the ' + esc(NAME) + ' app</b><button class="epin-x" aria-label="Close">×</button></div><div class="epin-b">' +
      (standalone ? '<p class="epin-ok">' + esc(NAME) + " is already running as an installed app on this device.</p>" : "") +
      '<p class="epin-mut" style="margin-top:0">Add ' + esc(NAME) + " to your device for a full-screen, app-style experience.</p>" +
      '<div class="epin-k">✨ Recommended for your device</div>' + row(os, true) + '<p class="epin-mut" style="margin:8px 2px 14px">' + esc(D[os][3]) + "</p>" +
      ((can && (os === "win" || os === "mac")) ? '<button class="epin-go" data-now>⬇ Or install as an app (opens in its own window)</button>' : "") +
      '<div class="epin-k">✨ Other devices</div>' + ORD.filter(function (k) { return k !== os; }).map(function (k) { return row(k, false); }).join("") +
      '<details class="epin-man" style="margin-top:12px"><summary>Or add it manually from your browser</summary><ul class="epin-mut" style="margin:10px 0 0;padding-left:20px;line-height:1.7">' + man + "</ul></details>" +
      (framed() ? '<p class="epin-mut" style="margin-top:12px">Viewing this inside another page? Open it in its own tab for one-click install.</p>' : "") +
      '<button class="epin-go" data-close style="margin-top:14px;background:#0F172A">Close</button></div></div>';
    function close() { o.remove(); document.removeEventListener("keydown", k, true); }
    function k(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } }
    async function prompt() { if (!deferred) return; deferred.prompt(); try { var r = await deferred.userChoice; toast(r.outcome === "accepted" ? "Installing…" : "Install dismissed"); } catch (e) {} deferred = null; }
    o.addEventListener("click", function (e) { if (e.target === o) close(); });
    o.querySelector(".epin-x").onclick = close; o.querySelector("[data-close]").onclick = close;
    o.querySelectorAll("[data-dl]").forEach(function (b) { b.onclick = function () { var d = b.dataset.dl; if (d === "chromeos") { if (deferred) prompt(); else o.querySelector(".epin-man").open = true; return; } shortcut(d); }; });
    var n = o.querySelector("[data-now]"); if (n) n.onclick = function () { prompt(); n.remove(); };
    document.addEventListener("keydown", k, true); document.body.appendChild(o); o.querySelector("button").focus();
    return false;
  }

  // Every "Install the app" button on the page opens this same window.
  var RX = /^\W{0,3}\s*(install( the| this)?( \w+){0,2}( app)?|get the app|download (the )?app|add to home screen)\s*$/i;
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("button,a,[role=button]");
    if (!b || b.closest(".epin-ov") || b.hasAttribute("data-epin-skip")) return;
    var t = (b.textContent || "").replace(/\s+/g, " ").trim();
    if (b.getAttribute("data-open") === "install" || (t.length < 40 && RX.test(t))) { e.preventDefault(); e.stopImmediatePropagation(); open(); }
  }, true);

  // A small "Install app" button, only when the page has no install/download button of its own near the top.
  function ownButton() {
    var L = document.querySelectorAll("header button,header a,nav button,nav a,button,a");
    for (var i = 0; i < L.length; i++) {
      var b = L[i], r = b.getBoundingClientRect(); if (!r.width || r.top > 160 || r.bottom < 0) continue;
      var t = ((b.textContent || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "")).toLowerCase();
      if (/install|download|get the app/.test(t)) return true;
    }
    return false;
  }
  function fab() {
    if (document.querySelector(".epin-fab") || (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || ownButton()) return;
    css(); var b = document.createElement("button"); b.className = "epin-fab"; b.type = "button"; b.textContent = "⬇ Install app"; b.title = "Install " + NAME + " on this device"; b.onclick = open; document.body.appendChild(b);
  }
  window.addEventListener("load", function () { setTimeout(fab, 600); });
  window.EPINST = { open: open, shortcut: shortcut };
})();
