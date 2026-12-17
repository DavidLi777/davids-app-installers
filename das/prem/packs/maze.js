/* Maze Navigator 3D — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  // Recursive backtracker; returns walls and the solution path.
  function make(w, hgt, seed) {
    var R = rng(seed), N = w * hgt, wall = [], seen = new Uint8Array(N), st = [0]; for (var i = 0; i < N; i++) wall.push([1, 1, 1, 1]); // top,right,bottom,left
    seen[0] = 1; var D = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]];
    while (st.length) { var c = st[st.length - 1], x = c % w, y = (c / w) | 0, opts = D.filter(function (d) { var nx = x + d[0], ny = y + d[1]; return nx >= 0 && ny >= 0 && nx < w && ny < hgt && !seen[ny * w + nx]; });
      if (!opts.length) { st.pop(); continue; } var d = opts[(R() * opts.length) | 0], n = (y + d[1]) * w + x + d[0]; wall[c][d[2]] = 0; wall[n][d[3]] = 0; seen[n] = 1; st.push(n); }
    var prev = new Int32Array(N).fill(-1), q = [0], end = N - 1; prev[0] = 0;
    while (q.length) { var c2 = q.shift(); if (c2 === end) break; var x2 = c2 % w, y2 = (c2 / w) | 0; D.forEach(function (d, k) { if (wall[c2][k]) return; var n2 = (y2 + d[1]) * w + x2 + d[0]; if (prev[n2] < 0) { prev[n2] = c2; q.push(n2); } }); }
    var path = [], p = end; while (p !== 0) { path.push(p); p = prev[p]; } path.push(0); path.reverse();
    return { w: w, h: hgt, wall: wall, path: path };
  }
  function svg(M, sol, cell, shape) {
    var W = M.w * cell, H = M.h * cell, s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ' + (W + 8) + " " + (H + 8) + '" width="100%" style="max-height:88vh"><g stroke="#111" stroke-width="' + Math.max(1.5, cell / 9) + '" stroke-linecap="round">';
    for (var i = 0; i < M.wall.length; i++) { var x = (i % M.w) * cell, y = ((i / M.w) | 0) * cell, w = M.wall[i];
      if (w[0] && i !== 0) s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + cell) + '" y2="' + y + '"/>'; if (w[3]) s += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + cell) + '"/>';
      if (i % M.w === M.w - 1) s += '<line x1="' + (x + cell) + '" y1="' + y + '" x2="' + (x + cell) + '" y2="' + (y + cell) + '"/>'; if (i >= M.wall.length - M.w && i !== M.wall.length - 1) s += '<line x1="' + x + '" y1="' + (y + cell) + '" x2="' + (x + cell) + '" y2="' + (y + cell) + '"/>'; }
    s += "</g>";
    if (sol) s += '<polyline fill="none" stroke="#e5484d" stroke-width="' + Math.max(2, cell / 4) + '" stroke-linejoin="round" stroke-linecap="round" points="' + M.path.map(function (c) { return ((c % M.w) + .5) * cell + "," + ((((c / M.w) | 0) + .5) * cell); }).join(" ") + '"/>';
    s += '<text x="' + cell * .5 + '" y="' + cell * .7 + '" font-size="' + cell * .5 + '" text-anchor="middle">' + (shape || "▶") + '</text><text x="' + (W - cell * .5) + '" y="' + (H - cell * .3) + '" font-size="' + cell * .5 + '" text-anchor="middle">★</text></svg>';
    return s;
  }
  var SIZES = [["Easy (8×8)", 8, 8], ["Medium (14×14)", 14, 14], ["Hard (22×22)", 22, 22], ["Expert (32×40)", 32, 40], ["Insane (50×64)", 50, 64]];
  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#c58b2b", fabStyle: "left:auto;right:max(14px,env(safe-area-inset-right));bottom:auto;top:max(70px,env(safe-area-inset-top));min-height:38px;font-size:13px",
    locks: [{ sel: "button", text: /^Daily Challenge/, tier: 1, name: "The Daily Challenge" }],
    unlocks: [[1, "The Daily Challenge"]],
    tools: [
      PREM_GAME.photo(1, "maze"),
      { id: "print", tier: 1, icon: "🖨️", title: "Printable mazes", desc: "Make unlimited paper mazes in five sizes, each with its answer, for car trips, classrooms and rainy days.", open: function (el) {
        var sz = h("select", {}, SIZES.map(function (s, i) { return h("option", { value: i, text: s[0], selected: i === 1 }); })), seed = Math.floor(Math.random() * 1e9), view = h("div", { style: { background: "#fff", borderRadius: "12px", padding: "8px" } }), sol = h("input", { type: "checkbox" }), M;
        function gen() { var s = SIZES[+sz.value]; M = make(s[1], s[2], seed); view.innerHTML = svg(M, sol.checked, 20); }
        sz.onchange = sol.onchange = gen;
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Size", sz]), h("label", { style: { flexDirection: "row", alignItems: "center", gap: "4px" } }, [sol, "Show answer"]), h("button", { class: "pm-btn", text: "🎲 New maze", onclick: function () { seed = Math.floor(Math.random() * 1e9); gen(); } }), h("button", { class: "pm-btn pri", text: "Print with answer page", onclick: function () { A.print("Maze", "<h1>Maze #" + seed + "</h1>" + svg(M, false, 20) + '<div class="pb"></div><h1>Answer</h1>' + svg(M, true, 20), { margin: "10mm" }); } })]), view);
        gen();
      } },
      { id: "book", tier: 2, icon: "📚", title: "Maze book maker", desc: "Build a whole activity book — up to 40 mazes that get harder page by page, a cover with a name, and an answer key.", open: function (el) {
        var n = h("input", { type: "number", value: 12, min: 2, max: 40, style: { width: "80px" } }), who = h("input", { placeholder: "Made for… (name)" }), from = h("select", {}, SIZES.map(function (s, i) { return h("option", { value: i, text: s[0] }); })), to = h("select", {}, SIZES.map(function (s, i) { return h("option", { value: i, text: s[0], selected: i === 3 }); }));
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Pages", n]), h("label", {}, ["Start at", from]), h("label", {}, ["End at", to]), who, h("button", { class: "pm-btn pri", text: "Make the book (print / PDF)", onclick: function () {
          var k = Math.max(2, Math.min(40, +n.value || 12)), a = SIZES[+from.value], b = SIZES[Math.max(+from.value, +to.value)], base = Math.floor(Math.random() * 1e9), mazes = [];
          for (var i = 0; i < k; i++) { var f = i / (k - 1); mazes.push(make(Math.round(a[1] + (b[1] - a[1]) * f), Math.round(a[2] + (b[2] - a[2]) * f), base + i * 7919)); }
          var body = '<div style="text-align:center;padding-top:30vh"><h1 style="font-size:54px">The Maze Book</h1><p style="font-size:22px">' + (who.value ? "Made for " + A.esc(who.value) : "") + '</p><p class="muted">' + k + " mazes · answers at the back</p></div><div class=pb></div>";
          mazes.forEach(function (M, i) { body += "<h2>Maze " + (i + 1) + " of " + k + "</h2>" + svg(M, false, 20) + "<div class=pb></div>"; });
          body += "<h1>Answer key</h1><div style='display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px'>" + mazes.map(function (M, i) { return "<div><b>" + (i + 1) + "</b>" + svg(M, true, 20) + "</div>"; }).join("") + "</div>";
          A.print("Maze book", body, { margin: "10mm", delay: 900 });
        } })]), h("p", { class: "pm-muted", text: "Every book is different. Save it as a PDF from the print window to share or print later." }));
      } },
      { id: "speed", tier: 2, icon: "⏱️", title: "Speedrun splits", desc: "A split timer for your level runs with personal bests per level and a progress chart.", open: function (el) {
        var R = A.load("runs", []), lvl = h("input", { placeholder: "Level (e.g. 12)", style: { width: "120px" } }), disp = h("div", { style: { font: "800 56px/1 system-ui", fontVariantNumeric: "tabular-nums", textAlign: "center", margin: "10px 0" }, text: "0:00.00" }), t0 = 0, iv = null, splits = [], sp = h("div", { class: "pm-muted" }), chartBox = h("div");
        function fmt(ms) { return Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0") + "." + String(Math.floor(ms / 10) % 100).padStart(2, "0"); }
        function redraw() { chartBox.innerHTML = ""; var L = lvl.value.trim(), mine = R.filter(function (r) { return r.l === L; }); var best = mine.reduce(function (b, r) { return Math.min(b, r.ms); }, Infinity); chartBox.append(h("p", { text: L ? "Level " + L + " — personal best: " + (isFinite(best) ? fmt(best) : "none yet") + " · runs: " + mine.length : "Type a level to see its history." }), A.chart(mine.slice(-20).map(function (r) { return { x: new Date(r.t).toLocaleDateString(), y: Math.round(r.ms / 100) / 10 }; }), { unit: "s", label: "Run times" })); }
        el.append(h("div", { class: "pm-row" }, [lvl, h("button", { class: "pm-btn pri", text: "▶ Start", onclick: function () { t0 = performance.now(); splits = []; sp.textContent = ""; clearInterval(iv); iv = setInterval(function () { if (!disp.isConnected) return clearInterval(iv); disp.textContent = fmt(performance.now() - t0); }, 31); } }), h("button", { class: "pm-btn", text: "Split", onclick: function () { if (!iv) return; splits.push(performance.now() - t0); sp.textContent = splits.map(function (s, i) { return "#" + (i + 1) + " " + fmt(s); }).join(" · "); } }), h("button", { class: "pm-btn", text: "■ Finish & save", onclick: function () { if (!iv) return; clearInterval(iv); iv = null; var ms = performance.now() - t0; R.push({ l: lvl.value.trim() || "?", ms: ms, t: Date.now() }); A.save("runs", R); A.toast("Saved " + fmt(ms)); redraw(); } })]), disp, sp, chartBox);
        lvl.oninput = redraw; redraw();
      } }
    ]
  });
})();
