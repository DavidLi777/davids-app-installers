/* navgroups.js — turns a long flat row of section links into a few labelled
   dropdown menus (desktop) or one "Menu" sheet (phones). Every original link
   element is moved, never recreated, so its href and click handlers survive.
   Links not named in the config go into a "More" group, so nothing is lost.
   An item written 'Label|#target' adds a shortcut link to a spot deeper in the page.

   Usage: <script>window.NAV_GROUPS={nav:'nav.nav',groups:[{t:'Tools',items:['Tools','AI inspector']}]}</script>
          <script src="/navgroups.js" defer></script>                                            */
(function () {
  var C = window.NAV_GROUPS; if (!C) return;
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function run() {
    var nav = document.querySelector(C.nav); if (!nav || nav.dataset.ng) return; nav.dataset.ng = '1';
    var links = Array.prototype.slice.call(nav.querySelectorAll('a,button'));
    var byText = {}; links.forEach(function (a) { var k = norm(a.textContent); (byText[k] = byText[k] || []).push(a); });
    var used = new Set(), groups = [];
    C.groups.forEach(function (g) {
      var items = []; g.items.forEach(function (t) {
        if (t.indexOf('|') > 0) { var pr = t.split('|'), na = document.createElement('a'); na.textContent = pr[0]; na.href = pr[1]; items.push(na); return; }
        var l =(byText[norm(t)] || []).find(function (a) { return !used.has(a); }); if (l) { used.add(l); items.push(l); } });
      if (items.length) groups.push({ t: g.t, items: items });
    });

    var css = document.createElement('style');
    css.textContent =
      '.ng{display:flex;align-items:center;gap:4px;flex-wrap:nowrap;position:relative;overflow:visible!important}' +
      '.ng-g{position:relative}' +
      '.ng-b{font:inherit;font-weight:600;font-size:14.5px;color:inherit;background:transparent;border:0;border-radius:9px;padding:8px 12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;min-height:38px}' +
      '.ng-b:after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);opacity:.7}' +
      '.ng-b:hover,.ng-b[aria-expanded=true]{background:rgba(127,127,127,.18)}' +
      '.ng-b.on{box-shadow:inset 0 -2px 0 currentColor}' +
      '.ng-p{position:absolute;top:calc(100% + 6px);left:0;min-width:230px;max-width:min(92vw,560px);max-height:min(70vh,560px);overflow:auto;background:var(--ng-bg,#fff);color:var(--ng-fg,#15171c);border:1px solid rgba(127,127,127,.25);border-radius:14px;box-shadow:0 18px 48px rgba(0,0,0,.22);padding:8px;display:none;z-index:2147480000}' +
      '.ng-p.wide{columns:2;column-gap:4px;min-width:420px}' +
      '.ng-g.open .ng-p{display:block}' +
      '.ng-p a,.ng-p button{display:block;width:100%;text-align:left;break-inside:avoid;padding:9px 12px;border-radius:9px;color:inherit!important;text-decoration:none;font:inherit;font-size:14.5px;background:none;border:0;cursor:pointer;white-space:normal;line-height:1.3}' +
      '.ng-p a:hover,.ng-p a:focus-visible,.ng-p button:hover{background:rgba(127,127,127,.14);outline:none}' +
      '.ng-pin{font-weight:700;white-space:nowrap;padding:8px 12px;border-radius:9px}@media (max-width:820px){.ng .ng-pin{order:-1}}.ng-m{display:none;border:1px solid rgba(127,127,127,.45)!important;padding:8px 16px!important}.ng-m:after{display:none}' +
      '@media (max-width:820px){.ng .ng-g{display:none}.ng-m{display:inline-flex}' +
      '.ng.sheet .ng-g{display:block;position:static}.ng.sheet{position:fixed;inset:0;z-index:2147482500;background:var(--ng-bg,#fff);color:var(--ng-fg,#15171c);flex-direction:column;align-items:stretch;overflow:auto!important;padding:16px 16px 40px;gap:2px}' +
      '.ng.sheet .ng-g .ng-b{pointer-events:none;font-size:13px;text-transform:uppercase;letter-spacing:.06em;opacity:.6;padding:16px 6px 4px}.ng.sheet .ng-g .ng-b:after{display:none}' +
      '.ng.sheet .ng-p{display:block;position:static;box-shadow:none;border:0;padding:0;max-height:none;columns:1;min-width:0;max-width:none;background:transparent;color:inherit}' +
      '.ng.sheet .ng-p a{font-size:16px;padding:11px 8px}.ng.sheet .ng-m{align-self:flex-end;position:sticky;top:0;background:var(--ng-bg,#fff);z-index:1}}' +
      'html{scroll-behavior:smooth}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}';
    document.head.appendChild(css);

    // panel colours follow the page
    function solid(el) { while (el) { var c = getComputedStyle(el).backgroundColor; if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c; el = el.parentElement; } return '#fff'; }
    var bg = C.bg || solid(nav), fg = C.fg || getComputedStyle(nav).color || '#15171c';
    nav.style.setProperty('--ng-bg', bg); nav.style.setProperty('--ng-fg', fg);

    nav.classList.remove('scroll'); nav.classList.add('ng'); nav.innerHTML = '';
    var mb = document.createElement('button'); mb.type = 'button'; mb.className = 'ng-b ng-m'; mb.textContent = 'Menu'; mb.setAttribute('aria-expanded', 'false');
    nav.appendChild(mb);
    var gEls = [];
    (C.pin || []).forEach(function (t) { var l = (byText[norm(t)] || []).find(function (a) { return !used.has(a); }); if (l) { used.add(l); l.classList.add('ng-pin'); nav.appendChild(l); } });
    var rest = links.filter(function (a) { return !used.has(a) && !a.classList.contains('ng-pin'); });
    if (rest.length) groups.push({ t: C.more || 'More', items: rest });
    groups.forEach(function (g, i) {
      var w = document.createElement('div'); w.className = 'ng-g';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ng-b'; b.textContent = g.t; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'ng-p' + i);
      var p = document.createElement('div'); p.className = 'ng-p' + (g.items.length > 9 ? ' wide' : ''); p.id = 'ng-p' + i; p.setAttribute('role', 'menu');
      g.items.forEach(function (a) { a.setAttribute('role', 'menuitem'); p.appendChild(a); });
      w.appendChild(b); w.appendChild(p); nav.appendChild(w); gEls.push({ w: w, b: b, p: p, items: g.items });
      b.addEventListener('click', function (e) { e.stopPropagation(); var o = !w.classList.contains('open'); closeAll(); if (o) { w.classList.add('open'); b.setAttribute('aria-expanded', 'true'); var r = p.getBoundingClientRect(); if (r.right > innerWidth - 8) { p.style.left = 'auto'; p.style.right = '0'; } } });
      p.addEventListener('click', function (e) { if (e.target.closest('a,button')) { closeAll(); closeSheet(); } });
    });
    function closeAll() { gEls.forEach(function (g) { g.w.classList.remove('open'); g.b.setAttribute('aria-expanded', 'false'); }); }
    function closeSheet() { nav.classList.remove('sheet'); mb.textContent = 'Menu'; mb.setAttribute('aria-expanded', 'false'); document.documentElement.style.overflow = ''; }
    mb.addEventListener('click', function (e) { e.stopPropagation(); if (nav.classList.contains('sheet')) closeSheet(); else { nav.classList.add('sheet'); mb.textContent = 'Close'; mb.setAttribute('aria-expanded', 'true'); document.documentElement.style.overflow = 'hidden'; } });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) closeAll(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); closeSheet(); } });

    // sections land below the sticky header
    var hdr = nav.closest('header'); function setPad() { var h = hdr ? hdr.getBoundingClientRect().height : 0; document.documentElement.style.scrollPaddingTop = (h + 12) + 'px'; }
    setPad(); addEventListener('resize', setPad);

    // highlight the group of the section in view
    var map = []; gEls.forEach(function (g) { g.items.forEach(function (a) { var h = a.getAttribute('href') || ''; if (h[0] === '#' && h.length > 1) { var s = document.getElementById(h.slice(1)); if (s) map.push({ s: s, b: g.b }); } }); });
    if ('IntersectionObserver' in window && map.length) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { gEls.forEach(function (g) { g.b.classList.remove('on'); }); var m = map.find(function (x) { return x.s === en.target; }); if (m) m.b.classList.add('on'); } }); }, { rootMargin: '-40% 0px -55% 0px' });
      map.forEach(function (m) { io.observe(m.s); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
