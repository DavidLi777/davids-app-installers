# Installs the David's Application Store Partner Program on a participating kit site (run from the app root).
import re, sys, os
MARK = "das-aff v1"
CAP = "try{var r=new URLSearchParams(location.search).get('ref');r=(r||'').trim().toLowerCase();if(/^[a-z0-9][a-z0-9_-]{2,31}$/.test(r)){var h=location.hostname,d=/(^|\\.)davidsapplicationstore\\.com$/.test(h)?'; Domain=.davidsapplicationstore.com':'';document.cookie='das_ref='+r+'; Max-Age=5184000; Path=/; SameSite=Lax; Secure'+d}}catch(e){}"
LIB = '''// Partner Program (''' + MARK + ''') — talks to the hub at davidsapplicationstore.com/functions/dasAff.
// The hub decides which partner earns a sale; commissions are booked there from Stripe, never here.
import { secrets } from "base44:runtime";
import { SITE } from "@/site.config";

const HUB = "https://davidsapplicationstore.com/functions/dasAff";
export const DAS_SITE = (() => { try { return new URL(SITE.url).hostname.split(".")[0]; } catch { return ""; } })();
export const cleanRef = (r) => { const s = String(r || "").trim().toLowerCase(); return /^[a-z0-9][a-z0-9_-]{2,31}$/.test(s) ? s : ""; };
export function cookieFrom(header, name) {
  for (const part of String(header || "").split(";")) { const i = part.indexOf("="); if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim()); }
  return "";
}
// Never blocks a purchase: any problem reaching the hub just means "no partner".
export async function dasHub(action, body = {}, ms = 6000) {
  const s = secrets.get("DAS_HUB_SECRET");
  if (!s) return null;
  try {
    const r = await fetch(HUB, { method: "POST", headers: { "content-type": "application/json", "X-DAS-Hub-Secret": s }, body: JSON.stringify({ action, ...body }), signal: AbortSignal.timeout(ms) });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
'''
def patch(path, pairs):
    s = open(path).read(); o = s
    for old, new in pairs:
        if new in s: continue
        if old not in s: sys.exit(f"ANCHOR MISSING in {path}: {old[:70]!r}")
        s = s.replace(old, new, 1)
    if s != o: open(path, "w").write(s)

open("src/lib/das-aff.server.js", "w").write(LIB)

CF = "src/lib/commerce-fns.js"
CK_INS = '''    // Partner Program (''' + MARK + '''): credit the partner whose link was used most recently (any *.davidsapplicationstore.com site),
    // else a VIP code typed at checkout, else the partner saved on this account. Donations are never credited.
    if (data.kind !== "donation") {
      Object.assign(meta, { das_site: DAS_SITE, app_name: SITE_NAME });
      let refCode = "";
      try { refCode = cleanRef(getCookie("das_ref")); } catch { refCode = ""; }
      const aff = await dasHub("resolve_ref", { code: refCode, email: user?.email || "", user_id: user?.id || "", promo: data.promo?.trim() || "" });
      if (aff?.code) {
        Object.assign(meta, { das_aff: "1", affiliate_id: aff.code, plan_tier: meta.plan ? planName(meta.plan) : "", billing_cycle: meta.term === "1y" ? "annual" : meta.term === "monthly" ? "monthly" : meta.term || "", das_attribution: aff.via || "link" });
        if (aff.via === "promo") meta.das_promo_code = data.promo?.trim() || "";
        if (aff.promo_id && !body.discounts) { body.discounts = [{ promotion_code: aff.promo_id }]; delete body.allow_promotion_codes; meta.das_promo_code = aff.promo_code || ""; }
      }
      if (data.kind === "gift") body.payment_intent_data = { metadata: meta };
    }
    if (await taxOn()) body.automatic_tax = { enabled: "true" };
    const session = await stripe("/checkout/sessions", { method: "POST", body });'''
patch(CF, [
    ('import { SITE_URL } from "@/lib/commerce";', 'import { SITE_URL, SITE_NAME, planName } from "@/lib/commerce";\nimport { DAS_SITE, cleanRef, dasHub } from "@/lib/das-aff.server";'),
    ('import { setResponseStatus } from "@tanstack/react-start/server";', 'import { setResponseStatus, getCookie } from "@tanstack/react-start/server";'),
    ('    if (await taxOn()) body.automatic_tax = { enabled: "true" };\n    const session = await stripe("/checkout/sessions", { method: "POST", body });', CK_INS),
    ('    if (m.kind === "gift" && m.gift_code) gift = m.gift_code;\n', '    if (m.kind === "gift" && m.gift_code) gift = m.gift_code;\n    if (m.das_aff === "1") await dasHub("sync_ping", {}, 3000); // Partner Program: book the commission soon\n'),
])

KM = "src/routes/api/kit.me.js"
patch(KM, [
    ('import { PLANS, planName } from "@/lib/commerce";', 'import { PLANS, planName } from "@/lib/commerce";\nimport { cleanRef, cookieFrom, dasHub } from "@/lib/das-aff.server";'),
    ('GET: async ({ context }) => {', 'GET: async ({ context, request }) => {'),
    ('        if (!user?.id) return Response.json(NO, { headers });\n', '''        if (!user?.id) return Response.json(NO, { headers });
        // Partner Program (''' + MARK + '''): link this signed-in account to the partner whose link brought them (12 months, every participating site).
        try {
          const ck = request?.headers?.get("cookie") || "";
          const ref = cleanRef(cookieFrom(ck, "das_ref"));
          if (ref && cookieFrom(ck, "das_bound") !== ref) {
            await dasHub("bind", { code: ref, email: user.email || "", user_id: user.id }, 4000);
            headers["Set-Cookie"] = `das_bound=${ref}; Max-Age=5184000; Path=/; SameSite=Lax; Secure`;
          }
        } catch { /* never blocks sign-in */ }
'''),
])

RT = "src/routes/__root.jsx"
s = open(RT).read()
if "das_ref" not in s:
    i = s.index('<script dangerouslySetInnerHTML={{ __html: "try{var d=document.documentElement')
    s = s[:i] + '<script dangerouslySetInnerHTML={{ __html: ' + repr(CAP).replace("'", '"', 0) + ' }} />\n        ' + s[i:]
    open(RT, "w").write(s)

SH = "public/kit/shell.js"
s = open(SH).read()
if "/*dasref*/" not in s:
    open(SH, "w").write("/*dasref*/(function(){" + CAP + "})();\n" + s)
print("OK", MARK)
