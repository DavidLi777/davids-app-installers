/* typest — v5: menu, command palette, onboarding, today's plan, spaced-repetition mistake deck, share card, focus music */
{
const {$, $$, esc, S, P, store, saveP, saveS, toast, modal, closeModal, snd} = T;
const D = T.data;
T.views = T.views || {};

/* ---------- More / Menu ---------- */
const mb = $('#moreBtn'), mm = $('#moreMenu');
const setMenu = open => { mm.hidden = !open; mb.setAttribute('aria-expanded', open); };
mb.onclick = e => { e.stopPropagation(); setMenu(mm.hidden); };
document.addEventListener('click', e => { if (!mm.hidden && !e.target.closest('.more')) setMenu(false); });
mm.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
window.addEventListener('hashchange', () => setMenu(false));

/* ---------- Command palette ---------- */
function actions() {
  const go = h => () => { location.hash = h; }, prac = o => () => { Object.assign(T.PR, {fun: 'none', qi: null}, o); store.set('prac', T.PR); location.hash === '#practice' ? T.renderPractice() : location.hash = '#practice'; };
  const A = [
   ['Home', 'Go to the home page', go('#home')], ['Courses', 'Lessons from novice to expert', go('#learn')], ['Today\'s plan', 'Your personalised daily session', go('#today')],
   ['Practice: 15-second test', 'Speed test', prac({mode: 'time', time: 15})], ['Practice: 30-second test', 'Speed test', prac({mode: 'time', time: 30})], ['Practice: 60-second test', 'Speed test', prac({mode: 'time', time: 60})],
   ['Practice: 2-minute test', 'Speed test', prac({mode: 'time', time: 120})], ['Practice: 25 words', 'Word test', prac({mode: 'words', words: 25})], ['Practice: 50 words', 'Word test', prac({mode: 'words', words: 50})],
   ['Practice: quote', 'Type a famous line', prac({mode: 'quote'})], ['Practice: passage', 'Long-form copy typing', prac({mode: 'passage'})], ['Practice: zen', 'No clock', prac({mode: 'zen'})],
   ['Practice: numpad data entry', 'Scored in KPH', prac({mode: 'numpad'})], ['Practice: custom text', 'Your own text or AI-generated', prac({mode: 'custom'})], ['Practice: dictation', 'Listen and type', prac({mode: 'words', words: 25, fun: 'dictation'})],
   ...Object.keys(D.code).map(k => [`Practice: ${k} code`, 'Code typing', prac({mode: 'code', code: k})]),
   ['Challenges', '16 named challenges', () => { location.hash = '#practice'; setTimeout(() => T.challenges && T.challenges(), 150); }], ['Two-player versus', 'Take turns on one keyboard', () => T.versus && T.versus()],
   ['Daily challenge', 'Same text for everyone today', go('#challenge-daily')], ['Adaptive trainer', 'Letters unlock as you master them', go('#train')],
   ['Mistake review', `${dueWords().length} words due (spaced repetition)`, () => { location.hash = '#train'; setTimeout(() => { $('#trMode').value = 'review'; $('#trMode').onchange(); }, 120); }],
   ['Training programs', 'Day-by-day plans', go('#programs')], ['Story mode', 'The Keykeeper', go('#story')], ['Online race', 'Race people live', go('#race')], ['Books & files', 'Type any book or file', go('#books')], ['Classes', 'Teachers and students', go('#classes')],
   ['Games', '24 games, infinite levels', go('#games')], ...(T.GAMES || []).map(g => [`Play ${g.name}`, g.d, () => { location.hash = '#games'; setTimeout(() => T.openGame(g.id), 80); }]),
   ['Progress & stats', 'Charts, heatmap, leaderboards, shop', go('#stats')], ['Certificate', 'For your best test', () => { location.hash = '#stats'; setTimeout(() => $('#stCert') && $('#stCert').click(), 300); }],
   ['Reference: layouts & fingers', '', () => { store.set('refTab', 'keyboard'); location.hash = '#reference'; T.route(); }], ['Reference: shortcuts', '90+ shortcuts', () => { store.set('refTab', 'shortcuts'); location.hash = '#reference'; T.route(); }],
   ['Reference: key tester', 'Test every key', () => { store.set('refTab', 'tester'); location.hash = '#reference'; T.route(); }], ['Reference: special characters', 'Alt codes and Option keys', () => { store.set('refTab', 'chars'); location.hash = '#reference'; T.route(); }],
   ['Preferences', 'Layout, sound, theme, accessibility', go('#prefs')], ['Setup wizard', 'Personalise typest again', () => onboard(true)],
   [`Sound: ${S.sound === 'off' ? 'turn on' : 'turn off'}`, 'Typing sounds', () => { S.sound = S.sound === 'off' ? 'click' : 'off'; saveS(); toast(`Sound ${S.sound === 'off' ? 'off' : 'on'}`); }],
   [`Focus music: ${S.music && S.music !== 'off' ? 'turn off' : 'turn on'}`, 'Calm generative music while you practise', () => { S.music = S.music && S.music !== 'off' ? 'off' : 'lofi'; saveS(); music(); toast(`Focus music ${S.music === 'off' ? 'off' : 'on'}`); }],
   ...Object.entries(D.layouts).map(([k, v]) => [`Layout: ${v.name}`, 'Switch keyboard layout', () => { S.layout = k; saveS(); toast(`Layout: ${v.name}`); T.route(); }])
  ];
  return A;
}
let palSel = 0;
function palette() {
  const m = modal(`<input type="search" id="palQ" placeholder="Search pages, modes, games, settings…" aria-label="Search" style="width:100%;font-size:18px"><div id="palL" class="pal" role="listbox"></div><p class="small mute" style="margin:8px 0 0">↑ ↓ to choose · Enter to open · Esc to close</p>`);
  m.classList.add('palbox'); const A = actions(), q = $('#palQ', m), L = $('#palL', m); let shown = [];
  const score = (t, s) => { t = t.toLowerCase(); if (!s) return 1; if (t.includes(s)) return 3 - t.indexOf(s) / 100; let i = 0; for (const c of t) if (c === s[i]) i++; return i === s.length ? 1 : 0; };
  const draw = () => { const s = q.value.toLowerCase().trim(); shown = A.map(a => [a, Math.max(score(a[0], s), score(a[1], s) * .6)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]); palSel = Math.min(palSel, Math.max(0, shown.length - 1));
    L.innerHTML = shown.map((a, i) => `<button role="option" aria-selected="${i === palSel}" class="${i === palSel ? 'on' : ''}" data-i="${i}"><b>${esc(a[0])}</b><span>${esc(a[1].slice(0, 70))}</span></button>`).join('') || '<p class="mute">No matches.</p>';
    $$('[data-i]', L).forEach(b => b.onclick = () => run(+b.dataset.i)); };
  const run = i => { const a = shown[i]; if (!a) return; closeModal(); T.modalKey = null; a[2](); };
  q.oninput = () => { palSel = 0; draw(); }; draw(); setTimeout(() => q.focus(), 30);
  q.onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); palSel = Math.min(shown.length - 1, palSel + 1); draw(); } else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = Math.max(0, palSel - 1); draw(); } else if (e.key === 'Enter') { e.preventDefault(); run(palSel); } else if (e.key === 'Escape') closeModal(); };
}
T.palette = palette; $('#palBtn').onclick = () => { setMenu(false); palette(); };
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); if ($('#modal').hidden) palette(); } }, true);

/* ---------- Spaced-repetition mistake deck ---------- */
const deck = () => P.deck || (P.deck = {});
const dueWords = () => { const now = Date.now(); return Object.entries(deck()).filter(([, c]) => c.due <= now).sort((a, b) => a[1].due - b[1].due).map(([w]) => w); };
T.dueWords = dueWords;
function addMistakes(res) { if (!res.words) return; const d = deck(); let n = 0;
  res.words.forEach(w => { const word = w.w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''); if (word.length < 2 || word.length > 24) return; if (w.err > 0) { if (!d[word]) n++; d[word] = {due: Date.now(), ivl: 0, ease: 2.3, n: (d[word] ? d[word].n : 0) + 1}; } });
  const ks = Object.keys(d); if (ks.length > 300) ks.sort((a, b) => d[a].due - d[b].due).slice(300).forEach(k => delete d[k]); return n; }
T.reviewText = () => { const due = dueWords().slice(0, 20); if (!due.length) { toast('No words due — your mistake deck is clear. Using your weakest keys instead.'); $('#trMode').value = 'weak'; return T.genWords(20); }
  $('#keystrip').innerHTML = `<span class="mute small">${dueWords().length} word${dueWords().length === 1 ? '' : 's'} due for review · ${Object.keys(deck()).length} in your deck. Each comes back later if you type it cleanly, sooner if you miss it.</span>`;
  return T.shuffle(due.concat(due)).join(' '); };
T.reviewDone = res => { const d = deck(), stat = {}; (res.words || []).forEach(w => { const k = w.w; (stat[k] = stat[k] || []).push(w.err); });
  Object.entries(stat).forEach(([w, errs]) => { const c = d[w]; if (!c) return; if (errs.every(e => !e)) { c.ivl = c.ivl ? Math.round(c.ivl * c.ease * 10) / 10 : 1; c.ease = Math.min(3, c.ease + .1); c.due = Date.now() + c.ivl * 864e5; if (c.ivl > 60) delete d[w]; } else { c.ivl = 0; c.ease = Math.max(1.3, c.ease - .2); c.due = Date.now() + 6e5; } });
  saveP(); };

/* ---------- Today's plan ---------- */
const planKey = () => 'plan:' + T.today();
function buildPlan() {
  const due = dueWords().length, nx = (() => { const C = T.course(S.layout); for (let si = 0; si < C.length; si++) for (let ui = 0; ui < C[si].units.length; ui++) { const u = C[si].units[ui]; for (let li = 0; li < u.ls.length; li++) if (!T.getStars(si, ui, li) && !u.ls[li].quiz) return {si, ui, li, t: u.ls[li].title, u: u.name}; } return null; })();
  const games = (T.GAMES || []).filter(g => g.kind !== 'quiz'), unplayed = games.filter(g => !P.played[g.id]), seed = +T.today().replace(/-/g, ''), game = (unplayed.length ? unplayed : games)[seed % (unplayed.length || games.length)];
  const prog = Object.entries(P.programs || {}).find(([id, p]) => p.days && p.days.length && id !== 'warmup');
  const steps = [
   due ? {id: 'review', t: `Review ${Math.min(due, 20)} mistake words`, d: 'Spaced repetition: words you got wrong before come back until they stick.', mins: 3} : {id: 'warm', t: 'Warm up your weakest keys', d: 'Two minutes on the keys that slow you down most.', mins: 2},
   prog ? {id: 'prog', t: 'Continue your training program', d: 'Your next program session.', mins: 8, p: prog[0]} : nx ? {id: 'lesson', t: `Lesson: ${nx.t}`, d: `${nx.u} — your next lesson.`, mins: 5, l: nx} : {id: 'quote', t: 'Type three quotes', d: 'Polish rhythm on real sentences.', mins: 5},
   {id: 'test', t: '60-second speed check', d: P.pb.time60 ? `Your best is ${Math.round(P.pb.time60)} wpm. Can you beat it?` : 'Set your baseline speed.', mins: 1},
   {id: 'game', t: `Play ${game.name}`, d: game.d, mins: 5, g: game.id}
  ];
  return {steps, done: {}};
}
const plan = () => { let p = store.get(planKey(), null); if (!p) { p = buildPlan(); store.set(planKey(), p); } return p; };
let activeStep = null;
const markDone = id => { const p = plan(); if (!p.done[id]) { p.done[id] = 1; store.set(planKey(), p); const n = Object.keys(p.done).length; toast(n >= p.steps.length ? 'Today\'s plan complete!' : `Plan step done (${n}/${p.steps.length})`); if (n >= p.steps.length) { T.addXP(50); T.celebrate && T.celebrate(); } } };
const prevRes = T.onResult;
T.onResult = (res, mode) => { prevRes && prevRes(res, mode); const n = addMistakes(res); if (n) saveP();
  if (activeStep && ['review', 'warm', 'lesson', 'quote', 'test', 'prog'].includes(activeStep)) { const ok = activeStep === 'test' ? /^time60/.test(mode) : activeStep === 'quote' ? mode.startsWith('quote') : activeStep === 'review' || activeStep === 'warm' ? mode === 'trainer' : activeStep === 'lesson' ? mode === 'lesson' : mode === 'program'; if (ok) { markDone(activeStep); activeStep = null; } } };
T.onGameOver = (id) => { const p = plan(), g = p.steps.find(s => s.id === 'game'); if (g && g.g === id && !p.done.game) markDone('game'); };
function startStep(s) {
  activeStep = s.id;
  if (s.id === 'review' || s.id === 'warm') { location.hash = '#train'; setTimeout(() => { $('#trMode').value = s.id === 'review' ? 'review' : 'weak'; $('#trMode').onchange(); }, 120); }
  else if (s.id === 'lesson') { location.hash = '#learn'; setTimeout(() => T.startLesson(s.l.si, s.l.ui, s.l.li), 120); }
  else if (s.id === 'prog') { location.hash = '#programs'; setTimeout(() => T.views.programs(s.p), 120); }
  else if (s.id === 'quote') { Object.assign(T.PR, {mode: 'quote', qi: null, fun: 'none'}); store.set('prac', T.PR); location.hash = '#practice'; }
  else if (s.id === 'test') { Object.assign(T.PR, {mode: 'time', time: 60, fun: 'none'}); store.set('prac', T.PR); location.hash = '#practice'; }
  else if (s.id === 'game') { location.hash = '#games'; setTimeout(() => T.openGame(s.g), 120); }
}
T.views.today = () => {
  const p = plan(), n = Object.keys(p.done).length, mins = p.steps.reduce((a, s) => a + s.mins, 0), B = $('#todayBody');
  B.innerHTML = `<div class="head-row"><div><h2>Today's plan</h2><p class="mute">A balanced ${mins}-minute session picked from your own data: what you keep missing, where you are in the course, your speed, and something fun. A new plan every day.</p></div><div class="row"><button class="btn ghost" id="tpNew">Shuffle plan</button></div></div>
    <div class="progress" style="height:10px"><i style="width:${n / p.steps.length * 100}%"></i></div><p class="small">${n} of ${p.steps.length} done</p>
    <div class="tasks">${p.steps.map((s, i) => `<div class="${p.done[s.id] ? 'd' : ''}"><span class="stepn">${p.done[s.id] ? '✓' : i + 1}</span><b>${esc(s.t)}<br><span class="small mute" style="font-weight:400">${esc(s.d)}</span></b><span class="small mute">${s.mins} min</span><button class="btn sm ${p.done[s.id] ? 'ghost' : ''}" data-s="${i}">${p.done[s.id] ? 'Again' : 'Start'}</button></div>`).join('')}</div>
    <div class="two mt"><div class="card"><h3>Mistake deck</h3><p>${Object.keys(deck()).length} words saved from your mistakes · <b>${dueWords().length} due now</b>.</p><p class="small mute">Words you mistype in any test are added automatically and scheduled like flashcards: 1 day, then about 2, 5, 12 days… until you've got them for good.</p></div>
    <div class="card"><h3>Streak & goal</h3><p><b>${T.streak()}-day streak</b> · ${Math.floor((P.days[T.today()] || 0) / 60)} of ${S.goal} minutes today.</p><p class="small mute">Practise at least one minute a day to keep your streak.</p></div></div>`;
  $$('[data-s]', B).forEach(b => b.onclick = () => startStep(p.steps[+b.dataset.s]));
  $('#tpNew').onclick = () => { const np = buildPlan(); np.done = {}; const games = (T.GAMES || []).filter(g => g.kind !== 'quiz'), g = T.rnd(games); np.steps[3] = {id: 'game', t: `Play ${g.name}`, d: g.d, mins: 5, g: g.id}; store.set(planKey(), np); T.views.today(); };
};

/* ---------- Onboarding ---------- */
function onboard(force) {
  if (!force && (store.get('onboarded', false) || P.tests.length)) return;
  const st = {goal: null, level: null};
  const step1 = () => { const m = modal(`<p class="small mute">Welcome to typest · 1 of 3</p><h3>What brings you here?</h3><div class="obg">${[['learn', 'Learn to touch type', 'Never look at the keys again'], ['faster', 'Type faster', 'I can touch type; I want more speed'], ['code', 'Type code', 'Symbols, brackets and real code'], ['numpad', 'Data entry', 'Numbers and the numpad'], ['kids', 'For a child', 'Big text and simple words'], ['fun', 'Just play', 'Games, races and challenges']].map(([k, t, d]) => `<button data-g="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn ghost" id="obSkip">Skip setup</button></div>`);
    $$('[data-g]', m).forEach(b => b.onclick = () => { st.goal = b.dataset.g; step2(); }); $('#obSkip', m).onclick = finish; };
  const step2 = () => { const m = modal(`<p class="small mute">2 of 3</p><h3>Which keyboard layout do you use?</h3><p class="mute small">Most people use QWERTY. If unsure, press Detect.</p><div class="obg">${Object.entries(D.layouts).filter(([k]) => k !== 'custom').map(([k, v]) => `<button data-l="${k}" class="${S.layout === k ? 'on' : ''}"><b>${esc(v.name)}</b></button>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn ghost" id="obDet">Detect</button><button class="btn" id="obNext">Next</button></div>`);
    $$('[data-l]', m).forEach(b => b.onclick = () => { S.layout = b.dataset.l; saveS(); $$('[data-l]', m).forEach(x => x.classList.toggle('on', x === b)); });
    $('#obDet', m).onclick = async () => { try { const mp = await navigator.keyboard.getLayoutMap(); const top = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY'].map(c => mp.get(c) || '').join(''); const hit = Object.entries(D.layouts).find(([, l]) => l.rows[1][0].slice(0, 6) === top); if (hit) { S.layout = hit[0]; saveS(); toast(`Detected ${hit[1].name}`); step2(); return; } } catch (e) {} toast('Press the first six top-row letter keys in Preferences → Detect layout'); };
    $('#obNext', m).onclick = step3; };
  const step3 = () => { const m = modal(`<p class="small mute">3 of 3</p><h3>How do you type today?</h3><div class="obg">${[['new', 'I look at the keys', 'Two or a few fingers'], ['some', 'A bit of both', 'Some touch typing, some looking'], ['ok', 'Touch typing, steady', 'Around 30–60 wpm'], ['fast', 'Fast', '60 wpm or more']].map(([k, t, d]) => `<button data-v="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`);
    $$('[data-v]', m).forEach(b => b.onclick = () => { st.level = b.dataset.v; finish(); }); };
  const finish = () => { store.set('onboarded', true); closeModal(); const g = st.goal, l = st.level;
    if (g === 'kids') { Object.assign(S, {lang: 'kids', tsize: 40, sound: 'pop', skin: 'candy', gameSpeed: 'relaxed'}); saveS(); T.applyLook(); location.hash = '#learn'; toast('Kids mode is on — start with "Meet your keyboard"'); return; }
    if (g === 'code') { location.hash = '#programs'; setTimeout(() => T.views.programs('coder14'), 150); return; }
    if (g === 'numpad') { location.hash = '#programs'; setTimeout(() => T.views.programs('numpad10'), 150); return; }
    if (g === 'fun') { location.hash = '#games'; return; }
    if (!g) return;
    if (l === 'new' || g === 'learn' && !l) { location.hash = '#learn'; setTimeout(() => T.startLesson(0, 0, 0), 150); toast('Your first lesson: meet your keyboard'); return; }
    if (l === 'some') { location.hash = '#learn'; setTimeout(() => $('#placeBtn') && $('#placeBtn').click(), 200); return; }
    location.hash = '#today'; toast('Here is your plan for today'); };
  step1();
}
T.onboard = onboard;

/* ---------- Share card ---------- */
function shareCard(res, label) {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 1200, 630); gr.addColorStop(0, '#2638d9'); gr.addColorStop(1, '#1a2aa8'); g.fillStyle = gr; g.fillRect(0, 0, 1200, 630);
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.roundRect(700 + (i % 5) * 96, 330 + Math.floor(i / 5) * 90, 82, 76, 14); g.fill(); }
  'typest'.split('').forEach((ch, i) => { const x = 70 + i * 54; g.fillStyle = i === 3 ? '#ffcf3d' : '#fff'; g.beginPath(); g.roundRect(x, 60, 46, 50, 9); g.fill(); g.fillStyle = i === 3 ? '#15172b' : '#2638d9'; g.font = '800 30px Rubik, sans-serif'; g.textAlign = 'center'; g.fillText(ch, x + 23, 96); });
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '800 200px Rubik, sans-serif'; g.fillText(Math.round(res.wpm), 64, 340); const w = g.measureText(Math.round(res.wpm)).width; g.font = '700 54px Rubik, sans-serif'; g.fillText('wpm', 84 + w, 340);
  g.font = '500 34px Rubik, sans-serif'; g.fillStyle = '#dfe3ff'; g.fillText(`${res.acc.toFixed(1)}% accuracy  ·  ${Math.round(res.cons)}% consistency`, 70, 410);
  g.fillText(`${label}  ·  ${D.layouts[S.layout].name}`, 70, 460); g.fillStyle = '#ffcf3d'; g.font = '700 30px Rubik, sans-serif'; g.fillText(`Level ${T.lvlOf(P.xp)}${T.streak() ? `  ·  ${T.streak()}-day streak` : ''}`, 70, 540);
  const sm = res.samples || []; if (sm.length > 1) { const mx = Math.max(...sm.map(s => s.wpm)) * 1.1; g.strokeStyle = '#ffcf3d'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); sm.forEach((s, i) => { const x = 720 + i / (sm.length - 1) * 420, y = 260 - s.wpm / mx * 160; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  const url = c.toDataURL('image/png'), m = modal(`<h3>Share your result</h3><img class="cert" alt="Typing result card" src="${url}"><div class="row" style="margin-top:12px">${T.caps && T.caps.downloads ? '<button class="btn sun" id="scDl">Download image</button>' : ''}<button class="btn ghost" id="scTxt">Copy text</button><button class="btn ghost" data-close>Close</button></div><p class="small mute">Right-click or long-press the image to copy or save it.</p>`);
  if ($('#scDl', m)) $('#scDl', m).onclick = () => c.toBlob(b => T.caps.downloads.save({filename: `typest-${Math.round(res.wpm)}wpm.png`, data: b}).catch(() => {}), 'image/png');
  $('#scTxt', m).onclick = () => navigator.clipboard?.writeText(`I just typed ${Math.round(res.wpm)} wpm at ${res.acc.toFixed(1)}% accuracy on typest (${label}). ⌨️`).then(() => toast('Copied'), () => toast('Copy blocked'));
}
const prevResX = T.resExtra;
T.resExtra = (host, res) => { prevResX && prevResX(host, res); const row = host.querySelector('.results > .row'); if (!row || res.failed) return; const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = 'Share card'; b.onclick = () => shareCard(res, (host.querySelector('.big2 span') || {}).textContent || 'typing test'); row.appendChild(b);
  const n = res.words ? res.words.filter(w => w.err > 0).length : 0; if (n) { const p = document.createElement('p'); p.className = 'small mute'; p.textContent = `${n} mistyped word${n === 1 ? '' : 's'} added to your mistake deck for spaced-repetition review.`; host.querySelector('.results').appendChild(p); } };

/* ---------- Focus music (generative, Web Audio) ---------- */
let mus = null;
const CHORDS = [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 349.2], [164.8, 207.7, 246.9, 329.6]];
function music() {
  const want = S.music && S.music !== 'off' && ['practice', 'train', 'run', 'books', 'story', 'programs', 'today'].includes((location.hash || '#home').slice(1).split('-')[0] === 'challenge' ? 'run' : (location.hash || '#home').slice(1));
  if (!want) { if (mus) { try { mus.g.gain.setTargetAtTime(0, mus.a.currentTime, .4); clearInterval(mus.iv); const old = mus; setTimeout(() => old.nodes.forEach(n => { try { n.stop(); } catch (e) {} }), 1500); } catch (e) {} mus = null; } return; }
  if (mus) return; let a; try { a = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const g = a.createGain(); g.gain.value = 0; g.connect(a.destination); g.gain.setTargetAtTime(.05 * (S.vol || .5) * 2, a.currentTime, 1.5); const nodes = [];
  if (S.music === 'rain' || S.music === 'both') { const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const src = a.createBufferSource(); src.buffer = buf; src.loop = true; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1200; const rg = a.createGain(); rg.gain.value = .5; src.connect(f).connect(rg).connect(g); src.start(); nodes.push(src); }
  let ci = 0; const play = () => { if (S.music === 'rain') return; const t = a.currentTime, ch = CHORDS[ci++ % CHORDS.length]; ch.forEach((f, i) => { const o = a.createOscillator(), og = a.createGain(), lp = a.createBiquadFilter(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f / (i ? 1 : 2); lp.type = 'lowpass'; lp.frequency.value = 900; og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.25, t + 1.2); og.gain.linearRampToValueAtTime(0, t + 7.5); o.connect(lp).connect(og).connect(g); o.start(t); o.stop(t + 8); });
    for (let k = 0; k < 4; k++) { const o = a.createOscillator(), og = a.createGain(), t2 = t + 1 + k * 1.6 + Math.random() * .4; o.type = 'sine'; o.frequency.value = ch[Math.floor(Math.random() * 4)] * 2; og.gain.setValueAtTime(0, t2); og.gain.linearRampToValueAtTime(.12, t2 + .03); og.gain.exponentialRampToValueAtTime(.0001, t2 + 1.4); o.connect(og).connect(g); o.start(t2); o.stop(t2 + 1.5); } };
  play(); const iv = setInterval(play, 7000); mus = {a, g, iv, nodes};
}
window.addEventListener('hashchange', () => setTimeout(music, 50));
document.addEventListener('keydown', () => { if (S.music && S.music !== 'off' && !mus) music(); if (mus && mus.a.state === 'suspended') mus.a.resume(); }, {once: false});
const prevPrefs = T.prefsExtra;
T.prefsExtra = body => { prevPrefs && prevPrefs(body);
  body.insertAdjacentHTML('afterbegin', `<div class="pref"><b>Focus music</b><span>Calm generative music while you practise (starts with your first key press).</span><div class="seg">${[['off', 'Off'], ['lofi', 'Soft chords'], ['rain', 'Rain'], ['both', 'Chords + rain']].map(([k, v]) => `<button data-mu="${k}" class="${(S.music || 'off') === k ? 'on' : ''}">${v}</button>`).join('')}</div></div>
    <div class="pref"><b>Setup wizard</b><span>Answer three questions and typest picks where you should start.</span><button class="btn ghost" id="obAgain">Run setup again</button></div>`);
  $$('[data-mu]', body).forEach(b => b.onclick = () => { S.music = b.dataset.mu; saveS(); if (mus) { S.music === 'off' || 1; const m0 = S.music; S.music = 'off'; music(); S.music = m0; } $$('[data-mu]', body).forEach(x => x.classList.toggle('on', x === b)); toast(S.music === 'off' ? 'Music off' : 'Music on — it starts on the practice pages'); });
  $('#obAgain').onclick = () => onboard(true); };

/* ---------- Home: plan tile ---------- */
const homeObs = new MutationObserver(() => { const t = $('#homeToday'); if (!t || $('#homePlan')) return; const p = plan(), n = Object.keys(p.done).length;
  t.insertAdjacentHTML('afterbegin', `<a class="stat" id="homePlan" href="#today" style="text-decoration:none;color:inherit;background:var(--co);color:#fff"><b>Today's plan</b><span style="color:#dfe3ff">${n}/${p.steps.length} done · ${dueWords().length} mistake words due</span><div class="progress" style="background:rgba(255,255,255,.25)"><i style="width:${n / p.steps.length * 100}%;background:#fff"></i></div></a>`); });
homeObs.observe($('#homeToday'), {childList: true});

/* ---------- boot ---------- */
const tryOnb = () => { if (location.hash.startsWith('#gift-')) return; $('#modal').hidden ? onboard(false) : setTimeout(tryOnb, 800); }; setTimeout(tryOnb, 900);
music();
}
