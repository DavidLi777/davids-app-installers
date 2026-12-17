#!/usr/bin/env python3
# 1) parts.jsx: no duplicate provider buttons; /login?provider=google starts that sign-in straight away.
# 2) public/kit/shell.js: provider buttons inside an app's own sign-in box use the real account service
#    (/login?provider=...), and providers the account service doesn't offer (GitHub, X, Yahoo) are hidden.
import os, re
out = []
p = "src/components/auth/parts.jsx"
if os.path.exists(p):
    s = open(p).read()
    m = re.search(r"export function ProviderButtons\(\{ returnTo, onError \}\) \{.*?\n\}\n", s, re.S)
    if m and "SOCIAL_PROVIDERS" in s and "<GoogleButton returnTo={returnTo} onError={onError} />;\n}" not in m.group(0):
        s = s[:m.start()] + "export function ProviderButtons({ returnTo, onError }) {\n  return <GoogleButton returnTo={returnTo} onError={onError} />;\n}\n" + s[m.end():]
        out.append("dedupe")
    if "SOCIAL_PROVIDERS" in s and "__provStarted" not in s:
        s = s.replace("export function GoogleButton({ returnTo, onError }) {\n",
            "export function GoogleButton({ returnTo, onError }) {\n"
            "  // /login?provider=google (from an app's own sign-in box) goes straight to that provider.\n"
            "  useEffect(() => {\n"
            "    try {\n"
            "      const pr = new URLSearchParams(window.location.search).get(\"provider\");\n"
            "      if (pr && SOCIAL_PROVIDERS.some((x) => x.id === pr) && !window.__provStarted) {\n"
            "        window.__provStarted = 1;\n"
            "        signInWithProvider(pr, returnTo).catch((err) => onError(err.message || \"Unable to sign in\"));\n"
            "      }\n"
            "    } catch { /* ignore */ }\n"
            "  }, []); // eslint-disable-line react-hooks/exhaustive-deps\n", 1)
        if not re.search(r"import \{[^}]*useEffect[^}]*\} from \"react\"", s):
            s = 'import { useEffect } from "react";\n' + s
        out.append("autostart")
    open(p, "w").write(s)
p = "public/kit/shell.js"
if os.path.exists(p):
    s = open(p).read()
    if "/*socialfix*/" not in s:
        s += r'''
/*socialfix*/(function () {
  var P = { google: "google", gmail: "google", microsoft: "microsoft", outlook: "microsoft", apple: "apple", facebook: "facebook" };
  var NO = /^(continue with |sign in with |sign up with |log in with )?(github|x|twitter|yahoo)$/i;
  function txt(b) { return (b.textContent || "").replace(/\s+/g, " ").trim(); }
  function authBox(b) {
    var c = b.closest && b.closest("dialog,[role=dialog],.modal,.sheet,.overlay,.ov,form,section,.card,.panel");
    return c && /sign in|sign up|create account|create an account|your account|log in/i.test(c.textContent || "") ? c : null;
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("button,a,[role=button]");
    if (!b || b.closest("#kit-root,[data-kit]")) return;
    var t = txt(b).toLowerCase().replace(/^(continue|sign in|sign up|log in) with /, "");
    if (!P[t] || !authBox(b)) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    location.href = "/login?provider=" + P[t] + "&returnTo=" + encodeURIComponent(location.pathname + location.search + location.hash);
  }, true);
  function hide() {
    var bs = document.querySelectorAll("button,a");
    for (var i = 0; i < bs.length; i++) { var b = bs[i]; if (b.style.display !== "none" && NO.test(txt(b)) && authBox(b) && /google/i.test(authBox(b).textContent || "")) b.style.display = "none"; }
  }
  var q = 0;
  function sched() { if (q) return; q = 1; setTimeout(function () { q = 0; hide(); }, 400); }
  try { new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { /* ignore */ }
})();
'''
        open(p, "w").write(s); out.append("shell")
print("FIX2", ",".join(out) or "none")
