/* EverProsperous Partner Program — runs on all 16 EverProsperous sites.
   • 60-day referral capture from ?ref= / ?via= (localStorage + first-party cookie, last click wins)
   • self-referral blocking, referral pass-through on links between EverProsperous sites
   • account lock-in (a signed-in visitor is linked to the newest partner link they used)
   • VIP Top Influencer audience discount badge (the code is applied automatically at checkout)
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

  /* ---------- VIP audience discount (remembered with the referral) ---------- */
  var VKEY = "ep_ref_vip";
  function vipFor(code) { try { var v = JSON.parse(localStorage.getItem(VKEY) || "null"); return v && v.code === code && v.promo ? v : null; } catch (e) { return null; } }
  function setVip(code, vip) { try { if (vip && vip.promo_code) localStorage.setItem(VKEY, JSON.stringify({ code: code, promo: vip.promo_code, pct: vip.percent || 0 })); else localStorage.removeItem(VKEY); } catch (e) {} }
  function vipBar() {
    var c = current(), v = c && vipFor(c);
    var old = document.getElementById("epaff-vip");
    if (!v) { if (old) old.remove(); return; }
    if (old || sessionStorage.getItem("epaff_vip_x") === c) return;
    var b = document.createElement("div"); b.id = "epaff-vip"; b.setAttribute("role", "status");
    b.style.cssText = "position:relative;z-index:50;background:#EFF6FF;border-bottom:1px solid #BFDBFE;color:#1E3A8A;text-align:center;padding:8px 40px 8px 12px;font:500 13.5px/1.45 Inter,system-ui,sans-serif";
    b.innerHTML = '<b style="font-weight:700">✓ VIP Partner Discount Applied</b> — <span></span> <button type="button" aria-label="Hide" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:none;color:#1E3A8A;font-size:18px;cursor:pointer;line-height:1">×</button>';
    b.querySelector("span").textContent = (v.pct ? v.pct + "% off" : "Your discount") + " with code " + v.promo + ". It’s added for you automatically at checkout — nothing to type.";
    b.querySelector("button").onclick = function () { sessionStorage.setItem("epaff_vip_x", c); b.remove(); };
    document.body.insertBefore(b, document.body.firstChild);
  }

  /* ---------- capture ?ref= / ?via= (last click wins) ---------- */
  var q = new URLSearchParams(location.search);
  var incoming = clean(q.get("ref") || q.get("via"));
  if (incoming) {
    save(incoming);
    // Validate with the hub: unknown codes are dropped; a signed-in partner using their own link is blocked.
    api("ep-partner", { action: "check_ref", code: incoming }).then(function (r) {
      if (r && r.valid === false) { if (current() === incoming) { drop(); setVip(incoming, null); } }
      else if (r && r.self) { if (current() === incoming) drop(); setVip(incoming, null); toast("That is your own partner link — purchases on your own account don’t earn commission."); }
      else if (r && r.valid) { setVip(incoming, r.vip); if (document.body) vipBar(); bind(true); }
    }).catch(function () {});
  }

  /* ---------- account lock-in: link a signed-in visitor to the newest partner link ---------- */
  function bind(force) {
    var c = current(); if (!c || !tok()) return;
    var flag = "ep_ref_bound", day = new Date().toISOString().slice(0, 10);
    try { if (!force && localStorage.getItem(flag) === c + "|" + day) return; } catch (e) {}
    api("ep-partner", { action: "bind", code: c }).then(function (r) { if (r && r.__status === 200) { try { localStorage.setItem(flag, c + "|" + day); } catch (e) {} } }).catch(function () {});
  }

  /* ---------- send the code with Web (Stripe) checkout ---------- */
  var _fetch = window.fetch;
  window.fetch = function (input, init) {
    try {
      var url = typeof input === "string" ? input : input && input.url;
      if (url && /\/api\/ep-checkout(\?|$)/.test(url) && init && typeof init.body === "string") {
        var ref = current();
        if (ref) { var b = JSON.parse(init.body); if (b && typeof b === "object" && !b.ref) { b.ref = ref; init = Object.assign({}, init, { body: JSON.stringify(b) }); } }
        return _fetch.apply(this, [input, init]).then(function (res) {
          try { res.clone().json().then(function (j) { if (j && j.vip_discount && j.vip_discount.code) toast("VIP Partner Discount Applied: " + (j.vip_discount.percent ? j.vip_discount.percent + "% off with " : "") + j.vip_discount.code + " — opening secure checkout…", 2600); }).catch(function () {}); } catch (e) {}
          return res;
        });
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
      '<span style="color:#475569">Recommend our tools and earn <b>25% of every payment</b> from the customers you send us — for as long as they keep paying. Sign up online in about 2 minutes, get your own link, and see your sales and earnings in your dashboard. We pay monthly once you have $50 or more (each sale first waits 30 days in case of a refund). Earnings are based on what the customer actually paid on our website, after discounts and refunds and not counting sales tax.</span>' +
      '<div style="border:1px solid #BFDBFE;background:#EFF6FF;border-radius:10px;padding:12px 14px;display:grid;gap:6px"><b style="color:#1D4ED8">VIP Top Influencer Tier — 30% recurring</b>' +
      '<span style="color:#1E3A8A;font-size:13.5px"><b>Way A — apply now:</b> 10,000+ followers in business, finance, real estate, e-commerce, law or software; or 5,000+ followers / 2,500+ newsletter readers who are restaurants, salons, bookkeepers or web/POS agencies; or 50,000+ engaged followers plus one full product walkthrough. <b>Way B — automatic:</b> reach 20 active paying customers and you move up to 30% on your own.</span>' +
      '<span style="color:#1E3A8A;font-size:13.5px">VIP partners can also get a discount code for their audience (applied automatically through their link). We check your channel live — a short token in your bio, a DM from your account, or an email from your own domain. We never accept screenshots or ID cards.</span></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a href="' + PORTAL + '" style="background:#2563EB;color:#fff;border-radius:9px;padding:10px 16px;font-weight:600;text-decoration:none">Join for free / Open my Partner Portal →</a>' +
      '<a href="' + PORTAL + '#vip" style="border:1px solid #BFDBFE;color:#1D4ED8;border-radius:9px;padding:10px 16px;font-weight:600;text-decoration:none">Apply for VIP (30%)</a>' +
      '<a href="' + PORTAL + '#kit" style="border:1px solid #E5E7EB;color:#0F172A;border-radius:9px;padding:10px 16px;font-weight:600;text-decoration:none">Training &amp; promo kit</a></div>';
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
    // Any other built-in demo "Generate … referral link" form: hide the demo form, keep the earnings
    // slider, and add the real program (sign-up, tracked link, dashboard) in its place.
    Array.prototype.forEach.call(document.querySelectorAll("button"), function (b) {
      if (b.dataset.epaff || b.id === "pGen" || b.id === "pcG") return;
      var t = b.textContent || "";
      if (!/generate|create|get/i.test(t) || !/referral|partner|affiliate|link/i.test(t)) return;
      var box = b.closest(".modal,[role=dialog],dialog") || b.parentNode;
      if (!/partner program|commission|affiliate/i.test(box.textContent || "")) return;
      b.dataset.epaff = "1";
      if (box.querySelector(".epaff-join")) return;
      var par = b.parentNode, hide = [b];
      for (var n = b.nextElementSibling; n; n = n.nextElementSibling) hide.push(n);
      for (var q2 = b.previousElementSibling; q2; q2 = q2.previousElementSibling) {
        if (q2.querySelector && q2.querySelector('input[type="range"]')) break;
        if (q2.matches && (q2.matches("input,select,textarea,label") || q2.querySelector("input:not([type=range]),select,textarea"))) hide.push(q2);
        else if (/generate|referral link|instant link/i.test(q2.textContent || "") && (q2.textContent || "").length < 140) { hide.push(q2); break; }
        else break;
      }
      // Copy buttons and outputs that belong to the demo generator.
      Array.prototype.forEach.call(par.querySelectorAll("button"), function (c) { if (c !== b && /^copy (link|pitch|script)/i.test((c.textContent || "").trim())) { var w = c.parentNode === par ? c : c.closest("div"); if (w && w !== par && !w.querySelector('input[type="range"]')) hide.push(w); else hide.push(c); } });
      hide.forEach(function (el) { el.style.display = "none"; });
      par.insertBefore(portalPanel(false), b);
    });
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
    runHubCmd(); maintenance(); vipBar(); bind(false);
    setTimeout(function () { bind(false); }, 4000);
    var pend = false;
    var run = function () { try { enhancePartnerModals(); } catch (e) {} try { enhanceConsole(); } catch (e) {} };
    var mo = new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; run(); }, 60); });
    mo.observe(document.body, { childList: true, subtree: true });
    run();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  window.EPAFF = { ref: current, clear: drop, portal: PORTAL, hub: HUB, toast: toast, vip: function () { var c = current(); return c ? vipFor(c) : null; } };
})();
