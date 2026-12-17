/* My Breathing Studio — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  var ac = null;
  function tone(f, d, vol) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(vol || .12, ac.currentTime + .08); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d + .05); } catch (x) { /* ignore */ } }
  function logSession(kind, secs, extra) { var L = A.load("sessions", []); L.push(Object.assign({ at: new Date().toISOString(), kind: kind, secs: Math.round(secs) }, extra || {})); A.save("sessions", L); }

  // A full breathing pacer: phases [[label, seconds, scale 0..1]], runs for N minutes.
  function pacer(el, phases, minutes, opts) {
    opts = opts || {};
    var circle = h("div", { style: { width: "220px", height: "220px", margin: "16px auto", borderRadius: "50%", background: "radial-gradient(circle,#9ee7ff,#3b6fd8)", transform: "scale(.45)", transition: "transform 1s ease-in-out", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "700", fontSize: "20px", boxShadow: "0 0 60px rgba(120,180,255,.5)" } });
    var lab = h("div", { style: { textAlign: "center", fontSize: "22px", fontWeight: "700", minHeight: "32px" } }), left = h("div", { class: "pm-muted", style: { textAlign: "center" } });
    var sound = h("input", { type: "checkbox", checked: true }), run = false, t0 = 0, timer = null, i = 0;
    var start = h("button", { class: "pm-btn pri", text: "▶ Start" });
    function step() {
      if (!run) return; if (!circle.isConnected) { run = false; return; } var el2 = (Date.now() - t0) / 1000, total = minutes * 60;
      if (el2 >= total) { stop(true); return; }
      var p = phases[i % phases.length]; i++;
      if (!p[1]) return step();
      lab.textContent = p[0]; circle.style.transitionDuration = p[1] + "s"; circle.style.transform = "scale(" + (0.45 + 0.55 * p[2]) + ")";
      var n = p[1]; circle.textContent = n; var cd = setInterval(function () { n--; if (n > 0 && run) circle.textContent = n; else clearInterval(cd); }, 1000);
      if (sound.checked) tone(/in/i.test(p[0]) ? 528 : /out/i.test(p[0]) ? 396 : 440, Math.min(1.2, p[1]), .1);
      left.textContent = Math.max(0, Math.ceil((total - el2) / 60)) + " min left";
      timer = setTimeout(step, p[1] * 1000);
    }
    function stop(done) { run = false; clearTimeout(timer); start.textContent = "▶ Start"; var secs = (Date.now() - t0) / 1000; circle.style.transform = "scale(.45)"; lab.textContent = done ? "Well done 🌿" : "Paused"; if (secs > 20) logSession(opts.kind || "Custom", secs, { pattern: phases.map(function (p) { return p[1]; }).join("-") }); if (done && sound.checked) { tone(660, 1.5, .12); setTimeout(function () { tone(880, 1.5, .1); }, 300); } }
    start.onclick = function () { if (run) return stop(false); run = true; t0 = Date.now(); i = 0; start.textContent = "■ Stop"; step(); };
    el.append(circle, lab, left, h("div", { class: "pm-row", style: { justifyContent: "center" } }, [start, h("label", { style: { flexDirection: "row", alignItems: "center", gap: "6px" } }, [sound, "Sound cues"])]));
    return { stop: function () { if (run) stop(false); } };
  }

  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#2f7de1",
    locks: [{ sel: '.nav a[href="#programs"]', tier: 1, name: "Programs" }, { sel: '.nav a[href="#track"]', tier: 1, name: "Progress tracking" },
      { sel: '.nav a[href="#tools"]', tier: 2, name: "Breathing tools" }, { sel: '.nav a[href="#conditions"]', tier: 2, name: "Problems & fixes" }],
    routes: [{ test: /#(programs|track)$/, tier: 1, name: "This page", back: function () { location.hash = "breathe"; } }, { test: /#(tools|conditions)$/, tier: 2, name: "This page", back: function () { location.hash = "breathe"; } }],
    unlocks: [[1, "Every program and progress tracking"], [2, "Breathing tools and problems & fixes"]],
    tools: [
      { id: "builder", tier: 1, icon: "🎛️", title: "Custom pattern builder", desc: "Design your own inhale, hold and exhale timing and practice with a guided pacer.", open: function (el) {
        var P = A.load("patterns", [{ n: "Calm 4-6", v: [4, 0, 6, 0] }, { n: "Box 4-4-4-4", v: [4, 4, 4, 4] }, { n: "Relax 4-7-8", v: [4, 7, 8, 0] }]);
        var f = ["Inhale", "Hold", "Exhale", "Hold"].map(function (l, i) { return h("input", { type: "number", min: 0, max: 30, value: P[0].v[i], style: { width: "70px" }, "aria-label": l + " seconds" }); });
        var mins = h("input", { type: "number", min: 1, max: 60, value: 5, style: { width: "70px" } }), name = h("input", { placeholder: "Name this pattern" }), list = h("div", { class: "pm-row" }), box = h("div"), cur = null;
        function lst() { list.innerHTML = ""; P.forEach(function (p, i) { list.append(h("button", { class: "pm-btn sm", text: p.n, onclick: function () { p.v.forEach(function (v, j) { f[j].value = v; }); } }), h("button", { class: "pm-btn sm danger", "aria-label": "Delete " + p.n, text: "✕", onclick: function () { P.splice(i, 1); A.save("patterns", P); lst(); } })); }); }
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Inhale", f[0]]), h("label", {}, ["Hold", f[1]]), h("label", {}, ["Exhale", f[2]]), h("label", {}, ["Hold", f[3]]), h("label", {}, ["Minutes", mins])]),
          h("div", { class: "pm-row" }, [name, h("button", { class: "pm-btn", text: "Save pattern", onclick: function () { if (!name.value) return A.toast("Name the pattern first."); P.push({ n: name.value, v: f.map(function (x) { return +x.value || 0; }) }); A.save("patterns", P); name.value = ""; lst(); } }),
            h("button", { class: "pm-btn pri", text: "Open pacer", onclick: function () { if (cur) cur.stop(); box.innerHTML = ""; var v = f.map(function (x) { return +x.value || 0; }); if (!v[0] || !v[2]) return A.toast("Inhale and exhale need at least 1 second."); cur = pacer(box, [["Breathe in", v[0], 1], ["Hold", v[1], 1], ["Breathe out", v[2], 0], ["Hold", v[3], 0]], +mins.value || 5, { kind: "Custom " + v.join("-") }); } })]), list, box);
        lst();
      } },
      { id: "remind", tier: 1, icon: "⏰", title: "Practice reminders", desc: "Daily reminders here and in your phone's calendar.", open: function (el) {
        var list = h("div", { class: "pm-list" }), t = h("input", { type: "time", value: "08:00" }), what = h("select", {}, ["Morning calm (5 min)", "Midday reset (2 min)", "Wind down for sleep (10 min)", "Focus breathing (3 min)"].map(function (x) { return h("option", { text: x }); }));
        function draw() { list.innerHTML = ""; A.reminders().forEach(function (r, i, all) { list.append(h("div", { class: "pm-item" }, [h("div", {}, [h("b", { text: r.time }), " ", r.title]), h("button", { class: "pm-btn sm danger", text: "Remove", onclick: function () { all.splice(i, 1); A.saveReminders(all); draw(); } })])); }); if (!A.reminders().length) list.append(h("p", { class: "pm-muted", text: "No reminders yet." })); }
        el.append(h("div", { class: "pm-row" }, [t, what, h("button", { class: "pm-btn pri", text: "Add reminder", onclick: function () { A.addReminder({ time: t.value, title: "🌬️ " + what.value }); draw(); } }),
          h("button", { class: "pm-btn", text: "📅 Add all to my calendar", onclick: function () { var R = A.reminders(); if (!R.length) return A.toast("Add a reminder first."); A.ics(R.map(function (r) { var p = r.time.split(":"), d = new Date(); d.setHours(+p[0], +p[1], 0, 0); return { start: d, title: r.title, rrule: "FREQ=DAILY", end: new Date(+d + 10 * 60000) }; }), "breathing-reminders"); } })]),
          h("p", { class: "pm-muted", text: "Reminders here ring while a tab with My Breathing Studio is open. The calendar file rings every day even when it isn't." }), list); draw();
      } },
      { id: "journal", tier: 1, icon: "📒", title: "Practice log", desc: "Every session from the Plus & Pro tools, with minutes per week.", open: function (el) {
        var L = A.load("sessions", []); if (!L.length) { el.append(h("p", { text: "Sessions from the pattern builder, coherence trainer and other tools appear here." })); return; }
        var tot = L.reduce(function (a, s) { return a + s.secs; }, 0), wk = {}; L.forEach(function (s) { var d = new Date(s.at); d.setDate(d.getDate() - d.getDay()); var k = d.toISOString().slice(0, 10); wk[k] = (wk[k] || 0) + s.secs / 60; });
        el.append(h("div", { class: "pm-row" }, [["Sessions", L.length], ["Minutes", Math.round(tot / 60)], ["Avg. length", Math.round(tot / L.length / 60 * 10) / 10 + " min"]].map(function (s) { return h("div", { class: "pm-stat" }, [h("b", { text: s[1] }), h("span", { class: "pm-muted", text: s[0] })]); })),
          h("div", { class: "pm-sec", text: "Minutes per week" }), A.chart(Object.keys(wk).sort().slice(-12).map(function (k) { return { x: k.slice(5), y: Math.round(wk[k]) }; }), { bars: true }),
          h("table", {}, [h("tr", {}, [h("th", { text: "When" }), h("th", { text: "Practice" }), h("th", { text: "Minutes" })])].concat(L.slice(-30).reverse().map(function (s) { return h("tr", {}, [h("td", { text: new Date(s.at).toLocaleString() }), h("td", { text: s.kind }), h("td", { text: (s.secs / 60).toFixed(1) })]); }))),
          h("button", { class: "pm-btn", text: "Download CSV", onclick: function () { A.download("breathing-log.csv", A.csv([["When", "Practice", "Seconds"]].concat(L.map(function (s) { return [s.at, s.kind, s.secs]; }))), "text/csv"); } }));
      } },
      { id: "coherence", tier: 2, icon: "💓", title: "Coherence trainer", desc: "Resonance breathing at 4.5 to 6.5 breaths a minute, the pace used in heart-rate-variability training.", open: function (el) {
        var bpm = h("input", { type: "range", min: 4.5, max: 6.5, step: .5, value: 5.5 }), lab = h("b", { text: "5.5 breaths / min" }), mins = h("select", {}, [5, 10, 15, 20].map(function (m) { return h("option", { value: m, text: m + " minutes", selected: m === 10 }); })), box = h("div"), cur = null;
        bpm.oninput = function () { lab.textContent = bpm.value + " breaths / min"; };
        el.append(h("p", { class: "pm-muted", text: "Breathe in and out evenly through the nose. Most adults find their resonance pace between 5 and 6 breaths a minute: try a few and keep the one that feels smoothest." }), h("div", { class: "pm-row" }, [bpm, lab, mins, h("button", { class: "pm-btn pri", text: "Start", onclick: function () { if (cur) cur.stop(); box.innerHTML = ""; var c = 60 / +bpm.value; cur = pacer(box, [["Breathe in", Math.round(c * .45 * 10) / 10, 1], ["Breathe out", Math.round(c * .55 * 10) / 10, 0]], +mins.value, { kind: "Coherence " + bpm.value }); } })]), box);
      } },
      { id: "co2", tier: 2, icon: "⏱️", title: "Breath-hold test", desc: "The comfortable breath-hold (BOLT-style) score, tracked over time.", open: function (el) {
        var T = A.load("bolt", []), disp = h("div", { style: { fontSize: "48px", fontWeight: "800", textAlign: "center" }, text: "0.0 s" }), btn = h("button", { class: "pm-btn pri", text: "Start the hold" }), t0 = 0, iv = null, chartBox = h("div");
        function chart() { chartBox.innerHTML = ""; chartBox.append(A.chart(T.slice(-20).map(function (r) { return { x: r.d.slice(5), y: r.s }; }), { label: "Breath-hold seconds", unit: " s" })); }
        btn.onclick = function () { if (!iv) { t0 = Date.now(); btn.textContent = "Stop at the first urge to breathe"; iv = setInterval(function () { disp.textContent = ((Date.now() - t0) / 1000).toFixed(1) + " s"; }, 100); } else { clearInterval(iv); iv = null; var s = Math.round((Date.now() - t0) / 100) / 10; T.push({ d: A.today(), s: s }); A.save("bolt", T); btn.textContent = "Start the hold"; A.toast(s < 10 ? "Under 10 s: keep practicing slow, light breathing." : s < 20 ? "10–20 s: a good start." : s < 30 ? "20–30 s: good." : "Over 30 s: excellent."); chart(); } };
        el.append(h("ol", { class: "pm-muted" }, ["Sit and breathe normally for a minute.", "After a normal breath out, pinch your nose and press Start.", "Press Stop at the first definite urge to breathe (not the maximum).", "Your first breath after should be calm. Not for use while driving, in water, or if pregnant or unwell."].map(function (t) { return h("li", { text: t }); })), disp, h("div", { class: "pm-row", style: { justifyContent: "center" } }, [btn]), chartBox); chart();
      } },
      { id: "sleep", tier: 2, icon: "🌙", title: "Sleep wind-down", desc: "A 10-minute guided session that slows your breathing step by step.", open: function (el) {
        var box = h("div"), cur = null;
        el.append(h("p", { class: "pm-muted", text: "Starts at 4-in / 6-out and lengthens the exhale every few minutes. Dim the screen, lie down and follow the circle or just the tones." }),
          h("button", { class: "pm-btn pri", text: "Begin wind-down", onclick: function () { if (cur) cur.stop(); box.innerHTML = ""; var ph = []; [[4, 0, 6], [4, 0, 7], [4, 2, 8], [4, 3, 8]].forEach(function (s) { for (var i = 0; i < 6; i++) ph.push(["Breathe in", s[0], 1], ["Rest", s[1], 1], ["Breathe out", s[2], 0]); }); cur = pacer(box, ph, 10, { kind: "Sleep wind-down" }); } }), box);
      } },
      { id: "plan", tier: 2, icon: "🗒️", title: "Printable 4-week plan", desc: "A personal practice plan to print and tick off.", open: function (el) {
        var goal = h("select", {}, ["Less stress", "Better sleep", "Focus at work", "Calmer before performances", "Gentle daily habit"].map(function (g) { return h("option", { text: g }); })), mins = h("select", {}, [3, 5, 10, 15].map(function (m) { return h("option", { value: m, text: m + " min a day", selected: m === 5 }); }));
        var PL = { "Less stress": ["Calm 4-6", "Box 4-4-4-4", "Coherence 5.5", "Physiological sighs"], "Better sleep": ["Calm 4-6", "4-7-8", "Sleep wind-down", "Long exhale 4-8"], "Focus at work": ["Box 4-4-4-4", "Coherence 6", "Calm 4-6", "Box 5-5-5-5"], "Calmer before performances": ["Physiological sighs", "Box 4-4-4-4", "Coherence 5.5", "Calm 4-6"], "Gentle daily habit": ["Calm 4-6", "Coherence 6", "Box 4-4-4-4", "Calm 4-6"] };
        el.append(h("div", { class: "pm-row" }, [goal, mins, h("button", { class: "pm-btn pri", text: "Print plan", onclick: function () { var p = PL[goal.value], rows = ""; for (var w = 0; w < 4; w++) rows += "<tr><td><b>Week " + (w + 1) + "</b><br>" + p[w] + "</td>" + ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(function () { return "<td style='text-align:center;font-size:22px'>☐</td>"; }).join("") + "</tr>";
          A.print("Breathing plan", "<h1>My 4-week breathing plan</h1><p>Goal: <b>" + goal.value + "</b> · " + mins.value + " minutes a day</p><table><tr><th>Practice</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th><th>Sun</th></tr>" + rows + "</table><h2>Tips</h2><ul><li>Same time every day builds the habit fastest.</li><li>Breathe through your nose, low and slow.</li><li>Stop if you feel dizzy and return to normal breathing.</li></ul>"); } })]));
      } }
    ]
  });
})();
