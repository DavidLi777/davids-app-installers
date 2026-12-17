/* My Faithful Metronome — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  var NOTES = [["Whole", 4], ["Half", 2], ["Quarter", 1], ["Eighth", .5], ["Sixteenth", .25], ["Thirty-second", .125]];
  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#c2410c",
    locks: [{ sel: 'button[data-tab="trainer"]', tier: 1, name: "Trainers" }, { sel: 'button[data-tab="coach"]', tier: 1, name: "The timing coach" }, { sel: 'button[data-tab="learn"]', tier: 1, name: "Reading & ear games" }, { sel: 'button[data-tab="song"]', tier: 1, name: "Song mode" }, { sel: 'button[data-tab="presets"]', tier: 1, name: "Presets & setlists" }, { sel: 'button[data-tab="log"]', tier: 1, name: "The practice log" },
      { sel: 'button[data-tab="grid"]', tier: 2, name: "The step grid & drums" }, { sel: 'button[data-tab="track"]', tier: 2, name: "Play-along & sheet music" }, { sel: 'button[data-tab="mic"]', tier: 2, name: "Tuner & mic tools" }, { sel: 'button[data-tab="band"]', tier: 2, name: "Band sync" }, { sel: 'button[data-tab="tools"]', tier: 2, name: "Drone, export & MIDI" }],
    unlocks: [[1, "Trainers, timing coach, reading & ear games, song mode, presets & setlists and the practice log"], [2, "Step grid & drums, play-along & sheet music, tuner & mic tools, band sync, drone, export & MIDI"]],
    tools: [
      { id: "tempo", tier: 1, icon: "🧮", title: "Tempo & delay calculator", desc: "Milliseconds for every note value, dotted and triplet, for delays, reverbs and LFOs.", open: function (el) {
        var bpm = h("input", { type: "number", min: 20, max: 400, value: 120, style: { width: "100px" } }), out = h("div");
        function draw() { var q = 60000 / (+bpm.value || 120); out.innerHTML = ""; out.append(h("table", {}, [h("tr", {}, ["Note", "Straight (ms)", "Dotted (ms)", "Triplet (ms)", "Hz"].map(function (x) { return h("th", { text: x }); }))].concat(NOTES.map(function (n) { var ms = q * n[1]; return h("tr", {}, [n[0], ms.toFixed(1), (ms * 1.5).toFixed(1), (ms * 2 / 3).toFixed(1), (1000 / ms).toFixed(3)].map(function (x) { return h("td", { text: x }); })); })))); }
        bpm.oninput = draw; el.append(h("label", {}, ["Tempo (BPM)", bpm]), out); draw();
      } },
      { id: "chart", tier: 1, icon: "🗓️", title: "Printable practice chart", desc: "A weekly chart with tempo goals for each piece or exercise.", open: function (el) {
        var t = h("textarea", { text: "Scales — C major, 2 octaves\nEtude No. 3\nSong: chorus section" }), start = h("input", { type: "number", value: 80, style: { width: "80px" } }), goal = h("input", { type: "number", value: 120, style: { width: "80px" } });
        el.append(h("label", {}, ["Pieces or exercises, one per line", t]), h("div", { class: "pm-row" }, [h("label", {}, ["Start BPM", start]), h("label", {}, ["Goal BPM", goal]), h("button", { class: "pm-btn pri", text: "Print chart", onclick: function () {
          var items = t.value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean), s = +start.value, g = +goal.value, step = (g - s) / 6;
          A.print("Practice chart", "<h1>Weekly practice chart</h1><table><tr><th>Piece</th>" + ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(function (d, i) { return "<th>" + d + "<br><span class=muted>♩=" + Math.round(s + step * i) + "</span></th>"; }).join("") + "</tr>" + items.map(function (x) { return "<tr><td><b>" + A.esc(x) + "</b></td>" + "<td style='height:42px'></td>".repeat(7) + "</tr>"; }).join("") + "</table><p class=muted>Write the tempo you played cleanly 3 times in a row. Raise it only when it feels easy.</p>"); } })]));
      } },
      { id: "goals", tier: 2, icon: "🎯", title: "Practice goals & streaks", desc: "Set a weekly minutes goal, log sessions and keep your streak.", open: function (el) {
        var G = A.load("goals", { week: 150, log: [] }), wk = h("input", { type: "number", value: G.week, min: 10, style: { width: "90px" } }), mins = h("input", { type: "number", value: 20, min: 1, style: { width: "80px" } }), what = h("input", { placeholder: "What did you practice?" }), out = h("div");
        function draw() { out.innerHTML = ""; var now = new Date(), sow = new Date(now); sow.setDate(now.getDate() - now.getDay()); sow.setHours(0, 0, 0, 0); var tw = G.log.filter(function (l) { return new Date(l.d) >= sow; }).reduce(function (a, l) { return a + l.m; }, 0);
          var days = {}; G.log.forEach(function (l) { days[l.d.slice(0, 10)] = 1; }); var st = 0, d = new Date(); if (!days[A.today()]) d.setDate(d.getDate() - 1); while (days[d.toISOString().slice(0, 10)]) { st++; d.setDate(d.getDate() - 1); }
          out.append(h("div", { class: "pm-row" }, [["This week", tw + " / " + G.week + " min"], ["Streak", st + " days"], ["Sessions", G.log.length]].map(function (s) { return h("div", { class: "pm-stat" }, [h("b", { text: s[1] }), h("span", { class: "pm-muted", text: s[0] })]); })),
            h("div", { style: { height: "12px", borderRadius: "6px", background: "rgba(255,255,255,.1)", overflow: "hidden" } }, [h("div", { style: { height: "100%", width: Math.min(100, tw / G.week * 100) + "%", background: "var(--pm-acc)" } })]),
            A.chart(G.log.slice(-20).map(function (l) { return { x: l.d.slice(5, 10), y: l.m }; }), { bars: true, label: "Minutes" })); }
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Weekly goal (min)", wk]), h("button", { class: "pm-btn sm", text: "Save goal", onclick: function () { G.week = +wk.value; A.save("goals", G); draw(); } })]), h("div", { class: "pm-row" }, [mins, what, h("button", { class: "pm-btn pri", text: "Log session", onclick: function () { G.log.push({ d: new Date().toISOString(), m: +mins.value || 0, w: what.value }); A.save("goals", G); what.value = ""; draw(); } })]), out); draw();
      } }
    ]
  });
})();
