/* noai.js — this website does not offer AI features. Hides every AI control, panel and mention so nothing
   promises a feature that is not there. Per-site options: window.NOAI_CFG = {keep:'css', hide:'css', skipText:true} */
(function () {
  "use strict";
  if (window.__noai) return; window.__noai = 1;
  try { window.hostAI = undefined; } catch (e) {}
  var CFG = window.NOAI_CFG || {};
  var RX = /\bAI\b|\bA\.I\.|\bartificial intelligence\b|\bClaude\b|\bChatGPT\b|\bLLM\b/;
  var NA = /\b(isn[’']t|is not|are not|aren[’']t|not) (available|allowed) (in this (version|view|copy)|here)|when [^.]{0,60} is opened in (Claude|the installed app)|opened in Claude|runs inside Claude|needs? (the page available|your AI)/i;
  var CTRL = "button,a,[role=tab],[role=menuitem],[role=option],summary,label.chip,.chip,[data-tab],[data-v],[data-go]";
  var BOX = "section,article,details,dialog,.card,.blk,.icard,.panel,.box,.tile,.ux-card,[class~=card],[class*=-card],[class*=panel],fieldset,form";
  function keep(el) { return CFG.keep && el.closest && el.closest(CFG.keep); }
  function hide(el, kind) { if (!el || el.hasAttribute("data-noai")) return; el.setAttribute("data-noai", kind || "t"); el.style.setProperty("display", "none", "important"); }
  function unhideStale() {
    document.querySelectorAll('[data-noai="t"]').forEach(function (el) { var t = txt(el); if (!RX.test(t) && !(NA.test(t) && RX.test(t))) { el.removeAttribute("data-noai"); el.style.removeProperty("display"); } });
  }
  function big(el) { var b = document.body; return el === b || el === document.documentElement || el.tagName === "MAIN" || el.offsetHeight > innerHeight * 3 && el.querySelectorAll("h1,h2,h3").length > 6; }
  function box(el) { var c = el.closest(BOX); while (c && big(c)) c = null; return c; }
  function txt(el) { return (el.innerText || el.textContent || "") + " " + (el.getAttribute && ((el.getAttribute("title") || "") + " " + (el.getAttribute("aria-label") || "") + " " + (el.getAttribute("placeholder") || "")) || ""); }
  var REN = (CFG.rename || []).map(function (p) { return [new RegExp(p[0], p[2] || "g"), p[1]]; });
  REN.push([/\s*\((no|without) AI\)/g, ""], [/,?\s*(no|without) AI( needed| required)?/g, ""], [/ (&|and) use AI\b/g, ""], [/\bSummarize with Claude\b/g, "Summarize"]);
  function renameStr(t) { for (var i = 0; i < REN.length; i++) t = t.replace(REN[i][0], REN[i][1]); return t; }
  function renameAll(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || p.isContentEditable || keep(p)) continue; if (/AI|Claude/.test(n.nodeValue)) { var v = renameStr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } }
    root.querySelectorAll("[title],[aria-label],[placeholder]").forEach(function (el) { ["title", "aria-label", "placeholder"].forEach(function (a) { var v = el.getAttribute(a); if (v && /AI|Claude/.test(v)) { var r = renameStr(v); if (r !== v) el.setAttribute(a, r); } }); });
  }
  function cleanStr(t) {
    var parts = t.split(/(?<=[.!?;])\s+/), out = [];
    parts.forEach(function (s) {
      if (!RX.test(s)) { out.push(s); return; }
      if (/,| · | \/ | and | & /.test(s)) {
        var cl = s.split(/(,\s*| · | \/ |\s+and\s+|\s+&\s+)/), keepCl = [];
        for (var i = 0; i < cl.length; i += 2) if (!RX.test(cl[i])) keepCl.push(cl[i]);
        var r = keepCl.join(", ").replace(/^\s*(and|or)\s+/i, "").trim();
        if (r && !RX.test(r) && r.length > 2) { out.push(/[.!?]$/.test(s.trim()) && !/[.!?]$/.test(r) ? r + "." : r); return; }
      }
    });
    var v = out.join(" ");
    if (/^\s/.test(t) && v) v = " " + v; if (/\s$/.test(t) && v) v += " ";
    return v;
  }
  function cleanText(node) { if (RX.test(node.nodeValue)) node.nodeValue = cleanStr(node.nodeValue); }
  function pass() {
    var root = document.body; if (!root) return;
    unhideStale();
    if (CFG.hide) document.querySelectorAll(CFG.hide).forEach(function (e) { hide(e, "c"); });
    renameAll(root);
    // controls that open or run AI
    root.querySelectorAll(CTRL).forEach(function (el) {
      if (el.hasAttribute("data-noai") || keep(el) || el.closest("[data-noai]")) return; var t = txt(el); if (!RX.test(t)) return;
      var vis = (el.innerText || el.textContent || "").trim();
      if (vis.length > 1 && !RX.test(vis)) { ["title", "aria-label"].forEach(function (a) { var v = el.getAttribute(a); if (v && RX.test(v)) { var r = cleanStr(v).trim(); if (r) el.setAttribute(a, r); else el.removeAttribute(a); } }); return; }
      if (RX.test(vis) && vis.length < 80) { var rest = cleanStr(vis).trim(); if (rest.length > 2 && !/^(with|by|using|from|and|&|or)\b/i.test(rest)) { var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (tw.nextNode()) cleanText(tw.currentNode); ["title", "aria-label"].forEach(function (a) { var v = el.getAttribute(a); if (v && RX.test(v)) el.setAttribute(a, cleanStr(v).trim() || rest); }); return; } }
      hide(el);
    });
    root.querySelectorAll("option").forEach(function (o) { if (RX.test(o.textContent) && !keep(o)) o.remove(); });
    root.querySelectorAll("input,textarea").forEach(function (el) { if (!keep(el) && RX.test(el.getAttribute("placeholder") || "")) { var b = el.closest(".row,.field,label,form,div"); hide(b && b !== root ? b : el); } });
    // panels whose heading is about AI, or that only say the AI is unavailable
    root.querySelectorAll("h1,h2,h3,h4,h5,.ttl,legend,[class*=title]").forEach(function (h) {
      if (h.hasAttribute("data-noai") || keep(h) || h.closest("[data-noai]")) return;
      var t = h.textContent || ""; if (!RX.test(t) || t.length > 140) return;
      var rest = cleanStr(t).trim();
      if (rest.length > 3) { var tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); while (tw.nextNode()) cleanText(tw.currentNode); return; }
      var b = box(h), fh = b && b.querySelector("h1,h2,h3,h4,h5,.ttl,legend,[class*=title]");
      if (b && !keep(b) && (fh === h || fh && fh.contains(h)) && (b.textContent || "").length < 4000) hide(b); else { hide(h); var n = h.nextElementSibling; for (var k = 0; n && k < 2 && /^(P|SMALL|DIV)$/.test(n.tagName) && !/H\d/.test(n.tagName); k++, n = n.nextElementSibling) if (n.children.length < 3) hide(n); }
    });
    root.querySelectorAll("p,div,span,small,li").forEach(function (el) {
      if (el.hasAttribute("data-noai") || keep(el) || el.closest("[data-noai]") || el.children.length > 4) return;
      var et = el.textContent || ""; if (NA.test(et) && RX.test(et) && et.length < 400 && ![].some.call(el.children, function (c) { return NA.test(c.textContent || ""); })) { var b = box(el); if (b && !keep(b) && b.textContent.length < 1500) hide(b); else hide(el); }
    });
    if (CFG.skipText) return;
    // mentions in sentences and list rows
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(p.tagName) || p.isContentEditable || keep(p) || p.closest("[data-noai]")) return 2; return RX.test(n.nodeValue) ? 1 : 2; } });
    var L = []; while (w.nextNode()) L.push(w.currentNode);
    L.forEach(function (n) {
      var p = n.parentElement, row = p.closest("li,tr,dt,dd");
      if (row && !keep(row) && (row.textContent || "").length < 260) { var before = row.textContent; cleanText(n); if (!(row.textContent || "").trim() || RX.test(before) && (row.textContent || "").trim().length < 4) hide(row); return; }
      cleanText(n);
      if (!(p.textContent || "").trim() && p.children.length === 0) hide(p);
    });
    if (RX.test(document.title)) document.title = document.title.replace(/\s*[·|–-]?\s*[^·|–-]*\bAI\b[^·|–-]*/g, "").trim() || document.title;
  }
  var t, busy = false;
  function run() { if (busy) return; busy = true; try { pass(); } catch (e) { window.__noaiErr = String(e); } busy = false; }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  addEventListener("load", function () { run(); setTimeout(run, 800); setTimeout(run, 2500); });
  addEventListener("hashchange", function () { setTimeout(run, 60); });
  (function obs() { var d = document.documentElement; if (!d) return setTimeout(obs, 10); new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 120); }).observe(d, { childList: true, subtree: true, characterData: true }); })();
  window.NOAI_RUN = run;
})();
