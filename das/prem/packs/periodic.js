/* Periodic Table — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  function els() { try { return typeof ELEMENTS !== "undefined" ? ELEMENTS : []; } catch (x) { return []; } }
  function pos(e) { // [row, col] in the 18-column layout with f-block rows 9-10
    if (e.z >= 57 && e.z <= 71) return [9, e.z - 57 + 3];
    if (e.z >= 89 && e.z <= 103) return [10, e.z - 89 + 3];
    return [e.p, e.g || 3];
  }
  var CATC = { "Alkali metals": "#ff8a80", "Alkaline earth metals": "#ffd180", "Transition metals": "#ffe57f", "Post-transition metals": "#b9f6ca", "Metalloids": "#a7ffeb", "Nonmetals": "#80d8ff", "Reactive nonmetals": "#80d8ff", "Halogens": "#b388ff", "Noble gases": "#f8bbd0", "Lanthanides": "#ccff90", "Actinides": "#ffccbc" };
  function pick(cat, from, to) { return els().filter(function (e) { return e.z >= from && e.z <= to && (!cat || e.cat === cat); }); }
  function cats() { return els().reduce(function (a, e) { if (a.indexOf(e.cat) < 0) a.push(e.cat); return a; }, []); }
  function filters() { var cat = h("select", {}, [h("option", { value: "", text: "All groups" })].concat(cats().map(function (c) { return h("option", { text: c }); }))), from = h("input", { type: "number", value: 1, min: 1, max: 118, style: { width: "70px" } }), to = h("input", { type: "number", value: 36, min: 1, max: 118, style: { width: "70px" } }); return { cat: cat, from: from, to: to, row: [h("label", {}, ["Group", cat]), h("label", {}, ["From Z", from]), h("label", {}, ["To Z", to])], get: function () { return pick(cat.value, +from.value, +to.value); } }; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#2e7d6b",
    locks: [{ sel: '[data-page="trends"]', tier: 1, name: "Periodic trends" }, { sel: '[data-page="timeline"]', tier: 1, name: "The discovery timeline" }, { sel: '[data-page="compare"]', tier: 1, name: "Element compare" }, { sel: '[data-page="nuclides"]', tier: 2, name: "The chart of nuclides" }, { sel: '[data-page="data"]', tier: 2, name: "The data explorer" }],
    routes: [{ test: function (u) { return /#\/(trends|timeline|compare)\b/.test(u); }, tier: 1, name: "This page", back: function () { location.hash = "#/table"; } }, { test: function (u) { return /#\/(nuclides|data)\b/.test(u); }, tier: 2, name: "This page", back: function () { location.hash = "#/table"; } }],
    unlocks: [[1, "Periodic trends, discovery timeline and element compare"], [2, "Chart of nuclides and the full data explorer"]],
    tools: [
      { id: "flash", tier: 1, icon: "🃏", title: "Printable flashcards", desc: "Double-sided element flashcards for any range or group — symbol on the front, name, number, mass and configuration on the back.", open: function (el) {
        var F = filters();
        el.append(h("div", { class: "pm-row" }, F.row.concat([h("button", { class: "pm-btn pri", text: "Print flashcards", onclick: function () {
          var E = F.get(); if (!E.length) return A.toast("No elements in that range.");
          var pages = []; for (var i = 0; i < E.length; i += 12) pages.push(E.slice(i, i + 12));
          var body = pages.map(function (pg) { var back = pg.slice(); var rows = []; for (var r = 0; r < back.length; r += 3) rows.push(back.slice(r, r + 3).reverse()); // mirror each row for double-sided printing
            return '<div class="g">' + pg.map(function (e) { return '<div class="c" style="background:' + (CATC[e.cat] || "#eee") + '"><div class="s">' + e.s + "</div></div>"; }).join("") + '</div><div class="pb"></div><div class="g">' + [].concat.apply([], rows).map(function (e) { return '<div class="c b"><b>' + e.n + "</b><br>Atomic number " + e.z + "<br>Mass " + e.w + "<br>" + A.esc(e.cat) + "<br><small>" + A.esc(e.ec || "") + "</small></div>"; }).join("") + '</div><div class="pb"></div>'; }).join("");
          A.print("Element flashcards", body, { css: ".g{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:62mm}.c{border:1px dashed #999;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}.s{font:800 64px system-ui}.b{font-size:14px;line-height:1.6}.brand{display:none}", margin: "8mm" });
        } })])), h("p", { class: "pm-muted", text: "Print double-sided, flipping on the long edge; backs are mirrored so they line up." }));
      } },
      { id: "quiz", tier: 1, icon: "📝", title: "Worksheet generator", desc: "Make printable quizzes with an answer key: symbol ↔ name, atomic numbers, masses and groups.", open: function (el) {
        var F = filters(), n = h("input", { type: "number", value: 20, min: 5, max: 60, style: { width: "70px" } }), kind = h("select", {}, [["s2n", "Symbol → name"], ["n2s", "Name → symbol"], ["z", "Name → atomic number"], ["cat", "Name → group"], ["mix", "Mixed"]].map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
        el.append(h("div", { class: "pm-row" }, F.row.concat([h("label", {}, ["Questions", n]), h("label", {}, ["Type", kind]), h("button", { class: "pm-btn pri", text: "Print worksheet + key", onclick: function () {
          var E = shuffle(F.get()).slice(0, +n.value); if (!E.length) return A.toast("No elements in that range.");
          var Q = E.map(function (e, i) { var k = kind.value === "mix" ? ["s2n", "n2s", "z", "cat"][i % 4] : kind.value; return k === "s2n" ? ["What element has the symbol <b>" + e.s + "</b>?", e.n] : k === "n2s" ? ["What is the symbol for <b>" + e.n + "</b>?", e.s] : k === "z" ? ["What is the atomic number of <b>" + e.n + "</b>?", e.z] : ["Which group or family is <b>" + e.n + "</b> in?", e.cat]; });
          var name = "<p>Name: ________________________ &nbsp; Date: ____________ &nbsp; Score: ____ / " + Q.length + "</p>";
          A.print("Element worksheet", "<h1>Elements worksheet</h1>" + name + "<ol>" + Q.map(function (q) { return "<li style='margin:10px 0'>" + q[0] + "<br>_______________________</li>"; }).join("") + '</ol><div class="pb"></div><h1>Answer key</h1><ol>' + Q.map(function (q) { return "<li>" + A.esc(String(q[1])) + "</li>"; }).join("") + "</ol>");
        } })])));
      } },
      { id: "cards", tier: 2, icon: "🪪", title: "Element info cards", desc: "Big, beautiful one-per-page element profiles to print for a classroom wall or a science fair.", open: function (el) {
        var F = filters(); F.to.value = 10;
        el.append(h("div", { class: "pm-row" }, F.row.concat([h("button", { class: "pm-btn pri", text: "Print cards", onclick: function () {
          var E = F.get(); if (!E.length) return A.toast("No elements in that range.");
          A.print("Element cards", E.map(function (e) { var rows = [["Atomic number", e.z], ["Atomic mass", e.w], ["Group / family", e.cat], ["Period", e.p], ["Block", e.b], ["Electron configuration", e.ec], ["Electrons per shell", (e.sh || []).join(", ")], ["Atomic radius", e.ar ? e.ar + " pm" : ""]].filter(function (r) { return r[1] !== undefined && r[1] !== ""; });
            return '<div class="tile" style="background:' + (CATC[e.cat] || "#eee") + '"><div class="z">' + e.z + '</div><div class="s">' + e.s + '</div><div class="n">' + e.n + '</div></div><table>' + rows.map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + A.esc(String(r[1])) + "</td></tr>"; }).join("") + '</table><div class="pb"></div>'; }).join(""), { css: ".tile{width:110mm;height:110mm;margin:10mm auto;border:4px solid #111;border-radius:10mm;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;-webkit-print-color-adjust:exact;print-color-adjust:exact}.z{position:absolute;top:6mm;left:8mm;font:700 28px system-ui}.s{font:800 150px/1 system-ui}.n{font:600 32px system-ui}td,th{font-size:16px}" });
        } })])));
      } },
      { id: "poster", tier: 2, icon: "🗺️", title: "Custom table poster", desc: "Print the full periodic table colored the way you want — by group, block, mass or radius — on one landscape page.", open: function (el) {
        var by = h("select", {}, [["cat", "Group / family"], ["b", "Block (s, p, d, f)"], ["w", "Atomic mass (heat map)"], ["ar", "Atomic radius (heat map)"]].map(function (o) { return h("option", { value: o[0], text: o[1] }); })), ttl = h("input", { value: "Periodic Table of the Elements" });
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Color by", by]), h("label", {}, ["Title", ttl]), h("button", { class: "pm-btn pri", text: "Print poster", onclick: function () {
          var E = els(), k = by.value, vals = E.map(function (e) { return +e[k] || 0; }).filter(Boolean), mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), BC = { s: "#ff8a80", p: "#ffe57f", d: "#80d8ff", f: "#ccff90" };
          function col(e) { if (k === "cat") return CATC[e.cat] || "#eee"; if (k === "b") return BC[e.b] || "#eee"; var v = +e[k]; if (!v) return "#eee"; var t = (v - mn) / (mx - mn); return "hsl(" + Math.round(220 - 220 * t) + ",85%,72%)"; }
          var cells = E.map(function (e) { var p = pos(e); return '<div class="c" style="grid-row:' + p[0] + ";grid-column:" + p[1] + ";background:" + col(e) + '"><i>' + e.z + "</i><b>" + e.s + "</b><small>" + e.n + "</small></div>"; }).join("");
          var leg = k === "cat" ? Object.keys(CATC).map(function (c) { return '<span style="background:' + CATC[c] + '">' + c + "</span>"; }).join("") : k === "b" ? Object.keys(BC).map(function (c) { return '<span style="background:' + BC[c] + '">' + c + "-block</span>"; }).join("") : "<span style='background:hsl(220,85%,72%)'>low</span><span style='background:hsl(0,85%,72%)'>high</span>";
          A.print(ttl.value, "<h1 style='text-align:center'>" + A.esc(ttl.value) + "</h1><div class='t'>" + cells + "</div><div class='leg'>" + leg + "</div>", { width: "100%", margin: "7mm", css: "@page{size:landscape}.t{display:grid;grid-template-columns:repeat(18,1fr);grid-template-rows:repeat(7,auto) 8px repeat(2,auto);gap:2px}.c{border:1px solid #555;padding:2px;min-height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}.c i{font-size:8px;align-self:flex-start;font-style:normal}.c b{font-size:15px}.c small{font-size:6.5px;line-height:1}.leg{margin-top:8px;display:flex;flex-wrap:wrap;gap:6px}.leg span{padding:2px 8px;border-radius:4px;font-size:10px;-webkit-print-color-adjust:exact;print-color-adjust:exact}" });
        } })]));
      } }
    ]
  });
})();
