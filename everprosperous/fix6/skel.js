// node skel.js urls from to out
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [file, from, to, outf] = process.argv.slice(2);
  const urls = fs.readFileSync(file, 'utf8').trim().split('\n').map(l => l.split(/\s+/)).slice(+from, +to);
  const b = await chromium.launch(); const res = {};
  await Promise.all([0, 1, 2, 3].map(async k => {
    for (let n = k; n < urls.length; n += 4) {
      const [id, u] = urls[n]; const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
      try {
        await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 45000 }); await p.waitForTimeout(4000);
        res[id] = await p.evaluate(() => {
          const d = el => { const cs = getComputedStyle(el); return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '') + '[' + cs.display + (cs.position !== 'static' ? ',' + cs.position : '') + (cs.overflowX !== 'visible' ? ',ox:' + cs.overflowX : '') + (cs.flexWrap === 'wrap' ? ',wrap' : '') + ']'; };
          const tops = [...document.querySelectorAll('body *')].filter(el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.top < 5 && r.width > innerWidth * .9 && r.height > 30 && r.height < 300 && cs.display !== 'none'; });
          const t = tops.find(el => /(sticky|fixed)/.test(getComputedStyle(el).position)) || tops.find(el => el.tagName === 'HEADER') || tops[tops.length - 1];
          if (!t) return 'none';
          const tree = (el, dep) => d(el) + (dep < 2 && el.children.length ? ' { ' + [...el.children].filter(c => getComputedStyle(c).display !== 'none' && !/SCRIPT|STYLE/.test(c.tagName)).map(c => tree(c, dep + 1)).join(' , ').slice(0, 900) + ' }' : '');
          return tree(t, 0);
        });
      } catch (e) { res[id] = 'ERR ' + String(e).slice(0, 80); }
      await p.close();
    }
  }));
  await b.close(); fs.writeFileSync(outf, JSON.stringify(res, null, 1)); console.log('done');
})();
