/* Hides developer buttons and links from everyone except the site's admin.
   The admin is recognised from the signed-in account (role "admin"); everyone else never sees them. */
(function () {
  'use strict';
  if (window.__dasDevhide) return; window.__dasDevhide = 1;
  var d = document.documentElement;
  try {
    var st = document.createElement('style');
    st.textContent = 'html:not(.das-admin) [data-das-dev],html:not(.das-admin) a[href="/developer"],html:not(.das-admin) a[href^="/developer?"],html:not(.das-admin) a[href^="/developer#"],html:not(.das-admin) a[href="#developers"],html:not(.das-admin) a[href="#developer"],html:not(.das-admin) a[href$="developers.html"]{display:none!important}';
    (document.head || d).appendChild(st);
  } catch (e) {}
  var RX = /^([^\w\s]{1,4}\s*)?(developers?|developer (dashboard|page|tools|settings|mode|panel|hub|options|console|studio)|developers? (&|and) (brand )?icons|developers and brand( icons)?|dev (tools|mode|panel|hub|options)|devtools|dev)(\s*[›→»>])?$/i;
  function mark() {
    var bs = document.querySelectorAll('button,a,[role=button],[role=tab],[role=menuitem],summary,option');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i]; if (b.hasAttribute('data-das-dev')) continue;
      var t = (b.textContent || '').replace(/\s+/g, ' ').trim();
      if (t && t.length < 40 && RX.test(t)) b.setAttribute('data-das-dev', '');
    }
  }
  var q = 0;
  function sched() { if (q) return; q = 1; setTimeout(function () { q = 0; mark(); }, 300); }
  try { new MutationObserver(sched).observe(d, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark); else mark();
  // Is the visitor the admin?
  function admin() { d.classList.add('das-admin'); try { sessionStorage.setItem('das-admin', '1'); } catch (e) {} }
  try { if (sessionStorage.getItem('das-admin') === '1') d.classList.add('das-admin'); } catch (e) {}
  try {
    var app = localStorage.getItem('base44_app_id') || (window.__BASE44_APP_ID__ || '');
    var tok = '';
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/access_token|^token$|auth_token/i.test(k)) { tok = localStorage.getItem(k) || ''; break; } }
    tok = tok.replace(/^"|"$/g, '');
    var check = function (id) {
      if (!id) return;
      fetch('/api/apps/' + id + '/entities/User/me', { credentials: 'include', headers: tok ? { Authorization: 'Bearer ' + tok } : {} })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (u) { if (u && u.role === 'admin') admin(); else { try { sessionStorage.removeItem('das-admin'); } catch (e) {} d.classList.remove('das-admin'); } }).catch(function () {});
    };
    if (app) check(app); else setTimeout(function () { check(localStorage.getItem('base44_app_id')); }, 2500);
  } catch (e) {}
  // Kit sites also announce the member (including admins) themselves.
  window.addEventListener('kit:member', function (ev) { if (ev.detail && ev.detail.isAdmin) admin(); });
  if (window.KIT && window.KIT.me && window.KIT.me.isAdmin) admin();
})();
