/* Views: Habits, Food */
{
const $ = D.$, $$ = D.$$, esc = D.esc;

/* ---------- Pet companion (original design: a sun-sprout called Sol) ---------- */
D.petStage = () => { const lv = D.level().lv; return lv >= 12 ? 4 : lv >= 8 ? 3 : lv >= 5 ? 2 : lv >= 3 ? 1 : 0; };
D.petRatio = () => { const L = D.H.todayList().filter(h => h.type !== 'quit'); return L.length ? L.filter(h => D.H.done(h, D.td())).length / L.length : 0; };
D.petMood = () => { const r = D.petRatio(); return r >= 1 ? 'is beaming. Every habit done today!' : r >= 0.5 ? 'is happy. Keep going!' : r > 0 ? 'is perking up.' : 'is sleepy. Check off a habit to wake them up.'; };
D.petSVG = (size = 160) => {
  const st = D.petStage(), r = D.petRatio(), hy = st === 0 ? 80 : 52 - st * 2, hr = 11 + st * 3;
  let s = `<svg viewBox="0 0 120 125" width="${size}" height="${size}" role="img" aria-label="Your companion" style="display:block;margin:0 auto">`;
  s += `<ellipse cx="60" cy="118" rx="34" ry="5" fill="currentColor" opacity=".08"/>`;
  if (st >= 4) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += `<line x1="${60 + Math.cos(a) * (hr + 14)}" y1="${hy + Math.sin(a) * (hr + 14)}" x2="${60 + Math.cos(a) * (hr + 22)}" y2="${hy + Math.sin(a) * (hr + 22)}" stroke="#ffc533" stroke-width="3" stroke-linecap="round"/>`; }
  s += `<path d="M60 96 L60 ${hy + hr - 2}" stroke="#1fb37a" stroke-width="4" stroke-linecap="round"/>`;
  const leaves = [[-1, 88], [1, 82], [-1, 74], [1, 68]].slice(0, Math.max(1, st));
  leaves.forEach(([d, y]) => { s += `<ellipse cx="${60 + d * 11}" cy="${y}" rx="11" ry="5" transform="rotate(${d * -28} ${60 + d * 11} ${y})" fill="#1fb37a"/><ellipse cx="${60 + d * 11}" cy="${y - 1}" rx="8" ry="2" transform="rotate(${d * -28} ${60 + d * 11} ${y})" fill="#7be0b0" opacity=".7"/>`; });
  if (st >= 3) for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; s += `<ellipse cx="${60 + Math.cos(a) * (hr + 6)}" cy="${hy + Math.sin(a) * (hr + 6)}" rx="7" ry="4.5" transform="rotate(${a * 57.3} ${60 + Math.cos(a) * (hr + 6)} ${hy + Math.sin(a) * (hr + 6)})" fill="#ff8a4c"/>`; }
  s += `<circle cx="60" cy="${hy}" r="${hr}" fill="#ffc533"/><circle cx="${60 - hr * 0.35}" cy="${hy - hr * 0.4}" r="${hr * 0.28}" fill="#fff" opacity=".45"/>`;
  const ey = hy - hr * 0.1, ex = hr * 0.38;
  if (r === 0) s += `<path d="M${60 - ex - 3} ${ey} q3 2 6 0 M${60 + ex - 3} ${ey} q3 2 6 0" stroke="#3a2a10" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  else s += `<circle cx="${60 - ex}" cy="${ey}" r="2.6" fill="#3a2a10"/><circle cx="${60 + ex}" cy="${ey}" r="2.6" fill="#3a2a10"/>`;
  const my = hy + hr * 0.35, mw = hr * 0.4;
  s += r >= 0.5 ? `<path d="M${60 - mw} ${my} q${mw} ${hr * 0.4} ${mw * 2} 0" stroke="#3a2a10" stroke-width="2.4" fill="${r >= 1 ? '#e85d9b' : 'none'}" stroke-linecap="round"/>` : `<path d="M${60 - mw * 0.6} ${my + 1} h${mw * 1.2}" stroke="#3a2a10" stroke-width="2.4" stroke-linecap="round"/>`;
  s += `<circle cx="${60 - hr * 0.62}" cy="${my - 1}" r="2.6" fill="#ff8a9c" opacity=".8"/><circle cx="${60 + hr * 0.62}" cy="${my - 1}" r="2.6" fill="#ff8a9c" opacity=".8"/>`;
  s += `<path d="M38 96 h44 l-5 22 h-34 z" fill="#e8845c"/><rect x="35" y="92" width="50" height="7" rx="3" fill="#d46f48"/></svg>`;
  return s;
};

/* ================= HABITS ================= */
let edit = null, openId = null, showArch = false;
const freqText = h => h.type === 'quit' ? 'Quit habit' : h.freq.kind === 'weekly' ? h.freq.n + '× a week' : h.freq.kind === 'days' ? (h.freq.days || []).sort().map(d => 'SMTWTFS'[d]).join(' ') : 'Daily';
D.V.habits = {
  html() {
    const S = D.S, k = D.td(), L7 = D.lastN(7);
    const act = S.habits.filter(h => !h.archived), list = S.habits.filter(h => !!h.archived === showArch);
    const tl = D.H.todayList().filter(h => h.type !== 'quit'), dn = tl.filter(h => D.H.done(h, k)).length;
    const best = act.reduce((a, h) => Math.max(a, h.type === 'quit' ? 0 : D.H.streak(h)), 0);
    const avg = act.length ? Math.round(act.reduce((a, h) => a + D.H.rate(h), 0) / act.length) : 0;
    const tot = D.H.totalChecks(), lv = D.level();
    const e = edit ? S.habits.find(h => h.id === edit) : null; const f = e || D.newHabit('', 'move');
    const s0 = D.addDays(D.weekStart(k), -77); let heat = '';
    for (let i = 0; i < 84; i++) { const dk = D.addDays(s0, i); const sc = act.filter(h => h.type !== 'quit' && D.H.sched(h, dk)); const n = sc.filter(h => D.H.done(h, dk)).length; const fr = sc.length ? n / sc.length : 0; heat += `<i title="${dk}: ${n} done" style="${dk > k ? 'opacity:.25;' : ''}${n ? `background:color-mix(in srgb,var(--c-move) ${25 + fr * 75}%,var(--line))` : ''}"></i>`; }
    const B = [['First step', tot >= 1], ['Three habits', act.length >= 3], ['7-day streak', best >= 7], ['21-day streak', best >= 21], ['50 check-ins', tot >= 50], ['100 check-ins', tot >= 100], ['Perfect day', tl.length > 0 && dn === tl.length], ['66-day streak', best >= 66], ['Level 5', lv.lv >= 5], ['Level 10', lv.lv >= 10], ['First reward', S.buys.length > 0], ['Goal setter', S.goals.length > 0]];
    return `<section class="band"><div class="wrap">
<h1>Habits</h1><p class="lead">Track daily, weekly or specific-day habits, count quantities, quit bad habits, and earn XP, coins and badges as your companion grows.</p>
${D.jumps([['ht', 'Tracker'], ['hf', 'Add or edit'], ['hg', 'Level and rewards'], ['hi', 'Ideas'], ['hq', 'Quit a habit'], ['hs', 'Stacking and contracts']])}
<div class="stats" style="margin-top:18px"><div class="stat"><b>${dn}/${tl.length}</b><span>done today</span></div><div class="stat"><b>${best}</b><span>best current streak</span></div><div class="stat"><b>${avg}%</b><span>30-day consistency</span></div><div class="stat"><b>${tot}</b><span>total check-ins</span></div><div class="stat"><b>${D.coins()}</b><span>coins to spend</span></div></div>
<div class="g2" style="margin-top:20px" id="ht"><div class="card"><div class="row sb"><h2 style="margin:0">${showArch ? 'Archived habits' : 'This week'}</h2><div class="row"><button class="btn sm alt" data-a="arch">${showArch ? 'Show active' : 'Show archived'}</button><button class="btn sm alt" data-a="hIcs">Reminders to calendar</button></div></div>
${list.length ? list.map((h, i) => `<div class="habit"><div><button class="hname" data-a="hOpen" data-id="${h.id}"><i class="dot" style="background:${D.COL[h.cat]}"></i> ${esc(h.name)}</button><div class="meta">${freqText(h)}${h.target > 1 ? ' · ' + h.target + ' ' + esc(h.unit) : ''}${h.cue ? ' · after I ' + esc(h.cue) : ''}${h.remind ? ' · ⏰ ' + D.fmt(D.toMin(h.remind)) : ''} · ${h.type === 'quit' ? D.H.streak(h) + ' days clean' : D.H.streak(h) + (h.freq.kind === 'weekly' ? '-week' : '-day') + ' streak · ' + D.H.rate(h) + '%'}</div>
<div class="hacts"><button class="x" data-a="hEdit" data-id="${h.id}">Edit</button><button class="x" data-a="hMove" data-id="${h.id}" data-n="-1" aria-label="Move up">↑</button><button class="x" data-a="hMove" data-id="${h.id}" data-n="1" aria-label="Move down">↓</button><button class="x" data-a="hArch" data-id="${h.id}">${h.archived ? 'Restore' : 'Archive'}</button><button class="x" data-a="hDel" data-id="${h.id}">Delete</button></div></div>
<div class="days">${L7.map(d => { const on = D.H.done(h, d), sc = D.H.sched(h, d), c = h.days[d] || 0; return `<button class="chk ${h.type === 'quit' ? (h.days[d] ? 'slip' : 'on') : on ? 'on' : c ? 'part' : ''} ${d === k ? 'today' : ''} ${sc ? '' : 'off'}" data-a="tapD" data-id="${h.id}" data-d="${d}" aria-label="${esc(h.name)} ${D.day(d)}">${D.wd(d)[0]}<span>${h.target > 1 && h.type !== 'quit' ? c : D.parse(d).getDate()}</span></button>`; }).join('')}</div>
${openId === h.id ? D.habitDetail(h) : ''}</div>`).join('') : `<p class="small" style="padding:12px 0">${showArch ? 'No archived habits.' : 'No habits yet. Add one below or pick from the ideas.'}</p>`}
<p class="small">Tap a day to mark it. Counted habits add one per tap. For quit habits, tap a day to record a slip.</p></div>
<div><div class="card"><h3>Last 12 weeks</h3><div class="heat">${heat}</div><p class="small" style="margin-top:8px">Darker means a higher share of scheduled habits completed.</p></div>
<div class="card" style="margin-top:18px" id="hf"><h2>${e ? 'Edit habit' : 'New habit'}</h2>
<form data-s="hSave"><label for="hfN">Name</label><input id="hfN" required value="${esc(f.name)}" placeholder="Walk 10 minutes">
<div class="g2" style="gap:10px"><div><label for="hfT">Type</label><select id="hfT"><option value="build" ${f.type === 'build' ? 'selected' : ''}>Build a habit</option><option value="quit" ${f.type === 'quit' ? 'selected' : ''}>Quit a habit</option></select></div>
<div><label for="hfC">Area</label><select id="hfC">${Object.keys(D.CATN).map(c => `<option value="${c}" ${f.cat === c ? 'selected' : ''}>${D.CATN[c]}</option>`).join('')}</select></div>
<div><label for="hfF">How often</label><select id="hfF"><option value="daily" ${f.freq.kind === 'daily' ? 'selected' : ''}>Every day</option><option value="days" ${f.freq.kind === 'days' ? 'selected' : ''}>Specific days</option><option value="weekly" ${f.freq.kind === 'weekly' ? 'selected' : ''}>Times per week</option></select></div>
<div><label for="hfN2">Times per week</label><input id="hfN2" type="number" min="1" max="7" value="${f.freq.n}"></div></div>
<label>Specific days</label><div class="chips">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => `<label class="chip"><input type="checkbox" name="hd" value="${i}" ${(f.freq.days || []).includes(i) ? 'checked' : ''}> ${d}</label>`).join('')}</div>
<div class="g2" style="gap:10px"><div><label for="hfG">Daily target</label><input id="hfG" type="number" min="1" value="${f.target}"></div><div><label for="hfU">Unit (optional)</label><input id="hfU" value="${esc(f.unit)}" placeholder="glasses, pages, minutes"></div>
<div><label for="hfO">Time of day</label><select id="hfO">${[['any', 'Any time'], ['morning', 'Morning'], ['afternoon', 'Afternoon'], ['evening', 'Evening']].map(o => `<option value="${o[0]}" ${f.tod === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div><div><label for="hfR">Reminder</label><input id="hfR" type="time" value="${esc(f.remind)}"></div></div>
<label for="hfQ">Cue: after I…</label><input id="hfQ" value="${esc(f.cue)}" placeholder="finish lunch">
<div class="row" style="margin-top:12px"><button class="btn">${e ? 'Save changes' : 'Add habit'}</button>${e ? '<button type="button" class="btn alt" data-a="hCancel">Cancel</button>' : ''}</div></form></div></div></div>

<div class="g2" style="margin-top:24px" id="hg"><div class="card"><h2>Level ${lv.lv}</h2><p class="small">${lv.xp} XP · ${lv.hi - lv.xp} XP to level ${lv.lv + 1}. Earn 10 XP per habit, 5 per journal entry, logged night, focus session or program day.</p>${D.bar((lv.xp - lv.lo) / (lv.hi - lv.lo) * 100, 'var(--sun)')}
<h3 style="margin-top:16px">Badges</h3><div class="chips">${B.map(b => `<span class="badge ${b[1] ? 'got' : ''}">${b[1] ? '★' : '☆'} ${b[0]}</span>`).join('')}</div>
<h3 style="margin-top:16px">Companion</h3><div class="petbox">${D.petSVG(150)}<div><form data-s="petName" class="row"><input id="petN" value="${esc(S.pet.name)}" aria-label="Companion name" style="width:150px"><button class="btn sm alt">Rename</button></form><p class="small">${esc(S.pet.name)} ${D.petMood()} ${['Still a seed', 'A little sprout', 'Budding', 'In full bloom', 'Radiant'][D.petStage()]}: grows as you level up.</p></div></div></div>
<div class="card"><h2>Rewards shop</h2><p class="small">You earn 5 coins per completed habit and 3 per program day. Spend them on treats you choose.</p><div class="big">${D.coins()} <small>coins</small></div>
${S.rewards.map(r => `<div class="reward"><span>${esc(r.n)}</span><b>${r.cost}</b><button class="btn sm ${D.coins() >= r.cost ? '' : 'alt'}" data-a="buy" data-id="${r.id}" ${D.coins() >= r.cost ? '' : 'disabled'}>Redeem</button><button class="x" data-a="rDel" data-id="${r.id}" aria-label="Remove reward">×</button></div>`).join('')}
<form data-s="addReward" class="row" style="margin-top:10px"><input id="rwN" placeholder="My reward" required style="flex:1"><input id="rwC" type="number" min="1" value="100" style="width:100px" aria-label="Cost"><button class="btn sm">Add</button></form>
${S.buys.length ? `<p class="small" style="margin-top:10px">Recently redeemed: ${S.buys.slice(-5).reverse().map(b => esc(b.n) + ' (' + D.day(b.d) + ')').join(', ')}</p>` : ''}</div></div>

<div class="g2" style="margin-top:24px">${D.freezeHtml()}${D.questCard()}</div>
<div id="hi" style="margin-top:28px"><h2>Add a proven habit in one tap</h2>${Object.keys(D.C.IDEAS).map(c => `<h3 style="margin-top:14px">${D.CATN[c]}</h3><div class="chips">${D.C.IDEAS[c].map(i => `<button class="chip" data-a="idea" data-n="${esc(i)}" data-cat="${c}">+ ${esc(i)}</button>`).join('')}</div>`).join('')}</div>
<div class="card" id="hq" style="margin-top:24px"><h2>Quit a habit</h2><p class="small">Track days clean. A slip isn't failure: note what triggered it, then start again.</p><div class="chips">${D.C.QUIT.map(q => `<button class="chip" data-a="quit" data-n="${esc(q)}">+ ${esc(q)}</button>`).join('')}</div>
${act.filter(h => h.type === 'quit').map(h => `<div class="reward"><span>${esc(h.name)}</span><b>${D.H.streak(h)} days clean</b><button class="btn sm alt" data-a="slip" data-id="${h.id}">I slipped today</button></div>`).join('')}</div>
<div class="g2" style="margin-top:24px" id="hs">
<div class="card"><h2>Habit stacking</h2><p class="small">Link a new habit to one you already do.</p>
<label for="stA">After I…</label><input id="stA" data-i="stack" value="pour my morning coffee"><label for="stB">I will…</label><input id="stB" data-i="stack" value="write down my top three tasks"><label for="stC">Where</label><input id="stC" data-i="stack" value="at the kitchen table"><label for="stD">Two-minute version</label><input id="stD" data-i="stack" value="write just one task">
<div class="out" id="stOut"></div><div class="row" style="margin-top:10px"><button class="btn alt" data-a="cp" data-t="stOut">Copy</button><button class="btn" data-a="stackAdd">Track as a habit</button></div></div>
<div class="card"><h2>Commitment contract</h2><p class="small">A stake and a referee make you more likely to follow through.</p>
<label for="ccG">My goal</label><input id="ccG" data-i="cc" value="Exercise 3 times a week"><label for="ccW">For how many weeks</label><input id="ccW" type="number" min="1" data-i="cc" value="8"><label for="ccS">If I miss a week, I will…</label><input id="ccS" data-i="cc" value="donate $20 to a cause I choose"><label for="ccR">My referee</label><input id="ccR" data-i="cc" value="my sister">
<div class="out" id="ccOut"></div><button class="btn alt" style="margin-top:10px" data-a="cp" data-t="ccOut">Copy contract</button></div></div>
<div class="card" style="margin-top:24px"><h2>The rules that make habits stick</h2><div class="grid">${D.C.RULES.map(r => `<div><h3 style="font-size:17px">${r[0]}</h3><p class="small" style="margin:0">${r[1]}</p></div>`).join('')}</div></div>
</div></section>`;
  },
  after() { D.V.habits.inp.stack(); D.V.habits.inp.cc(); },
  acts: {
    tapD: el => { const h = D.S.habits.find(x => x.id === el.dataset.id); if (h) { D.H.tap(h, el.dataset.d); D.rerender(); } },
    hOpen: el => { openId = openId === el.dataset.id ? null : el.dataset.id; D.rerender(); },
    hEdit: el => { edit = el.dataset.id; D.rerender(); $('#hf').scrollIntoView({ behavior: 'smooth' }); },
    hCancel: () => { edit = null; D.rerender(); },
    hMove: el => { const a = D.S.habits, i = a.findIndex(h => h.id === el.dataset.id), j = i + +el.dataset.n; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; D.save(); D.rerender(); },
    hArch: el => { const h = D.S.habits.find(x => x.id === el.dataset.id); h.archived = !h.archived; D.save(); D.toast(h.archived ? 'Archived' : 'Restored'); D.rerender(); },
    hDel: el => { const h = D.S.habits.find(x => x.id === el.dataset.id); if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Tap again to delete'; setTimeout(() => { el.dataset.sure = ''; el.textContent = 'Delete'; }, 3500); return; } D.S.habits = D.S.habits.filter(x => x !== h); D.save(); D.toast('Deleted "' + h.name + '"'); D.rerender(); },
    arch: () => { showArch = !showArch; D.rerender(); },
    hIcs: () => { const ev = D.S.habits.filter(h => !h.archived && h.remind).map(h => ({ s: D.toMin(h.remind), d: 10, t: h.name, why: h.cue ? 'After I ' + h.cue : 'Healthy Routine habit', rrule: h.freq.kind === 'days' ? 'FREQ=WEEKLY;BYDAY=' + h.freq.days.map(d => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][d]).join(',') : 'FREQ=DAILY' })); if (!ev.length) { D.toast('Set a reminder time on a habit first'); return; } D.download('my-healthiest-habits-habit-reminders.ics', D.ics(ev)); },
    idea: el => { if (D.addHabit(el.dataset.n, el.dataset.cat)) D.rerender(); },
    quit: el => { if (D.addHabit(el.dataset.n, 'self', { type: 'quit' })) D.rerender(); },
    slip: el => { const h = D.S.habits.find(x => x.id === el.dataset.id); h.days[D.td()] = 1; D.save(); D.toast('Logged. Notice the trigger and start fresh tomorrow'); D.rerender(); },
    buy: el => { const r = D.S.rewards.find(x => x.id === el.dataset.id); if (!r || D.coins() < r.cost) return; D.S.coins.spent += r.cost; D.S.buys.push({ n: r.n, d: D.td(), c: r.cost }); D.save(); D.toast('Enjoy: ' + r.n, true); D.rerender(); },
    rDel: el => { D.S.rewards = D.S.rewards.filter(r => r.id !== el.dataset.id); D.save(); D.rerender(); },
    cp: el => D.copy($('#' + el.dataset.t).textContent),
    stackAdd: () => { if (D.addHabit($('#stB').value.trim(), 'self', { cue: $('#stA').value.trim() })) D.rerender(); },
    note: () => {}
  },
  chg: { hNote: el => { const h = D.S.habits.find(x => x.id === el.dataset.id); if (h) { if (el.value.trim()) h.notes[D.td()] = el.value.trim(); else delete h.notes[D.td()]; D.save(); D.toast('Note saved'); } } },
  inp: {
    stack: () => { const o = $('#stOut'); if (o) o.textContent = `After I ${$('#stA').value}, I will ${$('#stB').value} ${$('#stC').value}.\nOn hard days, I'll still ${$('#stD').value}.`; },
    cc: () => { const o = $('#ccOut'); if (o) o.textContent = `I commit to: ${$('#ccG').value}, for the next ${$('#ccW').value} weeks.\nIf I miss a week, I will ${$('#ccS').value}.\nMy referee, ${$('#ccR').value}, will check in with me every Sunday.\n\nSigned: ________   Date: ${new Date().toLocaleDateString()}`; }
  },
  sub: {
    hSave: f => {
      const S = D.S; const o = { name: $('#hfN').value.trim(), type: $('#hfT').value, cat: $('#hfC').value, freq: { kind: $('#hfF').value, n: D.clamp(+$('#hfN2').value || 3, 1, 7), days: $$('input[name=hd]:checked', f).map(i => +i.value) }, target: Math.max(1, +$('#hfG').value || 1), unit: $('#hfU').value.trim(), tod: $('#hfO').value, remind: $('#hfR').value, cue: $('#hfQ').value.trim() };
      if (o.freq.kind === 'days' && !o.freq.days.length) { D.toast('Pick at least one day'); return; }
      if (edit) { Object.assign(S.habits.find(h => h.id === edit), o); edit = null; D.save(); D.toast('Saved'); }
      else { S.habits.push(D.newHabit(o.name, o.cat, o)); D.save(); D.toast('Habit added'); }
      D.rerender();
    },
    petName: () => { D.S.pet.name = $('#petN').value.trim() || 'Sol'; D.save(); D.rerender(); },
    addReward: () => { D.S.rewards.push({ id: D.uid(), n: $('#rwN').value.trim(), cost: Math.max(1, +$('#rwC').value || 50) }); D.save(); D.rerender(); }
  }
};
D.habitDetail = h => {
  const k = D.td(), s0 = D.addDays(D.weekStart(k), -77); let heat = '';
  for (let i = 0; i < 84; i++) { const dk = D.addDays(s0, i); const on = h.type === 'quit' ? h.days[dk] : D.H.done(h, dk); heat += `<i title="${dk}" style="${dk > k ? 'opacity:.25;' : ''}${on ? 'background:' + (h.type === 'quit' ? 'var(--c-rest)' : D.COL[h.cat]) : ''}"></i>`; }
  const notes = Object.keys(h.notes).sort().reverse().slice(0, 5);
  return `<div class="hdetail"><div class="heat">${heat}</div><p class="small">Started ${D.day(h.created)} · ${h.type === 'quit' ? 'pink squares are slips' : 'last 90 days: ' + D.H.rate(h, 90) + '%'}</p>${D.timingHtml ? D.timingHtml(h) : ''}<label for="hn${h.id}">Note for today</label><input id="hn${h.id}" data-c="hNote" data-id="${h.id}" value="${esc(h.notes[k] || '')}" placeholder="How did it go?">${notes.length ? `<ul class="small">${notes.map(n => `<li><b>${D.day(n)}:</b> ${esc(h.notes[n])}</li>`).join('')}</ul>` : ''}</div>`;
};

/* ================= FOOD ================= */
let fDay = null, fq = '', fMeal = 'Breakfast';
D.targets = () => {
  const p = D.S.prof; const bmr = 10 * p.w + 6.25 * p.h - 5 * p.age + (p.sex === 'm' ? 5 : -161); const tdee = bmr * p.act;
  let kcal = tdee + (p.goal === 'lose' ? -400 : p.goal === 'gain' ? 300 : 0); kcal = Math.max(kcal, p.sex === 'm' ? 1500 : 1200);
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal: Math.round(kcal / 10) * 10, pLo: Math.round(p.w * 1.2), pHi: Math.round(p.w * 1.6), rda: Math.round(p.w * 0.8), fiber: Math.round(kcal / 1000 * 14), water: Math.round(p.w * 33 / 250) };
};
const imp = () => D.S.set.units === 'imperial';
D.wtShow = kg => imp() ? D.round(kg * 2.2046, 1) + ' lb' : D.round(kg, 1) + ' kg';
D.V.food = {
  html() {
    const S = D.S, p = S.prof, t = D.targets(); fDay = fDay || D.td();
    const log = S.food[fDay] || []; const sum = log.reduce((a, x) => ({ k: a.k + x.kcal, p: a.p + x.p, f: a.f + x.f }), { k: 0, p: 0, f: 0 });
    const res = fq ? D.C.FOODS.filter(x => x[0].toLowerCase().includes(fq.toLowerCase()) || x[5].toLowerCase().includes(fq.toLowerCase())).slice(0, 12) : [];
    const recBy = m => D.C.RECIPES.filter(r => r.meal === m || (m === 'Snack' && r.meal === 'Snack'));
    const mp = S.mealPlan || {}; const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], meals = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
    const shop = D.shopList(); const W = D.lastN(7);
    return `<section class="band"><div class="wrap">
<h1>Eat well, on a rhythm</h1><p class="lead">The 2025–2030 Dietary Guidelines centre on "real food": prioritize protein, healthy fats, fruits, vegetables and whole grains; limit highly processed foods, refined carbohydrates, added sugar and sugary drinks.</p>
${D.jumps([['ft', 'Targets'], ['fl', 'Food log'], ['fph', 'Snap a meal'], ['fch', 'What can I cook?'], ['fp', 'Plate and timing'], ['mpl', 'Meal planner'], ['rc', 'Recipes'], ['fw', 'Water']])}
<div class="g2" style="margin-top:20px"><div class="card" id="ft"><h2>Your daily targets</h2>
<div class="g2" style="gap:10px"><div><label for="pfS">Sex (for the formula)</label><select id="pfS" data-c="prof"><option value="f" ${p.sex === 'f' ? 'selected' : ''}>Female</option><option value="m" ${p.sex === 'm' ? 'selected' : ''}>Male</option></select></div><div><label for="pfA">Age</label><input type="number" id="pfA" data-c="prof" value="${p.age}" min="14" max="100"></div>
<div><label for="pfH">Height (${imp() ? 'in' : 'cm'})</label><input type="number" id="pfH" data-c="prof" value="${imp() ? D.round(p.h / 2.54) : p.h}"></div><div><label for="pfW">Weight (${imp() ? 'lb' : 'kg'})</label><input type="number" id="pfW" data-c="prof" value="${imp() ? D.round(p.w * 2.2046, 1) : p.w}"></div>
<div><label for="pfX">Activity</label><select id="pfX" data-c="prof">${[[1.2, 'Mostly sitting'], [1.375, 'Lightly active'], [1.55, 'Active most days'], [1.725, 'Very active']].map(o => `<option value="${o[0]}" ${+p.act === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div><div><label for="pfG">Goal</label><select id="pfG" data-c="prof">${[['lose', 'Lose weight gradually'], ['maintain', 'Maintain'], ['gain', 'Gain or build muscle']].map(o => `<option value="${o[0]}" ${p.goal === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div></div>
<div class="stats" style="margin-top:14px"><div class="stat"><b>${t.kcal}</b><span>kcal a day (maintenance ${t.tdee})</span></div><div class="stat"><b>${t.pLo}–${t.pHi} g</b><span>protein (RDA minimum ${t.rda} g)</span></div><div class="stat"><b>${t.fiber} g</b><span>fibre</span></div><div class="stat"><b>~${t.water}</b><span>glasses of fluid</span></div></div>
<p class="small">Estimates from the Mifflin-St Jeor equation. The 1.2–1.6 g/kg protein range is from the new federal guidelines and is debated by some scientists; people with kidney disease should ask a clinician. Weight-loss targets never go below 1,200/1,500 kcal. If you have a history of disordered eating, skip calorie tracking and talk to a professional.</p></div>
<div class="card" id="fl"><div class="row sb"><h2 style="margin:0">Food log</h2><div class="row"><button class="btn sm alt" data-a="fd" data-n="-1" aria-label="Previous day">‹</button><b>${fDay === D.td() ? 'Today' : D.day(fDay)}</b><button class="btn sm alt" data-a="fd" data-n="1" aria-label="Next day">›</button></div></div>
<p class="lab">Calories ${Math.round(sum.k)} / ${t.kcal}</p>${D.bar(sum.k / t.kcal * 100, sum.k > t.kcal * 1.05 ? 'var(--c-rest)' : 'var(--c-meal)')}
<p class="lab">Protein ${Math.round(sum.p)} g / ${t.pLo} g</p>${D.bar(sum.p / t.pLo * 100, 'var(--c-focus)')}
<p class="lab">Fibre ${Math.round(sum.f)} g / ${t.fiber} g</p>${D.bar(sum.f / t.fiber * 100)}
<div class="row" style="margin-top:12px"><select id="fMeal" data-c="fMeal" aria-label="Meal" style="width:140px">${meals.map(m => `<option ${m === fMeal ? 'selected' : ''}>${m}</option>`).join('')}</select><input id="fq" data-i="fq" value="${esc(fq)}" placeholder="Search foods: oats, salmon, apple…" style="flex:1" autocomplete="off"></div>
<div id="fres">${D.foodResults(res)}</div>
<details><summary>Add a custom food</summary><form data-s="fCustom" class="g2" style="gap:8px"><input id="fcN" placeholder="Name" required><input id="fcK" type="number" placeholder="kcal" required><input id="fcP" type="number" placeholder="Protein g"><input id="fcF" type="number" placeholder="Fibre g"><button class="btn sm">Add</button></form></details>
${meals.map(m => { const L = log.filter(x => x.meal === m); return L.length ? `<p class="grp">${m} · ${Math.round(L.reduce((a, x) => a + x.kcal, 0))} kcal</p>` + L.map(x => `<div class="frow"><span>${esc(x.n)}${x.srv && x.srv !== 1 ? ' ×' + x.srv : ''}</span><em>${Math.round(x.kcal)} kcal · ${Math.round(x.p)} g protein</em><button class="x" data-a="fDel" data-id="${x.id}" aria-label="Remove">×</button></div>`).join('') : ''; }).join('') || '<p class="small">Nothing logged yet for this day.</p>'}
<button class="btn sm alt" data-a="aiMeal" style="margin-top:10px">Ask the AI coach for a meal plan</button></div></div>

${D.photoCard ? D.photoCard() : ''}${D.chefCard ? D.chefCard() : ''}
<div class="g2" style="margin-top:24px" id="fp"><div class="card"><h2>Build a balanced plate</h2><div class="plate"><div style="background:#8fdc9c">Vegetables</div><div style="background:#ffb4a0">Protein</div><div style="background:#ffd77a">Whole grains or starch</div><div style="background:#c7b6ff">Fruit</div></div><p class="small">Add a thumb of healthy fat (olive oil, nuts, avocado) and drink water.</p></div>
<div class="card"><h2>Meal timing</h2><div class="scroll"><table class="stack"><thead><tr><th>When</th><th>What</th><th>Why</th></tr></thead><tbody>${D.C.MEALTIMING.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div></div></div>

<div class="card" id="mpl" style="margin-top:24px"><div class="row sb"><h2 style="margin:0">Weekly meal planner</h2><div class="row"><button class="btn sm alt" data-a="mpAuto">Fill with suggestions</button><button class="btn sm alt" data-a="mpClear">Clear</button></div></div>
<div class="scroll"><table class="mp"><thead><tr><th>Day</th>${meals.map(m => `<th>${m}</th>`).join('')}</tr></thead><tbody>${days.map(d => `<tr><td><b>${d}</b></td>${meals.map(m => `<td><select data-c="mp" data-k="${d}|${m}" aria-label="${d} ${m}"><option value="">—</option>${recBy(m).map(r => `<option ${mp[d + '|' + m] === r.n ? 'selected' : ''}>${esc(r.n)}</option>`).join('')}</select></td>`).join('')}</tr>`).join('')}</tbody></table></div>
<h3 style="margin-top:16px">Shopping list</h3><p class="small">Built from your planned recipes plus kitchen staples. Tick items as you shop.</p>
<div class="shop">${shop.map(i => `<label class="task ${S.shop[i] ? 'done' : ''}"><input type="checkbox" data-c="shop" data-n="${esc(i)}" ${S.shop[i] ? 'checked' : ''}><span>${esc(i)}</span></label>`).join('')}</div>
<div class="row" style="margin-top:10px"><button class="btn alt" data-a="shopCopy">Copy what's left</button><button class="btn alt" data-a="shopDl">Save as a text file</button><button class="btn alt" data-a="shopReset">Untick all</button></div></div>

<div id="rc" style="margin-top:28px"><h2>Recipes</h2><p>Simple, real-food recipes. Nutrition per serving is approximate.</p>${D.recipeCards()}</div>

<div class="g2" style="margin-top:24px" id="fw"><div class="card"><h2>Water</h2><div class="big">${S.water[D.td()] || 0}<small> / ${S.waterGoal} glasses today</small></div><div class="row"><button class="btn" data-a="w" data-n="1">Add a glass</button><button class="btn alt" data-a="w" data-n="-1">Remove</button><label for="wg" class="small" style="margin:0 0 0 auto">Goal</label><input id="wg" type="number" min="1" max="20" value="${S.waterGoal}" data-c="wg" style="width:80px"></div>
${D.cols(W.map(k => [D.wd(k).slice(0, 2), S.water[k] || 0, S.water[k] || '', '#3aa7ff']), Math.max(S.waterGoal, ...W.map(k => S.water[k] || 0)), { goal: S.waterGoal, h: 120 })}<p class="small">Glasses are 250 ml. Pale yellow urine is a practical guide that you're drinking enough.</p></div>
<div class="card"><h2>Kitchen staples</h2>${Object.keys(D.C.GROCERY).map(g => `<p class="grp">${g}</p><div class="chips">${D.C.GROCERY[g].map(i => `<span class="chip">${esc(i)}</span>`).join('')}</div>`).join('')}</div></div>
</div></section>`;
  },
  acts: {
    fd: el => { fDay = D.addDays(fDay, +el.dataset.n); if (fDay > D.td()) fDay = D.td(); D.rerender(); },
    fAdd: el => { const x = D.C.FOODS[+el.dataset.i]; const srv = +($('#srv' + el.dataset.i) || { value: 1 }).value || 1; (D.S.food[fDay] = D.S.food[fDay] || []).push({ id: D.uid(), n: x[0] + ' (' + x[1] + ')', kcal: x[2] * srv, p: x[3] * srv, f: x[4] * srv, meal: fMeal, srv }); D.save(); D.toast('Added to ' + fMeal.toLowerCase()); D.rerender(); },
    fDel: el => { D.S.food[fDay] = (D.S.food[fDay] || []).filter(x => x.id !== el.dataset.id); D.save(); D.rerender(); },
    rLog: el => { const r = D.C.RECIPES[+el.dataset.i]; (D.S.food[D.td()] = D.S.food[D.td()] || []).push({ id: D.uid(), n: r.n, kcal: r.kcal, p: r.p, f: r.tags.includes('high-fibre') ? 12 : 6, meal: r.meal, srv: 1 }); D.save(); D.toast('Logged'); D.rerender(); },
    aiMeal: () => D.askCoach('Create a simple 3-day meal plan that fits my calorie and protein targets, using whole foods. Include a short shopping list.'),
    mpAuto: () => { const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], mp = {}; ['Breakfast', 'Lunch', 'Dinner', 'Snack'].forEach(m => { const L = D.C.RECIPES.filter(r => r.meal === m); days.forEach((d, i) => { mp[d + '|' + m] = L[i % L.length].n; }); }); D.S.mealPlan = mp; D.save(); D.rerender(); },
    mpClear: () => { D.S.mealPlan = {}; D.S.shop = {}; D.save(); D.rerender(); },
    shopCopy: () => D.copy(D.shopList().filter(i => !D.S.shop[i]).map(i => '- ' + i).join('\n')),
    shopDl: () => D.download('my-healthiest-habits-shopping-list.txt', 'Shopping list\n\n' + D.shopList().filter(i => !D.S.shop[i]).map(i => '[ ] ' + i).join('\n')),
    shopReset: () => { D.S.shop = {}; D.save(); D.rerender(); },
    w: el => { const k = D.td(); D.S.water[k] = Math.max(0, (D.S.water[k] || 0) + +el.dataset.n); D.save(); D.rerender(); }
  },
  chg: {
    prof: () => { const p = D.S.prof; p.sex = $('#pfS').value; p.age = D.clamp(+$('#pfA').value || 35, 14, 100); const h = +$('#pfH').value || 0, w = +$('#pfW').value || 0; p.h = imp() ? D.round(h * 2.54) : h; p.w = imp() ? D.round(w / 2.2046, 1) : w; p.act = +$('#pfX').value; p.goal = $('#pfG').value; D.save(); D.rerender(); },
    fMeal: el => { fMeal = el.value; },
    mp: el => { D.S.mealPlan = D.S.mealPlan || {}; if (el.value) D.S.mealPlan[el.dataset.k] = el.value; else delete D.S.mealPlan[el.dataset.k]; D.save(); D.rerender(); },
    shop: el => { if (el.checked) D.S.shop[el.dataset.n] = 1; else delete D.S.shop[el.dataset.n]; D.save(); D.rerender(); },
    wg: el => { D.S.waterGoal = D.clamp(+el.value || 8, 1, 20); D.save(); D.rerender(); }
  },
  inp: { fq: el => { fq = el.value; $('#fres').innerHTML = D.foodResults(fq ? D.C.FOODS.filter(x => x[0].toLowerCase().includes(fq.toLowerCase()) || x[5].toLowerCase().includes(fq.toLowerCase())).slice(0, 12) : []); } },
  sub: { fCustom: () => { (D.S.food[fDay] = D.S.food[fDay] || []).push({ id: D.uid(), n: $('#fcN').value.trim(), kcal: +$('#fcK').value || 0, p: +$('#fcP').value || 0, f: +$('#fcF').value || 0, meal: fMeal, srv: 1 }); D.save(); D.rerender(); } }
};
D.foodResults = res => res.map(x => { const i = D.C.FOODS.indexOf(x); return `<div class="frow"><span><b>${esc(x[0])}</b> <small>${esc(x[1])}</small></span><em>${x[2]} kcal · ${x[3]} g protein</em><select id="srv${i}" aria-label="Servings" style="width:72px;min-height:36px">${[0.5, 1, 1.5, 2, 3].map(s => `<option ${s === 1 ? 'selected' : ''}>${s}</option>`).join('')}</select><button class="btn sm" data-a="fAdd" data-i="${i}">Add</button></div>`; }).join('');
D.shopList = () => { const set = new Set(); Object.values(D.S.mealPlan || {}).forEach(n => { const r = D.C.RECIPES.find(x => x.n === n); r && r.ing.forEach(i => set.add(i)); }); return [...set].concat(Object.values(D.C.GROCERY).flat().filter(i => !set.has(i))); };
}
