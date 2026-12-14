#!/usr/bin/env python3
# EP-DAS77 for davidsapplicationstore.com: crisp logo, no ratings, working email box + suggestions, light colour sets.
import os, re, shutil, sys
K = sys.argv[1]
def rd(p): return open(p).read()
def wr(p, s): open(p, "w").write(s)
def rep(p, a, b, count=1, must=True):
    s = rd(p)
    if a not in s:
        if must: sys.exit(f"MISSING in {p}: {a[:80]}")
        return
    wr(p, s.replace(a, b, count))
log = []
# new files
shutil.copy(f"{K}/BandStyle.jsx", "src/components/site/BandStyle.jsx")
shutil.copy(f"{K}/SuggestionBox.jsx", "src/components/site/SuggestionBox.jsx")
os.makedirs("base44/functions/notifyNewsletterSubscriber", exist_ok=True)
shutil.copy(f"{K}/notifyNewsletterSubscriber/entry.ts", "base44/functions/notifyNewsletterSubscriber/entry.ts")
shutil.copy(f"{K}/Send Newsletter Signup Email.jsonc", "base44/workflows/Send Newsletter Signup Email.jsonc")
css = rd("src/index.css")
if "EP-DAS77" not in css: wr("src/index.css", css + rd(f"{K}/band.css"))
log.append("files")

# --- logo: drawn inline so it stays sharp at any size, no grey border ---
p = "src/components/site/SiteIcon.jsx"
rep(p, '''export function SiteLogo({ className = "h-8 w-8" }) {
  const { src } = useSiteIcon();
  return <img data-square src={src} alt="" aria-hidden="true" className={`${className} shrink-0 bg-white object-contain`} />;
}''', '''export function SiteLogo({ className = "h-8 w-8" }) {
  const { src } = useSiteIcon();
  const { iconStudio } = useDesign();
  const svg = iconStudio?.final?.svg;
  if (svg && /^<svg[\\s>]/.test(svg) && !/<script|on\\w+\\s*=|javascript:|<foreignObject/i.test(svg)) {
    // Inline vector: the browser draws it at the screen's real pixel size, so it stays crisp.
    const inner = svg.replace(/\\swidth="[^"]*"/, "").replace(/\\sheight="[^"]*"/, "").replace("<svg", '<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet" shape-rendering="geometricPrecision"');
    return <span data-square aria-hidden="true" className={`${className} block shrink-0 overflow-hidden bg-white`} dangerouslySetInnerHTML={{ __html: inner }} />;
  }
  return <img data-square src={src} alt="" aria-hidden="true" decoding="async" className={`${className} shrink-0 bg-white object-contain`} />;
}''')
rep("src/components/site/SiteHeader.jsx", '<SiteLogo className="h-9 w-9 border border-foreground/10" />', '<SiteLogo className="h-10 w-10" />')
rep("src/components/site/SiteFooter.jsx", '<SiteLogo className="h-11 w-11" />', '<SiteLogo className="h-12 w-12" />')
log.append("logo")

# --- colour sets ---
rep("src/components/site/SiteFooter.jsx", '<footer className="bg-foreground text-background">', '<footer className="das-footer bg-foreground text-background">')
rep("src/pages/Home.jsx", '<section aria-labelledby="why-heading" className="bg-foreground px-5 py-20 text-background md:px-10">', '<section aria-labelledby="why-heading" className="das-why bg-foreground px-5 py-20 text-background md:px-10">')
s = rd("src/App.jsx")
if "BandStyle" not in s:
    s = s.replace("            <CornerStyle />", "            <CornerStyle />\n            <BandStyle />", 1)
    s = re.sub(r'(import CornerStyle[^\n]*\n)', r'\1import BandStyle from "@/components/site/BandStyle.jsx";\n', s, 1)
    if "import BandStyle" not in s: sys.exit("App import failed")
    wr("src/App.jsx", s)
p = "src/components/developer/ManageTabs.jsx"
s = rd(p)
if "BAND_SETS" not in s:
    s = s.replace('import { CORNER_MAX, CORNER_MIDDLE, CORNER_MIN, cornerSettings } from "@/components/site/CornerStyle.jsx";',
                  'import { CORNER_MAX, CORNER_MIDDLE, CORNER_MIN, cornerSettings } from "@/components/site/CornerStyle.jsx";\nimport { BAND_AREAS, BAND_SETS, bandSettings } from "@/components/site/BandStyle.jsx";', 1)
    s = s.replace('''// ---------- Appearance: sharp or round corners ----------
export function AppearanceTab() {''', '''// ---------- Appearance: colours of the "Why" band and the footer ----------
function BandColours() {
  const { content, saveContent } = useDesign();
  const cur = bandSettings(content);
  const set = (area, id) => saveContent({ bands: { why: cur.why.id, footer: cur.footer.id, [area]: id } });
  return (
    <section className="mt-8 space-y-6 border border-foreground/10 bg-card p-5">
      <div>
        <h2 className="font-serif text-xl text-foreground">Band and footer colours</h2>
        <p className="mt-1 text-sm text-muted-foreground">Midnight black is the default. Pick one of ten light colour sets for each area. Changes go live for every visitor straight away.</p>
      </div>
      {BAND_AREAS.map((area) => (
        <div key={area.id}>
          <h3 className="text-sm font-medium text-foreground">{area.label} <span className="font-normal text-muted-foreground">· {area.where}</span></h3>
          <div role="radiogroup" aria-label={`${area.label} colour`} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {BAND_SETS.map((o) => (
              <button key={o.id} type="button" role="radio" aria-checked={cur[area.id].id === o.id} onClick={() => set(area.id, o.id)}
                className={`border-2 p-2 text-left ${cur[area.id].id === o.id ? "border-primary" : "border-foreground/15 hover:border-foreground/40"}`}>
                <span className="block h-14 border border-foreground/10 p-2" style={{ background: o.bg, color: o.fg }}>
                  <span className="block font-serif text-sm leading-tight">Aa</span>
                  <span className="mt-1 block h-1.5 w-8" style={{ background: "hsl(var(--primary))" }} />
                </span>
                <span className="mt-2 block text-xs font-medium text-foreground">{o.name}</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{o.hint || o.bg}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <button type="button" className={btn} onClick={() => saveContent({ bands: { why: "black", footer: "black" } })}>Back to defaults (black)</button>
    </section>
  );
}

// ---------- Appearance: sharp or round corners ----------
export function AppearanceTab() {
  return (<><CornerAppearance /><BandColours /></>);
}
function CornerAppearance() {''', 1)
    if "function CornerAppearance" not in s: sys.exit("appearance patch failed")
    wr(p, s)
log.append("colours")

# --- ratings hidden everywhere ---
p = "src/lib/store/reviews.js"
s = rd(p)
if "SHOW_RATINGS" not in s:
    s = s.replace("export function useReviewStats() {\n  const { data = [] } = useAllReviews();\n  return useMemo(() => {\n", "// Ratings are hidden on the store for now: visitors have had no chance to rate yet.\nexport const SHOW_RATINGS = false;\n\nexport function useReviewStats() {\n  const { data = [] } = useAllReviews();\n  return useMemo(() => {\n    if (!SHOW_RATINGS) return {};\n", 1)
    if "if (!SHOW_RATINGS) return {};" not in s: sys.exit("reviews patch failed")
    wr(p, s)
rep("src/pages/AppDetail.jsx", '''          {rating ? (
            <a href="#reviews" className="inline-flex items-center gap-1.5">
              <Stars value={rating.average} size="h-3.5 w-3.5" /> {rating.average.toFixed(1)} · {rating.count} {rating.count === 1 ? "review" : "reviews"}
            </a>
          ) : (
            <a href="#reviews" className="underline underline-offset-4">No reviews yet</a>
          )}''', '''          <a href="#suggest" className="underline underline-offset-4">Suggest an improvement</a>''')
rep("src/pages/AppDetail.jsx", "        <ReviewsSection app={app} />", "        <SuggestionBox app={app} />")
rep("src/pages/AppDetail.jsx", 'import ReviewsSection from "@/components/site/ReviewsSection.jsx";', 'import SuggestionBox from "@/components/site/SuggestionBox.jsx";')
rep("src/pages/Home.jsx", '''          <Stat value={reviewCount || "—"} label={reviewCount ? "Reviews from users" : "Reviews — be the first"} />''', '''          <Stat value="Free" label="To browse and open" />''')
s = rd("src/pages/Home.jsx")
a = s.index('        <div className="flex flex-col items-start gap-4 border border-primary/30 bg-primary/5 p-8 md:flex-row md:items-center md:justify-between">')
b = s.index("</section>", a)
s = s[:a] + "        <SuggestionBox />\n      " + s[b:]
s = s.replace('import NewsletterForm from "@/components/site/NewsletterForm.jsx";', 'import NewsletterForm from "@/components/site/NewsletterForm.jsx";\nimport SuggestionBox from "@/components/site/SuggestionBox.jsx";', 1)
wr("src/pages/Home.jsx", s)
p = "src/lib/store/catalog.js"
rep(p, '''  { id: "rating", label: "Highest rated" },
  { id: "reviews", label: "Most reviewed" },
''', "")
rep("src/components/site/CatalogBrowser.jsx", "view its details, reviews and install tips.", "view its details and install tips.", must=False)
p = "src/pages/InfoPages.jsx"
s = rd(p)
a = s.index('              <h2 className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Your reviews ({mine.length})</h2>')
b = s.index('              <h2 className="mt-8 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Favourites in this browser')
s = s[:a] + s[b:].replace('<h2 className="mt-8 font-mono', '<h2 className="font-mono', 1)
s = s.replace('["Listening", "Reviews, bug reports and ideas shape what we build next."]', '["Listening", "Suggestions, bug reports and ideas shape what we build next."]')
s = s.replace("Sign in to write reviews and see them here. Browsing and opening apps never needs an account.", "Sign in to see your account here. Browsing and opening apps never needs an account.")
wr(p, s)
p = "src/lib/store/faq.js"
s = rd(p)
s = s.replace('topic: "Accounts and reviews"', 'topic: "Accounts and suggestions"')
s = s.replace("Signing in lets you write reviews and see your account page.", "Signing in lets you see your account page.")
s = s.replace('q: "How do I write a review?",\n        a: "Open an app\'s Details page, sign in, choose a star rating and write a few words. You can update or delete your review at any time.",',
              'q: "How do I suggest an improvement?",\n        a: "Use the Share your opinion box on the home page or on any app\'s Details page. No account is needed, and every suggestion is read — it may be included in the next upgrade.",')
s = s.replace("Press Details first if you want to read about it, see its reviews, or share it.", "Press Details first if you want to read about it, suggest an improvement, or share it.")
wr(p, s)
log.append("ratings hidden")

# --- contact emails: send the message in the email body; suggestions get their own subject ---
p = "base44/functions/notifyContactSubmission/entry.ts"
s = rd(p)
if "EP-DAS77" not in s:
    old = s[s.index("    const email = {"):s.index("    const sentTo = [];")]
    new = '''    // EP-DAS77: the message goes in the email body; suggestions get their own subject line.
    const esc = (v) => String(v ?? '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
    const isSuggestion = submission.topic === 'Suggestion';
    const email = {
      subject: isSuggestion ? `New suggestion for ${submission.app_title || 'the store'} from ${submission.name}` : `New contact form message from ${submission.name}`,
      body: `${isSuggestion ? 'A visitor sent a suggestion' : 'You have a new message from the contact form'} on David's Application Store:<br><br><b>Name:</b> ${esc(submission.name)}<br><b>Email:</b> ${esc(submission.email)}${submission.topic ? `<br><b>Topic:</b> ${esc(submission.topic)}` : ''}${submission.app_title ? `<br><b>App:</b> ${esc(submission.app_title)}` : ''}<br><br><b>Message:</b><br>${esc(submission.message).replace(/\\n/g, '<br>')}`,
      from_name: "David's Application Store",
    };

'''
    s = s.replace(old, new)
    wr(p, s)
log.append("emails")
print("DAS77 OK |", ", ".join(log))
