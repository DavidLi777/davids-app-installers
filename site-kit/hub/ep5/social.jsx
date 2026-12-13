
// EP-SOCIAL: every sign-in method the site offers (Google, Microsoft, Apple, Facebook).
const EP_PROVIDERS = [
  { id: "google", label: "Continue with Google", icon: <GoogleIcon className="mr-2 h-5 w-5" /> },
  { id: "microsoft", label: "Continue with Microsoft", icon: (<svg viewBox="0 0 21 21" className="mr-2 h-5 w-5" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#F25022" /><rect x="11" y="1" width="9" height="9" fill="#7FBA00" /><rect x="1" y="11" width="9" height="9" fill="#00A4EF" /><rect x="11" y="11" width="9" height="9" fill="#FFB900" /></svg>) },
  { id: "apple", label: "Continue with Apple", icon: (<svg viewBox="0 0 24 24" className="mr-2 h-5 w-5" aria-hidden="true" fill="currentColor"><path d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.86-.76-1.47.02-2.83.86-3.59 2.17-1.53 2.65-.39 6.58 1.1 8.73.73 1.05 1.6 2.23 2.73 2.19 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.46-.03-.01-2.28-.88-2.3-3.48zM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.65-1.05 1.69-.92 2.68.97.08 1.96-.49 2.56-1.23z" /></svg>) },
  { id: "facebook", label: "Continue with Facebook", icon: (<svg viewBox="0 0 24 24" className="mr-2 h-5 w-5" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1877F2" /><path d="M13.4 19v-6h2l.3-2.4h-2.3V9.1c0-.7.2-1.2 1.2-1.2h1.2V5.8c-.2 0-.9-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.8h-2V13h2v6h2.4z" fill="#fff" /></svg>) },
];

export function SocialButtons({ returnTo, onError }) {
  return (
    <div className="mb-6 grid gap-3">
      {EP_PROVIDERS.map((p) => (
        <Button
          key={p.id}
          type="button"
          variant="outline"
          className="h-12 w-full text-sm font-medium"
          onClick={() => signInWithProvider(p.id, returnTo).catch((err) => onError(err.message || "Unable to sign in right now"))}
        >
          {p.icon}
          {p.label}
        </Button>
      ))}
    </div>
  );
}
