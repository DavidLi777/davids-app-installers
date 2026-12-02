// 20 simple, minimal app icons for the developer to pick and download as large squares.
// Drawn as SVG from the site's symbol, initials and colour, so every size stays sharp.
import { useMemo, useState } from "react";

// One simple line symbol per website (24×24 grid, drawn with strokes).
const MARKS = {
  ultimavpn: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  "curbside-sf": '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><path d="M10 13V7h2.5a2 2 0 0 1 0 4H10"/>',
  larder: '<path d="M8 3h8v3H8z"/><path d="M7 6h10a1 1 0 0 1 1 1v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7a1 1 0 0 1 1-1z"/><path d="M6 11h12"/>',
  "ultima-map": '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
  "sleep-clinic": '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  "lark-voice-studio": '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  dayform: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  "bigscreen-relay": '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 21h8M12 16v5"/>',
  "all-zoom": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8M10.5 8v5M8 10.5h5"/>',
  "nib-vector": '<path d="M12 3l6 8-6 10-6-10z"/><circle cx="12" cy="12" r="1.6"/><path d="M12 3v7.4"/>',
  "tactus-metronome": '<path d="M7 21L10 3h4l3 18z"/><path d="M12 16l5-9M8 17h8"/>',
  sizewise: '<path d="M3 16L16 3l5 5L8 21z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/>',
  "volume-mixer": '<path d="M6 4v16M12 4v16M18 4v16"/><rect x="4" y="13" width="4" height="3" rx="1"/><rect x="10" y="7" width="4" height="3" rx="1"/><rect x="16" y="11" width="4" height="3" rx="1"/>',
  omniwire: '<circle cx="5" cy="12" r="2.2"/><circle cx="19" cy="5.5" r="2.2"/><circle cx="19" cy="18.5" r="2.2"/><path d="M7 11l10-4.5M7 13l10 4.5M19 7.7v8.6"/>',
  safelight: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  omnicalc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/>',
  evergreen: '<path d="M12 3l6 8h-3l4 6H5l4-6H6z"/><path d="M12 17v4"/>',
  harbor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8 10h8"/>',
  lumina: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
};
const FALLBACK = '<path d="M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z"/>';

// --- colour helpers -------------------------------------------------------
const hex = (h) => { h = String(h || "#4f46e5").replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (r) => "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
const hue = (h, deg) => {
  let [r, g, b] = hex(h).map((v) => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let H = 0, S = 0; const L = (mx + mn) / 2; const d = mx - mn;
  if (d) { S = L > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); H = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H /= 6; }
  H = (H + deg / 360 + 1) % 1; const f = (n) => { const k = (n + H * 12) % 12; const a = S * Math.min(L, 1 - L); return L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return toHex([f(0), f(8), f(4)].map((v) => v * 255));
};
const lum = (h) => { const [r, g, b] = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// Accent for dark backgrounds: the brand colour, lifted when the brand colour itself is near-black.
const accent = (c) => (lum(c) < 0.03 ? (Math.abs(hex(c)[0] - hex(c)[2]) < 8 && Math.abs(hex(c)[1] - hex(c)[2]) < 8 ? "#9aa4b2" : mix(c, "#ffffff", 0.55)) : c);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Symbol placed at (cx,cy) with size px; sw = stroke width in grid units.
const mark = (m, cx, cy, size, color, sw = 1.8, extra = "") => {
  const s = size / 24;
  return `<g transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${s})" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${extra}>${m}</g>`;
};
const FONT = `font-family="'Helvetica Neue',Helvetica,Arial,sans-serif"`;
// Text centred on (x, y) without relying on dominant-baseline, which some renderers ignore.
const text = (t, x, y, size, color, weight = 800, ls = -0.02) => `<text x="${x}" y="${Math.round(y + size * 0.355)}" ${FONT} font-size="${size}" font-weight="${weight}" letter-spacing="${ls * size}" fill="${color}" text-anchor="middle">${esc(t)}</text>`;

// 20 designs. Each returns the inside of a 1024×1024 SVG.
export const DESIGNS = [
  ["Solid", (o) => `<rect width="1024" height="1024" fill="${o.c}"/>${mark(o.m, 512, 512, 600, "#fff")}`],
  ["Gradient", (o) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(o.c, "#fff", 0.25)}"/><stop offset="1" stop-color="${mix(o.c, "#000", 0.35)}"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>${mark(o.m, 512, 512, 600, "#fff")}`],
  ["Paper", (o) => `<rect width="1024" height="1024" fill="#ffffff"/>${mark(o.m, 512, 512, 620, o.c)}`],
  ["Night", (o) => `<rect width="1024" height="1024" fill="#0f1115"/>${mark(o.m, 512, 512, 600, mix(accent(o.c), "#fff", 0.25))}`],
  ["Badge", (o) => `<rect width="1024" height="1024" fill="#ffffff"/><circle cx="512" cy="512" r="380" fill="${o.c}"/>${mark(o.m, 512, 512, 440, "#fff")}`],
  ["Ring", (o) => `<rect width="1024" height="1024" fill="${o.c}"/><circle cx="512" cy="512" r="360" fill="none" stroke="#fff" stroke-width="28"/>${mark(o.m, 512, 512, 400, "#fff")}`],
  ["Tint", (o) => `<rect width="1024" height="1024" fill="${mix(o.c, "#fff", 0.86)}"/>${mark(o.m, 512, 512, 600, o.c)}`],
  ["Monogram", (o) => `<rect width="1024" height="1024" fill="${o.c}"/>${text(o.s, 512, 530, o.s.length > 1 ? 440 : 560, "#fff")}`],
  ["Monogram light", (o) => `<rect width="1024" height="1024" fill="#ffffff"/>${text(o.s, 512, 530, o.s.length > 1 ? 440 : 560, o.c)}`],
  ["Monogram night", (o) => `<rect width="1024" height="1024" fill="#0f1115"/>${text(o.s, 512, 490, o.s.length > 1 ? 400 : 500, "#fff")}<rect x="352" y="760" width="320" height="34" rx="17" fill="${accent(o.c)}"/>`],
  ["Split", (o) => `<rect width="1024" height="1024" fill="${o.c}"/><path d="M1024 0V1024H0z" fill="${mix(o.c, "#000", 0.28)}"/>${mark(o.m, 512, 512, 580, "#fff")}`],
  ["Accent dot", (o) => `<rect width="1024" height="1024" fill="#ffffff"/>${mark(o.m, 490, 534, 560, "#14161c")}<circle cx="790" cy="236" r="78" fill="${lum(o.c) < 0.03 ? "#ff5a4f" : o.c}"/>`],
  ["Tile", (o) => `<rect width="1024" height="1024" fill="#f2f3f5"/><rect x="172" y="172" width="680" height="680" rx="170" fill="${o.c}"/>${mark(o.m, 512, 512, 430, "#fff")}`],
  ["Band", (o) => `<rect width="1024" height="1024" fill="${o.c}"/><rect y="312" width="1024" height="400" fill="${mix(o.c, "#fff", 0.18)}"/>${mark(o.m, 512, 512, 520, "#fff")}`],
  ["Letter ring", (o) => `<rect width="1024" height="1024" fill="${o.c}"/><circle cx="512" cy="512" r="340" fill="none" stroke="#fff" stroke-width="26"/>${text(o.s[0], 512, 528, 400, "#fff")}`],
  ["Duotone", (o) => `<rect width="1024" height="1024" fill="${o.c}"/>${mark(o.m, 548, 548, 600, mix(o.c, "#000", 0.4), 2.2)}${mark(o.m, 512, 512, 600, "#fff", 1.8)}`],
  ["Sunset", (o) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hue(lum(o.c) < 0.03 ? mix(accent(o.c), "#000", 0.2) : o.c, 40)}"/><stop offset="1" stop-color="${hue(lum(o.c) < 0.03 ? mix(accent(o.c), "#000", 0.55) : o.c, -30)}"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>${mark(o.m, 512, 512, 600, "#fff")}`],
  ["Glow", (o) => `<defs><radialGradient id="g" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="${mix(accent(o.c), "#000", 0.55)}"/><stop offset="1" stop-color="#07080b"/></radialGradient><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter></defs><rect width="1024" height="1024" fill="url(#g)"/>${mark(o.m, 512, 512, 600, mix(accent(o.c), "#fff", 0.35), 2.4, ' filter="url(#b)" opacity=".9"')}${mark(o.m, 512, 512, 600, "#fff", 1.6)}`],
  ["Mark + name", (o) => { const n = o.n && o.n.length <= 18 ? o.n : o.s; const fs = Math.min(120, Math.floor(1500 / Math.max(4, n.length))); return `<rect width="1024" height="1024" fill="${o.c}"/>${mark(o.m, 512, 420, 440, "#fff")}${text(n, 512, 800, fs, "#fff", 700, n.length > 3 ? 0.02 : 0.12)}`; }],
  ["Line art", (o) => `<rect width="1024" height="1024" fill="#fbf7ef"/>${mark(o.m, 512, 512, 640, "#1b1b1b", 1.2)}`],
];

export const iconSvg = (i, o, px = 1024) => `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 1024 1024">${DESIGNS[i][1](o)}</svg>`;

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

async function downloadPng(svg, px, name) {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement("canvas"); c.width = c.height = px;
  const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, px, px);
  await new Promise((r) => c.toBlob((b) => { save(b, name); r(); }, "image/png"));
}

const CSS = `
.ik-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(160px,42vw),1fr));gap:14px}
.ik-card{border:1px solid var(--bd,#e5e7eb);border-radius:16px;padding:10px;background:var(--surf,#fff);display:flex;flex-direction:column;gap:8px;cursor:pointer;transition:transform .15s,box-shadow .15s}
.ik-card:hover{transform:translateY(-2px);box-shadow:0 10px 30px rgba(0,0,0,.08)}
.ik-card.on{outline:3px solid var(--ac,#4f46e5);outline-offset:2px}
.ik-card img{width:100%;aspect-ratio:1;border-radius:10px;display:block}
.ik-name{font-size:13px;font-weight:600;display:flex;justify-content:space-between;gap:6px;align-items:center}
.ik-pick{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:20px;align-items:start;border:1px solid var(--bd,#e5e7eb);border-radius:18px;padding:16px;background:var(--surf,#fff)}
.ik-pick img{width:100%;aspect-ratio:1;border-radius:22px;display:block;box-shadow:0 12px 40px rgba(0,0,0,.15)}
.ik-btns{display:flex;flex-wrap:wrap;gap:8px}
.ik-ctl{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.ik-ctl input[type=color]{width:44px;height:36px;border:0;background:none;padding:0;cursor:pointer}
.ik-ctl input[type=text]{width:90px}
@media (max-width:620px){.ik-pick{grid-template-columns:1fr}.ik-pick img{max-width:320px;margin:0 auto}}
`;

export function IconPicker({ name, seal, color, siteKey }) {
  const [c, setC] = useState(color || "#4f46e5");
  const [s, setS] = useState((seal || name || "A").slice(0, 2).toUpperCase());
  const [pick, setPick] = useState(() => { try { return +localStorage.getItem("kit-icon-pick-" + siteKey) || 0; } catch { return 0; } });
  const [busy, setBusy] = useState("");
  const o = { c, s: s || "A", n: name, m: MARKS[siteKey] || FALLBACK };
  const previews = useMemo(() => DESIGNS.map((_, i) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(iconSvg(i, o, 256))), [c, s, siteKey]);
  const choose = (i) => { setPick(i); try { localStorage.setItem("kit-icon-pick-" + siteKey, String(i)); } catch {} };
  const base = `${slug(name)}-icon-${pick + 1}-${slug(DESIGNS[pick][0])}`;
  const png = async (px) => { setBusy(px); try { await downloadPng(iconSvg(pick, o, px), px, `${base}-${px}.png`); } finally { setBusy(""); } };
  const svg = () => save(new Blob([iconSvg(pick, o, 1024)], { type: "image/svg+xml" }), `${base}.svg`);
  const all = async () => { setBusy("all"); try { for (let i = 0; i < DESIGNS.length; i++) { await downloadPng(iconSvg(i, o, 2048), 2048, `${slug(name)}-icon-${i + 1}-${slug(DESIGNS[i][0])}-2048.png`); await new Promise((r) => setTimeout(r, 350)); } } finally { setBusy(""); } };
  return (
    <div className="stack" style={{ gap: 18 }}>
      <style>{CSS}</style>
      <div>
        <h2 className="h3" style={{ margin: 0 }}>App icons</h2>
        <p className="muted" style={{ margin: "4px 0 0" }}>20 simple, minimal icons for {name}. Tap one to choose it, then download it as a large square.</p>
      </div>
      <div className="ik-pick">
        <img src={previews[pick]} alt={`Chosen icon: ${DESIGNS[pick][0]}`} />
        <div className="stack" style={{ gap: 12 }}>
          <div><strong>#{pick + 1} · {DESIGNS[pick][0]}</strong><div className="muted" style={{ fontSize: 13 }}>Square PNG with no transparency, ready for app stores, Base44 and social profiles.</div></div>
          <div className="ik-btns">
            {[1024, 2048, 4096].map((px) => <button key={px} className={`btn ${px === 2048 ? "btn-primary" : ""}`} disabled={!!busy} onClick={() => png(px)}>{busy === px ? "Preparing…" : `PNG ${px}×${px}`}</button>)}
            <button className="btn" disabled={!!busy} onClick={svg}>SVG (any size)</button>
          </div>
          <div className="ik-ctl">
            <label className="ik-ctl">Colour <input type="color" value={c} onChange={(e) => setC(e.target.value)} /></label>
            <label className="ik-ctl">Letters <input type="text" className="input" maxLength={2} value={s} onChange={(e) => setS(e.target.value.toUpperCase())} /></label>
            <button className="btn btn-ghost" onClick={() => { setC(color || "#4f46e5"); setS((seal || name || "A").slice(0, 2).toUpperCase()); }}>Reset</button>
          </div>
          <button className="btn btn-ghost" style={{ alignSelf: "flex-start" }} disabled={!!busy} onClick={all}>{busy === "all" ? "Downloading all 20…" : "Download all 20 (2048 px PNG)"}</button>
        </div>
      </div>
      <div className="ik-grid">
        {DESIGNS.map(([label], i) => (
          <div key={label} className={`ik-card ${i === pick ? "on" : ""}`} onClick={() => choose(i)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && choose(i)}>
            <img src={previews[i]} alt={label} loading="lazy" />
            <div className="ik-name"><span>{i + 1}. {label}</span>{i === pick ? <span style={{ color: "var(--ac,#4f46e5)" }}>✓</span> : null}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
