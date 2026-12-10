/* Views: Self-checks, Courses, Calendar */
{
const $ = D.$, $$ = D.$$, esc = D.esc;

/* ================= SELF-CHECKS ================= */
let taking = null;
const radar = (vals, prev) => {
  const n = vals.length, cx = 190, cy = 175, R = 120; const pt = (i, v) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [cx + Math.cos(a) * R * v / 10, cy + Math.sin(a) * R * v / 10]; };
  let s = ''; [2, 4, 6, 8, 10].forEach(l => { s += `<polygon points="${vals.map((_, i) => pt(i, l).join(',')).join(' ')}" fill="none" stroke="var(--line)"/>`; });
  vals.forEach((_, i) => { const [x, y] = pt(i, 10); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)"/>`; const [lx, ly] = pt(i, 12.4); s += `<text x="${lx}" y="${ly}" text-anchor="${Math.abs(lx - cx) < 10 ? 'middle' : lx > cx ? 'start' : 'end'}" dominant-baseline="middle" font-size="12" fill="currentColor">${esc(D.C.WHEEL[i])}</text>`; });
  if (prev) s += `<polygon points="${prev.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="none" stroke="var(--mute)" stroke-dasharray="4 4" stroke-width="1.5"/>`;
  s += `<polygon points="${vals.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="var(--c-focus)" fill-opacity=".25" stroke="var(--c-focus)" stroke-width="2.5"/>`;
  vals.forEach((v, i) => { const [x, y] = pt(i, v); s += `<circle cx="${x}" cy="${y}" r="4" fill="var(--c-focus)"/>`; });
  return `<svg viewBox="-40 0 460 350" role="img" aria-label="Wellness wheel" style="width:100%;max-width:460px;display:block;margin:0 auto;color:var(--ink)">${s}</svg>`;
};
const WLINK = { Physical: 'move', Sleep: 'sleep', Nutrition: 'food', Emotional: 'mind', Social: 'community', 'Work and purpose': 'plan', Financial: 'learn', 'Fun and rest': 'mind' };
D.V.selfcheck = {
  html() {
    const S = D.S; S.assess = S.assess || { wheel: [], res: {} };
    const W = S.assess.wheel, last = W[W.length - 1], prev = W[W.length - 2]; const cur = (last && last.v) || D.C.WHEEL.map(() => 5);
    const low = last ? D.C.WHEEL.map((n, i) => [n, last.v[i]]).sort((a, b) => a[1] - b[1]).slice(0, 2) : [];
    const t = taking && D.C.CHECKS.find(c => c[0] === taking);
    return `<section class="band"><div class="wrap"><h1>Self-checks</h1><p class="lead">Quick, private check-ins on how you're doing. Take them every few weeks to see change over time. These are wellness reflections, not medical tests or diagnoses.</p>
<div class="g2" style="margin-top:18px"><div class="card"><h2>Wellness wheel</h2><p class="small">Rate each area of life from 1 (struggling) to 10 (thriving).</p>${D.C.WHEEL.map((n, i) => `<div class="wrow"><label for="wh${i}">${n}</label><input type="range" id="wh${i}" min="1" max="10" value="${cur[i]}" data-i="wh"><b id="whv${i}">${cur[i]}</b></div>`).join('')}<button class="btn" data-a="whSave" style="margin-top:12px">Save today's wheel</button></div>
<div class="card"><div id="whFig">${radar(cur, prev && prev.v)}</div>${last ? `<p class="small" style="text-align:center">Saved ${D.day(last.d)}${prev ? ' · dashed line: ' + D.day(prev.d) : ''}</p><p><b>Focus areas:</b> ${low.map(l => `<button class="chip" data-g="goto" data-v="${WLINK[l[0]]}">${esc(l[0])} (${l[1]})</button>`).join(' ')}</p><button class="btn sm alt" data-a="whAi">Ask the AI coach for a plan</button>` : '<p class="small" style="text-align:center">Save your first wheel to track it over time.</p>'}</div></div>
${t ? `<div class="card" id="tq" style="margin-top:22px"><h2>${esc(t[1])}</h2><p class="small">${esc(t[2])}</p><form data-s="qSubmit">${t[4].map((q, i) => `<fieldset class="qf"><legend>${i + 1}. ${esc(q)}</legend><div class="chips">${t[3].map((o, j) => `<label class="chip"><input type="radio" name="q${i}" value="${j}" required> ${esc(o)}</label>`).join('')}</div></fieldset>`).join('')}<div class="row" style="margin-top:14px"><button class="btn">See my result</button><button type="button" class="btn alt" data-a="qCancel">Cancel</button></div></form></div>` : ''}
<h2 style="margin-top:30px">Quick checks</h2><div class="grid">${D.C.CHECKS.map(c => { const h = S.assess.res[c[0]] || []; const l = h[h.length - 1]; const band = l && c[5].find(b => l.s >= b[0] && l.s <= b[1]); return `<div class="card"><h3>${esc(c[1])}</h3><p class="small">${c[4].length} questions · about 1 minute</p>${l ? `<p><span class="tag">${esc(band ? band[2] : '')}</span> <span class="small">${l.s} points on ${D.day(l.d)}</span></p><p class="small">${esc(band ? band[3] : '')}</p>${h.length > 1 ? `<p class="small">History: ${h.slice(-6).map(x => x.s).join(' → ')}</p>` : ''}` : ''}<button class="btn sm ${l ? 'alt' : ''}" data-a="take" data-id="${c[0]}">${l ? 'Retake' : 'Take the check'}</button></div>`; }).join('')}</div>
<div class="card warn" style="margin-top:22px"><p style="margin:0">For validated screening tools for depression, anxiety and other conditions, visit <a href="https://screening.mhanational.org/screening-tools/" target="_blank" rel="noopener">Mental Health America's free screenings</a> or ask your doctor. If you're in crisis in the US, call or text 988.</p></div>
</div></section>`;
  },
  acts: {
    whSave: () => { const v = D.C.WHEEL.map((_, i) => +$('#wh' + i).value); const W = D.S.assess.wheel; const k = D.td(); if (W.length && W[W.length - 1].d === k) W[W.length - 1].v = v; else W.push({ d: k, v }); D.save(); D.toast('Wheel saved'); D.rerender(); },
    whAi: () => { const l = D.S.assess.wheel[D.S.assess.wheel.length - 1]; D.askCoach('My wellness wheel scores (1-10): ' + D.C.WHEEL.map((n, i) => n + ' ' + l.v[i]).join(', ') + '. Suggest a gentle 2-week plan focused on my two lowest areas.'); },
    take: el => { taking = el.dataset.id; D.rerender(); setTimeout(() => $('#tq') && $('#tq').scrollIntoView({ behavior: 'smooth' }), 30); },
    qCancel: () => { taking = null; D.rerender(); }
  },
  inp: { wh: () => { const v = D.C.WHEEL.map((_, i) => +$('#wh' + i).value); v.forEach((x, i) => { $('#whv' + i).textContent = x; }); const W = D.S.assess.wheel; $('#whFig').innerHTML = radar(v, W.length ? W[W.length - 1].v : null); } },
  sub: { qSubmit: f => { const t = D.C.CHECKS.find(c => c[0] === taking); let s = 0; t[4].forEach((_, i) => { const r = f.querySelector(`input[name=q${i}]:checked`); s += r ? +r.value : 0; }); const R = D.S.assess.res[taking] = D.S.assess.res[taking] || []; R.push({ d: D.td(), s }); taking = null; D.save(); D.rerender(); D.toast('Result saved'); } }
};

/* ================= COURSES ================= */
let cOpen = null, lOpen = null, picked = null;
D.V.courses = {
  html() {
    const S = D.S; S.courses = S.courses || {};
    const done = (c, i) => !!S.courses[c + ':' + i];
    if (cOpen) {
      const c = D.C.COURSES.find(x => x[0] === cOpen); const L = c[3];
      if (lOpen != null) {
        const l = L[lOpen]; const ok = picked != null && picked === l[4];
        return `<section class="band"><div class="wrap narrow"><button class="x" data-a="back">← ${esc(c[1])}</button><p class="small">Lesson ${lOpen + 1} of ${L.length}</p><h1>${esc(l[0])}</h1><p class="lead" style="color:var(--ink)">${esc(l[1])}</p>${D.caps.tts || window.speechSynthesis ? '<button class="btn sm alt" data-a="listen">Listen</button>' : ''}
<div class="card" style="margin-top:20px"><h3>Check your understanding</h3><p>${esc(l[2])}</p><div class="opts">${l[3].map((o, j) => `<button class="opt ${picked === j ? (j === l[4] ? 'right' : 'wrong') : ''} ${picked != null && j === l[4] ? 'right' : ''}" data-a="pick" data-j="${j}" ${picked != null ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>${picked != null ? `<p style="margin-top:12px"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${esc(l[5])}</p>` : ''}</div>
<div class="row" style="margin-top:16px">${picked != null ? (lOpen < L.length - 1 ? '<button class="btn" data-a="next">Next lesson</button>' : '<button class="btn sun" data-a="back">Finish course</button>') : ''}<button class="btn alt" data-a="ask">Ask the coach about this</button></div></div></section>`;
      }
      const n = L.filter((_, i) => done(cOpen, i)).length;
      return `<section class="band"><div class="wrap narrow"><button class="x" data-a="home">← All courses</button><h1>${esc(c[1])}</h1><p class="lead">${esc(c[2])}</p>${D.bar(n / L.length * 100)}<p class="small">${n} of ${L.length} lessons complete</p>
${L.map((l, i) => `<button class="lesson ${done(cOpen, i) ? 'ok' : ''}" data-a="lesson" data-i="${i}"><span>${i + 1}</span><b>${esc(l[0])}</b><em>${done(cOpen, i) ? 'Done' : 'About 2 min'}</em></button>`).join('')}</div></section>`;
    }
    return `<section class="band"><div class="wrap"><h1>Courses</h1><p class="lead">Short daily lessons with a quick check at the end. Each lesson takes about two minutes and earns 10 XP.</p>
<div class="grid" style="margin-top:18px">${D.C.COURSES.map(c => { const n = c[3].filter((_, i) => done(c[0], i)).length; return `<div class="card"><h3>${esc(c[1])}</h3><p class="small">${esc(c[2])}</p>${D.bar(n / c[3].length * 100)}<p class="small">${n}/${c[3].length} lessons</p><button class="btn sm ${n ? 'alt' : ''}" data-a="open" data-id="${c[0]}">${n === c[3].length ? 'Review' : n ? 'Continue' : 'Start'}</button></div>`; }).join('')}</div></div></section>`;
  },
  acts: {
    open: el => { cOpen = el.dataset.id; lOpen = null; picked = null; D.rerender(); window.scrollTo(0, 0); },
    home: () => { cOpen = null; lOpen = null; D.rerender(); },
    back: () => { lOpen = null; picked = null; D.rerender(); window.scrollTo(0, 0); },
    lesson: el => { lOpen = +el.dataset.i; picked = null; D.rerender(); window.scrollTo(0, 0); },
    next: () => { lOpen++; picked = null; D.rerender(); window.scrollTo(0, 0); },
    pick: el => { picked = +el.dataset.j; const key = cOpen + ':' + lOpen; if (!D.S.courses[key]) { D.S.courses[key] = D.td(); D.save(); D.toast('Lesson complete · +10 XP'); } D.rerender(); },
    listen: () => { const l = D.C.COURSES.find(x => x[0] === cOpen)[3][lOpen]; D.say(l[0] + '. ' + l[1]); },
    ask: () => { const l = D.C.COURSES.find(x => x[0] === cOpen)[3][lOpen]; D.askCoach('I just did the Healthy Routine lesson "' + l[0] + '". How can I apply it this week, given my routine and habits?'); }
  }
};

/* ================= CALENDAR ================= */
let mOff = 0, sel = null;
D.V.calendar = {
  html() {
    const S = D.S, now = new Date(); const first = new Date(now.getFullYear(), now.getMonth() + mOff, 1); const ws = S.set.weekStart ?? 1;
    const start = new Date(first); start.setDate(1 - ((first.getDay() - ws + 7) % 7));
    sel = sel || D.td(); const ci = D.cycleInfo ? D.cycleInfo() : null; const starts = ((S.cycle || {}).starts || []);
    const cells = Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return D.dkey(d); });
    const day = D.daily(sel); const wk = (ws ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    const per = d => (S.cycle || {}).show && starts.some(s => d >= s && d < D.addDays(s, (S.cycle.plen || 5)));
    const acts = S.acts.filter(a => a.d === sel), sl = S.sleep.find(x => x.d === sel), mood = S.moods.find(m => m.d === sel), j = S.journal[sel], tasks = S.tasks[sel] || [], food = S.food[sel] || [];
    const hs = S.habits.filter(h => !h.archived && h.type !== 'quit' && D.H.sched(h, sel) && h.created <= sel);
    return `<section class="band"><div class="wrap"><h1>Calendar</h1><p class="lead">Your whole history in one place. Tap a day to see everything you logged.</p>
<div class="g2" style="margin-top:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))"><div class="card"><div class="row sb"><button class="btn sm alt" data-a="m" data-n="-1" aria-label="Previous month">‹</button><h2 style="margin:0">${first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2><button class="btn sm alt" data-a="m" data-n="1" aria-label="Next month">›</button></div>
<div class="cal">${wk.map(w => `<b>${w}</b>`).join('')}${cells.map(d => { const r = D.daily(d); const inM = D.parse(d).getMonth() === first.getMonth(); return `<button class="cd ${inM ? '' : 'out'} ${d === D.td() ? 'td' : ''} ${d === sel ? 'sel' : ''} ${per(d) ? 'per' : ''}" data-a="d" data-d="${d}" style="${r.hab != null && r.hab > 0 ? `--h:${Math.round(r.hab * 100)}%` : ''}" aria-label="${D.day(d)}"><span>${D.parse(d).getDate()}</span><em>${r.sleep != null ? '<i style="background:var(--c-sleep)"></i>' : ''}${r.act ? '<i style="background:var(--c-move)"></i>' : ''}${r.mood != null ? '<i style="background:var(--c-rest)"></i>' : ''}${S.journal[d] ? '<i style="background:var(--c-self)"></i>' : ''}</em></button>`; }).join('')}</div>
<div class="legend"><span><i class="dot" style="background:color-mix(in srgb,var(--c-move) 50%,var(--bg))"></i>Shaded by habits done</span><span><i class="dot" style="background:var(--c-sleep)"></i>Sleep</span><span><i class="dot" style="background:var(--c-move)"></i>Activity</span><span><i class="dot" style="background:var(--c-rest)"></i>Mood</span><span><i class="dot" style="background:var(--c-self)"></i>Journal</span>${(S.cycle || {}).show ? '<span><i class="dot" style="border:2px solid var(--c-rest)"></i>Period</span>' : ''}</div></div>
<div class="card"><h2>${D.day(sel)}</h2>
<p class="lab">Habits ${hs.length ? hs.filter(h => D.H.done(h, sel)).length + '/' + hs.length : '–'}</p>${hs.map(h => D.habitRow(h, sel)).join('') || '<p class="small">No habits scheduled.</p>'}
<div class="stats" style="margin-top:12px"><div class="stat"><b>${sl ? D.dur(D.sleepMins(sl)) : '–'}</b><span>sleep${sl ? ' · quality ' + sl.q + '/5' : ''}</span></div><div class="stat"><b>${mood ? ['', 'Rough', 'Low', 'Okay', 'Good', 'Great'][mood.m] : '–'}</b><span>mood</span></div><div class="stat"><b>${day.act || 0}</b><span>active minutes</span></div><div class="stat"><b>${S.steps[sel] ? S.steps[sel].toLocaleString() : '–'}</b><span>steps</span></div><div class="stat"><b>${S.water[sel] || 0}</b><span>glasses of water</span></div><div class="stat"><b>${food.length ? Math.round(food.reduce((a, x) => a + x.kcal, 0)) : '–'}</b><span>kcal logged</span></div></div>
${acts.length ? `<p class="lab">Activity</p>${acts.map(a => `<p class="small" style="margin:0">${esc(a.type)} · ${a.min} min</p>`).join('')}` : ''}
${tasks.length ? `<p class="lab">Tasks</p>${tasks.map(t => `<p class="small" style="margin:0">${t.done ? '✓' : '○'} ${esc(t.t)}</p>`).join('')}` : ''}
${j ? `<p class="lab">Journal</p><p class="small">${esc((j.tags || []).join(', '))}</p><p>${esc(j.text || '')}</p>` : ''}
${ci && (S.cycle || {}).show && sel >= D.td() ? `<p class="small">${sel >= ci.next && sel < D.addDays(ci.next, ci.plen) ? 'Period predicted' : sel >= ci.fertile[0] && sel <= ci.fertile[1] ? 'Estimated fertile window' : ''}</p>` : ''}
<div class="row" style="margin-top:10px"><button class="btn sm alt" data-g="goto" data-v="sleep">Log sleep</button><button class="btn sm alt" data-g="goto" data-v="mind">Journal</button><button class="btn sm alt" data-g="goto" data-v="move">Log activity</button></div></div></div>
${D.reviewHtml(first.getFullYear(), first.getMonth())}${D.pixelsHtml()}
</div></section>`;
  },
  acts: {
    m: el => { mOff += +el.dataset.n; D.rerender(); },
    d: el => { sel = el.dataset.d; D.rerender(); },
    tapH: el => { const h = D.S.habits.find(x => x.id === el.dataset.id); if (h) { D.H.tap(h, el.dataset.d); D.rerender(); } }
  }
};
}
