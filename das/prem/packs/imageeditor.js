/* Ultima Image Editor — Plus & Pro pack (uses imglib.js) */
(function () {
  if (!window.PREM || !window.PREM_IMG) return;
  var T = PREM_IMG;
  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#d9480f", fabStyle: "left:auto;right:max(14px,env(safe-area-inset-right));bottom:max(70px,env(safe-area-inset-bottom))",
    locks: [{ sel: "button", text: /^(Looks|Effects|Animation)$/, tier: 1, name: "This panel" }, { sel: "button", text: /^(Masks|Select an area)$/, tier: 2, name: "This panel" },
      { sel: "button", text: /^(Replace the sky|Colorize photo|Portrait retouch…|Animate photo \(3D camera\))/, tier: 2, name: "This guided edit", nobadge: true }],
    unlocks: [[1, "Looks, Effects and Animation panels"], [2, "Masks, area selection, sky replacement, colorize, portrait retouch and 3D photo animation"]],
    tools: [
      { id: "resize", tier: 1, icon: "📏", title: "Batch resize & convert", desc: "Resize and convert many photos at once to JPG, PNG or WebP.", open: T.resize },
      { id: "watermark", tier: 1, icon: "©️", title: "Watermark studio", desc: "Add your name or logo to many photos in one go, placed or tiled.", open: T.watermark },
      { id: "collage", tier: 1, icon: "🧩", title: "Collage maker", desc: "2 to 9 photos in a grid, for posts, stories or prints.", open: T.collage },
      { id: "frames", tier: 1, icon: "🖼️", title: "Frames & borders", desc: "Instant-photo, film strip, gallery mat, shadow and rounded frames.", open: T.frames },
      { id: "batchlook", tier: 2, icon: "🎞️", title: "Batch looks", desc: "Create a look once (light, color, warmth, vignette, grain) and apply it to a whole shoot.", open: T.batchlook },
      { id: "privacy", tier: 2, icon: "🛡️", title: "Remove hidden data", desc: "See and strip GPS location and camera data before you share.", open: T.privacy },
      { id: "contact", tier: 2, icon: "📇", title: "Contact sheet PDF", desc: "Print a numbered sheet of thumbnails to review or share a shoot.", open: T.contact }
    ]
  });
})();
