/* Healthy Routine core: utilities, state, sync, routing, shared engines. */
window.D = window.D || {};
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
D.$ = $; D.$$ = $$;
D.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
D.dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
D.td = () => D.dkey(new Date());
D.parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
D.addDays = (k, n) => { const x = D.parse(k); x.setDate(x.getDate() + n); return D.dkey(x); };
D.toMin = t => { if (!t) return 0; const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
D.hhmm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
D.fmt = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; let h = Math.floor(m / 60); const mi = m % 60, ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return h + ':' + String(mi).padStart(2, '0') + ' ' + ap; };
D.dur = m => { m = Math.round(m); const h = Math.floor(Math.abs(m) / 60), r = Math.abs(m) % 60; return (m < 0 ? '−' : '') + (h ? h + 'h ' : '') + r + 'm'; };
D.nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
D.uid = () => Math.random().toString(36).slice(2, 10);
D.day = k => D.parse(k).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
D.wd = k => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][D.parse(k).getDay()];
D.weekStart = k => { const ws = D.S.set.weekStart ?? 1; const d = D.parse(k || D.td()); const diff = (d.getDay() - ws + 7) % 7; d.setDate(d.getDate() - diff); return D.dkey(d); };
D.lastN = (n, end) => { const a = []; const e = end || D.td(); for (let i = n - 1; i >= 0; i--) a.push(D.addDays(e, -i)); return a; };
D.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
D.round = (v, p = 0) => { const f = 10 ** p; return Math.round(v * f) / f; };
D.COL = {sleep:'var(--c-sleep)',meal:'var(--c-meal)',move:'var(--c-move)',focus:'var(--c-focus)',rest:'var(--c-rest)',self:'var(--c-self)'};
D.CATN = {sleep:'Sleep',meal:'Food',move:'Move',focus:'Focus and learning',rest:'Mind and connection',self:'Light and self-care'};

/* ---------- STATE ---------- */
const KEY = 'dayform-v2';
D.DEF = () => ({
  v: 2, updatedAt: 0, onboarded: false, seeded: false,
  set: { name: '', units: 'metric', weekStart: 1, remind: true, sound: true, share: true, textSize: 100, contrast: false, calm: false, notify: true, iv: { water: 0, move: 0, eyes: 0, from: '09:00', to: '18:00' } },
  prof: { sex: 'f', age: 35, h: 168, w: 70, act: 1.375, goal: 'maintain' },
  plan: null, goalsPicked: [],
  habits: [], coins: { earned: 0, spent: 0 }, buys: [],
  rewards: [{ id: 'r1', n: 'An episode of my favourite show', cost: 50 }, { id: 'r2', n: 'A fancy coffee', cost: 80 }, { id: 'r3', n: 'A lazy Sunday morning', cost: 150 }, { id: 'r4', n: 'New book or game', cost: 400 }],
  pet: { name: 'Sol' },
  water: {}, waterGoal: 8, acts: [], steps: {}, stepGoal: 7000,
  sleep: [], moods: [], journal: {}, progs: {}, review: {}, hyg: {}, gro: {}, focus: {},
  food: {}, body: [], mealPlan: null, shop: {}, screen: {}, screenGoal: 120,
  goals: [], tasks: {}, coach: [], challenges: {}, routines: [], rlog: {}, thoughts: [], caff: {}, run: {}
});
function norm(o) {
  const d = D.DEF();
  for (const k in d) if (o[k] === undefined || o[k] === null && d[k] !== null) o[k] = d[k];
  o.set = Object.assign(d.set, o.set || {}); o.prof = Object.assign(d.prof, o.prof || {});
  if (!Array.isArray(o.acts)) o.acts = [];
  o.habits = (o.habits || []).map(h => Object.assign({ id: D.uid(), name: 'Habit', cat: 'self', cue: '', type: 'build', freq: { kind: 'daily', n: 3, days: [1,2,3,4,5] }, target: 1, unit: '', tod: 'any', remind: '', archived: false, days: {}, notes: {}, created: D.td() }, h));
  return o;
}
let S;
try { const r = localStorage.getItem(KEY) || localStorage.getItem('dayform-v1'); S = r ? JSON.parse(r) : D.DEF(); } catch (e) { S = D.DEF(); }
D.S = norm(S);
D.norm = norm;
let syncT = null;
D.save = (quiet) => {
  D.S.updatedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(D.S)); } catch (e) {}
  queueSync();
};

/* ---------- UI HELPERS ---------- */
D.toast = (m, long) => { const t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(D.toast.h); D.toast.h = setTimeout(() => t.classList.remove('on'), long ? 6000 : 2000); };
D.copy = async txt => { try { await navigator.clipboard.writeText(txt); D.toast('Copied to clipboard'); return true; } catch (e) { D.toast('Copy was blocked here. Select the text and copy it manually'); return false; } };
D.caps = {};
D.cap = async n => { if (n in D.caps) return D.caps[n]; if (!window.hostAI || !window.hostAI.use) return (D.caps[n] = null); try { D.caps[n] = await window.hostAI.use(n); } catch (e) { D.caps[n] = null; } return D.caps[n]; };
D.download = async (filename, data) => {
  const dl = D.caps.downloads;
  if (dl) { try { await dl.save({ filename, data }); D.toast('Saved ' + filename); return; } catch (e) { if (e && e.code === 'declined') return; } }
  if (!window.hostAI) { try { const blob = data instanceof Blob ? data : new Blob([data], { type: /\.(html)$/.test(filename) ? 'text/html' : /\.(ics)$/.test(filename) ? 'text/calendar' : /\.json$/.test(filename) ? 'application/json' : /\.csv$/.test(filename) ? 'text/csv' : /\.svg$/.test(filename) ? 'image/svg+xml' : 'text/plain' }); const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); D.toast('Downloading ' + filename); return; } catch (e) {} }
  if (data instanceof Blob) { D.toast('Downloads aren\'t available in this view'); return; }
  D.showText('Copy this file', 'Downloads aren\'t available in this view. Copy the contents below and save them as ' + filename + '.', data);
};
D.showText = (title, msg, text) => {
  D.modal(`<h2>${D.esc(title)}</h2><p>${D.esc(msg)}</p><textarea id="mtxt" style="min-height:220px">${D.esc(text)}</textarea><div class="row" style="margin-top:12px"><button class="btn" data-g="copyM">Copy</button><button class="btn alt" data-g="closeM">Close</button></div>`);
};
D.modal = html => { const m = $('#modal'); m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; const f = m.querySelector('input,button,textarea,select'); f && f.focus(); };
D.closeModal = () => { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; };

/* ---------- ROUTER + EVENTS ---------- */
D.V = {};
D.ORDER = [['today','Today'],['calendar','Calendar'],['routines','Routines'],['plan','Schedule'],['programs','Programs'],['courses','Courses'],['habits','Habits'],['sleep','Sleep'],['food','Food'],['move','Move'],['mind','Mind'],['health','Health'],['insights','Insights'],['lab','Lab'],['selfcheck','Self-checks'],['coach','AI coach'],['community','Community'],['learn','Learn'],['tools','Tools'],['resources','Resources'],['settings','Settings']];
D.GROUPS = [['today', 'Today', ['today', 'calendar'], 'Your day at a glance and your history'], ['plan', 'Plan', ['routines', 'plan', 'programs', 'courses'], 'Routines, schedule, goals, guided programs and courses'], ['track', 'Track', ['habits', 'sleep', 'food', 'move', 'mind', 'health'], 'Log and build habits, sleep, food, movement, mind and health'], ['insights', 'Insights', ['insights', 'lab', 'selfcheck'], 'Trends, what works for you, experiments and self-checks'], ['connect', 'Coach', ['coach', 'community'], 'Your AI coach and the community'], ['library', 'Library', ['learn', 'tools', 'resources'], 'Guides, calculators, downloads and trusted resources']];
D.groupOf = v => (D.GROUPS.find(g => g[2].includes(v)) || [null])[0];
D.label = v => (D.ORDER.find(o => o[0] === v) || [0, v])[1];
D.cur = 'today';
let ros = [];
D.observe = (el, fn) => { const ro = new ResizeObserver(fn); ro.observe(el); ros.push(ro); };
D.render = () => {
  ros.forEach(r => r.disconnect()); ros = [];
  const v = D.V[D.cur]; const root = $('#view');
  root.innerHTML = v.html();
  v.after && v.after(root);
  $$('#view [data-g=jump]').forEach(b => { if (!document.getElementById(b.dataset.t)) b.remove(); });
  if (D.openItem) {
    const want = D.openItem.toLowerCase(); D.openItem = null;
    const el = $$('#view h1, #view h2, #view h3, #view summary, #view dt').find(e => e.textContent.trim().toLowerCase().startsWith(want));
    if (el) setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); const c = el.closest('.card, details, div'); if (c) { c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 2000); } }, 60);
  }
};
D.rerender = () => {
  const a = document.activeElement, id = a && a.id, ss = a && a.selectionStart, se = a && a.selectionEnd, y = window.scrollY;
  D.render();
  window.scrollTo(0, y);
  if (id) { const n = document.getElementById(id); if (n) { n.focus({ preventScroll: true }); try { if (ss != null) n.setSelectionRange(ss, se); } catch (e) {} } }
};
D.route = () => {
  let h = location.hash.slice(1); if (!D.V[h]) h = 'today';
  const changed = h !== D.cur; D.cur = h;
  const g = D.groupOf(h), grp = D.GROUPS.find(x => x[0] === g);
  $$('#groups a').forEach(a => { const on = a.dataset.grp === g; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const gear = $('#gear'); if (gear) gear.classList.toggle('on', h === 'settings');
  const sub = $('#links'); if (sub) { sub.innerHTML = grp && grp[2].length > 1 ? grp[2].map(v => `<a href="#${v}" class="${v === h ? 'on' : ''}" ${v === h ? 'aria-current="page"' : ''}>${D.label(v)}</a>`).join('') : ''; sub.hidden = !(grp && grp[2].length > 1); }
  D.last = D.last || {}; if (g) { D.last[g] = h; try { sessionStorage.setItem('dayform-last', JSON.stringify(D.last)); } catch (e) {} }
  document.title = (D.ORDER.find(o => o[0] === h) || [0, 'Healthy Routine'])[1] + ' · Healthy Routine';
  D.render(); if (changed) window.scrollTo(0, 0);
};
window.addEventListener('hashchange', D.route);
D.go = v => { if (location.hash === '#' + v) D.route(); else location.hash = v; };
const view = () => D.V[D.cur] || {};
document.addEventListener('click', e => {
  const g = e.target.closest('[data-g]');
  if (g) { const f = D.G[g.dataset.g]; if (f) { e.preventDefault(); f(g, e); } return; }
  const el = e.target.closest('[data-a]');
  if (el && $('#view').contains(el)) { const f = (view().acts || {})[el.dataset.a]; if (f) { f(el, e); } }
});
document.addEventListener('change', e => { const n = e.target.dataset && e.target.dataset.c; if (n && $('#view').contains(e.target)) { const f = (view().chg || {})[n]; f && f(e.target, e); } });
document.addEventListener('input', e => { const n = e.target.dataset && e.target.dataset.i; if (n && $('#view').contains(e.target)) { const f = (view().inp || {})[n]; f && f(e.target, e); } });
document.addEventListener('submit', e => { const n = e.target.dataset && e.target.dataset.s; if (n) { e.preventDefault(); const f = (view().sub || {})[n] || D.G[n]; f && f(e.target, e); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) D.closeModal(); });

/* Global actions (nav, modal) */
D.G = {
  closeM: () => D.closeModal(),
  pal: () => D.palette && D.palette(),
  now: () => D.nowMode && D.nowMode(),
  copyM: () => D.copy($('#mtxt').value),
  goto: el => { D.closeModal(); hideSearch(); D.openItem = el.dataset.open || null; D.go(el.dataset.v); }
};

/* ---------- SEARCH ---------- */
function searchIndex() {
  const C = D.C, ix = [];
  D.ORDER.forEach(o => ix.push([o[1], 'Section', o[0], '']));
  C.LIB.forEach(a => ix.push([a[1], 'Guide · ' + a[0], 'learn', a[1], a[2].replace(/<[^>]+>/g, ' ')]));
  C.RECIPES.forEach(r => ix.push([r.n, 'Recipe · ' + r.meal, 'food', r.n, r.ing.join(' ')]));
  C.EX.forEach(x => ix.push([x.n, 'Exercise · ' + x.cat, 'move', x.n, x.how]));
  C.MEDS.forEach(m => ix.push([m[0], 'Meditation', 'mind', m[0], '']));
  C.PROGS.forEach(p => ix.push([p[1], 'Program', 'programs', p[1], p[2]]));
  (C.COURSES || []).forEach(c => ix.push([c[1], 'Course', 'courses', '', c[2]]));
  (C.ROUTINES || []).forEach(r => ix.push([r[0], 'Routine template', 'routines', r[0], r[2].map(x => x[0]).join(' ')]));
  (C.STORIES || []).forEach(r => ix.push([r[0], 'Sleep story', 'mind', r[0], '']));
  (C.CHECKS || []).forEach(c => ix.push([c[1], 'Self-check', 'selfcheck', c[1], '']));
  C.GLOSS.forEach(g => ix.push([g[0], 'Glossary', 'learn', g[0], g[1]]));
  C.FAQ.forEach(f => ix.push([f[0], 'FAQ', 'learn', f[0], f[1]]));
  [['Sleep calculator','sleep'],['Sleep diary','sleep'],['Sleep sounds','sleep'],['Energy forecast','sleep'],['Calorie calculator','food'],['Food log','food'],['Meal planner','food'],['Shopping list','food'],['Water tracker','food'],['Interval timer','move'],['Heart-rate zones','move'],['Weight and BMI','move'],['Breathing','mind'],['Focus timer','mind'],['Journal','mind'],['Screen time','mind'],['Rewards shop','habits'],['Companion pet','habits'],['Quit a habit','habits'],['Commitment contract','habits'],['Goals','plan'],['Time-block planner','plan'],['Jet lag planner','plan'],['Kids routines','plan'],['Calendar export','resources'],['Printable planner','resources'],['Backup data','settings'],['Routine player','routines'],['Morning routine','routines'],['Medications','health'],['Symptoms','health'],['Blood pressure','health'],['Cycle','health'],['Fasting timer','health'],['Check-ups','health'],['BMI','tools'],['Body fat','tools'],['Caffeine','tools'],['Calories burned','tools'],['Pace','tools'],['One-rep max','tools'],['Alcohol units','tools'],['Time audit','tools'],['Wellness wheel','selfcheck'],['Stress check','selfcheck'],['Burnout risk check','selfcheck'],['Courses','courses'],['Calendar','calendar'],['Sleep stories','mind'],['Meditation timer','mind'],['Thought record','mind'],['Walk-to-run plan','move'],['Sound mixer','sleep'],['Caffeine tracker','sleep'],['Accessibility','settings'],['Break reminders','settings'],['Install as app','settings'],['Import data','settings'],['Readiness score','lab'],['What works for you','lab'],['Experiments','lab'],['Energy pattern','lab'],['Now mode','today'],['Quick log','today'],['Starter kits','plan'],['Streak freeze','habits'],['Vacation mode','habits'],['Quests','habits'],['Year in pixels','calendar'],['Monthly review','calendar'],['Health report','health'],['Focus together','community'],['Daily briefing','today']].forEach(t => ix.push([t[0], 'Tool', t[1], t[0]]));
  return ix;
}
let IX = null;
D.searchIndex = () => (IX = IX || searchIndex());
function hideSearch() { const r = $('#sres'); if (r) r.hidden = true; }
function doSearch(q) {
  const r = $('#sres'); q = q.trim().toLowerCase();
  if (!q) { r.hidden = true; return; }
  IX = IX || searchIndex();
  const hits = IX.filter(x => (x[0] + ' ' + (x[4] || '')).toLowerCase().includes(q)).sort((a, b) => (b[0].toLowerCase().includes(q)) - (a[0].toLowerCase().includes(q))).slice(0, 12);
  r.innerHTML = hits.length ? hits.map(h => `<button data-g="goto" data-v="${h[2]}" data-open="${D.esc(h[3])}"><b>${D.esc(h[0])}</b><span>${D.esc(h[1])}</span></button>`).join('') : '<p class="small" style="padding:10px">No results.</p>';
  r.hidden = false;
}
document.addEventListener('input', e => { if (e.target.id === 'q') doSearch(e.target.value); });
document.addEventListener('click', e => { if (!e.target.closest('.search')) hideSearch(); });

/* ---------- ROUTINE ENGINE ---------- */
D.chrono = q => { const c = (+q[0]) + (+q[1]) + (+q[2]); return c <= 1 ? 0 : c >= 5 ? 2 : 1; };
D.defPlan = () => ({ wake: '06:45', sleepH: 8, ws: '09:00', we: '17:30', ex: 'pm', life: 'work', q: ['1','1','1'], chrono: 1 });
D.buildPlan = o => {
  o = Object.assign(D.defPlan(), o || {});
  const wake = D.toMin(o.wake), sleepMin = o.sleepH * 60, bed = wake - sleepMin - 15;
  const ws = D.toMin(o.ws), we = D.toMin(o.we), ch = o.chrono;
  const b = []; const add = (s, d, cat, t, why) => b.push({ s: ((s % 1440) + 1440) % 1440, d, cat, t, why });
  add(bed, sleepMin + 15, 'sleep', 'Sleep', 'Aim for ' + o.sleepH + ' hours. Keep this time within about 30 minutes every day, weekends included.');
  add(wake, 15, 'self', 'Wake, water and daylight', 'Open the curtains or step outside for 5 to 10 minutes of light. Morning light anchors your body clock.');
  if (o.ex === 'am') add(wake + 15, 40, 'move', 'Exercise', '30 minutes of cardio or strength, then 5 minutes of stretching.');
  else add(wake + 15, 10, 'move', 'Gentle movement', 'Stretch, a short walk or a mobility routine to wake the body.');
  const bf = o.ex === 'am' ? wake + 60 : wake + 30;
  add(bf, 25, 'meal', 'Breakfast', 'Include protein (eggs, yogurt, beans) and fibre. If afternoon crashes are a problem, try delaying caffeine 60 to 90 minutes after waking.');
  add(Math.max(bf + 25, ws - 20), 15, 'focus', 'Plan the day', 'Pick your top three tasks. Write the first step of the hardest one.');
  const peak = ch === 0 ? ws : ch === 1 ? ws + 60 : ws + 150;
  if (o.life !== 'retired') add(peak, 90, 'focus', 'Deep work block', 'Your sharpest window. Phone in another room, one task, no email.');
  else add(peak, 90, 'focus', 'Learning or project time', 'A language, instrument, volunteering or a creative project keeps the mind sharp.');
  const lunch = Math.max(wake + 300, ws + 180);
  add(lunch, 40, 'meal', 'Lunch', 'Half the plate vegetables, a palm of protein, a fist of whole grains.');
  if (o.ex === 'mid') add(lunch + 40, 35, 'move', 'Exercise', 'Midday workout or a brisk 30-minute walk.');
  else add(lunch + 40, 10, 'move', 'Walk after lunch', 'A 10-minute walk after eating steadies blood sugar and lifts afternoon energy.');
  add(bed - 480, 1, 'self', 'Caffeine cut-off', 'Caffeine lingers for hours; stop about 8 hours before bed.');
  add(Math.max(lunch + 120, we - 180), 60, 'focus', 'Shallow work and admin', 'Email, meetings and errands fit the afternoon dip.');
  if (o.ex === 'pm') add(we + 30, 45, 'move', 'Exercise', 'Cardio or strength. Finish 2 to 3 hours before bed if late workouts keep you up.');
  if (o.life === 'student') add(we + 100, 60, 'focus', 'Study block', 'Active recall and spaced repetition beat rereading. 50 minutes on, 10 off.');
  const dinner = bed - 180;
  add(dinner, 45, 'meal', 'Dinner', 'Finish eating 2 to 3 hours before bed so digestion doesn\'t disturb sleep.');
  add(dinner + 60, 60, 'rest', o.life === 'parent' ? 'Family time and kids\' bedtime' : 'Connection and hobbies', 'Time with people you love, reading, music or a craft. Social connection is a pillar of health.');
  add(bed - 60, 1, 'rest', 'Screens off, lights dim', 'Bright screens and stimulating content delay sleep. Switch to paper, low lamps and calm.');
  add(bed - 45, 30, 'rest', 'Wind-down routine', 'Tidy for tomorrow, a warm shower, journaling or a breathing exercise.');
  add(bed - 15, 1, 'sleep', 'Lights out', 'Cool, dark, quiet room. If you can\'t sleep after about 20 minutes, get up and do something calm until sleepy.');
  const ord = x => ((x.s - wake) + 1440) % 1440;
  b.sort((x, y) => ord(x) - ord(y));
  const sl = b.findIndex(x => x.t === 'Sleep'); if (sl > -1) b.push(b.splice(sl, 1)[0]);
  return b;
};
D.plan = () => D.buildPlan(D.S.plan || D.defPlan());
D.bedMin = () => { const p = Object.assign(D.defPlan(), D.S.plan || {}); return ((D.toMin(p.wake) - p.sleepH * 60 - 15) % 1440 + 1440) % 1440; };
D.ring = (blocks, light) => {
  const cx = 200, cy = 200, R = 150, r = 110; let s = '';
  const pt = (m, rad) => { const a = (m / 1440) * 2 * Math.PI - Math.PI / 2; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; };
  const fg = light ? '#fff' : 'currentColor', bgc = light ? 'rgba(255,255,255,.18)' : 'var(--line)';
  s += `<circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="${bgc}" stroke-width="${R - r}"/>`;
  for (const x of blocks) {
    if (x.d < 5) continue; const d = Math.min(x.d, 1439), e = x.s + d, lg = d > 720 ? 1 : 0;
    const [a1, b1] = pt(x.s, R), [a2, b2] = pt(e, R), [a3, b3] = pt(e, r), [a4, b4] = pt(x.s, r);
    s += `<path d="M${a1} ${b1}A${R} ${R} 0 ${lg} 1 ${a2} ${b2}L${a3} ${b3}A${r} ${r} 0 ${lg} 0 ${a4} ${b4}Z" fill="${light && x.cat === 'focus' ? '#a9c0ff' : D.COL[x.cat]}" stroke="${light ? '#2f5bea' : 'var(--card)'}" stroke-width="2"><title>${D.esc(x.t)} ${D.fmt(x.s)}</title></path>`;
  }
  for (let h = 0; h < 24; h += 3) { const [x, y] = pt(h * 60, R + 22); s += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-family="Inter" fill="${fg}" opacity=".85">${h === 0 ? '12a' : h === 12 ? '12p' : h < 12 ? h + 'a' : (h - 12) + 'p'}</text>`; }
  for (let h = 0; h < 24; h++) { const [x1, y1] = pt(h * 60, R + 4), [x2, y2] = pt(h * 60, R + (h % 3 ? 7 : 11)); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${fg}" opacity=".5"/>`; }
  const nm = D.nowMin(), [hx, hy] = pt(nm, R + 2);
  s += `<line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="var(--sun)" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="var(--sun)"/>`;
  const cur = D.curBlock(blocks);
  s += `<text x="${cx}" y="${cy - 28}" text-anchor="middle" font-family="Inter" font-size="13" fill="${fg}" opacity=".85">Now · ${D.fmt(nm)}</text><text x="${cx}" y="${cy + 38}" text-anchor="middle" font-family="Outfit" font-weight="700" font-size="17" fill="${fg}">${D.esc(cur ? cur.t : 'Free time')}</text>`;
  return `<svg class="ring" viewBox="0 0 400 400" role="img" aria-label="24-hour routine ring">${s}</svg>`;
};
D.curBlock = blocks => { const nm = D.nowMin(); return blocks.find(x => { const e = (x.s + x.d) % 1440; return x.d >= 5 && (x.s <= e ? nm >= x.s && nm < e : nm >= x.s || nm < e); }); };
D.nextBlocks = (blocks, n) => { const nm = D.nowMin(); return blocks.map(x => ({ x, dt: ((x.s - nm) + 1440) % 1440 })).filter(o => o.dt > 0).sort((a, b) => a.dt - b.dt).slice(0, n); };
D.legend = (light) => Object.keys(D.CATN).map(k => `<span><i class="dot" style="background:${light && k === 'focus' ? '#a9c0ff' : D.COL[k]}"></i>${D.CATN[k]}</span>`).join('');

/* ---------- HABITS ENGINE ---------- */
D.H = {
  sched: (h, k) => !(D.onVac && D.onVac(k)) && (h.freq.kind !== 'days' || (h.freq.days || []).includes(D.parse(k).getDay())),
  done: (h, k) => h.type === 'quit' ? !h.days[k] : (h.days[k] || 0) >= (h.target || 1),
  streak: h => {
    const t = D.td();
    if (h.type === 'quit') { const rel = Object.keys(h.days).filter(k => h.days[k]).sort().pop(); const from = rel ? D.addDays(rel, 1) : h.created; return Math.max(0, Math.round((D.parse(t) - D.parse(from)) / 864e5)); }
    if (h.freq.kind === 'weekly') {
      let n = 0, w = D.weekStart(t); const cnt = ws => { let c = 0; for (let i = 0; i < 7; i++) if (D.H.done(h, D.addDays(ws, i))) c++; return c; };
      if (cnt(w) < h.freq.n) w = D.addDays(w, -7);
      for (let i = 0; i < 200 && cnt(w) >= h.freq.n; i++) { n++; w = D.addDays(w, -7); }
      return n;
    }
    let n = 0, k = t; if (!D.H.done(h, k)) k = D.addDays(k, -1);
    for (let i = 0; i < 1500; i++) { if (k < h.created && !h.days[k]) break; if (!D.H.sched(h, k)) { k = D.addDays(k, -1); continue; } if (D.H.done(h, k) || (h.frz || {})[k]) { n++; k = D.addDays(k, -1); } else break; }
    return n;
  },
  rate: (h, days = 30) => {
    if (h.type === 'quit') { const L = D.lastN(days).filter(k => k >= h.created); if (!L.length) return 0; const c = L.filter(k => !h.days[k]).length; return Math.round(c / L.length * 100); }
    if (h.freq.kind === 'weekly') { let met = 0; for (let i = 0; i < 4; i++) { const ws = D.addDays(D.weekStart(D.td()), -7 * i); let c = 0; for (let j = 0; j < 7; j++) if (D.H.done(h, D.addDays(ws, j))) c++; if (c >= h.freq.n || i === 0 && c >= h.freq.n) met++; } return Math.round(met / 4 * 100); }
    let s = 0, d = 0; D.lastN(days).forEach(k => { if (D.H.sched(h, k) && (k >= h.created || D.H.done(h, k))) { s++; if (D.H.done(h, k)) d++; } }); return s ? Math.round(d / s * 100) : 0;
  },
  todayList: () => D.S.habits.filter(h => !h.archived && (h.type === 'quit' || D.H.sched(h, D.td()))),
  tap: (h, k) => {
    const before = D.H.done(h, k);
    if (h.type === 'quit') { if (h.days[k]) delete h.days[k]; else h.days[k] = 1; }
    else { const t = h.target || 1; const v = (h.days[k] || 0) + 1; if (v > t) delete h.days[k]; else h.days[k] = v; }
    const after = D.H.done(h, k);
    if (h.type !== 'quit' && after && !before && k === D.td()) { h.at = h.at || {}; h.at[k] = D.nowMin(); }
    if (h.type !== 'quit' && before !== after) { D.S.coins.earned += after ? 5 : -5; if (after && k === D.td()) D.toast('+10 XP · +5 coins'); }
    D.save();
  },
  totalChecks: () => D.S.habits.reduce((a, h) => a + (h.type === 'quit' ? 0 : Object.keys(h.days).filter(k => D.H.done(h, k)).length), 0)
};
D.newHabit = (name, cat, o) => Object.assign({ id: D.uid(), name, cat: cat || 'self', cue: '', type: 'build', freq: { kind: 'daily', n: 3, days: [1,2,3,4,5] }, target: 1, unit: '', tod: 'any', remind: '', archived: false, days: {}, notes: {}, created: D.td() }, o || {});
D.addHabit = (name, cat, o) => { if (D.S.habits.some(h => h.name.toLowerCase() === name.toLowerCase() && !h.archived)) { D.toast('Already tracking that'); return false; } D.S.habits.push(D.newHabit(name, cat, o)); D.save(); D.toast('Habit added'); return true; };
D.xp = () => { const S = D.S; const p = Object.values(S.progs).reduce((a, o) => a + Object.keys(o).length, 0); const f = Object.values(S.focus).reduce((a, n) => a + n, 0); const rl = Object.values(S.rlog || {}).reduce((a, l) => a + l.length, 0), cr = Object.keys(S.courses || {}).length, as = S.assess ? (S.assess.wheel || []).length + Object.values(S.assess.res || {}).reduce((a, l) => a + l.length, 0) : 0; return D.H.totalChecks() * 10 + p * 5 + f * 5 + Object.keys(S.journal).length * 5 + S.sleep.length * 5 + rl * 10 + cr * 10 + as * 5 + (S.thoughts || []).length * 5 + Object.values(S.qdone || {}).reduce((a, l) => a + l.length, 0) * 50; };
D.level = () => { const xp = D.xp(); const lv = Math.floor(Math.sqrt(xp / 50)) + 1; return { xp, lv, lo: 50 * (lv - 1) ** 2, hi: 50 * lv ** 2 }; };
D.coins = () => D.S.coins.earned - D.S.coins.spent + Object.values(D.S.progs).reduce((a, o) => a + Object.keys(o).length * 3, 0) + Object.keys(D.S.courses || {}).length * 3;

/* ---------- SLEEP + ENERGY ---------- */
D.sleepMins = e => { const b = D.toMin(e.bed), w = D.toMin(e.wake); return Math.max(0, ((w - b + 1440) % 1440) - (+e.lat || 0) - (+e.awake || 0)); };
D.sleepDebt = () => {
  const need = (Object.assign(D.defPlan(), D.S.plan || {}).sleepH) * 60; const L = D.lastN(14); let debt = 0, n = 0;
  L.forEach((k, i) => { const e = D.S.sleep.find(x => x.d === k); if (e) { n++; const w = 0.5 + 0.5 * (i / 13); debt += (need - D.sleepMins(e)) * w; } });
  return { debt: Math.max(0, debt), n, need };
};
D.energy = () => {
  const p = Object.assign(D.defPlan(), D.S.plan || {});
  const wake = D.toMin(p.wake), bed = D.bedMin(); const awake = ((bed - wake + 1440) % 1440) || 960;
  const debtH = D.sleepDebt().debt / 60; const pen = Math.min(0.25, debtH * 0.025);
  const g = (t, m, s) => Math.exp(-((t - m) ** 2) / (2 * s * s));
  const pts = [];
  for (let t = 0; t <= awake; t += 10) {
    const h = t / 60;
    let e = 0.5 + 0.32 * g(h, 3.5, 1.7) - 0.2 * g(h, 7.5, 1.2) + 0.24 * g(h, 11, 1.6) - 0.38 * Math.exp(-h / 0.7) - 0.3 * Math.max(0, (h - (awake / 60 - 2)) / 2) - pen;
    pts.push([wake + t, D.clamp(e, 0.05, 1)]);
  }
  return { pts, wake, bed, awake, marks: [['Grogginess', wake, wake + 60], ['Morning peak', wake + 150, wake + 270], ['Afternoon dip', wake + 390, wake + 510], ['Evening peak', wake + 600, wake + 720], ['Melatonin window', bed - 90, bed - 15]] };
};

/* ---------- CHARTS ---------- */
/* Line/area chart drawn at real pixel size. series: [{pts:[[x,y]], color, area, dash}] */
D.lineChart = (el, series, o = {}) => {
  const draw = () => {
    const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
    const small = W < 520, pl = small ? 30 : 40, pr = 12, pt = 14, pb = 28;
    const xs = series.flatMap(s => s.pts.map(p => p[0])), ys = series.flatMap(s => s.pts.map(p => p[1]));
    const x0 = o.xmin ?? Math.min(...xs), x1 = o.xmax ?? Math.max(...xs), y0 = o.ymin ?? Math.min(0, ...ys), y1 = o.ymax ?? (Math.max(...ys, 1) * 1.1);
    const X = x => pl + (x - x0) / ((x1 - x0) || 1) * (W - pl - pr), Y = y => pt + (1 - (y - y0) / ((y1 - y0) || 1)) * (H - pt - pb);
    let s = '';
    (o.bands || []).forEach(b => { const a = X(b[1]), z = X(b[2]); if (z > pl && a < W - pr) s += `<rect x="${Math.max(pl, a)}" y="${pt}" width="${Math.min(W - pr, z) - Math.max(pl, a)}" height="${H - pt - pb}" fill="${b[3]}" opacity=".13"/>${!small || b[4] ? `<text x="${(Math.max(pl, a) + Math.min(W - pr, z)) / 2}" y="${pt + 12}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">${D.esc(small ? b[0].split(' ')[0] : b[0])}</text>` : ''}`; });
    const yt = o.yticks || [y0, (y0 + y1) / 2, y1];
    yt.forEach(v => { s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".7">${D.esc(o.yfmt ? o.yfmt(v) : D.round(v, 1))}</text>`; });
    (o.xticks || []).forEach((t, i) => { if (small && i % 2) return; s += `<text x="${X(t[0])}" y="${H - 8}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">${D.esc(t[1])}</text>`; });
    (o.hlines || []).forEach(hl => { s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(hl[0])}" y2="${Y(hl[0])}" stroke="${hl[1]}" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${W - pr}" y="${Y(hl[0]) - 5}" text-anchor="end" font-size="11" fill="${hl[1]}">${D.esc(hl[2] || '')}</text>`; });
    series.forEach(se => {
      if (!se.pts.length) return;
      const d = se.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
      if (se.area) s += `<path d="${d}L${X(se.pts[se.pts.length - 1][0])} ${Y(y0)}L${X(se.pts[0][0])} ${Y(y0)}Z" fill="${se.color}" opacity=".18"/>`;
      s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="2.5" stroke-linejoin="round" ${se.dash ? 'stroke-dasharray="5 4"' : ''}/>`;
      if (se.dots) se.pts.forEach(p => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5" fill="${se.color}"/>`; });
    });
    if (o.now != null && o.now >= x0 && o.now <= x1) s += `<line x1="${X(o.now)}" x2="${X(o.now)}" y1="${pt}" y2="${H - pb}" stroke="var(--sun)" stroke-width="2.5"/><text x="${X(o.now) + 4}" y="${H - pb - 6}" font-size="11" font-weight="600" fill="currentColor">Now</text>`;
    el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${D.esc(o.label || 'Chart')}">${s}</svg>`;
  };
  D.observe(el, draw);
};
/* Column bars in HTML */
D.cols = (items, max, o = {}) => `<div class="cols" style="${o.h ? '--h:' + o.h + 'px' : ''}">${items.map(it => `<div class="col" title="${D.esc(it[0] + ': ' + it[1])}"><span class="cv">${D.esc(it[2] ?? '')}</span><div class="cb">${o.goal ? `<b class="gl" style="bottom:${D.clamp(o.goal / max * 100, 0, 100)}%"></b>` : ''}<i style="height:${max ? D.clamp(it[1] / max * 100, 0, 100) : 0}%;background:${it[3] || 'var(--c-move)'}"></i></div><span class="cl">${D.esc(it[0])}</span></div>`).join('')}</div>`;
D.bar = (pct, color) => `<div class="bar"><i style="width:${D.clamp(pct, 0, 100)}%;${color ? 'background:' + color : ''}"></i></div>`;

/* ---------- ICS (calendar export with alarms) ---------- */
D.ics = (events) => {
  const e = s => String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const t = D.td().replace(/-/g, ''); const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Healthy Routine//Routine//EN', 'CALSCALE:GREGORIAN'];
  events.forEach((ev, i) => {
    const st = D.hhmm(ev.s).replace(':', '') + '00', en = D.hhmm(ev.s + Math.max(ev.d, 5)).replace(':', '') + '00';
    const endDate = (ev.s + Math.max(ev.d, 5)) >= 1440 ? D.addDays(D.td(), 1).replace(/-/g, '') : t;
    L.push('BEGIN:VEVENT', 'UID:dayform-' + i + '-' + D.uid() + '@dayform', 'DTSTAMP:' + stamp, 'DTSTART:' + t + 'T' + st, 'DTEND:' + endDate + 'T' + en, 'RRULE:' + (ev.rrule || 'FREQ=DAILY'), 'SUMMARY:' + e(ev.t), 'DESCRIPTION:' + e(ev.why || ''));
    if (ev.alarm !== false) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(ev.t), 'TRIGGER:-PT' + (ev.before || 0) + 'M', 'END:VALARM');
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR'); return L.join('\r\n');
};

/* ---------- SOUND + REMINDERS ---------- */
let AC = null;
D.audio = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; };
document.addEventListener('pointerdown', () => { if (!AC) D.audio(); }, { once: true });
D.beep = (f = 660, ms = 180, n = 2) => { const a = AC; if (!a || !D.S.set.sound) return; for (let i = 0; i < n; i++) { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.connect(g); g.connect(a.destination); const t = a.currentTime + i * (ms / 1000 + 0.08); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000); o.start(t); o.stop(t + ms / 1000 + 0.02); } };
const fired = new Set();
D.notify = msg => { D.toast(msg, true); D.beep(); const d = D.caps.desktop; if (d && d.notification && D.S.set.notify) d.notification.show({ body: String(msg).slice(0, 300) }).catch(() => {}); else if (!d && D.S.set.notify && window.Notification && Notification.permission === 'granted') { try { new Notification('Healthy Routine', { body: String(msg).slice(0, 300) }); } catch (e) {} } };
const once = (key, msg) => { if (fired.has(key)) return; fired.add(key); D.notify(msg); };
setInterval(() => {
  const S = D.S, nm = D.nowMin(), k = D.td(), dow = new Date().getDay();
  if (S.set.remind) {
    D.plan().forEach(b => { if (b.t !== 'Sleep' && b.s === nm) once(k + b.t + nm, 'Reminder: ' + b.t); });
    S.habits.forEach(h => { if (!h.archived && h.remind && D.toMin(h.remind) === nm && !D.H.done(h, k)) once(k + h.id, 'Habit reminder: ' + h.name); });
    (S.routines || []).forEach(r => { if (r.days.includes(dow) && D.toMin(r.start) === nm && !((S.rlog || {})[r.id] || []).includes(k)) once(k + r.id, 'Time for your routine: ' + r.n); });
    (S.meds || []).forEach(m => { if ((m.days || [0,1,2,3,4,5,6]).includes(dow)) m.times.forEach(t => { if (D.toMin(t) === nm && !((S.medlog || {})[k] || {})[m.id + '|' + t]) once(k + m.id + t, 'Reminder: ' + m.n + (m.dose ? ' · ' + m.dose : '')); }); });
    const f = S.fast; if (f && f.start && (Date.now() - f.start) / 36e5 >= f.goal) once('fast' + f.start, 'You reached your ' + f.goal + '-hour fasting goal');
  }
  const iv = S.set.iv || {}; const from = D.toMin(iv.from || '09:00'), to = D.toMin(iv.to || '18:00');
  if (dow > 0 && dow < 6 && nm >= from && nm <= to) {
    const el = nm - from;
    if (iv.water && el > 0 && el % iv.water === 0) once(k + 'w' + nm, 'Time for a glass of water');
    if (iv.move && el > 0 && el % iv.move === 0) once(k + 'm' + nm, 'Stand up and move for 2 minutes');
    if (iv.eyes && el > 0 && el % iv.eyes === 0) once(k + 'e' + nm, 'Eye break: look at something 20 feet away for 20 seconds');
  }
  D.desktopSync && D.desktopSync();
}, 20000);
D.applyA11y = () => { const s = D.S.set, r = document.documentElement; document.body.style.zoom = (s.textSize || 100) / 100; r.classList.toggle('hc', !!s.contrast); r.classList.toggle('calm', !!s.calm); };

/* ---------- SYNC (private per-person store) ---------- */
let docRef = null, writing = false, pending = false;
D.syncState = 'local';
const setSync = s => { D.syncState = s; const p = $('#syncPill'); if (p) { p.textContent = { local: 'Saved on this device', connecting: 'Connecting…', synced: 'Synced', offline: 'Offline · saved locally', error: 'Sync paused · saved locally' }[s]; p.dataset.s = s; } };
function queueSync() { if (!docRef) return; clearTimeout(syncT); syncT = setTimeout(flush, 1200); }
async function flush() {
  if (!docRef) return; if (writing) { pending = true; return; } writing = true;
  try { const body = JSON.parse(JSON.stringify(D.S)); if (JSON.stringify(body).length > 240000) { body.coach = body.coach.slice(-10); } await docRef.set(body); setSync('synced'); }
  catch (e) { setSync(e && e.code === 'quota_exceeded' ? 'error' : 'error'); }
  writing = false; if (pending) { pending = false; flush(); }
}
D.commDocs = []; D.names = {};
D.myComm = () => (D.commDocs.find(d => d.id === D.me) || {}).data || null;
D.writeComm = (() => { let busy = false, next = null; const run = async body => { busy = true; try { await D.db.doc('community/' + D.me).set(body); } catch (e) { D.toast('Couldn\'t post right now'); } busy = false; if (next) { const n = next; next = null; run(n); } }; return body => { if (!D.db || !D.me) return; body.updatedAt = Date.now(); if (busy) next = body; else run(body); }; })();
D.resolveNames = async () => { if (!D.user) return; const ids = D.commDocs.map(d => d.id); if (!ids.length) return; try { const ps = await D.user.profiles(ids); ids.forEach(id => { D.names[id] = (ps[id] && ps[id].name) || 'Someone'; }); } catch (e) {} };
D.initCaps = async () => {
  if (!window.hostAI || !window.hostAI.use) { setSync('local'); return; }
  setSync('connecting');
  const names = ['db', 'user', 'sample', 'downloads', 'tts', 'dictation', 'desktop', 'room'];
  await Promise.all(names.map(n => D.cap(n)));
  D.db = D.caps.db; D.user = D.caps.user;
  if (D.db && D.user) {
    let id = null; try { id = await D.user.id(); } catch (e) {}
    if (id) {
      D.me = id; docRef = D.db.doc('data/users/' + id + '/state');
      const tm = setTimeout(() => setSync('offline'), 10000);
      docRef.onSnapshot(snap => {
        if (snap.metadata.hasPendingWrites) return;
        if (snap.exists) {
          const r = snap.data();
          if ((r.updatedAt || 0) > (D.S.updatedAt || 0)) { D.S = norm(JSON.parse(JSON.stringify(r))); try { localStorage.setItem(KEY, JSON.stringify(D.S)); } catch (e) {} D.rerender(); }
          else if ((r.updatedAt || 0) < (D.S.updatedAt || 0)) queueSync();
        } else if (D.S.updatedAt) queueSync();
        if (!snap.metadata.fromCache) { clearTimeout(tm); setSync('synced'); }
      }, () => { clearTimeout(tm); setSync('error'); docRef = null; });
      const ct = setTimeout(() => { D.commState = 'slow'; }, 10000);
      D.db.collection('community').onSnapshot(snap => { clearTimeout(ct); D.commState = 'ok'; D.commDocs = snap.docs.map(d => ({ id: d.id, data: d.data() })); D.resolveNames().then(() => { const v = D.V[D.cur]; v && v.live && v.live(); }); }, () => { clearTimeout(ct); D.commState = 'error'; const v = D.V[D.cur]; v && v.live && v.live(); });
    } else setSync('local');
  } else setSync('local');
  D.desktopInit && D.desktopInit();
  D.roomInit && D.roomInit();
  const v = D.V[D.cur]; v && v.caps && v.caps();
  if (['coach', 'mind', 'community', 'settings', 'today', 'courses'].includes(D.cur)) D.rerender();
};

/* ---------- ONBOARDING ---------- */
D.GOALMAP = { sleep: ['Same wake time daily', 'sleep', 'No screens in bed', 'sleep'], energy: ['Morning sunlight 10 min', 'self', 'Walk after lunch', 'move'], fit: ['30 min exercise', 'move', 'Strength training', 'move'], weight: ['Protein at breakfast', 'meal', 'No sugary drinks', 'meal'], stress: ['Meditate 5 minutes', 'rest', 'Gratitude journal', 'rest'], focus: ['Plan top 3 tasks', 'focus', '90-min deep work block', 'focus'], food: ['5 servings of fruit and veg', 'meal', 'Cook dinner at home', 'meal'], connect: ['Call a friend or family member', 'rest', 'Time in nature', 'rest'] };
D.onboard = () => {
  const G = [['sleep', 'Sleep better'], ['energy', 'More energy'], ['fit', 'Get fitter'], ['weight', 'Manage weight'], ['stress', 'Less stress'], ['focus', 'Better focus'], ['food', 'Eat healthier'], ['connect', 'More connection']];
  D.modal(`<form data-s="obDone"><h2>Welcome to Healthy Routine</h2><p>Four quick questions and we'll build your routine, habits and plan. You can change everything later.</p>
  <label for="obName">What should we call you?</label><input id="obName" autocomplete="given-name" placeholder="Your first name">
  <label>What do you want most? Pick any.</label><div class="chips">${G.map(g => `<label class="chip"><input type="checkbox" name="g" value="${g[0]}" ${['sleep', 'energy'].includes(g[0]) ? 'checked' : ''}> ${g[1]}</label>`).join('')}</div>
  <div class="g2" style="gap:10px"><div><label for="obWake">Usual wake time</label><input type="time" id="obWake" value="06:45"></div><div><label for="obSleep">Sleep target</label><select id="obSleep"><option>7</option><option>7.5</option><option selected>8</option><option>8.5</option><option>9</option></select></div></div>
  <label for="obQ">When do you naturally get sleepy?</label><select id="obQ"><option value="0">Before 10 pm (early bird)</option><option value="1" selected>10 pm to midnight</option><option value="2">After midnight (night owl)</option></select>
  <div class="row" style="margin-top:16px"><button class="btn sun">Build my plan</button><button type="button" class="btn alt" data-g="obSkip">Skip for now</button></div></form>`);
};
D.G.obSkip = () => { D.S.onboarded = true; D.save(); D.closeModal(); };
D.G.obDone = f => {
  const S = D.S; S.set.name = $('#obName').value.trim(); const q = $('#obQ').value;
  S.plan = Object.assign(D.defPlan(), S.plan || {}, { wake: $('#obWake').value || '06:45', sleepH: +$('#obSleep').value, q: [q, q, q], chrono: +q });
  const goals = $$('input[name=g]:checked', f).map(i => i.value); S.goalsPicked = goals;
  goals.forEach(g => { const m = D.GOALMAP[g]; if (!m) return; [[m[0], m[1]], [m[2], m[3]]].forEach(([n, c]) => { if (!S.habits.some(h => h.name === n)) S.habits.push(D.newHabit(n, c)); }); });
  S.onboarded = true; S.seeded = true; D.save(); D.closeModal(); D.toast('Your plan is ready'); D.go('today'); D.rerender();
};

/* ---------- BOOT ---------- */
D.boot = () => {
  try { D.last = JSON.parse(sessionStorage.getItem('dayform-last') || '{}'); } catch (e) { D.last = {}; }
  $('#groups').innerHTML = D.GROUPS.map(g => `<a href="#${g[2][0]}" data-grp="${g[0]}" title="${g[3]}">${(D.ICONS || {})[g[0]] || ''}<span>${g[1]}</span></a>`).join('');
  $('#groups').addEventListener('click', e => { const a = e.target.closest('a[data-grp]'); if (!a) return; e.preventDefault(); const g = D.GROUPS.find(x => x[0] === a.dataset.grp); const cur = D.groupOf(D.cur); D.go(cur === g[0] ? g[2][0] : (D.last[g[0]] || g[2][0])); });
  D.applyA11y();
  D.route();
  if (!D.S.onboarded) D.onboard();
  D.initCaps();
  setInterval(() => { if (D.cur === 'today' || D.cur === 'plan') { const r = $('#ringHere'); if (r) r.innerHTML = D.ring(D.plan(), r.dataset.light === '1'); } }, 60000);
};
}
