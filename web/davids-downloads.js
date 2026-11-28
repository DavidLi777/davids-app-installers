/* David's Application Store: download window, shared by every site.
   <script src="/davids-downloads.js" data-app="<app-id>" data-name="App name" data-hook="css selectors"></script>
   Offers a direct download for every system: installers for Windows, Mac, Linux and Android, an install file for
   iPhone and iPad, one-click install for Chromebook (and Chrome or Edge anywhere), and shortcut files for any computer.
   Opens from any element with data-davids-download, from the selectors in data-hook, or DavidsDownloads.open(). */
(function () {
  "use strict";
  if (window.DavidsDownloads) return;
  var me = document.currentScript || document.querySelector('script[src*="davids-downloads.js"]');
  var APP = (me && me.getAttribute("data-app")) || "app";
  var NAME = (me && me.getAttribute("data-name")) || document.title;
  var HOOK = (me && me.getAttribute("data-hook")) || "";
  var BASE = "https://github.com/DavidLi777/davids-app-installers/releases/latest/download/";

  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener("appinstalled", function () { deferred = null; });

  var ua = navigator.userAgent || "", plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (/Mac/.test(plat) && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var isCrOS = /CrOS/.test(ua);
  var isWin = !isAndroid && /Win/i.test(plat + ua);
  var isMac = !isIOS && /Mac/i.test(plat);
  var isLinux = !isAndroid && !isCrOS && /Linux/i.test(plat + ua);
  var isDeb = isLinux && /Ubuntu|Debian|Mint|Pop!_OS/i.test(ua);
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;

  var ICONS = {
    win: '<path d="M3 5.5 10.5 4.5v7H3zM11.5 4.3 21 3v8.5h-9.5zM3 12.5h7.5v7L3 18.5zM11.5 12.5H21V21l-9.5-1.3z"/>',
    mac: '<path d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.8-2.3c.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-.9-2.5-3.7zM14.1 5.6c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.2z"/>',
    linux: '<path d="M12 2c-2.2 0-3.5 1.9-3.5 4.3 0 1.4.4 2.4.1 3.5-.5 1.6-2.6 3.6-3 6.2-.2 1.5.4 2.8 1.6 3.4 1 .5 2.1.4 2.9.1.7.8 1.8 1.5 3.9 1.5s3.2-.7 3.9-1.5c.8.3 1.9.4 2.9-.1 1.2-.6 1.8-1.9 1.6-3.4-.4-2.6-2.5-4.6-3-6.2-.3-1.1.1-2.1.1-3.5C15.5 3.9 14.2 2 12 2zm-1.6 4.2c.4 0 .7.5.7 1s-.3 1-.7 1-.7-.5-.7-1 .3-1 .7-1zm3.2 0c.4 0 .7.5.7 1s-.3 1-.7 1-.7-.5-.7-1 .3-1 .7-1zM12 9c.9 0 2 .6 2 1s-1.1 1.2-2 1.2-2-.8-2-1.2 1.1-1 2-1z"/>',
    android: '<path d="M7.2 9h9.6c.7 0 1.2.5 1.2 1.2v6.6c0 .7-.5 1.2-1.2 1.2h-.8v2.4a1.2 1.2 0 0 1-2.4 0V18h-3.2v2.4a1.2 1.2 0 0 1-2.4 0V18h-.8C6.5 18 6 17.5 6 16.8v-6.6C6 9.5 6.5 9 7.2 9zM3.6 9.4a1.2 1.2 0 0 1 1.2 1.2v4.8a1.2 1.2 0 0 1-2.4 0v-4.8a1.2 1.2 0 0 1 1.2-1.2zm16.8 0a1.2 1.2 0 0 1 1.2 1.2v4.8a1.2 1.2 0 0 1-2.4 0v-4.8a1.2 1.2 0 0 1 1.2-1.2zM8 3.2l.9 1.5A6.2 6.2 0 0 1 12 4c1.1 0 2.2.3 3.1.7l.9-1.5.6.3-.9 1.6A5.6 5.6 0 0 1 18 8.2H6a5.6 5.6 0 0 1 2.3-3.1l-.9-1.6zM9.5 6.2a.6.6 0 1 0 0 1.2.6.6 0 0 0 0-1.2zm5 0a.6.6 0 1 0 0 1.2.6.6 0 0 0 0-1.2z"/>',
    chromebook: '<path d="M4 5h16a1 1 0 0 1 1 1v10H3V6a1 1 0 0 1 1-1zm1 2v7h14V7zM1 17h22v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z"/>',
    globe: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.9a15.6 15.6 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4c.8 1.1 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.9 1.9-4zM4.3 14a8 8 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4zm.8 2h2.9c.3 1.3.8 2.5 1.4 3.6A8 8 0 0 1 5.1 16zM8 8H5.1a8 8 0 0 1 4.3-3.6C8.8 5.5 8.3 6.7 8 8zm4 12c-.8-1.1-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.9-1.9 4zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6c.6-1.1 1.1-2.3 1.4-3.6h2.9a8 8 0 0 1-4.3 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8 8 0 0 1 0 4z"/>',
    phone: '<path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 3v13h8V5zm4 14.2a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8z"/>'
  };
  var ROWS = [
    { k: "win", os: "Windows", file: APP + "-windows.exe", ext: ".exe", icon: "win", match: isWin,
      tip: "Open the file. If Windows shows “Windows protected your PC”, choose <b>More info → Run anyway</b>. The app installs and opens by itself." },
    { k: "mac", os: "Mac", file: APP + "-mac.dmg", ext: ".dmg", icon: "mac", match: isMac,
      tip: "Open the file and drag the app into Applications. The first time, right-click the app and choose <b>Open</b> (or System Settings → Privacy &amp; Security → <b>Open Anyway</b>). Works on Intel and Apple silicon Macs." },
    { k: "appimage", os: "Linux (any) · Steam Deck", file: APP + "-linux.AppImage", ext: ".AppImage", icon: "linux", match: isLinux && !isDeb,
      tip: "Right-click the file → Properties → allow it to run as a program, then double-click it. On Steam Deck, use Desktop Mode." },
    { k: "deb", os: "Linux (Ubuntu / Debian)", file: APP + "-linux.deb", ext: ".deb", icon: "linux", match: isDeb,
      tip: "Double-click the file to install it, or run <code>sudo apt install ./" + APP + "-linux.deb</code>." },
    { k: "apk", os: "Android", file: APP + "-android.apk", ext: ".apk", icon: "android", match: isAndroid,
      tip: "Open the downloaded file. If asked, allow your browser to install apps, then tap <b>Install</b>." }
  ];

  var css = "#ddl-back{position:fixed;inset:0;z-index:2147483600;background:rgba(10,12,20,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1d2230}" +
    "#ddl{background:#fff;border-radius:18px;max-width:520px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 24px 60px rgba(0,0,0,.35);padding:22px 22px 16px}" +
    "#ddl h2{margin:0 0 4px;font-size:20px}#ddl .sub{margin:0 0 14px;color:#5b6274;font-size:13.5px}" +
    "#ddl .row{display:flex;align-items:center;gap:12px;padding:11px 12px;border:1px solid #e6e8ef;border-radius:12px;margin:8px 0}" +
    "#ddl .row.rec{border-color:#7a4fa8;background:#f7f2fd}#ddl .row svg{width:26px;height:26px;flex:none;fill:#2b3142}" +
    "#ddl .row .t{flex:1;min-width:0}#ddl .row b.os{display:block;font-size:15px}#ddl .row small{color:#6a7184;font-size:12.5px}" +
    "#ddl .tag{display:inline-block;background:#7a4fa8;color:#fff;border-radius:999px;padding:1px 8px;font-size:11px;margin-left:6px;vertical-align:1px}" +
    "#ddl a.get,#ddl button.get{flex:none;background:#1d2230;color:#fff;border:0;border-radius:999px;padding:8px 14px;font:600 13.5px system-ui,sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap}" +
    "#ddl .row.rec .get{background:#7a4fa8}#ddl .tip{display:none;margin:-2px 0 8px;padding:9px 12px;background:#f4f5f9;border-radius:10px;font-size:13px;color:#39404f}" +
    "#ddl .btns{display:flex;gap:6px;flex:none}#ddl button.get.alt{background:#eef0f6;color:#1d2230}#ddl .row.rec button.get.alt{background:#e9dff6;color:#3b2460}" +
    "#ddl .tip.on{display:block}#ddl code{background:#e9ebf2;border-radius:5px;padding:1px 5px;font-size:12px}" +
    "#ddl .foot{margin-top:12px;font-size:12.5px;color:#6a7184;display:flex;justify-content:space-between;gap:10px;align-items:center}" +
    "#ddl .x{background:none;border:0;font-size:14px;color:#3b4252;cursor:pointer;padding:6px 10px;border-radius:8px}#ddl .x:hover{background:#f0f1f5}" +
    "@media (prefers-color-scheme:dark){#ddl{background:#1b1e27;color:#eceef4}#ddl .sub,#ddl .row small,#ddl .foot{color:#a3a9b8}#ddl .row{border-color:#2f3442}#ddl .row.rec{background:#2a2238}#ddl .row svg{fill:#e5e7ee}#ddl .tip{background:#252935;color:#d6d9e2}#ddl code{background:#323745}#ddl a.get,#ddl button.get{background:#eceef4;color:#1b1e27}#ddl .x{color:#d6d9e2}#ddl button.get.alt{background:#323745;color:#eceef4}#ddl .x:hover{background:#2a2e3a}}";

  function el(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstChild; }
  function svg(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + "</svg>"; }

  var SITE = location.origin + "/";
  var CLIP = "https://ultimahealth.davidsapplicationstore.com/api/webclip?app=" + encodeURIComponent(APP);
  function rowHtml(o) {
    return '<div class="row' + (o.rec ? " rec" : "") + '">' + svg(o.icon) + '<div class="t"><b class="os">' + o.os + (o.rec ? '<span class="tag">Your device</span>' : "") +
      "</b><small>" + o.small + "</small></div>" + (o.btn || "") + "</div>" + (o.tip ? '<div class="tip" data-tip="' + o.k + '">' + o.tip + "</div>" : "");
  }
  // iPhone / iPad: a real file. Safari downloads it, Settings installs it, and the app lands on the Home Screen.
  function iosRow(rec) {
    return rowHtml({ k: "ios", rec: rec, icon: "phone", os: "iPhone · iPad", small: ".mobileconfig file · adds the app to your Home Screen",
      btn: standalone && isIOS ? "" : '<a class="get" href="' + CLIP + '" data-k="ios">Download</a>',
      tip: "Open this page in <b>Safari</b>. Tap <b>Allow</b>, then open <b>Settings</b> → <b>Profile Downloaded</b> (near the top) → <b>Install</b>. " + NAME.replace(/</g, "&lt;") + " appears on your Home Screen and opens full screen. Remove it any time like any other app." });
  }
  // Chromebook (and Chrome or Edge anywhere): one click installs the app from this window.
  function chromebookRow(rec) {
    var btn = "", small;
    if (standalone) small = "Already installed on this device.";
    else if (deferred) { small = "Installs in one click · opens in its own window · works offline"; btn = '<button class="get" data-pwa>Install</button>'; }
    else small = "Open this page in Chrome on the Chromebook, then press <b>Install</b> here.";
    return rowHtml({ k: "cros", rec: rec, icon: "chromebook", os: "Chromebook", small: small, btn: btn });
  }
  // Every computer: install in one click where the browser allows it, or download a shortcut file.
  function webRow(rec) {
    var f = isWin ? { ext: ".url", name: APP + ".url", type: "application/internet-shortcut", body: "[InternetShortcut]\r\nURL=" + SITE + "\r\nIconIndex=0\r\nIconFile=" + SITE + "favicon.ico\r\n" }
      : isMac ? { ext: ".webloc", name: APP + ".webloc", type: "application/x-webloc", body: '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>URL</key><string>' + SITE + "</string></dict></plist>\n" }
      : (isLinux || isCrOS) ? { ext: ".desktop", name: APP + ".desktop", type: "application/x-desktop", body: "[Desktop Entry]\nType=Link\nName=" + NAME + "\nURL=" + SITE + "\nIcon=web-browser\n" }
      : { ext: ".url", name: APP + ".url", type: "application/internet-shortcut", body: "[InternetShortcut]\r\nURL=" + SITE + "\r\n" };
    shortcut = f;
    var btn = (deferred && !standalone && !isIOS ? '<button class="get" data-pwa>Install</button> ' : "") + '<button class="get alt" data-shortcut>Shortcut</button>';
    return rowHtml({ k: "web", rec: rec, icon: "globe", os: "Browser app · Windows · Mac · Linux",
      small: (deferred && !standalone ? "<b>Install</b> adds it in one click (Chrome, Edge). " : "") + f.ext + " shortcut file · opens the app from your desktop",
      btn: '<span class="btns">' + btn + "</span>",
      tip: "Double-click the downloaded <b>" + f.name + "</b> to open " + NAME.replace(/</g, "&lt;") + ". Keep it on your desktop or pin it to your taskbar or dock." });
  }
  var shortcut = null;
  function saveShortcut() {
    if (!shortcut) return;
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([shortcut.body], { type: shortcut.type }));
    a.download = shortcut.name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  // Which installer files exist right now (checked once per visit). Until the first build is published,
  // only the install-from-browser option shows, so no one ever gets a broken download.
  var assets = null, checking = null;
  function checkAssets() {
    if (assets) return Promise.resolve(assets);
    try { var c = JSON.parse(sessionStorage.getItem("ddl-assets") || "null"); if (c && Date.now() - c.at < 36e5) { assets = c.names; return Promise.resolve(assets); } } catch (x) {}
    if (!checking) checking = fetch("https://api.github.com/repos/DavidLi777/davids-app-installers/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : { assets: [] }; })
      .then(function (j) { assets = (j.assets || []).map(function (a) { return a.name; }); try { sessionStorage.setItem("ddl-assets", JSON.stringify({ at: Date.now(), names: assets })); } catch (x) {} return assets; })
      .catch(function () { assets = null; checking = null; return null; });
    return checking;
  }
  checkAssets();

  function open() {
    if (!assets) { checkAssets().then(function () { render(); }); return; }
    render();
  }
  function render() {
    close();
    if (!document.getElementById("ddl-css")) { var st = document.createElement("style"); st.id = "ddl-css"; st.textContent = css; document.head.appendChild(st); }
    var have = assets || [];
    var rows = ROWS.filter(function (r) { return have.indexOf(r.file) >= 0; }).sort(function (a, b) { return (b.match ? 1 : 0) - (a.match ? 1 : 0); });
    var deskMatch = rows.some(function (r) { return r.match; });
    var html = '<div id="ddl-back" role="dialog" aria-modal="true" aria-labelledby="ddl-h"><div id="ddl">' +
      '<h2 id="ddl-h">Download ' + NAME.replace(/</g, "&lt;") + "</h2>" +
      '<p class="sub">Install it as a real app, straight from this window. It opens with no internet; sign-in and purchases sync when you’re back online.</p>';
    // The row for this device comes first, then every other system, so any file can be fetched for another device.
    if (isIOS) html += iosRow(true);
    if (isCrOS) html += chromebookRow(true);
    rows.forEach(function (r) {
      html += rowHtml({ k: r.k, rec: r.match, icon: r.icon, os: r.os, small: r.ext + " file",
        btn: '<a class="get" href="' + BASE + r.file + '" download="' + r.file + '" data-k="' + r.k + '">Download</a>', tip: r.tip });
    });
    if (!isIOS) html += iosRow(false);
    if (!isCrOS) html += chromebookRow(false);
    html += webRow(!isIOS && !isCrOS && !deskMatch);
    if (!rows.length) html += '<p class="sub" style="margin-top:12px">Installers for Windows, Mac, Linux and Android are being built. Until then, use the options above.</p>';
    html += '<div class="foot"><span>Free · no account needed to install</span><button class="x" data-close>Close</button></div></div></div>';
    var back = el(html);
    document.body.appendChild(back);
    back.addEventListener("click", function (e) {
      var t = e.target;
      if (t === back || (t.closest && t.closest("[data-close]"))) { close(); return; }
      var a = t.closest && t.closest("a.get");
      if (a) { var tip = back.querySelector('[data-tip="' + a.getAttribute("data-k") + '"]'); if (tip) tip.classList.add("on"); a.textContent = "Downloading…"; setTimeout(function () { a.textContent = "Download again"; }, 2500); return; }
      if (t.closest && t.closest("[data-shortcut]")) { saveShortcut(); var tw = back.querySelector('[data-tip="web"]'); if (tw) tw.classList.add("on"); return; }
      if (t.closest && t.closest("[data-pwa]") && deferred) { deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; close(); }); }
    });
    document.addEventListener("keydown", onKey);
    var first = back.querySelector(".row.rec .get, .get"); if (first) first.focus();
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  function close() { var b = document.getElementById("ddl-back"); if (b) b.remove(); document.removeEventListener("keydown", onKey); }

  function hooked(t) {
    if (!t || !t.closest) return null;
    return t.closest("[data-davids-download]" + (HOOK ? "," + HOOK : ""));
  }
  document.addEventListener("click", function (e) {
    if (hooked(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); open(); }
  }, true);

  window.DavidsDownloads = { open: open, close: close, app: APP, hook: function (doc) {
    // For pages that run inside a same-origin frame: their download buttons open this window too.
    try { doc.addEventListener("click", function (e) { if (hooked(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); open(); } }, true); } catch (x) {}
  } };
  if (/[?&#]download\b/.test(location.search + location.hash)) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", open); else open();
  }
})();
