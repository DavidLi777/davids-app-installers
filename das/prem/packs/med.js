/* Med Regimen Tracker — Plus & Pro pack */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  function St() { var E = { profiles: [], meds: [], vitals: [], symptoms: [], questions: [], log: [], active: null }; try { if (!S || typeof S !== "object") return E; ["profiles", "meds", "vitals", "symptoms", "log"].forEach(function (k) { if (!Array.isArray(S[k])) S[k] = []; }); return S; } catch (x) { return E; } }
  function me() { var s = St(); return s ? (s.profiles.filter(function (p) { return p.id === s.active; })[0] || s.profiles[0]) : null; }
  function meds(pid) { var s = St(); return s ? s.meds.filter(function (m) { return m.pid === pid && !m.archived; }) : []; }
  function label(m) { try { return mlabel(m); } catch (x) { return m.name + (m.strength ? " " + m.strength + " " + (m.sunit || "") : ""); } }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function times(m, d) { try { return timesOn(m, d) || []; } catch (x) { return (m.sched && m.sched.times || []).map(function (t) { return t; }); } }
  function tstr(t) { return typeof t === "string" ? t : t.t || t.time || ""; }
  function personPick(onch) { var s = St(), sel = h("select", { "aria-label": "Person" }, (s ? s.profiles : []).map(function (p) { return h("option", { value: p.id, text: p.name, selected: p.id === s.active }); })); sel.onchange = function () { onch && onch(sel.value); }; return sel; }
  function nameOf(pid) { var s = St(); var p = s && s.profiles.filter(function (x) { return x.id === pid; })[0]; return p ? p.name : ""; }
  function adher(pid, days, medId) {
    var s = St(); if (!s) return null; var since = Date.now() - days * 864e5;
    var L = s.log.filter(function (e) { return e.pid === pid && (!medId || e.medId === medId) && new Date(e.due).getTime() >= since; });
    var t = L.filter(function (e) { return e.status === "taken"; }).length; return L.length ? Math.round(t / L.length * 100) : null;
  }

  function noData(el) { var s = St(); if (s.profiles.length && s.meds.length) return false; el.append(h("div", { class: "pm-plan" }, [h("div", {}, [h("b", { text: "Add your medicines first" }), h("div", { class: "pm-muted", text: "This tool uses the people and medicines you set up in the app. Close this panel, add a person and at least one medicine, then come back." })])])); return true; }
  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#2f6fed", fabStyle: "bottom:max(84px,env(safe-area-inset-bottom))",
    locks: [
      { sel: 'a[href="#refills"]', tier: 1, name: "Refills & supply" }, { sel: 'a[href="#health"]', tier: 1, name: "The health log" },
      { sel: 'a[href="#reports"]', tier: 1, name: "Reports & export" }, { sel: '[data-act=editprof][aria-label="Add person"]', tier: 1, name: "Family profiles", nobadge: true },
      { sel: 'a[href="#labs"]', tier: 2, name: "Lab results" }, { sel: 'a[href="#appointments"]', tier: 2, name: "Appointments" },
      { sel: 'a[href="#care-team"]', tier: 2, name: "The care team" }, { sel: 'a[href="#tools"]', tier: 2, name: "Dose tools" }
    ],
    routes: [{ test: /#(refills|health|reports)$/, tier: 1, name: "This page", back: function () { location.hash = "today"; } }, { test: /#(labs|appointments|care-team|tools)$/, tier: 2, name: "This page", back: function () { location.hash = "today"; } }],
    unlocks: [[1, "Refills & supply, health log, reports & export and family profiles"], [2, "Lab results, appointments, care team and dose tools"]],
    tools: [
      { id: "adh", tier: 1, icon: "📈", title: "Adherence report", desc: "How often each medicine was taken on time, week by week.", open: function (el) { if (noData(el)) return;
        var out = h("div"), days = h("select", {}, [[30, "Last 30 days"], [90, "Last 90 days"], [180, "Last 6 months"]].map(function (d) { return h("option", { value: d[0], text: d[1] }); }));
        function draw() { var pid = pp.value, s = St(); out.innerHTML = ""; if (!s) return;
          var n = +days.value, total = adher(pid, n); out.append(h("div", { class: "pm-row" }, [h("div", { class: "pm-stat" }, [h("b", { text: total == null ? "—" : total + "%" }), h("span", { class: "pm-muted", text: "Overall adherence" })])]));
          var wk = []; for (var i = Math.ceil(n / 7) - 1; i >= 0; i--) { var a = Date.now() - (i + 1) * 7 * 864e5, b = a + 7 * 864e5, L = s.log.filter(function (e) { var t = new Date(e.due).getTime(); return e.pid === pid && t >= a && t < b; }); wk.push({ x: iso(new Date(a)).slice(5), y: L.length ? Math.round(L.filter(function (e) { return e.status === "taken"; }).length / L.length * 100) : 0 }); }
          out.append(h("div", { class: "pm-sec", text: "Weekly adherence" }), A.chart(wk, { bars: true, max: 100, unit: "%", label: "Weekly adherence" }));
          var tb = h("table", {}, [h("tr", {}, [h("th", { text: "Medicine" }), h("th", { text: "Adherence" }), h("th", { text: "Missed" })])]);
          meds(pid).forEach(function (m) { var a = adher(pid, n, m.id), miss = s.log.filter(function (e) { return e.medId === m.id && e.status === "missed" && new Date(e.due).getTime() > Date.now() - n * 864e5; }).length; tb.append(h("tr", {}, [h("td", { text: label(m) }), h("td", { text: a == null ? "—" : a + "%" }), h("td", { text: miss })])); });
          out.append(tb); }
        var pp = personPick(draw); days.onchange = draw; el.append(h("div", { class: "pm-row" }, [pp, days]), out); draw();
      } },
      { id: "ics", tier: 1, icon: "📅", title: "Reminders in your calendar", desc: "Add every dose to Apple, Google or Outlook Calendar so alerts ring even with the app closed.", open: function (el) { if (noData(el)) return;
        var pp = personPick(), n = h("select", {}, [[7, "Next 7 days"], [30, "Next 30 days"], [90, "Next 90 days"]].map(function (d) { return h("option", { value: d[0], text: d[1], selected: d[0] === 30 }); })), lead = h("select", {}, [[0, "At dose time"], [5, "5 min before"], [15, "15 min before"]].map(function (d) { return h("option", { value: d[0], text: d[1] }); }));
        el.append(h("div", { class: "pm-row" }, [pp, n, lead]), h("button", { class: "pm-btn pri", text: "Download calendar file", onclick: function () {
          var ev = [], d0 = new Date(); for (var i = 0; i < +n.value; i++) { var d = new Date(d0); d.setDate(d0.getDate() + i); var k = iso(d);
            meds(pp.value).forEach(function (m) { if (m.paused || (m.end && k > m.end) || (m.start && k < m.start)) return; times(m, k).forEach(function (t) { var s2 = tstr(t); if (!s2) return; var p = s2.split(":"), at = new Date(d); at.setHours(+p[0], +p[1], 0, 0); ev.push({ start: at, title: "💊 " + label(m) + " (" + nameOf(pp.value) + ")", desc: (m.instr || "") + (m.food && m.food !== "any" ? " · " + m.food : ""), alarm: +lead.value }); }); }); }
          if (!ev.length) return A.toast("No scheduled doses found for that person.");
          A.ics(ev, "medication-schedule"); A.toast(ev.length + " doses added to the file."); } }),
          h("p", { class: "pm-muted", text: "Open the downloaded file to import it. Re-download it whenever you change a schedule." }));
      } },
      { id: "chart", tier: 1, icon: "🗓️", title: "Printable weekly pill chart", desc: "A fridge chart with a box to tick for every dose.", open: function (el) { if (noData(el)) return;
        var pp = personPick(), wk = h("input", { type: "date", value: A.today() });
        el.append(h("div", { class: "pm-row" }, [pp, h("label", {}, ["Week starting", wk])]), h("button", { class: "pm-btn pri", text: "Print chart", onclick: function () {
          var d0 = new Date(wk.value + "T12:00"), days = []; for (var i = 0; i < 7; i++) { var d = new Date(d0); d.setDate(d0.getDate() + i); days.push(d); }
          var rows = ""; meds(pp.value).forEach(function (m) { var slots = {}; days.forEach(function (d) { times(m, iso(d)).forEach(function (t) { slots[tstr(t)] = 1; }); });
            Object.keys(slots).sort().forEach(function (t) { rows += "<tr><td><b>" + A.esc(label(m)) + "</b><br><span class=muted>" + A.esc(m.instr || "") + "</span></td><td>" + t + "</td>" + days.map(function (d) { return "<td style='text-align:center'>" + (times(m, iso(d)).some(function (x) { return tstr(x) === t; }) ? "☐" : "—") + "</td>"; }).join("") + "</tr>"; }); });
          A.print("Pill chart", "<h1>Weekly pill chart · " + A.esc(nameOf(pp.value)) + "</h1><p class=muted>Week of " + d0.toDateString() + "</p><table><tr><th>Medicine</th><th>Time</th>" + days.map(function (d) { return "<th>" + d.toLocaleDateString(undefined, { weekday: "short", month: "numeric", day: "numeric" }) + "</th>"; }).join("") + "</tr>" + (rows || "<tr><td colspan=9>No scheduled medicines.</td></tr>") + "</table>", { css: "td,th{font-size:14px}td:nth-child(n+3){font-size:20px}" });
        } }));
      } },
      { id: "visit", tier: 2, icon: "🩺", title: "Doctor visit packet", desc: "One printout with medicines, adherence, readings, symptoms and your questions.", open: function (el) { if (noData(el)) return;
        var pp = personPick(), days = h("select", {}, [[30, "Last 30 days"], [90, "Last 90 days"]].map(function (d) { return h("option", { value: d[0], text: d[1] }); }));
        el.append(h("div", { class: "pm-row" }, [pp, days]), h("button", { class: "pm-btn pri", text: "Create packet", onclick: function () {
          var s = St(), pid = pp.value, n = +days.value, since = Date.now() - n * 864e5, p = s.profiles.filter(function (x) { return x.id === pid; })[0] || {};
          var M = meds(pid), V = s.vitals.filter(function (v) { return v.pid === pid && new Date(v.at).getTime() >= since; }), Y = s.symptoms.filter(function (v) { return v.pid === pid && new Date(v.at).getTime() >= since; }), Q = (s.questions || []).filter(function (q) { return !q.pid || q.pid === pid; });
          var vt = {}; V.forEach(function (v) { (vt[v.type] = vt[v.type] || []).push(v); });
          A.print("Doctor visit packet", "<h1>Visit packet · " + A.esc(p.name || "") + "</h1><p class=muted>" + (p.dob ? "Born " + A.esc(p.dob) + " · " : "") + (p.allergies && p.allergies.length ? "Allergies: " + A.esc(p.allergies.map(function (a) { return a.name || a; }).join(", ")) : "No allergies recorded") + "</p>" +
            "<h2>Current medicines</h2><table><tr><th>Medicine</th><th>Schedule</th><th>Purpose</th><th>Adherence (" + n + " d)</th></tr>" + M.map(function (m) { var sc; try { sc = schedText(m); } catch (x) { sc = ""; } var a = adher(pid, n, m.id); return "<tr><td>" + A.esc(label(m)) + "</td><td>" + A.esc(sc) + "</td><td>" + A.esc(m.purpose || "") + "</td><td>" + (a == null ? "—" : a + "%") + "</td></tr>"; }).join("") + "</table>" +
            "<h2>Readings</h2>" + (Object.keys(vt).length ? "<table><tr><th>Type</th><th>Readings</th><th>Latest</th><th>Average</th></tr>" + Object.keys(vt).map(function (k) { var a = vt[k].map(function (v) { return +v.v; }).filter(isFinite), l = vt[k].slice().sort(function (x, y) { return x.at < y.at ? 1 : -1; })[0]; return "<tr><td>" + A.esc(k) + "</td><td>" + vt[k].length + "</td><td>" + A.esc(l.v + (l.v2 ? "/" + l.v2 : "")) + "</td><td>" + (a.length ? (a.reduce(function (x, y) { return x + y; }, 0) / a.length).toFixed(1) : "—") + "</td></tr>"; }).join("") + "</table>" : "<p class=muted>No readings.</p>") +
            "<h2>Symptoms</h2>" + (Y.length ? "<table><tr><th>Date</th><th>Symptom</th><th>Severity</th><th>Note</th></tr>" + Y.map(function (y) { return "<tr><td>" + new Date(y.at).toLocaleDateString() + "</td><td>" + A.esc(y.name) + "</td><td>" + (y.sev || "") + "</td><td>" + A.esc(y.note || "") + "</td></tr>"; }).join("") + "</table>" : "<p class=muted>None recorded.</p>") +
            "<h2>Questions for the doctor</h2>" + (Q.length ? "<ol>" + Q.map(function (q) { return "<li>" + A.esc(q.text || q.q || q) + "</li>"; }).join("") + "</ol>" : "<p class=muted>None.</p>") + "<h2>Notes from the visit</h2><div style='height:160px;border:1px solid #ccc'></div>");
        } }));
      } },
      { id: "vitals", tier: 2, icon: "❤️", title: "Reading trends", desc: "Charts for blood pressure, glucose, weight, heart rate and more.", open: function (el) { if (noData(el)) return;
        var out = h("div"); function draw() { out.innerHTML = ""; var s = St(), pid = pp.value, by = {};
          s.vitals.filter(function (v) { return v.pid === pid; }).sort(function (a, b) { return a.at < b.at ? -1 : 1; }).forEach(function (v) { (by[v.type] = by[v.type] || []).push(v); });
          if (!Object.keys(by).length) out.append(h("p", { text: "Log readings in the Health log to see trends here." }));
          Object.keys(by).forEach(function (k) { var pts = by[k].slice(-40).map(function (v) { return { x: new Date(v.at).toLocaleDateString(undefined, { month: "numeric", day: "numeric" }), y: +v.v }; }).filter(function (p) { return isFinite(p.y); });
            var ys = pts.map(function (p) { return p.y; }); out.append(h("div", { class: "pm-sec", text: k + " · " + pts.length + " readings · min " + Math.min.apply(null, ys) + " · max " + Math.max.apply(null, ys) }), A.chart(pts, { label: k, min: Math.min.apply(null, ys) * .95 })); }); }
        var pp = personPick(draw); el.append(h("div", { class: "pm-row" }, [pp]), out); draw();
      } },
      { id: "cost", tier: 2, icon: "💵", title: "Medication costs", desc: "Track what each medicine costs and your monthly total.", open: function (el) { if (noData(el)) return;
        var C = A.load("cost", {}), out = h("div");
        function draw() { out.innerHTML = ""; var s = St(), tot = 0, tb = h("table", {}, [h("tr", {}, [h("th", { text: "Medicine" }), h("th", { text: "Price per fill ($)" }), h("th", { text: "Units per fill" }), h("th", { text: "Units / day" }), h("th", { text: "≈ Monthly" })])]);
          s.meds.filter(function (m) { return !m.archived; }).forEach(function (m) { var c = C[m.id] = C[m.id] || { price: "", units: "" }, perDay = (m.sched && m.sched.times || []).reduce(function (a, t) { return a + (+t.qty || 1); }, 0) || 1, mon = c.price && c.units ? c.price / c.units * perDay * 30.4 : 0; tot += mon;
            var pi = h("input", { type: "number", min: "0", step: "0.01", value: c.price, style: { width: "100px" }, "aria-label": "Price for " + label(m) }), ui = h("input", { type: "number", min: "1", value: c.units, style: { width: "90px" }, "aria-label": "Units for " + label(m) });
            pi.onchange = ui.onchange = function () { c.price = +pi.value; c.units = +ui.value; A.save("cost", C); draw(); };
            tb.append(h("tr", {}, [h("td", { text: label(m) + " · " + nameOf(m.pid) }), h("td", {}, pi), h("td", {}, ui), h("td", { text: perDay }), h("td", { text: mon ? "$" + mon.toFixed(2) : "—" })])); });
          out.append(tb, h("div", { class: "pm-row" }, [h("div", { class: "pm-stat" }, [h("b", { text: "$" + tot.toFixed(2) }), h("span", { class: "pm-muted", text: "Estimated per month" })]), h("div", { class: "pm-stat" }, [h("b", { text: "$" + (tot * 12).toFixed(0) }), h("span", { class: "pm-muted", text: "Per year" })])])); }
        el.append(out); draw();
      } },
      { id: "travel", tier: 2, icon: "🧳", title: "Travel pill planner", desc: "How many of each medicine to pack for a trip, plus a packing list.", open: function (el) { if (noData(el)) return;
        var pp = personPick(), a = h("input", { type: "date", value: A.today() }), b = h("input", { type: "date" }), extra = h("input", { type: "number", value: 3, min: 0, style: { width: "80px" } }), out = h("div");
        el.append(h("div", { class: "pm-row" }, [pp, h("label", {}, ["Leave", a]), h("label", {}, ["Return", b]), h("label", {}, ["Extra days", extra])]), h("button", { class: "pm-btn pri", text: "Plan my pills", onclick: function () {
          if (!b.value || b.value < a.value) return A.toast("Choose a return date after the leave date.");
          var rows = []; meds(pp.value).forEach(function (m) { var n = 0, d = new Date(a.value + "T12:00"), end = new Date(b.value + "T12:00"); end.setDate(end.getDate() + (+extra.value || 0)); for (; d <= end; d.setDate(d.getDate() + 1)) times(m, iso(d)).forEach(function (t) { n += +t.qty || 1; }); if (m.sched && m.sched.type === "prn") n = (+m.sched.prnMax || 2) * 3; rows.push([label(m), n, (m.inv && m.inv.count != null ? m.inv.count : "?")]); });
          out.innerHTML = ""; var tb = h("table", {}, [h("tr", {}, [h("th", { text: "Medicine" }), h("th", { text: "Pack" }), h("th", { text: "On hand" })])]); rows.forEach(function (r) { tb.append(h("tr", {}, [h("td", { text: r[0] }), h("td", { text: r[1] }), h("td", { style: { color: typeof r[2] === "number" && r[2] < r[1] ? "#ff9a9a" : "" }, text: r[2] })])); });
          out.append(tb, h("p", { class: "pm-muted", text: "Tips: keep medicines in your carry-on in their original labeled bottles, bring a printed list (Doctor visit packet), and keep the same local times if you cross time zones unless your doctor says otherwise." }), h("button", { class: "pm-btn", text: "🖨️ Print packing list", onclick: function () { A.print("Travel pills", "<h1>Travel pills · " + A.esc(nameOf(pp.value)) + "</h1><p>" + a.value + " to " + b.value + " (+" + extra.value + " extra days)</p><table><tr><th>✓</th><th>Medicine</th><th>Quantity</th></tr>" + rows.map(function (r) { return "<tr><td>☐</td><td>" + A.esc(r[0]) + "</td><td>" + r[1] + "</td></tr>"; }).join("") + "</table>"); } }));
        } }), out);
      } }
    ]
  });
})();
