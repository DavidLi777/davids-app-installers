const { chromium } = require('playwright-core');
const EXE = process.env.HOME + '/.cache/ms-playwright/chromium-1140/chrome-linux/chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
  for (const url of process.argv.slice(2)) {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    p.on('pageerror', e => console.log('PAGEERR', (e.stack || e.message).split('\n').slice(0, 4).join(' | ').slice(0, 500)));
    await p.goto(url, { waitUntil: 'load' }); await sleep(2500);
    await p.evaluate(() => document.querySelectorAll('.eps-ov,[role=dialog]').forEach(x => x.remove()));
    const ins = await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; return [...document.querySelectorAll('input[type=text],input:not([type]),input[type=number],textarea')].filter(i => vis(i) && !i.readOnly && !i.closest('.epp,header,footer')).slice(0, 4).map(i => (i.id ? '#' + i.id : '') + ' ' + (i.name || '') + ' ph=' + (i.placeholder || '').slice(0, 25) + ' type=' + i.type + ' val=' + i.value.slice(0, 15)); });
    console.log(url, JSON.stringify(ins));
    const hs = await p.$$('input[type=text],input:not([type]),input[type=number],textarea');
    let k = 0;
    for (const h of hs) { if (k >= 4) break; if (!(await h.isVisible())) continue; const inside = await h.evaluate(i => !!i.closest('.epp,header,footer') || i.readOnly); if (inside) continue; console.log('typing into', k); await h.fill(k ? 'Test item ' + k : 'Acme Supply Co').catch(e => console.log('fillerr', String(e).slice(0, 80))); await sleep(600); k++; }
    await sleep(1500);
  }
  await b.close();
})();
