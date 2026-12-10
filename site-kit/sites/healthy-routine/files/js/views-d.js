/* Views: Insights, Programs, Community, AI coach */
{
const $ = D.$, $$ = D.$$, esc = D.esc;

/* ================= INSIGHTS ================= */
let per = 7;
const pearson = (a, b) => { const n = a.length; if (n < 5) return null; const ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let num = 0, da = 0, db = 0; for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; } return da && db ? num / Math.sqrt(da * db) : null; };
const rWord = r => r == null ? 'Not enough data yet (needs 5+ days with both)' : (Math.abs(r) < 0.2 ? 'No clear link' : (Math.abs(r) < 0.4 ? 'A weak ' : Math.abs(r) < 0.6 ? 'A moderate ' : 'A strong ') + (r > 0 ? 'positive link' : 'negative link')) + ` (r = ${D.round(r, 2)})`;
D.daily = d => {
  const S = D.S; const sc = S.habits.filter(h => !h.archived && h.type !== 'quit' && D.H.sched(h, d) && h.created <= d);
  const sl = S.sleep.find(x => x.d === d), m = S.moods.find(x => x.d === d);
  const act = S.acts.filter(a => a.d === d).reduce((a, x) => a + (x.int === 's' ? x.min : x.min * (x.int === 'v' ? 2 : 1)), 0);
  const food = (S.food[d] || []).reduce((a, x) => a + x.kcal, 0);
  return { d, hab: sc.length ? sc.filter(h => D.H.done(h, d)).length / sc.length : null, sleep: sl ? D.sleepMins(sl) / 60 : null, q: sl ? sl.q : null, mood: m ? m.m : null, energy: m ? m.e : null, act, steps: S.steps[d] ?? null, water: S.water[d] ?? null, screen: S.screen[d] ?? null, kcal: food || null, focus: S.focus[d] || 0 };
};
D.V.insights = {
  html() {
    const S = D.S, L = D.lastN(per), rows = L.map(D.daily); const avg = (f) => { const v = rows.map(f).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const L30 = D.lastN(30).map(D.daily); const L90 = D.lastN(90).map(D.daily);
    const pair = (fa, fb) => { const a = [], b = []; L90.forEach(r => { const x = fa(r), y = fb(r); if (x != null && y != null) { a.push(x); b.push(y); } }); return pearson(a, b); };
    const byWd = [0, 1, 2, 3, 4, 5, 6].map(w => { const v = L90.filter(r => D.parse(r.d).getDay() === w && r.hab != null).map(r => r.hab); return v.length ? v.reduce((a, b) => a + b, 0) / v.length * 100 : 0; });
    const hs = S.habits.filter(h => !h.archived);
    const fmt = (v, f) => v == null ? '–' : f(v);
    return `<section class="band"><div class="wrap">
<div class="row sb"><h1 style="margin:0">Insights</h1><div class="chips">${[7, 30, 90].map(n => `<button class="chip ${per === n ? 'sel' : ''}" data-a="per" data-n="${n}">Last ${n} days</button>`).join('')}</div></div>
<p class="lead">How your sleep, habits, movement, food and mood fit together, and what seems to help you most.</p>
<div class="stats" style="margin-top:16px">
<div class="stat"><b>${fmt(avg(r => r.hab), v => Math.round(v * 100) + '%')}</b><span>habits completed</span></div>
<div class="stat"><b>${fmt(avg(r => r.sleep), v => D.dur(v * 60))}</b><span>average sleep</span></div>
<div class="stat"><b>${Math.round(rows.reduce((a, r) => a + r.act, 0) / per * 7)}</b><span>active minutes a week</span></div>
<div class="stat"><b>${fmt(avg(r => r.steps), v => Math.round(v).toLocaleString())}</b><span>average steps</span></div>
<div class="stat"><b>${fmt(avg(r => r.mood), v => D.round(v, 1) + '/5')}</b><span>average mood</span></div>
<div class="stat"><b>${fmt(avg(r => r.water), v => D.round(v, 1))}</b><span>glasses of water a day</span></div>
<div class="stat"><b>${fmt(avg(r => r.screen), v => D.dur(v))}</b><span>screen time a day</span></div>
<div class="stat"><b>${rows.reduce((a, r) => a + r.focus, 0)}</b><span>focus sessions</span></div></div>
<div class="g2" style="margin-top:22px"><div class="card"><h2>Habit completion, last 30 days</h2><div class="fig" id="iHab" style="min-height:220px"></div></div>
<div class="card"><h2>Best and worst days of the week</h2>${D.cols(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w, i) => [w, byWd[i], byWd[i] ? Math.round(byWd[i]) + '%' : '', 'var(--c-focus)']), 100, { h: 180 })}<p class="small">Average share of scheduled habits completed on each weekday over 90 days.</p></div></div>
<div class="card" style="margin-top:22px"><h2>What seems to affect your mood and energy</h2><p class="small">Correlations over the last 90 days. They show links, not causes, but they're useful clues.</p>
<div class="scroll"><table class="stack"><thead><tr><th>When this goes up…</th><th>…mood</th><th>…energy</th></tr></thead><tbody>
${[['Hours of sleep', r => r.sleep], ['Sleep quality', r => r.q], ['Habits completed', r => r.hab], ['Active minutes', r => r.act || null], ['Steps', r => r.steps], ['Water', r => r.water], ['Screen time', r => r.screen]].map(x => `<tr><td><b>${x[0]}</b></td><td>${rWord(pair(x[1], r => r.mood))}</td><td>${rWord(pair(x[1], r => r.energy))}</td></tr>`).join('')}</tbody></table></div></div>
<div class="card" style="margin-top:22px"><h2>Habit report card</h2>${hs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Habit</th><th class="n">Last 7 days</th><th class="n">Last 30</th><th class="n">Streak</th><th>Status</th></tr></thead><tbody>${hs.map(h => { const r7 = D.H.rate(h, 7), r30 = D.H.rate(h, 30); return `<tr><td><b>${esc(h.name)}</b></td><td class="n">${r7}%</td><td class="n">${r30}%</td><td class="n">${D.H.streak(h)}</td><td>${r30 >= 80 ? 'Solid, nearly automatic' : r30 >= 50 ? 'Building' : r7 > r30 ? 'Improving' : 'Needs a smaller version or a better cue'}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="small">Add habits to see your report card.</p>'}</div>
<div class="row" style="margin-top:20px"><button class="btn" data-a="aiIns">Get AI insights on my data</button><button class="btn alt" data-a="csv">Download my daily data (CSV)</button></div>
</div></section>`;
  },
  after() { const el = $('#iHab'); if (!el) return; const L = D.lastN(30).map(D.daily); const pts = L.map((r, i) => [i, r.hab]).filter(p => p[1] != null).map(p => [p[0], p[1] * 100]); if (!pts.length) { el.innerHTML = '<p class="small">Track habits for a few days to see your trend.</p>'; return; } D.lineChart(el, [{ pts, color: 'var(--c-move)', area: true, dots: true }], { xmin: 0, xmax: 29, ymin: 0, ymax: 100, yticks: [0, 50, 100], yfmt: v => v + '%', xticks: [[0, D.day(L[0].d)], [14, D.day(L[14].d)], [29, 'Today']], label: 'Daily habit completion' }); },
  acts: {
    per: el => { per = +el.dataset.n; D.rerender(); },
    aiIns: () => D.askCoach('Look at my data from the last few weeks and give me 3 specific insights about what is helping or hurting my sleep, mood and energy, then one experiment to try next week.'),
    csv: () => { const L = D.lastN(120).map(D.daily); const h = ['date', 'habits_pct', 'sleep_hours', 'sleep_quality', 'mood', 'energy', 'active_min', 'steps', 'water', 'screen_min', 'kcal', 'focus']; D.download('my-healthiest-habits-daily-data.csv', h.join(',') + '\n' + L.map(r => [r.d, r.hab == null ? '' : Math.round(r.hab * 100), r.sleep == null ? '' : D.round(r.sleep, 2), r.q ?? '', r.mood ?? '', r.energy ?? '', r.act, r.steps ?? '', r.water ?? '', r.screen ?? '', r.kcal == null ? '' : Math.round(r.kcal), r.focus].join(',')).join('\n')); }
  }
};

/* ================= PROGRAMS ================= */
D.V.programs = {
  html() {
    const S = D.S; S.pstart = S.pstart || {};
    return `<section class="band"><div class="wrap"><h1>Guided 30-day programs</h1><p class="lead">Each program adds one small step a day, building on the days before. Tick each day as you go. Missed one? Never miss twice: just pick up tomorrow.</p>
<div class="g2" style="margin-top:18px">${D.C.PROGS.map(p => { const done = S.progs[p[0]] || {}; const n = Object.keys(done).length; let next = 1; while (done[next]) next++; const st = S.pstart[p[0]];
return `<div class="card ${D.openItem === p[0] ? 'hl' : ''}"><div class="row sb"><h2 style="margin:0">${p[1]}</h2><span class="tag">${n}/30</span></div><p class="small">${p[2]}${st ? ' · Started ' + D.day(st) : ''}</p>${D.bar(n / 30 * 100)}
${n >= 30 ? '<p><b>Program complete!</b> Keep the steps that served you.</p>' : `<div class="today-step"><span class="small">Day ${next}</span><b>${esc(p[3][next - 1])}</b><button class="btn sm" data-a="pDone" data-p="${p[0]}" data-d="${next}">Done</button></div>`}
<div class="prog">${p[3].map((s, i) => `<button class="${done[i + 1] ? 'on' : ''}" data-a="pTog" data-p="${p[0]}" data-d="${i + 1}" title="${esc(s)}" aria-label="Day ${i + 1}: ${esc(s)}">${i + 1}</button>`).join('')}</div>
<details><summary>See all 30 steps</summary><ol class="small">${p[3].map((s, i) => `<li ${done[i + 1] ? 'style="text-decoration:line-through;opacity:.6"' : ''}>${esc(s)}</li>`).join('')}</ol></details>
${n ? `<button class="x" data-a="pReset" data-p="${p[0]}">Restart program</button>` : ''}</div>`; }).join('')}</div></div></section>`;
  },
  acts: {
    pDone: el => { const p = D.S.progs[el.dataset.p] = D.S.progs[el.dataset.p] || {}; p[el.dataset.d] = 1; D.S.pstart = D.S.pstart || {}; D.S.pstart[el.dataset.p] = D.S.pstart[el.dataset.p] || D.td(); D.save(); D.toast('+5 XP · +3 coins'); D.rerender(); },
    pTog: el => { const p = D.S.progs[el.dataset.p] = D.S.progs[el.dataset.p] || {}; if (p[el.dataset.d]) delete p[el.dataset.d]; else p[el.dataset.d] = 1; D.S.pstart = D.S.pstart || {}; D.S.pstart[el.dataset.p] = D.S.pstart[el.dataset.p] || D.td(); D.save(); D.rerender(); },
    pReset: el => { if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Tap again to restart'; return; } D.S.progs[el.dataset.p] = {}; delete (D.S.pstart || {})[el.dataset.p]; D.save(); D.rerender(); }
  }
};

/* ================= COMMUNITY ================= */
let cpDraft = '', cpKind = 'win';
const myDoc = () => JSON.parse(JSON.stringify(D.myComm() || { posts: [], cheers: [], ch: {}, partner: null, stats: {}, share: true }));
const commit = body => { const i = D.commDocs.findIndex(d => d.id === D.me); if (i > -1) D.commDocs[i] = { id: D.me, data: body }; else D.commDocs.push({ id: D.me, data: body }); D.writeComm(body); };
const name = id => id === D.me ? 'You' : (D.names[id] || 'Someone');
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
const myStats = () => ({ lv: D.level().lv, streak: D.S.habits.reduce((a, h) => Math.max(a, h.type === 'quit' ? 0 : D.H.streak(h)), 0), stage: D.petStage(), today: Math.round(D.petRatio() * 100) });
const chDays = (id) => { if (D.db && D.me) { const m = D.myComm(); return (m && m.ch && m.ch[id]) || null; } return D.S.challenges[id] || null; };
D.V.community = {
  html() {
    const on = !!(D.db && D.me);
    const feed = on ? D.commDocs.flatMap(d => (d.data.posts || []).map(p => ({ ...p, by: d.id }))).sort((a, b) => b.t - a.t).slice(0, 60) : [];
    const cheerN = key => D.commDocs.filter(d => (d.data.cheers || []).includes(key)).length;
    const mine = (D.myComm() || {}).cheers || [];
    const members = D.commDocs.filter(d => d.data.share !== false);
    const me = D.myComm() || {};
    const partner = me.partner && D.commDocs.find(d => d.id === me.partner);
    return `<section class="band"><div class="wrap"><h1>Community</h1><p class="lead">Share wins, cheer each other on, join group challenges and pair up with an accountability partner. Everyone you share this page with joins the same community.</p>
${on ? '' : `<div class="card warn"><p style="margin:0"><b>Community features need a signed-in, shared page.</b> ${D.commState === 'error' ? 'The community couldn\'t be reached right now.' : 'Open Healthy Routine here while signed in, then share it with friends, family or your team from the page\'s share menu. Until then, you can still track challenges on your own below.'}</p></div>`}
<div class="g2" style="margin-top:18px">
<div>${on ? `<div class="card"><h2>Share an update</h2><div class="chips">${[['win', 'A win'], ['question', 'A question'], ['encourage', 'Encouragement']].map(k => `<button class="chip ${cpKind === k[0] ? 'sel' : ''}" data-a="kind" data-k="${k[0]}">${k[1]}</button>`).join('')}</div>
<textarea id="cpT" data-i="draft" maxlength="280" placeholder="${cpKind === 'win' ? 'Walked every day this week!' : cpKind === 'question' ? 'How do you stay consistent with morning workouts?' : 'You\'ve got this, everyone. One small step today.'}">${esc(cpDraft)}</textarea>
<div class="row sb" style="margin-top:8px"><span class="small">${280 - cpDraft.length} characters left · visible to everyone on this page</span><button class="btn" data-a="post">Post</button></div></div>` : ''}
<div class="card" style="margin-top:18px"><h2>Feed</h2><div id="cFeed">${on ? (feed.length ? feed.map(p => { const key = p.by + ':' + p.id; const n = cheerN(key); return `<div class="post"><div class="row sb"><b>${esc(name(p.by))}</b><span class="small">${{ win: 'Win', question: 'Question', encourage: 'Encouragement', nudge: 'Nudge', milestone: 'Milestone' }[p.kind] || ''} · ${ago(p.t)}</span></div>${p.to ? `<p class="small">To ${esc(name(p.to))}</p>` : ''}<p>${esc(p.text)}</p><div class="row"><button class="btn sm ${mine.includes(key) ? '' : 'alt'}" data-a="cheer" data-k="${esc(key)}" ${p.by === D.me ? 'disabled' : ''}>Cheer${n ? ' · ' + n : ''}</button>${p.by === D.me ? `<button class="x" data-a="pDel" data-id="${esc(p.id)}">Delete</button>` : ''}</div></div>`; }).join('') : '<p class="small">No posts yet. Be the first to share a win!</p>') : '<p class="small">The feed appears once the page is shared.</p>'}</div></div></div>
<div>${D.ftHtml ? D.ftHtml() : ''}<div class="card" style="margin-top:18px"><h2>Group challenges</h2><p class="small">Join a challenge and tap "Done today" each day you complete it. The leaderboard counts the last 30 days.</p>
${D.C.CHALLENGES.map(c => { const days = chDays(c[0]); const doneToday = days && days.includes(D.td()); const lb = on ? D.commDocs.filter(d => d.data.ch && d.data.ch[c[0]]).map(d => ({ id: d.id, n: d.data.ch[c[0]].filter(x => x >= D.addDays(D.td(), -29)).length })).sort((a, b) => b.n - a.n).slice(0, 5) : [];
return `<div class="chal"><div class="row sb"><div><b>${esc(c[1])}</b><p class="small" style="margin:0">${esc(c[2])}</p></div>${days ? `<button class="btn sm ${doneToday ? 'alt' : ''}" data-a="chDone" data-c="${c[0]}">${doneToday ? 'Done today ✓' : 'Done today'}</button>` : `<button class="btn sm alt" data-a="chJoin" data-c="${c[0]}">Join</button>`}</div>${days ? `<p class="small">You: ${days.filter(x => x >= D.addDays(D.td(), -29)).length} of the last 30 days. <button class="x" data-a="chLeave" data-c="${c[0]}">Leave</button></p>` : ''}${lb.length > 1 ? `<ol class="small lb">${lb.map(r => `<li>${esc(name(r.id))}: ${r.n} days</li>`).join('')}</ol>` : ''}</div>`; }).join('')}</div>
${on ? `<div class="card" style="margin-top:18px"><h2>Accountability partner</h2>
<label for="ptSel">Choose a partner</label><select id="ptSel" data-c="partner"><option value="">No partner</option>${members.filter(d => d.id !== D.me).map(d => `<option value="${esc(d.id)}" ${me.partner === d.id ? 'selected' : ''}>${esc(name(d.id))}</option>`).join('')}</select>
${partner ? `<div class="stats" style="margin-top:12px"><div class="stat"><b>${partner.data.stats ? partner.data.stats.lv : '–'}</b><span>level</span></div><div class="stat"><b>${partner.data.stats ? partner.data.stats.streak : '–'}</b><span>best streak</span></div><div class="stat"><b>${partner.data.stats ? partner.data.stats.today + '%' : '–'}</b><span>habits today</span></div></div><p class="small">${partner.data.partner === D.me ? 'You\'ve paired up with each other.' : 'They haven\'t chosen you back yet.'} Last active ${ago(partner.data.updatedAt || 0)}.</p><button class="btn sm" data-a="nudge">Send encouragement</button>` : members.length < 2 ? '<p class="small">Share this page with someone to pair up.</p>' : ''}</div>
<div class="card" style="margin-top:18px"><h2>Your public profile</h2><label class="task"><input type="checkbox" data-c="share" ${D.S.set.share ? 'checked' : ''}><span>Show my level, best streak and today's progress to the community</span></label><p class="small">Your name comes from your account. Your journal, sleep, food, body and other personal data are never shared.</p></div>` : ''}</div></div></div></section>`;
  },
  after() {
    if (!(D.db && D.me) || D.commState !== 'ok') return;
    const m = D.myComm(); const st = D.S.set.share ? myStats() : {};
    if (!m || JSON.stringify(m.stats || {}) !== JSON.stringify(st) || m.share !== D.S.set.share) { const b = myDoc(); b.stats = st; b.share = D.S.set.share; commit(b); }
  },
  live() { if (D.cur === 'community') D.rerender(); },
  acts: {
    kind: el => { cpKind = el.dataset.k; D.rerender(); },
    post: () => { const t = cpDraft.trim(); if (!t) { D.toast('Write something first'); return; } const b = myDoc(); b.posts = (b.posts || []).concat({ id: D.uid(), t: Date.now(), kind: cpKind, text: t.slice(0, 280) }).slice(-30); cpDraft = ''; commit(b); D.toast('Posted'); D.rerender(); },
    pDel: el => { const b = myDoc(); b.posts = b.posts.filter(p => p.id !== el.dataset.id); commit(b); D.rerender(); },
    cheer: el => { const b = myDoc(); const k = el.dataset.k; b.cheers = b.cheers || []; if (b.cheers.includes(k)) b.cheers = b.cheers.filter(x => x !== k); else b.cheers = b.cheers.concat(k).slice(-300); commit(b); D.rerender(); },
    chJoin: el => { const c = el.dataset.c; if (D.db && D.me) { const b = myDoc(); b.ch = b.ch || {}; b.ch[c] = []; commit(b); } else { D.S.challenges[c] = []; D.save(); } D.toast('Joined'); D.rerender(); },
    chLeave: el => { const c = el.dataset.c; if (D.db && D.me) { const b = myDoc(); delete b.ch[c]; commit(b); } else { delete D.S.challenges[c]; D.save(); } D.rerender(); },
    chDone: el => { const c = el.dataset.c, k = D.td(); const tog = a => a.includes(k) ? a.filter(x => x !== k) : a.concat(k).filter(x => x >= D.addDays(k, -60)); if (D.db && D.me) { const b = myDoc(); b.ch[c] = tog(b.ch[c] || []); commit(b); } else { D.S.challenges[c] = tog(D.S.challenges[c] || []); D.save(); } D.rerender(); },
    nudge: () => { const b = myDoc(); if (!b.partner) return; b.posts = (b.posts || []).concat({ id: D.uid(), t: Date.now(), kind: 'nudge', to: b.partner, text: 'Thinking of you. You\'ve got this! One small step today.' }).slice(-30); commit(b); D.toast('Encouragement sent'); D.rerender(); }
  },
  chg: {
    partner: el => { const b = myDoc(); b.partner = el.value || null; commit(b); D.rerender(); },
    share: el => { D.S.set.share = el.checked; D.save(); D.rerender(); }
  },
  inp: { draft: el => { cpDraft = el.value; const s = el.closest('.card').querySelector('.small'); if (s) s.textContent = (280 - cpDraft.length) + ' characters left · visible to everyone on this page'; } }
};

/* ================= AI COACH ================= */
let busy = false, ctrl = null, cDraft = '';
D.askCoach = p => { D.coachPending = p; D.go('coach'); };
D.ctx = () => {
  const S = D.S, p = Object.assign(D.defPlan(), S.plan || {}), t = D.targets(), sd = D.sleepDebt();
  const L7 = D.lastN(7).map(D.daily); const avg = f => { const v = L7.map(f).filter(x => x != null); return v.length ? D.round(v.reduce((a, b) => a + b, 0) / v.length, 1) : 'no data'; };
  const ws = D.weekStart(D.td()); const mins = S.acts.filter(a => a.d >= ws).reduce((a, x) => a + (x.int === 's' ? 0 : x.min * (x.int === 'v' ? 2 : 1)), 0);
  const tags = Object.keys(S.journal).sort().slice(-7).flatMap(d => S.journal[d].tags || []);
  const today = (S.food[D.td()] || []).reduce((a, x) => ({ k: a.k + x.kcal, p: a.p + x.p }), { k: 0, p: 0 });
  return [`Name: ${S.set.name || 'not given'}. Goals: ${(S.goalsPicked || []).join(', ') || 'not set'}. Units: ${S.set.units}.`,
  `Profile: ${S.prof.sex === 'm' ? 'male' : 'female'}, age ${S.prof.age}, ${S.prof.h} cm, ${S.prof.w} kg, activity factor ${S.prof.act}, goal ${S.prof.goal}. Targets: ${t.kcal} kcal, protein ${t.pLo}-${t.pHi} g, fibre ${t.fiber} g.`,
  `Routine: wakes ${p.wake}, sleep target ${p.sleepH} h, bedtime ${D.hhmm(D.bedMin())}, chronotype ${['early', 'intermediate', 'late'][p.chrono]}, work ${p.ws}-${p.we}, prefers exercise ${p.ex}, life stage ${p.life}.`,
  `Habits: ${S.habits.filter(h => !h.archived).map(h => `${h.name} (${h.type === 'quit' ? 'quitting, ' + D.H.streak(h) + ' days clean' : D.H.rate(h) + '% last 30 days, streak ' + D.H.streak(h)})`).join('; ') || 'none'}.`,
  `Last 7 days: avg sleep ${avg(r => r.sleep)} h, sleep quality ${avg(r => r.q)}/5, sleep debt ${D.round(sd.debt / 60, 1)} h, habits ${avg(r => r.hab == null ? null : r.hab * 100)}%, mood ${avg(r => r.mood)}/5, energy ${avg(r => r.energy)}/5, steps ${avg(r => r.steps)}, water ${avg(r => r.water)} glasses, screen ${avg(r => r.screen)} min. Active minutes this week: ${mins}.`,
  `Today so far: ${Math.round(today.k)} kcal, ${Math.round(today.p)} g protein logged. Tasks today: ${(S.tasks[D.td()] || []).map(x => x.t + (x.done ? ' (done)' : '')).join(', ') || 'none'}. Recent journal tags: ${tags.join(', ') || 'none'}.`,
  `Goals: ${S.goals.map(g => g.t + ' (' + g.ms.filter(m => m.done).length + '/' + g.ms.length + ' milestones)').join('; ') || 'none'}. Current date and time: ${new Date().toLocaleString()}.`].join('\n');
};
const SYS = `You are Healthy Routine' wellness coach: warm, practical and concise. You help people build healthy routines for sleep, food, movement, focus, stress and habits, grounded in mainstream public-health guidance (CDC/HHS activity guidelines, AASM sleep guidance, the Dietary Guidelines). Use the person's data below to personalize advice. Prefer small, specific next steps. Keep answers under about 250 words unless asked for a plan. Use short paragraphs and simple "- " bullet lists; you may use **bold**. You are not a doctor: for symptoms, medication, pregnancy, eating disorders or mental-health crises, recommend a professional (in the US, call or text 988 in a crisis). Never give calorie targets below 1,200 kcal. You can use the tools to add habits, add tasks or change the routine, but only when the person asks for that or clearly agrees.`;
const md = D.md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#{1,3} (.+)$/gm, '<b>$1</b>').replace(/^[-*] (.+)$/gm, '<li>$1</li>').replace(/(<li>.*<\/li>\n?)+/g, m => '<ul>' + m.replace(/\n/g, '') + '</ul>').replace(/^\d+\. (.+)$/gm, '<li>$1</li>').replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
const TOOLS = () => [
  { name: 'add_habit', description: 'Add a new habit to the person\'s tracker.', inputSchema: { type: 'object', properties: { name: { type: 'string' }, category: { type: 'string', enum: ['sleep', 'meal', 'move', 'focus', 'rest', 'self'] }, cue: { type: 'string', description: 'Existing habit it follows, e.g. "finish lunch"' }, time_of_day: { type: 'string', enum: ['morning', 'afternoon', 'evening', 'any'] } }, required: ['name'] }, execute: i => { const ok = D.addHabit(String(i.name).slice(0, 80), i.category || 'self', { cue: i.cue ? String(i.cue).slice(0, 80) : '', tod: i.time_of_day || 'any' }); return ok ? 'Added habit ' + i.name : 'A habit with that name already exists'; } },
  { name: 'add_task', description: 'Add a task to the person\'s day planner for today.', inputSchema: { type: 'object', properties: { title: { type: 'string' }, time: { type: 'string', description: 'HH:MM 24-hour, optional' } }, required: ['title'] }, execute: i => { const k = D.td(); (D.S.tasks[k] = D.S.tasks[k] || []).push({ id: D.uid(), t: String(i.title).slice(0, 120), time: /^\d\d:\d\d$/.test(i.time || '') ? i.time : '', dur: 30, q: 2, done: false }); D.save(); return 'Task added'; } },
  { name: 'update_routine', description: 'Change the person\'s wake time and/or sleep target in their routine.', inputSchema: { type: 'object', properties: { wake: { type: 'string', description: 'HH:MM 24-hour' }, sleep_hours: { type: 'number', enum: [7, 7.5, 8, 8.5, 9] } } }, execute: i => { const p = D.S.plan = Object.assign(D.defPlan(), D.S.plan || {}); if (/^\d\d:\d\d$/.test(i.wake || '')) p.wake = i.wake; if ([7, 7.5, 8, 8.5, 9].includes(i.sleep_hours)) p.sleepH = i.sleep_hours; D.save(); return 'Routine updated: wake ' + p.wake + ', sleep ' + p.sleepH + ' h'; } }
];
const send = async (text) => {
  const sm = D.caps.sample; text = (text || '').trim(); if (!text || busy) return;
  if (!sm) { D.toast('The AI coach is available when Healthy Routine is available'); return; }
  const S = D.S; S.coach.push({ role: 'user', content: text }); S.coach = S.coach.slice(-30); D.save(); cDraft = '';
  busy = true; D.rerender();
  let hist = S.coach.slice(-12); while (hist.length && hist[0].role !== 'user') hist = hist.slice(1);
  const msgs = hist.map((m, i) => ({ role: m.role, content: i === 0 ? SYS + D.langNote() + '\n\nPERSON\'S DATA:\n' + D.ctx() + '\n\nMESSAGE:\n' + m.content : m.content }));
  if (hist.length > 1) msgs[msgs.length - 1] = { role: 'user', content: 'Latest data:\n' + D.ctx() + '\n\nMESSAGE:\n' + text };
  ctrl = new AbortController(); let out = '';
  try {
    const r = await sm(msgs, { signal: ctrl.signal, cache: false, tools: TOOLS(), onText: ({ text: t }) => { out = t; const b = $('#cLive'); if (b) { b.innerHTML = md(t); b.scrollIntoView({ block: 'nearest' }); } } });
    out = r.text || out;
  } catch (e) {
    out = out || (e && e.code === 'rate_limited' ? 'I\'m getting a lot of requests right now. Please try again in a minute.' : e && e.code === 'not_granted' ? 'The AI coach needs your permission to run. You can allow it the next time you send a message.' : 'Sorry, I couldn\'t answer just now. Please try again.');
  }
  busy = false; ctrl = null; S.coach.push({ role: 'assistant', content: out }); S.coach = S.coach.slice(-30); D.save(); D.rerender();
};
D.V.coach = {
  html() {
    const S = D.S, on = !!D.caps.sample;
    const quick = ['Review my week and tell me what to focus on', 'Help me fall asleep faster', 'Build me a 20-minute morning routine', 'Why do I keep skipping my habits?', 'Plan healthy meals for tomorrow', 'Give me a 15-minute workout for today', 'I feel stressed. What can I do right now?', 'Add three habits that fit my goals'];
    return `<section class="band"><div class="wrap narrow"><h1>Your AI coach</h1><p class="lead">Ask anything about sleep, food, movement, focus, stress or habits. The coach sees your Healthy Routine data to personalize answers, and can add habits, tasks or routine changes when you ask.</p>
${on ? '' : `<div class="card warn"><p style="margin:0"><b>The AI coach runs inside the assistant.</b> Open this page here while signed in to chat with it. Everything else in Healthy Routine works without it.</p></div>`}
<div class="chat" id="chat">${S.coach.length ? S.coach.map(m => `<div class="msg ${m.role}">${m.role === 'assistant' ? md(m.content) : esc(m.content)}</div>`).join('') : `<div class="msg assistant">Hi${S.set.name ? ' ' + esc(S.set.name) : ''}! I'm your Healthy Routine coach. Tell me what you'd like to improve, or pick a question below.</div>`}${busy ? '<div class="msg assistant" id="cLive">Thinking…</div>' : ''}</div>
<div class="chips" style="margin:12px 0">${quick.map(q => `<button class="chip" data-a="q" data-t="${esc(q)}" ${busy || !on ? 'disabled' : ''}>${esc(q)}</button>`).join('')}</div>
<form data-s="cSend" class="row" style="align-items:flex-end"><textarea id="cIn" data-i="cd" placeholder="Ask your coach…" style="flex:1;min-height:64px" ${on ? '' : 'disabled'}>${esc(cDraft)}</textarea><div class="row" style="flex-direction:column;gap:6px">${busy ? '<button type="button" class="btn alt" data-a="stop">Stop</button>' : `<button class="btn" ${on ? '' : 'disabled'}>Send</button>`}<button type="button" class="x" data-a="clear">Clear chat</button></div></form>
<p class="small">The coach gives general wellness guidance, not medical advice. Your messages and Healthy Routine data are sent to the assistant to generate replies.</p></div></section>`;
  },
  after() { const c = $('#chat'); if (c) c.scrollTop = c.scrollHeight; if (D.coachPending && D.caps.sample && !busy) { const p = D.coachPending; D.coachPending = null; send(p); } else if (D.coachPending && !D.caps.sample) { cDraft = D.coachPending; D.coachPending = null; const i = $('#cIn'); if (i) i.value = cDraft; } },
  caps() { if (D.cur === 'coach') D.rerender(); },
  acts: { q: el => send(el.dataset.t), stop: () => { ctrl && ctrl.abort(); }, clear: () => { D.S.coach = []; D.save(); D.rerender(); } },
  inp: { cd: el => { cDraft = el.value; } },
  sub: { cSend: () => send($('#cIn').value) }
};
document.addEventListener('keydown', e => { if (e.target.id === 'cIn' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.target.value); } });
}
