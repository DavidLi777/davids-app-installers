/* My Healthiest Habits: more tools found in the leading habit, fitness, sleep and nutrition apps.
   Habit year map, body and progress, strength log with personal records, GPS walk/run and step counter,
   sleep score and smart wake times, heart and recovery, if-then plans, nutrient checklist, coach tips
   (rule-based, no AI) and a printable health report. Everything is stored with the rest of the app's data. */
{
const $ = D.$, $$ = D.$$, esc = D.esc, S = () => D.S;
const ensure = () => { const s = S(); s.lifts = s.lifts || []; s.gps = s.gps || []; s.hr = s.hr || []; s.ifthen = s.ifthen || []; s.nutri = s.nutri || {}; s.photos = s.photos || []; s.bodyGoal = s.bodyGoal || {}; return s; };
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : null; };
const imp = () => (S().set.units || 'metric') === 'imperial';
const kgOut = kg => imp() ? D.round(kg * 2.20462, 1) + ' lb' : D.round(kg, 1) + ' kg';
const kgIn = v => imp() ? v / 2.20462 : v;
const cmOut = cm => imp() ? D.round(cm / 2.54, 1) + ' in' : D.round(cm, 1) + ' cm';
const cmIn = v => imp() ? v * 2.54 : v;
const kmOut = km => imp() ? D.round(km * 0.621371, 2) + ' mi' : D.round(km, 2) + ' km';
const card = (title, body, cls = '') => `<div class="card ${cls}"><h2 style="margin-top:0">${title}</h2>${body}</div>`;
const page = (h1, lead, body) => `<section class="band"><div class="wrap"><h1>${h1}</h1><p class="lead">${lead}</p><div class="grid g2" style="margin-top:18px">${body}</div></div></section>`;
const spark = (vals, w = 320, h = 70, col = 'var(--c-move, #14845a)') => { const v = vals.filter(x => x != null); if (v.length < 2) return '<p class="small">Log a few entries to see the trend.</p>'; const mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1; const pts = v.map((y, i) => `${(i / (v.length - 1) * (w - 8) + 4).toFixed(1)},${(h - 6 - (y - mn) / r * (h - 12)).toFixed(1)}`).join(' '); return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Trend"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`; };

/* ---------- 1. Habit year map ---------- */
D.V.yearmap = {
  html() {
    const s = ensure(); const hs = s.habits.filter(h => !h.archived);
    const days = D.lastN(371); const first = D.parse(days[0]).getDay(); const pad = Array(first).fill(null).concat(days);
    const grid = (fn, col) => { let out = ''; pad.forEach((k, i) => { const x = Math.floor(i / 7) * 13, y = (i % 7) * 13; if (!k) return; const v = fn(k); out += `<rect x="${x}" y="${y}" width="11" height="11" rx="2.5" fill="${v ? col : 'var(--line, #e4e8f0)'}" opacity="${v ? D.clamp(.35 + v * .65, .35, 1) : 1}"><title>${D.day(k)}${v ? ' · done' : ''}</title></rect>`; }); return `<div class="scroll"><svg viewBox="0 0 ${Math.ceil(pad.length / 7) * 13} 91" style="min-width:640px;width:100%" role="img" aria-label="Year of check-ins">${out}</svg></div>`; };
    const all = k => { const due = hs.length; if (!due) return 0; const d = hs.filter(h => h.days && h.days[k]).length; return d / due; };
    const best = h => { let b = 0, c = 0; days.forEach(k => { if (h.days && h.days[k]) { c++; b = Math.max(b, c); } else c = 0; }); return b; };
    return page('Habit year', 'Every day of the last year at a glance. Darker squares mean more of your habits were done that day.',
      card('All habits', grid(all, 'var(--c-move, #14845a)'), 'span2') +
      (hs.length ? hs.map(h => card(esc(h.name), grid(k => (h.days && h.days[k]) ? 1 : 0, D.COL[h.cat] || 'var(--c-self, #2f5bea)') + `<p class="small">Done on ${days.filter(k => h.days && h.days[k]).length} days in the last year · longest streak ${best(h)} days</p>`, 'span2')).join('') : card('No habits yet', '<p>Add habits on the <a href="#habits">Habits</a> page to fill in your year.</p>')));
  }
};

/* ---------- 2. Body and progress ---------- */
const PARTS = [['waist', 'Waist'], ['hips', 'Hips'], ['chest', 'Chest'], ['arm', 'Upper arm'], ['thigh', 'Thigh'], ['neck', 'Neck']];
D.V.bodyprog = {
  html() {
    const s = ensure(); const rows = s.body.slice().sort((a, b) => a.d.localeCompare(b.d));
    const lastW = rows.filter(b => b.w).pop(); const firstW = rows.filter(b => b.w)[0];
    const g = s.bodyGoal; let proj = '';
    if (lastW && g.w) { const ws = rows.filter(b => b.w).slice(-28); if (ws.length >= 2) { const dd = (D.parse(ws[ws.length - 1].d) - D.parse(ws[0].d)) / 864e5 || 1; const rate = (ws[ws.length - 1].w - ws[0].w) / dd; const need = g.w - lastW.w; if (rate && Math.sign(rate) === Math.sign(need)) { const n = Math.round(need / rate); proj = `<p>At your recent pace you would reach ${kgOut(g.w)} around <b>${D.day(D.addDays(D.td(), n))}</b>.</p>`; } else proj = '<p class="small">Your recent trend is not moving toward the goal yet.</p>'; } }
    const latest = p => { const r = rows.filter(b => b.m && b.m[p]).pop(); return r ? cmOut(r.m[p]) : '–'; };
    const bf = (() => { const p = s.prof, r = rows.filter(b => b.m && b.m.waist && b.m.neck).pop(); if (!r || !p.h) return null; const h = p.h, w = r.m.waist, n = r.m.neck, hip = r.m.hips; if (p.sex === 'm') return 495 / (1.0324 - .19077 * Math.log10(w - n) + .15456 * Math.log10(h)) - 450; if (!hip) return null; return 495 / (1.29579 - .35004 * Math.log10(w + hip - n) + .221 * Math.log10(h)) - 450; })();
    return page('Body and progress', 'Weight goal, body measurements and progress photos, kept privately with the rest of your data.',
      card('Weight goal', `<p>${lastW ? `Now <b>${kgOut(lastW.w)}</b>${firstW && firstW !== lastW ? ` (${lastW.w - firstW.w > 0 ? '+' : ''}${kgOut(lastW.w - firstW.w)} since ${D.day(firstW.d)})` : ''}` : 'No weight logged yet. Log it on the <a href="#health">Health</a> page.'}</p>${proj}
        <form data-s="bpGoal" class="row"><label for="bpG" class="sr">Goal weight</label><input id="bpG" type="number" step="0.1" placeholder="Goal (${imp() ? 'lb' : 'kg'})" value="${g.w ? D.round(imp() ? g.w * 2.20462 : g.w, 1) : ''}" style="max-width:160px"><button class="btn sm">Save goal</button></form>${spark(rows.filter(b => b.w).slice(-60).map(b => b.w))}`) +
      card('Measurements', `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">${PARTS.map(p => `<div class="fact"><span>${p[1]}</span><b>${latest(p[0])}</b></div>`).join('')}</div>${bf ? `<p style="margin-top:10px">Estimated body fat (US Navy method): <b>${D.round(bf, 1)}%</b></p>` : '<p class="small" style="margin-top:10px">Add waist, neck (and hips) to estimate body fat.</p>'}
        <form data-s="bpMeas" class="grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:10px">${PARTS.map(p => `<label>${p[1]} (${imp() ? 'in' : 'cm'})<input type="number" step="0.1" name="${p[0]}"></label>`).join('')}<button class="btn sm" style="align-self:end">Save today</button></form>`) +
      card('Progress photos', `<p class="small">Photos stay on this device and in your private backup. Up to 24.</p><div class="row" style="flex-wrap:wrap;gap:8px">${s.photos.map((p, i) => `<figure style="margin:0;width:120px"><img src="${p.src}" alt="Progress photo ${esc(D.day(p.d))}" style="width:120px;height:160px;object-fit:cover;border-radius:10px"><figcaption class="small">${esc(D.day(p.d))} <button class="btn sm alt" data-a="delPh" data-i="${i}" aria-label="Delete photo">×</button></figcaption></figure>`).join('') || '<p class="small">No photos yet.</p>'}</div><label class="btn sm" style="margin-top:10px;display:inline-flex">Add photo<input type="file" accept="image/*" data-c="addPh" hidden></label>`, 'span2'));
  },
  acts: { delPh: el => { ensure().photos.splice(+el.dataset.i, 1); D.save(); D.rerender(); } },
  chg: { addPh: el => { const f = el.files && el.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 480 / Math.max(img.width, img.height)); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); const s = ensure(); s.photos.push({ d: D.td(), src: c.toDataURL('image/jpeg', .72) }); if (s.photos.length > 24) s.photos.shift(); D.save(); D.rerender(); D.toast('Photo added'); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); } }
};
D.G.bpGoal = f => { const v = num($('#bpG', f).value); ensure().bodyGoal.w = v ? kgIn(v) : null; D.save(); D.rerender(); D.toast('Goal saved'); };
D.G.bpMeas = f => { const s = ensure(); const k = D.td(); let e = s.body.find(b => b.d === k); if (!e) { e = { d: k }; s.body.push(e); } e.m = e.m || {}; let n = 0; PARTS.forEach(p => { const v = num(f.elements[p[0]].value); if (v) { e.m[p[0]] = cmIn(v); n++; } }); if (!n) return D.toast('Enter at least one measurement'); D.save(); D.rerender(); D.toast('Measurements saved'); };

/* ---------- 3. Strength log ---------- */
const EX = ['Squat', 'Bench press', 'Deadlift', 'Overhead press', 'Barbell row', 'Pull-up', 'Push-up', 'Lunge', 'Hip thrust', 'Leg press', 'Lat pulldown', 'Dumbbell curl', 'Plank (seconds)'];
const e1rm = (w, r) => r <= 1 ? w : w * (1 + r / 30);
D.V.lifts = {
  html() {
    const s = ensure(); const by = {}; s.lifts.forEach(l => (by[l.ex] = by[l.ex] || []).push(l));
    const prs = Object.entries(by).map(([ex, ls]) => { const b = ls.reduce((a, l) => e1rm(l.w, l.r) > e1rm(a.w, a.r) ? l : a); return `<tr><td><b>${esc(ex)}</b></td><td class="n">${kgOut(b.w)} × ${b.r}</td><td class="n">${kgOut(e1rm(b.w, b.r))}</td><td>${esc(D.day(b.d))}</td></tr>`; }).join('');
    const recent = s.lifts.slice(-25).reverse().map((l, i) => `<tr><td>${esc(D.day(l.d))}</td><td>${esc(l.ex)}</td><td class="n">${l.sets} × ${l.r} @ ${kgOut(l.w)}</td><td class="n">${kgOut(l.sets * l.r * l.w)}</td><td><button class="btn sm alt" data-a="delL" data-i="${s.lifts.length - 1 - i}" aria-label="Delete">×</button></td></tr>`).join('');
    return page('Strength log', 'Log sets, reps and weight. Personal records and estimated one-rep maxes (Epley formula) update automatically.',
      card('Log a lift', `<form data-s="liftAdd" class="grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px"><label>Exercise<input list="exList" name="ex" required placeholder="e.g. Squat"></label><datalist id="exList">${EX.map(x => `<option value="${x}">`).join('')}</datalist><label>Sets<input type="number" name="sets" min="1" value="3" required></label><label>Reps<input type="number" name="r" min="1" value="8" required></label><label>Weight (${imp() ? 'lb' : 'kg'})<input type="number" name="w" step="0.5" min="0" value="0"></label><label>Date<input type="date" name="d" value="${D.td()}"></label><button class="btn sm" style="align-self:end">Add</button></form>`) +
      card('Personal records', prs ? `<div class="scroll"><table><thead><tr><th>Exercise</th><th class="n">Best set</th><th class="n">Est. 1RM</th><th>Date</th></tr></thead><tbody>${prs}</tbody></table></div>` : '<p class="small">Your records will appear here.</p>') +
      card('Recent sets', recent ? `<div class="scroll"><table><thead><tr><th>Date</th><th>Exercise</th><th class="n">Sets</th><th class="n">Volume</th><th></th></tr></thead><tbody>${recent}</tbody></table></div>` : '<p class="small">Nothing logged yet.</p>', 'span2'));
  },
  acts: { delL: el => { ensure().lifts.splice(+el.dataset.i, 1); D.save(); D.rerender(); } }
};
D.G.liftAdd = f => { const s = ensure(); const ex = f.elements.ex.value.trim(); if (!ex) return; const w = kgIn(num(f.elements.w.value) || 0), r = Math.max(1, +f.elements.r.value || 1), sets = Math.max(1, +f.elements.sets.value || 1), d = f.elements.d.value || D.td(); const prev = s.lifts.filter(l => l.ex.toLowerCase() === ex.toLowerCase()).reduce((m, l) => Math.max(m, e1rm(l.w, l.r)), 0); s.lifts.push({ d, ex, sets, r, w }); if (s.lifts.length > 3000) s.lifts.shift(); s.acts.push({ id: D.uid(), d, type: 'strength', min: Math.max(5, sets * 3), int: 2 }); D.save(); D.rerender(); D.toast(e1rm(w, r) > prev && prev ? 'New personal record! 🎉' : 'Logged'); };

/* ---------- 4. GPS walk/run and step counter ---------- */
let gpsW = null, gpsPts = [], gpsT0 = 0, gpsTimer = null, stepOn = false, steps = 0, lastPeak = 0, smooth = 9.8;
const hav = (a, b) => { const R = 6371, t = Math.PI / 180, dLa = (b[0] - a[0]) * t, dLo = (b[1] - a[1]) * t; const x = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const gpsKm = () => { let k = 0; for (let i = 1; i < gpsPts.length; i++) k += hav(gpsPts[i - 1], gpsPts[i]); return k; };
const onMotion = e => { const a = e.accelerationIncludingGravity; if (!a) return; const m = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2); smooth = smooth * .8 + m * .2; const now = Date.now(); if (smooth > 11.2 && now - lastPeak > 300) { steps++; lastPeak = now; const el = $('#stepLive'); if (el) el.textContent = steps; } };
D.V.gps = {
  html() {
    const s = ensure(); const on = !!gpsW; const km = gpsKm(), mins = on ? (Date.now() - gpsT0) / 6e4 : 0;
    const hist = s.gps.slice(-12).reverse().map(g => `<tr><td>${esc(D.day(g.d))}</td><td>${esc(g.kind)}</td><td class="n">${kmOut(g.km)}</td><td class="n">${D.dur(g.min)}</td><td class="n">${g.km > .05 ? D.round(g.min / (imp() ? g.km * .621371 : g.km), 1) + (imp() ? ' min/mi' : ' min/km') : '–'}</td></tr>`).join('');
    return page('GPS walk and run', 'Track distance, time and pace with your phone\'s location, or count steps with its motion sensor. Nothing leaves your device.',
      card('Track a walk or run', `<div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px"><div class="fact"><span>Distance</span><b id="gpsKm">${kmOut(km)}</b></div><div class="fact"><span>Time</span><b id="gpsMin">${D.dur(mins)}</b></div><div class="fact"><span>Pace</span><b id="gpsPace">${km > .05 ? D.round(mins / (imp() ? km * .621371 : km), 1) : '–'}</b></div></div>
        <div class="row" style="margin-top:12px"><select id="gpsKind" style="width:auto">${['Walk', 'Run', 'Hike', 'Bike'].map(k => `<option>${k}</option>`).join('')}</select>${on ? '<button class="btn" data-a="gpsStop">Stop and save</button>' : '<button class="btn" data-a="gpsStart">Start</button>'}</div><p class="small">Keep this page open while tracking. Accuracy depends on your device and sky view.</p>`) +
      card('Step counter', `<div class="big" id="stepLive">${steps}</div><p class="small">Counts steps with your phone's motion sensor while this page is open. Add them to today's steps when you finish.</p><div class="row">${stepOn ? '<button class="btn" data-a="stepStop">Stop and add to today</button>' : '<button class="btn" data-a="stepStart">Start counting</button>'}</div>`) +
      card('Recent sessions', hist ? `<div class="scroll"><table><thead><tr><th>Date</th><th>Type</th><th class="n">Distance</th><th class="n">Time</th><th class="n">Pace</th></tr></thead><tbody>${hist}</tbody></table></div>` : '<p class="small">No tracked sessions yet.</p>', 'span2'));
  },
  acts: {
    gpsStart: () => { if (!navigator.geolocation) return D.toast('Location is not available on this device'); gpsPts = []; gpsT0 = Date.now(); gpsW = navigator.geolocation.watchPosition(p => { if (p.coords.accuracy > 50) return; const pt = [p.coords.latitude, p.coords.longitude]; const l = gpsPts[gpsPts.length - 1]; if (!l || hav(l, pt) > .004) gpsPts.push(pt); }, e => D.toast(e.code === 1 ? 'Allow location access to track your route' : 'Waiting for a GPS signal…'), { enableHighAccuracy: true, maximumAge: 2000 }); gpsTimer = setInterval(() => { const km = gpsKm(), m = (Date.now() - gpsT0) / 6e4; const a = $('#gpsKm'), b = $('#gpsMin'), c = $('#gpsPace'); if (a) a.textContent = kmOut(km); if (b) b.textContent = D.dur(m); if (c) c.textContent = km > .05 ? D.round(m / (imp() ? km * .621371 : km), 1) : '–'; }, 1000); D.rerender(); D.toast('Tracking started'); },
    gpsStop: () => { if (gpsW != null) navigator.geolocation.clearWatch(gpsW); clearInterval(gpsTimer); gpsW = null; const s = ensure(); const km = gpsKm(), min = Math.max(1, Math.round((Date.now() - gpsT0) / 6e4)); const kind = ($('#gpsKind') || {}).value || 'Walk'; s.gps.push({ d: D.td(), kind, km: D.round(km, 3), min }); s.acts.push({ id: D.uid(), d: D.td(), type: kind.toLowerCase() === 'run' ? 'run' : kind.toLowerCase() === 'bike' ? 'cycle' : 'walk', min, int: kind === 'Run' ? 3 : 2 }); D.save(); D.rerender(); D.toast(`Saved ${kmOut(km)} in ${D.dur(min)}`); },
    stepStart: async () => { try { if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') return D.toast('Motion access was not allowed'); } } catch (e) {} steps = 0; stepOn = true; addEventListener('devicemotion', onMotion); D.rerender(); D.toast('Counting steps — keep your phone with you'); },
    stepStop: () => { removeEventListener('devicemotion', onMotion); stepOn = false; const s = ensure(), k = D.td(); s.steps[k] = (s.steps[k] || 0) + steps; D.save(); D.toast(`Added ${steps} steps to today`); steps = 0; D.rerender(); }
  }
};

/* ---------- 5. Sleep score and smart wake times ---------- */
D.sleepScore = () => {
  const s = S(); const L = s.sleep.slice().sort((a, b) => a.d.localeCompare(b.d)).slice(-7); if (!L.length) return null;
  const mins = L.map(n => D.sleepMins ? D.sleepMins(n) : 0); const avg = mins.reduce((a, b) => a + b, 0) / mins.length;
  const dur = D.clamp(100 - Math.abs(avg - 480) / 1.8, 0, 100);
  const beds = L.map(n => { let m = D.toMin(n.bed); if (m < 720) m += 1440; return m; }); const mb = beds.reduce((a, b) => a + b, 0) / beds.length; const sd = Math.sqrt(beds.reduce((a, b) => a + (b - mb) ** 2, 0) / beds.length);
  const cons = D.clamp(100 - sd * 1.1, 0, 100); const q = L.reduce((a, n) => a + (+n.q || 3), 0) / L.length * 20;
  const score = Math.round(dur * .45 + cons * .3 + q * .25);
  return { score, avg, sd, q: q / 20, n: L.length, parts: [['Duration', dur], ['Consistency', cons], ['Quality', q]] };
};
D.V.sleepscore = {
  html() {
    const r = D.sleepScore(); const now = D.nowMin(); const cyc = n => D.fmt(now + 15 + n * 90);
    return page('Sleep score', 'A simple 0–100 score from your last 7 nights: how long, how regular and how well you slept. Plus wake-up times that line up with full sleep cycles.',
      card('Your score', r ? `<div class="big">${r.score}<small>/100</small></div><p class="small">${r.n} nights · average ${D.dur(r.avg)} · bedtime varies by about ${Math.round(r.sd)} min</p>${r.parts.map(p => `<p class="lab">${p[0]}</p>${D.bar(p[1], p[1] >= 70 ? 'var(--c-move)' : p[1] >= 50 ? 'var(--sun)' : 'var(--c-rest)')}`).join('')}<p class="small" style="margin-top:8px">${r.score >= 80 ? 'Excellent. Keep your schedule steady.' : r.avg < 420 ? 'You are short on sleep. Try going to bed 30 minutes earlier for a week.' : r.sd > 45 ? 'Your bedtime moves around a lot. A fixed bedtime, even on weekends, helps most.' : 'Good. Small gains come from a dark, cool room and no screens in the last hour.'}</p>` : '<p>Log a few nights on the <a href="#sleep">Sleep</a> page to get your score.</p>') +
      card('Smart wake times', `<p>If you go to sleep now, waking at one of these times lands at the end of a 90-minute sleep cycle (allowing 15 minutes to fall asleep):</p><div class="row" style="flex-wrap:wrap;gap:8px">${[4, 5, 6].map(n => `<span class="pill" style="padding:8px 12px;border:1px solid var(--line);border-radius:999px"><b>${cyc(n)}</b> · ${n} cycles</span>`).join('')}</div>
        <form data-s="wakeCalc" class="row" style="margin-top:12px"><label for="wkT" style="margin:0">Need to wake at</label><input id="wkT" type="time" value="07:00" style="width:auto"><button class="btn sm">Best bedtimes</button></form><p id="wkOut" class="small"></p>`));
  }
};
D.G.wakeCalc = f => { const w = D.toMin($('#wkT', f).value || '07:00'); $('#wkOut').innerHTML = 'Go to bed at ' + [6, 5, 4].map(n => `<b>${D.fmt(w - 15 - n * 90)}</b> (${n} cycles)`).join(', ') + '.'; };

/* ---------- 6. Heart and recovery ---------- */
D.V.heart = {
  html() {
    const s = ensure(); const L = s.hr.slice().sort((a, b) => a.d.localeCompare(b.d)); const last = L[L.length - 1];
    const base = k => { const v = L.slice(-8, -1).map(x => x[k]).filter(x => x); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    let status = 'Log a morning reading for a few days to set your baseline.';
    if (last && base('rhr')) { const dr = last.rhr - base('rhr'), dh = last.hrv && base('hrv') ? (last.hrv - base('hrv')) / base('hrv') * 100 : 0; status = dr >= 5 || dh <= -15 ? '<b>Take it easy today.</b> Resting heart rate is up or HRV is down versus your week: a sign of stress, poor sleep or illness.' : dr <= -2 && dh >= 5 ? '<b>Well recovered.</b> A good day for a harder workout.' : '<b>Normal.</b> Train as planned.'; }
    return page('Heart and recovery', 'Log your resting heart rate and HRV (from any watch or a finger-on-camera app) each morning. Changes from your own baseline say more than any single number.',
      card('Today', `<p>${status}</p><form data-s="hrAdd" class="row" style="flex-wrap:wrap"><label>Resting HR (bpm)<input name="rhr" type="number" min="25" max="150" style="width:110px"></label><label>HRV (ms)<input name="hrv" type="number" min="5" max="300" style="width:110px"></label><button class="btn sm" style="align-self:end">Save</button></form>`) +
      card('Resting heart rate', spark(L.slice(-60).map(x => x.rhr), 320, 70, 'var(--c-rest, #e8475f)') + (base('rhr') ? `<p class="small">7-day baseline ${Math.round(base('rhr'))} bpm</p>` : '')) +
      card('HRV', spark(L.slice(-60).map(x => x.hrv || null), 320, 70, 'var(--c-sleep, #6a5ae0)') + (base('hrv') ? `<p class="small">7-day baseline ${Math.round(base('hrv'))} ms</p>` : '')));
  }
};
D.G.hrAdd = f => { const s = ensure(), k = D.td(); const rhr = num(f.elements.rhr.value), hrv = num(f.elements.hrv.value); if (!rhr && !hrv) return D.toast('Enter a reading'); s.hr = s.hr.filter(x => x.d !== k); s.hr.push({ d: k, rhr, hrv }); D.save(); D.rerender(); D.toast('Saved'); };

/* ---------- 7. If-then plans ---------- */
D.V.ifthen = {
  html() {
    const s = ensure();
    return page('If-then plans', 'Implementation intentions: decide in advance exactly what you will do when a situation comes up. Research shows they roughly double follow-through.',
      card('New plan', `<form data-s="itAdd" class="grid" style="gap:8px"><label>If… (the situation)<input name="if" required placeholder="It's 7 pm and I'm on the couch"></label><label>Then I will…<input name="then" required placeholder="Put on my shoes and walk for 10 minutes"></label><button class="btn sm">Add plan</button></form><p class="small">Ideas: “If I feel like a snack after dinner, then I'll make tea.” “If it's raining, then I'll do the 15-minute home workout.”</p>`) +
      card('Your plans', s.ifthen.length ? s.ifthen.map((p, i) => `<div class="row sb" style="border-bottom:1px solid var(--line);padding:8px 0"><div><b>If</b> ${esc(p.if)}, <b>then</b> ${esc(p.then)}<br><span class="small">Used ${p.used || 0} times</span></div><div class="row"><button class="btn sm" data-a="itUse" data-i="${i}">Did it</button><button class="btn sm alt" data-a="itDel" data-i="${i}" aria-label="Delete">×</button></div></div>`).join('') : '<p class="small">No plans yet.</p>'));
  },
  acts: { itUse: el => { const p = ensure().ifthen[+el.dataset.i]; p.used = (p.used || 0) + 1; D.save(); D.rerender(); D.toast('Nice follow-through'); }, itDel: el => { ensure().ifthen.splice(+el.dataset.i, 1); D.save(); D.rerender(); } }
};
D.G.itAdd = f => { ensure().ifthen.push({ if: f.elements.if.value.trim(), then: f.elements.then.value.trim(), used: 0 }); D.save(); D.rerender(); };

/* ---------- 8. Nutrient checklist ---------- */
const NUT = [['Leafy greens', 'Folate, vitamin K, magnesium'], ['Colorful fruit', 'Vitamin C, potassium, fiber'], ['Beans or lentils', 'Fiber, iron, plant protein'], ['Whole grains', 'B vitamins, fiber'], ['Nuts or seeds', 'Vitamin E, healthy fats, zinc'], ['Fish or omega-3 source', 'Omega-3 fats, vitamin D'], ['Dairy or fortified alternative', 'Calcium, vitamin D, B12'], ['Eggs, meat, tofu or tempeh', 'Protein, iron, B12'], ['Orange or red vegetables', 'Vitamin A (beta-carotene)'], ['Cruciferous vegetables', 'Fiber, vitamin C, sulforaphane'], ['Fermented food', 'Live cultures for gut health'], ['Herbs and spices', 'Polyphenols']];
D.V.nutrients = {
  html() {
    const s = ensure(), k = D.td(), t = s.nutri[k] || {}; const n = NUT.filter((_, i) => t[i]).length;
    const wk = D.lastN(7).map(d => NUT.filter((_, i) => (s.nutri[d] || {})[i]).length);
    return page('Nutrient checklist', 'Instead of counting every vitamin, tick off the food groups that cover them. Aim for at least 8 of 12 a day.',
      card(`Today · ${n} of ${NUT.length}`, `${D.bar(n / NUT.length * 100)}<div style="margin-top:10px">${NUT.map((x, i) => `<label class="task"><input type="checkbox" data-c="nuT" data-i="${i}" ${t[i] ? 'checked' : ''}><span><b>${x[0]}</b><br><span class="small">${x[1]}</span></span></label>`).join('')}</div>`) +
      card('Last 7 days', `<div class="row" style="align-items:end;gap:6px;height:120px">${wk.map((v, i) => `<div style="flex:1;text-align:center"><div style="height:${v / 12 * 90}px;background:var(--c-meal, #ff8a4c);border-radius:6px 6px 0 0"></div><span class="small">${D.wd(D.lastN(7)[i])}</span></div>`).join('')}</div><p class="small">Average ${D.round(wk.reduce((a, b) => a + b, 0) / 7, 1)} groups a day.</p>`));
  },
  chg: { nuT: el => { const s = ensure(), k = D.td(); s.nutri[k] = s.nutri[k] || {}; s.nutri[k][el.dataset.i] = el.checked; D.save(); D.rerender(); } }
};

/* ---------- 9. Coach tips (rule-based, no AI) ---------- */
D.coachTips = () => {
  const s = ensure(), out = []; const k = D.td(), wk = D.lastN(7);
  const sl = D.sleepScore(); if (sl) { if (sl.avg < 420) out.push(['Sleep', `You averaged ${D.dur(sl.avg)} of sleep this week. Adults need 7–9 hours. Set a bedtime alarm 30 minutes earlier tonight.`, '#sleepscore']); if (sl.sd > 45) out.push(['Sleep', 'Your bedtime varies by more than 45 minutes. Keeping the same bedtime every day is the single strongest sleep habit.', '#sleep']); } else out.push(['Sleep', 'Log last night\'s sleep to get sleep advice.', '#sleep']);
  const mins = s.acts.filter(a => wk.includes(a.d)).reduce((a, b) => a + (b.min || 0), 0); out.push(['Move', mins >= 150 ? `${mins} active minutes this week: you've met the 150-minute guideline. Add 2 strength days if you haven't.` : `${mins} of 150 active minutes this week. A brisk 20-minute walk today keeps you on track.`, '#move']);
  const st = wk.map(d => s.steps[d] || 0).filter(x => x); if (st.length) { const avg = st.reduce((a, b) => a + b, 0) / st.length; if (avg < (s.stepGoal || 7000)) out.push(['Move', `Your steps average ${Math.round(avg)} a day. Try a 10-minute walk after lunch to close the gap to ${s.stepGoal || 7000}.`, '#gps']); }
  const w = s.water[k] || 0; if (w < (s.waterGoal || 8) / 2 && D.nowMin() > 780) out.push(['Water', `Only ${w} glasses so far today. Keep a bottle where you can see it.`, '#today']);
  const md = s.moods.filter(m => wk.includes(m.d)); if (md.length >= 3) { const a = md.reduce((x, y) => x + y.m, 0) / md.length; if (a < 2.6) out.push(['Mind', 'Your mood has been low this week. A short walk outside, a call with a friend or a breathing break can help. If low mood lasts two weeks or more, talk to a doctor or counselor.', '#mind']); }
  const nu = Object.values(s.nutri[k] || {}).filter(Boolean).length; if (nu < 4 && D.nowMin() > 900) out.push(['Food', 'Fewer than 4 food groups ticked today. Add a fruit and a vegetable to your next meal.', '#nutrients']);
  const hs = s.habits.filter(h => !h.archived); if (hs.length) { const weak = hs.map(h => [h, wk.filter(d => h.days && h.days[d]).length]).sort((a, b) => a[1] - b[1])[0]; if (weak && weak[1] < 3) out.push(['Habits', `“${weak[0].name}” was done ${weak[1]} times this week. Attach it to something you already do (“After I…, I will…”) or make it smaller.`, '#ifthen']); } else out.push(['Habits', 'Start with one tiny habit you can do in under two minutes.', '#habits']);
  return out;
};
D.V.tips = {
  html() {
    const T = D.coachTips();
    return page('Coach tips', 'Personal suggestions worked out from your own logs with proven health guidelines. Updated every time you open this page. General wellness information, not medical advice.',
      T.map(t => card(esc(t[0]), `<p>${esc(t[1])}</p><a class="btn sm alt" href="${t[2]}">Open</a>`)).join(''));
  }
};

/* ---------- 10. Printable health report ---------- */
D.V.report = {
  html() {
    const s = ensure(), wk = D.lastN(30); const sl = D.sleepScore(); const ws = s.body.filter(b => b.w).sort((a, b) => a.d.localeCompare(b.d));
    const act = s.acts.filter(a => wk.includes(a.d)).reduce((a, b) => a + (b.min || 0), 0); const stp = wk.map(d => s.steps[d] || 0).filter(x => x);
    const md = s.moods.filter(m => wk.includes(m.d)); const hrL = s.hr.filter(x => wk.includes(x.d));
    const row = (a, b) => `<tr><td>${a}</td><td class="n"><b>${b}</b></td></tr>`;
    return `<section class="band"><div class="wrap"><div class="row sb"><h1>30-day health report</h1><button class="btn" data-a="print">Print or save as PDF</button></div><p class="lead">${esc(S().set.name || 'Your')} summary for ${esc(D.day(wk[0]))} to ${esc(D.day(wk[29]))}. Share it with a doctor or coach.</p>
<div class="card"><table><tbody>${row('Sleep score (last 7 nights)', sl ? sl.score + '/100' : '–')}${row('Average sleep', sl ? D.dur(sl.avg) : '–')}${row('Active minutes', act)}${row('Average steps', stp.length ? Math.round(stp.reduce((a, b) => a + b, 0) / stp.length) : '–')}${row('Weight', ws.length ? kgOut(ws[ws.length - 1].w) + (ws.length > 1 ? ` (${ws[ws.length - 1].w - ws[0].w >= 0 ? '+' : ''}${kgOut(ws[ws.length - 1].w - ws[0].w)} overall)` : '') : '–')}${row('Average mood (1–5)', md.length ? D.round(md.reduce((a, b) => a + b.m, 0) / md.length, 1) : '–')}${row('Resting heart rate', hrL.length && hrL.some(x => x.rhr) ? Math.round(hrL.filter(x => x.rhr).reduce((a, b) => a + b.rhr, 0) / hrL.filter(x => x.rhr).length) + ' bpm' : '–')}${row('Habits tracked', s.habits.filter(h => !h.archived).length)}${row('Strength sets logged', s.lifts.filter(l => wk.includes(l.d)).length)}</tbody></table></div>
<p class="small" style="margin-top:10px">Created with My Healthiest Habits. General wellness information, not a medical record.</p></div></section>`;
  },
  acts: { print: () => window.print() }
};

/* ---------- register pages in navigation ---------- */
const add = (key, label, group) => { if (!D.ORDER.find(o => o[0] === key)) D.ORDER.splice(D.ORDER.findIndex(o => o[0] === 'settings'), 0, [key, label]); const g = D.GROUPS.find(x => x[0] === group); if (g && !g[2].includes(key)) g[2].push(key); };
add('yearmap', 'Habit year', 'insights'); add('sleepscore', 'Sleep score', 'insights'); add('heart', 'Heart & recovery', 'insights'); add('report', 'Health report', 'insights');
add('bodyprog', 'Body & progress', 'track'); add('lifts', 'Strength log', 'track'); add('gps', 'GPS & steps', 'track'); add('nutrients', 'Nutrients', 'track');
add('ifthen', 'If-then plans', 'plan'); add('tips', 'Coach tips', 'connect');
const cg = D.GROUPS.find(x => x[0] === 'connect'); if (cg) cg[3] = 'Coach tips and the community';
}
