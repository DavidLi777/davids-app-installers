import { useEffect } from "react";
import { useDesign } from "@/lib/DesignContext";

// Colour sets for the two dark areas of the store: the "Why David's apps" band and the footer.
// Midnight black is the default; the other ten are light sets that suit the store's red and serif look.
export const BAND_SETS = [
  { id: "black", name: "Midnight black", hint: "Default", bg: "#141414", fg: "#FAFAF7", dark: true },
  { id: "ivory", name: "Warm ivory", bg: "#FBF7F0", fg: "#1F1A14" },
  { id: "linen", name: "Soft linen", bg: "#F4EFE6", fg: "#2A241C" },
  { id: "champagne", name: "Champagne", bg: "#F6EEDD", fg: "#33281A" },
  { id: "blush", name: "Blush rose", bg: "#FBEFEF", fg: "#3A1D1F" },
  { id: "pearl", name: "Pearl grey", bg: "#F3F4F6", fg: "#111827" },
  { id: "cloud", name: "Cloud white", bg: "#FFFFFF", fg: "#141414" },
  { id: "mist", name: "Mist blue", bg: "#EEF4FB", fg: "#0F2742" },
  { id: "sage", name: "Sage mist", bg: "#EEF4EE", fg: "#1C2E22" },
  { id: "sand", name: "Sand dune", bg: "#EFE7DA", fg: "#2E2618" },
  { id: "lavender", name: "Lavender haze", bg: "#F2F0FA", fg: "#221D3A" },
];
export const BAND_AREAS = [
  { id: "why", label: "“Why David's apps” band", where: "Home page, below “How it works”" },
  { id: "footer", label: "Footer", where: "Bottom of every page" },
];
export function bandSettings(content) {
  const b = content?.bands || {};
  const pick = (id) => BAND_SETS.find((s) => s.id === id) || BAND_SETS[0];
  return { why: pick(b.why), footer: pick(b.footer) };
}

export default function BandStyle() {
  const { content } = useDesign();
  const s = bandSettings(content);
  useEffect(() => {
    const root = document.documentElement;
    for (const area of ["why", "footer"]) {
      const set = s[area];
      root.dataset[area + "Band"] = set.dark ? "dark" : "light";
      root.style.setProperty(`--das-${area}-bg`, set.bg);
      root.style.setProperty(`--das-${area}-fg`, set.fg);
    }
  }, [s.why.id, s.footer.id]);
  return null;
}
