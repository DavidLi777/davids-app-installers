/* typest — v4: books, word history, challenges, ghosts, percentile, fingers, classes, lesson builder, theme editor, desktop app */
{
const {$, $$, esc, S, P, store, saveP, saveS, toast, modal, closeModal, snd, Typer} = T;
const D = T.data, C = T.caps || {};
T.views = T.views || {};
const ensure = () => { P.myLessons = P.myLessons || []; P.ghosts = P.ghosts || {}; P.chal = P.chal || {}; };
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length; };

/* ---------- ghost of your best run on the same text (TypeRacer) ---------- */
T.ghostFor = text => { ensure(); const g = P.ghosts[hash(text)]; return g ? g.tr : null; };

/* ---------- named challenges (Monkeytype / Typing.com) ---------- */
const CH = [
 ['sprint', 'Sprinter', '10 words at 80+ wpm', {mode: 'words', words: 10}, {}, (r, k) => k.startsWith('words10') && r.wpm >= 80],
 ['light', 'Speed of light', '15 seconds at 100+ wpm', {mode: 'time', time: 15}, {}, (r, k) => k.startsWith('time15') && r.wpm >= 100],
 ['marathon', 'Marathon', '5-minute test with 95%+ accuracy', {mode: 'time', time: 300}, {}, (r, k) => k.startsWith('time300') && r.acc >= 95],
 ['iron', 'Iron fingers', 'Finish a 10-minute test', {mode: 'time', time: 600}, {}, (r, k) => k.startsWith('time600')],
 ['perfect', 'Perfectionist', '50 words with 100% accuracy', {mode: 'words', words: 50}, {}, (r, k) => k.startsWith('words50') && r.acc >= 100],
 ['master', 'Master class', '25 words in Master difficulty (one mistake ends it)', {mode: 'words', words: 25}, {difficulty: 'master'}, (r, k) => k.startsWith('words25') && S.difficulty === 'master'],
 ['blind', 'Blindfold', '30 seconds in blind mode with 90%+ accuracy', {mode: 'time', time: 30}, {blind: true}, (r, k) => k.startsWith('time30') && S.blind && r.acc >= 90],
 ['mirror', 'Mirror world', '25 words with the mirror modifier', {mode: 'words', words: 25, fun: 'mirror'}, {}, (r, k) => k.includes('mirror')],
 ['upside', 'Head stand', '25 words upside down at 30+ wpm', {mode: 'words', words: 25, fun: 'upside'}, {}, (r, k) => k.includes('upside') && r.wpm >= 30],
 ['memory', 'Memory palace', '25 words with the memory modifier, 90%+', {mode: 'words', words: 25, fun: 'memory'}, {}, (r, k) => k.includes('memory') && r.acc >= 90],
 ['back', 'sdrawkcaB', '25 backwards words at 25+ wpm', {mode: 'words', words: 25, fun: 'backwards'}, {}, (r, k) => k.includes('backwards') && r.wpm >= 25],
 ['nospace', 'No room to breathe', '30 seconds without spaces', {mode: 'time', time: 30, fun: 'nospace'}, {}, (r, k) => k.includes('nospace')],
 ['code', 'Code monkey', 'A code test at 40+ wpm', {mode: 'code'}, {}, (r, k) => k.startsWith('code') && r.wpm >= 40],
 ['kph', 'Number cruncher', '60-second data entry at 9,000+ KPH', {mode: 'numpad', ntime: 60}, {}, (r, k) => k.startsWith('dataentry60') && r.correct / r.time * 3600 >= 9000],
 ['quote', 'Orator', 'A long quote at 60+ wpm', {mode: 'quote', quote: 'long', qi: null}, {}, (r, k) => k.startsWith('quote') && r.wpm >= 60],
 ['dict', 'Stenographer', '25 dictated words with 90%+ accuracy', {mode: 'words', words: 25, fun: 'dictation'}, {}, (r, k) => k.includes('dictation') && r.acc >= 90]
];
let activeCh = null;
function challengesModal() {
  ensure(); const done = Object.keys(P.chal).length;
  const m = modal(`<h3>Challenges</h3><p class="small mute">${done} of ${CH.length} complete. Each completed challenge earns 60 XP. Settings change for the attempt and go back afterwards.</p><div class="chal">${CH.map(([id, n, d]) => `<div class="${P.chal[id] ? 'ok' : ''}"><b>${esc(n)}</b><span>${esc(d)}</span><button class="btn sm ${P.chal[id] ? 'ghost' : ''}" data-ch="${id}">${P.chal[id] ? 'Done — again' : 'Attempt'}</button></div>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn ghost" data-close>Close</button></div>`);
  m.style.maxWidth = '820px'; $$('[data-ch]', m).forEach(b => b.onclick = () => startCh(b.dataset.ch));
}
function startCh(id) {
  const c = CH.find(x => x[0] === id); closeModal(); const saved = {}; Object.keys(c[4]).forEach(k => saved[k] = S[k]);
  activeCh = {c, saved, prac: {...T.PR}}; Object.assign(S, c[4]); Object.assign(T.PR, {fun: 'none'}, c[3]); toast(`Challenge: ${c[1]} — ${c[2]}`);
  if (location.hash !== '#practice') location.hash = '#practice'; else T.renderPractice();
}
function endCh() { if (!activeCh) return; Object.assign(S, activeCh.saved); Object.assign(T.PR, activeCh.prac); store.set('prac', T.PR); activeCh = null; }
window.addEventListener('hashchange', () => { if (activeCh && location.hash !== '#practice') endCh(); });

/* ---------- results: word history + ghost save + challenge check + percentile ---------- */
let pool60 = null;
T.onResult = (res, mode) => {
  ensure();
  if (res.fullText && res.trace && !res.failed && !/^(time|zen|passage|dataentry|online)/.test(mode || '') && res.missed === 0 && res.fullText.length >= 20 && res.fullText.length <= 4000) { const h = hash(res.fullText), g = P.ghosts[h];
    if (!g || res.wpm > g.wpm) { P.ghosts[h] = {wpm: +res.wpm.toFixed(1), tr: res.trace, d: Date.now()}; const ks = Object.keys(P.ghosts); if (ks.length > 40) { ks.sort((a, b) => P.ghosts[a].d - P.ghosts[b].d).slice(0, ks.length - 40).forEach(k => delete P.ghosts[k]); } saveP(); } }
  if (activeCh) { const c = activeCh.c; if (c[5](res, T.PR ? (mode || '') : '')) { if (!P.chal[c[0]]) { P.chal[c[0]] = Date.now(); T.addXP(60); } saveP(); toast(`Challenge complete: ${c[1]}!`); snd('lvl'); T.celebrate && T.celebrate(); endCh(); } }
};
T.resExtra = (host, res) => {
  if (!res.marks || !res.fullText) return; const txt = res.fullText, out = []; let i = 0, wi = 0;
  const speeds = {}; (res.words || []).forEach(w => { (speeds[w.w] = speeds[w.w] || []).push(w.w.length / 5 / (w.ms / 60000)); });
  while (i < res.marks.length && out.length < 300) { let j = i; while (j < txt.length && txt[j] !== ' ' && txt[j] !== '\n') j++; const word = txt.slice(i, j); if (word) {
      let html = '', bad = false; for (let k = i; k < j; k++) { const ch = esc(txt[k]); if (res.marks[k] === 2) { html += `<i>${ch}</i>`; bad = true; } else html += ch; }
      if (res.marks[j] === 2) bad = true; const sp = speeds[word] && speeds[word].shift(); out.push(`<span class="${bad ? 'bad' : ''}">${html}${sp ? `<sup>${Math.round(sp)}</sup>` : ''}</span>`); }
    i = j + 1; wi++; }
  if (!out.length) return; const box = host.querySelector('.results'); if (!box) return;
  const d = document.createElement('details'); d.innerHTML = `<summary><b>Word history</b> <span class="small mute">— mistakes underlined, small numbers are the speed of each word</span></summary><div class="whist">${out.join('')}</div>`; box.appendChild(d);
  if (pool60 && pool60.length > 2 && res.wpm) { const pct = Math.round(pool60.filter(v => v < res.wpm).length / pool60.length * 100); const p = document.createElement('p'); p.className = 'small'; p.innerHTML = `Faster than <b>${pct}%</b> of typest players' best 60-second results.`; box.appendChild(p); }
};
async function loadPool() { if (pool60 || !(T.caps && T.caps.db)) return; try { const snap = await T.caps.db.collection('lb').limit(500).get(); pool60 = snap.docs.map(d => +((d.data().b || {}).time60) || 0).filter(Boolean); } catch (e) {} }

/* ---------- STATS: percentile + per-finger ---------- */
const prevStats = T.statsExtra;
T.statsExtra = body => {
  prevStats && prevStats(body);
  const L = D.layouts[S.layout] || D.layouts.qwerty, F = Array.from({length: 8}, () => ({h: 0, m: 0, e: 0, n: 0}));
  L.rows.forEach(([n, s], r) => [...n].forEach((ch, c) => { const k = P.keys[ch], f = D.fingerMap[r][c]; if (!k) return; F[f].h += k.h; F[f].m += k.m; if (k.e) { F[f].e += k.e; F[f].n++; } }));
  const acc = F.map(f => f.h + f.m ? f.h / (f.h + f.m) * 100 : 0), spd = F.map(f => f.n ? 12000 / (f.e / f.n) : 0), mx = Math.max(1, ...spd);
  const sec = document.createElement('div');
  sec.innerHTML = `<h3 class="mt">Fingers</h3><p class="small mute">Speed (bar height) and accuracy for each finger on ${esc(L.name)}. Weak fingers are worth a few minutes in the trainer.</p>
    <div class="fstats">${F.map((f, i) => `<div><b>${spd[i] ? Math.round(spd[i]) : '–'}</b><i style="height:${spd[i] / mx * 100}%;opacity:${.35 + acc[i] / 160}"></i>${D.fingerNames[i].replace('Left ', 'L ').replace('Right ', 'R ')}<br>${acc[i] ? acc[i].toFixed(1) + '%' : ''}</div>`).join('')}</div><div id="pctBox"></div>`;
  const ach = [...body.querySelectorAll('h3')].find(h => h.textContent === 'Insights' || h.textContent === 'Shop'); ach ? ach.parentNode.insertBefore(sec, ach) : body.appendChild(sec);
  loadPool().then(() => { const box = $('#pctBox'); if (!box || !pool60 || pool60.length < 3) return; const b = Math.max(0, ...P.tests.filter(t => t.mode === 'time60').map(t => t.wpm)); if (!b) return;
    box.innerHTML = `<p style="margin-top:12px">Your best 60-second test (${Math.round(b)} wpm) is faster than <b>${Math.round(pool60.filter(v => v < b).length / pool60.length * 100)}%</b> of ${pool60.length} typest players.</p>`; });
};

/* ---------- PRACTICE: challenges button ---------- */
const prOrig = () => { const mb = $('#modebar'); if (mb && !$('#chBtn')) { const b = document.createElement('button'); b.id = 'chBtn'; b.textContent = 'Challenges'; b.onclick = () => (T.challenges || challengesModal)(); mb.appendChild(b); } };
new MutationObserver(prOrig).observe($('#modebar'), {childList: true}); prOrig();
T.challenges = challengesModal; loadPool();
T.onCaps && T.onCaps(loadPool);

/* ---------- BOOKS & FILES (Typelit / typing.io) ---------- */
const BKEY = 'books';
const books = () => store.get(BKEY, []);
const saveBooks = b => { try { localStorage.setItem('typest:' + BKEY, JSON.stringify(b)); return true; } catch (e) { toast('That file is too big to keep in this browser'); return false; } };
function pages(text, code) { const t = text.replace(/\r\n/g, '\n').replace(/\t/g, '    '); const out = [];
  if (code) { const lines = t.split('\n'); for (let i = 0; i < lines.length; i += 14) { const pg = lines.slice(i, i + 14).join('\n').replace(/\s+$/, ''); if (pg.trim()) out.push(pg); } return out; }
  const paras = t.split(/\n\s*\n/).map(p => p.replace(/\s+/g, ' ').trim()).filter(Boolean); let cur = '';
  paras.forEach(p => { if ((cur + ' ' + p).length > 650 && cur) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p; while (cur.length > 900) { const cut = cur.lastIndexOf(' ', 700); out.push(cur.slice(0, cut)); cur = cur.slice(cut + 1); } });
  if (cur) out.push(cur); return out; }
T.views.books = function () {
  const B = $('#booksBody'), list = books(); T.active = null;
  B.innerHTML = `<div class="head-row"><div><h2>Books &amp; files</h2><p class="mute">Type any book, article, script or code file, page by page, with your place saved. Project Gutenberg has thousands of free public-domain books as plain text.</p></div></div>
    <label class="drop" id="bkDrop"><b>Drop a .txt, .md or code file here, or click to choose</b><br><span class="small mute">Stays in this browser only. Long books are split into pages automatically.</span><input type="file" id="bkFile" accept=".txt,.md,.text,.js,.ts,.py,.java,.c,.cpp,.cs,.go,.rs,.rb,.php,.html,.css,.sql,.sh,.json,.yml,.yaml,.swift,.kt" hidden></label>
    <div class="row" style="margin-bottom:16px"><input type="text" id="bkTitle" placeholder="…or paste text below and give it a title" style="flex:1;min-width:200px"><button class="btn ghost" id="bkPaste">Add pasted text</button></div><textarea id="bkText" rows="3" placeholder="Paste a chapter, an article or code here"></textarea>
    <h3 class="mt">Your library</h3><div class="books">${list.map((b, i) => `<div class="book"><b>${esc(b.title)}</b><span class="small mute">${b.code ? 'Code' : 'Text'} · page ${Math.min(b.at + 1, b.pages.length)} of ${b.pages.length}</span><div class="progress"><i style="width:${b.at / b.pages.length * 100}%"></i></div><div class="row"><button class="btn sm" data-o="${i}">${b.at ? 'Continue' : 'Start'}</button><button class="btn sm ghost" data-r="${i}">From start</button><button class="btn sm ghost" data-x="${i}">Remove</button></div></div>`).join('') || '<p class="mute">No books yet.</p>'}</div><div id="bkHost"></div>`;
  const add = (title, text, name = '') => { const code = /\.(js|ts|py|java|c|cpp|cs|go|rs|rb|php|html|css|sql|sh|json|ya?ml|swift|kt)$/i.test(name); const pg = pages(text, code); if (!pg.length) return toast('That file has no text'); const l = books(); l.unshift({title: title.slice(0, 80) || 'Untitled', pages: pg, at: 0, code, added: Date.now()}); if (saveBooks(l)) { toast(`Added ${pg.length} pages`); T.views.books(); } };
  const read = f => { if (f.size > 3e6) return toast('Please choose a file under 3 MB'); const r = new FileReader(); r.onload = () => add(f.name.replace(/\.[^.]+$/, ''), String(r.result), f.name); r.readAsText(f); };
  $('#bkFile').onchange = e => e.target.files[0] && read(e.target.files[0]);
  const dz = $('#bkDrop'); dz.ondragover = e => { e.preventDefault(); dz.classList.add('over'); }; dz.ondragleave = () => dz.classList.remove('over'); dz.ondrop = e => { e.preventDefault(); dz.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) read(f); };
  $('#bkPaste').onclick = () => { const t = $('#bkText').value.trim(); if (!t) return toast('Paste some text first'); add($('#bkTitle').value.trim() || t.slice(0, 30), t); };
  $$('[data-o]', B).forEach(b => b.onclick = () => openBook(+b.dataset.o)); $$('[data-r]', B).forEach(b => b.onclick = () => { const l = books(); l[+b.dataset.r].at = 0; saveBooks(l); openBook(+b.dataset.r); });
  $$('[data-x]', B).forEach(b => b.onclick = () => { const l = books(); l.splice(+b.dataset.x, 1); saveBooks(l); T.views.books(); });
};
function openBook(i) {
  const l = books(), b = l[i]; if (!b) return; if (b.at >= b.pages.length) b.at = 0; const host = $('#bkHost');
  host.innerHTML = `<h3 class="mt">${esc(b.title)} · page ${b.at + 1} of ${b.pages.length}</h3><div id="bkT"></div>`;
  const ty = new Typer($('#bkT'), {text: b.pages[b.at], key: 'book', code: b.code, kb: S.kb, onDone: (res, me) => {
    T.recordTest(res, 'book'); const l2 = books(); if (!res.failed && l2[i]) { l2[i].at = Math.min(l2[i].pages.length, l2[i].at + 1); saveBooks(l2); }
    const more = l2[i] && l2[i].at < l2[i].pages.length; me.o.onEnter = more ? () => openBook(i) : () => T.views.books();
    T.showResults(me.res, res, {title: more ? 'Page done' : 'You finished it!', note: more ? 'Press Enter for the next page.' : 'The whole text, typed.', buttons: [more ? {label: 'Next page', fn: () => openBook(i)} : null, {label: 'Library', cls: 'ghost', fn: () => T.views.books()}].filter(Boolean)}); }});
  T.active = ty; host.scrollIntoView({behavior: 'smooth', block: 'start'});
}

/* ---------- MY LESSONS (lesson builder) ---------- */
function myLessonsHTML() { ensure(); return `<div class="unit"><h3>My lessons <small>Build your own lessons and share them with a code.</small></h3><div class="lgrid">${P.myLessons.map((l, i) => `<button class="lesson ${l.s ? 'done' : ''}" data-ml="${i}"><b>${esc(l.title)}</b><span>${l.wpm} wpm · ${l.acc}%</span><span class="st">${'<i>★</i>'.repeat(l.s || 0)}${'★'.repeat(3 - (l.s || 0))}</span></button>`).join('')}<button class="lesson" id="mlNew"><b>+ New lesson</b><span>Your own text and goals</span></button><button class="lesson" id="mlImp"><b>Import a lesson</b><span>Paste a share code</span></button></div></div>`; }
function editLesson(i) {
  ensure(); const l = i == null ? {title: '', text: '', wpm: 30, acc: 95} : P.myLessons[i];
  const m = modal(`<h3>${i == null ? 'New lesson' : 'Edit lesson'}</h3><label>Title <input type="text" id="mlT" value="${esc(l.title)}" maxlength="60" style="width:100%"></label><p style="margin:10px 0 4px">Text (one or more lines)</p><textarea id="mlX" rows="6">${esc(l.text)}</textarea>
    <div class="row" style="margin-top:8px"><label>Goal wpm <input type="number" id="mlW" value="${l.wpm}" min="5" max="250"></label><label>Goal accuracy % <input type="number" id="mlA" value="${l.acc}" min="50" max="100"></label></div>
    <div class="row" style="margin-top:12px"><button class="btn" id="mlS">Save</button>${i != null ? '<button class="btn ghost" id="mlShare">Copy share code</button><button class="btn coral" id="mlD">Delete</button>' : ''}<button class="btn ghost" data-close>Cancel</button></div>`);
  $('#mlS', m).onclick = () => { const n = {title: $('#mlT', m).value.trim() || 'My lesson', text: $('#mlX', m).value.trim(), wpm: +$('#mlW', m).value || 30, acc: +$('#mlA', m).value || 95, s: l.s || 0}; if (!n.text) return toast('Add some text'); if (i == null) P.myLessons.push(n); else P.myLessons[i] = n; saveP(); closeModal(); T.route(); };
  if (i != null) { $('#mlD', m).onclick = () => { P.myLessons.splice(i, 1); saveP(); closeModal(); T.route(); };
    $('#mlShare', m).onclick = () => { const code = 'TYPEST1:' + btoa(unescape(encodeURIComponent(JSON.stringify({t: l.title, x: l.text, w: l.wpm, a: l.acc})))); navigator.clipboard?.writeText(code).then(() => toast('Share code copied'), () => toast('Copy blocked')); }; }
}
function importLesson() { const m = modal(`<h3>Import a lesson</h3><textarea id="mlC" rows="4" placeholder="TYPEST1:…"></textarea><div class="row" style="margin-top:10px"><button class="btn" id="mlGo">Import</button><button class="btn ghost" data-close>Cancel</button></div>`);
  $('#mlGo', m).onclick = () => { try { const v = $('#mlC', m).value.trim(); const o = JSON.parse(decodeURIComponent(escape(atob(v.replace(/^TYPEST1:/, ''))))); ensure(); P.myLessons.push({title: String(o.t || 'Imported').slice(0, 60), text: String(o.x || '').slice(0, 20000), wpm: +o.w || 30, acc: +o.a || 95, s: 0}); saveP(); closeModal(); T.route(); toast('Lesson imported'); } catch (e) { toast('That is not a valid lesson code'); } }; }
function runMyLesson(i) {
  const l = P.myLessons[i]; T.stopActive(); T.show('run'); $('#runCrumb').textContent = 'Courses · My lessons'; $('#runTitle').textContent = l.title; $('#runTip').textContent = `Goal: ${l.wpm} wpm at ${l.acc}% accuracy.`;
  $('#runBack').onclick = () => { location.hash = '#learn'; T.route(); };
  const ty = new Typer($('#runHost'), {text: l.text.replace(/\s*\n\s*/g, ' '), kb: true, key: 'mylesson', onDone: (res, me) => { const s = T.starsFor(res, {wpm: l.wpm, acc: l.acc}); if (s > (l.s || 0)) { l.s = s; T.addXP(s * 10); } T.recordTest(res, 'mylesson'); saveP(); me.o.onEnter = () => me.restart();
    T.showResults(me.res, res, {title: s ? 'Passed' : 'Not yet', stars: s, buttons: [{label: 'Retry', fn: () => me.restart()}, {label: 'Course map', cls: 'ghost', fn: () => { location.hash = '#learn'; T.route(); }}]}); }});
  T.active = ty; $('#runRestart').onclick = () => ty.restart();
}
new MutationObserver(() => { const u = $('#units'); if (!u || $('#mlNew') || !$('#v-learn').classList.contains('on')) return; u.insertAdjacentHTML('beforeend', myLessonsHTML());
  $('#mlNew').onclick = () => editLesson(null); $('#mlImp').onclick = importLesson; $$('[data-ml]').forEach(b => { b.onclick = () => runMyLesson(+b.dataset.ml); b.oncontextmenu = e => { e.preventDefault(); editLesson(+b.dataset.ml); }; });
  if (P.myLessons.length) u.insertAdjacentHTML('beforeend', '<p class="small mute">Tip: right-click (or long-press) one of your lessons to edit, share or delete it.</p>'); }).observe($('#units'), {childList: true});

/* ---------- CLASSES (teachers & students) ---------- */
function classSummary() { const last = P.tests.slice(-10), avg = k => last.length ? +(last.reduce((a, t) => a + t[k], 0) / last.length).toFixed(1) : 0; let stars = 0; for (const l in P.lessons) for (const k in P.lessons[l]) stars += P.lessons[l][k];
  return {best: Math.round(T.best()), avg: avg('wpm'), acc: avg('acc'), stars, time: Math.round(P.totalTime), tests: P.tests.length, lvl: T.lvlOf(P.xp), last: Date.now(), streak: T.streak()}; }
let clsT = null; const prevSave = T.onSave;
T.onSave = () => { prevSave && prevSave(); const c = T.caps; if (!c || !c.db || !c.uid) return; const mine = store.get('myClasses', []); if (!mine.length) return; clearTimeout(clsT); clsT = setTimeout(() => c.db.collection('clsm').doc(c.uid).set({classes: mine, s: classSummary()}).catch(() => {}), 5000); };
T.views.classes = async function () {
  const B = $('#classesBody'), c = T.caps || {}; T.active = null;
  B.innerHTML = `<div class="head-row"><div><h2>Classes</h2><p class="mute">For teachers, tutors, families and teams: create a class, share its code, set a goal and practice texts, and follow everyone's progress.</p></div></div><div id="clsMain"><p class="mute">Loading…</p></div>`;
  const main = $('#clsMain');
  if (!c.db || !c.uid) { main.innerHTML = '<div class="card"><p>Classes need a signed-in visit. Teachers and students each need an account.</p></div>'; return; }
  let mineT = null, students = [], myClasses = store.get('myClasses', []), teachers = {};
  try { const s = await c.db.collection('cls').doc(c.uid).get(); if (s.exists) mineT = s.data(); } catch (e) {}
  try { for (const id of myClasses) { const s = await c.db.collection('cls').doc(id).get(); if (s.exists) teachers[id] = s.data(); } } catch (e) {}
  if (mineT) { try { const snap = await c.db.collection('clsm').limit(500).get(); students = snap.docs.map(d => ({id: d.id, ...d.data()})).filter(x => Array.isArray(x.classes) && x.classes.includes(c.uid)); } catch (e) {} }
  const ids = students.map(s => s.id).concat(Object.keys(teachers)); let nm = {}; try { const ps = ids.length ? await c.user.profiles(ids) : {}; ids.forEach(id => nm[id] = (ps[id] && ps[id].name) || ''); } catch (e) {}
  const goal = mineT ? mineT.goal || 40 : 40, me = classSummary();
  main.innerHTML = `<div class="two"><div class="card"><h3>Teach a class</h3>${mineT ? `<p><b>${esc(mineT.name)}</b> · goal ${goal} wpm at ${mineT.acc || 95}%</p><p class="small">Class code (share it): <code id="clsCode">${esc(c.uid)}</code> <button class="btn sm ghost" id="clsCopy">Copy</button></p>` : '<p class="mute">Create a class to get a code your students can join.</p>'}
      <label>Class name <input type="text" id="clsName" value="${esc(mineT ? mineT.name : '')}" maxlength="60" placeholder="e.g. Room 12 keyboarding"></label>
      <div class="row" style="margin-top:8px"><label>Goal wpm <input type="number" id="clsGoal" value="${goal}" min="5" max="200"></label><label>Goal accuracy <input type="number" id="clsAcc" value="${mineT ? mineT.acc || 95 : 95}" min="50" max="100"></label></div>
      <p style="margin:10px 0 4px">Assigned practice texts (one per line, up to 8)</p><textarea id="clsAsg" rows="4">${esc(mineT ? (mineT.assign || []).join('\n') : '')}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn" id="clsSave">${mineT ? 'Update class' : 'Create class'}</button></div></div>
    <div class="card"><h3>Join a class</h3><div class="row"><input type="text" id="clsJoin" placeholder="Paste the class code" style="flex:1"><button class="btn" id="clsJoinGo">Join</button></div>
      <p class="small mute">Joining shares your typing statistics (speed, accuracy, stars, practice time) — never what you type — with everyone who can open this page.</p>
      ${myClasses.map(id => { const t = teachers[id]; if (!t) return ''; const asg = (t.assign || []).filter(Boolean); return `<div style="margin-top:14px"><b>${esc(t.name || 'Class')}</b> <span class="small mute">by ${esc(nm[id] || 'your teacher')}</span>
        <p class="small">Goal ${t.goal || 40} wpm at ${t.acc || 95}% · you: ${me.best} best, ${me.avg} avg, ${me.acc}%</p><div class="progress"><i style="width:${Math.min(100, me.avg / (t.goal || 40) * 100)}%"></i></div>
        ${asg.map((a, k) => `<div class="row" style="margin:6px 0"><span class="small" style="flex:1">${esc(a.slice(0, 80))}${a.length > 80 ? '…' : ''}</span><button class="btn sm" data-asg="${esc(id)}|${k}">Practise</button></div>`).join('')}
        <button class="btn sm ghost" data-leave="${esc(id)}">Leave class</button></div>`; }).join('')}</div></div>
    ${mineT ? `<h3 class="mt">Students (${students.length})</h3><div class="scroll"><table class="hist stack"><thead><tr><th>Student</th><th>Best</th><th>Avg (10)</th><th>Accuracy</th><th>Goal</th><th>Stars</th><th>Practice</th><th>Streak</th><th>Last active</th></tr></thead><tbody>
      ${students.sort((a, b) => (b.s || {}).avg - (a.s || {}).avg).map(st => { const s = st.s || {}; const met = s.avg >= goal && s.acc >= (mineT.acc || 95); return `<tr><td>${esc(nm[st.id] || 'Student ' + st.id.slice(-4))}</td><td class="n">${+s.best || 0}</td><td class="n">${+s.avg || 0}</td><td class="n">${+s.acc || 0}%</td><td>${met ? 'Met' : 'Working'}</td><td class="n">${+s.stars || 0}</td><td class="n">${T.fmtTime(+s.time || 0)}</td><td class="n">${+s.streak || 0}d</td><td>${s.last ? new Date(+s.last).toLocaleDateString() : '—'}</td></tr>`; }).join('') || '<tr><td colspan="9" class="mute">No students yet — share your class code.</td></tr>'}</tbody></table></div>` : ''}`;
  if ($('#clsCopy')) $('#clsCopy').onclick = () => navigator.clipboard?.writeText(c.uid).then(() => toast('Code copied'), () => toast('Copy blocked'));
  $('#clsSave').onclick = async () => { const d = {name: $('#clsName').value.trim() || 'My class', goal: +$('#clsGoal').value || 40, acc: +$('#clsAcc').value || 95, assign: $('#clsAsg').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 8).map(x => x.slice(0, 2000)), u: Date.now()};
    try { await c.db.collection('cls').doc(c.uid).set(d); toast('Class saved'); T.views.classes(); } catch (e) { toast('Could not save — you may need Contributor access'); } };
  $('#clsJoinGo').onclick = async () => { const id = $('#clsJoin').value.trim(); if (!id) return; try { const s = await c.db.collection('cls').doc(id).get(); if (!s.exists) return toast('No class with that code'); } catch (e) { return toast('Could not check that code'); }
    const l = store.get('myClasses', []); if (!l.includes(id)) l.push(id); store.set('myClasses', l); try { await c.db.collection('clsm').doc(c.uid).set({classes: l, s: classSummary()}); toast('Joined the class'); } catch (e) { toast('Joined locally — posting progress needs Contributor access'); } T.views.classes(); };
  $$('[data-leave]', B).forEach(b => b.onclick = async () => { const l = store.get('myClasses', []).filter(x => x !== b.dataset.leave); store.set('myClasses', l); try { await c.db.collection('clsm').doc(c.uid).set({classes: l, s: classSummary()}); } catch (e) {} T.views.classes(); });
  $$('[data-asg]', B).forEach(b => b.onclick = () => { const [id, k] = b.dataset.asg.split('|'); const t = (teachers[id].assign || [])[+k]; store.set('custom', t); T.PR.mode = 'custom'; store.set('prac', T.PR); location.hash = '#practice'; });
};

/* ---------- PREFS: custom theme editor + desktop app ---------- */
const prevPrefs = T.prefsExtra;
T.prefsExtra = body => { prevPrefs && prevPrefs(body); const ct = S.customTheme || {co: '#2638d9', co2: '#1a2aa8', coral: '#f2365c'};
  body.insertAdjacentHTML('beforeend', `<div class="pref"><b>Custom theme editor</b><span>Pick your own colours. Choosing them switches the colour theme to Custom.</span><div class="ctheme"><label>Main <input type="color" id="ctCo" value="${esc(ct.co)}"></label><label>Shadow <input type="color" id="ctCo2" value="${esc(ct.co2 || ct.co)}"></label><label>Accent <input type="color" id="ctCoral" value="${esc(ct.coral)}"></label></div></div>
    <div class="pref" id="dkPref"><b>Desktop app</b><span>Install typest as its own desktop app, with a menu-bar item and daily practice reminders.</span><div id="dkBox" class="small mute">Use the Download button at the top of the page to install typest on any device.</div></div>`);
  ['ctCo', 'ctCo2', 'ctCoral'].forEach(id => $('#' + id).oninput = () => { S.customTheme = {co: $('#ctCo').value, co2: $('#ctCo2').value, coral: $('#ctCoral').value}; S.skin = 'custom'; saveS(); T.applyLook(); });
  desktopBox(); };

/* ---------- DESKTOP APP (install, icon, menu bar, reminders) ---------- */
let DK = null;
function drawIcon() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#2638d9'; g.beginPath(); g.roundRect(0, 0, 256, 256, 56); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(48, 52, 160, 140, 28); g.fill(); g.fillStyle = '#c9cde6'; g.fillRect(48, 180, 160, 22); g.fillStyle = '#ffcf3d'; g.beginPath(); g.roundRect(48, 52, 160, 130, 28); g.fill();
  g.fillStyle = '#15172b'; g.font = '800 120px Rubik, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('t', 128, 120); return c.toDataURL('image/png'); }
async function desktopBox() { const box = $('#dkBox'); if (!box || !DK) return;
  if (DK.notification) { box.innerHTML = `Running as an app. Reminders: <select id="dkRem"><option value="">Off</option>${[8, 12, 17, 19, 21].map(h => `<option value="${h}" ${store.get('remind', '') === h ? 'selected' : ''}>Daily at ${h}:00 if goal not met</option>`).join('')}</select>`; $('#dkRem').onchange = e => { store.set('remind', e.target.value ? +e.target.value : ''); if (e.target.value) DK.notification.show({body: 'Reminders on. typest will nudge you if you haven\'t met your daily goal.'}).catch(() => {}); }; return; }
  let st = 'unavailable'; try { st = await DK.install.state(); } catch (e) {}
  if (st === 'available' || (st === 'installed' && DK.install.open)) { box.innerHTML = `<button class="btn sm" id="dkGo">${st === 'installed' ? 'Open the app' : 'Install as app'}</button>`; $('#dkGo').onclick = () => DK.install[st === 'installed' ? 'open' : 'request']().then(r => { if (r === 'installed') toast('Installing typest'); }).catch(() => {}); } }
T.onCaps && T.onCaps(() => {});
(async () => {
  if (!(typeof window.hostAI === 'object' && window.hostAI && window.hostAI.use)) return;
  DK = await window.hostAI.use('desktop').catch(() => null); if (!DK) return; desktopBox();
  if (!DK.app) return;
  DK.app.dock.setIcon(drawIcon()).catch(() => {});
  const tray = () => DK.tray && DK.tray.set({title: `${T.streak()}d · ${Math.floor((P.days[T.today()] || 0) / 60)}/${S.goal}m`, toolTip: 'typest — your daily practice', menu: [{label: 'Practise now', click: () => { DK.window.show(); location.hash = '#practice'; }}, {label: 'Daily challenge', click: () => { DK.window.show(); location.hash = '#challenge-daily'; }}, {label: 'Play a game', click: () => { DK.window.show(); location.hash = '#games'; }}]}).catch(() => {});
  tray(); setInterval(tray, 60000);
  setInterval(() => { const h = store.get('remind', ''); if (h === '' || !DK.notification) return; const n = new Date(), k = T.today(); if (n.getHours() === h && n.getMinutes() < 2 && store.get('reminded', '') !== k && (P.days[k] || 0) / 60 < S.goal) { store.set('reminded', k); DK.notification.show({body: `Time to type! You've practised ${Math.floor((P.days[k] || 0) / 60)} of ${S.goal} minutes today. Keep your ${T.streak()}-day streak going.`}).catch(() => {}); } }, 30000);
})();

/* ---------- nav entries for new pages ---------- */

const foot = document.querySelector('.foot-grid div:nth-child(2)'); if (foot) foot.insertAdjacentHTML('beforeend', '<a href="#books">Books &amp; files</a><a href="#classes">Classes</a><a href="#practice" id="ftCh">Challenges</a>');
const fc = $('#ftCh'); if (fc) fc.onclick = () => setTimeout(challengesModal, 100);
}
