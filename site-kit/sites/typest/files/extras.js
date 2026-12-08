/* typest — extras: programs, versus, profiles, leaderboard, calendar, layout editor, more references */
{
const {$, $$, esc, S, P, store, saveP, saveS, toast, modal, closeModal, addXP, snd, checkAch, Typer, showResults, recordTest, genWords, shuffle, rnd, pseudo, today} = T;
const D = T.data;
T.views = T.views || {};

/* ---------- TRAINING PROGRAMS ---------- */
const flatLessons = (stages) => { const C = T.course(S.layout), out = []; stages.forEach(si => C[si].units.forEach((u, ui) => u.ls.forEach((l, li) => { if (!l.info && !l.quiz) out.push({si, ui, li, l, u}); }))); return out; };
const vocab = n => () => genWords(40, {list: D.words.english.slice(0, n)});
const avgWpm = () => { const l = P.tests.slice(-10); return l.length ? l.reduce((a, t) => a + t.wpm, 0) / l.length : 25; };
const lessonTask = x => ({label: `${x.u.name}: ${x.l.title}`, gen: x.l.gen, t: x.l.t, o: {kbMode: x.l.numpad ? 'numpad' : 'full', code: x.l.code, confidence: x.l.confidence, master: x.l.master, blind: x.l.blind, stopOnError: x.l.stopOnError}});
const PROGRAMS = [
 {id:'touch21', name:'Touch typing in 21 days', lvl:'Beginner', days:21, desc:'From the home row to the full keyboard with daily guided sessions. About 15 minutes a day.',
  day: d => { const L = flatLessons([0, 1]), a = L[Math.min(L.length - 1, d * 2)], b = L[Math.min(L.length - 1, d * 2 + 1)], r = L[Math.max(0, d * 2 - 1)];
    return [d ? {...lessonTask(r), label: 'Review · ' + r.l.title} : {label: 'Warm-up: home row', gen: () => T.course(S.layout)[0].units[1].ls[1].gen(), t: {wpm: 8, acc: 88}}, lessonTask(a), lessonTask(b)]; }},
 {id:'speed30', name:'Speed boost: 30 days', lvl:'Intermediate', days:30, desc:'Bigrams, bursts and timed runs with a target that rises one WPM a day from your current average.',
  day: d => { const tgt = Math.round(Math.max(20, avgWpm()) + d), A = T.course(S.layout)[3].units[0].ls;
    return [{label: 'Bigram & trigram drill', gen: A[d % 2].gen, t: {wpm: tgt - 5, acc: 92}}, {label: 'Short-word bursts', gen: A[2].gen, t: {wpm: tgt + 5, acc: 92}}, {label: `Target run · ${tgt} wpm`, gen: vocab(300 + d * 20), t: {wpm: tgt, acc: 94}}]; }},
 {id:'acc14', name:'Accuracy mastery: 14 days', lvl:'All levels', days:14, desc:'Train the habit of typing it right the first time: confidence mode, stop-on-error and perfect runs.',
  day: d => { const A = T.course(S.layout)[3].units[1].ls; return [{...lessonTask({l: A[2], u: {name: 'Accuracy'}})}, {...lessonTask({l: A[0], u: {name: 'Accuracy'}}), t: {wpm: 20, acc: 95 + Math.min(3, d / 4)}}, {...lessonTask({l: A[d % 2 ? 1 : 3], u: {name: 'Accuracy'}})}]; }},
 {id:'numpad10', name:'Numpad pro: 10 days', lvl:'Data entry', days:10, desc:'Ten-key technique to accounting-speed data entry.',
  day: d => { const A = T.course(S.layout)[3].units[2].ls; return [lessonTask({l: A[Math.min(A.length - 1, d)], u: {name: 'Numpad'}}), lessonTask({l: A[Math.min(A.length - 1, d + 1)], u: {name: 'Numpad'}}), {label: 'Data-entry sheet', gen: () => Array.from({length: 10}, () => (Math.random() * 10000).toFixed(2)).join('\n'), t: {wpm: 12 + d, acc: 95}, o: {kbMode: 'numpad', code: true}}]; }},
 {id:'coder14', name:"Coder's 14 days", lvl:'Programmers', days:14, desc:'Brackets, operators and real code in eleven languages, plus editor and terminal shortcuts.',
  day: d => { const langs = Object.keys(D.code), k = langs[d % langs.length]; return [{label: 'Symbol warm-up', gen: () => Array.from({length: 18}, () => pseudo([...'(){}[]<>;:=+-*/&|!"\'`'], 1 + Math.floor(Math.random() * 3))).join(' '), t: {wpm: 12, acc: 88}},
    {label: 'Code tokens', gen: () => shuffle(D.codeTokens).slice(0, 26).join(' '), t: {wpm: 20, acc: 90}}, {label: `Real code: ${k}`, gen: () => rnd(D.code[k]), t: {wpm: 22 + d, acc: 92}, o: {code: true}}]; }},
 {id:'polyglot10', name:'Polyglot: 10 days', lvl:'Languages', days:10, desc:'Common words in a new language each day, with accents and dead keys.',
  day: d => { const L = ['spanish', 'french', 'german', 'portuguese', 'italian', 'dutch', 'swedish', 'polish', 'turkish', 'indonesian'][d % 10]; return [{label: `${D.langNames[L]} words`, gen: () => genWords(30, {lang: L}), t: {wpm: 20, acc: 90}},
    {label: `${D.langNames[L]} sentences`, gen: () => genWords(30, {lang: L, punct: true}), t: {wpm: 20, acc: 90}}, {label: 'Accent drill', gen: () => shuffle(Object.values(D.words).flat().filter(w => /[^\x00-\x7f]/.test(w))).slice(0, 20).join(' '), t: {wpm: 12, acc: 85}}]; }},
 {id:'warmup', name:'Daily 5-minute warm-up', lvl:'Everyone · repeats forever', days:0, desc:'A quick routine to start the day: home row, common words and a quote.',
  day: () => [{label: 'Home-row flow', gen: () => T.course(S.layout)[0].units[1].ls[T.course(S.layout)[0].units[1].ls.length - 1].gen(), t: {wpm: 15, acc: 92}}, {label: '40 common words', gen: vocab(200), t: {wpm: 25, acc: 94}}, {label: 'A quote', gen: () => T.pickQuote('any').t, t: {wpm: 25, acc: 94}}]}
];
function progState(id) { const st = P.programs[id] || (P.programs[id] = {days: [], cur: 0, done: []}); return st; }
let progRun = null;
T.views.programs = function renderPrograms(openId) {
  const B = $('#progBody'); T.active = null;
  if (typeof openId !== 'string') openId = progRun;
  if (!openId) {
    B.innerHTML = `<div class="head-row"><div><h2>Training programs</h2><p class="mute">Structured day-by-day plans. Each day has three sessions; pass all three to tick the day off. One day per calendar day works best, but you can go faster.</p></div></div>
     <div class="prog">${PROGRAMS.map(p => { const st = progState(p.id), n = st.days.length; return `<div class="card"><span class="small mute">${esc(p.lvl)}</span><h3>${esc(p.name)}</h3><p class="mute">${esc(p.desc)}</p>
       ${p.days ? `<div class="progress"><i style="width:${n / p.days * 100}%"></i></div><span class="small">${n} of ${p.days} days</span>` : `<span class="small">${n} sessions completed</span>`}<button class="btn" data-p="${p.id}">${n ? 'Continue' : 'Start'}</button></div>`; }).join('')}</div>`;
    $$('[data-p]', B).forEach(b => b.onclick = () => { progRun = b.dataset.p; T.views.programs(b.dataset.p); });
    return;
  }
  const p = PROGRAMS.find(x => x.id === openId), st = progState(p.id), dayIdx = p.days ? Math.min(st.cur, p.days - 1) : st.cur, tasks = p.day(dayIdx), finished = p.days && st.days.length >= p.days;
  B.innerHTML = `<div class="head-row"><div><p class="small mute">Training programs</p><h2>${esc(p.name)}</h2><p class="mute">${esc(p.desc)}</p></div><div class="row"><button class="btn ghost" id="pgBack">All programs</button>${st.days.length ? '<button class="btn ghost" id="pgReset">Restart program</button>' : ''}</div></div>
   ${p.days ? `<div class="days">${Array.from({length: p.days}, (_, i) => `<span class="${i < st.days.length ? 'd' : ''} ${i === st.cur && !finished ? 'cur' : ''}" title="Day ${i + 1}">${i + 1}</span>`).join('')}</div>` : ''}
   ${finished ? `<div class="card"><h3>Program complete!</h3><p>You finished all ${p.days} days. Take a speed test to see how far you've come.</p><a class="btn" href="#practice">Take a test</a></div>` :
   `<h3>${p.days ? `Day ${dayIdx + 1}` : `Session ${st.cur + 1}`}</h3><div class="tasks">${tasks.map((t, i) => `<div class="${st.done.includes(i) ? 'd' : ''}"><b>${i + 1}. ${esc(t.label)}</b><span class="small mute">${t.t.wpm} wpm · ${t.t.acc}%</span><button class="btn sm ${st.done.includes(i) ? 'ghost' : ''}" data-t="${i}">${st.done.includes(i) ? 'Again' : 'Start'}</button></div>`).join('')}</div>`}
   <div id="pgHost"></div>`;
  $('#pgBack').onclick = () => { progRun = null; T.views.programs(''); };
  if ($('#pgReset')) $('#pgReset').onclick = () => { P.programs[p.id] = {days: [], cur: 0, done: []}; saveP(); T.views.programs(p.id); };
  $$('[data-t]', B).forEach(b => b.onclick = () => runTask(p, tasks, +b.dataset.t));
};
function runTask(p, tasks, i) {
  const t = tasks[i], st = progState(p.id);
  const ty = new Typer($('#pgHost'), Object.assign({text: t.gen(), regen: t.gen, kb: true, key: 'program', extra: t.label}, t.o || {}, {onDone: (res, me) => {
    recordTest(res, 'program'); const pass = !res.failed && res.acc >= t.t.acc - 5 && res.wpm >= t.t.wpm * .8;
    if (pass && !st.done.includes(i)) { st.done.push(i); addXP(15); }
    let msg = pass ? 'Session passed.' : `Aim for about ${t.t.wpm} wpm at ${t.t.acc}% accuracy — try again.`;
    if (st.done.length >= tasks.length) { st.days.push(today()); st.cur++; st.done = []; addXP(40); snd('lvl'); msg = 'Day complete! Come back tomorrow for the next one.'; toast('Program day complete'); }
    saveP(); checkAch(); me.o.onEnter = () => T.views.programs(p.id);
    showResults(me.res, res, {title: pass ? 'Passed' : 'Not yet', note: msg, buttons: [{label: 'Back to today\'s plan', fn: () => T.views.programs(p.id)}, {label: 'Retry', cls: 'ghost', fn: () => me.restart()}]});
  }}));
  T.active = ty; $('#pgHost').scrollIntoView({behavior: 'smooth', block: 'start'});
}

/* ---------- VERSUS (hot seat) ---------- */
T.versus = () => {
  T.stopActive(); T.show('run'); location.hash !== '#practice' || 0;
  $('#runCrumb').textContent = 'Practice'; $('#runTitle').textContent = 'Two-player versus'; $('#runTip').textContent = 'Take turns on the same keyboard. Both players type the same text; the higher score (speed × accuracy) wins.';
  $('#runBack').onclick = () => T.route(); $('#runRestart').onclick = () => T.versus();
  const text = genWords(40, {punct: true}), R = {};
  $('#runHost').innerHTML = `<div class="row"><label>Player 1 <input type="text" id="vs1" value="${esc(store.get('vs1', 'Player 1'))}"></label><label>Player 2 <input type="text" id="vs2" value="${esc(store.get('vs2', 'Player 2'))}"></label><button class="btn" id="vsGo">Start round</button></div><div id="vsHost"></div>`;
  const turn = n => { const name = $('#vs' + n).value || 'Player ' + n; store.set('vs' + n, name);
    $('#vsHost').innerHTML = `<h3 style="margin-top:18px">${esc(name)}, your turn</h3><div id="vsT"></div>`;
    const ty = new Typer($('#vsT'), {text, key: 'versus', onDone: (res, me) => { R[n] = {name, res}; if (n === 1) { me.res.innerHTML = `<div class="results"><p>${esc(name)}: <b>${Math.round(res.wpm)} wpm</b> at ${Math.floor(res.acc)}%. Hand the keyboard over.</p><button class="btn" id="vsNext">${esc($('#vs2').value || 'Player 2')}: start (Enter)</button></div>`; $('#vsNext').onclick = () => turn(2); me.o.onEnter = () => turn(2); }
      else { const sc = r => r.res.wpm * r.res.acc / 100, w = sc(R[1]) >= sc(R[2]) ? R[1] : R[2]; P.flags.vs = 1; saveP(); checkAch(); snd('lvl');
        me.res.innerHTML = `<div class="results"><h3>${esc(w.name)} wins!</h3><div class="vsgrid">${[R[1], R[2]].map(r => `<div class="card"><b>${esc(r.name)}</b><p class="big-char">${Math.round(r.res.wpm)} wpm</p><p>${r.res.acc.toFixed(1)}% accuracy · ${Math.round(r.res.cons)}% consistency · score ${Math.round(sc(r))}</p></div>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn" id="vsAgain">Rematch (new text)</button></div></div>`;
        $('#vsAgain').onclick = () => T.versus(); me.o.onEnter = () => T.versus(); } }});
    T.active = ty; };
  $('#vsGo').onclick = () => turn(1);
};

/* ---------- STATS: calendar + device leaderboard ---------- */
T.statsExtra = body => {
  const days = 26 * 7, end = new Date(); end.setDate(end.getDate() + (6 - end.getDay())); const cells = [];
  let active = 0, total = 0;
  for (let i = days - 1; i >= 0; i--) { const d = new Date(end); d.setDate(end.getDate() - i); const k = today(d), s = P.days[k] || 0; if (s) { active++; total += s; } const l = s === 0 ? 0 : s < 300 ? 1 : s < 900 ? 2 : s < 1800 ? 3 : 4; cells.push(`<i data-l="${l}" title="${k}: ${Math.round(s / 60)} min"></i>`); }
  body.querySelector('.today').insertAdjacentHTML('afterend', `<h3 class="mt">Activity · last 6 months</h3><div class="cal">${cells.join('')}</div><p class="small mute">${active} active days · ${T.fmtTime(total)} of practice. Darker squares mean longer sessions.</p>`);
  const rows = T.PROF.list.map(pr => { const d = pr.id === T.PROF.cur ? P : Object.assign(T.PDEF(), store.get('profile:' + pr.id, {}));
    const bestW = d.tests.reduce((m, t) => Math.max(m, t.wpm), 0), last = d.tests.slice(-10), avg = last.length ? last.reduce((a, t) => a + t.wpm, 0) / last.length : 0;
    let stars = 0; for (const l in d.lessons) for (const k in d.lessons[l]) stars += d.lessons[l][k]; const hs = Object.values(d.games).reduce((m, g) => Math.max(m, g.hs || 0), 0);
    return {name: pr.name, cur: pr.id === T.PROF.cur, bestW, avg, lvl: T.lvlOf(d.xp), stars, hs, time: d.totalTime}; }).sort((a, b) => b.bestW - a.bestW);
  body.insertAdjacentHTML('beforeend', `<h3 class="mt">Leaderboard · players on this device</h3><p class="small mute">Add players in Preferences → Profiles so a family or classroom can share one computer.</p><div class="scroll"><table class="hist"><thead><tr><th>#</th><th>Player</th><th>Best wpm</th><th>Avg (10)</th><th>Level</th><th>Stars</th><th>Top game score</th><th>Time</th></tr></thead><tbody>
    ${rows.map((r, i) => `<tr${r.cur ? ' style="font-weight:700"' : ''}><td>${i + 1}</td><td>${esc(r.name)}${r.cur ? ' (you)' : ''}</td><td class="n">${Math.round(r.bestW)}</td><td class="n">${Math.round(r.avg)}</td><td class="n">${r.lvl}</td><td class="n">${r.stars}</td><td class="n">${r.hs.toLocaleString()}</td><td class="n">${T.fmtTime(r.time)}</td></tr>`).join('')}</tbody></table></div>`);
};

/* ---------- PREFS: profiles + layout editor ---------- */
T.prefsExtra = body => {
  const PR = T.PROF;
  body.insertAdjacentHTML('afterbegin', `<div class="pref" style="grid-column:1/-1"><b>Profiles</b><span>Separate progress for each person using this device. Currently: <b>${esc((PR.list.find(x => x.id === PR.cur) || {}).name || '')}</b></span>
    <div class="seg">${PR.list.map(x => `<button data-pf="${x.id}" class="${x.id === PR.cur ? 'on' : ''}">${esc(x.name)}</button>`).join('')}</div>
    <div class="row"><input type="text" id="pfName" placeholder="New player name" maxlength="24"><button class="btn sm" id="pfAdd">Add player</button><button class="btn sm ghost" id="pfRen">Rename current</button>${PR.list.length > 1 ? '<button class="btn sm ghost" id="pfDel">Delete current</button>' : ''}</div></div>
   <div class="pref"><b>Custom layout</b><span>Type your own rows for any keyboard in the world. ${S.customLayout ? 'Saved: ' + esc(S.customLayout.name) : 'None yet.'} You can also capture one in Reference → Key tester.</span><button class="btn ghost" id="clEdit">${S.customLayout ? 'Edit' : 'Create'} custom layout</button></div>`);
  $$('[data-pf]', body).forEach(b => b.onclick = () => { T.switchProfile(b.dataset.pf); toast('Switched player'); T.renderPrefs(); });
  $('#pfAdd').onclick = () => { const n = $('#pfName').value.trim(); if (!n) return toast('Type a name first'); const id = 'p' + Date.now().toString(36); PR.list.push({id, name: n}); store.set('profiles', PR); T.switchProfile(id); toast(`Welcome, ${n}`); T.renderPrefs(); };
  $('#pfRen').onclick = () => { const n = $('#pfName').value.trim(); if (!n) return toast('Type the new name in the box first'); PR.list.find(x => x.id === PR.cur).name = n; store.set('profiles', PR); T.renderPrefs(); };
  if ($('#pfDel')) $('#pfDel').onclick = () => { const m = modal(`<h3>Delete this player?</h3><p>All progress for ${esc(PR.list.find(x => x.id === PR.cur).name)} on this device will be removed. This cannot be undone.</p><div class="row"><button class="btn coral" id="pfGo">Delete</button><button class="btn ghost" data-close>Cancel</button></div>`);
    $('#pfGo', m).onclick = () => { const id = PR.cur; try { localStorage.removeItem('typest:profile:' + id); } catch (e) {} PR.list = PR.list.filter(x => x.id !== id); store.set('profiles', PR); T.switchProfile(PR.list[0].id); closeModal(); T.renderPrefs(); }; };
  $('#clEdit').onclick = () => {
    const base = (S.customLayout || D.layouts[S.layout] || D.layouts.qwerty).rows, names = ['Number row', 'Top row', 'Home row', 'Bottom row'], lens = [13, 13, 11, 10];
    const m = modal(`<h3>Custom layout</h3><p class="small mute">Enter each row from left to right — normal characters, then with Shift. Lengths: 13, 13, 11 and 10 keys.</p>
      <label>Name <input type="text" id="clN" value="${esc(S.customLayout ? S.customLayout.name : 'My layout')}"></label>
      ${base.map((r, i) => `<p style="margin:10px 0 4px"><b>${names[i]}</b> (${lens[i]})</p><input type="text" data-r="${i}" data-s="0" value="${esc(r[0])}" style="width:100%;font-family:monospace"><input type="text" data-r="${i}" data-s="1" value="${esc(r[1])}" style="width:100%;font-family:monospace;margin-top:4px">`).join('')}
      <p class="small" id="clErr" style="color:var(--bad)"></p><div class="row"><button class="btn" id="clSave">Save &amp; use</button><button class="btn ghost" data-close>Cancel</button></div>`);
    $('#clSave', m).onclick = () => { const rows = [0, 1, 2, 3].map(i => [$(`[data-r="${i}"][data-s="0"]`, m).value, $(`[data-r="${i}"][data-s="1"]`, m).value]);
      const bad = rows.findIndex((r, i) => [...r[0]].length !== lens[i] || [...r[1]].length !== lens[i]); if (bad >= 0) return $('#clErr', m).textContent = `${names[bad]} needs exactly ${lens[bad]} characters on both lines.`;
      S.customLayout = {name: $('#clN', m).value || 'My layout', note: 'Your custom layout.', rows}; D.layouts.custom = S.customLayout; S.layout = 'custom'; saveS(); checkAch(); closeModal(); toast('Custom layout saved'); location.reload(); };
  };
};

/* ---------- REFERENCE: resources, history, ASCII ---------- */
T.refTabsExtra = [['resources', 'Resources & links'], ['history', 'History of typing'], ['ascii', 'ASCII table']];
T.refExtra = {
  resources: B => { B.innerHTML = `<p>Hand-picked places to go deeper. Links open outside typest.</p>${D.resources.map(([g, ls]) => `<h3 class="mt">${esc(g)}</h3><div class="links">${ls.map(([t, u, d]) => `<a href="${esc(u)}" target="_blank" rel="noopener"><b>${esc(t)}</b><span>${esc(d)}</span></a>`).join('')}</div>`).join('')}
     <h3 class="mt">Inside typest</h3><div class="links"><a href="#learn"><b>Courses</b><span>16 units from orientation to expert.</span></a><a href="#programs"><b>Training programs</b><span>Day-by-day plans for speed, accuracy, numpad, code and languages.</span></a><a href="#train"><b>Adaptive trainer</b><span>Letters unlock as you master them.</span></a><a href="#games"><b>Games</b><span>Every keyboard configuration, infinite levels.</span></a></div>`; },
  history: B => { B.innerHTML = `<div class="tl">${D.history.map(([y, t]) => `<div><b>${esc(y)}</b><p style="margin:2px 0">${esc(t)}</p></div>`).join('')}</div>`; },
  ascii: B => { const cells = []; for (let i = 0; i < 128; i++) { const ch = i < 32 ? D.asciiCtl[i] : i === 32 ? 'Space' : i === 127 ? 'DEL' : String.fromCharCode(i); cells.push(`<div><b>${esc(ch)}</b>${i} · 0x${i.toString(16).toUpperCase().padStart(2, '0')}</div>`); }
    B.innerHTML = `<p>The 128 ASCII codes: decimal and hexadecimal. Codes 0–31 and 127 are control characters (for example 9 is Tab, 10 is line feed, 13 is carriage return, 27 is Escape).</p><div class="ascii">${cells.join('')}</div>`; }
};
}
