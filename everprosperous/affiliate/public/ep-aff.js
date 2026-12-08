/* EverProsperous Partner Program — runs on all 16 EverProsperous sites.
   • 60-day referral capture from ?ref= / ?via= (localStorage + first-party cookie, last click wins)
   • self-referral blocking, referral pass-through on links between EverProsperous sites
   • referral code sent with Web (Stripe) checkout — the server adds it to Stripe metadata
   • Partner Program entry points, Developer Console “Sync to Hub” bar, ?hub_cmd developer links */
(function () {
  "use strict";
  if (window.EPAFF) return;
  var KEY = "ep_ref", DAYS = 60, MS = DAYS * 864e5;
  var HUB = "https://everprosperouscompany.com";
  var IS_HUB = /^(www\.)?everprosperouscompany\.com$|^everprosperous-business-studios\.base44\.app$/i.test(location.hostname);
  var clean = function (r) { r = String(r || "").trim().toLowerCase(); return /^[a-z0-9][a-z0-9_-]{2,31}$/.test(r) ? r : ""; };
  function tok() { try { return localStorage.getItem("base44_access_token") || ""; } catch (e) { return ""; } }
  function headers() { var h = { "Content-Type": "application/json" }, t = tok(); if (t) h.Authorization = "Bearer " + t; return h; }
  function api(path, body) { return fetch("/api/" + path, { method: "POST", headers: headers(), credentials: "same-origin", body: JSON.stringify(body || {}) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__status = r.status; return j; }); }); }

  /* ---------- toast ---------- */
  function toast(msg, ms) {
    var t = document.getElementById("epaff-toast");
    if (!t) { t = document.createElement("div"); t.id = "epaff-toast"; t.setAttribute("role", "status"); t.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#0F172A;color:#fff;padding:11px 16px;border-radius:10px;font:500 14px/1.4 Inter,system-ui,sans-serif;z-index:2147483000;max-width:min(560px,calc(100vw - 24px));text-align:center;box-shadow:0 8px 30px rgba(15,23,42,.25);transition:opacity .2s;opacity:0"; document.body.appendChild(t); }
    t.textContent = msg; t.style.opacity = "1"; clearTimeout(t._h); t._h = setTimeout(function () { t.style.opacity = "0"; }, ms || 3600);
  }

  /* ---------- storage: localStorage + 60-day cookie ---------- */
  function cookieDomain() { return /(^|\.)everprosperouscompany\.com$/i.test(location.hostname) ? ";domain=.everprosperouscompany.com" : ""; }
  function setCookie(v) { try { document.cookie = KEY + "=" + encodeURIComponent(v) + ";max-age=" + (v ? Math.round(MS / 1000) : 0) + ";path=/;samesite=lax" + (location.protocol === "https:" ? ";secure" : "") + cookieDomain(); } catch (e) {} }
  function getCookie() { var m = document.cookie.match(/(?:^|;\s*)ep_ref=([^;]*)/); try { return m ? decodeURIComponent(m[1]) : ""; } catch (e) { return ""; } }
  function save(code) {
    var rec = { code: code, t: Date.now(), from: location.hostname };
    try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {}
    setCookie(code + "|" + rec.t);
  }
  function drop() { try { localStorage.removeItem(KEY); } catch (e) {} setCookie(""); }
  function current() {
    var rec = null;
    try { rec = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    var c = getCookie(); if (c) { var p = c.split("|"), ct = +p[1] || 0; if (!rec || ct > (rec.t || 0)) rec = { code: p[0], t: ct }; }
    if (!rec || !clean(rec.code) || Date.now() - (rec.t || 0) > MS) return "";
    return clean(rec.code);
  }

  /* ---------- capture ?ref= / ?via= (last click wins) ---------- */
  var q = new URLSearchParams(location.search);
  var incoming = clean(q.get("ref") || q.get("via"));
  if (incoming) {
    save(incoming);
    // Validate with the hub: unknown codes are dropped; a signed-in partner using their own link is blocked.
    api("ep-partner", { action: "check_ref", code: incoming }).then(function (r) {
      if (r && r.valid === false) { if (current() === incoming) drop(); }
      else if (r && r.self) { if (current() === incoming) drop(); toast("That is your own partner link — purchases on your own account don’t earn commission."); }
    }).catch(function () {});
  }

  /* ---------- send the code with Web (Stripe) checkout ---------- */
  var _fetch = window.fetch;
  window.fetch = function (input, init) {
    try {
      var url = typeof input === "string" ? input : input && input.url;
      if (url && /\/api\/ep-checkout(\?|$)/.test(url) && init && typeof init.body === "string") {
        var ref = current();
        if (ref) { var b = JSON.parse(init.body); if (b && typeof b === "object" && !b.ref) { b.ref = ref; init = Object.assign({}, init, { body: JSON.stringify(b) }); } }
      }
    } catch (e) {}
    return _fetch.apply(this, [input, init]);
  };

  /* ---------- carry the code across EverProsperous sites ---------- */
  function isEP(host) { return /(^|\.)everprosperouscompany\.com$/i.test(host) || /^everprosperous-[a-z0-9-]+\.base44\.app$/i.test(host); }
  function tagLink(a) {
    var ref = current(); if (!ref || !a || !a.href) return;
    try { var u = new URL(a.href, location.href); if (!/^https?:$/.test(u.protocol) || !isEP(u.hostname) || u.hostname === location.hostname) return; if (u.searchParams.get("ref") || u.searchParams.get("via")) return; u.searchParams.set("ref", ref); a.href = u.toString(); } catch (e) {}
  }
  ["click", "auxclick", "contextmenu"].forEach(function (ev) { document.addEventListener(ev, function (e) { var a = e.target && e.target.closest && e.target.closest("a[href]"); if (a) tagLink(a); }, true); });
  var _open = window.open;
  window.open = function (u) { try { var ref = current(); if (ref && u) { var x = new URL(u, location.href); if (isEP(x.hostname) && x.hostname !== location.hostname && !x.searchParams.get("ref")) { x.searchParams.set("ref", ref); arguments[0] = x.toString(); } } } catch (e) {} return _open.apply(window, arguments); };

  /* ---------- Partner Portal entry points ---------- */
  var PORTAL = "/ep-partner.html";
  if (q.get("partner") === "1" || q.get("partner") === "portal" || location.hash === "#partner-portal") location.replace(PORTAL);
  function portalPanel(hub) {
    var d = document.createElement("div");
    d.className = "epaff-join";
    d.style.cssText = "border:1px solid #E5E7EB;border-radius:12px;padding:16px;margin-top:14px;background:#FFFFFF;color:#0F172A;font:14px/1.5 Inter,system-ui,sans-serif;display:grid;gap:10px";
    d.innerHTML = '<b style="font-size:16px">Join the EverProsperous Partner Program</b>' +
      '<span style="color:#475569">Sign the Independent Affiliate Partner Agreement online, get your personal ?ref= link (tracked for 60 days on all 16 EverProsperous sites), and follow your commissions, payouts, contract and tax forms in your Partner Dashboard. 30% of net subscription revenue · 30-day refund hold · $50 minimum payout.</span>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a href="' + PORTAL + '" style="background:#2563EB;color:#fff;border-radius:9px;padding:10px 16px;font-weight:600;text-decoration:none">Join / Open My Partner Portal →</a>' +
      '<a href="' + PORTAL + '#kit" style="border:1px solid #E5E7EB;color:#0F172A;border-radius:9px;padding:10px 16px;font-weight:600;text-decoration:none">Study &amp; Promo Kit</a></div>';
    return d;
  }
  function enhancePartnerModals() {
    // Standalone apps: replace the old demo link generator with the real program.
    var g = document.getElementById("pGen");
    if (g && !g.dataset.epaff) {
      g.dataset.epaff = "1";
      var sec = g.closest(".sec") || g.parentNode;
      Array.prototype.forEach.call(sec.children, function (c) { c.style.display = "none"; });
      sec.appendChild(portalPanel(false));
    }
    // Hub: replace the "Generate Master Hub Referral Link" demo.
    var h = document.getElementById("pcG");
    if (h && !h.dataset.epaff) {
      h.dataset.epaff = "1";
      ["pcG", "pcO"].forEach(function (id) { var el = document.getElementById(id); if (el) el.style.display = "none"; });
      var nm = document.getElementById("pcP"); if (nm && nm.closest("label")) nm.closest("label").style.display = "none";
      h.parentNode.appendChild(portalPanel(true));
    }
  }

  /* ---------- Developer Console: Sync to Hub bar ---------- */
  function localPacket() {
    var g = function (k, d) { try { var v = localStorage.getItem("ux_g_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
    var users = g("users", []).map(function (u) { return { name: u.name || "", email: u.email || "", created: u.created || u.createdAt || null, last_sign_in: u.lastSignIn || null, sign_ins: u.signIns || 0, plan: u.plan || "free", plan_until: u.planUntil || null }; });
    var ledger = g("ledger", []);
    return { local_browser: { note: "Accounts and payments recorded in this browser only.", users: users, ledger: ledger, unlocked: !!g("unlock", false) } };
  }
  function packet() {
    var base = { packet: "everprosperous.telemetry.v1", app_name: (window.UX_CFG && UX_CFG.name) || document.title, url: location.origin, generated_at: new Date().toISOString(), referral_in_this_browser: current() || null };
    return fetch("/api/ep-telemetry", { headers: headers(), credentials: "same-origin" }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) { return Object.assign(base, x.ok ? x.j : { server_note: x.j.error || "Sign in with the developer account to include server data." }, localPacket()); })
      .catch(function () { return Object.assign(base, { server_note: "Server unavailable." }, localPacket()); });
  }
  function download(name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type || "application/json" })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function syncBar() {
    var bar = document.createElement("section");
    bar.className = "epaff-sync";
    bar.style.cssText = "border:1px solid #E5E7EB;border-radius:12px;padding:14px 16px;margin:14px 0;background:#FFFFFF;color:#0F172A;font:14px/1.5 Inter,system-ui,sans-serif;display:grid;gap:10px";
    var btn = "border:1px solid #E5E7EB;background:#fff;color:#0F172A;border-radius:9px;padding:8px 14px;font-weight:600;cursor:pointer;font-size:13px";
    var pri = "border:0;background:#2563EB;color:#fff;border-radius:9px;padding:8px 14px;font-weight:600;cursor:pointer;font-size:13px;text-decoration:none";
    bar.innerHTML = (IS_HUB
      ? '<b style="font-size:15px">Portfolio Financial &amp; Affiliate Command Center (All 15 Apps)</b><span style="color:#475569">Combined KPIs, the 15-app financial table, partner payouts and 1099-NEC ledger, Contracts &amp; Tax Vault, Training &amp; Promo Vault and the Live Stripe Go-Live Blueprint.</span><div style="display:flex;gap:8px;flex-wrap:wrap"><a href="/ep-command.html" style="' + pri + '">Open Command Center →</a><a href="/ep-partner.html" style="' + btn + ';text-decoration:none">Partner Portal</a></div><hr style="border:0;border-top:1px solid #E5E7EB;margin:2px 0">'
      : "") +
      '<b style="font-size:15px">Sync to EverProsperous Business Studios Hub</b>' +
      '<span id="epaff-sync-st" style="color:#475569">Checking the live link to the hub…</span>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-x="copy" style="' + btn + '">Copy App Telemetry Packet (JSON)</button><button type="button" data-x="dl" style="' + btn + '">Download App Telemetry Packet (JSON)</button></div>' +
      '<span style="color:#64748B;font-size:12.5px">Shared Live Endpoint: built in. Every sign-up, upgrade, donation and signed partner agreement is recorded on the server and read by the hub over a private server-to-server link — no endpoint URL to configure.</span>';
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("[data-x]"); if (!b) return;
      b.disabled = true;
      packet().then(function (p) {
        var txt = JSON.stringify(p, null, 2);
        if (b.dataset.x === "dl") { download((p.slug || "everprosperous") + "-telemetry-" + new Date().toISOString().slice(0, 10) + ".json", txt); toast("Telemetry packet downloaded"); }
        else (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast("Telemetry packet copied"); }, function () { download("telemetry.json", txt); toast("Copy blocked — downloaded instead"); });
      }).finally(function () { b.disabled = false; });
    });
    fetch("/api/ep-telemetry", { headers: headers(), credentials: "same-origin" }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); }).then(function (x) {
      var st = bar.querySelector("#epaff-sync-st");
      if (x.ok && x.j.totals) st.innerHTML = '<span style="color:#15803D;font-weight:600">● Live</span> — synced with the hub. ' + x.j.totals.registered_users + " registered users · " + x.j.totals.active_paid_subscribers + " paid subscribers.";
      else st.textContent = "Sign in with the developer (admin) account to include server data. The packet still includes this browser’s local records.";
    }).catch(function () {});
    return bar;
  }
  function enhanceConsole() {
    var ul = document.getElementById("ux-ul");
    if (!ul) return;
    var master = ul.closest(".ux-master") || ul.parentNode;
    if (!master || master.parentNode.querySelector(".epaff-sync")) return;
    master.parentNode.insertBefore(syncBar(), master.nextSibling);
  }

  /* ---------- ?hub_cmd= remote developer actions ---------- */
  function runHubCmd() {
    var cmd = q.get("hub_cmd"); if (!cmd) return;
    var strip = function () { try { ["hub_cmd", "email"].forEach(function (k) { q.delete(k); }); history.replaceState(history.state, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash); } catch (e) {} };
    var set = function (k, v) { try { localStorage.setItem("ux_g_" + k, JSON.stringify(v)); } catch (e) {} };
    var get = function (k, d) { try { var v = localStorage.getItem("ux_g_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
    if (cmd === "unlock_all" || cmd === "lock_all") {
      set("unlock", cmd === "unlock_all"); strip();
      sessionStorage.setItem("epaff_cmd_msg", cmd === "unlock_all" ? "Hub command: everything unlocked in this browser" : "Hub command: back to standard plan limits");
      location.reload(); return;
    }
    if (cmd === "reset_user") {
      var email = String(q.get("email") || "").trim().toLowerCase(); strip();
      if (!email) { toast("Hub command: no email given"); return; }
      // Destructive, so it asks once before running (a link alone can’t wipe someone’s data).
      var box = document.createElement("div");
      box.style.cssText = "position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483001;background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:14px 16px;box-shadow:0 12px 40px rgba(15,23,42,.18);font:14px/1.5 Inter,system-ui,sans-serif;color:#0F172A;max-width:min(520px,calc(100vw - 24px))";
      box.innerHTML = "<b>Hub command: reset user</b><br>Reset the account <b></b> stored in this browser (its sign-in, plan and payment records)?<div style='display:flex;gap:8px;margin-top:10px'><button data-y style='background:#2563EB;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-weight:600;cursor:pointer'>Reset user</button><button data-n style='border:1px solid #E5E7EB;background:#fff;border-radius:8px;padding:8px 14px;font-weight:600;cursor:pointer'>Cancel</button></div>";
      box.querySelectorAll("b")[1].textContent = email;
      document.body.appendChild(box);
      box.querySelector("[data-n]").onclick = function () { box.remove(); };
      box.querySelector("[data-y]").onclick = function () {
        var users = get("users", []), u = users.find(function (x) { return String(x.email || "").toLowerCase() === email; });
        if (!u) { box.remove(); toast("Hub command: no account " + email + " in this browser"); return; }
        set("users", users.filter(function (x) { return x !== u; }));
        set("ledger", get("ledger", []).filter(function (p) { return p.user !== u.id; }));
        if (get("session", null) === u.id) set("session", null);
        box.remove(); sessionStorage.setItem("epaff_cmd_msg", "Hub command: " + email + " was reset in this browser"); location.reload();
      };
    }
  }

  /* ---------- maintenance banner (set from the hub's Command Center) ---------- */
  function maintenance() {
    if (IS_HUB) return;
    var c = null; try { c = JSON.parse(sessionStorage.getItem("epaff_status") || "null"); } catch (e) {}
    var show = function (s) { if (s !== "maintenance" || document.getElementById("epaff-mt")) return; var b = document.createElement("div"); b.id = "epaff-mt"; b.setAttribute("role", "status"); b.style.cssText = "position:relative;z-index:50;background:#FFFBEB;border-bottom:1px solid #FDE68A;color:#78350F;text-align:center;padding:8px 12px;font:500 13.5px/1.4 Inter,system-ui,sans-serif"; b.textContent = "Scheduled maintenance: some features may be briefly unavailable. Your work is safe on this device."; document.body.insertBefore(b, document.body.firstChild); };
    if (c && Date.now() - c.t < 600000) return show(c.s);
    api("ep-partner", { action: "site_status" }).then(function (r) { if (r && r.status) { sessionStorage.setItem("epaff_status", JSON.stringify({ s: r.status, t: Date.now() })); show(r.status); } }).catch(function () {});
  }

  function boot() {
    var m = sessionStorage.getItem("epaff_cmd_msg"); if (m) { sessionStorage.removeItem("epaff_cmd_msg"); setTimeout(function () { toast(m); }, 600); }
    runHubCmd(); maintenance();
    var pend = false;
    var run = function () { try { enhancePartnerModals(); } catch (e) {} try { enhanceConsole(); } catch (e) {} };
    var mo = new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; run(); }, 60); });
    mo.observe(document.body, { childList: true, subtree: true });
    run();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  window.EPAFF = { ref: current, clear: drop, portal: PORTAL, hub: HUB, toast: toast };
})();
