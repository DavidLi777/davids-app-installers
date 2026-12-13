/* EverProsperous platform suite — the standard controls every EverProsperous site carries:
   top bar (Download · Login / Account · Settings · Developer, plus Share and Gift), the first-visit
   welcome card, Settings and the searchable User's Manual, the sharing sheet, the Account & Billing
   portal, the store-aware payment router, the 16:9 gift-card studio with the envelope reveal, the
   About Us section (follow the developer, QR code, contact, terms) and the Developer Console.
   It adds only what a page is missing and reuses the page's own buttons where they exist. */
(function () {
  "use strict";
  if (window.EPSUITE) return;

  /* ---------------------------------------------------------------- settings */
  var P = window.EPPAY_CFG || {}, U = window.UX_CFG || {};
  var NAME = P.name || U.name || document.title.split(/\s[—|–-]\s/)[0].trim() || "EverProsperous";
  try { localStorage.setItem("ep_site_name", NAME); } catch (e) {}
  var PORTAL = "/ep-partner.html";
  function partnerHTML() { return '<div style="text-align:center;display:grid;gap:8px;justify-items:center"><b style="font-size:16px">EverProsperous Partner Program</b><span class="eps-mut" style="max-width:560px">Recommend our tools and earn <b>25% recurring</b> on every payment from the customers you refer. VIP Top Influencers earn <b>30% recurring</b> and get a <b>10% discount code</b> for their audience, applied automatically through their link.</span><div class="eps-row" style="justify-content:center"><a class="eps-btn pri" href="' + PORTAL + '">Join / Open Partner Portal</a><a class="eps-btn" href="' + PORTAL + '#vip">Apply for VIP (30%)</a></div></div>'; }
  var SHORT = NAME.replace(/^EverProsperous\s+/i, "") || NAME;
  var metaDesc = (document.querySelector('meta[name="description"]') || {}).content || "";
  var TAG = U.tagline && U.tagline !== SHORT ? U.tagline : (metaDesc.replace(/\s*—\s*free to start.*$/i, "") || SHORT);
  var LOW = P.low || ["pro", "Pro", 19], HIGH = P.high || null;
  var CONTACT = "davidsapplicationstore@gmail.com";
  var IG = { url: "https://www.instagram.com/davidlcalifornia/", label: "@davidlcalifornia" };
  var FB = { url: "https://www.facebook.com/profile.php?id=829503", label: "David Li" };
  var DAS = "https://davidsapplicationstore.com";
  var QR = "/ep-qr.png";
  function siteUrl() {
    // share the address people can open right now: the canonical one when the visitor is on it, otherwise this one
    var c = document.querySelector('link[rel="canonical"]'), u = (c && c.href) || "";
    try { if (u && new URL(u).host === location.host) return u.replace(/[?#].*$/, ""); } catch (e) {}
    return location.origin + "/";
  }
  var ON = /^https:$/.test(location.protocol);
  var Q0 = new URLSearchParams(location.search); // read before the page tidies its address
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------------------------------------------------------------- look */
  var FONTS = ["Playfair Display", "Georgia", "EB Garamond", "Merriweather", "Lora", "Great Vibes", "Dancing Script", "Pacifico", "Inter", "Montserrat", "Poppins", "Courier Prime"];
  var FONT_LABEL = { "EB Garamond": "Garamond" };
  var CSS = [
    ".eps,.eps *{box-sizing:border-box}",
    ".eps{font:400 15px/1.5 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0F172A}",
    ".eps-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 12px;border:1px solid #E5E7EB;border-radius:9px;background:#fff;color:#0F172A;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap;text-decoration:none;max-width:100%}",
    ".eps-btn:hover{border-color:#CBD5E1;background:#F8FAFC}.eps-btn:focus-visible{outline:2px solid #2563EB;outline-offset:2px}",
    ".eps-btn.pri{background:#2563EB;border-color:#2563EB;color:#fff}.eps-btn.pri:hover{background:#1D4ED8}",
    ".eps-btn.lg{min-height:44px;padding:0 18px;font-size:15px;border-radius:11px}",
    ".eps-btn svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".eps-bar-host{flex-wrap:wrap!important;min-width:0;max-width:100%;row-gap:6px}",
    ".eps-icons>.eps-btn:not([data-eps=login]) span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.eps-icons>.eps-btn{padding:0 9px}",
    ".eps-strip{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;padding:6px max(12px,env(safe-area-inset-right)) 6px max(12px,env(safe-area-inset-left));background:#fff;border-bottom:1px solid #E5E7EB}",
    "@media (max-width:640px){.eps-strip{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;scrollbar-width:none}.eps-strip::-webkit-scrollbar{display:none}.eps-strip>*{flex:none}.eps-strip>.eps-btn:not([data-eps=login]) span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}",
    "@media (max-width:640px){.eps-bar-host{flex-wrap:nowrap!important;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}.eps-bar-host::-webkit-scrollbar{display:none}.eps-bar-host>*{flex:none}.eps-bar-host>[data-eps=download],.eps-bar-host>[data-eps-role=download],.eps-bar-host>[data-eps=login],.eps-bar-host>[data-eps-role=login]{order:-2}.eps-bar-host>[data-eps=settings],.eps-bar-host>[data-eps-role=settings],.eps-bar-host>[data-eps=developer],.eps-bar-host>[data-eps-role=developer]{order:-1}.eps-bar-host>.eps-btn{padding:0 9px}.eps-bar-host>.eps-btn:not([data-eps=login]) span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}",
    ".eps-more{position:relative;display:inline-flex}.eps-more>.eps-btn svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.2}",
    ".eps-more-p{position:fixed;display:none;flex-direction:column;gap:2px;background:#fff;border:1px solid #E5E7EB;border-radius:12px;box-shadow:0 14px 40px rgba(15,23,42,.18);padding:6px;z-index:2147483002;overflow:auto;text-align:left}",
    ".eps-more.open .eps-more-p{display:flex}.eps-more-p hr{border:0;border-top:1px solid #E5E7EB;margin:4px 2px}",
    ".eps-mi{display:flex;align-items:flex-start;gap:10px;width:100%;padding:9px 10px;border:0;background:none;border-radius:8px;color:#0F172A;font:500 14px/1.3 Inter,system-ui,sans-serif;text-align:left;cursor:pointer;text-decoration:none}",
    ".eps-mi:hover,.eps-mi:focus-visible{background:#F1F5F9;outline:none}.eps-mi svg{width:17px;height:17px;flex:none;margin-top:1px;fill:none;stroke:#2563EB;stroke-width:2}.eps-mi b{display:block;font-weight:600}.eps-mi small{display:block;color:#64748B;font-size:12px;font-weight:400;margin-top:1px}",
    ".eps-icons>.eps-more>.eps-btn span{position:static;width:auto;height:auto;overflow:visible;clip:auto}",
    ".eps-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px;min-width:0}",
    ".eps-topbar{position:relative;z-index:50;background:#fff;border-bottom:1px solid #E5E7EB;padding:8px max(12px,env(safe-area-inset-left))}",
    ".eps-topbar .eps-in{max-width:1280px;margin:0 auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between}",
    ".eps-topbar b{font-size:15px}",
    ".eps-ov{position:fixed;inset:0;z-index:2147483003;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom))}",
    ".eps-m{background:#fff;border:1px solid #E5E7EB;border-radius:16px;box-shadow:0 24px 70px rgba(15,23,42,.28);width:min(640px,100%);max-height:calc(100dvh - 20px);display:flex;flex-direction:column;overflow:hidden}",
    ".eps-m.wide{width:min(1100px,100%)}.eps-m.mid{width:min(820px,100%)}",
    ".eps-mh{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;border-bottom:1px solid #E5E7EB}",
    ".eps-mh h2{margin:0;font:700 18px/1.25 Inter,system-ui,sans-serif;color:#0F172A;min-width:0;overflow-wrap:anywhere}",
    ".eps-x{flex:none;width:36px;height:36px;border:1px solid #E5E7EB;border-radius:9px;background:#fff;cursor:pointer;font-size:20px;line-height:1;color:#0F172A}",
    ".eps-mb{padding:16px 18px;overflow:auto;overscroll-behavior:contain;min-height:0}",
    ".eps-mb h3{font:700 15px Inter,system-ui,sans-serif;margin:18px 0 8px}.eps-mb h3:first-child{margin-top:0}",
    ".eps-mb p{margin:0 0 10px}.eps-mut{color:#64748B;font-size:13.5px}",
    ".eps-card{border:1px solid #E5E7EB;border-radius:12px;padding:14px;background:#fff}",
    ".eps-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(160px,100%),1fr))}",
    ".eps-kpi b{display:block;font-size:22px;line-height:1.2}.eps-kpi span{color:#64748B;font-size:12.5px}",
    ".eps-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
    ".eps-f{display:block;margin:0 0 10px}.eps-f>span{display:block;font-size:13px;color:#475569;margin-bottom:4px;font-weight:600}",
    ".eps-f input,.eps-f select,.eps-in-t{width:100%;max-width:100%;border:1px solid #E5E7EB;border-radius:9px;padding:9px 11px;font:inherit;color:#0F172A;background:#fff}",
    ".eps-seg{display:inline-flex;flex-wrap:wrap;border:1px solid #E5E7EB;border-radius:10px;overflow:hidden}.eps-seg button{border:0;background:#fff;padding:8px 12px;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer;color:#0F172A}.eps-seg button[aria-pressed=true]{background:#2563EB;color:#fff}",
    ".eps-sw{position:relative;display:inline-flex;align-items:center;gap:10px;cursor:pointer;font-weight:600}.eps-sw input{position:absolute;opacity:0;width:1px;height:1px}.eps-sw i{width:46px;height:26px;border-radius:99px;background:#CBD5E1;position:relative;flex:none;transition:.2s}.eps-sw i:after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.25)}.eps-sw input:checked+i{background:#2563EB}.eps-sw input:checked+i:after{left:23px}.eps-sw input:focus-visible+i{outline:2px solid #2563EB;outline-offset:2px}",
    ".eps-tbl{width:100%;border-collapse:collapse;font-size:13px}.eps-tbl th,.eps-tbl td{border-bottom:1px solid #E5E7EB;padding:8px;text-align:left;vertical-align:top;white-space:nowrap}.eps-tbl th{cursor:pointer;color:#475569;font-weight:600;background:#F8FAFC;position:sticky;top:0}.eps-scroll{overflow:auto;max-width:100%;border:1px solid #E5E7EB;border-radius:10px;max-height:52vh}",
    ".eps-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin:0 0 12px;scrollbar-width:thin}.eps-tabs button{flex:none}",
    ".eps-tabs button[aria-selected=true]{background:#EFF6FF;border-color:#2563EB;color:#1D4ED8}",
    ".eps-toast{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483010;background:#0F172A;color:#fff;padding:10px 16px;border-radius:10px;font:500 14px Inter,system-ui,sans-serif;max-width:calc(100vw - 24px);box-shadow:0 8px 24px rgba(0,0,0,.25)}",
    ".eps-banner{position:relative;background:#fff;border:1px solid #E5E7EB;border-radius:14px;margin:12px auto;max-width:1240px;width:calc(100% - 24px);padding:14px 48px 14px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;box-shadow:0 1px 2px rgba(15,23,42,.04)}",
    ".eps-banner .eps-x{position:absolute;top:10px;right:10px;width:30px;height:30px;font-size:17px}",
    ".eps-banner p{margin:2px 0 0;color:#475569;font-size:14px}.eps-banner strong{font-size:16px}",
    ".eps-qr{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}",
    ".eps-qr img{width:min(170px,46vw);height:auto;aspect-ratio:1;border:1px solid #E5E7EB;border-radius:14px;padding:10px;background:#fff}",
    ".eps-qr p{margin:0;color:#334155;max-width:460px}",
    ".eps-das{color:#1D4ED8;font-weight:800;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;white-space:nowrap}",
    ".eps-follow{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}",
    ".eps-pill{display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:8px;min-height:44px;padding:8px 18px;border:1px solid #E5E7EB;border-radius:999px;background:#fff;color:#0F172A;text-decoration:none;font-weight:600;max-width:100%}",
    ".eps-pill:hover{border-color:#2563EB}.eps-pill span{color:#64748B;font-weight:500;white-space:nowrap}.eps-pill svg{width:20px;height:20px;flex:none}",
    ".eps-about{background:#fff;border-top:1px solid #E5E7EB;padding:40px 16px;margin-top:24px;clear:both}",
    ".eps-about>.eps-wrap{max-width:1040px;margin:0 auto;display:grid;gap:16px}",
    ".eps-about h2{font:700 24px/1.25 Inter,system-ui,sans-serif;margin:0 0 8px}",
    ".eps-about details{border:1px solid #E5E7EB;border-radius:10px;padding:10px 14px;background:#fff}.eps-about summary{cursor:pointer;font-weight:600}",
    ".eps-share{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));gap:8px}",
    ".eps-share a,.eps-share button{justify-content:flex-start}",
    ".eps-man-s{position:sticky;top:-16px;background:#fff;padding:0 0 10px;z-index:1}",
    ".eps-man section{border-top:1px solid #E5E7EB;padding:12px 0}.eps-man ol,.eps-man ul{margin:6px 0 6px 20px;padding:0}.eps-man kbd{border:1px solid #CBD5E1;border-bottom-width:2px;border-radius:5px;padding:0 5px;font:600 12px ui-monospace,monospace;background:#F8FAFC}",
    "html.eps-compact body{zoom:.92}",
    /* gift card + studio */
    ".eps-gc{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;box-shadow:0 18px 50px rgba(15,23,42,.28);background-size:cover;background-position:center;container-type:inline-size}",
    ".eps-gc .gi{position:absolute;inset:0;padding:5% 6%;display:flex;flex-direction:column;gap:2.2cqw}",
    ".eps-gc .gt{display:flex;justify-content:space-between;align-items:flex-start;gap:3cqw;font:700 2.2cqw/1.2 Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}",
    ".eps-gc .gb{display:inline-block;border:1px solid currentColor;border-radius:99px;padding:.5cqw 1.6cqw;font-size:1.7cqw;letter-spacing:.08em;white-space:nowrap}",
    ".eps-gc .gl{flex:1;min-height:0;overflow:hidden;font-size:2.6cqw;line-height:1.45;overflow-wrap:anywhere}",
    ".eps-gc .gf{font:600 2cqw/1.2 Inter,system-ui,sans-serif;display:flex;justify-content:space-between;gap:2cqw}",
    ".eps-st{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px}@media (max-width:820px){.eps-st{grid-template-columns:1fr}}",
    ".eps-designs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}@media (max-width:480px){.eps-designs{grid-template-columns:repeat(3,minmax(0,1fr))}}",
    ".eps-designs button{aspect-ratio:16/9;border:2px solid transparent;border-radius:8px;background-size:cover;cursor:pointer;padding:0}.eps-designs button[aria-pressed=true]{border-color:#2563EB;box-shadow:0 0 0 2px #BFDBFE}",
    ".eps-tool{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px}.eps-tool select{max-width:180px}",
    ".eps-sw8{width:24px;height:24px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #CBD5E1;cursor:pointer}",
    ".eps-ed{min-height:150px;max-height:260px;overflow:auto;border:1px solid #E5E7EB;border-radius:10px;padding:12px;font-size:17px;line-height:1.5;background:#fff;color:#0F172A}.eps-ed:focus{outline:2px solid #2563EB}",
    /* envelope */
    ".eps-env-ov{position:fixed;inset:0;z-index:2147483004;background:radial-gradient(circle at 50% 40%,#1E293B,#020617);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:16px;overflow:auto}",
    ".eps-env-stage{position:relative;width:min(720px,92vw);aspect-ratio:16/9;perspective:1600px;margin-top:8vh}",
    ".eps-env{position:absolute;inset:0;border-radius:12px;cursor:pointer;transition:transform .6s ease, opacity .6s}",
    ".eps-env .eb{position:absolute;inset:0;border-radius:12px;box-shadow:0 30px 80px rgba(0,0,0,.55)}",
    ".eps-env .ep{position:absolute;inset:0;border-radius:12px;clip-path:polygon(0 0,50% 58%,100% 0,100% 100%,0 100%);z-index:3;filter:brightness(.92)}",
    ".eps-env .ef{position:absolute;left:0;right:0;top:0;height:60%;transform-origin:top;clip-path:polygon(0 0,100% 0,50% 100%);z-index:4;transition:transform .9s cubic-bezier(.3,.7,.2,1);backface-visibility:hidden}",
    ".eps-env .es{position:absolute;left:50%;top:56%;width:12%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;z-index:5;display:grid;place-items:center;font:700 clamp(14px,2.6vw,24px) Georgia,serif;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.4);transition:opacity .4s}",
    ".eps-env.open .ef{transform:rotateX(180deg)}.eps-env.open .es{opacity:0}",
    ".eps-env-card{position:absolute;left:5%;right:5%;top:6%;z-index:2;transition:transform 1.1s cubic-bezier(.2,.8,.2,1), opacity .4s}",
    ".eps-env-stage.out .eps-env-card{transform:translateY(-12%) scale(1.06);z-index:6}",
    ".eps-env-stage.out .eps-env{transform:translateY(16%) scale(.92);opacity:.85}",
    ".eps-env-hint{color:#E2E8F0;font:600 15px Inter,system-ui,sans-serif;text-align:center}",
    ".eps-env-act{display:flex;flex-direction:column;align-items:center;gap:10px;opacity:0;transition:opacity .5s;margin-top:6vh}.eps-env-act.on{opacity:1}",
    ".eps-env-ov .eps-x{position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;background:rgba(255,255,255,.95)}",
    "@media (prefers-reduced-motion:reduce){.eps-env,.eps-env .ef,.eps-env-card{transition:none}}",
    "@media (max-width:560px){.eps-mb{padding:14px}.eps-mh{padding:12px 14px}.eps-banner{padding-right:44px}}"
  ].join("");
  function css() { if (document.getElementById("eps-css")) return; var s = document.createElement("style"); s.id = "eps-css"; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[<>&"']/g, function (c) { return { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(c) { return "$" + (Math.round(c) / 100).toLocaleString(undefined, { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 }); }
  var ICON = {
    dl: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    code: '<svg viewBox="0 0 24 24"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
    gift: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    fb: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#1877F2"/><path d="M13.4 19v-5.3h1.8l.3-2.1h-2.1v-1.3c0-.6.2-1 1-1h1.1V7.4c-.2 0-.9-.1-1.6-.1-1.6 0-2.7 1-2.7 2.8v1.5H9.4v2.1h1.8V19z" fill="#fff"/></svg>'
  };

  /* ---------------------------------------------------------------- small UI */
  var tt;
  function toast(m) { if (window.EPPAY && EPPAY.toast) return EPPAY.toast(m); css(); var t = document.querySelector(".eps-toast"); if (!t) { t = document.createElement("div"); t.className = "eps-toast eps"; t.setAttribute("role", "status"); document.body.appendChild(t); } t.textContent = m; clearTimeout(tt); tt = setTimeout(function () { t.remove(); }, 3600); }
  function modal(title, html, opt) {
    css(); opt = opt || {};
    var o = document.createElement("div"); o.className = "eps-ov eps"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", title);
    o.innerHTML = '<div class="eps-m ' + (opt.size || "") + '"><div class="eps-mh"><h2>' + esc(title) + '</h2><button type="button" class="eps-x" aria-label="Close">×</button></div><div class="eps-mb">' + html + "</div></div>";
    document.body.appendChild(o);
    var prev = document.activeElement;
    function close() { o.remove(); document.removeEventListener("keydown", k, true); if (opt.onClose) opt.onClose(); try { prev && prev.focus(); } catch (e) {} }
    function k(e) { if (e.key === "Escape" && document.querySelectorAll(".eps-ov,.eps-env-ov").length && o === [].slice.call(document.querySelectorAll(".eps-ov")).pop()) { e.stopPropagation(); close(); } }
    o.addEventListener("mousedown", function (e) { if (e.target === o) close(); });
    o.querySelector(".eps-x").onclick = close; document.addEventListener("keydown", k, true);
    setTimeout(function () { var f = o.querySelector(".eps-mb input,.eps-mb button,.eps-x"); try { f && f.focus({ preventScroll: true }); } catch (e) {} }, 30);
    if (opt.wire) opt.wire(o.querySelector(".eps-mb"), close, o);
    return { el: o, body: o.querySelector(".eps-mb"), close: close };
  }
  function confirmBox(title, text, okLabel, onOk) {
    var m = modal(title, "<p>" + text + '</p><div class="eps-row" style="justify-content:flex-end;margin-top:14px"><button type="button" class="eps-btn" data-no>Cancel</button><button type="button" class="eps-btn pri" data-ok style="background:#B91C1C;border-color:#B91C1C">' + esc(okLabel) + "</button></div>", { size: "" });
    m.body.querySelector("[data-no]").onclick = m.close; m.body.querySelector("[data-ok]").onclick = function () { m.close(); onOk(); };
  }
  function copy(text, input) { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast("Copied"); }, function () { if (input) { input.select(); toast("Press Ctrl+C / ⌘C to copy"); } }); }

  /* ---------------------------------------------------------------- server */
  function tok() { return store("base44_access_token") || ""; }
  async function api(action, body) {
    var h = { "Content-Type": "application/json" }, t = tok(); if (t) h.Authorization = "Bearer " + t;
    var r = await fetch("/api/ep-suite", { method: "POST", headers: h, credentials: "same-origin", body: JSON.stringify(Object.assign({ action: action }, body || {})) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) { var e = new Error(j.error || "Something went wrong (" + r.status + ")"); e.status = r.status; e.body = j; throw e; }
    return j;
  }
  async function who() { if (window.EPPAY && EPPAY.me) return EPPAY.me(); return null; }
  function login(up) { if (window.EPPAY && EPPAY.login) return EPPAY.login(up ? "up" : ""); location.href = "/" + (up ? "register" : "login") + "?returnTo=" + encodeURIComponent(location.pathname + location.search); }

  /* ---------------------------------------------------------------- payment context */
  function detectCtx() {
    var ua = navigator.userAgent || "";
    if (window.Android && (window.Android.purchase || window.Android.billing) || /; wv\)/.test(ua) && /Android/.test(ua)) return "play";
    if (window.webkit && window.webkit.messageHandlers && (window.webkit.messageHandlers.storekit || window.webkit.messageHandlers.iap)) return "apple";
    return "web";
  }
  function ctx() { var o = store("ep_ctx"); return o === "play" || o === "apple" || o === "web" ? o : detectCtx(); }
  function storePay(st, low, high) {
    var c = ctx(), play = c === "play";
    var tier = st.tier === "biz" && high ? high : low, cyc = st.yearly ? "yearly" : "monthly";
    var pid = (window.EPINST_CFG && EPINST_CFG.key || "everprosperous").replace(/[^a-z0-9]/g, "_") + "." + (st.kind === "donation" ? "donation_" + Math.round(st.amount) : st.kind + "_" + tier[0] + "_" + cyc);
    var label = st.kind === "donation" ? "Donation · $" + st.amount : (st.kind === "gift" ? "Gift: " : "") + tier[1] + " · " + (st.yearly ? "$" + tier[2] * 10 + "/yr" : "$" + tier[2] + "/mo");
    var bridge = play ? window.Android && (window.Android.purchase || window.Android.billing) : window.webkit && window.webkit.messageHandlers && (window.webkit.messageHandlers.storekit || window.webkit.messageHandlers.iap);
    var m = modal(play ? "Google Play Billing" : "App Store purchase", '<div class="eps-card" style="display:flex;gap:12px;align-items:center"><div style="font-size:30px">' + (play ? "▶" : "") + '</div><div><b>' + esc(label) + "</b><div class=\"eps-mut\">" + esc(NAME) + " · product <code>" + esc(pid) + "</code></div></div></div>" +
      '<p class="eps-mut" style="margin-top:12px">' + (play ? "Paid securely through your Google Play account. Manage or cancel any time in the Play Store." : "Paid securely through your Apple ID (StoreKit in-app purchase). Manage or cancel any time in Settings › Apple ID › Subscriptions.") + "</p>" +
      '<button type="button" class="eps-btn pri lg" style="width:100%" data-buy>' + (play ? "Buy with Google Play" : "Buy with Apple") + "</button>" +
      (bridge ? "" : '<p class="eps-mut" style="margin-top:10px">This store checkout runs inside the ' + (play ? "Android" : "iPhone / iPad") + " app. In a web browser, payments go through Stripe — switch the payment context back to Web in the Developer Console.</p>"), {});
    m.body.querySelector("[data-buy]").onclick = function () {
      if (!bridge) { toast("Open the installed " + (play ? "Android" : "iOS") + " app to buy through " + (play ? "Google Play" : "the App Store")); return; }
      try { if (play) (window.Android.purchase || window.Android.billing).call(window.Android, pid); else bridge.postMessage({ action: "purchase", productId: pid }); toast("Opening the store…"); } catch (e) { toast(e.message); }
    };
  }

  /* ---------------------------------------------------------------- gift card designs (16:9 vector art) */
  var D = {};
  function svg(w) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">' + w + "</svg>"); }
  (function designs() {
    var ring = function (n, f) { var s = ""; for (var i = 0; i < n; i++) s += f(i); return s; };
    D.obsidian = { name: "Obsidian & Gold Foil", ink: "#F8E7B0", accent: "#D4AF37", env: ["#111", "#1c1c1c", "#D4AF37"], bg: svg('<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050505"/><stop offset=".55" stop-color="#1b1b1b"/><stop offset="1" stop-color="#090909"/></linearGradient><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#8a6a1f"/><stop offset=".5" stop-color="#f6e27a"/><stop offset="1" stop-color="#9c7a26"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a)"/>' + ring(14, function (i) { return '<path d="M' + (900 + i * 60) + ' 0 L' + (1600) + ' ' + (700 - i * 50) + '" stroke="url(#g)" stroke-width="' + (i % 3 ? 1.2 : 3) + '" opacity=".75"/>'; }) + '<rect x="28" y="28" width="1544" height="844" rx="18" fill="none" stroke="url(#g)" stroke-width="4"/><rect x="44" y="44" width="1512" height="812" rx="12" fill="none" stroke="url(#g)" stroke-width="1"/>') };
    D.ivory = { name: "Ivory Silk & Champagne", ink: "#3b3226", accent: "#B8955A", env: ["#f4ecdc", "#e9dcc2", "#B8955A"], bg: svg('<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".5" stop-color="#f3e9d6"/><stop offset="1" stop-color="#fbf5e9"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a)"/>' + ring(18, function (i) { return '<path d="M0 ' + (520 + i * 22) + ' C 400 ' + (420 + i * 20) + ', 1100 ' + (700 + i * 14) + ', 1600 ' + (560 + i * 18) + '" fill="none" stroke="#d9c39a" stroke-width="1.4" opacity="' + (0.25 + i * 0.03) + '"/>'; }) + '<rect x="30" y="30" width="1540" height="840" rx="16" fill="none" stroke="#c9a96a" stroke-width="3"/>') };
    D.midnight = { name: "Midnight Navy & Platinum", ink: "#E5E7EB", accent: "#CBD5E1", env: ["#0b1736", "#13224a", "#CBD5E1"], bg: svg('<defs><radialGradient id="a" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#1c2f63"/><stop offset="1" stop-color="#050b1f"/></radialGradient></defs><rect width="1600" height="900" fill="url(#a)"/>' + ring(12, function (i) { return '<circle cx="1400" cy="760" r="' + (90 + i * 55) + '" fill="none" stroke="#dfe5ee" stroke-width="' + (i % 4 ? 1 : 2.4) + '" opacity=".35"/>'; }) + '<rect x="30" y="30" width="1540" height="840" rx="16" fill="none" stroke="#e2e8f0" stroke-width="2.5" opacity=".9"/>') };
    D.emerald = { name: "Emerald Velvet & Brass", ink: "#F3E6C4", accent: "#C9A44C", env: ["#063b2a", "#0b4d37", "#C9A44C"], bg: svg('<defs><radialGradient id="a" cx=".5" cy=".45" r=".9"><stop offset="0" stop-color="#0f6b4b"/><stop offset="1" stop-color="#032619"/></radialGradient></defs><rect width="1600" height="900" fill="url(#a)"/>' + [[60, 60, 1], [1540, 60, -1], [60, 840, 1], [1540, 840, -1]].map(function (c) { return '<g transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ' ' + (c[1] > 450 ? -1 : 1) + ')" fill="none" stroke="#c9a44c" stroke-width="3"><path d="M0 120 C0 40 40 0 120 0"/><path d="M20 140 C20 60 60 20 140 20" stroke-width="1.5"/><circle cx="40" cy="40" r="10"/></g>'; }).join("") + '<rect x="36" y="36" width="1528" height="828" rx="14" fill="none" stroke="#c9a44c" stroke-width="2"/>') };
    D.rose = { name: "Rose Quartz & Pearl", ink: "#5b2a3a", accent: "#C98BA0", env: ["#f6d7df", "#f0c5d1", "#ffffff"], bg: svg('<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde8ee"/><stop offset=".6" stop-color="#f6cbd8"/><stop offset="1" stop-color="#fbe2ea"/></linearGradient><radialGradient id="p"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e9d7de"/></radialGradient></defs><rect width="1600" height="900" fill="url(#a)"/>' + ring(26, function (i) { return '<circle cx="' + (1180 + (i % 6) * 70) + '" cy="' + (90 + Math.floor(i / 6) * 70) + '" r="' + (8 + (i % 3) * 4) + '" fill="url(#p)" opacity=".85"/>'; }) + '<rect x="30" y="30" width="1540" height="840" rx="18" fill="none" stroke="#fff" stroke-width="4"/>') };
    D.marble = { name: "Executive Marble & Slate", ink: "#1f2937", accent: "#475569", env: ["#e5e7eb", "#d1d5db", "#475569"], bg: svg('<rect width="1600" height="900" fill="#f4f4f2"/>' + ring(16, function (i) { return '<path d="M' + (-100 + i * 110) + ' 0 C ' + (200 + i * 90) + ' 300, ' + (-50 + i * 120) + ' 600, ' + (300 + i * 100) + ' 900" fill="none" stroke="#9ca3af" stroke-width="' + (i % 4 ? 0.8 : 2.2) + '" opacity=".45"/>'; }) + '<rect x="0" y="770" width="1600" height="130" fill="#334155"/><rect x="30" y="30" width="1540" height="840" rx="14" fill="none" stroke="#475569" stroke-width="2"/>') };
    D.sapphire = { name: "Royal Sapphire Guilloche", ink: "#EEF2FF", accent: "#A5B4FC", env: ["#0f2a7a", "#173a9e", "#E0E7FF"], bg: svg('<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1f63"/><stop offset="1" stop-color="#1e40af"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a)"/><g transform="translate(1250 450)" fill="none" stroke="#c7d2fe" stroke-width="1" opacity=".45">' + ring(36, function (i) { return '<ellipse rx="330" ry="110" transform="rotate(' + i * 5 + ')"/>'; }) + '</g><rect x="30" y="30" width="1540" height="840" rx="16" fill="none" stroke="#c7d2fe" stroke-width="2.5"/>') };
    D.copper = { name: "Sunset Copper Geometric", ink: "#FFF7ED", accent: "#FDBA74", env: ["#7c2d12", "#9a3412", "#FDBA74"], bg: svg('<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c2d12"/><stop offset=".55" stop-color="#c2410c"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a)"/>' + ring(10, function (i) { return '<polygon points="' + (900 + i * 70) + ',900 ' + (1250 + i * 35) + ',' + (200 + i * 40) + ' 1600,900" fill="none" stroke="#fed7aa" stroke-width="1.6" opacity="' + (0.2 + i * 0.05) + '"/>'; }) + '<rect x="30" y="30" width="1540" height="840" rx="14" fill="none" stroke="#fed7aa" stroke-width="2.5"/>') };
    D.botanical = { name: "Botanical Gold Leaf", ink: "#1f3b2d", accent: "#B8892B", env: ["#f2efe4", "#e6e0cc", "#B8892B"], bg: svg('<rect width="1600" height="900" fill="#f6f3ea"/>' + ring(14, function (i) { var x = 1150 + (i % 5) * 90, y = 120 + Math.floor(i / 5) * 230, r = i * 23; return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"><path d="M0 0 C 40 -60, 120 -60, 160 0 C 120 60, 40 60, 0 0z" fill="#c99a3a" opacity=".75"/><path d="M0 0 L160 0" stroke="#8a6416" stroke-width="2"/></g>'; }) + '<rect x="30" y="30" width="1540" height="840" rx="16" fill="none" stroke="#b8892b" stroke-width="3"/>') };
    D.white = { name: "Minimalist Pure White & Silver Emboss", ink: "#0F172A", accent: "#94A3B8", env: ["#ffffff", "#f1f5f9", "#94A3B8"], bg: svg('<defs><filter id="e"><feDropShadow dx="2" dy="2" stdDeviation="2" flood-color="#94a3b8" flood-opacity=".6"/></filter></defs><rect width="1600" height="900" fill="#fff"/><rect x="40" y="40" width="1520" height="820" rx="22" fill="none" stroke="#e2e8f0" stroke-width="6" filter="url(#e)"/><rect x="64" y="64" width="1472" height="772" rx="16" fill="none" stroke="#cbd5e1" stroke-width="1.5"/>') };
  })();
  var DKEYS = ["obsidian", "ivory", "midnight", "emerald", "rose", "marble", "sapphire", "copper", "botanical", "white"];
  var SWATCH = ["#0F172A", "#FFFFFF", "#2563EB", "#B91C1C", "#047857", "#B8892B", "#7C3AED", "#DB2777"];
  function loadFonts() {
    if (document.getElementById("eps-fonts")) return;
    var l = document.createElement("link"); l.id = "eps-fonts"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?" + FONTS.filter(function (f) { return f !== "Georgia"; }).map(function (f) { return "family=" + f.replace(/ /g, "+") + ":ital,wght@0,400;0,700;1,400"; }).join("&").replace("Great+Vibes:ital,wght@0,400;0,700;1,400", "Great+Vibes").replace("Pacifico:ital,wght@0,400;0,700;1,400", "Pacifico").replace("Dancing+Script:ital,wght@0,400;0,700;1,400", "Dancing+Script:wght@400;700") + "&display=swap";
    document.head.appendChild(l);
  }
  function cleanLetter(h) {
    var d = document.createElement("div"); d.innerHTML = String(h || "");
    (function walk(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1) { c.remove(); return; }
        var t = c.tagName.toLowerCase(); walk(c);
        if (t === "b" || t === "strong" || t === "i" || t === "em" || t === "br" || t === "div" || t === "p") { [].slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); }); return; }
        if (t === "span" || t === "font") {
          var col = c.style && c.style.color || c.getAttribute("color") || "";
          var s = document.createElement("span"); if (col) s.style.color = col;
          while (c.firstChild) s.appendChild(c.firstChild); c.replaceWith(s); return;
        }
        while (c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.remove();
      });
    })(d);
    return d.innerHTML.slice(0, 8000);
  }
  function tierLabel(t) { return t === "biz" && HIGH ? HIGH[1] : LOW[1]; }
  function planLabel(p) { return p === "lifetime" ? "Lifetime Ownership" : p === "yearly" ? "Annual Membership" : "Monthly Membership"; }
  function cardHTML(g) {
    var d = D[g.design] || D.obsidian;
    return '<div class="eps-gc" style="background-image:url(\'' + d.bg + '\');color:' + d.ink + '"><div class="gi">' +
      '<div class="gt"><span>' + esc(SHORT) + '</span><span class="gb">' + esc(planLabel(g.plan)) + "</span></div>" +
      '<div class="gf" style="justify-content:flex-start;gap:3cqw"><span>' + (g.to ? "For " + esc(g.to) : "A gift for you") + '</span><span class="gb">' + esc(tierLabel(g.tier)) + "</span></div>" +
      '<div class="gl" style="font-family:\'' + esc(g.font || "Playfair Display") + '\',Georgia,serif">' + (cleanLetter(g.letter) || "<i>Your letter appears here.</i>") + "</div>" +
      '<div class="gf"><span>' + (g.from ? "With love, " + esc(g.from) : "") + "</span><span>" + esc(NAME) + "</span></div></div></div>";
  }

  /* ---------------------------------------------------------------- gift studio */
  function draft() { try { return JSON.parse(sessionStorage.getItem("eps_gift_draft") || "null") || {}; } catch (e) { return {}; } }
  function saveDraft(g) { try { sessionStorage.setItem("eps_gift_draft", JSON.stringify(g)); } catch (e) {} }
  function studio(opt) {
    opt = opt || {}; loadFonts();
    var dev = opt.mode === "dev";
    var g = Object.assign({ design: "obsidian", font: "Playfair Display", letter: "", to: "", from: "", tier: opt.tier || "pro", plan: opt.yearly ? "yearly" : "monthly" }, dev ? {} : draft());
    if (opt.tier) g.tier = opt.tier; if (opt.yearly != null) g.plan = opt.yearly ? "yearly" : "monthly";
    var tiers = [["pro", LOW]].concat(HIGH ? [["biz", HIGH]] : []);
    var plans = dev ? [["monthly", "Monthly Membership"], ["yearly", "Annual Membership"], ["lifetime", "Lifetime Ownership"]] : [["monthly", "Monthly Membership"], ["yearly", "Annual Membership"]];
    var html = '<div class="eps-st"><div><div data-prev></div><p class="eps-mut" style="margin-top:8px">Live 16:9 preview. ' + (dev ? "Complimentary — no payment details needed from you or the recipient." : "Your friend opens it as a sealed envelope.") + "</p>" +
      '<h3>Card design</h3><div class="eps-designs">' + DKEYS.map(function (k, i) { return '<button type="button" data-d="' + k + '" title="' + (i + 1) + ". " + esc(D[k].name) + '" aria-label="' + esc(D[k].name) + '" style="background-image:url(\'' + D[k].bg + '\')"></button>'; }).join("") + '</div><p class="eps-mut" data-dn style="margin-top:6px"></p></div>' +
      '<div><div class="eps-row" style="margin-bottom:10px"><label class="eps-f" style="flex:1;min-width:140px;margin:0"><span>Membership tier</span><select data-tier class="eps-in-t">' + tiers.map(function (t) { return '<option value="' + t[0] + '">' + esc(t[1][1]) + " — $" + t[1][2] + "/mo</option>"; }).join("") + '</select></label>' +
      '<label class="eps-f" style="flex:1;min-width:140px;margin:0"><span>Duration</span><select data-plan class="eps-in-t">' + plans.map(function (p) { return '<option value="' + p[0] + '">' + p[1] + "</option>"; }).join("") + "</select></label></div>" +
      '<div class="eps-row"><label class="eps-f" style="flex:1;min-width:120px"><span>To</span><input data-to maxlength="80" placeholder="Recipient name"></label><label class="eps-f" style="flex:1;min-width:120px"><span>From</span><input data-from maxlength="80" placeholder="Your name"></label></div>' +
      '<span style="display:block;font-size:13px;color:#475569;margin-bottom:4px;font-weight:600">Your letter</span><div class="eps-tool"><select data-font class="eps-in-t" aria-label="Font family">' + FONTS.map(function (f) { return '<option value="' + f + '" style="font-family:\'' + f + '\'">' + (FONT_LABEL[f] || f) + "</option>"; }).join("") + '</select><button type="button" class="eps-btn" data-cmd="bold" title="Bold (Ctrl+B)"><b>B</b></button><button type="button" class="eps-btn" data-cmd="italic" title="Italic (Ctrl+I)"><i>I</i></button>' +
      SWATCH.map(function (c) { return '<button type="button" class="eps-sw8" data-col="' + c + '" title="Text colour ' + c + '" style="background:' + c + '"></button>'; }).join("") + "</div>" +
      '<div class="eps-ed" contenteditable="true" role="textbox" aria-multiline="true" data-ed aria-label="Gift letter"></div>' +
      '<div class="eps-row" style="margin-top:14px">' + (dev ? '<button type="button" class="eps-btn pri lg" data-gen style="flex:1">Generate Non-Expiring Developer Gift Link</button>' : '<button type="button" class="eps-btn pri lg" data-go style="flex:1">' + (opt.onDone ? "Save card" : "Continue to secure checkout") + "</button>") + '</div><div data-out></div></div></div>';
    modal(dev ? "Developer Gift Link Generator" : "Gift a Membership", html, { size: "wide", wire: function (b, close) {
      var ed = b.querySelector("[data-ed]"), prev = b.querySelector("[data-prev]");
      ed.innerHTML = cleanLetter(g.letter) || "Dear friend,<br><br>I wanted you to have this. Enjoy every feature — it's on me.<br><br>";
      b.querySelector("[data-tier]").value = g.tier; b.querySelector("[data-plan]").value = g.plan; b.querySelector("[data-font]").value = g.font; b.querySelector("[data-to]").value = g.to; b.querySelector("[data-from]").value = g.from;
      function draw() { g.letter = cleanLetter(ed.innerHTML); ed.style.fontFamily = "'" + g.font + "',Georgia,serif"; prev.innerHTML = cardHTML(g); b.querySelector("[data-dn]").textContent = (DKEYS.indexOf(g.design) + 1) + ". " + D[g.design].name; b.querySelectorAll("[data-d]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.d === g.design); }); if (!dev) saveDraft(g); }
      b.querySelectorAll("[data-d]").forEach(function (x) { x.onclick = function () { g.design = x.dataset.d; draw(); }; });
      b.querySelector("[data-tier]").onchange = function (e) { g.tier = e.target.value; draw(); };
      b.querySelector("[data-plan]").onchange = function (e) { g.plan = e.target.value; draw(); };
      b.querySelector("[data-font]").onchange = function (e) { g.font = e.target.value; draw(); };
      b.querySelector("[data-to]").oninput = function (e) { g.to = e.target.value; draw(); };
      b.querySelector("[data-from]").oninput = function (e) { g.from = e.target.value; draw(); };
      b.querySelectorAll("[data-cmd]").forEach(function (x) { x.onmousedown = function (e) { e.preventDefault(); }; x.onclick = function () { ed.focus(); document.execCommand(x.dataset.cmd); draw(); }; });
      b.querySelectorAll("[data-col]").forEach(function (x) { x.onmousedown = function (e) { e.preventDefault(); }; x.onclick = function () { ed.focus(); try { document.execCommand("styleWithCSS", false, true); } catch (e) {} document.execCommand("foreColor", false, x.dataset.col); draw(); }; });
      ed.oninput = draw; draw();
      var go = b.querySelector("[data-go]");
      if (go) go.onclick = function () {
        saveDraft(g); close();
        if (opt.onDone) { opt.onDone(g); return; }
        if (window.EPPAY && EPPAY.go) EPPAY.go({ kind: "gift", plan: g.tier === "biz" && HIGH ? HIGH[0] : LOW[0], cycle: g.plan === "yearly" ? "yearly" : "monthly" });
        else toast("Checkout is not available on this page");
      };
      var gen = b.querySelector("[data-gen]");
      if (gen) gen.onclick = async function () {
        gen.disabled = true; gen.textContent = "Generating…";
        try {
          var j = await api("dev_gift", { tier: g.tier, plan: g.plan, design: g.design, font: g.font, letter: g.letter, to: g.to, from: g.from });
          var link = siteUrl().replace(/\/?$/, "/") + "?epgift=" + j.code;
          b.querySelector("[data-out]").innerHTML = '<div class="eps-card" style="margin-top:12px"><b>Gift link ready</b> — ' + esc(tierLabel(g.tier)) + " · " + esc(planLabel(g.plan)) + '. It never expires until someone claims it.<div class="eps-row" style="margin-top:8px"><input class="eps-in-t" readonly value="' + esc(link) + '" style="flex:1;min-width:200px"><button type="button" class="eps-btn pri" data-cp>Copy link</button></div></div>';
          var inp = b.querySelector("[data-out] input"); b.querySelector("[data-cp]").onclick = function () { copy(link, inp); };
          gen.textContent = "Generate another link";
        } catch (e) { b.querySelector("[data-out]").innerHTML = '<p class="eps-mut" style="margin-top:10px;color:#B91C1C">' + esc(e.status === 403 ? "Sign in with this site's admin account to create complimentary gift links." : e.message) + "</p>" + (e.status === 403 ? '<button type="button" class="eps-btn" data-si>Sign in</button>' : ""); var si = b.querySelector("[data-si]"); if (si) si.onclick = function () { login(); }; gen.textContent = "Try again"; }
        gen.disabled = false;
      };
    } });
  }
  function giftSummary(st) {
    var g = draft(); g.tier = st.tier; g.plan = st.yearly ? "yearly" : "monthly";
    loadFonts();
    return '<div style="margin:10px 0">' + cardHTML(g) + '</div><button type="button" class="eppay-alt" data-card style="margin:0 0 8px">✎ Design the 16:9 card & write your letter</button>';
  }
  function giftPayload(gift) {
    var g = draft(), d = document.createElement("div"); d.innerHTML = g.letter || "";
    return { to: g.to || (gift && gift.to) || "", fr: g.from || (gift && gift.fr) || "", msg: (d.textContent || (gift && gift.msg) || "").slice(0, 400), card: g.design || "obsidian" };
  }
  async function giftReady(gr) {
    var g = draft(); g.tier = gr.tier === "business" || gr.tier === "biz" ? "biz" : "pro"; g.plan = gr.plan === "yearly" ? "yearly" : "monthly";
    try { await api("gift_card", { code: gr.code, design: g.design, font: g.font, letter: g.letter, to: g.to, from: g.from }); } catch (e) { /* card details optional */ }
    try { sessionStorage.removeItem("eps_gift_draft"); } catch (e) {}
    var link = siteUrl().replace(/\/?$/, "/") + "?epgift=" + encodeURIComponent(gr.code);
    loadFonts();
    var m = modal("Your gift is ready", '<div style="margin-bottom:12px">' + cardHTML(g) + '</div><p>Payment complete. Send this link to your friend — it opens as a sealed envelope, and it never expires until they claim it on their account.</p><div class="eps-row"><input class="eps-in-t" readonly value="' + esc(link) + '" style="flex:1;min-width:200px"><button type="button" class="eps-btn pri" data-cp>Copy gift link</button>' + (navigator.share ? '<button type="button" class="eps-btn" data-sh>Share…</button>' : "") + "</div>", { size: "mid" });
    var inp = m.body.querySelector("input"); m.body.querySelector("[data-cp]").onclick = function () { copy(link, inp); };
    var sh = m.body.querySelector("[data-sh]"); if (sh) sh.onclick = function () { navigator.share({ title: "A gift for you: " + NAME, text: "I got you a " + tierLabel(g.tier) + " membership. Open your gift:", url: link }).catch(function () {}); };
  }

  /* ---------------------------------------------------------------- envelope reveal + confetti */
  function confetti() {
    var c = document.createElement("canvas"); c.className = "eps"; c.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483006";
    document.body.appendChild(c); var x = c.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() { c.width = innerWidth * dpr; c.height = innerHeight * dpr; } size();
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { setTimeout(function () { c.remove(); }, 50); return; }
    var col = ["#2563EB", "#F59E0B", "#10B981", "#EF4444", "#8B5CF6", "#EC4899", "#FDE68A", "#ffffff"], parts = [];
    for (var i = 0; i < 220; i++) parts.push({ x: c.width / 2, y: c.height * 0.45, vx: (Math.random() - 0.5) * 22 * dpr, vy: (-Math.random() * 20 - 6) * dpr, r: (4 + Math.random() * 6) * dpr, c: col[i % col.length], a: Math.random() * 6, s: (Math.random() - 0.5) * 0.3, sh: i % 3 });
    var t0 = performance.now();
    (function f(t) {
      x.clearRect(0, 0, c.width, c.height);
      parts.forEach(function (p) { p.vy += 0.45 * dpr; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.s; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; if (p.sh === 0) x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else if (p.sh === 1) { x.beginPath(); x.arc(0, 0, p.r / 1.5, 0, 7); x.fill(); } else { x.beginPath(); x.moveTo(0, -p.r); x.lineTo(p.r, p.r); x.lineTo(-p.r, p.r); x.fill(); } x.restore(); });
      if (t - t0 < 3800) requestAnimationFrame(f); else c.remove();
    })(t0);
  }
  async function openGift(code, autoClaim) {
    css(); loadFonts();
    var g;
    try { g = await api("gift_meta", { code: code }); } catch (e) { toast(e.message); return; }
    var d = D[g.design] || D.obsidian;
    var o = document.createElement("div"); o.className = "eps-env-ov eps"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Your gift");
    var claimed = g.status === "redeemed", unpaid = g.status === "pending_payment";
    o.innerHTML = '<button type="button" class="eps-x" aria-label="Close">×</button>' +
      '<div class="eps-env-hint" data-hint>' + (g.from ? esc(g.from) + " sent you a gift" : "You've received a gift") + " · tap the envelope to open it</div>" +
      '<div class="eps-env-stage"><div class="eps-env-card">' + cardHTML(g) + '</div>' +
      '<div class="eps-env" tabindex="0" role="button" aria-label="Open the envelope"><div class="eb" style="background:linear-gradient(160deg,' + d.env[0] + "," + d.env[1] + ')"></div><div class="ep" style="background:linear-gradient(200deg,' + d.env[1] + "," + d.env[0] + ')"></div><div class="ef" style="background:linear-gradient(180deg,' + d.env[0] + "," + d.env[1] + ')"></div><div class="es" style="background:radial-gradient(circle at 35% 30%,' + d.env[2] + ',#7f1d1d)">' + esc(SHORT.charAt(0)) + "</div></div></div>" +
      '<div class="eps-env-act" data-act><div class="eps-row" style="justify-content:center"><span class="eps-btn" style="cursor:default">' + esc(tierLabel(g.tier)) + '</span><span class="eps-btn" style="cursor:default">' + esc(planLabel(g.plan)) + "</span></div>" +
      (claimed ? '<p class="eps-env-hint">This gift has already been claimed.</p>' : unpaid ? '<p class="eps-env-hint">This gift is still waiting for payment.</p>' : '<button type="button" class="eps-btn pri lg" data-claim>Claim & Activate Gift on Account</button>' + (tok() ? "" : '<p class="eps-env-hint" style="font-weight:500;font-size:13.5px">You will sign in or create a free account first.</p>')) + "</div>";
    document.body.appendChild(o);
    var stage = o.querySelector(".eps-env-stage"), env = o.querySelector(".eps-env"), opened = false;
    function close() { o.remove(); document.removeEventListener("keydown", k, true); }
    function k(e) { if (e.key === "Escape") close(); else if ((e.key === "Enter" || e.key === " ") && document.activeElement === env) { e.preventDefault(); open(); } }
    function open() {
      if (opened) return; opened = true;
      env.classList.add("open"); o.querySelector("[data-hint]").textContent = g.to ? "For " + g.to : "A gift for you";
      setTimeout(confetti, 450);
      setTimeout(function () { stage.classList.add("out"); }, 750);
      setTimeout(function () { o.querySelector("[data-act]").classList.add("on"); var c = o.querySelector("[data-claim]"); try { c && c.focus(); } catch (e) {} }, 1600);
    }
    env.onclick = open; o.querySelector(".eps-x").onclick = close; document.addEventListener("keydown", k, true);
    var cb = o.querySelector("[data-claim]");
    async function claim() {
      if (!tok()) { try { sessionStorage.setItem("ep_gift_claim", code); } catch (e) {} login(); return; }
      cb.disabled = true; cb.textContent = "Activating…";
      try { await EPPAY.redeem(code); cb.textContent = "Activated ✓"; toast("Your gift membership is active!"); setTimeout(function () { try { sessionStorage.setItem("ep_thanks", "1"); } catch (e) {} location.reload(); }, 1300); }
      catch (e) { cb.disabled = false; cb.textContent = "Claim & Activate Gift on Account"; toast(e.message); }
    }
    if (cb) cb.onclick = claim;
    setTimeout(function () { try { env.focus(); } catch (e) {} }, 50);
    if (autoClaim) { open(); if (cb) setTimeout(claim, 1900); }
  }

  /* ---------------------------------------------------------------- share */
  function shareSheet() {
    var url = siteUrl(), text = SHORT + " — " + TAG + ". Free to start and private in your browser.";
    var e = encodeURIComponent, img = location.origin + "/share/og.png";
    var L = [
      ["X (Twitter)", "https://twitter.com/intent/tweet?text=" + e(text) + "&url=" + e(url)],
      ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + e(url)],
      ["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url=" + e(url)],
      ["WhatsApp", "https://wa.me/?text=" + e(text + " " + url)],
      ["Reddit", "https://www.reddit.com/submit?url=" + e(url) + "&title=" + e(SHORT + " — " + TAG)],
      ["Pinterest", "https://pinterest.com/pin/create/button/?url=" + e(url) + "&media=" + e(img) + "&description=" + e(text)],
      ["Telegram", "https://t.me/share/url?url=" + e(url) + "&text=" + e(text)],
      ["Email", "mailto:?subject=" + e(SHORT + " — " + TAG) + "&body=" + e(text + "\n\n" + url)]
    ];
    var m = modal("Share " + SHORT, '<p class="eps-mut">' + esc(text) + '</p><div class="eps-row" style="margin-bottom:12px"><input class="eps-in-t" readonly value="' + esc(url) + '" style="flex:1;min-width:200px"><button type="button" class="eps-btn pri" data-cp>Copy link</button>' + (navigator.share ? '<button type="button" class="eps-btn" data-ns>More…</button>' : "") + '</div><div class="eps-share">' + L.map(function (l) { return '<a class="eps-btn" target="_blank" rel="noopener" href="' + esc(l[1]) + '">' + esc(l[0]) + "</a>"; }).join("") + "</div>", {});
    var inp = m.body.querySelector("input"); m.body.querySelector("[data-cp]").onclick = function () { copy(url, inp); };
    var ns = m.body.querySelector("[data-ns]"); if (ns) ns.onclick = function () { navigator.share({ title: SHORT, text: text, url: url }).catch(function () {}); };
  }

  /* ---------------------------------------------------------------- QR block, follow, about */
  function qrHTML() { return '<div class="eps-qr"><img src="' + QR + '" alt="QR code for davidsapplicationstore.com" width="170" height="170" loading="eager" decoding="sync"><p>For more of the world\'s best applications and websites, visit our website <a class="eps-das" href="' + DAS + '" target="_blank" rel="noopener">davidsapplicationstore.com</a></p></div>'; }
  function followHTML() { return '<div style="text-align:center"><b style="display:block;margin-bottom:10px">Follow the developer David Li</b><div class="eps-follow"><a class="eps-pill" href="' + IG.url + '" target="_blank" rel="noopener">' + ICON.ig + 'Follow on Instagram <span>· ' + IG.label + '</span></a><a class="eps-pill" href="' + FB.url + '" target="_blank" rel="noopener">' + ICON.fb + 'Follow on Facebook <span>· ' + FB.label + "</span></a></div></div>"; }
  function contactHTML() { return '<p style="margin:0;text-align:center">Questions or feedback? Email <a href="mailto:' + CONTACT + '" style="color:#1D4ED8;font-weight:600">' + CONTACT + "</a></p>"; }
  function legalHTML() {
    var y = new Date().getFullYear();
    return '<details><summary>Terms of Service</summary><p>' + esc(NAME) + ' is provided as-is for lawful business use. The free starter tier stays free; paid plans renew until you cancel and unlock the features described on the pricing panel. You are responsible for the documents and data you create and for checking them before you rely on them. Memberships, gifts and donations are processed by Stripe, Google Play or the App Store, whose terms also apply. We may update these terms; continued use means you accept the current version.</p></details>' +
      '<details><summary>Privacy Policy</summary><p>Your workspace is stored in your own browser on your own device. We do not sell personal data. If you create an account, we keep your name, email and membership status so your plan works on every device. Payment details are handled by the payment provider and never stored by us. Basic, anonymous visit counts help us keep the site running. Email ' + CONTACT + ' to ask about or delete your data.</p></details>' +
      '<details><summary>Disclaimers</summary><p>Calculations, templates and outputs are tools to help you work faster; they are not legal, tax, accounting, safety or professional advice. Check local laws and regulations that apply to your business. All interface text, icons and templates are original works created for this product. © ' + y + " EverProsperous · " + CONTACT + "</p></details>";
  }
  function findAbout() {
    var c = document.querySelector("#about,#about-us,[id*=about i],section[aria-label*=About i]");
    if (c && c.offsetParent !== null && !c.closest(".eps-ov")) return c;
    var hs = [].slice.call(document.querySelectorAll("h1,h2,h3"));
    for (var i = 0; i < hs.length; i++) { if (/^\s*about( us| the app| this app)?\b/i.test(hs[i].textContent) && !hs[i].closest(".eps,.eps-ov,[role=dialog],dialog,.modal")) { return hs[i].closest("section,article,div") || hs[i].parentNode; } }
    return null;
  }
  function about() {
    if (document.querySelector(".eps-about,[data-eps-about]")) return;
    var host = findAbout();
    var body = '<div class="eps-card">' + followHTML() + '</div><div class="eps-card">' + qrHTML() + '</div><div class="eps-card">' + contactHTML() + '<div class="eps-row" style="justify-content:center;margin-top:10px"><button type="button" class="eps-btn" data-eps="gift">' + ICON.gift + 'Gift a Membership</button><button type="button" class="eps-btn" data-eps="share">' + ICON.share + 'Share</button><button type="button" class="eps-btn" data-eps="manual">' + ICON.book + "User's Manual</button></div></div>" + '<div class="eps-card">' + partnerHTML() + '</div>' + legalHTML();
    if (host) {
      var w = document.createElement("div"); w.className = "eps"; w.setAttribute("data-eps-about", "1"); w.style.cssText = "display:grid;gap:14px;margin-top:16px";
      var txt = host.textContent || "";
      w.innerHTML = (/David Li/.test(txt) ? "" : "<p>" + esc(NAME) + " is designed, built and maintained by independent developer David Li, who makes focused, private-by-default tools for small businesses.</p>") + (/davidlcalifornia/.test(txt) ? (/ep-partner/.test(host.innerHTML) ? "" : '<div class="eps-card">' + partnerHTML() + "</div>") : body);
      if (w.innerHTML) host.appendChild(w);
      return;
    }
    var s = document.createElement("section"); s.className = "eps eps-about"; s.id = "about-us"; s.setAttribute("aria-label", "About Us");
    s.innerHTML = '<div class="eps-wrap"><div><h2>About Us</h2><p>' + esc(NAME) + " helps small businesses get real work done without bloated software: " + esc(TAG.charAt(0).toLowerCase() + TAG.slice(1)) + ". It starts free, runs privately in your browser, and installs on any phone, tablet or computer. " + esc(NAME) + " is designed, built and maintained by independent developer David Li, who makes focused, private-by-default tools for small businesses and keeps every plan simple and fairly priced.</p></div>" + body + "</div>";
    var f = document.querySelector("footer"); if (f && f.parentNode) f.parentNode.insertBefore(s, f); else document.body.appendChild(s);
  }

  /* ---------------------------------------------------------------- welcome card + banner */
  function existingPopup() {
    var all = document.querySelectorAll("body *"); var W = innerWidth, H = innerHeight;
    for (var i = 0; i < all.length; i++) {
      var e = all[i]; if (e.closest(".eps,.eps-ov,.eppay-ov,.epin-ov,[class*=epin]")) continue;
      if (/^(CANVAS|SVG|IMG|VIDEO|IFRAME|PICTURE)$/i.test(e.tagName)) continue;
      var s = getComputedStyle(e); if (s.position !== "fixed" || s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.5 || s.pointerEvents === "none") continue;
      if (!e.querySelector("button,a,[role=button]") || (e.innerText || "").trim().length < 20) continue;
      var r = e.getBoundingClientRect(); if (r.width > W * 0.8 && r.height > H * 0.8) { var box = e.querySelector("[role=dialog],dialog,.modal,.card,.box,div"); return box || e; }
    }
    return null;
  }
  function welcome(force) {
    var q = Q0;
    if (!force && (store("eps_welcome") || q.get("epgift") || q.get("checkout") || q.get("dev") || sessionStorage.getItem("ep_gift_claim"))) return;
    if (!force) {
      var pop = existingPopup();
      if (pop) { if (!pop.querySelector(".eps-qr")) { var d = document.createElement("div"); d.className = "eps"; d.style.cssText = "margin:14px 0 4px;padding-top:14px;border-top:1px solid #E5E7EB"; d.innerHTML = qrHTML(); var inner = [].slice.call(pop.querySelectorAll("div")).filter(function (x) { return x.getBoundingClientRect().height > 120; }).pop(); (inner && inner.parentNode === pop ? inner : pop).appendChild(d); } store("eps_welcome", "1"); return; }
    }
    store("eps_welcome", "1");
    var price = "$" + LOW[2] + "/mo";
    var m = modal("Welcome to " + SHORT, '<p style="font-size:16px"><b>' + esc(TAG) + "</b></p>" +
      '<ul style="margin:0 0 12px 18px;padding:0"><li>Free forever starter tier — no card, no trial clock.</li><li>Instant browser privacy — your work stays on your device.</li><li>Upgrade to ' + esc(LOW[1]) + " from " + price + (HIGH ? " or " + esc(HIGH[1]) + " for teams" : "") + " to remove limits and watermarks.</li><li>Install it on any phone, tablet or computer with the Download button.</li></ul>" +
      '<div class="eps-row" style="margin-bottom:16px"><button type="button" class="eps-btn pri lg" data-go>Get Started Free</button><button type="button" class="eps-btn" data-eps="settings">' + ICON.gear + 'Settings</button><button type="button" class="eps-btn" data-eps="share">' + ICON.share + "Share</button></div>" +
      '<div class="eps-card">' + qrHTML() + "</div>", {});
    m.body.querySelector("[data-go]").onclick = m.close;
  }
  function banner() {
    if (store("eps_banner_x") || document.querySelector(".eps-banner")) return;
    var b = document.createElement("div"); b.className = "eps eps-banner"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Welcome");
    b.innerHTML = '<div style="min-width:0;flex:1 1 280px"><strong>' + esc(SHORT) + " — free to start, private by design</strong><p>" + esc(TAG) + ". Your work stays in your browser. Upgrade to " + esc(LOW[1]) + " from $" + LOW[2] + '/mo for unlimited use and no watermarks.</p></div><div class="eps-row"><button type="button" class="eps-btn pri" data-go>Get Started Free</button><button type="button" class="eps-btn" data-eps="settings">' + ICON.gear + 'Settings</button><button type="button" class="eps-btn" data-eps="share">' + ICON.share + 'Share</button></div><button type="button" class="eps-x" aria-label="Dismiss">×</button>';
    b.querySelector(".eps-x").onclick = function () { store("eps_banner_x", "1"); b.remove(); };
    b.querySelector("[data-go]").onclick = function () { store("eps_banner_x", "1"); b.remove(); var m = document.querySelector("main,#app,[role=main]"); if (m) try { m.scrollIntoView({ behavior: "smooth" }); } catch (e) {} };
    if (!afterHeader(b)) { var m2 = document.querySelector("main") || document.body.firstElementChild; if (m2 && m2.parentNode) m2.parentNode.insertBefore(b, m2); else document.body.prepend(b); }
  }

  /* ---------------------------------------------------------------- settings + manual */
  function settings() {
    var auto = store("eps_autosave") !== "0", compact = store("eps_density") === "compact", own = roles.settings && roles.settings.isConnected;
    var m = modal("Settings", '<h3>Workspace preferences</h3>' +
      '<div class="eps-card" style="display:grid;gap:12px"><label class="eps-sw"><input type="checkbox" data-auto ' + (auto ? "checked" : "") + '><i></i>Auto-save my work on this device</label>' +
      '<div><span style="font-weight:600;display:block;margin-bottom:6px">Display density</span><div class="eps-seg"><button type="button" data-den="standard" aria-pressed="' + !compact + '">Standard</button><button type="button" data-den="compact" aria-pressed="' + compact + '">Compact</button></div></div>' +
      '<div><button type="button" class="eps-btn" data-reset style="color:#B91C1C">Reset workspace…</button> <span class="eps-mut">Clears everything this app saved in this browser.</span></div></div>' +
      '<h3>Help</h3><div class="eps-row"><button type="button" class="eps-btn pri lg" data-man>' + ICON.book + "Open User's Manual</button>" + (own ? '<button type="button" class="eps-btn" data-own>More app settings</button>' : "") + '<button type="button" class="eps-btn" data-eps="share">' + ICON.share + 'Share</button><button type="button" class="eps-btn" data-eps="about">About Us</button><a class="eps-btn" href="' + PORTAL + '">Partner Program (25%–30%)</a><button type="button" class="eps-btn" data-start>Show the “Start here” guide</button></div>' +
      '<p class="eps-mut" style="margin-top:14px">Contact: <a href="mailto:' + CONTACT + '">' + CONTACT + "</a></p>", {});
    var b = m.body;
    b.querySelector("[data-auto]").onchange = function (e) { store("eps_autosave", e.target.checked ? "1" : "0"); window.dispatchEvent(new CustomEvent("eps:autosave", { detail: e.target.checked })); toast(e.target.checked ? "Auto-save is on" : "Auto-save is off — use the app's Save / Export buttons"); };
    b.querySelectorAll("[data-den]").forEach(function (x) { x.onclick = function () { store("eps_density", x.dataset.den); document.documentElement.classList.toggle("eps-compact", x.dataset.den === "compact"); b.querySelectorAll("[data-den]").forEach(function (y) { y.setAttribute("aria-pressed", y === x); }); }; });
    b.querySelector("[data-reset]").onclick = function () { confirmBox("Reset workspace?", "This permanently clears every record, draft and setting this app saved in this browser on this device. Your account and any paid membership are not affected.", "Reset workspace", function () { try { Object.keys(localStorage).forEach(function (k) { if (!/^(base44_access_token|ep_srv_v1|ep_pkey|eps_welcome|ep_unlock_all|ep_ctx|ep_ref|ep_ref_ts|ep_site_name)$/.test(k)) localStorage.removeItem(k); }); sessionStorage.clear(); } catch (e) {} try { indexedDB.databases && indexedDB.databases().then(function (l) { l.forEach(function (d) { indexedDB.deleteDatabase(d.name); }); }); } catch (e) {} toast("Workspace reset"); setTimeout(function () { location.reload(); }, 700); }); };
    b.querySelector("[data-man]").onclick = function () { m.close(); manual(); };
    var sh = b.querySelector("[data-start]"); if (sh) sh.onclick = function () { m.close(); if (window.EPUX2_SHOW_START) window.EPUX2_SHOW_START(); };
    var ow = b.querySelector("[data-own]"); if (ow) ow.onclick = function () { m.close(); passThrough(roles.settings); };
  }
  function manual() {
    var main = document.querySelector("main") || document.body;
    var heads = [].slice.call(main.querySelectorAll("h1,h2,h3,[role=tab]")).filter(function (h) { return h.offsetParent !== null && !h.closest(".eps,.eps-ov,.eppay-ov,footer") && h.textContent.trim().length > 2 && h.textContent.trim().length < 70; }).map(function (h) { return h.textContent.replace(/\s+/g, " ").trim(); });
    heads = heads.filter(function (h, i) { return heads.indexOf(h) === i; }).slice(0, 24);
    var ctrls = [].slice.call(document.querySelectorAll("button,[role=button],a.btn,select,input[type=file]")).filter(function (b) { return b.offsetParent !== null && !b.closest(".eps,.eps-ov,.eppay-ov,.epin-ov"); }).map(function (b) { var t = (b.getAttribute("aria-label") || b.title || b.textContent || "").replace(/\s+/g, " ").trim(); return t.length > 1 && t.length < 48 ? t : ""; }).filter(Boolean);
    ctrls = ctrls.filter(function (c, i) { return ctrls.indexOf(c) === i; }).slice(0, 80);
    var pageTxt = document.body.innerText || "", undo = /Ctrl\+Z|undo/i.test(pageTxt + document.body.innerHTML.slice(0, 400000));
    var keys = [["Esc", "Close any open window or menu"], ["Tab / Shift+Tab", "Move between controls"], ["Enter / Space", "Press the focused button"], ["Ctrl+P / ⌘P", "Print the current view or document"], ["Ctrl+F / ⌘F", "Find text on the page"], ["?", "Open this User's Manual"]];
    if (undo) keys.unshift(["Ctrl+Z / ⌘Z", "Undo the last change"], ["Ctrl+Y / ⌘⇧Z", "Redo"]);
    [].slice.call(document.querySelectorAll("[title*=Ctrl],[title*='⌘'],kbd")).slice(0, 30).forEach(function (n) { var t = (n.title || n.textContent || "").trim(); var mm = /(Ctrl|⌘)[^)\s,]*/.exec(t); if (mm && !keys.some(function (k) { return k[0].indexOf(mm[0]) >= 0; })) keys.push([mm[0], (n.title || n.closest("button") && n.closest("button").textContent || "").replace(/\s*\(.*\)/, "").trim().slice(0, 60) || "Shortcut shown in the app"]); });
    var sec = [
      ["Core objective", "<p>" + esc(NAME) + " — " + esc(TAG) + ". Everything runs in your browser, starts free and saves on your device.</p>"],
      ["Step-by-step instructions", "<ol><li>Start on the main screen — no sign-up needed to use the free starter tier.</li><li>Pick the section you need" + (heads.length ? " (" + heads.slice(0, 6).map(esc).join(", ") + ")" : "") + ".</li><li>Fill in your details; your work saves on this device automatically (Settings › Auto-save).</li><li>Preview, then print, download or share your result with the app's export buttons.</li><li>Need more? Upgrade from the Pricing / Upgrade button — you sign in first so the plan stays on your account.</li><li>Install it with Download for one-tap access on phone, tablet or computer.</li></ol>"],
      ["Mini-objectives", heads.length ? "<ul>" + heads.map(function (h) { return "<li>Complete <b>" + esc(h) + "</b></li>"; }).join("") + "</ul>" : "<ul><li>Create your first record</li><li>Export or print it</li><li>Install the app</li></ul>"],
      ["All controls", '<ul style="columns:2 220px">' + ctrls.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul><p class=\"eps-mut\">Top bar: <b>Download</b> installs the app · <b>Login / Sign Up</b> or <b>Account</b> opens your profile and billing · <b>Settings</b> holds preferences and this manual · <b>Developer</b> opens the console · <b>Share</b> and <b>Gift</b> send the app or a membership to someone.</p>"],
      ["Keyboard shortcuts", '<table class="eps-tbl" style="white-space:normal">' + keys.map(function (k) { return "<tr><td><kbd>" + esc(k[0]) + "</kbd></td><td style=\"white-space:normal\">" + esc(k[1]) + "</td></tr>"; }).join("") + "</table>"],
      ["Accounts, payments & gifts", "<ul><li>The whole app works without an account; sign in only to buy, sync a membership or claim a gift.</li><li>Memberships, gifts and donations open the secure checkout only after you sign in. Promo codes go in the code box.</li><li><b>Gift a Membership</b> lets you design a 16:9 card with a letter; your friend gets a link that opens as an envelope and never expires until claimed.</li></ul>"],
      ["Pro tips", "<ul><li>Export a backup now and then — browser data can be cleared by the browser.</li><li>Use Compact density on small laptops to see more at once.</li><li>Installed apps open full-screen and work offline for anything already loaded.</li><li>Questions? Email " + CONTACT + ".</li></ul>"]
    ];
    var own = roles.manual && roles.manual.isConnected;
    var m = modal(SHORT + " · User's Manual", '<div class="eps-man"><div class="eps-man-s"><input class="eps-in-t" type="search" placeholder="Search the manual…" data-q aria-label="Search the manual">' + (own ? '<button type="button" class="eps-btn" data-own style="margin-top:8px">Open the app\'s detailed guide</button>' : "") + "</div>" + sec.map(function (s) { return "<section><h3>" + esc(s[0]) + "</h3>" + s[1] + "</section>"; }).join("") + '<p class="eps-mut" data-none hidden>No matches.</p></div>', { size: "mid" });
    var q = m.body.querySelector("[data-q]");
    q.oninput = function () { var v = q.value.trim().toLowerCase(), any = false; m.body.querySelectorAll("section").forEach(function (s) { var hit = !v || s.textContent.toLowerCase().indexOf(v) >= 0; s.hidden = !hit; any = any || hit; s.querySelectorAll("li,tr").forEach(function (l) { l.style.display = !v || l.textContent.toLowerCase().indexOf(v) >= 0 || s.querySelector("h3").textContent.toLowerCase().indexOf(v) >= 0 ? "" : "none"; }); }); m.body.querySelector("[data-none]").hidden = any; };
    var ow = m.body.querySelector("[data-own]"); if (ow) ow.onclick = function () { m.close(); passThrough(roles.manual); };
  }

  /* ---------------------------------------------------------------- account */
  function authModal() {
    var m = modal("Login / Sign Up", '<p>Use everything free without an account. Sign in to buy a membership, keep it on every device, or claim a gift.</p>' +
      '<div class="eps-card" style="display:grid;gap:8px"><b>Email & password</b><div class="eps-row"><button type="button" class="eps-btn pri lg" data-in style="flex:1">Sign in with email</button><button type="button" class="eps-btn lg" data-up style="flex:1">Create an account</button></div></div>' +
      '<div class="eps-card" style="display:grid;gap:8px;margin-top:10px"><b>Or continue with</b><div class="eps-grid">' + ["Google / Gmail", "Apple", "Microsoft", "Facebook"].map(function (p) { return '<button type="button" class="eps-btn lg" data-p="' + p + '">' + p + "</button>"; }).join("") + '</div><p class="eps-mut" style="margin:0">Social sign-in opens the secure sign-in page, where you pick your provider.</p></div>', {});
    m.body.querySelector("[data-in]").onclick = function () { login(); };
    m.body.querySelector("[data-up]").onclick = function () { login(true); };
    m.body.querySelectorAll("[data-p]").forEach(function (b) { b.onclick = function () { login(); }; });
  }
  async function accountPortal() {
    var u = await who();
    if (!u) { authModal(); return; }
    var e = {}; try { var h = { "Content-Type": "application/json", Authorization: "Bearer " + tok() }; e = await (await fetch("/api/ep-entitlements", { method: "POST", headers: h, body: "{}" })).json(); } catch (x) {}
    var a = {}; try { a = await api("my_account"); } catch (x) {}
    var keys = 0, bytes = 0; try { Object.keys(localStorage).forEach(function (k) { if (!/^(base44|ep_|eps_)/.test(k)) { keys++; bytes += (localStorage.getItem(k) || "").length; } }); } catch (x) {}
    var plan = e.plan ? (e.plan === "business" || e.plan === "biz" ? (HIGH ? HIGH[1] : "Business") : LOW[1]) : "Free starter";
    var hist = (a.payments || []).map(function (p) { return "<tr><td>" + esc((p.date || "").slice(0, 10)) + "</td><td>" + esc(p.label) + "</td><td>" + money(p.cents || 0) + "</td></tr>"; }).join("");
    var dons = (a.donations || []).map(function (p) { return "<tr><td>" + esc((p.date || "").slice(0, 10)) + "</td><td>Donation</td><td>" + money(p.cents || 0) + "</td></tr>"; }).join("");
    var m = modal("Account & Billing", '<h3>Profile</h3><div class="eps-card eps-grid" style="grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))"><div><span class="eps-mut">Name</span><br><b>' + esc(u.name || "—") + '</b></div><div><span class="eps-mut">Email</span><br><b style="overflow-wrap:anywhere">' + esc(u.email || "—") + '</b></div><div><span class="eps-mut">Linked sign-in</span><br><b>' + esc(a.provider || "Email") + '</b></div><div><span class="eps-mut">Account ID</span><br><code style="overflow-wrap:anywhere">' + esc(u.id || "") + '</code></div><div><span class="eps-mut">Member since</span><br><b>' + esc(a.joined ? new Date(a.joined).toLocaleDateString() : "—") + "</b></div></div>" +
      '<h3>Membership</h3><div class="eps-card"><b>' + esc(plan) + "</b> · " + (e.plan ? (e.source === "gift" ? "Gift" + (e.until ? " until " + new Date(e.until).toLocaleDateString() : "") : "Active" + (e.cycle ? " · " + e.cycle : "") + (e.cancelAt ? " · cancels at period end" : "")) : "Free forever") + '<div class="eps-row" style="margin-top:10px"><button type="button" class="eps-btn pri" data-up>' + (e.plan ? "Change plan" : "Upgrade") + '</button><button type="button" class="eps-btn" data-eps="gift">' + ICON.gift + "Gift a Membership</button></div></div>" +
      '<h3>Payment & spending history</h3>' + (hist ? '<div class="eps-scroll"><table class="eps-tbl"><tr><th>Date</th><th>Item</th><th>Amount</th></tr>' + hist + "</table></div>" : '<p class="eps-mut">No payments yet.</p>') +
      '<h3>Donation history</h3>' + (dons ? '<div class="eps-scroll"><table class="eps-tbl"><tr><th>Date</th><th>Item</th><th>Amount</th></tr>' + dons + "</table></div>" : '<p class="eps-mut">No donations yet.</p>') +
      '<h3>Saved workspace & sync</h3><div class="eps-card">' + keys + " saved item" + (keys === 1 ? "" : "s") + " (" + Math.ceil(bytes / 1024) + ' KB) on this device · Auto-save ' + (store("eps_autosave") === "0" ? "off" : "on") + ". Your workspace lives in this browser; your membership follows your account on every device.</div>" +
      '<h3>Billing method</h3><div class="eps-card">' + (e.manage ? '<button type="button" class="eps-btn" data-portal>Manage card & invoices (Stripe)</button>' : '<span class="eps-mut">No saved payment method. It is added securely at checkout.</span>') + '</div><div class="eps-row" style="margin-top:16px"><button type="button" class="eps-btn" data-out>Sign out</button></div>', { size: "mid" });
    var b = m.body;
    b.querySelector("[data-up]").onclick = function () { m.close(); if (window.EPPAY) EPPAY.go({ kind: "sub" }); };
    var pt = b.querySelector("[data-portal]"); if (pt) pt.onclick = function () { EPPAY.portal(); };
    b.querySelector("[data-out]").onclick = function () { store("base44_access_token", null); store("ep_srv_v1", null); toast("Signed out"); setTimeout(function () { location.reload(); }, 500); };
  }

  /* ---------------------------------------------------------------- developer console */
  async function devConsole(section) {
    var unlocked = store("ep_unlock_all") === "1", c = store("ep_ctx") || "auto", own = roles.developer && roles.developer.isConnected;
    var m = modal("Developer Console", '<div class="eps-card" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;border-color:' + (unlocked ? "#2563EB" : "#E5E7EB") + '"><label class="eps-sw" style="font-size:16px"><input type="checkbox" data-unlock ' + (unlocked ? "checked" : "") + "><i></i>Unlock Everything & Full Access (Override All Pro Limits)</label><span class=\"eps-mut\">Everything Unlocked on this device: every paid feature, no watermarks, no free-tier limits.</span></div>" +
      '<div class="eps-tabs" role="tablist" style="margin-top:14px">' + [["metrics", "Website Metrics"], ["users", "Registered Users"], ["gifts", "Gift Links"], ["payments", "Payment Context"]].map(function (t) { return '<button type="button" class="eps-btn" role="tab" data-tab="' + t[0] + '">' + t[1] + "</button>"; }).join("") + (own ? '<button type="button" class="eps-btn" data-own>App tools</button>' : "") + "</div><div data-pane></div>", { size: "wide" });
    var b = m.body, pane = b.querySelector("[data-pane]"), data = null, err = null;
    b.querySelector("[data-unlock]").onchange = function (e) { store("ep_unlock_all", e.target.checked ? "1" : null); toast(e.target.checked ? "Everything unlocked on this device — reloading" : "Back to normal user view — reloading"); setTimeout(function () { location.reload(); }, 700); };
    var ow = b.querySelector("[data-own]"); if (ow) ow.onclick = function () { m.close(); passThrough(roles.developer); };
    async function load() { if (data || err) return; try { data = await api("dev_users"); } catch (e) { err = e; } }
    function needAdmin() { return '<div class="eps-card"><b>Live data needs the site admin.</b><p class="eps-mut" style="margin:6px 0 10px">The console opens for anyone, but registered users, revenue, complimentary gifts and account resets only load for this site\'s admin account.</p>' + (tok() ? "<p class=\"eps-mut\">You are signed in, but not as the admin.</p>" : '<button type="button" class="eps-btn pri" data-si>Sign in as admin</button>') + "</div>"; }
    function wireSi() { var s = pane.querySelector("[data-si]"); if (s) s.onclick = function () { login(); }; }
    var sortK = "joined", sortD = -1;
    async function show(t) {
      b.querySelectorAll("[data-tab]").forEach(function (x) { x.setAttribute("aria-selected", x.dataset.tab === t); });
      if (t === "payments") {
        pane.innerHTML = '<h3>Payment runtime context</h3><p class="eps-mut">Only the matching payment interface is shown to visitors. Auto-detect picks Google Play inside the Android app, the App Store inside the iOS app, and Stripe everywhere else. Override it here to test each one on this device.</p><div class="eps-seg">' + [["auto", "Auto-detect (" + detectCtx() + ")"], ["web", "Web · Stripe"], ["play", "Google Play"], ["apple", "Apple App Store"]].map(function (o) { return '<button type="button" data-ctx="' + o[0] + '" aria-pressed="' + (c === o[0]) + '">' + o[1] + "</button>"; }).join("") + '</div><p style="margin-top:12px">Active now: <b data-now>' + { web: "Web · Stripe (cards, Apple Pay, Google Pay, Link, bank/ACH)", play: "Google Play Billing", apple: "Apple In-App Purchase (StoreKit)" }[ctx()] + '</b></p><div class="eps-row"><button type="button" class="eps-btn pri" data-try>Open a test checkout</button><button type="button" class="eps-btn" data-don>Open donations</button></div>';
        pane.querySelectorAll("[data-ctx]").forEach(function (x) { x.onclick = function () { c = x.dataset.ctx; store("ep_ctx", c === "auto" ? null : c); show("payments"); toast("Payment context: " + x.textContent); }; });
        pane.querySelector("[data-try]").onclick = function () { if (window.EPPAY) EPPAY.go({ kind: "sub" }); };
        pane.querySelector("[data-don]").onclick = function () { if (window.EPPAY) EPPAY.go({ kind: "donation", amount: 25 }); };
        return;
      }
      if (t === "gifts") {
        pane.innerHTML = '<h3>Developer Gift Link Generator</h3><p class="eps-mut">Pick any tier and Monthly, Annual or Lifetime Ownership, design the 16:9 card and letter, and get a non-expiring gift link. No payment details from you or the recipient.</p><button type="button" class="eps-btn pri lg" data-new>' + ICON.gift + 'Create a complimentary gift link</button><h3>Recent gift links</h3><div data-list class="eps-mut">Loading…</div>';
        pane.querySelector("[data-new]").onclick = function () { studio({ mode: "dev" }); };
        try { var j = await api("dev_gifts"); pane.querySelector("[data-list]").innerHTML = j.gifts.length ? '<div class="eps-scroll"><table class="eps-tbl"><tr><th>Created</th><th>Tier</th><th>Duration</th><th>To</th><th>Type</th><th>Status</th><th>Link</th></tr>' + j.gifts.map(function (g) { return "<tr><td>" + esc((g.created || "").slice(0, 10)) + "</td><td>" + esc(tierLabel(g.tier)) + "</td><td>" + esc(planLabel(g.plan)) + "</td><td>" + esc(g.to || "—") + "</td><td>" + (g.complimentary ? "Complimentary" : "Paid") + "</td><td>" + esc(g.status) + '</td><td><button type="button" class="eps-btn" data-cl="' + esc(g.code) + '">Copy</button></td></tr>'; }).join("") + "</table></div>" : "No gift links yet."; pane.querySelectorAll("[data-cl]").forEach(function (x) { x.onclick = function () { copy(siteUrl().replace(/\/?$/, "/") + "?epgift=" + x.dataset.cl); }; }); }
        catch (e) { pane.querySelector("[data-list]").innerHTML = e.status === 403 ? needAdmin() : esc(e.message); wireSi(); }
        return;
      }
      pane.innerHTML = '<p class="eps-mut">Loading…</p>'; await load();
      if (err) { pane.innerHTML = err.status === 403 ? needAdmin() : '<p class="eps-mut">' + esc(err.message) + "</p>"; wireSi(); if (t === "metrics") pane.insertAdjacentHTML("afterbegin", kpis(null)); return; }
      if (t === "metrics") {
        pane.innerHTML = kpis(data) + '<h3>Plan breakdown</h3><div class="eps-row">' + Object.keys(data.breakdown).map(function (k) { return '<span class="eps-btn" style="cursor:default">' + esc(k) + ": " + data.breakdown[k] + "</span>"; }).join("") + '</div><h3>This device</h3><p class="eps-mut">Saved workspace items here: ' + localCount() + ". Unlock override: " + (unlocked ? "on" : "off") + ". Payment context: " + ctx() + ".</p>";
        return;
      }
      pane.innerHTML = '<div class="eps-row" style="margin-bottom:10px"><input class="eps-in-t" type="search" placeholder="Search name, email, plan…" data-q style="flex:1;min-width:200px"><span class="eps-mut" data-n></span></div><div class="eps-scroll"><table class="eps-tbl"><thead><tr>' + [["name", "User Name"], ["email", "Email Address"], ["provider", "Auth Provider"], ["joined", "Sign-On Timestamp"], ["seen", "Last Active"], ["plan", "Active Plan Tier"], ["sub_cents", "Subscription Paid"], ["don_cents", "Donations Paid"], ["gifts_redeemed", "Saved Progress / Gifts"], ["", "Actions"]].map(function (h) { return '<th data-k="' + h[0] + '">' + h[1] + "</th>"; }).join("") + "</tr></thead><tbody data-body></tbody></table></div><p class=\"eps-mut\" style=\"margin-top:8px\">Workspace progress is saved on each visitor's own device; the last column counts gifts each account has claimed.</p>";
      var q = pane.querySelector("[data-q]");
      function rows() {
        var v = q.value.trim().toLowerCase();
        var L = data.users.filter(function (u) { return !v || (u.name + " " + u.email + " " + u.plan + " " + u.provider).toLowerCase().indexOf(v) >= 0; }).sort(function (a, b2) { var x = a[sortK], y = b2[sortK]; return (x > y ? 1 : x < y ? -1 : 0) * sortD; });
        pane.querySelector("[data-n]").textContent = L.length + " of " + data.users.length + " users";
        pane.querySelector("[data-body]").innerHTML = L.map(function (u) { return "<tr><td>" + esc(u.name || "—") + "</td><td>" + esc(u.email) + "</td><td>" + esc(u.provider) + "</td><td>" + esc(u.joined ? new Date(u.joined).toLocaleString() : "—") + "</td><td>" + esc(u.seen ? new Date(u.seen).toLocaleString() : "—") + "</td><td>" + esc(u.plan) + "</td><td>" + money(u.sub_cents) + "</td><td>" + money(u.don_cents) + "</td><td>" + u.gifts_redeemed + '</td><td>' + (u.role === "admin" ? '<span class="eps-mut">admin</span>' : '<button type="button" class="eps-btn" data-reset="' + esc(u.email) + '" style="color:#B91C1C">Erase / Reset Account</button>') + "</td></tr>"; }).join("") || '<tr><td colspan="10" class="eps-mut">No registered users yet.</td></tr>';
        pane.querySelectorAll("[data-reset]").forEach(function (x) { x.onclick = function () { var em = x.dataset.reset; confirmBox("Erase / reset " + em + "?", "This permanently removes this account's membership, payment and donation records and its sign-up on this site, so the email can register again from scratch. Stripe's own receipts are not touched. This cannot be undone.", "Erase / Reset Account", async function () { try { var r = await api("dev_reset", { email: em }); toast("Reset " + em + " · account " + r.account.split(" ")[0]); data = null; err = null; await load(); show("users"); } catch (e) { toast(e.message); } }); }; });
      }
      q.oninput = rows;
      pane.querySelectorAll("th[data-k]").forEach(function (th) { if (!th.dataset.k) return; th.onclick = function () { if (sortK === th.dataset.k) sortD = -sortD; else { sortK = th.dataset.k; sortD = 1; } rows(); }; });
      rows();
    }
    b.querySelectorAll("[data-tab]").forEach(function (x) { x.onclick = function () { show(x.dataset.tab); }; });
    var map = { users: "users", "gift-generator": "gifts", "gift-links": "gifts", gifts: "gifts", payments: "payments", "checkout-context": "payments" };
    show(map[section] || "metrics");
  }
  function kpis(d) {
    var t = d ? d.totals : null;
    var k = [["Total Registered Users", t ? t.users : "—"], ["Active Paid Plans", t ? t.paid + (t.gifts ? " + " + t.gifts + " gift" : "") : "—"], ["Total Subscription Revenue", t ? money(t.sub_cents) : "—"], ["Total Donations Collected", t ? money(t.don_cents) : "—"], ["Active Sessions (5 min)", t ? t.active : "—"]];
    return '<div class="eps-grid" style="margin-bottom:12px">' + k.map(function (x) { return '<div class="eps-card eps-kpi"><b>' + esc(x[1]) + "</b><span>" + esc(x[0]) + "</span></div>"; }).join("") + "</div>";
  }
  function localCount() { var n = 0; try { Object.keys(localStorage).forEach(function (k) { if (!/^(base44|ep_|eps_)/.test(k)) n++; }); } catch (e) {} return n; }

  /* ---------------------------------------------------------------- top bar */
  var roles = {}, bypass = false;
  var RX = { download: /^(⬇\s*)?(download|install( app)?)$/i, login: /^(log ?in|sign ?in|sign ?up|login \/ (sign up|account)|sign in \/ (sign )?up|account|my account)$/i, settings: /^(⚙\s*)?settings$|^⚙$/i, developer: /^(developer|dev|developer console|dev tools)$/i, share: /^share$/i, gift: /^(🎁\s*)?(gift|gift cards?|gift a membership|send a gift)$|^🎁$/i, manual: /^(help|manual|user'?s? manual|guide|how it works)$/i };
  function label(el) { var t = (el.textContent || "").replace(/\s+/g, " ").trim(); return (t.length > 1 ? t : el.getAttribute("aria-label") || el.title || t).replace(/\s+/g, " ").trim(); }
  function setText(el, text) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, last = null;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) last = n;
    if (last) last.nodeValue = text; else el.appendChild(document.createTextNode(text));
  }
  function headerEl() {
    var h = [].slice.call(document.querySelectorAll("header,[role=banner],nav,.topbar,.top-bar,.app-header,.hdr,#header,.header")).filter(function (e) { var r = e.getBoundingClientRect(); return e.offsetParent !== null && r.top < 140 && r.height < 260 && !e.closest(".eps,.eps-ov,footer"); });
    return h[0] || null;
  }
  function scanRoles() {
    var h = headerEl(); roles = {};
    var scope = h ? [].slice.call(h.querySelectorAll("button,a,[role=button]")) : [];
    scope.concat([].slice.call(document.querySelectorAll("button,a,[role=button]")).filter(function (e) { var r = e.getBoundingClientRect(); return r.top < 120 && r.bottom > 0; })).forEach(function (el) {
      if (el.closest(".eps,.eps-ov,.eppay-ov") || el.offsetParent === null) return;
      var t = label(el);
      Object.keys(RX).forEach(function (k) { if (!roles[k] && RX[k].test(t)) roles[k] = el; });
      // a login button that also shows the plan ("Login · Free Starter") is still the login button
      if (!roles.login && t.length < 40 && /^(log ?in|sign ?in|account|my account)\b/i.test(t) && /acct|account|login|signin|sign-in|auth|user/i.test((el.id || "") + " " + (el.className || "") + " " + (el.getAttribute("data-act") || ""))) roles.login = el;
      if (t.length <= 1) { // icon-only button with no name: read its id, classes and data attributes
        var meta = [].slice.call(el.attributes).map(function (a) { return a.name + "=" + a.value; }).join(" ").toLowerCase() + " " + (el.querySelector("[class],[data-icon],use") ? [].slice.call(el.querySelectorAll("[class],[data-icon],use")).map(function (x) { return (x.getAttribute("class") || "") + " " + (x.getAttribute("data-icon") || "") + " " + (x.getAttribute("href") || ""); }).join(" ").toLowerCase() : "");
        [["gift", /gift/], ["share", /share/], ["settings", /setting|gear|cog/], ["download", /download|install/]].forEach(function (x) { if (!roles[x[0]] && x[1].test(meta)) roles[x[0]] = el; });
      }
    });
    return h;
  }
  function afterHeader(node) {
    var h = headerEl(); if (!h) return false;
    var top = h, e = h;
    while (e.parentElement && e.parentElement !== document.body) { e = e.parentElement; if (e.tagName === "HEADER" || /sticky|fixed/.test(getComputedStyle(e).position)) top = e; }
    if (/fixed/.test(getComputedStyle(top).position)) return false;
    var ref = top.nextSibling; while (ref && ref.nodeType === 1 && ref.classList.contains("eps-strip") && !node.classList.contains("eps-strip")) ref = ref.nextSibling;
    top.parentNode.insertBefore(node, ref); return true;
  }
  function passThrough(el) { if (!el) return; bypass = true; try { el.click(); } finally { setTimeout(function () { bypass = false; }, 0); } }
  function mkBtn(role, text, icon, pri) { var b = document.createElement("button"); b.type = "button"; b.title = text; b.setAttribute("aria-label", text); b.className = "eps-btn" + (pri ? " pri" : ""); b.setAttribute("data-eps", role); b.innerHTML = (icon || "") + "<span>" + esc(text) + "</span>"; return b; }
  async function topbar() {
    css();
    var h = scanRoles();
    var anchor = roles.login || roles.download || roles.settings || roles.developer;
    var group = anchor ? anchor.parentNode : null;
    if ((!group || !h || !h.contains(group)) && h) {
      // no account/download control yet: use the header's own button row (the right-most one with the most buttons)
      var best = null, bs = -1;
      [].slice.call(h.querySelectorAll("div,nav,ul,span,section")).forEach(function (g) {
        if (g.closest(".eps")) return;
        var n = [].slice.call(g.children).filter(function (c) { return /^(BUTTON|A|SELECT)$/.test(c.tagName) || c.querySelector && c.children.length === 1 && /^(BUTTON|A)$/.test(c.firstElementChild.tagName); }).length;
        var r = g.getBoundingClientRect();
        var hot = [].slice.call(g.querySelectorAll("button,a")).some(function (b) { return /upgrade|pricing|plans|log ?in|sign ?in|export|partner/i.test(b.textContent || ""); });
        var tabs = g.querySelector("[role=tab]") || /tab|step|nav-?links/i.test(g.className || "");
        var sc = (hot ? 1000 : 0) - (tabs ? 600 : 0) - r.top * 2 + r.right / 100 + n;
        if (n >= 2 && r.width > 0 && sc > bs) { best = g; bs = sc; }
      });
      if (best) group = best;
    }
    if (!group || !h || !h.contains(group)) {
      var bar = document.createElement("div"); bar.className = "eps eps-topbar"; bar.innerHTML = '<div class="eps-in"><b>' + esc(NAME) + '</b><div class="eps-bar" data-g></div></div>';
      if (!afterHeader(bar)) document.body.prepend(bar);
      group = bar.querySelector("[data-g]");
      ["share", "gift"].forEach(function (r) { if (roles[r]) delete roles[r]; });
    }
    // EP-MORE: Download and Login stay in view; Share, Gift, Settings, Help, Partner Program, About and Developer live in one labeled "More" menu.
    var want = [["download", "Download", ICON.dl], ["login", "Login / Sign Up", ICON.user]];
    ["share", "gift", "settings", "developer"].forEach(function (r) { if (roles[r]) roles[r].setAttribute("data-eps-role", r); });
    var nodes = {};
    want.forEach(function (w) {
      var ex = roles[w[0]] && group.contains(roles[w[0]]) ? roles[w[0]] : null;
      if (ex) { nodes[w[0]] = ex; ex.setAttribute("data-eps-role", w[0]); return; }
      if (roles[w[0]]) { roles[w[0]].setAttribute("data-eps-role", w[0]); return; } // elsewhere in the header: reuse it, add nothing
      var b = mkBtn(w[0], w[1], w[2], w[0] === "login"); nodes[w[0]] = b; group.appendChild(b); group.classList.add("eps-bar-host");
    });
    if (!group.querySelector(".eps-more")) { nodes.more = moreMenu(); group.appendChild(nodes.more); group.classList.add("eps-bar-host"); }
    // left-to-right: … Download · Login/Account · More
    ["download", "login", "more"].forEach(function (k) { if (nodes[k] && nodes[k].parentNode === group) group.appendChild(nodes[k]); });
    fit(group);
    var u = await who();
    var lb = nodes.login || roles.login;
    if (lb) { lb.setAttribute("data-eps-role", "login"); if (label(lb).length > 1) { setText(lb, u ? "Account" : "Login / Sign Up"); if (lb.hasAttribute("aria-label")) lb.setAttribute("aria-label", u ? "Account" : "Login / Sign Up"); lb.title = u ? "Account" : "Login / Sign Up"; } }
  }

  function moreMenu() {
    var items = [["share", "Share", "Send this app to anyone", ICON.share], ["gift", "Gift a membership", "A paid plan for a friend, in a gift card", ICON.gift], ["settings", "Settings", "Auto-save, display size, reset", ICON.gear], ["manual", "Help & User's Manual", "Step-by-step guide · press ?", ICON.book], ["partner", "Partner Program", "Earn 25% (VIPs 30%) recommending us", ICON.user], ["about", "About us & contact", "Who makes this, follow, contact", ICON.share], ["developer", "Developer", "Owner tools, users, payments", ICON.code]];
    var w = document.createElement("div"); w.className = "eps-more"; w.setAttribute("data-eps-more", "1");
    w.innerHTML = '<button type="button" class="eps-btn" aria-haspopup="true" aria-expanded="false" data-more-btn><span>More</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="eps-more-p" role="menu">' + items.map(function (it) {
      var inner = it[3] + '<span><b>' + it[1] + '</b><small>' + it[2] + "</small></span>";
      return (it[0] === "developer" ? "<hr>" : "") + (it[0] === "partner" ? '<a role="menuitem" class="eps-mi" href="' + PORTAL + '">' + inner + "</a>" : '<button type="button" role="menuitem" class="eps-mi" data-eps="' + it[0] + '">' + inner + "</button>");
    }).join("") + "</div>";
    var btn = w.querySelector("[data-more-btn]"), pnl = w.querySelector(".eps-more-p");
    function close() { w.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      if (w.classList.contains("open")) return close();
      w.classList.add("open"); btn.setAttribute("aria-expanded", "true");
      var r = btn.getBoundingClientRect(), pw = Math.min(290, innerWidth - 16);
      pnl.style.width = pw + "px"; pnl.style.left = Math.max(8, Math.min(r.right - pw, innerWidth - pw - 8)) + "px"; pnl.style.top = (r.bottom + 6) + "px";
      pnl.style.maxHeight = Math.max(200, innerHeight - r.bottom - 16) + "px";
      var f = pnl.querySelector(".eps-mi"); if (f) f.focus();
    });
    pnl.addEventListener("click", function () { setTimeout(close, 0); });
    document.addEventListener("click", function (e) { if (!w.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    window.addEventListener("scroll", close, { passive: true }); window.addEventListener("resize", close);
    return w;
  }
  function overflowing(group) {
    if (document.documentElement.scrollWidth > innerWidth + 1) return true;
    if (/auto|scroll/.test(getComputedStyle(group).overflowX)) return false; // phone: the row scrolls sideways by design
    return [].slice.call(group.querySelectorAll(":scope>[data-eps],:scope>.eps-more>.eps-btn")).some(function (b) { var r = b.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; });
  }
  function fit(group) {
    if (!group.classList.contains("eps-bar-host")) return;
    if (!overflowing(group)) return;
    group.classList.add("eps-icons");                    // 1) our added buttons become icons (Login keeps its words)
    if (!overflowing(group)) return;
    var mine = [].slice.call(group.querySelectorAll(":scope>[data-eps],:scope>.eps-more"));   // 2) give them their own row under the header
    var strip = document.createElement("div"); strip.className = "eps eps-strip"; strip.setAttribute("role", "toolbar"); strip.setAttribute("aria-label", "Account and app controls");
    mine.forEach(function (b) { strip.appendChild(b); });
    group.classList.remove("eps-bar-host", "eps-icons");
    if (!afterHeader(strip)) document.body.prepend(strip);
  }
  window.addEventListener("resize", function () { var g = document.querySelector(".eps-bar-host"); if (g) fit(g); });

  /* ---------------------------------------------------------------- gift buttons in pricing + footer */
  function giftButtons() {
    var hs = [].slice.call(document.querySelectorAll("h1,h2,h3,h4")).filter(function (h) { return /pricing|plans|upgrade|membership/i.test(h.textContent) && h.offsetParent !== null && !h.closest(".eps,.eps-ov,.eppay-ov"); });
    hs.slice(0, 2).forEach(function (h) { var p = h.parentNode; if (p && !p.querySelector("[data-eps=gift]")) { var b = mkBtn("gift", "Gift a Membership", ICON.gift); b.style.margin = "8px 0"; h.insertAdjacentElement("afterend", b); } });
    var f = document.querySelector("footer");
    if (f && !f.querySelector("[data-eps=gift]")) { var d = document.createElement("div"); d.className = "eps"; d.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px"; d.innerHTML = '<button type="button" class="eps-btn" data-eps="gift">' + ICON.gift + 'Gift a Membership</button><a class="eps-btn" href="mailto:' + CONTACT + '">' + CONTACT + "</a>"; f.appendChild(d); }
  }

  /* ---------------------------------------------------------------- clicks */
  function act(role) {
    [].forEach.call(document.querySelectorAll(".eps-more.open"), function (m) { m.classList.remove("open"); });
    if (role === "share") return shareSheet();
    if (role === "gift") return studio({ mode: "buyer" });
    if (role === "settings") return settings();
    if (role === "developer") return devConsole();
    if (role === "manual") return manual();
    if (role === "about") { var a = document.querySelector(".eps-about,[data-eps-about]"); if (a) { document.querySelectorAll(".eps-ov").forEach(function (o) { o.remove(); }); a.scrollIntoView({ behavior: "smooth" }); } return; }
    if (role === "login") return tok() ? accountPortal() : authModal();
    if (role === "download") { if (window.EPINST && EPINST.open) return EPINST.open(); return toast("Use your browser menu › Install app"); }
  }
  document.addEventListener("click", function (e) {
    if (bypass) return;
    var el = e.target && e.target.closest && e.target.closest("[data-eps],[data-eps-role]");
    if (!el) return;
    var role = el.getAttribute("data-eps") || el.getAttribute("data-eps-role");
    if (el.hasAttribute("data-eps-role") && !el.hasAttribute("data-eps")) {
      if (role === "download") return; // the install window already handles the page's own Download button
      if (role === "login" && !ON) return;
    }
    e.preventDefault(); e.stopImmediatePropagation(); act(role);
  }, true);
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); });
  document.addEventListener("keydown", function (e) { if (e.key === "?" && !/input|textarea|select/i.test((e.target.tagName || "")) && !e.target.isContentEditable && !document.querySelector(".eps-ov")) { e.preventDefault(); manual(); } });

  /* ---------------------------------------------------------------- active sessions */
  function ping() { if (!ON || document.hidden) return; var s = sessionStorage.getItem("eps_sid"); if (!s) { s = (Date.now().toString(36) + Math.random().toString(36).slice(2, 12)).replace(/[^a-z0-9]/g, ""); sessionStorage.setItem("eps_sid", s); } api("ping", { sid: s }).catch(function () {}); }

  /* ---------------------------------------------------------------- boot */
  window.EPSUITE = { ctx: ctx, storePay: storePay, studio: studio, giftSummary: giftSummary, giftPayload: giftPayload, giftReady: giftReady, openGift: openGift, share: shareSheet, settings: settings, manual: manual, developer: devConsole, account: accountPortal, welcome: welcome };
  function partnerRoute() {
    var RX = /^(?:join (?:the )?(?:\w+ )?partner program|partner program|partners?|partner portal|my partner dashboard|open (?:my )?partner (?:portal|dashboard)|become an? (?:partner|affiliate)|affiliate(?: program| portal)?|earn \d{2}%.*|sign-?up, vip (?:&|and) contract|apply for vip.*|vip application)$/i;
    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest && e.target.closest("a,button,[role=button]");
      if (!el || el.closest(".eps,.eps-ov,.epaff-join") || el.getAttribute("href") && el.getAttribute("href").indexOf("ep-partner.html") >= 0) return;
      var t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length > 48 || !RX.test(t)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      location.href = PORTAL + (/vip/i.test(t) ? "#vip" : "");
    }, true);
  }
  function boot() {
    try { partnerRoute(); } catch (e) {}
    css();
    if (store("eps_density") === "compact") document.documentElement.classList.add("eps-compact");
    topbar().catch(function () {});
    setTimeout(function () { about(); giftButtons(); }, 600);
    banner();
    setTimeout(function () { welcome(); }, 1300);
    var dv = Q0.get("dev"); if (dv) setTimeout(function () { devConsole(dv); }, 400);
    ping(); setInterval(ping, 60000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 250); }); else setTimeout(boot, 250);
})();
