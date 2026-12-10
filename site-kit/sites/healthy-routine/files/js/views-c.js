/* Views: Move, Mind */
{
const $ = D.$, $$ = D.$$, esc = D.esc;

/* ================= MOVE ================= */
const PLANS = { b: ['Brisk walk 20 min', 'Strength circuit, 2 rounds', 'Walk 20 min + stretch', 'Rest or gentle yoga', 'Strength circuit, 2 rounds', 'Walk 30 min outdoors', 'Rest, or play: dance, bike, garden'], i: ['Brisk walk or jog 30 min', 'Strength: full body, 3 rounds', 'Cycle or swim 30 min', 'Yoga or mobility 20 min', 'Strength: full body, 3 rounds', 'Long walk or hike 45–60 min', 'Rest'], a: ['Intervals: 8 × 1 min hard / 1 min easy', 'Strength: lower body + core', 'Easy run or cycle 40 min', 'Strength: upper body', 'Tempo run or sport 40 min', 'Long session 60–90 min', 'Rest or mobility'] };
let lvl = 'b', exCat = 'All', hr = { age: null, rest: 65 };
const IV = { on: false, phase: 'ready', left: 0, round: 1, idx: 0, seq: [], work: 40, rest: 20, rounds: 2, t: null };
const ivDraw = () => { const a = $('#ivT'), b = $('#ivS'), c = $('#ivGo'); if (a) a.textContent = IV.phase === 'ready' ? 'Ready' : String(Math.floor(IV.left / 60)).padStart(2, '0') + ':' + String(IV.left % 60).padStart(2, '0'); if (b) b.textContent = IV.phase === 'ready' ? `${IV.seq.length ? IV.seq.length + ' exercises · ' : ''}${IV.rounds} round(s) of ${IV.work}s work / ${IV.rest}s rest` : `${IV.phase === 'work' ? 'Work' : 'Rest'} · round ${IV.round}/${IV.rounds}${IV.seq.length ? ' · ' + (IV.phase === 'work' ? IV.seq[IV.idx] : 'next: ' + (IV.seq[IV.idx + 1] || IV.seq[0])) : ''}`; if (c) c.textContent = IV.on ? 'Pause' : (IV.phase === 'ready' ? 'Start' : 'Resume'); const box = $('#ivBox'); if (box) box.dataset.p = IV.phase; };
const ivTick = () => {
  IV.left--; if (IV.left <= 3 && IV.left > 0) D.beep(880, 80, 1);
  if (IV.left <= 0) {
    const per = IV.seq.length || 1;
    if (IV.phase === 'work') { IV.phase = 'rest'; IV.left = IV.rest; D.beep(520, 200, 1); }
    else { IV.idx++; if (IV.idx >= per) { IV.idx = 0; IV.round++; } if (IV.round > IV.rounds) { clearInterval(IV.t); IV.on = false; IV.phase = 'ready'; IV.round = 1; D.beep(880, 300, 3); D.toast('Workout complete! Log it below', true); ivDraw(); return; } IV.phase = 'work'; IV.left = IV.work; D.beep(880, 200, 1); }
  }
  ivDraw();
};
const ivReset = () => { clearInterval(IV.t); IV.on = false; IV.phase = 'ready'; IV.round = 1; IV.idx = 0; ivDraw(); };
D.IV = IV; D.ivReset = ivReset;
D.V.move = {
  html() {
    const S = D.S, k = D.td(), ws = D.weekStart(k); const wk = S.acts.filter(a => a.d >= ws && a.d <= k);
    const mins = wk.reduce((a, x) => a + (x.int === 's' ? 0 : x.min * (x.int === 'v' ? 2 : 1)), 0), str = new Set(wk.filter(x => x.int === 's').map(x => x.d)).size;
    const weeks = Array.from({ length: 8 }, (_, i) => D.addDays(ws, -7 * (7 - i)));
    const wMin = weeks.map(w => S.acts.filter(a => a.d >= w && a.d < D.addDays(w, 7)).reduce((a, x) => a + (x.int === 's' ? 0 : x.min * (x.int === 'v' ? 2 : 1)), 0));
    const L7 = D.lastN(7); const age = hr.age ?? S.prof.age; const mx = 220 - age, rr = mx - hr.rest;
    const body = S.body.slice().sort((a, b) => a.d.localeCompare(b.d)); const lw = body.filter(b => b.w).pop(), lwa = body.filter(b => b.waist).pop();
    const bmi = lw ? lw.w / ((S.prof.h / 100) ** 2) : null;
    const exs = D.C.EX.filter(x => exCat === 'All' || x.cat === exCat);
    return `<section class="band"><div class="wrap">
<h1>Move every day</h1><p class="lead">Adults need at least 150 minutes of moderate activity a week (or 75 vigorous), plus 2 days of muscle strengthening. That's 22 minutes a day. Talk test: if you can talk but not sing, it's moderate; if you can only say a few words, it's vigorous.</p>
${D.jumps([['mw', 'This week'], ['mst', 'Steps'], ['mpg', 'Weekly plan'], ['mt', 'Workout timer'], ['mwb', 'AI workout builder'], ['mrun', 'Walk to run'], ['mx', 'Exercise library'], ['mh', 'Heart-rate zones'], ['mb', 'Body metrics']])}
<div class="g2" style="margin-top:20px" id="mw"><div class="card"><h2>This week</h2>
<div class="stats"><div class="stat"><b>${mins}</b><span>of 150 active minutes</span></div><div class="stat"><b>${str}</b><span>of 2 strength days</span></div></div>${D.bar(mins / 150 * 100)}
<form data-s="logAct" class="g2" style="gap:10px;margin-top:12px"><div><label for="aT">Activity</label><select id="aT">${['Walking', 'Running', 'Cycling', 'Swimming', 'Strength training', 'Yoga or Pilates', 'Sport', 'Dancing', 'Hiking', 'Gardening', 'Other'].map(a => `<option>${a}</option>`).join('')}</select></div><div><label for="aI">Intensity</label><select id="aI"><option value="m">Moderate</option><option value="v">Vigorous (counts double)</option><option value="s">Strength session</option></select></div>
<div><label for="aM">Minutes</label><input id="aM" type="number" min="1" value="30"></div><div><label for="aD">Date</label><input id="aD" type="date" value="${k}" max="${k}"></div><button class="btn" style="grid-column:1/-1">Log activity</button></form>
${S.acts.length ? `<p class="grp">Recent</p>${S.acts.slice(-6).reverse().map(a => `<div class="frow"><span>${esc(a.type)}</span><em>${D.day(a.d)} · ${a.min} min · ${{ m: 'moderate', v: 'vigorous', s: 'strength' }[a.int]}</em><button class="x" data-a="aDel" data-id="${a.id}" aria-label="Delete">×</button></div>`).join('')}` : ''}</div>
<div class="card"><h2>Last 8 weeks</h2>${D.cols(weeks.map((w, i) => [i === 7 ? 'This' : D.parse(w).getDate() + '/' + (D.parse(w).getMonth() + 1), wMin[i], wMin[i] || '', wMin[i] >= 150 ? 'var(--c-move)' : 'var(--c-meal)']), Math.max(200, ...wMin), { goal: 150, h: 180 })}<p class="small">Weekly active minutes; vigorous minutes count double. Dashed line is the 150-minute target.</p></div></div>
<div class="g2" style="margin-top:20px"><div class="card" id="mst"><h2>Steps</h2><div class="row"><div style="flex:1"><label for="stT">Today's steps</label><input id="stT" type="number" min="0" data-c="steps" value="${S.steps[k] || ''}"></div><div style="width:130px"><label for="stG">Daily goal</label><input id="stG" type="number" min="1000" step="500" data-c="stepGoal" value="${S.stepGoal}"></div></div>
${D.cols(L7.map(d => [D.wd(d).slice(0, 2), S.steps[d] || 0, S.steps[d] ? D.round(S.steps[d] / 1000, 1) + 'k' : '', (S.steps[d] || 0) >= S.stepGoal ? 'var(--c-move)' : 'var(--c-focus)']), Math.max(S.stepGoal * 1.2, ...L7.map(d => S.steps[d] || 0)), { goal: S.stepGoal, h: 130 })}<p class="small">Copy the number from your phone or watch. Benefits rise from about 4,000 steps and level off around 7,000–10,000 for many adults.</p></div>
<div class="card" id="mpg"><h2>Weekly plan</h2><div class="chips">${[['b', 'Beginner'], ['i', 'Getting fitter'], ['a', 'Already active']].map(o => `<button class="chip ${lvl === o[0] ? 'sel' : ''}" data-a="lvl" data-l="${o[0]}">${o[1]}</button>`).join('')}</div>
<div class="scroll" style="margin-top:10px"><table><tbody>${PLANS[lvl].map((s, i) => `<tr><td><b>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</b></td><td>${s}</td></tr>`).join('')}</tbody></table></div><button class="btn sm alt" data-a="planIcs" style="margin-top:10px">Add this plan to my calendar</button></div></div>
<div class="card" id="mt" style="margin-top:20px"><h2>Workout timer</h2><div class="g2"><div>
<div class="g2" style="gap:10px"><div><label for="ivW">Work (seconds)</label><input id="ivW" type="number" min="5" value="${IV.work}" data-c="iv"></div><div><label for="ivR">Rest (seconds)</label><input id="ivR" type="number" min="0" value="${IV.rest}" data-c="iv"></div><div><label for="ivN">Rounds</label><input id="ivN" type="number" min="1" value="${IV.rounds}" data-c="iv"></div></div>
<div class="row" style="margin-top:10px"><button class="btn sm alt" data-a="ivCircuit">Load beginner circuit</button><button class="btn sm alt" data-a="ivHiit">Load 20-minute intervals</button><button class="btn sm alt" data-a="ivClear">Just a timer</button></div>
${IV.seq.length ? `<ol class="small">${IV.seq.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}</div>
<div class="ivbox" id="ivBox" data-p="${IV.phase}"><div class="timer" id="ivT"></div><p class="small" id="ivS" style="text-align:center"></p><div class="row" style="justify-content:center"><button class="btn" id="ivGo" data-a="ivGo">Start</button><button class="btn alt" data-a="ivReset">Reset</button></div></div></div></div>
${D.workoutCard ? D.workoutCard() : ''}${D.runCard()}
<div id="mx" style="margin-top:28px"><h2>Exercise library</h2><div class="chips">${['All', 'Strength', 'Cardio', 'Mobility', 'Balance'].map(c => `<button class="chip ${exCat === c ? 'sel' : ''}" data-a="exCat" data-c="${c}">${c}</button>`).join('')}</div>
<div class="grid" style="margin-top:12px">${exs.map(x => `<div class="card ${D.openItem === x.n ? 'hl' : ''}"><h3>${esc(x.n)}</h3><p class="small"><b>${x.cat}</b> · ${esc(x.m)} · ${esc(x.rep)}</p><p style="margin:0 0 8px">${esc(x.how)}</p><p class="small" style="margin:0">Easier: ${esc(x.easy)}<br>Harder: ${esc(x.hard)}</p></div>`).join('')}</div></div>
<div class="g2" style="margin-top:24px"><div class="card" id="mh"><h2>Heart-rate zones</h2><div class="row"><div><label for="hrA">Age</label><input id="hrA" type="number" value="${age}" data-c="hr"></div><div><label for="hrR">Resting heart rate</label><input id="hrR" type="number" value="${hr.rest}" data-c="hr"></div></div>
<div class="scroll"><table><thead><tr><th>Zone</th><th class="n">Beats per minute</th><th>Feels like</th></tr></thead><tbody>${[['1 · Very light', 0.5, 0.6, 'Easy, recovery'], ['2 · Light', 0.6, 0.7, 'Moderate: can talk in sentences'], ['3 · Moderate', 0.7, 0.8, 'Breathing harder, short sentences'], ['4 · Hard', 0.8, 0.9, 'Vigorous: a few words at a time'], ['5 · Maximum', 0.9, 1, 'All-out, very short bursts']].map(z => `<tr><td>${z[0]}</td><td class="n">${Math.round(hr.rest + rr * z[1])}–${Math.round(hr.rest + rr * z[2])}</td><td>${z[3]}</td></tr>`).join('')}</tbody></table></div><p class="small">Karvonen method, using 220 − age as an estimated maximum (${mx} bpm). Individual maximums vary; check with a doctor before hard training if you have heart conditions or take heart-rate medication.</p></div>
<div class="card" id="mb"><h2>Body metrics</h2><form data-s="logBody" class="row"><div><label for="bW">Weight (${imp() ? 'lb' : 'kg'})</label><input id="bW" type="number" step="0.1" style="width:120px"></div><div><label for="bWa">Waist (${imp() ? 'in' : 'cm'}, optional)</label><input id="bWa" type="number" step="0.1" style="width:120px"></div><button class="btn" style="align-self:flex-end">Save</button></form>
<div class="stats" style="margin-top:12px"><div class="stat"><b>${lw ? D.wtShow(lw.w) : '–'}</b><span>latest weight</span></div><div class="stat"><b>${bmi ? D.round(bmi, 1) : '–'}</b><span>BMI ${bmi ? '(' + (bmi < 18.5 ? 'below range' : bmi < 25 ? 'healthy range' : bmi < 30 ? 'above range' : 'well above range') + ')' : ''}</span></div><div class="stat"><b>${lwa ? D.round(lwa.waist / S.prof.h, 2) : '–'}</b><span>waist-to-height (under 0.5 is a healthy target)</span></div></div>
<div class="fig" id="bFig" style="min-height:200px;margin-top:10px">${body.filter(b => b.w).length < 2 ? '<p class="small">Log weight on two or more days to see a trend.</p>' : ''}</div><p class="small">BMI is a rough screen and doesn't account for muscle, age or ethnicity. Weekly weigh-ins at the same time of day give cleaner trends.</p></div></div>
<h2 style="margin-top:28px">Activity guidelines by age</h2><div class="scroll"><table class="stack"><thead><tr><th>Group</th><th>Aerobic</th><th>Strength and other</th></tr></thead><tbody>${D.C.ACTAGE.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>
<h2 style="margin-top:28px">Sit less: movement snacks</h2><div class="chips">${D.C.SNACKS.map(s => `<span class="chip">${s}</span>`).join('')}</div>
</div></section>`;
  },
  after() {
    ivDraw(); const S = D.S; const pts = S.body.filter(b => b.w).sort((a, b) => a.d.localeCompare(b.d)).slice(-60);
    if (pts.length >= 2 && $('#bFig')) { const conv = w => imp() ? w * 2.2046 : w; const x = pts.map(p => D.parse(p.d) / 864e5); const ys = pts.map(p => conv(p.w)); const lo = Math.min(...ys), hi = Math.max(...ys);
      D.lineChart($('#bFig'), [{ pts: pts.map((p, i) => [x[i], ys[i]]), color: 'var(--c-focus)', dots: true }], { ymin: Math.floor(lo - 2), ymax: Math.ceil(hi + 2), yticks: [Math.floor(lo - 2), Math.round((lo + hi) / 2), Math.ceil(hi + 2)], xticks: [[x[0], D.day(pts[0].d)], [x[x.length - 1], D.day(pts[pts.length - 1].d)]], label: 'Weight trend' }); }
  },
  acts: {
    aDel: el => { D.S.acts = D.S.acts.filter(a => a.id !== el.dataset.id); D.save(); D.rerender(); },
    lvl: el => { lvl = el.dataset.l; D.rerender(); },
    planIcs: () => { const days = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']; const p = Object.assign(D.defPlan(), D.S.plan || {}); const s = p.ex === 'am' ? D.toMin(p.wake) + 15 : p.ex === 'mid' ? Math.max(D.toMin(p.wake) + 340, D.toMin(p.ws) + 220) : D.toMin(p.we) + 30; D.download('my-healthiest-habits-workouts.ics', D.ics(PLANS[lvl].map((t, i) => ({ s, d: 40, t, why: 'Healthy Routine weekly plan', rrule: 'FREQ=WEEKLY;BYDAY=' + days[i] })).filter(e => !/^Rest$/.test(e.t)))); },
    exCat: el => { exCat = el.dataset.c; D.rerender(); },
    ivGo: () => { D.audio(); if (IV.on) { clearInterval(IV.t); IV.on = false; ivDraw(); return; } if (IV.phase === 'ready') { IV.phase = 'work'; IV.left = IV.work; IV.round = 1; IV.idx = 0; D.beep(880, 200, 1); } IV.on = true; IV.t = setInterval(ivTick, 1000); ivDraw(); },
    ivReset: () => ivReset(),
    ivCircuit: () => { ivReset(); IV.seq = ['Squat', 'Push-up', 'Glute bridge', 'Bent-over row', 'Plank', 'Step-up']; IV.work = 40; IV.rest = 20; IV.rounds = 2; D.rerender(); },
    ivHiit: () => { ivReset(); IV.seq = ['Jumping jacks', 'High knees', 'Squat', 'Push-up']; IV.work = 30; IV.rest = 30; IV.rounds = 5; D.rerender(); },
    ivClear: () => { ivReset(); IV.seq = []; D.rerender(); }
  },
  chg: {
    steps: el => { D.S.steps[D.td()] = Math.max(0, +el.value || 0); D.save(); D.rerender(); },
    stepGoal: el => { D.S.stepGoal = Math.max(1000, +el.value || 7000); D.save(); D.rerender(); },
    iv: () => { IV.work = Math.max(5, +$('#ivW').value || 40); IV.rest = Math.max(0, +$('#ivR').value || 0); IV.rounds = Math.max(1, +$('#ivN').value || 1); if (!IV.on) ivReset(); },
    hr: () => { hr = { age: +$('#hrA').value || 35, rest: +$('#hrR').value || 65 }; D.rerender(); }
  },
  sub: {
    logAct: () => { const int = $('#aI').value; D.S.acts.push({ id: D.uid(), d: $('#aD').value || D.td(), type: $('#aT').value, min: Math.max(1, +$('#aM').value || 0), int }); if (D.S.acts.length > 1500) D.S.acts = D.S.acts.slice(-1500); D.save(); D.toast('Activity logged'); D.rerender(); },
    logBody: () => { const w = +$('#bW').value, wa = +$('#bWa').value; if (!w && !wa) return; const k = D.td(); const e = D.S.body.find(b => b.d === k) || (D.S.body.push({ d: k }), D.S.body[D.S.body.length - 1]); if (w) e.w = imp() ? D.round(w / 2.2046, 1) : w; if (wa) e.waist = imp() ? D.round(wa * 2.54, 1) : wa; D.save(); D.toast('Saved'); D.rerender(); }
  }
};
const imp = () => D.S.set.units === 'imperial';

/* ================= MIND ================= */
const BR = { box: [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, .6], ['Hold', 4, .6]], 478: [['Breathe in', 4, 1], ['Hold', 7, 1], ['Breathe out slowly', 8, .6]], coh: [['Breathe in', 5.5, 1], ['Breathe out', 5.5, .6]], sigh: [['Breathe in', 2, .9], ['Sip in a little more', 1, 1], ['Long breath out', 6, .6]] };
let bType = 'box', bTimer = null, bCount = 0;
const F = { left: 25 * 60, on: false, brk: false, t: null, w: 25, b: 5 };
const fDraw = () => { const a = $('#fT'), s = $('#fS'), g = $('#fGo'); if (a) a.textContent = String(Math.floor(F.left / 60)).padStart(2, '0') + ':' + String(F.left % 60).padStart(2, '0'); if (s) s.textContent = (F.brk ? 'Break' : 'Focus session') + ' · ' + (D.S.focus[D.td()] || 0) + ' done today'; if (g) g.textContent = F.on ? 'Pause' : 'Start'; };
let medPlaying = null, jDay = null, jq = '', dictOn = false, dictBound = false;
const TAGS = ['Calm', 'Grateful', 'Productive', 'Social', 'Tired', 'Stressed', 'Anxious', 'Sick', 'Active', 'Creative'];
const speakLines = async (lines, i) => {
  const t = D.caps.tts;
  if (t) { try { medPlaying = i; D.rerender(); await t.speak(lines.map(text => ({ text, voice: 'airy', rate: 0.88, language: 'en' }))); } catch (e) {} medPlaying = null; D.rerender(); return; }
  if (window.speechSynthesis) { speechSynthesis.cancel(); medPlaying = i; lines.forEach((l, j) => { const u = new SpeechSynthesisUtterance(l); u.rate = 0.85; if (j === lines.length - 1) u.onend = () => { medPlaying = null; D.rerender(); }; speechSynthesis.speak(u); }); D.rerender(); }
};
const stopSpeak = () => { try { D.caps.tts && D.caps.tts.stop(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} medPlaying = null; D.rerender(); };
D.V.mind = {
  html() {
    const S = D.S, k = D.td(); jDay = jDay || k; const J = S.journal[jDay] || {}; const M = S.moods.find(m => m.d === jDay) || {};
    const prompt = D.C.PROMPTS[Math.floor(D.parse(jDay) / 864e5) % D.C.PROMPTS.length];
    const L14 = D.lastN(14); const L7 = D.lastN(7);
    const ents = Object.keys(S.journal).sort().reverse().filter(d => !jq || (S.journal[d].text + ' ' + (S.journal[d].g || '') + ' ' + (S.journal[d].tags || []).join(' ')).toLowerCase().includes(jq.toLowerCase())).slice(0, 20);
    const wk = D.weekStart(k); const R = S.review[wk] || {};
    const canSpeak = !!(D.caps.tts || window.speechSynthesis);
    return `<section class="band"><div class="wrap">
<h1>Mind, focus and rest</h1><p class="lead">Breathe, meditate, focus, reflect and keep screens in their place. Small daily practices add up to a calmer mind.</p>
${D.jumps([['mbr', 'Breathing'], ['mmd', 'Meditations'], ['mfo', 'Focus timer'], ['mj', 'Journal'], ['mmt', 'Meditation timer'], ['mss', 'Sleep stories'], ['mtr', 'Thought record'], ['msc', 'Screen time'], ['mrv', 'Weekly review'], ['mla', 'A full life']])}
<div class="g2" style="margin-top:20px"><div class="card" id="mbr"><h2>Guided breathing</h2><select id="bType" data-c="bType" aria-label="Technique">${[['box', 'Box breathing 4-4-4-4 (focus)'], ['478', '4-7-8 relaxing breath (sleep)'], ['coh', 'Coherent breathing 5.5-5.5 (balance)'], ['sigh', 'Physiological sigh (quick calm)']].map(o => `<option value="${o[0]}" ${bType === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
<div class="breath" id="breath">${bTimer ? '…' : 'Ready'}</div><p class="small" style="text-align:center" id="bCnt">${bCount ? bCount + ' breaths' : ''}</p><div class="row" style="justify-content:center"><button class="btn" data-a="bStart">Start</button><button class="btn alt" data-a="bStop">Stop</button></div></div>
<div class="card" id="mfo"><h2>Focus timer</h2><div class="row"><div style="flex:1"><label for="fW">Focus (min)</label><input id="fW" type="number" value="${F.w}" min="1" data-c="fset"></div><div style="flex:1"><label for="fB">Break (min)</label><input id="fB" type="number" value="${F.b}" min="1" data-c="fset"></div></div>
<div class="timer" id="fT"></div><p class="small" style="text-align:center" id="fS"></p><div class="row" style="justify-content:center"><button class="btn" id="fGo" data-a="fGo">Start</button><button class="btn alt" data-a="fReset">Reset</button></div><p class="small">Phone in another room, one task, notifications off. Each session earns 5 XP.</p></div></div>
<div id="mmd" style="margin-top:28px"><h2>Guided meditations</h2><p>${canSpeak ? 'Press play to hear each one read aloud, or read along.' : 'Read along at your own pace.'}</p>
<div class="grid">${D.C.MEDS.map((m, i) => `<div class="card"><h3>${esc(m[0])}</h3><p class="small">About ${m[1]} minutes</p>${canSpeak ? (medPlaying === i ? `<button class="btn sm" data-a="medStop">Stop</button>` : `<button class="btn sm" data-a="medPlay" data-i="${i}">Play</button>`) : ''}<details ${D.openItem === m[0] ? 'open' : ''}><summary>Read the script</summary><div class="body">${m[2].map(l => `<p>${esc(l)}</p>`).join('')}</div></details></div>`).join('')}</div></div>
<div class="g2" style="margin-top:28px" id="mj"><div class="card"><div class="row sb"><h2 style="margin:0">Daily check-in and journal</h2><div class="row"><button class="btn sm alt" data-a="jd" data-n="-1" aria-label="Previous day">‹</button><b>${jDay === k ? 'Today' : D.day(jDay)}</b><button class="btn sm alt" data-a="jd" data-n="1" aria-label="Next day">›</button></div></div>
<form data-s="jSave"><div class="g2" style="gap:10px"><div><label for="jM">Mood</label><select id="jM">${['Rough', 'Low', 'Okay', 'Good', 'Great'].map((m, i) => `<option value="${i + 1}" ${(M.m || 3) === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></div><div><label for="jE">Energy</label><select id="jE">${['Drained', 'Tired', 'Steady', 'Good', 'High'].map((m, i) => `<option value="${i + 1}" ${(M.e || 3) === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></div></div>
<label>Today felt…</label><div class="chips">${TAGS.map(t => `<label class="chip"><input type="checkbox" name="jt" value="${t}" ${(J.tags || []).includes(t) ? 'checked' : ''}> ${t}</label>`).join('')}</div>
<label for="jG">Three things I'm grateful for</label><input id="jG" value="${esc(J.g || M.g || '')}" placeholder="Morning coffee, a call with Mum, sunshine at lunch">
<label for="jT">Prompt: ${esc(prompt)}</label><textarea id="jT" placeholder="Write freely…">${esc(J.text || '')}</textarea>
<div class="row" style="margin-top:10px"><button class="btn">Save entry</button>${D.caps.dictation ? `<button type="button" class="btn alt" id="dictBtn" data-a="dict">${dictOn ? 'Stop dictation' : 'Speak instead'}</button>` : ''}</div></form></div>
<div class="card"><h2>Mood, last 14 days</h2>${D.cols(L14.map(d => { const m = S.moods.find(x => x.d === d); return [D.wd(d).slice(0, 2), m ? m.m : 0, m ? ['', 'Rough', 'Low', 'Okay', 'Good', 'Great'][m.m] : '', 'var(--c-rest)']; }), 5, { h: 130 })}
<h3 style="margin-top:16px">Past entries</h3><input id="jq" data-i="jq" value="${esc(jq)}" placeholder="Search your journal" aria-label="Search journal">
<div id="jList">${ents.map(d => `<div class="jent"><button class="hname" data-a="jOpen" data-d="${d}">${D.day(d)}</button><p class="small">${esc((S.journal[d].tags || []).join(', '))}${S.journal[d].g ? ' · Grateful for: ' + esc(S.journal[d].g) : ''}</p><p>${esc((S.journal[d].text || '').slice(0, 220))}${(S.journal[d].text || '').length > 220 ? '…' : ''}</p></div>`).join('') || '<p class="small">No entries yet.</p>'}</div></div></div>
<div class="g2" style="margin-top:24px"><div class="card" id="msc"><h2>Screen time</h2><div class="row"><div style="flex:1"><label for="scT">Today's recreational screen time (minutes)</label><input id="scT" type="number" min="0" data-c="scr" value="${S.screen[k] ?? ''}"></div><div style="width:120px"><label for="scG">Daily limit</label><input id="scG" type="number" min="10" data-c="scrG" value="${S.screenGoal}"></div></div>
${D.cols(L7.map(d => [D.wd(d).slice(0, 2), S.screen[d] || 0, S.screen[d] != null ? D.dur(S.screen[d]) : '', (S.screen[d] || 0) > S.screenGoal ? 'var(--c-rest)' : 'var(--c-focus)']), Math.max(S.screenGoal * 1.5, ...L7.map(d => S.screen[d] || 0)), { goal: S.screenGoal, h: 130 })}
<p class="small">Copy the figure from your phone's screen-time report. Try: notifications off, grayscale in the evening, phone charging outside the bedroom.</p></div>
<div class="card" id="mrv"><h2>Weekly review</h2><p class="small">Week of ${D.day(wk)}. Fifteen minutes every Sunday keeps a routine alive.</p>
${['What went well this week?', 'Which habit did I skip most, and why?', 'What one change would make next week easier?', 'When did I feel most energized? Most drained?', 'What am I looking forward to?'].map((q, i) => `<label for="rv${i}">${q}</label><textarea id="rv${i}" data-c="rv" data-q="${i}" style="min-height:64px">${esc(R[i] || '')}</textarea>`).join('')}
<button class="btn sm alt" data-a="aiReview" style="margin-top:10px">Get AI feedback on my week</button></div></div>
${D.mindExtra()}
<div id="mla" style="margin-top:28px"><h2>Other activities that make a full life</h2><div class="grid">${D.C.LIFE.map(a => `<div class="card"><h3 style="font-size:17px">${a[0]}</h3><p style="margin:0" class="small">${a[1]}</p></div>`).join('')}</div></div>
<div class="card warn" style="margin-top:24px"><h3>If you're struggling</h3><p style="margin:0">In the US, call or text <b>988</b> (Suicide &amp; Crisis Lifeline) any time. Elsewhere, findahelpline.com lists free services by country. Persistent low mood, worry or loss of interest lasting two weeks or more is worth discussing with a doctor or therapist.</p></div>
</div></section>`;
  },
  after() { fDraw(); D.mindAfter && D.mindAfter(); },
  caps() { if (D.cur === 'mind') D.rerender(); },
  acts: {
    bStart: () => { clearTimeout(bTimer); bCount = 0; const st = BR[bType]; let i = 0; const step = () => { const el = $('#breath'); if (!el) { bTimer = null; return; } const [t, sec, sc] = st[i % st.length]; el.textContent = t; el.style.transitionDuration = sec + 's'; el.style.transform = `scale(${sc})`; if (i % st.length === 0 && i) { bCount++; const c = $('#bCnt'); if (c) c.textContent = bCount + ' breaths'; } i++; bTimer = setTimeout(step, sec * 1000); }; step(); },
    bStop: () => { clearTimeout(bTimer); bTimer = null; const el = $('#breath'); if (el) { el.textContent = 'Ready'; el.style.transform = 'scale(.6)'; } },
    fGo: () => { D.audio(); F.on = !F.on; clearInterval(F.t); if (F.on) F.t = setInterval(() => { F.left--; if (F.left <= 0) { if (!F.brk) { const k = D.td(); D.S.focus[k] = (D.S.focus[k] || 0) + 1; D.save(); D.toast('Focus session done. Take a break', true); } else D.toast('Break over'); D.beep(); F.brk = !F.brk; F.left = (F.brk ? F.b : F.w) * 60; } fDraw(); }, 1000); fDraw(); },
    fReset: () => { clearInterval(F.t); F.on = false; F.brk = false; F.left = F.w * 60; fDraw(); },
    medPlay: el => { D.audio(); speakLines(D.C.MEDS[+el.dataset.i][2], +el.dataset.i); },
    medStop: () => stopSpeak(),
    jd: el => { jDay = D.addDays(jDay, +el.dataset.n); if (jDay > D.td()) jDay = D.td(); D.rerender(); },
    jOpen: el => { jDay = el.dataset.d; D.rerender(); $('#mj').scrollIntoView({ behavior: 'smooth' }); },
    dict: () => {
      const d = D.caps.dictation; if (!d) return;
      if (dictOn) { d.stop().catch(() => {}); return; }
      if (!dictBound) { dictBound = true; d.onFinal(({ text }) => { const ta = $('#jT'); if (ta) { ta.value = (ta.value ? ta.value.replace(/\s*$/, ' ') : '') + text; } }); d.onState(({ state }) => { dictOn = state === 'listening'; const b = $('#dictBtn'); if (b) b.textContent = dictOn ? 'Stop dictation' : 'Speak instead'; }); }
      d.start().catch(e => { if (e && e.code === 'not_granted') D.toast('Microphone not allowed; you can keep typing'); });
    },
    aiReview: () => D.askCoach('Here is my weekly review. Please reflect it back briefly and suggest one or two focused changes for next week:\n' + [0, 1, 2, 3, 4].map(i => '- ' + ($('#rv' + i).value || '(blank)')).join('\n'))
  },
  chg: {
    bType: el => { bType = el.value; },
    fset: () => { F.w = Math.max(1, +$('#fW').value || 25); F.b = Math.max(1, +$('#fB').value || 5); if (!F.on) { F.left = (F.brk ? F.b : F.w) * 60; fDraw(); } },
    scr: el => { if (el.value === '') delete D.S.screen[D.td()]; else D.S.screen[D.td()] = Math.max(0, +el.value); D.save(); D.rerender(); },
    scrG: el => { D.S.screenGoal = Math.max(10, +el.value || 120); D.save(); D.rerender(); },
    rv: el => { const wk = D.weekStart(D.td()); D.S.review[wk] = D.S.review[wk] || {}; D.S.review[wk][el.dataset.q] = el.value; D.save(); }
  },
  inp: { jq: el => { jq = el.value; const y = window.scrollY; D.rerender(); window.scrollTo(0, y); } },
  sub: {
    jSave: f => {
      const S = D.S, d = jDay; const tags = $$('input[name=jt]:checked', f).map(i => i.value); const text = $('#jT').value.trim(), g = $('#jG').value.trim();
      if (text || g || tags.length) S.journal[d] = { text, g, tags, prompt: D.C.PROMPTS[Math.floor(D.parse(d) / 864e5) % D.C.PROMPTS.length] }; else delete S.journal[d];
      S.moods = S.moods.filter(m => m.d !== d); S.moods.push({ d, m: +$('#jM').value, e: +$('#jE').value, g }); S.moods.sort((a, b) => a.d.localeCompare(b.d));
      D.save(); D.toast('Entry saved · +5 XP'); D.rerender();
    }
  }
};
}
