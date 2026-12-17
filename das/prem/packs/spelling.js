/* Spelling Bee Soldier — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  var SAMPLE = "because\nfriend\nbeautiful\nnecessary\nreceive\nseparate\nrhythm\nfavorite\nlibrary\nFebruary";
  function words(t) { return t.split(/[\n,;]+/).map(function (w) { return w.trim().toLowerCase(); }).filter(function (w) { return /^[a-z' -]{2,24}$/.test(w); }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function listBox() { var t = h("textarea", { text: A.load("lastList", SAMPLE), "aria-label": "Word list" }); t.oninput = function () { A.save("lastList", t.value); }; return t; }
  function speak(w) { try { var u = new SpeechSynthesisUtterance(w); u.rate = .8; u.lang = "en-US"; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (x) { A.toast("Speech isn't available in this browser."); } }
  function wordsearch(W, n) {
    var g = []; for (var i = 0; i < n; i++) g.push(new Array(n).fill(""));
    var dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]], placed = [];
    W.slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (w) { w = w.replace(/[^a-z]/g, "").toUpperCase(); if (w.length > n) return;
      for (var t = 0; t < 200; t++) { var d = dirs[Math.floor(Math.random() * dirs.length)], r = Math.floor(Math.random() * n), c = Math.floor(Math.random() * n), ok = true;
        for (var k = 0; k < w.length; k++) { var rr = r + d[0] * k, cc = c + d[1] * k; if (rr < 0 || rr >= n || cc < 0 || cc >= n || (g[rr][cc] && g[rr][cc] !== w[k])) { ok = false; break; } }
        if (ok) { for (k = 0; k < w.length; k++) g[r + d[0] * k][c + d[1] * k] = w[k]; placed.push(w); return; } } });
    for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) if (!g[a][b]) g[a][b] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
    return { g: g, placed: placed };
  }
  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#e8a10c",
    locks: [{ sel: 'a[href="#lists"]', tier: 1, name: "Custom word lists" }, { sel: 'a[href="#review"]', tier: 1, name: "Review" }, { sel: 'a[href="#notebook"]', tier: 1, name: "The word notebook" }, { sel: 'a[href="#mastery"]', tier: 1, name: "Mastery" }, { sel: 'a[href="#coach"]', tier: 1, name: "The coach" },
      { sel: 'a[href="#teach"]', tier: 2, name: "Parent & teacher tools" }, { sel: 'a[href="#stats"]', tier: 2, name: "Detailed stats" }, { sel: 'a[href="#party"]', tier: 2, name: "Party mode" }, { sel: 'a[href="#online"]', tier: 2, name: "Online play" }],
    routes: [{ test: /#(lists|review|notebook|mastery|coach)$/, tier: 1, name: "This page", back: function () { location.hash = "home"; } }, { test: /#(teach|stats|party|online)$/, tier: 2, name: "This page", back: function () { location.hash = "home"; } }],
    unlocks: [[1, "Custom word lists, review, word notebook, mastery and the coach"], [2, "Parent & teacher tools, detailed stats, party mode and online play"]],
    tools: [
      { id: "sheets", tier: 1, icon: "📄", title: "Worksheet maker", desc: "Word search, scrambles and missing letters from any list, with answer keys.", open: function (el) {
        var t = listBox(), kind = h("select", {}, [["ws", "Word search"], ["sc", "Scrambled words"], ["ml", "Missing letters"], ["all", "All three"]].map(function (x) { return h("option", { value: x[0], text: x[1] }); })), title = h("input", { value: "Spelling practice" });
        el.append(h("label", {}, ["Words (one per line)", t]), h("div", { class: "pm-row" }, [kind, title, h("button", { class: "pm-btn pri", text: "Print worksheet", onclick: function () {
          var W = words(t.value); if (W.length < 3) return A.toast("Add at least 3 words."); var out = "<h1>" + A.esc(title.value) + "</h1><p>Name: ____________________ Date: __________</p>", key = "";
          if (kind.value === "ws" || kind.value === "all") { var n = Math.max(10, Math.min(18, Math.max.apply(null, W.map(function (w) { return w.length; })) + 4)), r = wordsearch(W, n); out += "<h2>Word search</h2><table style='width:auto;margin:auto'>" + r.g.map(function (row) { return "<tr>" + row.map(function (c) { return "<td style='width:26px;height:26px;text-align:center;font:600 16px monospace'>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</table><p>Find: " + r.placed.join(" · ") + "</p>"; }
          if (kind.value === "sc" || kind.value === "all") { out += "<h2>Unscramble</h2><ol>" + W.map(function (w) { var s; do { s = shuffle(w.split("")).join(""); } while (s === w && w.length > 2); return "<li style='margin:8px 0'><b style='letter-spacing:.2em'>" + s.toUpperCase() + "</b> → ______________</li>"; }).join("") + "</ol>"; key += "<h2>Unscramble answers</h2><ol>" + W.map(function (w) { return "<li>" + w + "</li>"; }).join("") + "</ol>"; }
          if (kind.value === "ml" || kind.value === "all") { out += "<h2>Fill in the missing letters</h2><ol>" + W.map(function (w) { return "<li style='margin:8px 0;font:600 18px monospace;letter-spacing:.15em'>" + w.split("").map(function (c, i) { return i && i % 2 === 1 && /[a-z]/.test(c) ? "_" : c; }).join("") + "</li>"; }).join("") + "</ol>"; }
          A.print(title.value, out + (key ? '<div style="page-break-before:always"></div><h1>Answer key</h1>' + key : "")); } })]));
      } },
      { id: "test", tier: 1, icon: "🗣️", title: "Spoken spelling test", desc: "The app reads each word aloud, your child types it, and you get a score and a list to practice.", open: function (el) {
        var t = listBox(), box = h("div");
        el.append(h("label", {}, ["Words for the test", t]), h("button", { class: "pm-btn pri", text: "Start test", onclick: function () {
          var W = shuffle(words(t.value)), i = 0, res = []; if (!W.length) return A.toast("Add some words.");
          function q() { box.innerHTML = ""; if (i >= W.length) { var ok = res.filter(function (r) { return r[2]; }).length; box.append(h("div", { class: "pm-stat" }, [h("b", { text: ok + " / " + W.length }), h("span", { class: "pm-muted", text: "correct" })]), h("table", {}, [h("tr", {}, ["Word", "Typed", ""].map(function (x) { return h("th", { text: x }); }))].concat(res.map(function (r) { return h("tr", {}, [h("td", { text: r[0] }), h("td", { text: r[1] }), h("td", { text: r[2] ? "✅" : "❌" })]); })))); var miss = res.filter(function (r) { return !r[2]; }).map(function (r) { return r[0]; }); if (miss.length) box.append(h("button", { class: "pm-btn", text: "Practice the " + miss.length + " missed words", onclick: function () { t.value = miss.join("\n"); A.save("lastList", t.value); } })); var hist = A.load("tests", []); hist.push({ d: A.today(), n: W.length, ok: ok }); A.save("tests", hist); return; }
            var w = W[i], inp = h("input", { autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Type the word", style: { fontSize: "22px" } });
            box.append(h("p", { text: "Word " + (i + 1) + " of " + W.length }), h("div", { class: "pm-row" }, [h("button", { class: "pm-btn", text: "🔊 Say it again", onclick: function () { speak(w); } }), inp, h("button", { class: "pm-btn pri", text: "Next", onclick: function () { res.push([w, inp.value.trim(), inp.value.trim().toLowerCase() === w]); i++; q(); } })])); inp.onkeydown = function (e) { if (e.key === "Enter") inp.nextSibling.click(); }; setTimeout(function () { inp.focus(); speak(w); }, 200); }
          q(); } }), box);
      } },
      { id: "cert", tier: 2, icon: "🏅", title: "Certificates & award cards", desc: "Print a certificate for a spelling bee champion, a perfect test or a finished list.", open: function (el) {
        var who = h("input", { placeholder: "Student name" }), what = h("select", {}, ["Spelling Bee Champion", "Perfect Spelling Test", "Word List Master", "Most Improved Speller", "Super Speller of the Week"].map(function (x) { return h("option", { text: x }); })), by = h("input", { placeholder: "Presented by (teacher or parent)" });
        el.append(h("div", { class: "pm-row" }, [who, what, by]), h("button", { class: "pm-btn pri", text: "Print certificate", onclick: function () { if (!who.value) return A.toast("Add the student's name."); A.print("Certificate", "<div style='border:10px double #e8a10c;padding:50px 30px;text-align:center;font-family:Georgia,serif'><div style='font-size:60px'>🐝</div><h1 style='font-size:40px'>" + A.esc(what.value) + "</h1><p style='font-size:18px'>is proudly awarded to</p><div style='font-size:44px;font-style:italic;margin:16px 0'>" + A.esc(who.value) + "</div><p>" + new Date().toLocaleDateString(undefined, { dateStyle: "long" }) + "</p><p style='margin-top:40px'>______________________<br>" + A.esc(by.value || "Signature") + "</p></div>", { css: "*{-webkit-print-color-adjust:exact;print-color-adjust:exact}" }); } }));
      } },
      { id: "progress", tier: 2, icon: "📈", title: "Test history & report", desc: "Scores from every spoken test over time, printable for parents or teachers.", open: function (el) {
        var H = A.load("tests", []); if (!H.length) { el.append(h("p", { text: "Take a spoken spelling test and results will show here." })); return; }
        el.append(A.chart(H.slice(-20).map(function (x) { return { x: x.d.slice(5), y: Math.round(x.ok / x.n * 100) }; }), { unit: "%", max: 100, label: "Scores" }), h("button", { class: "pm-btn", text: "🖨️ Print report", onclick: function () { A.print("Spelling report", "<h1>Spelling test report</h1><table><tr><th>Date</th><th>Words</th><th>Correct</th><th>Score</th></tr>" + H.map(function (x) { return "<tr><td>" + x.d + "</td><td>" + x.n + "</td><td>" + x.ok + "</td><td>" + Math.round(x.ok / x.n * 100) + "%</td></tr>"; }).join("") + "</table>"); } }));
      } }
    ]
  });
})();
