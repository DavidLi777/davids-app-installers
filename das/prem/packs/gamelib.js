/* Shared game tools: photo mode */
(function () {
  if (!window.PREM) return;
  var A = PREM.api, h = A.h;
  function bigCanvas() { var best = null, area = 0; document.querySelectorAll("canvas").forEach(function (c) { if (c.closest(".pm-root,.pm-ov")) return; var a = c.width * c.height; if (a > area) { area = a; best = c; } }); return best; }
  function grab() {
    return new Promise(function (res) {
      var c = bigCanvas(); if (!c) return res(null);
      requestAnimationFrame(function () { requestAnimationFrame(function () { try { res(c.toDataURL("image/png")); } catch (x) { res(null); } }); });
    });
  }
  function photoTool(tier, accentName) {
    return { id: "photo", tier: tier, icon: "📸", title: "Photo mode", desc: "Capture the game screen, add a filter, frame and caption, and save a full-size picture.", open: function (el) {
      var cv = h("canvas", { style: { width: "100%", borderRadius: "12px", background: "#000" } }), im = null;
      var filt = h("select", {}, [["none", "Natural"], ["contrast(1.25) saturate(1.3)", "Vivid"], ["grayscale(1) contrast(1.2)", "Black & white"], ["sepia(.7) contrast(1.1)", "Vintage"], ["hue-rotate(160deg) saturate(1.4)", "Alien"], ["brightness(1.15) saturate(.7) contrast(.9)", "Dreamy"]].map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
      var vig = h("input", { type: "range", min: 0, max: 100, value: 40 }), cap = h("input", { placeholder: "Caption (optional)" }), frame = h("select", {}, [["none", "No frame"], ["film", "Cinema bars"], ["polaroid", "Instant photo"], ["border", "Gold border"]].map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
      function draw() {
        if (!im) return; var W = im.naturalWidth, H = im.naturalHeight, pad = frame.value === "polaroid" ? Math.round(W * .05) : frame.value === "border" ? Math.round(W * .025) : 0, bottom = frame.value === "polaroid" ? Math.round(H * .18) : pad;
        cv.width = W + pad * 2; cv.height = H + pad + bottom; var x = cv.getContext("2d");
        x.fillStyle = frame.value === "polaroid" ? "#f7f5ef" : frame.value === "border" ? "#c9a24a" : "#000"; x.fillRect(0, 0, cv.width, cv.height);
        x.filter = filt.value; x.drawImage(im, pad, pad); x.filter = "none";
        if (+vig.value) { var g = x.createRadialGradient(pad + W / 2, pad + H / 2, Math.min(W, H) * .35, pad + W / 2, pad + H / 2, Math.max(W, H) * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0," + vig.value / 100 + ")"); x.fillStyle = g; x.fillRect(pad, pad, W, H); }
        if (frame.value === "film") { x.fillStyle = "#000"; x.fillRect(0, 0, W, H * .1); x.fillRect(0, H * .9, W, H * .1); }
        if (cap.value) { var fs = Math.round(W / 34); x.font = "600 " + fs + "px system-ui,sans-serif"; x.textAlign = "center";
          if (frame.value === "polaroid") { x.fillStyle = "#222"; x.fillText(cap.value, cv.width / 2, H + pad + bottom / 2 + fs / 3); }
          else { x.fillStyle = "rgba(255,255,255,.95)"; x.shadowColor = "rgba(0,0,0,.8)"; x.shadowBlur = fs / 2; x.fillText(cap.value, cv.width / 2, pad + H * (frame.value === "film" ? .96 : .93)); x.shadowBlur = 0; } }
      }
      function take() { A.close(); setTimeout(function () { grab().then(function (d) { if (!d) { A.toast("Start the game first, then take the photo."); return; } window.__pmShot = d; PREM.openTool("photo"); }); }, 300); }
      [filt, vig, cap, frame].forEach(function (i) { i.oninput = i.onchange = draw; });
      el.append(h("div", { class: "pm-row" }, [h("button", { class: "pm-btn pri", text: "📸 Take photo", onclick: take }), h("label", {}, ["Filter", filt]), h("label", {}, ["Frame", frame]), h("label", {}, ["Vignette", vig]), cap, h("button", { class: "pm-btn", text: "⬇ Save picture", onclick: function () { if (!im) return A.toast("Take a photo first."); cv.toBlob(function (b) { A.download((accentName || "screenshot") + "-" + A.today() + ".png", b, "image/png"); }); } })]), cv, h("p", { class: "pm-muted", text: "The menu hides while the picture is taken, then comes back." }));
      if (window.__pmShot) { var i = new Image(); i.onload = function () { im = i; draw(); }; i.src = window.__pmShot; }
    } };
  }
  window.PREM_GAME = { photo: photoTool, grab: grab };
})();
