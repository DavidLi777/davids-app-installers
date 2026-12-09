/* EverProsperous QA run — clicks through a live page and reports problems. Not installed on any site. */
window.QA = {
  run: async function (opts) {
    opts = opts || {};
    var R = { url: location.href, errors: [], checks: {}, problems: [] };
    var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var vis = function (el) { if (!el) return false; var s = getComputedStyle(el); if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    window.addEventListener("error", function (e) { R.errors.push("error: " + (e.message || e.type) + (e.filename ? " @" + e.filename.split("/").pop() + ":" + e.lineno : "")); });
    window.addEventListener("unhandledrejection", function (e) { R.errors.push("promise: " + String(e.reason && (e.reason.message || e.reason)).slice(0, 160)); });
    var esc = function () { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); };
    var overlayOpen = function () { return [].slice.call(document.querySelectorAll("#ux-ov,.ux-ov,[role=dialog],dialog[open],.modal.on,.modal.open,#mwrap.open,.mwrap.open,.overlay.open,.sheet.open")).some(vis); };
    var closeAll = async function () {
      for (var i = 0; i < 3 && overlayOpen(); i++) {
        esc(); await sleep(150);
        [].slice.call(document.querySelectorAll(".ux-ov .ux-x,[data-close],.ux-dlg [aria-label^='Close'],[aria-label='Close'],.m-h .btn.icon")).filter(vis).slice(0, 2).forEach(function (b) { try { b.click(); } catch (e) {} });
        await sleep(200);
      }
    };
    await sleep(opts.wait || 1500);
    // 1. top bar
    var more = document.querySelector(".epux-more");
    R.checks.moreMenu = !!more;
    var items = more ? [].slice.call(more.querySelectorAll(".epux-panel [data-ux-a],.epux-panel [data-epux]")).map(function (b) { return b.getAttribute("data-ux-a") || b.getAttribute("data-epux"); }) : [];
    R.checks.menuItems = items.join(",");
    ["share", "gift", "settings", "help", "dev"].forEach(function (k) { if (items.indexOf(k) < 0) R.problems.push("More menu is missing: " + k); });
    for (var k of ["share", "gift", "settings", "help", "dev"]) {
      if (!more) break;
      more.querySelector(".epux-mbtn").click(); await sleep(150);
      var b = more.querySelector('.epux-panel [data-ux-a="' + k + '"],.epux-panel [data-epux="' + k + '"]');
      if (!b) continue;
      b.click(); await sleep(700);
      var ok = overlayOpen();
      R.checks["opens_" + k] = ok;
      if (!ok) R.problems.push("More → " + k + " did not open a window");
      await closeAll();
    }
    R.checks.downloadBtn = !!document.querySelector('.ux-ctl > .ux-b[data-ux-a="install"]');
    R.checks.signInBtn = !!document.querySelector('.ux-ctl > .ux-b[data-ux-a="auth"]');
    // 2. app navigation (views / tabs in the header)
    var navs = [].slice.call(document.querySelectorAll("header [data-go], header nav button, header nav a[href^='#'], .tabs [data-t], [role=tab]")).filter(vis).slice(0, 12);
    R.checks.navItems = navs.length;
    var navFail = 0;
    for (var n of navs) {
      var before = R.errors.length;
      try { n.click(); } catch (e) { navFail++; }
      await sleep(350);
      if (R.errors.length > before) R.problems.push("Error after clicking “" + n.textContent.trim().slice(0, 30) + "”");
      await closeAll();
    }
    if (navs[0]) { navs[0].click(); await sleep(300); }
    // 3. billing switch
    var bills = [].slice.call(document.querySelectorAll("[data-bill],[data-cycle],[data-billing]")).filter(vis).slice(0, 4);
    for (var bb of bills) { bb.click(); await sleep(150); }
    R.checks.billingSwitch = bills.length;
    // 4. old Lemon/Paddle checkout must not appear
    var co = [].slice.call(document.querySelectorAll("[data-checkout],[data-plan],[data-upgrade]")).filter(vis)[0];
    if (co && !opts.noCheckout) {
      co.click(); await sleep(350);
      var lemon = [].slice.call(document.querySelectorAll("button,label,span,div")).filter(function (e) { return vis(e) && /^Lemon Squeezy$|^Paddle$/.test(e.textContent.trim()); }).length;
      R.checks.oldCheckoutVisible = lemon > 0;
      if (lemon) R.problems.push("Old Lemon Squeezy / Paddle checkout appeared");
      R.checks.checkoutAction = overlayOpen() ? "window" : "redirect/none";
    }
    // 5. how-it-works & word help
    R.checks.howItWorks = !!document.querySelector(".epux-how");
    R.checks.wordHelp = document.querySelectorAll(".epux-term").length;
    // 6. layout overflow
    R.checks.horizontalOverflow = document.documentElement.scrollWidth > window.innerWidth + 2;
    if (R.checks.horizontalOverflow) R.problems.push("Page is wider than the screen (" + document.documentElement.scrollWidth + " > " + window.innerWidth + ")");
    R.errors = R.errors.filter(function (e, i, a) { return a.indexOf(e) === i; }).slice(0, 8);
    return R;
  }
};
