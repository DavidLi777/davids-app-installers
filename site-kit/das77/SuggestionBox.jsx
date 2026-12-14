import { useState } from "react";
import { CheckCircle2, Lightbulb, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useCatalog } from "@/lib/store/catalog";

// "Share your opinion": suggestions go to the store's inbox and are emailed to the store.
export default function SuggestionBox({ app = null, id = "suggest" }) {
  const apps = useCatalog();
  const [form, setForm] = useState({ name: "", email: "", app: app?.id || "", message: "" });
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const message = form.message.trim();
    const email = form.email.trim();
    if (message.length < 3) return setError("Please write your suggestion first.");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please check your email address, or leave it empty.");
    setError("");
    setState("sending");
    const chosen = app || apps.find((a) => a.id === form.app) || null;
    try {
      await base44.entities.ContactSubmission.create({
        name: form.name.trim() || "Anonymous visitor",
        email: email || "not given",
        message: message.slice(0, 5000),
        topic: "Suggestion",
        app_id: chosen?.id || "",
        app_title: chosen?.title || "Any app / the store",
        status: "new",
      });
      setState("done");
      setForm({ name: "", email: "", app: app?.id || "", message: "" });
    } catch {
      setState("idle");
      setError("That didn't go through. Please try again, or email davidsapplicationstore@gmail.com.");
    }
  };

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 border border-primary/30 bg-primary/5 p-6 md:p-8">
      <div className="flex items-start gap-3">
        <Lightbulb className="mt-1 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <h2 id={`${id}-heading`} className="font-serif text-2xl text-foreground md:text-3xl">Share your opinion</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Your suggestions and advice are important to us. Please send us any ideas for improving {app ? <b className="text-foreground">{app.title}</b> : "any of our applications"} —
            your suggestion may be included in the next upgrade.
          </p>
        </div>
      </div>
      {state === "done" ? (
        <p className="mt-6 flex items-center gap-2 text-sm text-foreground" role="status">
          <CheckCircle2 className="h-4 w-4 text-green-600" /> Thank you — your suggestion has been sent to David.
          <button type="button" onClick={() => setState("idle")} className="ml-2 text-primary underline underline-offset-4">Send another</button>
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Your name (optional)</span>
            <input value={form.name} onChange={set("name")} maxLength={80} autoComplete="name" className="mt-1 h-11 w-full border border-foreground/20 bg-background px-3 text-sm outline-none focus:border-primary" />
          </label>
          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Email (optional, if you'd like a reply)</span>
            <input type="email" value={form.email} onChange={set("email")} maxLength={120} autoComplete="email" placeholder="you@example.com" className="mt-1 h-11 w-full border border-foreground/20 bg-background px-3 text-sm outline-none focus:border-primary" />
          </label>
          {!app && (
            <label className="block md:col-span-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Which app is it about?</span>
              <select value={form.app} onChange={set("app")} className="mt-1 h-11 w-full border border-foreground/20 bg-background px-3 text-sm outline-none focus:border-primary">
                <option value="">Any app / the store in general</option>
                {apps.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
              </select>
            </label>
          )}
          <label className="block md:col-span-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Your suggestion</span>
            <textarea value={form.message} onChange={set("message")} rows={4} maxLength={5000} required placeholder="What would make it better for you?" className="mt-1 w-full border border-foreground/20 bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
          </label>
          <div className="md:col-span-2 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={state === "sending"} className="inline-flex min-h-[48px] items-center gap-2 bg-primary px-6 font-mono text-xs uppercase tracking-widest text-primary-foreground hover:opacity-90 disabled:opacity-60">
              {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />} Send suggestion
            </button>
            {error && <p className="text-sm text-primary" role="alert">{error}</p>}
          </div>
        </form>
      )}
    </section>
  );
}
