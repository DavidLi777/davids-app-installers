/* typest — online: cloud sync, global leaderboards, live races, downloads, AI coach */
{
const {$, $$, esc, S, P, store, toast, modal, closeModal, snd, Typer, genWords, withSeed} = T;
const D = T.data;
const C = T.caps = {db: null, user: null, room: null, downloads: null, sample: null, uid: null};
const has = () => typeof window.hostAI === 'object' && window.hostAI && typeof window.hostAI.use === 'function';
const use = n => has() ? window.hostAI.use(n).catch(() => null) : Promise.resolve(null);
let readyFns = []; T.onCaps = fn => readyFns.push(fn);

/* ---------- boot capabilities (light up later; page works without) ---------- */
(async () => {
  if (!has()) return;
  const [user, db, downloads, sample] = await Promise.all([use('user'), use('db'), use('downloads'), use('sample')]);
  Object.assign(C, {user, db, downloads, sample});
  if (user) { try { C.uid = await user.id(); } catch (e) {} }
  if (db && C.uid) { await cloudLoad(); }
  readyFns.forEach(f => { try { f(); } catch (e) {} });
  use('room').then(r => { C.room = r; });
  if (location.hash === '#stats' || location.hash === '#race') T.route();
})();

/* ---------- cloud sync of progress ---------- */
const profDoc = () => C.db.collection('data/users/' + C.uid).doc('p_' + T.PROF.cur.replace(/[^a-zA-Z0-9_]/g, ''));
function packP() { const c = JSON.parse(JSON.stringify(P)); c.tests = c.tests.slice(-150); return {p: c, s: {...S}, u: P.u || Date.now()}; }
async function cloudLoad() {
  let done = false; const timer = setTimeout(() => { done = true; }, 10000);
  try { const snap = await profDoc().get(); clearTimeout(timer); if (done) return;
    if (snap.exists && !(snap.metadata && snap.metadata.fromCache)) { const d = snap.data();
      if (d && d.p && (d.u || 0) > (P.u || 0)) { const keepU = d.u; Object.keys(P).forEach(k => delete P[k]); Object.assign(P, T.PDEF(), JSON.parse(JSON.stringify(d.p))); P.u = keepU; store.set('profile:' + T.PROF.cur, P); toast('Progress synced from your account'); T.renderMe(); }
    }
    C.synced = true;
  } catch (e) { clearTimeout(timer); }
}
let saveT = null, saving = false, lastLB = '';
T.onSave = () => { if (!C.db || !C.uid || !C.synced) return; clearTimeout(saveT); saveT = setTimeout(cloudSave, 4000); };
async function cloudSave() {
  if (saving) { saveT = setTimeout(cloudSave, 2000); return; } saving = true;
  try { let pk = packP(); try { await profDoc().set(pk); } catch (e) { pk.p.tests = pk.p.tests.slice(-40); pk.p.keys = {}; await profDoc().set(pk).catch(() => {}); } C.lastSync = Date.now(); } catch (e) {}
  try { await pushLB(); } catch (e) {}
  saving = false;
}

/* ---------- global leaderboard ---------- */
const BOARDS = [['time15', '15-second test'], ['time30', '30-second test'], ['time60', '60-second test'], ['time120', '2-minute test'], ['words25', '25 words'], ['words50', '50 words'], ['quote', 'Quotes'], ['challenge', 'Daily challenge'], ['xp', 'Total XP'], ['stars', 'Lesson stars'], ['rating', 'Online race rating']];
function myLB() {
  const b = {}; Object.entries(P.pb).forEach(([k, v]) => { if (/^(time|words)\d+$|^quote$/.test(k)) b[k] = v; });
  const ch = P.challenges[T.today()]; if (ch) b.challenge = Math.round(ch * 10) / 10;
  let stars = 0; for (const l in P.lessons) for (const k in P.lessons[l]) stars += P.lessons[l][k];
  const g = {}; Object.entries(P.games).forEach(([k, v]) => { const id = k.split(':')[0]; g[id] = Math.max(g[id] || 0, v.hs || 0); });
  return {b, g, xp: P.xp, stars, lvl: T.lvlOf(P.xp), day: T.today(), rt: Math.round(P.rating || 1000), races: P.races || 0, u: Date.now()};
}
async function pushLB() {
  if (!C.db || !C.uid) return; const m = myLB(), key = JSON.stringify({...m, u: 0});
  if (key === lastLB) return; lastLB = key;
  await C.db.collection('lb').doc(C.uid).set(m).catch(e => { C.lbDenied = true; });
}
async function names(ids) { const out = {}; if (!C.user || !ids.length) return out; try { const ps = await C.user.profiles(ids); ids.forEach(id => out[id] = (ps[id] && ps[id].name) || ''); } catch (e) {} return out; }
async function renderGlobal(host) {
  host.innerHTML = `<h3 class="mt">Global leaderboard</h3><div id="glBody"><p class="mute small">Loading…</p></div>`;
  const body = $('#glBody', host);
  if (!C.db) { body.innerHTML = `<p class="mute small">Global leaderboards and cloud sync turn on automatically when you visit while signed in.</p>`; return; }
  let rows = []; const timer = setTimeout(() => { body.innerHTML = '<p class="mute small">The leaderboard is taking too long to load. Try again later.</p>'; }, 10000);
  try { const snap = await C.db.collection('lb').limit(500).get(); clearTimeout(timer); rows = snap.docs.map(d => ({id: d.id, ...d.data()})); } catch (e) { clearTimeout(timer); body.innerHTML = '<p class="mute small">Could not load the leaderboard right now.</p>'; return; }
  const nm = await names(rows.map(r => r.id)), sel = store.get('glBoard', 'time60');
  const opts = BOARDS.concat((T.GAMES || []).map(g => ['g:' + g.id, 'Game: ' + g.name]));
  const val = r => sel === 'rating' ? (r.races ? r.rt : 0) : sel === 'xp' ? r.xp : sel === 'stars' ? r.stars : sel.startsWith('g:') ? (r.g || {})[sel.slice(2)] : sel === 'challenge' ? (r.day === T.today() ? (r.b || {}).challenge : 0) : (r.b || {})[sel];
  const list = rows.map(r => ({...r, v: +val(r) || 0})).filter(r => r.v > 0).sort((a, b) => b.v - a.v).slice(0, 50);
  body.innerHTML = `<div class="row" style="margin-bottom:10px"><select id="glSel" aria-label="Leaderboard">${opts.map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>
     <span class="small mute">${rows.length} players · your scores post automatically${C.lbDenied ? ' — <b>posting is blocked for your access level</b>; ask the owner for Contributor access' : ''}</span></div>
    <div class="scroll"><table class="hist"><thead><tr><th>#</th><th>Player</th><th>${sel === 'rating' ? 'Rating' : sel === 'xp' ? 'XP' : sel === 'stars' ? 'Stars' : sel.startsWith('g:') ? 'High score' : 'WPM'}</th><th>Level</th></tr></thead><tbody>
    ${list.map((r, i) => `<tr${r.id === C.uid ? ' style="font-weight:700"' : ''}><td>${i + 1}</td><td>${esc(nm[r.id] || 'Typist ' + r.id.slice(-4))}${r.id === C.uid ? ' (you)' : ''}</td><td class="n">${Math.round(r.v).toLocaleString()}</td><td class="n">${+r.lvl || 1}</td></tr>`).join('') || '<tr><td colspan="4" class="mute">No scores on this board yet — be the first.</td></tr>'}</tbody></table></div>`;
  $('#glSel', body).onchange = e => { store.set('glBoard', e.target.value); renderGlobal(host); };
}

/* ---------- downloads ---------- */
async function save(filename, data) { if (!C.downloads) return toast('Downloads are not available here'); if (T.gate && !/certificate|typest-\d+wpm/.test(filename) && !T.gate('downloads', 'Downloads')) return; try { await C.downloads.save({filename, data}); } catch (e) { if (e && e.code !== 'cancelled') toast('Download was not saved'); } }
T.certExtra = (canvas, box) => { if (!C.downloads || !box) return; const b = document.createElement('button'); b.className = 'btn sun'; b.textContent = 'Download PNG';
  b.onclick = () => canvas.toBlob(bl => save(`typest-certificate-${T.today()}.png`, bl), 'image/png'); const row = box.querySelector('.row'); if (row) row.prepend(b); };

/* ---------- AI coach & AI texts ---------- */
async function ask(prompt, out, tier = 'default') {
  if (!C.sample) return null; if (T.gate && !T.gate('ai', 'The AI coach')) return null; out.textContent = 'Thinking…';
  try { const r = await C.sample(prompt, {modelTier: tier, onText: ({text}) => { out.textContent = text; }}); out.textContent = r.text; return r.text; }
  catch (e) { out.textContent = e && e.code === 'rate_limited' ? 'The coach is busy — try again in a minute.' : e && e.code === 'not_granted' ? 'AI features were not allowed for this page.' : 'The coach could not answer right now.'; return null; }
}
function statsSummary() {
  const t = P.tests, last = t.slice(-20), avg = k => last.length ? (last.reduce((a, x) => a + x[k], 0) / last.length).toFixed(1) : 'n/a';
  const keys = Object.entries(P.keys).filter(([c, k]) => k.h + k.m > 8).map(([c, k]) => ({c: c === ' ' ? 'space' : c === '\n' ? 'enter' : c, err: +(k.m / (k.h + k.m) * 100).toFixed(1), wpm: Math.round(T.keyWpm(k))}));
  const worst = keys.slice().sort((a, b) => b.err - a.err).slice(0, 8), slow = keys.filter(k => k.wpm).sort((a, b) => a.wpm - b.wpm).slice(0, 8);
  let stars = 0; for (const l in P.lessons) for (const k in P.lessons[l]) stars += P.lessons[l][k];
  return `Layout: ${D.layouts[S.layout].name}. Tests taken: ${t.length}. Best WPM: ${Math.round(T.best())}. Average of last 20: ${avg('wpm')} WPM, ${avg('acc')}% accuracy, ${avg('cons')}% consistency. Lesson stars: ${stars}. Total practice: ${T.fmtTime(P.totalTime)}. Day streak: ${T.streak()}. Highest-error keys: ${worst.map(k => `${k.c} ${k.err}%`).join(', ') || 'not enough data'}. Slowest keys: ${slow.map(k => `${k.c} ${k.wpm}wpm`).join(', ') || 'not enough data'}. Modes used: ${[...new Set(last.map(x => x.mode))].join(', ') || 'none'}.`;
}
function coachCard(host) {
  if (!C.sample) return;
  host.insertAdjacentHTML('beforeend', `<h3 class="mt">AI typing coach</h3><div class="card"><p class="mute small">The AI coach reads your statistics on this device (speeds, accuracy and per-key error rates, never your typed text) and suggests a plan.</p>
    <div class="row"><button class="btn" id="coachGo">Analyse my typing</button><button class="btn ghost" id="coachDrill">Write me a drill for my weak keys</button></div><div id="coachOut" class="coach"></div></div>`);
  $('#coachGo', host).onclick = () => ask(`You are an expert touch-typing coach. Here are a learner's statistics:\n${statsSummary()}\n\nWrite a short, encouraging, specific coaching note in plain text (no markdown symbols): first two sentences on what is going well and the single biggest issue, then a numbered 5-step plan for the next week that refers to these features of the typest site where useful: Courses, Adaptive trainer (weakest-keys mode), Practice tests with funbox modifiers, Training programs, and Games with keyboard configurations. Under 220 words.`, $('#coachOut', host));
  $('#coachDrill', host).onclick = async () => { const out = $('#coachOut', host); const txt = await ask(`Statistics: ${statsSummary()}\nWrite a typing drill of about 60 words of natural English sentences that use the highest-error and slowest letters as often as possible. Plain text only, standard punctuation, no quotation marks around the whole thing, no title or explanation.`, out, 'quick');
    if (txt) { const b = document.createElement('button'); b.className = 'btn sun'; b.textContent = 'Practise this drill'; b.onclick = () => { store.set('custom', txt.trim()); T.PR.mode = 'custom'; store.set('prac', T.PR); location.hash = '#practice'; }; out.after(b); } };
}
T.onCaps(() => {
  if (!C.sample) return;
  const box = $('#custBox'); if (!box || $('#aiTopic')) return;
  box.insertAdjacentHTML('beforeend', `<div class="row" style="margin-top:10px"><input type="text" id="aiTopic" placeholder="Or ask the AI: a text about any topic (e.g. space travel, cooking, JavaScript)" style="flex:1;min-width:220px"><select id="aiLvl" aria-label="Difficulty"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select><button class="btn" id="aiGen">Generate text</button></div><p class="small mute" id="aiOut"></p>`);
  $('#aiGen').onclick = async () => { const topic = $('#aiTopic').value.trim() || 'an interesting fact about nature', lvl = $('#aiLvl').value, out = $('#aiOut');
    const t = await ask(`Write a typing-practice passage of about ${lvl === 'easy' ? 50 : lvl === 'medium' ? 80 : 120} words about: ${topic}. ${lvl === 'easy' ? 'Use short common words and simple sentences.' : lvl === 'hard' ? 'Use rich vocabulary, numbers, and varied punctuation.' : 'Use everyday vocabulary with normal punctuation.'} Plain text only: no title, no markdown, no line breaks.`, out, 'quick');
    if (t) { $('#custText').value = t.trim().replace(/\s+/g, ' '); store.set('custom', $('#custText').value); out.textContent = 'Ready — start typing below.'; T.startPractice(); } };
});

/* ---------- STATS hook: global board + coach ---------- */
const prevStats = T.statsExtra;
T.statsExtra = body => { prevStats && prevStats(body); const g = document.createElement('div'); body.appendChild(g); renderGlobal(g); coachCard(body);
  body.insertAdjacentHTML('beforeend', `<p class="small mute" style="margin-top:12px">${C.db ? `Cloud sync is on: your progress follows your account across devices${C.lastSync ? ' (last saved ' + new Date(C.lastSync).toLocaleTimeString() + ')' : ''}.` : 'Cloud sync turns on when you visit while signed in.'}</p>
    ${C.downloads ? '<div class="row"><button class="btn ghost" id="dlJson">Download backup (.json)</button><button class="btn ghost" id="dlCsv">Download test history (.csv)</button></div>' : ''}`);
  if (C.downloads) { $('#dlJson').onclick = () => save(`typest-backup-${T.today()}.json`, new Blob([JSON.stringify({settings: S, profile: P})], {type: 'application/json'}));
    $('#dlCsv').onclick = () => save(`typest-history-${T.today()}.csv`, new Blob(['date,mode,wpm,raw,accuracy,consistency,seconds,layout\n' + P.tests.map(t => [new Date(t.d).toISOString(), t.mode, t.wpm, t.raw, t.acc, t.cons, t.time, t.lay].join(',')).join('\n')], {type: 'text/csv'})); }
};

/* ---------- LIVE ONLINE RACES ---------- */
let race = null;
window.addEventListener('hashchange', () => { if (race && location.hash !== '#race') race.leave(); });
T.views = T.views || {};
T.views.race = () => {
  const B = $('#raceBody'); if (race) { race.leave(); }
  B.innerHTML = `<div class="head-row"><div><h2>Online race</h2><p class="mute">Race other people live. Everyone types the same text; your car moves as you type.</p></div></div>
    <div id="raceMain"><p class="mute">Connecting…</p></div>`;
  const main = $('#raceMain');
  const offline = msg => { main.innerHTML = `<div class="card"><p>${msg}</p><div class="row"><a class="btn" href="#games" id="botRace">Race the bots instead</a></div></div>`; $('#botRace').onclick = () => setTimeout(() => T.openGame('race'), 40); };
  if (!has()) return offline('Live races need a signed-in visit. Race the computer opponents in the meantime.');
  const timer = setTimeout(() => { if (!C.room) offline('Could not connect to the race server from this view.'); }, 12000);
  use('room').then(r => { clearTimeout(timer); C.room = r; if (!r) return offline('Live races are not available in this view (signed out or opened by a public link).'); lobby(main); });
};
function lobby(main) {
  main.innerHTML = `<div class="two"><div class="card"><h3>Quick race</h3><p class="mute">Join the public track and race whoever is online.</p><button class="btn big" id="rqGo">Join public race</button></div>
    <div class="card"><h3>Private race</h3><p class="mute">Make a code and share it with friends, or enter theirs.</p><div class="row"><input type="text" id="rcCode" placeholder="code, e.g. blue-fox-42" maxlength="30"><button class="btn" id="rcJoin">Join</button><button class="btn ghost" id="rcNew">New code</button></div></div></div>`;
  $('#rqGo').onclick = () => enter(main, 'race-public');
  $('#rcNew').onclick = () => { $('#rcCode').value = `${T.rnd(['blue', 'red', 'swift', 'quiet', 'lucky', 'brave'])}-${T.rnd(['fox', 'owl', 'cat', 'yak', 'emu', 'koi'])}-${Math.floor(Math.random() * 90 + 10)}`; };
  $('#rcJoin').onclick = () => { const c = $('#rcCode').value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30); if (!c) return toast('Enter or make a code'); enter(main, 'race-' + c); };
}
async function enter(main, name) {
  let room; try { room = await C.room.join(name); } catch (e) { toast('Could not join that race'); return; }
  const me = {id: C.uid || null, st: 'lobby', seed: 0, t0: 0, pos: 0, len: 1, wpm: 0, fin: 0, car: (T.carColor && T.carColor()) || '#ff5577'};
  let ty = null, iv = null, cd = null, lastSeed = 0, names = {}, unsub = null;
  const setP = patch => { Object.assign(me, patch); room.presence(me).catch(() => {}); };
  race = {leave: () => { clearInterval(iv); clearInterval(cd); if (unsub) unsub(); if (ty) ty.destroy(); room.leave().catch(() => {}); race = null; }};
  main.innerHTML = `<div class="row" style="margin-bottom:10px"><b>Room: ${esc(name.replace(/^race-/, ''))}</b><span class="small mute" id="rcCount"></span><button class="btn ghost sm" id="rcLeave">Leave</button><button class="btn sm" id="rcStart">Start race</button><button class="btn sm ghost" id="rcCopy">Copy invite</button></div>
    <div class="racetrack" id="rcTrack"></div><p class="center big-char" id="rcCount2"></p><div id="rcHost"></div>`;
  $('#rcLeave').onclick = () => { race.leave(); lobby(main); };
  $('#rcCopy').onclick = () => navigator.clipboard?.writeText(`Race me on typest! Open the typest page, go to Games → Online race and enter code: ${name.replace(/^race-/, '')}`).then(() => toast('Invite copied'), () => toast('Code: ' + name.replace(/^race-/, '')));
  const peers = () => room.peers().filter(p => p.kind === 'viewer');
  const resolveNames = async () => { const ids = peers().map(p => p.by || p.presence.id).filter(Boolean).filter(id => !(id in names)); if (ids.length) Object.assign(names, await (async () => { const o = {}; try { const ps = await C.user.profiles(ids); ids.forEach(id => o[id] = (ps[id] && ps[id].name) || ''); } catch (e) {} return o; })()); };
  const draw = () => {
    const ps = peers(), now = Date.now(); $('#rcCount').textContent = `${ps.length} racer${ps.length === 1 ? '' : 's'} here`;
    const racing = ps.filter(p => p.presence.seed && p.presence.seed === me.seed);
    const order = racing.filter(p => p.presence.fin).sort((a, b) => a.presence.fin - b.presence.fin).map(p => p.peer);
    $('#rcTrack').innerHTML = (me.seed ? racing : ps).map(p => { const pr = p.presence, id = p.by || pr.id, nm = names[id] || (p.sameTab ? 'You' : 'Racer ' + p.peer.slice(-3)), pct = Math.min(100, (pr.pos || 0) / (pr.len || 1) * 100), place = order.indexOf(p.peer);
      return `<div class="lane"><span class="who">${esc(nm)}${p.sameTab ? ' (you)' : ''}${p.guest ? ' · guest' : ''}</span><div class="road"><i class="car" style="left:calc(${pct}% - ${pct * .5}px);background:${/^#[0-9a-f]{6}$/i.test(pr.car) ? pr.car : '#5c6dff'}"></i></div><span class="sp">${place >= 0 ? ['1st', '2nd', '3rd'][place] || place + 1 + 'th' : Math.round(pr.wpm || 0) + ' wpm'}</span></div>`; }).join('');
  };
  const begin = (seed, t0) => {
    lastSeed = seed; if (ty) { ty.destroy(); ty = null; } clearInterval(iv); clearInterval(cd); const text = withSeed(seed, () => genWords(30, {punct: Math.floor(seed / 7) % 2 === 0}));
    setP({st: 'racing', seed, t0, pos: 0, len: text.length, wpm: 0, fin: 0}); $('#rcHost').innerHTML = '';
    cd = setInterval(() => { const left = Math.ceil((t0 - Date.now()) / 1000); $('#rcCount2').textContent = left > 0 ? `Starts in ${left}…` : ''; if (left <= 0) { clearInterval(cd); go(text); } }, 100);
  };
  const go = text => {
    const t0 = Date.now(); snd('ok');
    ty = new Typer($('#rcHost'), {text, key: 'online', stopOnError: 'letter', kb: S.kb, onDone: (res, me2) => { clearInterval(iv); const fin = Date.now() - t0; setP({st: 'done', pos: text.length, wpm: Math.round(res.wpm), fin});
      const rivals = peers().filter(p => !p.sameTab && p.presence.seed === me.seed), n = rivals.length + 1;
      if (n > 1) { const place = rivals.filter(p => p.presence.fin && p.presence.fin < fin).length; const delta = Math.round(32 * ((n - 1 - place) / (n - 1) - .5) * 2); P.rating = Math.max(100, (P.rating || 1000) + delta); P.races = (P.races || 0) + 1; T.saveP(); toast(`Race rating ${delta >= 0 ? '+' : ''}${delta} → ${Math.round(P.rating)}`); }
      T.recordTest(res, 'online'); draw();
      me2.res.innerHTML = `<div class="results"><h3>Finished: ${Math.round(res.wpm)} wpm · ${Math.floor(res.acc)}%</h3><p class="mute">Wait for the others, or start the next race.</p></div>`; }});
    T.active = ty; iv = setInterval(() => { if (ty && !ty.done) setP({pos: ty.pos, wpm: Math.round(ty.cc / 5 / Math.max(.5, (Date.now() - t0) / 60000))}); }, 400);
  };
  $('#rcStart').onclick = () => begin(Math.floor(Math.random() * 1e9) + 1, Date.now() + 6000);
  unsub = room.onPeers(async () => {
    await resolveNames();
    const now = Date.now(), starter = peers().find(p => !p.sameTab && p.presence.st === 'racing' && p.presence.seed && p.presence.seed !== lastSeed && p.presence.t0 > now - 1500 && p.presence.t0 < now + 15000);
    if (starter && me.st !== 'racing') begin(starter.presence.seed, starter.presence.t0);
    else if (starter && me.st === 'racing' && !ty && starter.presence.seed > me.seed) begin(starter.presence.seed, starter.presence.t0);
    draw();
  });
  setP({});
}
}
