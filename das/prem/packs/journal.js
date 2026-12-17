/* UltimaJournal — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  var STOP = "the a an and or but if of to in on at for with is are was were be been it its i me my we our you your he she they them this that these those as so not no do did does have has had just very really can could would should will from by about into than then there here what when who how all any some more most out up down over again also too only own same such get got go going one am".split(" ");
  function entries() { try { return (typeof live === "function" ? live() : []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }); } catch (x) { return []; } }
  function txt(e) { return (e.text || (e.html || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(); }
  function words(e) { var t = txt(e); return t ? t.split(" ").length : 0; }
  function moodCol(m) { return ["#3a3f5c", "#e5484d", "#f76b15", "#ffc53d", "#46a758", "#0090ff"][Math.max(0, Math.min(5, m || 0))]; }
  function moodName(m) { try { return MOODS[m - 1] && (MOODS[m - 1].name || MOODS[m - 1][1] || MOODS[m - 1].label) || ""; } catch (x) { return ""; } }
  function day(e) { return (e.date || "").slice(0, 10); }
  function years() { var y = {}; entries().forEach(function (e) { y[day(e).slice(0, 4)] = 1; }); var a = Object.keys(y).sort().reverse(); return a.length ? a : [String(new Date().getFullYear())]; }
  function yearSelect(onch) { var s = h("select", { "aria-label": "Year" }, years().map(function (y) { return h("option", { value: y, text: y }); })); s.onchange = function () { onch(s.value); }; return s; }
  function entryHTML(e, photos) {
    var imgs = "";
    if (photos && e.media && e.media.length) { try { imgs = e.media.slice(0, 4).map(function (id) { var m = ST.media[id]; var src = m && (typeof mediaSrc === "function" ? mediaSrc(m) : m.url || m.data); return src ? '<img src="' + src + '" style="max-width:48%;max-height:220px;margin:4px;border-radius:6px">' : ""; }).join(""); } catch (x) { /* ignore */ } }
    return '<div class="ent"><div class="d">' + new Date(e.date).toLocaleString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }) + (e.mood ? " · mood: " + A.esc(moodName(e.mood) || e.mood + "/5") : "") + '</div>' + (e.title ? "<h3>" + A.esc(e.title) + "</h3>" : "") + '<div class="b">' + (e.html || A.esc(txt(e))) + "</div>" + (imgs ? '<div>' + imgs + "</div>" : "") + ((e.tags || []).length ? '<div class="muted">#' + e.tags.map(A.esc).join(" #") + "</div>" : "") + "</div>";
  }
  var ENT_CSS = ".ent{margin:0 0 22px;break-inside:avoid}.ent .d{color:#8a6d3b;font-size:12px;letter-spacing:.04em;text-transform:uppercase}.ent h3{margin:4px 0;font-family:Georgia,serif}.ent .b{font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.7}.ent .b img{max-width:100%}";
  function range(el, cb) {
    var y = new Date().getFullYear(), from = h("input", { type: "date", value: y + "-01-01" }), to = h("input", { type: "date", value: A.today() });
    el.appendChild(h("div", { class: "pm-row" }, [h("label", {}, ["From", from]), h("label", {}, ["To", to])]));
    return function () { return entries().filter(function (e) { var d = day(e); return d >= from.value && d <= to.value; }); };
  }

  var COVERS = {
    "Cognac leather": "radial-gradient(circle at 30% 20%,#a0522d,#5a2a12 70%)", "Midnight leather": "radial-gradient(circle at 30% 20%,#2c3e66,#0b1226 70%)",
    "Emerald leather": "radial-gradient(circle at 30% 20%,#2e7d5b,#0d3324 70%)", "Burgundy leather": "radial-gradient(circle at 30% 20%,#8b1e3f,#3d0718 70%)",
    "Gold foil": "linear-gradient(135deg,#7a5b17,#f5d27a 30%,#a77b1d 55%,#ffe7a3 75%,#7a5b17)", "Carrara marble": "linear-gradient(120deg,#f4f4f2 0%,#e6e6e3 40%,#cfcfcc 41%,#f4f4f2 43%,#ececea 70%,#bdbdba 71%,#f4f4f2 73%)",
    "Black & gold": "linear-gradient(160deg,#0c0c0c 60%,#c9a24a 61%,#0c0c0c 64%)", "Rose linen": "repeating-linear-gradient(45deg,#e8b4b8 0 2px,#f2c9cc 2px 4px)",
    "Navy linen": "repeating-linear-gradient(45deg,#1f2d4d 0 2px,#283a61 2px 4px)", "Ivory pearl": "radial-gradient(circle at 40% 30%,#fffdf7,#e9e2d0 75%)"
  };

  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#b4532a", fabStyle: "left:auto;right:max(14px,env(safe-area-inset-right));bottom:max(76px,env(safe-area-inset-bottom))",
    locks: [
      { sel: "button.nav[data-v=insights]", tier: 1, name: "Insights" }, { sel: "button.nav[data-v=gratitude]", tier: 1, name: "The gratitude feed" },
      { sel: "button.nav[data-v=graph]", tier: 1, name: "The memory graph" }, { sel: "button.nav[data-v=programs]", tier: 1, name: "Guided programs" },
      { sel: "button.nav[data-v=letters]", tier: 1, name: "Future letters" }, { sel: "button.nav[data-v=media]", tier: 1, name: "The media library" },
      { sel: "button.nav[data-v=places]", tier: 1, name: "The places map" }, { sel: "#thBtn", tier: 1, name: "The therapist summary" },
      { sel: "button.nav[data-v=habits]", tier: 2, name: "Habits & health" }, { sel: "button.nav[data-v=bujo]", tier: 2, name: "The bullet journal" },
      { sel: "button.nav[data-v=goals]", tier: 2, name: "Goals & vision" }, { sel: "button.nav[data-smartv]", tier: 2, name: "Smart views", nobadge: true }
    ],
    routes: [{ test: /#(insights|gratitude|graph|programs|letters|media|places)\b/, tier: 1, name: "This page", back: function () { try { go("today"); } catch (x) { /* ignore */ } } },
      { test: /#(habits|bujo|goals)\b/, tier: 2, name: "This page", back: function () { try { go("today"); } catch (x) { /* ignore */ } } }],
    unlocks: [[1, "Insights, gratitude feed, memory graph, guided programs, future letters, media library, places map and the therapist summary"], [2, "Habits & health tracker, bullet journal, goals & vision board and smart views"]],
    tools: [
      { id: "pixels", tier: 1, icon: "🟩", title: "Year in Pixels", desc: "Every day of the year colored by your mood.", open: function (el) {
        var box = h("div");
        function draw(y) {
          var by = {}; entries().forEach(function (e) { if (day(e).slice(0, 4) === y && e.mood) (by[day(e)] = by[day(e)] || []).push(e.mood); });
          var html = '<div style="display:grid;grid-template-columns:40px repeat(31,1fr);gap:3px;font-size:11px;color:#b9bdd6">';
          html += "<div></div>" + Array.from({ length: 31 }, function (_, i) { return '<div style="text-align:center">' + (i + 1) + "</div>"; }).join("");
          for (var m = 0; m < 12; m++) {
            html += "<div>" + new Date(2000, m, 1).toLocaleString(undefined, { month: "short" }) + "</div>";
            for (var d = 1; d <= 31; d++) {
              var dt = new Date(+y, m, d), k = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
              if (dt.getMonth() !== m) { html += "<div></div>"; continue; }
              var v = by[k], avg = v ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) : 0;
              html += '<div title="' + k + (avg ? " · " + A.esc(moodName(avg) || avg) : "") + '" style="aspect-ratio:1;border-radius:3px;background:' + (avg ? moodCol(avg) : "rgba(255,255,255,.07)") + '"></div>';
            }
          }
          box.innerHTML = html + "</div>";
          var n = Object.keys(by).length; box.appendChild(h("p", { class: "pm-muted", text: n + " days with a mood in " + y + "." }));
          box.appendChild(h("div", { class: "pm-row" }, [1, 2, 3, 4, 5].map(function (m) { return h("span", { class: "pm-muted" }, [h("span", { style: { display: "inline-block", width: "12px", height: "12px", borderRadius: "3px", background: moodCol(m), marginRight: "4px" } }), moodName(m) || m]); })));
        }
        var sel = yearSelect(draw); el.append(h("div", { class: "pm-row" }, [sel, h("button", { class: "pm-btn sm", text: "🖨️ Print", onclick: function () { A.print("Year in Pixels " + sel.value, "<h1>Year in Pixels · " + sel.value + "</h1>" + box.innerHTML.replace(/rgba\(255,255,255,.07\)/g, "#eee").replace(/#b9bdd6/g, "#555")); } })]), box); draw(sel.value);
      } },
      { id: "stats", tier: 1, icon: "📊", title: "Writing stats", desc: "Words, streaks, best writing times and favorite tags.", open: function (el) {
        var E = entries(); if (!E.length) { el.append(h("p", { text: "Write a few entries and your stats will appear here." })); return; }
        var total = 0, byDay = {}, hours = new Array(24).fill(0), tags = {};
        E.forEach(function (e) { var w = words(e); total += w; byDay[day(e)] = (byDay[day(e)] || 0) + w; hours[new Date(e.date).getHours()]++; (e.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
        var days = Object.keys(byDay).sort(), streak = 0, best = 0, run = 0, prev = null;
        days.forEach(function (d) { var t = new Date(d).getTime(); run = prev && t - prev <= 86400000 * 1.5 ? run + 1 : 1; best = Math.max(best, run); prev = t; });
        var loc = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
        var k = new Date(); if (!byDay[loc(k)]) k.setDate(k.getDate() - 1);
        while (byDay[loc(k)]) { streak++; k.setDate(k.getDate() - 1); }
        var bh = hours.indexOf(Math.max.apply(null, hours));
        el.append(h("div", { class: "pm-row" }, [["Entries", E.length], ["Words", total.toLocaleString()], ["Avg. words", Math.round(total / E.length)], ["Current streak", streak + " d"], ["Best streak", best + " d"], ["Favorite hour", (bh % 12 || 12) + (bh < 12 ? " am" : " pm")]].map(function (s) { return h("div", { class: "pm-stat" }, [h("b", { text: s[1] }), h("span", { class: "pm-muted", text: s[0] })]); })));
        var last = days.slice(-30).map(function (d) { return { x: d.slice(5), y: byDay[d] }; });
        el.append(h("div", { class: "pm-sec", text: "Words per day (last 30 writing days)" }), A.chart(last, { bars: true, label: "Words per day" }));
        var tt = Object.keys(tags).sort(function (a, b) { return tags[b] - tags[a]; }).slice(0, 15);
        if (tt.length) el.append(h("div", { class: "pm-sec", text: "Top tags" }), h("div", { class: "pm-row" }, tt.map(function (t) { return h("span", { class: "pm-lockbadge", style: { background: "rgba(255,255,255,.12)" }, text: "#" + t + " · " + tags[t] }); })));
      } },
      { id: "onthisday", tier: 1, icon: "🕰️", title: "On this day", desc: "What you wrote on this date in past years.", open: function (el) {
        var d = h("input", { type: "date", value: A.today() }), out = h("div", { class: "pm-list" });
        function draw() { out.innerHTML = ""; var md = d.value.slice(5); var E = entries().filter(function (e) { return day(e).slice(5) === md && day(e) !== d.value; }).reverse();
          if (!E.length) out.append(h("p", { class: "pm-muted", text: "No entries on this date in other years yet." }));
          E.forEach(function (e) { out.append(h("div", { class: "pm-item" }, [h("div", {}, [h("b", { text: day(e).slice(0, 4) + (e.title ? " · " + e.title : "") }), h("div", { class: "pm-muted", text: txt(e).slice(0, 260) + (txt(e).length > 260 ? "…" : "") })]), h("button", { class: "pm-btn sm", text: "Open", onclick: function () { A.close(); try { openEditor ? openEditor(e.id) : go("timeline"); } catch (x) { go("timeline"); } } })])); }); }
        d.onchange = draw; el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Date", d])]), out); draw();
      } },
      { id: "pdf", tier: 1, icon: "📄", title: "Journal to PDF", desc: "Print or save any date range as an elegant PDF.", open: function (el) {
        var get = range(el), photos = h("input", { type: "checkbox", checked: true }), j = h("select", {}, [h("option", { value: "", text: "All journals" })].concat((ST.settings.journals || []).map(function (x) { return h("option", { value: x.id, text: x.name }); })));
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Journal", j]), h("label", { style: { flexDirection: "row", alignItems: "center" } }, [photos, " Include photos"])]),
          h("button", { class: "pm-btn pri", text: "Create PDF", onclick: function () { var E = get().filter(function (e) { return !j.value || e.journal === j.value; }); if (!E.length) return A.toast("No entries in that range."); A.print((S().name || "My journal"), "<h1>" + A.esc(j.value ? j.options[j.selectedIndex].text : "My journal") + '</h1><p class="muted">' + E.length + " entries · " + day(E[0]) + " to " + day(E[E.length - 1]) + "</p>" + E.map(function (e) { return entryHTML(e, photos.checked); }).join(""), { css: ENT_CSS }); } }),
          h("p", { class: "pm-muted", text: "In the print window choose “Save as PDF” to keep a file." }));
      } },
      { id: "cloud", tier: 1, icon: "☁️", title: "Word cloud", desc: "The words you use most, over any period.", open: function (el) {
        var get = range(el), out = h("div", { style: { lineHeight: "1.9", padding: "12px", textAlign: "center" } });
        el.append(h("button", { class: "pm-btn pri", text: "Build my word cloud", onclick: function () { var c = {}; get().forEach(function (e) { txt(e).toLowerCase().replace(/[^a-z'\u00c0-\u024f\s-]/g, " ").split(/\s+/).forEach(function (w) { if (w.length > 2 && STOP.indexOf(w) < 0) c[w] = (c[w] || 0) + 1; }); });
          var top = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 80), mx = c[top[0]] || 1; out.innerHTML = top.length ? "" : "<p>No words yet.</p>";
          top.sort(function () { return Math.random() - .5; }).forEach(function (w, i) { out.append(h("span", { title: c[w] + " times", style: { fontSize: (13 + 30 * c[w] / mx) + "px", margin: "0 8px", color: ["#ffd166", "#8ff0b5", "#9ab8ff", "#ff9ec7", "#fff"][i % 5], fontWeight: c[w] / mx > .5 ? "700" : "500" }, text: w })); }); } }), out);
      } },
      { id: "memory", tier: 1, icon: "🎲", title: "Memory lane", desc: "Rediscover a random entry from your past.", open: function (el) {
        var out = h("div"); function pick() { var E = entries().filter(function (e) { return day(e) < A.today(); }); out.innerHTML = ""; if (!E.length) return out.append(h("p", { text: "Your memories will appear here once you have older entries." }));
          var e = E[Math.floor(Math.random() * E.length)]; out.append(h("div", { class: "pm-item", style: { display: "block" } }, [h("div", { class: "pm-muted", text: new Date(e.date).toLocaleDateString(undefined, { dateStyle: "full" }) }), h("h3", { text: e.title || "Untitled" }), h("p", { text: txt(e).slice(0, 900) })])); }
        el.append(h("button", { class: "pm-btn pri", text: "Show me another", onclick: pick }), out); pick();
      } },
      { id: "book", tier: 2, icon: "📚", title: "Book maker", desc: "Turn a year of entries into a print-ready book with a luxury cover.", open: function (el) {
        var get = range(el), title = h("input", { value: "My " + new Date().getFullYear() + " Journal" }), author = h("input", { value: ST.settings.name || "" }), cover = h("select", {}, Object.keys(COVERS).map(function (c) { return h("option", { text: c }); }));
        var prev = h("div", { style: { width: "180px", height: "250px", borderRadius: "6px 14px 14px 6px", boxShadow: "inset 10px 0 18px rgba(0,0,0,.35),0 10px 30px rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "16px", fontFamily: "Georgia,serif", color: "#f5e6c4", fontSize: "18px" } });
        function paint() { prev.style.background = COVERS[cover.value]; prev.style.color = /marble|Ivory/.test(cover.value) ? "#3a2f1d" : "#f5e6c4"; prev.textContent = title.value; } cover.onchange = title.oninput = paint;
        el.append(h("div", { class: "pm-row", style: { alignItems: "flex-start" } }, [prev, h("div", { style: { flex: "1", minWidth: "220px" } }, [h("label", {}, ["Book title", title]), h("label", {}, ["Author", author]), h("label", {}, ["Cover", cover])])]),
          h("button", { class: "pm-btn pri", text: "Create my book", onclick: function () {
            var E = get(); if (!E.length) return A.toast("No entries in that range.");
            var months = {}; E.forEach(function (e) { var k = day(e).slice(0, 7); (months[k] = months[k] || []).push(e); });
            var dark = !/marble|Ivory/.test(cover.value);
            var body = '<div class="cover" style="background:' + COVERS[cover.value] + ';color:' + (dark ? "#f5e6c4" : "#3a2f1d") + '"><div><div style="font-size:42px">' + A.esc(title.value) + '</div><div style="margin-top:18px;font-size:18px;letter-spacing:.2em;text-transform:uppercase">' + A.esc(author.value) + "</div></div></div>";
            body += '<div class="pb"><h1>Contents</h1>' + Object.keys(months).map(function (k, i) { return "<p>" + (i + 1) + ". " + new Date(k + "-01T12:00").toLocaleString(undefined, { month: "long", year: "numeric" }) + ' <span class="muted">· ' + months[k].length + " entries</span></p>"; }).join("") + "</div>";
            body += Object.keys(months).map(function (k) { return '<div class="pb"><h1 class="ch">' + new Date(k + "-01T12:00").toLocaleString(undefined, { month: "long", year: "numeric" }) + "</h1>" + months[k].map(function (e) { return entryHTML(e, true); }).join("") + "</div>"; }).join("");
            A.print(title.value, body, { css: ENT_CSS + ".cover{height:250mm;display:flex;align-items:center;justify-content:center;text-align:center;font-family:Georgia,serif;page-break-after:always;-webkit-print-color-adjust:exact;print-color-adjust:exact;border-radius:4px}.ch{font-family:Georgia,serif;font-size:30px;text-align:center;margin:30px 0}body{font-family:Georgia,serif}", width: "720px" });
          } }), h("p", { class: "pm-muted", text: "Save as PDF from the print window, then upload it to any photo-book or print-on-demand service." }));
        paint();
      } },
      { id: "review", tier: 2, icon: "🏆", title: "Year review report", desc: "A printable report of your year: mood by month, highlights, people and places.", open: function (el) {
        var sel = yearSelect(function () {}); el.append(h("div", { class: "pm-row" }, [sel, h("button", { class: "pm-btn pri", text: "Create report", onclick: function () {
          var y = sel.value, E = entries().filter(function (e) { return day(e).slice(0, 4) === y; }); if (!E.length) return A.toast("No entries in " + y + ".");
          var mm = [], tags = {}, ppl = {}, plc = {}, w = 0;
          for (var m = 0; m < 12; m++) { var M = E.filter(function (e) { return +day(e).slice(5, 7) === m + 1; }), md = M.filter(function (e) { return e.mood; }); mm.push([new Date(2000, m).toLocaleString(undefined, { month: "short" }), M.length, md.length ? (md.reduce(function (a, e) { return a + e.mood; }, 0) / md.length).toFixed(1) : "—"]); }
          E.forEach(function (e) { w += words(e); (e.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); (e.people || []).forEach(function (t) { ppl[t] = (ppl[t] || 0) + 1; }); if (e.place && e.place.name) plc[e.place.name] = (plc[e.place.name] || 0) + 1; });
          var top = function (o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 10).map(function (k) { return A.esc(k) + " (" + o[k] + ")"; }).join(", ") || "—"; };
          var hl = E.filter(function (e) { return e.starred; }).slice(0, 12);
          A.print("Year in review " + y, "<h1>My " + y + " in review</h1><p>" + E.length + " entries · " + w.toLocaleString() + " words</p><h2>Month by month</h2><table><tr><th>Month</th><th>Entries</th><th>Average mood</th></tr>" + mm.map(function (r) { return "<tr><td>" + r.join("</td><td>") + "</td></tr>"; }).join("") + "</table><h2>Top tags</h2><p>" + top(tags) + "</p><h2>People</h2><p>" + top(ppl) + "</p><h2>Places</h2><p>" + top(plc) + "</p><h2>Highlights</h2>" + (hl.length ? hl.map(function (e) { return entryHTML(e, false); }).join("") : "<p class='muted'>Star entries during the year to see them here.</p>"), { css: ENT_CSS });
        } })]));
      } },
      { id: "chapters", tier: 2, icon: "🧭", title: "Life chapters", desc: "Name the chapters of your life and see each one's story.", open: function (el) {
        var C = A.load("chapters", []), list = h("div", { class: "pm-list" });
        function draw() { list.innerHTML = ""; C.sort(function (a, b) { return a.from < b.from ? -1 : 1; }).forEach(function (c, i) {
          var E = entries().filter(function (e) { return day(e) >= c.from && day(e) <= (c.to || "9999"); }), md = E.filter(function (e) { return e.mood; });
          list.append(h("div", { class: "pm-item" }, [h("div", {}, [h("b", { text: c.name }), h("div", { class: "pm-muted", text: c.from + " → " + (c.to || "now") + " · " + E.length + " entries" + (md.length ? " · average mood " + (md.reduce(function (a, e) { return a + e.mood; }, 0) / md.length).toFixed(1) : "") })]),
            h("button", { class: "pm-btn sm", text: "Print", onclick: function () { A.print(c.name, "<h1>" + A.esc(c.name) + "</h1><p class='muted'>" + c.from + " → " + (c.to || "now") + "</p>" + E.map(function (e) { return entryHTML(e, true); }).join(""), { css: ENT_CSS }); } }),
            h("button", { class: "pm-btn sm danger", text: "Delete", onclick: function () { A.confirm("Delete this chapter? Your entries are not affected.", "Delete").then(function (ok) { if (ok) { C.splice(i, 1); A.save("chapters", C); draw(); } }); } })])); });
          if (!C.length) list.append(h("p", { class: "pm-muted", text: "Example: “College years”, 2019-09-01 to 2023-06-15." })); }
        var n = h("input", { placeholder: "Chapter name" }), f = h("input", { type: "date" }), t = h("input", { type: "date" });
        el.append(h("div", { class: "pm-row" }, [n, f, t, h("button", { class: "pm-btn pri", text: "Add chapter", onclick: function () { if (!n.value || !f.value) return A.toast("Give the chapter a name and a start date."); C.push({ name: n.value, from: f.value, to: t.value }); A.save("chapters", C); n.value = ""; draw(); } })]), list); draw();
      } },
      { id: "corr", tier: 2, icon: "🔬", title: "Mood patterns", desc: "Which activities, tags and people lift or lower your mood.", open: function (el) {
        var E = entries().filter(function (e) { return e.mood; }); if (E.length < 5) { el.append(h("p", { text: "Log a mood on at least 5 entries to see patterns." })); return; }
        var avg = E.reduce(function (a, e) { return a + e.mood; }, 0) / E.length, f = {};
        E.forEach(function (e) { [].concat((e.tags || []).map(function (t) { return "#" + t; }), (e.activities || []).map(function (t) { return "◆ " + (t.name || t); }), (e.people || []).map(function (t) { return "@" + (t.name || t); })).forEach(function (k) { (f[k] = f[k] || []).push(e.mood); }); });
        var rows = Object.keys(f).filter(function (k) { return f[k].length >= 2; }).map(function (k) { var a = f[k].reduce(function (x, y) { return x + y; }, 0) / f[k].length; return [k, f[k].length, a, a - avg]; }).sort(function (a, b) { return b[3] - a[3]; });
        el.append(h("p", { class: "pm-muted", text: "Your average mood is " + avg.toFixed(2) + " across " + E.length + " entries. Green lifts your mood, red lowers it." }));
        var tb = h("table", {}, [h("tr", {}, [h("th", { text: "Factor" }), h("th", { text: "Entries" }), h("th", { text: "Avg. mood" }), h("th", { text: "Difference" })])]);
        rows.forEach(function (r) { tb.append(h("tr", {}, [h("td", { text: r[0] }), h("td", { text: r[1] }), h("td", { text: r[2].toFixed(2) }), h("td", { style: { color: r[3] >= 0 ? "#8ff0b5" : "#ff9a9a", fontWeight: "700" }, text: (r[3] >= 0 ? "+" : "") + r[3].toFixed(2) })])); });
        el.append(rows.length ? tb : h("p", { text: "Add tags, activities or people to your entries to compare them." }));
      } },
      { id: "markdown", tier: 2, icon: "💾", title: "Markdown archive", desc: "Download every entry as one Markdown file for safekeeping.", open: function (el) {
        el.append(h("p", { text: "Creates a single .md file with all entries in date order: titles, dates, moods, tags and text. Opens in any notes app, Obsidian or Word." }),
          h("button", { class: "pm-btn pri", text: "Download archive", onclick: function () { var E = entries(); A.download("UltimaJournal-" + A.today() + ".md", "# My journal\n\n" + E.map(function (e) { return "## " + (e.title || new Date(e.date).toDateString()) + "\n*" + e.date.replace("T", " ") + (e.mood ? " · mood " + e.mood + "/5" : "") + "*" + ((e.tags || []).length ? "  \n#" + e.tags.join(" #") : "") + "\n\n" + txt(e) + "\n"; }).join("\n---\n\n"), "text/markdown"); A.toast("Downloaded " + E.length + " entries."); } }));
      } }
    ]
  });
  function S() { return window.KIT_SITE || {}; }
})();
