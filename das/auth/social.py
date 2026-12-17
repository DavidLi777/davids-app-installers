#!/usr/bin/env python3
# Adds Microsoft, Apple and Facebook sign-in next to Google on the kit auth pages.
# Rewrites GoogleButton in src/components/auth/parts.jsx (used by LoginPage and RegisterPage).
import re, sys
p = "src/components/auth/parts.jsx"
s = open(p).read()
if "SOCIAL_PROVIDERS" in s:
    print("SOCIAL already"); sys.exit(0)
start = s.find("export function GoogleButton(")
if start < 0:
    print("SOCIAL FAIL no GoogleButton"); sys.exit(1)
# end of the function: first "\n}\n" after start
end = s.find("\n}\n", start) + 3
new = r'''const SOCIAL_PROVIDERS = [
  { id: "google", label: "Google" },
  { id: "microsoft", label: "Microsoft" },
  { id: "apple", label: "Apple" },
  { id: "facebook", label: "Facebook" },
];

function SocialIcon({ id }) {
  if (id === "google") return <GoogleIcon className="h-5 w-5" />;
  if (id === "microsoft") return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="#F25022" d="M2 2h9.5v9.5H2z" /><path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z" /><path fill="#00A4EF" d="M2 12.5h9.5V22H2z" /><path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z" /></svg>
  );
  if (id === "apple") return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.37 12.76c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.37-3.69zM14.1 6.01c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.76-.96 2.8 1.02.08 2.05-.52 2.68-1.28z" /></svg>
  );
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" /></svg>
  );
}

// Google, Microsoft, Apple and Facebook sign-in (each one creates the account on first use).
export function GoogleButton({ returnTo, onError }) {
  return (
    <div className="mb-6 grid gap-2">
      {SOCIAL_PROVIDERS.map((p) => (
        <Button
          key={p.id}
          type="button"
          variant="outline"
          className="h-12 w-full text-sm font-medium"
          onClick={() => signInWithProvider(p.id, returnTo).catch((err) => onError(err.message || `Unable to sign in with ${p.label}`))}
        >
          <span className="mr-2 inline-flex"><SocialIcon id={p.id} /></span>
          Continue with {p.label}
        </Button>
      ))}
    </div>
  );
}
'''
s = s[:start] + new + s[end:]
open(p, "w").write(s)
print("SOCIAL OK")
