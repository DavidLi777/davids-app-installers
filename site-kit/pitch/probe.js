const { chromium } = require('playwright-core');
const EXE = process.env.HOME + '/.cache/ms-playwright/chromium-1140/chrome-linux/chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [, , url, mode] = process.argv;
(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
  const phone = mode === 'phone';
  const ctx = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: phone });
  await ctx.addInitScript(() => { window.print = () => {}; window.alert = () => {}; window.confirm = () => true; });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGEERR', (e.stack || e.message).split('\n').slice(0, 3).join(' | ').slice(0, 400)));
  p.on('request', r => { if (/\/api\/(health|config)/.test(r.url())) console.log('REQ', r.url()); });
  await p.goto(url, { waitUntil: 'load' }); await sleep(3000);
  await p.evaluate(() => { document.querySelectorAll('.eps-ov,[role=dialog]').forEach(x => x.remove()); });
  if (mode === 'example') { await p.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find(b => /(load|try|see).{0,20}(example|sample|demo)/i.test(b.innerText)); b && b.click(); }); await sleep(2000); }
  const r = await p.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const out = {};
    const t = document.body.innerText; const m = [];
    for (const re of [/.{0,60}\$\{[^}]{0,40}\}.{0,40}/g, /.{0,50}\bnull\b.{0,50}/g, /.{0,50}\bNaN\b.{0,30}/g, /.{0,50}\bundefined\b.{0,30}/g]) (t.match(re) || []).slice(0, 3).forEach(x => m.push(x.replace(/\s+/g, ' ')));
    out.garbled = m;
    out.tiny = [...document.querySelectorAll('p,li,span,label,td,small,a,button,div')].filter(e => vis(e) && e.childElementCount === 0 && (e.innerText || '').trim().length > 3 && parseFloat(getComputedStyle(e).fontSize) < 11).slice(0, 12).map(e => { let a = e, path = []; for (let i = 0; i < 4 && a; i++) { path.push(a.tagName.toLowerCase() + (a.className ? '.' + String(a.className).split(' ')[0] : '')); a = a.parentElement; } return getComputedStyle(e).fontSize + ' "' + e.innerText.trim().slice(0, 30) + '" ' + path.join('<'); });
    const hd = [...document.querySelectorAll('header,#hdr,.hdr,.top,.topbar')].filter(vis).map(h => (h.id || h.className).toString().slice(0, 20) + ' pos=' + getComputedStyle(h).position + ' h=' + Math.round(h.getBoundingClientRect().height));
    out.header = hd; out.vh = innerHeight;
    out.unlabeled = [...document.querySelectorAll('button')].filter(b => vis(b) && !(b.innerText || '').trim() && !b.getAttribute('aria-label') && !b.title).map(b => b.outerHTML.slice(0, 160));
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
