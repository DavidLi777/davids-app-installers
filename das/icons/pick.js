// node pick.js : captures the brand logo at a known point on each site at 16x scale
const { chromium } = require('playwright');
const S = {
  bestjournal:['https://ultima-journal-7b8a4977.base44.app/',37,38], bigscreen:['https://bigscreen-relay-4642e5d5.base44.app/',27,28],
  dayform:['https://dayform-app.base44.app/',72,30], mapography:['https://mapography.base44.app/',22,29],
  medregimen:['https://dosekeeper-0771c37d.base44.app/',38,41], parking:['https://my-parking-finder.base44.app/',33,32],
  periodic:['https://periodic-table-encyclopedia.base44.app/',37,42], sizewise:['https://sizewise-225a4d80.base44.app/',65,35],
  studyhelper:['https://my-personal-study.base44.app/',37,37], tire:['https://fantasti-tire-reference.base44.app/',99,28],
  ultimacalc:['https://ultimacalculator.base44.app/','.logo svg, [class*=logo] svg, header svg',0], volumemixer:['https://volume-mixer-59046828.base44.app/',77,33]
};
(async () => {
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(S);
  const b = await chromium.launch();
  for (const id of only) {
    const [u, x, y] = S[id];
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 16 });
    const p = await ctx.newPage(); const out = { id };
    try {
      await p.goto(u, { waitUntil: 'commit', timeout: 60000 }); await p.waitForTimeout(8000);
      await p.addStyleTag({ content: '*{filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' });
      await p.evaluate(() => { document.querySelectorAll('[role=dialog],.ux-ov,[aria-modal=true]').forEach(e => e.remove()); [...document.querySelectorAll('body *')].forEach(e => { const cs = getComputedStyle(e); if ((cs.position === 'fixed' || cs.position === 'absolute') && e.offsetWidth >= innerWidth * .9 && e.offsetHeight >= innerHeight * .8) e.remove(); }); });
      await p.waitForTimeout(500);
      const info = await p.evaluate(([x, y]) => {
        let e = (typeof x === 'string') ? document.querySelector(x) : document.elementFromPoint(x, y), best = null; if (typeof x === 'string' && e) { best = e; }
        for (let a = (best ? null : e); a && a !== document.body; a = a.parentElement) { const r = a.getBoundingClientRect(); const ratio = r.width / r.height; if (r.width >= 14 && r.width <= 70 && ratio > .7 && ratio < 1.4) best = a; if (r.width > 80) break; }
        if (!best) return null; best.setAttribute('data-pick', '1');
        const sq = el => { el.style.setProperty('border-radius', '0', 'important'); el.style.setProperty('clip-path', 'none', 'important'); el.style.setProperty('mask-image', 'none', 'important'); };
        sq(best); best.querySelectorAll('*').forEach(sq);
        best.querySelectorAll('rect').forEach(rc => { const svg = rc.ownerSVGElement; if (!svg) return; const vb = svg.viewBox && svg.viewBox.baseVal; const W = vb && vb.width || svg.width.baseVal.value, H = vb && vb.height || svg.height.baseVal.value; const w = rc.width.baseVal.value, h = rc.height.baseVal.value; if (w >= W * .85 && h >= H * .85) { rc.setAttribute('rx', '0'); rc.setAttribute('ry', '0'); rc.setAttribute('x', vb ? vb.x : 0); rc.setAttribute('y', vb ? vb.y : 0); rc.setAttribute('width', W); rc.setAttribute('height', H); } });
        if (best.tagName === 'svg') { best.querySelectorAll('rect').forEach(()=>{}); } const r = best.getBoundingClientRect(); const cs = getComputedStyle(best);
        return { tag: best.tagName, cls: String(best.className && best.className.baseVal !== undefined ? best.className.baseVal : best.className), w: r.width, h: r.height, bg: cs.backgroundColor, bgi: cs.backgroundImage.slice(0, 200), rad: cs.borderRadius, pbg: getComputedStyle(best.parentElement).backgroundColor };
      }, [x, y]);
      out.info = info;
      if (info) { const el = await p.$('[data-pick]'); out.png = (await el.screenshot({ omitBackground: true })).toString('base64'); }
    } catch (e) { out.err = String(e).slice(0, 200); }
    console.log(JSON.stringify(out)); await ctx.close();
  }
  await b.close();
})();
