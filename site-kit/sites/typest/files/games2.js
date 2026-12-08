/* typest — 10 more games */
{
const {Game, txt, rr, pick, ri, SUN, CORAL, CO, MONO, VW, VH} = T.G, {snd, tone} = T, R = Math.random;

/* 15. Asteroid Belt */
class Asteroids extends Game {
  init() { this.rocks = []; this.next = .5; this.kills = 0; this.ang = 0; this.beams = []; this.stars(110); }
  rock(big, x, y) { const a = R() * 7, d = 560; const text = this.fresh(this.rocks, () => this.pool.word(big ? this.level + 2 : Math.max(1, this.level - 2)));
    return {text, done: 0, x: x ?? VW / 2 + Math.cos(a) * d, y: y ?? VH / 2 + Math.sin(a) * d * .7, r: big ? 40 : 24, big, v: (14 + this.level * 3) * this.sp * (big ? .7 : 1.1) * (.85 + R() * .3), rot: R() * 6, vs: Array.from({length: 9}, () => .75 + R() * .3)}; }
  update(dt) {
    if ((this.next -= dt) <= 0) { this.next = Math.max(.7, 3 - this.level * .13) / this.sp; this.rocks.push(this.rock(R() < .35)); }
    const cx = VW / 2, cy = VH / 2;
    this.rocks.forEach(o => { const dx = cx - o.x, dy = cy - o.y, d = Math.hypot(dx, dy); o.x += dx / d * o.v * dt; o.y += dy / d * o.v * dt; o.rot += dt * .6; o.dist = d; if (d < 40 + o.r * .5 && !o.dead) { o.dead = true; this.burst(o.x, o.y, '#c9b48a', 30, 300); this.hurt(); } });
    this.rocks = this.rocks.filter(o => !o.dead); if (this.lock) { const t = Math.atan2(this.lock.y - cy, this.lock.x - cx); this.ang += (t - this.ang) * Math.min(1, dt * 12); }
    this.beams = this.beams.filter(b => (b.life -= dt) > 0);
  }
  key(ch) { const r = this.typeTargets(ch, this.rocks, (a, b) => a.dist - b.dist), tg = r === true ? this.lock : r && r !== true ? r : null;
    if (tg) { this.beams.push({x: tg.x, y: tg.y, life: .1}); snd('zap'); }
    if (r && r !== true) { const v = this.add(r.text.length * 12 * this.level); this.pop('+' + v, r.x, r.y); this.burst(r.x, r.y, '#c9b48a', 24, 240); snd('boom');
      if (r.big) for (let i = 0; i < 2; i++) { const n = this.rock(false, r.x + (i ? 30 : -30), r.y + (i ? -20 : 20)); n.v *= .7; this.rocks.push(n); }
      if (++this.kills >= 10 + this.level) { this.kills = 0; this.levelUp(); } } }
  draw(g) {
    g.fillStyle = '#070816'; g.fillRect(0, 0, VW, VH); this._st.forEach(s => { g.fillStyle = `rgba(255,255,255,${s.r / 2})`; g.fillRect(s.x, s.y, s.r, s.r); });
    const cx = VW / 2, cy = VH / 2;
    this.beams.forEach(b => { g.strokeStyle = '#7af7ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(b.x, b.y); g.stroke(); });
    this.rocks.forEach(o => { g.save(); g.translate(o.x, o.y); g.rotate(o.rot); g.fillStyle = o.big ? '#7d6a52' : '#958065'; g.beginPath(); o.vs.forEach((k, i) => { const a = i / o.vs.length * Math.PI * 2; g.lineTo(Math.cos(a) * o.r * k, Math.sin(a) * o.r * k); }); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(o.r * .2, -o.r * .2, o.r * .25, 0, 7); g.fill(); g.restore(); this.label(g, o, o.x, o.y - o.r - 18, 18, o === this.lock); });
    g.save(); g.translate(cx, cy); g.rotate(this.ang + Math.PI / 2); g.fillStyle = '#e8ebff'; g.beginPath(); g.moveTo(0, -22); g.lineTo(-15, 14); g.lineTo(0, 7); g.lineTo(15, 14); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = 'rgba(122,247,255,.25)'; g.beginPath(); g.arc(cx, cy, 46, 0, 7); g.stroke();
  }
}

/* 16. Key Invaders */
class Invaders extends Game {
  init() { this.wave(); this.cx = VW / 2; }
  wave() { const rows = Math.min(5, 2 + Math.floor(this.level / 3)), cols = 8; this.inv = []; this.ox = 0; this.oy = 0; this.dir = 1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const text = this.fresh(this.inv, () => this.level < 4 ? this.pool.ch() : this.level < 8 ? this.pool.ch() + this.pool.ch() : this.pool.word(1)); this.inv.push({text, done: 0, bx: 150 + c * 88, by: 90 + r * 56, row: r}); }
    this.total = this.inv.length; }
  update(dt) {
    const alive = this.inv.filter(i => !i.dead); if (!alive.length) return;
    const v = (24 + this.level * 5) * this.sp * (1 + (1 - alive.length / this.total) * 1.6); this.ox += this.dir * v * dt;
    const minX = Math.min(...alive.map(i => i.bx)) + this.ox, maxX = Math.max(...alive.map(i => i.bx)) + this.ox;
    if (maxX > VW - 40 || minX < 40) { this.dir *= -1; this.oy += 18; this.ox += this.dir * 4; }
    alive.forEach(i => { i.x = i.bx + this.ox; i.y = i.by + this.oy; });
    if (alive.some(i => i.y > 420)) { this.hurt(); if (!this.over) { this.say('They landed!'); this.wave(); } }
    if (this.lock) this.cx += (this.lock.x - this.cx) * Math.min(1, dt * 10);
    this.shotT = Math.max(0, (this.shotT || 0) - dt);
  }
  key(ch) { const alive = this.inv.filter(i => !i.dead); const r = this.typeTargets(ch, alive, (a, b) => b.y - a.y);
    if (r) { this.shotT = .08; this.shotTo = (r === true ? this.lock : r); snd('zap'); }
    if (r && r !== true) { const v = this.add(15 * this.level * r.text.length); this.pop('+' + v, r.x, r.y); this.burst(r.x, r.y, `hsl(${r.row * 60 + 120},80%,60%)`, 18);
      if (!this.inv.some(i => !i.dead)) { this.levelUp(); this.wave(); } } }
  draw(g) {
    g.fillStyle = '#04120a'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#0d2a18'; g.fillRect(0, 470, VW, 70);
    this.inv.forEach(i => { if (i.dead) return; const x = i.x, y = i.y, h = i.row * 60 + 120, f = Math.floor(this.t * 2) % 2; g.fillStyle = `hsl(${h},70%,55%)`;
      [[-14, -8, 28, 12], [-18, 0, 36, 8], [-18, 8, 6, 6], [12, 8, 6, 6], [f ? -12 : -6, 14, 6, 6], [f ? 6 : 0, 14, 6, 6]].forEach(([a, b, w, hh]) => g.fillRect(x + a, y + b - 14, w, hh));
      g.fillStyle = '#04120a'; g.fillRect(x - 8, y - 18, 5, 5); g.fillRect(x + 3, y - 18, 5, 5); this.label(g, i, x, y + 18, 16, i === this.lock); });
    if (this.shotT > 0 && this.shotTo) { g.strokeStyle = '#7dff9a'; g.lineWidth = 3; g.beginPath(); g.moveTo(this.cx, 470); g.lineTo(this.shotTo.x, this.shotTo.y); g.stroke(); }
    g.fillStyle = '#7dff9a'; g.fillRect(this.cx - 26, 478, 52, 14); g.fillRect(this.cx - 6, 466, 12, 14);
  }
}

/* 17. Word Stack (block drop) */
class Stack extends Game {
  init() { this.bl = []; this.next = .4; this.cleared = 0; this.cols = 6; this.cw = 140; this.x0 = (VW - 6 * 140) / 2; }
  update(dt) {
    if ((this.next -= dt) <= 0) { this.next = Math.max(.8, 3 - this.level * .12) / this.sp; this.bl.push({text: this.fresh(this.bl, () => this.pool.word(this.level)), done: 0, col: ri(0, this.cols - 1), y: 50, landed: false}); }
    const v = (40 + this.level * 6) * this.sp;
    for (let c = 0; c < this.cols; c++) { const col = this.bl.filter(b => b.col === c && !b.dead).sort((a, b) => b.y - a.y); let floor = VH - 16, n = 0;
      col.forEach(b => { if (!b.landed || b.y + 44 < floor - 1) { b.landed = false; b.y += v * dt; } if (b.y + 44 >= floor) { b.y = floor - 44; b.landed = true; } floor = b.y - 2; if (b.landed) n++; });
      if (n >= 9) { col.forEach(b => { b.dead = true; this.burst(this.x0 + c * this.cw + this.cw / 2, b.y, CORAL, 6); }); this.hurt(); } }
    this.bl = this.bl.filter(b => !b.dead);
  }
  key(ch) { const r = this.typeTargets(ch, this.bl, (a, b) => b.y - a.y);
    if (r && r !== true) { const x = this.x0 + r.col * this.cw + this.cw / 2, v = this.add(r.text.length * (r.landed ? 8 : 16) * this.level); this.pop('+' + v, x, r.y); this.burst(x, r.y + 22, SUN, 18); snd('ok'); if (++this.cleared >= 10 + this.level * 2) { this.cleared = 0; this.levelUp(); } } }
  draw(g) {
    g.fillStyle = '#1a1033'; g.fillRect(0, 0, VW, VH);
    for (let c = 0; c < this.cols; c++) { g.fillStyle = c % 2 ? '#20143f' : '#231746'; g.fillRect(this.x0 + c * this.cw, 60, this.cw, VH - 76); }
    g.fillStyle = 'rgba(255,85,119,.35)'; g.fillRect(this.x0, VH - 16 - 9 * 46, this.cols * this.cw, 2);
    this.bl.forEach(b => { const x = this.x0 + b.col * this.cw; g.fillStyle = `hsl(${(b.text.charCodeAt(0) * 37) % 360},65%,${b.landed ? 45 : 58}%)`; rr(g, x + 6, b.y, this.cw - 12, 44, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 10, b.y + 4, this.cw - 20, 5);
      g.font = `600 18px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(b.text).width, d = b.text.slice(0, b.done || 0), dw = g.measureText(d).width; g.textAlign = 'left';
      g.fillStyle = SUN; g.fillText(d, x + this.cw / 2 - w / 2, b.y + 23); g.fillStyle = '#fff'; g.fillText(b.text.slice(b.done || 0), x + this.cw / 2 - w / 2 + dw, b.y + 23);
      if (b === this.lock) { g.strokeStyle = SUN; g.lineWidth = 3; rr(g, x + 6, b.y, this.cw - 12, 44, 8); g.stroke(); } });
  }
}

/* 18. Fruit Slash */
class Fruit extends Game {
  init() { this.lives = 5; this.fr = []; this.next = .6; this.sl = 0; this.halves = []; }
  update(dt) {
    const k = this.sp * (1 + this.level * .025);
    if ((this.next -= dt) <= 0) { this.next = Math.max(.35, 1.4 - this.level * .07) / this.sp; const n = this.level > 4 && R() < .3 ? 2 : 1;
      for (let i = 0; i < n; i++) { const bomb = this.level > 2 && R() < .12, x = 160 + R() * 640; this.fr.push({text: this.fresh(this.fr, () => this.level > 8 && R() < .4 ? this.pool.ch() + this.pool.ch() : this.pool.ch()), done: 0, x, y: VH + 30, vx: (VW / 2 - x) * .35 + (R() - .5) * 60, vy: -(470 + R() * 110), r: 28, bomb, hue: pick([0, 30, 50, 90, 280, 330])}); } }
    this.fr.forEach(f => { f.x += f.vx * dt * k; f.y += f.vy * dt * k; f.vy += 420 * dt * k; if (f.y > VH + 50 && f.vy > 0 && !f.dead) { f.dead = true; if (!f.bomb) this.hurt(); } });
    this.fr = this.fr.filter(f => !f.dead); this.halves = this.halves.filter(h => (h.life -= dt) > 0); this.halves.forEach(h => { h.x += h.vx * dt; h.y += h.vy * dt; h.vy += 500 * dt; h.rot += h.vr * dt; });
  }
  key(ch) { const r = this.typeTargets(ch, this.fr, (a, b) => b.y - a.y);
    if (r && r !== true) { if (r.bomb) { this.burst(r.x, r.y, '#ff8a3a', 50, 400, 5); this.pop('BOMB!', r.x, r.y, CORAL, 30); this.hurt(); return; }
      [-1, 1].forEach(s => this.halves.push({x: r.x, y: r.y, vx: s * 120 + r.vx * .3, vy: -120, rot: 0, vr: s * 6, hue: r.hue, s, life: 1.2}));
      this.burst(r.x, r.y, `hsl(${r.hue},90%,65%)`, 18); const v = this.add(12 * this.level); this.pop('+' + v, r.x, r.y - 40); snd('hit'); if (++this.sl >= 15 + this.level * 2) { this.sl = 0; this.levelUp(); } } }
  draw(g) {
    const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#5b3a1f'); gr.addColorStop(1, '#2e1d10'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; for (let y = 40; y < VH; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(VW, y + 10); g.stroke(); }
    this.halves.forEach(h => { g.save(); g.translate(h.x, h.y); g.rotate(h.rot); g.fillStyle = `hsl(${h.hue},80%,55%)`; g.beginPath(); g.arc(0, 0, 26, h.s > 0 ? -Math.PI / 2 : Math.PI / 2, h.s > 0 ? Math.PI / 2 : Math.PI * 1.5); g.fill(); g.fillStyle = `hsl(${h.hue},90%,80%)`; g.fillRect(-2, -24, 4, 48); g.restore(); });
    this.fr.forEach(f => { if (f.bomb) { g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(f.x, f.y, 26, 0, 7); g.fill(); g.strokeStyle = '#ff8a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(f.x + 10, f.y - 22); g.lineTo(f.x + 18, f.y - 34); g.stroke(); }
      else { g.fillStyle = `hsl(${f.hue},80%,55%)`; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(f.x - 9, f.y - 9, 7, 0, 7); g.fill(); g.fillStyle = '#3a8a2a'; g.fillRect(f.x - 2, f.y - f.r - 8, 4, 10); }
      rr(g, f.x - 18, f.y - 15, 36, 30, 8); g.fillStyle = f === this.lock ? SUN : f.bomb ? CORAL : 'rgba(255,255,255,.92)'; g.fill(); txt(g, f.text, f.x, f.y + 1, f.text.length > 1 ? 15 : 20, '#15172b', 'center', 800, MONO); });
  }
}

/* 19. Deep Catch (fishing) */
class Fishing extends Game {
  init() { this.fish = []; this.next = .3; this.quota(); this.reel = []; }
  quota() { this.need = 6 + this.level; this.caught = 0; this.tmax = 50 / this.sp; this.tl = this.tmax; }
  update(dt) {
    if ((this.next -= dt) <= 0) { this.next = Math.max(.6, 2 - this.level * .08) / this.sp; const dir = R() < .5 ? 1 : -1, depth = 220 + R() * 270, size = (depth - 200) / 300;
      this.fish.push({text: this.fresh(this.fish, () => this.pool.word(Math.round(1 + size * (this.level + 2)))), done: 0, x: dir > 0 ? -60 : VW + 60, y: depth, dir, v: (50 + this.level * 6) * this.sp * (1.2 - size * .5), size, hue: ri(0, 360), ph: R() * 6}); }
    this.fish.forEach(f => { f.x += f.dir * f.v * dt; f.ph += dt * 6; if (f.x < -90 || f.x > VW + 90) f.dead = true; }); this.fish = this.fish.filter(f => !f.dead);
    this.reel.forEach(f => { f.y -= 260 * dt; f.x += (480 - f.x) * dt * 3; }); this.reel = this.reel.filter(f => f.y > 120);
    this.tl -= dt; if (this.tl <= 0) { this.say(`Only ${this.caught}/${this.need} fish`); this.hurt(); if (!this.over) this.quota(); }
  }
  key(ch) { const r = this.typeTargets(ch, this.fish, (a, b) => (a.dir > 0 ? VW - a.x : a.x) - (b.dir > 0 ? VW - b.x : b.x));
    if (r && r !== true) { this.reel.push(r); const v = this.add(Math.round(r.text.length * 12 * this.level * (1 + r.size))); this.pop('+' + v, r.x, r.y - 30); tone(500, .1, 'sine', .15, 300);
      if (++this.caught >= this.need) { const b = this.add(Math.round(this.tl * 20)); this.pop(`Quota! +${b}`, VW / 2, 160, SUN, 28); this.levelUp(); this.quota(); } } }
  drawFish(g, f, alpha = 1) { g.save(); g.globalAlpha = alpha; g.translate(f.x, f.y); g.scale(f.dir, 1); const s = 18 + f.size * 26; g.fillStyle = `hsl(${f.hue},70%,58%)`; g.beginPath(); g.ellipse(0, 0, s * 1.4, s * .7, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-s * 1.3, 0); g.lineTo(-s * 2.1, -s * .6 + Math.sin(f.ph) * 3); g.lineTo(-s * 2.1, s * .6 + Math.sin(f.ph) * 3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * .8, -s * .15, s * .18, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(s * .85, -s * .15, s * .08, 0, 7); g.fill(); g.restore(); }
  draw(g) {
    const sk = g.createLinearGradient(0, 0, 0, 160); sk.addColorStop(0, '#ffd59a'); sk.addColorStop(1, '#ffb3a0'); g.fillStyle = sk; g.fillRect(0, 0, VW, 160);
    const wa = g.createLinearGradient(0, 150, 0, VH); wa.addColorStop(0, '#2d9fd0'); wa.addColorStop(1, '#0a2a4a'); g.fillStyle = wa; g.fillRect(0, 150, VW, VH - 150);
    g.fillStyle = '#7a4a2a'; g.beginPath(); g.moveTo(400, 130); g.lineTo(560, 130); g.lineTo(530, 158); g.lineTo(430, 158); g.fill(); g.strokeStyle = '#5a3a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(540, 130); g.lineTo(600, 60); g.stroke();
    if (this.lock) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(600, 60); g.lineTo(this.lock.x, this.lock.y); g.stroke(); }
    this.fish.forEach(f => { this.drawFish(g, f); this.label(g, f, f.x, f.y - 30 - f.size * 20, 17, f === this.lock); });
    this.reel.forEach(f => this.drawFish(g, f, .8));
    rr(g, VW / 2 - 160, 172, 320, 10, 5); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill(); rr(g, VW / 2 - 160, 172, 320 * Math.max(0, this.tl / this.tmax), 10, 5); g.fillStyle = this.tl < 10 ? CORAL : SUN; g.fill();
    txt(g, `${this.caught}/${this.need} fish`, VW / 2, 196, 15, '#fff', 'center', 800);
  }
}

/* 20. Sushi Rush (conveyor) */
const DISH = ['#ff7a5c', '#ff5f6d', '#ffd166', '#06d6a0', '#f4a261', '#e76f51'];
class Sushi extends Game {
  init() { this.pl = []; this.round(); }
  round() { this.tmax = 45 / this.sp; this.tl = this.tmax; this.earn = 0; this.target = 250 + this.level * 120; this.stack = 0; }
  update(dt) {
    const v = (55 + this.level * 7) * this.sp, last = this.pl[this.pl.length - 1];
    if (!last || last.x > 190) this.pl.push({text: this.fresh(this.pl, () => this.pool.word(this.level)), done: 0, x: -70, c: pick(DISH), k: ri(0, 2)});
    this.pl.forEach(p => { p.x += v * dt; if (p.x > VW + 70) p.dead = true; }); this.pl = this.pl.filter(p => !p.dead);
    this.tl -= dt; if (this.tl <= 0) { if (this.earn >= this.target) { this.add(this.earn); this.levelUp(); } else { this.say(`¥${this.earn} of ¥${this.target}`); this.hurt(); } if (!this.over) this.round(); }
  }
  key(ch) { const r = this.typeTargets(ch, this.pl, (a, b) => b.x - a.x);
    if (r && r !== true) { const price = r.text.length * 10; this.earn += price; this.stack++; this.add(price); this.pop(`¥${price}`, r.x, 230, SUN); tone(660, .06, 'triangle', .12); } }
  draw(g) {
    g.fillStyle = '#f3e3c3'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#c0392b'; g.fillRect(0, 0, VW, 60); for (let x = 30; x < VW; x += 120) { g.fillStyle = '#f7d8a8'; g.beginPath(); g.ellipse(x, 60, 18, 26, 0, 0, Math.PI); g.fill(); }
    g.fillStyle = '#8a5a34'; g.fillRect(0, 360, VW, 180); g.fillStyle = '#5c5f66'; g.fillRect(0, 260, VW, 90); g.fillStyle = '#6f737b';
    for (let x = -(this.t * (55 + this.level * 7) * this.sp) % 40; x < VW; x += 40) g.fillRect(x, 262, 3, 86);
    this.pl.forEach(p => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(p.x, 305, 50, 22, 0, 0, 7); g.fill(); g.strokeStyle = p.c; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#fbfbf3'; rr(g, p.x - 26, 290, 52, 18, 8); g.fill(); g.fillStyle = ['#ff7a5c', '#f6c344', '#2d2d2d'][p.k]; rr(g, p.x - 28, 282, 56, 12, 6); g.fill();
      this.label(g, p, p.x, 240, 18, p === this.lock); });
    for (let i = 0; i < Math.min(this.stack, 14); i++) { g.fillStyle = DISH[i % DISH.length]; g.beginPath(); g.ellipse(860, 470 - i * 7, 44, 10, 0, 0, 7); g.fill(); }
    txt(g, `¥${this.earn} / ¥${this.target}`, 30, 400, 26, '#fff', 'left', 800); txt(g, `${Math.ceil(this.tl)}s`, 30, 440, 20, this.tl < 10 ? '#ffd0d0' : '#f3e3c3', 'left', 700);
    rr(g, 30, 460, 300, 12, 6); g.fillStyle = 'rgba(0,0,0,.25)'; g.fill(); rr(g, 30, 460, 300 * Math.min(1, this.earn / this.target), 12, 6); g.fillStyle = this.earn >= this.target ? '#3ad07f' : SUN; g.fill();
  }
}

/* 21. Speed Gates (pace control) */
class Gates extends Game {
  init() { this.text = ''; this.more(); this.pos = 0; this.hist = []; this.by = 400; this.gates = []; this.passed = 0; this.errAt = -1;
    const l = T.P.tests.slice(-10); this.base = l.length ? Math.max(15, l.reduce((a, t) => a + t.wpm, 0) / l.length) : 30; this.maxW = Math.max(80, this.base * 2); this.spawnG(VW + 260); }
  more() { const w = []; for (let i = 0; i < 30; i++) w.push(this.pool.word(Math.min(this.level, 5))); this.text += (this.text ? ' ' : '') + w.join(' '); }
  spawnG(x) { const w = Math.max(10, 28 - this.level), c = this.base * (.7 + R() * .5) + this.level * 1.5; this.gates.push({x, lo: Math.max(0, c - w / 2), hi: c + w / 2}); }
  wy(w) { return 440 - Math.min(1, w / this.maxW) * 360; }
  get rw() { const now = this.t; this.hist = this.hist.filter(h => now - h < 3); return this.hist.length / 5 / (Math.min(3, Math.max(1, now)) / 60); }
  update(dt) {
    this.by += (this.wy(this.rw) - this.by) * Math.min(1, dt * 3);
    const v = 90 * this.sp; this.gates.forEach(gt => { gt.x -= v * dt; if (!gt.done && gt.x < 220) { gt.done = true; const w = this.rw; if (w >= gt.lo && w <= gt.hi) { const p = this.add(100 * this.level); this.pop(`In the zone +${p}`, 220, this.by - 30, '#3ad07f'); snd('ok'); if (++this.passed % 5 === 0) this.levelUp(); } else { this.pop(w < gt.lo ? 'Too slow!' : 'Too fast!', 220, this.by - 30, CORAL); this.hurt(); } } });
    const last = this.gates[this.gates.length - 1]; if (last.x < VW - 380) this.spawnG(VW + 40); this.gates = this.gates.filter(gt => gt.x > -60);
    if (this.pos > this.text.length - 60) this.more();
  }
  key(ch) { if (this.text[this.pos] === ch) { this.pos++; this.hit(); this.hist.push(this.t); this.errAt = -1; } else { this.miss(); this.errAt = this.pos; } }
  draw(g) {
    const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#5fc6ff'); gr.addColorStop(1, '#c9f0ff'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    for (let w = 20; w < this.maxW; w += 20) { const y = this.wy(w); g.strokeStyle = 'rgba(255,255,255,.5)'; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(0, y); g.lineTo(VW, y); g.stroke(); g.setLineDash([]); txt(g, w + ' wpm', VW - 8, y - 8, 11, 'rgba(0,40,80,.5)', 'right', 600); }
    this.gates.forEach(gt => { const top = this.wy(gt.hi), bot = this.wy(gt.lo); g.fillStyle = '#2f9e5b'; g.fillRect(gt.x - 22, 0, 44, top); g.fillRect(gt.x - 22, bot, 44, 440 - bot); g.fillStyle = '#3ad07f'; g.fillRect(gt.x - 28, top - 16, 56, 16); g.fillRect(gt.x - 28, bot, 56, 16);
      txt(g, `${Math.round(gt.lo)}–${Math.round(gt.hi)}`, gt.x, (top + bot) / 2, 13, 'rgba(0,40,80,.6)', 'center', 700); });
    const y = this.by; g.fillStyle = SUN; g.beginPath(); g.ellipse(220, y, 22, 17, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(230, y - 5, 6, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(232, y - 5, 3, 0, 7); g.fill();
    g.fillStyle = '#ff8a3a'; g.beginPath(); g.moveTo(240, y); g.lineTo(254, y + 4); g.lineTo(240, y + 8); g.fill(); g.fillStyle = '#e0a800'; g.beginPath(); g.ellipse(210, y + 2 + Math.sin(this.t * 20) * 4, 12, 6, -.4, 0, 7); g.fill();
    txt(g, `${Math.round(this.rw)} wpm`, 220, y + 34, 14, '#15172b', 'center', 800);
    rr(g, 20, 456, VW - 40, 70, 12); g.fillStyle = 'rgba(8,10,34,.85)'; g.fill(); g.font = `500 22px ${MONO}`; const cw = g.measureText('m').width, per = Math.floor((VW - 80) / cw), st = Math.max(0, this.pos - Math.floor(per * .3));
    [...this.text.slice(st, st + per)].forEach((c, i) => { const j = st + i; g.fillStyle = j < this.pos ? SUN : j === this.errAt ? CORAL : 'rgba(255,255,255,.85)'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(c, 40 + i * cw, 491); if (j === this.pos) { g.fillStyle = CORAL; g.fillRect(40 + i * cw, 506, cw, 3); } });
    txt(g, 'Type at the speed shown on each gate — faster flies higher.', VW / 2, 64, 14, 'rgba(0,40,80,.6)', 'center', 600);
  }
}

/* 22. Lane Racer */
class Lanes extends Game {
  init() { this.n = 4; this.lane = 1; this.cx = this.lx(1); this.cars = []; this.next = 1; this.dist = 0; this.road = 0; this.relabel(); }
  lx(i) { const w = 520 / this.n; return VW / 2 - 260 + w * i + w / 2; }
  relabel() { const s = new Set(); let g = 0; while (s.size < Math.min(this.n, this.pool.chars.length) && g++ < 300) s.add(this.pool.ch()); this.labels = [...s]; while (this.labels.length < this.n) this.labels.push(this.labels[0] + this.labels.length); }
  onLevel() { if (this.level === 6 && this.n < 5) { this.n = 5; this.relabel(); this.lane = Math.min(this.lane, 4); } }
  update(dt) {
    const v = (220 + this.level * 25) * this.sp; this.road += v * dt; this.dist += v * dt; this.add(0); this.score += Math.round(dt * 10 * this.level);
    if (this.dist > 4000) { this.dist = 0; this.levelUp(); }
    if ((this.next -= dt) <= 0) { this.next = Math.max(.45, 1.5 - this.level * .07) / this.sp; let l = ri(0, this.n - 1); this.cars.push({lane: l, y: -60, v: v * (.4 + R() * .3), hue: ri(0, 360)}); }
    this.cars.forEach(c => { c.y += (v - c.v) * dt; if (c.lane === this.lane && c.y > 400 && c.y < 500 && !c.hit) { c.hit = true; this.burst(this.cx, 450, '#ff8a3a', 30); this.hurt(); } });
    this.cars = this.cars.filter(c => c.y < VH + 80 && !c.hit); this.cx += (this.lx(this.lane) - this.cx) * Math.min(1, dt * 14);
  }
  key(ch) { const i = this.labels.indexOf(ch); if (i < 0 || i >= this.n) return this.miss(); if (i === this.lane) return this.hit(); this.lane = i; this.hit(); snd('zap'); this.relabel(); }
  car(g, x, y, col) { g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, x - 26, y - 40, 56, 86, 12); g.fill(); g.fillStyle = col; rr(g, x - 28, y - 44, 56, 86, 12); g.fill(); g.fillStyle = 'rgba(200,230,255,.85)'; rr(g, x - 20, y - 30, 40, 18, 5); g.fill(); rr(g, x - 20, y + 16, 40, 14, 5); g.fill(); }
  draw(g) {
    g.fillStyle = '#3e7a2e'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#34363d'; g.fillRect(VW / 2 - 270, 0, 540, VH); g.fillStyle = '#fff'; g.fillRect(VW / 2 - 270, 0, 6, VH); g.fillRect(VW / 2 + 264, 0, 6, VH);
    for (let i = 1; i < this.n; i++) { const x = VW / 2 - 260 + 520 / this.n * i; for (let y = (this.road % 80) - 80; y < VH; y += 80) g.fillRect(x - 2, y, 4, 40); }
    this.cars.forEach(c => this.car(g, this.lx(c.lane), c.y, `hsl(${c.hue},65%,50%)`)); this.car(g, this.cx, 450, CORAL);
    for (let i = 0; i < this.n; i++) { const x = this.lx(i); rr(g, x - 20, VH - 36, 40, 30, 8); g.fillStyle = i === this.lane ? 'rgba(255,255,255,.25)' : SUN; g.fill(); txt(g, this.labels[i], x, VH - 20, 17, '#15172b', 'center', 800, MONO); }
  }
}

/* 23. Lava Climb */
class Lava extends Game {
  init() { this.plats = [{x: VW / 2, y: 0, text: ''}]; for (let i = 0; i < 6; i++) this.addPlat(); this.p = 0; this.py = 0; this.px = VW / 2; this.lava = 320; this.cam = -380; this.jump = 0; this.climbed = 0; }
  addPlat() { const l = this.plats[this.plats.length - 1]; this.plats.push({x: Math.max(140, Math.min(VW - 140, l.x + (R() - .5) * 420)), y: l.y - 110, text: this.pool.word(this.level), done: 0}); }
  update(dt) {
    this.lava -= (14 + this.level * 3.5) * this.sp * dt; const tp = this.plats[this.p];
    this.jump = Math.max(0, this.jump - dt * 3); this.px += (tp.x - this.px) * Math.min(1, dt * 8); this.py += (tp.y - this.py) * Math.min(1, dt * 8);
    this.cam += ((this.py - 360) - this.cam) * Math.min(1, dt * 3);
    if (this.lava < this.py + 10 && !this.over) { this.burst(this.px, this.py - this.cam, '#ff8a3a', 40, 300); this.hurt(); this.lava = this.py + 260; }
  }
  key(ch) { const n = this.plats[this.p + 1]; this.lock = n;
    if (n.text[n.done] === ch) { n.done++; this.hit(); if (n.done >= n.text.length) { this.p++; this.jump = 1; this.addPlat(); const v = this.add(n.text.length * 12 * this.level); this.pop('+' + v, n.x, n.y - this.cam - 40); snd('ok'); if (++this.climbed % 10 === 0) this.levelUp(); } }
    else this.miss(); }
  draw(g) {
    const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#1a0b14'); gr.addColorStop(1, '#4a1414'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,120,60,.05)'; g.beginPath(); g.arc((i * 211 + 80) % VW, ((i * 137 - this.cam * .3) % VH + VH) % VH, 60, 0, 7); g.fill(); }
    this.plats.forEach((pl, i) => { const y = pl.y - this.cam; if (y < -40 || y > VH + 40) return; g.fillStyle = '#5b5560'; rr(g, pl.x - 70, y, 140, 18, 6); g.fill(); g.fillStyle = '#7c7582'; g.fillRect(pl.x - 66, y + 2, 132, 4);
      if (i === this.p + 1) this.label(g, pl, pl.x, y - 26, 20, true); else if (i > this.p + 1) txt(g, pl.text, pl.x, y - 26, 15, 'rgba(255,255,255,.45)', 'center', 600, MONO); });
    const jy = Math.sin(this.jump * Math.PI) * 40, y = this.py - this.cam - 22 - jy; g.fillStyle = '#9ad4ff'; rr(g, this.px - 14, y - 10, 28, 30, 10); g.fill(); g.fillStyle = '#15172b'; g.fillRect(this.px - 7, y - 2, 4, 6); g.fillRect(this.px + 3, y - 2, 4, 6);
    const ly = this.lava - this.cam; if (ly < VH) { const lg = g.createLinearGradient(0, ly, 0, VH); lg.addColorStop(0, '#ffb13b'); lg.addColorStop(.2, '#ff5a1f'); lg.addColorStop(1, '#8a1205'); g.fillStyle = lg; g.beginPath(); g.moveTo(0, VH); for (let x = 0; x <= VW; x += 30) g.lineTo(x, ly + Math.sin(x / 50 + this.t * 3) * 6); g.lineTo(VW, VH); g.fill(); }
    txt(g, `${this.climbed} m`, VW - 20, 76, 18, '#fff', 'right', 800);
  }
}

/* 24. Tile Rush */
class Tiles extends Game {
  init() { this.tl = []; this.nextY = -40; for (let i = 0; i < 6; i++) this.spawnT(); this.n = 0; }
  spawnT() { const top = this.tl.length ? Math.min(...this.tl.map(t => t.y)) : 260; this.tl.push({col: ri(0, 3), y: top - 130, ch: this.pool.ch(), hit: false}); }
  update(dt) {
    const v = (110 + this.level * 14) * this.sp; this.tl.forEach(t => { t.y += v * dt; if (!t.hit && t.y > VH && !t.gone) { t.gone = true; this.burst(this.cx(t.col), VH - 20, CORAL, 20); this.hurt(); } });
    this.tl = this.tl.filter(t => t.y < VH + 140 && !t.gone); while (this.tl.length < 8) this.spawnT();
  }
  cx(c) { return VW / 2 - 240 + c * 160 + 80; }
  key(ch) { const q = this.tl.filter(t => !t.hit).sort((a, b) => b.y - a.y)[0]; if (!q) return;
    if (q.ch === ch) { q.hit = true; this.hit(); tone([262, 330, 392, 523][q.col] * (this.combo % 8 > 3 ? 1.5 : 1), .18, 'triangle', .16); this.add(10 * this.level); if (++this.n % 30 === 0) this.levelUp(); } else this.miss(); }
  draw(g) {
    g.fillStyle = '#f7f7fb'; g.fillRect(0, 0, VW, VH); for (let c = 0; c <= 4; c++) { g.fillStyle = '#dcdff0'; g.fillRect(VW / 2 - 240 + c * 160 - 1, 0, 2, VH); }
    const next = this.tl.filter(t => !t.hit).sort((a, b) => b.y - a.y)[0];
    this.tl.forEach(t => { const x = VW / 2 - 240 + t.col * 160; g.fillStyle = t.hit ? 'rgba(92,109,255,.18)' : t === next ? '#15172b' : '#2a2d45'; g.fillRect(x + 3, t.y, 154, 120); if (!t.hit) txt(g, t.ch, x + 80, t.y + 60, 34, t === next ? SUN : '#fff', 'center', 800, MONO); });
    g.fillStyle = 'rgba(255,85,119,.15)'; g.fillRect(VW / 2 - 240, VH - 6, 640, 6);
  }
}

const S2 = (b, c) => b; // icons below are inline SVG fragments
T.GAMES.push(
 {id:'asteroids', name:'Asteroid Belt', cls:Asteroids, kind:'words', d:'Rocks drift in from every direction. Big ones split into two when you shoot them.', c:['#070816', '#7d6a52', '#7af7ff'], svg:'<circle cx="40" cy="30" r="14" fill="#7d6a52"/><circle cx="120" cy="62" r="10" fill="#958065"/><path d="M80 40l-8 16l8-4l8 4z" fill="#e8ebff"/><line x1="80" y1="45" x2="40" y2="30" stroke="#7af7ff" stroke-width="2"/>'},
 {id:'invaders', name:'Key Raiders', cls:Invaders, kind:'chars', d:'A marching formation of invaders, each wearing a key. Clear the wave before they land.', c:['#04120a', '#7dff9a', '#ffcf3d'], svg:[0, 1, 2].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${30 + c * 22}" y="${14 + r * 16}" width="14" height="9" fill="hsl(${r * 60 + 120},70%,55%)"/>`).join('')).join('') + '<rect x="72" y="74" width="20" height="7" fill="#7dff9a"/>'},
 {id:'stack', name:'Word Stack', cls:Stack, kind:'words', d:'Word blocks drop into six columns. Clear them before any column reaches the red line.', c:['#1a1033', '#6b4fd6', '#ffcf3d'], svg:'<rect x="30" y="58" width="30" height="14" rx="3" fill="#d04f88"/><rect x="30" y="42" width="30" height="14" rx="3" fill="#5c6dff"/><rect x="66" y="58" width="30" height="14" rx="3" fill="#3ad07f"/><rect x="102" y="20" width="30" height="14" rx="3" fill="#ffcf3d"/>'},
 {id:'fruit', name:'Orchard Slice', cls:Fruit, kind:'chars', d:'Fruit flies up wearing keys — slice it before it falls. Leave the bombs alone.', c:['#5b3a1f', '#ff5f6d', '#ffcf3d'], svg:'<circle cx="50" cy="40" r="14" fill="#ff5f6d"/><circle cx="110" cy="30" r="12" fill="#ffd166"/><circle cx="85" cy="62" r="11" fill="#1b1b1b"/><line x1="30" y1="70" x2="130" y2="15" stroke="#fff" stroke-width="2"/>'},
 {id:'fishing', name:'Deep Catch', cls:Fishing, kind:'words', d:'Reel in fish by typing their words. Deeper fish are bigger, longer and worth more. Meet the quota!', c:['#2d9fd0', '#0a2a4a', '#ffd59a'], svg:'<rect width="160" height="22" fill="#ffd59a"/><ellipse cx="60" cy="55" rx="16" ry="8" fill="#ff7a5c"/><ellipse cx="110" cy="72" rx="20" ry="10" fill="#ffd166"/><line x1="110" y1="6" x2="60" y2="55" stroke="#fff"/>'},
 {id:'sushi', name:'Sushi Rush', cls:Sushi, kind:'words', d:'Dishes glide past on a conveyor belt. Type them to eat and hit the bill target before time runs out.', c:['#f3e3c3', '#5c5f66', '#c0392b'], svg:'<rect width="160" height="14" fill="#c0392b"/><rect y="44" width="160" height="24" fill="#5c5f66"/><ellipse cx="50" cy="56" rx="18" ry="8" fill="#fff"/><rect x="40" y="48" width="20" height="6" rx="3" fill="#ff7a5c"/><ellipse cx="110" cy="56" rx="18" ry="8" fill="#fff"/><rect x="100" y="48" width="20" height="6" rx="3" fill="#2d2d2d"/>'},
 {id:'gates', name:'Speed Gates', cls:Gates, kind:'words', d:'Your bird flies as high as your typing speed. Hold your pace inside each gate — not too slow, not too fast.', c:['#5fc6ff', '#2f9e5b', '#ffcf3d'], svg:'<rect x="96" y="0" width="16" height="30" fill="#2f9e5b"/><rect x="96" y="56" width="16" height="34" fill="#2f9e5b"/><ellipse cx="50" cy="44" rx="10" ry="8" fill="#ffcf3d"/>'},
 {id:'lanes', name:'Lane Racer', cls:Lanes, kind:'chars', d:'Dodge traffic by typing the key under the lane you want. Keys reshuffle after every move.', c:['#3e7a2e', '#34363d', '#ff5577'], svg:'<rect x="40" y="0" width="80" height="90" fill="#34363d"/><rect x="78" y="0" width="3" height="90" fill="#fff" opacity=".5"/><rect x="88" y="54" width="18" height="26" rx="4" fill="#ff5577"/><rect x="52" y="16" width="18" height="26" rx="4" fill="#5c6dff"/>'},
 {id:'lava', name:'Lava Climb', cls:Lava, kind:'words', d:'The lava is rising. Type the word on the next ledge to leap up before it catches you.', c:['#1a0b14', '#ff5a1f', '#9ad4ff'], svg:'<rect x="30" y="20" width="40" height="6" rx="3" fill="#7c7582"/><rect x="90" y="40" width="40" height="6" rx="3" fill="#7c7582"/><rect x="104" y="28" width="10" height="12" rx="3" fill="#9ad4ff"/><rect y="70" width="160" height="20" fill="#ff5a1f"/>'},
 {id:'tiles', name:'Tile Rush', cls:Tiles, kind:'chars', d:'Piano tiles scroll down with keys on them. Hit them in order, bottom first, and play a melody.', c:['#f7f7fb', '#15172b', '#5c6dff'], svg:'<rect x="20" y="10" width="28" height="30" fill="#15172b"/><rect x="62" y="44" width="28" height="30" fill="#15172b"/><rect x="104" y="0" width="28" height="22" fill="#2a2d45"/>'}
);
}
