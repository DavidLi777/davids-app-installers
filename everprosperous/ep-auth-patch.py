#!/usr/bin/env python3
"""EverProsperous: payments only for signed-in accounts (same rule as David's Application Store sites).
Run from an EverProsperous app's root. Safe to run twice."""
import os, re, sys

MARK = "EP-ACCOUNT-GATE"
def must(s, old, new, label, count=1):
    n = s.count(old)
    if n != count:
        sys.exit(f"pattern '{label}' found {n} times (expected {count})")
    return s.replace(old, new)

# ---------------- server ----------------
p = "src/lib/ep-stripe.server.js"
s = open(p).read()
if MARK not in s:
    s = must(s, 'const svcOf = (context) => context.getBase44().asServiceRole;\n',
      'const svcOf = (context) => context.getBase44().asServiceRole;\n'
      f'// {MARK}: every payment needs a signed-in account, the same rule as the owner\'s other sites.\n'
      '// The page sends the visitor\'s Base44 token; purchases are tied to the account, never to a browser.\n'
      'async function whoIs(context) { try { const u = await context.getBase44().auth.me(); return u && u.id ? u : null; } catch (e) { return null; } }\n'
      'const accountKey = (u) => ("u" + String(u.id)).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);\n'
      'const signInFirst = () => json({ error: "Please sign in to your account to continue.", signIn: true }, 401);\n', "svcOf")
    # checkout
    s = must(s, '''    const playerKey = String(body.playerKey || "");
    if (!validKey(playerKey)) return json({ error: "Missing visitor identity" }, 400);
    let cents = 0;''', '''    const user = await whoIs(context);
    if (!user) return signInFirst();
    const playerKey = accountKey(user);
    let cents = 0;''', "checkout key")
    s = must(s, '''      client_reference_id: playerKey,
      "metadata[productKey]": key,''', '''      client_reference_id: playerKey,
      ...(user.email ? { customer_email: String(user.email) } : {}),
      "metadata[user_id]": String(user.id),
      "metadata[user_email]": String(user.email || ""),
      "metadata[productKey]": key,''', "checkout params")
    # entitlements
    s = must(s, '''    const body = await request.json().catch(() => ({}));
    const playerKey = String(body.playerKey || "");
    if (!validKey(playerKey)) return json({ error: "Missing visitor identity" }, 400);
    const svc = svcOf(context);
    let rows''', '''    const user = await whoIs(context);
    if (!user) return json({ ok: true, live: !!sk(), signedIn: false, ...entitlementsOf([]) });
    const playerKey = accountKey(user);
    const svc = svcOf(context);
    let rows''', "entitlements")
    # gift redeem
    s = must(s, '''    if (body.action !== "redeem") return json({ error: "Unknown action" }, 400);
    const playerKey = String(body.playerKey || "");
    if (!validKey(playerKey)) return json({ error: "Missing visitor identity" }, 400);''', '''    if (body.action !== "redeem") return json({ error: "Unknown action" }, 400);
    const user = await whoIs(context);
    if (!user) return signInFirst();
    const playerKey = accountKey(user);''', "gift")
    # portal
    s = must(s, '''    const body = await request.json().catch(() => ({}));
    const playerKey = String(body.playerKey || "");
    if (!validKey(playerKey)) return json({ error: "Missing visitor identity" }, 400);
    const m = ''', '''    const user = await whoIs(context);
    if (!user) return signInFirst();
    const playerKey = accountKey(user);
    const m = ''', "portal")
    s = s.replace('"No paid membership on this device yet."', '"No paid membership on this account yet."')
    s += '''
// Who is signed in (for the page). Never returns anything but the caller's own name and email.
export async function handleMe(request, context) {
  const user = await whoIs(context);
  if (!user) return json({ signedIn: false });
  return json({ signedIn: true, id: String(user.id), email: user.email || "", name: user.full_name || "", isAdmin: user.role === "admin" });
}
'''
    open(p, "w").write(s)

open("src/routes/api/ep-me.js", "w").write('''import { createFileRoute } from "@tanstack/react-router";
import { handleMe } from "@/lib/ep-stripe.server";

// EverProsperous: tells the page which account is signed in (see src/lib/ep-stripe.server.js).
export const Route = createFileRoute("/api/ep-me")({
  server: {
    handlers: {
      GET: ({ request, context }) => handleMe(request, context),
      POST: ({ request, context }) => handleMe(request, context),
    },
  },
});
''')

# ---------------- account pages ----------------
PAGES = [("login", "LoginPage", "Sign in"), ("register", "RegisterPage", "Create account"),
         ("forgot-password", "ForgotPasswordPage", "Forgot password"), ("reset-password", "ResetPasswordPage", "Reset password"),
         ("mfa", "MfaPage", "Two-step verification")]
name = re.search(r'"name":\s*"([^"]+)"', s).group(1)
for path, comp, title in PAGES:
    f = f"src/routes/{path}.jsx"
    if not os.path.exists(f):
        open(f, "w").write(f'''import {{ createFileRoute }} from "@tanstack/react-router";
import {{ {comp} }} from "@/components/auth/{comp}";

export const Route = createFileRoute("/{path}")({{ ssr: false, head: () => ({{ meta: [{{ title: "{title} — {name}" }}, {{ name: "robots", content: "noindex" }}] }}), component: {comp} }});
''')

# ---------------- page ----------------
p = "public/index.html"
h = open(p).read()
if MARK not in h:
    h = must(h, "function pkey(){", f"/* {MARK}: payments need a signed-in account */ "
      "function epTok(){try{return localStorage.getItem('base44_access_token')||''}catch(e){return ''}} "
      "function epHeaders(){var h={'Content-Type':'application/json'},t=epTok();if(t)h.Authorization='Bearer '+t;return h} "
      "function epLogin(mode){location.href='/'+(mode==='up'?'register':'login')+'?returnTo='+encodeURIComponent(location.pathname+location.search+location.hash)} "
      "function pkey(){", "pkey")
    h = must(h, "headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{}),credentials:'same-origin'});var j=await r.json().catch(function(){return {}});",
      "headers:epHeaders(),body:JSON.stringify(body||{}),credentials:'same-origin'});var j=await r.json().catch(function(){return {}});if(r.status===401&&j.signIn){toast(j.error);setTimeout(function(){epLogin()},700);throw new Error(j.error)}", "epPost")
    h = must(h, "HOOKS.stripeCheckout=async function(det){",
      "HOOKS.stripeCheckout=async function(det){ if(!epTok()){try{sessionStorage.setItem('ux_ep_resume',JSON.stringify(det))}catch(e){} toast('Please sign in to your account to continue to payment.');setTimeout(function(){epLogin()},700);return false;}", "checkout")
    h = must(h, "HOOKS.billingPortal=async function(){", "HOOKS.billingPortal=async function(){if(!epTok()){epLogin();return}", "portal")
    h = must(h, "function openAuth(mode){", "function openAuth(mode){if(EPL){epLogin(mode==='up'?'up':'in');return}", "openAuth")
    h = must(h, "function signOut(){", "function signOut(){try{localStorage.removeItem('base44_access_token');localStorage.removeItem('token')}catch(e){}G.set('srv',null);", "signOut")
    h = must(h, "async function epRefresh(){", "async function epAccount(){if(!EPL)return;var cur=me(),mine=cur&&String(cur.id).indexOf('b44_')===0,t=epTok();"
      "var out=function(){if(mine){G.set('session',null);G.set('srv',null);syncPro();render()}};if(!t){out();return}"
      "try{var r=await fetch('/api/ep-me',{headers:epHeaders(),credentials:'same-origin'});var j=await r.json().catch(function(){return {}});"
      "if(!j.signedIn){try{localStorage.removeItem('base44_access_token')}catch(e){}out();return}"
      "var id='b44_'+j.id,all=users(),u=all.find(function(x){return x.id===id});"
      "if(!u)u={id:id,name:j.name||String(j.email||'').split('@')[0],email:j.email||'',provider:'Account',created:Date.now(),plan:'free',paid:0,donated:0};"
      "if(G.get('session',null)!==id){G.set('srv',null);signIn(u)}epRefresh();"
      "var p=null;try{p=JSON.parse(sessionStorage.getItem('ux_ep_resume')||'null');sessionStorage.removeItem('ux_ep_resume')}catch(e){}"
      "if(p&&HOOKS.stripeCheckout){toast('Signed in — continuing to secure checkout…');setTimeout(function(){HOOKS.stripeCheckout(p)},700)}"
      "}catch(e){}} async function epRefresh(){", "epAccount")
    h = must(h, "setTimeout(epReturn,150);setTimeout(epRefresh,900);", "setTimeout(epReturn,150);setTimeout(epAccount,350);setTimeout(epRefresh,900);", "boot")
    h = h.replace("An account is optional — every free feature works without one. Signing in keeps your plan, receipts and saved work together.",
                  "Every free feature works without an account. To pay for a plan, send a gift card or donate, sign in to your account first.")
    open(p, "w").write(h)
print("patched", name)
