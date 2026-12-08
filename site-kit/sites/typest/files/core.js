/* typest — core: storage, sound, keyboard, typing engine, views */
{
const D = T.data;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let rng = Math.random;
const rnd = a => a[Math.floor(rng() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function withSeed(seed, fn) { const old = rng; rng = mulberry(seed); try { return fn(); } finally { rng = old; } }
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fmtTime = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}h ${m}m` : m ? `${m}m ${s % 60}s` : `${s}s`; };

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('typest:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('typest:' + k, JSON.stringify(v)); } catch (e) {} }
};
const DEF = {layout:'qwerty', lang:'english', sound:'click', gsound:true, vol:.5, caret:'line', smooth:true, tsize:26, kb:true, fingers:true,
  stopOnError:'off', confidence:false, blind:false, liveWpm:true, liveAcc:true, pace:'off', paceWpm:60, difficulty:'normal',
  os:'win', name:'', goal:15, theme:'auto', quickRestart:true, autoIndent:true, gameSpeed:'normal',
  kbShape:'ansi', hands:true, font:'JetBrains Mono', skin:'cobalt', lazy:false, minAcc:0, minWpm:0, customLayout:null, goalWpm:60, sr:false, motion:'auto', customTheme:null};
const S = Object.assign({}, DEF, store.get('settings', {}));
const saveS = () => store.set('settings', S);
if (S.customLayout && S.customLayout.rows) D.layouts.custom = S.customLayout;
const PDEF = () => ({xp:0, tests:[], keys:{}, lessons:{}, games:{}, ach:{}, days:{}, pb:{}, trainer:{}, totalChars:0, totalTime:0, layoutsUsed:{}, challenges:{}, played:{}, programs:{}, flags:{}, spent:0, owned:{}, equip:{}, story:{}, myLessons:[], ghosts:{}, rating:1000, chal:{}});
const PROF = store.get('profiles', {cur:'default', list:[{id:'default', name:'Player 1'}]});
const P = Object.assign(PDEF(), store.get('profile:' + PROF.cur, PROF.cur === 'default' ? store.get('profile', {}) : {}));
const saveP = () => { P.u = Date.now(); store.set('profile:' + PROF.cur, P); if (T.onSave) T.onSave(); };
function switchProfile(id) { saveP(); PROF.cur = id; store.set('profiles', PROF); Object.keys(P).forEach(k => delete P[k]); Object.assign(P, PDEF(), store.get('profile:' + id, {})); renderMe(); }

/* ---------- toast / modal ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function modal(html) { $('#mbox').innerHTML = html; $('#modal').hidden = false; return $('#mbox'); }
function closeModal() { $('#modal').hidden = true; $('#mbox').innerHTML = ''; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });

/* ---------- sound ---------- */
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume().catch(() => {}); return AC; }
function tone(f, d = .08, type = 'sine', v = .2, slide = 0) {
  const a = ac(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(v * S.vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02);
}
function noise(d = .03, v = .2, freq = 3000) {
  const a = ac(); if (!a) return; const t = a.currentTime, n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = v * S.vol;
  s.connect(f).connect(g).connect(a.destination); s.start(t);
}
function snd(kind, x) {
  if (kind === 'key') {
    if (S.sound === 'off') return;
    if (S.sound === 'click') noise(.025, .5, 2400 + Math.random() * 800);
    else if (S.sound === 'typewriter') { noise(.04, .6, 1500); tone(180, .03, 'square', .05); }
    else if (S.sound === 'pop') tone(520 + Math.random() * 80, .06, 'sine', .18, 200);
    else if (S.sound === 'soft') noise(.02, .25, 900);
    else if (S.sound === 'thock') noise(.05, .8, 320);
    else if (S.sound === 'clicky') { noise(.02, .6, 5200); tone(2400, .015, 'square', .04); }
    else if (S.sound === 'beep') tone(880, .04, 'square', .05);
    else if (S.sound === 'piano') tone([262, 294, 330, 392, 440, 523][Math.floor(Math.random() * 6)], .15, 'triangle', .12);
    return;
  }
  if (S.sound === 'off' && !['boom', 'ok', 'note', 'lvl', 'hit', 'zap'].includes(kind)) return;
  if (['boom', 'ok', 'note', 'lvl', 'hit', 'zap'].includes(kind) && !S.gsound && T.activeGame) return;
  if (kind === 'err') tone(140, .09, 'sawtooth', .08);
  else if (kind === 'ok') { tone(660, .08, 'triangle', .15); setTimeout(() => tone(990, .1, 'triangle', .12), 60); }
  else if (kind === 'lvl') [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .12, 'triangle', .14), i * 80));
  else if (kind === 'boom') { noise(.35, .7, 300); tone(90, .3, 'sine', .3, -60); }
  else if (kind === 'hit') noise(.06, .5, 1200);
  else if (kind === 'zap') tone(1200, .07, 'square', .05, -900);
  else if (kind === 'note') tone(x || 440, .18, 'triangle', .16);
}

/* ---------- XP / days / achievements ---------- */
const lvlOf = xp => Math.floor(Math.sqrt(xp / 60)) + 1;
const xpFor = l => 60 * (l - 1) ** 2;
function addXP(n) {
  n = Math.max(0, Math.round(n)); if (!n) return; const before = lvlOf(P.xp); P.xp += n; saveP(); renderMe();
  const after = lvlOf(P.xp); if (after > before) { toast(`Level up! You reached level ${after}`); snd('lvl'); }
}
function addTime(sec) { const k = today(); P.days[k] = (P.days[k] || 0) + sec; }
function streak() {
  let n = 0, d = new Date(); if (!(P.days[today(d)] >= 60)) d.setDate(d.getDate() - 1);
  while (P.days[today(d)] >= 60) { n++; d.setDate(d.getDate() - 1); } return n;
}
function renderMe() {
  const l = lvlOf(P.xp), pct = (P.xp - xpFor(l)) / (xpFor(l + 1) - xpFor(l)) * 100;
  $('#me').innerHTML = `<span class="lv">Lv ${l}</span><span class="xpbar"><i style="width:${pct.toFixed(0)}%"></i></span><span title="Day streak">${streak()}d streak</span>${T.meExtra ? T.meExtra() : ''}`;
}
const ACH = [
 ['first','First steps','Finish your first test or lesson',()=>P.tests.length>0||Object.keys(P.lessons).length>0],
 ['w20','Off the ground','Reach 20 WPM',()=>best()>=20],['w40','Cruising','Reach 40 WPM',()=>best()>=40],['w60','Fast hands','Reach 60 WPM',()=>best()>=60],
 ['w80','Blur','Reach 80 WPM',()=>best()>=80],['w100','Triple digits','Reach 100 WPM',()=>best()>=100],['w120','Lightning','Reach 120 WPM',()=>best()>=120],
 ['acc','Flawless','100% accuracy on a test of 25+ words',()=>P.tests.some(t=>t.acc>=100&&t.chars>=120)],
 ['cons','Metronome','80%+ consistency on a test',()=>P.tests.some(t=>t.cons>=80)],
 ['mara','Marathon','Finish a test of 5 minutes or longer',()=>P.tests.some(t=>t.time>=295)],
 ['t10','Regular','Finish 10 tests',()=>P.tests.length>=10],['t100','Devoted','Finish 100 tests',()=>P.tests.length>=100],
 ['l1','Student','Pass a course lesson',()=>starsTotal()>0],['s50','Star collector','Earn 50 lesson stars',()=>starsTotal()>=50],
 ['s3x10','Perfectionist','Get 3 stars on 10 lessons',()=>threeStars()>=10],
 ['st3','Habit','Practise 3 days in a row',()=>streak()>=3],['st7','Week strong','7-day streak',()=>streak()>=7],['st30','Unstoppable','30-day streak',()=>streak()>=30],
 ['g1','Player one','Play any game',()=>Object.keys(P.played).length>0],['gall','Arcade regular','Play every game',()=>T.GAMES&&T.GAMES.every(g=>P.played[g.id])],
 ['gl10','Level 10','Reach level 10 in any game',()=>Object.values(P.games).some(g=>g.lvl>=10)],['gl25','Level 25','Reach level 25 in any game',()=>Object.values(P.games).some(g=>g.lvl>=25)],
 ['sc10k','High roller','Score 10,000 in a single game',()=>Object.values(P.games).some(g=>g.hs>=10000)],
 ['tr','Alphabet','Unlock every letter in the trainer',()=>Object.entries(P.trainer).some(([l,n])=>n>=trainerOrder(l).length)],
 ['code','Coder','Finish a code test',()=>P.tests.some(t=>t.mode.startsWith('code'))],
 ['np','Accountant','Finish a numpad session',()=>P.tests.some(t=>t.mode==='numpad')],
 ['quote','Well read','Type 10 quotes',()=>P.tests.filter(t=>t.mode==='quote').length>=10],
 ['daily','Daily driver','Complete a daily challenge',()=>Object.keys(P.challenges).length>0],
 ['lay','Explorer','Practise on two different layouts',()=>Object.keys(P.layoutsUsed).length>=2],
 ['owl','Night owl','Practise between midnight and 4 a.m.',()=>P.tests.some(t=>new Date(t.d).getHours()<4)],
 ['lv10','Seasoned','Reach player level 10',()=>lvlOf(P.xp)>=10],
 ['hour','Hour of power','Type for a total of one hour',()=>P.totalTime>=3600],
 ['prog','On a program','Complete a training-program day',()=>Object.values(P.programs||{}).some(p=>p.days&&p.days.length)],
 ['fun','Funny bones','Finish a test with a funbox modifier',()=>!!P.flags.fun],['vs','Rivals','Play a two-player versus match',()=>!!P.flags.vs],
 ['rep','Film study','Watch a replay of your typing',()=>!!P.flags.replay],['dict','Good listener','Finish a dictation test',()=>!!P.flags.dict],
 ['de','Data entry clerk','Finish a numpad data-entry test',()=>P.tests.some(t=>t.mode.startsWith('dataentry'))],['cust','My own keys','Create a custom layout',()=>!!S.customLayout],
 ['orient','Oriented','Finish the Orientation unit',()=>Object.values(P.lessons).some(m=>Object.keys(m).filter(k=>k.startsWith('Orientation#')).length>=5)],
 ['g5all','Completionist','Reach level 5 in every game',()=>T.GAMES&&T.GAMES.every(g=>Object.entries(P.games).some(([k,v])=>k.startsWith(g.id+':')&&v.lvl>=5))],
 ['w140','Superhuman','Reach 140 WPM',()=>best()>=140]
];
const best = () => P.tests.reduce((m, t) => Math.max(m, t.wpm), 0);
function starsTotal() { let n = 0; for (const l in P.lessons) for (const k in P.lessons[l]) n += P.lessons[l][k]; return n; }
function threeStars() { let n = 0; for (const l in P.lessons) for (const k in P.lessons[l]) n += P.lessons[l][k] >= 3; return n; }
function checkAch() {
  let changed = false;
  for (const [id, n] of ACH) { if (!P.ach[id]) { try { if (ACH.find(a => a[0] === id)[3]()) { P.ach[id] = Date.now(); changed = true; toast(`Achievement unlocked: ${n}`); addXP(25); } } catch (e) {} } }
  if (changed) saveP();
}

/* ---------- keyboard ---------- */
const CODES = [
 ['Backquote','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal'],
 ['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','BracketLeft','BracketRight','Backslash'],
 ['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','Quote'],
 ['KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM','Comma','Period','Slash']];
const LMAPS = {};
function lmap(id) {
  if (LMAPS[id]) return LMAPS[id];
  const L = D.layouts[id] || D.layouts.qwerty, m = {};
  L.rows.forEach(([n, s], r) => { [...n].forEach((ch, c) => { if (!(ch in m)) m[ch] = {r, c, sh:0, f:D.fingerMap[r][c]}; }); [...s].forEach((ch, c) => { if (!(ch in m)) m[ch] = {r, c, sh:1, f:D.fingerMap[r][c]}; }); });
  m[' '] = {sp:'space', f:8}; m['\n'] = {sp:'enter', f:7}; m['\t'] = {sp:'tab', f:0};
  return LMAPS[id] = m;
}
const isLetter = c => c.toLowerCase() !== c.toUpperCase();
function kbHTML(id = S.layout, extra = '') {
  const L = D.layouts[id] || D.layouts.qwerty, shape = S.kbShape || 'ansi', gap = '<div class="gap"></div>';
  const key = (r, c) => { const n = L.rows[r][0][c], s = L.rows[r][1][c] || '';
    const lab = isLetter(n) && s === n.toUpperCase() ? esc(s) : `<small>${esc(s)}</small>${esc(n)}`;
    return `${shape === 'split' && D.fingerMap[r][c] === 4 && (c === 0 || D.fingerMap[r][c - 1] === 3) ? gap : ''}<div class="k${r === 2 && (c === 3 || c === 6) ? ' home' : ''}" data-r="${r}" data-c="${c}" data-f="${D.fingerMap[r][c]}" data-code="${CODES[r][c]}" ${r === 1 && c === 12 ? 'style="flex-grow:1.5"' : ''}>${lab}</div>`; };
  const sp = (lab, code, g, f = '') => `<div class="k" data-sp="${code}" data-code="${code}" style="flex-grow:${g}" ${f !== '' ? `data-f="${f}"` : ''}><small>${lab}</small></div>`;
  const row = (r, pre, post) => `<div class="r">${pre}${L.rows[r][0].split('').map((_, c) => key(r, c)).join('')}${post}</div>`;
  const iso = shape === 'iso' ? `<div class="k" data-code="IntlBackslash" data-f="0">${['qwertz', 'azerty', 'swedish', 'spanish', 'italian'].includes(id) ? '&lt;' : '\\'}</div>` : '';
  const space = shape === 'split' ? sp('', 'Space', 3, 8) + gap + sp('', 'Space', 3, 8) : sp('', 'Space', 6.25, 8);
  return `<div class="kb ${extra} shape-${shape}">${row(0, '', sp('⌫', 'Backspace', 2, 7))}${row(1, sp('Tab', 'Tab', 1.5, 0), '')}${row(2, sp('Caps', 'CapsLock', 1.75, 0), sp('Enter', 'Enter', 2.25, 7))}${row(3, sp('Shift', 'ShiftLeft', iso ? 1.25 : 2.25, 0) + iso, sp('Shift', 'ShiftRight', 2.75, 7))}
  <div class="r">${sp('Ctrl', 'ControlLeft', 1.5)}${sp(S.os === 'mac' ? 'Opt' : 'Win', 'MetaLeft', 1.25)}${sp(S.os === 'mac' ? 'Cmd' : 'Alt', 'AltLeft', 1.25)}${space}${sp(S.os === 'mac' ? 'Cmd' : 'Alt', 'AltRight', 1.25)}${sp(S.os === 'mac' ? 'Opt' : 'Win', 'MetaRight', 1.25)}${sp('Menu', 'ContextMenu', 1.25)}${sp('Ctrl', 'ControlRight', 1.5)}</div></div>`;
}
function handsHTML() {
  const f = (x, h, id) => `<rect data-hf="${id}" x="${x}" y="${66 - h}" width="19" height="${h + 14}" rx="9.5"/>`;
  const L = [-44, -22, 0, 22], hl = [34, 47, 54, 47], hr = [47, 54, 47, 34];
  return `<svg class="hands" viewBox="0 0 420 130" aria-hidden="true"><g>${L.map((o, i) => f(110 + o + 1, hl[i], i)).join('')}<rect data-hf="8" x="150" y="78" width="19" height="44" rx="9.5" transform="rotate(-52 159 100)"/><rect class="palm" x="62" y="62" width="96" height="62" rx="28"/></g>
   <g>${L.map((o, i) => f(310 + o + 1, hr[i], i + 4)).join('')}<rect data-hf="8" x="251" y="78" width="19" height="44" rx="9.5" transform="rotate(52 260 100)"/><rect class="palm" x="262" y="62" width="96" height="62" rx="28"/></g></svg>`;
}
function numpadHTML() { return `<div class="numpad">${D.numpad.flat().map(k => `<div class="k" data-np="${esc(k)}">${esc(k)}</div>`).join('')}</div>`; }
function keyEl(root, ch, id = S.layout) {
  const m = lmap(id)[ch] || (isLetter(ch) && lmap(id)[ch.toLowerCase()] ? {...lmap(id)[ch.toLowerCase()], sh:1} : null);
  if (!m) return [null, null];
  const el = m.sp ? root.querySelector(`[data-sp="${m.sp === 'space' ? 'Space' : m.sp === 'enter' ? 'Enter' : 'Tab'}"]`) : root.querySelector(`[data-r="${m.r}"][data-c="${m.c}"]`);
  return [el, m];
}
function kbNext(root, hintEl, ch, id = S.layout) {
  if (!root) return; $$('.next', root).forEach(e => e.classList.remove('next')); $$('.hands .on', root).forEach(e => e.classList.remove('on'));
  if (ch === undefined) { if (hintEl) hintEl.textContent = ''; return; }
  if (root.querySelector('.numpad')) { const e = root.querySelector(`[data-np="${CSS.escape(ch === '\n' ? '↵' : ch)}"]`); if (e) e.classList.add('next'); if (hintEl) hintEl.textContent = ch === ' ' ? 'Thumb · Space' : 'Numpad: index on 4, middle on 5, ring on 6, thumb on 0'; return; }
  const [el, m] = keyEl(root, ch, id);
  if (!el) { if (hintEl) hintEl.textContent = `“${ch}” is not printed on ${D.layouts[id].name}. See Reference → Special characters.`; return; }
  el.classList.add('next');
  $$('.hands [data-hf]', root).forEach(e => { const h = +e.dataset.hf; if (h === m.f || (m.sh && h === (m.f <= 3 ? 7 : 0))) e.classList.add('on'); });
  if (m.sh) { const shift = root.querySelector(`[data-sp="${m.f <= 3 ? 'ShiftRight' : 'ShiftLeft'}"]`); if (shift) shift.classList.add('next'); }
  if (hintEl) hintEl.textContent = `${D.fingerNames[m.f]} · ${ch === ' ' ? 'Space' : ch === '\n' ? 'Enter' : ch}${m.sh ? ' + Shift with the other hand' : ''}`;
}
function kbPress(root, code, bad) {
  if (!root) return; const el = root.querySelector(`[data-code="${code}"]`); if (!el) return;
  el.classList.add('down'); if (bad) el.classList.add('bad'); setTimeout(() => el.classList.remove('down', 'bad'), 140);
}

/* ---------- text generation ---------- */
const langWords = l => D.words[l] || D.words.english;
const pickWord = list => list[Math.floor(Math.pow(rng(), 1.6) * list.length)];
function genWords(n, o = {}) {
  const list = o.list || langWords(o.lang || S.lang), out = []; let cap = true;
  for (let i = 0; i < n; i++) {
    let w = pickWord(list);
    if (o.nums && rng() < .12) w = String(Math.floor(rng() * (rng() < .5 ? 100 : 10000)));
    if (o.punct) {
      if (cap) w = w[0].toUpperCase() + w.slice(1); cap = false; const r = rng();
      if (i === n - 1) w += '.';
      else if (r < .08) { w += '.'; cap = true; } else if (r < .15) w += ','; else if (r < .17) { w += '?'; cap = true; }
      else if (r < .18) { w += '!'; cap = true; } else if (r < .2) w += ';'; else if (r < .21) w += ':'; else if (r < .23) w = `"${w}"`;
      else if (r < .25) w = `(${w})`; else if (r < .27) w += "'s"; else if (r < .28) w += ' -';
    }
    out.push(w);
  }
  return out.join(' ');
}
function pseudo(chars, len) { let s = ''; for (let i = 0; i < len; i++) s += rnd(chars); return s; }
function wordsFrom(set, n, focus) {
  const ok = langWords('english').concat(D.layoutLang && D.layoutLang[S.layout] ? langWords(D.layoutLang[S.layout]) : []).filter(w => [...w].every(c => set.includes(c)));
  const uniq = [...new Set(ok)], out = [];
  for (let i = 0; i < n; i++) {
    let w;
    if (uniq.length >= 6 && rng() < .75) {
      const pool = focus ? uniq.filter(x => focus.some(f => x.includes(f))) : uniq;
      w = rnd(pool.length >= 3 ? pool : uniq);
    } else { w = pseudo(set, 2 + Math.floor(rng() * 4)); if (focus && rng() < .7) { const p = Math.floor(rng() * w.length); w = w.slice(0, p) + rnd(focus) + w.slice(p + 1); } }
    out.push(w);
  }
  return out.join(' ');
}
const pickQuote = len => { const q = D.quotes.filter(x => len === 'short' ? x.t.length < 80 : len === 'medium' ? x.t.length >= 80 && x.t.length < 160 : len === 'long' ? x.t.length >= 160 : true); return rnd(q.length ? q : D.quotes); };

/* ---------- per-key tracking ---------- */
function trackKey(ch, ok, dt) {
  const k = P.keys[ch] || (P.keys[ch] = {h:0, m:0, t:0, n:0, e:0, a:1});
  if (ok) { k.h++; if (dt > 0 && dt < 2500) { k.t += dt; k.n++; k.e = k.e ? k.e * .85 + dt * .15 : dt; } } else k.m++;
  k.a = k.a * .9 + (ok ? .1 : 0);
}
const keyWpm = k => k && k.e ? 12000 / k.e : 0;

/* ---------- colours for canvas ---------- */
const probe = document.createElement('i'); probe.style.display = 'none'; document.body.appendChild(probe);
function cssColor(v) { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; }

/* ---------- Typer engine ---------- */
class Typer {
  constructor(host, o) {
    this.host = host; this.o = Object.assign({limit:{type:'text'}, kb:S.kb, kbMode:'full', code:false}, o);
    this.build(); this.reset(this.o.text);
  }
  build() {
    const o = this.o, time = o.limit.type === 'time';
    this.host.innerHTML = `<div class="typer ${S.blind || o.blind ? 'blind' : ''}">
     <div class="tstats"><div ${S.liveWpm ? '' : 'hidden'}><b data-s="wpm">0</b><span>wpm</span></div><div ${S.liveAcc ? '' : 'hidden'}><b data-s="acc">100</b><span>% acc</span></div>
      <div><b data-s="time">${time ? o.limit.v : 0}</b><span>${time ? 's left' : 's'}</span></div><div class="mute small" data-s="extra">${esc(o.extra || '')}</div></div>
     <div class="progress"><i></i></div>
     <div class="tbox ${o.code ? 'code' : ''} ${o.tape ? 'tape' : ''} ${o.fun ? 'fun-' + o.fun : ''}" tabindex="-1"><div class="ttext"></div><div class="caret ${S.caret}"></div><div class="caret pace" hidden></div><div class="tfocus" hidden>Tap to type</div></div>
     <div class="kbhost">${o.kb ? (o.kbMode === 'numpad' ? numpadHTML() : kbHTML(o.layout || S.layout, S.fingers ? 'fingers' : '') + (S.hands ? handsHTML() : '')) : ''}</div><div class="fingerhint"></div>
     <input class="ghostin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Typing input">
    </div><div class="reshost"></div>`;
    const q = s => $(s, this.host);
    Object.assign(this, {box:q('.tbox'), tx:q('.ttext'), caret:q('.caret'), pace:q('.caret.pace'), kbh:q('.kbhost'), hint:q('.fingerhint'), bar:q('.progress i'), res:q('.reshost'), gin:q('.ghostin'),
      sW:q('[data-s=wpm]'), sA:q('[data-s=acc]'), sT:q('[data-s=time]')});
    this.box.style.setProperty('--tsize', S.tsize + 'px');
    if (o.fun === 'dictation') { const b = document.createElement('button'); b.className = 'btn sm ghost'; b.textContent = 'Repeat word'; b.onclick = () => this.speakCur(true); q('[data-s=extra]').after(b); }
    this.box.addEventListener('click', () => { this.gin.focus({preventScroll:true}); });
    this.gin.addEventListener('input', () => { const v = this.gin.value; this.gin.value = ''; for (const c of v) this.input(c); });
    if (matchMedia('(pointer:coarse)').matches) q('.tfocus').hidden = false, q('.tfocus').addEventListener('click', e => { e.currentTarget.hidden = true; this.gin.focus(); });
  }
  alive() { return document.body.contains(this.host) && this.host.closest('.view.on'); }
  reset(text) {
    clearInterval(this.iv); this.text = text || ''; this.pos = 0; this.marks = []; this.started = false; this.done = false;
    this.keys = 0; this.errors = 0; this.cc = 0; this.secKeys = 0; this.secErr = 0; this.samples = []; this.errMap = {}; this.lastSec = 0; this.lastT = 0; this.first = true;
    this.log = []; this.wlog = []; this.wIdx = 0; this.wT = 0; this.wErr = 0; this.ox = 0; this.oy = 0; this.lastWord = -1; this.hidden = [];
    clearTimeout(this.memT); this.box.classList.remove('memhide'); if (this.o.fun === 'memory') this.memT = setTimeout(() => this.box.classList.add('memhide'), 3500); if (this.o.fun === 'dictation') this.box.classList.add('memhide');
    this.res.innerHTML = ''; this.tx.style.transform = ''; this.tx.innerHTML = this.spanify(this.text, 0); this.spans = this.tx.children;
    this.sW.textContent = '0'; this.sA.textContent = '100'; this.sT.textContent = this.o.limit.type === 'time' ? this.o.limit.v : 0; this.bar.style.width = '0';
    this.caret.classList.remove('typing'); this.pace.hidden = true;
    requestAnimationFrame(() => this.after(true));
  }
  spanify(t, from) { let h = ''; for (let i = 0; i < t.length; i++) { const c = t[i]; h += c === '\n' ? '<span class="nl">\n</span>' : `<span>${c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c}</span>`; } return h; }
  restart() { this.reset(this.o.regen ? this.o.regen() : this.text); }
  start() {
    this.started = true; this.t0 = performance.now(); this.lastT = this.t0; this.caret.classList.add('typing');
    this.ghost = (this.o.paceMode || S.pace) === 'ghost' && T.ghostFor ? T.ghostFor(this.text) : null; this.trace = [];
    const pw = this.ghost ? 0 : this.paceWpm(); if (pw || this.ghost) this.pace.hidden = false; this.pw = pw;
    this.iv = setInterval(() => this.tick(), 100);
  }
  paceWpm() { const m = this.o.paceMode || S.pace; if (m === 'off') return 0; if (m === 'custom') return S.paceWpm; if (m === 'pb') return P.pb[this.o.key] || 0; if (m === 'avg') { const l = P.tests.slice(-10); return l.length ? l.reduce((a, t) => a + t.wpm, 0) / l.length : 0; } return 0; }
  elapsed() { return this.started ? (performance.now() - this.t0) / 1000 : 0; }
  tick() {
    const t = this.elapsed();
    while (t - this.lastSec >= 1) { this.lastSec++; this.samples.push({wpm: this.cc / 5 / (this.lastSec / 60), raw: this.secKeys * 12, err: this.secErr}); this.secKeys = 0; this.secErr = 0; }
    this.sW.textContent = Math.round(this.cc / 5 / Math.max(t, 1) * 60);
    this.sA.textContent = this.keys ? Math.floor((this.keys - this.errors) / this.keys * 100) : 100;
    if (this.o.limit.type === 'time') { const left = Math.max(0, this.o.limit.v - t); this.sT.textContent = Math.ceil(left); this.bar.style.width = (t / this.o.limit.v * 100) + '%'; if (left <= 0) this.finish(); }
    else this.sT.textContent = Math.floor(t);
    if (this.pw) this.placeCaret(this.pace, Math.min(this.text.length - 1, Math.floor(this.pw * 5 / 60 * t)));
    const ms = t * 1000; if (!this.trace.length || ms - this.trace[this.trace.length - 1][0] >= 250) this.trace.push([Math.round(ms), this.pos]);
    if (this.ghost) { let gp = 0; for (const [gt, p] of this.ghost) { if (gt > ms) break; gp = p; } this.placeCaret(this.pace, Math.min(this.text.length - 1, gp)); }
  }
  keydown(e) {
    if (e.key === 'Tab' || e.key === 'Escape') { if (S.quickRestart || e.key === 'Escape') { e.preventDefault(); this.restart(); } return; }
    if (this.done) { if (e.key === 'Enter' && this.o.onEnter) { e.preventDefault(); this.o.onEnter(); } return; }
    if (e.key === 'Backspace') { e.preventDefault(); this.back(e.ctrlKey || e.altKey); return; }
    if (e.key === 'Enter') { e.preventDefault(); this.input('\n', e.code); return; }
    if (e.metaKey || (e.ctrlKey && !e.altKey)) return;
    if (e.key.length !== 1) return;
    e.preventDefault(); this.input(e.key, e.code);
  }
  input(c, code) {
    if (this.done) return; const i = this.pos, exp = this.text[i]; if (exp === undefined) return;
    if (!this.started) this.start();
    const now = performance.now(), prevT = this.lastT, dt = this.first ? 0 : now - this.lastT; this.lastT = now; this.first = false;
    this.keys++; this.secKeys++;
    const ok = c === exp || (exp === '\t' && c === ' ') || (S.lazy && exp.normalize('NFD').replace(/[\u0300-\u036f]/g, '') === c && exp !== c && exp.length === 1);
    this.log.push([Math.round(now - this.t0), c, ok ? 1 : 0]);
    if (i === 0 || this.text[i - 1] === ' ' || this.text[i - 1] === '\n') { this.wIdx = i; this.wT = i === 0 ? now : prevT; this.wErr = 0; }
    if (!ok) this.wErr++;
    if (ok && (exp === ' ' || exp === '\n' || i === this.text.length - 1)) { const w = this.text.slice(this.wIdx, exp === ' ' || exp === '\n' ? i : i + 1); if (w.length > 1 && w.trim()) this.wlog.push({w, ms: now - this.wT, err: this.wErr}); }
    trackKey(exp, ok, dt);
    if (code) kbPress(this.kbh, code, !ok);
    if (ok) {
      this.marks[i] = 1; this.cc++; this.pos++; snd('key');
      if (this.o.code && exp === '\n' && S.autoIndent) while (this.text[this.pos] === ' ' || this.text[this.pos] === '\t') { this.marks[this.pos] = 1; this.cc++; this.pos++; }
    } else {
      this.errors++; this.secErr++; this.errMap[exp] = (this.errMap[exp] || 0) + 1; snd('err');
      if (this.o.master || S.difficulty === 'master') { this.marks[i] = 2; this.pos++; this.paint(i, this.pos); return this.finish(true, 'One mistake ends the run in Master mode.'); }
      if ((this.o.stopOnError || S.stopOnError) === 'letter') { this.box.animate([{transform:'translateX(-4px)'}, {transform:'translateX(4px)'}, {transform:'none'}], 120); return; }
      this.marks[i] = 2; this.pos++;
    }
    if (S.difficulty === 'expert' && (exp === ' ' || this.pos >= this.text.length)) {
      let j = i - 1; while (j >= 0 && this.text[j] !== ' ') { if (this.marks[j] === 2) { this.paint(i, this.pos); return this.finish(true, 'Expert mode fails a word submitted with an error.'); } j--; }
    }
    this.paint(i, this.pos); this.after();
  }
  back(word) {
    if (this.done || this.pos === 0 || (this.o.confidence ?? S.confidence)) return;
    const end = this.pos;
    if (word) { let p = this.pos; while (p > 0 && this.text[p - 1] === ' ') p--; while (p > 0 && this.text[p - 1] !== ' ' && this.text[p - 1] !== '\n') p--; this.pos = p; }
    else this.pos--;
    for (let j = this.pos; j < end; j++) { if (this.marks[j] === 1) this.cc--; this.marks[j] = 0; }
    if (this.started) this.log.push([Math.round(performance.now() - this.t0), '\b', end - this.pos]);
    this.paint(this.pos, end); this.after();
  }
  paint(a, b) {
    for (let j = a; j < b && j < this.spans.length; j++) {
      const m = this.marks[j], base = this.text[j] === '\n' ? 'nl' : '';
      this.spans[j].className = base + (m === 1 ? ' c' : m === 2 ? ' x' + (this.text[j] === ' ' ? ' sp' : '') : '');
    }
  }
  placeCaret(el, i) {
    const sp = this.spans[Math.min(i, this.spans.length - 1)]; if (!sp) return;
    const end = i >= this.spans.length, lh = this.lh();
    el.style.left = (sp.offsetLeft + (end ? sp.offsetWidth : 0) - this.ox) + 'px';
    el.style.top = (sp.offsetTop - this.oy + (sp.offsetHeight - lh * .76) / 2) + 'px'; el.style.height = (lh * .76) + 'px';
    if (!S.smooth) el.style.transition = 'none';
  }
  lh() { return parseFloat(getComputedStyle(this.tx).lineHeight) || 40; }
  after(init) {
    const sp = this.spans[Math.min(this.pos, this.spans.length - 1)];
    if (sp && this.o.tape) { this.ox = Math.max(0, sp.offsetLeft - this.box.clientWidth * .35); this.tx.style.transform = `translateX(${-this.ox}px)`; }
    else if (sp) { const lh = this.lh(), keep = this.o.code ? 3 : 1, off = Math.max(0, Math.round((sp.offsetTop - lh * keep) / lh) * lh); this.oy = off; this.tx.style.transform = off ? `translateY(${-off}px)` : ''; }
    if (this.o.fun === 'readahead' || this.o.fun === 'dictation') this.wordFx();
    if (S.sr) { const [a, b] = this.curWord(); if (a !== this.srW) { this.srW = a; const live = document.getElementById('srLive'); if (live) live.textContent = this.text.slice(a, b) || ''; } }
    this.placeCaret(this.caret, this.pos);
    kbNext(this.kbh, this.hint, this.text[this.pos], this.o.layout || S.layout);
    if (init) return;
    if (this.o.gen && this.pos > this.text.length - 80) { const more = ' ' + this.o.gen(); this.tx.insertAdjacentHTML('beforeend', this.spanify(more)); this.text += more; }
    if (this.o.limit.type !== 'time') this.bar.style.width = (this.pos / this.text.length * 100) + '%';
    if (this.pos >= this.text.length && !this.o.gen) this.finish();
  }
  curWord() { let a = Math.min(this.pos, this.text.length - 1); while (a > 0 && this.text[a - 1] !== ' ' && this.text[a - 1] !== '\n') a--; let b = a; while (b < this.text.length && this.text[b] !== ' ' && this.text[b] !== '\n') b++; return [a, b]; }
  wordFx() {
    const [a, b] = this.curWord();
    if (this.o.fun === 'readahead') { this.hidden.forEach(sp => sp.classList.remove('hid')); this.hidden = []; for (let j = a; j < b; j++) { const sp = this.spans[j]; if (sp && !this.marks[j]) { sp.classList.add('hid'); this.hidden.push(sp); } } }
    if (this.o.fun === 'dictation' && a !== this.lastWord) { this.lastWord = a; this.speakCur(); }
  }
  speakCur(force) { const [a, b] = this.curWord(); const w = this.text.slice(a, b); if (w) speak(w); }
  finish(failed, why) {
    if (this.done) return; this.done = true; clearInterval(this.iv); this.caret.classList.remove('typing'); this.pace.hidden = true;
    let t = this.elapsed(); if (this.o.limit.type === 'time') t = Math.min(t, this.o.limit.v); t = Math.max(t, .5);
    if (this.secKeys && t - this.lastSec > .3) this.samples.push({wpm: this.cc / 5 / (t / 60), raw: this.secKeys / (t - this.lastSec) * 12, err: this.secErr});
    const raws = this.samples.map(s => s.raw), mean = raws.reduce((a, b) => a + b, 0) / (raws.length || 1), sd = Math.sqrt(raws.reduce((a, b) => a + (b - mean) ** 2, 0) / (raws.length || 1));
    let inc = 0; for (let j = 0; j < this.pos; j++) if (this.marks[j] === 2) inc++;
    const res = {wpm: this.cc / 5 / (t / 60), raw: this.keys / 5 / (t / 60), acc: this.keys ? (this.keys - this.errors) / this.keys * 100 : 0, cons: mean ? clamp(100 * (1 - sd / mean), 0, 100) : 0,
      time: t, keys: this.keys, errors: this.errors, correct: this.cc, incorrect: inc, missed: this.o.gen ? 0 : this.text.length - this.pos, samples: this.samples, errMap: this.errMap, failed: !!failed, why};
    if (!failed && ((S.minAcc && res.acc < S.minAcc) || (S.minWpm && res.wpm < S.minWpm))) { res.failed = true; res.why = `Below your minimum ${S.minAcc && res.acc < S.minAcc ? 'accuracy (' + S.minAcc + '%)' : 'speed (' + S.minWpm + ' wpm)'} set in Preferences.`; }
    res.log = this.log; res.fullText = this.text; res.trace = (this.trace || []).concat([[Math.round(t * 1000), this.pos]]); res.marks = this.marks.slice(0, this.pos); res.text = this.text.slice(0, Math.max(this.pos, 1)); res.words = this.wlog; res.fun = this.o.fun;
    if (this.o.fun && this.o.fun !== 'none' && !res.failed) { P.flags.fun = 1; if (this.o.fun === 'dictation') P.flags.dict = 1; }
    addTime(t); P.totalChars += this.keys; P.totalTime += t; P.layoutsUsed[S.layout] = 1; saveP();
    kbNext(this.kbh, this.hint);
    if (this.o.onDone) this.o.onDone(res, this);
  }
  destroy() { clearInterval(this.iv); clearTimeout(this.memT); this.done = true; try { speechSynthesis.cancel(); } catch (e) {} }
}

/* ---------- speech & replay ---------- */
const VOICE = {english:'en-US', spanish:'es-ES', french:'fr-FR', german:'de-DE', portuguese:'pt-PT', italian:'it-IT', dutch:'nl-NL', russian:'ru-RU', polish:'pl-PL', swedish:'sv-SE', turkish:'tr-TR', indonesian:'id-ID'};
function speak(w) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(w); u.lang = VOICE[S.lang] || 'en-US'; u.rate = .95; speechSynthesis.speak(u); } catch (e) {} }
function replay(res) {
  P.flags.replay = 1; saveP(); checkAch();
  const m = modal(`<h3>Replay</h3><p class="small mute">Every keystroke, at the speed you typed it.</p><div class="row" style="margin-bottom:10px"><div class="seg" id="rpS"><button data-v="1" class="on">1×</button><button data-v="2">2×</button><button data-v="4">4×</button></div><button class="btn sm" id="rpGo">Play again</button><b id="rpW" style="margin-left:auto"></b></div>
    <div class="rpbox"><span id="rpT"></span></div><div class="row" style="margin-top:12px"><button class="btn ghost" data-close>Close</button></div>`);
  let speed = 1, timers = [];
  const play = () => { timers.forEach(clearTimeout); timers = []; const out = $('#rpT', m), marks = [], text = res.text; let pos = 0;
    const draw = () => { out.innerHTML = [...text].map((c, i) => `<span class="${i < pos ? (marks[i] ? 'c' : 'x') : ''}${i === pos ? ' cur' : ''}">${esc(c === '\n' ? '↵\n' : c)}</span>`).join(''); };
    draw(); res.log.forEach(([t, c, ok]) => timers.push(setTimeout(() => { if (c === '\b') { pos = Math.max(0, pos - ok); } else { marks[pos] = ok; pos++; } draw(); $('#rpW', m).textContent = (t / 1000).toFixed(1) + 's'; }, t / speed))); };
  $$('#rpS button', m).forEach(b => b.onclick = () => { $$('#rpS button', m).forEach(x => x.classList.remove('on')); b.classList.add('on'); speed = +b.dataset.v; play(); });
  $('#rpGo', m).onclick = play; play();
  const obs = new MutationObserver(() => { if ($('#modal').hidden) { timers.forEach(clearTimeout); obs.disconnect(); } }); obs.observe($('#modal'), {attributes: true});
}

/* ---------- results ---------- */
function drawChart(cv, samples) {
  const draw = () => {
    const W = cv.clientWidth, H = cv.clientHeight; if (!W) return; const dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
    const n = samples.length; if (n < 1) return; const max = Math.max(20, ...samples.map(s => Math.max(s.wpm, s.raw))) * 1.1;
    const L = 34, B = 22, x = i => L + (n === 1 ? (W - L) / 2 : i / (n - 1) * (W - L - 8)), y = v => (H - B) - v / max * (H - B - 8);
    g.font = '12px Rubik'; g.fillStyle = cssColor('--mute'); g.strokeStyle = cssColor('--line'); g.lineWidth = 1;
    const step = [10, 20, 50, 100, 200, 500].find(v => max / v <= 6) || 1000;
    for (let v = 0; v <= max; v += step) { g.beginPath(); g.moveTo(L, y(v)); g.lineTo(W, y(v)); g.stroke(); g.fillText(v, 4, y(v) + 4); }
    if (W > 520) for (let i = 0; i < n; i += Math.ceil(n / 10)) g.fillText(i + 1 + 's', x(i) - 6, H - 6);
    const line = (k, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); samples.forEach((s, i) => i ? g.lineTo(x(i), y(s[k])) : g.moveTo(x(i), y(s[k]))); g.stroke(); };
    line('raw', cssColor('--mute'), 1.5); line('wpm', cssColor('--co'), 3);
    g.fillStyle = cssColor('--bad'); samples.forEach((s, i) => { if (s.err) { g.beginPath(); g.arc(x(i), y(0) - 6, 2 + Math.min(s.err, 4), 0, 7); g.fill(); } });
  };
  draw(); const ro = new ResizeObserver(draw); ro.observe(cv);
}
function showResults(host, res, o = {}) {
  const errs = Object.entries(res.errMap).sort((a, b) => b[1] - a[1]).slice(0, 8);
  host.innerHTML = `<div class="results"><div class="rgrid">
   <div class="big2"><span>${esc(o.title || (res.failed ? 'Run failed' : 'Result'))}</span><b>${Math.round(res.wpm)}</b><span>wpm</span><b style="font-size:40px;margin-top:10px">${Math.floor(res.acc)}%</b><span>accuracy</span>
    ${o.stars !== undefined ? `<div class="stars">${'<i>★</i>'.repeat(o.stars)}${'★'.repeat(3 - o.stars)}</div>` : ''}${o.note ? `<p class="small">${o.note}</p>` : ''}</div>
   <div class="chart"><canvas></canvas></div></div>
   <div class="rmini"><div><b>${Math.round(res.raw)}</b><span>raw wpm</span></div><div><b>${Math.round(res.cons)}%</b><span>consistency</span></div><div><b>${res.time.toFixed(1)}s</b><span>time</span></div>
   <div><b>${res.correct}/${res.incorrect}/${res.missed}</b><span>correct / wrong / missed</span></div><div><b>${Math.round(res.wpm * 5)}</b><span>chars per min</span></div>
   <div><b>${errs.length ? errs.map(([k]) => esc(k === ' ' ? '␣' : k === '\n' ? '↵' : k)).join(' ') : '—'}</b><span>missed keys</span></div></div>
   ${res.words && res.words.length > 2 ? `<p class="small" style="margin-top:14px"><b>Slowest words:</b> ${res.words.map(w => ({...w, wpm: w.w.length / 5 / (w.ms / 60000)})).sort((a, b) => a.wpm - b.wpm).slice(0, 6).map(w => `<span class="chip">${esc(w.w)} <i>${Math.round(w.wpm)}</i></span>`).join(' ')}</p>` : ''}
   ${res.why ? `<p class="mute">${esc(res.why)}</p>` : ''}
   <div class="row" style="margin-top:16px">${(o.buttons || []).map((b, i) => `<button class="btn ${b.cls || ''}" data-b="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
  drawChart($('canvas', host), res.samples);
  (o.buttons || []).forEach((b, i) => $(`[data-b="${i}"]`, host).addEventListener('click', b.fn));
  const row = $('.results > .row', host);
  if (res.log && res.log.length > 3) { const rb = document.createElement('button'); rb.className = 'btn ghost'; rb.textContent = 'Watch replay'; rb.onclick = () => replay(res); row.appendChild(rb); }
  if (res.words && res.words.length > 4) { const sw = document.createElement('button'); sw.className = 'btn ghost'; sw.textContent = 'Drill slow words';
    sw.onclick = () => { const slow = res.words.map(w => ({...w, s: w.w.length / w.ms})).sort((a, b) => a.s - b.s).slice(0, 6).map(w => w.w); const txt = shuffle(slow.concat(slow, slow, slow)).join(' ');
      if (T.active) { T.active.o.regen = null; T.active.o.gen = null; T.active.o.limit = {type: 'text'}; T.active.reset(txt); } }; row.appendChild(sw); }
  if (T.resExtra) try { T.resExtra(host, res); } catch (e) {}
  host.scrollIntoView({behavior:'smooth', block:'nearest'});
}
function recordTest(res, mode) {
  if (res.failed || res.keys < 10 || res.wpm > 320) return false;
  P.tests.push({d: Date.now(), mode, wpm: +res.wpm.toFixed(1), raw: +res.raw.toFixed(1), acc: +res.acc.toFixed(1), cons: +res.cons.toFixed(0), time: +res.time.toFixed(1), chars: res.keys, lay: S.layout});
  if (P.tests.length > 500) P.tests.splice(0, P.tests.length - 500);
  let pb = false; if (res.acc >= 75 && res.wpm > (P.pb[mode] || 0)) { pb = !!P.pb[mode]; P.pb[mode] = +res.wpm.toFixed(1); }
  saveP(); addXP(5 + res.wpm * res.acc / 100 * Math.min(res.time, 300) / 30); checkAch(); if (pb && T.celebrate) T.celebrate(); if (T.onResult) try { T.onResult(res, mode); } catch (e) {} return pb;
}
function certificate(res, label) {
  if (T.gate && !T.gate('certificate', 'Certificates')) return;
  const c = document.createElement('canvas'); c.width = 1400; c.height = 990; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1400, 990); g.fillStyle = '#2638d9'; g.fillRect(0, 0, 1400, 18); g.fillRect(0, 972, 1400, 18);
  g.strokeStyle = '#2638d9'; g.lineWidth = 3; g.strokeRect(50, 50, 1300, 890);
  const caps = 'typest'; caps.split('').forEach((ch, i) => { const x = 560 + i * 48; g.fillStyle = i === 3 ? '#ffcf3d' : '#2638d9'; g.beginPath(); g.roundRect(x, 90, 42, 46, 8); g.fill(); g.fillStyle = i === 3 ? '#15172b' : '#fff'; g.font = '800 28px Rubik'; g.textAlign = 'center'; g.fillText(ch, x + 21, 123); });
  g.textAlign = 'center'; g.fillStyle = '#15172b'; g.font = '700 54px Rubik'; g.fillText('Certificate of Typing Speed', 700, 240);
  g.font = '24px Rubik'; g.fillStyle = '#5a5f80'; g.fillText('This certifies that', 700, 310);
  g.font = '700 64px Rubik'; g.fillStyle = '#15172b'; g.fillText(S.name || 'A dedicated typist', 700, 395);
  g.font = '24px Rubik'; g.fillStyle = '#5a5f80'; g.fillText(`completed a ${label} on typest and achieved`, 700, 460);
  g.font = '800 150px Rubik'; g.fillStyle = '#2638d9'; g.fillText(`${Math.round(res.wpm)} WPM`, 700, 630);
  g.font = '500 32px Rubik'; g.fillStyle = '#15172b'; g.fillText(`${res.acc.toFixed(1)}% accuracy  ·  ${Math.round(res.raw)} raw  ·  ${Math.round(res.cons)}% consistency`, 700, 700);
  g.font = '24px Rubik'; g.fillStyle = '#5a5f80'; g.fillText(`${D.layouts[S.layout].name} layout  ·  ${new Date().toLocaleDateString(undefined, {year:'numeric', month:'long', day:'numeric'})}`, 700, 760);
  g.fillStyle = '#f2365c'; g.beginPath(); g.arc(700, 860, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 26px Rubik'; g.fillText('✓', 700, 870);
  if (T.certExtra) setTimeout(() => T.certExtra(c, $('#mbox')), 0);
  modal(`<h3>Your certificate</h3><p class="small mute">${S.name ? '' : 'Add your name in Preferences to print it on the certificate. '}Right-click or long-press the image to save or copy it.</p><img class="cert" alt="Typing certificate" src="${c.toDataURL('image/png')}"><div class="row" style="margin-top:12px"><button class="btn" data-close>Close</button></div>`);
}

/* ---------- router ---------- */
let curView = null;
function stopActive() { if (T.active) { T.active.destroy(); T.active = null; } if (T.stopGame) T.stopGame(); }
function show(v) {
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v || (v === 'run' && a.dataset.v === runFrom)));
  curView = v; window.scrollTo(0, 0);
}
let runFrom = 'learn';
function route() {
  stopActive(); const h = (location.hash || '#home').slice(1);
  if (h.startsWith('challenge-')) return startChallenge(h.slice(10));
  if (h.startsWith('gift-') && T.openGift) return T.openGift(h.slice(5));
  const v = ['home', 'learn', 'practice', 'train', 'games', 'reference', 'stats', 'prefs', ...Object.keys(T.views || {})].includes(h) ? h : 'home';
  show(v); if (T.views && T.views[v]) return T.views[v](); ({home:renderHome, learn:renderLearn, practice:renderPractice, train:renderTrain, games:() => T.renderGames && T.renderGames(), reference:renderRef, stats:renderStats, prefs:renderPrefs})[v]();
}
window.addEventListener('hashchange', route);

/* ---------- global keys ---------- */
document.addEventListener('keydown', e => {
  if (!$('#modal').hidden) { if (e.key === 'Escape') closeModal(); if (T.modalKey) T.modalKey(e); return; }
  const t = e.target; if (t && t.matches && t.matches('input:not(.ghostin),textarea,select')) return;
  if (T.refKey && curView === 'reference') T.refKey(e);
  if (T.activeGame) { T.activeGame.onKeyDown(e); return; }
  if (T.active && T.active.alive()) T.active.keydown(e);
});

/* ---------- HOME ---------- */
let heroTimer;
function renderHome() {
  $('#heroKb').innerHTML = kbHTML(S.layout); $('#heroLayout').textContent = `Keyboard shown: ${D.layouts[S.layout].name}. Change it in Preferences: ${Object.keys(D.layouts).length} layouts are built in, from QWERTY, Dvorak and Colemak to AZERTY, Russian and your own custom layout.`;
  clearTimeout(heroTimer); const lines = ['practice makes progress', 'type anything, fast', 'the quick brown fox jumps', 'every key, every layout'];
  let li = 0, ci = 0; const line = $('#heroLine'), kb = $('#heroKb');
  const step = () => {
    if (curView !== 'home') return; const s = lines[li % lines.length];
    if (ci <= s.length) { line.innerHTML = `<i>${esc(s.slice(0, ci))}</i><b></b>${esc(s.slice(ci))}`; $$('.lit', kb).forEach(e => e.classList.remove('lit')); const [el] = keyEl(kb, s[ci] || ' '); if (el) el.classList.add('lit'); ci++; heroTimer = setTimeout(step, 90 + Math.random() * 90); }
    else { li++; ci = 0; heroTimer = setTimeout(step, 1100); }
  }; step();
  const mins = Math.floor((P.days[today()] || 0) / 60), nx = nextLesson();
  $('#homeToday').innerHTML = `<div class="stat"><b>${mins}/${S.goal} min</b><span>today's goal</span><div class="progress"><i style="width:${Math.min(100, mins / S.goal * 100)}%"></i></div></div>
   <div class="stat"><b>${streak()} days</b><span>current streak</span></div><div class="stat"><b>${Math.round(best())} / ${S.goalWpm || 60} wpm</b><span>best vs. your speed goal</span><div class="progress"><i style="width:${Math.min(100, best() / (S.goalWpm || 60) * 100)}%"></i></div></div>
   <a class="stat" style="text-decoration:none;color:inherit" href="#challenge-daily"><b>Daily challenge</b><span>${P.challenges[today()] ? `Today's best: ${Math.round(P.challenges[today()])} wpm` : 'Same text for everyone today — one tap to start'}</span></a>
   ${nx ? `<button class="stat" style="text-align:left;border:0;cursor:pointer;font:inherit;color:inherit" id="homeNext"><b>Next lesson</b><span>${esc(nx.l.title)} · ${esc(nx.u.name)}</span></button>` : ''}`;
  if (nx) $('#homeNext').onclick = () => startLesson(nx.si, nx.ui, nx.li);
  if (T.gameCards) $('#homeGames').innerHTML = T.gameCards(), T.bindCards($('#homeGames'));
}

/* ---------- COURSES ---------- */
const COURSE = {};
function lessonKeys(id, upto) { const L = D.layouts[id]; let ks = []; for (let g = 0; g <= upto; g++) ks.push(...D.learnOrder[g].map(([r, c]) => L.rows[r][0][c])); return ks; }
function course(id) {
  if (COURSE[id]) return COURSE[id];
  const L = D.layouts[id], U = [];
  const letterUnit = (name, desc, from, to, wpm) => {
    const ls = [];
    for (let g = from; g <= to; g++) {
      const nk = D.learnOrder[g].map(([r, c]) => L.rows[r][0][c]), all = lessonKeys(id, g), f = D.learnOrder[g].map(([r, c]) => D.fingerNames[D.fingerMap[r][c]]);
      ls.push({title:`New keys ${nk.join(' ')}`, sub:'Meet the keys', tip:`${nk[0]} uses your ${f[0].toLowerCase()}, ${nk[1]} your ${f[1].toLowerCase()}. Return to home after each press.`, t:{wpm, acc:90},
        gen:() => { const a = []; for (let i = 0; i < 14; i++) a.push(pseudo(nk, 2 + Math.floor(rng() * 3))); return a.join(' ') + ' ' + wordsFrom(all, 8, nk); }});
      ls.push({title:`Practice ${nk.join(' ')}`, sub:`${all.length} keys`, tip:'Keep a steady rhythm. Accuracy first; speed will come.', t:{wpm:wpm + 2, acc:92}, gen:() => wordsFrom(all, 22, nk)});
    }
    ls.push({title:'Unit review', sub:'Everything so far', tip:'Mix of every key in this unit. Aim for three stars.', t:{wpm:wpm + 4, acc:93}, gen:() => wordsFrom(lessonKeys(id, to), 30)});
    U.push({name, desc, ls});
  };
  U.push({name:'Orientation', desc:'Before you type: the keyboard, posture, home row and how lessons work.', ls: D.orientation.map(o => ({title:o.title, sub:'Read · 1 min', tip:'', t:{wpm:0, acc:0}, info:o.html}))});
  letterUnit('Home row', 'Anchor your fingers on the home keys and learn the middle row.', 0, 4, 10);
  letterUnit('Top row', 'Reach up and come straight back home.', 5, 9, 13);
  letterUnit('Bottom row', 'Curl down for the bottom row and finish the alphabet.', 10, 14, 15);
  const T2 = (title, sub, tip, wpm, acc, gen, x = {}) => Object.assign({title, sub, tip, t:{wpm, acc}, gen}, x);
  const caps = s => s.split(' ').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
  U.push({name:'Capitals & Shift', desc:'Use the Shift key on the opposite hand.', ls:[
    T2('Left-hand capitals', 'Right Shift', 'Letters typed by your left hand use the right Shift.', 16, 90, () => genWords(18).split(' ').map(w => /^[qwertasdfgzxcvb]/.test(w) ? caps(w) : w).join(' ')),
    T2('Right-hand capitals', 'Left Shift', 'Letters typed by your right hand use the left Shift.', 16, 90, () => genWords(18).split(' ').map(w => /^[yuiophjklnm]/.test(w) ? caps(w) : w).join(' ')),
    T2('Names & places', 'Proper nouns', 'Shift down, letter, release — in one motion.', 18, 92, () => shuffle(['Paris','Tokyo','Lima','Oslo','Cairo','Maya','Noah','Ava','Leo','Zara','Quinn','Iris','Kenji','Dublin','Accra','Seoul','Vienna','Rome','Ella','Omar','Jade','Felix','Nina','Hugo']).slice(0, 18).join(' ')),
    T2('Sentence case', 'Real sentences', 'Capital at the start, period at the end.', 20, 92, () => shuffle(D.sentences).slice(0, 3).join(' ')),
    T2('ALL CAPS', 'Caps Lock vs Shift', 'Try Caps Lock for long runs of capitals.', 15, 90, () => genWords(14).toUpperCase())]});
  U.push({name:'Punctuation', desc:'Commas, periods, quotes and friends.', ls:[
    T2('Period & comma', '. ,', 'Both live on your right-hand bottom row on QWERTY.', 18, 90, () => genWords(22, {punct:true}).replace(/[;:"()!?']/g, '')),
    T2('Apostrophes & quotes', "' \"", "Right pinky reaches for the quote key.", 18, 90, () => shuffle(["don't","it's","we're","they'll","can't","I'm","you've","she's","won't","\"yes\"","\"now\"","\"go\"","'here'","'okay'","let's","isn't"]).join(' ')),
    T2('Questions & exclamations', '? !', 'Shift with the opposite hand.', 18, 90, () => shuffle(['Why?','Really!','Who knows?','Wow!','Ready?','Go!','Is it done?','Yes!','Can you?','Stop!','Where now?','Great!']).join(' ')),
    T2('Colons, semicolons & dashes', ': ; -', 'Same key, with and without Shift.', 18, 90, () => shuffle(['note: read','one; two','well-known','x-ray','time: 9','list; items','e-mail','self-made','ratio: 3','first; then']).join(' ')),
    T2('Brackets', '( ) [ ] { }', 'Pairs: open with one hand, close with the other.', 15, 88, () => shuffle(['(yes)','[item]','{key}','(see above)','[1]','{ a }','(maybe)','[done]','{x: 1}','(note)']).join(' ')),
    T2('Mixed punctuation', 'All together', 'Read ahead so the punctuation never surprises you.', 22, 92, () => genWords(30, {punct:true}))]});
  const digits = s => () => { const a = []; for (let i = 0; i < 20; i++) a.push(pseudo(s, 2 + Math.floor(rng() * 3))); return a.join(' '); };
  U.push({name:'Number row', desc:'Reach two rows up without looking.', ls:[
    T2('1 2 3 4 5', 'Left hand', 'Each finger reaches up from its home key.', 12, 88, digits('12345')),
    T2('6 7 8 9 0', 'Right hand', '6 is often typed with the right index; either is fine — be consistent.', 12, 88, digits('67890')),
    T2('All digits', '0–9', 'Glide, don\'t stab.', 14, 90, digits('1234567890')),
    T2('Numbers in text', 'Mixed', 'Switch between letters and digits smoothly.', 18, 90, () => genWords(24, {nums:true})),
    T2('Dates, times & prices', 'Real formats', 'Shifted symbols included.', 15, 88, () => shuffle(['12/05/2026','09:45','$19.99','3:30 pm','2026-01-31','€42','#7','50%','1,250','7:05','$3.50','24/7','100%','10:10']).join(' '))]});
  const sym = s => () => { const a = []; for (let i = 0; i < 18; i++) a.push(pseudo(s, 1 + Math.floor(rng() * 3))); return a.join(' '); };
  U.push({name:'Symbols', desc:'Every printable symbol on the keyboard.', ls:[
    T2('! @ # $ %', 'Shift + 1–5', '', 12, 85, sym('!@#$%')), T2('^ & * ( )', 'Shift + 6–0', '', 12, 85, sym('^&*()')),
    T2('- _ = +', 'Right of 0', '', 12, 85, sym('-_=+')), T2('[ ] { } \\ |', 'Right pinky', '', 10, 85, sym('[]{}\\|')),
    T2('; : \' " , . / ?', 'Right hand', '', 12, 85, sym(';:\'",./?')), T2('` ~ < >', 'Corners', '', 10, 85, sym('`~<>')),
    T2('Symbol mix', 'Everything', 'Common in passwords, code and email.', 12, 88, () => shuffle(['me@mail.com','#tag','a+b=c','x*y','50%','(a|b)','~/home','<div>','$PATH','!important','a_b','c-d','"ok"','[0]','{x}','i++','a/b','k:v']).join(' '))]});
  const vocab = n => () => genWords(30, {list: D.words.english.slice(0, n)});
  U.push({name:'Real words', desc:'The words you actually type every day.', ls:[
    T2('Top 50 words', 'Most common', 'These cover a huge share of everyday text.', 25, 93, vocab(50)), T2('Top 100 words', '', '', 27, 93, vocab(100)),
    T2('Top 200 words', '', '', 28, 93, vocab(200)), T2('Top 500 words', '', '', 30, 93, vocab(500)), T2('Full vocabulary', 'All 700+', '', 30, 93, vocab(2000)),
    T2('Long words', '8+ letters', 'Break long words into chunks you know.', 25, 92, () => shuffle(D.words.english.filter(w => w.length >= 8)).slice(0, 18).join(' ')),
    T2('Pangrams', 'Every letter', 'Each sentence uses the whole alphabet.', 25, 92, () => shuffle(D.pangrams).slice(0, 3).join(' '))]});
  U.push({name:'Sentences & paragraphs', desc:'Flowing, real text.', ls:[
    T2('Short sentences', '', 'Look one word ahead of your fingers.', 28, 93, () => shuffle(D.sentences.filter(s => s.length < 70)).slice(0, 4).join(' ')),
    T2('Everyday sentences', '', '', 30, 93, () => shuffle(D.sentences).slice(0, 4).join(' ')),
    T2('Quotes', 'Classic lines', '', 30, 93, () => shuffle(D.quotes).slice(0, 2).map(q => q.t).join(' ')),
    T2('A full paragraph', '', 'Settle into a rhythm and keep it.', 32, 94, () => shuffle(D.quotes.filter(q => q.t.length > 120)).slice(0, 2).map(q => q.t).join(' ')),
    T2('Mixed case & punctuation', '', '', 32, 94, () => genWords(40, {punct:true, nums:true}))]});
  const BG = ['th','he','in','er','an','re','on','at','en','nd','ti','es','or','te','of','ed','is','it','al','ar','st','to','nt','ng'], TG = ['the','and','ing','ion','tio','ent','ati','for','her','ter','hat','tha','ere','ate','his','con','res','ver','all','ons','nce','men','ith','ted'];
  const grams = list => () => { const a = []; shuffle(list).slice(0, 8).forEach(g => { a.push(g, g, g); const w = D.words.english.filter(x => x.includes(g)); if (w.length) a.push(rnd(w), rnd(w)); }); return a.join(' '); };
  U.push({name:'Speed building', desc:'Bigrams, trigrams and bursts that build raw speed.', ls:[
    T2('Common bigrams', 'th he in er', 'Type pairs as one movement, not two.', 32, 92, grams(BG)), T2('Common trigrams', 'the and ing', '', 32, 92, grams(TG)),
    T2('Word bursts', 'Short & fast', 'Sprint through short words.', 40, 92, () => genWords(35, {list: D.words.english.filter(w => w.length <= 4)})),
    T2('Rhythm drill', 'Repeat words', 'Even spacing between keystrokes.', 38, 94, () => { const a = []; for (let i = 0; i < 10; i++) { const w = pickWord(D.words.english.slice(0, 200)); a.push(w, w, w); } return a.join(' '); }),
    T2('Speed ladder I', '40 wpm target', '', 40, 94, vocab(200)), T2('Speed ladder II', '50 wpm target', '', 50, 94, vocab(300)), T2('Speed ladder III', '60 wpm target', '', 60, 95, vocab(500))]});
  U.push({name:'Accuracy mastery', desc:'Train the habit of typing it right the first time.', ls:[
    T2('No backspace', 'Confidence mode', 'Backspace is disabled — commit to every key.', 30, 95, vocab(300), {confidence:true}),
    T2('Stop on error', 'Fix to continue', 'You cannot move on until the right key is pressed.', 28, 96, vocab(300), {stopOnError:'letter'}),
    T2('Tricky pairs', 'Look-alikes', 'Words that are easy to swap.', 28, 95, () => shuffle(['form','from','quiet','quite','lose','loose','than','then','affect','effect','where','were','trial','trail','angel','angle','dessert','desert','united','untied']).join(' ')),
    T2('Blind typing', 'Errors hidden', 'Mistakes are not shown. Trust your hands.', 30, 94, vocab(300), {blind:true}),
    T2('Perfect run', 'Master mode', 'One mistake ends the lesson.', 25, 100, () => shuffle(D.sentences).slice(0, 2).join(' '), {master:true})]});
  const np = s => () => { const a = []; for (let i = 0; i < 20; i++) a.push(pseudo(s, 2 + Math.floor(rng() * 3))); return a.join(' '); };
  U.push({name:'Numpad', desc:'Ten-key entry for numbers and data.', ls:[
    T2('4 5 6 home', 'Index · middle · ring', 'Rest on 4 5 6; 5 has the bump.', 15, 90, np('456'), {numpad:true}), T2('7 8 9', 'Reach up', '', 15, 90, np('456789'), {numpad:true}),
    T2('1 2 3', 'Reach down', '', 15, 90, np('123456789'), {numpad:true}), T2('0 and .', 'Thumb & ring', 'Thumb owns 0.', 15, 90, np('0123456789.'), {numpad:true}),
    T2('Operators', '/ * - +', 'Pinky handles the operator column.', 14, 88, np('0123456789+-*/'), {numpad:true}),
    T2('Accounting entries', 'Real amounts', '', 18, 92, () => { const a = []; for (let i = 0; i < 16; i++) a.push((rng() * 10000).toFixed(2)); return a.join(' '); }, {numpad:true})]});
  U.push({name:'Code', desc:'Brackets, operators and indentation in real languages.', ls:[
    ...Object.keys(D.code).map(k => T2(k[0].toUpperCase() + k.slice(1), 'Real snippet', 'Press Enter at line ends; indentation is skipped for you.', 22, 92, () => rnd(D.code[k]), {code:true})),
    T2('Code tokens', 'Keywords & symbols', '', 20, 90, () => shuffle(D.codeTokens).concat(shuffle(D.codeTokens)).slice(0, 30).join(' '))]});
  U.push({name:'Expert endurance', desc:'Long passages, hidden errors and high targets.', ls:[
    T2('Two-minute passage', '', 'Keep form when you get tired.', 50, 95, () => genWords(140, {punct:true})),
    T2('Three-minute passage', '', '', 55, 95, () => genWords(200, {punct:true, nums:true})),
    T2('Five-minute marathon', '', '', 55, 95, () => genWords(320, {punct:true})),
    T2('Blind expert', 'No error display', '', 60, 95, () => genWords(80, {punct:true}), {blind:true}),
    T2('80 WPM sprint', '', '', 80, 95, vocab(200)), T2('100 WPM sprint', '', '', 100, 96, vocab(150)), T2('120 WPM sprint', 'Elite', '', 120, 97, vocab(100))]});
  const accented = langs => () => { const w = langs.flatMap(l => D.words[l].filter(x => /[^\x00-\x7f]/.test(x))); return shuffle(w.concat(w)).slice(0, 24).join(' '); };
  U.push({name:'Accents & languages', desc:'Type in other languages and master accented characters (use dead keys, AltGr or Option).', ls:[
    ...['spanish', 'french', 'german', 'portuguese', 'italian', 'dutch'].map(l => T2(D.langNames[l], 'Common words', 'See Reference → Special characters for how to type accents on your system.', 25, 90, () => genWords(30, {lang:l}))),
    T2('Accented characters', 'é ñ ü ç ß', '', 15, 85, accented(['spanish', 'french', 'german', 'portuguese']))]});
  U.push({name:'Shortcuts mastery', desc:'Learn the keyboard shortcuts that save hours, through the Shortcut Quiz game.', ls:
    ['General', 'System', 'Text editing', 'Browser', 'VS Code', 'Terminal', 'Vim', 'Spreadsheets'].map(c => T2(c, 'Quiz', '', 0, 0, null, {quiz:c}))});
  const st = [['Novice', 'Orientation & first keys', [0, 1, 2, 3]], ['Beginner', 'Shift, punctuation, digits', [4, 5, 6]], ['Intermediate', 'Symbols & real text', [7, 8, 9]], ['Advanced', 'Speed, accuracy, numpad, code', [10, 11, 12, 13]], ['Expert', 'Endurance, languages, shortcuts', [14, 15, 16]]];
  return COURSE[id] = st.map(([name, sub, ix]) => ({name, sub, units: ix.map(i => U[i])}));
}
let curStage = store.get('stage', 0);
const lessonId = (si, ui, li) => course(S.layout)[si].units[ui].name + '#' + li;
const getStars = (si, ui, li) => ((P.lessons[S.layout] || {})[lessonId(si, ui, li)] || 0);
function unlocked(si, ui, li) { return li === 0 || getStars(si, ui, li - 1) > 0; }
function nextLesson() {
  const C = course(S.layout);
  for (let si = 0; si < C.length; si++) for (let ui = 0; ui < C[si].units.length; ui++) { const u = C[si].units[ui]; for (let li = 0; li < u.ls.length; li++) if (!getStars(si, ui, li) && !u.ls[li].quiz) return {si, ui, li, u, l: u.ls[li]}; }
  return null;
}
function renderLearn() {
  const C = course(S.layout), sel = $('#learnLayout');
  sel.innerHTML = Object.entries(D.layouts).map(([k, v]) => `<option value="${k}" ${k === S.layout ? 'selected' : ''}>${v.name}</option>`).join('');
  sel.onchange = () => { S.layout = sel.value; saveS(); renderLearn(); toast(`Layout set to ${D.layouts[S.layout].name}`); };
  let total = 0, got = 0; C.forEach((s, si) => s.units.forEach((u, ui) => u.ls.forEach((l, li) => { if (!l.quiz && !l.info) { total += 3; got += getStars(si, ui, li); } })));
  $('#learnSub').textContent = `${got} of ${total} stars on ${D.layouts[S.layout].name}. Lessons unlock in order inside each unit; every unit is open so you can start where you belong.`;
  $('#stages').innerHTML = C.map((s, i) => `<button data-i="${i}" class="${i === curStage ? 'on' : ''}"><b>${i + 1}. ${s.name}</b><span>${s.sub}</span></button>`).join('') + `<button id="placeBtn"><b>Placement test</b><span>1 minute · find your stage</span></button>`;
  $$('#stages [data-i]').forEach(b => b.onclick = () => { curStage = +b.dataset.i; store.set('stage', curStage); renderLearn(); });
  $('#placeBtn').onclick = placement;
  const nx = nextLesson();
  $('#units').innerHTML = C[curStage].units.map((u, ui) => `<div class="unit"><h3>${esc(u.name)} <small>${esc(u.desc)}</small></h3><div class="lgrid">${u.ls.map((l, li) => {
    const s = getStars(curStage, ui, li), lock = !unlocked(curStage, ui, li) && !l.quiz, cur = nx && nx.si === curStage && nx.ui === ui && nx.li === li;
    return `<button class="lesson ${lock ? 'locked' : ''} ${s ? 'done' : ''} ${cur ? 'cur' : ''}" data-u="${ui}" data-l="${li}" ${lock ? 'aria-disabled="true"' : ''}><b>${esc(l.title)}</b><span>${esc(l.sub || '')}${l.t.wpm ? ` · ${l.t.wpm} wpm` : ''}</span>${l.info ? `<span>${s ? 'Read ✓' : 'Read →'}</span>` : l.quiz ? '<span>Play quiz →</span>' : `<span class="st">${'<i>★</i>'.repeat(s)}${'★'.repeat(3 - s)}</span>`}</button>`;
  }).join('')}</div></div>`).join('');
  $$('#units .lesson').forEach(b => b.onclick = () => { const ui = +b.dataset.u, li = +b.dataset.l; if (b.classList.contains('locked')) return toast('Pass the previous lesson to unlock this one.'); startLesson(curStage, ui, li); });
}
function starsFor(res, t) {
  if (res.failed) return 0; const a = res.acc, w = res.wpm;
  if (a >= Math.min(99, t.acc + 4) && w >= t.wpm * 1.25) return 3;
  if (a >= t.acc && w >= t.wpm) return 2;
  if (a >= Math.max(80, t.acc - 5)) return 1; return 0;
}
function startLesson(si, ui, li) {
  if (si >= 2 && T.gate && !T.gate('stage' + si, 'Advanced course stages')) return;
  const C = course(S.layout), u = C[si].units[ui], l = u.ls[li];
  if (l.quiz) { location.hash = '#games'; setTimeout(() => T.openGame && T.openGame('shortcut', {cat: l.quiz}), 50); return; }
  if (l.info) { stopActive(); runFrom = 'learn'; show('run'); $('#runCrumb').textContent = `${C[si].name} · ${u.name} · ${li + 1} of ${u.ls.length}`; $('#runTitle').textContent = l.title; $('#runTip').textContent = '';
    $('#runHost').innerHTML = `<div class="two"><div class="card info">${l.info}</div><div>${kbHTML(S.layout, 'fingers')}${handsHTML()}<p class="center small mute">Finger colours show which finger owns each key.</p></div></div><div class="row" style="margin-top:18px"><button class="btn big" id="infoGo">Got it — continue</button><button class="btn ghost" id="infoBack">Course map</button></div>`;
    $('#runBack').onclick = $('#infoBack').onclick = () => { location.hash = '#learn'; route(); }; $('#runRestart').onclick = () => {};
    $('#infoGo').onclick = () => { const map = P.lessons[S.layout] || (P.lessons[S.layout] = {}); if (!map[lessonId(si, ui, li)]) { map[lessonId(si, ui, li)] = 3; addXP(10); } saveP(); checkAch(); li + 1 < u.ls.length ? startLesson(si, ui, li + 1) : startLesson(si, ui + 1, 0); };
    return; }
  stopActive(); runFrom = 'learn'; show('run');
  $('#runCrumb').textContent = `${C[si].name} · ${u.name} · Lesson ${li + 1} of ${u.ls.length}`; $('#runTitle').textContent = l.title;
  $('#runTip').textContent = `${l.tip || ''} Goal: ${l.t.wpm} wpm at ${l.t.acc}% accuracy for two stars.`.trim();
  $('#runBack').onclick = () => { location.hash = '#learn'; route(); };
  const ty = new Typer($('#runHost'), {text: l.gen(), regen: l.gen, kb: true, kbMode: l.numpad ? 'numpad' : 'full', code: l.code, confidence: l.confidence, stopOnError: l.stopOnError, blind: l.blind, master: l.master, key:'lesson',
    onDone: (res, me) => {
      const s = starsFor(res, l.t), lid = lessonId(si, ui, li), map = P.lessons[S.layout] || (P.lessons[S.layout] = {}), prev = map[lid] || 0;
      if (s > prev) { map[lid] = s; addXP((s - prev) * 15); } if (!res.failed) { recordTest(res, 'lesson'); } saveP(); checkAch();
      s ? snd('ok') : snd('err');
      const nextLi = li + 1 < u.ls.length ? li + 1 : null;
      const goNext = () => nextLi !== null ? startLesson(si, ui, nextLi) : (location.hash = '#learn', route());
      me.o.onEnter = s ? goNext : () => me.restart();
      showResults(me.res, res, {title: s ? ['', 'Passed', 'Great', 'Perfect'][s] : 'Not yet — try again', stars: s, note: `Goal: ${l.t.wpm} wpm · ${l.t.acc}% accuracy. ${s ? 'Press Enter for the next lesson.' : 'Press Enter or Tab to retry.'}`,
        buttons: [s ? {label: nextLi !== null ? 'Next lesson' : 'Back to course', fn: goNext} : null, {label: 'Retry', cls: s ? 'ghost' : '', fn: () => me.restart()}, {label: 'Course map', cls: 'ghost', fn: () => { location.hash = '#learn'; route(); }}].filter(Boolean)});
    }});
  T.active = ty; $('#runRestart').onclick = () => ty.restart();
}
function placement() {
  stopActive(); runFrom = 'learn'; show('run'); $('#runCrumb').textContent = 'Courses'; $('#runTitle').textContent = 'Placement test'; $('#runTip').textContent = 'Type naturally for 60 seconds. We will suggest the stage that fits you.';
  $('#runBack').onclick = () => { location.hash = '#learn'; route(); };
  const ty = new Typer($('#runHost'), {text: genWords(60), gen: () => genWords(30), regen: () => genWords(60), limit: {type: 'time', v: 60}, key: 'time60',
    onDone: (res, me) => { recordTest(res, 'time60'); const w = res.wpm * (res.acc / 100), st = w < 15 ? 0 : w < 25 ? 1 : w < 35 ? 2 : w < 50 ? 3 : 4; curStage = st; store.set('stage', st);
      showResults(me.res, res, {title: 'Placement', note: `We suggest starting at stage ${st + 1}: ${course(S.layout)[st].name}.`, buttons: [{label: `Go to ${course(S.layout)[st].name}`, fn: () => { location.hash = '#learn'; route(); }}, {label: 'Retake', cls: 'ghost', fn: () => me.restart()}]}); }});
  T.active = ty; $('#runRestart').onclick = () => ty.restart();
}

/* ---------- PRACTICE ---------- */
const PR = Object.assign({mode:'time', time:30, words:25, quote:'any', code:'javascript', punct:false, nums:false, ptime:60, ntime:60, fun:'none'}, store.get('prac', {}));
const FUN = [['none', 'No modifier'], ['tape', 'Tape (one line)'], ['mirror', 'Mirror'], ['upside', 'Upside down'], ['memory', 'Memory (text vanishes)'], ['readahead', 'Read ahead (current word hidden)'], ['dictation', 'Dictation (listen & type)'],
  ['randomcase', 'rAnDoM cAsE'], ['capitals', 'Capitalised Words'], ['backwards', 'sdrawkcab'], ['nospace', 'nospaces'], ['gibberish', 'Gibberish'], ['ascii', 'ASCII soup'], ['58008', 'Numbers only'], ['doubled', 'Double letters'], ['rhythm', 'Metronome']];
function pracKey() { const f = PR.fun !== 'none' ? '-' + PR.fun : ''; return (PR.mode === 'time' ? 'time' + PR.time : PR.mode === 'words' ? 'words' + PR.words : PR.mode === 'code' ? 'code-' + PR.code : PR.mode === 'passage' ? 'passage' + PR.ptime : PR.mode === 'numpad' ? 'dataentry' + PR.ntime : PR.mode) + f; }
function renderPractice() {
  const b = (grp, val, lab, on) => `<button data-g="${grp}" data-v="${val}" class="${on ? 'on' : ''}">${lab}</button>`, mins = v => v >= 60 ? v / 60 + 'm' : v;
  const vals = PR.mode === 'time' ? [15, 30, 60, 120, 300, 600].map(v => b('time', v, v >= 300 ? v / 60 + 'm' : v, PR.time === v)).join('')
    : PR.mode === 'words' ? [10, 25, 50, 100, 200].map(v => b('words', v, v, PR.words === v)).join('')
    : PR.mode === 'quote' ? ['short', 'medium', 'long', 'any'].map(v => b('quote', v, v, PR.quote === v)).join('') + `<select id="qPick" aria-label="Pick a quote"><option value="">Random quote</option>${D.quotes.map((q, i) => `<option value="${i}" ${PR.qi === i ? 'selected' : ''}>${esc(q.t.slice(0, 38))}… — ${esc(q.s)}</option>`).join('')}</select>`
    : PR.mode === 'passage' ? [60, 180, 300, 600].map(v => b('ptime', v, mins(v), PR.ptime === v)).join('')
    : PR.mode === 'numpad' ? [60, 180, 300].map(v => b('ntime', v, mins(v), PR.ntime === v)).join('')
    : PR.mode === 'code' ? `<select id="codeSel" aria-label="Code language">${Object.keys(D.code).map(k => `<option ${k === PR.code ? 'selected' : ''}>${k}</option>`).join('')}</select>` : '';
  $('#modebar').innerHTML = `<div class="grp">${b('punct', 1, '@ punctuation', PR.punct)}${b('nums', 1, '# numbers', PR.nums)}</div><span class="sep"></span>
   <div class="grp">${['time', 'words', 'quote', 'passage', 'zen', 'custom', 'code', 'numpad', 'pangram'].map(m => b('mode', m, m === 'numpad' ? 'data entry' : m, PR.mode === m)).join('')}</div><span class="sep"></span><div class="grp">${vals}</div>
   <span class="sep"></span><select id="langSel" aria-label="Language or word list">${Object.entries(D.langNames).map(([k, v]) => `<option value="${k}" ${k === S.lang ? 'selected' : ''}>${v}</option>`).join('')}</select>
   <select id="funSel" aria-label="Funbox modifier">${FUN.map(([k, v]) => `<option value="${k}" ${k === PR.fun ? 'selected' : ''}>${k === 'none' ? 'Funbox: off' : v}</option>`).join('')}</select>
   <button data-g="vs" data-v="1">2-player versus</button>`;
  $$('#modebar button').forEach(x => x.onclick = () => { const g = x.dataset.g, v = x.dataset.v; if (g === 'vs') return T.versus && T.versus(); if (g === 'punct' || g === 'nums') PR[g] = !PR[g]; else PR[g] = isNaN(+v) ? v : +v; store.set('prac', PR); renderPractice(); });
  const cs = $('#codeSel'); if (cs) cs.onchange = () => { PR.code = cs.value; store.set('prac', PR); renderPractice(); };
  $('#langSel').onchange = e => { S.lang = e.target.value; saveS(); renderPractice(); };
  const qp = $('#qPick'); if (qp) qp.onchange = () => { PR.qi = qp.value === '' ? null : +qp.value; store.set('prac', PR); renderPractice(); };
  $('#funSel').onchange = e => { PR.fun = e.target.value; store.set('prac', PR); renderPractice(); };
  $('#custBox').hidden = PR.mode !== 'custom'; $('#custText').value = store.get('custom', 'Paste your own text here and press "Use this text". Song practice, work documents, notes from class — anything works.');
  $('#custUse').onclick = () => { store.set('custom', $('#custText').value); startPractice(); };
  startPractice();
}
const randCase = t => [...t].map(c => rng() < .5 ? c.toUpperCase() : c.toLowerCase()).join('');
function funText(t) {
  switch (PR.fun) {
    case 'randomcase': return randCase(t);
    case 'capitals': return t.split(' ').map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
    case 'backwards': return t.split(' ').map(w => [...w].reverse().join('')).join(' ');
    case 'nospace': return t.replace(/ /g, '');
    case 'doubled': return t.split(' ').map(w => [...w].map(c => c + c).join('')).join(' ');
    case 'gibberish': return t.split(' ').map(w => pseudo('abcdefghijklmnopqrstuvwxyz', Math.max(2, Math.min(9, w.length)))).join(' ');
    case 'ascii': return t.split(' ').map(w => pseudo([...'!"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~'], Math.max(2, Math.min(6, w.length)))).join(' ');
    case '58008': return t.split(' ').map(() => String(Math.floor(rng() * 100000))).join(' ');
  }
  return t;
}
const passageText = () => shuffle(D.quotes.map(q => q.t).concat(D.sentences)).slice(0, 6).join(' ');
const numpadText = () => Array.from({length: 12}, () => rng() < .5 ? (rng() * 10000).toFixed(2) : String(Math.floor(rng() * 100000))).join('\n');
function practiceText() {
  const o = {punct: PR.punct, nums: PR.nums};
  if (PR.mode === 'numpad') return numpadText();
  if (PR.mode === 'code') return rnd(D.code[PR.code]);
  let t;
  if (PR.mode === 'time' || PR.mode === 'zen') t = genWords(60, o);
  else if (PR.mode === 'words') t = genWords(PR.words, o);
  else if (PR.mode === 'quote') { const q = PR.qi != null && D.quotes[PR.qi] ? D.quotes[PR.qi] : pickQuote(PR.quote); PR._src = q.s; t = q.t; }
  else if (PR.mode === 'passage') t = passageText();
  else if (PR.mode === 'pangram') t = rnd(D.pangrams);
  else { t = ($('#custText').value || store.get('custom', '')).trim().replace(/\s+/g, ' ') || 'Type some custom text first.'; if ($('#custShuffle').checked) t = shuffle(t.split(' ')).join(' '); }
  return funText(t);
}
let metro = 0;
function startPractice() {
  stopActive(); clearInterval(metro); const key = pracKey(), mode = PR.mode, timed = {time: PR.time, passage: PR.ptime, numpad: PR.ntime}[mode];
  const gens = {time: () => funText(genWords(30, {punct: PR.punct, nums: PR.nums})), zen: () => funText(genWords(30, {punct: PR.punct, nums: PR.nums})), passage: () => funText(passageText()), numpad: () => numpadText()};
  const ty = new Typer($('#pracHost'), {text: practiceText(), regen: practiceText, key, code: mode === 'code' || mode === 'numpad', kbMode: mode === 'numpad' ? 'numpad' : 'full', kb: mode === 'numpad' ? true : S.kb,
    gen: gens[mode] ? () => (mode === 'numpad' ? '\n' : '') + gens[mode]() : null, fun: PR.fun !== 'none' ? PR.fun : '', tape: PR.fun === 'tape',
    limit: timed ? {type: 'time', v: timed} : {type: 'text'}, extra: mode === 'zen' ? 'Zen: no clock pressure — press Shift+Enter to finish' : mode === 'numpad' ? 'Data entry: type each number and press Enter. Scored in keystrokes per hour (KPH).' : PR.fun === 'dictation' ? 'Listen to each word and type it. Text appears as you type.' : '',
    onDone: (res, me) => {
      clearInterval(metro); const pb = recordTest(res, key); if (pb) { toast(`New personal best: ${Math.round(res.wpm)} wpm!`); snd('lvl'); }
      me.o.onEnter = () => me.restart();
      const errKeys = Object.keys(res.errMap), kph = Math.round(res.correct / res.time * 3600);
      showResults(me.res, res, {title: pb ? 'New personal best!' : mode === 'quote' ? `Quote — ${PR._src || ''}` : key, note: (mode === 'numpad' ? `<b>${kph.toLocaleString()} KPH</b> (correct keystrokes per hour). ` : '') + `Personal best for ${esc(key)}: ${Math.round(P.pb[key] || 0)} wpm`,
        buttons: [{label: 'Next test', fn: () => me.restart()}, {label: 'Repeat text', cls: 'ghost', fn: () => me.reset(me.text.slice(0, me.o.gen ? me.pos : undefined))},
          errKeys.length ? {label: 'Drill missed keys', cls: 'ghost', fn: () => { location.hash = '#train'; setTimeout(() => { $('#trMode').value = 'weak'; trainSession(); }, 30); }} : null,
          {label: 'Certificate', cls: 'sun', fn: () => certificate(res, timed ? `${timed >= 60 ? timed / 60 + '-minute' : timed + '-second'} ${mode === 'numpad' ? 'data-entry' : mode === 'passage' ? 'passage' : ''} test`.replace('  ', ' ') : `${key} test`)}].filter(Boolean)});
    }});
  T.active = ty;
  if (PR.fun === 'rhythm') { metro = setInterval(() => { if (T.active === ty && !ty.done && curView === 'practice') tone(1200, .03, 'square', .05); else clearInterval(metro); }, 60000 / Math.max(60, (P.pb[pracKey()] || 40) * 5 * 1.1) * 1); }
  if (mode === 'zen') { const kd = ty.keydown.bind(ty); ty.keydown = e => { if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); return ty.finish(); } kd(e); }; }
}

/* ---------- TRAINER ---------- */
function trainerOrder(lang) {
  const f = {}; langWords(lang).forEach((w, i) => { const wt = 1 / Math.sqrt(i + 4); for (const c of w.toLowerCase()) if (isLetter(c)) f[c] = (f[c] || 0) + wt; });
  return Object.keys(f).sort((a, b) => f[b] - f[a]);
}
function trainerState() { const order = trainerOrder(S.lang); const n = clamp(P.trainer[S.lang] || 6, 6, order.length); return {order, n, set: order.slice(0, n)}; }
function keyScore(ch, target) { const k = P.keys[ch]; if (!k || k.n < 8) return 0; return Math.min(1, keyWpm(k) / target) * Math.min(1, k.a / .95); }
function renderKeystrip() {
  const tgt = +$('#trTarget').value || 35, {order, n} = trainerState(), act = order.slice(0, n), focus = act.slice().sort((a, b) => keyScore(a, tgt) - keyScore(b, tgt))[0];
  $('#keystrip').innerHTML = order.map((c, i) => { const k = P.keys[c], sc = keyScore(c, tgt); return `<div class="${i >= n ? 'lock' : ''} ${c === focus && i < n ? 'focus' : ''}" title="${k ? Math.round(keyWpm(k)) + ' wpm, ' + Math.round(k.a * 100) + '% acc' : 'not typed yet'}">${esc(c)}<small>${k && k.n ? Math.round(keyWpm(k)) : '–'}</small><i style="width:${sc * 100}%"></i></div>`; }).join('')
    + `<button class="btn sm ghost" id="unlockNext">Unlock next letter</button>`;
  $('#unlockNext').onclick = () => { P.trainer[S.lang] = Math.min(order.length, n + 1); saveP(); renderKeystrip(); trainSession(); };
  return {focus, act};
}
function trainText() {
  const m = $('#trMode').value, tgt = +$('#trTarget').value || 35;
  if (m === 'review' && T.reviewText) { $('#keystrip').innerHTML = ''; return T.reviewText(); }
  if (m === 'adaptive') { const {focus, act} = renderKeystrip(); const set = act.concat(act.map(c => c)); const ok = langWords(S.lang).filter(w => [...w.toLowerCase()].every(c => act.includes(c)) && w === w.toLowerCase());
    const out = []; for (let i = 0; i < 24; i++) { const pool = ok.filter(w => w.includes(focus)); out.push(ok.length > 8 && rng() < .7 ? rnd(pool.length > 2 && rng() < .6 ? pool : ok) : (() => { let w = pseudo(set, 3 + Math.floor(rng() * 3)); const p = Math.floor(rng() * w.length); return w.slice(0, p) + focus + w.slice(p + 1); })()); }
    return out.join(' '); }
  if (m === 'weak') { const ks = Object.entries(P.keys).filter(([c, k]) => isLetter(c) && k.h + k.m > 5).map(([c, k]) => [c, (k.m / (k.h + k.m)) * 3 + 1 / (keyWpm(k) || 1) * 40]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]);
    $('#keystrip').innerHTML = ks.length ? `<span class="mute small">Your weakest keys right now:</span> ${ks.map(c => `<div class="focus">${esc(c)}</div>`).join('')}` : '<span class="mute small">Type a few tests first so typest can find your weak keys. Using a balanced mix for now.</span>';
    const pool = langWords(S.lang).filter(w => ks.some(k => w.includes(k))); return pool.length ? Array.from({length: 26}, () => rnd(pool)).join(' ') : genWords(26); }
  $('#keystrip').innerHTML = '';
  if (m === 'bigram') return course(S.layout)[3].units[0].ls[0].gen();
  if (m === 'numpad' || m === 'numbers') { const a = []; for (let i = 0; i < 22; i++) a.push(pseudo(m === 'numpad' ? '0123456789.+-*/' : '1234567890', 2 + Math.floor(rng() * 4))); return a.join(' '); }
  if (m === 'symbols') { const a = []; for (let i = 0; i < 20; i++) a.push(pseudo('!@#$%^&*()-_=+[]{};:\'",.<>/?\\|`~', 1 + Math.floor(rng() * 3))); return a.join(' '); }
  if (m === 'caps') return genWords(24).split(' ').map(w => rng() < .6 ? w[0].toUpperCase() + w.slice(1) : rng() < .2 ? w.toUpperCase() : w).join(' ');
  if (m === 'accents') { const w = ['spanish', 'french', 'german', 'portuguese', 'italian'].flatMap(l => D.words[l].filter(x => /[^\x00-\x7f]/.test(x))); return Array.from({length: 22}, () => rnd(w)).join(' '); }
  return genWords(25);
}
function renderTrain() {
  $('#trTarget').value = store.get('trTarget', 35);
  $('#trTarget').onchange = () => { store.set('trTarget', +$('#trTarget').value); trainSession(); };
  $('#trMode').onchange = trainSession; trainSession();
}
function trainSession() {
  stopActive(); const m = $('#trMode').value;
  const ty = new Typer($('#trainHost'), {text: trainText(), regen: trainText, kbMode: m === 'numpad' ? 'numpad' : 'full', kb: true, key: 'trainer',
    onDone: (res, me) => {
      recordTest(res, m === 'numpad' ? 'numpad' : 'trainer'); if (m === 'review' && T.reviewDone) T.reviewDone(res);
      if (m === 'adaptive') { const tgt = +$('#trTarget').value || 35, {order, n, set} = trainerState(); if (n < order.length && set.every(c => keyScore(c, tgt) >= .99)) { P.trainer[S.lang] = n + 1; saveP(); toast(`New letter unlocked: ${order[n]}`); snd('lvl'); checkAch(); } renderKeystrip(); }
      me.o.onEnter = trainSession;
      showResults(me.res, res, {title: 'Session', note: 'Press Enter for the next session.', buttons: [{label: 'Next session', fn: trainSession}]});
    }});
  T.active = ty;
}

/* ---------- CHALLENGE ---------- */
function startChallenge(id) {
  const daily = id === 'daily', seed = daily ? +today().replace(/-/g, '') : (parseInt(id, 36) || 1);
  const text = withSeed(seed, () => genWords(50, {punct: true}));
  runFrom = 'practice'; show('run');
  $('#runCrumb').textContent = daily ? 'Daily challenge' : 'Shared challenge'; $('#runTitle').textContent = daily ? `Daily challenge · ${new Date().toLocaleDateString(undefined, {month: 'long', day: 'numeric'})}` : `Challenge ${id}`;
  $('#runTip').textContent = 'Everyone gets the same 50 words. Share the link and compare scores.';
  $('#runBack').onclick = () => { location.hash = '#home'; };
  const ty = new Typer($('#runHost'), {text, key: 'challenge', onDone: (res, me) => {
    recordTest(res, 'challenge'); const k = daily ? today() : 'c' + id; if (!res.failed && res.wpm > (P.challenges[k] || 0)) { P.challenges[k] = res.wpm; saveP(); } checkAch();
    me.o.onEnter = () => me.restart();
    showResults(me.res, res, {title: 'Challenge result', note: `Your best on this challenge: ${Math.round(P.challenges[k] || res.wpm)} wpm`, buttons: [{label: 'Try again', fn: () => me.restart()},
      {label: 'Copy share link', cls: 'ghost', fn: () => { const u = location.href.split('#')[0] + '#challenge-' + (daily ? seed.toString(36) : id); navigator.clipboard?.writeText(`I typed ${Math.round(res.wpm)} wpm on this typest challenge: ${u}`).then(() => toast('Link copied'), () => toast(u)); }},
      {label: 'New random challenge', cls: 'ghost', fn: () => { location.hash = '#challenge-' + Math.floor(Math.random() * 1e8).toString(36); }}]}); }});
  T.active = ty; $('#runRestart').onclick = () => ty.restart();
}

/* ---------- REFERENCE ---------- */
const REFTABS = [['keyboard', 'Layouts & fingers'], ['tester', 'Key tester'], ['shortcuts', 'Shortcuts'], ['chars', 'Special characters'], ['technique', 'Technique & ergonomics'], ['plans', 'Practice plans'], ['speed', 'Speed benchmarks'], ['hardware', 'Keyboards & switches'], ['glossary', 'Glossary'], ['faq', 'FAQ']];
let refTab = store.get('refTab', 'keyboard'), refLay = S.layout;
function renderRef() {
  const TABS = REFTABS.concat(T.refTabsExtra || []);
  $('#refTabs').innerHTML = TABS.map(([k, v]) => `<button data-t="${k}" class="${k === refTab ? 'on' : ''}">${v}</button>`).join('');
  $$('#refTabs button').forEach(b => b.onclick = () => { refTab = b.dataset.t; store.set('refTab', refTab); renderRef(); });
  T.refKey = null; const B = $('#refBody');
  if (T.refExtra && T.refExtra[refTab]) return T.refExtra[refTab](B);
  if (refTab === 'keyboard') {
    const L = D.layouts[refLay];
    B.innerHTML = `<div class="lay-pick">${Object.entries(D.layouts).map(([k, v]) => `<button class="btn sm ${k === refLay ? '' : 'ghost'}" data-l="${k}">${v.name}</button>`).join('')}</div>
     ${kbHTML(refLay, 'fingers')}<p class="center mute small" style="margin-top:10px">${esc(L.note)}</p>
     <div class="two" style="margin-top:20px"><div class="card"><h3>Finger colours</h3><ul><li><b>Index</b> (blue): two columns each — the busiest fingers.</li><li><b>Middle</b> (green): one column each.</li><li><b>Ring</b> (yellow): one column each.</li><li><b>Pinky</b> (pink): outer column plus Shift, Enter, Tab, Backspace and the edge keys.</li><li><b>Thumbs</b> (lilac): Space; Alt/Cmd for shortcuts.</li></ul></div>
     <div class="card"><h3>Home position on ${esc(L.name)}</h3><p class="big-char">${esc(L.rows[2][0].slice(0, 4))} &nbsp; ${esc(L.rows[2][0].slice(6, 10))}</p><p class="mute">Feel for the bumps on the two index-finger keys (${esc(L.rows[2][0][3].toUpperCase())} and ${esc(L.rows[2][0][6].toUpperCase())} on this layout). Thumbs rest on Space.</p><h3 style="margin-top:14px">Numpad</h3>${numpadHTML()}<p class="mute small center">Right index on 4, middle on 5 (bump), ring on 6, thumb on 0.</p></div></div>
     <h3 class="mt">Layout comparison</h3><div class="scroll"><table class="stack"><thead><tr><th>Layout</th><th>Home row</th><th>Top row</th><th>About</th></tr></thead><tbody>${Object.values(D.layouts).map(l => `<tr><td><b>${esc(l.name)}</b></td><td><code>${esc(l.rows[2][0])}</code></td><td><code>${esc(l.rows[1][0].slice(0, 10))}</code></td><td>${esc(l.note)}</td></tr>`).join('')}</tbody></table></div>
     <p class="small mute">Using a layout not listed (Spanish ISO, Nordic, Turkish, Hebrew, Russian…)? typest compares the characters you actually produce, so lessons with letters, words and the trainer work on any layout; only the on-screen key positions are approximate.</p>`;
    $$('[data-l]', B).forEach(b => b.onclick = () => { refLay = b.dataset.l; renderRef(); });
  } else if (refTab === 'tester') {
    B.innerHTML = `<p>Press any key. typest shows what your keyboard and operating system report — useful for checking a new keyboard, finding stuck or dead keys, and learning a new layout. Highlights use physical positions, so they work for any layout.</p>${kbHTML(S.layout)}<div class="keytest" id="kt">Waiting for a key…</div><div class="small mute" id="ktSeen" style="margin-top:8px"></div>
     <div class="card" style="margin-top:16px"><h3>Build a custom layout from your keyboard</h3><p class="mute small">Using a layout typest doesn't list? Press every letter, number and symbol key once, then each again while holding Shift. typest records what your system produces at each physical position.</p><div class="row"><button class="btn" id="ktSave">Save as my custom layout</button><button class="btn ghost" id="ktClear">Clear capture</button><span class="small mute" id="ktCap"></span></div></div>`;
    const seen = new Set(), cap = {};
    const capInfo = () => { $('#ktCap').textContent = `${Object.keys(cap).length} positions captured`; };
    $('#ktClear').onclick = () => { Object.keys(cap).forEach(k => delete cap[k]); capInfo(); };
    $('#ktSave').onclick = () => { const base = D.layouts.qwerty.rows; const rows = CODES.map((r, ri) => [r.map((c, ci) => (cap[c] && cap[c].n) || base[ri][0][ci]).join(''), r.map((c, ci) => (cap[c] && cap[c].s) || base[ri][1][ci]).join('')]);
      S.customLayout = {name: 'My custom layout', note: 'Captured from your own keyboard in the key tester.', rows}; D.layouts.custom = S.customLayout; delete LMAPS.custom; S.layout = 'custom'; saveS(); checkAch(); toast('Custom layout saved and selected'); renderRef(); };
    T.refKey = e => { const pos = CODES.some(r => r.includes(e.code)); if (pos && e.key.length === 1) { const c = cap[e.code] || (cap[e.code] = {}); c[e.shiftKey ? 's' : 'n'] = e.key; capInfo(); }
      if (['Tab', ' ', 'Backspace', 'Enter', '/', "'"].includes(e.key) || e.key.startsWith('Arrow')) e.preventDefault(); const kb = $('.kb', B); const el = kb.querySelector(`[data-code="${e.code}"]`); if (el) { el.classList.add('next'); seen.add(e.code); }
      $('#kt').innerHTML = `key: <b>${esc(e.key === ' ' ? 'Space' : e.key)}</b> &nbsp; code: <b>${esc(e.code)}</b> &nbsp; location: ${['standard', 'left', 'right', 'numpad'][e.location] || e.location} &nbsp; ${e.shiftKey ? 'Shift ' : ''}${e.ctrlKey ? 'Ctrl ' : ''}${e.altKey ? 'Alt ' : ''}${e.metaKey ? 'Meta' : ''}`;
      $('#ktSeen').textContent = `${seen.size} distinct keys tested. Keys turn yellow once they have been pressed.`; };
  } else if (refTab === 'shortcuts') {
    const cats = [...new Set(D.shortcuts.map(s => s[0]))];
    B.innerHTML = `<div class="row" style="margin-bottom:12px"><input type="search" id="scQ" placeholder="Search shortcuts, e.g. undo" aria-label="Search shortcuts" style="flex:1;min-width:200px"><div class="seg" id="scOs"><button data-o="win" class="${S.os !== 'mac' ? 'on' : ''}">Windows / Linux</button><button data-o="mac" class="${S.os === 'mac' ? 'on' : ''}">macOS</button></div>
      <select id="scC" aria-label="Category"><option value="">All categories</option>${cats.map(c => `<option>${c}</option>`).join('')}</select><button class="btn sm" id="scQuiz">Practise in Shortcut Quiz</button></div><div class="scroll" id="scT"></div>`;
    const draw = () => { const q = $('#scQ').value.toLowerCase(), c = $('#scC').value;
      const rows = D.shortcuts.filter(s => (!c || s[0] === c) && (!q || (s[1] + s[0] + s[2] + s[3]).toLowerCase().includes(q)));
      $('#scT').innerHTML = `<table class="stack"><thead><tr><th>Category</th><th>Action</th><th>${S.os === 'mac' ? 'macOS' : 'Windows / Linux'}</th><th>${S.os === 'mac' ? 'Windows / Linux' : 'macOS'}</th></tr></thead><tbody>${rows.map(s => { const a = S.os === 'mac' ? s[3] : s[2], b = S.os === 'mac' ? s[2] : s[3]; const k = x => esc(x).split(' / ').map(p => p.split(' or ').map(z => `<kbd>${z}</kbd>`).join(' or ')).join(' / ');
        return `<tr><td>${esc(s[0])}</td><td>${esc(s[1])}${s[4] ? ` <span class="mute small">(${esc(s[4])})</span>` : ''}</td><td>${k(a)}</td><td>${k(b)}</td></tr>`; }).join('') || '<tr><td colspan="4">No matches.</td></tr>'}</tbody></table>`; };
    $('#scQ').oninput = draw; $('#scC').onchange = draw; $$('#scOs button').forEach(b => b.onclick = () => { S.os = b.dataset.o; saveS(); renderRef(); });
    $('#scQuiz').onclick = () => { location.hash = '#games'; setTimeout(() => T.openGame('shortcut', {cat: $('#scC') ? '' : ''}), 50); }; draw();
  } else if (refTab === 'chars') {
    B.innerHTML = `<p>Click a character to copy it. On Windows, hold Alt and type the code on the <b>numpad</b> with Num Lock on. On a Mac, press the Option combination; many accents also appear when you hold a letter key down.</p>
     <div class="scroll"><table class="stack"><thead><tr><th>Char</th><th>Name</th><th>Windows</th><th>macOS</th><th>HTML</th></tr></thead><tbody>${D.specials.map(s => `<tr><td><button class="btn sm ghost big-char" data-cp="${esc(s[0])}" aria-label="Copy ${esc(s[1])}">${esc(s[0])}</button></td><td>${esc(s[1])}</td><td><kbd>${esc(s[2])}</kbd></td><td><kbd>${esc(s[3])}</kbd></td><td><code>${esc(s[4])}</code></td></tr>`).join('')}</tbody></table></div>
     <div class="two mt"><div class="card"><h3>International layouts</h3><p>US-International, UK Extended and most European layouts use <b>dead keys</b>: press <kbd>'</kbd> then <kbd>e</kbd> for é, <kbd>~</kbd> then <kbd>n</kbd> for ñ. <b>AltGr</b> (right Alt) gives a third character on many keys, such as € and @ on German QWERTZ.</p></div>
     <div class="card"><h3>Linux &amp; Unicode</h3><p>Enable a <b>Compose key</b>, then press Compose, <kbd>e</kbd>, <kbd>'</kbd> for é. In GTK apps, <kbd>Ctrl+Shift+U</kbd> then a hex code and Space inserts any Unicode character (2014 is —). On Windows, <kbd>Win+.</kbd> opens emoji and symbols; on macOS, <kbd>Ctrl+Cmd+Space</kbd>.</p></div></div>`;
    $$('[data-cp]', B).forEach(b => b.onclick = () => navigator.clipboard?.writeText(b.dataset.cp).then(() => toast(`Copied ${b.dataset.cp}`), () => toast('Copy blocked — select it instead')));
  } else if (refTab === 'technique') {
    B.innerHTML = `<div class="two"><div class="card"><h3>Posture</h3><ul><li>Feet flat, back supported, shoulders relaxed.</li><li>Elbows near 90°, close to your sides.</li><li>Forearms roughly level with the keyboard; wrists straight, not bent up or sideways.</li><li>Top of the screen at or slightly below eye level, about an arm's length away.</li><li>If your keyboard has tall back feet, try folding them flat to keep wrists neutral.</li></ul></div>
     <div class="card"><h3>Finger technique</h3><ul><li>Curve your fingers lightly; strike with the pads.</li><li>Every finger returns home after each reach.</li><li>Move the finger, not the whole hand — except for distant keys.</li><li>Use the opposite hand's Shift for capitals.</li><li>Press keys lightly; mechanical keys register before they bottom out.</li></ul></div>
     <div class="card"><h3>Getting faster</h3><ul>${D.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
     <div class="card"><h3>Comfort &amp; injury prevention</h3><ul><li>Take a short break every 30–45 minutes; follow 20-20-20 for your eyes (every 20 minutes, look 20 feet away for 20 seconds).</li><li>Stretch fingers, wrists and shoulders gently between sessions.</li><li>Ergonomic options: split keyboards, tenting, low-profile switches, palm rests used only during pauses.</li><li>Persistent pain, numbness or tingling is a reason to see a medical professional rather than to push through practice.</li></ul></div></div>`;
  } else if (refTab === 'plans') {
    B.innerHTML = `<div class="two"><div class="card"><h3>Complete beginner · 4 weeks</h3><ol><li><b>Week 1:</b> Courses → Novice (home, top, bottom rows). 15 minutes a day. Never look down.</li><li><b>Week 2:</b> Beginner stage. Add 5 minutes of Word Rain on the Home row configuration.</li><li><b>Week 3:</b> Intermediate stage + adaptive trainer daily.</li><li><b>Week 4:</b> 3 × 60-second tests daily; track progress in Progress.</li></ol></div>
     <div class="card"><h3>Hunt-and-peck to touch typist</h3><ol><li>Accept a temporary slow-down — it is normal for a couple of weeks.</li><li>Do the full Novice stage even if it feels easy.</li><li>Use the Trainer at a 25 wpm target until every letter is unlocked.</li><li>Use touch typing for everything, not just practice.</li></ol></div>
     <div class="card"><h3>40 → 80 WPM</h3><ol><li>Speed building and Accuracy mastery units.</li><li>Weak-keys trainer for 5 minutes daily.</li><li>Pace caret at your PB + 5 wpm in practice.</li><li>Starfall Defense or Nitro Lanes on Common words for fun volume.</li></ol></div>
     <div class="card"><h3>Switching layouts (e.g. to Colemak or Dvorak)</h3><ol><li>Change your OS layout and typest's layout in Preferences.</li><li>Start the Novice stage on the new layout — progress is saved separately per layout.</li><li>Use the Trainer to unlock letters gradually.</li><li>Expect several weeks to regain your old speed; daily practice matters most.</li></ol></div>
     <div class="card"><h3>Programmers</h3><ol><li>Symbols and Code units.</li><li>Practice → code mode in your main language.</li><li>Shortcuts mastery quizzes for your editor and terminal.</li></ol></div>
     <div class="card"><h3>Data entry</h3><ol><li>Numpad unit, then Numpad trainer.</li><li>Key Whack and Defuse on the Numpad configuration.</li><li>Accounting entries lesson to 3 stars.</li></ol></div></div>`;
  } else if (refTab === 'speed') {
    B.innerHTML = `<div class="two"><div><table class="stack"><thead><tr><th>WPM</th><th>Level</th><th>What it means</th></tr></thead><tbody>${D.benchmarks.map(b => `<tr><td><b>${b[0]}</b></td><td>${b[1]}</td><td>${b[2]}</td></tr>`).join('')}</tbody></table><p class="small mute">Broad, commonly cited ranges for net speed on ordinary text — not strict standards. Accuracy above 95% matters as much as speed.</p></div>
     <div class="card"><h3>WPM calculator</h3><div class="row"><label>Characters typed <input type="number" id="cC" value="1250" min="0"></label><label>Errors <input type="number" id="cE" value="10" min="0"></label><label>Seconds <input type="number" id="cS" value="300" min="1"></label></div><p class="big-char" id="cOut"></p><p class="small mute">Gross WPM = characters ÷ 5 ÷ minutes. Net WPM subtracts errors ÷ minutes.</p></div></div>`;
    const calc = () => { const c = +$('#cC').value, e = +$('#cE').value, s = +$('#cS').value || 1, m = s / 60; $('#cOut').textContent = `${(c / 5 / m).toFixed(1)} gross · ${Math.max(0, c / 5 / m - e / m).toFixed(1)} net wpm`; };
    $$('#cC,#cE,#cS').forEach(i => i.oninput = calc); calc();
  } else if (refTab === 'hardware') {
    B.innerHTML = `<h3>Form factors</h3><div class="scroll"><table class="stack"><thead><tr><th>Type</th><th>Keys</th><th>Notes</th></tr></thead><tbody>${D.formFactors.map(f => `<tr><td><b>${f[0]}</b></td><td>${f[1]}</td><td>${f[2]}</td></tr>`).join('')}</tbody></table></div>
     <div class="two mt"><div class="card"><h3>Switch types</h3><ul><li><b>Membrane / rubber dome:</b> quiet, inexpensive, mushier feel.</li><li><b>Scissor:</b> laptops and slim boards; short travel.</li><li><b>Mechanical linear:</b> smooth, no bump.</li><li><b>Mechanical tactile:</b> a bump at actuation.</li><li><b>Mechanical clicky:</b> bump plus click.</li><li><b>Optical &amp; Hall effect:</b> light or magnets; Hall effect often allows adjustable actuation.</li></ul></div>
     <div class="card"><h3>Physical standards</h3><ul><li><b>ANSI</b> (US): wide one-row Enter, long left Shift.</li><li><b>ISO</b> (Europe): tall L-shaped Enter, short left Shift with an extra key beside it.</li><li><b>JIS</b> (Japan): extra keys and a short space bar.</li></ul><p class="mute">typest's on-screen keyboard shows an ANSI shape. On ISO boards the extra key left of Z (often <kbd>&lt;</kbd> <kbd>&gt;</kbd> or <kbd>\\</kbd>) belongs to the left pinky.</p></div>
     <div class="card"><h3>Choosing a keyboard for typing</h3><ul><li>Comfort beats specs: try a few if you can.</li><li>A tenkeyless or 75% board keeps the mouse closer to your body.</li><li>Split or tented boards help if your wrists bend outward.</li><li>Lighter springs reduce fatigue for long sessions.</li></ul></div></div>`;
  } else if (refTab === 'glossary') {
    B.innerHTML = `<input type="search" id="glQ" placeholder="Search terms" aria-label="Search glossary" style="width:100%;margin-bottom:12px"><div class="scroll"><table class="stack" id="glT"></table></div>`;
    const draw = () => { const q = $('#glQ').value.toLowerCase(); $('#glT').innerHTML = `<thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody>${D.glossary.filter(g => (g[0] + g[1]).toLowerCase().includes(q)).map(g => `<tr><td><b>${esc(g[0])}</b></td><td>${esc(g[1])}</td></tr>`).join('')}</tbody>`; };
    $('#glQ').oninput = draw; draw();
  } else if (refTab === 'faq') {
    const F = [['Does typest work with my keyboard?', 'Yes. typest checks the characters you produce, so any physical keyboard and any OS layout works. Pick your layout in Preferences so the on-screen keyboard and courses match; there is also a quick layout detector.'],
     ['Where is my progress saved?', 'Only in this browser on this device. Use Progress → Export to copy a backup and Import to restore it elsewhere.'],
     ['How is WPM calculated?', 'Correct characters ÷ 5 ÷ minutes. Raw WPM counts every keystroke. Accuracy counts every mistake, even ones you corrected.'],
     ['Can I use it on a phone or tablet?', 'Yes — tap the typing area to open the on-screen keyboard. A hardware keyboard gives the best experience.'],
     ['Why is a lesson locked?', 'Lessons inside a unit unlock in order. All units are open, and the placement test suggests where to start.'],
     ['How do the games scale?', 'Every game has unlimited levels. Speed, spawn rate and word length climb with each level, and each keyboard configuration (home row, numpad, symbols, code…) has its own high score.'],
     ['Should I switch to Dvorak or Colemak?', 'Alternative layouts can feel more comfortable for some people, but most speed comes from practice and technique. Switching is a personal choice; typest supports both paths.']];
    B.innerHTML = F.map(f => `<details class="card" style="margin-bottom:10px"><summary><b>${esc(f[0])}</b></summary><p>${esc(f[1])}</p></details>`).join('');
  }
}

/* ---------- STATS ---------- */
function renderStats() {
  const t = P.tests, last = t.slice(-10), avg = k => last.length ? last.reduce((a, x) => a + x[k], 0) / last.length : 0, l = lvlOf(P.xp);
  const games = (T.GAMES || []).map(g => { const recs = Object.entries(P.games).filter(([k]) => k.startsWith(g.id + ':')); const hs = recs.reduce((m, [, v]) => Math.max(m, v.hs || 0), 0), lv = recs.reduce((m, [, v]) => Math.max(m, v.lvl || 0), 0); return [g.name, hs, lv]; });
  $('#statsBody').innerHTML = `<div class="head-row"><div><h2>Your progress</h2><p class="mute">Level ${l} · ${P.xp - xpFor(l)} / ${xpFor(l + 1) - xpFor(l)} XP to level ${l + 1}</p></div><div class="row"><button class="btn sun" id="stCert">Certificate for best test</button></div></div>
   <div class="today"><div class="stat"><b>${Math.round(best())}</b><span>best wpm</span></div><div class="stat"><b>${Math.round(avg('wpm'))}</b><span>avg wpm (last 10)</span></div><div class="stat"><b>${last.length ? avg('acc').toFixed(1) + '%' : '—'}</b><span>avg accuracy (last 10)</span></div>
    <div class="stat"><b>${t.length}</b><span>tests &amp; lessons</span></div><div class="stat"><b>${fmtTime(P.totalTime)}</b><span>time typing</span></div><div class="stat"><b>${streak()}</b><span>day streak</span></div><div class="stat"><b>${starsTotal()}</b><span>lesson stars</span></div><div class="stat"><b>${Object.keys(P.ach).length}/${ACH.length}</b><span>achievements</span></div></div>
   <h3 class="mt">Speed over time</h3><div class="chart" style="min-height:240px"><canvas id="stChart"></canvas></div>${t.length ? '' : '<p class="mute">Finish a test to start your chart.</p>'}
   <h3 class="mt">Key heatmap</h3><p class="mute small">Colour shows error rate (green is clean, red needs work); hover a key for its speed.</p><div id="heat"></div>
   <div class="two mt"><div><h3>Recent tests</h3><div class="scroll"><table class="hist"><thead><tr><th>When</th><th>Mode</th><th>WPM</th><th>Acc</th><th>Cons.</th></tr></thead><tbody>${t.slice(-12).reverse().map(x => `<tr><td>${new Date(x.d).toLocaleString(undefined, {month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'})}</td><td>${esc(x.mode)}</td><td class="n">${Math.round(x.wpm)}</td><td class="n">${x.acc}%</td><td class="n">${x.cons}%</td></tr>`).join('') || '<tr><td colspan="5" class="mute">No tests yet.</td></tr>'}</tbody></table></div>
    <h3 class="mt">Personal bests</h3><div class="scroll"><table class="hist"><tbody>${Object.entries(P.pb).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n"><b>${Math.round(v)}</b> wpm</td></tr>`).join('') || '<tr><td class="mute">None yet.</td></tr>'}</tbody></table></div></div>
    <div><h3>Game records</h3><div class="scroll"><table class="hist"><thead><tr><th>Game</th><th>High score</th><th>Best level</th></tr></thead><tbody>${games.map(g => `<tr><td>${esc(g[0])}</td><td class="n">${g[1].toLocaleString()}</td><td class="n">${g[2] || '—'}</td></tr>`).join('')}</tbody></table></div></div></div>
   <h3 class="mt">Achievements</h3><div class="ach">${ACH.map(([id, n, d]) => `<div class="${P.ach[id] ? '' : 'no'}"><i>${P.ach[id] ? '★' : '?'}</i><div><b>${esc(n)}</b><span>${esc(d)}</span></div></div>`).join('')}</div>
   <h3 class="mt">Your data</h3><p class="mute small">Downloads are not available here, so export copies your data as text you can paste into Import on another device.</p><div class="row"><button class="btn ghost" id="stExp">Copy export</button><button class="btn ghost" id="stImp">Import</button><button class="btn coral" id="stReset">Reset all progress</button></div>`;
  if (T.statsExtra) T.statsExtra($('#statsBody'));
  const cv = $('#stChart'), samples = t.slice(-60).map(x => ({wpm: x.wpm, raw: x.raw, err: 0})); if (samples.length) drawChart(cv, samples);
  const heat = $('#heat'); heat.innerHTML = kbHTML(S.layout);
  $$('.k[data-r]', heat).forEach(el => { const ch = D.layouts[S.layout].rows[el.dataset.r][0][el.dataset.c], k = P.keys[ch], K = k && (k.h + k.m) ? k : null;
    if (K) { const er = K.m / (K.h + K.m); el.style.background = `hsl(${Math.round(130 * (1 - Math.min(er * 6, 1)))} 70% 62%)`; el.style.color = '#15172b'; el.title = `${ch}: ${Math.round(keyWpm(K))} wpm · ${(100 - er * 100).toFixed(1)}% accurate · ${K.h + K.m} presses`; } });
  $('#stCert').onclick = () => { const b = t.reduce((m, x) => x.wpm > (m ? m.wpm : 0) ? x : m, null); if (!b) return toast('Finish a test first.'); certificate({wpm: b.wpm, acc: b.acc, raw: b.raw, cons: b.cons}, `${b.mode} test`); };
  $('#stExp').onclick = () => { const s = JSON.stringify({settings: S, profile: P}); navigator.clipboard?.writeText(s).then(() => toast('Export copied to clipboard'), () => modal(`<h3>Export</h3><textarea rows="8">${esc(s)}</textarea><button class="btn" data-close>Close</button>`)); };
  $('#stImp').onclick = () => { const m = modal(`<h3>Import data</h3><p class="mute small">Paste an export. This replaces your current progress.</p><textarea id="impT" rows="8"></textarea><div class="row" style="margin-top:10px"><button class="btn" id="impGo">Import</button><button class="btn ghost" data-close>Cancel</button></div>`);
    $('#impGo', m).onclick = () => { try { const d = JSON.parse($('#impT', m).value); Object.assign(S, d.settings || {}); Object.keys(P).forEach(k => delete P[k]); Object.assign(P, d.profile || {}); saveS(); saveP(); closeModal(); toast('Imported'); route(); } catch (e) { toast('That text is not a valid export.'); } }; };
  $('#stReset').onclick = () => { const m = modal(`<h3>Reset everything?</h3><p>This deletes all tests, lesson stars, game scores and achievements on this device. It cannot be undone.</p><div class="row"><button class="btn coral" id="rsGo">Delete my progress</button><button class="btn ghost" data-close>Cancel</button></div>`);
    $('#rsGo', m).onclick = () => { Object.keys(P).forEach(k => delete P[k]); Object.assign(P, PDEF()); saveP(); closeModal(); renderMe(); route(); toast('Progress reset'); }; };
}

/* ---------- PREFS ---------- */
const PREFS = [
 ['layout', 'Keyboard layout', 'Drives the on-screen keyboard, courses, trainer and games.', Object.entries(D.layouts).map(([k, v]) => [k, v.name])],
 ['lang', 'Practice language', '', Object.entries(D.langNames)],
 ['os', 'Operating system', 'For shortcut labels and modifier keys.', [['win', 'Windows / Linux'], ['mac', 'macOS']]],
 ['kbShape', 'Keyboard shape', 'How the on-screen keyboard is drawn.', [['ansi', 'ANSI (US)'], ['iso', 'ISO (Europe)'], ['ortho', 'Ortholinear'], ['split', 'Split']]],
 ['hands', 'Animated hands', 'Shows which finger to use under the keyboard.', [[true, 'Show'], [false, 'Hide']]],
 ['skin', 'Colour theme', '', [['cobalt', 'Cobalt'], ['grape', 'Grape'], ['forest', 'Forest'], ['sunset', 'Sunset'], ['ocean', 'Ocean'], ['candy', 'Candy'], ['mono', 'Mono'], ['contrast', 'High contrast'], ['custom', 'Custom (editor below)']]],
 ['font', 'Typing font', 'Atkinson Hyperlegible and Lexend are designed for readability.', [['JetBrains Mono', 'JetBrains Mono'], ['Roboto Mono', 'Roboto Mono'], ['Source Code Pro', 'Source Code Pro'], ['Fira Code', 'Fira Code'], ['Courier Prime', 'Courier Prime'], ['Atkinson Hyperlegible', 'Atkinson'], ['Lexend', 'Lexend'], ['Inter', 'Inter']]],
 ['sound', 'Typing sound', '', [['off', 'Off'], ['click', 'Click'], ['typewriter', 'Typewriter'], ['pop', 'Pop'], ['soft', 'Soft'], ['thock', 'Thock'], ['clicky', 'Clicky'], ['beep', 'Beep'], ['piano', 'Piano']]],
 ['lazy', 'Lazy accents', 'Accept e for é, n for ñ and so on.', [[false, 'Off'], [true, 'On']]],
 ['minAcc', 'Minimum accuracy', 'Fail a test that ends below this.', [[0, 'Off'], [90, '90%'], [95, '95%'], [98, '98%']]],
 ['minWpm', 'Minimum speed', 'Fail a test that ends below this.', [[0, 'Off'], [30, '30'], [50, '50'], [70, '70'], [90, '90']]],
 ['gsound', 'Game sound effects', '', [[true, 'On'], [false, 'Off']]],
 ['vol', 'Volume', '', [[.25, 'Low'], [.5, 'Medium'], [1, 'High']]],
 ['caret', 'Caret style', '', [['line', 'Line'], ['block', 'Block'], ['under', 'Underline']]],
 ['smooth', 'Smooth caret', '', [[true, 'On'], [false, 'Off']]],
 ['tsize', 'Text size', '', [[20, 'Small'], [26, 'Medium'], [32, 'Large'], [40, 'Huge']]],
 ['kb', 'On-screen keyboard (practice)', 'Lessons and the trainer always show it.', [[true, 'Show'], [false, 'Hide']]],
 ['fingers', 'Finger colours on keyboard', '', [[true, 'On'], [false, 'Off']]],
 ['stopOnError', 'Stop on error', 'Letter: you must press the right key to continue.', [['off', 'Off'], ['letter', 'Letter']]],
 ['confidence', 'Confidence mode', 'Disables Backspace.', [[false, 'Off'], [true, 'On']]],
 ['blind', 'Blind mode', 'Hide mistakes while typing.', [[false, 'Off'], [true, 'On']]],
 ['difficulty', 'Difficulty', 'Expert fails a word submitted with an error; Master fails on any error.', [['normal', 'Normal'], ['expert', 'Expert'], ['master', 'Master']]],
 ['liveWpm', 'Live WPM', '', [[true, 'Show'], [false, 'Hide']]], ['liveAcc', 'Live accuracy', '', [[true, 'Show'], [false, 'Hide']]],
 ['pace', 'Pace caret', 'A ghost caret to race. "My best run" replays your fastest run on the same text.', [['off', 'Off'], ['pb', 'My best speed'], ['avg', 'My average'], ['custom', 'Custom'], ['ghost', 'My best run (ghost)']]],
 ['sr', 'Screen-reader mode', 'Announces each word aloud through your screen reader as you reach it.', [[false, 'Off'], [true, 'On']]],
 ['motion', 'Motion', 'Turn off animations and smooth scrolling.', [['auto', 'Follow system'], ['reduce', 'Reduce']]],
 ['paceWpm', 'Custom pace speed', '', [[30, '30'], [45, '45'], [60, '60'], [80, '80'], [100, '100'], [120, '120']]],
 ['quickRestart', 'Tab to restart', 'Esc always restarts.', [[true, 'On'], [false, 'Off']]],
 ['autoIndent', 'Skip indentation in code', '', [[true, 'On'], [false, 'Off']]],
 ['gameSpeed', 'Game pace', 'Base speed for every game.', [['relaxed', 'Relaxed'], ['normal', 'Normal'], ['intense', 'Intense']]],
 ['goalWpm', 'Speed goal', 'Shown on the home page.', [[30, '30'], [40, '40'], [60, '60'], [80, '80'], [100, '100'], [120, '120'], [150, '150']]],
 ['goal', 'Daily goal', 'Minutes per day.', [[5, '5 min'], [10, '10'], [15, '15'], [30, '30'], [60, '60']]],
 ['theme', 'Appearance', '', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]]
];
const SKINS = {cobalt:['#2638d9','#5c6dff','#1a2aa8','#3a49d6','#f2365c','#ff5577'], grape:['#6b2fd6','#a37bff','#4f1fa8','#7a4fe0','#ff4f9a','#ff6fb0'], forest:['#1f7a4d','#3ad07f','#155c39','#249a5c','#ff7a3d','#ff9a5c'],
  sunset:['#d8452b','#ff7a5c','#a8301c','#d0553f','#2638d9','#7a8bff'], ocean:['#0b7fa6','#3cc4ef','#085a76','#1a90b8','#ff5c5c','#ff7b7b'], candy:['#d6307a','#ff79ad','#a8205a','#d04f88','#2638d9','#7a8bff'],
  mono:['#222222','#d6d6d6','#000000','#9a9a9a','#e0263f','#ff5a6e'], contrast:['#0000c8','#ffff00','#000070','#b0b000','#c80000','#ff4444']};
const hexRGB = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lumC = h => { const [r, g, b] = hexRGB(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const ratioC = (a, b) => { const x = lumC(a), y = lumC(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mixC = (a, b, t) => '#' + hexRGB(a).map((v, i) => Math.round(v + (hexRGB(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
function fitC(c, against, dir) { let x = c; for (let i = 0; i < 20 && ratioC(x, against) < 4.6; i++) x = mixC(x, dir < 0 ? '#000000' : '#ffffff', .08); return x; }
function applyLook() {
  const ct = S.customTheme, k = S.skin === 'custom' && ct ? [ct.co, ct.co, ct.co2 || ct.co, ct.co2 || ct.co, ct.coral, ct.coral] : SKINS[S.skin] || SKINS.cobalt, r = document.documentElement.style;
  document.documentElement.classList.toggle('nomotion', S.motion === 'reduce');
  const bgL = fitC(k[0], '#ffffff', -1), bgD = fitC(k[3], '#ffffff', -1), txD = fitC(k[1], '#151936', 1);
  r.setProperty('--co', `light-dark(${bgL},${bgD})`); r.setProperty('--co2', `light-dark(${mixC(bgL, '#000000', .3)},${mixC(bgD, '#000000', .3)})`); r.setProperty('--cot', `light-dark(${bgL},${txD})`); r.setProperty('--coral', `light-dark(${k[4]},${k[5]})`);
  if (S.font && S.font !== 'JetBrains Mono' && !document.querySelector(`link[data-font="${S.font}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.font = S.font; l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(S.font)}:wght@400;600&display=swap`; document.head.appendChild(l); }
  r.setProperty('--tfont', `'${S.font || 'JetBrains Mono'}', 'JetBrains Mono', monospace`);
}
function applyTheme() { applyLook(); if (S.theme === 'auto') { if (!document.documentElement.dataset.viewerTheme) document.documentElement.removeAttribute('data-theme'); } else document.documentElement.dataset.theme = S.theme; }
function renderPrefs() {
  $('#prefsBody').innerHTML = `<div class="pref"><b>Your name</b><span>Printed on certificates.</span><input type="text" id="pName" value="${esc(S.name)}" maxlength="40" placeholder="Name"></div>
   <div class="pref"><b>Detect my layout</b><span>Press a few keys and typest picks the matching layout.</span><button class="btn ghost" id="pDetect">Detect layout</button></div>`
   + PREFS.map(([k, n, d, opts]) => `<div class="pref"><b>${n}</b>${d ? `<span>${d}</span>` : ''}<div class="seg">${opts.map(([v, l]) => `<button data-k="${k}" data-v='${JSON.stringify(v)}' class="${S[k] === v ? 'on' : ''}">${esc(l)}</button>`).join('')}</div></div>`).join('');
  $$('#prefsBody [data-k]').forEach(b => b.onclick = () => { S[b.dataset.k] = JSON.parse(b.dataset.v); saveS(); applyTheme(); renderPrefs(); if (b.dataset.k === 'sound') snd('key'); });
  $('#pName').onchange = e => { S.name = e.target.value.trim(); saveS(); toast('Saved'); };
  $('#pDetect').onclick = detectLayout;
  if (T.prefsExtra) T.prefsExtra($('#prefsBody'));
}
async function detectLayout() {
  try { if (navigator.keyboard && navigator.keyboard.getLayoutMap) { const m = await navigator.keyboard.getLayoutMap(); const top = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY'].map(c => m.get(c) || '').join('');
    const hit = Object.entries(D.layouts).find(([, l]) => l.rows[1][0].slice(0, 6) === top && (l.rows[2][0].slice(0, 4) === ['KeyA', 'KeyS', 'KeyD', 'KeyF'].map(c => m.get(c) || '').join(''))); if (hit) { S.layout = hit[0]; saveS(); toast(`Detected ${hit[1].name}`); return route(); } } } catch (e) {}
  detectManual(); }
function detectManual() {
  const m = modal(`<h3>Detect layout</h3><p>Without looking at the labels, press the <b>first six keys of the top letter row</b>, starting with the key right of Tab.</p><p class="big-char" id="dtOut">_ _ _ _ _ _</p><button class="btn ghost" data-close>Cancel</button>`);
  let got = '';
  T.modalKey = e => { if (e.key.length !== 1) return; e.preventDefault(); got += e.key.toLowerCase(); $('#dtOut', m).textContent = (got + '______').slice(0, 6).split('').join(' ');
    if (got.length >= 6) { T.modalKey = null; const hit = Object.entries(D.layouts).find(([, l]) => l.rows[1][0].slice(0, 6) === got.slice(0, 6));
      if (hit) { S.layout = hit[0]; saveS(); closeModal(); toast(`Detected ${hit[1].name}`); route(); } else { $('#dtOut', m).textContent = `“${got}” — not a built-in layout. typest will still check your characters; choose the closest layout manually.`; } } };
}

/* ---------- boot ---------- */
if (document.documentElement.dataset.theme) document.documentElement.dataset.viewerTheme = '1';
applyTheme(); renderMe();
Object.assign(T, {applyLook, PR, renderPractice, startPractice, Typer, showResults, recordTest, course, lessonId, starsFor, startLesson, PDEF, PROF, switchProfile, handsHTML, kbNext, renderMe, fmtTime, streak, best, lvlOf, xpFor, withSeed, keyWpm, CODES, ACH, drawChart, certificate, speak, renderStats, renderPrefs, renderRef, trainerOrder, getStars, pickQuote, funText, $, $$, esc, rnd, clamp, shuffle, store, S, P, saveS, saveP, snd, tone, noise, addXP, addTime, toast, modal, closeModal, checkAch, kbHTML, numpadHTML, lmap, langWords, genWords, pseudo, wordsFrom, pickWord, isLetter, cssColor, today, show, route, stopActive, trackKey, rngSet: f => rng = f, rng: () => rng()});
T.active = null; T.activeGame = null;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', route); else setTimeout(route, 0);
}
