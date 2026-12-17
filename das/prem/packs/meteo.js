/* All Meteorology — Plus & Pro pack. Data: Open-Meteo forecast, archive and geocoding APIs. */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  function loc() { try { return LOC; } catch (x) { try { return JSON.parse(localStorage.getItem("atmos_loc")); } catch (y) { return null; } } }
  function U() { try { return JSON.parse(localStorage.getItem("atmos_units")) || {}; } catch (x) { return {}; } }
  function imp() { return U().t === "F"; }
  function q() { return imp() ? "&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch" : ""; }
  function tu() { return imp() ? "°F" : "°C"; }
  function wu() { return imp() ? "mph" : "km/h"; }
  function get(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }); }
  var WMO = { 0: "☀️ Clear", 1: "🌤️ Mostly clear", 2: "⛅ Partly cloudy", 3: "☁️ Overcast", 45: "🌫️ Fog", 48: "🌫️ Rime fog", 51: "🌦️ Light drizzle", 53: "🌦️ Drizzle", 55: "🌧️ Heavy drizzle", 61: "🌧️ Light rain", 63: "🌧️ Rain", 65: "🌧️ Heavy rain", 66: "🌧️ Freezing rain", 67: "🌧️ Freezing rain", 71: "🌨️ Light snow", 73: "🌨️ Snow", 75: "❄️ Heavy snow", 77: "🌨️ Snow grains", 80: "🌦️ Showers", 81: "🌧️ Showers", 82: "⛈️ Violent showers", 85: "🌨️ Snow showers", 86: "❄️ Snow showers", 95: "⛈️ Thunderstorm", 96: "⛈️ Thunderstorm, hail", 99: "⛈️ Severe thunderstorm" };
  function placePicker(onPick) {
    var inp = h("input", { placeholder: "Search a city or town", "aria-label": "Search a place" }), sug = h("div", { class: "pm-list" }), t;
    inp.oninput = function () { clearTimeout(t); t = setTimeout(function () { if (inp.value.length < 2) { sug.innerHTML = ""; return; } get("https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&name=" + encodeURIComponent(inp.value)).then(function (j) { sug.innerHTML = ""; (j.results || []).forEach(function (r) { sug.append(h("button", { class: "pm-btn sm", style: { textAlign: "left" }, text: r.name + ", " + (r.admin1 ? r.admin1 + ", " : "") + (r.country || ""), onclick: function () { sug.innerHTML = ""; inp.value = ""; onPick({ name: r.name, admin: r.admin1, country: r.country, lat: r.latitude, lon: r.longitude }); } })); }); }).catch(function () { }); }, 300); };
    return h("div", {}, [inp, sug]);
  }
  function fmtDay(s) { return new Date(s + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }

  PREM.pack({
    tiers: ["Plus", "Pro"], accent: "#1f7ae0",
    locks: [{ sel: '#nav a[href="#radar"]', tier: 1, name: "Radar" }, { sel: '#nav a[href="#models"]', tier: 1, name: "Model comparison" }, { sel: '#nav a[href="#compare"]', tier: 1, name: "Compare places" }, { sel: '#nav a[href="#trip"]', tier: 1, name: "The trip planner" },
      { sel: '#nav a[href="#sounding"]', tier: 2, name: "Soundings" }, { sel: '#nav a[href="#aviation"]', tier: 2, name: "Aviation weather" }, { sel: '#nav a[href="#tropics"]', tier: 2, name: "Tropical storms" }, { sel: '#nav a[href="#climate"]', tier: 2, name: "Climate" }, { sel: '#nav a[href="#space"]', tier: 2, name: "Space weather" }],
    routes: [{ test: /#(radar|models|compare|trip)$/, tier: 1, name: "This page", back: function () { location.hash = "now"; } }, { test: /#(sounding|aviation|tropics|climate|space)$/, tier: 2, name: "This page", back: function () { location.hash = "now"; } }],
    unlocks: [[1, "Radar, model comparison, compare places and the trip planner"], [2, "Soundings, aviation, tropical storms, climate and space weather"]],
    tools: [
      { id: "dash", tier: 1, icon: "📍", title: "My places dashboard", desc: "Live conditions for all your saved places at a glance.", open: function (el) {
        var P = A.load("places", null); if (!P) { var l = loc(); P = l ? [l] : []; }
        var grid = h("div", { class: "pm-grid" });
        function draw() { grid.innerHTML = ""; A.save("places", P); if (!P.length) grid.append(h("p", { text: "Add places below." }));
          P.forEach(function (p, i) { var card = h("div", { class: "pm-card", style: { cursor: "default" } }, [h("b", { text: p.name }), h("small", { text: "Loading…" })]); grid.append(card);
            get("https://api.open-meteo.com/v1/forecast?latitude=" + p.lat + "&longitude=" + p.lon + "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=1&timezone=auto" + q()).then(function (j) {
              var c = j.current, d = j.daily; card.innerHTML = ""; card.append(h("button", { class: "pm-tag", "aria-label": "Remove " + p.name, style: { border: "0", cursor: "pointer" }, text: "✕", onclick: function () { P.splice(i, 1); draw(); } }), h("b", { text: p.name }), h("div", { style: { fontSize: "30px", fontWeight: "800" }, text: Math.round(c.temperature_2m) + tu() }), h("small", { text: (WMO[c.weather_code] || "") + " · feels " + Math.round(c.apparent_temperature) + tu() }), h("small", { text: "H " + Math.round(d.temperature_2m_max[0]) + " / L " + Math.round(d.temperature_2m_min[0]) + " · rain " + (d.precipitation_probability_max[0] || 0) + "% · wind " + Math.round(c.wind_speed_10m) + " " + wu() }));
            }).catch(function () { card.querySelector("small").textContent = "Couldn't load right now."; }); }); }
        el.append(placePicker(function (p) { if (P.length >= 12) return A.toast("Up to 12 places."); P.push(p); draw(); }), grid); draw();
      } },
      { id: "best", tier: 1, icon: "🏖️", title: "Best day finder", desc: "Ranks the next 14 days for the beach, a hike, a run, a barbecue or a wedding.", open: function (el) {
        var act = h("select", {}, [["beach", "🏖️ Beach day"], ["hike", "🥾 Hike"], ["run", "🏃 Run"], ["bbq", "🍖 Barbecue / picnic"], ["event", "💍 Outdoor event"], ["photo", "📷 Sunset photos"]].map(function (a) { return h("option", { value: a[0], text: a[1] }); })), out = h("div"), where = loc();
        function score(a, d, i) { var tmax = d.temperature_2m_max[i], p = d.precipitation_probability_max[i] || 0, w = d.wind_speed_10m_max[i], uv = d.uv_index_max[i] || 0, cc = d.weather_code[i], C = imp() ? function (f) { return (f - 32) * 5 / 9; } : function (c) { return c; }, t = C(tmax), wk = imp() ? w * 1.609 : w;
          var s = 100 - p * .7 - Math.max(0, wk - 20) * 1.5 - (cc >= 95 ? 40 : 0);
          if (a === "beach") s -= Math.abs(t - 29) * 3 - (uv > 9 ? 0 : 0); else if (a === "hike") s -= Math.abs(t - 18) * 2.2; else if (a === "run") s -= Math.abs(t - 12) * 2.5; else if (a === "bbq") s -= Math.abs(t - 24) * 2.2; else if (a === "event") s -= Math.abs(t - 22) * 2 + p * .4; else if (a === "photo") s -= (cc === 0 ? 10 : cc <= 2 ? 0 : 20);
          return Math.max(0, Math.round(s)); }
        function run() { out.innerHTML = "Loading…"; if (!where) { out.textContent = "Pick a place first."; return; }
          get("https://api.open-meteo.com/v1/forecast?latitude=" + where.lat + "&longitude=" + where.lon + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max&forecast_days=14&timezone=auto" + q()).then(function (j) {
            var d = j.daily, rows = d.time.map(function (t, i) { return { t: t, s: score(act.value, d, i), i: i }; }).sort(function (a, b) { return b.s - a.s; }); out.innerHTML = "";
            out.append(h("p", { class: "pm-muted", text: "For " + where.name + ". Days further out are less certain." }), h("div", { class: "pm-list" }, rows.map(function (r, k) { var i = r.i; return h("div", { class: "pm-item" }, [h("b", { style: { width: "34px" }, text: k + 1 + "." }), h("div", {}, [h("b", { text: fmtDay(r.t) }), h("div", { class: "pm-muted", text: (WMO[d.weather_code[i]] || "") + " · " + Math.round(d.temperature_2m_max[i]) + "/" + Math.round(d.temperature_2m_min[i]) + tu() + " · rain " + (d.precipitation_probability_max[i] || 0) + "% · wind " + Math.round(d.wind_speed_10m_max[i]) + " " + wu() })]), h("span", { class: "pm-stat", style: { minWidth: "70px", textAlign: "center" } }, [h("b", { text: r.s }), h("span", { class: "pm-muted", text: "score" })])]); })));
          }).catch(function () { out.textContent = "Couldn't load the forecast right now."; }); }
        act.onchange = run;
        el.append(h("div", { class: "pm-row" }, [act, h("span", { class: "pm-muted", text: "Place: " }), h("b", { text: where ? where.name : "—" })]), placePicker(function (p) { where = p; el.querySelectorAll("b")[0].textContent = p.name; run(); }), out); run();
      } },
      { id: "brief", tier: 1, icon: "🗞️", title: "Printable weekly briefing", desc: "A one-page 7-day forecast for the fridge, a trip or a team.", open: function (el) {
        var where = loc(), lab = h("b", { text: where ? where.name : "—" });
        el.append(h("div", { class: "pm-row" }, [h("span", { text: "Place:" }), lab]), placePicker(function (p) { where = p; lab.textContent = p.name; }), h("button", { class: "pm-btn pri", text: "Create briefing", onclick: function () {
          if (!where) return A.toast("Pick a place.");
          get("https://api.open-meteo.com/v1/forecast?latitude=" + where.lat + "&longitude=" + where.lon + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,uv_index_max,sunrise,sunset&forecast_days=7&timezone=auto" + q()).then(function (j) { var d = j.daily;
            A.print("Weather briefing", "<h1>7-day weather · " + A.esc(where.name) + "</h1><p class=muted>Issued " + new Date().toLocaleString() + "</p><table><tr><th>Day</th><th>Sky</th><th>High / low</th><th>Rain</th><th>Wind</th><th>UV</th><th>Sun</th></tr>" + d.time.map(function (t, i) { return "<tr><td><b>" + fmtDay(t) + "</b></td><td>" + (WMO[d.weather_code[i]] || "") + "</td><td>" + Math.round(d.temperature_2m_max[i]) + " / " + Math.round(d.temperature_2m_min[i]) + tu() + "</td><td>" + (d.precipitation_probability_max[i] || 0) + "% · " + d.precipitation_sum[i] + (imp() ? " in" : " mm") + "</td><td>" + Math.round(d.wind_speed_10m_max[i]) + " " + wu() + "</td><td>" + Math.round(d.uv_index_max[i] || 0) + "</td><td>" + d.sunrise[i].slice(11) + "–" + d.sunset[i].slice(11) + "</td></tr>"; }).join("") + "</table><p class=muted>Forecast data: Open-Meteo.com.</p>");
          }).catch(function () { A.toast("Couldn't load the forecast right now."); }); } }));
      } },
      { id: "watch", tier: 2, icon: "⚡", title: "Storm & lightning watch", desc: "Watches the next 24 hours for thunderstorms, strong gusts, heavy rain, snow and heat, and alerts you.", open: function (el) {
        var cfg = A.load("watch", { gust: imp() ? 40 : 65, rain: imp() ? .3 : 8, heat: imp() ? 95 : 35, cold: imp() ? 20 : -7, on: true }), where = loc(), out = h("div");
        var f = { gust: h("input", { type: "number", value: cfg.gust, style: { width: "80px" } }), rain: h("input", { type: "number", step: .1, value: cfg.rain, style: { width: "80px" } }), heat: h("input", { type: "number", value: cfg.heat, style: { width: "80px" } }), cold: h("input", { type: "number", value: cfg.cold, style: { width: "80px" } }) };
        function check() { if (!where) { out.textContent = "Pick a place."; return; } Object.keys(f).forEach(function (k) { cfg[k] = +f[k].value; }); A.save("watch", cfg); out.innerHTML = "Checking…";
          get("https://api.open-meteo.com/v1/forecast?latitude=" + where.lat + "&longitude=" + where.lon + "&hourly=weather_code,wind_gusts_10m,precipitation,temperature_2m,cape,snowfall&forecast_hours=24&timezone=auto" + q()).then(function (j) { var H = j.hourly, al = [];
            H.time.forEach(function (t, i) { var hr = t.slice(11); if (H.weather_code[i] >= 95) al.push(["⛈️", hr, "Thunderstorm" + (H.cape[i] > 1500 ? " (very unstable air, CAPE " + Math.round(H.cape[i]) + ")" : "")]); if (H.wind_gusts_10m[i] >= cfg.gust) al.push(["💨", hr, "Gusts " + Math.round(H.wind_gusts_10m[i]) + " " + wu()]); if (H.precipitation[i] >= cfg.rain) al.push(["🌧️", hr, "Heavy rain " + H.precipitation[i] + (imp() ? " in/h" : " mm/h")]); if (H.temperature_2m[i] >= cfg.heat) al.push(["🔥", hr, "Heat " + Math.round(H.temperature_2m[i]) + tu()]); if (H.temperature_2m[i] <= cfg.cold) al.push(["🥶", hr, "Cold " + Math.round(H.temperature_2m[i]) + tu()]); if (H.snowfall[i] > 0.5) al.push(["❄️", hr, "Snow " + H.snowfall[i] + " cm/h"]); });
            out.innerHTML = ""; out.append(h("p", { class: "pm-muted", text: "Checked " + new Date().toLocaleTimeString() + " for " + where.name + ". Rechecks every 30 minutes while this page is open." }));
            if (!al.length) out.append(h("p", { text: "✅ Nothing above your limits in the next 24 hours." })); else { out.append(h("div", { class: "pm-list" }, al.slice(0, 30).map(function (a) { return h("div", { class: "pm-item" }, [h("span", { style: { fontSize: "22px" }, text: a[0] }), h("div", {}, [h("b", { text: a[1] }), " ", a[2]])]); })));
              var key = al[0][1] + al[0][2]; if (A.load("watchLast", "") !== key) { A.save("watchLast", key); try { if (Notification.permission === "granted") new Notification("Weather watch · " + where.name, { body: al[0][0] + " " + al[0][1] + " " + al[0][2] }); } catch (x) { /* ignore */ } } }
          }).catch(function () { out.textContent = "Couldn't check right now."; }); }
        el.append(h("div", { class: "pm-row" }, [h("label", {}, ["Gusts ≥ (" + wu() + ")", f.gust]), h("label", {}, ["Rain ≥ per hour", f.rain]), h("label", {}, ["Heat ≥ " + tu(), f.heat]), h("label", {}, ["Cold ≤ " + tu(), f.cold]), h("button", { class: "pm-btn pri", text: "Check now", onclick: function () { A.askNotify(); check(); } })]), placePicker(function (p) { where = p; check(); }), out); check();
        if (!window.__pmWatch) window.__pmWatch = setInterval(function () { if (document.contains(out)) check(); }, 30 * 60000);
      } },
      { id: "history", tier: 2, icon: "📜", title: "Historical weather", desc: "What the weather was on any day since 1940, anywhere.", open: function (el) {
        var where = loc(), lab = h("b", { text: where ? where.name : "—" }), d = h("input", { type: "date", max: new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10), value: new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10) }), span = h("select", {}, [[1, "That day"], [7, "That week"], [31, "That month"]].map(function (x) { return h("option", { value: x[0], text: x[1] }); })), out = h("div");
        el.append(h("div", { class: "pm-row" }, [h("span", { text: "Place:" }), lab, h("label", {}, ["Date", d]), span, h("button", { class: "pm-btn pri", text: "Look up", onclick: run })]), placePicker(function (p) { where = p; lab.textContent = p.name; }), out);
        function run() { if (!where) return A.toast("Pick a place."); var e = new Date(d.value + "T12:00"); e.setDate(e.getDate() + (+span.value - 1)); out.textContent = "Loading…";
          get("https://archive-api.open-meteo.com/v1/archive?latitude=" + where.lat + "&longitude=" + where.lon + "&start_date=" + d.value + "&end_date=" + e.toISOString().slice(0, 10) + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto" + q()).then(function (j) { var D = j.daily; out.innerHTML = "";
            out.append(A.chart(D.time.map(function (t, i) { return { x: t.slice(5), y: D.temperature_2m_max[i] }; }), { label: "Highs", unit: tu() }), h("table", {}, [h("tr", {}, ["Date", "Sky", "High", "Low", "Rain", "Wind"].map(function (x) { return h("th", { text: x }); }))].concat(D.time.map(function (t, i) { return h("tr", {}, [fmtDay(t), WMO[D.weather_code[i]] || "", D.temperature_2m_max[i] + tu(), D.temperature_2m_min[i] + tu(), D.precipitation_sum[i], D.wind_speed_10m_max[i] + " " + wu()].map(function (x) { return h("td", { text: x }); })); }))));
          }).catch(function () { out.textContent = "Couldn't load that period."; }); }
      } },
      { id: "csv", tier: 2, icon: "📥", title: "Forecast data export", desc: "Download 16 days of hourly forecast data as a spreadsheet (CSV).", open: function (el) {
        var where = loc(), lab = h("b", { text: where ? where.name : "—" });
        var vars = [["temperature_2m", "Temperature"], ["apparent_temperature", "Feels like"], ["relative_humidity_2m", "Humidity"], ["dew_point_2m", "Dew point"], ["precipitation", "Precipitation"], ["precipitation_probability", "Rain chance"], ["wind_speed_10m", "Wind"], ["wind_gusts_10m", "Gusts"], ["wind_direction_10m", "Wind direction"], ["pressure_msl", "Pressure"], ["cloud_cover", "Cloud cover"], ["visibility", "Visibility"], ["uv_index", "UV index"], ["cape", "CAPE"]];
        var boxes = vars.map(function (v, i) { return h("input", { type: "checkbox", checked: i < 8, value: v[0] }); });
        el.append(h("div", { class: "pm-row" }, [h("span", { text: "Place:" }), lab]), placePicker(function (p) { where = p; lab.textContent = p.name; }), h("div", { class: "pm-row" }, vars.map(function (v, i) { return h("label", { style: { flexDirection: "row", alignItems: "center", gap: "4px" } }, [boxes[i], v[1]]); })),
          h("button", { class: "pm-btn pri", text: "Download CSV", onclick: function () { if (!where) return A.toast("Pick a place."); var sel = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); if (!sel.length) return A.toast("Choose at least one value.");
            get("https://api.open-meteo.com/v1/forecast?latitude=" + where.lat + "&longitude=" + where.lon + "&hourly=" + sel.join(",") + "&forecast_days=16&timezone=auto" + q()).then(function (j) { var H = j.hourly, rows = [["time"].concat(sel.map(function (s) { return s + " (" + (j.hourly_units[s] || "") + ")"; }))]; H.time.forEach(function (t, i) { rows.push([t].concat(sel.map(function (s) { return H[s][i]; }))); }); A.download("forecast-" + where.name.replace(/\W+/g, "-") + ".csv", A.csv(rows), "text/csv"); }).catch(function () { A.toast("Couldn't load data right now."); }); } }));
      } }
    ]
  });
})();
