/* typest — games: framework + 14 games with infinite levels */
{
const {$, esc, S, P, saveP, snd, tone, addXP, toast, checkAch} = T;
const D = T.data, VW = 960, VH = 540, R = Math.random;
const pick = a => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const MONO = '"JetBrains Mono", monospace', SUN = '#ffcf3d', CORAL = '#ff5577', CO = '#5c6dff';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const txt = (g, s, x, y, size, col, align = 'center', w = 600, font = 'Rubik, system-ui, sans-serif') => { g.font = `${w} ${size}px ${font}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };

/* ---------- keyboard configurations ---------- */
const CONFIGS = [['words', 'Common words'], ['home', 'Home row'], ['homeTop', 'Home + top rows'], ['letters', 'All letters'], ['left', 'Left hand only'], ['right', 'Right hand only'],
  ['top', 'Top row only'], ['bottom', 'Bottom row only'], ['accents', 'Accented letters'], ['bigrams', 'Bigrams & trigrams'], ['kids', 'Kids words'], ['caps', 'Capitals & case'], ['punct', 'Punctuation'], ['numrow', 'Number row'], ['numpad', 'Numpad'], ['symbols', 'Symbols'], ['code', 'Code'], ['lang', 'Practice language']];
function makePool(cfg) {
  const L = D.layouts[S.layout] || D.layouts.qwerty, FM = D.fingerMap;
  const lc = (rows, hand) => { const o = []; rows.forEach(r => [...L.rows[r][0]].forEach((c, i) => { const f = FM[r][i]; if ((hand === 'L' && f > 3) || (hand === 'R' && f < 4)) return; if (T.isLetter(c)) o.push(c); })); return o; };
  const wordsOf = list => { const by = {}; list.forEach(w => (by[w.length] || (by[w.length] = [])).push(w));
    return lvl => { const mx = Math.min(12, 3 + Math.floor(lvl * .7)), mn = Math.min(mx, 2 + Math.floor(lvl / 4)); const c = []; for (let l = mn; l <= mx; l++) if (by[l]) c.push(...by[l]); return pick(c.length ? c : list); }; };
  const fromSet = set => { const real = [...new Set(D.words.english.filter(w => [...w].every(c => set.includes(c))))], wr = real.length >= 8 ? wordsOf(real) : null;
    return lvl => wr && R() < .7 ? wr(lvl) : T.pseudo(set, Math.min(8, 2 + Math.floor(R() * (1 + lvl / 2)))); };
  let chars, word; const eng = wordsOf(D.words.english);
  switch (cfg) {
    case 'home': chars = lc([2]); word = fromSet(chars); break;
    case 'homeTop': chars = lc([1, 2]); word = fromSet(chars); break;
    case 'letters': chars = lc([1, 2, 3]); word = fromSet(chars); break;
    case 'left': chars = lc([1, 2, 3], 'L'); word = fromSet(chars); break;
    case 'right': chars = lc([1, 2, 3], 'R'); word = fromSet(chars); break;
    case 'top': chars = lc([1]); word = fromSet(chars); break;
    case 'bottom': chars = lc([3]); word = fromSet(chars); break;
    case 'accents': { const ac = Object.values(D.words).flat().filter(w => /[^\x00-\x7f]/.test(w) && !/[а-яё]/i.test(w)); chars = [...new Set(ac.join('').split('').filter(c => /[^\x00-\x7f]/.test(c) && T.isLetter(c)))]; word = lvl => pick(ac.filter(w => w.length <= 3 + lvl) .concat(ac).slice(0, 400)); } break;
    case 'bigrams': { const G = ['th','he','in','er','an','re','on','at','en','nd','ti','es','or','te','of','ed','is','it','al','ar','st','to','nt','ng','the','and','ing','ion','tio','ent','ati','for','her','ter','hat','tha','ere','ate','his','con']; chars = [...'etaoinshr']; word = lvl => lvl < 4 ? pick(G) : pick(G) + pick(G); } break;
    case 'kids': { const list = D.words.kids || D.words.english.filter(w => w.length <= 4); word = wordsOf(list); chars = [...'abcdefghijklmnopqrstuvwxyz']; } break;
    case 'caps': chars = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']; word = lvl => { const x = eng(lvl); return R() < .5 ? x[0].toUpperCase() + x.slice(1) : R() < .5 ? x.toUpperCase() : [...x].map(c => R() < .4 ? c.toUpperCase() : c).join(''); }; break;
    case 'punct': chars = [...'.,;:\'"!?-()']; word = lvl => { const x = eng(Math.max(1, lvl - 2)); return pick([x + pick(['.', ',', '!', '?', ';', ':']), `"${x}"`, `(${x})`, x + "'s", x + '-' + eng(1)]); }; break;
    case 'numrow': chars = [...'1234567890']; word = lvl => T.pseudo(chars, Math.min(8, 1 + Math.floor(R() * (1 + lvl / 2)))); break;
    case 'numpad': chars = [...'0123456789']; word = lvl => { let s = T.pseudo(chars, Math.min(7, 1 + Math.floor(R() * (1 + lvl / 2)))); if (lvl > 3 && R() < .4) s += pick(['+', '-', '*', '/', '.']) + T.pseudo(chars, ri(1, 3)); return s; }; break;
    case 'symbols': chars = [...'!@#$%^&*()-_=+[]{};:\'",.<>/?\\|`~']; word = lvl => T.pseudo(chars, Math.min(6, 1 + Math.floor(R() * (1 + lvl / 3)))); break;
    case 'code': chars = [...'(){}[];=<>+-*/&|!.']; word = () => pick(D.codeTokens); break;
    case 'lang': { const list = D.words[S.lang] || D.words.english; word = wordsOf(list); chars = [...new Set(list.join('').toLowerCase())].filter(T.isLetter); } break;
    default: word = eng; chars = [...'abcdefghijklmnopqrstuvwxyz'];
  }
  if (!chars.length) chars = [...'asdfjkl'];
  return {word, chars, ch: () => pick(chars)};
}

/* ---------- base game ---------- */
class Game {
  constructor(cfg) {
    this.cfg = cfg; this.pool = makePool(cfg.cfg); this.level = cfg.start || 1; this.score = 0; this.lives = 3; this.combo = 0; this.best = 0; this.good = 0; this.bad = 0; this.t = 0;
    this.parts = []; this.floats = []; this.shakeT = 0; this.lock = null; this.sp = {relaxed:.72, normal:1, intense:1.3}[S.gameSpeed] || 1; this.banner = null; this.over = false;
    this.init(); this.maxLives = this.lives; this.say(`Level ${this.level}`);
  }
  init() {} update() {} draw() {} key() {}
  get wpm() { return this.t > 2 ? this.good / 5 / (this.t / 60) : 0; }
  get acc() { return this.good + this.bad ? this.good / (this.good + this.bad) * 100 : 100; }
  step(dt) {
    this.t += dt; this.update(dt);
    this.parts = this.parts.filter(p => (p.life -= dt) > 0); this.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav ?? 300) * dt; });
    this.floats = this.floats.filter(f => (f.life -= dt) > 0); this.floats.forEach(f => f.y -= 40 * dt);
    if (this.banner && (this.banner.life -= dt) <= 0) this.banner = null; if (this.shakeT > 0) this.shakeT -= dt;
  }
  render(g) {
    g.save(); if (this.shakeT > 0) g.translate((R() - .5) * 14 * this.shakeT, (R() - .5) * 14 * this.shakeT);
    this.draw(g);
    this.parts.forEach(p => { g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    this.floats.forEach(f => { g.globalAlpha = Math.min(1, f.life * 1.5); txt(g, f.text, f.x, f.y, f.size || 20, f.col || SUN, 'center', 800); }); g.globalAlpha = 1;
    g.restore(); this.hud(g);
    if (this.banner) { const a = Math.min(1, this.banner.life * 2); g.globalAlpha = a; rr(g, VW / 2 - 170, VH / 2 - 40, 340, 80, 18); g.fillStyle = 'rgba(10,12,40,.75)'; g.fill(); txt(g, this.banner.text, VW / 2, VH / 2, 40, SUN, 'center', 800); g.globalAlpha = 1; }
  }
  hud(g) {
    rr(g, 10, 10, 250, 40, 12); g.fillStyle = 'rgba(8,10,34,.6)'; g.fill();
    txt(g, this.score.toLocaleString(), 24, 30, 22, '#fff', 'left', 800); txt(g, `LV ${this.level}`, 200, 30, 16, SUN, 'center', 800);
    for (let i = 0; i < this.maxLives; i++) this.heart(g, VW - 30 - i * 30, 30, i < this.lives);
    if (this.combo > 2) txt(g, `${this.combo}× combo`, VW / 2, 30, 18, CORAL, 'center', 800);
    txt(g, `${Math.round(this.wpm)} wpm · ${Math.round(this.acc)}%`, VW - 20, VH - 16, 13, 'rgba(255,255,255,.7)', 'right', 500);
  }
  heart(g, x, y, on) { g.fillStyle = on ? CORAL : 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x, y + 8); g.bezierCurveTo(x - 14, y - 2, x - 8, y - 14, x, y - 5); g.bezierCurveTo(x + 8, y - 14, x + 14, y - 2, x, y + 8); g.fill(); }
  burst(x, y, col, n = 16, sp = 220, r = 3) { for (let i = 0; i < n; i++) { const a = R() * 7, s = sp * (.3 + R()); this.parts.push({x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .5 + R() * .5, col, r: r * (.5 + R())}); } }
  pop(text, x, y, col, size) { this.floats.push({text, x, y, col, size, life: 1}); }
  say(text) { this.banner = {text, life: 1.6}; }
  hurt() { this.lives--; this.combo = 0; this.shakeT = .4; snd('boom'); if (this.lives <= 0 && !this.over) this.end(); }
  miss() { this.bad++; this.combo = 0; snd('err'); }
  hit(n = 1) { this.good += n; this.combo++; this.best = Math.max(this.best, this.combo); snd('key'); }
  add(p) { const v = Math.round(p * (1 + Math.min(this.combo, 50) / 25)); this.score += v; return v; }
  levelUp() { this.level++; snd('lvl'); this.say(`Level ${this.level}`); if (this.onLevel) this.onLevel(); }
  end() { this.over = true; Host.gameOver(this); }
  fresh(list, fn) { for (let i = 0; i < 8; i++) { const w = fn(); if (!list.some(o => !o.dead && o.text[0] === w[0])) return w; } return fn(); }
  typeTargets(ch, list, sort) {
    if (this.lock && (!list.includes(this.lock) || this.lock.dead)) this.lock = null;
    if (!this.lock) { const c = list.filter(o => !o.dead && o.text[0] === ch); if (c.length) { c.sort(sort); this.lock = c[0]; this.lock.done = 0; } }
    if (this.lock && this.lock.text[this.lock.done] === ch) { this.lock.done++; this.hit(); if (this.lock.done >= this.lock.text.length) { const o = this.lock; this.lock = null; o.dead = true; return o; } return true; }
    this.miss(); return false;
  }
  label(g, o, x, y, size = 20, active = false, col = '#fff') {
    g.font = `600 ${size}px ${MONO}`; const s = o.text, w = g.measureText(s).width, pw = w + 16, ph = size + 12;
    rr(g, x - pw / 2, y - ph / 2, pw, ph, 8); g.fillStyle = active ? 'rgba(20,24,70,.95)' : 'rgba(8,10,34,.78)'; g.fill(); if (active) { g.strokeStyle = SUN; g.lineWidth = 2; g.stroke(); }
    g.textAlign = 'left'; g.textBaseline = 'middle'; const d = s.slice(0, o.done || 0), dw = g.measureText(d).width;
    g.fillStyle = SUN; g.fillText(d, x - w / 2, y + 1); g.fillStyle = col; g.fillText(s.slice(o.done || 0), x - w / 2 + dw, y + 1);
  }
  stars(g, n, seed = 1) { if (!this._st) this._st = Array.from({length: n}, () => ({x: R() * VW, y: R() * VH, r: R() * 1.6 + .3, s: R() * 20 + 5})); return this._st; }
}

/* ---------- 1. Word Rain ---------- */
class Rain extends Game {
  init() { this.lives = 5; this.drops = []; this.next = .5; this.kills = 0; this.city = Array.from({length: 24}, (_, i) => ({x: i * 42 - 10, w: 36 + R() * 20, h: 50 + R() * 150, win: Array.from({length: 12}, () => R() < .4)})); this.rain = Array.from({length: 90}, () => ({x: R() * VW, y: R() * VH, l: 8 + R() * 16})); }
  update(dt) {
    if ((this.next -= dt) <= 0) { this.next = Math.max(.45, 2.3 - this.level * .13) / this.sp; const text = this.fresh(this.drops, () => this.pool.word(this.level));
      this.drops.push({text, done: 0, x: 70 + R() * (VW - 140), y: 70, v: (20 + this.level * 4.5) * this.sp * (.8 + R() * .4), gold: R() < .05}); }
    this.drops.forEach(d => { d.y += d.v * dt; if (d.y > VH - 54 && !d.dead) { d.dead = true; this.burst(d.x, VH - 54, '#9ad4ff', 20); this.hurt(); } });
    this.drops = this.drops.filter(d => !d.dead);
    this.rain.forEach(r => { r.y += 600 * dt; r.x -= 80 * dt; if (r.y > VH) { r.y = -20; r.x = R() * VW + 60; } });
  }
  key(ch) { const r = this.typeTargets(ch, this.drops, (a, b) => b.y - a.y);
    if (r && r !== true) { const v = this.add(r.text.length * 10 * this.level); this.pop('+' + v, r.x, r.y - 20); this.burst(r.x, r.y, r.gold ? SUN : '#9ad4ff', 22); snd('ok');
      if (r.gold) { this.say('Thunder!'); this.drops.forEach(d => { d.dead = true; this.burst(d.x, d.y, SUN, 12); this.add(50); }); this.drops = []; }
      if (++this.kills >= 8 + this.level * 2) { this.kills = 0; this.levelUp(); } } }
  draw(g) {
    const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#0b1240'); gr.addColorStop(1, '#2a3aa8'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(820, 90, 34, 0, 7); g.fill();
    this.city.forEach(b => { g.fillStyle = '#0a0f33'; g.fillRect(b.x, VH - 54 - b.h, b.w, b.h); b.win.forEach((on, i) => { if (on) { g.fillStyle = 'rgba(255,207,61,.55)'; g.fillRect(b.x + 6 + (i % 3) * 10, VH - 54 - b.h + 10 + Math.floor(i / 3) * 18, 6, 9); } }); });
    g.strokeStyle = 'rgba(170,200,255,.35)'; g.lineWidth = 1; g.beginPath(); this.rain.forEach(r => { g.moveTo(r.x, r.y); g.lineTo(r.x - 4, r.y + r.l); }); g.stroke();
    g.fillStyle = '#121a55'; g.fillRect(0, VH - 54, VW, 54); g.fillStyle = 'rgba(154,212,255,.25)'; g.fillRect(0, VH - 54, VW, 3);
    this.drops.forEach(d => { g.fillStyle = d.gold ? SUN : '#9ad4ff'; g.beginPath(); g.moveTo(d.x, d.y - 34); g.quadraticCurveTo(d.x + 9, d.y - 20, d.x, d.y - 16); g.quadraticCurveTo(d.x - 9, d.y - 20, d.x, d.y - 34); g.fill(); this.label(g, d, d.x, d.y, 20, d === this.lock, d.gold ? SUN : '#fff'); });
  }
}

/* ---------- 2. Starfall Defense ---------- */
class Shooter extends Game {
  init() { this.en = []; this.next = 1; this.kills = 0; this.ang = -Math.PI / 2; this.beams = []; this.boss = null; this.stars(120); }
  onLevel() { if (this.level % 5 === 0) { const text = [this.pool.word(this.level), this.pool.word(this.level), this.pool.word(this.level)].join(' '); this.boss = {text, done: 0, x: VW / 2, y: 40, boss: true, v: 8 * this.sp, hp: 1}; this.en.push(this.boss); this.say('Boss incoming!'); } }
  update(dt) {
    if ((this.next -= dt) <= 0) { this.next = Math.max(.55, 2.6 - this.level * .12) / this.sp * (this.boss ? 1.6 : 1); const text = this.fresh(this.en, () => this.pool.word(this.level)); this.en.push({text, done: 0, x: 60 + R() * (VW - 120), y: 80, v: (16 + this.level * 3.2) * this.sp * (.8 + R() * .5), hue: ri(0, 360)}); }
    const sx = VW / 2, sy = VH - 50;
    this.en.forEach(e => { const dx = sx - e.x, dy = sy - e.y, d = Math.hypot(dx, dy); e.x += dx / d * e.v * dt; e.y += dy / d * e.v * dt * (e.boss ? .6 : 1); if (e.boss && e.y > 120) e.y = 120 + Math.sin(this.t) * 6;
      if (d < 34 && !e.dead) { e.dead = true; this.burst(e.x, e.y, CORAL, 30, 300); this.hurt(); } });
    this.en = this.en.filter(e => !e.dead); if (this.boss && this.boss.dead) this.boss = null;
    if (this.lock) { const t = Math.atan2(this.lock.y - sy, this.lock.x - sx); this.ang += (t - this.ang) * Math.min(1, dt * 14); }
    this.beams = this.beams.filter(b => (b.life -= dt) > 0); this._st.forEach(s => { s.y += s.s * dt; if (s.y > VH) s.y = 0; });
  }
  key(ch) { const r = this.typeTargets(ch, this.en, (a, b) => b.y - a.y), tg = r === true ? this.lock : r && r !== true ? r : null;
    if (tg) { this.beams.push({x: tg.x, y: tg.y, life: .12}); snd('zap'); tg.y -= 4; }
    if (r && r !== true) { const v = this.add(r.text.length * (r.boss ? 40 : 12) * this.level); this.pop('+' + v, r.x, r.y); this.burst(r.x, r.y, r.boss ? SUN : `hsl(${r.hue},90%,65%)`, r.boss ? 80 : 26, r.boss ? 420 : 260); snd('boom');
      if (r.boss) { this.say('Boss destroyed!'); if (this.lives < this.maxLives) this.lives++; } if (++this.kills >= 9 + this.level) { this.kills = 0; this.levelUp(); } } }
  draw(g) {
    g.fillStyle = '#05061a'; g.fillRect(0, 0, VW, VH); const neb = g.createRadialGradient(700, 160, 10, 700, 160, 380); neb.addColorStop(0, 'rgba(92,109,255,.35)'); neb.addColorStop(1, 'transparent'); g.fillStyle = neb; g.fillRect(0, 0, VW, VH);
    this._st.forEach(s => { g.fillStyle = `rgba(255,255,255,${s.r / 2})`; g.fillRect(s.x, s.y, s.r, s.r); });
    const sx = VW / 2, sy = VH - 50;
    this.beams.forEach(b => { g.strokeStyle = SUN; g.lineWidth = 3; g.globalAlpha = b.life * 8; g.beginPath(); g.moveTo(sx, sy); g.lineTo(b.x, b.y); g.stroke(); g.globalAlpha = 1; });
    this.en.forEach(e => { if (e.boss) { g.fillStyle = '#3b1f6b'; rr(g, e.x - 90, e.y - 34, 180, 52, 20); g.fill(); g.fillStyle = CORAL; g.beginPath(); g.arc(e.x - 40, e.y - 8, 8, 0, 7); g.arc(e.x + 40, e.y - 8, 8, 0, 7); g.fill(); this.label(g, e, e.x, e.y + 44, 20, e === this.lock, SUN); return; }
      g.save(); g.translate(e.x, e.y); g.fillStyle = `hsl(${e.hue},80%,60%)`; g.beginPath(); g.moveTo(0, 14); g.lineTo(-14, -8); g.lineTo(0, -2); g.lineTo(14, -8); g.closePath(); g.fill(); g.restore(); this.label(g, e, e.x, e.y - 28, 18, e === this.lock); });
    g.save(); g.translate(sx, sy); g.rotate(this.ang + Math.PI / 2); g.fillStyle = '#e8ebff'; g.beginPath(); g.moveTo(0, -26); g.lineTo(-18, 16); g.lineTo(0, 8); g.lineTo(18, 16); g.closePath(); g.fill(); g.fillStyle = CO; g.fillRect(-4, -8, 8, 12); g.fillStyle = SUN; g.beginPath(); g.arc(0, 18, 4 + R() * 3, 0, 7); g.fill(); g.restore();
  }
}

/* ---------- 3. Nitro Lanes (race) ---------- */
class Race extends Game {
  init() { this.lives = 3; this.newRace(); }
  newRace() {
    const n = 12 + Math.min(this.level, 18); const w = []; for (let i = 0; i < n; i++) w.push(this.pool.word(Math.max(1, Math.min(this.level, 6)))); this.text = w.join(' ');
    this.pos = 0; this.rt = -3; this.finished = null; this.inter = 0; this.errAt = -1;
    const base = (14 + this.level * 4.5) * this.sp; this.bots = [{name: 'Pip', col: '#3ad07f', wpm: base * .8}, {name: 'Rex', col: SUN, wpm: base}, {name: 'Vee', col: '#c58cff', wpm: base * 1.15}].map(b => ({...b, wpm: b.wpm * (.9 + R() * .2), p: 0, done: 0}));
    this.place = 0; this.road = 0;
  }
  update(dt) {
    if (this.inter > 0) { if ((this.inter -= dt) <= 0) { if (this.result === 'win') this.levelUp(); this.newRace(); } return; }
    this.rt += dt; if (this.rt < 0) return;
    this.bots.forEach(b => { if (!b.done) { b.p = Math.min(1, b.wpm * 5 / 60 * this.rt / this.text.length); if (b.p >= 1) b.done = ++this.place; } });
    this.road += dt * 200;
  }
  key(ch) {
    if (this.rt < 0 || this.inter > 0) return;
    if (this.text[this.pos] === ch) { this.pos++; this.hit(); this.errAt = -1;
      if (this.pos >= this.text.length) { const pl = ++this.place; const v = this.add(Math.round(this.wpm * 10 * (5 - pl))); this.pop(`${['', '1st', '2nd', '3rd', '4th'][pl]} place  +${v}`, VW / 2, 120, SUN, 30);
        this.result = pl === 1 ? 'win' : pl === 2 ? 'retry' : 'lose'; this.inter = 2.4; if (pl === 1) snd('lvl'); else if (pl > 2) this.hurt(); else snd('ok'); } }
    else { this.miss(); this.errAt = this.pos; }
  }
  draw(g) {
    g.fillStyle = '#1b2a1f'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#2e3346'; g.fillRect(0, 70, VW, 300);
    for (let i = 0; i < 5; i++) { g.strokeStyle = i % 4 ? 'rgba(255,255,255,.35)' : '#fff'; g.setLineDash(i % 4 ? [30, 24] : []); g.lineDashOffset = this.road; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 70 + i * 75); g.lineTo(VW, 70 + i * 75); g.stroke(); } g.setLineDash([]);
    for (let y = 70; y < 370; y += 15) for (let x = 0; x < 2; x++) { g.fillStyle = (y / 15 + x) % 2 ? '#fff' : '#111'; g.fillRect(880 + x * 15, y, 15, 15); }
    const cars = [{name: 'You', col: (T.carColor && T.carColor()) || CORAL, p: this.pos / this.text.length}, ...this.bots];
    cars.forEach((c, i) => { const x = 40 + c.p * 820, y = 108 + i * 75; g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x - 4, y - 14, 72, 34, 10); g.fill(); g.fillStyle = c.col; rr(g, x, y - 18, 70, 32, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; rr(g, x + 38, y - 13, 18, 22, 4); g.fill();
      g.fillStyle = '#111'; [[x + 12, y - 20], [x + 52, y - 20], [x + 12, y + 14], [x + 52, y + 14]].forEach(([a, b]) => g.fillRect(a - 7, b - 3, 14, 6)); txt(g, c.name, x + 35, y - 30, 13, '#fff', 'center', 700); });
    rr(g, 20, 392, VW - 40, 120, 14); g.fillStyle = 'rgba(8,10,34,.85)'; g.fill();
    if (this.rt < 0) { txt(g, Math.ceil(-this.rt), VW / 2, 452, 60, SUN, 'center', 800); return; }
    g.font = `500 24px ${MONO}`; const cw = g.measureText('m').width, per = Math.floor((VW - 80) / cw), start = Math.max(0, this.pos - Math.floor(per * .3)), seg = this.text.slice(start, start + per);
    [...seg].forEach((c, i) => { const j = start + i, x = 40 + i * cw; g.fillStyle = j < this.pos ? SUN : j === this.errAt ? CORAL : 'rgba(255,255,255,.85)'; g.textAlign = 'left'; g.fillText(c, x, 452); if (j === this.pos) { g.fillStyle = CORAL; g.fillRect(x, 468, cw, 3); } });
    txt(g, `Race ${this.level} · bots up to ${Math.round(Math.max(...this.bots.map(b => b.wpm)))} wpm`, 40, 412, 13, 'rgba(255,255,255,.6)', 'left', 500);
  }
}

/* ---------- 4. Last Stand (zombies) ---------- */
class Zombie extends Game {
  init() { this.lives = 5; this.zs = []; this.next = 1; this.kills = 0; this.tr = []; }
  update(dt) {
    if ((this.next -= dt) <= 0) { this.next = Math.max(.6, 2.6 - this.level * .12) / this.sp; const type = this.level > 2 && R() < .2 ? 'runner' : this.level > 4 && R() < .15 ? 'brute' : 'walker';
      const text = this.fresh(this.zs, () => type === 'brute' ? this.pool.word(this.level + 4) + (R() < .5 ? '' : this.pool.word(1)) : type === 'runner' ? this.pool.word(1) : this.pool.word(this.level));
      const v = (18 + this.level * 2.6) * this.sp * (type === 'runner' ? 1.8 : type === 'brute' ? .6 : 1) * (.85 + R() * .3); this.zs.push({text, done: 0, x: VW + 30, lane: ri(0, 4), v, type, ph: R() * 6}); }
    this.zs.forEach(z => { z.x -= z.v * dt; z.ph += dt * (z.type === 'runner' ? 12 : 5); if (z.x < 150 && !z.dead) { z.dead = true; this.burst(150, this.ly(z.lane), '#7bd36b', 20); this.hurt(); } });
    this.zs = this.zs.filter(z => !z.dead); this.tr = this.tr.filter(t => (t.life -= dt) > 0);
  }
  ly(l) { return 190 + l * 70; }
  key(ch) { const r = this.typeTargets(ch, this.zs, (a, b) => a.x - b.x), tg = r === true ? this.lock : r && r !== true ? r : null;
    if (tg) { this.tr.push({x: tg.x, y: this.ly(tg.lane) - 20, life: .08}); snd('hit'); tg.x += 3; }
    if (r && r !== true) { const v = this.add(r.text.length * 11 * this.level * (r.type === 'brute' ? 2 : 1)); this.pop('+' + v, r.x, this.ly(r.lane) - 50); this.burst(r.x, this.ly(r.lane) - 20, '#7bd36b', 26); if (++this.kills >= 8 + this.level * 2) { this.kills = 0; this.levelUp(); } } }
  draw(g) {
    const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#2b1640'); gr.addColorStop(.45, '#7a2f4f'); gr.addColorStop(.46, '#1c2a1e'); gr.addColorStop(1, '#0f1a11'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    g.fillStyle = '#f6e8c3'; g.beginPath(); g.arc(760, 80, 40, 0, 7); g.fill(); g.fillStyle = '#7a2f4f'; g.beginPath(); g.arc(776, 72, 36, 0, 7); g.fill();
    for (let i = 0; i < 8; i++) { g.fillStyle = '#20122f'; rr(g, 260 + i * 95, 200, 26, 34, [12, 12, 0, 0]); g.fill(); }
    g.fillStyle = '#6b4a2b'; for (let y = 150; y < VH - 10; y += 26) g.fillRect(130, y, 24, 18); g.fillStyle = '#8a6a43'; g.fillRect(126, 150, 32, 4);
    g.fillStyle = '#e8ebff'; g.beginPath(); g.arc(70, 300, 14, 0, 7); g.fill(); g.fillStyle = CO; rr(g, 56, 314, 28, 46, 8); g.fill(); g.fillStyle = '#333'; g.fillRect(80, 326, 34, 8);
    this.tr.forEach(t => { g.strokeStyle = SUN; g.lineWidth = 2; g.beginPath(); g.moveTo(114, 330); g.lineTo(t.x, t.y); g.stroke(); });
    this.zs.slice().sort((a, b) => a.lane - b.lane).forEach(z => { const y = this.ly(z.lane), s = z.type === 'brute' ? 1.5 : z.type === 'runner' ? .85 : 1, bob = Math.sin(z.ph) * 3;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(z.x, y + 4, 18 * s, 5, 0, 0, 7); g.fill();
      g.fillStyle = z.type === 'runner' ? '#9be37f' : z.type === 'brute' ? '#5a8f4d' : '#7bb36b'; rr(g, z.x - 12 * s, y - 44 * s + bob, 24 * s, 40 * s, 6); g.fill();
      g.beginPath(); g.arc(z.x, y - 52 * s + bob, 11 * s, 0, 7); g.fill(); g.fillStyle = '#ff3b3b'; g.fillRect(z.x - 6 * s, y - 55 * s + bob, 4, 3); g.fillRect(z.x + 1 * s, y - 55 * s + bob, 4, 3);
      g.strokeStyle = g.fillStyle = '#7bb36b'; g.lineWidth = 5; g.beginPath(); g.moveTo(z.x - 10, y - 34 * s + bob); g.lineTo(z.x - 30, y - 36 * s + bob + Math.sin(z.ph) * 4); g.stroke();
      this.label(g, z, z.x, y - 80 * s, 18, z === this.lock); });
  }
}

/* ---------- 5. Bubble Pop ---------- */
class Bubbles extends Game {
  init() { this.lives = 5; this.bs = []; this.next = .3; this.pops = 0; this.weed = Array.from({length: 14}, (_, i) => ({x: i * 72 + 20, h: 60 + R() * 90})); }
  update(dt) {
    if ((this.next -= dt) <= 0) { this.next = Math.max(.28, 1.3 - this.level * .07) / this.sp; const two = this.level > 6 && R() < .35;
      const text = two ? this.pool.ch() + this.pool.ch() : this.pool.ch(); this.bs.push({text, done: 0, x: 50 + R() * (VW - 100), y: VH + 40, r: 26 + R() * 10, v: (40 + this.level * 6) * this.sp * (.8 + R() * .4), ph: R() * 6, gold: R() < .03}); }
    this.bs.forEach(b => { b.y -= b.v * dt; b.ph += dt * 2; if (b.y < -40 && !b.dead) { b.dead = true; this.hurt(); } }); this.bs = this.bs.filter(b => !b.dead);
  }
  key(ch) { const r = this.typeTargets(ch, this.bs, (a, b) => a.y - b.y);
    if (r && r !== true) { const v = this.add(10 * this.level); this.pop('+' + v, r.x, r.y); this.burst(r.x, r.y, r.gold ? SUN : '#bfe9ff', 18, 180, 2.5); tone(400 + this.combo * 20, .07, 'sine', .15, 300);
      if (r.gold && this.lives < this.maxLives) { this.lives++; this.say('+1 life'); } if (++this.pops >= 15 + this.level * 2) { this.pops = 0; this.levelUp(); } } }
  draw(g) {
    const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#0f6aa6'); gr.addColorStop(1, '#06264d'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(120 + i * 200 + Math.sin(this.t + i) * 20, 0); g.lineTo(60 + i * 200, VH); g.lineTo(160 + i * 200, VH); g.closePath(); g.fill(); }
    this.weed.forEach((w, i) => { g.strokeStyle = '#1f8a5a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(w.x, VH); g.quadraticCurveTo(w.x + Math.sin(this.t + i) * 20, VH - w.h / 2, w.x + Math.sin(this.t * 1.3 + i) * 14, VH - w.h); g.stroke(); });
    this.bs.forEach(b => { const x = b.x + Math.sin(b.ph) * 10; g.fillStyle = b.gold ? 'rgba(255,207,61,.35)' : 'rgba(190,233,255,.18)'; g.strokeStyle = b.gold ? SUN : 'rgba(220,245,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(x, b.y, b.r, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - b.r * .35, b.y - b.r * .35, b.r * .18, 0, 7); g.fill();
      g.font = `700 ${b.text.length > 1 ? 22 : 28}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = b === this.lock ? SUN : '#fff'; g.fillText(b.text, x, b.y + 1); });
  }
}

/* ---------- 6. Sky Tower ---------- */
class Tower extends Game {
  init() { this.floors = []; this.next(); this.sway = 0; this.cam = 0; }
  next() { this.cur = {text: this.pool.word(this.level), done: 0}; this.err = false; this.tmax = (Math.max(2.4, 8 - this.level * .35) + this.cur.text.length * .28) / this.sp; this.tl = this.tmax; this.swing = R() * 6; }
  update(dt) {
    this.tl -= dt; this.swing += dt * 2; this.sway *= Math.pow(.3, dt);
    if (this.tl <= 0) { this.burst(VW / 2 + Math.sin(this.swing) * 120, 120, '#ffb36b', 30); this.hurt(); if (!this.over) this.next(); }
    const target = Math.max(0, this.floors.length * 34 - 240); this.cam += (target - this.cam) * Math.min(1, dt * 4);
  }
  key(ch) { const c = this.cur; if (c.text[c.done] === ch) { c.done++; this.hit(); if (c.done >= c.text.length) {
      const perfect = !this.err; this.floors.push({w: 150 - Math.min(60, this.level * 2) + R() * 20, off: (R() - .5) * (perfect ? 6 : 26), gold: perfect, hue: ri(0, 360)}); const v = this.add((perfect ? 2 : 1) * c.text.length * 10 * this.level);
      this.pop(perfect ? `Perfect +${v}` : '+' + v, VW / 2, 300, perfect ? SUN : '#fff'); snd('ok'); if (perfect) this.tl = Math.min(this.tmax, this.tl + 1); if (this.floors.length % 8 === 0) this.levelUp(); this.next(); } }
    else { this.miss(); this.err = true; this.sway += 10; } }
  draw(g) {
    const h = this.floors.length, mix = Math.min(1, h / 60), gr = g.createLinearGradient(0, 0, 0, VH);
    gr.addColorStop(0, `rgb(${Math.round(120 - 110 * mix)},${Math.round(190 - 180 * mix)},${Math.round(255 - 215 * mix)})`); gr.addColorStop(1, `rgb(${Math.round(255 - 200 * mix)},${Math.round(210 - 180 * mix)},${Math.round(170 - 120 * mix)})`); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    if (mix > .5) this.stars(80).forEach(s => { g.fillStyle = `rgba(255,255,255,${(mix - .5) * 2 * s.r / 2})`; g.fillRect(s.x, s.y, 2, 2); });
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; const cx = (i * 300 + this.t * 15) % (VW + 200) - 100, cy = 120 + i * 90 + this.cam * .3 % 400; g.beginPath(); g.ellipse(cx, cy, 60, 18, 0, 0, 7); g.fill(); }
    const base = VH - 30 + this.cam; g.fillStyle = '#3a6b3a'; g.fillRect(0, base, VW, 40);
    let x = VW / 2; this.floors.forEach((f, i) => { x += f.off; const y = base - (i + 1) * 34, sw = Math.sin(this.t * 2 + i * .3) * this.sway * (i / Math.max(1, h)); if (y > VH + 40) return;
      g.fillStyle = f.gold ? '#f2b632' : `hsl(${f.hue},45%,55%)`; g.fillRect(x - f.w / 2 + sw, y, f.w, 32); g.fillStyle = 'rgba(255,255,230,.7)'; for (let k = 0; k < 4; k++) g.fillRect(x - f.w / 2 + sw + 12 + k * (f.w - 24) / 4, y + 9, 12, 14); });
    const cx = VW / 2 + Math.sin(this.swing) * 120; g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(VW / 2, 0); g.lineTo(cx, 96); g.stroke();
    g.fillStyle = '#e07a3a'; g.fillRect(cx - 70, 96, 140, 32); this.label(g, this.cur, cx, 160, 24, true);
    rr(g, VW / 2 - 200, VH - 22, 400, 10, 5); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill(); rr(g, VW / 2 - 200, VH - 22, 400 * Math.max(0, this.tl / this.tmax), 10, 5); g.fillStyle = this.tl / this.tmax < .3 ? CORAL : SUN; g.fill();
    txt(g, `${h} floors`, VW - 20, 76, 18, '#fff', 'right', 800);
  }
}

/* ---------- 7. Key Beat (rhythm) ---------- */
const PENTA = [262, 294, 330, 392, 440, 523, 587, 659];
class Rhythm extends Game {
  init() { this.lives = 1; this.hp = 100; this.notes = []; this.beat = 0; this.bt = 0; this.travel = 2; this.flash = []; this.judge = null; this.setLanes(); }
  setLanes() { const n = Math.min(6, 3 + Math.floor(this.level / 3)), s = new Set(); let guard = 0; while (s.size < Math.min(n, this.pool.chars.length) && guard++ < 200) s.add(this.pool.ch()); this.lanes = [...s]; this.bpm = (80 + this.level * 6) * this.sp; }
  onLevel() { this.setLanes(); }
  update(dt) {
    this.bt += dt; const spb = 60 / this.bpm, sub = this.level > 5 ? 2 : 1;
    while (this.bt >= spb / sub) { this.bt -= spb / sub; this.beat++; const on = this.beat % sub === 0; if (R() < (on ? .75 + this.level * .01 : .25 + this.level * .02)) { const l = ri(0, this.lanes.length - 1); this.notes.push({l, ch: this.lanes[l], t: this.t + this.travel}); }
      if (this.beat % (32 * sub) === 0) this.levelUp(); }
    this.notes.forEach(n => { if (!n.dead && this.t - n.t > .18) { n.dead = true; this.hp -= 8; this.combo = 0; this.judge = {t: 'Miss', c: CORAL, life: .5}; if (this.hp <= 0 && !this.over) { this.lives = 0; this.end(); } } });
    this.notes = this.notes.filter(n => !n.dead || this.t - n.t < .3); this.flash = this.flash.filter(f => (f.life -= dt) > 0); if (this.judge) this.judge.life -= dt;
  }
  key(ch) {
    const c = this.notes.filter(n => !n.dead && n.ch === ch && Math.abs(n.t - this.t) < .18).sort((a, b) => Math.abs(a.t - this.t) - Math.abs(b.t - this.t))[0];
    if (!c) { this.miss(); this.hp -= 3; this.judge = {t: 'Off beat', c: '#aaa', life: .4}; if (this.hp <= 0 && !this.over) { this.lives = 0; this.end(); } return; }
    const d = Math.abs(c.t - this.t), j = d < .05 ? ['Perfect', SUN, 300] : d < .1 ? ['Great', '#3ad07f', 200] : ['Good', '#9ad4ff', 100];
    c.dead = true; this.good++; this.combo++; this.best = Math.max(this.best, this.combo); this.add(j[2] * (1 + this.level / 10)); this.hp = Math.min(100, this.hp + 2); this.judge = {t: j[0], c: j[1], life: .5};
    tone(PENTA[c.l % PENTA.length] * (this.level > 8 ? 2 : 1), .2, 'triangle', .18); this.flash.push({l: c.l, life: .15}); const lx = this.lx(c.l); this.burst(lx, 440, j[1], 12, 160);
  }
  lx(l) { const w = Math.min(130, 700 / this.lanes.length); return VW / 2 - (this.lanes.length - 1) * w / 2 + l * w; }
  draw(g) {
    g.fillStyle = '#0b0620'; g.fillRect(0, 0, VW, VH); const w = Math.min(130, 700 / this.lanes.length);
    this.lanes.forEach((ch, l) => { const x = this.lx(l); const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, 'transparent'); gr.addColorStop(1, `hsla(${l * 55 + 200},80%,55%,.25)`); g.fillStyle = gr; g.fillRect(x - w / 2 + 4, 0, w - 8, VH);
      if (this.flash.some(f => f.l === l)) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - w / 2 + 4, 0, w - 8, VH); }
      rr(g, x - 30, 412, 60, 56, 12); g.fillStyle = 'rgba(255,255,255,.1)'; g.fill(); g.strokeStyle = `hsl(${l * 55 + 200},80%,65%)`; g.lineWidth = 2; g.stroke(); txt(g, ch, x, 440, 26, '#fff', 'center', 700, MONO); });
    this.notes.forEach(n => { if (n.dead) return; const y = 440 - (n.t - this.t) / this.travel * 440, x = this.lx(n.l); g.fillStyle = `hsl(${n.l * 55 + 200},85%,62%)`; g.shadowColor = g.fillStyle; g.shadowBlur = 16; rr(g, x - 28, y - 18, 56, 36, 12); g.fill(); g.shadowBlur = 0; txt(g, n.ch, x, y + 1, 22, '#0b0620', 'center', 800, MONO); });
    if (this.judge && this.judge.life > 0) txt(g, this.judge.t, VW / 2, 360, 30, this.judge.c, 'center', 800);
    rr(g, 20, VH - 30, 240, 12, 6); g.fillStyle = 'rgba(255,255,255,.15)'; g.fill(); rr(g, 20, VH - 30, 240 * Math.max(0, this.hp) / 100, 12, 6); g.fillStyle = this.hp < 30 ? CORAL : '#3ad07f'; g.fill();
    txt(g, `${Math.round(this.bpm)} bpm`, 20, VH - 46, 13, 'rgba(255,255,255,.7)', 'left', 500);
  }
}

/* ---------- 8. Type Snake ---------- */
class Snake extends Game {
  init() { this.C = 36; this.GW = 26; this.GH = 13; this.oy = 62; this.reset(); this.apples = 0; }
  reset() { this.body = [[6, 6], [5, 6], [4, 6]]; this.dir = [1, 0]; this.stepT = 0; this.food = this.spot(); this.relabel(); }
  spot() { let p; do p = [ri(0, this.GW - 1), ri(0, this.GH - 1)]; while (this.body.some(b => b[0] === p[0] && b[1] === p[1])); return p; }
  relabel() { const s = new Set(); let g = 0; while (s.size < Math.min(4, this.pool.chars.length) && g++ < 200) s.add(this.pool.ch()); const a = [...s]; while (a.length < 4) a.push(a[a.length - 1] + a[0]); this.lab = {up: a[0], down: a[1], left: a[2], right: a[3]}; }
  update(dt) {
    this.stepT += dt; const st = Math.max(.08, .34 - this.level * .02) / this.sp;
    while (this.stepT >= st && !this.over) { this.stepT -= st; const h = this.body[0], n = [h[0] + this.dir[0], h[1] + this.dir[1]];
      if (n[0] < 0 || n[1] < 0 || n[0] >= this.GW || n[1] >= this.GH || this.body.some(b => b[0] === n[0] && b[1] === n[1])) { this.burst(this.px(h[0]), this.py(h[1]), '#7bd36b', 30); this.hurt(); if (!this.over) this.reset(); return; }
      this.body.unshift(n); if (n[0] === this.food[0] && n[1] === this.food[1]) { const v = this.add(20 * this.level); this.pop('+' + v, this.px(n[0]), this.py(n[1])); snd('ok'); this.burst(this.px(n[0]), this.py(n[1]), CORAL, 18); this.food = this.spot(); if (++this.apples % 5 === 0) this.levelUp(); } else this.body.pop(); }
  }
  px(x) { return 12 + x * this.C + this.C / 2; } py(y) { return this.oy + y * this.C + this.C / 2; }
  key(ch) { const D2 = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]}; const k = Object.keys(this.lab).find(k => this.lab[k] === ch);
    if (!k) return this.miss(); const d = D2[k]; if (d[0] === -this.dir[0] && d[1] === -this.dir[1]) return this.miss(); this.dir = d; this.hit(); this.relabel(); }
  draw(g) {
    g.fillStyle = '#16351f'; g.fillRect(0, 0, VW, VH);
    for (let y = 0; y < this.GH; y++) for (let x = 0; x < this.GW; x++) { g.fillStyle = (x + y) % 2 ? '#2f7a3b' : '#348540'; g.fillRect(12 + x * this.C, this.oy + y * this.C, this.C, this.C); }
    g.fillStyle = CORAL; g.beginPath(); g.arc(this.px(this.food[0]), this.py(this.food[1]), 13, 0, 7); g.fill(); g.fillStyle = '#3a8a2a'; g.fillRect(this.px(this.food[0]) - 1, this.py(this.food[1]) - 18, 3, 7);
    this.body.forEach((b, i) => { g.fillStyle = i ? (i % 2 ? '#5c6dff' : '#6b7bff') : '#8a96ff'; rr(g, 12 + b[0] * this.C + 3, this.oy + b[1] * this.C + 3, this.C - 6, this.C - 6, 10); g.fill(); });
    const h = this.body[0]; g.fillStyle = '#fff'; g.beginPath(); g.arc(this.px(h[0]) - 6 + this.dir[0] * 5, this.py(h[1]) - 4 + this.dir[1] * 5, 4, 0, 7); g.arc(this.px(h[0]) + 6 + this.dir[0] * 5, this.py(h[1]) - 4 + this.dir[1] * 5, 4, 0, 7); g.fill();
    const pos = {up: [0, -1.4], down: [0, 1.4], left: [-1.4, 0], right: [1.4, 0]};
    Object.entries(this.lab).forEach(([k, ch]) => { const [dx, dy] = pos[k], x = Math.max(30, Math.min(VW - 30, this.px(h[0]) + dx * this.C)), y = Math.max(this.oy + 16, Math.min(VH - 20, this.py(h[1]) + dy * this.C));
      const rev = this.dir[0] === -Math.sign(dx) && dx !== 0 || this.dir[1] === -Math.sign(dy) && dy !== 0; g.globalAlpha = rev ? .3 : 1; rr(g, x - 18, y - 16, 36, 32, 8); g.fillStyle = SUN; g.fill(); txt(g, ch, x, y + 1, 18, '#15172b', 'center', 800, MONO); g.globalAlpha = 1; });
  }
}

/* ---------- 9. Echo Memory ---------- */
class Memory extends Game {
  init() { this.round(); }
  round() { const L = 3 + Math.floor(this.level / 2); const words = ['words', 'lang', 'caps', 'punct', 'code'].includes(this.cfg.cfg);
    this.seq = words ? Array.from({length: 1 + Math.floor(this.level / 3)}, () => this.pool.word(Math.min(this.level, 4))).join(' ') : Array.from({length: L}, () => this.pool.ch()).join('');
    this.showT = (1.2 + this.seq.length * .32 * Math.max(.45, 1 - this.level * .03)) / this.sp; this.phase = 'show'; this.pos = 0; this.fail = 0; this.wait = 0; }
  update(dt) { if (this.phase === 'show' && (this.showT -= dt) <= 0) this.phase = 'type'; if (this.wait > 0 && (this.wait -= dt) <= 0) { if (this.phase === 'won') this.levelUp(); this.round(); } }
  key(ch) { if (this.phase !== 'type') return;
    if (this.seq[this.pos] === ch) { this.pos++; this.hit(); if (this.pos >= this.seq.length) { const v = this.add(this.seq.length * 20 * this.level); this.pop('+' + v, VW / 2, 150); snd('ok'); this.phase = 'won'; this.wait = 1; } }
    else { this.miss(); this.phase = 'lost'; this.wait = 1.8; this.hurt(); } }
  draw(g) {
    const gr = g.createLinearGradient(0, 0, VW, VH); gr.addColorStop(0, '#3b1d6e'); gr.addColorStop(1, '#14204f'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    const n = this.seq.length, cw = Math.min(56, (VW - 80) / n), x0 = VW / 2 - n * cw / 2;
    [...this.seq].forEach((c, i) => { const x = x0 + i * cw, show = this.phase === 'show' || this.phase === 'lost' || i < this.pos || this.phase === 'won';
      rr(g, x + 3, 220, cw - 6, 90, 10); g.fillStyle = c === ' ' ? 'rgba(255,255,255,.04)' : i < this.pos ? '#2f9e5b' : this.phase === 'lost' && i === this.pos ? CORAL : show ? '#f2f3fb' : '#5c6dff'; g.fill();
      if (c !== ' ') txt(g, show ? c : '?', x + cw / 2, 266, Math.min(34, cw * .6), show ? (i < this.pos ? '#fff' : '#15172b') : '#fff', 'center', 800, MONO); });
    txt(g, this.phase === 'show' ? 'Memorise…' : this.phase === 'type' ? 'Now type it from memory' : this.phase === 'won' ? 'Correct!' : 'Not quite — here it was', VW / 2, 150, 26, '#fff', 'center', 700);
    if (this.phase === 'show') { rr(g, VW / 2 - 150, 350, 300, 8, 4); g.fillStyle = SUN; g.fill(); }
    txt(g, `Round ${this.level} · ${this.seq.replace(/ /g, '').length} symbols`, VW / 2, 400, 15, 'rgba(255,255,255,.65)', 'center', 500);
  }
}

/* ---------- 10. Defuse ---------- */
class Bomb extends Game {
  init() { this.arm(); }
  arm() { const n = Math.min(6, 2 + Math.floor(this.level / 3)); this.wires = Array.from({length: n}, (_, i) => ({text: this.pool.word(Math.min(this.level, 8)), done: 0, cut: false, col: ['#e23b3b', '#3b7be2', '#f2c43b', '#3bbf6b', '#c35be2', '#f2f2f2'][i]})); this.wi = 0;
    this.tmax = (Math.max(5, 12 - this.level * .3) + this.wires.reduce((a, w) => a + w.text.length * .5, 0)) / this.sp; this.tl = this.tmax; this.wait = 0; }
  update(dt) { if (this.wait > 0) { if ((this.wait -= dt) <= 0) { if (this.ok) this.levelUp(); this.arm(); } return; } this.tl -= dt; if (this.tl <= 0) { this.ok = false; this.wait = 1.6; this.burst(VW / 2, 260, '#ff8a3a', 80, 500, 5); this.hurt(); } }
  key(ch) { if (this.wait > 0) return; const w = this.wires[this.wi];
    if (w.text[w.done] === ch) { w.done++; this.hit(); if (w.done >= w.text.length) { w.cut = true; snd('hit'); this.add(w.text.length * 12 * this.level); this.wi++; if (this.wi >= this.wires.length) { const v = this.add(Math.round(this.tl * 30 * this.level)); this.pop(`Defused! +${v}`, VW / 2, 120, '#3ad07f', 30); snd('lvl'); this.ok = true; this.wait = 1.4; } } }
    else { this.miss(); this.tl -= 1.2; this.pop('-1.2s', 700, 120, CORAL); } }
  draw(g) {
    g.fillStyle = '#1a1d24'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#23272f'; for (let i = 0; i < 12; i++) g.fillRect(i * 80, 0, 2, VH);
    for (let i = 0; i < 4; i++) { g.fillStyle = '#b8352d'; rr(g, 120 + i * 50, 120, 44, 300, 14); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(120 + i * 50, 120, 10, 300); }
    g.fillStyle = '#333'; g.fillRect(110, 200, 220, 18); g.fillRect(110, 340, 220, 18);
    rr(g, 150, 230, 140, 70, 10); g.fillStyle = '#0b0b0b'; g.fill(); txt(g, Math.max(0, this.tl).toFixed(1), 220, 266, 40, this.tl < 3 ? CORAL : '#ff4040', 'center', 800, MONO);
    this.wires.forEach((w, i) => { const y = 140 + i * 56, cur = i === this.wi; g.strokeStyle = w.col; g.lineWidth = 7; g.beginPath(); g.moveTo(330, 270);
      if (w.cut) { g.bezierCurveTo(400, 270, 420, y, 520, y); g.stroke(); g.beginPath(); g.moveTo(560, y); g.lineTo(640, y); g.stroke(); } else { g.bezierCurveTo(400, 270, 420, y, 640, y); g.stroke(); }
      this.label(g, w, 760, y, 22, cur, w.cut ? 'rgba(255,255,255,.3)' : '#fff'); if (cur && this.wait <= 0) txt(g, '▶', 650, y, 18, SUN); });
    if (this.wait > 0 && !this.ok) txt(g, 'BOOM', VW / 2, 260, 80, '#ff8a3a', 'center', 800);
  }
}

/* ---------- 11. Rune Duel ---------- */
const MADJ = ['Grumpy', 'Ancient', 'Molten', 'Frost', 'Shadow', 'Crystal', 'Thunder', 'Sly', 'Iron', 'Venom', 'Lunar', 'Wild'], MNOUN = ['Goblin', 'Golem', 'Wyrm', 'Imp', 'Troll', 'Specter', 'Hydra', 'Basilisk', 'Ogre', 'Wraith', 'Kraken', 'Chimera'];
class Duel extends Game {
  init() { this.php = 100; this.lives = 1; this.spawn(); }
  spawn() { this.m = {name: `${pick(MADJ)} ${pick(MNOUN)}`, hp: 30 + this.level * 15, hue: ri(0, 360), eyes: ri(1, 3), horns: R() < .6, ph: 0}; this.m.max = this.m.hp; this.atk = {text: this.pool.word(this.level), done: 0}; this.blk = null; this.charge = 0; this.ct = Math.max(3.2, 7 - this.level * .2) / this.sp; this.anim = 0; }
  update(dt) {
    this.m.ph += dt; this.anim = Math.max(0, this.anim - dt); this.charge += dt;
    if (!this.blk && this.charge > this.ct - 2.6) this.blk = {text: this.pool.word(Math.max(1, this.level - 2)), done: 0, block: true};
    if (this.charge >= this.ct) { this.charge = 0; if (this.blk) { const d = 10 + this.level * 2; this.php -= d; this.pop(`-${d}`, 220, 260, CORAL, 30); this.shakeT = .4; snd('boom'); this.combo = 0; } this.blk = null; if (this.php <= 0 && !this.over) { this.lives = 0; this.end(); } }
  }
  key(ch) { const list = [this.atk, this.blk].filter(Boolean); const r = this.typeTargets(ch, list, (a, b) => (b.block ? 1 : 0) - (a.block ? 1 : 0));
    if (r && r !== true) { if (r.block) { this.blk = null; this.charge = 0; this.pop('Blocked!', 220, 230, '#9ad4ff', 28); snd('hit'); this.add(30 * this.level); }
      else { const dmg = Math.round(r.text.length * 3 * (1 + this.combo * .05)); this.m.hp -= dmg; this.anim = .25; this.pop(`-${dmg}`, 700, 160, SUN, 30); this.burst(700, 240, `hsl(${this.m.hue},80%,60%)`, 20); snd('zap'); this.add(dmg * this.level);
        this.atk = {text: this.fresh([this.blk].filter(Boolean), () => this.pool.word(this.level)), done: 0};
        if (this.m.hp <= 0) { this.burst(700, 240, SUN, 70, 400, 5); this.add(200 * this.level); this.php = Math.min(100, this.php + 30); this.levelUp(); this.spawn(); } } } }
  draw(g) {
    const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#1b1036'); gr.addColorStop(1, '#3d1f2e'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    g.fillStyle = '#2a1a22'; g.beginPath(); g.ellipse(VW / 2, 470, 520, 60, 0, 0, 7); g.fill();
    const hx = 220, hy = 380; g.fillStyle = CO; rr(g, hx - 22, hy - 70, 44, 70, 10); g.fill(); g.fillStyle = '#f1d3b5'; g.beginPath(); g.arc(hx, hy - 86, 16, 0, 7); g.fill(); g.fillStyle = SUN; g.beginPath(); g.moveTo(hx - 18, hy - 98); g.lineTo(hx, hy - 120); g.lineTo(hx + 18, hy - 98); g.fill();
    g.strokeStyle = '#ddd'; g.lineWidth = 5; g.beginPath(); g.moveTo(hx + 24, hy - 40); g.lineTo(hx + 60 + (this.anim > 0 ? 30 : 0), hy - 90); g.stroke();
    if (this.blk) { g.strokeStyle = 'rgba(154,212,255,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy - 60, 70, 0, 7); g.stroke(); }
    const m = this.m, mx = 700 + (this.anim > 0 ? 10 : 0), my = 260 + Math.sin(m.ph * 2) * 8, s = 1 + this.charge / this.ct * .15;
    g.fillStyle = `hsl(${m.hue},55%,45%)`; g.beginPath(); g.ellipse(mx, my, 100 * s, 90 * s, 0, 0, 7); g.fill();
    if (m.horns) { g.fillStyle = '#eee'; g.beginPath(); g.moveTo(mx - 60, my - 60); g.lineTo(mx - 80, my - 130); g.lineTo(mx - 30, my - 80); g.moveTo(mx + 60, my - 60); g.lineTo(mx + 80, my - 130); g.lineTo(mx + 30, my - 80); g.fill(); }
    for (let i = 0; i < m.eyes; i++) { const ex = mx + (i - (m.eyes - 1) / 2) * 40; g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, my - 20, 14, 0, 7); g.fill(); g.fillStyle = this.blk ? CORAL : '#111'; g.beginPath(); g.arc(ex - 4, my - 18, 6, 0, 7); g.fill(); }
    g.fillStyle = '#1a0a10'; g.beginPath(); g.ellipse(mx, my + 34, 40, 12 + (this.blk ? 10 : 0), 0, 0, 7); g.fill();
    const bar = (x, y, w, v, c, lab) => { rr(g, x, y, w, 14, 7); g.fillStyle = 'rgba(255,255,255,.15)'; g.fill(); rr(g, x, y, w * Math.max(0, v), 14, 7); g.fillStyle = c; g.fill(); txt(g, lab, x, y - 12, 14, '#fff', 'left', 600); };
    bar(560, 90, 280, m.hp / m.max, CORAL, m.name); bar(100, 470, 240, this.php / 100, '#3ad07f', `You · ${Math.max(0, this.php)} HP`); bar(560, 130, 280, this.charge / this.ct, '#ff8a3a', 'Monster charging');
    this.label(g, this.atk, 220, 220, 22, this.lock === this.atk); txt(g, 'attack', 220, 192, 12, 'rgba(255,255,255,.6)');
    if (this.blk) { this.label(g, this.blk, 480, 330, 22, this.lock === this.blk, '#9ad4ff'); txt(g, 'block!', 480, 302, 13, '#9ad4ff', 'center', 800); }
  }
}

/* ---------- 12. Rooftop Run ---------- */
class Runner extends Game {
  init() { this.obs = []; this.jumpT = 0; this.cleared = 0; this.scroll = 0; this.bld = Array.from({length: 12}, (_, i) => ({x: i * 100, h: 80 + R() * 160})); this.v = 0; }
  update(dt) {
    this.v = (150 + this.level * 13) * this.sp; this.scroll += this.v * dt; this.jumpT = Math.max(0, this.jumpT - dt);
    const last = this.obs[this.obs.length - 1]; if (!last || last.x < VW - (last.text.length * .3 + .9) * this.v) { const text = this.fresh(this.obs, () => this.pool.word(this.level)); this.obs.push({text, done: 0, x: VW + 60 + R() * 100, kind: pick(['box', 'vent', 'gap'])}); }
    this.obs.forEach(o => { o.x -= this.v * dt; if (o.x < 205 && !o.dead) { o.dead = true; this.burst(190, 410, CORAL, 20); this.hurt(); } }); this.obs = this.obs.filter(o => !o.dead && o.x > -80);
    this.bld.forEach(b => { b.x -= this.v * .3 * dt; if (b.x < -100) { b.x += 1200; b.h = 80 + R() * 160; } });
  }
  key(ch) { const live = this.obs.filter(o => !o.dead); if (!live.length) return this.miss(); const o = live[0]; this.lock = o;
    if (o.text[o.done] === ch) { o.done++; this.hit(); if (o.done >= o.text.length) { o.dead = true; this.lock = null; this.jumpT = .55; const v = this.add(o.text.length * 12 * this.level); this.pop('+' + v, o.x, 330); snd('ok'); if (++this.cleared % 10 === 0) this.levelUp(); } }
    else this.miss(); }
  draw(g) {
    const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#ff8a5c'); gr.addColorStop(.6, '#ffcf3d'); gr.addColorStop(1, '#ffe7a0'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(760, 170, 60, 0, 7); g.fill();
    this.bld.forEach(b => { g.fillStyle = '#b8543e'; g.fillRect(b.x, 430 - b.h, 90, b.h); });
    g.fillStyle = '#2b2440'; g.fillRect(0, 430, VW, 110); g.fillStyle = '#3d3459'; for (let x = -(this.scroll % 60); x < VW; x += 60) g.fillRect(x, 430, 30, 6);
    this.obs.forEach(o => { g.fillStyle = o.kind === 'vent' ? '#7a8199' : o.kind === 'gap' ? '#15172b' : '#8b5a2b'; if (o.kind === 'gap') g.fillRect(o.x - 30, 430, 60, 110); else rr(g, o.x - 24, o.kind === 'vent' ? 390 : 400, 48, o.kind === 'vent' ? 40 : 30, 4), g.fill(); this.label(g, o, o.x, 350, 20, o === this.lock || o === this.obs[0]); });
    const jy = this.jumpT > 0 ? Math.sin((1 - this.jumpT / .55) * Math.PI) * 90 : 0, x = 190, y = 430 - jy, ph = this.t * 14;
    g.strokeStyle = '#15172b'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x + Math.sin(ph) * 12, y); g.moveTo(x, y - 34); g.lineTo(x - Math.sin(ph) * 12, y);
    g.moveTo(x, y - 34); g.lineTo(x, y - 62); g.moveTo(x, y - 54); g.lineTo(x + Math.cos(ph) * 14, y - 40); g.moveTo(x, y - 54); g.lineTo(x - Math.cos(ph) * 14, y - 40); g.stroke();
    g.fillStyle = '#15172b'; g.beginPath(); g.arc(x, y - 72, 10, 0, 7); g.fill(); g.fillStyle = CORAL; g.fillRect(x - 10, y - 80, 20, 5);
  }
}

/* ---------- 13. Key Whack ---------- */
class Mole extends Game {
  init() { this.lives = 5; this.holes = Array.from({length: 9}, (_, i) => ({i, m: null})); this.next = .6; this.whacks = 0; }
  update(dt) {
    if ((this.next -= dt) <= 0) { this.next = Math.max(.3, 1.3 - this.level * .07) / this.sp; const free = this.holes.filter(h => !h.m); if (free.length) { const h = pick(free); const np = this.cfg.cfg === 'numpad';
      const ch = np ? '789456123'[h.i] : this.fresh(this.holes.map(x => x.m).filter(Boolean), () => this.pool.ch()); h.m = {text: ch, done: 0, t: 0, up: Math.max(.75, 2.3 - this.level * .08) / this.sp, kind: this.level > 3 && R() < .1 ? 'bomb' : R() < .05 ? 'gold' : 'mole'}; } }
    this.holes.forEach(h => { if (!h.m) return; h.m.t += dt; if (h.m.hitT !== undefined) { if ((h.m.hitT -= dt) <= 0) h.m = null; return; } if (h.m.t > h.m.up) { if (h.m.kind !== 'bomb') this.hurt(); h.m = null; } });
  }
  key(ch) { const c = this.holes.filter(h => h.m && h.m.hitT === undefined && h.m.text === ch).sort((a, b) => b.m.t - a.m.t)[0];
    if (!c) return this.miss(); const p = this.hp(c.i);
    if (c.m.kind === 'bomb') { c.m.hitT = .3; this.burst(p.x, p.y, '#ff8a3a', 30); this.hurt(); return; }
    this.hit(); c.m.hitT = .25; const v = this.add((c.m.kind === 'gold' ? 50 : 10) * this.level); this.pop('+' + v, p.x, p.y - 60); snd('hit'); this.burst(p.x, p.y - 20, c.m.kind === 'gold' ? SUN : '#c58c5a', 14);
    if (++this.whacks >= 15 + this.level) { this.whacks = 0; this.levelUp(); } }
  hp(i) { return {x: VW / 2 + (i % 3 - 1) * 220, y: 170 + Math.floor(i / 3) * 140}; }
  draw(g) {
    g.fillStyle = '#5fb84a'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#54a842'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % VW, (i * 53) % VH, 18, 4);
    this.holes.forEach(h => { const p = this.hp(h.i); g.fillStyle = '#3a2a1a'; g.beginPath(); g.ellipse(p.x, p.y + 30, 70, 22, 0, 0, 7); g.fill();
      if (h.m) { const up = h.m.hitT !== undefined ? h.m.hitT / .3 : Math.min(1, h.m.t * 6, (h.m.up - h.m.t) * 6), y = p.y + 30 - 70 * up; g.save(); g.beginPath(); g.rect(p.x - 80, p.y - 90, 160, 120); g.clip();
        g.fillStyle = h.m.kind === 'bomb' ? '#222' : h.m.kind === 'gold' ? '#f2b632' : '#8a5a3a'; rr(g, p.x - 40, y - 10, 80, 90, 36); g.fill();
        if (h.m.kind !== 'bomb') { g.fillStyle = '#111'; g.beginPath(); g.arc(p.x - 14, y + 14, 5, 0, 7); g.arc(p.x + 14, y + 14, 5, 0, 7); g.fill(); g.fillStyle = '#ff9aa8'; g.beginPath(); g.arc(p.x, y + 26, 6, 0, 7); g.fill(); }
        else { g.strokeStyle = '#ff8a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(p.x, y - 10); g.lineTo(p.x + 10, y - 26); g.stroke(); }
        g.restore(); rr(g, p.x - 22, y - 50, 44, 34, 8); g.fillStyle = h.m.kind === 'bomb' ? CORAL : '#fff'; g.fill(); txt(g, h.m.text, p.x, y - 32, 22, '#15172b', 'center', 800, MONO); }
      g.fillStyle = '#5a3d22'; g.beginPath(); g.ellipse(p.x, p.y + 36, 72, 14, 0, 0, Math.PI); g.fill(); });
    txt(g, 'Whack moles · avoid bombs', VW / 2, VH - 20, 13, 'rgba(0,0,0,.5)', 'center', 600);
  }
}

/* ---------- 14. Shortcut Quiz ---------- */
class Quiz extends Game {
  init() { this.list = D.shortcuts.filter(s => !this.cfg.cat || s[0] === this.cfg.cat); if (this.list.length < 4) this.list = D.shortcuts; this.right = 0; this.ask(); }
  ask() { const os = S.os === 'mac' ? 3 : 2, q = pick(this.list), ans = q[os], wrong = [...new Set(D.shortcuts.filter(s => s[os] !== ans).map(s => s[os]))].sort(() => R() - .5).slice(0, 3);
    this.opts = [ans, ...wrong].sort(() => R() - .5); this.q = q; this.ans = this.opts.indexOf(ans); this.tmax = Math.max(4, 11 - this.level * .35) / this.sp; this.tl = this.tmax; this.res = null; this.wait = 0; }
  update(dt) { if (this.wait > 0) { if ((this.wait -= dt) <= 0) { if (!this.over) this.ask(); } return; } this.tl -= dt; if (this.tl <= 0) { this.res = -1; this.wait = 1.6; this.hurt(); } }
  key(ch) { if (this.wait > 0) return; const i = '1234'.indexOf(ch) >= 0 ? '1234'.indexOf(ch) : 'abcd'.indexOf(ch.toLowerCase()); if (i < 0) return;
    if (i === this.ans) { this.good += 5; this.combo++; this.best = Math.max(this.best, this.combo); const v = this.add(Math.round(50 * this.level + this.tl * 20)); this.pop('+' + v, VW / 2, 120); snd('ok'); this.res = i; this.wait = .8; if (++this.right % 5 === 0) this.levelUp(); }
    else { this.bad++; this.res = i; this.wait = 1.8; this.hurt(); } }
  draw(g) {
    g.fillStyle = '#15172b'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#1d2246'; for (let i = 0; i < 10; i++) { rr(g, i * 100 + 10, 480, 80, 40, 8); g.fill(); }
    txt(g, this.q[0], VW / 2, 92, 15, '#9aa0c8', 'center', 600); txt(g, this.q[1], VW / 2, 140, 36, '#fff', 'center', 800);
    txt(g, S.os === 'mac' ? 'macOS' : 'Windows / Linux', VW / 2, 180, 13, '#9aa0c8', 'center', 500);
    this.opts.forEach((o, i) => { const x = 120 + (i % 2) * 380, y = 230 + Math.floor(i / 2) * 100, ok = this.res !== null && i === this.ans, bad = this.res === i && i !== this.ans;
      rr(g, x, y, 340, 76, 14); g.fillStyle = ok ? '#2f9e5b' : bad ? CORAL : '#232a5c'; g.fill(); rr(g, x + 14, y + 20, 36, 36, 8); g.fillStyle = SUN; g.fill(); txt(g, i + 1, x + 32, y + 39, 18, '#15172b', 'center', 800);
      txt(g, o.length > 26 ? o.slice(0, 25) + '…' : o, x + 66, y + 39, 20, '#fff', 'left', 600, MONO); });
    rr(g, VW / 2 - 200, 446, 400, 8, 4); g.fillStyle = 'rgba(255,255,255,.15)'; g.fill(); rr(g, VW / 2 - 200, 446, 400 * Math.max(0, this.tl / this.tmax), 8, 4); g.fillStyle = SUN; g.fill();
    txt(g, 'Press 1–4', VW / 2, 470, 13, '#9aa0c8', 'center', 500);
  }
}

/* ---------- registry ---------- */
const GAMES = [
 {id:'rain', name:'Word Rain', cls:Rain, kind:'words', d:'Words fall over a rainy city. Type them before they hit the street. Golden words clear the sky.', c:['#0b1240', '#2a3aa8', '#9ad4ff']},
 {id:'shooter', name:'Starfall Defense', cls:Shooter, kind:'words', d:'Ships dive at your cannon. Every keystroke fires; finish a word to destroy it. A boss every five levels.', c:['#05061a', '#5c6dff', '#ffcf3d']},
 {id:'race', name:'Turbo Lanes', cls:Race, kind:'words', d:'Race three bots through a passage. Win to advance — the bots get faster every level.', c:['#2e3346', '#ff5577', '#ffcf3d']},
 {id:'zombie', name:'Last Stand', cls:Zombie, kind:'words', d:'Zombies shamble toward your barricade across five lanes. Runners are quick, brutes carry long words.', c:['#2b1640', '#7a2f4f', '#7bb36b']},
 {id:'bubbles', name:'Bubble Pop', cls:Bubbles, kind:'chars', d:'Single keys drift up in bubbles. Pop them before they escape — perfect for drilling individual keys.', c:['#0f6aa6', '#06264d', '#bfe9ff']},
 {id:'tower', name:'Sky Tower', cls:Tower, kind:'words', d:'Each word drops a floor. Perfect words build golden floors and buy time. How high can you go?', c:['#78bfff', '#ffd2aa', '#e07a3a']},
 {id:'rhythm', name:'Key Beat', cls:Rhythm, kind:'chars', d:'Notes fall in lanes to the beat. Hit the key on the line for Perfect, Great or Good.', c:['#0b0620', '#c58cff', '#5c6dff']},
 {id:'snake', name:'Type Snake', cls:Snake, kind:'chars', d:'Steer by typing the key shown in the direction you want to turn. The keys change after every turn.', c:['#2f7a3b', '#5c6dff', '#ffcf3d']},
 {id:'memory', name:'Echo Memory', cls:Memory, kind:'mixed', d:'A sequence flashes, then hides. Type it from memory. One more symbol every other round.', c:['#3b1d6e', '#14204f', '#f2f3fb']},
 {id:'bomb', name:'Defuse', cls:Bomb, kind:'words', d:'Cut every wire by typing its code before the timer hits zero. Mistakes cost time.', c:['#1a1d24', '#b8352d', '#3b7be2']},
 {id:'duel', name:'Rune Duel', cls:Duel, kind:'words', d:'Type attack runes to strike an endless line of monsters, and type the block rune before they hit you.', c:['#1b1036', '#3d1f2e', '#ff5577']},
 {id:'runner', name:'Rooftop Run', cls:Runner, kind:'words', d:'Sprint across sunset rooftops. Finish each obstacle\'s word to leap over it.', c:['#ff8a5c', '#ffcf3d', '#2b2440']},
 {id:'mole', name:'Key Whack', cls:Mole, kind:'chars', d:'Moles pop up wearing keys. Whack them fast, skip the bombs. On Numpad, holes match the keypad.', c:['#5fb84a', '#8a5a3a', '#ffffff']},
 {id:'shortcut', name:'Shortcut Quiz', cls:Quiz, kind:'quiz', d:'Pick the right keyboard shortcut for your OS before time runs out. 90+ shortcuts across 9 apps.', c:['#15172b', '#232a5c', '#ffcf3d']}
];
T.GAMES = GAMES;
T.G = {Game, txt, rr, pick, ri, SUN, CORAL, CO, MONO, VW, VH, CONFIGS, makePool};

function icon(g) {
  if (g.svg) return `<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="${g.c[0]}"/>${g.svg}</svg>`;
  const [a, b, c] = g.c, s = (inner) => `<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="${a}"/>${inner}</svg>`;
  switch (g.id) {
    case 'rain': return s(`<rect y="60" width="160" height="30" fill="${b}"/>${[10, 34, 60, 92, 120, 140].map((x, i) => `<rect x="${x}" y="${40 - i % 3 * 8}" width="18" height="${50 + i % 3 * 8}" fill="#0a0f33"/>`).join('')}<path d="M60 14q7 10 0 14q-7-4 0-14z" fill="${c}"/><rect x="40" y="30" width="44" height="12" rx="4" fill="#fff"/><path d="M110 30q6 9 0 12q-6-3 0-12z" fill="#ffcf3d"/>`);
    case 'shooter': return s(`${[[20, 10], [140, 20], [70, 30], [110, 8], [30, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('')}<path d="M80 62l-10 18l10-5l10 5z" fill="#e8ebff"/><path d="M50 22l-8-6h16z" fill="${b}"/><path d="M112 30l-8-6h16z" fill="#ff5577"/><line x1="80" y1="62" x2="112" y2="30" stroke="${c}" stroke-width="2"/>`);
    case 'race': return s(`<rect y="16" width="160" height="58" fill="${a}"/><line x1="0" y1="45" x2="160" y2="45" stroke="#fff" stroke-dasharray="10 8" opacity=".5"/><rect x="40" y="22" width="40" height="18" rx="6" fill="${b}"/><rect x="70" y="50" width="40" height="18" rx="6" fill="${c}"/><rect x="140" y="16" width="8" height="58" fill="#fff" opacity=".8"/>`);
    case 'zombie': return s(`<rect y="50" width="160" height="40" fill="#1c2a1e"/><circle cx="125" cy="18" r="10" fill="#f6e8c3"/><rect x="92" y="38" width="14" height="24" rx="4" fill="${c}"/><circle cx="99" cy="32" r="7" fill="${c}"/><rect x="18" y="30" width="10" height="40" fill="#6b4a2b"/>`);
    case 'bubbles': return s(`<rect width="160" height="90" fill="${b}" opacity=".6"/>${[[40, 50, 14, 'a'], [90, 30, 18, 'k'], [125, 60, 12, 'f']].map(([x, y, r, t]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y + 5}" font-family="JetBrains Mono" font-size="14" fill="#fff" text-anchor="middle">${t}</text>`).join('')}`);
    case 'tower': return s(`<rect y="78" width="160" height="12" fill="#3a6b3a"/>${[0, 1, 2, 3].map(i => `<rect x="${60 + (i % 2) * 4}" y="${66 - i * 14}" width="40" height="12" fill="${i === 3 ? '#f2b632' : c}"/>`).join('')}<line x1="80" y1="0" x2="96" y2="6" stroke="#333"/>`);
    case 'rhythm': return s(`${[0, 1, 2, 3].map(i => `<rect x="${36 + i * 24}" y="0" width="20" height="90" fill="${i % 2 ? c : b}" opacity=".3"/>`).join('')}<rect x="36" y="22" width="20" height="10" rx="3" fill="${b}"/><rect x="84" y="44" width="20" height="10" rx="3" fill="${c}"/><line x1="30" y1="70" x2="130" y2="70" stroke="#fff"/>`);
    case 'snake': return s(`<path d="M30 60h40v-20h30" stroke="${b}" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="125" cy="40" r="7" fill="#ff5577"/><rect x="96" y="20" width="14" height="12" rx="3" fill="${c}"/>`);
    case 'memory': return s(`${[0, 1, 2, 3, 4].map(i => `<rect x="${22 + i * 24}" y="30" width="20" height="30" rx="4" fill="${i < 2 ? '#2f9e5b' : '#5c6dff'}"/><text x="${32 + i * 24}" y="50" font-size="12" fill="#fff" text-anchor="middle" font-family="JetBrains Mono">${i < 2 ? 'ab'[i] : '?'}</text>`).join('')}`);
    case 'bomb': return s(`${[0, 1, 2].map(i => `<rect x="${24 + i * 14}" y="20" width="12" height="54" rx="5" fill="${b}"/>`).join('')}<rect x="28" y="40" width="34" height="14" fill="#000"/><path d="M68 47c20 0 20-20 60-20M68 47c20 0 20 10 60 14" stroke="${c}" stroke-width="3" fill="none"/>`);
    case 'duel': return s(`<ellipse cx="110" cy="44" rx="28" ry="24" fill="#8a3a6b"/><circle cx="104" cy="40" r="5" fill="#fff"/><circle cx="118" cy="40" r="5" fill="#fff"/><rect x="34" y="40" width="14" height="26" rx="4" fill="#5c6dff"/><circle cx="41" cy="34" r="6" fill="#f1d3b5"/><line x1="50" y1="48" x2="66" y2="30" stroke="#ddd" stroke-width="2"/>`);
    case 'runner': return s(`<rect y="64" width="160" height="26" fill="${c}"/><rect x="100" y="30" width="30" height="34" fill="#b8543e"/><circle cx="40" cy="38" r="5" fill="${c}"/><path d="M40 43v12l-6 9M40 55l6 9" stroke="${c}" stroke-width="3"/><rect x="74" y="54" width="16" height="10" fill="#8b5a2b"/>`);
    case 'mole': return s(`${[40, 80, 120].map(x => `<ellipse cx="${x}" cy="62" rx="16" ry="6" fill="#3a2a1a"/>`).join('')}<rect x="68" y="30" width="24" height="32" rx="11" fill="${b}"/><rect x="72" y="18" width="16" height="12" rx="3" fill="${c}"/>`);
    case 'shortcut': return s(`<rect x="20" y="22" width="56" height="20" rx="5" fill="${b}"/><rect x="84" y="22" width="56" height="20" rx="5" fill="#2f9e5b"/><rect x="20" y="50" width="56" height="20" rx="5" fill="${b}"/><rect x="84" y="50" width="56" height="20" rx="5" fill="${b}"/><text x="112" y="36" font-size="10" fill="#fff" text-anchor="middle" font-family="JetBrains Mono">Ctrl+Z</text>`);
  }
  return s('');
}
const gameBest = id => Object.entries(P.games).filter(([k]) => k.startsWith(id + ':')).reduce((m, [, v]) => Math.max(m, v.hs || 0), 0);
T.gameCards = () => GAMES.map(g => `<button class="gcard" data-g="${g.id}">${icon(g)}<div><b>${esc(g.name)}</b><p>${esc(g.d)}</p>${gameBest(g.id) ? `<div class="hs">Best ${gameBest(g.id).toLocaleString()}</div>` : ''}</div></button>`).join('');
T.gamePre = null;
T.bindCards = el => el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const pre = T.gamePre ? {cfg: T.gamePre} : undefined; if (location.hash !== '#games') { location.hash = '#games'; setTimeout(() => T.openGame(b.dataset.g, pre), 30); } else T.openGame(b.dataset.g, pre); });
T.renderGames = () => {
  const hub = $('#gameHub'), cur = T.gamePre;
  hub.innerHTML = `<h3>Play by keyboard configuration</h3><p class="small mute">Pick a configuration and every game below uses it — home row, one hand, numpad, symbols, code and more, using the ${esc(D.layouts[S.layout].name)} keyboard. Each combination keeps its own high scores.</p>
   <div class="chips"><button data-c="" class="${!cur ? 'on' : ''}">Ask each time</button>${CONFIGS.map(([k, v]) => `<button data-c="${k}" class="${cur === k ? 'on' : ''}">${v}</button>`).join('')}</div>
   <div class="chips">${Object.entries(D.layouts).map(([k, v]) => `<button data-l="${k}" class="${S.layout === k ? 'on' : ''}">${esc(v.name)}</button>`).join('')}</div>`;
  hub.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { T.gamePre = b.dataset.c || null; T.renderGames(); });
  hub.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.layout = b.dataset.l; T.saveS(); T.renderGames(); });
  $('#gameGrid').innerHTML = T.gameCards(); T.bindCards($('#gameGrid')); $('#stageWrap').hidden = true; $('#gamesList').hidden = false; };

/* ---------- host ---------- */
const cv = $('#gc'), ctx = cv.getContext('2d'), over = $('#gOver');
let game = null, gdef = null, gcfg = null, raf = 0, last = 0, paused = false;
const lastCfg = T.store.get('gcfg', {});
function fit() { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d); }
new ResizeObserver(fit).observe($('#stage'));
function frame(now) {
  raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (game && !paused && !game.over) game.step(dt);
  const W = cv.width, H = cv.height, s = Math.min(W / VW, H / VH); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0b0e2a'; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(s, 0, 0, s, (W - VW * s) / 2, (H - VH * s) / 2);
  if (game) game.render(ctx); else drawIdle();
}
function drawIdle() { if (!gdef) return; const [a, b, c] = gdef.c, gr = ctx.createLinearGradient(0, 0, VW, VH); gr.addColorStop(0, a); gr.addColorStop(1, b); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH); }
const Host = {
  onKeyDown(e) {
    if (!over.hidden) { if (e.key === 'Enter') { e.preventDefault(); const p = over.querySelector('[data-primary]'); if (p) p.click(); } else if (e.key === 'Escape') { e.preventDefault(); const p = over.querySelector('[data-esc]'); if (p) p.click(); } return; }
    if (!game) return;
    if (e.key === 'Escape') { e.preventDefault(); return pause(); }
    if (game.rawKey && game.rawKey(e)) { e.preventDefault(); return; }
    if (e.key === 'Backspace' || e.key === 'Tab' || e.key === ' ' || e.key === '/' || e.key === "'") e.preventDefault();
    if (e.metaKey || (e.ctrlKey && !e.altKey) || e.key.length !== 1) return;
    e.preventDefault(); game.key(e.key);
  },
  gameOver(gm) {
    const k = `${gdef.id}:${gcfg.cfg || gcfg.cat || 'all'}:${S.layout}`, rec = P.games[k] || (P.games[k] = {hs: 0, lvl: 0}), isHs = gm.score > rec.hs;
    rec.hs = Math.max(rec.hs, gm.score); rec.lvl = Math.max(rec.lvl, gm.level); if (T.onGameOver) try { T.onGameOver(gdef.id, gm); } catch (e) {} P.played[gdef.id] = 1; T.addTime(gm.t); P.totalTime += gm.t; saveP(); addXP(gm.score / 40 + gm.level * 4); checkAch();
    setTimeout(() => showOver(`<h3>${isHs ? 'New high score!' : 'Game over'}</h3><div class="kv"><div><b>${gm.score.toLocaleString()}</b>score</div><div><b>${gm.level}</b>level</div><div><b>${Math.round(gm.wpm)}</b>wpm</div><div><b>${Math.round(gm.acc)}%</b>accuracy</div><div><b>${gm.best}</b>best combo</div></div>
      <p>Best on this configuration: ${rec.hs.toLocaleString()} · highest level ${rec.lvl}</p><div class="row" style="justify-content:center"><button class="btn sun" data-primary id="oRetry">Play again (Enter)</button><button class="btn ghost" id="oSet">Change settings</button><button class="btn ghost" data-esc id="oBack">All games</button></div>`,
      {oRetry: () => start(gcfg), oSet: () => setup(), oBack: () => T.renderGames()}), 700);
  }
};
function showOver(html, binds = {}) { over.innerHTML = `<div class="ocard">${html}</div>`; over.hidden = false; for (const id in binds) { const b = over.querySelector('#' + id); if (b) b.onclick = binds[id]; } }
function pause() { if (!game || game.over) return; paused = true; showOver(`<h3>Paused</h3><p>${esc(gdef.name)} · level ${game.level} · ${game.score.toLocaleString()} points</p><div class="row" style="justify-content:center"><button class="btn sun" data-primary id="oRes">Resume (Enter)</button><button class="btn ghost" id="oRe">Restart</button><button class="btn ghost" data-esc id="oQ">Quit</button></div>`,
  {oRes: () => { paused = false; over.hidden = true; $('#gIn').focus({preventScroll: true}); }, oRe: () => start(gcfg), oQ: () => { game.end(); paused = false; }}); }
function setup(pre = {}) {
  if (pre && pre.cfg && gdef.kind !== 'quiz') pre.start = pre.start || 1;
  game = null; paused = false; const c = Object.assign({cfg: 'words', start: 1}, lastCfg[gdef.id] || {}, pre);
  const cfgSel = gdef.kind === 'quiz' ? `<label>Category<select id="oCat"><option value="">All categories</option>${[...new Set(D.shortcuts.map(s => s[0]))].map(x => `<option ${x === c.cat ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`
    : `<label>Keyboard configuration<select id="oCfg">${CONFIGS.map(([k, v]) => `<option value="${k}" ${k === c.cfg ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
  showOver(`<h3>${esc(gdef.name)}</h3><p>${esc(gdef.d)}</p><div class="opts">${cfgSel}
    <label>Layout<select id="oLay">${Object.entries(D.layouts).map(([k, v]) => `<option value="${k}" ${k === S.layout ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
    <label>Start at level<select id="oStart">${[1, 3, 5, 10, 15, 20, 30].map(v => `<option ${v === c.start ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <label>Pace<select id="oPace">${[['relaxed', 'Relaxed'], ['normal', 'Normal'], ['intense', 'Intense']].map(([k, v]) => `<option value="${k}" ${k === S.gameSpeed ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <p class="small">Levels never end. Esc pauses. ${gdef.kind === 'chars' ? 'Best with single-key configurations like Home row, Numpad or Symbols.' : ''}</p>
    <div class="row" style="justify-content:center"><button class="btn sun big" data-primary id="oGo">Start (Enter)</button><button class="btn ghost" data-esc id="oBack2">All games</button></div>`,
    {oGo: () => { const n = {start: +$('#oStart').value}; if ($('#oCfg')) n.cfg = $('#oCfg').value; if ($('#oCat')) n.cat = $('#oCat').value; S.layout = $('#oLay').value; S.gameSpeed = $('#oPace').value; T.saveS(); lastCfg[gdef.id] = n; T.store.set('gcfg', lastCfg); start(n); }, oBack2: () => T.renderGames()});
}
function start(c) {
  gcfg = c; over.hidden = true; paused = false; game = new gdef.cls(c); P.played[gdef.id] = 1;
  $('#gCfgLabel').textContent = `${gdef.kind === 'quiz' ? (c.cat || 'All categories') : CONFIGS.find(x => x[0] === c.cfg)[1]} · ${D.layouts[S.layout].name}`;
  $('#gIn').focus({preventScroll: true});
}
T.openGame = (id, pre) => {
  gdef = GAMES.find(g => g.id === id); if (!gdef) return; T.stopActive && T.active && T.active.destroy(); T.active = null;
  $('#gamesList').hidden = true; $('#stageWrap').hidden = false; $('#gName').textContent = gdef.name; $('#gCfgLabel').textContent = '';
  T.activeGame = Host; fit(); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); setup(pre || {});
  $('#stageWrap').scrollIntoView({block: 'start'});
};
T.stopGame = () => { cancelAnimationFrame(raf); game = null; gdef = gdef; T.activeGame = null; over.hidden = true; $('#stageWrap').hidden = true; $('#gamesList').hidden = false; };
$('#gBack').onclick = () => { if (game && !game.over) { game.over = true; } T.stopGame(); T.renderGames(); };
$('#gPause').onclick = () => pause();
$('#stage').addEventListener('click', () => $('#gIn').focus({preventScroll: true}));
$('#gIn').addEventListener('input', e => { const v = e.target.value; e.target.value = ''; if (game && !paused && over.hidden) for (const ch of v) game.key(ch); });
}
