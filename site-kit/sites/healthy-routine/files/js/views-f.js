/* Views: Routines (step-by-step player), Health, Tools */
{
const $ = D.$, $$ = D.$$, esc = D.esc;
const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
D.say = text => { try { if (D.caps.tts) { D.caps.tts.speak(text).catch(() => {}); return; } } catch (e) {} try { if (window.speechSynthesis) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(text)); } } catch (e) {} };

/* ================= ROUTINES ================= */
const R = { rid: null, i: 0, left: 0, on: false, t: null, done: [], voice: true };
let rEdit = null;
D.seedRoutines = () => { const S = D.S; if (S.rSeeded) return; S.rSeeded = true; S.routines = S.routines || []; [0, 3, 5].forEach(i => S.routines.push(D.tplRoutine(i))); D.save(); };
D.tplRoutine = i => { const t = D.C.ROUTINES[i]; return { id: D.uid(), n: t[0], start: t[1], days: [0, 1, 2, 3, 4, 5, 6], steps: t[2].map(s => ({ id: D.uid(), t: s[0], m: s[1] })) }; };
const rTotal = r => r.steps.reduce((a, s) => a + (+s.m || 0), 0);
D.rStreak = r => { const log = (D.S.rlog || {})[r.id] || []; let n = 0, k = D.td(); if (!log.includes(k)) k = D.addDays(k, -1); for (let i = 0; i < 1000; i++) { if (!r.days.includes(D.parse(k).getDay())) { k = D.addDays(k, -1); continue; } if (log.includes(k)) { n++; k = D.addDays(k, -1); } else break; } return n; };
const rDraw = () => {
  const r = (D.S.routines || []).find(x => x.id === R.rid); if (!r) return; const st = r.steps[R.i];
  const a = $('#rpT'), n = $('#rpN'), b = $('#rpBar'), g = $('#rpGo'), tot = $('#rpTot');
  if (a) a.textContent = String(Math.floor(Math.max(0, R.left) / 60)).padStart(2, '0') + ':' + String(Math.max(0, R.left) % 60).padStart(2, '0');
  if (n && st) n.textContent = st.t;
  if (b && st) b.style.width = D.clamp((1 - R.left / (st.m * 60)) * 100, 0, 100) + '%';
  if (g) g.textContent = R.on ? 'Pause' : 'Resume';
  if (tot) { const rem = r.steps.slice(R.i + 1).reduce((x, s) => x + s.m * 60, 0) + Math.max(0, R.left); tot.textContent = `Step ${R.i + 1} of ${r.steps.length} · about ${Math.ceil(rem / 60)} min left · finish around ${D.fmt(D.nowMin() + Math.ceil(rem / 60))}`; }
  $$('.rpstep').forEach((el, j) => { el.classList.toggle('cur', j === R.i); el.classList.toggle('ok', R.done.includes(j)); });
};
const rTick = () => { R.left--; if (R.left === 0) { D.beep(740, 160, 2); if (R.voice) D.say('Time is up for ' + ((D.S.routines.find(x => x.id === R.rid) || { steps: [] }).steps[R.i] || {}).t + '. Tap done when ready.'); } rDraw(); };
const rStep = j => { const r = D.S.routines.find(x => x.id === R.rid); if (!r) return; if (j >= r.steps.length) { rFinish(); return; } R.i = j; R.left = Math.round(r.steps[j].m * 60); if (R.voice) D.say(r.steps[j].t + ', ' + r.steps[j].m + ' minute' + (r.steps[j].m === 1 ? '' : 's')); rDraw(); };
const rFinish = () => { clearInterval(R.t); const S = D.S; S.rlog = S.rlog || {}; const L = S.rlog[R.rid] = S.rlog[R.rid] || []; if (!L.includes(D.td())) L.push(D.td()); S.coins.earned += 5; D.save(); D.beep(880, 260, 3); if (R.voice) D.say('Routine complete. Well done!'); D.toast('Routine complete · +10 XP · +5 coins', true); R.rid = null; R.on = false; D.rerender(); };
D.V.routines = {
  html() {
    D.seedRoutines(); const S = D.S, L = S.routines || [], k = D.td();
    const play = R.rid && L.find(x => x.id === R.rid);
    const ed = rEdit ? (rEdit === 'new' ? { id: 'new', n: '', start: '07:00', days: [0, 1, 2, 3, 4, 5, 6], steps: [{ id: D.uid(), t: '', m: 5 }] } : L.find(x => x.id === rEdit)) : null;
    return `<section class="band"><div class="wrap">
<h1>Routines</h1><p class="lead">Build step-by-step routines and play them with a timer for each step, so you always know what's next. Great for mornings, evenings, work starts and shutdowns, stretch breaks and kids' bedtimes.</p>
${play ? `<div class="card player" id="rplay"><div class="row sb"><h2 style="margin:0">${esc(play.n)}</h2><label class="task" style="border:0;padding:0"><input type="checkbox" data-c="rVoice" ${R.voice ? 'checked' : ''}><span>Speak each step</span></label></div>
<p class="small" id="rpTot"></p><div class="rpnow"><p class="small" style="margin:0">Now</p><div class="rpname" id="rpN"></div><div class="timer" id="rpT"></div>${D.bar(0, 'var(--sun)').replace('<i ', '<i id="rpBar" ')}</div>
<div class="row" style="justify-content:center;margin-top:12px"><button class="btn sm alt" data-a="rBack">Back</button><button class="btn" id="rpGo" data-a="rGo">Pause</button><button class="btn sun" data-a="rDone">Done, next step</button><button class="btn sm alt" data-a="rPlus">+1 min</button><button class="btn sm alt" data-a="rSkip">Skip</button><button class="btn sm alt" data-a="rEnd">End</button></div>
<ol class="rpsteps">${play.steps.map((s, j) => `<li class="rpstep"><span>${esc(s.t)}</span><em>${s.m} min</em></li>`).join('')}</ol></div>` : ''}
<div class="grid" style="margin-top:18px">${L.map(r => { const log = (S.rlog || {})[r.id] || []; const today = log.includes(k); const sched = r.days.includes(new Date().getDay()); return `<div class="card"><div class="row sb"><h3 style="margin:0">${esc(r.n)}</h3>${today ? '<span class="tag">Done today</span>' : ''}</div><p class="small">${D.fmt(D.toMin(r.start))} · ${rTotal(r)} min · ${r.steps.length} steps · ${r.days.length === 7 ? 'Every day' : r.days.map(d => DAYN[d]).join(' ')}</p><p class="small">${D.rStreak(r)}-day streak · ${log.filter(d => d >= D.addDays(k, -29)).length} times in 30 days${sched ? '' : ' · not scheduled today'}</p><ol class="small" style="padding-left:1.2em;margin:0 0 10px">${r.steps.slice(0, 4).map(s => `<li>${esc(s.t)}</li>`).join('')}${r.steps.length > 4 ? `<li>…and ${r.steps.length - 4} more</li>` : ''}</ol><div class="row"><button class="btn sm" data-a="rPlay" data-id="${r.id}">Play</button><button class="btn sm alt" data-a="rEd" data-id="${r.id}">Edit</button><button class="btn sm alt" data-a="rLog" data-id="${r.id}">${today ? 'Undo today' : 'Mark done'}</button><button class="x" data-a="rDel" data-id="${r.id}">Delete</button></div></div>`; }).join('')}
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:10px"><h3 style="margin:0">Make your own</h3><p class="small" style="margin:0">Any sequence of steps, each with its own timer.</p><button class="btn" data-a="rNew">New routine</button><button class="btn sm alt" data-a="rIcs">Add all routines to my calendar</button></div></div>
${ed ? `<div class="card" id="red" style="margin-top:22px"><h2>${ed.id === 'new' ? 'New routine' : 'Edit routine'}</h2><form data-s="rSave"><div class="g2" style="gap:10px"><div><label for="reN">Name</label><input id="reN" required value="${esc(ed.n)}" placeholder="Morning launch"></div><div><label for="reS">Start time</label><input id="reS" type="time" value="${ed.start}"></div></div>
<label>Days</label><div class="chips">${DAYN.map((d, i) => `<label class="chip"><input type="checkbox" name="rd" value="${i}" ${ed.days.includes(i) ? 'checked' : ''}> ${d}</label>`).join('')}</div>
<label>Steps</label><div id="reSteps">${ed.steps.map((s, i) => D.stepRow(s, i)).join('')}</div>
<div class="row" style="margin-top:10px"><button type="button" class="btn sm alt" data-a="rAddStep">Add step</button></div>
<div class="row" style="margin-top:14px"><button class="btn">Save routine</button><button type="button" class="btn alt" data-a="rCancel">Cancel</button></div></form></div>` : ''}
<h2 style="margin-top:30px">Routine templates</h2><div class="grid">${D.C.ROUTINES.map((t, i) => `<div class="card"><h3>${esc(t[0])}</h3><p class="small">${t[2].length} steps · ${t[2].reduce((a, s) => a + s[1], 0)} min</p><p class="small" style="margin:0 0 10px">${t[2].map(s => esc(s[0])).join(' → ')}</p><button class="btn sm alt" data-a="rTpl" data-i="${i}">Add to my routines</button></div>`).join('')}</div>
</div></section>`;
  },
  after() { if (R.rid) rDraw(); },
  acts: {
    rPlay: el => { D.audio(); clearInterval(R.t); R.rid = el.dataset.id; R.done = []; R.on = true; D.rerender(); rStep(0); R.t = setInterval(rTick, 1000); setTimeout(() => { const p = $('#rplay'); p && p.scrollIntoView({ behavior: 'smooth' }); }, 50); },
    rGo: () => { R.on = !R.on; clearInterval(R.t); if (R.on) R.t = setInterval(rTick, 1000); rDraw(); },
    rDone: () => { R.done.push(R.i); rStep(R.i + 1); },
    rSkip: () => rStep(R.i + 1),
    rBack: () => { R.done = R.done.filter(j => j !== R.i - 1); rStep(Math.max(0, R.i - 1)); },
    rPlus: () => { R.left += 60; rDraw(); },
    rEnd: () => { clearInterval(R.t); R.rid = null; R.on = false; D.rerender(); },
    rVoice: () => {},
    rEd: el => { rEdit = el.dataset.id; D.rerender(); $('#red').scrollIntoView({ behavior: 'smooth' }); },
    rNew: () => { rEdit = 'new'; D.rerender(); $('#red').scrollIntoView({ behavior: 'smooth' }); },
    rCancel: () => { rEdit = null; D.rerender(); },
    rAddStep: () => { const c = $('#reSteps'); c.insertAdjacentHTML('beforeend', D.stepRow({ id: D.uid(), t: '', m: 5 }, c.children.length)); c.lastElementChild.querySelector('input').focus(); },
    rStepDel: el => el.closest('.srow').remove(),
    rStepUp: el => { const r = el.closest('.srow'); r.previousElementSibling && r.parentNode.insertBefore(r, r.previousElementSibling); },
    rDel: el => { if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Tap again to delete'; return; } D.S.routines = D.S.routines.filter(r => r.id !== el.dataset.id); D.save(); D.rerender(); },
    rLog: el => { const S = D.S; S.rlog = S.rlog || {}; const L = S.rlog[el.dataset.id] = S.rlog[el.dataset.id] || []; const k = D.td(); if (L.includes(k)) S.rlog[el.dataset.id] = L.filter(x => x !== k); else L.push(k); D.save(); D.rerender(); },
    rTpl: el => { D.S.routines.push(D.tplRoutine(+el.dataset.i)); D.save(); D.toast('Routine added'); D.rerender(); },
    rIcs: () => { const ev = D.S.routines.map(r => ({ s: D.toMin(r.start), d: rTotal(r), t: r.n, why: r.steps.map(s => s.t + ' (' + s.m + ' min)').join('\n'), rrule: r.days.length === 7 ? 'FREQ=DAILY' : 'FREQ=WEEKLY;BYDAY=' + r.days.map(d => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][d]).join(',') })); if (!ev.length) return; D.download('my-healthiest-habits-routines.ics', D.ics(ev)); }
  },
  chg: { rVoice: el => { R.voice = el.checked; } },
  sub: {
    rSave: f => {
      const steps = $$('.srow', f).map(r => ({ id: D.uid(), t: r.querySelector('.st').value.trim(), m: Math.max(0.5, +r.querySelector('.sm').value || 1) })).filter(s => s.t);
      if (!steps.length) { D.toast('Add at least one step'); return; }
      const o = { n: $('#reN').value.trim(), start: $('#reS').value || '07:00', days: $$('input[name=rd]:checked', f).map(i => +i.value), steps };
      if (!o.days.length) o.days = [0, 1, 2, 3, 4, 5, 6];
      if (rEdit === 'new') D.S.routines.push(Object.assign({ id: D.uid() }, o)); else Object.assign(D.S.routines.find(r => r.id === rEdit), o);
      rEdit = null; D.save(); D.toast('Routine saved'); D.rerender();
    }
  }
};
D.stepRow = (s, i) => `<div class="srow"><input class="st" value="${esc(s.t)}" placeholder="Step ${i + 1}" aria-label="Step name"><input class="sm" type="number" min="0.5" step="0.5" value="${s.m}" aria-label="Minutes"><span class="small">min</span><button type="button" class="x" data-a="rStepUp" aria-label="Move up">↑</button><button type="button" class="x" data-a="rStepDel" aria-label="Remove step">×</button></div>`;

/* ================= HEALTH ================= */
const bpCat = (s, d) => s > 180 || d > 120 ? ['Very high: seek medical care now if you have symptoms such as chest pain, shortness of breath or vision changes; otherwise recheck and call your doctor', '#b3243f'] : s >= 140 || d >= 90 ? ['High (stage 2 range)', '#b3243f'] : s >= 130 || d >= 80 ? ['High (stage 1 range)', '#a34a00'] : s >= 120 ? ['Elevated', '#7a5a00'] : ['Normal range', '#14845a'];
let symSel = null;
D.cycleInfo = () => {
  const st = ((D.S.cycle || {}).starts || []).slice().sort(); if (!st.length) return null;
  const gaps = []; for (let i = 1; i < st.length; i++) { const g = Math.round((D.parse(st[i]) - D.parse(st[i - 1])) / 864e5); if (g >= 18 && g <= 60) gaps.push(g); }
  const len = gaps.length ? Math.round(gaps.slice(-6).reduce((a, b) => a + b, 0) / gaps.slice(-6).length) : 28;
  const last = st[st.length - 1]; let next = D.addDays(last, len); while (next < D.td()) next = D.addDays(next, len);
  const ov = D.addDays(next, -14); return { len, last, next, ov, fertile: [D.addDays(ov, -5), D.addDays(ov, 1)], plen: D.S.cycle.plen || 5, day: Math.round((D.parse(D.td()) - D.parse(last)) / 864e5) + 1, n: st.length };
};
D.fastNow = () => { const f = D.S.fast || {}; return f.start ? (Date.now() - f.start) / 36e5 : null; };
D.V.health = {
  html() {
    const S = D.S, k = D.td(); S.meds = S.meds || []; S.medlog = S.medlog || {}; S.sym = S.sym || { list: D.C.SYMPTOMS.slice(0, 5), log: {} }; S.vitals = S.vitals || []; S.cycle = S.cycle || { starts: [], plen: 5, show: false }; S.fast = S.fast || { start: null, goal: 16, hist: [] };
    if (!S.checkups) S.checkups = D.C.CHECKUPS.map(c => ({ id: D.uid(), n: c[0], months: c[1], last: '' }));
    const doses = S.meds.filter(m => (m.days || [0, 1, 2, 3, 4, 5, 6]).includes(new Date().getDay())).flatMap(m => (m.times.length ? m.times : ['']).map(t => ({ m, t })));
    const ml = S.medlog[k] || {};
    const adh = n => { let tot = 0, got = 0; D.lastN(n).forEach(d => { S.meds.forEach(m => { if (m.created > d || !(m.days || [0,1,2,3,4,5,6]).includes(D.parse(d).getDay())) return; (m.times.length ? m.times : ['']).forEach(t => { tot++; if ((S.medlog[d] || {})[m.id + '|' + t]) got++; }); }); }); return tot ? Math.round(got / tot * 100) : null; };
    symSel = symSel || S.sym.list[0];
    const L14 = D.lastN(14); const vit = S.vitals.slice().sort((a, b) => a.d.localeCompare(b.d)); const lv = vit[vit.length - 1];
    const ci = D.cycleInfo(); const fh = D.fastNow(); const fg = S.fast.goal;
    return `<section class="band"><div class="wrap">
<h1>Health tracking</h1><p class="lead">Medications and supplements, symptoms, blood pressure, your cycle, fasting and routine check-ups, all private to you.</p>
${D.jumps([['hm', 'Medications'], ['hy', 'Symptoms'], ['hv', 'Blood pressure'], ['hc', 'Cycle'], ['hf', 'Fasting'], ['hk', 'Check-ups']])}
<div class="card warn" style="margin-top:14px"><p style="margin:0" class="small">Healthy Routine helps you keep records and reminders. It doesn't give medical advice, dosing guidance or diagnoses. Follow your clinician's and pharmacist's instructions, and share these records with them.</p><div class="row" style="margin-top:10px"><button class="btn sm" data-a="report" data-n="30">Download 30-day health summary for my doctor</button><button class="btn sm alt" data-a="report" data-n="90">90-day summary</button></div></div>
<div class="g2" style="margin-top:18px"><div class="card" id="hm"><h2>Medications and supplements</h2>
${doses.length ? `<p class="grp">Today · ${Object.keys(ml).length}/${doses.length} taken</p>${doses.map(o => { const key = o.m.id + '|' + o.t; return `<label class="task ${ml[key] ? 'done' : ''}"><input type="checkbox" data-c="dose" data-k="${esc(key)}" ${ml[key] ? 'checked' : ''}><span>${o.t ? `<b>${D.fmt(D.toMin(o.t))}</b> ` : ''}${esc(o.m.n)}${o.m.dose ? ' · ' + esc(o.m.dose) : ''}</span><button type="button" class="x" data-a="medDel" data-id="${o.m.id}" aria-label="Remove ${esc(o.m.n)}">Remove</button></label>`; }).join('')}<p class="small">Taken on schedule: ${adh(7) ?? '–'}% last 7 days · ${adh(30) ?? '–'}% last 30 days</p>` : '<p class="small">Nothing scheduled today.</p>'}
<form data-s="medAdd" class="g2" style="gap:8px;margin-top:10px"><div><label for="mdN">Name</label><input id="mdN" required placeholder="Vitamin D"></div><div><label for="mdD">Dose, as prescribed or on the label</label><input id="mdD" placeholder="1 tablet"></div>
<div><label for="mdT">Times (comma-separated)</label><input id="mdT" placeholder="08:00, 20:00"></div><div><label>Days</label><div class="chips">${DAYN.map((d, i) => `<label class="chip"><input type="checkbox" name="md" value="${i}" checked> ${d[0]}</label>`).join('')}</div></div>
<div class="row" style="grid-column:1/-1"><button class="btn">Add</button><button type="button" class="btn alt" data-a="medIcs">Reminders to my calendar</button></div></form></div>
<div class="card" id="hy"><h2>Symptoms</h2><p class="small">Rate today: 0 none, 1 mild, 2 moderate, 3 severe.</p>
${S.sym.list.map(s => { const v = (S.sym.log[k] || {})[s] || 0; return `<div class="symrow"><span>${esc(s)}</span><div class="sev">${[0, 1, 2, 3].map(n => `<button class="${v === n ? 'on' : ''} s${n}" data-a="sev" data-s="${esc(s)}" data-n="${n}" aria-label="${esc(s)} ${n}">${n}</button>`).join('')}</div></div>`; }).join('')}
<form data-s="symAdd" class="row" style="margin-top:8px"><input id="syN" placeholder="Track another symptom" style="flex:1" list="symList"><datalist id="symList">${D.C.SYMPTOMS.map(s => `<option>${s}</option>`).join('')}</datalist><button class="btn sm">Add</button></form>
<label for="sySel">History</label><select id="sySel" data-c="symSel">${S.sym.list.map(s => `<option ${s === symSel ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
${D.cols(L14.map(d => [D.wd(d).slice(0, 2), (S.sym.log[d] || {})[symSel] || 0, (S.sym.log[d] || {})[symSel] || '', 'var(--c-rest)']), 3, { h: 110 })}
<p class="small">${(() => { const a = [], b = []; D.lastN(90).forEach(d => { const e = S.sleep.find(x => x.d === d), v = (S.sym.log[d] || {})[symSel]; if (e && v != null) { a.push(D.sleepMins(e) / 60); b.push(v); } }); if (a.length < 5) return 'Log symptoms and sleep for a few days to see whether sleep affects ' + esc(symSel.toLowerCase()) + '.'; const n = a.length, ma = a.reduce((x, y) => x + y) / n, mb = b.reduce((x, y) => x + y) / n; let nu = 0, da = 0, db = 0; for (let i = 0; i < n; i++) { nu += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; } const r = da && db ? nu / Math.sqrt(da * db) : 0; return Math.abs(r) < 0.2 ? 'No clear link with your sleep so far.' : (r < 0 ? 'More sleep tends to go with less ' : 'More sleep tends to go with more ') + esc(symSel.toLowerCase()) + ` (r = ${D.round(r, 2)}).`; })()}</p></div></div>
<div class="g2" style="margin-top:22px"><div class="card" id="hv"><h2>Blood pressure and resting heart rate</h2>
<form data-s="vitAdd" class="row"><div><label for="vS">Systolic</label><input id="vS" type="number" style="width:100px" required></div><div><label for="vD">Diastolic</label><input id="vD" type="number" style="width:100px" required></div><div><label for="vH">Pulse</label><input id="vH" type="number" style="width:100px"></div><button class="btn" style="align-self:flex-end">Save</button></form>
${lv ? `<p style="margin-top:12px"><b style="font:800 28px Outfit">${lv.sys}/${lv.dia}</b> <span class="small">mmHg${lv.hr ? ' · pulse ' + lv.hr : ''} · ${D.day(lv.d)}</span></p><p><span class="tag" style="background:${bpCat(lv.sys, lv.dia)[1]};color:#fff">${bpCat(lv.sys, lv.dia)[0]}</span></p>` : ''}
<div class="fig" id="vFig" style="min-height:200px">${vit.length < 2 ? '<p class="small">Log two or more readings to see a trend.</p>' : ''}</div>
<p class="small">Categories follow American Heart Association adult ranges. Measure seated after 5 minutes' rest, arm at heart level. Readings aren't a diagnosis; discuss them with your clinician.</p></div>
<div class="card" id="hc"><div class="row sb"><h2 style="margin:0">Cycle</h2><label class="task" style="border:0;padding:0"><input type="checkbox" data-c="cyShow" ${S.cycle.show ? 'checked' : ''}><span>Show this tracker</span></label></div>
${S.cycle.show ? `<form data-s="cyAdd" class="row" style="margin-top:10px"><div><label for="cyD">Period started</label><input id="cyD" type="date" value="${k}" max="${k}"></div><div><label for="cyL">Usual period length (days)</label><input id="cyL" type="number" min="1" max="10" value="${S.cycle.plen || 5}" style="width:100px"></div><button class="btn" style="align-self:flex-end">Log</button></form>
${ci ? `<div class="stats" style="margin-top:12px"><div class="stat"><b>Day ${ci.day}</b><span>of current cycle</span></div><div class="stat"><b>${ci.len} days</b><span>average cycle${ci.n < 3 ? ' (default until 3 logs)' : ''}</span></div><div class="stat"><b>${D.day(ci.next)}</b><span>next period expected</span></div></div>
<div class="cystrip">${Array.from({ length: 35 }, (_, i) => { const d = D.addDays(k, i); const per = d >= ci.next && d < D.addDays(ci.next, ci.plen); const fer = d >= ci.fertile[0] && d <= ci.fertile[1]; return `<i class="${per ? 'per' : fer ? 'fer' : ''}" title="${D.day(d)}">${D.parse(d).getDate()}</i>`; }).join('')}</div>
<p class="small"><span class="tag" style="background:var(--c-rest);color:#fff">Predicted period</span> <span class="tag" style="background:var(--c-move);color:#fff">Estimated fertile window</span></p>
<p class="small">Predictions are averages and get better with more logs. They are not reliable for contraception or conception planning; talk to a clinician about irregular, very painful or very heavy periods.</p>
<details><summary>Logged starts</summary>${S.cycle.starts.slice().sort().reverse().map(d => `<div class="frow"><span>${D.day(d)}</span><em></em><button class="x" data-a="cyDel" data-d="${d}">Delete</button></div>`).join('')}</details>` : '<p class="small">Log the first day of your period to begin predictions.</p>'}` : '<p class="small">Off. Turn it on to log periods and see predictions. Data stays private.</p>'}</div></div>
<div class="g2" style="margin-top:22px"><div class="card" id="hf"><h2>Fasting timer</h2><p class="small">Time-restricted eating isn't for everyone: skip it if you're pregnant, have diabetes on medication, a history of disordered eating, or are under 18.</p>
<div class="chips">${[12, 14, 16].map(h => `<button class="chip ${fg === h ? 'sel' : ''}" data-a="fGoal" data-h="${h}">${h}:${24 - h}</button>`).join('')}</div>
<div class="fastbox"><div class="big" id="fsT">${fh != null ? D.dur(fh * 60) : 'Not fasting'}</div>${fh != null ? `<p class="small" id="fsS">Goal ${fg} h · ends ${new Date(S.fast.start + fg * 36e5).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p>${D.bar(fh / fg * 100, 'var(--c-sleep)')}` : '<p class="small">Start when you finish your last meal.</p>'}</div>
<div class="row" style="margin-top:10px">${fh != null ? '<button class="btn" data-a="fStop">End fast</button>' : '<button class="btn" data-a="fStart">Start fasting now</button>'}</div>
${S.fast.hist.length ? `<p class="grp">Recent</p>${S.fast.hist.slice(-6).reverse().map(h => { const len = (h.e - h.s) / 36e5; return `<div class="frow"><span>${new Date(h.s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span><em>${D.dur(len * 60)} of ${h.goal} h</em><span>${len >= h.goal ? '✓' : ''}</span></div>`; }).join('')}` : ''}</div>
<div class="card" id="hk"><h2>Routine check-ups</h2><p class="small">Keep track of when you last had each one. For screenings and vaccines recommended for your age and sex, use the free <a href="https://odphp.health.gov/myhealthfinder" target="_blank" rel="noopener">MyHealthfinder</a> tool.</p>
${S.checkups.map(c => { const due = c.last ? D.addDays(c.last, Math.round(c.months * 30.4)) : null; const over = !due || due <= k; return `<div class="ckrow"><div><b>${esc(c.n)}</b><p class="small" style="margin:0">${c.last ? 'Last ' + D.day(c.last) + ' · ' : 'Not recorded · '}every ${c.months} months${due ? ' · due ' + D.day(due) : ''}</p></div><span class="tag" style="${over ? 'background:#a34a00;color:#fff' : ''}">${over ? 'Due' : 'Up to date'}</span><input type="date" data-c="ckDate" data-id="${c.id}" value="${c.last}" max="${k}" aria-label="Last ${esc(c.n)}" style="width:160px"></div>`; }).join('')}
<form data-s="ckAdd" class="row" style="margin-top:10px"><input id="ckN" placeholder="Add a check-up" required style="flex:1"><input id="ckM" type="number" min="1" value="12" style="width:90px" aria-label="Every how many months"><button class="btn sm">Add</button></form></div></div>
</div></section>`;
  },
  after() {
    const vit = (D.S.vitals || []).slice().sort((a, b) => a.d.localeCompare(b.d)).slice(-40), el = $('#vFig');
    if (el && vit.length >= 2) { const xs = vit.map(v => D.parse(v.d) / 864e5); D.lineChart(el, [{ pts: vit.map((v, i) => [xs[i], v.sys]), color: 'var(--c-rest)', dots: true }, { pts: vit.map((v, i) => [xs[i], v.dia]), color: 'var(--c-focus)', dots: true }], { ymin: 50, ymax: Math.max(160, ...vit.map(v => v.sys + 10)), yticks: [60, 80, 120, 140], hlines: [[120, 'var(--c-move)', '120'], [80, 'var(--c-move)', '80']], xticks: [[xs[0], D.day(vit[0].d)], [xs[xs.length - 1], D.day(vit[vit.length - 1].d)]], label: 'Blood pressure trend' }); }
    clearInterval(D._fsT); D._fsT = setInterval(() => { const t = $('#fsT'), h = D.fastNow(); if (!t) { clearInterval(D._fsT); return; } if (h != null) t.textContent = D.dur(h * 60); }, 30000);
  },
  acts: {
    medDel: el => { if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Tap again'; return; } D.S.meds = D.S.meds.filter(m => m.id !== el.dataset.id); D.save(); D.rerender(); },
    medIcs: () => { const ev = D.S.meds.flatMap(m => m.times.map(t => ({ s: D.toMin(t), d: 5, t: m.n + (m.dose ? ' · ' + m.dose : ''), why: 'Healthy Routine reminder', rrule: (m.days || []).length === 7 ? 'FREQ=DAILY' : 'FREQ=WEEKLY;BYDAY=' + m.days.map(d => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][d]).join(',') }))); if (!ev.length) { D.toast('Add times to a medication first'); return; } D.download('my-healthiest-habits-medication-reminders.ics', D.ics(ev)); },
    sev: el => { const k = D.td(), s = el.dataset.s; const o = D.S.sym.log[k] = D.S.sym.log[k] || {}; o[s] = +el.dataset.n; D.save(); D.rerender(); },
    cyDel: el => { D.S.cycle.starts = D.S.cycle.starts.filter(d => d !== el.dataset.d); D.save(); D.rerender(); },
    fGoal: el => { D.S.fast.goal = +el.dataset.h; D.save(); D.rerender(); },
    fStart: () => { D.S.fast.start = Date.now(); D.save(); D.toast('Fast started'); D.rerender(); },
    fStop: () => { const f = D.S.fast; f.hist.push({ s: f.start, e: Date.now(), goal: f.goal }); f.hist = f.hist.slice(-100); f.start = null; D.save(); D.toast('Fast ended'); D.rerender(); }
  },
  chg: {
    dose: el => { const k = D.td(); const o = D.S.medlog[k] = D.S.medlog[k] || {}; if (el.checked) o[el.dataset.k] = 1; else delete o[el.dataset.k]; D.save(); D.rerender(); },
    symSel: el => { symSel = el.value; D.rerender(); },
    cyShow: el => { D.S.cycle.show = el.checked; D.save(); D.rerender(); },
    ckDate: el => { const c = D.S.checkups.find(x => x.id === el.dataset.id); if (c) { c.last = el.value; D.save(); D.rerender(); } }
  },
  sub: {
    medAdd: f => { const times = $('#mdT').value.split(/[,;\s]+/).map(t => t.trim()).filter(t => /^\d{1,2}:\d\d$/.test(t)).map(t => t.padStart(5, '0')); D.S.meds.push({ id: D.uid(), n: $('#mdN').value.trim(), dose: $('#mdD').value.trim(), times, days: $$('input[name=md]:checked', f).map(i => +i.value), created: D.td() }); D.save(); D.toast('Added'); D.rerender(); },
    symAdd: () => { const n = $('#syN').value.trim(); if (n && !D.S.sym.list.includes(n)) { D.S.sym.list.push(n); symSel = n; D.save(); } D.rerender(); },
    vitAdd: () => { D.S.vitals.push({ d: D.td(), sys: +$('#vS').value, dia: +$('#vD').value, hr: +$('#vH').value || null }); D.save(); D.toast('Reading saved'); D.rerender(); },
    cyAdd: () => { const d = $('#cyD').value || D.td(); D.S.cycle.plen = D.clamp(+$('#cyL').value || 5, 1, 10); if (!D.S.cycle.starts.includes(d)) D.S.cycle.starts.push(d); D.save(); D.toast('Logged'); D.rerender(); },
    ckAdd: () => { D.S.checkups.push({ id: D.uid(), n: $('#ckN').value.trim(), months: Math.max(1, +$('#ckM').value || 12), last: '' }); D.save(); D.rerender(); }
  }
};

/* ================= TOOLS (calculators) ================= */
const imp = () => D.S.set.units === 'imperial';
const kg = v => imp() ? v / 2.2046 : v, cm = v => imp() ? v * 2.54 : v;
const WU = () => imp() ? 'lb' : 'kg', LU = () => imp() ? 'in' : 'cm';
const CALC = () => { const p = D.S.prof; const w = imp() ? D.round(p.w * 2.2046) : p.w, h = imp() ? D.round(p.h / 2.54) : p.h; return [
  ['bmi', 'BMI', [['w', 'Weight (' + WU() + ')', w], ['h', 'Height (' + LU() + ')', h]], v => { const b = kg(v.w) / ((cm(v.h) / 100) ** 2); return `<b>${D.round(b, 1)}</b> · ${b < 18.5 ? 'below the healthy range' : b < 25 ? 'healthy range' : b < 30 ? 'above the healthy range' : 'well above the healthy range'}<br><span class="small">A rough screen; it doesn't account for muscle, age or ethnicity.</span>`; }],
  ['tdee', 'Calories you burn (BMR and TDEE)', [['sex', 'Sex', p.sex, [['f', 'Female'], ['m', 'Male']]], ['age', 'Age', p.age], ['w', 'Weight (' + WU() + ')', w], ['h', 'Height (' + LU() + ')', h], ['act', 'Activity', p.act, [[1.2, 'Mostly sitting'], [1.375, 'Lightly active'], [1.55, 'Active'], [1.725, 'Very active']]]], v => { const b = 10 * kg(v.w) + 6.25 * cm(v.h) - 5 * v.age + (v.sex === 'm' ? 5 : -161); return `Resting: <b>${Math.round(b)}</b> kcal · Daily total: <b>${Math.round(b * v.act)}</b> kcal<br><span class="small">Mifflin-St Jeor estimate.</span>`; }],
  ['bf', 'Body fat (US Navy method)', [['sex', 'Sex', p.sex, [['f', 'Female'], ['m', 'Male']]], ['h', 'Height (' + LU() + ')', h], ['neck', 'Neck (' + LU() + ')', imp() ? 14 : 36], ['waist', 'Waist at navel (' + LU() + ')', imp() ? 32 : 82], ['hip', 'Hips, widest (' + LU() + ', women)', imp() ? 39 : 98]], v => { const H = cm(v.h), N = cm(v.neck), W = cm(v.waist), P = cm(v.hip); const r = v.sex === 'm' ? 495 / (1.0324 - 0.19077 * Math.log10(W - N) + 0.15456 * Math.log10(H)) - 450 : 495 / (1.29579 - 0.35004 * Math.log10(W + P - N) + 0.221 * Math.log10(H)) - 450; return isFinite(r) && r > 0 ? `About <b>${D.round(r, 1)}%</b> body fat<br><span class="small">Tape-measure estimate, typically within a few percentage points.</span>` : 'Check your measurements.'; }],
  ['whr', 'Waist ratios', [['waist', 'Waist (' + LU() + ')', imp() ? 32 : 82], ['hip', 'Hips (' + LU() + ')', imp() ? 39 : 98], ['h', 'Height (' + LU() + ')', h]], v => `Waist-to-height: <b>${D.round(v.waist / v.h, 2)}</b> (under 0.5 is a common healthy target)<br>Waist-to-hip: <b>${D.round(v.waist / v.hip, 2)}</b>`],
  ['water', 'Daily fluid estimate', [['w', 'Weight (' + WU() + ')', w], ['ex', 'Exercise today (minutes)', 30], ['hot', 'Hot weather?', 'n', [['n', 'No'], ['y', 'Yes']]]], v => { const ml = kg(v.w) * 33 + v.ex / 30 * 350 + (v.hot === 'y' ? 500 : 0); return `About <b>${D.round(ml / 1000, 1)} litres</b> (${Math.round(ml / 250)} glasses, ${Math.round(ml / 29.57)} oz) from all drinks and food<br><span class="small">A rough guide; thirst and pale urine are good everyday signals.</span>`; }],
  ['caff', 'Caffeine left at bedtime', [['mg', 'Caffeine (mg)', 95], ['h', 'Hours before bed you have it', 6]], v => { const r = v.mg * Math.pow(0.5, v.h / 5); return `About <b>${Math.round(r)} mg</b> still in your system at bedtime (${Math.round(r / v.mg * 100)}%)<br><span class="small">Assumes a 5-hour half-life; it varies from about 2 to 10 hours between people. A cup of coffee has roughly 95 mg.</span>`; }],
  ['burn', 'Calories burned by activity', [['act', 'Activity', 3.5, D.C.METS.map(m => [m[1], m[0]])], ['min', 'Minutes', 30], ['w', 'Weight (' + WU() + ')', w]], v => `About <b>${Math.round(v.act * 3.5 * kg(v.w) / 200 * v.min)} kcal</b><br><span class="small">Estimated from MET values; individual results vary.</span>`],
  ['pace', 'Pace and speed', [['dist', 'Distance (' + (imp() ? 'miles' : 'km') + ')', imp() ? 3.1 : 5], ['min', 'Time (minutes)', 30]], v => { const pc = v.min / v.dist; return `Pace <b>${Math.floor(pc)}:${String(Math.round((pc % 1) * 60)).padStart(2, '0')}</b> per ${imp() ? 'mile' : 'km'} · speed <b>${D.round(v.dist / (v.min / 60), 1)}</b> ${imp() ? 'mph' : 'km/h'}`; }],
  ['steps', 'Steps to distance', [['steps', 'Steps', 7000], ['h', 'Height (' + LU() + ')', h]], v => { const km = v.steps * cm(v.h) * 0.414 / 100000; return `About <b>${imp() ? D.round(km / 1.609, 2) + ' miles' : D.round(km, 2) + ' km'}</b> · roughly ${Math.round(v.steps * 0.04)} kcal`; }],
  ['orm', 'One-rep max (strength)', [['w', 'Weight lifted', 50], ['reps', 'Reps completed', 8]], v => { const m = v.w * (1 + v.reps / 30); return `Estimated max: <b>${D.round(m, 1)}</b><br><span class="small">Working weights: 80% = ${D.round(m * 0.8, 1)}, 70% = ${D.round(m * 0.7, 1)}, 60% = ${D.round(m * 0.6, 1)} (Epley formula). Don't test true maximums without experience or supervision.</span>`; }],
  ['macro', 'Macro split', [['kcal', 'Calories', D.targets().kcal], ['p', 'Protein %', 25], ['c', 'Carbohydrate %', 45], ['f', 'Fat %', 30]], v => { const t = v.p + v.c + v.f; return `${t !== 100 ? `<span class="small">Percentages add to ${t}%, not 100%.</span><br>` : ''}Protein <b>${Math.round(v.kcal * v.p / 400)} g</b> · Carbs <b>${Math.round(v.kcal * v.c / 400)} g</b> · Fat <b>${Math.round(v.kcal * v.f / 900)} g</b>`; }],
  ['alc', 'Alcohol units and standard drinks', [['ml', 'Volume (ml)', 175], ['abv', 'Strength (% ABV)', 13]], v => `<b>${D.round(v.ml * v.abv / 1000, 1)}</b> UK units · <b>${D.round(v.ml * v.abv / 100 * 0.789 / 14, 1)}</b> US standard drinks (14 g alcohol)<br><span class="small">Less is better for health; avoid alcohol close to bedtime for better sleep.</span>`]
]; };
D.V.tools = {
  html() {
    const S = D.S; S.audit = S.audit || { Sleep: 7, Work: 8, Commute: 1, Exercise: 0.5, Screens: 3, 'Family and friends': 1.5, Chores: 1.5, Meals: 1.5 };
    return `<section class="band"><div class="wrap"><h1>Health calculators and tools</h1><p class="lead">Quick, private calculators. Results update as you type and use your units from Settings.</p>
<div class="grid" style="margin-top:18px">${CALC().map(c => `<div class="card calc" data-calc="${c[0]}"><h3>${c[1]}</h3><div class="g2" style="gap:8px;grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${c[2].map(f => `<div><label for="c_${c[0]}_${f[0]}">${f[1]}</label>${f[3] ? `<select id="c_${c[0]}_${f[0]}" data-c="calc" data-k="${f[0]}">${f[3].map(o => `<option value="${o[0]}" ${String(o[0]) === String(f[2]) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>` : `<input id="c_${c[0]}_${f[0]}" type="number" step="any" data-i="calc" data-k="${f[0]}" value="${f[2]}">`}</div>`).join('')}</div><div class="out" id="out_${c[0]}"></div></div>`).join('')}
<div class="card"><h3>More tools</h3><p class="small">Elsewhere in Healthy Routine:</p><div class="chips">${[['Sleep cycle calculator', 'sleep'], ['Heart-rate zones', 'move'], ['Protein and calorie targets', 'food'], ['Jet lag planner', 'plan'], ['Workout timer', 'move'], ['Focus timer', 'mind']].map(t => `<button class="chip" data-g="goto" data-v="${t[1]}" data-open="${t[0]}">${t[0]}</button>`).join('')}</div></div></div>
<div class="card" style="margin-top:24px" id="ta"><h2>Time audit: where does your day go?</h2><p class="small">Enter a typical weekday in hours. A balanced day leaves room for sleep, movement, connection and rest.</p>
<div class="g2" style="gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${Object.keys(S.audit).map(a => `<div><label for="au_${a.replace(/\W/g, '')}">${a}</label><input id="au_${a.replace(/\W/g, '')}" type="number" min="0" max="24" step="0.5" data-c="audit" data-k="${esc(a)}" value="${S.audit[a]}"></div>`).join('')}</div>
${(() => { const t = Object.values(S.audit).reduce((a, b) => a + (+b || 0), 0); const left = 24 - t; const tips = []; if (S.audit.Sleep < 7) tips.push('Sleep is under 7 hours: protect it first.'); if (S.audit.Exercise < 0.5) tips.push('Less than 30 minutes of movement: try a walk after a meal.'); if (S.audit.Screens > 3) tips.push('Over 3 hours of recreational screens: swap one hour for something restorative.'); if (S.audit['Family and friends'] < 0.5) tips.push('Little time for connection: schedule a call or meal.'); return `<div class="stackbar">${Object.keys(S.audit).map((a, i) => `<i style="width:${(+S.audit[a] || 0) / 24 * 100}%;background:${['var(--c-sleep)', 'var(--c-focus)', '#9aa0b5', 'var(--c-move)', 'var(--c-rest)', 'var(--c-meal)', 'var(--c-self)', '#3aa7ff'][i % 8]}" title="${esc(a)}: ${S.audit[a]} h"></i>`).join('')}</div><div class="legend">${Object.keys(S.audit).map((a, i) => `<span><i class="dot" style="background:${['var(--c-sleep)', 'var(--c-focus)', '#9aa0b5', 'var(--c-move)', 'var(--c-rest)', 'var(--c-meal)', 'var(--c-self)', '#3aa7ff'][i % 8]}"></i>${esc(a)} ${S.audit[a]} h</span>`).join('')}</div><p style="margin-top:10px"><b>${left >= 0 ? D.round(left, 1) + ' hours unaccounted for' : 'Your hours add up to more than 24'}</b>. ${tips.join(' ') || 'Nicely balanced.'}</p>`; })()}</div>
</div></section>`;
  },
  after() { $$('.calc').forEach(c => D.runCalc(c.dataset.calc)); },
  chg: { calc: el => D.runCalc(el.closest('.calc').dataset.calc), audit: el => { D.S.audit[el.dataset.k] = D.clamp(+el.value || 0, 0, 24); D.save(); D.rerender(); } },
  inp: { calc: el => D.runCalc(el.closest('.calc').dataset.calc) }
};
D.runCalc = id => { const c = CALC().find(x => x[0] === id); if (!c) return; const v = {}; c[2].forEach(f => { const el = $('#c_' + id + '_' + f[0]); const raw = el ? el.value : f[2]; v[f[0]] = isNaN(+raw) || raw === '' ? raw : +raw; }); const o = $('#out_' + id); if (!o) return; try { const bad = c[2].some(f => !f[3] && !(v[f[0]] > 0) && f[0] !== 'ex'); o.innerHTML = bad ? '<span class="small">Enter values above.</span>' : c[3](v); } catch (e) { o.textContent = 'Check your inputs.'; } };
}
