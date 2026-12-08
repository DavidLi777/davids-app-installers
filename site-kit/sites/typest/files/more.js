/* typest — more: shop & coins, story mode, shortcut press training, kids mode, insights */
{
const {$, $$, esc, S, P, store, saveP, saveS, toast, snd, Typer} = T;
const D = T.data;

/* ---------- kids word list ---------- */
D.words.kids = 'cat dog sun fun run hat bat map cup red big pig hop top mom dad yes no up go we me see the and you can play jump look come here like ball tree fish bird book cake milk star moon rain snow frog duck bear lion kite boat park home toys game blue pink green happy funny jump sing read draw help kind good nice best play rock sock bus car van egg hen fox owl bee ant'.split(' ');
D.langNames.kids = 'Word list: kids';

/* ---------- coins & shop ---------- */
P.spent = P.spent || 0; P.owned = P.owned || {}; P.equip = P.equip || {};
const coins = () => Math.max(0, Math.floor(P.xp / 4) - (P.spent || 0));
const SHOP = [
 ['caret', 'Caret colours', [['coral', 'Coral', 0, '#f2365c'], ['sun', 'Sunshine', 100, '#f2b632'], ['mint', 'Mint', 150, '#1fbf8a'], ['sky', 'Sky', 150, '#2f9be0'], ['violet', 'Violet', 200, '#8a5cf6'], ['rainbow', 'Rainbow', 600, 'rainbow']]],
 ['cap', 'Keycap sets', [['default', 'Classic', 0, ''], ['midnight', 'Midnight', 200, 'light-dark(#2b2f55,#0b0d1f)|#fff'], ['mint', 'Mint', 200, 'light-dark(#d8f5e8,#17402f)|'], ['peach', 'Peach', 200, 'light-dark(#ffe1d1,#4d2a1c)|'], ['lavender', 'Lavender', 250, 'light-dark(#e7defd,#2f2557)|'], ['retro', 'Retro beige', 300, 'light-dark(#ece3cf,#4a4335)|']]],
 ['car', 'Race cars', [['coral', 'Coral', 0, '#ff5577'], ['sun', 'Yellow', 80, '#ffcf3d'], ['mint', 'Mint', 80, '#3ad07f'], ['violet', 'Violet', 120, '#a37bff'], ['black', 'Stealth', 150, '#2a2a2a'], ['gold', 'Gold', 500, '#d4a017']]],
 ['title', 'Titles', [['typist', 'Typist', 0, 'Typist'], ['swift', 'Swift Fingers', 150, 'Swift Fingers'], ['hero', 'Home-row Hero', 150, 'Home-row Hero'], ['smith', 'Keysmith', 300, 'Keysmith'], ['demon', 'Speed Demon', 500, 'Speed Demon'], ['gm', 'Grandmaster', 1000, 'Grandmaster']]],
 ['fx', 'Celebrations', [['none', 'None', 0, ''], ['confetti', 'Confetti on records', 250, 'confetti'], ['fireworks', 'Fireworks on records', 400, 'fireworks']]]
];
const item = (cat, id) => { const c = SHOP.find(s => s[0] === cat); return c && c[2].find(i => i[0] === id); };
const eq = cat => P.equip[cat] || SHOP.find(s => s[0] === cat)[2][0][0];
function applyCosmetics() {
  const r = document.documentElement.style, ca = item('caret', eq('caret'));
  r.setProperty('--caretc', ca && ca[3] !== 'rainbow' ? ca[3] : 'var(--coral)'); document.body.classList.toggle('caret-rainbow', ca && ca[3] === 'rainbow');
  const cp = item('cap', eq('cap')); if (cp && cp[3]) { const [bg, fg] = cp[3].split('|'); r.setProperty('--cap', bg); fg ? r.setProperty('--capink', fg) : r.removeProperty('--capink'); } else { r.removeProperty('--cap'); r.removeProperty('--capink'); }
}
T.carColor = () => (item('car', eq('car')) || [])[3];
T.meExtra = () => { const t = item('title', eq('title')); return `<span class="coins" title="Coins: earn them by practising">${coins()} coins</span>${t && t[0] !== 'typist' ? `<span class="ttl">${esc(t[3])}</span>` : ''}`; };
T.celebrate = () => { const fx = eq('fx'); if (fx === 'none') return; const cv = document.createElement('canvas'); cv.className = 'fxc'; document.body.appendChild(cv); const g = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight;
  const ps = Array.from({length: fx === 'fireworks' ? 160 : 120}, (_, i) => { const burst = fx === 'fireworks', cx = burst ? W * (.25 + .5 * (i % 3) / 2) : Math.random() * W, cy = burst ? H * .35 : -10, a = Math.random() * 7, s = burst ? 3 + Math.random() * 5 : 1 + Math.random() * 3;
    return {x: cx, y: cy, vx: burst ? Math.cos(a) * s : (Math.random() - .5) * 2, vy: burst ? Math.sin(a) * s : 2 + Math.random() * 3, c: `hsl(${Math.random() * 360},90%,60%)`, l: 1}; });
  let t = 0; const step = () => { g.clearRect(0, 0, W, H); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .06; p.l -= .008; g.globalAlpha = Math.max(0, p.l); g.fillStyle = p.c; g.fillRect(p.x, p.y, 6, 6); }); if (++t < 150) requestAnimationFrame(step); else cv.remove(); }; step(); };
function shopHTML() {
  return `<h3 class="mt">Shop</h3><p class="mute small">You have <b>${coins()} coins</b>. Every 4 XP earns a coin — from tests, lessons, programs, games and achievements.</p>
   ${SHOP.map(([cat, name, items]) => `<p style="margin:14px 0 6px"><b>${name}</b></p><div class="shop">${items.map(([id, lab, price, val]) => { const own = price === 0 || P.owned[cat + ':' + id], on = eq(cat) === id;
     const sw = cat === 'caret' ? `<i class="sw" style="background:${val === 'rainbow' ? 'linear-gradient(90deg,#f2365c,#f2b632,#1fbf8a,#2f9be0,#8a5cf6)' : val}"></i>` : cat === 'car' ? `<i class="sw" style="background:${val}"></i>` : cat === 'cap' ? `<i class="sw" style="background:${val ? val.split('|')[0] : 'var(--cap)'};border:1px solid var(--line)"></i>` : '';
     return `<button class="si ${on ? 'on' : ''}" data-cat="${cat}" data-id="${id}" data-price="${price}">${sw}<b>${esc(lab)}</b><span>${on ? 'Equipped' : own ? 'Equip' : price + ' coins'}</span></button>`; }).join('')}</div>`).join('')}`;
}
function bindShop(host) {
  $$('.si', host).forEach(b => b.onclick = () => { const {cat, id} = b.dataset, price = +b.dataset.price, key = cat + ':' + id;
    if (price > 0 && !P.owned[key]) { if (coins() < price) return toast(`You need ${price - coins()} more coins`); P.spent += price; P.owned[key] = 1; snd('ok'); toast(`Bought ${item(cat, id)[1]}`); }
    P.equip[cat] = id; saveP(); applyCosmetics(); T.renderMe(); const sh = host.querySelector('#shopBox'); sh.innerHTML = shopHTML(); bindShop(host); });
}

/* ---------- insights ---------- */
function insightsHTML() {
  const t = P.tests; if (t.length < 3) return '';
  const byHour = {}; t.forEach(x => { const h = new Date(x.d).getHours(); (byHour[h] = byHour[h] || []).push(x.wpm); });
  const hours = Object.entries(byHour).filter(([, a]) => a.length >= 2).map(([h, a]) => [+h, a.reduce((s, v) => s + v, 0) / a.length]).sort((a, b) => b[1] - a[1]);
  const byMode = {}; t.forEach(x => { (byMode[x.mode] = byMode[x.mode] || []).push(x); });
  const modes = Object.entries(byMode).map(([m, a]) => [m, a.length, a.reduce((s, x) => s + x.wpm, 0) / a.length, a.reduce((s, x) => s + x.acc, 0) / a.length]).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const first = t.slice(0, 10), last = t.slice(-10), av = (a, k) => a.reduce((s, x) => s + x[k], 0) / a.length;
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('').map(c => [c, T.keyWpm(P.keys[c])]).filter(x => x[1] > 0), mx = Math.max(1, ...letters.map(x => x[1]));
  const hr = h => new Date(2000, 0, 1, h).toLocaleTimeString(undefined, {hour: 'numeric'});
  return `<h3 class="mt">Insights</h3><div class="two"><div class="card"><p><b>Progress:</b> your first ${first.length} tests averaged ${Math.round(av(first, 'wpm'))} wpm at ${av(first, 'acc').toFixed(1)}%; your latest ${last.length} average <b>${Math.round(av(last, 'wpm'))} wpm</b> at ${av(last, 'acc').toFixed(1)}% (${av(last, 'wpm') >= av(first, 'wpm') ? '+' : ''}${Math.round(av(last, 'wpm') - av(first, 'wpm'))} wpm).</p>
    ${hours.length ? `<p><b>Best time of day:</b> around ${hr(hours[0][0])} (${Math.round(hours[0][1])} wpm average)${hours.length > 1 ? `; slowest around ${hr(hours[hours.length - 1][0])}` : ''}.</p>` : ''}
    <table class="hist"><thead><tr><th>Mode</th><th>Runs</th><th>Avg wpm</th><th>Avg acc</th></tr></thead><tbody>${modes.map(m => `<tr><td>${esc(m[0])}</td><td class="n">${m[1]}</td><td class="n">${Math.round(m[2])}</td><td class="n">${m[3].toFixed(1)}%</td></tr>`).join('')}</tbody></table></div>
    <div class="card"><b>Speed per letter</b><div class="bars">${letters.map(([c, w]) => `<div><span>${esc(c)}</span><i style="width:${w / mx * 100}%"></i><em>${Math.round(w)}</em></div>`).join('') || '<p class="mute">Type more to see per-letter speed.</p>'}</div></div></div>`;
}
const prevStats = T.statsExtra;
T.statsExtra = body => { prevStats && prevStats(body); const ach = [...body.querySelectorAll('h3')].find(h => h.textContent === 'Achievements');
  const wrap = document.createElement('div'); wrap.innerHTML = insightsHTML() + `<div id="shopBox">${shopHTML()}</div>`; (ach ? ach.parentNode.insertBefore(wrap, ach) : body.appendChild(wrap)); bindShop(wrap); };

/* ---------- kids preset in preferences ---------- */
const prevPrefs = T.prefsExtra;
T.prefsExtra = body => { prevPrefs && prevPrefs(body);
  body.insertAdjacentHTML('afterbegin', `<div class="pref"><b>Kids mode</b><span>Big text, simple words, gentle game pace, cheerful colours and sounds.</span><div class="row"><button class="btn sm" id="kidsOn">Turn on</button><button class="btn sm ghost" id="kidsOff">Back to standard</button></div></div>`);
  $('#kidsOn').onclick = () => { Object.assign(S, {lang: 'kids', tsize: 40, sound: 'pop', skin: 'candy', gameSpeed: 'relaxed', hands: true, fingers: true, difficulty: 'normal'}); saveS(); location.reload(); };
  $('#kidsOff').onclick = () => { Object.assign(S, {lang: 'english', tsize: 26, sound: 'click', skin: 'cobalt', gameSpeed: 'normal'}); saveS(); location.reload(); };
};

/* ---------- shortcut press training (inside Shortcut Quiz) ---------- */
const QG = T.GAMES.find(g => g.id === 'shortcut');
if (QG) {
  const Q = QG.cls, RESERVED = /^(ctrl\+(shift\+)?[wtn]|ctrl\+(shift\+)?tab|alt\+f4|f11|f12|ctrl\+shift\+(i|esc|j)|meta\+(shift\+)?[wtnql]|meta\+alt\+(i|esc)|ctrl\+meta\+[qf]|meta\+(space|tab)|alt\+tab)$/;
  const MODS = {ctrl: 'ctrl', cmd: 'meta', option: 'alt', alt: 'alt', shift: 'shift', win: 'win'};
  const norm = s => { const parts = s.toLowerCase().replace(/\s+/g, '').split('+'); let key = parts.pop(); if (key === '' && parts[parts.length - 1] === '') { parts.pop(); key = '+'; }
    const m = [...new Set(parts.map(p => MODS[p] || p))].sort(); return [...m, key].join('+'); };
  const CODEKEY = {Slash: '/', Backquote: '`', Period: '.', Comma: ',', Semicolon: ';', Equal: '=', Minus: '-', BracketLeft: '[', BracketRight: ']', Quote: "'", Backslash: '\\'};
  const fromEvent = e => { const m = []; if (e.altKey) m.push('alt'); if (e.ctrlKey) m.push('ctrl'); if (e.metaKey) m.push('meta'); if (e.shiftKey) m.push('shift');
    let k = e.code.startsWith('Key') ? e.code.slice(3).toLowerCase() : e.code.startsWith('Digit') ? e.code.slice(5) : CODEKEY[e.code] || e.key.toLowerCase(); if (k === 'arrowleft') k = '←'; if (k === 'arrowright') k = '→'; if (k === 'arrowup') k = '↑'; if (k === 'arrowdown') k = '↓'; if (k === 'delete' && S.os === 'mac') k = 'delete';
    return [...m.sort(), k].join('+'); };
  const pressable = (os, cat) => D.shortcuts.filter(s => (!cat || s[0] === cat) && s[0] !== 'System' && s[os] && !/ \/ | or |…|click|\(|esc/i.test(s[os]) && !RESERVED.test(norm(s[os])));
  const isSeq = a => !a.includes('+') && !/^(f\d+|home|end|tab|enter|esc|delete|backspace)$/i.test(a);
  const ask0 = Q.prototype.ask, draw0 = Q.prototype.draw, key0 = Q.prototype.key;
  Q.prototype.ask = function () { ask0.call(this); this.press = null;
    if (this.level >= 2 && Math.random() < .5) { const os = S.os === 'mac' ? 3 : 2, c = pressable(os, this.cfg.cat); if (c.length) { const q = T.rnd(c), a = q[os]; this.q = q; this.press = {a, want: isSeq(a) ? a : norm(a), seq: isSeq(a), typed: ''}; } } };
  Q.prototype.rawKey = function (e) { if (!this.press || this.press.seq || this.wait > 0) return false; if (['Control', 'Shift', 'Alt', 'Meta', 'OS'].includes(e.key)) return true;
    const got = fromEvent(e); this.press.got = got; if (got === this.press.want) this.right_(); else if (e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1) this.wrong_(); return true; };
  Q.prototype.key = function (ch) { if (!this.press) return key0.call(this, ch); if (!this.press.seq || this.wait > 0) return;
    this.press.typed += ch; if (this.press.typed === this.press.want) this.right_(); else if (!this.press.want.startsWith(this.press.typed)) this.wrong_(); };
  Q.prototype.right_ = function () { this.good += 5; this.combo++; this.best = Math.max(this.best, this.combo); const v = this.add(Math.round(70 * this.level + this.tl * 25)); this.pop('+' + v, 480, 120); snd('ok'); this.res = 1; this.wait = .8; if (++this.right % 5 === 0) this.levelUp(); };
  Q.prototype.wrong_ = function () { this.bad++; this.res = 0; this.wait = 2; this.hurt(); };
  Q.prototype.draw = function (g) { if (!this.press) return draw0.call(this, g); const {txt, rr, SUN, CORAL, MONO, VW} = T.G;
    g.fillStyle = '#15172b'; g.fillRect(0, 0, 960, 540); txt(g, `${this.q[0]} · press it for real`, VW / 2, 92, 15, '#9aa0c8', 'center', 600); txt(g, this.q[1], VW / 2, 150, 38, '#fff', 'center', 800);
    txt(g, this.press.seq ? 'Type the key sequence' : `Press the shortcut on your keyboard (${S.os === 'mac' ? 'macOS' : 'Windows / Linux'})`, VW / 2, 200, 15, '#9aa0c8', 'center', 500);
    rr(g, VW / 2 - 260, 250, 520, 100, 18); g.fillStyle = this.res === 1 ? '#2f9e5b' : this.res === 0 ? CORAL : '#232a5c'; g.fill();
    txt(g, this.res !== null ? this.press.a : this.press.seq ? (this.press.typed || '…') : (this.press.got ? this.press.got.replace(/meta/g, S.os === 'mac' ? 'cmd' : 'win') : '…'), VW / 2, 300, 30, '#fff', 'center', 700, MONO);
    if (this.res === 0) txt(g, `Answer: ${this.press.a}`, VW / 2, 390, 20, SUN, 'center', 700, MONO);
    rr(g, VW / 2 - 200, 446, 400, 8, 4); g.fillStyle = 'rgba(255,255,255,.15)'; g.fill(); rr(g, VW / 2 - 200, 446, 400 * Math.max(0, this.tl / this.tmax), 8, 4); g.fillStyle = SUN; g.fill(); };
  QG.d = 'Learn 90+ shortcuts for your OS: pick the right one, then from level 2 press real key combos and type Vim commands for real.';
}

/* ---------- STORY MODE ---------- */
const STORY = [
 ['The silent lighthouse', 'On the night the lighthouse went dark, Mira climbed the spiral stairs with a lantern and found the old keeper asleep beside a strange machine. It had a hundred worn keys and a brass plate that read: type true, and the light returns. She rested her fingers on the middle row, took a breath, and began.'],
 ['Home row', 'Each key she pressed sent a small spark up the glass. The keeper woke and smiled. Keep your fingers home, he said, and let them travel only as far as they must. The beam flickered across the waves, found a fishing boat lost in the fog, and guided it gently back toward the harbor.'],
 ['The storm', 'Near midnight the storm arrived. Rain hammered the windows, and the wind tried to pull the door from its hinges. Mira kept typing, steady and calm, while the keeper read the old logbook aloud. When she slowed, the light dimmed; when she found her rhythm, it blazed across the black water.'],
 ['A message from the sea', 'A ship answered with flashes of its own: long, short, short, long. The keeper translated each signal, and Mira typed the replies as fast as she could. Fuel low. Rudder damaged. Seven sailors aboard. Hold your course, she wrote. Follow the beam. We will light the way home.'],
 ['Numbers in the dark', 'To guide the ship past the rocks, they needed exact bearings. The keeper called out coordinates, and Mira typed them without looking down: 47.218 north, 3.591 west, depth 14 meters, wind 35 knots. One wrong digit could send the sailors onto the reef, so she checked every number twice.'],
 ['The broken key', 'At two in the morning the letter E jammed. Mira gasped, but the keeper only laughed. A good typist adapts, he said, prying the key loose with a pocketknife. While he worked, she typed every word without it, inventing new phrases, until the key clicked back into place and the beam grew bright again.'],
 ['Symbols and secrets', 'Behind a loose panel they found the builder\'s notes, full of curious marks: brackets, ampersands, carets, and slashes. The machine accepted them all. As Mira typed {beam} & [lens] = light^2, a second lamp awoke at the very top of the tower and swept the sky in a slow green circle.'],
 ['The race against dawn', 'The ship was close now, but the tide was falling fast. If it did not cross the sandbar before sunrise, it would run aground. Mira typed faster than she ever had, words pouring from her fingertips, the keeper counting the minutes aloud as the dark horizon slowly turned grey.'],
 ['Safe harbor', 'With a final shuddering groan, the ship slid over the sandbar and into the calm harbor. The sailors cheered from the deck, and bells rang across the sleeping village. Mira lifted her hands from the keys for the first time in hours. They were tired, and steady, and they were hers.'],
 ['The new keeper', 'In the morning the old keeper handed her a small brass key. The lighthouse needs someone who types true, he said. Every night since, Mira has climbed the stairs, rested her fingers on the home row, and sent the beam out across the water for anyone who might be lost and looking for the way home.']
];
P.story = P.story || {};
T.views = T.views || {};
T.views.story = function () {
  const B = $('#storyBody'); T.active = null;
  B.innerHTML = `<div class="head-row"><div><h2>Story mode: The Keykeeper</h2><p class="mute">An original ten-chapter adventure. Type each chapter to light the lighthouse and unlock the next. Two stars need 95% accuracy; three need 98% and 40 wpm.</p></div></div>
    <div class="chapters">${STORY.map(([t], i) => { const s = P.story[i] || 0, lock = i > 0 && !P.story[i - 1]; return `<button class="chap ${lock ? 'locked' : ''} ${s ? 'done' : ''}" data-i="${i}" style="--h:${210 + i * 14}"><svg viewBox="0 0 120 60" aria-hidden="true"><rect width="120" height="60" fill="hsl(${220 - i * 6},55%,${18 + i * 4}%)"/><path d="M0 46 Q30 40 60 46 T120 46 V60 H0z" fill="hsl(210,60%,${24 + i * 3}%)"/><polygon points="80,46 86,14 92,46" fill="#e8ebff"/><rect x="83" y="10" width="6" height="6" fill="${s ? '#ffcf3d' : '#555a80'}"/>${s ? '<polygon points="89,13 120,4 120,22" fill="rgba(255,207,61,.35)"/>' : ''}</svg><b>${i + 1}. ${esc(t)}</b><span class="st">${'<i>★</i>'.repeat(s)}${'★'.repeat(3 - s)}</span></button>`; }).join('')}</div><div id="storyHost"></div>`;
  $$('.chap', B).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (b.classList.contains('locked')) return toast('Finish the previous chapter first'); chapter(i); });
};
function chapter(i) {
  const [title, text] = STORY[i], host = $('#storyHost');
  host.innerHTML = `<h3 class="mt">Chapter ${i + 1}: ${esc(title)}</h3><div id="stT"></div>`;
  const ty = new Typer($('#stT'), {text, key: 'story', kb: S.kb, onDone: (res, me) => {
    T.recordTest(res, 'story'); const s = res.failed ? 0 : res.acc >= 98 && res.wpm >= 40 ? 3 : res.acc >= 95 ? 2 : res.acc >= 85 ? 1 : 0;
    if (s > (P.story[i] || 0)) { T.addXP((s - (P.story[i] || 0)) * 20); P.story[i] = s; saveP(); } s ? snd('ok') : snd('err');
    const next = () => i + 1 < STORY.length ? (T.views.story(), chapter(i + 1)) : T.views.story(); me.o.onEnter = s ? next : () => me.restart();
    T.showResults(me.res, res, {title: s ? (i === STORY.length - 1 ? 'The end — you are the new keeper' : 'The light grows brighter') : 'The light flickers — try again', stars: s, note: s ? 'Press Enter for the next chapter.' : 'Reach 85% accuracy to continue the story.',
      buttons: [s && i + 1 < STORY.length ? {label: 'Next chapter', fn: next} : null, {label: 'Retry', cls: 'ghost', fn: () => me.restart()}, {label: 'All chapters', cls: 'ghost', fn: () => T.views.story()}].filter(Boolean)});
  }});
  T.active = ty; host.scrollIntoView({behavior: 'smooth', block: 'start'});
}

/* ---------- boot ---------- */
applyCosmetics(); T.renderMe();
}
