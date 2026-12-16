// node logos.js -> prints one JSON line per site: {id, cands:[{kind, w,h, cls, svg?, png(base64)}]}
const { chromium } = require('playwright');
const SITES = {
  evergreen2:'https://evergreen-ambient-tree-72ea9397.base44.app/',
  ultimacalc:'https://ultimacalculator.base44.app/', medregimen:'https://dosekeeper-0771c37d.base44.app/',
  parking:'https://my-parking-finder.base44.app/', periodic:'https://periodic-table-encyclopedia.base44.app/',
  studyhelper:'https://my-personal-study.base44.app/', alleasychat:'https://all-easy-chat-295c72b9.base44.app/',
  bestjournal:'https://ultima-journal-7b8a4977.base44.app/', healthyroutine:'https://my-healthiest-habits.base44.app/',
  dayform:'https://dayform-app.base44.app/', sizewise:'https://sizewise-225a4d80.base44.app/',
  omniwire:'https://omniwire-da20170e.base44.app/', volumemixer:'https://volume-mixer-59046828.base44.app/',
  bigscreen:'https://bigscreen-relay-4642e5d5.base44.app/', evergreen:'https://evergreen-ambient-tree-72ea9397.base44.app/',
  mapography:'https://mapography.base44.app/', tire:'https://fantasti-tire-reference.base44.app/'
};
(async () => {
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(SITES);
  const b = await chromium.launch();
  for (const id of only) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 6 });
    const p = await ctx.newPage(); const out = { id, cands: [] };
    try {
      await p.goto(SITES[id], { waitUntil: 'commit', timeout: 60000 }); await p.waitForTimeout(5000);
      await p.evaluate(() => { document.querySelectorAll('[role=dialog],.ux-ov,[aria-modal=true]').forEach(e => e.remove()); [...document.querySelectorAll('body *')].forEach(e => { const cs = getComputedStyle(e); if ((cs.position === 'fixed' || cs.position === 'absolute') && e.offsetWidth >= innerWidth * .9 && e.offsetHeight >= innerHeight * .8) e.remove(); }); document.body.style.filter = 'none'; document.documentElement.style.filter='none'; });
      await p.waitForTimeout(400);
      const found = await p.evaluate(() => {
        const res = []; const els = [...document.querySelectorAll('svg,img,[class*=logo],[class*=brand] > span,[class*=mark]')];
        els.forEach((e, i) => {
          const r = e.getBoundingClientRect(); if (r.top > 260 || r.width < 16 || r.height < 16 || r.width > 140 || r.height > 140) return;
          const ratio = r.width / r.height; if (ratio < 0.75 || ratio > 1.33) return;
          if (e.closest('button') && !e.closest('[class*=brand],[class*=logo]')) return;
          const anc = e.closest('header,nav,[class*=brand],[class*=logo],[class*=top]'); if (!anc) return;
          e.setAttribute('data-cand', String(i));
          res.push({ i, kind: e.tagName.toLowerCase(), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), cls: (e.getAttribute('class') || '') + ' < ' + (e.parentElement && e.parentElement.className || ''), svg: e.tagName.toLowerCase() === 'svg' ? e.outerHTML.slice(0, 20000) : null, src: e.tagName === 'IMG' ? e.src : null });
        });
        return res.sort((a, b) => (a.x + a.y) - (b.x + b.y)).slice(0, 4);
      });
      for (const c of found) { const el = await p.$(`[data-cand="${c.i}"]`); if (el) { c.png = (await el.screenshot({ omitBackground: true, timeout: 8000 }).catch(() => null))?.toString('base64') || null; } out.cands.push(c); }
      out.head = (await p.screenshot({ clip: { x: 0, y: 0, width: 640, height: 90 }, type: 'jpeg', quality: 60, scale: 'css' })).toString('base64');
    } catch (e) { out.err = String(e).slice(0, 200); }
    console.log(JSON.stringify(out)); await ctx.close();
  }
  await b.close();
})();
