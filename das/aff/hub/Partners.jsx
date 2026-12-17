import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BadgeCheck, BookOpen, Check, ClipboardCopy, Crown, FileSignature, Handshake, LayoutDashboard, Link2, LogIn, Megaphone, Receipt, Shield, Wallet } from "lucide-react";
import SiteLayout, { PageHeader } from "@/components/site/SiteLayout.jsx";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { usePageMeta } from "@/lib/store/meta";
import { APPS, CALENDAR, CONTRACT, FAQ, GOLIVE, MODULES, OBJECTIONS, RULES, SCRIPTS, linkFor, money, storeLink } from "@/lib/partners/content";

// David's Application Store Partner Program — join, sign, track earnings, learn and promote.
// All partner data lives on the store's backend function "dasAff"; this page never stores money or tax data itself.

async function hub(action, body = {}) {
  try {
    const r = await base44.functions.invoke("dasAff", { action, ...body });
    return r.data;
  } catch (e) {
    const msg = e?.response?.data?.error || e?.message || "Something went wrong.";
    throw new Error(msg);
  }
}

const TABS = [
  ["program", "Program", Handshake],
  ["join", "Join", FileSignature],
  ["dash", "Dashboard", LayoutDashboard],
  ["tax", "Tax & payouts", Receipt],
  ["vip", "VIP", Crown],
  ["train", "Tutorials", BookOpen],
  ["kit", "Promo kit", Megaphone],
  ["agreement", "Agreement", Shield],
  ["faq", "FAQ", BadgeCheck],
];

const box = "border border-foreground/10 bg-card p-5";
const btn = "inline-flex min-h-[44px] items-center justify-center gap-2 bg-primary px-6 font-mono text-xs uppercase tracking-widest text-primary-foreground hover:opacity-90 disabled:opacity-50";
const btn2 = "inline-flex min-h-[40px] items-center justify-center gap-2 border border-foreground/20 px-4 font-mono text-[11px] uppercase tracking-widest hover:border-primary";
const inp = "h-11 w-full border-2 border-foreground/15 bg-background px-3 text-sm outline-none focus:border-primary";
const lbl = "block text-sm font-medium text-foreground";
const H2 = ({ children }) => <h2 className="font-serif text-3xl text-foreground">{children}</h2>;
const dt = (s) => (s ? new Date(s).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "—");

function Copy({ text, label = "Copy" }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" className={btn2} onClick={() => { navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); }); }}>
      {ok ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}{ok ? "Copied" : label}
    </button>
  );
}
function Msg({ err, ok }) {
  if (err) return <p role="alert" className="mt-3 border-l-4 border-red-500 bg-red-500/5 p-3 text-sm text-red-700 dark:text-red-300">{err}</p>;
  if (ok) return <p role="status" className="mt-3 border-l-4 border-emerald-500 bg-emerald-500/5 p-3 text-sm text-emerald-700 dark:text-emerald-300">{ok}</p>;
  return null;
}
function SignInFirst({ what }) {
  const { navigateToLogin } = useAuth();
  return (
    <div className={`${box} text-center`}>
      <LogIn className="mx-auto h-7 w-7 text-primary" />
      <p className="mt-3 text-muted-foreground">Sign in to your David's Application Store account to {what}.</p>
      <button type="button" className={`${btn} mt-5`} onClick={navigateToLogin}>Sign in or create an account</button>
    </div>
  );
}
const planPrice = (p) => (p.monthly ? `${money(p.monthly)}/month or ${money(p.annual)}/year` : `${money(p.annual)}/year`);
const fromPrice = (a) => { const m = a.plans.map((p) => p.monthly || Math.round(p.annual / 12)).filter(Boolean); return money(Math.min(...m)) + "/month"; };

export default function PartnersPage() {
  usePageMeta({ title: "Partner Program", description: "Earn 25% (VIP 30%) for 12 months on every membership you refer to David's Application Store's participating apps.", path: "/partners" });
  const { user, isAuthenticated } = useAuth();
  const [sp, setSp] = useSearchParams();
  const [tab, setTab] = useState(() => (typeof window !== "undefined" && window.location.hash.slice(1)) || "program");
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadErr, setLoadErr] = useState("");
  const invite = sp.get("invite") || "";
  const isAdmin = user?.role === "admin";

  const load = async () => {
    if (!isAuthenticated) return;
    setLoading(true); setLoadErr("");
    try { setMe(await hub("me")); } catch (e) { setLoadErr(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (typeof window !== "undefined") window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${tab}`); }, [tab]);

  const partner = me?.partner || null;
  const tabs = isAdmin ? [...TABS, ["admin", "Admin", Wallet]] : TABS;

  return (
    <SiteLayout editRoot="partners">
      <PageHeader eyebrow="Partner Program" title="Recommend apps you like. Earn 25% for a year." intro={`Share any of our ${APPS.length} participating apps with your audience and earn ${RULES.rateStd}% of every membership payment for the first 12 months — ${RULES.rateVip}% for VIP Top Influencers, whose audience also gets ${RULES.vipDiscount}% off.`} crumbs={[{ label: "Partner Program" }]}>
        <div className="mt-6 flex flex-wrap gap-3">
          {partner ? <button type="button" className={btn} onClick={() => setTab("dash")}>Open my dashboard</button> : <button type="button" className={btn} onClick={() => setTab("join")}>Join the program</button>}
          <button type="button" className={btn2} onClick={() => setTab("train")}>Read the tutorials</button>
        </div>
      </PageHeader>

      <nav aria-label="Partner sections" className="sticky top-0 z-10 border-b border-foreground/10 bg-background/95 px-5 backdrop-blur md:px-10">
        <ul className="flex gap-1 overflow-x-auto py-2">
          {tabs.map(([id, label, Icon]) => (
            <li key={id}>
              <button type="button" onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined}
                className={`flex min-h-[40px] items-center gap-2 whitespace-nowrap px-3 font-mono text-[11px] uppercase tracking-widest ${tab === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                <Icon className="h-4 w-4" />{label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-5 py-12 md:px-10">
        {loadErr && <Msg err={loadErr} />}
        {tab === "program" && <Program />}
        {tab === "join" && (isAuthenticated ? <Join partner={partner} loading={loading} invite={invite} onDone={(p) => { setSp({}); load(); setTab("tax"); }} /> : <SignInFirst what="sign the Partner Agreement" />)}
        {tab === "dash" && (isAuthenticated ? <Dashboard me={me} loading={loading} reload={load} goJoin={() => setTab("join")} /> : <SignInFirst what="see your dashboard" />)}
        {tab === "tax" && (isAuthenticated ? <Tax partner={partner} reload={load} goJoin={() => setTab("join")} /> : <SignInFirst what="send your tax and payout details" />)}
        {tab === "vip" && (isAuthenticated ? <Vip partner={partner} reload={load} goJoin={() => setTab("join")} /> : <SignInFirst what="apply for VIP" />)}
        {tab === "train" && <Training />}
        {tab === "kit" && <Kit partner={partner} />}
        {tab === "agreement" && <Agreement partner={partner} />}
        {tab === "faq" && <Faq />}
        {tab === "admin" && isAdmin && <Admin />}
      </div>
    </SiteLayout>
  );
}

// ---------------- Program overview ----------------
function Program() {
  const facts = [
    [`${RULES.rateStd}%`, "Standard commission on what each referred customer pays"],
    [`${RULES.rateVip}% + ${RULES.vipDiscount}% off`, "VIP Top Influencers — their audience saves 10% automatically"],
    ["12 months", "Earn on every payment for the first year of each membership"],
    ["16 sites, 1 code", "Cross-site: one code and one account link cover every participating app"],
    [`$${RULES.minPayout} minimum`, "Monthly payouts by PayPal, Wise or bank after a 30-day refund hold"],
    [`${RULES.vipAuto} subscribers`, "Reach 20 active paying subscribers and VIP is automatic"],
  ];
  return (
    <div className="space-y-14">
      <section>
        <H2>How it works</H2>
        <ol className="mt-6 grid gap-4 md:grid-cols-4">
          {[["Sign", "Sign in, read the agreement and sign it online. You get your referral code right away."], ["Share", "Copy your link for any participating app and share it with an honest disclosure."], ["Earn", "When someone you referred buys a membership or gift, you earn your rate on what they pay, for 12 months."], ["Get paid", "After the 30-day hold, cleared balances of $50+ are paid monthly."]].map(([t, d], i) => (
            <li key={t} className={box}><span className="font-mono text-xs text-primary">0{i + 1}</span><h3 className="mt-2 font-medium text-foreground">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{d}</p></li>
          ))}
        </ol>
      </section>
      <section>
        <H2>The numbers</H2>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map(([k, v]) => <div key={k} className={box}><dd className="font-serif text-3xl text-foreground">{k}</dd><dt className="mt-1 text-sm text-muted-foreground">{v}</dt></div>)}
        </dl>
        <div className={`${box} mt-6 text-sm text-muted-foreground`}>
          <p className="font-medium text-foreground">Exactly what earns commission</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Monthly memberships: up to 12 monthly payments per referred customer.</li>
            <li>Annual memberships: once, on the annual payment.</li>
            <li>Gift memberships: once.</li>
            <li>Never: donations, UltimaVPN, sites not listed below, app-store purchases, sales tax, refunded payments or your own purchases.</li>
          </ul>
          <p className="mt-3">Example: someone joins UltimaCanvas Pro at $4.99 a month through your link and stays a year. You earn 25% of 12 × $4.99 = <strong className="text-foreground">$14.97</strong> (sales tax is never counted). If they take the annual plan at $49.99, you earn <strong className="text-foreground">$12.50</strong> once.</p>
        </div>
      </section>
      <section>
        <H2>Participating apps</H2>
        <p className="mt-2 text-sm text-muted-foreground">Every one is free to start in a browser. Prices are each site’s current web prices; the site’s Pricing page is always final.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {APPS.map((a) => (
            <article key={a.slug} className={`${box} flex flex-col`}>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{a.tag}</span>
              <h3 className="mt-1 font-serif text-xl text-foreground"><a href={a.url} target="_blank" rel="noreferrer" className="hover:text-primary">{a.name}</a></h3>
              <p className="mt-2 text-sm text-muted-foreground">{a.value}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {a.plans.map((p) => <li key={p.name}><span className="font-medium text-foreground">{p.name}</span> <span className="text-muted-foreground">— {planPrice(p)}</span></li>)}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground"><strong className="text-foreground">Best for:</strong> {a.buyer}.</p>
              {a.care && <p className="mt-2 border-l-2 border-amber-500 pl-2 text-xs text-amber-800 dark:text-amber-300">{a.care}</p>}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

// ---------------- Join / sign ----------------
function Join({ partner, loading, invite, onDone }) {
  const { user } = useAuth();
  const [inv, setInv] = useState(null);
  const [f, setF] = useState({ legal_name: "", entity_name: "", signature: "", country_type: "US", country: "", payout_email: user?.email || "", payout_method: "paypal", preferred_code: "", agree: false, adult: false, read: false });
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { if (invite) hub("invite_info", { invite }).then(setInv).catch(() => {}); }, [invite]);
  if (loading && !partner) return <p className="text-muted-foreground">Loading…</p>;
  if (partner && partner.status !== "invited") {
    return (
      <div className={box}>
        <p className="font-medium text-foreground">You signed the Partner Agreement on {dt(partner.signed_at)}.</p>
        <p className="mt-1 text-sm text-muted-foreground">Agreement {partner.contract_id} · version {partner.contract_version} · signed as “{partner.signature}”. Your referral code is <strong className="text-foreground">{partner.code}</strong>.</p>
      </div>
    );
  }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { const r = await hub("sign", { ...f, invite: invite || undefined }); onDone(r.partner); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <H2>Sign the Partner Agreement</H2>
        {inv?.valid && <p className="mt-3 border-l-4 border-primary bg-primary/5 p-3 text-sm">Welcome{inv.name ? `, ${inv.name}` : ""}! You were invited as a VIP partner with code <strong>{inv.code}</strong> at {Math.round(inv.rate * 100)}%{inv.promo_code ? ` and audience code ${inv.promo_code} (${inv.promo_pct}% off)` : ""}.</p>}
        <div className="mt-6 max-h-[420px] overflow-y-auto border border-foreground/10 bg-background p-5 text-sm leading-relaxed text-muted-foreground" tabIndex={0} aria-label="Partner Agreement text">
          <AgreementText />
        </div>
        <label className="mt-4 flex items-start gap-3 text-sm"><input type="checkbox" checked={f.read} onChange={set("read")} className="mt-1 h-4 w-4" />I have read the whole agreement above.</label>
      </div>
      <div className="space-y-4">
        <div><label className={lbl} htmlFor="ln">Full legal name</label><input id="ln" className={inp} value={f.legal_name} onChange={set("legal_name")} autoComplete="name" required /></div>
        <div><label className={lbl} htmlFor="en">Business name (optional)</label><input id="en" className={inp} value={f.entity_name} onChange={set("entity_name")} /></div>
        <fieldset><legend className={lbl}>Where do you pay taxes?</legend>
          <div className="mt-2 flex gap-4 text-sm"><label className="flex items-center gap-2"><input type="radio" name="ct" checked={f.country_type === "US"} onChange={() => setF({ ...f, country_type: "US" })} />United States</label><label className="flex items-center gap-2"><input type="radio" name="ct" checked={f.country_type === "INTL"} onChange={() => setF({ ...f, country_type: "INTL" })} />Another country</label></div>
        </fieldset>
        {f.country_type === "INTL" && <div><label className={lbl} htmlFor="co">Country of tax residence</label><input id="co" className={inp} value={f.country} onChange={set("country")} /></div>}
        <div><label className={lbl} htmlFor="pe">Payout email (PayPal or Wise)</label><input id="pe" type="email" className={inp} value={f.payout_email} onChange={set("payout_email")} required /></div>
        <div><label className={lbl} htmlFor="pm">Payout method</label><select id="pm" className={inp} value={f.payout_method} onChange={set("payout_method")}><option value="paypal">PayPal</option><option value="wise">Wise</option><option value="bank">Bank transfer</option></select></div>
        {!inv?.valid && <div><label className={lbl} htmlFor="pc">Preferred referral code (optional)</label><input id="pc" className={inp} value={f.preferred_code} onChange={set("preferred_code")} placeholder="for example sarahmakes" /><p className="mt-1 text-xs text-muted-foreground">3–32 lowercase letters, numbers, dashes or underscores.</p></div>}
        <div><label className={lbl} htmlFor="sg">Electronic signature — type your full legal name again</label><input id="sg" className={`${inp} font-serif italic`} value={f.signature} onChange={set("signature")} required /></div>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={f.adult} onChange={set("adult")} className="mt-1 h-4 w-4" />I am 18 years old or older.</label>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={f.agree} onChange={set("agree")} className="mt-1 h-4 w-4" />I agree to the Partner Agreement (version {RULES.contractVersion}), including the disclosure, no-health-claims and no-brand-bidding rules, and that my typed name is my signature.</label>
        <button type="submit" className={`${btn} w-full`} disabled={busy || !f.read || !f.agree || !f.adult}>{busy ? "Signing…" : "Sign and get my code"}</button>
        <Msg err={err} />
        <p className="text-xs text-muted-foreground">Signed as {user?.email}. We save the date, the agreement version and your device details with your signature.</p>
      </div>
    </form>
  );
}

// ---------------- Dashboard ----------------
function Dashboard({ me, loading, reload, goJoin }) {
  if (loading && !me) return <p className="text-muted-foreground">Loading your dashboard…</p>;
  const p = me?.partner;
  if (!p) return <div className={box}><p className="text-muted-foreground">You haven’t joined yet.</p><button type="button" className={`${btn} mt-4`} onClick={goJoin}>Join the program</button></div>;
  const b = me.balances || {};
  const tiles = [["Pending (30-day hold)", money(b.pending)], ["Cleared — ready to pay", money(b.payable)], ["Paid so far", money(b.paid)], ["Lifetime earned", money(b.lifetime)]];
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <H2>Hello, {p.legal_name.split(" ")[0]}</H2>
          <p className="mt-1 text-sm text-muted-foreground">Code <strong className="text-foreground">{p.code}</strong> · {p.tier === "vip" ? `VIP Top Influencer · ${Math.round(p.commission_rate * 100)}%` : `Standard · ${Math.round(p.commission_rate * 100)}%`} · {p.active_referrals || 0} active paying subscribers · status {p.status}</p>
        </div>
        <button type="button" className={btn2} onClick={reload}>Refresh</button>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tiles.map(([k, v]) => <div key={k} className={box}><dd className="font-serif text-3xl text-foreground">{v}</dd><dt className="mt-1 text-xs text-muted-foreground">{k}</dt></div>)}</dl>
      {!me.gate?.ok && <div className="border-l-4 border-amber-500 bg-amber-500/5 p-4 text-sm"><p className="font-medium text-foreground">Before your next payout</p><ul className="mt-1 list-disc pl-5 text-muted-foreground">{(me.gate?.reasons || []).map((r) => <li key={r}>{r}</li>)}</ul></div>}
      <section>
        <h3 className="font-serif text-2xl text-foreground">Your links</h3>
        <div className="mt-4 flex flex-wrap items-center gap-3 border border-foreground/10 p-4">
          <code className="break-all text-sm">{storeLink(p.code)}</code><Copy text={storeLink(p.code)} label="Copy store link" />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">More links for each app are in the Promo kit. Links count for {RULES.linkDays} days on the visitor’s browser, and for 12 months once they sign in.</p>
      </section>
      <section>
        <h3 className="font-serif text-2xl text-foreground">By app</h3>
        {(me.by_app || []).length === 0 ? <p className="mt-2 text-sm text-muted-foreground">No referred payments yet. Last checked {me.last_sync ? new Date(me.last_sync).toLocaleString() : "—"}.</p> : (
          <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-foreground/10 text-left text-muted-foreground"><th className="py-2 pr-4">App</th><th className="pr-4">Active</th><th className="pr-4">Plans</th><th className="pr-4">Gifts</th><th>Earned</th></tr></thead>
            <tbody>{me.by_app.map((r) => <tr key={r.app_name} className="border-b border-foreground/5"><td className="py-2 pr-4 text-foreground">{r.app_name}</td><td className="pr-4">{r.active}</td><td className="pr-4">{r.plans.map((x) => `${x.name} ×${x.n}`).join(", ") || "—"}</td><td className="pr-4">{r.gifts}</td><td>{money(r.commission_cents)}</td></tr>)}</tbody></table></div>
        )}
      </section>
      <section>
        <h3 className="font-serif text-2xl text-foreground">Commissions</h3>
        {(me.commissions || []).length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nothing yet.</p> : (
          <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-foreground/10 text-left text-muted-foreground"><th className="py-2 pr-4">Date</th><th className="pr-4">App</th><th className="pr-4">Plan</th><th className="pr-4">Net</th><th className="pr-4">You earn</th><th>Status</th></tr></thead>
            <tbody>{me.commissions.slice(0, 300).map((c) => <tr key={c.id + c.paid_at} className="border-b border-foreground/5"><td className="py-2 pr-4">{dt(c.paid_at)}</td><td className="pr-4">{c.app_name}</td><td className="pr-4">{c.kind === "gift" ? "Gift" : `${c.plan_tier || ""} ${c.billing_cycle || ""}`}</td><td className="pr-4">{money(c.net_cents)}</td><td className="pr-4">{money(c.commission_cents)}{c.clawback_cents ? ` (−${money(c.clawback_cents)})` : ""}</td><td>{c.status === "pending" ? `pending until ${dt(c.hold_until)}` : c.status === "blocked_self" ? "own purchase (no commission)" : c.status}</td></tr>)}</tbody></table></div>
        )}
      </section>
      <section>
        <h3 className="font-serif text-2xl text-foreground">Payouts</h3>
        {(me.payouts || []).length === 0 ? <p className="mt-2 text-sm text-muted-foreground">No payouts yet.</p> : (
          <ul className="mt-3 space-y-2 text-sm">{me.payouts.map((x) => <li key={x.payout_id} className="border-b border-foreground/5 pb-2">{dt(x.paid_at)} · {money(x.amount_cents)} · {x.method}{x.reference ? ` · ref ${x.reference}` : ""}</li>)}</ul>
        )}
      </section>
    </div>
  );
}

// ---------------- Tax & payout settings ----------------
function Tax({ partner, reload, goJoin }) {
  const [f, setF] = useState({ form: "", tax_legal_name: "", classification: "", country: "", tin_last4: "", certify: false });
  const [po, setPo] = useState({ payout_email: partner?.payout_email || "", payout_method: partner?.payout_method || "paypal" });
  const [msg, setMsg] = useState({}); const [busy, setBusy] = useState(false);
  useEffect(() => { if (partner) setPo({ payout_email: partner.payout_email, payout_method: partner.payout_method }); }, [partner]);
  if (!partner) return <div className={box}><p className="text-muted-foreground">Sign the Partner Agreement first.</p><button type="button" className={`${btn} mt-4`} onClick={goJoin}>Join</button></div>;
  const send = async (e) => { e.preventDefault(); setBusy(true); setMsg({}); try { await hub("tax", f); setMsg({ ok: "Thanks — we’ll check your form and mark it verified." }); reload(); } catch (x) { setMsg({ err: x.message }); } finally { setBusy(false); } };
  const savePo = async (e) => { e.preventDefault(); setMsg({}); try { await hub("payout_settings", po); setMsg({ ok2: "Payout details saved." }); reload(); } catch (x) { setMsg({ err2: x.message }); } };
  const statusText = { missing: "Not received", submitted: "Received — being checked", w9_verified: "W-9 verified", w8_verified: "W-8 verified" }[partner.tax_status] || partner.tax_status;
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <form onSubmit={send} className="space-y-4">
        <H2>Tax form</H2>
        <p className="text-sm text-muted-foreground">Status: <strong className="text-foreground">{statusText}</strong>{partner.tax_form_type ? ` (${partner.tax_form_type}, ID ${partner.tin_last4})` : ""}.</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Fill in and sign the IRS form that applies to you: <a className="text-primary underline" href="https://www.irs.gov/forms-pubs/about-form-w-9" target="_blank" rel="noreferrer">W-9</a> (U.S. persons), <a className="text-primary underline" href="https://www.irs.gov/forms-pubs/about-form-w-8-ben" target="_blank" rel="noreferrer">W-8BEN</a> (individuals outside the U.S.) or <a className="text-primary underline" href="https://www.irs.gov/forms-pubs/about-form-w-8-ben-e" target="_blank" rel="noreferrer">W-8BEN-E</a> (businesses outside the U.S.).</li>
          <li>Email the signed PDF to <a className="text-primary underline" href={`mailto:${RULES.contact}?subject=Partner tax form — ${partner.code}`}>{RULES.contact}</a> with your code {partner.code} in the subject.</li>
          <li>Enter the details below. Only the last 4 characters of your tax ID are stored here — never type the full number.</li>
        </ol>
        <div><label className={lbl} htmlFor="tf">Form</label><select id="tf" className={inp} value={f.form} onChange={(e) => setF({ ...f, form: e.target.value })} required><option value="">Choose…</option><option>W-9</option><option>W-8BEN</option><option>W-8BEN-E</option></select></div>
        <div><label className={lbl} htmlFor="tn">Name exactly as on the form</label><input id="tn" className={inp} value={f.tax_legal_name} onChange={(e) => setF({ ...f, tax_legal_name: e.target.value })} required /></div>
        <div><label className={lbl} htmlFor="tc">Tax classification (for example Individual / sole proprietor, LLC)</label><input id="tc" className={inp} value={f.classification} onChange={(e) => setF({ ...f, classification: e.target.value })} /></div>
        {f.form && f.form !== "W-9" && <div><label className={lbl} htmlFor="tco">Country</label><input id="tco" className={inp} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></div>}
        <div><label className={lbl} htmlFor="t4">Last 4 characters of your SSN, EIN or foreign tax ID</label><input id="t4" className={inp} maxLength={4} value={f.tin_last4} onChange={(e) => setF({ ...f, tin_last4: e.target.value })} required inputMode="text" autoComplete="off" /></div>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={f.certify} onChange={(e) => setF({ ...f, certify: e.target.checked })} className="mt-1 h-4 w-4" />The details match the signed form I emailed.</label>
        <button type="submit" className={btn} disabled={busy}>Send tax details</button>
        <Msg err={msg.err} ok={msg.ok} />
      </form>
      <form onSubmit={savePo} className="space-y-4">
        <H2>Payout details</H2>
        <p className="text-sm text-muted-foreground">Payouts go out in the first week of each month once you have ${RULES.minPayout}+ cleared, a signed agreement and a verified tax form. For bank transfer we’ll email you for the details — never type bank numbers here.</p>
        <div><label className={lbl} htmlFor="ppe">Payout email</label><input id="ppe" type="email" className={inp} value={po.payout_email} onChange={(e) => setPo({ ...po, payout_email: e.target.value })} required /></div>
        <div><label className={lbl} htmlFor="ppm">Method</label><select id="ppm" className={inp} value={po.payout_method} onChange={(e) => setPo({ ...po, payout_method: e.target.value })}><option value="paypal">PayPal</option><option value="wise">Wise</option><option value="bank">Bank transfer</option></select></div>
        <button type="submit" className={btn2}>Save payout details</button>
        <Msg err={msg.err2} ok={msg.ok2} />
      </form>
    </div>
  );
}

// ---------------- VIP ----------------
function Vip({ partner, reload, goJoin }) {
  const [token, setToken] = useState(partner?.vip?.token || "");
  const [f, setF] = useState({ platform: "", profile_url: "", method: "bio_token", proof_url: "", domain_email: "", s1: "", s2: "", s3: "", audience: "", commitment: "" });
  const [msg, setMsg] = useState({}); const [busy, setBusy] = useState(false);
  if (!partner) return <div className={box}><p className="text-muted-foreground">Sign the Partner Agreement first.</p><button type="button" className={`${btn} mt-4`} onClick={goJoin}>Join</button></div>;
  const v = partner.vip || {};
  if (partner.tier === "vip") return (
    <div className={box}>
      <H2>You’re a VIP Top Influencer</H2>
      <p className="mt-2 text-muted-foreground">You earn {Math.round(partner.commission_rate * 100)}% on referred payments made since your upgrade{v.decided_at ? ` (${dt(v.decided_at)})` : ""}.</p>
      {v.promo_code ? <p className="mt-3">Your audience code is <strong>{v.promo_code}</strong> ({v.promo_pct}% off). It is applied automatically through your links, and people can also type it at checkout.</p> : <p className="mt-3 text-sm text-muted-foreground">Your audience discount code hasn’t been set up yet — we’ll add it shortly.</p>}
    </div>
  );
  const getToken = async () => { try { const r = await hub("vip_token"); setToken(r.token); } catch (x) { setMsg({ err: x.message }); } };
  const send = async (e) => { e.preventDefault(); setBusy(true); setMsg({}); try { await hub("vip_apply", { ...f, samples: [f.s1, f.s2, f.s3] }); setMsg({ ok: "Application sent. We usually reply within a few business days." }); reload(); } catch (x) { setMsg({ err: x.message }); } finally { setBusy(false); } };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 text-sm text-muted-foreground">
        <H2>Become a VIP Top Influencer</H2>
        <p>VIP partners earn <strong className="text-foreground">{RULES.rateVip}%</strong> and get one audience code worth <strong className="text-foreground">{RULES.vipDiscount}% off</strong>, applied automatically through their links.</p>
        <div className={box}><p className="font-medium text-foreground">Track A — apply with your channel</p><ul className="mt-2 list-disc space-y-1 pl-5"><li>A public channel, blog, newsletter or community you run, with real recent engagement.</li><li>Prove it’s yours: put your token in your bio or a pinned post, DM it from the account, or email from your own domain.</li><li>Three links to recent public posts or videos, and what you’ll publish in the next 30 days.</li><li>Bought followers, borrowed accounts or screenshots are not accepted.</li></ul></div>
        <div className={box}><p className="font-medium text-foreground">Track B — automatic</p><p className="mt-1">Reach {RULES.vipAuto} active paying subscribers across the participating sites and your account moves to VIP on the next sync. You have {partner.active_referrals || 0} now.</p></div>
        {v.status === "submitted" && <p className="border-l-4 border-primary bg-primary/5 p-3">Your application from {dt(v.applied_at)} is being reviewed.</p>}
        {v.status === "declined" && <p className="border-l-4 border-amber-500 bg-amber-500/5 p-3">Not approved yet: {v.note}. You can apply again when things change.</p>}
      </div>
      <form onSubmit={send} className="space-y-3">
        <div className={box}>
          <p className="text-sm">1. Your verification token</p>
          {token ? <div className="mt-2 flex items-center gap-3"><code className="text-lg">{token}</code><Copy text={token} /></div> : <button type="button" className={`${btn2} mt-2`} onClick={getToken}>Get my token</button>}
        </div>
        <div><label className={lbl} htmlFor="vp">Main platform</label><select id="vp" className={inp} value={f.platform} onChange={set("platform")} required><option value="">Choose…</option>{["YouTube", "TikTok", "Instagram", "Facebook", "X", "LinkedIn", "Pinterest", "Twitch", "Blog / website", "Newsletter", "Podcast", "Community / forum", "Other"].map((x) => <option key={x}>{x}</option>)}</select></div>
        <div><label className={lbl} htmlFor="vu">Profile or channel link</label><input id="vu" className={inp} value={f.profile_url} onChange={set("profile_url")} placeholder="https://" required /></div>
        <div><label className={lbl} htmlFor="vm">How you’ll prove it’s yours</label><select id="vm" className={inp} value={f.method} onChange={set("method")}><option value="bio_token">Token in my bio or a pinned post</option><option value="account_dm">DM the token from the account</option><option value="domain_email">Email from my own domain</option></select></div>
        {f.method === "domain_email" ? <div><label className={lbl} htmlFor="vd">Your domain email</label><input id="vd" type="email" className={inp} value={f.domain_email} onChange={set("domain_email")} /></div> : <div><label className={lbl} htmlFor="vpr">Link where the token is shown (or the account you DM’d from)</label><input id="vpr" className={inp} value={f.proof_url} onChange={set("proof_url")} placeholder="https://" /></div>}
        {["s1", "s2", "s3"].map((k, i) => <div key={k}><label className={lbl} htmlFor={k}>Recent post or video {i + 1}</label><input id={k} className={inp} value={f[k]} onChange={set(k)} placeholder="https://" /></div>)}
        <div><label className={lbl} htmlFor="va">Audience (who they are, rough size)</label><input id="va" className={inp} value={f.audience} onChange={set("audience")} /></div>
        <div><label className={lbl} htmlFor="vc">What you’ll publish in the next 30 days</label><textarea id="vc" className={`${inp} h-24 py-2`} value={f.commitment} onChange={set("commitment")} /></div>
        <button type="submit" className={`${btn} w-full`} disabled={busy}>Send VIP application</button>
        <Msg err={msg.err} ok={msg.ok} />
      </form>
    </div>
  );
}

// ---------------- Tutorials ----------------
function Training() {
  return (
    <div className="space-y-12">
      {MODULES.map((m) => (
        <section key={m.id}>
          <H2>{m.title}</H2>
          <p className="mt-1 text-sm text-muted-foreground">{m.summary}</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">{m.lessons.map((l) => <div key={l.h} className={box}><h3 className="font-medium text-foreground">{l.h}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l.body}</p></div>)}</div>
        </section>
      ))}
      <section>
        <H2>Go-live checklist</H2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">{GOLIVE.map((g) => <li key={g}>{g}</li>)}</ol>
      </section>
      <section>
        <H2>A simple 4-week plan</H2>
        <dl className="mt-4 grid gap-4 md:grid-cols-4">{CALENDAR.map(([w, d]) => <div key={w} className={box}><dt className="font-mono text-xs text-primary">{w}</dt><dd className="mt-1 text-sm text-muted-foreground">{d}</dd></div>)}</dl>
      </section>
    </div>
  );
}

// ---------------- Promo kit ----------------
function fill(t, { app, code, pct, you }) {
  const p = app.plans[0];
  return t.replaceAll("{app}", app.name).replaceAll("{link}", linkFor(app, code)).replaceAll("{storelink}", storeLink(code)).replaceAll("{job}", app.tag.toLowerCase())
    .replaceAll("{demo}", app.demo).replaceAll("{value}", app.value).replaceAll("{tag}", app.tag).replaceAll("{price}", p.monthly ? `${money(p.monthly)}/month` : `${money(p.annual)}/year`)
    .replaceAll("{pct}", String(pct || RULES.vipDiscount)).replaceAll("{code}", code).replaceAll("{you}", you || "Your name").replaceAll("{name}", "there");
}
function Kit({ partner }) {
  const [slug, setSlug] = useState(APPS[0].slug);
  const app = APPS.find((a) => a.slug === slug) || APPS[0];
  const code = partner?.code || "yourcode";
  const vip = partner?.tier === "vip";
  const scripts = useMemo(() => SCRIPTS.filter((s) => s.id !== "vip" || vip), [vip]);
  const ctx = { app, code, pct: partner?.vip?.promo_pct, you: partner?.legal_name?.split(" ")[0] };
  return (
    <div className="space-y-12">
      {!partner && <p className="border-l-4 border-primary bg-primary/5 p-3 text-sm">You’re seeing the kit with a sample code. Join the program to get links with your own code.</p>}
      <section>
        <H2>Your links</H2>
        <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><tbody>
          <tr className="border-b border-foreground/10"><td className="py-2 pr-4 font-medium text-foreground">Store (all apps)</td><td className="pr-4"><code className="break-all">{storeLink(code)}</code></td><td><Copy text={storeLink(code)} /></td></tr>
          {APPS.map((a) => <tr key={a.slug} className="border-b border-foreground/5"><td className="py-2 pr-4 text-foreground">{a.name}</td><td className="pr-4"><code className="break-all">{linkFor(a, code)}</code></td><td><Copy text={linkFor(a, code)} /></td></tr>)}
        </tbody></table></div>
      </section>
      <section>
        <H2>Ready-to-post messages</H2>
        <p className="mt-1 text-sm text-muted-foreground">Pick an app; every message fills in with your link. Keep the disclosure — it’s required (Agreement, Section 5).</p>
        <div className="mt-4 max-w-md"><label className={lbl} htmlFor="kapp">App</label><select id="kapp" className={inp} value={slug} onChange={(e) => setSlug(e.target.value)}>{APPS.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select></div>
        {app.care && <p className="mt-3 border-l-4 border-amber-500 bg-amber-500/5 p-3 text-sm">{app.care}</p>}
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {scripts.map((s) => { const text = (s.subject ? `Subject: ${fill(s.subject, ctx)}\n\n` : "") + fill(s.body, ctx); return (
            <div key={s.id} className={box}><div className="flex items-center justify-between gap-3"><h3 className="font-medium text-foreground">{s.label}</h3><Copy text={text} /></div><pre className="mt-3 whitespace-pre-wrap font-sans text-sm text-muted-foreground">{text}</pre></div>
          ); })}
        </div>
      </section>
      <section>
        <H2>Answers to common questions</H2>
        <dl className="mt-4 grid gap-4 md:grid-cols-2">{OBJECTIONS.map(([q, a]) => <div key={q} className={box}><dt className="font-medium text-foreground">{q}</dt><dd className="mt-1 text-sm text-muted-foreground">{a}</dd></div>)}</dl>
      </section>
      <section>
        <H2>Disclosure examples</H2>
        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          <li><strong className="text-foreground">Short:</strong> “#ad” or “Affiliate link” right before or beside the link.</li>
          <li><strong className="text-foreground">Clear:</strong> “I earn a commission if you buy through my link. It doesn’t cost you more.”</li>
          <li><strong className="text-foreground">Video:</strong> say it out loud near the start and put it on screen and in the first line of the description.</li>
        </ul>
      </section>
    </div>
  );
}

// ---------------- Agreement & FAQ ----------------
function AgreementText() {
  return (
    <div className="space-y-4">
      <p className="font-serif text-xl text-foreground">{CONTRACT.title}</p>
      <p className="font-mono text-[11px] uppercase tracking-widest">Version {CONTRACT.version}</p>
      <p>{CONTRACT.intro}</p>
      {CONTRACT.sections.map((s) => <div key={s.h}><p className="font-medium text-foreground">{s.h}</p>{s.p.map((x) => <p key={x.slice(0, 40)} className="mt-2">{x}</p>)}</div>)}
      <p>Participating Sites: {APPS.map((a) => a.name).join(", ")}.</p>
      <p>{CONTRACT.closing}</p>
    </div>
  );
}
function Agreement({ partner }) {
  return (
    <div className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
      {partner?.signed_at && <p className="mb-6 border-l-4 border-emerald-500 bg-emerald-500/5 p-3">You signed version {partner.contract_version} on {dt(partner.signed_at)} (agreement {partner.contract_id}).</p>}
      <AgreementText />
      <button type="button" className={`${btn2} mt-6`} onClick={() => window.print()}>Print or save as PDF</button>
    </div>
  );
}
function Faq() {
  return <dl className="grid max-w-4xl gap-4">{FAQ.map(([q, a]) => <div key={q} className={box}><dt className="font-medium text-foreground">{q}</dt><dd className="mt-1 text-sm text-muted-foreground">{a}</dd></div>)}<p className="text-sm text-muted-foreground">Other questions? <Link to="/contact" className="text-primary underline">Contact us</Link> or email {RULES.contact}.</p></dl>;
}

// ---------------- Admin (store admin only) ----------------
function Admin() {
  const [d, setD] = useState(null); const [msg, setMsg] = useState({}); const [busy, setBusy] = useState("");
  const [inv, setInv] = useState({ name: "", email: "", slug: "", promo_code: "", create_promo: true, note: "" });
  const load = async () => { try { setD(await hub("admin_overview")); } catch (x) { setMsg({ err: x.message }); } };
  useEffect(() => { load(); }, []);
  const act = async (key, action, body, okText) => {
    setBusy(key); setMsg({});
    try { const r = await hub(action, body); setMsg({ ok: okText ? okText(r) : "Done." }); await load(); return r; } catch (x) { setMsg({ err: x.message }); } finally { setBusy(""); }
  };
  if (!d) return <div><p className="text-muted-foreground">Loading admin…</p><Msg err={msg.err} /></div>;
  const k = d.kpis;
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-3">
        <H2>Partner admin</H2>
        <button type="button" className={btn2} disabled={!!busy} onClick={() => act("sync", "admin_sync", {}, (r) => `Synced: ${r.log.created} new, ${r.log.updated} updated, ${r.log.invoices} invoices, ${r.log.gifts} gifts${r.log.errors?.length ? ` · ${r.log.errors.length} errors: ${r.log.errors.slice(0, 2).join("; ")}` : ""}.`)}>{busy === "sync" ? "Syncing…" : "Sync from Stripe now"}</button>
        <button type="button" className={btn2} disabled={!!busy} onClick={() => act("chk", "admin_stripe_check", {}, (r) => `Stripe membership products found for: ${Object.entries(r.products).map(([s, t]) => `${s} (${t.join("/")})`).join(", ") || "none yet"}.`)}>Check Stripe link</button>
        <span className="text-xs text-muted-foreground">Last sync {d.last_sync?.at ? new Date(d.last_sync.at).toLocaleString() : "never"}</span>
      </div>
      <Msg err={msg.err} ok={msg.ok} />
      <dl className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">{[["Partners", k.partners], ["Active", k.active], ["VIP", k.vip], ["VIP to review", k.vip_review], ["Tax forms to check", k.tax_review], ["Ready to pay", money(k.payable_ready)]].map(([a, b]) => <div key={a} className={box}><dd className="font-serif text-2xl text-foreground">{b}</dd><dt className="text-xs text-muted-foreground">{a}</dt></div>)}</dl>
      <section className="space-y-4">
        {d.partners.length === 0 && <p className="text-sm text-muted-foreground">No partners yet.</p>}
        {d.partners.map((p) => <AdminPartner key={p.code} p={p} busy={busy} act={act} />)}
      </section>
      <section className={box}>
        <h3 className="font-serif text-2xl text-foreground">Invite a VIP creator</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <input className={inp} placeholder="Name" value={inv.name} onChange={(e) => setInv({ ...inv, name: e.target.value })} />
          <input className={inp} placeholder="Email" value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} />
          <input className={inp} placeholder="Referral code (e.g. sarahmakes)" value={inv.slug} onChange={(e) => setInv({ ...inv, slug: e.target.value })} />
          <input className={inp} placeholder="Audience promo code (e.g. SARAH10)" value={inv.promo_code} onChange={(e) => setInv({ ...inv, promo_code: e.target.value })} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inv.create_promo} onChange={(e) => setInv({ ...inv, create_promo: e.target.checked })} />Create it in Stripe (10% off, first payment)</label>
          <input className={inp} placeholder="Note" value={inv.note} onChange={(e) => setInv({ ...inv, note: e.target.value })} />
        </div>
        <button type="button" className={`${btn} mt-4`} disabled={!!busy} onClick={() => act("inv", "admin_precreate", { ...inv, rate: 0.3, create: { percent: 10, duration: "once" } }, (r) => `Invite link: ${r.invite_url}`)}>Create invite</button>
      </section>
      <section>
        <h3 className="font-serif text-2xl text-foreground">Recent commissions</h3>
        <div className="mt-3 overflow-x-auto"><table className="w-full text-xs"><thead><tr className="border-b text-left text-muted-foreground"><th className="py-1 pr-3">Paid</th><th className="pr-3">Partner</th><th className="pr-3">App</th><th className="pr-3">Kind</th><th className="pr-3">Net</th><th className="pr-3">Commission</th><th>Status</th></tr></thead>
          <tbody>{d.commissions.slice(0, 200).map((c) => <tr key={c.source_id} className="border-b border-foreground/5"><td className="py-1 pr-3">{dt(c.paid_at)}</td><td className="pr-3">{c.affiliate_code}</td><td className="pr-3">{c.app_name}</td><td className="pr-3">{c.source_type} {c.plan_tier} {c.billing_cycle}</td><td className="pr-3">{money(c.net_cents)}</td><td className="pr-3">{money(c.commission_cents)}</td><td>{c.status}</td></tr>)}</tbody></table></div>
      </section>
    </div>
  );
}
function AdminPartner({ p, busy, act }) {
  const [ref, setRef] = useState(""); const [note, setNote] = useState(""); const [promo, setPromo] = useState(p.vip?.promo_code || "");
  const b = p.balances;
  return (
    <details className={box}>
      <summary className="cursor-pointer">
        <span className="font-medium text-foreground">{p.legal_name}</span> <span className="text-sm text-muted-foreground">· {p.code} · {p.email} · {p.tier} {Math.round(p.commission_rate * 100)}% · {p.status} · tax {p.tax_status} · payable {money(b.payable)}{p.vip?.status === "submitted" ? " · VIP application waiting" : ""}{p.needs_1099 ? " · 1099-NEC due" : ""}</span>
      </summary>
      <div className="mt-4 grid gap-4 text-sm md:grid-cols-2">
        <div className="space-y-1 text-muted-foreground">
          <p>Signed {dt(p.signed_at)} · {p.contract_id} · v{p.contract_version} · IP {p.signed_ip || "—"}</p>
          <p>Country {p.country_type === "US" ? "United States" : p.country} · payout {p.payout_method} → {p.payout_email}</p>
          <p>Tax: {p.tax_form_type || "—"} {p.tax_legal_name} {p.tin_last4} ({p.tax_classification})</p>
          <p>Pending {money(b.pending)} · cleared {money(b.cleared)} · claw-back {money(b.clawback)} · paid {money(b.paid)} · YTD paid {money(b.ytd_paid)} · active subs {p.active_referrals}</p>
          {!p.gate.ok && <p className="text-amber-700 dark:text-amber-300">Payout locked: {p.gate.reasons.join(" · ")}</p>}
          {p.invite_url && <p>Invite: <code className="break-all">{p.invite_url}</code></p>}
          {p.vip?.status === "submitted" && <div className="mt-2 border-l-2 border-primary pl-3"><p>VIP: {p.vip.platform} <a className="text-primary underline" href={p.vip.profile_url} target="_blank" rel="noreferrer">profile</a> · proof ({p.vip.method}) {p.vip.proof_url} · token {p.vip.token}</p><p>Samples: {p.vip.samples.map((s, i) => <a key={s} className="mr-2 text-primary underline" href={s} target="_blank" rel="noreferrer">#{i + 1}</a>)}</p><p>Audience: {p.vip.audience} · Plan: {p.vip.commitment}</p></div>}
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {p.tax_status === "submitted" && <button type="button" className={btn2} disabled={!!busy} onClick={() => act("t" + p.code, "admin_update_partner", { code: p.code, tax_status: p.tax_form_type === "W-9" ? "w9_verified" : "w8_verified" })}>Mark tax form verified</button>}
            {p.status === "active" ? <button type="button" className={btn2} disabled={!!busy} onClick={() => act("s" + p.code, "admin_update_partner", { code: p.code, status: "suspended" })}>Suspend</button> : <button type="button" className={btn2} disabled={!!busy} onClick={() => act("s" + p.code, "admin_update_partner", { code: p.code, status: "active" })}>Set active</button>}
            {p.tier === "vip" ? <button type="button" className={btn2} disabled={!!busy} onClick={() => act("v" + p.code, "admin_update_partner", { code: p.code, tier: "standard" })}>Back to Standard</button> : null}
          </div>
          {p.vip?.status === "submitted" && (
            <div className="space-y-2">
              <input className={inp} placeholder="Audience promo code, e.g. SARAH10" value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} />
              <input className={inp} placeholder="Note (required to decline; the partner sees it)" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex gap-2">
                <button type="button" className={btn2} disabled={!!busy} onClick={() => act("a" + p.code, "admin_vip_decide", { code: p.code, decision: "approve", promo_code: promo, create_promo: !!promo, create: { percent: 10, duration: "once" }, note })}>Approve VIP (30% + 10% code)</button>
                <button type="button" className={btn2} disabled={!!busy} onClick={() => act("d" + p.code, "admin_vip_decide", { code: p.code, decision: "decline", note })}>Decline</button>
              </div>
            </div>
          )}
          {p.tier === "vip" && p.vip?.status !== "submitted" && !p.vip?.promo_code && (
            <div className="flex gap-2"><input className={inp} placeholder="Promo code, e.g. SARAH10" value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} /><button type="button" className={btn2} disabled={!!busy} onClick={() => act("p" + p.code, "admin_vip_promo", { code: p.code, promo_code: promo, create_promo: true, create: { percent: 10, duration: "once" } })}>Add 10% code</button></div>
          )}
          {p.gate.ok && (
            <div className="space-y-2 border-t border-foreground/10 pt-3">
              <p className="text-foreground">Pay {money(b.payable)} to {p.payout_email} by {p.payout_method}, then record it:</p>
              <input className={inp} placeholder="Payment reference (PayPal / Wise / bank transaction ID)" value={ref} onChange={(e) => setRef(e.target.value)} />
              <button type="button" className={btn} disabled={!!busy || !ref} onClick={() => act("m" + p.code, "admin_mark_paid", { code: p.code, method: p.payout_method, reference: ref }, () => "Payout recorded.")}>Record payout as sent</button>
            </div>
          )}
        </div>
      </div>
    </details>
  );
}
