/* Differentiators: readiness, Lab, quick log + command palette, Now mode, quests, kits, freezes, sharing, reports, focus together */
{
const $ = D.$, $$ = D.$$, esc = D.esc;
const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const merge = (v, part) => { ['acts', 'chg', 'inp', 'sub'].forEach(k => { if (part[k]) D.V[v][k] = Object.assign(D.V[v][k] || {}, part[k]); }); };

/* ================= READINESS ================= */
D.ready = (k = D.td()) => {
  const S = D.S, p = Object.assign(D.defPlan(), S.plan || {}), need = p.sleepH * 60, parts = [], y = D.addDays(k, -1);
  const sl = S.sleep.find(x => x.d === k);
  if (sl) parts.push(['Last night\'s sleep', 35, D.clamp(Math.min(1, D.sleepMins(sl) / need) * 70 + (sl.q / 5) * 30, 0, 100), sl ? D.dur(D.sleepMins(sl)) + ', quality ' + sl.q + '/5' : '']);
  let debt = 0, n = 0; D.lastN(14, k).forEach((d, i) => { const e = S.sleep.find(x => x.d === d); if (e) { n++; debt += (need - D.sleepMins(e)) * (0.5 + 0.5 * i / 13); } });
  if (n >= 3) parts.push(['Sleep debt', 10, D.clamp(100 - Math.max(0, debt) / 60 * 12, 0, 100), D.dur(Math.max(0, debt))]);
  const beds = D.lastN(7, k).map(d => S.sleep.find(x => x.d === d)).filter(Boolean).map(x => { let m = D.toMin(x.bed); if (m < 720) m += 1440; return m; });
  if (beds.length >= 3) { const m = avg(beds), sd = Math.sqrt(avg(beds.map(b => (b - m) ** 2))); parts.push(['Sleep timing', 10, D.clamp(100 - sd / 1.2, 0, 100), '±' + Math.round(sd) + ' min bedtime']); }
  const md = S.moods.find(x => x.d === k) || S.moods.find(x => x.d === y);
  if (md) parts.push(['Mood and energy', 15, ((md.m || 3) + (md.e || 3)) / 10 * 100, 'mood ' + md.m + '/5, energy ' + (md.e || 3) + '/5']);
  if (S.acts.length) { const ya = S.acts.filter(a => a.d === y); const vig = ya.filter(a => a.int === 'v').reduce((s, a) => s + a.min, 0), tot = ya.reduce((s, a) => s + a.min, 0); parts.push(['Training load', 10, vig > 75 ? 65 : tot === 0 ? 75 : 100, tot ? tot + ' active min yesterday' : 'rest day yesterday']); }
  const sy = ((S.sym || {}).log || {})[k] || ((S.sym || {}).log || {})[y]; if (sy && Object.keys(sy).length) { const mx = Math.max(0, ...Object.values(sy)); parts.push(['Symptoms', 10, 100 - mx * 30, mx ? 'worst ' + mx + '/3' : 'none']); }
  const hs = S.habits.filter(h => !h.archived && h.type !== 'quit'); if (hs.length) { let sc = 0, dn = 0; D.lastN(7, y).forEach(d => hs.forEach(h => { if (h.created <= d && D.H.sched(h, d)) { sc++; if (D.H.done(h, d) || (h.frz || {})[d]) dn++; } })); if (sc) parts.push(['Habit momentum', 10, dn / sc * 100, Math.round(dn / sc * 100) + '% last 7 days']); }
  if (!parts.length) return null;
  const w = parts.reduce((a, q) => a + q[1], 0), score = Math.round(parts.reduce((a, q) => a + q[1] * q[2], 0) / w);
  const band = score >= 85 ? ['Primed', 'A great day for your hardest workout and your deepest work.', 'var(--c-move)'] : score >= 70 ? ['Good to go', 'Normal training and two focused work blocks.', 'var(--c-focus)'] : score >= 50 ? ['Take it steady', 'Keep exercise moderate, plan one focus block, and get to bed on time.', 'var(--sun)'] : ['Recover', 'Go easy: a gentle walk, daylight, water and an early night. Postpone hard training.', 'var(--c-rest)'];
  return { score, parts, band, conf: sl ? (parts.length >= 4 ? 'High' : 'Medium') : 'Low' };
};
D.readyRing = (r, size = 120) => { const c = 2 * Math.PI * 46, f = r ? r.score / 100 : 0; return `<svg viewBox="0 0 110 110" width="${size}" height="${size}" role="img" aria-label="Readiness ${r ? r.score : 'unknown'}"><circle cx="55" cy="55" r="46" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="55" cy="55" r="46" fill="none" stroke="${r ? r.band[2] : 'var(--line)'}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 55 55)"/><text x="55" y="62" text-anchor="middle" font-family="Outfit" font-weight="800" font-size="30" fill="currentColor">${r ? r.score : '–'}</text></svg>`; };
D.readyCard = () => { const r = D.ready(); return `<div class="card span2 readycard"><div class="readyin">${D.readyRing(r, 128)}<div><h3 style="margin:0">Readiness: ${r ? esc(r.band[0]) : 'not enough data yet'}</h3><p style="margin:4px 0 8px">${r ? esc(r.band[1]) : 'Log last night\'s sleep and a mood check-in to get your daily readiness score.'}</p>${r ? `<p class="small" style="margin:0">Confidence: ${r.conf}. Built from ${r.parts.length} signals. <a href="#lab">See the trend</a></p>` : ''}</div></div>
${r ? `<div class="rparts">${r.parts.map(q => `<div><span>${esc(q[0])}</span>${D.bar(q[2], q[2] >= 70 ? 'var(--c-move)' : q[2] >= 50 ? 'var(--sun)' : 'var(--c-rest)')}<em>${esc(q[3])}</em></div>`).join('')}</div>` : ''}</div>`; };

/* ================= WHAT WORKS FOR YOU ================= */
D.effects = () => {
  const S = D.S, L = D.lastN(120), out = [];
  const nextSleep = d => { const e = S.sleep.find(x => x.d === D.addDays(d, 1)); return e ? D.sleepMins(e) / 60 : null; };
  const mood = d => { const m = S.moods.find(x => x.d === d); return m ? m.m : null; }, energy = d => { const m = S.moods.find(x => x.d === d); return m ? m.e : null; };
  const M = [['sleep', nextSleep, 0.33], ['mood', mood, 0.4], ['energy', energy, 0.4]];
  const cmp = (name, flag) => M.forEach(([key, met, sc]) => { const a = [], b = []; L.forEach(d => { const f = flag(d); if (f == null) return; const v = met(d); if (v == null) return; (f ? a : b).push(v); }); if (a.length < 4 || b.length < 4) return; const ma = avg(a), mb = avg(b), diff = ma - mb; if (Math.abs(diff) / sc >= 0.5) out.push({ name, key, diff, ma, mb, na: a.length, nb: b.length, w: Math.abs(diff) / sc }); });
  S.habits.filter(h => !h.archived).forEach(h => cmp((h.type === 'quit' ? 'stay clean from ' : '') + h.name, d => d < h.created || !D.H.sched(h, d) ? null : D.H.done(h, d)));
  cmp('are active for 20+ minutes', d => { const a = S.acts.filter(x => x.d === d).reduce((s, x) => s + x.min, 0); return S.acts.length ? a >= 20 : null; });
  cmp('reach your step goal', d => S.steps[d] == null ? null : S.steps[d] >= S.stepGoal);
  cmp('have caffeine after 2 pm', d => { const c = (S.caff || {})[d]; return c && c.length ? c.some(x => x.t >= '14:00') : null; });
  cmp('go over your screen-time limit', d => S.screen[d] == null ? null : S.screen[d] > S.screenGoal);
  cmp('drink your water goal', d => S.water[d] == null ? null : S.water[d] >= S.waterGoal);
  cmp('meditate or do a routine', d => Object.values(S.rlog || {}).some(l => l.includes(d)) ? true : (Object.keys(S.rlog || {}).length ? false : null));
  return out.sort((a, b) => b.w - a.w).slice(0, 10);
};
const effText = e => { const up = e.diff > 0; const v = e.key === 'sleep' ? D.dur(Math.abs(e.diff) * 60) + (up ? ' more' : ' less') + ' sleep that night' : D.round(Math.abs(e.diff), 1) + (D.round(Math.abs(e.diff), 1) === 1 ? ' point ' : ' points ') + (up ? 'higher' : 'lower') + ' ' + e.key + ' (out of 5)'; return `On days you <b>${esc(e.name)}</b>, you get <b>${v}</b> <span class="small">(${e.key === 'sleep' ? D.round(e.ma, 1) + ' h vs ' + D.round(e.mb, 1) + ' h' : D.round(e.ma, 1) + ' vs ' + D.round(e.mb, 1)}; ${e.na} vs ${e.nb} days)</span>`; };

/* ================= EXPERIMENTS ================= */
const METRICS = { sleep: ['Hours of sleep', d => { const e = D.S.sleep.find(x => x.d === d); return e ? D.sleepMins(e) / 60 : null; }, ' h'], sleepq: ['Sleep quality (1–5)', d => { const e = D.S.sleep.find(x => x.d === d); return e ? e.q : null; }, ''], mood: ['Mood (1–5)', d => { const m = D.S.moods.find(x => x.d === d); return m ? m.m : null; }, ''], energy: ['Energy (1–5)', d => { const m = D.S.moods.find(x => x.d === d); return m ? m.e : null; }, ''], steps: ['Steps', d => D.S.steps[d] ?? null, ''], ready: ['Readiness score', d => { const r = D.ready(d); return r ? r.score : null; }, ''] };
const EXT = [['No caffeine after noon', 'sleepq'], ['10-minute walk after lunch', 'energy'], ['Phone charges outside the bedroom', 'sleep'], ['5 minutes of meditation each morning', 'mood'], ['Lights out 30 minutes earlier', 'energy'], ['No alcohol on weeknights', 'sleepq'], ['Morning daylight within 30 minutes of waking', 'mood']];
const expRes = x => { const f = METRICS[x.metric][1]; const base = D.lastN(x.days, D.addDays(x.start, -1)).map(f).filter(v => v != null); const end = D.addDays(x.start, x.days - 1); const run = []; for (let i = 0; i < x.days; i++) { const d = D.addDays(x.start, i); if (d > D.td()) break; const v = f(d); if (v != null) run.push(v); } const done = D.td() > end; const adh = Object.keys(x.kept || {}).length; return { base, run, done, end, adh, diff: base.length && run.length ? avg(run) - avg(base) : null, day: Math.min(x.days, Math.round((D.parse(D.td()) - D.parse(x.start)) / 864e5) + 1) }; };

/* ================= LAB VIEW ================= */
D.V.lab = {
  html() {
    const S = D.S; S.exps = S.exps || []; S.elog = S.elog || [];
    const R = D.lastN(30).map(d => [d, D.ready(d)]); const eff = D.effects();
    const hrs = Array.from({ length: 18 }, (_, i) => i + 6).map(h => { const v = S.elog.filter(e => e.h === h).map(e => e.v); return [h, v.length ? avg(v) : 0, v.length]; });
    return `<section class="band"><div class="wrap"><h1>Lab: what works for you</h1><p class="lead">Healthy Routine connects everything you log to find what genuinely helps <i>you</i>, then lets you test ideas with simple two-week experiments.</p>
${D.jumps([['lr', 'Readiness trend'], ['lw', 'What works for you'], ['le', 'Experiments'], ['lp', 'Your energy pattern']])}
<div class="card" id="lr" style="margin-top:18px"><h2>Readiness, last 30 days</h2><div class="fig" id="rdFig" style="min-height:220px">${R.filter(r => r[1]).length < 2 ? '<p class="small">Log sleep and mood for a few days to see your readiness trend.</p>' : ''}</div><p class="small">Readiness combines last night's sleep, sleep debt, bedtime consistency, mood and energy, yesterday's training load, symptoms and habit momentum, weighted by how much each matters.</p></div>
<div class="card" id="lw" style="margin-top:22px"><h2>What works for you</h2>${eff.length ? `<ul class="eff">${eff.map(e => `<li class="${e.diff > 0 === (e.name.includes('caffeine') || e.name.includes('over your screen')) ? 'neg' : 'pos'}">${effText(e)}</li>`).join('')}</ul><p class="small">Comparisons across up to 120 days. These are personal patterns, not proof of cause: test the promising ones with an experiment below.</p>` : '<p>Not enough data yet. After a couple of weeks of logging habits, sleep and mood, Healthy Routine will show which habits make the biggest difference to your sleep, mood and energy.</p>'}</div>
<div class="card" id="le" style="margin-top:22px"><h2>Experiments</h2><p class="small">Pick one change and one outcome. Healthy Routine compares the experiment period with the same number of days just before it.</p>
${S.exps.slice().reverse().map(x => { const r = expRes(x), m = METRICS[x.metric]; return `<div class="exp"><div class="row sb"><b>${esc(x.name)}</b><span class="tag">${r.done ? 'Finished' : 'Day ' + Math.max(1, r.day) + ' of ' + x.days}</span></div><p class="small" style="margin:2px 0">Measuring ${m[0].toLowerCase()} · followed the change on ${r.adh} day(s) · started ${D.day(x.start)}</p>${D.bar(Math.max(0, r.day) / x.days * 100, 'var(--c-sleep)')}
<p>${r.diff == null ? 'Results appear once there\'s data in both periods.' : `Before: <b>${D.round(avg(r.base), 1)}${m[2]}</b> (${r.base.length} days) → During: <b>${D.round(avg(r.run), 1)}${m[2]}</b> (${r.run.length} days). ${r.done ? (Math.abs(r.diff) < 0.15 * (x.metric === 'steps' ? 5000 : x.metric === 'ready' ? 60 : 3) ? 'No clear change.' : r.diff > 0 ? 'It looks like this helped.' : 'It looks like this didn\'t help.') : 'Keep going.'}`}</p>
<div class="row">${!r.done ? `<button class="btn sm ${(x.kept || {})[D.td()] ? 'alt' : ''}" data-a="exKeep" data-id="${x.id}">${(x.kept || {})[D.td()] ? 'Followed today ✓' : 'I followed it today'}</button>` : ''}<button class="x" data-a="exDel" data-id="${x.id}">Delete</button></div></div>`; }).join('')}
<form data-s="exAdd" class="g2" style="gap:10px;margin-top:12px"><div><label for="exN">Change to test</label><input id="exN" required list="exL" placeholder="No caffeine after noon"><datalist id="exL">${EXT.map(e => `<option>${e[0]}</option>`).join('')}</datalist></div><div><label for="exM">Outcome to measure</label><select id="exM">${Object.keys(METRICS).map(k => `<option value="${k}">${METRICS[k][0]}</option>`).join('')}</select></div><div><label for="exD">Length</label><select id="exD"><option value="7">7 days</option><option value="14" selected>14 days</option><option value="21">21 days</option></select></div><div style="align-self:end"><button class="btn">Start experiment</button></div></form>
<div class="chips" style="margin-top:10px">${EXT.map((e, i) => `<button class="chip" data-a="exTpl" data-i="${i}">${esc(e[0])} → ${METRICS[e[1]][0].split(' (')[0].toLowerCase()}</button>`).join('')}</div></div>
<div class="card" id="lp" style="margin-top:22px"><h2>Your real energy pattern</h2><p class="small">Log your energy a few times a day from the Today page. Over time this shows your personal peaks and dips, which may differ from the general forecast.</p>
${S.elog.length >= 3 ? D.cols(hrs.map(h => [(h[0] % 12 || 12) + (h[0] < 12 ? 'a' : 'p'), h[1], h[2] ? D.round(h[1], 1) : '', 'var(--c-focus)']), 5, { h: 160 }) : '<p>No energy check-ins yet.</p>'}
<div class="row"><span class="small">Log now:</span>${[1, 2, 3, 4, 5].map(v => `<button class="chip" data-a="eLog" data-v="${v}">${['', 'Drained', 'Tired', 'Steady', 'Good', 'High'][v]}</button>`).join('')}</div></div>
</div></section>`;
  },
  after() { const el = $('#rdFig'); if (!el) return; const R = D.lastN(30).map((d, i) => [i, D.ready(d)]).filter(r => r[1]); if (R.length < 2) return; const L = D.lastN(30); D.lineChart(el, [{ pts: R.map(r => [r[0], r[1].score]), color: 'var(--c-focus)', dots: true, area: true }], { xmin: 0, xmax: 29, ymin: 0, ymax: 100, yticks: [0, 50, 70, 85, 100], xticks: [[0, D.day(L[0])], [15, D.day(L[15])], [29, 'Today']], hlines: [[70, 'var(--c-move)', 'Good']], label: 'Readiness trend' }); },
  acts: {
    exKeep: el => { const x = D.S.exps.find(e => e.id === el.dataset.id); x.kept = x.kept || {}; if (x.kept[D.td()]) delete x.kept[D.td()]; else x.kept[D.td()] = 1; D.save(); D.rerender(); },
    exDel: el => { D.S.exps = D.S.exps.filter(e => e.id !== el.dataset.id); D.save(); D.rerender(); },
    exTpl: el => { const t = EXT[+el.dataset.i]; $('#exN').value = t[0]; $('#exM').value = t[1]; },
    eLog: el => D.logEnergy(+el.dataset.v)
  },
  sub: { exAdd: () => { D.S.exps.push({ id: D.uid(), name: $('#exN').value.trim(), metric: $('#exM').value, days: +$('#exD').value, start: D.td(), kept: {} }); D.save(); D.toast('Experiment started'); D.rerender(); } }
};
D.logEnergy = v => { const S = D.S; S.elog = S.elog || []; const n = new Date(); S.elog.push({ d: D.td(), h: n.getHours(), v }); if (S.elog.length > 2000) S.elog = S.elog.slice(-2000); const m = S.moods.find(x => x.d === D.td()); if (m) m.e = v; else S.moods.push({ d: D.td(), m: 3, e: v, g: '' }); D.save(); D.toast('Energy logged'); D.rerender(); };

/* ================= QUESTS ================= */
D.quests = () => {
  const S = D.S, ws = D.weekStart(D.td()), days = Array.from({ length: 7 }, (_, i) => D.addDays(ws, i)).filter(d => d <= D.td()); const Q = [];
  const sl = S.sleep.filter(x => x.d >= ws), avgS = sl.length ? avg(sl.map(D.sleepMins)) / 60 : 0;
  const mins = S.acts.filter(a => a.d >= ws).reduce((a, x) => a + (x.int === 's' ? 0 : x.min * (x.int === 'v' ? 2 : 1)), 0);
  const hs = S.habits.filter(h => !h.archived && h.type !== 'quit');
  const perfect = days.filter(d => { const L = hs.filter(h => D.H.sched(h, d) && h.created <= d); return L.length && L.every(h => D.H.done(h, d)); }).length;
  const water = days.filter(d => (S.water[d] || 0) >= S.waterGoal).length, jr = days.filter(d => S.journal[d]).length, rt = days.filter(d => Object.values(S.rlog || {}).some(l => l.includes(d))).length;
  Q.push(avgS && avgS < 7 ? ['sleep7', 'Log 4 nights of 7+ hours', S.sleep.filter(x => x.d >= ws && D.sleepMins(x) >= 420).length, 4] : ['sleeplog', 'Log your sleep 5 times', sl.length, 5]);
  Q.push(['move150', 'Reach 150 active minutes', Math.min(mins, 150), 150]);
  Q.push(hs.length ? ['perfect3', 'Complete every habit on 3 days', perfect, 3] : ['habit1', 'Add your first habit', S.habits.length ? 1 : 0, 1]);
  Q.push(['water4', 'Hit your water goal on 4 days', water, 4]);
  Q.push(jr < rt ? ['journal3', 'Journal on 3 days', jr, 3] : ['routine3', 'Complete a routine on 3 days', rt, 3]);
  S.qdone = S.qdone || {}; const done = S.qdone[ws] = S.qdone[ws] || [];
  Q.forEach(q => { if (q[2] >= q[3] && !done.includes(q[0])) { done.push(q[0]); D.save(); D.toast('Quest complete: ' + q[1] + ' · +50 XP', true); } });
  return Q;
};
D.questCard = () => { const Q = D.quests(); return `<div class="card"><div class="row sb"><h3>This week's quests</h3><span class="small">+50 XP each</span></div>${Q.map(q => `<div class="quest ${q[2] >= q[3] ? 'ok' : ''}"><span>${esc(q[1])}</span><em>${Math.min(q[2], q[3])}/${q[3]}</em>${D.bar(q[2] / q[3] * 100, q[2] >= q[3] ? 'var(--c-move)' : 'var(--sun)')}</div>`).join('')}</div>`; };

/* ================= AI BRIEFING ================= */
let briefing = false;
D.briefCard = () => { const S = D.S, b = S.brief && S.brief.d === D.td() ? S.brief.text : null; const on = !!D.caps.sample;
  return `<div class="card span2"><div class="row sb"><h3>Your daily briefing</h3>${on ? `<button class="btn sm alt" data-a="brief" ${briefing ? 'disabled' : ''}>${b ? 'Refresh' : 'Generate'}</button>` : ''}</div><div id="briefOut">${briefing ? '<p class="small">Writing your briefing…</p>' : b ? (D.md ? D.md(b) : esc(b)) : on ? '<p class="small">A short AI briefing for today: your readiness, top priorities and one tip, based on everything you\'ve logged.</p>' : '<p class="small">Open Healthy Routine here to get a personalized AI briefing each day.</p>'}</div></div>`; };
merge('today', { acts: { brief: async () => { const sm = D.caps.sample; if (!sm || briefing) return; briefing = true; D.rerender(); const r = D.ready(); let out = ''; try { const res = await sm('You are Healthy Routine\' wellness coach. Write a warm, specific morning briefing of at most 110 words for this person: one line on their readiness, then 3 short bullet priorities for today drawn from their routine, tasks and habits, then one practical tip. Use "- " bullets and **bold** sparingly. No medical advice.' + D.langNote() + '\n\nREADINESS: ' + (r ? r.score + ' (' + r.band[0] + ')' : 'unknown') + '\n\nDATA:\n' + D.ctx(), { modelTier: 'quick', onText: ({ text }) => { const o = $('#briefOut'); if (o) o.innerHTML = D.md ? D.md(text) : esc(text); } }); out = res.text; } catch (e) { out = ''; D.toast('Couldn\'t generate a briefing right now'); } briefing = false; if (out) { D.S.brief = { d: D.td(), text: out }; D.save(); } D.rerender(); }, eNow: el => D.logEnergy(+el.dataset.v), now: () => D.nowMode(), kitGo: () => D.go('plan') } });
D.langNote = () => D.S.set.lang ? ' Always reply in ' + D.S.set.lang + '.' : '';

/* ================= STARTER KITS ================= */
D.KITS = [
['Better sleep', 'Rebuild a steady sleep rhythm.', {}, [['Same wake time daily', 'sleep'], ['No screens in bed', 'sleep'], ['Morning sunlight 10 min', 'self']], [5], 'sleep'],
['Energy and focus', 'For busy professionals who want sharper days.', { ex: 'am' }, [['Plan top 3 tasks', 'focus'], ['90-min deep work block', 'focus'], ['Walk after lunch', 'move']], [2, 3], 'digital'],
['Get moving', 'From mostly sitting to active.', {}, [['Walk 7,000+ steps', 'move'], ['Strength training', 'move', { freq: { kind: 'weekly', n: 2, days: [1, 4] } }], ['Stretch 5 minutes', 'move']], [4], 'move'],
['Eat real food', 'Simple, sustainable healthy eating.', {}, [['Protein at breakfast', 'meal'], ['5 servings of fruit and veg', 'meal', { target: 5, unit: 'servings' }], ['Drink water', 'meal', { target: 8, unit: 'glasses' }]], [6], 'food'],
['Calm and resilient', 'Less stress, more steadiness.', {}, [['Meditate 5 minutes', 'rest'], ['Gratitude journal', 'rest'], ['Time in nature', 'rest']], [5], 'mind'],
['Exam season', 'Study well without burning out.', { life: 'student', wake: '07:30' }, [['Study block with active recall', 'focus', { target: 2, unit: 'blocks' }], ['Same wake time daily', 'sleep'], ['Walk 20 minutes', 'move']], [2], 'digital'],
['New parent', 'Gentle basics for a demanding season.', { life: 'parent' }, [['Rest when the baby sleeps', 'sleep'], ['Water with every feed', 'meal'], ['10 minutes outside', 'self']], [7], null],
['Burnout recovery', 'Boundaries, rest and recovery first.', {}, [['Shut down work at a set time', 'focus'], ['One restorative activity', 'rest'], ['Lights out by bedtime', 'sleep']], [3, 5], 'mind']
];
D.applyKit = i => { const k = D.KITS[i], S = D.S; S.plan = Object.assign(D.defPlan(), S.plan || {}, k[2]); let n = 0;
  k[3].forEach(h => { if (!S.habits.some(x => x.name.toLowerCase() === h[0].toLowerCase() && !x.archived)) { S.habits.push(D.newHabit(h[0], h[1], h[2] || {})); n++; } });
  S.routines = S.routines || []; k[4].forEach(ri => { if (!S.routines.some(r => r.n === D.C.ROUTINES[ri][0])) { S.routines.push(D.tplRoutine(ri)); n++; } });
  if (k[5]) { S.pstart = S.pstart || {}; S.pstart[k[5]] = S.pstart[k[5]] || D.td(); }
  D.save(); D.toast(k[0] + ' kit added: ' + n + ' new items', true); D.rerender(); };
D.kitsHtml = () => `<div class="card" id="kits" style="margin-top:28px"><h2>Starter kits</h2><p class="small">One tap sets up habits, routines and a program that work together for a goal.</p><div class="grid">${D.KITS.map((k, i) => `<div class="kit"><h3>${esc(k[0])}</h3><p class="small">${esc(k[1])}</p><p class="small" style="margin:0 0 8px">${k[3].map(h => esc(h[0])).join(' · ')}${k[4].length ? ' · routine: ' + k[4].map(r => esc(D.C.ROUTINES[r][0])).join(', ') : ''}</p><button class="btn sm" data-a="kit" data-i="${i}">Add this kit</button></div>`).join('')}</div></div>`;
merge('plan', { acts: { kit: el => D.applyKit(+el.dataset.i) } });

/* ================= STREAK FREEZES + VACATION ================= */
D.onVac = k => (D.S.vac || []).some(v => k >= v.f && k <= v.t);
D.freezeHtml = () => { const S = D.S; const y = D.addDays(D.td(), -1); const miss = S.habits.filter(h => !h.archived && h.type !== 'quit' && h.freq.kind !== 'weekly' && D.H.sched(h, y) && !D.H.done(h, y) && !(h.frz || {})[y] && h.created <= y);
  return `<div class="card"><h2>Streak protection</h2><p class="small">Life happens. Use a streak freeze to protect a streak after a missed day, or pause everything with vacation mode.</p><p><b>${S.freezes || 0}</b> streak freeze(s) · ${D.coins()} coins</p><div class="row"><button class="btn sm ${D.coins() >= 100 ? '' : 'alt'}" data-a="buyFrz" ${D.coins() >= 100 ? '' : 'disabled'}>Buy a freeze (100 coins)</button></div>
${miss.length && (S.freezes || 0) > 0 ? `<p class="lab">Missed yesterday</p>${miss.map(h => `<div class="frow"><span>${esc(h.name)}</span><em></em><button class="btn sm alt" data-a="useFrz" data-id="${h.id}">Use a freeze</button></div>`).join('')}` : ''}
<p class="lab">Vacation mode</p><form data-s="vacAdd" class="row"><input type="date" id="vF" value="${D.td()}" aria-label="From" style="width:160px"><input type="date" id="vT" value="${D.addDays(D.td(), 6)}" aria-label="To" style="width:160px"><button class="btn sm alt">Pause habits</button></form>
${(S.vac || []).filter(v => v.t >= D.td()).map((v, i) => `<p class="small">Paused ${D.day(v.f)} to ${D.day(v.t)} <button class="x" data-a="vacDel" data-f="${v.f}">Cancel</button></p>`).join('')}</div>`; };
merge('habits', { acts: {
  buyFrz: () => { if (D.coins() < 100) return; D.S.coins.spent += 100; D.S.freezes = (D.S.freezes || 0) + 1; D.save(); D.toast('Streak freeze ready'); D.rerender(); },
  useFrz: el => { const h = D.S.habits.find(x => x.id === el.dataset.id); if (!h || !(D.S.freezes > 0)) return; h.frz = h.frz || {}; h.frz[D.addDays(D.td(), -1)] = 1; D.S.freezes--; D.save(); D.toast('Streak protected'); D.rerender(); },
  vacDel: el => { D.S.vac = (D.S.vac || []).filter(v => v.f !== el.dataset.f); D.save(); D.rerender(); }
}, sub: { vacAdd: () => { const f = $('#vF').value, t = $('#vT').value; if (!f || !t || t < f) { D.toast('Check the dates'); return; } (D.S.vac = D.S.vac || []).push({ f, t }); D.save(); D.toast('Vacation mode set. Enjoy your break'); D.rerender(); } } });

/* ================= YEAR IN PIXELS + MONTHLY REVIEW + SHARE CARD ================= */
let pxMode = 'mood';
D.pixelsHtml = () => { const S = D.S, y = new Date().getFullYear(); const start = D.dkey(new Date(y, 0, 1)); const col = d => { if (d > D.td()) return 'var(--bg)'; if (pxMode === 'mood') { const m = S.moods.find(x => x.d === d); return m ? ['', '#e85d9b', '#ff8a4c', '#ffc533', '#7fd39b', '#1fb37a'][m.m] : 'var(--line)'; } const r = D.daily(d); return r.hab == null ? 'var(--line)' : `color-mix(in srgb,var(--c-move) ${Math.round(r.hab * 100)}%,var(--line))`; };
  const first = new Date(y, 0, 1).getDay(); let cells = ''; for (let i = 0; i < first; i++) cells += '<i style="visibility:hidden"></i>'; for (let i = 0; i < 366; i++) { const d = D.addDays(start, i); if (D.parse(d).getFullYear() !== y) break; cells += `<i title="${D.day(d)}" style="background:${col(d)}"></i>`; }
  return `<div class="card" style="margin-top:22px"><div class="row sb"><h2 style="margin:0">${y} in pixels</h2><div class="chips"><button class="chip ${pxMode === 'mood' ? 'sel' : ''}" data-a="px" data-m="mood">Mood</button><button class="chip ${pxMode === 'hab' ? 'sel' : ''}" data-a="px" data-m="hab">Habits</button></div></div><div class="pixels">${cells}</div>${pxMode === 'mood' ? '<div class="legend">' + ['Rough', 'Low', 'Okay', 'Good', 'Great'].map((m, i) => `<span><i class="dot" style="background:${['#e85d9b', '#ff8a4c', '#ffc533', '#7fd39b', '#1fb37a'][i]}"></i>${m}</span>`).join('') + '</div>' : '<p class="small">Darker green: more habits done.</p>'}</div>`; };
D.monthStats = (y, m) => { const S = D.S; const days = []; for (let d = new Date(y, m, 1); d.getMonth() === m && D.dkey(d) <= D.td(); d.setDate(d.getDate() + 1)) days.push(D.dkey(d)); const R = days.map(D.daily);
  const sl = R.filter(r => r.sleep != null), md = R.filter(r => r.mood != null); const checks = S.habits.reduce((a, h) => a + days.filter(d => h.type !== 'quit' && D.H.done(h, d)).length, 0);
  const top = S.habits.filter(h => h.type !== 'quit').map(h => [h.name, days.filter(d => D.H.done(h, d)).length]).sort((a, b) => b[1] - a[1])[0];
  const tags = {}; days.forEach(d => ((S.journal[d] || {}).tags || []).forEach(t => tags[t] = (tags[t] || 0) + 1)); const tt = Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 3).map(t => t[0]);
  const best = md.length ? md.slice().sort((a, b) => b.mood - a.mood || (b.hab || 0) - (a.hab || 0))[0] : null;
  return { days: days.length, checks, sleep: sl.length ? avg(sl.map(r => r.sleep)) : null, mood: md.length ? avg(md.map(r => r.mood)) : null, act: R.reduce((a, r) => a + r.act, 0), steps: R.reduce((a, r) => a + (r.steps || 0), 0), routines: Object.values(S.rlog || {}).reduce((a, l) => a + l.filter(d => days.includes(d)).length, 0), journal: days.filter(d => S.journal[d]).length, top, tags: tt, best: best && best.d };
};
D.reviewHtml = (y, m) => { const s = D.monthStats(y, m); const name = new Date(y, m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  return `<div class="card wrapped" style="margin-top:22px"><h2>${name}: your month in review</h2>${s.days ? `<div class="wgrid"><div><b>${s.checks}</b><span>habit check-ins</span></div><div><b>${s.sleep ? D.dur(s.sleep * 60) : '–'}</b><span>average sleep</span></div><div><b>${s.act}</b><span>active minutes</span></div><div><b>${s.steps ? s.steps.toLocaleString() : '–'}</b><span>steps</span></div><div><b>${s.mood ? D.round(s.mood, 1) + '/5' : '–'}</b><span>average mood</span></div><div><b>${s.routines}</b><span>routines completed</span></div><div><b>${s.journal}</b><span>journal entries</span></div><div><b>${s.top && s.top[1] ? esc(s.top[0]) : '–'}</b><span>most consistent habit</span></div></div>${s.tags.length ? `<p>You most often felt: <b>${s.tags.map(esc).join(', ')}</b>.</p>` : ''}${s.best ? `<p>Your best day: <b>${D.day(s.best)}</b>.</p>` : ''}<div class="row"><button class="btn" data-a="shareImg" data-y="${y}" data-m="${m}">Save share card (PNG)</button><button class="btn alt" data-a="shareTxt" data-y="${y}" data-m="${m}">Copy summary</button></div>` : '<p class="small">Nothing logged this month yet.</p>'}</div>`; };
D.shareCard = async (y, m) => { const s = D.monthStats(y, m); const c = document.createElement('canvas'); c.width = c.height = 1080; const g = c.getContext('2d');
  g.fillStyle = '#2f5bea'; g.fillRect(0, 0, 1080, 1080); g.fillStyle = '#ffc533'; g.beginPath(); g.arc(930, 150, 90, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = '800 74px Outfit, Arial, sans-serif'; g.fillText('My month', 80, 200); g.font = '500 40px Inter, Arial, sans-serif'; g.fillStyle = '#dbe3ff'; g.fillText(new Date(y, m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), 80, 260);
  const rows = [['Habit check-ins', String(s.checks)], ['Average sleep', s.sleep ? D.dur(s.sleep * 60) : '–'], ['Active minutes', String(s.act)], ['Routines done', String(s.routines)], ['Average mood', s.mood ? D.round(s.mood, 1) + ' / 5' : '–'], ['Top habit', s.top && s.top[1] ? s.top[0].slice(0, 26) : '–']];
  rows.forEach((r, i) => { const yy = 380 + i * 105; g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(80, yy - 62, 920, 88); g.fillStyle = '#dbe3ff'; g.font = '500 34px Inter, Arial, sans-serif'; g.fillText(r[0], 110, yy); g.fillStyle = '#fff'; g.font = '800 44px Outfit, Arial, sans-serif'; g.textAlign = 'right'; g.fillText(r[1], 970, yy); g.textAlign = 'left'; });
  g.fillStyle = '#fff'; g.font = '700 34px Outfit, Arial, sans-serif'; g.fillText('Healthy Routine · build a better day', 80, 1020);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); D.download('my-healthiest-habits-month.png', blob); };
merge('calendar', { acts: { px: el => { pxMode = el.dataset.m; D.rerender(); }, shareImg: el => D.shareCard(+el.dataset.y, +el.dataset.m), shareTxt: el => { const s = D.monthStats(+el.dataset.y, +el.dataset.m); D.copy(`My month with Healthy Routine: ${s.checks} habit check-ins, ${s.sleep ? D.dur(s.sleep * 60) : '–'} average sleep, ${s.act} active minutes, ${s.routines} routines completed${s.top && s.top[1] ? '. Most consistent habit: ' + s.top[0] : ''}.`); } } });

/* ================= DOCTOR-READY HEALTH REPORT ================= */
D.healthReport = (days = 30) => { const S = D.S, L = D.lastN(days), from = L[0]; const R = L.map(D.daily);
  const sl = R.filter(r => r.sleep != null), meds = S.meds || [], vit = (S.vitals || []).filter(v => v.d >= from).sort((a, b) => a.d.localeCompare(b.d)); const sym = (S.sym || {}).list || [];
  const adh = m => { let t = 0, g = 0; L.forEach(d => { if ((m.created || '') > d || !(m.days || [0,1,2,3,4,5,6]).includes(D.parse(d).getDay())) return; (m.times.length ? m.times : ['']).forEach(tm => { t++; if (((S.medlog || {})[d] || {})[m.id + '|' + tm]) g++; }); }); return t ? Math.round(g / t * 100) + '%' : '–'; };
  const w = S.body.filter(b => b.w && b.d >= from).sort((a, b) => a.d.localeCompare(b.d)); const tbl = (h, rows) => `<table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${h.length}">No data</td></tr>`}</table>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Health summary</title><style>body{font:14px/1.5 Helvetica,Arial,sans-serif;color:#141a33;margin:32px;max-width:820px}h1{font-size:24px;margin:0}h2{font-size:16px;color:#2f5bea;margin:22px 0 6px;border-bottom:2px solid #dde2f5;padding-bottom:4px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #dde2f5;padding:5px 8px;text-align:left}th{background:#f4f6ff}.k{display:inline-block;margin:0 18px 8px 0}.k b{display:block;font-size:20px}@media print{body{margin:12mm}}</style></head><body>
<h1>Personal health summary</h1><p>${S.set.name ? esc(S.set.name) + ' · ' : ''}${D.day(from)} to ${D.day(D.td())} (${days} days) · self-recorded in Healthy Routine</p>
<h2>Overview</h2><div class="k"><b>${sl.length ? D.dur(avg(sl.map(r => r.sleep)) * 60) : '–'}</b>average sleep (${sl.length} nights logged)</div><div class="k"><b>${Math.round(R.reduce((a, r) => a + r.act, 0) / days * 7)}</b>active minutes per week</div><div class="k"><b>${R.filter(r => r.mood != null).length ? D.round(avg(R.filter(r => r.mood != null).map(r => r.mood)), 1) + '/5' : '–'}</b>average mood</div><div class="k"><b>${w.length ? D.round(w[0].w, 1) + ' → ' + D.round(w[w.length - 1].w, 1) + ' kg' : '–'}</b>weight</div>
<h2>Medications and supplements</h2>${tbl(['Name', 'Dose', 'Times', 'Taken as scheduled'], meds.map(m => [m.n, m.dose || '', m.times.join(', '), adh(m)]))}
<h2>Blood pressure and pulse</h2>${tbl(['Date', 'Blood pressure (mmHg)', 'Pulse'], vit.map(v => [D.day(v.d), v.sys + '/' + v.dia, v.hr || '']))}
<h2>Symptoms</h2>${tbl(['Symptom', 'Days reported', 'Average severity (0–3) when present', 'Worst'], sym.map(s => { const v = L.map(d => ((S.sym.log || {})[d] || {})[s]).filter(x => x > 0); return [s, String(v.length), v.length ? String(D.round(avg(v), 1)) : '–', v.length ? String(Math.max(...v)) : '–']; }))}
<h2>Sleep</h2>${tbl(['Night', 'Bed', 'Wake', 'Slept', 'Quality'], S.sleep.filter(x => x.d >= from).slice(-31).map(x => [D.day(x.d), x.bed, x.wake, D.dur(D.sleepMins(x)), x.q + '/5']))}
${(S.cycle || {}).show && (S.cycle.starts || []).length ? `<h2>Menstrual cycle</h2><p>Period start dates: ${S.cycle.starts.slice().sort().slice(-6).map(D.day).join(', ')}</p>` : ''}
<p style="color:#5a6180;margin-top:24px">Self-reported data for discussion with a healthcare professional. Not a medical record.</p></body></html>`; };
merge('health', { acts: { report: el => D.download('my-healthiest-habits-health-summary.html', D.healthReport(+el.dataset.n || 30)) } });
merge('resources', { acts: { report: () => D.download('my-healthiest-habits-health-summary.html', D.healthReport(90)) } });

/* ================= NOW MODE ================= */
const NOW = { t: null, focus: 0, fT: null };
D.nowMode = () => { let el = $('#now'); if (!el) { el = document.createElement('div'); el.id = 'now'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); } el.hidden = false; nowDraw(); clearInterval(NOW.t); NOW.t = setInterval(nowDraw, 1000); };
const nowClose = () => { const el = $('#now'); if (el) el.hidden = true; clearInterval(NOW.t); };
const nowDraw = () => { const el = $('#now'); if (!el || el.hidden) return; const b = D.plan(), cur = D.curBlock(b), nx = D.nextBlocks(b, 1)[0], n = new Date();
  const tasks = (D.S.tasks[D.td()] || []).filter(t => !t.done).slice(0, 3); const fl = NOW.focus ? Math.max(0, Math.round((NOW.focus - Date.now()) / 1000)) : 0;
  const html = `<div class="nowin"><div class="row sb"><span class="small" style="color:#cdd7ff">${n.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span><button class="btn ghost sm" data-g="nowX">Exit (Esc)</button></div>
<div class="nowclock">${n.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div><p class="nowlab">Now</p><h2 class="nowcur">${esc(cur ? cur.t : 'Free time')}</h2>${nx ? `<p class="nowlab">Next: <b>${esc(nx.x.t)}</b> in ${D.dur(nx.dt)}</p>` : ''}
${tasks.length ? `<div class="nowtasks">${tasks.map(t => `<label><input type="checkbox" data-g="nowTask" data-id="${t.id}"> ${esc(t.t)}</label>`).join('')}</div>` : ''}
<div class="nowfocus">${fl ? `<div class="timer">${String(Math.floor(fl / 60)).padStart(2, '0')}:${String(fl % 60).padStart(2, '0')}</div><button class="btn ghost" data-g="nowStop">Stop focus</button>` : `<button class="btn sun" data-g="nowFocus" data-m="25">Focus 25 min</button><button class="btn ghost" data-g="nowFocus" data-m="50">Focus 50 min</button>`}</div></div>`;
  if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
  if (NOW.focus && fl === 0) { NOW.focus = 0; const k = D.td(); D.S.focus[k] = (D.S.focus[k] || 0) + 1; D.save(); D.notify('Focus session complete. Take a break'); D.pres(null); } };
D.G.nowX = () => nowClose();
D.G.nowFocus = el => { D.audio(); NOW.focus = Date.now() + (+el.dataset.m) * 60000; D.pres('focus', NOW.focus); nowDraw(); };
D.G.nowStop = () => { NOW.focus = 0; D.pres(null); nowDraw(); };
D.G.nowTask = el => { const t = (D.S.tasks[D.td()] || []).find(x => x.id === el.dataset.id); if (t) { t.done = true; D.save(); D.toast('Task done'); nowDraw(); } };

/* ================= QUICK LOG + COMMAND PALETTE ================= */
const T = s => { const m = String(s).trim().match(/^(\d{1,2})(?::(\d\d))?\s*(am|pm|a|p)?$/i); if (!m) return null; let h = +m[1], mi = +(m[2] || 0); const ap = (m[3] || '').toLowerCase(); if (ap.startsWith('p') && h < 12) h += 12; if (ap.startsWith('a') && h === 12) h = 0; return h > 23 || mi > 59 ? null : D.hhmm(h * 60 + mi); };
const MOODW = { great: 5, amazing: 5, good: 4, fine: 3, okay: 3, ok: 3, meh: 3, low: 2, sad: 2, down: 2, bad: 1, rough: 1, awful: 1 }, ENW = { high: 5, energized: 5, good: 4, steady: 3, ok: 3, okay: 3, tired: 2, low: 2, drained: 1, exhausted: 1 };
D.parseLog = txt => {
  const s = ' ' + txt.toLowerCase().replace(/,/g, ' , ') + ' ', A = [], S = D.S, k = D.td(); let m;
  const add = (label, fn) => A.push({ label, fn });
  if ((m = s.match(/(?:slept|sleep|bed)\s*(?:from\s*)?(\d{1,2}(?::\d\d)?\s*(?:am|pm|a|p)?)\s*(?:-|–|to|until|till)\s*(\d{1,2}(?::\d\d)?\s*(?:am|pm|a|p)?)/))) { let b = T(m[1]), w = T(m[2]); if (b && w) { if (!/[ap]/.test(m[1]) && D.toMin(b) < 720 && D.toMin(b) > 300) b = D.hhmm(D.toMin(b) + 720); add(`Sleep ${D.fmt(D.toMin(b))} to ${D.fmt(D.toMin(w))}`, () => { S.sleep = S.sleep.filter(x => x.d !== k); S.sleep.push({ d: k, bed: b, wake: w, lat: 15, awake: 0, q: 3, note: '' }); }); } }
  else if ((m = s.match(/slept\s*(\d+(?:\.\d+)?)\s*(?:h|hours?|hrs?)/))) { const mins = +m[1] * 60, wk = D.toMin((S.plan || D.defPlan()).wake); add(`Sleep ${m[1]} hours`, () => { S.sleep = S.sleep.filter(x => x.d !== k); S.sleep.push({ d: k, bed: D.hhmm(wk - mins - 15), wake: D.hhmm(wk), lat: 15, awake: 0, q: 3, note: '' }); }); }
  if ((m = s.match(/(\d+)\s*(?:glass(?:es)?|cups?|bottles?)\s*(?:of\s*)?water/)) || (m = s.match(/water\s*x?\s*(\d+)/))) { const n = +m[1]; add(`${n} glass(es) of water`, () => { S.water[k] = (S.water[k] || 0) + n; }); } else if (/\bwater\b/.test(s)) add('1 glass of water', () => { S.water[k] = (S.water[k] || 0) + 1; });
  if ((m = s.match(/(\d[\d,.]*)\s*(k)?\s*steps/))) { const n = Math.round(parseFloat(m[1].replace(/,/g, '')) * (m[2] ? 1000 : 1)); add(`${n.toLocaleString()} steps`, () => { S.steps[k] = n; }); }
  const ACT = [[/\b(ran|run|running|jog|jogged|jogging)\b/, 'Running', 'v'], [/\b(walk|walked|walking)\b/, 'Walking', 'm'], [/\b(cycle|cycled|cycling|bike|biked|biking)\b/, 'Cycling', 'm'], [/\b(swim|swam|swimming)\b/, 'Swimming', 'm'], [/\b(yoga|pilates)\b/, 'Yoga or Pilates', 'm'], [/\b(gym|lifted|lifting|weights|strength)\b/, 'Strength training', 's'], [/\b(hike|hiked|hiking)\b/, 'Hiking', 'm'], [/\b(danced|dance|dancing)\b/, 'Dancing', 'm'], [/\b(hiit|intervals)\b/, 'Other', 'v']];
  ACT.forEach(([re, type, int]) => { const i = s.search(re); if (i < 0) return; const seg = s.slice(i, i + 40); const mm = seg.match(/(\d+(?:\.\d+)?)\s*(min|mins|minutes|m\b|h|hr|hrs|hours?)/); const min = mm ? Math.round(+mm[1] * (/^h/.test(mm[2]) ? 60 : 1)) : 30; add(`${type}, ${min} min`, () => { S.acts.push({ id: D.uid(), d: k, type, min, int }); }); });
  if ((m = s.match(/(?:mood|feeling|feel|felt)\s*(?:is|was)?\s*([a-z]+|\d)/)) && (MOODW[m[1]] || /^[1-5]$/.test(m[1]))) { const v = MOODW[m[1]] || +m[1]; add(`Mood: ${['', 'Rough', 'Low', 'Okay', 'Good', 'Great'][v]}`, () => { const e = S.moods.find(x => x.d === k); if (e) e.m = v; else S.moods.push({ d: k, m: v, e: 3, g: '' }); }); }
  if ((m = s.match(/energy\s*(?:is|was)?\s*([a-z]+|\d)/)) && (ENW[m[1]] || /^[1-5]$/.test(m[1]))) { const v = ENW[m[1]] || +m[1]; add(`Energy: ${['', 'Drained', 'Tired', 'Steady', 'Good', 'High'][v]}`, () => { const e = S.moods.find(x => x.d === k); if (e) e.e = v; else S.moods.push({ d: k, m: 3, e: v, g: '' }); }); }
  if ((m = s.match(/(?:weigh|weight)\D{0,6}(\d+(?:\.\d+)?)\s*(kg|lb|lbs|pounds)?/))) { const raw = +m[1]; const kgv = m[2] ? (m[2] === 'kg' ? raw : raw / 2.2046) : (S.set.units === 'imperial' ? raw / 2.2046 : raw); add(`Weight ${D.wtShow(kgv)}`, () => { const e = S.body.find(b => b.d === k); if (e) e.w = D.round(kgv, 1); else S.body.push({ d: k, w: D.round(kgv, 1) }); }); }
  [[/(\d+)?\s*(?:cups? of\s*)?(?<!decaf )coffees?\b/, 0], [/(\d+)?\s*espresso(?:s| shots?)?\b/, 1], [/(\d+)?\s*(?:cups? of\s*)?(?<!green )teas?\b/, 2], [/(\d+)?\s*(?:cups? of\s*)?green teas?\b/, 3], [/(\d+)?\s*(?:cans? of\s*)?(?:cola|coke)s?\b/, 4], [/(\d+)?\s*energy drinks?\b/, 5]].forEach(([re, i]) => { const mm = s.match(re); if (!mm) return; const dk = D.C.DRINKS[i], n = +(mm[1] || 1); add(`${n} × ${dk[0]} (${dk[1] * n} mg caffeine)`, () => { S.caff[k] = S.caff[k] || []; for (let j = 0; j < n; j++) S.caff[k].push({ n: dk[0], mg: dk[1], t: D.hhmm(D.nowMin()) }); }); });
  if ((m = s.match(/screen\D{0,12}(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours?|min|mins|minutes)/))) { const min = Math.round(+m[1] * (/^h/.test(m[2]) ? 60 : 1)); add(`Screen time ${D.dur(min)}`, () => { S.screen[k] = min; }); }
  if ((m = s.match(/(?:todo|to do|task|remind me to)\s*:?\s*(.+?)(?:\s+at\s+(\d{1,2}(?::\d\d)?\s*(?:am|pm)?))?\s*(?:,|$)/))) { const t = m[1].trim(), tm = m[2] ? T(m[2]) : ''; if (t) add(`Task: ${t}${tm ? ' at ' + D.fmt(D.toMin(tm)) : ''}`, () => { (S.tasks[k] = S.tasks[k] || []).push({ id: D.uid(), t, time: tm || '', dur: 30, q: 2, done: false }); }); }
  if ((m = s.match(/grateful (?:for|that)\s*(.+?)\s*(?:,|$)/))) { const g = m[1].trim(); add(`Gratitude: ${g}`, () => { const j = S.journal[k] = S.journal[k] || { text: '', g: '', tags: [] }; j.g = j.g ? j.g + '; ' + g : g; }); }
  if ((m = s.match(/(?:ate|had|eat|breakfast|lunch|dinner)\s+(?:an?\s+|some\s+)?(.+?)\s*(?:,|$)/))) { const words = m[1]; D.C.FOODS.filter(f => f[5] !== 'Drinks').forEach(f => { const key = f[0].toLowerCase().split(/[ ,(]/)[0]; if (key.length > 2 && new RegExp('\\b' + key + 's?\\b').test(words) && !A.some(a => a.label.includes(f[0]))) add(`Food: ${f[0]} (${f[1]}, ${f[2]} kcal)`, () => { (S.food[k] = S.food[k] || []).push({ id: D.uid(), n: f[0] + ' (' + f[1] + ')', kcal: f[2], p: f[3], f: f[4], meal: new Date().getHours() < 11 ? 'Breakfast' : new Date().getHours() < 16 ? 'Lunch' : 'Dinner', srv: 1 }); }); }); }
  S.habits.filter(h => !h.archived && h.type !== 'quit' && !D.H.done(h, k)).forEach(h => { const STOP = ['after', 'before', 'minutes', 'daily', 'every', 'morning', 'evening', 'night', 'today', 'glasses', 'lunch', 'dinner', 'breakfast', 'hours', 'servings', 'water', 'steps', 'block']; const words = h.name.toLowerCase().split(/\W+/).filter(w => w.length >= 5 && !STOP.includes(w)); if (words.some(w => s.includes(w.slice(0, Math.max(5, w.length - 2))))) add(`Habit done: ${h.name}`, () => { while (!D.H.done(h, k)) D.H.tap(h, k); }); });
  return A;
};
const PAL = { q: '', sel: 0, items: [], ai: null, busy: false };
const actions = () => { const S = D.S; const L = [['Now mode: focus on the present', () => D.nowMode()], ['Log a glass of water', () => { const k = D.td(); S.water[k] = (S.water[k] || 0) + 1; D.save(); D.toast('Water logged'); D.rerender(); }], ['Start a 25-minute focus session', () => { D.nowMode(); setTimeout(() => D.G.nowFocus({ dataset: { m: 25 } }), 50); }], ['Log energy: high', () => D.logEnergy(5)], ['Log energy: tired', () => D.logEnergy(2)], ['Ask the AI coach…', () => D.go('coach')], ['Start a breathing exercise', () => D.go('mind')], ['Write in my journal', () => D.go('mind')], ['Play sleep sounds', () => D.go('sleep')], ['Show keyboard shortcuts', () => D.shortcuts()]];
  (S.routines || []).forEach(r => L.push(['Play routine: ' + r.n, () => { D.go('routines'); setTimeout(() => { const b = document.querySelector(`[data-a=rPlay][data-id="${r.id}"]`); b && b.click(); }, 80); }]));
  D.H.todayList().filter(h => h.type !== 'quit' && !D.H.done(h, D.td())).forEach(h => L.push(['Mark done: ' + h.name, () => { D.H.tap(h, D.td()); D.rerender(); }]));
  return L; };
D.palette = (seed) => { let el = $('#pal'); if (!el) { el = document.createElement('div'); el.id = 'pal'; el.innerHTML = `<div class="palbox" role="dialog" aria-modal="true" aria-label="Quick log and commands"><input id="palIn" autocomplete="off" placeholder="Log anything or jump anywhere: “slept 11pm-6:45am, walked 30 min, 2 glasses water, mood good”" aria-label="Quick log"><div id="palList" role="listbox"></div><p class="small" style="margin:8px 4px 0">Enter to run · ↑↓ to choose · Esc to close · Ctrl/⌘ K anywhere</p></div>`; document.body.appendChild(el); el.addEventListener('click', e => { if (e.target === el) palClose(); }); }
  el.hidden = false; const i = $('#palIn'); i.value = seed || ''; PAL.ai = null; palUpdate(); setTimeout(() => i.focus(), 10); };
const palClose = () => { const el = $('#pal'); if (el) el.hidden = true; };
const palUpdate = () => { const q = $('#palIn').value.trim(); PAL.q = q; const items = [];
  const parsed = q.length > 2 ? (PAL.ai && PAL.ai.q === q ? PAL.ai.items : D.parseLog(q)) : [];
  if (parsed.length) items.push({ log: true, label: 'Log ' + parsed.length + ' item' + (parsed.length > 1 ? 's' : ''), sub: parsed.map(p => p.label), run: () => { parsed.forEach(p => p.fn()); D.save(); D.toast('Logged: ' + parsed.map(p => p.label).join(', '), true); D.rerender(); } });
  const lq = q.toLowerCase(); actions().filter(a => !lq || a[0].toLowerCase().includes(lq)).slice(0, lq ? 6 : 8).forEach(a => items.push({ label: a[0], run: a[1] }));
  if (lq) (D.searchIndex ? D.searchIndex() : []).filter(x => (x[0] + ' ' + (x[4] || '')).toLowerCase().includes(lq)).slice(0, 6).forEach(x => items.push({ label: x[0], meta: x[1], run: () => { D.openItem = x[3] || null; D.go(x[2]); } }));
  if (q.length > 6 && !parsed.length && D.caps.sample) items.push({ label: PAL.busy ? 'Interpreting with AI…' : 'Interpret with AI and log it', ai: true, run: palAI });
  PAL.items = items; PAL.sel = 0; palDraw(); };
const palDraw = () => { $('#palList').innerHTML = PAL.items.map((it, i) => `<button class="palit ${i === PAL.sel ? 'on' : ''} ${it.log ? 'log' : ''}" data-g="palRun" data-i="${i}" role="option" aria-selected="${i === PAL.sel}"><b>${esc(it.label)}</b>${it.meta ? `<span>${esc(it.meta)}</span>` : ''}${it.sub ? `<ul>${it.sub.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}</button>`).join('') || '<p class="small" style="padding:10px">Nothing matched. Try “water”, “sleep”, “walked 20 min” or a section name.</p>'; };
const palAI = async () => { const sm = D.caps.sample; if (!sm || PAL.busy) return; PAL.busy = true; palUpdate(); const q = PAL.q;
  try { const v = await sm.json(`Convert this wellness log into JSON actions. Text: ${JSON.stringify(q)}\nToday is ${D.td()}. Return {"actions":[...]} where each action is one of: {"type":"water","glasses":n}, {"type":"steps","steps":n}, {"type":"sleep","bed":"HH:MM","wake":"HH:MM"}, {"type":"activity","name":"Walking|Running|Cycling|Swimming|Strength training|Yoga or Pilates|Sport|Dancing|Hiking|Other","minutes":n,"intensity":"m|v|s"}, {"type":"mood","value":1-5}, {"type":"energy","value":1-5}, {"type":"weight_kg","value":n}, {"type":"food","name":"...","kcal":n,"protein_g":n}, {"type":"task","title":"...","time":"HH:MM or empty"}, {"type":"journal","text":"..."}. Only include what the text clearly states. Return only JSON.`, { modelTier: 'quick' });
    const S = D.S, k = D.td(), out = []; (v && v.actions || []).slice(0, 15).forEach(a => { const n = x => Math.max(0, +x || 0); const hm = x => /^\d\d:\d\d$/.test(x || '') ? x : null;
      if (a.type === 'water') out.push({ label: n(a.glasses) + ' glass(es) of water', fn: () => { S.water[k] = (S.water[k] || 0) + Math.round(n(a.glasses)); } });
      else if (a.type === 'steps') out.push({ label: Math.round(n(a.steps)) + ' steps', fn: () => { S.steps[k] = Math.round(n(a.steps)); } });
      else if (a.type === 'sleep' && hm(a.bed) && hm(a.wake)) out.push({ label: 'Sleep ' + a.bed + '–' + a.wake, fn: () => { S.sleep = S.sleep.filter(x => x.d !== k); S.sleep.push({ d: k, bed: a.bed, wake: a.wake, lat: 15, awake: 0, q: 3, note: '' }); } });
      else if (a.type === 'activity') out.push({ label: String(a.name || 'Activity').slice(0, 40) + ', ' + Math.round(n(a.minutes)) + ' min', fn: () => { S.acts.push({ id: D.uid(), d: k, type: String(a.name || 'Other').slice(0, 40), min: Math.round(n(a.minutes)) || 1, int: ['m', 'v', 's'].includes(a.intensity) ? a.intensity : 'm' }); } });
      else if (a.type === 'mood' || a.type === 'energy') { const val = D.clamp(Math.round(n(a.value)), 1, 5); out.push({ label: a.type + ': ' + val + '/5', fn: () => { const e = S.moods.find(x => x.d === k) || (S.moods.push({ d: k, m: 3, e: 3, g: '' }), S.moods[S.moods.length - 1]); e[a.type === 'mood' ? 'm' : 'e'] = val; } }); }
      else if (a.type === 'weight_kg') out.push({ label: 'Weight ' + D.round(n(a.value), 1) + ' kg', fn: () => { const e = S.body.find(b => b.d === k); if (e) e.w = D.round(n(a.value), 1); else S.body.push({ d: k, w: D.round(n(a.value), 1) }); } });
      else if (a.type === 'food') out.push({ label: 'Food: ' + String(a.name || '').slice(0, 60) + ' (' + Math.round(n(a.kcal)) + ' kcal)', fn: () => { (S.food[k] = S.food[k] || []).push({ id: D.uid(), n: String(a.name || 'Food').slice(0, 60), kcal: n(a.kcal), p: n(a.protein_g), f: 0, meal: 'Snack', srv: 1 }); } });
      else if (a.type === 'task') out.push({ label: 'Task: ' + String(a.title || '').slice(0, 80), fn: () => { (S.tasks[k] = S.tasks[k] || []).push({ id: D.uid(), t: String(a.title || '').slice(0, 120), time: hm(a.time) || '', dur: 30, q: 2, done: false }); } });
      else if (a.type === 'journal') out.push({ label: 'Journal note', fn: () => { const j = S.journal[k] = S.journal[k] || { text: '', g: '', tags: [] }; j.text = (j.text ? j.text + '\n' : '') + String(a.text || '').slice(0, 2000); } }); });
    PAL.ai = { q, items: out }; if (!out.length) D.toast('Couldn\'t find anything to log in that'); } catch (e) { D.toast('AI interpretation isn\'t available right now'); }
  PAL.busy = false; if (!$('#pal').hidden) palUpdate(); };
D.G.palRun = el => { const it = PAL.items[+el.dataset.i]; if (!it) return; if (it.ai) { it.run(); return; } palClose(); it.run(); };
document.addEventListener('input', e => { if (e.target.id === 'palIn') { PAL.ai = PAL.ai && PAL.ai.q === e.target.value.trim() ? PAL.ai : null; palUpdate(); } });
let gPend = false;
const GO = { t: 'today', r: 'routines', p: 'plan', c: 'calendar', s: 'sleep', h: 'habits', f: 'food', m: 'move', i: 'insights', l: 'lab', a: 'coach', e: 'health', o: 'tools' };
document.addEventListener('keydown', e => {
  const pal = $('#pal'), inPal = pal && !pal.hidden, now = $('#now');
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (inPal) palClose(); else D.palette(); return; }
  if (inPal) { if (e.key === 'Escape') { palClose(); return; } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); PAL.sel = (PAL.sel + (e.key === 'ArrowDown' ? 1 : -1) + PAL.items.length) % Math.max(1, PAL.items.length); palDraw(); return; } if (e.key === 'Enter') { e.preventDefault(); const b = document.querySelector(`.palit[data-i="${PAL.sel}"]`); b && D.G.palRun(b); } return; }
  if (now && !now.hidden && e.key === 'Escape') { nowClose(); return; }
  const tag = (e.target.tagName || '').toLowerCase(); if (['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
  if (gPend) { gPend = false; if (GO[e.key]) { e.preventDefault(); D.go(GO[e.key]); } return; }
  if (e.key === 'g') { gPend = true; setTimeout(() => gPend = false, 1200); return; }
  if (e.key === 'q' || e.key === '/') { e.preventDefault(); D.palette(); } else if (e.key === 'n') D.nowMode(); else if (e.key === '?') D.shortcuts();
});
D.shortcuts = () => D.modal(`<h2>Keyboard shortcuts</h2><div class="scroll"><table><tbody>${[['Ctrl/⌘ K, Q or /', 'Quick log and command palette'], ['N', 'Now mode'], ['?', 'This list'], ...Object.keys(GO).map(k => ['G then ' + k.toUpperCase(), 'Go to ' + (D.ORDER.find(o => o[0] === GO[k]) || [0, GO[k]])[1]])].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div><button class="btn" data-g="closeM" style="margin-top:12px">Close</button>`);

/* ================= FOCUS TOGETHER (live presence) ================= */
let roomPeers = [], myPeer = null;
D.pres = (act, until) => { const r = D.caps.room; if (!r) return; r.presence({ act: act || null, until: act ? until : null, id: D.me || null }).catch(() => {}); };
D.roomInit = () => { const r = D.caps.room; if (!r) return; r.presence({ act: null, id: D.me || null }).catch(() => {});
  r.onPeers(ch => { roomPeers = ch.peers; const me = ch.peers.find(p => p.sameTab); if (me) myPeer = me.peer; const ids = ch.peers.map(p => p.by || (p.presence || {}).id).filter(Boolean); if (D.user && ids.length) D.user.profiles(ids).then(ps => { ids.forEach(id => { if (ps[id]) D.names[id] = ps[id].name || 'Someone'; }); ftDraw(); }).catch(() => ftDraw()); else ftDraw(); }, () => {});
  r.on('hi5', msg => { if (msg.data && msg.data.to === myPeer && !msg.sameTab) { const id = msg.by; D.notify((id && D.names[id] ? D.names[id] : 'Someone') + ' sent you a high five!'); } }, () => {}); };
D.ftHtml = () => D.caps.room ? `<div class="card" id="ft" style="margin-top:18px"><h2>Focus together</h2><p class="small">See who is focusing or doing a routine right now, and join them. Like a quiet co-working room.</p><div id="ftList"></div><div class="row" style="margin-top:10px"><button class="btn" data-a="ftJoin" data-m="25">Start a 25-minute focus sprint</button><button class="btn alt" data-a="ftJoin" data-m="50">50 minutes</button></div></div>` : '';
const ftDraw = () => { const el = $('#ftList'); if (!el) return; const now = Date.now(); const L = roomPeers.filter(p => p.kind === 'viewer');
  el.innerHTML = L.length ? L.map(p => { const pr = p.presence || {}; const id = p.by || pr.id; const nm = p.isMe ? 'You' : (D.names[id] || 'Someone'); const busy = pr.act && pr.until > now; return `<div class="frow"><span><b>${esc(nm)}</b>${p.guest ? ' <span class="tag">guest</span>' : ''}</span><em>${busy ? (pr.act === 'focus' ? 'Focusing' : 'In a routine') + ', ' + Math.ceil((pr.until - now) / 60000) + ' min left' : 'Here now'}</em>${p.isMe ? '<span></span>' : `<button class="btn sm alt" data-a="hi5" data-p="${esc(p.peer)}">High five</button>`}</div>`; }).join('') : '<p class="small">Nobody else is here right now. Share Healthy Routine with friends to focus together.</p>'; };
merge('community', { acts: { ftJoin: el => { D.nowMode(); setTimeout(() => D.G.nowFocus({ dataset: { m: el.dataset.m } }), 50); }, hi5: el => { const r = D.caps.room; if (!r) return; r.emit('hi5', { to: el.dataset.p }).then(() => D.toast('High five sent')).catch(() => D.toast('Couldn\'t send right now')); } } });
const oldLive = D.V.community.live; D.V.community.after = (orig => function () { orig && orig.apply(this, arguments); ftDraw(); })(D.V.community.after);
setInterval(() => { if (D.cur === 'community') ftDraw(); }, 30000);
}
