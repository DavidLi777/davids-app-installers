/* David's Application Store — site shell for app pages.
   Adds to the app page: the first-visit welcome window (with the davidsapplicationstore.com QR code),
   the install window with real files for every device, sharing, a small menu, and the visitor's
   membership (window.KIT.me) so the app can unlock premium features.
   Settings come from window.KIT_SITE, set in the page just before this script. */
(function () {
  "use strict";
  if (window.KIT && window.KIT.ready) return;
  var S = window.KIT_SITE || {};
  var NAME = S.name || document.title || "App";
  var KEY = S.key || "app";
  var ORIGIN = location.origin;
  var STORE = "https://davidsapplicationstore.com";
  var SHARE = S.share || (NAME + " by David Li.");
  var EMAIL = "davidsapplicationstore@gmail.com";
  var APK = "https://github.com/DavidLi777/davids-app-installers/releases/latest/download/" + KEY + "-android.apk";
  var TOKEN_KEY = "base44_access_token";
  var e = encodeURIComponent;

  // ---- sign-in token handed back after signing in ----
  try {
    var u = new URL(location.href), t = u.searchParams.get("access_token");
    if (t) {
      localStorage.setItem(TOKEN_KEY, t);
      ["access_token", "app_id", "app_base_url", "functions_version", "from_url"].forEach(function (k) { u.searchParams.delete(k); });
      history.replaceState(null, "", u.pathname + u.search + u.hash);
    }
    if (u.searchParams.get("clear_access_token")) { localStorage.removeItem(TOKEN_KEY); }
  } catch (x) { /* ignore */ }
  var token = function () { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (x) { return ""; } };

  // ---- styles ----
  var css = [
    ".kit-back{position:fixed;inset:0;z-index:2147482000;background:rgba(10,12,20,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:15px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#14161c;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}",
    ".kit-back *{box-sizing:border-box}",
    ".kit-modal{background:#fff;border-radius:22px;width:min(560px,100%);max-height:calc(100dvh - 32px);overflow:auto;box-shadow:0 30px 90px rgba(0,0,0,.35);display:flex;flex-direction:column}",
    ".kit-modal.wide{width:min(760px,100%)}",
    ".kit-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px 6px}",
    ".kit-head h2{margin:0;font-size:19px;font-weight:800;letter-spacing:-.01em}",
    ".kit-x{width:40px;height:40px;border-radius:50%;border:1px solid #d9dce4;background:#fff;cursor:pointer;font-size:18px;line-height:1;color:#14161c}",
    ".kit-body{padding:8px 20px 20px;display:flex;flex-direction:column;gap:12px}",
    ".kit-lead{margin:0;color:#424756;font-size:15.5px}",
    ".kit-muted{color:#5b6070;font-size:13.5px;margin:0}",
    ".kit-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}",
    ".kit-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 16px;border-radius:999px;border:1px solid #cfd3dd;background:#fff;color:#14161c;font:600 14.5px/1.2 inherit;cursor:pointer;text-decoration:none}",
    ".kit-btn:hover{background:#f3f4f8}",
    ".kit-btn.pri{background:#4f46e5;border-color:#4f46e5;color:#fff}",
    ".kit-btn.pri:hover{background:#4338ca}",
    ".kit-btn.dark{background:#14161c;border-color:#14161c;color:#fff}",
    ".kit-item{display:flex;align-items:center;gap:12px;width:100%;padding:13px 16px;border-radius:16px;border:1px solid #e1e4ec;background:#fff;cursor:pointer;font:inherit;text-align:left;color:#14161c}",
    ".kit-item:hover{border-color:#a5a9ff;background:#f7f7ff}",
    ".kit-item.rec{background:#4f46e5;border-color:#4f46e5;color:#fff}",
    ".kit-item b{display:block;font-size:15px}.kit-item small{display:block;opacity:.8;font-size:13px}",
    ".kit-item .ic{font-size:22px;width:28px;text-align:center;flex:none}.kit-item .dl{margin-left:auto;font-size:18px;flex:none}",
    ".kit-eyebrow{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5b6070;margin-top:4px}",
    ".kit-store{display:flex;gap:16px;align-items:center;padding:14px;border-radius:16px;background:linear-gradient(135deg,#f4f2ff,#fff4f8);border:1px solid #ece8ff}",
    ".kit-store img{width:112px;height:112px;image-rendering:pixelated;background:#fff;padding:8px;border-radius:12px;flex:none;box-shadow:0 2px 10px rgba(0,0,0,.08)}",
    ".kit-store p{margin:0;font-size:14.5px;line-height:1.55;color:#2b2e3a}",
    ".kit-storelink{font-weight:800;color:#4f46e5;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}",
    ".kit-chips{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:13.5px;color:#5b6070}",
    ".kit-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}",
    ".kit-grid a,.kit-grid button{justify-content:flex-start}",
    ".kit-fab{position:fixed;z-index:2147481000;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;padding:6px 14px 6px 6px;border-radius:999px;border:1px solid rgba(0,0,0,.12);background:rgba(255,255,255,.94);color:#14161c;font:700 13.5px/1 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;box-shadow:0 8px 26px rgba(0,0,0,.22);cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}",
    ".kit-fab img{width:28px;height:28px;border-radius:8px}",
    ".kit-fab.min{padding:6px}.kit-fab.min span{display:none}",
    ".kit-menu{position:fixed;z-index:2147481001;left:max(12px,env(safe-area-inset-left));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 52px);width:min(300px,calc(100vw - 24px));max-height:calc(100dvh - 90px);overflow:auto;background:#fff;color:#14161c;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.3);padding:8px;font:14.5px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
    ".kit-menu a,.kit-menu button{display:flex;gap:10px;align-items:center;width:100%;padding:11px 12px;border-radius:12px;border:0;background:none;color:inherit;font:inherit;text-decoration:none;cursor:pointer;text-align:left}",
    ".kit-menu a:hover,.kit-menu button:hover{background:#f2f3f7}",
    ".kit-menu .who{padding:8px 12px 10px;border-bottom:1px solid #eceef3;margin-bottom:4px;font-size:13px;color:#5b6070}",
    ".kit-menu hr{border:0;border-top:1px solid #eceef3;margin:4px 0}",
    ".kit-toast{position:fixed;z-index:2147483000;left:50%;bottom:80px;transform:translateX(-50%);background:#14161c;color:#fff;padding:10px 18px;border-radius:999px;font:600 14px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)}",
    "@media (max-width:760px){.kit-fab{bottom:calc(78px + env(safe-area-inset-bottom));padding:5px;opacity:.92}.kit-fab span{display:none}.kit-fab img{width:30px;height:30px}.kit-menu{bottom:calc(126px + env(safe-area-inset-bottom))}}",
    "@media (max-width:520px){.kit-store{flex-direction:column;text-align:center}.kit-store img{width:132px;height:132px}}",
    // --- any screen, any orientation ---
    ".kit-back{padding:max(8px,min(16px,2vh)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))}",
    ".kit-modal{max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overscroll-behavior:contain;-webkit-overflow-scrolling:touch}",
    ".kit-head{position:sticky;top:0;background:inherit;z-index:1}",
    "@media (max-height:560px){.kit-head{padding:10px 16px 4px}.kit-head h2{font-size:17px}.kit-body{padding:6px 16px 14px;gap:9px}.kit-x{width:34px;height:34px}.kit-hero img{width:48px!important;height:48px!important;border-radius:12px!important}.kit-hero h3{font-size:18px!important}.kit-lead{font-size:14px}.kit-btn{min-height:38px;padding:8px 14px}.kit-item{padding:9px 12px}.kit-store{padding:10px;gap:12px}.kit-store img{width:84px;height:84px}}",
    "@media (max-height:560px) and (min-width:560px){.kit-store{flex-direction:row;text-align:left}.kit-modal{width:min(720px,100%)}}",
    "@media (max-height:380px){.kit-hero img{display:none}.kit-fab{bottom:max(8px,env(safe-area-inset-bottom))}.kit-menu{bottom:calc(max(8px,env(safe-area-inset-bottom)) + 48px);max-height:calc(100dvh - 64px)}}",
    "@media (max-width:360px){.kit-head h2{font-size:16.5px}.kit-body{padding-left:14px;padding-right:14px}.kit-grid{grid-template-columns:1fr}}",
    "@media (min-width:1600px) and (min-height:900px){.kit-back{font-size:17px}.kit-modal{width:min(640px,100%)}.kit-modal.wide{width:min(880px,100%)}.kit-head h2{font-size:22px}.kit-lead{font-size:17px}.kit-store img{width:132px;height:132px}.kit-store p{font-size:16px}}",
    "@media (min-width:2400px) and (min-height:1300px){.kit-back{zoom:1.3}.kit-fab,.kit-menu{zoom:1.25}}",
    "@media (hover:none){.kit-btn,.kit-item,.kit-menu a,.kit-menu button{touch-action:manipulation}}"
  ].join("\n");
  var st = document.createElement("style"); st.id = "kit-css"; st.textContent = css; document.head.appendChild(st);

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
        var W = document.documentElement.clientWidth || window.innerWidth, H = window.innerHeight, M = 8;
        var all = [], walk = function (n, d) { for (var c = n.firstElementChild; c; c = c.nextElementSibling) { if (/^(SCRIPT|STYLE|LINK|META|SVG|CANVAS|VIDEO|svg)$/.test(c.tagName)) continue; all.push(c); if (d < 4 && all.length < 1500) walk(c, d + 1); } };
        if (document.body) walk(document.body, 1);
        for (var i = 0; i < all.length; i++) {
          var el = all[i];
          if (el.closest && el.closest(".kit-back,.kit-menu,.kit-fab,[data-kit-nofit]")) continue;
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

  // ---- helpers ----
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "html") el.innerHTML = attrs[k];
      else if (k === "text") el.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  var openBack = null;
  function modal(title, body, wide) {
    close();
    var prev = document.activeElement;
    var back = h("div", { class: "kit-back", role: "presentation" });
    var box = h("div", { class: "kit-modal" + (wide ? " wide" : ""), role: "dialog", "aria-modal": "true", "aria-label": title, tabindex: "-1" });
    var x = h("button", { class: "kit-x", "aria-label": "Close", text: "✕", onclick: close });
    box.appendChild(h("div", { class: "kit-head" }, [h("h2", { text: title }), x]));
    box.appendChild(h("div", { class: "kit-body" }, body));
    back.appendChild(box);
    back.addEventListener("mousedown", function (ev) { if (ev.target === back) close(); });
    back._prev = prev;
    document.body.appendChild(back);
    openBack = back;
    box.focus();
    return back;
  }
  function close() {
    if (!openBack) return;
    var p = openBack._prev; openBack.remove(); openBack = null;
    try { p && p.focus && p.focus(); } catch (x) { /* ignore */ }
  }
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { close(); menuClose(); } });
  function toast(t) { var el = h("div", { class: "kit-toast", role: "status", text: t }); document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2400); }
  function saveFile(name, text) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "application/octet-stream" }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function storeBlock() {
    return h("div", { class: "kit-store" }, [
      h("a", { href: STORE, target: "_blank", rel: "noopener noreferrer", "aria-label": "davidsapplicationstore.com" }, [h("img", { src: "/brand/davidsapplicationstore-qr.png", alt: "QR code for davidsapplicationstore.com" })]),
      h("p", null, ["For more of the world's best applications and websites, visit our website ", h("a", { class: "kit-storelink", href: STORE, target: "_blank", rel: "noopener noreferrer", text: "davidsapplicationstore.com" })])
    ]);
  }

  // ---- welcome window (first visit of each browser session) ----
  var WKEY = KEY + ".kit.welcome";
  function welcome() {
    var dont = h("input", { type: "checkbox", id: "kit-dont" });
    var done = function () { try { if (dont.checked) localStorage.setItem(WKEY, "off"); } catch (x) { /* ignore */ } close(); };
    var body = [
      h("div", { class: "kit-hero", style: "display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px" }, [
        h("img", { src: "/icons/icon-192.png", alt: "", width: "72", height: "72", style: "border-radius:18px;box-shadow:0 6px 18px rgba(0,0,0,.15)" }),
        h("h3", { text: S.tagline || ("Welcome to " + NAME), style: "margin:0;font-size:clamp(20px,4.5vw,25px);font-weight:800;letter-spacing:-.01em" }),
        h("p", { class: "kit-lead", text: S.description || "" }),
        h("div", { class: "kit-row", style: "justify-content:center" }, [
          h("button", { class: "kit-btn pri", text: "Start using " + NAME, onclick: done }),
          h("a", { class: "kit-btn", href: "/pricing", text: "See plans" })
        ]),
        (S.chips && S.chips.length) ? h("div", { class: "kit-chips" }, S.chips.map(function (c) { return h("span", { text: c }); })) : null
      ]),
      storeBlock(),
      h("div", { class: "kit-row", style: "justify-content:space-between" }, [
        h("label", { class: "kit-muted", style: "display:flex;gap:8px;align-items:center;cursor:pointer" }, [dont, "Don't show this again"]),
        h("button", { class: "kit-btn dark", text: "Continue", onclick: done })
      ])
    ];
    modal("Welcome to " + NAME, body);
  }

  // ---- install window: a real file for every device ----
  var promptEv = null;
  window.addEventListener("beforeinstallprompt", function (ev) { ev.preventDefault(); promptEv = ev; });
  window.addEventListener("appinstalled", function () { promptEv = null; toast(NAME + " installed"); });
  function device() {
    var ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
    if (/Android/.test(ua)) return "android";
    if (/CrOS/.test(ua)) return "chromeos";
    if (/Windows/.test(ua)) return "windows";
    if (/Macintosh|Mac OS X/.test(ua)) return "mac";
    if (/Linux/.test(ua)) return "linux";
    return "windows";
  }
  var FILES = {
    windows: function () { saveFile(NAME + ".url", "[InternetShortcut]\r\nURL=" + ORIGIN + "/?source=desktop\r\nIconFile=" + ORIGIN + "/favicon.ico\r\nIconIndex=0\r\n"); },
    mac: function () { saveFile(NAME + ".webloc", '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>URL</key><string>' + ORIGIN + "/?source=desktop</string></dict></plist>\n"); },
    linux: function () {
      var slug = KEY.replace(/[^a-z0-9-]/gi, "");
      saveFile(NAME.replace(/\s+/g, "") + "-install.sh", "#!/bin/sh\n# Installs a " + NAME + " launcher in your applications menu.\nset -e\nURL=\"" + ORIGIN + "/?source=desktop\"\nDIR=\"$HOME/.local/share/applications\"\nICON_DIR=\"$HOME/.local/share/icons\"\nmkdir -p \"$DIR\" \"$ICON_DIR\"\n(curl -fsSL \"" + ORIGIN + "/icons/icon-512.png\" -o \"$ICON_DIR/" + slug + ".png\" || wget -qO \"$ICON_DIR/" + slug + ".png\" \"" + ORIGIN + "/icons/icon-512.png\") 2>/dev/null || true\nBROWSER=\"$(command -v google-chrome || command -v chromium || command -v chromium-browser || command -v microsoft-edge || true)\"\nif [ -n \"$BROWSER\" ]; then EXEC=\"$BROWSER --app=$URL\"; else EXEC=\"xdg-open $URL\"; fi\ncat > \"$DIR/" + slug + ".desktop\" <<EOF\n[Desktop Entry]\nType=Application\nName=" + NAME + "\nExec=$EXEC\nIcon=$ICON_DIR/" + slug + ".png\nTerminal=false\nCategories=Utility;\nEOF\nchmod +x \"$DIR/" + slug + ".desktop\"\necho \"" + NAME + " was added to your applications menu.\"\n");
    },
    ios: function () { location.href = "/api/install-ios"; },
    android: function () { location.href = APK; }
  };
  function install() { if (!promptEv) return; promptEv.prompt(); promptEv.userChoice && promptEv.userChoice.then(function () { promptEv = null; }); }
  function download() {
    var can = !!promptEv;
    var items = [
      { id: "windows", ic: "🖥️", t: "Download for Windows", f: NAME + ".url", run: FILES.windows, hint: "Save it to your Desktop (or pin it to Start). Double-click to open " + NAME + "." },
      { id: "ios", ic: "📱", t: "Download for iPhone / iPad", f: NAME + ".mobileconfig", run: FILES.ios, hint: "After downloading, open Settings → Profile Downloaded → Install. " + NAME + " appears on your Home Screen." },
      { id: "android", ic: "🤖", t: "Download for Android", f: NAME + ".apk", run: FILES.android, hint: "Open the downloaded " + NAME + ".apk and tap Install. If asked, allow installs from your browser." },
      { id: "mac", ic: "💻", t: "Download for Mac", f: NAME + ".webloc", run: FILES.mac, hint: "Drag it to your Dock or Applications. In Safari you can also choose File → Add to Dock." },
      { id: "linux", ic: "🐧", t: "Download for Linux", f: NAME.replace(/\s+/g, "") + "-install.sh", run: FILES.linux, hint: "Run: sh " + NAME.replace(/\s+/g, "") + "-install.sh — adds " + NAME + " to your applications menu." },
      { id: "chromeos", ic: "💻", t: "Install on Chromebook", f: can ? "Install app" : "Install from Chrome", run: can ? install : function () { toggleManual(true); }, hint: NAME + " installs like any Chromebook app." }
    ];
    var dev = device(), rec = items.filter(function (i) { return i.id === dev; })[0] || items[0];
    var item = function (it, primary) {
      return h("button", { class: "kit-item" + (primary ? " rec" : ""), onclick: it.run }, [
        h("span", { class: "ic", text: it.ic }), h("span", null, [h("b", { text: it.t }), h("small", { text: it.f })]), h("span", { class: "dl", text: "⬇" })
      ]);
    };
    var manual = h("ul", { class: "kit-muted", style: "margin:0;padding-left:20px;line-height:1.7;display:none" , html:
      "<li><b>Chrome / Edge (Windows, Mac, Linux, Chromebook):</b> click the install icon in the address bar, or ⋮ → Install " + NAME + ".</li>" +
      "<li><b>Android (Chrome):</b> ⋮ → Install app. <b>Samsung Internet:</b> ☰ → Add page to → Home screen.</li>" +
      "<li><b>iPhone / iPad (Safari):</b> Share → Add to Home Screen.</li>" +
      "<li><b>Mac (Safari 17+):</b> File → Add to Dock.</li>" +
      "<li><b>Firefox:</b> bookmark the site or use the Windows/Mac/Linux file above.</li>" });
    var toggleManual = function (on) { manual.style.display = (on === true || manual.style.display === "none") ? "block" : "none"; };
    var body = [
      h("p", { class: "kit-lead", text: "Add " + NAME + " to your device for a full-screen, app-style experience." }),
      h("div", { class: "kit-eyebrow", text: "✨ Recommended for your device" }),
      item(rec, true),
      h("p", { class: "kit-muted", text: rec.hint }),
      (can && (rec.id === "windows" || rec.id === "mac")) ? h("button", { class: "kit-btn", text: "⬇ Or install as an app (opens in its own window)", onclick: install, style: "align-self:flex-start" }) : null,
      h("div", { class: "kit-eyebrow", text: "✨ Other devices" })
    ];
    items.forEach(function (it) { if (it !== rec) body.push(item(it)); });
    body.push(h("button", { class: "kit-btn", text: "▾ Or add it manually from your browser", onclick: toggleManual, style: "align-self:flex-start" }));
    body.push(manual);
    body.push(h("button", { class: "kit-btn", text: "Close", onclick: close, style: "width:100%" }));
    modal("Install the " + NAME + " app", body);
  }

  // ---- sharing: every platform with a share link, plus the device share sheet ----
  function targets(url, text) {
    var both = text + " " + url;
    return [
      ["X (Twitter)", "https://x.com/intent/post?text=" + e(text) + "&url=" + e(url)],
      ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + e(url)],
      ["WhatsApp", "https://wa.me/?text=" + e(both)],
      ["Messenger", "fb-messenger://share/?link=" + e(url)],
      ["Telegram", "https://t.me/share/url?url=" + e(url) + "&text=" + e(text)],
      ["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url=" + e(url)],
      ["Reddit", "https://www.reddit.com/submit?url=" + e(url) + "&title=" + e(NAME + " — " + text)],
      ["Threads", "https://www.threads.net/intent/post?text=" + e(both)],
      ["Bluesky", "https://bsky.app/intent/compose?text=" + e(both)],
      ["Pinterest", "https://pinterest.com/pin/create/button/?url=" + e(url) + "&media=" + e(ORIGIN + "/icons/icon-512.png") + "&description=" + e(text)],
      ["Tumblr", "https://www.tumblr.com/widgets/share/tool?canonicalUrl=" + e(url) + "&title=" + e(NAME) + "&caption=" + e(text)],
      ["LINE", "https://social-plugins.line.me/lineit/share?url=" + e(url)],
      ["VK", "https://vk.com/share.php?url=" + e(url) + "&title=" + e(NAME)],
      ["Weibo", "https://service.weibo.com/share/share.php?url=" + e(url) + "&title=" + e(text)],
      ["Hacker News", "https://news.ycombinator.com/submitlink?u=" + e(url) + "&t=" + e(NAME)],
      ["Email", "mailto:?subject=" + e(NAME) + "&body=" + e(both)],
      ["Text message", "sms:?&body=" + e(both)]
    ];
  }
  function share(opts) {
    opts = opts || {};
    var url = opts.url || (ORIGIN + "/"), text = opts.text || SHARE, title = opts.title || ("Share " + NAME);
    var copyBtn = h("button", { class: "kit-btn", text: "📋 Copy link & message" });
    copyBtn.onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(text + " " + url) : Promise.reject()).then(function () { copyBtn.textContent = "✓ Link copied"; }, function () { prompt("Copy this:", text + " " + url); });
    };
    var body = [
      h("p", { class: "kit-lead", html: "Message: “" + text.replace(/</g, "&lt;") + "” — link: <b>" + url.replace(/</g, "&lt;") + "</b>" }),
      h("div", { class: "kit-row" }, [
        navigator.share ? h("button", { class: "kit-btn pri", text: "📤 Share from this device", onclick: function () { navigator.share({ title: NAME, text: text, url: url }).catch(function () {}); } }) : null,
        copyBtn
      ]),
      h("div", { class: "kit-grid" }, targets(url, text).map(function (t) {
        return h("a", { class: "kit-btn", href: t[1], target: t[1].slice(0, 4) === "http" ? "_blank" : "_self", rel: "noopener noreferrer", text: t[0] });
      })),
      h("p", { class: "kit-muted", text: "Instagram, TikTok and Discord don't offer share links: use “Share from this device” on your phone, or copy the link and paste it into the app." })
    ];
    modal(title, body, true);
  }

  // ---- membership ----
  var KIT = window.KIT = window.KIT || {};
  KIT.me = { signedIn: false, member: false, rank: 0 };
  KIT.loaded = false;
  function loadMe() {
    var tk = token();
    return fetch("/api/kit/me", { headers: tk ? { Authorization: "Bearer " + tk } : {}, cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (me) {
        KIT.me = me || { signedIn: false, member: false, rank: 0 };
        KIT.loaded = true;
        try { localStorage.setItem(KEY + ".kit.me", JSON.stringify({ member: KIT.me.member, rank: KIT.me.rank, plan: KIT.me.plan, at: Date.now() })); } catch (x) { /* ignore */ }
        document.documentElement.classList.toggle("kit-member", !!KIT.me.member);
        window.dispatchEvent(new CustomEvent("kit:member", { detail: KIT.me }));
        paintFab();
        return KIT.me;
      });
  }
  // Last known membership, so premium features don't flicker while the check runs.
  try { var cached = JSON.parse(localStorage.getItem(KEY + ".kit.me") || "null"); if (cached && token()) { KIT.me.member = !!cached.member; KIT.me.rank = cached.rank || 0; KIT.me.plan = cached.plan || null; } } catch (x) { /* ignore */ }
  KIT.isMember = function (minRank) { return !!KIT.me.member && (KIT.me.rank || 0) >= (minRank || 1); };
  KIT.ready = true;
  KIT.refresh = loadMe;
  KIT.whenReady = function (cb) { if (KIT.loaded) cb(KIT.me); else window.addEventListener("kit:member", function f(ev) { window.removeEventListener("kit:member", f); cb(ev.detail); }); };
  KIT.signIn = function () { location.href = "/login?returnTo=" + e(location.pathname + location.search); };
  KIT.pricing = function () { location.href = "/pricing"; };
  KIT.gift = function () { location.href = "/gifts/new"; };
  // Ask for a membership before a premium feature. Returns true when the visitor may use it now.
  KIT.requireMember = function (feature, minRank) {
    if (KIT.isMember(minRank)) return true;
    var tier = (KIT.me.tiers || []).filter(function (t) { return t.rank === (minRank || 1); })[0];
    var need = tier ? tier.name : "a membership";
    modal("Unlock " + (feature || "this feature"), [
      h("p", { class: "kit-lead", text: (feature ? feature + " is" : "This is") + " part of " + NAME + " " + need + ". " + (S.freeNote || "") }),
      h("div", { class: "kit-row" }, [
        h("a", { class: "kit-btn pri", href: "/pricing", text: "See plans" }),
        KIT.me.signedIn ? null : h("button", { class: "kit-btn", text: "I'm already a member — sign in", onclick: KIT.signIn }),
        h("a", { class: "kit-btn", href: "/gifts/new", text: "🎁 Gift it to a friend" })
      ])
    ]);
    return false;
  };
  KIT.openDownload = download;
  KIT.openShare = share;
  KIT.openWelcome = welcome;
  KIT.close = close;
  KIT.toast = toast;

  // ---- floating menu ----
  var fab, menu;
  function menuClose() { if (menu) { menu.remove(); menu = null; fab && fab.setAttribute("aria-expanded", "false"); } }
  function paintFab() {
    if (!fab) return;
    var label = fab.querySelector("span");
    if (label) label.textContent = KIT.me.member ? (KIT.me.planName || "Member") : NAME;
  }
  function openMenu() {
    if (menu) return menuClose();
    var me = KIT.me;
    var link = function (ic, text, href) { return h("a", { href: href, role: "menuitem" }, [ic + "  ", text]); };
    var act = function (ic, text, fn) { return h("button", { role: "menuitem", onclick: function () { menuClose(); fn(); } }, [ic + "  ", text]); };
    menu = h("div", { class: "kit-menu", role: "menu", "aria-label": NAME + " menu" }, [
      h("div", { class: "who", text: me.signedIn ? ((me.name || me.email) + (me.member ? " · " + me.planName : " · Free")) : "You're using the free version" }),
      me.member ? null : link("⭐", "Upgrade — Plans & pricing", "/pricing"),
      link("🎁", "Send a gift", "/gifts/new"),
      act("⬇️", "Download the app", download),
      act("📤", "Share " + NAME, function () { share(); }),
      h("hr"),
      me.signedIn ? link("👤", "My account", "/account") : act("👤", "Sign in or create account", KIT.signIn),
      me.isAdmin ? link("🛠️", "Developer dashboard", "/developer") : null,
      link("❓", "Help & FAQ", "/help"),
      link("👋", "About · Follow David Li", "/about"),
      link("❤️", "Donate", "/donate"),
      act("✨", "Welcome window", welcome),
      h("a", { href: "mailto:" + EMAIL, role: "menuitem", text: "✉️  " + EMAIL })
    ]);
    document.body.appendChild(menu);
    fab.setAttribute("aria-expanded", "true");
  }
  document.addEventListener("click", function (ev) { if (menu && !menu.contains(ev.target) && fab && !fab.contains(ev.target)) menuClose(); });
  // Buttons inside the app can open these windows with data-kit="download|share|pricing|gift|account|welcome".
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest && ev.target.closest("[data-kit]");
    if (!el) return;
    var k = el.getAttribute("data-kit");
    var fn = { download: download, share: function () { share(); }, welcome: welcome, pricing: KIT.pricing, gift: KIT.gift, account: function () { location.href = KIT.me.signedIn ? "/account" : "/login"; }, signin: KIT.signIn }[k];
    if (fn) { ev.preventDefault(); ev.stopPropagation(); fn(); }
  }, true);

  function start() {
    if (S.fab !== false) {
      fab = h("button", { class: "kit-fab" + (S.fabMin ? " min" : ""), "aria-haspopup": "menu", "aria-expanded": "false", title: NAME + " menu", onclick: function (ev) { ev.stopPropagation(); openMenu(); } }, [h("img", { src: "/icons/icon-192.png", alt: "" }), h("span", { text: NAME })]);
      if (S.fabPos) fab.setAttribute("style", S.fabPos);
      document.body.appendChild(fab);
      if (S.fabPos) { /* keep the menu beside a moved button */ }
    }
    loadMe();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {});
    var params = new URLSearchParams(location.search);
    var off = false; try { off = localStorage.getItem(WKEY) === "off" || sessionStorage.getItem(WKEY); sessionStorage.setItem(WKEY, "1"); } catch (x) { /* ignore */ }
    if (params.has("source") || params.has("embed")) off = true;
    if (S.hostWelcome) {
      // The app has its own welcome screen: put the store QR block inside it instead of a second popup.
      var add = function () {
        var hw = typeof S.hostWelcome === "string" ? { sel: S.hostWelcome } : S.hostWelcome;
        document.querySelectorAll(hw.sel).forEach(function (el) {
          if (el.querySelector(".kit-store")) return;
          if (hw.text && (el.textContent || "").indexOf(hw.text) < 0) return;
          var b = storeBlock(); b.style.marginTop = "12px"; el.appendChild(b);
        });
      };
      add();
      var pend = 0; new MutationObserver(function () { if (pend) return; pend = setTimeout(function () { pend = 0; add(); }, 250); }).observe(document.body, { childList: true, subtree: true });
    } else if (!off && S.welcome !== false) setTimeout(welcome, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
