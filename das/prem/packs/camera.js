/* Ultima Camera and Image Editor — Plus & Pro pack (uses imglib.js) */
(function () {
  if (!window.PREM || !window.PREM_IMG) return;
  var T = PREM_IMG;
  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#0f9d8a",
    locks: [
      { sel: "button,[data-mode]", text: /^(Video|GIF \/ Boomerang|Stop-motion|Photo booth|Burst|Live Photo)$/, tier: 1, name: "This camera mode" },
      { sel: "button", text: /^(Curves|Color mix|Frames|Stickers) tool/, tier: 1, name: "This editing tool" },
      { sel: "button", text: /^(Provia|Velvia|Astia|Classic Chrome|Classic Neg|Pro Neg|Eterna|Nostalgic Neg|Reala Ace|Chrome 64|Acros|Tri-X|Coastline|Sculpt|Modern Cool|Soft Air|Panchro|Gold 200|ColorPlus|Portra UC)/, tier: 1, name: "Film simulations", nobadge: true },
      { sel: "button,[data-mode]", text: /^(Night|Panorama|Long exposure|Focus stack|Astro|Time-lapse|Bracket|WB bracket|Intervalometer)$/, tier: 2, name: "This pro camera mode" },
      { sel: "button", text: /^(Masks|Liquify|Smart tools|Cutout|Face) tool/, tier: 2, name: "This pro editing tool" },
      { sel: "button", text: /^(Load \.cube LUT|Import \.cube LUT|Custom WB from gray card)/, tier: 2, name: "LUTs and custom white balance", nobadge: true }
    ],
    unlocks: [[1, "Video, GIF/Boomerang, stop-motion, photo booth, burst and Live Photo modes; curves, color mix, frames, stickers and 28 film simulations"], [2, "Night, panorama, long exposure, focus stacking, astro, time-lapse, bracketing and intervalometer; masks, liquify, cutout, face and smart tools; .cube LUTs and gray-card white balance"]],
    tools: [
      { id: "resize", tier: 1, icon: "📏", title: "Batch resize & convert", desc: "Resize and convert many photos at once.", open: T.resize },
      { id: "collage", tier: 1, icon: "🧩", title: "Collage maker", desc: "2 to 9 photos in a grid for posts and stories.", open: T.collage },
      { id: "frames", tier: 1, icon: "🖼️", title: "Frames & borders", desc: "Instant-photo, film strip, gallery mat and more.", open: T.frames },
      { id: "watermark", tier: 2, icon: "©️", title: "Watermark studio", desc: "Sign many photos with your name or logo.", open: T.watermark },
      { id: "batchlook", tier: 2, icon: "🎞️", title: "Batch looks", desc: "Apply one look to a whole shoot and save your own presets.", open: T.batchlook },
      { id: "privacy", tier: 2, icon: "🛡️", title: "Remove hidden data", desc: "Strip GPS location and camera data before sharing.", open: T.privacy },
      { id: "contact", tier: 2, icon: "📇", title: "Contact sheet PDF", desc: "A printable proof sheet of your shoot.", open: T.contact }
    ]
  });
})();
