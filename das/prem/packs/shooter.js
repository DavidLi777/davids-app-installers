/* Fantasy Shooter — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  var GAMES = { "Valorant": 0.07, "CS2 / CS:GO": 0.022, "Apex Legends": 0.022, "Team Fortress 2": 0.022, "Quake Champions": 0.022, "Overwatch 2": 0.0066, "Call of Duty (MW series)": 0.0066 };
  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#9b5cff", fabStyle: "left:auto;right:max(14px,env(safe-area-inset-right));bottom:auto;top:max(70px,env(safe-area-inset-top));min-height:38px;font-size:13px",
    locks: [{ sel: "button", text: /^Mission select/, tier: 1, name: "Mission select" }, { sel: "button", text: /^Codex/, tier: 2, name: "The Codex" }],
    unlocks: [[1, "Mission select — replay any mission you've reached"], [2, "The Codex of creatures, weapons and lore"]],
    tools: [
      PREM_GAME.photo(1, "fantasy-shooter"),
      { id: "aim", tier: 1, icon: "🎯", title: "Aim trainer", desc: "Warm up before a mission: flick, tracking and precision drills with score, accuracy and reaction time.", open: function (el) {
        var mode = h("select", {}, [["flick", "Flick — 30 seconds"], ["track", "Tracking — follow the orb"], ["micro", "Precision — tiny targets"]].map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
        var cv = h("canvas", { style: { width: "100%", height: "360px", background: "radial-gradient(#1b1440,#07060f)", borderRadius: "14px", cursor: "crosshair", touchAction: "none" } }), info = h("div", { class: "pm-muted", text: "Press Start." }), run = null;
        function start() {
          var r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; var x = cv.getContext("2d"), D = devicePixelRatio, M = mode.value, T = 30000, t0 = performance.now(), hits = 0, shots = 0, rts = [], tgt = null, onT = 0, track = 0;
          function spawn() { var rad = (M === "micro" ? 9 : 22) * D; tgt = { x: rad + Math.random() * (cv.width - 2 * rad), y: rad + Math.random() * (cv.height - 2 * rad), r: rad, born: performance.now(), vx: (Math.random() - .5) * 6 * D, vy: (Math.random() - .5) * 6 * D }; }
          spawn(); var mx = -1, my = -1;
          cv.onpointermove = function (e) { var b = cv.getBoundingClientRect(); mx = (e.clientX - b.left) * D; my = (e.clientY - b.top) * D; };
          cv.onpointerdown = function (e) { if (M === "track") return; cv.onpointermove(e); shots++; if (Math.hypot(mx - tgt.x, my - tgt.y) <= tgt.r) { hits++; rts.push(performance.now() - tgt.born); spawn(); } };
          var last = performance.now();
          function frame(now) {
            if (!cv.isConnected) return; var dt = now - last; last = now; var el2 = now - t0;
            x.clearRect(0, 0, cv.width, cv.height);
            if (M === "track") { tgt.x += tgt.vx * dt / 16; tgt.y += tgt.vy * dt / 16; if (tgt.x < tgt.r || tgt.x > cv.width - tgt.r) tgt.vx *= -1; if (tgt.y < tgt.r || tgt.y > cv.height - tgt.r) tgt.vy *= -1; if (Math.random() < .01) { tgt.vx = (Math.random() - .5) * 8 * D; tgt.vy = (Math.random() - .5) * 8 * D; } track += dt; if (Math.hypot(mx - tgt.x, my - tgt.y) <= tgt.r * 1.3) onT += dt; }
            var g = x.createRadialGradient(tgt.x, tgt.y, 1, tgt.x, tgt.y, tgt.r); g.addColorStop(0, "#fff"); g.addColorStop(.35, "#c9a6ff"); g.addColorStop(1, "#6a2cff"); x.fillStyle = g; x.beginPath(); x.arc(tgt.x, tgt.y, tgt.r, 0, 7); x.fill();
            x.fillStyle = "#fff"; x.font = 14 * D + "px system-ui"; x.fillText(Math.max(0, Math.ceil((T - el2) / 1000)) + "s", 10 * D, 20 * D);
            if (el2 < T) run = requestAnimationFrame(frame); else finish();
          }
          function finish() {
            cv.onpointerdown = cv.onpointermove = null;
            var res = M === "track" ? { m: M, score: Math.round(onT / Math.max(1, track) * 1000), acc: Math.round(onT / Math.max(1, track) * 100), rt: 0 } : { m: M, score: hits * 100 - (shots - hits) * 25, acc: shots ? Math.round(hits / shots * 100) : 0, rt: rts.length ? Math.round(rts.reduce(function (a, b) { return a + b; }, 0) / rts.length) : 0 };
            res.t = Date.now(); var L = A.load("aim", []); L.push(res); A.save("aim", L);
            var best = L.filter(function (r) { return r.m === M; }).reduce(function (b, r) { return Math.max(b, r.score); }, 0);
            info.textContent = "Score " + res.score + " · accuracy " + res.acc + "%" + (res.rt ? " · avg reaction " + res.rt + " ms" : "") + " · best " + best + (best === res.score ? " 🏆 new best!" : "");
          }
          cancelAnimationFrame(run); info.textContent = M === "track" ? "Keep the crosshair on the orb." : "Click or tap the orbs as fast as you can."; run = requestAnimationFrame(frame);
        }
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Drill", mode]), h("button", { class: "pm-btn pri", text: "▶ Start (30 s)", onclick: start })]), cv, info);
      } },
      { id: "stats", tier: 2, icon: "📈", title: "Training stats", desc: "Charts of every aim-trainer session by drill, with your bests and trend.", open: function (el) {
        var L = A.load("aim", []);
        if (!L.length) return el.append(h("p", { class: "pm-muted", text: "Do a few Aim trainer sessions first." }));
        ["flick", "track", "micro"].forEach(function (m) { var R = L.filter(function (r) { return r.m === m; }); if (!R.length) return; var best = Math.max.apply(null, R.map(function (r) { return r.score; })), first = R.slice(0, 3), lastR = R.slice(-3), avg = function (a) { return a.reduce(function (s, r) { return s + r.score; }, 0) / a.length; };
          el.append(h("h3", { text: { flick: "Flick", track: "Tracking", micro: "Precision" }[m] + " · " + R.length + " sessions · best " + best + " · " + (avg(lastR) >= avg(first) ? "▲ improving" : "▼ below your start") }), A.chart(R.slice(-30).map(function (r) { return { x: new Date(r.t).toLocaleDateString(), y: r.score }; }), { label: m })); });
        el.append(h("div", { class: "pm-row" }, [h("button", { class: "pm-btn", text: "Export CSV", onclick: function () { A.download("aim-training.csv", A.csv([["date", "drill", "score", "accuracy %", "reaction ms"]].concat(L.map(function (r) { return [new Date(r.t).toISOString(), r.m, r.score, r.acc, r.rt]; }))), "text/csv"); } })]));
      } },
      { id: "sens", tier: 2, icon: "🖱️", title: "Sensitivity converter", desc: "Carry your aim between games: convert sensitivity and see your cm per 360° turn.", open: function (el) {
        var from = h("select", {}, Object.keys(GAMES).map(function (g) { return h("option", { text: g }); })), to = h("select", {}, Object.keys(GAMES).map(function (g, i) { return h("option", { text: g, selected: i === 1 }); })), s = h("input", { type: "number", value: .4, step: "any", style: { width: "90px" } }), dpi = h("input", { type: "number", value: 800, style: { width: "90px" } }), out = h("div", { class: "pm-grid" });
        function calc() { var deg = +s.value * GAMES[from.value], cm = 360 / (deg * +dpi.value) * 2.54, to2 = deg / GAMES[to.value]; out.innerHTML = ""; [["Converted sensitivity", (Math.round(to2 * 1000) / 1000) + " in " + to.value], ["cm per 360°", Math.round(cm * 10) / 10 + " cm"], ["inches per 360°", Math.round(cm / 2.54 * 10) / 10 + " in"], ["Style", cm < 20 ? "High (fast flicks)" : cm < 40 ? "Medium (all-round)" : "Low (precise tracking)"]].forEach(function (x) { out.append(h("div", { class: "pm-stat" }, [h("small", { text: x[0] }), h("b", { text: x[1] })])); }); }
        [from, to, s, dpi].forEach(function (i) { i.oninput = i.onchange = calc; });
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["From game", from]), h("label", {}, ["Sensitivity", s]), h("label", {}, ["Mouse DPI", dpi]), h("label", {}, ["To game", to])]), out, h("p", { class: "pm-muted", text: "Uses each game's published yaw (degrees per count) at default field of view." }));
        calc();
      } }
    ]
  });
})();
