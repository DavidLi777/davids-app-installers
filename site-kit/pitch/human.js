// "Human run": a first-time visitor walks through each site on desktop and phone.
// node human.js sites.txt [concurrency]   (lines: "<n> <origin>")
const { chromium } = require('playwright-core');
const fs = require('fs');
const EXE = process.env.HOME + '/.cache/ms-playwright/chromium-1140/chrome-linux/chrome';
const sites = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(l => l.split(' '));
const CONC = +(process.argv[3] || 4);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const SCAN = () => {
  const vis = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const out = {};
  const txt = document.body.innerText;
  const bad = [];
  for (const [re, lab] of [[/\bundefined\b/g, 'undefined'], [/\bNaN\b/g, 'NaN'], [/\[object Object\]/g, '[object Object]'], [/\$\{[^}]{0,40}\}/g, '${…}'], [/\bnull\b(?! (?:and|or|hypothesis))/g, 'null'], [/lorem ipsum/gi, 'lorem'], [/\bTODO\b/g, 'TODO'], [/\bInfinity\b/g, 'Infinity']]) {
    const m = txt.match(re); if (m) bad.push(lab + '×' + m.length);
  }
  out.badText = bad;
  const uk = (txt.match(/\b(colour|colours|organis(e|ed|ation)|catalogue|licence|cheque|centre|favourite|behaviour|analys(e|ed)|customis(e|ed)|optimis(e|ed))\b/gi) || []);
  out.ukSpell = [...new Set(uk.map(x => x.toLowerCase()))];
  out.brokenImg = [...document.images].filter(i => vis(i) && i.complete && i.naturalWidth === 0).length;
  out.unlabeledBtn = [...document.querySelectorAll('button,[role=button]')].filter(b => vis(b) && !(b.innerText || '').trim() && !b.getAttribute('aria-label') && !b.getAttribute('title')).length;
  out.deadHash = [...document.querySelectorAll('a[href^="#"]')].filter(a => { const h = a.getAttribute('href'); return vis(a) && h.length > 1 && !/^#\//.test(h) && !document.getElementById(decodeURIComponent(h.slice(1))) && !document.querySelector('[name="' + h.slice(1) + '"]'); }).map(a => a.getAttribute('href')).slice(0, 5);
  out.tiny = [...document.querySelectorAll('p,li,span,label,td,small,a,button')].filter(e => vis(e) && e.childElementCount === 0 && (e.innerText || '').trim().length > 3 && parseFloat(getComputedStyle(e).fontSize) < 11).length;
  out.overflowX = Math.max(0, document.documentElement.scrollWidth - innerWidth);
  out.h1 = [...document.querySelectorAll('h1')].filter(vis).length;
  out.inputsNoLabel = [...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),select,textarea')].filter(i => vis(i) && !i.getAttribute('aria-label') && !i.getAttribute('placeholder') && !(i.id && document.querySelector('label[for="' + i.id + '"]')) && !i.closest('label')).length;
  const ov = [...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); if (!(s.position === 'fixed' || s.position === 'sticky') || !vis(e)) return false; const r = e.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.45; });
  out.bigOverlay = ov.map(e => (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ')[0]).slice(0, 3);
  return out;
};

async function closePopups(p) {
  for (let i = 0; i < 4; i++) {
    const did = await p.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      const dlg = [...document.querySelectorAll('[role=dialog],dialog[open],.modal,.eps-ov,.overlay,[class*="popup"],[class*="welcome"]')].filter(vis);
      for (const d of dlg) {
        const b = [...d.querySelectorAll('button,a,[role=button]')].filter(vis).find(b => /^(×|✕|x|close|got it|skip|no thanks|maybe later|start|continue|let'?s go|ok|dismiss|explore)/i.test((b.innerText || b.getAttribute('aria-label') || '').trim()));
        if (b) { b.click(); return (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 20); }
      }
      return '';
    });
    if (!did) break;
    await sleep(500);
  }
  await p.keyboard.press('Escape').catch(() => {});
}

async function run(n, url, b) {
  const R = { n, url, err: [], net: [], steps: [] };
  for (const vp of [{ w: 1280, h: 800, tag: 'desk' }, { w: 390, h: 844, tag: 'phone', mobile: true }]) {
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, userAgent: vp.mobile ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : undefined });
    await ctx.addInitScript(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; window.alert = () => {}; window.confirm = () => true; window.prompt = () => ''; });
    const p = await ctx.newPage();
    p.on('pageerror', e => R.err.push(vp.tag + ': ' + String(e.message).slice(0, 160)));
    p.on('console', m => { if (m.type() === 'error' && !/Content-Security-Policy|favicon|ERR_BLOCKED|net::ERR|Failed to load resource/.test(m.text())) R.err.push(vp.tag + ' console: ' + m.text().slice(0, 160)); });
    p.on('response', r => { const u = r.url(); if (r.status() >= 400 && u.startsWith(url) && !/favicon|\.map$/.test(u)) R.net.push(vp.tag + ' ' + r.status() + ' ' + u.replace(url, '').slice(0, 60)); });
    const t0 = Date.now();
    try { await p.goto(url + '/?human=1', { waitUntil: 'load', timeout: 45000 }); } catch (e) { R.steps.push(vp.tag + ' LOAD FAIL ' + String(e).slice(0, 80)); await ctx.close(); continue; }
    await sleep(2500);
    R[vp.tag + 'Load'] = Date.now() - t0;
    const first = await p.evaluate(SCAN);
    R[vp.tag + 'Popup'] = first.bigOverlay;
    await closePopups(p);
    await sleep(500);
    const s0 = await p.evaluate(SCAN);
    R[vp.tag] = s0;
    if (vp.tag === 'desk') {
      // first-time visitor actions
      const act = async (label, fn) => { try { const r = await p.evaluate(fn); R.steps.push(label + ': ' + r); await sleep(1200); } catch (e) { R.steps.push(label + ' FAIL ' + String(e).slice(0, 80)); } };
      await act('startFree', () => { const b = document.querySelector('[data-epp="start"]'); if (!b) return 'none'; const y = scrollY; b.click(); return new Promise(r => setTimeout(() => r(Math.abs(scrollY - y) > 50 ? 'scrolled' : 'NO-SCROLL'), 900)); });
      await act('example', () => { const vis = e => e.getBoundingClientRect().height > 0; const b = [...document.querySelectorAll('button,a')].filter(vis).find(b => /(load|try|see).{0,20}(example|sample|demo)/i.test(b.innerText)); if (!b) return 'none'; const before = document.body.innerText.length; b.click(); return new Promise(r => setTimeout(() => r('clicked "' + b.innerText.trim().slice(0, 30) + '" +' + (document.body.innerText.length - before) + 'ch'), 1200)); });
      await closePopups(p);
      await act('type', () => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const ins = [...document.querySelectorAll('input[type=text],input:not([type]),input[type=number],textarea')].filter(i => vis(i) && !i.readOnly && !i.disabled && !i.closest('#ep-pitch-more,.epp,[role=dialog],header,footer')).slice(0, 4); ins.forEach((i, k) => { i.focus(); const v = i.type === 'number' ? '12' : (k ? 'Test item ' + k : 'Acme Supply Co'); const set = Object.getOwnPropertyDescriptor(i.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set; set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); return ins.length + ' fields'; });
      await act('actions', () => { const vis = e => e.getBoundingClientRect().height > 0; const t = [...document.querySelectorAll('button,a')].filter(vis).map(b => b.innerText.trim()); const has = re => t.some(x => re.test(x)); return ['save', 'print', 'export|download|csv|pdf', 'add|new'].map(k => k.split('|')[0] + (has(new RegExp('\\b(' + k + ')', 'i')) ? '✓' : '✗')).join(' '); });
      await act('print', () => { const vis = e => e.getBoundingClientRect().height > 0; const b = [...document.querySelectorAll('button')].filter(vis).find(b => /^(print|save as pdf|print \/ save pdf|print this)/i.test(b.innerText.trim())); if (!b) return 'none'; b.click(); return new Promise(r => setTimeout(() => r(window.__printed ? 'print ok' : 'clicked, no print call'), 1500)); });
      const s1 = await p.evaluate(SCAN);
      R.afterUse = { badText: s1.badText, overflowX: s1.overflowX };
    }
    await ctx.close();
  }
  return R;
}

(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const q = sites.slice(); const res = [];
  await Promise.all(Array.from({ length: CONC }, async () => { while (q.length) { const [n, u] = q.shift(); try { res.push(await run(n, u, b)); } catch (e) { res.push({ n, url: u, fatal: String(e).slice(0, 200) }); } } }));
  await b.close();
  res.sort((a, c) => a.n - c.n);
  fs.writeFileSync('/tmp/pw/human.json', JSON.stringify(res));
  console.log('done', res.length);
})();
