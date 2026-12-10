/* Organization layer: nav icons, streamlined Today with customizable cards, welcome tour */
{
const $ = D.$, $$ = D.$$, esc = D.esc;
const ic = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
D.ICONS = {
  today: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  plan: ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  track: ic('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>'),
  insights: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  connect: ic('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
  library: ic('<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6"/>')
};

/* ---------- Streamlined Today ---------- */
const CARDS = [
  ['ready', 'Readiness score'], ['habits', 'Today\'s habits'], ['next', 'Up next'], ['tasks', 'Today\'s tasks'], ['quick', 'Quick log'], ['sleep', 'Last night'],
  ['routines', 'Routines today'], ['energy', 'Energy now'], ['week', 'This week'], ['quests', 'Weekly quests'], ['brief', 'AI daily briefing'], ['health', 'Health today'], ['affirm', 'Affirmation'], ['pet', 'Companion']
];
const hidden = () => D.S.set.hideCards || {};
D.V.today.html = function () {
  const S = D.S, k = D.td(), blocks = D.plan(), r = D.ready ? D.ready() : null;
  const tip = D.C.TIPS[Math.floor(D.parse(k) / 864e5) % D.C.TIPS.length];
  const hs = D.H.todayList(); const dn = hs.filter(h => h.type !== 'quit' && D.H.done(h, k)).length, tot = hs.filter(h => h.type !== 'quit').length;
  const best = S.habits.reduce((a, h) => Math.max(a, h.type === 'quit' ? 0 : D.H.streak(h)), 0);
  const sd = D.sleepDebt(), nexts = D.nextBlocks(blocks, 4), cur = D.curBlock(blocks);
  const en = D.energy(); const nm = D.nowMin(); const rel = ((nm - en.wake) + 1440) % 1440; const ep = rel <= en.awake ? en.pts[Math.min(en.pts.length - 1, Math.round(rel / 10))] : null;
  const phase = ep ? (en.marks.find(m => { const a = (m[1] - en.wake + 1440) % 1440, b = (m[2] - en.wake + 1440) % 1440; return rel >= a && rel <= b; }) || ['Steady'])[0] : 'Sleep time';
  const last = S.sleep.find(x => x.d === k); const ws = D.weekStart(k); const wk = S.acts.filter(a => a.d >= ws && a.d <= k);
  const mins = wk.reduce((a, x) => a + (x.int === 's' ? 0 : x.min * (x.int === 'v' ? 2 : 1)), 0), str = new Set(wk.filter(x => x.int === 's').map(x => x.d)).size;
  const tasks = (S.tasks[k] || []).slice().sort((a, b) => (a.done - b.done) || (a.time || '99').localeCompare(b.time || '99'));
  const mood = (S.moods.find(m => m.d === k) || {}).m, water = S.water[k] || 0;
  const H = hidden();
  const extra = D.todayExtra ? D.todayExtra() : '';
  const parts = extra.split('</div>\n<div class="card">'); // affirmation, routines, health
  const pick = i => parts[i] ? (i === 0 ? parts[i] + '</div>' : i === parts.length - 1 ? '<div class="card">' + parts[i] : '<div class="card">' + parts[i] + '</div>') : '';
  const C = {
    ready: () => D.readyCard(),
    habits: () => `<div class="card span2"><div class="row sb"><h3>Today's habits ${tot ? `<span class="count">${dn}/${tot}</span>` : ''}</h3><a href="#habits" class="small">Manage habits</a></div>${hs.length ? ['morning', 'afternoon', 'evening', 'any'].map(t => { const L = hs.filter(h => (h.tod || 'any') === t); return L.length ? `<p class="grp">${{ morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', any: 'Any time' }[t]}</p>` + L.map(h => D.habitRow(h, k)).join('') : ''; }).join('') : '<div class="empty"><p>No habits yet.</p><a class="btn sm" href="#habits">Add your first habit</a></div>'}${tot ? D.bar(dn / tot * 100) : ''}</div>`,
    next: () => `<div class="card"><div class="row sb"><h3>Up next</h3><a href="#plan" class="small">Edit</a></div>${cur ? `<p class="small" style="margin:0 0 4px">Now: <b>${esc(cur.t)}</b></p>` : ''}<ul class="mini">${nexts.map(o => `<li><b>${D.fmt(o.x.s)}</b><span><i class="dot" style="background:${D.COL[o.x.cat]}"></i> ${esc(o.x.t)}</span><em>in ${D.dur(o.dt)}</em></li>`).join('')}</ul></div>`,
    tasks: () => `<div class="card span2"><div class="row sb"><h3>Today's tasks</h3><a href="#plan" class="small">Day planner</a></div>${tasks.length ? tasks.map(t => `<label class="task ${t.done ? 'done' : ''}"><input type="checkbox" data-c="tTask" data-id="${t.id}" ${t.done ? 'checked' : ''}><span>${t.time ? `<b>${D.fmt(D.toMin(t.time))}</b> ` : ''}${esc(t.t)}</span><em class="q${t.q}">${['', 'Do first', 'Schedule', 'Quick', 'Later'][t.q]}</em></label>`).join('') : '<p class="small">Nothing planned yet.</p>'}<form data-s="qTask" class="row" style="margin-top:10px"><label for="qtT" class="sr">New task</label><input id="qtT" placeholder="Add a task for today" style="flex:1;min-width:160px" required><label for="qtTime" class="sr">Time (optional)</label><input type="time" id="qtTime" style="width:130px"><button class="btn sm">Add</button></form></div>`,
    quick: () => `<div class="card"><h3>Quick log</h3><p class="lab">Water · ${water}/${S.waterGoal} glasses</p><div class="row"><button class="btn sm" data-a="water" data-n="1">+ Glass</button><button class="btn sm alt" data-a="water" data-n="-1" aria-label="Remove a glass">−</button></div><p class="lab">Mood</p><div class="moodrow">${['Rough', 'Low', 'Okay', 'Good', 'Great'].map((m, i) => `<button class="mb ${mood === i + 1 ? 'on' : ''}" data-a="mood" data-v="${i + 1}" aria-pressed="${mood === i + 1}">${m}</button>`).join('')}</div><p class="lab"><label for="tSteps" style="margin:0">Steps</label></p><input type="number" min="0" id="tSteps" data-c="steps" value="${S.steps[k] || ''}" placeholder="e.g. 6500" inputmode="numeric"><button class="btn sm alt" data-g="pal" style="margin-top:10px;width:100%">Log anything else…</button></div>`,
    sleep: () => `<div class="card"><h3>Last night</h3>${last ? `<div class="big">${D.dur(D.sleepMins(last))}</div><p class="small">${D.fmt(D.toMin(last.bed))} to ${D.fmt(D.toMin(last.wake))} · quality ${last.q}/5</p>` : `<p class="small">How did you sleep?</p><form data-s="qSleep" class="g2" style="gap:8px;grid-template-columns:1fr 1fr"><div><label for="qsB">Bed</label><input type="time" id="qsB" value="${D.hhmm(D.bedMin())}"></div><div><label for="qsW">Woke</label><input type="time" id="qsW" value="${esc((S.plan || D.defPlan()).wake)}"></div><button class="btn sm" style="grid-column:1/-1">Log sleep</button></form>`}<p class="small">Sleep debt: ${D.dur(sd.debt)}${sd.n < 3 ? ' (log a few nights for accuracy)' : ''}</p></div>`,
    energy: () => `<div class="card"><h3>Energy now</h3><div class="big">${ep ? Math.round(ep[1] * 100) : '–'}<small>${ep ? '/100 forecast' : ''}</small></div><p class="small">${esc(phase)}. ${ep ? (ep[1] > 0.7 ? 'Great time for your hardest task.' : ep[1] > 0.45 ? 'Good for routine work and meetings.' : 'Go easy: a walk, light or a short break helps.') : 'Protect your sleep window.'}</p><p class="lab">How's your energy right now?</p><div class="moodrow">${['Drained', 'Tired', 'Steady', 'Good', 'High'].map((m, i) => `<button class="mb" data-a="eNow" data-v="${i + 1}">${m}</button>`).join('')}</div></div>`,
    week: () => `<div class="card"><h3>This week</h3><p class="lab">Activity ${mins}/150 min</p>${D.bar(mins / 150 * 100)}<p class="lab">Strength ${str}/2 days</p>${D.bar(str / 2 * 100, 'var(--c-focus)')}<p class="lab">Focus sessions today: ${S.focus[k] || 0}</p><a href="#move" class="small">Log activity</a></div>`,
    quests: () => D.questCard ? D.questCard() : '',
    brief: () => D.caps.sample ? D.briefCard() : '',
    routines: () => pick(1), health: () => pick(2), affirm: () => pick(0),
    pet: () => `<div class="card"><h3>Your companion</h3>${D.petSVG(140)}<p class="small" style="text-align:center">${esc(S.pet.name)} ${D.petMood()}</p></div>`
  };
  const nHid = Object.keys(H).filter(x => H[x]).length;
  return `<section class="band hero"><div class="wrap herogrid">
<div><p class="kicker">${esc(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))}</p>
<h1>${D.greet()}${S.set.name ? ', ' + esc(S.set.name) : ''}</h1><p class="lead">${esc(tip)}</p>
<div class="pills">${r ? `<span>Readiness ${r.score} · ${esc(r.band[0])}</span>` : ''}<span>${tot ? dn + ' of ' + tot + ' habits done' : 'No habits yet'}</span><span>Best streak ${best} ${best === 1 ? 'day' : 'days'}</span><span>Level ${D.level().lv}</span></div>
<div class="row" style="margin-top:18px"><button class="btn sun" data-g="pal">Quick log</button><button class="btn ghost" data-g="now">Now mode</button><a class="btn ghost" href="#routines">Start a routine</a></div></div>
<div class="ringbox"><div id="ringHere" data-light="1">${D.ring(blocks, true)}</div><div class="legend light">${D.legend(true)}</div></div></div></section>
<section class="band"><div class="wrap"><div class="dash">
${D.adaptBanner ? D.adaptBanner() : ''}${D.startCard ? D.startCard() : ''}
${CARDS.filter(c => !H[c[0]]).map(c => { try { return C[c[0]](); } catch (e) { console.error(e); return ''; } }).join('')}
</div><div class="row" style="justify-content:center;margin-top:22px"><button class="btn alt sm" data-a="custom">Customize this page${nHid ? ` (${nHid} hidden)` : ''}</button></div></div></section>`;
};
D.V.today.acts.custom = () => { const H = hidden();
  D.modal(`<h2>Customize Today</h2><p class="small">Choose which cards appear on your Today page.</p><form data-s="custSave">${CARDS.map(c => `<label class="task"><input type="checkbox" name="cc" value="${c[0]}" ${H[c[0]] ? '' : 'checked'}><span>${c[1]}</span></label>`).join('')}<div class="row" style="margin-top:14px"><button class="btn">Save</button><button type="button" class="btn alt" data-g="custAll">Show all</button><button type="button" class="btn alt" data-g="closeM">Cancel</button></div></form>`); };
D.G.custSave = f => { const on = $$('input[name=cc]:checked', f).map(i => i.value); const H = {}; CARDS.forEach(c => { if (!on.includes(c[0])) H[c[0]] = true; }); D.S.set.hideCards = H; D.save(); D.closeModal(); D.rerender(); D.toast('Today updated'); };
D.G.custAll = () => { D.S.set.hideCards = {}; D.save(); D.closeModal(); D.rerender(); };

/* Compact readiness: details tucked behind "Why this score?" */
D.readyCard = () => { const r = D.ready(); return `<div class="card ${r ? 'span2' : ''} readycard"><div class="readyin">${D.readyRing(r, 112)}<div><h3 style="margin:0">Readiness: ${r ? esc(r.band[0]) : 'not enough data yet'}</h3><p style="margin:4px 0 6px">${r ? esc(r.band[1]) : 'Log last night\'s sleep and a mood check-in to get your daily readiness score.'}</p>${r ? `<p class="small" style="margin:0">Confidence ${r.conf.toLowerCase()} · <a href="#lab">30-day trend</a></p>` : ''}</div></div>${r ? `<details class="why"><summary>Why this score?</summary><div class="rparts">${r.parts.map(q => `<div><span>${esc(q[0])}</span>${D.bar(q[2], q[2] >= 70 ? 'var(--c-move)' : q[2] >= 50 ? 'var(--sun)' : 'var(--c-rest)')}<em>${esc(q[3])}</em></div>`).join('')}</div></details>` : ''}</div>`; };

/* ---------- Welcome tour ---------- */
D.tour = () => D.modal(`<h2>How Healthy Routine is organized</h2><p>Everything lives in six places. Tap a section along the top (or the bottom bar on phones), then pick a page inside it.</p>
<div class="tour">${D.GROUPS.map(g => `<div><span class="ticon">${D.ICONS[g[0]]}</span><div><b>${g[1]}</b><p class="small" style="margin:0">${g[2].map(D.label).join(' · ')}</p></div></div>`).join('')}</div>
<p style="margin-top:14px"><b>Fastest way to log anything:</b> press <kbd>Ctrl/⌘ K</kbd> or tap <b>Quick log</b>, then type something like “slept 11–7, walked 30 min, 2 glasses water”.</p>
<p class="small">You can reopen this tour any time from Settings.</p><button class="btn" data-g="tourDone">Got it</button>`);
D.G.tour = () => D.tour();
D.G.keys = () => D.shortcuts();
D.G.tourDone = () => { D.S.toured = true; D.save(); D.closeModal(); };
{ const ob = D.G.obDone; D.G.obDone = f => { ob(f); const t = $('#toast'); if (t) t.classList.remove('on'); setTimeout(() => { if (!D.S.toured) D.tour(); }, 200); }; }
}
