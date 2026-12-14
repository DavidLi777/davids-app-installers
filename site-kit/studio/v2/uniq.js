  /* ---------------- 20 one-of-a-kind icons per website (EP-UNIQ) ----------------
     SITE.uniq = { pal: [main, accent, dark, light], picks: [[glyph, layout], ...] } — every (glyph, layout) pair
     is used once across all EverProsperous websites, and every website has its own colours. */
  function placeG(els, X, Y, S) {
    var k = S / 640;
    return els.map(function (e) {
      e.x = X + (e.x - 192) * k; e.y = Y + (e.y - 192) * k; e.w = e.w * k; e.h = e.h * k;
      if (e.stroke && e.stroke.w > 0) e.stroke.w = e.stroke.w * k;
      if (e.mode === "stroke" && !(e.stroke && e.stroke.w > 0)) e.stroke = { color: "#000000", w: 46 * k };
      if (e.r) e.r = e.r * k;
      return e;
    });
  }
  function glyphEls(g, X, Y, S, st, o) {
    o = o || {};
    var f = M[g] || M.box, els = placeG(f(), X, Y, S);
    if (o.outline) els.forEach(function (e) { if (e.mode === "fill" && e.t !== "text") { e.mode = "stroke"; e.stroke = { color: "#000", w: Math.max(14, 30 * S / 640) }; } });
    els = paint(els, st);
    if (o.op != null) els.forEach(function (e) { e.op = o.op; });
    if (o.all) els.forEach(function (e) { if (e.fill && e.fill.type !== "none") e.fill = solid(o.all); if (e.stroke && e.stroke.w > 0) e.stroke.color = o.all; });
    return els;
  }
  function bgEl(fill) { return el("rect", 0, 0, N, N, { name: "Background", fill: fill, stroke: { color: "#000000", w: 0 } }); }
  function lin(a, b, ang) { return { type: "linear", angle: ang == null ? 135 : ang, stops: [{ o: 0, c: a }, { o: 100, c: b }] }; }
  function rad(a, b) { return { type: "radial", stops: [{ o: 0, c: a }, { o: 100, c: b }] }; }
  function shp(t, x, y, w, h, fill, o) { return el(t, x, y, w, h, Object.assign({ fill: fill ? solid(fill) : { type: "none" }, stroke: { color: "#000000", w: 0 } }, o || {})); }
  function poly(x, y, w, h, d, fill, o) { return shp("path", x, y, w, h, fill, Object.assign({ d: d }, o || {})); }
  var W = "#FFFFFF";
  var LAYOUTS = [
    ["Solid", function (g, p) { return [bgEl(solid(p.m))].concat(glyphEls(g, 232, 232, 560, { ink: W, acc: p.a, soft: p.l })); }],
    ["Gradient", function (g, p) { return [bgEl(lin(p.m, p.d, 135))].concat(glyphEls(g, 232, 232, 560, { ink: W, acc: p.a, soft: p.l })); }],
    ["Light", function (g, p) { return [bgEl(solid(p.l))].concat(glyphEls(g, 232, 232, 560, { ink: p.m, acc: p.a, soft: p.d })); }],
    ["Night", function (g, p) { return [bgEl(solid(p.d))].concat(glyphEls(g, 232, 232, 560, { ink: p.a, acc: W, soft: p.m })); }],
    ["Badge", function (g, p) { return [bgEl(solid(p.l)), shp("ellipse", 132, 132, 760, 760, p.m)].concat(glyphEls(g, 292, 292, 440, { ink: W, acc: p.a, soft: p.l })); }],
    ["Diagonal", function (g, p) { return [bgEl(solid(p.m)), poly(0, 0, N, N, "M100 0L100 100L0 100Z", p.d)].concat(glyphEls(g, 232, 232, 560, { ink: W, acc: p.a, soft: p.l })); }],
    ["Framed", function (g, p) { return [bgEl(solid(W)), shp("rect", 70, 70, 884, 884, null, { stroke: { color: p.m, w: 56 } })].concat(glyphEls(g, 272, 272, 480, { ink: p.m, acc: p.a, soft: p.d })); }],
    ["Outline", function (g, p) { return [bgEl(solid(p.m))].concat(glyphEls(g, 232, 232, 560, { ink: W, acc: p.a, soft: p.l }, { outline: true })); }],
    ["Accent", function (g, p) { return [bgEl(solid(p.a))].concat(glyphEls(g, 232, 232, 560, { ink: p.d, acc: W, soft: p.d })); }],
    ["Echo", function (g, p) { return [bgEl(solid(p.m))].concat(glyphEls(g, -60, -60, 1144, { ink: W, acc: W, soft: W }, { op: 0.12 }), glyphEls(g, 302, 302, 420, { ink: W, acc: p.a, soft: p.l })); }],
    ["Dots", function (g, p) { var o = [bgEl(solid(p.d))]; for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) o.push(shp("ellipse", 92 + c * 200, 92 + r * 200, 40, 40, p.l, { op: 0.18 })); return o.concat(glyphEls(g, 252, 252, 520, { ink: p.l, acc: p.a, soft: p.m })); }],
    ["Tile", function (g, p) { return [bgEl(solid(p.l)), shp("rect", 182, 182, 660, 660, p.m, { r: 120 })].concat(glyphEls(g, 312, 312, 400, { ink: W, acc: p.a, soft: p.l })); }],
    ["Monogram", function (g, p) { var mn = monoOf(), w = mn.length > 1 ? 470 : 280; return [bgEl(solid(p.m)), el("text", 96, 120, w, 380, { text: mn, font: "Inter, Arial, sans-serif", weight: 800, fill: solid(W), stroke: { color: "#000000", w: 0 }, name: "Letters" })].concat(glyphEls(g, 560, 560, 380, { ink: p.a, acc: W, soft: p.l })); }],
    ["Glow", function (g, p) { return [bgEl(rad(p.a, p.m))].concat(glyphEls(g, 232, 232, 560, { ink: W, acc: p.d, soft: p.l })); }],
    ["Halo", function (g, p) { return [bgEl(lin(p.m, p.a, 90)), shp("ellipse", 212, 212, 600, 600, W)].concat(glyphEls(g, 312, 312, 400, { ink: p.m, acc: p.a, soft: p.d })); }],
    ["Banner", function (g, p) { return [bgEl(solid(W)), shp("rect", 0, 724, N, 300, p.m)].concat(glyphEls(g, 292, 150, 440, { ink: p.m, acc: p.a, soft: p.d }), [shp("rect", 412, 846, 200, 56, W, { r: 28 })]); }],
    ["Rings", function (g, p) { var o = [bgEl(solid(p.m))];[220, 330, 440].forEach(function (r) { o.push(shp("ellipse", 512 - r, 512 - r, 2 * r, 2 * r, null, { stroke: { color: p.l, w: 26 }, op: 0.22 })); }); return o.concat(glyphEls(g, 302, 302, 420, { ink: W, acc: p.a, soft: p.l })); }],
    ["Corner", function (g, p) { return [bgEl(solid(p.m)), poly(560, 0, 464, 464, "M0 0L100 0L100 100Z", p.a)].concat(glyphEls(g, 232, 262, 540, { ink: W, acc: p.d, soft: p.l })); }],
    ["Shadow", function (g, p) { return [bgEl(solid(W))].concat(glyphEls(g, 272, 272, 540, { ink: p.d, acc: p.d, soft: p.d }, { op: 0.16 }), glyphEls(g, 232, 232, 540, { ink: p.m, acc: p.a, soft: p.d })); }],
    ["Stripes", function (g, p) { var o = [bgEl(solid(p.m))]; for (var i = -4; i < 6; i++) o.push(shp("line", i * 220, 0, N, N, null, { stroke: { color: p.l, w: 60 }, op: 0.12 })); o.push(shp("ellipse", 202, 202, 620, 620, p.d)); return o.concat(glyphEls(g, 312, 312, 400, { ink: W, acc: p.a, soft: p.l })); }],
    ["Hexagon", function (g, p) { return [bgEl(solid(p.d)), poly(102, 112, 820, 800, "M25 0L75 0L100 50L75 100L25 100L0 50Z", p.m)].concat(glyphEls(g, 302, 302, 420, { ink: W, acc: p.a, soft: p.l })); }],
    ["Crest", function (g, p) { return [bgEl(solid(p.l)), poly(172, 92, 680, 840, "M50 0L100 14L100 50C100 78 76 94 50 100C24 94 0 78 0 50L0 14Z", p.d)].concat(glyphEls(g, 322, 262, 380, { ink: p.a, acc: W, soft: p.m })); }],
    ["Duo", function (g, p) { return [bgEl(lin(p.a, p.m, 45))].concat(glyphEls(g, 232, 232, 560, { ink: W, acc: p.d, soft: p.l }, { outline: true })); }],
    ["Ring", function (g, p) { return [bgEl(solid(W)), shp("ellipse", 112, 112, 800, 800, null, { stroke: { color: p.m, w: 48 } })].concat(glyphEls(g, 292, 292, 440, { ink: p.d, acc: p.a, soft: p.m })); }],
    ["Split", function (g, p) { return [bgEl(solid(p.l)), shp("rect", 0, 0, 512, N, p.m), shp("ellipse", 232, 232, 560, 560, W)].concat(glyphEls(g, 322, 322, 380, { ink: p.m, acc: p.a, soft: p.d })); }],
    ["Window", function (g, p) { return [bgEl(solid(p.a)), shp("rect", 132, 132, 760, 760, p.d)].concat(glyphEls(g, 272, 272, 480, { ink: W, acc: p.a, soft: p.l })); }]
  ];
  function monoOf() { var w = String(SITE.short || "EP").replace(/[^A-Za-z0-9 &-]/g, "").split(/[\s&-]+/).filter(function (x) { return x && !/^(of|and|the|to|a)$/i.test(x); }); return (w.length > 1 ? w[0].charAt(0) + w[1].charAt(0) : (w[0] || "EP").slice(0, 2)).toUpperCase(); }
  function nice(g) { var t = { wrenchgear: "Wrench & gear", packslip: "Packing slip", firstaid: "First aid", chefhat: "Chef hat", trenddown: "Trend down", trendup: "Trend up", pushpin: "Push pin", lockopen: "Open lock", envelopeopen: "Open envelope", clipboardcheck: "Clipboard check", checkcircle: "Check circle", idcard: "ID card", qr: "QR code", hardhat: "Hard hat" }; return t[g] || (g.replace(/\d+$/, "").charAt(0).toUpperCase() + g.replace(/\d+$/, "").slice(1)); }
  function makeUnique() {
    var U = SITE.uniq; if (!U || !U.picks) return [];
    var p = { m: U.pal[0], a: U.pal[1], d: U.pal[2], l: U.pal[3] };
    return U.picks.map(function (pk, i) {
      var L = LAYOUTS[pk[1] % LAYOUTS.length], els = L[1](pk[0], p);
      els.forEach(function (e, j) { if (!e.name) e.name = (e.t === "text" ? "Letter" : e.t.charAt(0).toUpperCase() + e.t.slice(1)) + " " + j; });
      return { id: "u" + (i + 1), name: nice(pk[0]) + " · " + L[0], els: els };
    });
  }
