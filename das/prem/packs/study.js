/* Study Helper — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  function decks() { try { return S.decks || []; } catch (x) { return []; } }
  function deckPick(multi) { var D = decks(); if (multi) { var wrap = h("div", { class: "pm-row" }); D.forEach(function (d) { wrap.append(h("label", { style: { flexDirection: "row", alignItems: "center", gap: "4px" } }, [h("input", { type: "checkbox", value: d.id, checked: D.length < 4 }), d.title + " (" + d.cards.length + ")"])); }); wrap.val = function () { return [].slice.call(wrap.querySelectorAll("input:checked")).map(function (i) { return D.filter(function (d) { return d.id === i.value; })[0]; }); }; if (!D.length) wrap.append(h("p", { class: "pm-muted", text: "Create a study set first." })); return wrap; }
    var s = h("select", { "aria-label": "Study set" }, D.map(function (d) { return h("option", { value: d.id, text: d.title + " (" + d.cards.length + " cards)" }); })); s.val = function () { return D.filter(function (d) { return d.id === s.value; })[0]; }; return s; }
  function plain(x) { return String(x == null ? "" : x).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lvl(c) { try { return level(c); } catch (x) { return 0; } }

  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#6b4eff",
    locks: [{ sel: 'button.nav[data-v="quizzes"]', tier: 1, name: "The quiz builder" }, { sel: 'button.nav[data-v="planner"]', tier: 1, name: "The study planner" }, { sel: 'button.nav[data-v="stats"]', tier: 1, name: "Progress reports" },
      { sel: 'button.nav[data-v="classes"]', tier: 2, name: "Classes" }, { sel: 'button.nav[data-v="live"]', tier: 2, name: "Live & games" }],
    unlocks: [[1, "Quiz builder, study planner and progress reports"], [2, "Classes and Live & games"]],
    tools: [
      { id: "print", tier: 1, icon: "🃏", title: "Printable flashcards", desc: "Double-sided cards to cut out: terms on the front, answers lined up on the back.", open: function (el) {
        var dp = deckPick(), per = h("select", {}, [[8, "8 per page"], [12, "12 per page"], [20, "20 per page"]].map(function (x) { return h("option", { value: x[0], text: x[1] }); }));
        el.append(h("div", { class: "pm-row" }, [dp, per]), h("button", { class: "pm-btn pri", text: "Print cards", onclick: function () { var d = dp.val(); if (!d) return A.toast("Create a study set first."); var n = +per.value, cols = n === 20 ? 4 : n === 12 ? 3 : 2, C = d.cards, pages = "";
          for (var i = 0; i < C.length; i += n) { var grp = C.slice(i, i + n), front = grp.map(function (c) { return "<div class=k><b>" + A.esc(plain(c.t)) + "</b></div>"; }), back = [];
            for (var r = 0; r < Math.ceil(grp.length / cols); r++) { var row = grp.slice(r * cols, r * cols + cols).map(function (c) { return "<div class=k>" + A.esc(plain(c.d)) + "</div>"; }); while (row.length < cols) row.push("<div class=k style='border:0'></div>"); back = back.concat(row.reverse()); }
            pages += '<div class="g pb">' + front.join("") + '</div><div class="g pb">' + back.join("") + "</div>"; }
          A.print(d.title, pages, { css: ".g{display:grid;grid-template-columns:repeat(" + cols + ",1fr);gap:0}.k{border:1px dashed #aaa;height:" + (n === 8 ? "62mm" : n === 12 ? "62mm" : "48mm") + ";display:flex;align-items:center;justify-content:center;text-align:center;padding:4mm;font-size:" + (n === 20 ? 11 : 14) + "px;overflow:hidden}", margin: "8mm" }); } }), h("p", { class: "pm-muted", text: "Print double-sided with “flip on long edge”." }));
      } },
      { id: "test", tier: 1, icon: "📝", title: "Practice test generator", desc: "A printable test with multiple choice, true/false and written questions, plus an answer key.", open: function (el) {
        var dp = deckPick(), n = h("input", { type: "number", min: 5, max: 100, value: 20, style: { width: "80px" } }), mc = h("input", { type: "checkbox", checked: true }), tf = h("input", { type: "checkbox", checked: true }), wr = h("input", { type: "checkbox", checked: true });
        el.append(h("div", { class: "pm-row" }, [dp, h("label", {}, ["Questions", n])]), h("div", { class: "pm-row" }, [[mc, "Multiple choice"], [tf, "True / false"], [wr, "Written"]].map(function (x) { return h("label", { style: { flexDirection: "row", alignItems: "center", gap: "4px" } }, x); })),
          h("button", { class: "pm-btn pri", text: "Create test", onclick: function () { var d = dp.val(); if (!d || d.cards.length < 4) return A.toast("Choose a set with at least 4 cards."); var kinds = [mc.checked && "mc", tf.checked && "tf", wr.checked && "wr"].filter(Boolean); if (!kinds.length) return A.toast("Pick at least one question type.");
            var C = shuffle(d.cards).slice(0, Math.min(+n.value, d.cards.length)), Q = "", K = "";
            C.forEach(function (c, i) { var k = kinds[i % kinds.length], ans = plain(c.d);
              if (k === "mc") { var opts = shuffle([ans].concat(shuffle(d.cards.filter(function (x) { return x !== c; })).slice(0, 3).map(function (x) { return plain(x.d); }))); Q += "<p><b>" + (i + 1) + ". " + A.esc(plain(c.t)) + "</b><br>" + opts.map(function (o, j) { return "&nbsp;&nbsp;" + "ABCD"[j] + ") " + A.esc(o); }).join("<br>") + "</p>"; K += "<li>" + "ABCD"[opts.indexOf(ans)] + "</li>"; }
              else if (k === "tf") { var tru = Math.random() < .5, shown = tru ? ans : plain(shuffle(d.cards.filter(function (x) { return x !== c; }))[0].d); Q += "<p><b>" + (i + 1) + ". True or false:</b> " + A.esc(plain(c.t)) + " — " + A.esc(shown) + "<br>&nbsp;&nbsp;☐ True &nbsp; ☐ False</p>"; K += "<li>" + (tru ? "True" : "False — " + A.esc(ans)) + "</li>"; }
              else { Q += "<p><b>" + (i + 1) + ". " + A.esc(plain(c.t)) + "</b></p><div style='border-bottom:1px solid #999;height:26px;margin-bottom:10px'></div>"; K += "<li>" + A.esc(ans) + "</li>"; } });
            A.print(d.title + " test", "<h1>" + A.esc(d.title) + " · Practice test</h1><p>Name: ______________________ &nbsp; Date: ____________ &nbsp; Score: ____ / " + C.length + "</p>" + Q + '<div style="page-break-before:always"></div><h1>Answer key</h1><ol>' + K + "</ol>"); } }));
      } },
      { id: "exam", tier: 1, icon: "📅", title: "Exam countdown calendar", desc: "Spaced review sessions from today until each exam, added to your calendar.", open: function (el) {
        var ex = []; try { ex = (P().exams || []).filter(function (e) { return e.date >= A.today(); }); } catch (x) { /* ignore */ }
        var name = h("input", { placeholder: "Exam name" }), date = h("input", { type: "date" }), time = h("input", { type: "time", value: "18:00" }), out = h("div", { class: "pm-list" });
        function draw() { out.innerHTML = ""; if (!ex.length) out.append(h("p", { class: "pm-muted", text: "Add an exam here or in the Planner." })); ex.forEach(function (e) { var days = Math.ceil((new Date(e.date + "T12:00") - Date.now()) / 864e5); out.append(h("div", { class: "pm-item" }, [h("div", {}, [h("b", { text: e.name }), h("div", { class: "pm-muted", text: e.date + " · " + days + " days left" })]), h("button", { class: "pm-btn sm pri", text: "📅 Add study sessions", onclick: function () {
          var ses = [], t = time.value.split(":"), gaps = [1, 2, 4, 7, 12, 18, 25, 35, 50]; gaps.forEach(function (g) { var d = new Date(e.date + "T12:00"); d.setDate(d.getDate() - g); if (d > new Date()) { d.setHours(+t[0], +t[1], 0, 0); ses.push({ start: d, end: new Date(+d + 45 * 60000), title: "📚 Review for " + e.name, desc: g + " days before the exam", alarm: 10 }); } });
          var ed = new Date(e.date + "T09:00"); ses.push({ start: ed, title: "🎯 " + e.name, alarm: 120, end: new Date(+ed + 2 * 36e5) }); A.ics(ses, "study-" + e.name.replace(/\W+/g, "-")); A.toast(ses.length + " events in your calendar file."); } })])); }); }
        el.append(h("div", { class: "pm-row" }, [name, date, h("label", {}, ["Study time", time]), h("button", { class: "pm-btn", text: "Add exam", onclick: function () { if (!name.value || !date.value) return A.toast("Name and date, please."); var e = { id: Date.now().toString(36), name: name.value, date: date.value, decks: [] }; ex.push(e); try { P().exams.push(e); saveProfile(); } catch (x) { /* ignore */ } name.value = ""; draw(); } })]), out); draw();
      } },
      { id: "guide", tier: 2, icon: "📑", title: "Study guide PDF", desc: "A dense two-column study guide from any sets, ready to print or save.", open: function (el) {
        var dp = deckPick(true), weak = h("input", { type: "checkbox" });
        el.append(dp, h("label", { style: { flexDirection: "row", alignItems: "center", gap: "6px" } }, [weak, "Only cards I haven't mastered"]), h("button", { class: "pm-btn pri", text: "Create study guide", onclick: function () { var D = dp.val(); if (!D.length) return A.toast("Choose at least one set.");
          A.print("Study guide", "<h1>Study guide</h1>" + D.map(function (d) { var C = d.cards.filter(function (c) { return !weak.checked || lvl(c) < 2; }); return "<h2>" + A.esc(d.title) + " <span class=muted>(" + C.length + ")</span></h2><div class=two>" + C.map(function (c) { return "<p><b>" + A.esc(plain(c.t)) + "</b> — " + A.esc(plain(c.d)) + "</p>"; }).join("") + "</div>"; }).join(""), { css: ".two{columns:2;column-gap:8mm;font-size:12px}.two p{margin:0 0 5px;break-inside:avoid}", margin: "10mm" }); } }));
      } },
      { id: "plan", tier: 2, icon: "🗺️", title: "Spaced study plan", desc: "Daily new-card and review targets so every set is mastered by your deadline.", open: function (el) {
        var dp = deckPick(true), by = h("input", { type: "date" }), out = h("div");
        el.append(dp, h("div", { class: "pm-row" }, [h("label", {}, ["Master everything by", by]), h("button", { class: "pm-btn pri", text: "Make my plan", onclick: function () {
          var D = dp.val(); if (!D.length || !by.value) return A.toast("Choose sets and a date."); var days = Math.ceil((new Date(by.value + "T12:00") - Date.now()) / 864e5); if (days < 2) return A.toast("Pick a date at least 2 days away.");
          var todo = 0; D.forEach(function (d) { d.cards.forEach(function (c) { if (lvl(c) < 2) todo++; }); }); var learnDays = Math.max(1, days - Math.min(5, Math.floor(days / 4))), perDay = Math.ceil(todo / learnDays);
          var rows = ""; for (var i = 0; i < days; i++) { var d = new Date(); d.setDate(d.getDate() + i); rows += "<tr><td>" + d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) + "</td><td>" + (i < learnDays ? perDay + " new / weak cards" : "Final review only") + "</td><td>" + (i < 1 ? "—" : "≈ " + Math.min(todo, perDay * Math.min(i, 4)) + " reviews") + "</td><td>☐</td></tr>"; }
          out.innerHTML = ""; out.append(h("div", { class: "pm-row" }, [["Cards to master", todo], ["Days", days], ["New per day", perDay]].map(function (s) { return h("div", { class: "pm-stat" }, [h("b", { text: s[1] }), h("span", { class: "pm-muted", text: s[0] })]); })), h("button", { class: "pm-btn", text: "🖨️ Print plan", onclick: function () { A.print("Study plan", "<h1>Study plan</h1><p>" + D.map(function (d) { return A.esc(d.title); }).join(", ") + " · by " + by.value + "</p><table><tr><th>Day</th><th>Learn</th><th>Review</th><th>Done</th></tr>" + rows + "</table>"); } }),
            h("button", { class: "pm-btn", text: "Set " + perDay + " new cards a day in Settings", onclick: function () { try { P().newPerDay = perDay; saveProfile(); A.toast("Daily new-card limit set to " + perDay + "."); } catch (x) { A.toast("Open Settings to change it."); } } }));
        } })]), out);
      } },
      { id: "csv", tier: 2, icon: "🔁", title: "Import & export sets (CSV)", desc: "Bring in sets from spreadsheets or other flashcard apps, or back up your sets.", open: function (el) {
        var dp = deckPick();
        el.append(h("div", { class: "pm-sec", text: "Export" }), h("div", { class: "pm-row" }, [dp, h("button", { class: "pm-btn", text: "Download CSV", onclick: function () { var d = dp.val(); if (!d) return; A.download(d.title.replace(/\W+/g, "-") + ".csv", A.csv([["term", "definition"]].concat(d.cards.map(function (c) { return [plain(c.t), plain(c.d)]; }))), "text/csv"); } })]),
          h("div", { class: "pm-sec", text: "Import" }), h("p", { class: "pm-muted", text: "A CSV or tab-separated file with the term in the first column and the definition in the second (Quizlet and Anki text exports work)." }),
          h("button", { class: "pm-btn pri", text: "Choose file", onclick: function () { A.pickFile(".csv,.txt,.tsv,text/plain,text/csv", true).then(function (f) { if (!f) return; var txt = f.data, rows = /\t/.test(txt.split("\n")[0]) ? txt.split(/\r?\n/).map(function (l) { return l.split("\t"); }) : A.parseCSV(txt); if (rows[0] && /^term$/i.test((rows[0][0] || "").trim())) rows.shift(); rows = rows.filter(function (r) { return r[0] && r[1]; });
            if (!rows.length) return A.toast("No term/definition pairs found."); try { var d = mkDeck(f.name.replace(/\.\w+$/, ""), []); rows.forEach(function (r) { d.cards.push(newCard(r[0].trim(), r[1].trim())); }); S.decks.push(d); Store.deck(d); A.close(); go("deck", { id: d.id }); A.toast("Imported " + rows.length + " cards."); } catch (x) { A.toast("Import failed: " + x.message); } }); } }));
      } },
      { id: "weak", tier: 2, icon: "🎯", title: "Weak spots report", desc: "The cards you miss most across every set, ready to drill.", open: function (el) {
        var all = []; decks().forEach(function (d) { d.cards.forEach(function (c) { var miss = (c.st && (c.st.w || c.st.m || 0)) || 0, ok = (c.st && (c.st.r || c.st.s || 0)) || 0; all.push({ d: d, c: c, l: lvl(c), miss: miss, ok: ok }); }); });
        all.sort(function (a, b) { return (a.l - b.l) || (b.miss - a.miss); }); var W = all.filter(function (x) { return x.l < 2; }).slice(0, 60);
        if (!W.length) { el.append(h("p", { text: all.length ? "🎉 Everything is mastered." : "Study a few sets first." })); return; }
        el.append(h("p", { class: "pm-muted", text: W.length + " cards to focus on." }), h("table", {}, [h("tr", {}, ["Set", "Term", "Definition", "Missed"].map(function (x) { return h("th", { text: x }); }))].concat(W.map(function (x) { return h("tr", {}, [x.d.title, plain(x.c.t), plain(x.c.d).slice(0, 120), x.miss].map(function (v) { return h("td", { text: v }); })); }))),
          h("button", { class: "pm-btn pri", text: "Drill these cards now", onclick: function () { try { A.close(); go("study", { mode: "flash", virt: { id: "weak", title: "Weak spots", cards: W.map(function (x) { return x.c; }) } }); } catch (x) { A.toast("Open a set to study."); } } }));
      } }
    ]
  });
})();
