// node scan.js <urlsfile> <from> <to> <out.json>
const { chromium } = require('playwright');
const fs = require('fs');
const SIZES = [[1920,1080],[1741,900],[1536,864],[1366,768],[1280,720],[1024,768],[820,1180],[768,1024],[600,900],[390,844],[360,740],[844,390],[667,375],[2560,1440]];
const PROBE = () => {
  const W = document.documentElement.clientWidth, H = innerHeight;
  const vis = el => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const inOverlay = el => el.closest('[role=dialog],.ux-ov,.epin-ov,.eppay-ov,dialog,.ux-gift,[aria-modal],.tip,[role=tooltip],[role=menu],.menu,.dropdown,.toast,#ux-ov');
  const name = el => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; if (el.className && typeof el.className === 'string') s += '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.'); const t = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30); return s + (t ? ' "' + t + '"' : ''); };
  const out = { hscroll: document.documentElement.scrollWidth > W + 1 ? document.documentElement.scrollWidth - W : 0, clip: [], spill: [], overlap: [], hdr: 0 };
  // leaves in first screen (plus header)
  const leaves = [];
  const all = document.body.querySelectorAll('*');
  for (const el of all) {
    if (/^(SCRIPT|STYLE|svg|path|g|OPTION|OPTGROUP|BR|HTML|BODY|CANVAS|IFRAME|TEMPLATE)$/i.test(el.tagName)) continue;
    if (el.closest('svg')) continue;
    if (inOverlay(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H * 1.6 || r.width < 2) continue;
    if (!vis(el)) continue;
    const ownText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    const ctrl = /^(BUTTON|SELECT|INPUT|TEXTAREA|IMG|A)$/.test(el.tagName) || el.getAttribute('role') === 'tab';
    const cs = getComputedStyle(el);
    if (ownText) {
      // text cut by its own box
      if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0 && cs.overflowX !== 'visible' && cs.textOverflow !== 'ellipsis' && !/(auto|scroll)/.test(cs.overflowX) && el.tagName !== 'SELECT' && el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA') out.clip.push(name(el) + ' own ' + (el.scrollWidth - el.clientWidth));
      if (el.scrollWidth > el.clientWidth + 3 && el.clientWidth > 0 && cs.overflowX === 'visible' && cs.display !== 'inline' && !/^(SELECT|INPUT|TEXTAREA)$/.test(el.tagName)) out.spill.push(name(el) + ' spill ' + (el.scrollWidth - el.clientWidth));
    }
    if (ownText || ctrl) {
      // cut by an ancestor that hides overflow
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const ac = getComputedStyle(a);
        if (/(hidden|clip|auto|scroll)/.test(ac.overflowX + ac.overflowY)) {
          const ar = a.getBoundingClientRect();
          const scrollX = /(auto|scroll)/.test(ac.overflowX), scrollY = /(auto|scroll)/.test(ac.overflowY);
          const cutX = (r.left < ar.left - 1 || r.right > ar.right + 1) && !(r.right <= ar.left || r.left >= ar.right);
          const cutY = (r.top < ar.top - 1 || r.bottom > ar.bottom + 1) && !(r.bottom <= ar.top || r.top >= ar.bottom);
          if ((cutX && !scrollX) || (cutY && !scrollY)) out.clip.push(name(el) + ' by ' + name(a).slice(0, 40));
          else if (cutX && scrollX && a.closest('header,nav,.top,.topbar,[class*=bar]') && r.top < 200) out.clip.push(name(el) + ' scrolled-off ' + name(a).slice(0, 40));
          break;
        }
        if (ac.position === 'fixed' || ac.position === 'absolute') break;
      }
      let inScroll = false; for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const ac = getComputedStyle(a); if (/(auto|scroll)/.test(ac.overflowX) && a.scrollWidth > a.clientWidth) { inScroll = true; break; } if (ac.position === 'fixed') { inScroll = true; break; } }
      if ((r.right > W + 1 || r.left < -1) && !inScroll && r.left < W && r.right > 0) out.clip.push(name(el) + ' offscreen');
      let lr = r; if (ownText && !ctrl) { const rg = document.createRange(); rg.selectNodeContents(el); lr = rg.getBoundingClientRect(); }
      const deco = cs.pointerEvents === 'none' && /(absolute|fixed)/.test(cs.position);
      if (!deco) leaves.push([el, lr]);
    }
  }
  // header height (fixed/sticky top bars)
  for (const el of document.body.querySelectorAll('header,nav,.top,.topbar')) { const cs = getComputedStyle(el); if (/(fixed|sticky)/.test(cs.position)) out.hdr = Math.max(out.hdr, Math.round(el.getBoundingClientRect().bottom)); }
  // overlaps between leaves
  for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
    const [a, ra] = leaves[i], [b, rb] = leaves[j];
    if (a.contains(b) || b.contains(a)) continue;
    const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    if (ix > 4 && iy > 4) {
      // is one hidden behind the other on purpose? check which is on top at the center of the overlap
      const cx = (Math.max(ra.left, rb.left) + Math.min(ra.right, rb.right)) / 2, cy = (Math.max(ra.top, rb.top) + Math.min(ra.bottom, rb.bottom)) / 2;
      const top = document.elementFromPoint(cx, cy);
      if (!top) continue;
      const sa = a.contains(top) || top.contains(a), sb = b.contains(top) || top.contains(b);
      out.overlap.push(name(a) + ' X ' + name(b) + ' ' + Math.round(ix) + 'x' + Math.round(iy) + (sa && sb ? '' : ''));
      if (out.overlap.length > 25) break;
    }
  }
  out.clip = [...new Set(out.clip)].slice(0, 25); out.spill = [...new Set(out.spill)].slice(0, 25);
  return out;
};
(async () => {
  const [file, from, to, outf] = process.argv.slice(2);
  const urls = fs.readFileSync(file, 'utf8').trim().split('\n').map(l => l.split(/\s+/)).slice(+from, +to);
  const b = await chromium.launch();
  const res = {};
  await Promise.all([0, 1, 2].map(async k => {
    for (let n = k; n < urls.length; n += 3) {
      const [id, u] = urls[n];
      const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
      await ctx.addInitScript(() => { try { localStorage.setItem('__scan', '1'); } catch (e) {} });
      const p = await ctx.newPage();
      const r = res[id] = {};
      try {
        await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await p.waitForTimeout(4500);
        if (process.env.INJ) { await p.addScriptTag({ path: process.env.INJ }); await p.waitForTimeout(1500); }
        await p.addStyleTag({ content: '[role=dialog],.ux-ov,#ux-ov,.epin-ov,.eppay-ov,[aria-modal=true]{display:none!important}' });
        for (const [w, h] of SIZES) {
          await p.setViewportSize({ width: w, height: h });
          await p.waitForTimeout(process.env.INJ ? 1300 : 900);
          r[w + 'x' + h] = await p.evaluate(PROBE);
        }
      } catch (e) { r.err = String(e).slice(0, 200); }
      await ctx.close();
    }
  }));
  await b.close();
  fs.writeFileSync(outf, JSON.stringify(res));
  console.log('done', Object.keys(res).length);
})();
