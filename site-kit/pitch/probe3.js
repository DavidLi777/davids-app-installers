const { chromium } = require('playwright-core');
const EXE = process.env.HOME + '/.cache/ms-playwright/chromium-1140/chrome-linux/chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const T = [['3','https://everprosperous-business-card-studios.base44.app','#team'],['5','https://everprosperous-qr-menus.base44.app','#branches'],['13','https://everprosperous-equipment-trackers.base44.app','#inventory'],['22','https://ever-prosperous-purchase-orders-b220406d.base44.app','#partner'],['59','https://ever-prosperous-kitchen-prep-par-s-c406ddf8.base44.app','#par-master'],['72','https://ever-prosperous-retail-schedule-pa-4e753c77.base44.app','#associates'],['69','https://ever-prosperous-impulse-zone-endca-e30b2b70.base44.app','#vault'],['71','https://ever-prosperous-menu-costing-recip-251bcf1e.base44.app','#studio']];
(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
  for (const [n, u, h] of T) {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    await p.goto(u + '/', { waitUntil: 'load' }); await sleep(2500);
    await p.evaluate(() => document.querySelectorAll('.eps-ov,[role=dialog]').forEach(x => x.remove()));
    const r = await p.evaluate(async (h) => {
      const a = [...document.querySelectorAll('a[href="' + h + '"]')].find(x => x.getBoundingClientRect().height > 0);
      if (!a) return 'no link';
      const snap = () => [...document.querySelectorAll('section,main,[class*=view],[class*=tab],[id]')].filter(e => e.getBoundingClientRect().height > 0).length + ':' + Math.round(scrollY) + ':' + document.body.innerText.length;
      const s0 = snap(); a.click(); await new Promise(r => setTimeout(r, 1200)); const s1 = snap();
      return (s0 === s1 ? 'NOTHING HAPPENED' : 'works') + ' ' + s0 + ' -> ' + s1 + ' text="' + a.innerText.trim().slice(0, 30) + '"';
    }, h);
    console.log(n, h, r);
  }
  // site 62 error trace
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  p.on('pageerror', e => console.log('62 ERR', (e.stack || e.message).split('\n').slice(0, 3).join(' | ').slice(0, 400)));
  await p.goto('https://ever-prosperous-shelf-tag-barcode-b3c09960.base44.app/', { waitUntil: 'load' }); await sleep(2500);
  await p.evaluate(() => { document.querySelectorAll('.eps-ov,[role=dialog]').forEach(x => x.remove()); const b = [...document.querySelectorAll('button')].find(b => /load example/i.test(b.innerText)); b && b.click(); });
  await sleep(1500);
  await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const ins = [...document.querySelectorAll('input[type=text],input:not([type]),input[type=number],textarea')].filter(i => vis(i) && !i.readOnly && !i.closest('.epp,header,footer')).slice(0, 4); ins.forEach((i, k) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, i.type === 'number' ? '12' : 'X' + k); console.log('field', i.id); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); });
  await sleep(1500);
  await b.close();
})();
