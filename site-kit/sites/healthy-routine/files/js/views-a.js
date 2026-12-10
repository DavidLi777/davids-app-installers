/* Views: Today, Plan, Sleep */
{
const $ = D.$, $$ = D.$$, esc = D.esc;
D.G.jump = el => { const t = document.getElementById(el.dataset.t); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
D.jumps = list => `<div class="jumps scroll">${list.map(l => `<button class="chip" data-g="jump" data-t="${l[0]}">${l[1]}</button>`).join('')}</div>`;
D.greet = () => { const h = new Date().getHours(); return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
D.habitRow = (h, k) => {
  const done = D.H.done(h, k), cnt = h.days[k] || 0;
  const label = h.type === 'quit' ? (h.days[k] ? 'Slipped today' : 'Clean today') : (h.target > 1 ? `${cnt}/${h.target} ${esc(h.unit)}` : (done ? 'Done' : 'Tap when done'));
  return `<button class="hq ${done ? 'on' : ''} ${h.type === 'quit' ? 'quit' : ''}" data-a="tapH" data-id="${h.id}" data-d="${k}" aria-pressed="${done}"><i class="dot" style="background:${D.COL[h.cat]}"></i><span class="hn">${esc(h.name)}</span><span class="hs">${label}</span></button>`;
};
const tapH = el => { const h = D.S.habits.find(x => x.id === el.dataset.id); if (h) { D.H.tap(h, el.dataset.d); D.rerender(); } };

/* ================= TODAY ================= */
D.V.today = {
  html() {
    const S = D.S, k = D.td(), blocks = D.plan(), lv = D.level();
    const tip = D.C.TIPS[Math.floor(D.parse(k) / 864e5) % D.C.TIPS.length];
    const hs = D.H.todayList(); const dn = hs.filter(h => h.type !== 'quit' && D.H.done(h, k)).length, tot = hs.filter(h => h.type !== 'quit').length;
    const best = S.habits.reduce((a, h) => Math.max(a, h.type === 'quit' ? 0 : D.H.streak(h)), 0);
    const sd = D.sleepDebt();
    const nexts = D.nextBlocks(blocks, 4);
    const en = D.energy(); const nm = D.nowMin(); let rel = ((nm - en.wake) + 1440) % 1440; const ep = rel <= en.awake ? en.pts[Math.min(en.pts.length - 1, Math.round(rel / 10))] : null;
    const phase = ep ? (en.marks.find(m => { const a = (m[1] - en.wake + 1440) % 1440, b = (m[2] - en.wake + 1440) % 1440; return rel >= a && rel <= b; }) || ['Steady'])[0] : 'Sleep time';
    const last = S.sleep.find(x => x.d === k);
    const ws = D.weekStart(k); const wk = S.acts.filter(a => a.d >= ws && a.d <= k);
    const mins = wk.reduce((a, x) => a + (x.int === 's' ? 0 : x.min * (x.int === 'v' ? 2 : 1)), 0), str = new Set(wk.filter(x => x.int === 's').map(x => x.d)).size;
    const tasks = (S.tasks[k] || []).slice().sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
    const mood = (S.moods.find(m => m.d === k) || {}).m;
    const water = S.water[k] || 0;
    return `
<section class="band hero"><div class="wrap herogrid">
<div>
<p class="kicker">${esc(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))}</p>
<h1>${D.greet()}${S.set.name ? ', ' + esc(S.set.name) : ''}</h1>
<p class="lead">${esc(tip)}</p>
<div class="pills"><span>Level ${lv.lv}</span><span>${D.coins()} coins</span><span>${tot ? dn + '/' + tot + ' habits today' : 'No habits yet'}</span><span>Best streak ${best} days</span><span>Sleep debt ${D.dur(sd.debt)}</span>${D.ready() ? `<span>Readiness ${D.ready().score}</span>` : ''}</div>
<div class="row" style="margin-top:18px"><a class="btn sun" href="#plan">Adjust my routine</a><button class="btn ghost" data-g="now">Now mode</button><button class="btn ghost" data-g="pal">Quick log</button><a class="btn ghost" href="#coach">AI coach</a></div>
</div>
<div class="ringbox"><div id="ringHere" data-light="1">${D.ring(blocks, true)}</div><div class="legend light">${D.legend(true)}</div></div>
</div></section>
<section class="band"><div class="wrap">
<div class="dash">
${D.adaptBanner ? D.adaptBanner() : ''}${D.startCard ? D.startCard() : ''}${D.readyCard()}${D.briefCard()}
<div class="card span2"><div class="row sb"><h3>Today's habits</h3><a href="#habits" class="small">Manage</a></div>
${hs.length ? ['morning', 'afternoon', 'evening', 'any'].map(t => { const L = hs.filter(h => (h.tod || 'any') === t); return L.length ? `<p class="grp">${{ morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', any: 'Any time' }[t]}</p>` + L.map(h => D.habitRow(h, k)).join('') : ''; }).join('') : '<p class="small">No habits yet. <a href="#habits">Add your first habit</a>.</p>'}
${tot ? D.bar(dn / tot * 100) : ''}</div>
<div class="card"><h3>Up next</h3><ul class="mini">${nexts.map(o => `<li><b>${D.fmt(o.x.s)}</b><span><i class="dot" style="background:${D.COL[o.x.cat]}"></i> ${esc(o.x.t)}</span><em>in ${D.dur(o.dt)}</em></li>`).join('')}</ul></div>
<div class="card"><h3>Energy now</h3><div class="big">${ep ? Math.round(ep[1] * 100) : '–'}<small>${ep ? '/100' : ''}</small></div><p class="small">${esc(phase)}. ${ep ? (ep[1] > 0.7 ? 'Great time for your hardest task.' : ep[1] > 0.45 ? 'Good for routine work and meetings.' : 'Go easy: a walk, light or a short break helps.') : 'Protect your sleep window.'} <a href="#sleep">Forecast</a></p><p class="lab">How's your energy right now?</p><div class="moodrow">${['Drained', 'Tired', 'Steady', 'Good', 'High'].map((m, i) => `<button class="mb" data-a="eNow" data-v="${i + 1}">${m}</button>`).join('')}</div></div>${D.questCard()}
<div class="card"><h3>Quick log</h3>
<p class="lab">Water · ${water}/${S.waterGoal} glasses</p><div class="row"><button class="btn sm" data-a="water" data-n="1">+ Glass</button><button class="btn sm alt" data-a="water" data-n="-1">−</button></div>
<p class="lab">Mood</p><div class="moodrow">${['Rough', 'Low', 'Okay', 'Good', 'Great'].map((m, i) => `<button class="mb ${mood === i + 1 ? 'on' : ''}" data-a="mood" data-v="${i + 1}" aria-pressed="${mood === i + 1}">${m}</button>`).join('')}</div>
<p class="lab">Steps</p><input type="number" min="0" id="tSteps" data-c="steps" value="${S.steps[k] || ''}" placeholder="e.g. 6500" inputmode="numeric"></div>
<div class="card"><h3>Last night</h3>${last ? `<div class="big">${D.dur(D.sleepMins(last))}</div><p class="small">${D.fmt(D.toMin(last.bed))} to ${D.fmt(D.toMin(last.wake))} · quality ${last.q}/5</p>` : `<p class="small">How did you sleep?</p><form data-s="qSleep" class="g2" style="gap:8px"><div><label for="qsB">Bed</label><input type="time" id="qsB" value="${D.hhmm(D.bedMin())}"></div><div><label for="qsW">Woke</label><input type="time" id="qsW" value="${esc((S.plan || D.defPlan()).wake)}"></div><button class="btn sm" style="grid-column:1/-1">Log sleep</button></form>`}<p class="small">Sleep debt: ${D.dur(sd.debt)}${sd.n < 3 ? ' (log a few nights for accuracy)' : ''}</p></div>
<div class="card"><h3>This week</h3><p class="lab">Activity ${mins}/150 min</p>${D.bar(mins / 150 * 100)}<p class="lab">Strength ${str}/2 days</p>${D.bar(str / 2 * 100, 'var(--c-focus)')}<p class="lab">Focus sessions today: ${S.focus[k] || 0}</p><a href="#move" class="small">Log activity</a></div>
<div class="card span2"><div class="row sb"><h3>Today's tasks</h3><a href="#plan" class="small">Day planner</a></div>
${tasks.length ? tasks.map(t => `<label class="task ${t.done ? 'done' : ''}"><input type="checkbox" data-c="tTask" data-id="${t.id}" ${t.done ? 'checked' : ''}><span>${t.time ? `<b>${D.fmt(D.toMin(t.time))}</b> ` : ''}${esc(t.t)}</span><em class="q${t.q}">${['', 'Do first', 'Schedule', 'Quick', 'Later'][t.q]}</em></label>`).join('') : '<p class="small">Nothing planned yet.</p>'}
<form data-s="qTask" class="row" style="margin-top:10px"><input id="qtT" placeholder="Add a task for today" style="flex:1" required><input type="time" id="qtTime" style="width:130px" aria-label="Time"><button class="btn sm">Add</button></form></div>
${D.todayExtra ? D.todayExtra() : ''}<div class="card"><h3>Your companion</h3>${D.petSVG ? D.petSVG(150) : ''}<p class="small" style="text-align:center">${esc(S.pet.name)} ${D.petMood ? D.petMood() : ''}</p></div>
</div></div></section>`;
  },
  acts: {
    tapH,
    water: el => { const k = D.td(); D.S.water[k] = Math.max(0, (D.S.water[k] || 0) + +el.dataset.n); D.save(); D.rerender(); },
    mood: el => { const k = D.td(); const m = D.S.moods.find(x => x.d === k); if (m) m.m = +el.dataset.v; else D.S.moods.push({ d: k, m: +el.dataset.v, e: 3, g: '' }); D.save(); D.rerender(); }
  },
  chg: {
    steps: el => { D.S.steps[D.td()] = Math.max(0, +el.value || 0); D.save(); },
    tTask: el => { const t = (D.S.tasks[D.td()] || []).find(x => x.id === el.dataset.id); if (t) { t.done = el.checked; D.save(); D.rerender(); } }
  },
  sub: {
    qSleep: () => { const k = D.td(); D.S.sleep = D.S.sleep.filter(x => x.d !== k); D.S.sleep.push({ d: k, bed: $('#qsB').value, wake: $('#qsW').value, lat: 15, awake: 0, q: 3, note: '' }); D.save(); D.toast('Sleep logged'); D.rerender(); },
    qTask: () => { const k = D.td(); (D.S.tasks[k] = D.S.tasks[k] || []).push({ id: D.uid(), t: $('#qtT').value.trim(), time: $('#qtTime').value, dur: 30, q: 2, done: false }); D.save(); D.rerender(); }
  }
};

/* ================= PLAN ================= */
const PRESETS = [{ wake: '04:45', ws: '06:00', we: '14:30', life: 'work' }, null, { wake: '07:30', ws: '09:00', we: '16:00', life: 'student' }, { wake: '06:00', ws: '09:00', we: '17:00', life: 'parent' }, { wake: '07:00', ws: '08:30', we: '17:00', life: 'remote' }, { wake: '06:30', ws: '09:30', we: '15:00', life: 'retired' }, { wake: '06:30', ws: '09:00', we: '17:00', life: 'work', ex: 'am' }, { wake: '05:45', ws: '08:00', we: '18:00', life: 'work', ex: 'am', sleepH: 7.5 }];
const Q = ['', 'Do first (urgent and important)', 'Schedule (important, not urgent)', 'Quick or delegate (urgent, less important)', 'Later or drop (neither)'];
let planDay = null, kidAge = 'school', jl = { z: 6, dir: 'east', date: '' };
const readPlan = () => { const q = [$('#q1').value, $('#q2').value, $('#q3').value]; return { wake: $('#pWake').value || '06:45', sleepH: +$('#pSleep').value, ws: $('#pWs').value || '09:00', we: $('#pWe').value || '17:30', ex: $('#pEx').value, life: $('#pLife').value, q, chrono: D.chrono(q) }; };
const sel = (id, opts, v) => `<select id="${id}" data-c="plan">${opts.map(o => `<option value="${o[0]}" ${String(o[0]) === String(v) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>`;
D.V.plan = {
  html() {
    const S = D.S, p = Object.assign(D.defPlan(), S.plan || {}), b = D.buildPlan(p);
    planDay = planDay || D.td();
    const tasks = (S.tasks[planDay] || []);
    const tl = b.filter(x => x.t !== 'Sleep').map(x => ({ s: x.s, t: x.t, cat: x.cat, r: 1 })).concat(tasks.filter(t => t.time).map(t => ({ s: D.toMin(t.time), t: t.t, task: t }))).sort((a, c) => ((a.s - D.toMin(p.wake) + 1440) % 1440) - ((c.s - D.toMin(p.wake) + 1440) % 1440));
    const kid = D.C.KIDS[kidAge]; S.kids = S.kids || {}; const kd = S.kids[D.td() + kidAge] || {};
    return `<section class="band"><div class="wrap">
<h1>Plan your days</h1><p class="lead">Build a routine that fits your body clock, plan each day in time blocks, set goals that matter, and adapt for travel, shifts and family life.</p>
${D.jumps([['pb', 'Routine builder'], ['dp', 'Day planner'], ['gl', 'Goals'], ['kits', 'Starter kits'], ['tp', 'Templates'], ['fm', 'Family routines'], ['jl', 'Jet lag']])}
<div class="g2" id="pb" style="margin-top:20px">
<div class="card"><h2>Routine builder</h2>
<h3>Your chronotype</h3>
<label for="q1">On a free day with no alarm, when would you naturally wake?</label>${sel('q1', [[0, 'Before 6:30 am'], [1, '6:30 to 8:00 am'], [2, 'After 8:00 am']], p.q[0])}
<label for="q2">When do you feel sharpest?</label>${sel('q2', [[0, 'Early morning'], [1, 'Late morning or early afternoon'], [2, 'Evening']], p.q[1])}
<label for="q3">When do you get sleepy if nothing keeps you up?</label>${sel('q3', [[0, 'Before 10 pm'], [1, '10 pm to midnight'], [2, 'After midnight']], p.q[2])}
<p class="note">${['You lean early (a "lark"). Protect mornings for hard work and keep evenings calm.', 'You are an intermediate type, like most people. Late morning is usually your peak.', 'You lean late (a "night owl"). Get bright light right after waking and move hard work later.'][p.chrono]}</p>
<h3>Your day</h3><div class="g2" style="gap:10px">
<div><label for="pWake">Wake time</label><input type="time" id="pWake" data-c="plan" value="${p.wake}"></div>
<div><label for="pSleep">Sleep target (hours)</label>${sel('pSleep', [[7, '7'], [7.5, '7.5'], [8, '8'], [8.5, '8.5'], [9, '9']], p.sleepH)}</div>
<div><label for="pWs">Work or school starts</label><input type="time" id="pWs" data-c="plan" value="${p.ws}"></div>
<div><label for="pWe">Work or school ends</label><input type="time" id="pWe" data-c="plan" value="${p.we}"></div>
<div><label for="pEx">Best time to exercise</label>${sel('pEx', [['am', 'Morning'], ['mid', 'Midday'], ['pm', 'After work']], p.ex)}</div>
<div><label for="pLife">Life stage</label>${sel('pLife', [['work', 'Working adult'], ['student', 'Student'], ['parent', 'Parent of young kids'], ['remote', 'Remote or flexible'], ['retired', 'Retired']], p.life)}</div></div>
<div class="row" style="margin-top:16px"><button class="btn" data-a="ics">Add to my calendar (with alarms)</button><button class="btn alt" data-a="copyPlan">Copy schedule</button><button class="btn alt" data-a="aiPlan">Personalize with AI</button></div>
<p class="small">The calendar file adds each block as a daily repeating event with a reminder, so alerts work even when Healthy Routine is closed.</p></div>
<div class="card"><div id="ringHere" data-light="0" style="color:var(--ink)">${D.ring(b, false)}</div><div class="legend">${D.legend()}</div>
<ul class="sched">${b.map(x => `<li><span class="t">${D.fmt(x.s)}</span><div class="what"><b><i class="dot" style="background:${D.COL[x.cat]}"></i>${esc(x.t)}</b><span>${esc(x.why)}</span></div></li>`).join('')}</ul></div></div>

<div class="card" id="dp" style="margin-top:28px"><div class="row sb"><h2 style="margin:0">Day planner</h2><div class="row"><button class="btn sm alt" data-a="day" data-n="-1" aria-label="Previous day">‹</button><b>${planDay === D.td() ? 'Today' : D.day(planDay)}</b><button class="btn sm alt" data-a="day" data-n="1" aria-label="Next day">›</button></div></div>
<form data-s="addTask" class="taskform"><input id="tkT" placeholder="Task or appointment" required><input type="time" id="tkTime" aria-label="Start time"><select id="tkDur" aria-label="Duration">${[15, 30, 45, 60, 90, 120].map(m => `<option value="${m}" ${m === 30 ? 'selected' : ''}>${m} min</option>`).join('')}</select><select id="tkQ" aria-label="Priority">${Q.slice(1).map((q, i) => `<option value="${i + 1}" ${i === 1 ? 'selected' : ''}>${q}</option>`).join('')}</select><button class="btn">Add</button></form>
<div class="row" style="margin:8px 0"><button class="btn sm alt" data-a="carry">Bring over unfinished tasks from the day before</button></div>
<div class="g2"><div><h3>Timeline</h3><ul class="sched tight">${tl.map(x => `<li class="${x.task && x.task.done ? 'done' : ''}"><span class="t">${D.fmt(x.s)}</span><div class="what"><b>${x.r ? `<i class="dot" style="background:${D.COL[x.cat]}"></i>` : '<i class="dot" style="background:var(--ink)"></i>'}${esc(x.t)}</b>${x.task ? `<span>${x.task.dur} min · ${Q[x.task.q].split(' (')[0]}</span>` : '<span>Routine</span>'}</div></li>`).join('')}</ul></div>
<div><h3>Priority matrix</h3><div class="matrix">${[1, 2, 3, 4].map(q => `<div class="mq q${q}"><b>${Q[q].split(' (')[0]}</b><small>${Q[q].split('(')[1].replace(')', '')}</small>${tasks.filter(t => +t.q === q).map(t => `<div class="mt ${t.done ? 'done' : ''}"><label><input type="checkbox" data-c="tDone" data-id="${t.id}" ${t.done ? 'checked' : ''}> ${esc(t.t)}</label><button class="x" data-a="tDel" data-id="${t.id}" aria-label="Delete ${esc(t.t)}">×</button></div>`).join('') || '<p class="small">Empty</p>'}</div>`).join('')}</div></div></div></div>

<div class="card" id="gl" style="margin-top:28px"><h2>Goals</h2><p class="small">Set SMART goals: specific, measurable, achievable, relevant and time-bound. Break each into milestones and link the habits that drive it.</p>
<div class="g2"><form data-s="addGoal"><label for="gT">Goal</label><input id="gT" required placeholder="Run a 5K without stopping">
<label for="gW">Why it matters to me</label><input id="gW" placeholder="To feel strong and have energy for my kids">
<div class="g2" style="gap:10px"><div><label for="gM">How I'll measure it</label><input id="gM" placeholder="Finish a 5K run"></div><div><label for="gD">Deadline</label><input type="date" id="gD"></div></div>
<label for="gMs">Milestones (one per line)</label><textarea id="gMs" placeholder="Run 1 km non-stop&#10;Run 2.5 km&#10;Run 4 km&#10;Run 5 km"></textarea>${D.goalAI ? D.goalAI() : ''}
<label>Habits that support it</label><div class="chips">${S.habits.filter(h => !h.archived).map(h => `<label class="chip"><input type="checkbox" name="gh" value="${h.id}"> ${esc(h.name)}</label>`).join('') || '<span class="small">Add habits first to link them.</span>'}</div>
<button class="btn" style="margin-top:12px">Add goal</button></form>
<div>${S.goals.length ? S.goals.map(g => { const d = g.ms.filter(m => m.done).length, pct = g.ms.length ? d / g.ms.length * 100 : 0; const left = g.by ? Math.ceil((D.parse(g.by) - D.parse(D.td())) / 864e5) : null; return `<div class="goal"><div class="row sb"><h3 style="margin:0">${esc(g.t)}</h3><button class="x" data-a="gDel" data-id="${g.id}">Delete</button></div>${g.why ? `<p class="small">${esc(g.why)}</p>` : ''}<p class="small">${g.m ? 'Measure: ' + esc(g.m) + ' · ' : ''}${left != null ? (left >= 0 ? left + ' days left' : 'Deadline passed') : 'No deadline'}</p>${D.bar(pct)}${g.ms.map((m, i) => `<label class="task ${m.done ? 'done' : ''}"><input type="checkbox" data-c="gMs" data-id="${g.id}" data-i="${i}" ${m.done ? 'checked' : ''}><span>${esc(m.t)}</span></label>`).join('')}${g.habits.length ? `<p class="small">Supported by: ${g.habits.map(id => { const h = S.habits.find(x => x.id === id); return h ? esc(h.name) + ' (' + D.H.rate(h) + '%)' : ''; }).filter(Boolean).join(', ')}</p>` : ''}</div>`; }).join('') : '<p class="small">No goals yet.</p>'}</div></div></div>

${D.kitsHtml()}
<div id="tp" style="margin-top:28px"><h2>Routine templates</h2><p>Starting points for common lives. Apply one to the routine builder, then fine-tune.</p>
<div class="grid">${D.C.TEMPLATES.map((t, i) => `<div class="card"><h3>${t[0]}</h3><p class="small" style="font-weight:600">${t[1]}</p><p style="margin:0 0 10px">${t[2]}</p>${PRESETS[i] ? `<button class="btn sm alt" data-a="tpl" data-i="${i}">Apply to my routine</button>` : '<p class="small">Use the guidance above; the day ring assumes daytime waking.</p>'}</div>`).join('')}</div></div>

<div class="card" id="fm" style="margin-top:28px"><h2>Family and kids' routines</h2><p class="small">Picture-style checklists help children follow routines on their own. Tick steps together, then print or save the chart.</p>
<div class="chips">${Object.keys(D.C.KIDS).map(a => `<button class="chip ${a === kidAge ? 'sel' : ''}" data-a="kid" data-k="${a}">${D.C.KIDS[a].name}</button>`).join('')}</div>
<p style="margin-top:12px"><b>Sleep need:</b> ${kid.sleep}</p>
<div class="grid">${[['am', 'Morning'], ['pm', 'Evening'], ['chores', 'Chores they can own']].map(([key, ttl]) => `<div class="kidcol"><h3>${ttl}</h3>${kid[key].map((s, i) => `<label class="task ${kd[key + i] ? 'done' : ''}"><input type="checkbox" data-c="kidT" data-k="${key + i}" ${kd[key + i] ? 'checked' : ''}><span>${esc(s)}</span></label>`).join('')}</div>`).join('')}</div>
<button class="btn alt" data-a="kidPrint" style="margin-top:10px">Save printable chart</button></div>

<div class="card" id="jl" style="margin-top:28px"><h2>Jet lag planner</h2><p class="small">Your body clock shifts about an hour a day. Timed light, sleep and meals speed it up. Times are in your current time zone before travel, then in local time after you arrive.</p>
<div class="row"><div><label for="jlZ">Time zones crossed</label><input type="number" id="jlZ" min="1" max="12" value="${jl.z}" data-c="jl"></div><div><label for="jlDir">Direction</label><select id="jlDir" data-c="jl"><option value="east" ${jl.dir === 'east' ? 'selected' : ''}>Flying east</option><option value="west" ${jl.dir === 'west' ? 'selected' : ''}>Flying west</option></select></div><div><label for="jlDate">Travel date</label><input type="date" id="jlDate" data-c="jl" value="${jl.date || D.addDays(D.td(), 7)}"></div></div>
${D.jetlag(p)}</div>
</div></section>`;
  },
  acts: {
    ics: () => { const b = D.plan().filter(x => x.t !== 'Sleep'); D.download('my-healthiest-habits-routine.ics', D.ics(b.map(x => ({ s: x.s, d: x.d, t: x.t, why: x.why })))); },
    copyPlan: () => D.copy('My Healthy Routine routine\n' + D.plan().map(x => D.fmt(x.s) + '  ' + x.t).join('\n')),
    aiPlan: () => D.askCoach('Please review my current routine and suggest a personalized version for me. Explain the 3 most important changes and why.'),
    day: el => { planDay = D.addDays(planDay, +el.dataset.n); D.rerender(); },
    carry: () => { const prev = D.addDays(planDay, -1); const L = (D.S.tasks[prev] || []).filter(t => !t.done); if (!L.length) { D.toast('Nothing unfinished the day before'); return; } D.S.tasks[prev] = (D.S.tasks[prev] || []).filter(t => t.done); D.S.tasks[planDay] = (D.S.tasks[planDay] || []).concat(L); D.save(); D.toast(L.length + ' task(s) moved'); D.rerender(); },
    tDel: el => { D.S.tasks[planDay] = (D.S.tasks[planDay] || []).filter(t => t.id !== el.dataset.id); D.save(); D.rerender(); },
    gDel: el => { D.S.goals = D.S.goals.filter(g => g.id !== el.dataset.id); D.save(); D.rerender(); },
    tpl: el => { D.S.plan = Object.assign(D.defPlan(), D.S.plan || {}, PRESETS[+el.dataset.i]); D.save(); D.toast('Template applied'); D.rerender(); $('#pb').scrollIntoView({ behavior: 'smooth' }); },
    kid: el => { kidAge = el.dataset.k; D.rerender(); },
    kidPrint: () => { const k = D.C.KIDS[kidAge]; const col = (t, L) => `<div><h2>${t}</h2>${L.map(s => `<p>☐ ${esc(s)}</p>`).join('')}</div>`; D.download('routine-chart-' + kidAge + '.html', `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${k.name} routine</title><style>body{font:20px/1.5 sans-serif;padding:30px}div{display:inline-block;vertical-align:top;width:31%;margin-right:2%}h1{font-size:32px}p{border-bottom:1px solid #ccc;padding:8px 0}</style></head><body><h1>My routine</h1><p>Sleep: ${k.sleep}</p>${col('Morning', k.am)}${col('Evening', k.pm)}${col('My jobs', k.chores)}</body></html>`); }
  },
  chg: {
    plan: () => { D.S.plan = readPlan(); D.save(); D.rerender(); },
    tDone: el => { const t = (D.S.tasks[planDay] || []).find(x => x.id === el.dataset.id); if (t) { t.done = el.checked; D.save(); D.rerender(); } },
    gMs: el => { const g = D.S.goals.find(x => x.id === el.dataset.id); if (g) { g.ms[+el.dataset.i].done = el.checked; D.save(); if (g.ms.every(m => m.done)) D.toast('Goal complete! Amazing work', true); D.rerender(); } },
    kidT: el => { D.S.kids = D.S.kids || {}; const key = D.td() + kidAge; const o = D.S.kids[key] = D.S.kids[key] || {}; if (el.checked) o[el.dataset.k] = 1; else delete o[el.dataset.k]; D.save(); D.rerender(); },
    jl: () => { jl = { z: D.clamp(+$('#jlZ').value || 1, 1, 12), dir: $('#jlDir').value, date: $('#jlDate').value }; D.rerender(); }
  },
  sub: {
    addTask: () => { (D.S.tasks[planDay] = D.S.tasks[planDay] || []).push({ id: D.uid(), t: $('#tkT').value.trim(), time: $('#tkTime').value, dur: +$('#tkDur').value, q: +$('#tkQ').value, done: false }); D.save(); D.rerender(); },
    addGoal: f => { const ms = $('#gMs').value.split('\n').map(s => s.trim()).filter(Boolean).map(t => ({ t, done: false })); D.S.goals.push({ id: D.uid(), t: $('#gT').value.trim(), why: $('#gW').value.trim(), m: $('#gM').value.trim(), by: $('#gD').value, ms, habits: $$('input[name=gh]:checked', f).map(i => i.value) }); D.save(); D.toast('Goal added'); D.rerender(); }
  }
};
D.jetlag = p => {
  const z = jl.z, east = jl.dir === 'east', wake = D.toMin(p.wake), bed = D.bedMin();
  const pre = Math.min(3, z), adapt = east ? z : Math.ceil(z / 1.5);
  const start = jl.date || D.addDays(D.td(), 7); const rows = [];
  for (let i = pre; i >= 1; i--) { const sh = (pre - i + 1) * 60 * (east ? -1 : 1); rows.push([D.day(D.addDays(start, -i)), `Bed ${D.fmt(bed + sh)}, wake ${D.fmt(wake + sh)}`, east ? `Bright light on waking; dim lights after ${D.fmt(bed + sh - 120)}` : `Bright light in the evening until ${D.fmt(bed + sh - 60)}; dim mornings`]); }
  rows.push([D.day(start) + ' (travel)', 'Sleep on the plane only if it\'s night at your destination', 'Set your watch to destination time; hydrate; limit alcohol and caffeine']);
  for (let i = 1; i <= Math.min(adapt, 7); i++) { const rem = Math.max(0, z - pre - (east ? i : i * 1.5)); const off = rem * 60; rows.push([D.day(D.addDays(start, i)), `Local bed ${D.fmt(bed)}, wake ${D.fmt(wake)}`, rem > 0 ? (east ? `Seek light late morning (${D.fmt(wake + off)} onward); avoid bright light before ${D.fmt(wake + off - 60)}` : `Seek light in the afternoon and evening; avoid bright light before ${D.fmt(wake + 60)}`) : 'You should be close to adjusted: keep normal light and meal times']); }
  return `<p class="note">Expect about ${adapt} day(s) to adjust after arrival, fewer if you pre-shift.</p><div class="scroll"><table class="stack"><thead><tr><th>Day</th><th>Sleep</th><th>Light and tips</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>`;
};

/* ================= SLEEP ================= */
let sMode = 'wake', sTime = null;
/* Noise generator for sleep sounds */
const NZ = { on: false, src: null, gain: null, lfo: null, kind: 'pink', vol: 0.5, until: 0, t: null };
function noiseBuf(a, kind) {
  const len = a.sampleRate * 4, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w * 0.25;
    else if (kind === 'pink' || kind === 'rain') { b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.08; b6 = w * 0.115926; }
    else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  }
  return buf;
}
function noiseStop() { try { NZ.src && NZ.src.stop(); NZ.lfo && NZ.lfo.stop(); } catch (e) {} NZ.on = false; NZ.src = NZ.lfo = null; clearInterval(NZ.t); }
function noiseStart() {
  const a = D.audio(); if (!a) { D.toast('Audio isn\'t available here'); return; }
  noiseStop(); const src = a.createBufferSource(); src.buffer = noiseBuf(a, NZ.kind === 'ocean' ? 'brown' : NZ.kind); src.loop = true;
  const g = a.createGain(); g.gain.value = NZ.vol; let node = src;
  if (NZ.kind === 'rain') { const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900; src.connect(hp); node = hp; }
  node.connect(g); g.connect(a.destination);
  if (NZ.kind === 'ocean') { const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 0.09; lg.gain.value = NZ.vol * 0.7; lfo.connect(lg); lg.connect(g.gain); lfo.start(); NZ.lfo = lfo; }
  src.start(); NZ.src = src; NZ.gain = g; NZ.on = true;
  const mins = +($('#nzT') ? $('#nzT').value : 0); NZ.until = mins ? Date.now() + mins * 60000 : 0;
  NZ.t = setInterval(() => { if (NZ.until && Date.now() > NZ.until) { noiseStop(); const b = $('#nzGo'); if (b) b.textContent = 'Play'; } }, 5000);
}
D.V.sleep = {
  html() {
    const S = D.S, p = Object.assign(D.defPlan(), S.plan || {}); sTime = sTime || p.wake;
    const L = D.lastN(14); const ent = L.map(k => S.sleep.find(x => x.d === k));
    const have = S.sleep.filter(x => L.includes(x.d)); const avg = have.length ? have.reduce((a, x) => a + D.sleepMins(x), 0) / have.length : 0;
    const beds = have.map(x => { let m = D.toMin(x.bed); if (m < 720) m += 1440; return m; }); const mean = beds.reduce((a, b) => a + b, 0) / (beds.length || 1);
    const sdv = beds.length > 1 ? Math.sqrt(beds.reduce((a, b) => a + (b - mean) ** 2, 0) / beds.length) : 0;
    const q = have.length ? have.reduce((a, x) => a + (+x.q), 0) / have.length : 0; const sd = D.sleepDebt();
    const hy = D.C.HYG.filter((_, i) => S.hyg[i]).length;
    return `<section class="band"><div class="wrap">
<h1>Sleep: the base of everything</h1><p class="lead">Adults need at least 7 hours a night, at regular times. Track your sleep, see your debt and energy, and build habits that help.</p>
${D.jumps([['sc', 'Calculator'], ['sdy', 'Sleep diary'], ['en', 'Energy forecast'], ['ss', 'Sound mixer'], ['cf', 'Caffeine'], ['sh', 'Sleep hygiene'], ['sa', 'Needs by age']])}
<div class="g2" style="margin-top:20px"><div class="card" id="sc"><h2>Sleep cycle calculator</h2><p class="small">Sleep runs in roughly 90-minute cycles; waking at the end of one often feels easier. Allows about 15 minutes to fall asleep.</p>
<label for="sMode">I want to…</label><select id="sMode" data-c="smode"><option value="wake" ${sMode === 'wake' ? 'selected' : ''}>Wake up at a set time</option><option value="now" ${sMode === 'now' ? 'selected' : ''}>Go to sleep now</option><option value="bed" ${sMode === 'bed' ? 'selected' : ''}>Go to bed at a set time</option></select>
${sMode !== 'now' ? `<label for="sTime">Time</label><input type="time" id="sTime" data-c="stime" value="${sTime}">` : ''}
${D.sleepCalc()}</div>
<div class="card" id="sdy"><h2>Sleep diary</h2>
<form data-s="logSleep" class="g2" style="gap:10px"><div><label for="slD">Morning of</label><input type="date" id="slD" value="${D.td()}" max="${D.td()}"></div><div><label for="slQ">Quality</label><select id="slQ">${['Very poor', 'Poor', 'Okay', 'Good', 'Excellent'].map((x, i) => `<option value="${i + 1}" ${i === 2 ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
<div><label for="slB">Went to bed</label><input type="time" id="slB" value="${D.hhmm(D.bedMin())}"></div><div><label for="slW">Woke up</label><input type="time" id="slW" value="${p.wake}"></div>
<div><label for="slL">Minutes to fall asleep</label><input type="number" id="slL" value="15" min="0"></div><div><label for="slA">Minutes awake in the night</label><input type="number" id="slA" value="0" min="0"></div>
<div style="grid-column:1/-1"><label for="slN">Notes (caffeine, alcohol, stress, exercise…)</label><input id="slN"></div><button class="btn" style="grid-column:1/-1">Save night</button></form></div></div>
<div class="card" style="margin-top:20px"><h2>Your last 14 nights</h2>
<div class="stats"><div class="stat"><b>${have.length ? D.dur(avg) : '–'}</b><span>average sleep</span></div><div class="stat"><b>${D.dur(sd.debt)}</b><span>sleep debt (need ${D.dur(sd.need)})</span></div><div class="stat"><b>${beds.length > 1 ? '±' + Math.round(sdv) + ' min' : '–'}</b><span>bedtime consistency</span></div><div class="stat"><b>${q ? D.round(q, 1) + '/5' : '–'}</b><span>average quality</span></div></div>
${D.cols(L.map((k, i) => [D.wd(k).slice(0, 2), ent[i] ? D.sleepMins(ent[i]) / 60 : 0, ent[i] ? D.round(D.sleepMins(ent[i]) / 60, 1) : '', ent[i] && D.sleepMins(ent[i]) < sd.need ? 'var(--c-rest)' : 'var(--c-sleep)']), 11, { goal: sd.need / 60, h: 170 })}
<p class="small">Dashed line: your target. Pink bars are under target. ${sdv > 60 ? 'Your bedtime varies by over an hour; steadier times will help most.' : beds.length > 1 ? 'Nice consistency.' : ''}</p>
${have.length ? `<details><summary>All entries</summary><div class="scroll"><table class="stack"><thead><tr><th>Night</th><th>Bed–wake</th><th class="n">Slept</th><th>Quality</th><th>Notes</th><th></th></tr></thead><tbody>${S.sleep.slice().sort((a, b) => b.d.localeCompare(a.d)).slice(0, 30).map(x => `<tr><td>${D.day(x.d)}</td><td>${D.fmt(D.toMin(x.bed))}–${D.fmt(D.toMin(x.wake))}</td><td class="n">${D.dur(D.sleepMins(x))}</td><td>${x.q}/5</td><td>${esc(x.note || '')}</td><td><button class="x" data-a="sDel" data-d="${x.d}">Delete</button></td></tr>`).join('')}</tbody></table></div></details>` : ''}</div>
<div class="card" id="en" style="margin-top:20px"><h2>Today's energy forecast</h2><p class="small">Based on your wake time, sleep target and sleep debt. Plan hard work at peaks and rest in dips.</p><div class="fig" id="enFig" style="min-height:260px"></div>
<div class="legend">${D.energy().marks.map(m => `<span><b>${m[0]}</b> ${D.fmt(m[1])}–${D.fmt(m[2])}</span>`).join('')}</div></div>
<div class="g2" style="margin-top:20px">${D.mixerCard()}${D.caffCard()}</div><div class="g2" style="margin-top:20px">
<div class="card" id="sa"><h2>How much sleep you need</h2><div class="scroll"><table><thead><tr><th>Age</th><th class="n">Hours per 24h</th></tr></thead><tbody>${D.C.SLEEPAGE.map(r => `<tr><td>${r[0]}</td><td class="n">${r[1]}</td></tr>`).join('')}</tbody></table></div><p class="small">From the American Academy of Sleep Medicine and CDC; children's totals include naps.</p></div></div>
<div id="sh" style="margin-top:28px"><h2>Sleep hygiene checklist</h2><p>You're doing ${hy} of ${D.C.HYG.length}. ${hy >= 10 ? 'Excellent sleep habits.' : hy >= 6 ? 'A solid base: pick one unticked item to add this week.' : 'Start with the first two items; they have the biggest effect.'}</p>
<div class="grid">${D.C.HYG.map((h, i) => `<label class="card check"><input type="checkbox" data-c="hyg" data-h="${i}" ${S.hyg[i] ? 'checked' : ''}>${h}</label>`).join('')}</div></div>
<div class="card warn" style="margin-top:20px"><h3>See a clinician if…</h3><p style="margin:0">…you snore loudly or stop breathing during sleep, often take over 30 minutes to fall asleep, wake unrefreshed despite enough hours, or feel sleepy while driving. These can be signs of sleep apnea, insomnia or other treatable conditions. CBT-I is the first-line treatment for chronic insomnia.</p></div>
</div></section>`;
  },
  after() {
    const e = D.energy(); const el = $('#enFig'); if (!el) return;
    const tk = []; for (let m = Math.ceil(e.wake / 180) * 180; m <= e.wake + e.awake; m += 180) tk.push([m, D.fmt(m).replace(':00', '')]);
    let now = D.nowMin(); if (now < e.wake) now += 1440;
    D.lineChart(el, [{ pts: e.pts.map(p => [p[0], p[1] * 100]), color: 'var(--c-focus)', area: true }], { ymin: 0, ymax: 100, yticks: [0, 50, 100], xticks: tk, now, label: 'Energy forecast', bands: e.marks.map((m, i) => [m[0], m[1] < e.wake ? m[1] + 1440 : m[1], m[2] < e.wake ? m[2] + 1440 : m[2], ['var(--c-rest)', 'var(--c-move)', 'var(--c-meal)', 'var(--c-move)', 'var(--c-sleep)'][i]]) });
  },
  acts: {
    sDel: el => { D.S.sleep = D.S.sleep.filter(x => x.d !== el.dataset.d); D.save(); D.rerender(); },
    nzK: el => { NZ.kind = el.dataset.k; if (NZ.on) noiseStart(); D.rerender(); },
    nzGo: el => { if (NZ.on) { noiseStop(); el.textContent = 'Play'; } else { noiseStart(); el.textContent = NZ.on ? 'Stop' : 'Play'; } }
  },
  chg: {
    smode: el => { sMode = el.value; const p = Object.assign(D.defPlan(), D.S.plan || {}); sTime = sMode === 'bed' ? '22:30' : p.wake; D.rerender(); },
    stime: el => { sTime = el.value; D.rerender(); },
    hyg: el => { D.S.hyg[el.dataset.h] = el.checked; D.save(); D.rerender(); }
  },
  inp: { nzV: el => { NZ.vol = +el.value; if (NZ.gain) NZ.gain.gain.value = NZ.vol; } },
  sub: {
    logSleep: () => { const d = $('#slD').value || D.td(); D.S.sleep = D.S.sleep.filter(x => x.d !== d); D.S.sleep.push({ d, bed: $('#slB').value, wake: $('#slW').value, lat: +$('#slL').value || 0, awake: +$('#slA').value || 0, q: +$('#slQ').value, note: $('#slN').value.trim() }); D.S.sleep.sort((a, b) => a.d.localeCompare(b.d)); if (D.S.sleep.length > 400) D.S.sleep = D.S.sleep.slice(-400); D.save(); D.toast('Night saved · +5 XP'); D.rerender(); }
  }
};
D.sleepCalc = () => {
  let html = '';
  if (sMode === 'wake') { const w = D.toMin(sTime); html = '<p>To wake refreshed at <b>' + D.fmt(w) + '</b>, fall asleep at one of these times:</p><div class="times">' + [6, 5, 4].map((n, i) => `<span class="${i === 1 ? 'best' : ''}">${D.fmt(w - n * 90 - 15)}<small>${n} cycles · ${n * 1.5} h</small></span>`).join('') + '</div>'; }
  else { const base = sMode === 'now' ? D.nowMin() : D.toMin(sTime); html = '<p>' + (sMode === 'now' ? 'Going to bed now' : 'Going to bed at <b>' + D.fmt(base) + '</b>') + ', set your alarm for one of these:</p><div class="times">' + [4, 5, 6].map((n, i) => `<span class="${i === 1 ? 'best' : ''}">${D.fmt(base + 15 + n * 90)}<small>${n} cycles · ${n * 1.5} h</small></span>`).join('') + '</div>'; }
  return html + '<p class="small" style="margin-top:10px">Highlighted: the option closest to the 7–9 hours most adults need.</p>';
};
}
