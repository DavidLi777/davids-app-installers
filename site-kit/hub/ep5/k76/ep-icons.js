/* EverProsperous · App Icon Studio
   20 simple square icons per site (sharp corners), a full element editor, large PNG/SVG downloads,
   download-all, and "Use as website icon" (saved on this site's server; site owner only). */
(function () {
  "use strict";
  var SITE = window.EPICON_SITE || { slug: location.hostname, name: document.title, short: "EP", motifs: ["box", "check", "chart"] };
  var KEY = "epicons_v1_" + SITE.slug, N = 1024;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var uid = function () { return "e" + Math.random().toString(36).slice(2, 9); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var rnd = function (v) { return Math.round(v * 10) / 10; };

  /* ---------------- element helpers (glyph grid 0..100 -> canvas 192..832) ---------------- */
  var G0 = 192, GS = 6.4;
  function gx(v) { return G0 + v * GS; }
  function solid(c) { return { type: "solid", color: c }; }
  function el(t, x, y, w, h, o) { return Object.assign({ id: uid(), t: t, x: x, y: y, w: w, h: h, rot: 0, op: 1, fill: { type: "none" }, stroke: { color: "#000000", w: 0 }, cap: "round" }, o || {}); }
  // role colours are resolved by a style: ink, acc, soft
  function R(x, y, w, h, role, o) { return el("rect", gx(x), gx(y), w * GS, h * GS, Object.assign({ role: role, mode: "fill" }, o)); }
  function SR(x, y, w, h, role, o) { return el("rect", gx(x), gx(y), w * GS, h * GS, Object.assign({ role: role, mode: "stroke" }, o)); }
  function C(cx, cy, r, role, o) { return el("ellipse", gx(cx - r), gx(cy - r), 2 * r * GS, 2 * r * GS, Object.assign({ role: role, mode: "fill" }, o)); }
  function SC(cx, cy, r, role, o) { return el("ellipse", gx(cx - r), gx(cy - r), 2 * r * GS, 2 * r * GS, Object.assign({ role: role, mode: "stroke" }, o)); }
  function L(x1, y1, x2, y2, role, o) { return el("line", gx(Math.min(x1, x2)), gx(Math.min(y1, y2)), Math.abs(x2 - x1) * GS, Math.abs(y2 - y1) * GS, Object.assign({ role: role, mode: "stroke", flip: (x2 - x1) * (y2 - y1) < 0 }, o)); }
  // path d is written in the element's own 0..100 box
  function P(x, y, w, h, d, role, mode, o) { return el("path", gx(x), gx(y), w * GS, h * GS, Object.assign({ d: d, role: role, mode: mode || "stroke" }, o)); }
  function T(s, x, y, w, h, role, o) { return el("text", gx(x), gx(y), w * GS, h * GS, Object.assign({ text: s, role: role, mode: "fill", font: "Inter, Arial, sans-serif", weight: 800 }, o)); }

  /* ---------------- motif library: minimal glyphs ---------------- */
  var M = {
    box: function () { return [P(10, 18, 80, 70, "M50 0L100 22L100 78L50 100L0 78L0 22Z", "ink"), P(10, 18, 80, 35, "M0 0L50 65L100 0", "ink"), L(50, 50, 50, 88, "ink"), L(30, 27, 72, 47, "acc")]; },
    wrench: function () { return [P(12, 12, 76, 76, "M74 4A24 24 0 0 0 52 36L6 82A9 9 0 0 0 18 94L64 48A24 24 0 0 0 96 26L80 34L66 20Z", "ink"), C(18, 82, 3.5, "acc")]; },
    cash: function () { return [SR(6, 26, 88, 48, "ink"), SC(50, 50, 12, "acc"), L(18, 38, 18, 62, "ink"), L(82, 38, 82, 62, "ink")]; },
    truck: function () { return [SR(4, 30, 56, 38, "ink"), P(60, 40, 34, 28, "M0 0L60 0L100 45L100 100L0 100Z", "ink"), SC(24, 76, 9, "acc"), SC(74, 76, 9, "acc")]; },
    check: function () { return [SR(14, 10, 72, 80, "ink"), L(28, 34, 72, 34, "soft"), L(28, 52, 72, 52, "soft"), P(28, 62, 36, 18, "M0 50L35 100L100 0", "acc")]; },
    checklist: function () { return [SR(20, 8, 60, 84, "ink"), R(38, 3, 24, 10, "acc"), P(30, 30, 14, 10, "M0 50L40 100L100 0", "acc"), L(52, 35, 70, 35, "ink"), P(30, 52, 14, 10, "M0 50L40 100L100 0", "acc"), L(52, 57, 70, 57, "ink"), L(30, 77, 70, 77, "ink")]; },
    shield: function () { return [P(16, 6, 68, 88, "M50 0L100 16L100 50C100 78 76 94 50 100C24 94 0 78 0 50L0 16Z", "ink"), P(34, 38, 32, 22, "M0 50L35 100L100 0", "acc")]; },
    cart: function () { return [P(4, 14, 86, 56, "M0 0L16 0L28 80L92 80L100 22L22 22", "ink"), SC(36, 82, 6, "acc"), SC(76, 82, 6, "acc")]; },
    alert: function () { return [P(8, 10, 84, 78, "M50 0L100 100L0 100Z", "ink"), L(50, 36, 50, 62, "acc"), C(50, 74, 3.5, "acc")]; },
    receipt: function () { return [P(20, 6, 60, 88, "M0 0L100 0L100 100L83 90L67 100L50 90L33 100L17 90L0 100Z", "ink"), L(34, 28, 66, 28, "soft"), L(34, 44, 66, 44, "soft"), L(34, 60, 54, 60, "acc")]; },
    bell: function () { return [P(18, 10, 64, 66, "M50 0C78 0 86 24 86 46L86 72L100 100L0 100L14 72L14 46C14 24 22 0 50 0Z", "ink"), C(50, 86, 7, "acc")]; },
    lock: function () { return [SR(18, 42, 64, 48, "ink"), P(30, 10, 40, 34, "M0 100L0 50A50 50 0 0 1 100 50L100 100", "ink"), C(50, 64, 6, "acc")]; },
    chart: function () { return [L(10, 90, 92, 90, "ink"), L(10, 8, 10, 90, "ink"), P(18, 22, 74, 54, "M0 100L32 46L56 70L100 0", "acc"), C(92, 22, 4, "acc")]; },
    bars: function () { return [R(12, 56, 16, 34, "soft"), R(42, 36, 16, 54, "ink"), R(72, 14, 16, 76, "acc")]; },
    badge: function () { return [SR(16, 12, 68, 76, "ink"), SC(50, 40, 12, "acc"), P(30, 58, 40, 20, "M0 100C0 30 100 30 100 100", "ink")]; },
    pen: function () { return [P(16, 10, 72, 72, "M86 0L100 14L26 88L0 100L12 74Z", "ink"), L(10, 92, 90, 92, "acc")]; },
    clock: function () { return [SC(50, 50, 40, "ink"), P(50, 24, 20, 30, "M0 0L0 100L100 100", "acc")]; },
    book: function () { return [P(8, 14, 84, 74, "M50 10C36 0 16 0 0 6L0 100C16 94 36 94 50 104C64 94 84 94 100 100L100 6C84 0 64 0 50 10Z", "ink"), L(50, 22, 50, 88, "acc")]; },
    repeat: function () { return [P(14, 14, 72, 34, "M0 100L0 50A40 40 0 0 1 40 10L100 10", "ink"), P(78, 8, 14, 22, "M0 0L100 50L0 100", "ink"), P(14, 52, 72, 34, "M100 0L100 50A40 40 0 0 1 60 90L0 90", "acc"), P(8, 70, 14, 22, "M100 0L0 50L100 100", "acc")]; },
    percent: function () { return [L(20, 82, 80, 18, "ink"), SC(28, 28, 11, "acc"), SC(72, 72, 11, "acc")]; },
    doc: function () { return [P(20, 6, 60, 88, "M0 0L68 0L100 30L100 100L0 100Z", "ink"), P(62, 6, 18, 26, "M0 0L0 100L100 100", "ink"), L(34, 52, 66, 52, "acc"), L(34, 70, 66, 70, "soft")]; },
    gear: function () { return [P(10, 10, 80, 80, "M43 0L57 0L60 13L72 18L83 10L93 21L85 32L90 44L100 47L100 61L87 64L82 76L90 87L79 97L68 89L56 94L53 100L39 100L36 87L24 82L13 90L3 79L11 68L6 56L0 53L0 39L13 36L18 24L10 13L21 3L32 11L44 6Z", "ink"), SC(50, 50, 14, "acc")]; },
    target: function () { return [SC(50, 50, 40, "ink"), SC(50, 50, 24, "ink"), C(50, 50, 8, "acc")]; },
    globe: function () { return [SC(50, 50, 40, "ink"), P(30, 10, 40, 80, "M50 0C10 25 10 75 50 100C90 75 90 25 50 0", "acc"), L(10, 50, 90, 50, "ink")]; },
    hardhat: function () { return [P(10, 22, 80, 50, "M0 100L0 70C0 30 30 0 50 0C70 0 100 30 100 70L100 100Z", "ink"), L(4, 76, 96, 76, "ink"), L(50, 22, 50, 46, "acc")]; },
    package: function () { return [SR(12, 22, 76, 64, "ink"), L(12, 40, 88, 40, "ink"), R(40, 22, 20, 30, "acc")]; },
    calendar: function () { return [SR(10, 16, 80, 74, "ink"), L(10, 36, 90, 36, "ink"), L(30, 6, 30, 24, "acc"), L(70, 6, 70, 24, "acc"), R(28, 52, 14, 12, "acc"), R(58, 52, 14, 12, "soft")]; },
    search: function () { return [SC(42, 42, 28, "ink"), L(62, 62, 90, 90, "acc")]; },
    "return": function () { return [P(12, 22, 76, 60, "M28 0L0 30L28 60M0 30L70 30A30 30 0 0 1 70 90L30 90", "ink"), C(30, 82, 3, "acc")]; },
    tools: function () { return [L(18, 82, 70, 30, "ink"), P(60, 12, 28, 28, "M0 60L40 100L100 40L60 0Z", "acc"), L(30, 18, 82, 70, "ink"), P(12, 64, 24, 24, "M30 0L100 70L70 100L0 30Z", "acc")]; },
    shelves: function () { return [L(10, 10, 10, 92, "ink"), L(90, 10, 90, 92, "ink"), L(10, 36, 90, 36, "ink"), L(10, 64, 90, 64, "ink"), R(20, 44, 18, 16, "acc"), R(56, 16, 22, 16, "soft"), R(46, 72, 20, 16, "acc")]; },
    clipboard: function () { return [SR(18, 12, 64, 80, "ink"), R(36, 6, 28, 12, "acc"), P(30, 40, 40, 30, "M0 50L35 100L100 0", "acc")]; },
    barcode: function () { return [L(14, 20, 14, 80, "ink"), L(26, 20, 26, 80, "ink", { stroke: { color: "#000", w: 30 } }), L(38, 20, 38, 80, "ink"), L(52, 20, 52, 80, "acc"), L(64, 20, 64, 80, "ink"), L(74, 20, 74, 80, "ink"), L(86, 20, 86, 80, "ink")]; },
    tag: function () { return [P(8, 8, 84, 84, "M0 10L0 0L46 0L100 54L54 100L0 46Z", "ink"), C(24, 24, 7, "acc")]; },
    markdown: function () { return [P(8, 8, 60, 60, "M0 10L0 0L46 0L100 54L54 100L0 46Z", "ink"), L(76, 40, 76, 88, "acc"), P(64, 74, 24, 18, "M0 0L50 100L100 0", "acc")]; },
    bag: function () { return [P(14, 30, 72, 62, "M0 0L100 0L92 100L8 100Z", "ink"), P(32, 8, 36, 30, "M0 100L0 50A50 50 0 0 1 100 50L100 100", "acc")]; },
    door: function () { return [SR(24, 6, 52, 88, "ink"), C(64, 52, 4, "acc"), L(8, 94, 92, 94, "ink")]; },
    sign: function () { return [SR(10, 20, 80, 46, "ink"), L(30, 66, 30, 92, "ink"), L(70, 66, 70, 92, "ink"), L(24, 43, 76, 43, "acc")]; },
    table: function () { return [SC(50, 50, 18, "ink"), C(50, 18, 7, "acc"), C(50, 82, 7, "acc"), C(18, 50, 7, "acc"), C(82, 50, 7, "acc")]; },
    leaf: function () { return [P(10, 10, 80, 80, "M0 100C0 40 40 0 100 0C100 60 60 100 0 100Z", "ink"), L(14, 86, 66, 34, "acc")]; },
    pot: function () { return [P(10, 34, 80, 50, "M0 0L100 0L92 100L8 100Z", "ink"), L(2, 34, 98, 34, "ink"), P(34, 8, 32, 18, "M0 100C10 0 90 0 100 100", "acc")]; },
    scale: function () { return [L(50, 10, 50, 88, "ink"), L(14, 26, 86, 26, "ink"), P(4, 26, 28, 30, "M50 0L0 70A50 30 0 0 0 100 70Z", "acc"), P(68, 26, 28, 30, "M50 0L0 70A50 30 0 0 0 100 70Z", "acc"), L(30, 90, 70, 90, "ink")]; },
    megaphone: function () { return [P(10, 22, 70, 52, "M0 30L60 0L100 0L100 100L60 100L0 70Z", "ink"), L(86, 44, 96, 40, "acc"), P(22, 66, 18, 24, "M0 0L40 100L100 100L80 0", "acc")]; },
    swap: function () { return [P(10, 14, 80, 30, "M0 60L100 60M70 0L100 60L70 100", "ink"), P(10, 56, 80, 30, "M100 40L0 40M30 0L0 40L30 100", "acc")]; },
    register: function () { return [SR(10, 44, 80, 46, "ink"), R(18, 14, 46, 24, "acc"), L(24, 60, 76, 60, "soft"), L(24, 74, 50, 74, "soft")]; },
    jar: function () { return [P(18, 20, 64, 72, "M10 0L90 0L90 10C100 20 100 30 100 40L100 92C100 96 96 100 92 100L8 100C4 100 0 96 0 92L0 40C0 30 0 20 10 10Z", "ink"), C(40, 62, 8, "acc"), C(60, 72, 8, "acc"), L(26, 12, 74, 12, "ink")]; },
    star: function () { return [P(8, 8, 84, 82, "M50 0L62 36L100 38L70 62L80 100L50 78L20 100L30 62L0 38L38 36Z", "ink"), C(50, 52, 6, "acc")]; },
    people: function () { return [SC(34, 34, 12, "ink"), P(12, 56, 44, 30, "M0 100C0 30 100 30 100 100", "ink"), SC(70, 38, 10, "acc"), P(54, 58, 36, 26, "M0 100C0 30 100 30 100 100", "acc")]; },
    fork: function () { return [L(30, 10, 30, 90, "ink"), P(18, 10, 24, 30, "M0 0L0 60C0 90 100 90 100 60L100 0", "ink"), P(58, 10, 24, 80, "M100 0C30 0 0 30 0 60L100 60L100 100", "acc")]; },
    key: function () { return [SC(30, 50, 18, "ink"), L(48, 50, 92, 50, "ink"), L(78, 50, 78, 66, "acc"), L(90, 50, 90, 62, "acc")]; },
    coins: function () { return [SC(36, 60, 24, "ink"), SC(64, 40, 24, "acc"), L(36, 50, 36, 70, "ink")]; },
    pallet: function () { return [R(12, 20, 34, 34, "acc"), R(54, 20, 34, 34, "soft"), SR(12, 20, 76, 54, "ink"), L(8, 82, 92, 82, "ink"), L(20, 74, 20, 90, "ink"), L(80, 74, 80, 90, "ink")]; },
    tree: function () { return [SR(36, 8, 28, 20, "ink"), SR(8, 70, 28, 20, "acc"), SR(64, 70, 28, 20, "acc"), P(22, 28, 56, 42, "M50 0L50 40M0 100L0 40L100 40L100 100", "ink")]; },
    map: function () { return [P(6, 14, 88, 74, "M0 10L32 0L66 10L100 0L100 90L66 100L32 90L0 100Z", "ink"), L(34, 16, 34, 84, "soft"), L(66, 22, 66, 90, "soft"), C(50, 46, 6, "acc")]; },
    sun: function () { return [SC(50, 50, 18, "acc"), L(50, 8, 50, 20, "ink"), L(50, 80, 50, 92, "ink"), L(8, 50, 20, 50, "ink"), L(80, 50, 92, 50, "ink"), L(20, 20, 28, 28, "ink"), L(72, 72, 80, 80, "ink"), L(80, 20, 72, 28, "ink"), L(28, 72, 20, 80, "ink")]; },
    scissors: function () { return [SC(24, 74, 12, "acc"), SC(76, 74, 12, "acc"), L(32, 64, 74, 10, "ink"), L(68, 64, 26, 10, "ink")]; },
    stack: function () { return [P(8, 16, 84, 34, "M50 0L100 50L50 100L0 50Z", "acc"), P(8, 40, 84, 34, "M0 0L50 50L100 0", "ink"), P(8, 58, 84, 34, "M0 0L50 50L100 0", "ink")]; },
    mono: function () { var w = String(SITE.short || "EP").replace(/[^A-Za-z0-9 &-]/g, "").split(/[\s&-]+/).filter(function (x) { return x && !/^(of|and|the|to|a)$/i.test(x); }); var m = (w.length > 1 ? w[0].charAt(0) + w[1].charAt(0) : (w[0] || "EP").slice(0, 2)).toUpperCase(); return [T(m, 12, 20, 76, 60, "ink"), L(12, 88, 88, 88, "acc")]; },
    mark: function () { return [SR(14, 14, 72, 72, "ink"), C(50, 50, 16, "acc"), L(14, 86, 86, 14, "soft")]; }
  };
  var STYLES = [
    { n: "Midnight", bg: { type: "solid", color: "#0F172A" }, ink: "#FFFFFF", acc: "#D4AF37", soft: "#94A3B8" },
    { n: "Blue gradient", bg: { type: "linear", angle: 135, stops: [{ o: 0, c: "#2563EB" }, { o: 100, c: "#4F46E5" }] }, ink: "#FFFFFF", acc: "#BFDBFE", soft: "#C7D2FE" },
    { n: "Paper", bg: { type: "solid", color: "#F8FAFC" }, ink: "#0F172A", acc: "#2563EB", soft: "#94A3B8" },
    { n: "Emerald", bg: { type: "linear", angle: 160, stops: [{ o: 0, c: "#047857" }, { o: 100, c: "#0F766E" }] }, ink: "#FFFFFF", acc: "#FDE68A", soft: "#A7F3D0" }
  ];
  function paint(els, st) {
    return els.map(function (e) {
      var col = st[e.role || "ink"] || st.ink;
      if (e.mode === "stroke") { e.fill = { type: "none" }; e.stroke = { color: col, w: e.stroke && e.stroke.w > 0 ? e.stroke.w : 46 }; }
      else { e.fill = solid(col); e.stroke = { color: col, w: 0 }; }
      delete e.role; delete e.mode; return e;
    });
  }
  function makeDefaults() {
    var motifs = (SITE.motifs || []).slice(0, 3); while (motifs.length < 3) motifs.push(["box", "check", "chart"][motifs.length]);
    motifs = motifs.concat(["mono", "mark"]);
    var out = [];
    motifs.forEach(function (m, mi) {
      STYLES.forEach(function (st, si) {
        var f = M[m] || M.box;
        var els = [el("rect", 0, 0, N, N, { name: "Background", fill: clone(st.bg), stroke: { color: "#000000", w: 0 } })].concat(paint(f(), st));
        els.forEach(function (e, i) { if (!e.name) e.name = (e.t === "text" ? "Letter" : e.t.charAt(0).toUpperCase() + e.t.slice(1)) + " " + i; });
        out.push({ id: "i" + (mi * 4 + si + 1), name: (m === "mono" ? "Monogram" : m === "mark" ? "Mark" : m.charAt(0).toUpperCase() + m.slice(1)) + " · " + st.n, els: els });
      });
    });
    return out;
  }

  /* ---------------- rendering ---------------- */
  function gradDef(id, f) {
    var stops = (f.stops || []).slice().sort(function (a, b) { return a.o - b.o; }).map(function (s) { return '<stop offset="' + (s.o / 100) + '" stop-color="' + esc(s.c) + '"/>'; }).join("");
    if (f.type === "radial") return '<radialGradient id="' + id + '" cx="0.5" cy="0.5" r="0.6">' + stops + "</radialGradient>";
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(' + (f.angle || 0) + ' 0.5 0.5)">' + stops + "</linearGradient>";
  }
  function paintRef(f, id, defs) {
    if (!f || f.type === "none") return "none";
    if (f.type === "solid") return f.color;
    defs.push(gradDef(id, f)); return "url(#" + id + ")";
  }
  // scale a path written in a 0..100 box to the element's width and height (stroke keeps its true thickness)
  function scalePath(d, sx, sy) {
    var out = [], toks = String(d || "").match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [], i = 0, cmd = "";
    var n = function () { return parseFloat(toks[i++]); }, f = function (v) { return Math.round(v * 100) / 100; };
    while (i < toks.length) {
      if (/[A-Za-z]/.test(toks[i])) { cmd = toks[i++]; out.push(cmd); if (/[Zz]/.test(cmd)) continue; }
      var C = cmd.toUpperCase();
      if (C === "H") out.push(f(n() * sx));
      else if (C === "V") out.push(f(n() * sy));
      else if (C === "A") { var rx = n(), ry = n(), rot = n(), la = n(), sw = n(), x = n(), y = n(); out.push(f(rx * sx), f(ry * sy), rot, la, sw, f(x * sx), f(y * sy)); }
      else { var x2 = n(), y2 = n(); if (isNaN(x2) || isNaN(y2)) break; out.push(f(x2 * sx), f(y2 * sy)); }
    }
    return out.join(" ");
  }
  function shape(e, defs, pfx) {
    var fill = paintRef(e.fill, pfx + e.id + "f", defs), stroke = e.stroke && e.stroke.w > 0 ? paintRef(e.stroke.paint || solid(e.stroke.color), pfx + e.id + "s", defs) : "none";
    var sw = e.stroke ? e.stroke.w : 0, w = Math.max(0, e.w), h = Math.max(0, e.h);
    var common = ' fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '" stroke-linecap="' + (e.cap || "round") + '" stroke-linejoin="round"';
    var inner;
    if (e.t === "rect") inner = '<rect x="0" y="0" width="' + w + '" height="' + h + '"' + (e.r ? ' rx="' + e.r + '"' : "") + common + "/>";
    else if (e.t === "ellipse") inner = '<ellipse cx="' + w / 2 + '" cy="' + h / 2 + '" rx="' + w / 2 + '" ry="' + h / 2 + '"' + common + "/>";
    else if (e.t === "line") inner = '<line x1="0" y1="' + (e.flip ? h : 0) + '" x2="' + w + '" y2="' + (e.flip ? 0 : h) + '"' + common.replace(/ fill="[^"]*"/, ' fill="none"') + "/>";
    else if (e.t === "path") inner = '<path d="' + esc(scalePath(e.d, w / 100, h / 100)) + '"' + common + "/>";
    else if (e.t === "text") inner = '<text x="' + w / 2 + '" y="' + h / 2 + '" font-family="' + esc(e.font) + '" font-weight="' + (e.weight || 800) + '" font-size="' + h + '" text-anchor="middle" dominant-baseline="central" textLength="' + w + '" lengthAdjust="spacingAndGlyphs"' + common + ">" + esc(e.text) + "</text>";
    return '<g transform="translate(' + (e.x + w / 2) + " " + (e.y + h / 2) + ") rotate(" + (e.rot || 0) + ") translate(" + (-w / 2) + " " + (-h / 2) + ')" opacity="' + (e.op == null ? 1 : e.op) + '" data-id="' + e.id + '">' + inner + "</g>";
  }
  function svgOf(icon, pfx) {
    var defs = [], body = icon.els.map(function (e) { return shape(e, defs, pfx || "g"); }).join("");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + N + " " + N + '" width="' + N + '" height="' + N + '" shape-rendering="geometricPrecision"><defs>' + defs.join("") + "</defs>" + body + "</svg>";
  }
  function png(icon, size) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () { var c = document.createElement("canvas"); c.width = c.height = size; var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, size, size); c.toBlob(function (b) { b ? res(b) : rej(new Error("PNG failed")); }, "image/png"); };
      img.onerror = function () { rej(new Error("Could not render the icon")); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgOf(icon, "p"));
    });
  }
  function save(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  function b64(blob) { return new Promise(function (r) { var f = new FileReader(); f.onload = function () { r(String(f.result).split(",")[1]); }; f.readAsDataURL(blob); }); }

  /* ---------------- state ---------------- */
  var S = (function () { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.icons && s.icons.length) return s; } catch (e) {} return { icons: makeDefaults(), cur: 0, sel: null, chosen: null }; })();
  var hist = [], fut = [];
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Could not save in this browser (storage full)"); } }
  function snap() { hist.push(JSON.stringify(S.icons)); if (hist.length > 80) hist.shift(); fut = []; }
  function icon() { return S.icons[S.cur]; }
  function selEl() { return icon().els.find(function (e) { return e.id === S.sel; }) || null; }

  /* ---------------- UI ---------------- */
  var CSS = "*{box-sizing:border-box}body{margin:0;font:14px/1.45 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0F172A;background:#F1F5F9}" +
    ".hd{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 16px;background:#fff;border-bottom:1px solid #E2E8F0;position:sticky;top:0;z-index:5}.hd h1{font-size:18px;margin:0;flex:1 1 260px}.hd .mut{font-weight:400;color:#64748B;font-size:13px}" +
    ".b{border:1px solid #CBD5E1;background:#fff;border-radius:8px;padding:7px 11px;font:600 13px inherit;cursor:pointer;color:#0F172A;min-height:34px}.b:hover{background:#F8FAFC}.b.p{background:#2563EB;border-color:#2563EB;color:#fff}.b.d{color:#B91C1C}.b[disabled]{opacity:.5;cursor:not-allowed}" +
    ".wrap{display:grid;grid-template-columns:minmax(220px,280px) minmax(0,1fr) minmax(280px,340px);gap:14px;padding:14px;max-width:1600px;margin:0 auto}@media(max-width:1100px){.wrap{grid-template-columns:minmax(0,1fr)}}" +
    ".card{background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:12px}.card h2{font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:#475569;margin:0 0 10px}" +
    ".grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:8px}.th{position:relative;border:2px solid transparent;padding:0;background:none;cursor:pointer;aspect-ratio:1;line-height:0}.th svg{width:100%;height:100%;display:block}.th[aria-pressed=true]{border-color:#2563EB}.th .star{position:absolute;top:2px;right:2px;background:#FDE68A;color:#713F12;font:700 10px/1 inherit;padding:3px 4px}" +
    ".stage{background:repeating-conic-gradient(#E2E8F0 0 25%,#fff 0 50%) 0 0/24px 24px;border:1px solid #E2E8F0;border-radius:12px;padding:12px;display:flex;justify-content:center}.stage svg{width:min(100%,72vh);height:auto;aspect-ratio:1;display:block;background:#fff;touch-action:none;user-select:none}" +
    ".row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.f{display:grid;grid-template-columns:78px 1fr 64px;gap:6px;align-items:center;margin:5px 0}.f label{font-size:12px;color:#475569}.f input[type=range]{width:100%}.f input[type=number],.in{width:100%;border:1px solid #CBD5E1;border-radius:7px;padding:5px 7px;font:inherit}" +
    ".layers{max-height:230px;overflow:auto;border:1px solid #E2E8F0;border-radius:8px}.ly{display:flex;align-items:center;gap:6px;padding:6px 8px;border-bottom:1px solid #F1F5F9;cursor:pointer;font-size:13px}.ly[aria-selected=true]{background:#EFF6FF;color:#1D4ED8;font-weight:600}.ly .sw{width:14px;height:14px;border:1px solid #CBD5E1;flex:none}" +
    ".gbar{position:relative;height:26px;border:1px solid #CBD5E1;border-radius:6px;margin:8px 0 18px;cursor:copy}.gst{position:absolute;top:22px;width:14px;height:14px;margin-left:-7px;border:2px solid #0F172A;background:#fff;cursor:ew-resize;transform:rotate(45deg)}.gst[aria-selected=true]{border-color:#2563EB;box-shadow:0 0 0 3px #BFDBFE}" +
    ".mut{color:#64748B;font-size:12.5px}.toast{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#0F172A;color:#fff;padding:9px 14px;border-radius:9px;z-index:50}.seg{display:inline-flex;border:1px solid #CBD5E1;border-radius:8px;overflow:hidden}.seg button{border:0;background:#fff;padding:6px 10px;font:600 12.5px inherit;cursor:pointer}.seg button[aria-pressed=true]{background:#2563EB;color:#fff}";
  function toast(m) { var t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); } t.textContent = m; clearTimeout(toast.t); toast.t = setTimeout(function () { t.remove(); }, 3200); }

  function mount() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    document.title = "App Icon Studio · " + SITE.name;
    document.body.innerHTML =
      '<div class="hd"><h1>App Icon Studio <span class="mut">· ' + esc(SITE.name) + ' · 20 square icons, sharp corners</span></h1>' +
      '<button class="b" id="undo" title="Undo (Ctrl+Z)">Undo</button><button class="b" id="redo" title="Redo (Ctrl+Y)">Redo</button>' +
      '<button class="b" id="dlAll">Download all (ZIP)</button><button class="b d" id="reset">Reset all icons</button><a class="b" href="/#developer" style="text-decoration:none">Back to site</a></div>' +
      '<div class="wrap"><div><div class="card"><h2>Choose an icon</h2><div class="grid" id="grid"></div><p class="mut" style="margin:10px 0 0">★ marks the icon this website uses now.</p></div></div>' +
      '<div><div class="stage"><svg id="cv" viewBox="0 0 1024 1024" role="img" aria-label="Icon editor canvas"></svg></div>' +
      '<div class="card" style="margin-top:12px"><div class="row"><b id="iname" style="flex:1"></b><button class="b" data-dl="1024">PNG 1024</button><button class="b" data-dl="2048">PNG 2048</button><button class="b" data-dl="svg">SVG</button><button class="b p" id="useIcon">Use as website icon</button></div><p class="mut" id="useMsg" style="margin:4px 0 0">Downloads are full squares with no rounded corners.</p></div></div>' +
      '<div><div class="card"><h2>Add element</h2><div class="row"><button class="b" data-add="rect">Rectangle</button><button class="b" data-add="ellipse">Circle</button><button class="b" data-add="line">Line</button><button class="b" data-add="curve">Curve</button><button class="b" data-add="triangle">Triangle</button><button class="b" data-add="text">Letter</button></div></div>' +
      '<div class="card" style="margin-top:12px"><h2>Layers</h2><div class="layers" id="layers"></div><div class="row"><button class="b" data-z="top" title="Bring to front">To front</button><button class="b" data-z="up" title="Bring forward">Forward</button><button class="b" data-z="down" title="Send backward">Backward</button><button class="b" data-z="bottom" title="Send to back">To back</button></div></div>' +
      '<div class="card" style="margin-top:12px" id="props"></div></div></div>';
    $("#undo").onclick = undo; $("#redo").onclick = redo;
    $("#reset").onclick = function () { if (!confirm("Reset all 20 icons to the original designs? Your edits will be lost.")) return; snap(); S.icons = makeDefaults(); S.cur = 0; S.sel = null; draw(); };
    $("#dlAll").onclick = downloadAll;
    $$("[data-dl]").forEach(function (b) { b.onclick = function () { var v = b.dataset.dl, nm = SITE.slug + "-icon-" + (S.cur + 1); if (v === "svg") save(new Blob([svgOf(icon(), "d")], { type: "image/svg+xml" }), nm + ".svg"); else png(icon(), +v).then(function (bl) { save(bl, nm + "-" + v + ".png"); }, function (e) { toast(e.message); }); }; });
    $("#useIcon").onclick = useAsSiteIcon;
    $$("[data-add]").forEach(function (b) { b.onclick = function () { addEl(b.dataset.add); }; });
    $$("[data-z]").forEach(function (b) { b.onclick = function () { zorder(b.dataset.z); }; });
    document.addEventListener("keydown", keys);
    wireCanvas(); draw(); loadChosen();
  }
  function draw() {
    persist();
    $("#grid").innerHTML = S.icons.map(function (ic, i) { return '<button class="th" data-i="' + i + '" aria-pressed="' + (i === S.cur) + '" aria-label="Icon ' + (i + 1) + ": " + esc(ic.name) + '">' + svgOf(ic, "t" + i) + (S.chosen === ic.id ? '<span class="star">★</span>' : "") + "</button>"; }).join("");
    $$("#grid .th").forEach(function (b) { b.onclick = function () { S.cur = +b.dataset.i; S.sel = null; draw(); }; });
    $("#iname").textContent = (S.cur + 1) + ". " + icon().name;
    drawCanvas(); drawLayers(); drawProps();
    $("#undo").disabled = !hist.length; $("#redo").disabled = !fut.length;
  }
  function drawCanvas() {
    var cv = $("#cv"), s = svgOf(icon(), "c"), e = selEl();
    var inner = s.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    if (e) {
      var w = Math.max(e.w, 1), h = Math.max(e.h, 1);
      inner += '<g transform="translate(' + (e.x + e.w / 2) + " " + (e.y + e.h / 2) + ") rotate(" + (e.rot || 0) + ") translate(" + (-w / 2) + " " + (-h / 2) + ')" pointer-events="none"><rect x="-6" y="-6" width="' + (w + 12) + '" height="' + (h + 12) + '" fill="none" stroke="#2563EB" stroke-width="4" stroke-dasharray="14 10"/></g>' +
        '<rect data-handle="1" x="' + (e.x + e.w - 14) + '" y="' + (e.y + e.h - 14) + '" width="28" height="28" fill="#fff" stroke="#2563EB" stroke-width="5" style="cursor:nwse-resize"/>';
    }
    cv.innerHTML = inner;
  }
  function drawLayers() {
    var els = icon().els.slice().reverse();
    $("#layers").innerHTML = els.map(function (e) { var c = e.fill && e.fill.type === "solid" ? e.fill.color : e.fill && e.fill.stops ? "linear-gradient(90deg," + e.fill.stops.map(function (s) { return s.c; }).join(",") + ")" : e.stroke ? e.stroke.color : "#fff"; return '<div class="ly" role="option" tabindex="0" data-id="' + e.id + '" aria-selected="' + (e.id === S.sel) + '"><span class="sw" style="background:' + esc(c) + '"></span>' + esc(e.name || e.t) + "</div>"; }).join("");
    $$("#layers .ly").forEach(function (d) { d.onclick = function () { S.sel = d.dataset.id; draw(); }; d.onkeydown = function (ev) { if (ev.key === "Enter") d.click(); }; });
  }
  function num(lbl, key, min, max, val, step) { return '<div class="f"><label>' + lbl + '</label><input type="range" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + val + '" data-k="' + key + '"><input type="number" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + val + '" data-k="' + key + '" aria-label="' + lbl + '"></div>'; }
  function drawProps() {
    var e = selEl(), p = $("#props");
    if (!e) { p.innerHTML = '<h2>Element</h2><p class="mut">Click an element on the canvas or in Layers to edit it. Drag it to move, and drag the square handle to resize. Arrow keys nudge (Shift = 10×).</p>'; return; }
    var isLine = e.t === "line" || e.t === "path";
    var h = "<h2>" + esc(e.name || e.t) + '</h2><div class="row"><input class="in" id="ename" value="' + esc(e.name || "") + '" aria-label="Element name" style="flex:1">' + (e.t === "text" ? '<input class="in" id="etext" maxlength="3" value="' + esc(e.text) + '" aria-label="Letter" style="width:60px">' : "") + "</div>" +
      num("X", "x", -512, 1536, rnd(e.x)) + num("Y", "y", -512, 1536, rnd(e.y)) + num("Width", "w", 0, 1536, rnd(e.w)) + num("Height", "h", 0, 1536, rnd(e.h)) + num("Rotation", "rot", -180, 180, rnd(e.rot || 0)) + num("Opacity", "op", 0, 1, e.op == null ? 1 : e.op, 0.05) +
      '<div class="row"><button class="b" data-act="cx" title="Center left–right">Center ↔</button><button class="b" data-act="cy" title="Center up–down">Center ↕</button><button class="b" data-act="dup">Duplicate</button><button class="b d" data-act="del">Delete</button></div>' +
      '<h2 style="margin-top:12px">Fill</h2>' + paintEditor("fill", e.fill, e.t === "line") +
      '<h2 style="margin-top:12px">' + (isLine ? "Line / curve stroke" : "Outline (stroke)") + "</h2>" + num("Thickness", "sw", 0, 200, e.stroke ? e.stroke.w : 0) +
      paintEditor("stroke", e.stroke && e.stroke.paint ? e.stroke.paint : solid(e.stroke ? e.stroke.color : "#000000"), false, true) +
      (isLine || e.t === "rect" ? '<div class="row"><span class="mut" style="width:78px">Ends</span><span class="seg">' + ["round", "square", "butt"].map(function (c) { return '<button type="button" data-cap="' + c + '" aria-pressed="' + ((e.cap || "round") === c) + '">' + c + "</button>"; }).join("") + "</span></div>" : "") +
      (e.t === "line" ? '<div class="row"><button class="b" data-act="flip">Flip line direction</button></div>' : "");
    p.innerHTML = h;
    // numbers
    $$("[data-k]", p).forEach(function (i) {
      i.addEventListener("pointerdown", function () { snap(); }, { once: false });
      i.oninput = function () {
        var v = parseFloat(i.value); if (!isFinite(v)) return; var k = i.dataset.k;
        if (k === "sw") { e.stroke = e.stroke || { color: "#000000", w: 0 }; e.stroke.w = Math.max(0, v); } else e[k] = v;
        $$('[data-k="' + k + '"]', p).forEach(function (o) { if (o !== i) o.value = v; });
        drawCanvas(); persist(); thumb();
      };
      i.onchange = function () { drawLayers(); };
    });
    $("#ename", p).onchange = function () { snap(); e.name = this.value; drawLayers(); persist(); };
    var et = $("#etext", p); if (et) et.oninput = function () { e.text = et.value || "A"; drawCanvas(); persist(); thumb(); };
    $$("[data-act]", p).forEach(function (b) { b.onclick = function () { act(b.dataset.act); }; });
    $$("[data-cap]", p).forEach(function (b) { b.onclick = function () { snap(); e.cap = b.dataset.cap; draw(); }; });
    wirePaint(p, "fill", e); wirePaint(p, "stroke", e);
  }
  function paintEditor(which, f, noFill, strokeMode) {
    f = f || { type: "none" };
    var types = strokeMode ? ["solid", "linear", "radial"] : ["none", "solid", "linear", "radial"];
    if (noFill) return '<p class="mut">Lines have no fill — use the stroke below.</p>';
    var h = '<div class="row"><span class="seg">' + types.map(function (t) { return '<button type="button" data-ptype="' + which + ":" + t + '" aria-pressed="' + ((f.type || "none") === t) + '">' + (t === "linear" ? "Gradient" : t === "radial" ? "Radial" : t.charAt(0).toUpperCase() + t.slice(1)) + "</button>"; }).join("") + "</span></div>";
    if (f.type === "solid") h += '<div class="row"><input type="color" data-pcol="' + which + '" value="' + esc(hex(f.color)) + '" aria-label="' + which + ' color"><input class="in" data-phex="' + which + '" value="' + esc(f.color) + '" style="width:110px" aria-label="' + which + ' hex"></div>';
    if (f.type === "linear" || f.type === "radial") {
      var stops = f.stops || [];
      h += '<div class="gbar" data-gbar="' + which + '" title="Click the bar to add a color point" style="background:linear-gradient(90deg,' + stops.slice().sort(function (a, b) { return a.o - b.o; }).map(function (s) { return s.c + " " + s.o + "%"; }).join(",") + ')">' + stops.map(function (s, i) { return '<span class="gst" data-gst="' + which + ":" + i + '" aria-selected="' + ((f._s || 0) === i) + '" style="left:' + s.o + '%;background:' + esc(s.c) + '" tabindex="0" aria-label="Color point ' + (i + 1) + " at " + Math.round(s.o) + '%"></span>'; }).join("") + "</div>";
      var cs = stops[f._s || 0] || stops[0];
      if (cs) h += '<div class="row"><span class="mut">Point ' + ((f._s || 0) + 1) + '</span><input type="color" data-gcol="' + which + '" value="' + esc(hex(cs.c)) + '" aria-label="Color point color"><input type="number" class="in" data-gpos="' + which + '" min="0" max="100" value="' + Math.round(cs.o) + '" style="width:70px" aria-label="Color point position %">%<button class="b" data-gadd="' + which + '">Add point</button><button class="b d" data-gdel="' + which + '"' + (stops.length <= 2 ? " disabled" : "") + ">Remove point</button></div>";
      if (f.type === "linear") h += num("Angle", "ang_" + which, 0, 360, f.angle || 0);
    }
    return h;
  }
  function hex(c) { c = String(c || "#000000"); if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return "#" + c.slice(1).split("").map(function (x) { return x + x; }).join(""); return "#000000"; }
  function getPaint(e, which) { if (which === "fill") return e.fill; e.stroke = e.stroke || { color: "#000000", w: 0 }; return e.stroke.paint || solid(e.stroke.color); }
  function setPaint(e, which, f) { if (which === "fill") e.fill = f; else { e.stroke.paint = f.type === "solid" ? null : f; if (f.type === "solid") e.stroke.color = f.color; else e.stroke.color = (f.stops && f.stops[0] && f.stops[0].c) || e.stroke.color; if (!e.stroke.w) e.stroke.w = 24; } }
  function wirePaint(p, which, e) {
    $$('[data-ptype^="' + which + ':"]', p).forEach(function (b) { b.onclick = function () {
      snap(); var t = b.dataset.ptype.split(":")[1], cur = getPaint(e, which), base = cur && cur.type === "solid" ? cur.color : cur && cur.stops ? cur.stops[0].c : "#2563EB";
      setPaint(e, which, t === "none" ? { type: "none" } : t === "solid" ? solid(base) : { type: t, angle: (cur && cur.angle) || 135, stops: cur && cur.stops ? cur.stops : [{ o: 0, c: base }, { o: 100, c: "#4F46E5" }], _s: 0 });
      draw();
    }; });
    var pc = $('[data-pcol="' + which + '"]', p), ph = $('[data-phex="' + which + '"]', p);
    if (pc) { pc.onfocus = snap; pc.oninput = function () { setPaint(e, which, solid(pc.value)); ph.value = pc.value; drawCanvas(); persist(); thumb(); }; pc.onchange = drawLayers; }
    if (ph) ph.onchange = function () { if (!/^#[0-9a-f]{3,8}$/i.test(ph.value.trim())) { toast("Use a hex color like #2563EB"); return; } snap(); setPaint(e, which, solid(ph.value.trim())); draw(); };
    var f = getPaint(e, which); if (!f || !f.stops) return;
    var bar = $('[data-gbar="' + which + '"]', p);
    if (bar) bar.addEventListener("pointerdown", function (ev) {
      if (ev.target.classList.contains("gst")) return;
      var r = bar.getBoundingClientRect(), o = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100));
      snap(); f.stops.push({ o: rnd(o), c: colorAt(f.stops, o) }); f._s = f.stops.length - 1; setPaint(e, which, f); draw();
    });
    $$('[data-gst^="' + which + ':"]', p).forEach(function (h) {
      var i = +h.dataset.gst.split(":")[1];
      h.addEventListener("pointerdown", function (ev) {
        ev.preventDefault(); snap(); f._s = i; var r = bar.getBoundingClientRect(); h.setPointerCapture(ev.pointerId);
        function mv(e2) { var o = Math.max(0, Math.min(100, (e2.clientX - r.left) / r.width * 100)); f.stops[i].o = rnd(o); h.style.left = o + "%"; setPaint(e, which, f); drawCanvas(); persist(); }
        function up() { h.removeEventListener("pointermove", mv); h.removeEventListener("pointerup", up); draw(); }
        h.addEventListener("pointermove", mv); h.addEventListener("pointerup", up);
      });
      h.onkeydown = function (ev) { if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { snap(); f._s = i; f.stops[i].o = Math.max(0, Math.min(100, f.stops[i].o + (ev.key === "ArrowLeft" ? -1 : 1) * (ev.shiftKey ? 10 : 1))); setPaint(e, which, f); draw(); var n = $('[data-gst="' + which + ":" + i + '"]'); if (n) n.focus(); } };
    });
    var gc = $('[data-gcol="' + which + '"]', p); if (gc) { gc.onfocus = snap; gc.oninput = function () { f.stops[f._s || 0].c = gc.value; setPaint(e, which, f); drawCanvas(); persist(); thumb(); }; gc.onchange = function () { draw(); }; }
    var gp = $('[data-gpos="' + which + '"]', p); if (gp) gp.onchange = function () { snap(); f.stops[f._s || 0].o = Math.max(0, Math.min(100, +gp.value || 0)); setPaint(e, which, f); draw(); };
    var ga = $('[data-gadd="' + which + '"]', p); if (ga) ga.onclick = function () { snap(); var s = f.stops.slice().sort(function (a, b) { return a.o - b.o; }); var gapI = 0, gap = -1; for (var k = 0; k < s.length - 1; k++) if (s[k + 1].o - s[k].o > gap) { gap = s[k + 1].o - s[k].o; gapI = k; } var o = s.length > 1 ? (s[gapI].o + s[gapI + 1].o) / 2 : 50; f.stops.push({ o: rnd(o), c: colorAt(f.stops, o) }); f._s = f.stops.length - 1; setPaint(e, which, f); draw(); };
    var gd = $('[data-gdel="' + which + '"]', p); if (gd) gd.onclick = function () { if (f.stops.length <= 2) return; snap(); f.stops.splice(f._s || 0, 1); f._s = 0; setPaint(e, which, f); draw(); };
    $$('[data-k="ang_' + which + '"]', p).forEach(function (i) { i.oninput = function () { f.angle = +i.value || 0; $$('[data-k="ang_' + which + '"]', p).forEach(function (o) { o.value = f.angle; }); setPaint(e, which, f); drawCanvas(); persist(); thumb(); }; });
  }
  function colorAt(stops, o) {
    var s = stops.slice().sort(function (a, b) { return a.o - b.o; }), a = s[0], b = s[s.length - 1];
    for (var i = 0; i < s.length - 1; i++) if (o >= s[i].o && o <= s[i + 1].o) { a = s[i]; b = s[i + 1]; break; }
    var t = b.o === a.o ? 0 : (o - a.o) / (b.o - a.o), A = hex(a.c), B = hex(b.c);
    function ch(h, k) { return parseInt(h.slice(1 + k * 2, 3 + k * 2), 16); }
    return "#" + [0, 1, 2].map(function (k) { return ("0" + Math.round(ch(A, k) + (ch(B, k) - ch(A, k)) * t).toString(16)).slice(-2); }).join("");
  }
  var thumbT; function thumb() { clearTimeout(thumbT); thumbT = setTimeout(function () { var b = $('#grid .th[data-i="' + S.cur + '"]'); if (b) { var star = b.querySelector(".star"); b.innerHTML = svgOf(icon(), "t" + S.cur); if (star) b.appendChild(star); } }, 120); }

  function act(a) {
    var e = selEl(); if (!e) return; snap();
    var els = icon().els, i = els.indexOf(e);
    if (a === "cx") e.x = (N - e.w) / 2;
    if (a === "cy") e.y = (N - e.h) / 2;
    if (a === "dup") { var c = clone(e); c.id = uid(); c.x += 32; c.y += 32; c.name = (e.name || e.t) + " copy"; els.splice(i + 1, 0, c); S.sel = c.id; }
    if (a === "del") { els.splice(i, 1); S.sel = null; }
    if (a === "flip") e.flip = !e.flip;
    draw();
  }
  function zorder(z) {
    var e = selEl(); if (!e) { toast("Select an element first"); return; } snap();
    var els = icon().els, i = els.indexOf(e); els.splice(i, 1);
    var j = z === "top" ? els.length : z === "bottom" ? 0 : z === "up" ? Math.min(els.length, i + 1) : Math.max(0, i - 1);
    els.splice(j, 0, e); draw();
  }
  function addEl(t) {
    snap(); var e, c = "#2563EB";
    if (t === "rect") e = el("rect", 362, 362, 300, 300, { fill: solid(c) });
    if (t === "ellipse") e = el("ellipse", 362, 362, 300, 300, { fill: solid(c) });
    if (t === "line") e = el("line", 262, 512, 500, 0, { stroke: { color: c, w: 40 } });
    if (t === "curve") e = el("path", 262, 362, 500, 300, { d: "M0 100C20 0 80 0 100 100", stroke: { color: c, w: 40 } });
    if (t === "triangle") e = el("path", 362, 362, 300, 300, { d: "M50 0L100 100L0 100Z", fill: solid(c) });
    if (t === "text") e = el("text", 362, 312, 300, 400, { text: (SITE.short || "E").charAt(0).toUpperCase(), fill: solid(c), font: "Inter, Arial, sans-serif", weight: 800 });
    e.name = { rect: "Rectangle", ellipse: "Circle", line: "Line", curve: "Curve", triangle: "Triangle", text: "Letter" }[t];
    icon().els.push(e); S.sel = e.id; draw();
  }
  function undo() { if (!hist.length) return; fut.push(JSON.stringify(S.icons)); S.icons = JSON.parse(hist.pop()); S.sel = null; draw(); }
  function redo() { if (!fut.length) return; hist.push(JSON.stringify(S.icons)); S.icons = JSON.parse(fut.pop()); S.sel = null; draw(); }
  function keys(ev) {
    if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); ev.shiftKey ? redo() : undo(); return; }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "y") { ev.preventDefault(); redo(); return; }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "d") { ev.preventDefault(); act("dup"); return; }
    var e = selEl(); if (!e) return;
    if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); act("del"); return; }
    var d = ev.shiftKey ? 10 : 1, mv = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[ev.key];
    if (mv) { ev.preventDefault(); if (!keys.t) snap(); clearTimeout(keys.t); keys.t = setTimeout(function () { keys.t = 0; }, 600); e.x += mv[0]; e.y += mv[1]; drawCanvas(); drawProps(); persist(); thumb(); }
  }
  function wireCanvas() {
    var cv = $("#cv"), drag = null;
    function pt(ev) { var r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * N, y: (ev.clientY - r.top) / r.height * N }; }
    cv.addEventListener("pointerdown", function (ev) {
      var p = pt(ev), e = selEl();
      if (ev.target.dataset && ev.target.dataset.handle && e) { snap(); drag = { mode: "size", e: e, p: p, w: e.w, h: e.h }; cv.setPointerCapture(ev.pointerId); return; }
      var g = ev.target.closest && ev.target.closest("g[data-id]");
      var hit = g ? icon().els.find(function (x) { return x.id === g.dataset.id; }) : null;
      if (hit && hit === icon().els[0] && icon().els.length > 1 && S.sel !== hit.id) { /* background: select only on purpose */ }
      S.sel = hit ? hit.id : null; draw();
      if (hit) { snap(); drag = { mode: "move", e: hit, p: p, x: hit.x, y: hit.y }; cv.setPointerCapture(ev.pointerId); }
    });
    cv.addEventListener("pointermove", function (ev) {
      if (!drag) return; var p = pt(ev), dx = p.x - drag.p.x, dy = p.y - drag.p.y;
      if (drag.mode === "move") { drag.e.x = rnd(drag.x + dx); drag.e.y = rnd(drag.y + dy); }
      else { drag.e.w = Math.max(0, rnd(drag.w + dx)); drag.e.h = Math.max(0, rnd(drag.h + dy)); if (ev.shiftKey && drag.w && drag.h) drag.e.h = rnd(drag.e.w * drag.h / drag.w); }
      drawCanvas(); persist();
    });
    cv.addEventListener("pointerup", function () { if (drag) { drag = null; drawProps(); thumb(); } });
  }

  /* ---------------- downloads ---------------- */
  function loadZip() { return window.JSZip ? Promise.resolve(window.JSZip) : new Promise(function (res, rej) { var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"; s.onload = function () { res(window.JSZip); }; s.onerror = rej; document.head.appendChild(s); }); }
  async function downloadAll() {
    var b = $("#dlAll"); b.disabled = true; b.textContent = "Preparing…";
    try {
      var Z = await loadZip(), z = new Z();
      for (var i = 0; i < S.icons.length; i++) { var nm = SITE.slug + "-icon-" + String(i + 1).padStart(2, "0"); z.file(nm + "-1024.png", await png(S.icons[i], 1024)); z.file(nm + "-2048.png", await png(S.icons[i], 2048)); z.file(nm + ".svg", svgOf(S.icons[i], "z" + i)); }
      save(await z.generateAsync({ type: "blob" }), SITE.slug + "-icons.zip"); toast("All 20 icons downloaded");
    } catch (e) {
      toast("ZIP unavailable — downloading the icons one by one");
      for (var j = 0; j < S.icons.length; j++) { save(await png(S.icons[j], 1024), SITE.slug + "-icon-" + (j + 1) + "-1024.png"); await new Promise(function (r) { setTimeout(r, 350); }); }
    } finally { b.disabled = false; b.textContent = "Download all (ZIP)"; }
  }
  function tok() { try { return localStorage.getItem("base44_access_token") || ""; } catch (e) { return ""; } }
  async function useAsSiteIcon() {
    var m = $("#useMsg"), b = $("#useIcon");
    if (!tok()) { m.innerHTML = 'Sign in with the site owner’s account first. <a href="/login?returnTo=' + encodeURIComponent("/ep-icons.html") + '">Sign in</a>'; return; }
    b.disabled = true; b.textContent = "Saving…";
    try {
      var ic = icon(), body = { svg: svgOf(ic, "s"), design: JSON.stringify(ic).slice(0, 60000), name: ic.name };
      var sizes = [512, 192, 180, 32];
      for (var i = 0; i < sizes.length; i++) body["png" + sizes[i]] = await b64(await png(ic, sizes[i]));
      var r = await fetch("/api/ep-icon", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok() }, body: JSON.stringify(body) });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok || j.error) throw new Error(j.error || "Could not save the icon");
      S.chosen = ic.id; draw(); m.textContent = "Saved. This is now the website icon (tab icon, home-screen icon and app icon). Browsers may take a few minutes to show it.";
    } catch (e) { m.textContent = e.message; } finally { b.disabled = false; b.textContent = "Use as website icon"; }
  }
  function loadChosen() { fetch("/api/ep-icon?meta=1", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.set && j.design) { try { var d = JSON.parse(j.design); var hit = S.icons.find(function (x) { return x.id === d.id; }); S.chosen = d.id; if (hit && JSON.stringify(hit) !== j.design && !S.touched) Object.assign(hit, d); draw(); } catch (e) {} } }).catch(function () {}); }

  window.EPICONS = { svgOf: svgOf, png: png, defaults: makeDefaults, motifs: Object.keys(M) };
  if (!window.EPICONS_NO_MOUNT) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount(); }
})();
