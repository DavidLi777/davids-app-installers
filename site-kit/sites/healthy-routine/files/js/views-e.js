/* Views: Learn, Resources, Settings */
{
const $ = D.$, $$ = D.$$, esc = D.esc;

/* ================= LEARN ================= */
let lq = '', lcat = 'All';
D.V.learn = {
  html() {
    const C = D.C; const q = lq.toLowerCase().trim();
    const arts = C.LIB.filter(a => (lcat === 'All' || a[0] === lcat) && (!q || (a[1] + a[2]).toLowerCase().includes(q)));
    return `<section class="band"><div class="wrap narrow"><h1>Learn the science</h1><p class="lead">Short, practical guides on sleep, food, movement, habits, mind and routines, plus myths, a glossary and answers to common questions.</p>
<input id="lq" type="search" data-i="lq" value="${esc(lq)}" placeholder="Search guides: caffeine, chronotype, protein, motivation…" aria-label="Search guides">
<div class="chips" style="margin:14px 0">${['All', 'Sleep', 'Habits', 'Food', 'Movement', 'Mind', 'Routines'].map(c => `<button class="chip ${c === lcat ? 'sel' : ''}" data-a="cat" data-c="${c}">${c}</button>`).join('')}</div>
<div>${arts.map(a => `<details ${D.openItem === a[1] ? 'open' : ''}><summary>${a[1]}<span class="tag">${a[0]}</span></summary><div class="body">${a[2]}<button class="btn sm alt" data-a="ask" data-t="${esc(a[1])}">Ask the coach how this applies to me</button></div></details>`).join('') || '<p class="small">No guides match. Try a broader word.</p>'}</div>
<h2 style="margin-top:36px">Myths and facts</h2><div class="grid">${C.MYTHS.map(m => `<div class="card"><p class="small" style="margin:0 0 4px"><s>${esc(m[0])}</s></p><p style="margin:0"><b>Fact:</b> ${esc(m[1])}</p></div>`).join('')}</div>
<h2 style="margin-top:36px">Glossary</h2><dl class="gloss">${C.GLOSS.map(g => `<div class="${D.openItem === g[0] ? 'hl' : ''}"><dt>${esc(g[0])}</dt><dd>${esc(g[1])}</dd></div>`).join('')}</dl>
<h2 style="margin-top:36px">Frequently asked questions</h2>${C.FAQ.map(f => `<details ${D.openItem === f[0] ? 'open' : ''}><summary>${esc(f[0])}</summary><div class="body"><p>${esc(f[1])}</p></div></details>`).join('')}
</div></section>`;
  },
  acts: { cat: el => { lcat = el.dataset.c; D.rerender(); }, ask: el => D.askCoach('I just read the Healthy Routine guide "' + el.dataset.t + '". How does it apply to my routine and data? Give me one practical change.') },
  inp: { lq: el => { lq = el.value; D.rerender(); } }
};

/* ================= RESOURCES ================= */
const planner = () => {
  const S = D.S, ws = D.weekStart(D.td()), days = Array.from({ length: 7 }, (_, i) => D.addDays(ws, i)), b = D.plan().filter(x => x.t !== 'Sleep');
  const hs = S.habits.filter(h => !h.archived);
  const mp = S.mealPlan || {};
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Healthy Routine weekly planner</title><style>body{font:13px/1.45 Helvetica,Arial,sans-serif;color:#141a33;margin:28px}h1{font-size:26px;margin:0}h2{font-size:16px;margin:22px 0 6px;color:#2f5bea}table{border-collapse:collapse;width:100%}td,th{border:1px solid #c9cfe6;padding:5px 6px;text-align:left;vertical-align:top}th{background:#eef1ff}.box{width:34px;text-align:center}.cols{display:flex;gap:24px}.cols>div{flex:1}.line{border-bottom:1px solid #c9cfe6;height:24px}@media print{body{margin:12mm}}</style></head><body>
<h1>Weekly planner</h1><p>Week of ${D.day(ws)}${S.set.name ? ' · ' + esc(S.set.name) : ''}</p>
<div class="cols"><div><h2>My routine</h2><table>${b.map(x => `<tr><td style="width:70px"><b>${D.fmt(x.s)}</b></td><td>${esc(x.t)}</td></tr>`).join('')}</table></div>
<div><h2>Top priorities this week</h2>${[1, 2, 3].map(i => `<div class="line">${i}.</div>`).join('')}<h2>Goals</h2>${S.goals.map(g => `<p>☐ ${esc(g.t)}</p>`).join('') || '<div class="line"></div><div class="line"></div>'}<h2>Gratitude</h2><div class="line"></div><div class="line"></div><div class="line"></div></div></div>
<h2>Habit tracker</h2><table><tr><th>Habit</th>${days.map(d => `<th class="box">${D.wd(d)}</th>`).join('')}</tr>${(hs.length ? hs.map(h => h.name) : ['', '', '', '']).concat(['Water (8)', 'Sleep 7+ h', 'Moved 30 min']).map(n => `<tr><td>${esc(n)}</td>${days.map(() => '<td class="box">☐</td>').join('')}</tr>`).join('')}</table>
<h2>Meals</h2><table><tr><th></th>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<th>${d}</th>`).join('')}</tr>${['Breakfast', 'Lunch', 'Dinner'].map(m => `<tr><td><b>${m}</b></td>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<td>${esc(mp[d + '|' + m] || '')}</td>`).join('')}</tr>`).join('')}</table>
<h2>Notes</h2><div class="line"></div><div class="line"></div><div class="line"></div><p style="color:#5a6180;margin-top:20px">Made with Healthy Routine. Open this file in a browser and print it.</p></body></html>`;
};
D.V.resources = {
  html() {
    return `<section class="band"><div class="wrap"><h1>Resources and downloads</h1><p class="lead">Trusted sources, books, crisis lines and tools to take your routine anywhere.</p>
${D.jumps([['rd', 'Downloads'], ['rl', 'Trusted sources'], ['rb', 'Books'], ['rf', 'What Healthy Routine includes'], ['rc2', 'Leading sites compared']])}
<div class="card" id="rd" style="margin-top:18px"><h2>Downloads</h2><div class="grid">
${[['dlRoutine', 'Routine calendar (.ics)', 'Every routine block as a daily repeating event with an alarm. Import into Google, Apple or Outlook Calendar.'], ['dlHabits', 'Habit reminders (.ics)', 'Reminders for habits that have a reminder time.'], ['dlPlanner', 'Printable weekly planner', 'Your routine, habit tracker grid, meals and priorities as a print-ready page.'], ['dlCsv', 'Habit history (.csv)', 'Every habit and day, for spreadsheets.'], ['report', 'Health summary for your doctor (90 days)', 'Medications, blood pressure, symptoms, sleep and weight in a printable page.'], ['dlBackup', 'Full backup (.json)', 'All your Healthy Routine data, to restore later in Settings.']].map(d => `<div class="dl"><h3>${d[1]}</h3><p class="small">${d[2]}</p><button class="btn sm" data-a="${d[0]}">Download</button></div>`).join('')}</div></div>
<h2 id="rl" style="margin-top:28px">Trusted sources and helplines</h2><div class="grid">${D.C.RES.map(r => `<a class="card link" href="${r[1]}" target="_blank" rel="noopener"><h3>${r[0]} ↗</h3><p class="small" style="margin:0">${r[2]}</p></a>`).join('')}</div>
<h2 id="rb" style="margin-top:28px">Recommended reading</h2><div class="scroll"><table class="stack"><thead><tr><th>Book</th><th>Author</th><th>Best for</th></tr></thead><tbody>${D.C.BOOKS.map(b => `<tr><td><b>${b[0]}</b></td><td>${b[1]}</td><td>${b[2]}</td></tr>`).join('')}</tbody></table></div>
<h2 id="rf" style="margin-top:28px">What Healthy Routine includes</h2><p>Healthy Routine brings together what the leading routine, habit, sleep, nutrition, fitness and mindfulness tools each do best.</p>
<div class="scroll"><table class="stack"><thead><tr><th>Feature</th><th>Inspired by the best of</th></tr></thead><tbody>${D.C.FEAT.map(f => `<tr><td><b>${f[0]}</b></td><td>${f[1]}</td></tr>`).join('')}</tbody></table></div>${D.coverTable()}
</div></section>`;
  },
  acts: {
    dlRoutine: () => D.download('my-healthiest-habits-routine.ics', D.ics(D.plan().filter(x => x.t !== 'Sleep'))),
    dlHabits: () => { const ev = D.S.habits.filter(h => !h.archived && h.remind).map(h => ({ s: D.toMin(h.remind), d: 10, t: h.name, why: 'Healthy Routine habit', rrule: h.freq.kind === 'days' ? 'FREQ=WEEKLY;BYDAY=' + h.freq.days.map(d => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][d]).join(',') : 'FREQ=DAILY' })); if (!ev.length) { D.toast('Add a reminder time to a habit first'); return; } D.download('my-healthiest-habits-habit-reminders.ics', D.ics(ev)); },
    dlPlanner: () => D.download('my-healthiest-habits-weekly-planner.html', planner()),
    dlCsv: () => { const hs = D.S.habits; const days = [...new Set(hs.flatMap(h => Object.keys(h.days)))].sort(); D.download('my-healthiest-habits-habits.csv', 'date,' + hs.map(h => '"' + h.name.replace(/"/g, '""') + '"').join(',') + '\n' + days.map(d => d + ',' + hs.map(h => h.days[d] || '').join(',')).join('\n')); },
    dlBackup: () => D.download('my-healthiest-habits-backup-' + D.td() + '.json', JSON.stringify(D.S))
  }
};

/* ================= SETTINGS ================= */
D.V.settings = {
  html() {
    const s = D.S.set;
    return `<section class="band"><div class="wrap narrow"><h1>Settings</h1>
<div class="card"><h2>Profile</h2><label for="stN">Your name</label><input id="stN" data-c="set" value="${esc(s.name)}">
<div class="g2" style="gap:10px"><div><label for="stU">Units</label><select id="stU" data-c="set"><option value="metric" ${s.units === 'metric' ? 'selected' : ''}>Metric (kg, cm)</option><option value="imperial" ${s.units === 'imperial' ? 'selected' : ''}>Imperial (lb, in)</option></select></div><div><label for="stW">Week starts on</label><select id="stW" data-c="set"><option value="1" ${s.weekStart === 1 ? 'selected' : ''}>Monday</option><option value="0" ${s.weekStart === 0 ? 'selected' : ''}>Sunday</option></select></div></div>
<label for="stL">AI coach and briefing language</label><input id="stL" data-c="lang" value="${esc(s.lang || '')}" placeholder="Default: the language you write in (e.g. Spanish, Français, 日本語)">
<div class="row" style="margin-top:14px"><button class="btn alt" data-a="ob">Run the setup again</button><button class="btn alt" data-g="tour">Show the tour</button><button class="btn alt" data-g="keys">Keyboard shortcuts</button></div></div>
<div class="card" style="margin-top:18px"><h2>Reminders and sound</h2><label class="task"><input type="checkbox" id="stR" data-c="set" ${s.remind ? 'checked' : ''}><span>Show reminders for routine blocks and habits while Healthy Routine is open</span></label><label class="task"><input type="checkbox" id="stS" data-c="set" ${s.sound ? 'checked' : ''}><span>Play a chime with reminders and timers</span></label><button class="btn sm alt" data-a="test">Test chime</button>
<p class="small">For reminders when Healthy Routine is closed, add your routine and habit reminders to your calendar from <a href="#resources">Resources</a>.</p></div>
${D.settingsExtra()}${D.settingsMore ? D.settingsMore() : ''}
<div class="card" style="margin-top:18px"><h2>Sync and privacy</h2><p>Status: <b>${{ local: 'Saved on this device only', connecting: 'Connecting…', synced: 'Synced to your private store', offline: 'Offline: changes are saved on this device and will sync later', error: 'Sync paused: changes are saved on this device' }[D.syncState]}</b></p>
<p class="small">When you're signed in, your data syncs privately across your devices. Nobody else, including whoever shared this page, can read it. Only what you choose to post in Community is shared.</p></div>
<div class="card" style="margin-top:18px"><h2>Backup and restore</h2><div class="row"><button class="btn alt" data-a="bk">Download backup</button><button class="btn alt" data-a="bkc">Copy backup</button></div>
<label for="rsF">Restore from a backup file</label><input type="file" id="rsF" accept=".json,application/json" data-c="rsF">
<label for="rsT">…or paste a backup</label><textarea id="rsT" placeholder='{"v":2,...}'></textarea><button class="btn alt" data-a="rs" style="margin-top:8px">Restore pasted backup</button>
<h3 style="margin-top:18px">Start over</h3><button class="btn alt" data-a="wipe">Erase all my data</button></div>
<p class="small" style="margin-top:18px">Healthy Routine offers general wellness information, not medical advice.</p></div></section>`;
  },
  acts: {
    ob: () => D.onboard(),
    test: () => { D.audio(); const s = D.S.set.sound; D.S.set.sound = true; D.beep(); D.S.set.sound = s; },
    bk: () => D.download('my-healthiest-habits-backup-' + D.td() + '.json', JSON.stringify(D.S)),
    bkc: () => D.copy(JSON.stringify(D.S)),
    rs: () => D.restore($('#rsT').value),
    wipe: el => { if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Tap again to erase everything'; setTimeout(() => { el.dataset.sure = ''; el.textContent = 'Erase all my data'; }, 4000); return; } D.S = D.DEF(); D.S.onboarded = true; D.S.seeded = true; D.save(); D.toast('All data erased'); D.rerender(); }
  },
  chg: {
    lang: el => { D.S.set.lang = el.value.trim().slice(0, 40); D.save(); D.toast('Saved'); },
    set: () => { const s = D.S.set; s.name = $('#stN').value.trim(); s.units = $('#stU').value; s.weekStart = +$('#stW').value; s.remind = $('#stR').checked; s.sound = $('#stS').checked; D.save(); D.toast('Saved'); D.rerender(); },
    rsF: el => { const f = el.files && el.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => D.restore(String(r.result)); r.readAsText(f); }
  }
};
D.restore = txt => { try { const o = JSON.parse(txt); if (!o || typeof o !== 'object' || !Array.isArray(o.habits)) throw 0; D.S = D.norm(Object.assign(D.DEF(), o)); D.S.onboarded = true; D.save(); D.toast('Backup restored'); D.rerender(); } catch (e) { D.toast('That doesn\'t look like a Healthy Routine backup'); } };
}
