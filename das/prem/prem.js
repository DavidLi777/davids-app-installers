/* David's Application Store — Plus & Pro feature layer.
   Loaded after /kit/shell.js. A site's pack (/prem/pack.js) calls PREM.pack({...}) with its tools and locks.
   Membership comes from window.KIT (rank 1 = first paid tier, rank 2 = second). Admins have every tier. */
(function () {
  "use strict";
  if (window.PREM) return;
  var KIT = window.KIT || { isMember: function () { return false; }, requireMember: function () { location.href = "/pricing"; return false; }, me: {} };
  var S = window.KIT_SITE || {};
  var KEY = (S.key || "app") + ".prem.";
  var doc = document;

  // ---------- tiny DOM helper ----------
  function h(tag, a, kids) {
    var el = doc.createElement(tag);
    if (a) for (var k in a) {
      var v = a[k]; if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else if (k.slice(0, 2) === "on" && typeof v === "function") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    [].concat(kids == null ? [] : kids).forEach(function (c) { if (c == null || c === false) return; el.appendChild(typeof c === "string" || typeof c === "number" ? doc.createTextNode(String(c)) : c); });
    return el;
  }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  var today = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

  // ---------- storage ----------
  function load(k, def) { try { var v = localStorage.getItem(KEY + k); return v == null ? def : JSON.parse(v); } catch (x) { return def; } }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (x) { toast("Your browser storage is full."); } return v; }

  // ---------- files ----------
  function download(name, data, mime) {
    var blob = data instanceof Blob ? data : new Blob([data], { type: mime || "text/plain;charset=utf-8" });
    var a = h("a", { href: URL.createObjectURL(blob), download: name });
    doc.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function csv(rows) { return rows.map(function (r) { return r.map(function (c) { c = c == null ? "" : String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\n"); }
  function parseCSV(text) {
    var rows = [], row = [], cur = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true; else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += c;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return c.trim(); }); });
  }
  function pickFile(accept, asText) {
    return new Promise(function (res) {
      var i = h("input", { type: "file", accept: accept || "*/*", style: { display: "none" } });
      i.onchange = function () { var f = i.files[0]; if (!f) return res(null); var r = new FileReader(); r.onload = function () { res({ name: f.name, type: f.type, data: r.result }); }; asText ? r.readAsText(f) : r.readAsDataURL(f); };
      doc.body.appendChild(i); i.click(); setTimeout(function () { i.remove(); }, 60000);
    });
  }
  // Printable page (the visitor saves it as PDF from the print window).
  function printDoc(title, body, opts) {
    opts = opts || {};
    var w = window.open("", "_blank");
    if (!w) { toast("Allow pop-ups to print or save as PDF."); return; }
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>' +
      '@page{margin:' + (opts.margin || "16mm") + '}body{font:14px/1.55 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111;margin:0 auto;max-width:' + (opts.width || "800px") + ';padding:24px}' +
      'h1{font-size:24px;margin:0 0 4px}h2{font-size:17px;margin:22px 0 8px;border-bottom:1px solid #ddd;padding-bottom:4px}table{border-collapse:collapse;width:100%;margin:8px 0}th,td{border:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top;font-size:13px}th{background:#f3f4f6}' +
      '.muted{color:#666;font-size:12px}.brand{color:#666;font-size:11px;margin-top:28px;border-top:1px solid #eee;padding-top:8px}.pb{page-break-after:always}' + (opts.css || "") +
      '</style></head><body>' + body + '<div class="brand">' + esc(S.name || "") + ' · ' + esc(location.host) + ' · ' + new Date().toLocaleString() + '</div>' +
      '<script>setTimeout(function(){print()},' + (opts.delay || 400) + ')<\/script></body></html>');
    w.document.close();
  }
  // Calendar file so reminders work even when the page is closed.
  function ics(events, name) {
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var f = function (d) { return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + "T" + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + "00Z"; };
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//" + (S.name || "App") + "//EN", "CALSCALE:GREGORIAN"];
    events.forEach(function (e) {
      var st = new Date(e.start), en = new Date(e.end || (+st + 15 * 60000));
      lines.push("BEGIN:VEVENT", "UID:" + uid() + "@" + location.host, "DTSTAMP:" + f(new Date()), "DTSTART:" + f(st), "DTEND:" + f(en), "SUMMARY:" + String(e.title || "").replace(/[\n,;]/g, " "));
      if (e.desc) lines.push("DESCRIPTION:" + String(e.desc).replace(/\n/g, "\\n").replace(/[,;]/g, " "));
      if (e.rrule) lines.push("RRULE:" + e.rrule);
      lines.push("BEGIN:VALARM", "TRIGGER:-PT" + (e.alarm || 0) + "M", "ACTION:DISPLAY", "DESCRIPTION:" + String(e.title || "").replace(/[\n,;]/g, " "), "END:VALARM", "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    download((name || "reminders") + ".ics", lines.join("\r\n"), "text/calendar");
  }

  // ---------- reminders while the page is open ----------
  var timers = [];
  function reminders() { return load("reminders", []); }
  function scheduleAll() {
    timers.forEach(clearTimeout); timers = [];
    var now = Date.now();
    reminders().forEach(function (r) {
      var next = nextTime(r, now); if (!next) return;
      var ms = next - now; if (ms > 2147000000) return;
      timers.push(setTimeout(function () { fire(r); scheduleAll(); }, ms));
    });
  }
  function nextTime(r, now) {
    if (r.off) return 0;
    if (r.at) { var t = new Date(r.at).getTime(); return t > now ? t : 0; }
    if (r.time) {
      var p = r.time.split(":"), d = new Date(); d.setHours(+p[0], +p[1], 0, 0);
      for (var i = 0; i < 8; i++) { if (d.getTime() > now && (!r.days || r.days.indexOf(d.getDay()) >= 0)) return d.getTime(); d.setDate(d.getDate() + 1); }
    }
    return 0;
  }
  function fire(r) {
    toast("⏰ " + r.title);
    try { if (window.Notification && Notification.permission === "granted") new Notification(r.title, { body: r.body || S.name || "", icon: "/icons/icon-192.png" }); } catch (x) { /* ignore */ }
    try { var ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.18, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + 1.1); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 1.1); } catch (x) { /* ignore */ }
  }
  function addReminder(r) { var all = reminders(); r.id = r.id || uid(); all.push(r); save("reminders", all); askNotify(); scheduleAll(); return r; }
  function askNotify() { try { if (window.Notification && Notification.permission === "default") Notification.requestPermission(); } catch (x) { /* ignore */ } }

  // ---------- small charts (SVG) ----------
  function chart(points, o) {
    o = o || {}; var W = o.w || 520, H = o.h || 180, P = 28;
    if (!points.length) return h("p", { class: "pm-muted", text: o.empty || "No data yet." });
    var ys = points.map(function (p) { return +p.y || 0; }), mx = Math.max.apply(null, ys.concat(o.max || 0)), mn = Math.min.apply(null, ys.concat(o.min == null ? 0 : o.min));
    if (mx === mn) mx = mn + 1;
    var X = function (i) { return P + (points.length === 1 ? (W - 2 * P) / 2 : i * (W - 2 * P) / (points.length - 1)); };
    var Y = function (v) { return H - P - (v - mn) / (mx - mn) * (H - 2 * P); };
    var col = o.color || "var(--pm-acc)", s = "";
    if (o.bars) { var bw = Math.max(4, (W - 2 * P) / points.length * .7); points.forEach(function (p, i) { s += '<rect x="' + (X(i) - bw / 2) + '" y="' + Y(+p.y) + '" width="' + bw + '" height="' + (H - P - Y(+p.y)) + '" rx="3" fill="' + col + '"><title>' + esc(p.x) + ": " + p.y + '</title></rect>'; }); }
    else { s += '<polyline fill="none" stroke="' + col + '" stroke-width="2.5" points="' + points.map(function (p, i) { return X(i) + "," + Y(+p.y); }).join(" ") + '"/>'; points.forEach(function (p, i) { s += '<circle cx="' + X(i) + '" cy="' + Y(+p.y) + '" r="3.5" fill="' + col + '"><title>' + esc(p.x) + ": " + p.y + '</title></circle>'; }); }
    s += '<text x="4" y="' + (P - 8) + '" font-size="11" fill="currentColor" opacity=".7">' + Math.round(mx * 10) / 10 + (o.unit || "") + '</text><text x="4" y="' + (H - 6) + '" font-size="11" fill="currentColor" opacity=".7">' + Math.round(mn * 10) / 10 + (o.unit || "") + '</text>';
    var lab = [0, Math.floor((points.length - 1) / 2), points.length - 1].filter(function (v, i, a) { return a.indexOf(v) === i; });
    lab.forEach(function (i) { s += '<text x="' + X(i) + '" y="' + (H - 6) + '" font-size="11" text-anchor="middle" fill="currentColor" opacity=".7">' + esc(points[i].x) + '</text>'; });
    var box = h("div", { class: "pm-chart" }); box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + esc(o.label || "Chart") + '">' + s + "</svg>"; return box;
  }

  // ---------- toast ----------
  function toast(t) {
    if (KIT.toast) return KIT.toast(t);
    var el = h("div", { class: "pm-toast", text: t }); doc.body.appendChild(el); setTimeout(function () { el.remove(); }, 3200);
  }

  // ---------- tiers ----------
  var PACK = null;
  function tierName(r) { var t = (KIT.me && KIT.me.tiers || []).filter(function (x) { return x.rank === r; })[0]; return t ? t.name : (PACK && PACK.tiers && PACK.tiers[r - 1]) || (r === 1 ? "Plus" : "Pro"); }
  function has(r) { return !r || (KIT.me && KIT.me.isAdmin) || KIT.isMember(r); }
  function need(r, name) { if (has(r)) return true; return KIT.requireMember(name, r); }

  // ---------- locks on existing parts of the app ----------
  // rule: { sel: css selector, text: regex on the element's text, tier, name }
  var LOCKS = [];
  function lockText(n) { var t = (n.textContent || "").replace(/🔒.*$/, "").trim().slice(0, 160), a = n.getAttribute("aria-label"); return a ? a + " " + t : t; }
  function matchLock(el) {
    for (var n = el; n && n !== doc.body; n = n.parentElement) {
      for (var i = 0; i < LOCKS.length; i++) {
        var L = LOCKS[i];
        if (L.sel && !n.matches(L.sel)) continue;
        if (L.text && !L.text.test(lockText(n))) continue;
        if (L.when && !L.when(n)) continue;
        return L;
      }
      if (n.classList && n.classList.contains("pm-root")) return null;
    }
    return null;
  }
  function onLockedEvent(ev) {
    if (!LOCKS.length) return;
    var L = matchLock(ev.target); if (!L || has(L.tier)) return;
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    if (ev.type === "click" || ev.type === "change") need(L.tier, L.name);
  }
  ["click", "pointerdown", "mousedown", "touchstart", "change"].forEach(function (t) { doc.addEventListener(t, function (ev) { if (t === "click" || t === "change") onLockedEvent(ev); else { var L = LOCKS.length && matchLock(ev.target); if (L && !has(L.tier)) { ev.stopPropagation(); ev.stopImmediatePropagation(); } } }, true); });
  function badgeLocks() {
    if (!LOCKS.length) return;
    LOCKS.forEach(function (L) {
      if (!L.sel || L.nobadge) return;
      doc.querySelectorAll(L.sel).forEach(function (el) {
        if (L.text && !L.text.test(lockText(el))) return;
        if (L.when && !L.when(el)) return;
        var locked = !has(L.tier), b = el.querySelector(":scope > .pm-lockbadge");
        if (locked && !b) el.appendChild(h("span", { class: "pm-lockbadge", "aria-label": tierName(L.tier) + " feature", text: "🔒 " + tierName(L.tier) }));
        if (!locked && b) b.remove();
      });
    });
  }
  // Locked views opened by address (#hash or ?view=)
  function guardRoutes() {
    (PACK && PACK.routes || []).forEach(function (R) {
      if (R.test(location.hash + location.search + location.pathname) && !has(R.tier)) {
        if (R.back) R.back(); else if (location.hash) history.replaceState(null, "", location.pathname + location.search);
        need(R.tier, R.name);
      }
    });
  }

  // ---------- UI ----------
  var CSS = ".pm-root{--pm-acc:" + "var(--pm-accent,#7c5cff)" + ";font:15px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#eef0f7}" +
    ".pm-fab{position:fixed;z-index:990;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));min-height:44px;padding:0 16px;border-radius:22px;border:1px solid rgba(255,255,255,.28);background:linear-gradient(135deg,#1d1b3a,#3a2a7a);color:#fff;font-weight:700;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.35);cursor:pointer;display:flex;align-items:center;gap:6px}" +
    ".pm-fab .pm-fs{display:none}.pm-fab:hover{filter:brightness(1.12)}.pm-fab:focus-visible,.pm-btn:focus-visible,.pm-card:focus-visible{outline:3px solid #ffd166;outline-offset:2px}" +
    ".pm-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(6,8,20,.72);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px}" +
    ".pm-sheet{width:min(1000px,100%);max-height:min(92vh,100%);overflow:auto;background:#12142a;border:1px solid rgba(255,255,255,.14);border-radius:20px;box-shadow:0 30px 80px rgba(0,0,0,.5)}" +
    ".pm-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:14px 18px;background:rgba(18,20,42,.96);border-bottom:1px solid rgba(255,255,255,.1)}" +
    ".pm-head h2{margin:0;font-size:19px;flex:1;color:#fff;min-width:0;line-height:1.25}.pm-head h2 small{display:block;font-size:12px;font-weight:500;color:#a9aed0}.pm-body{padding:16px 18px 22px}.pm-item>b:first-child{white-space:nowrap}.pm-row>label{flex:0 1 auto}.pm-body h3{margin:16px 0 6px;font-size:16px;color:#fff}.pm-body p{margin:6px 0}" +
    ".pm-btn{min-height:40px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-weight:600;cursor:pointer}.pm-btn:hover{background:rgba(255,255,255,.16)}.pm-btn.pri{background:var(--pm-acc);border-color:transparent}.pm-btn.sm{min-height:32px;padding:0 10px;font-size:13px}.pm-btn.danger{border-color:#ff6b6b;color:#ffb3b3}" +
    ".pm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}" +
    ".pm-card{position:relative;text-align:left;padding:14px;border-radius:16px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#fff;cursor:pointer;font:inherit;min-height:110px}.pm-card:hover{border-color:var(--pm-acc);background:rgba(124,92,255,.12)}" +
    ".pm-card b{display:block;font-size:15px;margin:4px 0 2px;padding-right:64px}.pm-card small{display:block;color:#b9bdd6;font-size:13px}.pm-ic{font-size:24px;display:block;line-height:1.2}.pm-ct{display:block}" +
    ".pm-tag{position:absolute;top:10px;right:10px;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.12);color:#ffe08a}.pm-tag.ok{color:#8ff0b5}" +
    ".pm-sec{margin:18px 0 8px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#a9aed0}" +
    ".pm-plan{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(124,92,255,.25),rgba(255,209,102,.12));margin-bottom:6px}" +
    ".pm-muted{color:#b9bdd6;font-size:13px}.pm-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}" +
    ".pm-root input,.pm-root select,.pm-root textarea{font:inherit;color:#fff;background:#1b1e3a;border:1px solid rgba(255,255,255,.22);border-radius:10px;padding:8px 10px;min-height:40px;box-sizing:border-box;max-width:100%}.pm-root textarea{width:100%;min-height:90px}.pm-root input[type=color]{width:56px!important;min-width:56px;padding:3px}.pm-root input[type=checkbox],.pm-root input[type=radio]{min-height:0;width:18px!important;height:18px;padding:0;accent-color:var(--pm-acc)}.pm-root input[type=range]{padding:0;accent-color:var(--pm-acc)}.pm-root label{font-size:13px;color:#c9cde6;display:flex;flex-direction:column;gap:4px}" +
    ".pm-root table{width:100%;border-collapse:collapse;margin:8px 0;font-size:14px}.pm-root th,.pm-root td{border-bottom:1px solid rgba(255,255,255,.12);padding:7px 6px;text-align:left;vertical-align:top}.pm-root th{color:#c9cde6;font-weight:600}" +
    ".pm-list{display:flex;flex-direction:column;gap:8px}.pm-item{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}.pm-item>div{flex:1;min-width:0}" +
    ".pm-chart{background:rgba(255,255,255,.04);border-radius:12px;padding:6px;color:#c9cde6}.pm-stat{display:inline-flex;flex-direction:column;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.06);min-width:110px}.pm-stat b{font-size:22px}" +
    ".pm-lockbadge{display:inline-block;margin-left:6px;font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px;background:rgba(124,92,255,.85);color:#fff;vertical-align:middle;white-space:nowrap}" +
    ".pm-toast{position:fixed;left:50%;bottom:80px;transform:translateX(-50%);z-index:2147483002;background:#222;color:#fff;padding:10px 16px;border-radius:12px}" +
    "@media (max-width:600px){.pm-ov{padding:0;align-items:stretch}.pm-sheet{max-height:100%;height:100%;border-radius:0;border:0}.pm-head{padding:10px 12px}.pm-head h2{font-size:17px}.pm-body{padding:12px 12px 90px}.pm-grid{grid-template-columns:1fr;gap:8px}.pm-card{min-height:0;padding:12px;display:flex;gap:12px;align-items:flex-start}.pm-card b{margin-top:0}.pm-ic{font-size:26px;flex:none}.pm-row>label{flex:1 1 140px}.pm-row>label>input,.pm-row>label>select{width:100%}.pm-stat{min-width:0;flex:1 1 140px}.pm-fab{min-height:40px;padding:0 12px;font-size:13px}.pm-fab .pm-fl{display:none}.pm-fab .pm-fs{display:inline}}" +
    "@media print{.pm-fab{display:none!important}}";

  var ov = null;
  function close() { if (ov) { ov.remove(); ov = null; doc.removeEventListener("keydown", onKey, true); if (lastFocus) try { lastFocus.focus(); } catch (x) { /* ignore */ } } }
  var lastFocus = null;
  function onKey(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } }
  function sheet(title, body, back, sub) {
    if (!ov) { lastFocus = doc.activeElement; ov = h("div", { class: "pm-root pm-ov", role: "dialog", "aria-modal": "true", "aria-label": title, onclick: function (e) { if (e.target === ov) close(); } }); doc.body.appendChild(ov); doc.addEventListener("keydown", onKey, true); }
    ov.innerHTML = ""; ov.setAttribute("aria-label", title);
    var sh = h("div", { class: "pm-sheet" }, [
      h("div", { class: "pm-head" }, [back ? h("button", { class: "pm-btn sm", text: "← Back", onclick: back }) : null, h("h2", {}, [title, sub ? h("small", { text: sub }) : null]), h("button", { class: "pm-btn sm", "aria-label": "Close", text: "✕", onclick: close })]),
      h("div", { class: "pm-body" }, body)
    ]);
    ov.appendChild(sh); var f = sh.querySelector("button,input,select,textarea"); if (f) f.focus();
    return sh.querySelector(".pm-body");
  }

  function openTool(t) {
    if (!need(t.tier, t.title)) return;
    var body = sheet(t.icon + "  " + t.title, [], home);
    try { t.open(body, API, t); } catch (x) { body.appendChild(h("p", { text: "Something went wrong opening this tool. Please reload the page." })); console.error(x); }
  }
  function home() {
    if (!PACK) return;
    if (PACK.free) {
      var fk = [h("div", { class: "pm-plan" }, [h("div", { style: { flex: "1", minWidth: "220px" } }, [h("b", { text: "Everything here is free for everyone." }), h("div", { class: "pm-muted", text: S.freeNote || "" })]),
        h("a", { class: "pm-btn pri", href: "/donate", style: { display: "inline-flex", alignItems: "center", textDecoration: "none" }, text: "♥ Donate" })]), h("div", { class: "pm-grid" }, PACK.tools.map(function (t) {
        return h("button", { class: "pm-card", onclick: function () { openTool(t); } }, [h("span", { class: "pm-ic", "aria-hidden": "true", text: t.icon }), h("span", { class: "pm-ct" }, [h("b", { text: t.title }), h("small", { text: t.desc })])]);
      }))];
      return sheet(PACK.title || "Extra tools", fk, null, S.name || "");
    }
    var r = (KIT.me && KIT.me.isAdmin) ? 9 : (KIT.me && KIT.me.member ? KIT.me.rank || 1 : 0);
    var planLine = r >= 9 ? "Developer: every tier is unlocked." : r ? "Your plan: " + (KIT.me.planName || tierName(r)) + ". Thank you for your support!" : "You're on the free version. Everything marked with a lock is part of a paid plan.";
    var kids = [h("div", { class: "pm-plan" }, [h("div", { style: { flex: "1", minWidth: "220px" } }, [h("b", { text: planLine }), h("div", { class: "pm-muted", text: S.freeNote || "" })]),
      r >= (PACK.tiers || [1, 2]).length ? null : h("a", { class: "pm-btn pri", href: "/pricing", style: { display: "inline-flex", alignItems: "center", textDecoration: "none" }, text: r ? "Upgrade" : "See plans" }),
      KIT.me && KIT.me.signedIn ? null : h("button", { class: "pm-btn", text: "Sign in", onclick: function () { KIT.signIn && KIT.signIn(); } })])];
    var groups = [[1, PACK.tiers[0]], [2, PACK.tiers[1]], [3, PACK.tiers[2]]].filter(function (g) { return g[1]; });
    groups.forEach(function (g) {
      var tools = PACK.tools.filter(function (t) { return t.tier === g[0]; });
      if (!tools.length) return;
      kids.push(h("div", { class: "pm-sec", text: g[1] + " tools" + (g[0] > 1 ? " · includes everything in " + PACK.tiers[g[0] - 2] : "") }));
      kids.push(h("div", { class: "pm-grid" }, tools.map(function (t) {
        var ok = has(t.tier);
        return h("button", { class: "pm-card", onclick: function () { openTool(t); } }, [h("span", { class: "pm-tag" + (ok ? " ok" : ""), text: ok ? "✓ " + g[1] : "🔒 " + g[1] }), h("span", { class: "pm-ic", "aria-hidden": "true", text: t.icon }), h("span", { class: "pm-ct" }, [h("b", { text: t.title }), h("small", { text: t.desc })])]);
      })));
    });
    if (PACK.unlocks && PACK.unlocks.length) {
      kids.push(h("div", { class: "pm-sec", text: "Also unlocked in the app" }));
      kids.push(h("ul", { class: "pm-muted", style: { margin: "0", paddingLeft: "18px" } }, PACK.unlocks.map(function (u) { return h("li", { text: u[1] + " (" + tierName(u[0]) + ")" }); })));
    }
    sheet(PACK.title || PACK.tiers.join(" & "), kids, null, S.name || "");
  }

  // In-page prompt and confirm (native dialogs are blocked in some browsers and app views)
  function dialogBox(msg, withInput, def, okText) {
    return new Promise(function (res) {
      var inp = withInput ? h("input", { value: def || "", style: { width: "100%" } }) : null;
      var wrap = h("div", { class: "pm-root", style: { position: "fixed", inset: "0", zIndex: "2147483003", background: "rgba(0,0,0,.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" } });
      var done = function (v) { wrap.remove(); res(v); };
      var box = h("div", { class: "pm-sheet", role: "alertdialog", "aria-modal": "true", "aria-label": msg, style: { width: "min(420px,100%)", height: "auto", padding: "18px", borderRadius: "16px" } }, [
        h("p", { style: { margin: "0 0 12px", color: "#fff", fontWeight: "600" }, text: msg }), inp,
        h("div", { class: "pm-row", style: { justifyContent: "flex-end", marginTop: "14px" } }, [h("button", { class: "pm-btn", text: "Cancel", onclick: function () { done(withInput ? null : false); } }), h("button", { class: "pm-btn pri", text: okText || "OK", onclick: function () { done(withInput ? inp.value.trim() || null : true); } })])]);
      wrap.appendChild(box); wrap.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") done(withInput ? null : false); if (e.key === "Enter" && withInput) done(inp.value.trim() || null); });
      doc.body.appendChild(wrap); (inp || box.querySelector(".pri")).focus();
    });
  }
  function ask(msg, def, okText) { return dialogBox(msg, true, def, okText || "Save"); }
  function confirmBox(msg, okText) { return dialogBox(msg, false, "", okText); }

  var API = { ask: ask, confirm: confirmBox, h: h, esc: esc, uid: uid, today: today, load: load, save: save, download: download, csv: csv, parseCSV: parseCSV, pickFile: pickFile, print: printDoc, ics: ics, chart: chart, toast: toast, addReminder: addReminder, reminders: reminders, saveReminders: function (a) { save("reminders", a); scheduleAll(); }, askNotify: askNotify, has: has, need: need, tierName: tierName, home: home, close: close, sheet: sheet, site: S };

  window.PREM = {
    api: API,
    open: home,
    openTool: function (id) { var t = PACK && PACK.tools.filter(function (x) { return x.id === id; })[0]; if (t) openTool(t); },
    has: has, need: need,
    pack: function (p) {
      PACK = p; p.tiers = p.tiers || ["Plus", "Pro"]; p.tools = p.tools || [];
      LOCKS = (p.locks || []).slice();
      var st = h("style", { text: CSS + (p.css || "") }); doc.head.appendChild(st);
      if (p.accent) doc.documentElement.style.setProperty("--pm-accent", p.accent);
      if (!p.nofab) {
        var fab = h("button", { class: "pm-root pm-fab", "aria-label": "Open " + (p.title || p.tiers.join(" & ")) + " tools", title: p.fabText || p.tiers.join(" & "), onclick: home }, [h("span", { "aria-hidden": "true", text: "✨" }), h("span", { class: "pm-fl", text: p.fabText || p.tiers.join(" & ") }), h("span", { class: "pm-fs", "aria-hidden": "true", text: p.free ? "Tools" : p.tiers[0] })]);
        if (p.fabStyle) fab.style.cssText += p.fabStyle;
        doc.body.appendChild(fab);
      }
      var refresh = function () { badgeLocks(); guardRoutes(); };
      if (KIT.whenReady) KIT.whenReady(refresh);
      window.addEventListener("kit:member", refresh);
      window.addEventListener("hashchange", guardRoutes);
      var blocked = function (f) {
        var r = f.getBoundingClientRect(), vis = f.style.visibility, scrolls = doc.documentElement.scrollHeight > innerHeight + 40, hit = null;
        if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) return { r: { left: 0, right: 0, top: 0, bottom: 0, width: 999, height: 999 } };
        f.style.visibility = "hidden";
        [[.12, .5], [.5, .5], [.88, .5], [.5, .12], [.5, .88]].some(function (pt) {
          var els = doc.elementsFromPoint(r.left + r.width * pt[0], r.top + r.height * pt[1]);
          for (var k = 0; k < els.length; k++) {
            var el = els[k]; if (el.closest(".pm-root")) continue;
            var fixedAnc = null;
            for (var a = el; a && a !== doc.body && a !== doc.documentElement; a = a.parentElement) { var cs = getComputedStyle(a); if (cs.position === "fixed" || cs.position === "sticky") { var o = a.getBoundingClientRect(); if (o.width * o.height <= innerWidth * innerHeight * 0.5 && +cs.opacity > 0.05) fixedAnc = a; break; } }
            if (fixedAnc) { hit = { el: fixedAnc, r: fixedAnc.getBoundingClientRect() }; return true; }
            var c = el.closest("a,button,input,select,textarea,[role=button],[role=tab]");
            if (c && !scrolls) { hit = { el: c, r: c.getBoundingClientRect() }; return true; }
          }
          return false;
        });
        f.style.visibility = vis; return hit;
      };
      var placeFab = function (f) {
        if (f.style.display === "none" || f.dataset.placed === "1" && !blocked(f)) return;
        var base = (PACK.fabStyle || ""), set = function (css) { f.style.cssText = base + ";" + css; };
        set(""); var hit = blocked(f); if (!hit) { f.dataset.placed = "1"; return; }
        // a small floating button next to us (for example the app menu bubble): sit beside it
        var r = f.getBoundingClientRect();
        if (hit.r.width < 90 && hit.r.height < 90) { set(r.left < innerWidth / 2 ? "left:" + Math.round(hit.r.right + 8) + "px;right:auto" : "right:" + Math.round(innerWidth - hit.r.left + 8) + "px;left:auto"); if (!blocked(f)) { f.dataset.placed = "1"; return; } }
        // a bar along the bottom: sit just above it
        if (hit.r.width >= 90) { set("bottom:" + Math.round(innerHeight - hit.r.top + 8) + "px;top:auto"); if (!blocked(f)) { f.dataset.placed = "1"; return; } }
        var spots = ["left:auto;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));top:auto", "left:auto;right:max(14px,env(safe-area-inset-right));top:max(70px,env(safe-area-inset-top));bottom:auto", "left:max(14px,env(safe-area-inset-left));right:auto;top:max(70px,env(safe-area-inset-top));bottom:auto", "left:50%;transform:translateX(-50%);bottom:max(14px,env(safe-area-inset-bottom));top:auto"];
        for (var k = 0; k < spots.length; k++) { set(spots[k]); if (!blocked(f)) { f.dataset.placed = "1"; return; } }
        set(""); f.dataset.placed = "1";
      };
      var syncFab = function () { var f = doc.querySelector(".pm-fab"); if (!f) return; var open = [].some.call(doc.querySelectorAll('dialog[open],[aria-modal="true"],[role="dialog"],[role="alertdialog"]'), function (el) { if (el.closest(".pm-root")) return false; var r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 150 && r.height > 100 && cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.05; }); f.style.display = open ? "none" : ""; placeFab(f); };
      var mo = new MutationObserver(function () { clearTimeout(mo.t); mo.t = setTimeout(function () { badgeLocks(); syncFab(); }, 250); });
      mo.observe(doc.body, { childList: true, subtree: true });
      setTimeout(refresh, 600); setTimeout(syncFab, 900); setInterval(syncFab, 2000); window.addEventListener("resize", function () { var f = doc.querySelector(".pm-fab"); if (f) { f.dataset.placed = ""; syncFab(); } });
      scheduleAll();
      if (p.init) try { p.init(API); } catch (x) { console.error(x); }
      // Let other parts of the page open tools: <button data-prem="tool-id">
      doc.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-prem]"); if (b) { e.preventDefault(); var id = b.getAttribute("data-prem"); id === "home" ? home() : window.PREM.openTool(id); } });
    }
  };
})();
