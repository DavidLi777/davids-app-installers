/* Shared photo tools for the Plus & Pro packs (batch resize, watermark, collage, frames, batch looks, privacy, contact sheet). */
window.PREM_IMG = (function () {
  function A() { return PREM.api; }
  function h() { return PREM.api.h.apply(null, arguments); }
  function pickMany(accept) {
    return new Promise(function (res) {
      var i = document.createElement("input"); i.type = "file"; i.multiple = true; i.accept = accept || "image/*"; i.style.display = "none";
      i.onchange = function () { res([].slice.call(i.files || [])); i.remove(); }; document.body.appendChild(i); i.click();
    });
  }
  function load(file) { return new Promise(function (res, rej) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error("Can't read " + file.name)); }; im.src = u; }); }
  function blob(c, type, q) { return new Promise(function (r) { c.toBlob(r, type || "image/jpeg", q == null ? .9 : q); }); }
  function ext(t) { return { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[t] || "jpg"; }
  function base(n) { return n.replace(/\.[^.]+$/, ""); }
  function fileBar(onFiles, label) {
    var info = h("span", { class: "pm-muted", text: "No photos chosen" }), files = [];
    var bar = h("div", { class: "pm-row" }, [h("button", { class: "pm-btn", text: label || "Choose photos", onclick: function () { pickMany().then(function (f) { if (!f.length) return; files = f; info.textContent = f.length + " photo" + (f.length > 1 ? "s" : "") + " chosen"; onFiles && onFiles(f); }); } }), info]);
    bar.files = function () { return files; }; return bar;
  }
  function staggerDownload(items) { items.forEach(function (it, i) { setTimeout(function () { A().download(it.name, it.blob); }, i * 400); }); }
  function look(x, w, hh, o) {
    var f = [];
    if (o.b) f.push("brightness(" + (1 + o.b / 100) + ")"); if (o.c) f.push("contrast(" + (1 + o.c / 100) + ")"); if (o.s) f.push("saturate(" + (1 + o.s / 100) + ")"); if (o.bw) f.push("grayscale(1)"); if (o.sep) f.push("sepia(" + o.sep / 100 + ")");
    return f.join(" ") || "none";
  }
  function applyLook(im, o, maxSide) {
    var s = Math.min(1, (maxSide || 99999) / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * s), hh = Math.round(im.naturalHeight * s), c = document.createElement("canvas"); c.width = w; c.height = hh; var x = c.getContext("2d");
    x.filter = look(x, w, hh, o); x.drawImage(im, 0, 0, w, hh); x.filter = "none";
    if (o.warm) { x.globalCompositeOperation = "soft-light"; x.fillStyle = o.warm > 0 ? "rgba(255,150,40," + Math.abs(o.warm) / 160 + ")" : "rgba(40,120,255," + Math.abs(o.warm) / 160 + ")"; x.fillRect(0, 0, w, hh); x.globalCompositeOperation = "source-over"; }
    if (o.vig) { var g = x.createRadialGradient(w / 2, hh / 2, Math.min(w, hh) * .3, w / 2, hh / 2, Math.max(w, hh) * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0," + o.vig / 100 + ")"); x.fillStyle = g; x.fillRect(0, 0, w, hh); }
    if (o.grain) { var d = x.getImageData(0, 0, w, hh), p = d.data, a = o.grain * 1.2; for (var i = 0; i < p.length; i += 4) { var n = (Math.random() - .5) * a; p[i] += n; p[i + 1] += n; p[i + 2] += n; } x.putImageData(d, 0, 0); }
    return c;
  }

  var T = {};
  T.resize = function (el) {
    var bar = fileBar(), w = h("input", { type: "number", value: 2048, min: 16, max: 12000, style: { width: "100px" } }), fmt = h("select", {}, [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WebP"]].map(function (x) { return h("option", { value: x[0], text: x[1] }); })), q = h("input", { type: "range", min: 40, max: 100, value: 88 }), mode = h("select", {}, [["long", "Longest side"], ["width", "Width"], ["pct", "Percent"]].map(function (x) { return h("option", { value: x[0], text: x[1] }); })), pre = h("input", { placeholder: "Name prefix (optional)" });
    el.append(bar, h("div", { class: "pm-row" }, [mode, h("label", {}, ["Size", w]), h("label", {}, ["Format", fmt]), h("label", {}, ["Quality", q]), pre]), h("button", { class: "pm-btn pri", text: "Resize & download", onclick: function () {
      var F = bar.files(); if (!F.length) return A().toast("Choose photos first."); var out = [], k = 0;
      (function next() { if (k >= F.length) { staggerDownload(out); A().toast(out.length + " photos ready."); return; } var f = F[k++]; load(f).then(function (im) { var W = im.naturalWidth, H = im.naturalHeight, s = mode.value === "pct" ? +w.value / 100 : mode.value === "width" ? +w.value / W : +w.value / Math.max(W, H); s = Math.min(s, mode.value === "pct" ? 4 : 1); var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(W * s)); c.height = Math.max(1, Math.round(H * s)); var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; if (fmt.value === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); } x.drawImage(im, 0, 0, c.width, c.height); return blob(c, fmt.value, +q.value / 100); }).then(function (b) { if (b) out.push({ name: (pre.value || "") + base(f.name) + "." + ext(fmt.value), blob: b }); next(); }).catch(function (e) { A().toast(e.message); next(); }); })();
    } }));
  };
  T.watermark = function (el) {
    var bar = fileBar(function (f) { load(f[0]).then(function (im) { first = im; prev(); }); }), first = null, logo = null;
    var txt = h("input", { value: "© " + new Date().getFullYear() + " Your Name" }), pos = h("select", {}, ["bottom-right", "bottom-left", "top-right", "top-left", "center", "tiled"].map(function (p) { return h("option", { text: p }); })), op = h("input", { type: "range", min: 10, max: 100, value: 60 }), size = h("input", { type: "range", min: 2, max: 20, value: 5 }), col = h("input", { type: "color", value: "#ffffff" }), cv = h("canvas", { style: { maxWidth: "100%", maxHeight: "360px", display: "block", margin: "10px auto", borderRadius: "10px" } });
    function draw(im, c) { var W = im.naturalWidth, H = im.naturalHeight; c.width = W; c.height = H; var x = c.getContext("2d"); x.drawImage(im, 0, 0); x.globalAlpha = +op.value / 100; var fs = Math.round(Math.min(W, H) * +size.value / 100), pad = fs * .8; x.font = "600 " + fs + "px system-ui,sans-serif"; x.fillStyle = col.value; x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = fs / 6;
      var mark = function (cx, cy, al, bl) { if (logo) { var lh = fs * 1.6, lw = logo.naturalWidth * lh / logo.naturalHeight, lx = al === "right" ? cx - lw : al === "center" ? cx - lw / 2 : cx, ly = bl === "bottom" ? cy - lh : bl === "middle" ? cy - lh / 2 : cy; x.drawImage(logo, lx, ly, lw, lh); } else { x.textAlign = al; x.textBaseline = bl; x.fillText(txt.value, cx, cy); } };
      var p = pos.value; if (p === "tiled") { x.save(); x.rotate(-.5); for (var yy = -H; yy < H * 2; yy += fs * 5) for (var xx = -W; xx < W * 2; xx += fs * 12) mark(xx, yy, "left", "top"); x.restore(); }
      else mark(p.indexOf("right") >= 0 ? W - pad : p.indexOf("left") >= 0 ? pad : W / 2, p.indexOf("bottom") >= 0 ? H - pad : p.indexOf("top") >= 0 ? pad : H / 2, p.indexOf("right") >= 0 ? "right" : p.indexOf("left") >= 0 ? "left" : "center", p.indexOf("bottom") >= 0 ? "bottom" : p.indexOf("top") >= 0 ? "top" : "middle");
      x.globalAlpha = 1; }
    function prev() { if (first) draw(first, cv); }
    [txt, pos, op, size, col].forEach(function (i) { i.oninput = i.onchange = prev; });
    el.append(bar, h("div", { class: "pm-row" }, [txt, h("button", { class: "pm-btn sm", text: "Use a logo image instead", onclick: function () { pickMany().then(function (f) { if (f[0]) load(f[0]).then(function (im) { logo = im; prev(); }); }); } }), pos]), h("div", { class: "pm-row" }, [h("label", {}, ["Opacity", op]), h("label", {}, ["Size", size]), h("label", {}, ["Color", col])]), cv,
      h("button", { class: "pm-btn pri", text: "Watermark all & download", onclick: function () { var F = bar.files(); if (!F.length) return A().toast("Choose photos first."); var out = [], k = 0; (function next() { if (k >= F.length) { staggerDownload(out); return; } var f = F[k++]; load(f).then(function (im) { var c = document.createElement("canvas"); draw(im, c); return blob(c, "image/jpeg", .92); }).then(function (b) { out.push({ name: base(f.name) + "-wm.jpg", blob: b }); next(); }).catch(next); })(); } }));
  };
  T.collage = function (el) {
    var bar = fileBar(function () { run(); }), lay = h("select", {}, [["auto", "Auto grid"], ["2h", "2 side by side"], ["2v", "2 stacked"], ["3a", "1 large + 2"], ["4", "2 × 2"], ["6", "3 × 2"], ["9", "3 × 3"]].map(function (x) { return h("option", { value: x[0], text: x[1] }); })), ratio = h("select", {}, [["1", "Square 1:1"], ["0.8", "Portrait 4:5"], ["0.5625", "Story 9:16"], ["1.778", "Wide 16:9"]].map(function (x) { return h("option", { value: x[0], text: x[1] }); })), gap = h("input", { type: "range", min: 0, max: 60, value: 16 }), rad = h("input", { type: "range", min: 0, max: 60, value: 12 }), bg = h("input", { type: "color", value: "#ffffff" }), cv = h("canvas", { style: { maxWidth: "100%", maxHeight: "420px", display: "block", margin: "10px auto", borderRadius: "10px" } }), IM = [];
    function cells(n, W, H) { var L = lay.value, g = +gap.value, r = []; var grid = function (c, rr) { var cw = (W - g * (c + 1)) / c, ch = (H - g * (rr + 1)) / rr; for (var j = 0; j < rr; j++) for (var i = 0; i < c; i++) r.push([g + i * (cw + g), g + j * (ch + g), cw, ch]); };
      if (L === "2h") grid(2, 1); else if (L === "2v") grid(1, 2); else if (L === "4") grid(2, 2); else if (L === "6") grid(3, 2); else if (L === "9") grid(3, 3);
      else if (L === "3a") { var lw = (W - 3 * g) * .62, sw = W - 3 * g - lw, sh = (H - 3 * g) / 2; r.push([g, g, lw, H - 2 * g], [2 * g + lw, g, sw, sh], [2 * g + lw, 2 * g + sh, sw, sh]); }
      else { var c = Math.ceil(Math.sqrt(n)), rr = Math.ceil(n / c); grid(c, rr); } return r; }
    function run() { var F = bar.files(); if (!F.length) return; Promise.all(F.slice(0, 9).map(load)).then(function (L) { IM = L; draw(cv, 1200); }); }
    function draw(c, W) { var H = Math.round(W / +ratio.value); c.width = W; c.height = H; var x = c.getContext("2d"); x.fillStyle = bg.value; x.fillRect(0, 0, W, H); var C = cells(IM.length, W, H);
      C.forEach(function (b, i) { var im = IM[i % IM.length]; if (!im) return; x.save(); x.beginPath(); if (x.roundRect) x.roundRect(b[0], b[1], b[2], b[3], +rad.value); else x.rect(b[0], b[1], b[2], b[3]); x.clip(); var s = Math.max(b[2] / im.naturalWidth, b[3] / im.naturalHeight), w = im.naturalWidth * s, hh = im.naturalHeight * s; x.drawImage(im, b[0] + (b[2] - w) / 2, b[1] + (b[3] - hh) / 2, w, hh); x.restore(); }); }
    [lay, ratio, gap, rad, bg].forEach(function (i) { i.oninput = i.onchange = function () { if (IM.length) draw(cv, 1200); }; });
    el.append(bar, h("div", { class: "pm-row" }, [lay, ratio, h("label", {}, ["Spacing", gap]), h("label", {}, ["Corners", rad]), h("label", {}, ["Background", bg])]), cv, h("button", { class: "pm-btn pri", text: "Download collage (high resolution)", onclick: function () { if (!IM.length) return A().toast("Choose 2 to 9 photos first."); var c = document.createElement("canvas"); draw(c, 3000); blob(c, "image/jpeg", .93).then(function (b) { A().download("collage.jpg", b); }); } }));
  };
  T.frames = function (el) {
    var bar = fileBar(function (f) { load(f[0]).then(function (im) { first = im; prev(); }); }), first = null, st = h("select", {}, [["polaroid", "Instant photo"], ["border", "Clean white border"], ["film", "Film strip"], ["shadow", "Floating shadow"], ["round", "Rounded card"], ["gallery", "Gallery mat"]].map(function (x) { return h("option", { value: x[0], text: x[1] }); })), cap = h("input", { placeholder: "Caption (instant photo)" }), cv = h("canvas", { style: { maxWidth: "100%", maxHeight: "380px", display: "block", margin: "10px auto" } });
    function draw(im, c) { var W = im.naturalWidth, H = im.naturalHeight, m = Math.round(Math.min(W, H) * .06), s = st.value, x;
      if (s === "polaroid") { c.width = W + 2 * m; c.height = H + m * 4.5; x = c.getContext("2d"); x.fillStyle = "#fbfaf6"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, m, m); x.fillStyle = "#333"; x.font = Math.round(m * 1.1) + "px 'Segoe Print','Comic Sans MS',cursive"; x.textAlign = "center"; x.fillText(cap.value, c.width / 2, H + m * 3); }
      else if (s === "border") { c.width = W + 2 * m; c.height = H + 2 * m; x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, m, m); }
      else if (s === "film") { var b = m * 1.8; c.width = W; c.height = H + 2 * b; x = c.getContext("2d"); x.fillStyle = "#111"; x.fillRect(0, 0, W, c.height); x.drawImage(im, 0, b); x.fillStyle = "#eee"; for (var i = m * .5; i < W; i += m * 1.6) { x.fillRect(i, b * .3, m * .7, b * .4); x.fillRect(i, H + b * 1.3, m * .7, b * .4); } }
      else if (s === "shadow") { var p = m * 2; c.width = W + 2 * p; c.height = H + 2 * p; x = c.getContext("2d"); x.fillStyle = "#eef0f3"; x.fillRect(0, 0, c.width, c.height); x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = m * 1.4; x.shadowOffsetY = m * .5; x.drawImage(im, p, p); }
      else if (s === "round") { var p2 = m; c.width = W + 2 * p2; c.height = H + 2 * p2; x = c.getContext("2d"); x.save(); x.beginPath(); if (x.roundRect) x.roundRect(p2, p2, W, H, m * 1.2); else x.rect(p2, p2, W, H); x.clip(); x.drawImage(im, p2, p2); x.restore(); }
      else { var mm = m * 3; c.width = W + 2 * mm; c.height = H + 2 * mm; x = c.getContext("2d"); x.fillStyle = "#1d1d1d"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#f4f1ea"; x.fillRect(m * .6, m * .6, c.width - m * 1.2, c.height - m * 1.2); x.drawImage(im, mm, mm); } }
    function prev() { if (first) draw(first, cv); } st.onchange = cap.oninput = prev;
    el.append(bar, h("div", { class: "pm-row" }, [st, cap]), cv, h("button", { class: "pm-btn pri", text: "Frame all & download", onclick: function () { var F = bar.files(); if (!F.length) return A().toast("Choose photos first."); var out = [], k = 0; (function next() { if (k >= F.length) return staggerDownload(out); var f = F[k++]; load(f).then(function (im) { var c = document.createElement("canvas"); draw(im, c); return blob(c, st.value === "round" ? "image/png" : "image/jpeg", .93); }).then(function (b) { out.push({ name: base(f.name) + "-framed." + (st.value === "round" ? "png" : "jpg"), blob: b }); next(); }).catch(next); })(); } }));
  };
  T.batchlook = function (el) {
    var P = { b: 0, c: 0, s: 0, warm: 0, vig: 0, grain: 0, bw: false, sep: 0 }, presets = { "Clean": { b: 5, c: 8, s: 6 }, "Warm film": { b: 4, c: 6, s: -8, warm: 30, vig: 25, grain: 18, sep: 12 }, "Moody": { b: -10, c: 18, s: -20, warm: -18, vig: 45 }, "Bright & airy": { b: 14, c: -6, s: 4, warm: 8 }, "Classic B&W": { c: 20, bw: true, vig: 20, grain: 10 }, "Vivid": { c: 14, s: 30 } };
    var first = null, bar = fileBar(function (f) { load(f[0]).then(function (im) { first = im; prev(); }); }), cv = h("canvas", { style: { maxWidth: "100%", maxHeight: "340px", display: "block", margin: "10px auto", borderRadius: "10px" } }), sl = {};
    var rows = [["b", "Brightness", -50, 50], ["c", "Contrast", -50, 50], ["s", "Saturation", -100, 100], ["warm", "Warmth", -60, 60], ["vig", "Vignette", 0, 80], ["grain", "Grain", 0, 60], ["sep", "Sepia", 0, 100]].map(function (r) { var i = h("input", { type: "range", min: r[2], max: r[3], value: 0 }); i.oninput = function () { P[r[0]] = +i.value; prev(); }; sl[r[0]] = i; return h("label", {}, [r[1], i]); });
    var bw = h("input", { type: "checkbox" }); bw.onchange = function () { P.bw = bw.checked; prev(); };
    function setP(o) { P = Object.assign({ b: 0, c: 0, s: 0, warm: 0, vig: 0, grain: 0, bw: false, sep: 0 }, o); Object.keys(sl).forEach(function (k) { sl[k].value = P[k] || 0; }); bw.checked = !!P.bw; prev(); }
    function prev() { if (!first) return; var c = applyLook(first, P, 900); cv.width = c.width; cv.height = c.height; cv.getContext("2d").drawImage(c, 0, 0); }
    var mine = A().load("looks", {});
    el.append(bar, h("div", { class: "pm-row" }, Object.keys(presets).concat(Object.keys(mine)).map(function (k) { return h("button", { class: "pm-btn sm", text: k, onclick: function () { setP(presets[k] || mine[k]); } }); })), h("div", { class: "pm-row" }, rows.concat([h("label", { style: { flexDirection: "row", alignItems: "center", gap: "6px" } }, [bw, "Black & white"])])), cv,
      h("div", { class: "pm-row" }, [h("button", { class: "pm-btn", text: "Save as my look", onclick: function () { A().ask("Name this look").then(function (n) { if (!n) return; mine[n] = Object.assign({}, P); A().save("looks", mine); A().toast("Saved “" + n + "”."); }); } }), h("button", { class: "pm-btn pri", text: "Apply to all & download", onclick: function () { var F = bar.files(); if (!F.length) return A().toast("Choose photos first."); var out = [], k = 0; (function next() { if (k >= F.length) return staggerDownload(out); var f = F[k++]; load(f).then(function (im) { return blob(applyLook(im, P), "image/jpeg", .93); }).then(function (b) { out.push({ name: base(f.name) + "-edit.jpg", blob: b }); next(); }).catch(next); })(); } })]));
  };
  T.privacy = function (el) {
    var bar = fileBar(function (f) { info(f); }), out = h("div");
    function info(F) { out.innerHTML = ""; F.slice(0, 20).forEach(function (f) { f.slice(0, 131072).arrayBuffer().then(function (buf) { var s = new Uint8Array(buf), str = ""; for (var i = 0; i < s.length; i++) str += String.fromCharCode(s[i]); var gps = /GPS/.test(str), exif = /Exif/.test(str), make = (str.match(/(Apple|samsung|Google|Canon|NIKON|SONY|FUJIFILM|OLYMPUS|Panasonic|HUAWEI|Xiaomi|OnePlus)[^\0]{0,30}/) || [])[0];
      out.append(h("div", { class: "pm-item" }, [h("div", {}, [h("b", { text: f.name }), h("div", { class: "pm-muted", text: (exif ? "Has camera data" : "No camera data found") + (gps ? " · ⚠️ contains GPS location" : "") + (make ? " · " + make.replace(/[^\x20-\x7e]/g, "") : "") + " · " + Math.round(f.size / 1024) + " KB" })])])); }); }); }
    el.append(h("p", { class: "pm-muted", text: "Photos can carry hidden data: your phone model, date and the exact GPS location where they were taken. This tool removes all of it before you share." }), bar, out,
      h("button", { class: "pm-btn pri", text: "Remove hidden data & download", onclick: function () { var F = bar.files(); if (!F.length) return A().toast("Choose photos first."); var o = [], k = 0; (function next() { if (k >= F.length) { staggerDownload(o); A().toast("Cleaned " + o.length + " photos."); return; } var f = F[k++]; load(f).then(function (im) { var c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, 0, 0); var t = /png/.test(f.type) ? "image/png" : "image/jpeg"; return blob(c, t, .95).then(function (b) { o.push({ name: base(f.name) + "-clean." + ext(t), blob: b }); }); }).then(next).catch(next); })(); } }));
  };
  T.contact = function (el) {
    var bar = fileBar(), cols = h("select", {}, [3, 4, 5, 6].map(function (n) { return h("option", { value: n, text: n + " per row", selected: n === 4 }); })), title = h("input", { placeholder: "Title (optional)" }), names = h("input", { type: "checkbox", checked: true });
    el.append(bar, h("div", { class: "pm-row" }, [cols, title, h("label", { style: { flexDirection: "row", alignItems: "center", gap: "6px" } }, [names, "Show file names"])]), h("button", { class: "pm-btn pri", text: "Create contact sheet", onclick: function () { var F = bar.files(); if (!F.length) return A().toast("Choose photos first."); if (F.length > 200) return A().toast("Up to 200 photos at a time.");
      Promise.all(F.map(function (f) { return load(f).then(function (im) { var s = Math.min(1, 600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = im.naturalWidth * s; c.height = im.naturalHeight * s; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return { n: f.name, u: c.toDataURL("image/jpeg", .82), d: im.naturalWidth + "×" + im.naturalHeight }; }).catch(function () { return null; }); })).then(function (L) {
        A().print("Contact sheet", (title.value ? "<h1>" + A().esc(title.value) + "</h1>" : "") + "<div style='display:grid;grid-template-columns:repeat(" + cols.value + ",1fr);gap:6px'>" + L.filter(Boolean).map(function (x, i) { return "<div style='break-inside:avoid;text-align:center'><img src='" + x.u + "' style='width:100%;height:auto;border:1px solid #ddd'>" + (names.checked ? "<div style='font-size:10px'>" + (i + 1) + ". " + A().esc(x.n) + " · " + x.d + "</div>" : "") + "</div>"; }).join("") + "</div>", { margin: "10mm", delay: 1200 }); }); } }));
  };
  return T;
})();
