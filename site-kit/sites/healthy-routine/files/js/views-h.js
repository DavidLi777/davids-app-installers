/* Extensions to existing sections + desktop app integration */
{
const $ = D.$, $$ = D.$$, esc = D.esc;
const merge = (v, part) => { ['acts', 'chg', 'inp', 'sub'].forEach(k => { if (part[k]) D.V[v][k] = Object.assign(D.V[v][k] || {}, part[k]); }); };

/* ---------- Desktop app: icon, menu bar, badge, notifications ---------- */
const drawIcon = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#2f5bea'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffc533'; g.beginPath(); g.moveTo(128, 8); g.arc(128, 128, 120, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 52, 0, Math.PI * 2); g.fill(); return c.toDataURL('image/png'); };
const trayIcon = () => { const c = document.createElement('canvas'); c.width = c.height = 36; const g = c.getContext('2d'); g.fillStyle = '#000'; g.beginPath(); g.arc(18, 18, 15, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = '#000'; g.stroke(); g.beginPath(); g.moveTo(18, 3); g.arc(18, 18, 15, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); return c.toDataURL('image/png'); };
let lastTray = '';
D.desktopInit = async () => {
  const d = D.caps.desktop; if (!d) return;
  try { D.installState = d.install ? await d.install.state() : 'unavailable'; } catch (e) { D.installState = 'unavailable'; }
  if (d.app && d.app.dock) { d.app.dock.setIcon(drawIcon()).catch(() => {}); D.isApp = true; }
  D.desktopSync();
};
D.desktopSync = async () => {
  const d = D.caps.desktop; if (!d || !d.tray) return;
  const L = D.H.todayList().filter(h => h.type !== 'quit'); const left = L.filter(h => !D.H.done(h, D.td())).length;
  if (d.app && d.app.dock) d.app.dock.setBadge(left ? String(left) : '').catch(() => {});
  const title = `${L.length - left}/${L.length}`; if (title === lastTray) return;
  try { const st = await d.permissions.state('menu-bar'); if (st !== 'granted') return; lastTray = title;
    await d.tray.set({ icon: trayIcon(), title, toolTip: 'Healthy Routine: ' + title + ' habits done today', menu: [{ label: 'Open Today', click: () => { d.window.show(); D.go('today'); } }, { label: 'Start a routine', click: () => { d.window.show(); D.go('routines'); } }, { label: 'Log water (+1 glass)', click: () => { const k = D.td(); D.S.water[k] = (D.S.water[k] || 0) + 1; D.save(); D.rerender(); } }, { label: 'Journal', click: () => { d.window.show(); D.go('mind'); } }] });
  } catch (e) {}
};

/* ---------- TODAY: extra cards ---------- */
D.todayExtra = () => {
  const S = D.S, k = D.td(), dow = new Date().getDay(); const aff = D.C.AFFIRM[Math.floor(D.parse(k) / 864e5) % D.C.AFFIRM.length];
  const rts = (S.routines || []).filter(r => r.days.includes(dow)); const meds = (S.meds || []).filter(m => (m.days || [0,1,2,3,4,5,6]).includes(dow)).flatMap(m => (m.times.length ? m.times : ['']).map(t => m.id + '|' + t)); const taken = meds.filter(x => ((S.medlog || {})[k] || {})[x]).length;
  const fh = D.fastNow ? D.fastNow() : null;
  return `<div class="card"><h3>Today's affirmation</h3><p style="font:600 20px/1.35 Outfit,sans-serif;margin:0">${esc(aff)}</p></div>
<div class="card"><div class="row sb"><h3>Routines today</h3><a href="#routines" class="small">All</a></div>${rts.length ? rts.map(r => { const dn = ((S.rlog || {})[r.id] || []).includes(k); return `<div class="frow"><span><b>${D.fmt(D.toMin(r.start))}</b> ${esc(r.n)}</span><em>${dn ? 'Done' : r.steps.length + ' steps'}</em><button class="btn sm ${dn ? 'alt' : ''}" data-a="rPlayT" data-id="${r.id}">Play</button></div>`; }).join('') : '<p class="small">No routines scheduled. <a href="#routines">Create one</a>.</p>'}</div>
<div class="card"><div class="row sb"><h3>Health today</h3><a href="#health" class="small">Open</a></div><p class="lab">Medications ${meds.length ? taken + '/' + meds.length + ' taken' : 'none scheduled'}</p>${meds.length ? D.bar(taken / meds.length * 100, 'var(--c-focus)') : ''}<p class="lab">Fasting: ${fh != null ? D.dur(fh * 60) + ' of ' + S.fast.goal + ' h' : 'not fasting'}</p>${D.installState === 'available' ? '<button class="btn sm alt" data-a="install" style="margin-top:8px">Install Healthy Routine as a desktop app</button>' : ''}</div>`;
};
merge('today', { acts: { rPlayT: el => { D.go('routines'); setTimeout(() => { const b = document.querySelector(`[data-a=rPlay][data-id="${el.dataset.id}"]`); b && b.click(); }, 80); }, install: () => D.installApp() } });
D.installApp = () => { const d = D.caps.desktop; if (!d || !d.install) return; d.install.request().then(r => { if (r === 'installed') D.toast('Installing Healthy Routine as an app…'); }).catch(() => D.toast('Install isn\'t available here')); };

/* ---------- SLEEP: sound mixer + caffeine tracker ---------- */
const MX = { on: false, layers: { pink: 0, brown: 0.5, white: 0, rain: 0.4, ocean: 0 }, nodes: {}, t: null, until: 0 };
const buf = (a, kind) => { const len = a.sampleRate * 4, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (kind === 'white') d[i] = w * 0.2; else if (kind === 'pink' || kind === 'rain') { b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.08; b6 = w * 0.115926; } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } } return b; };
D.mx = { start: () => mxStart(), stop: () => mxStop(), state: MX };
const mxStop = () => { Object.values(MX.nodes).forEach(n => { try { n.src.stop(); n.lfo && n.lfo.stop(); } catch (e) {} }); MX.nodes = {}; MX.on = false; clearInterval(MX.t); };
const mxStart = () => { const a = D.audio(); if (!a) { D.toast('Audio isn\'t available here'); return; } mxStop(); Object.keys(MX.layers).forEach(k => { const src = a.createBufferSource(); src.buffer = buf(a, k === 'ocean' ? 'brown' : k); src.loop = true; const g = a.createGain(); g.gain.value = MX.layers[k]; let n = src; if (k === 'rain') { const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900; src.connect(hp); n = hp; } n.connect(g); g.connect(a.destination); let lfo = null; if (k === 'ocean') { lfo = a.createOscillator(); const lg = a.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 0.35; lfo.connect(lg); lg.connect(g.gain); lfo.start(); } src.start(); MX.nodes[k] = { src, g, lfo }; }); MX.on = true; const mins = +(($('#mxT') || {}).value || 0); MX.until = mins ? Date.now() + mins * 60000 : 0; MX.t = setInterval(() => { if (MX.until && Date.now() > MX.until) { mxStop(); const b = $('#mxGo'); if (b) b.textContent = 'Play mix'; } }, 5000); };
D.mixerCard = () => `<div class="card" id="ss"><h2>Sleep sound mixer</h2><p class="small">Blend layers of steady sound to mask noise. Keep the volume low.</p>${[['pink', 'Pink noise'], ['brown', 'Brown noise (deep rumble)'], ['white', 'White noise'], ['rain', 'Soft rain'], ['ocean', 'Ocean waves']].map(l => `<div class="wrow"><label for="mx_${l[0]}">${l[1]}</label><input type="range" id="mx_${l[0]}" min="0" max="1" step="0.05" value="${MX.layers[l[0]]}" data-i="mx" data-k="${l[0]}"></div>`).join('')}
<div class="row" style="margin-top:10px"><select id="mxT" style="width:170px" aria-label="Stop after"><option value="15">Stop after 15 min</option><option value="30" selected>Stop after 30 min</option><option value="60">Stop after 1 hour</option><option value="0">Keep playing</option></select><button class="btn" id="mxGo" data-a="mxGo">${MX.on ? 'Stop' : 'Play mix'}</button></div></div>`;
D.caffCard = () => {
  const S = D.S, k = D.td(); S.caff = S.caff || {}; const L = S.caff[k] || []; const bed = D.bedMin(); const nm = D.nowMin();
  const at = m => L.reduce((a, x) => { const dt = ((m - D.toMin(x.t)) + 1440) % 1440; return a + (dt <= 1200 ? x.mg * Math.pow(0.5, dt / 60 / 5) : 0); }, 0);
  const atBed = at(bed), now = at(nm);
  return `<div class="card" id="cf"><h2>Caffeine tracker</h2><p class="small">Caffeine has a half-life of about 5 hours, so an afternoon coffee is still working at bedtime.</p>
<div class="stats"><div class="stat"><b>${Math.round(L.reduce((a, x) => a + x.mg, 0))} mg</b><span>today</span></div><div class="stat"><b>${Math.round(now)} mg</b><span>in your system now</span></div><div class="stat"><b style="color:${atBed > 50 ? 'var(--c-rest)' : 'inherit'}">${Math.round(atBed)} mg</b><span>left at bedtime (${D.fmt(bed)})</span></div></div>
<div class="chips" style="margin-top:10px">${D.C.DRINKS.map((d, i) => `<button class="chip" data-a="cfAdd" data-i="${i}">+ ${esc(d[0])}</button>`).join('')}</div>
${L.map((x, i) => `<div class="frow"><span>${D.fmt(D.toMin(x.t))} · ${esc(x.n)}</span><em>${x.mg} mg</em><button class="x" data-a="cfDel" data-i="${i}" aria-label="Remove">×</button></div>`).join('')}
<p class="small">${atBed > 50 ? 'That\'s enough to affect sleep for many people. Try an earlier cut-off tomorrow.' : 'Looking good for sleep.'} Most adults are advised to stay under about 400 mg a day; less in pregnancy.</p></div>`;
};
merge('sleep', {
  acts: { mxGo: el => { if (MX.on) { mxStop(); el.textContent = 'Play mix'; } else { mxStart(); el.textContent = 'Stop'; } }, cfAdd: el => { const d = D.C.DRINKS[+el.dataset.i]; const k = D.td(); (D.S.caff[k] = D.S.caff[k] || []).push({ n: d[0], mg: d[1], t: D.hhmm(D.nowMin()) }); D.save(); D.rerender(); }, cfDel: el => { D.S.caff[D.td()].splice(+el.dataset.i, 1); D.save(); D.rerender(); } },
  inp: { mx: el => { MX.layers[el.dataset.k] = +el.value; const n = MX.nodes[el.dataset.k]; if (n) n.g.gain.value = +el.value; } }
});

/* ---------- MIND: meditation timer, sleep stories, thought record ---------- */
const MT = { on: false, left: 600, t: null, bell: 5, len: 10 };
const mtDraw = () => { const a = $('#mtT'), b = $('#mtGo'); if (a) a.textContent = String(Math.floor(MT.left / 60)).padStart(2, '0') + ':' + String(MT.left % 60).padStart(2, '0'); if (b) b.textContent = MT.on ? 'Pause' : 'Begin'; };
const bell = () => { const a = D.audio(); if (!a) return; [528, 792].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(a.destination); const t = a.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(i ? 0.08 : 0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 4); o.start(t); o.stop(t + 4.1); }); };
let story = null;
D.mindExtra = () => { const S = D.S; S.thoughts = S.thoughts || []; const canSpeak = !!(D.caps.tts || window.speechSynthesis);
  return `<div class="g2" style="margin-top:28px"><div class="card" id="mmt"><h2>Meditation timer</h2><p class="small">Unguided practice with a gentle bell at the start, at intervals and at the end.</p><div class="row"><div><label for="mtL">Length (min)</label><input id="mtL" type="number" min="1" value="${MT.len}" data-c="mt" style="width:110px"></div><div><label for="mtB">Interval bell</label><select id="mtB" data-c="mt" style="width:160px">${[0, 1, 2, 5, 10].map(n => `<option value="${n}" ${MT.bell === n ? 'selected' : ''}>${n ? 'Every ' + n + ' min' : 'None'}</option>`).join('')}</select></div></div><div class="timer" id="mtT"></div><div class="row" style="justify-content:center"><button class="btn" id="mtGo" data-a="mtGo">Begin</button><button class="btn alt" data-a="mtReset">Reset</button></div></div>
<div class="card" id="mss"><h2>Sleep stories</h2><p class="small">Calm, slow stories to drift off to${canSpeak ? ', read aloud' : ''}.</p>${D.C.STORIES.map((s, i) => `<div class="frow"><span><b>${esc(s[0])}</b></span><em>about ${Math.round(s[1].join(' ').split(' ').length / 110) + 1} min</em>${canSpeak ? (story === i ? '<button class="btn sm" data-a="stStop">Stop</button>' : `<button class="btn sm alt" data-a="stPlay" data-i="${i}">Play</button>`) : ''}</div><details><summary>Read</summary><div class="body">${s[1].map(l => `<p>${esc(l)}</p>`).join('')}</div></details>`).join('')}</div></div>
<div class="card" id="mtr" style="margin-top:22px"><h2>Thought record</h2><p class="small">A tool from cognitive behavioural therapy: write down a stressful thought, weigh the evidence, and find a more balanced view.</p>
<form data-s="trSave" class="g2" style="gap:10px"><div><label for="trS">Situation</label><textarea id="trS" style="min-height:70px" placeholder="My manager didn't reply to my message" required></textarea></div><div><label for="trT">Automatic thought</label><textarea id="trT" style="min-height:70px" placeholder="She thinks my work is bad" required></textarea></div>
<div><label for="trE">Feeling and intensity (0–100)</label><div class="row"><input id="trE" placeholder="Anxious" style="flex:1"><input id="trB" type="number" min="0" max="100" value="70" style="width:90px" aria-label="Intensity before"></div></div><div><label for="trF">Evidence for</label><textarea id="trF" style="min-height:70px"></textarea></div>
<div><label for="trA">Evidence against</label><textarea id="trA" style="min-height:70px" placeholder="She's in meetings all day; she praised my last report"></textarea></div><div><label for="trN">Balanced thought</label><textarea id="trN" style="min-height:70px" placeholder="She's probably busy; I'll follow up tomorrow"></textarea></div>
<div><label for="trR">Intensity now (0–100)</label><input id="trR" type="number" min="0" max="100" value="40"></div><div style="align-self:end"><button class="btn">Save thought record</button></div></form>
${S.thoughts.length ? `<details style="margin-top:10px"><summary>Past records (${S.thoughts.length})</summary>${S.thoughts.slice().reverse().slice(0, 15).map((t, i) => `<div class="jent"><p class="small">${D.day(t.d)} · ${esc(t.e)} ${t.b}→${t.r}</p><p><b>${esc(t.t)}</b></p><p class="small">Balanced: ${esc(t.n)}</p></div>`).join('')}</details>` : ''}</div>`; };
merge('mind', {
  acts: {
    mtGo: () => { D.audio(); MT.on = !MT.on; clearInterval(MT.t); if (MT.on) { if (MT.left === MT.len * 60) bell(); MT.t = setInterval(() => { MT.left--; const el = MT.len * 60 - MT.left; if (MT.bell && el > 0 && el % (MT.bell * 60) === 0 && MT.left > 0) bell(); if (MT.left <= 0) { clearInterval(MT.t); MT.on = false; bell(); setTimeout(bell, 1500); const k = D.td(); D.S.focus[k] = D.S.focus[k] || 0; D.toast('Meditation complete'); MT.left = MT.len * 60; } mtDraw(); }, 1000); } mtDraw(); },
    mtReset: () => { clearInterval(MT.t); MT.on = false; MT.left = MT.len * 60; mtDraw(); },
    stPlay: async el => { D.audio(); const i = +el.dataset.i; story = i; D.rerender(); const t = D.caps.tts; try { if (t) await t.speak(D.C.STORIES[i][1].map(text => ({ text, voice: 'rounded', rate: 0.82, language: 'en' }))); else if (window.speechSynthesis) { speechSynthesis.cancel(); D.C.STORIES[i][1].forEach(l => { const u = new SpeechSynthesisUtterance(l); u.rate = 0.8; speechSynthesis.speak(u); }); return; } } catch (e) {} story = null; D.rerender(); },
    stStop: () => { try { D.caps.tts && D.caps.tts.stop(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} story = null; D.rerender(); }
  },
  chg: { mt: () => { MT.len = Math.max(1, +$('#mtL').value || 10); MT.bell = +$('#mtB').value; if (!MT.on) { MT.left = MT.len * 60; mtDraw(); } } },
  sub: { trSave: () => { D.S.thoughts.push({ d: D.td(), s: $('#trS').value.trim(), t: $('#trT').value.trim(), e: $('#trE').value.trim(), b: +$('#trB').value || 0, f: $('#trF').value.trim(), a: $('#trA').value.trim(), n: $('#trN').value.trim(), r: +$('#trR').value || 0 }); D.save(); D.toast('Saved · +5 XP'); D.rerender(); } }
});
D.mindAfter = () => mtDraw();

/* ---------- MOVE: walk-to-run plan ---------- */
D.runCard = () => { const S = D.S; S.run = S.run || {}; const n = Object.keys(S.run).length;
  return `<div class="card" id="mrun" style="margin-top:20px"><h2>Walk to run: 9 weeks to 5K</h2><p class="small">Three sessions a week, each starting and ending with a 5-minute brisk walk. Repeat a week if it feels too hard. ${n}/27 sessions done.</p>${D.bar(n / 27 * 100)}
<div class="scroll"><table><thead><tr><th>Week</th><th>Session</th><th>Sessions</th></tr></thead><tbody>${D.C.RUNPLAN.map((w, i) => `<tr><td><b>${i + 1}</b></td><td>${esc(w[3])}</td><td><div class="row" style="gap:6px">${[1, 2, 3].map(s => `<button class="chk ${S.run[(i + 1) + '-' + s] ? 'on' : ''}" data-a="runT" data-k="${i + 1}-${s}" aria-label="Week ${i + 1} session ${s}" style="height:38px">${s}</button>`).join('')}<button class="btn sm alt" data-a="runLoad" data-w="${i}">Load timer</button></div></td></tr>`).join('')}</tbody></table></div></div>`; };
merge('move', { acts: {
  runT: el => { const S = D.S; if (S.run[el.dataset.k]) delete S.run[el.dataset.k]; else { S.run[el.dataset.k] = D.td(); S.acts.push({ id: D.uid(), d: D.td(), type: 'Running', min: 30, int: 'm' }); D.toast('Session logged · 30 active minutes'); } D.save(); D.rerender(); },
  runLoad: el => { const w = D.C.RUNPLAN[+el.dataset.w]; D.ivReset(); const IV = D.IV; IV.seq = w[1] ? ['Jog'] : ['Jog continuously']; IV.work = w[0]; IV.rest = w[1]; IV.rounds = w[2]; D.rerender(); const t = $('#mt'); t && t.scrollIntoView({ behavior: 'smooth' }); D.toast('Warm up with a 5-minute brisk walk first'); }
} });

/* ---------- FOOD: recipe filters and serving scaler ---------- */
let rf = 'All'; const srv = {};
const scale = (txt, f) => f === 1 ? txt : txt.replace(/^(\d+\/\d+|\d+(?:\.\d+)?)/, m => { const v = m.includes('/') ? m.split('/')[0] / m.split('/')[1] : +m; const r = v * f; return String(Math.round(r * 100) / 100); });
D.recipeCards = () => { const L = D.C.RECIPES.map((r, i) => [r, i]).filter(([r]) => rf === 'All' || r.meal === rf || r.tags.includes(rf));
  return `<div class="chips" style="margin:10px 0">${['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack', 'vegetarian', 'vegan', 'quick', 'batch', 'high-protein', 'no-cook'].map(c => `<button class="chip ${rf === c ? 'sel' : ''}" data-a="rf" data-c="${c}">${c[0].toUpperCase() + c.slice(1)}</button>`).join('')}</div>
<div class="grid">${L.map(([r, i]) => { const f = srv[i] || 1; return `<details class="card recipe" ${D.openItem === r.n || srv[i] ? 'open' : ''}><summary><b>${esc(r.n)}</b><span class="small">${r.meal} · ${r.min} min · ~${r.kcal} kcal · ${r.p} g protein per serving</span></summary><div class="chips" style="margin:6px 0">${r.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div><div class="row"><span class="small">Scale</span>${[0.5, 1, 2, 4].map(x => `<button class="chip ${f === x ? 'sel' : ''}" data-a="srv" data-i="${i}" data-f="${x}">×${x}</button>`).join('')}</div><h3>Ingredients</h3><ul>${r.ing.map(x => `<li>${esc(scale(x, f))}</li>`).join('')}</ul><h3>Method</h3><ol>${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="row"><button class="btn sm alt" data-a="rLog" data-i="${i}">Log a serving today</button><button class="btn sm alt" data-a="rCopy" data-i="${i}">Copy recipe</button></div></details>`; }).join('') || '<p class="small">No recipes match.</p>'}</div>`; };
merge('food', { acts: { rf: el => { rf = el.dataset.c; D.rerender(); }, srv: el => { srv[+el.dataset.i] = +el.dataset.f; D.rerender(); }, rCopy: el => { const r = D.C.RECIPES[+el.dataset.i], f = srv[+el.dataset.i] || 1; D.copy(r.n + '\n\nIngredients:\n' + r.ing.map(x => '- ' + scale(x, f)).join('\n') + '\n\nMethod:\n' + r.steps.map((x, j) => (j + 1) + '. ' + x).join('\n')); } } });

/* ---------- SETTINGS: accessibility, break reminders, desktop app, import ---------- */
D.settingsExtra = () => { const s = D.S.set, iv = s.iv || {}; const d = D.caps.desktop;
  return `<div class="card" style="margin-top:18px"><h2>Accessibility</h2><label for="axS">Text size</label><select id="axS" data-c="ax">${[[90, 'Smaller'], [100, 'Default'], [112, 'Larger'], [125, 'Largest']].map(o => `<option value="${o[0]}" ${+s.textSize === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
<label class="task"><input type="checkbox" id="axC" data-c="ax" ${s.contrast ? 'checked' : ''}><span>Higher contrast</span></label><label class="task"><input type="checkbox" id="axM" data-c="ax" ${s.calm ? 'checked' : ''}><span>Reduce motion and animation</span></label><p class="small">Healthy Routine follows your device's light or dark mode.</p></div>
<div class="card" style="margin-top:18px"><h2>Break reminders</h2><p class="small">Gentle nudges during your working hours on weekdays, while Healthy Routine is open or installed.</p><div class="g2" style="gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${[['water', 'Drink water'], ['move', 'Stand and move'], ['eyes', 'Eye break (20-20-20)']].map(r => `<div><label for="iv_${r[0]}">${r[1]}</label><select id="iv_${r[0]}" data-c="iv">${[[0, 'Off'], [20, 'Every 20 min'], [30, 'Every 30 min'], [45, 'Every 45 min'], [60, 'Every hour'], [90, 'Every 90 min'], [120, 'Every 2 hours']].map(o => `<option value="${o[0]}" ${+iv[r[0]] === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>`).join('')}<div><label for="iv_from">From</label><input type="time" id="iv_from" data-c="iv" value="${iv.from || '09:00'}"></div><div><label for="iv_to">To</label><input type="time" id="iv_to" data-c="iv" value="${iv.to || '18:00'}"></div></div></div>
<div class="card" style="margin-top:18px"><h2>Desktop app and notifications</h2>${D.isApp ? `<p>You're using the Healthy Routine app. Turn on system notifications for reminders and a menu bar item showing today's progress.</p><label class="task"><input type="checkbox" data-c="ntf" ${s.notify ? 'checked' : ''}><span>Send system notifications</span></label><button class="btn" data-a="perm">Allow notifications and menu bar</button>` : D.installState === 'available' ? '<p>Install Healthy Routine as an app with its own window and icon. Installed, it can send real system notifications for your reminders and show progress in your menu bar.</p><button class="btn" data-a="install">Install as a desktop app</button>' : !window.hostAI && window.Notification ? `<p>Get reminders as browser notifications while Healthy Routine is open in a tab.</p>${Notification.permission === 'granted' ? '<p class="small">Browser notifications are on.</p>' : Notification.permission === 'denied' ? '<p class="small">Notifications are blocked for this site in your browser settings.</p>' : '<button class="btn" data-a="bnotif">Turn on browser notifications</button>'}` : '<p class="small">Open Healthy Routine as a desktop app to install it as an app with system notifications. On other devices, add your routine and reminders to your calendar from Resources for alerts when Healthy Routine is closed.</p>'}</div>
<div class="card" style="margin-top:18px"><h2>Import data from other apps</h2><p class="small">Import a CSV with a header row containing <code>date</code> (YYYY-MM-DD) and any of <code>steps</code>, <code>weight_kg</code>, <code>sleep_hours</code>, <code>water</code>, <code>mood</code> (1–5). Most health apps (Apple Health exporters, Google Fit, Fitbit, Garmin) can export daily summaries you can tidy into this shape.</p><label for="csvF">Choose a CSV file</label><input type="file" id="csvF" accept=".csv,text/csv" data-c="csv"><p class="small" id="csvMsg"></p></div>`; };
merge('settings', {
  acts: { bnotif: () => { try { Notification.requestPermission().then(p => { D.toast(p === 'granted' ? 'Notifications on' : 'Notifications not allowed'); D.rerender(); }); } catch (e) { D.toast('Notifications aren\'t supported here'); } }, install: () => D.installApp(), perm: async () => { const d = D.caps.desktop; if (!d || !d.permissions) return; try { const r = await d.permissions.request(['notifications', 'menu-bar']); D.toast(r.notifications === 'granted' ? 'Notifications on' : 'Notifications not allowed'); lastTray = ''; D.desktopSync(); } catch (e) { D.toast('Couldn\'t ask right now'); } } },
  chg: {
    ax: () => { const s = D.S.set; s.textSize = +$('#axS').value; s.contrast = $('#axC').checked; s.calm = $('#axM').checked; D.save(); D.applyA11y(); },
    iv: () => { D.S.set.iv = { water: +$('#iv_water').value, move: +$('#iv_move').value, eyes: +$('#iv_eyes').value, from: $('#iv_from').value || '09:00', to: $('#iv_to').value || '18:00' }; D.save(); D.toast('Saved'); },
    ntf: el => { D.S.set.notify = el.checked; D.save(); },
    csv: el => { const f = el.files && el.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { const out = D.importCsv(String(rd.result)); $('#csvMsg').textContent = out; }; rd.readAsText(f); }
  }
});
D.importCsv = txt => {
  const rows = txt.trim().split(/\r?\n/).map(l => l.split(',').map(c => c.trim().replace(/^"|"$/g, ''))); if (rows.length < 2) return 'No rows found.';
  const h = rows[0].map(x => x.toLowerCase()); const di = h.indexOf('date'); if (di < 0) return 'The file needs a "date" column.';
  const S = D.S; let n = 0;
  rows.slice(1).forEach(r => { const d = (r[di] || '').slice(0, 10); if (!/^\d{4}-\d\d-\d\d$/.test(d)) return; n++;
    const g = c => { const i = h.indexOf(c); return i < 0 || r[i] === '' || isNaN(+r[i]) ? null : +r[i]; };
    if (g('steps') != null) S.steps[d] = Math.round(g('steps'));
    if (g('water') != null) S.water[d] = Math.round(g('water'));
    if (g('weight_kg') != null) { const e = S.body.find(b => b.d === d); if (e) e.w = g('weight_kg'); else S.body.push({ d, w: g('weight_kg') }); }
    if (g('sleep_hours') != null) { const m = Math.round(g('sleep_hours') * 60); const wake = D.toMin((S.plan || D.defPlan()).wake); S.sleep = S.sleep.filter(x => x.d !== d); S.sleep.push({ d, bed: D.hhmm(wake - m), wake: D.hhmm(wake), lat: 0, awake: 0, q: 3, note: 'Imported' }); }
    if (g('mood') != null) { S.moods = S.moods.filter(x => x.d !== d); S.moods.push({ d, m: D.clamp(Math.round(g('mood')), 1, 5), e: 3, g: '' }); }
  });
  S.sleep.sort((a, b) => a.d.localeCompare(b.d)); S.moods.sort((a, b) => a.d.localeCompare(b.d)); D.save(); return n ? `Imported ${n} day(s).` : 'No valid dates found.';
};

/* ---------- RESOURCES: coverage of the leading sites and apps ---------- */
D.C.COVER = [
['Fabulous', 'Guided routines, journeys, coaching letters', 'Routines, Programs, Courses, AI coach'],
['Routinery', 'Step-by-step routine timer, analytics', 'Routines player, Insights, Calendar'],
['Tiimo', 'Visual day planner, timers, reminders', 'Today ring, Plan, Routines, reminders'],
['Habitica', 'Gamified habits, rewards, parties', 'Habits (XP, coins, shop), Community'],
['Habitify / Streaks / Loop', 'Flexible habit tracking and stats', 'Habits, Insights, Calendar'],
['Finch', 'Self-care pet, mood journal', 'Companion pet, Mind journal'],
['Headspace', 'Meditation, courses, movement', 'Mind meditations, Courses, Move'],
['Calm', 'Sleep stories, sounds, breathing', 'Sleep mixer, Sleep stories, Breathing'],
['Insight Timer', 'Meditation timer with bells', 'Meditation timer'],
['Sleep Cycle / Rise', 'Sleep tracking, sleep debt, energy', 'Sleep diary, debt, energy forecast'],
['Sleep Foundation', 'Sleep calculators and guides', 'Sleep calculator, Learn'],
['MyFitnessPal / Cronometer / Lose It!', 'Calorie and nutrient logging', 'Food log, targets, Tools'],
['Noom', 'Psychology lessons, coaching', 'Courses, Self-checks, AI coach'],
['Mealime', 'Meal plans, recipes, grocery lists', 'Meal planner, recipes, shopping list'],
['Zero', 'Fasting timer', 'Health: fasting timer'],
['Nike Training Club / Seven', 'Workouts and timers', 'Move: plans, library, workout timer'],
['Strava / NHS Couch to 5K', 'Running plans, social challenges', 'Walk-to-run plan, Community challenges'],
['Medisafe', 'Medication reminders and adherence', 'Health: medications'],
['Bearable / Daylio', 'Mood, symptoms, correlations', 'Mind, Health symptoms, Insights'],
['Flo / Clue', 'Cycle tracking and predictions', 'Health: cycle'],
['Mayo Clinic / Healthline / CDC', 'Trusted health information, calculators', 'Learn, Tools, Resources'],
['Todoist / Sunsama', 'Tasks and daily planning', 'Day planner, priority matrix'],
['Timeshifter', 'Jet lag plans', 'Plan: jet lag planner'],
['Time Out / Wakeout', 'Break and stretch reminders', 'Settings: break reminders, Desk stretch routine'],
['stickK', 'Commitment contracts', 'Habits: commitment contract'],
['Opal / one sec', 'Screen time awareness', 'Mind: screen time'],
['Wellness wheel tools', 'Life balance self-assessment', 'Self-checks: wellness wheel']
];
D.coverTable = () => `<h2 style="margin-top:28px" id="rc2">How Healthy Routine covers the leading sites and apps</h2><div class="scroll"><table class="stack"><thead><tr><th>Site or app</th><th>Known for</th><th>Where it is in Healthy Routine</th></tr></thead><tbody>${D.C.COVER.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>
<p class="small">What a website can't do: read data from watches or phone sensors directly (use CSV import), scan barcodes, or track sleep automatically overnight. Reminders work while Healthy Routine is open, as calendar alarms, or as system notifications once installed as a desktop app.</p>`;
}
