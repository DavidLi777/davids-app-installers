// American-English converter for visible text only.
// Usage: node amer.mjs <appRoot> <config.json> [--apply]
// Edits: JS/JSX string literals, template text, JSX text, HTML text nodes and
// a short list of visible attributes (title, alt, placeholder, aria-label…).
// Never edits: object keys, comparisons, switch cases, storage keys, selectors,
// URLs, file names, CSS, shader/code strings, identifiers, comments, other languages,
// or any literal whose exact value is also used by the code as a key/value.
import fs from "fs";
import path from "path";
import { parse } from "@babel/parser";
import { W } from "./words.mjs";

const [, , ROOT, CFG_PATH, ...FLAGS] = process.argv;
const APPLY = FLAGS.includes("--apply");
const CFG = JSON.parse(fs.readFileSync(CFG_PATH, "utf8"));
const SPELL_ONLY = !!CFG.spellingOnly;

// ---------- word rules ----------
function caseLike(src, rep) {
  if (src === src.toUpperCase() && /[A-Z]/.test(src) && src.length > 1) return rep.toUpperCase();
  if (/^[A-Z]/.test(src)) return rep[0].toUpperCase() + rep.slice(1);
  return rep;
}
const RULES = []; // {re, fn}
for (const [re, rep] of W.spelling) RULES.push({ re, rep, kind: "spell" });
if (!SPELL_ONLY) {
  for (const [re, rep] of W.expressions) RULES.push({ re, rep, kind: "expr" });
  for (const [from, to] of CFG.siteExpr || []) RULES.push({ re: new RegExp("\\b" + from + "\\b", "gi"), rep: to, kind: "expr" });
}
const PROTECT = [...W.protect, ...(CFG.protect || [])].map((p) => new RegExp(p, "gi")).concat((W.protectCase || []).map((p) => new RegExp(p, "g")));
const SKIP_STR = (CFG.skipStrings || []).map((p) => new RegExp(p, "i"));
const FOREIGN = /\b(le|la|les|des|du|une|avec|pour|dans|sur|est|sont|nous|vous|qui|que|où|o|os|um|uma|não|com|para|el|los|las|con|una|und|der|die|das|mit|ein|eine|ist|il|della|het|een|och|bir|ve|bu|için|ile|da|na|em|je|ja|ne|się|jest|że|au|aux|en|del|lo|zum|zur|auf|im|und|jetzt|programación|programação|gli|della|delle|degli|dello|sono|questo|questa|anche|nella|nel|alla|dal|dai|più|propri|proprie|occhio|occhi|colori|sfondo|sinistra|destra|scarica|salva|apri|chiudi|nuovo|nuova)\b|[àâçéèêëîïôûùüÿœãõñßäöıışğőűłżśćńąęčřžšåøæ]|[\u0400-\u04FF\u0590-\u06FF\u0900-\u097F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/i;
const LANG_KEYS = new Set("fr es de pt it nl sv da no nb fi pl tr ru uk ar he fa ur hi bn ja ko zh zh-hans zh-hant zh-cn zh-tw id ms vi th el cs sk hu ro bg hr sr sl lt lv et ca eu gl tl sw pt-br es-mx fr-ca".split(" "));
const ELISION = /(^|[\s(«"'])(l|d|j|n|m|s|t|qu|c)[’']\w/i;
const ENGLISH = /\b(the|and|your|you|with|this|that|are|from|will|have|what|which|their|there|been|would|could|should)\b/i;
const NONEN_FILE = /(^|[\/_.-])(i18n|locales?|lang|langs|translations?|l10n)([\/_.-]|$)/i;
const EN_FILE = /(^|[\/_.-])(en|en-us|en_us|en-gb|en_gb|english)([\/_.-]|$)/i;
const UI_VOCAB = /^(Help|Support|Control|Notification|Notifications|Action|Command|Contact|Info|Information|Data|Media|Game|Games|Learning|Resource|Resources|Visitor|Service|Call|Align|Text|Page|Screen|Message|Messages|Privacy|Safety|Training|Fitness|Health|Wellness|Activity|Shopping|Download|Downloads|Upload|Gift|Gifts|Account|Settings|Status|Trust|Security|App|Apps|Developer|Partner|Business|Admin|Learn|Study|Music|Sound|Photo|Video|Print|Design|Icon|Store|Family|Kids|Home|Command|Mission|Operations|Data|Fulfilment|Fulfillment|Distribution|Recycling|Cooling|Warming|Evacuation|Emergency|Poison|Crisis|Testing|Vaccination|Dispatch|Score|Stage|Snap|Zoom|Move|Rotate|The|A|An|To|In|At|On|From|Near|Your|My|Our|Map|Top|Bottom|Left|Right|Middle|Exact|Dead|True|Visual)$/;
function convertProse(s) {
  // mask protected bits: protected phrases, URLs, paths, file names, placeholders, html entities
  const masks = [];
  const mask = (m) => { masks.push(m); return "" + (masks.length - 1) + ""; };
  let t = s;
  for (const re of PROTECT) t = t.replace(re, mask);
  // proper names of places and institutions keep their own spelling
  t = t.replace(/\b(?:[A-Z][\w’'.-]*\s+)+(?:Harbours?|Theatres?|Colours)\b/g, (m) => (/^(Text|Theme|Brand|Custom|Team|Accent|Edit|Pick|Choose|Change|Background|Ink|Fill|Line|Border|Font|Card|Page|Original|Default|Your|My|All|New|More|Swap|Reset|Set|Match|Matching|Copy|Paste|Use|Calmer|Bold|Soft|Warm|Cool|Bright|Dark|Light) /.test(m) ? m : mask(m)));
  t = t.replace(/\b([A-Z][\w’'.-]*)\s+(?:City\s+)?Centre\b/g, (m, w) => (UI_VOCAB.test(w) ? m : mask(m)));
  t = t.replace(/\bCentre(?=-[A-Z]|\s+(?:de|du|des|Val)\b|\s+(?:of|for)\s+(?:the\s+)?[A-Z]|\s+[A-Z]\w+)/g, mask);
  t = t.replace(/\b(?:[A-Z][\w’'.-]*\s+)+(?:Labour|Defence|Organisation|Programme)\b|\b(?:Labour|Defence|Organisation|Programme)\s+(?:Day|Party|Force|Forces|Ministry|Minister|for|of)\b/g, mask);

  // token-level masks in one pass: URLs, e-mails, paths, file names, placeholders, snake_case and camelCase identifiers
  t = t.replace(/\S+/g, (m) => {
    if (/^(https?:|www\.)/i.test(m) || /\S@\S+\.\w/.test(m)) return mask(m);
    if (/[\/\\]/.test(m) && !/^[A-Za-z]+\/[A-Za-z]+[.,;:!?)]*$/.test(m)) return mask(m);
    if (/\.(png|jpe?g|svg|webp|gif|json|js|mjs|css|mp3|wav|ogg|html?|woff2?|ttf)\b/i.test(m)) return mask(m);
    if (m.includes("\uE000")) return mask(m);
    if (/[A-Za-z0-9]_[A-Za-z0-9]|^_|_$/.test(m)) return mask(m);
    if (/^[^A-Za-z]*[a-z]+[A-Z]\w*/.test(m)) return mask(m);
    return m;
  });
  const changes = [];
  for (const r of RULES) {
    t = t.replace(r.re, (...a) => {
      const m = a[0];
      const out = typeof r.rep === "function" ? caseLike(m, r.rep(...a)) : caseLike(m, m.replace(new RegExp(r.re.source, "i"), r.rep));
      if (out !== m) changes.push([m, out]);
      return out;
    });
  }
  t = t.replace(/(\d+)/g, (_, i) => masks[+i]);
  return { text: t, changes };
}

// Decide whether a plain string literal value looks like something a visitor reads.
function readable(v) {
  if (!/[A-Za-z]/.test(v)) return false;
  if (SKIP_STR.some((re) => re.test(v))) return false;
  if (CFG.maxLen && v.length > CFG.maxLen) return false;
  const trimmed = v.trim();
  // a string with no spaces is a key, tag, query or identifier unless it is one Capitalized word
  if (!/\s/.test(trimmed)) return /^[A-Z][A-Za-z’'-]*[:.…!?]*$/.test(trimmed) || /^[a-z]+(-[a-z]+)?\/[a-z]+$/.test(trimmed);
  // queries, regexes, selectors, templates of code
  if (/\[[\w-]+\s*[~|^$*]?=|["'][~^]|\^\(|\)\$|\\[dwsbn]|=>|::|\|\|/.test(v)) return false;
  if (/[|^$\\~]/.test(v) && !/[A-Za-z]{2,}\s+[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(v)) return false;
  if (/^[a-z0-9_.:#\-\/\s]+$/.test(trimmed)) {
    // all-lowercase: allow plain multi-word phrases ("km per litre"), never class lists, paths or keys
    const toks = trimmed.split(/\s+/);
    if (toks.length < 2) return false;
    const FUNC = /^(the|a|an|of|and|with|for|in|on|to|at|by|from|above|below|under|over|into|is|are|your|you|it|or|as|before|after)$/;
    if (/^[a-z'\s-]+$/.test(trimmed) && (toks.length >= 20 || (toks.length >= 7 && toks.filter((t) => FUNC.test(t)).length < 1))) return false; // word lists / keyword lists / dictionaries
    if (/[_.:#\/]/.test(trimmed)) return false;
    if (toks.some((t) => CLASSES.has(t) && convertProse(t).changes.length)) return false;
    if (toks.filter((t) => t.includes("-")).length > toks.length / 2) return false;
  }
  if (/^#?[\w-]+$/.test(trimmed) && !/^[A-Z][a-z’']+[:.…!?]*$/.test(trimmed)) return false; // single token not a Capitalized word
  if (/[a-z-]+\s*:\s*[^;]+;/.test(v) && !/[.!?]\s/.test(v)) return false; // css
  if (/\b(void main|uniform |varying |gl_|vec[234]\(|precision (high|medium|low)p)/.test(v)) return false; // shader
  const codey = (v.match(/[;{}=]/g) || []).length + (v.match(/[()]/g) || []).length / 3;
  if ((/=>|function\s*\(|\bconst |\blet |\bvar |\breturn /.test(v) && codey > 3) || (codey >= 4 && codey / v.length > 0.06)) return false;
  if (FOREIGN.test(v) && !ENGLISH.test(v)) return false;
  return true;
}

// ---------- HTML tokenizer: returns editable [start,end,mode] ranges ----------
const VIS_ATTR = new Set(["title", "alt", "placeholder", "aria-label", "aria-description", "aria-valuetext", "aria-roledescription", "data-tip", "data-tooltip", "data-title", "label"]);
function findCI(s, needle, from) {
  // case-insensitive indexOf without toLowerCase (which can change string length)
  const re = new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  re.lastIndex = from;
  const m = re.exec(s);
  return m ? m.index : -1;
}
function htmlRanges(s, onScript) {
  const out = [];
  let i = 0;
  const n = s.length;
  while (i < n) {
    if (s.startsWith("<!--", i)) { const e = s.indexOf("-->", i + 4); i = e < 0 ? n : e + 3; continue; }
    if (s[i] === "<" && /[a-zA-Z\/!]/.test(s[i + 1] || "")) {
      // tag
      let j = i + 1, q = null;
      const tagStart = i;
      const nameM = /^\/?([a-zA-Z][\w-]*)/.exec(s.slice(i + 1, i + 40));
      const tag = nameM ? nameM[1].toLowerCase() : "";
      const attrs = [];
      // scan attributes
      let k = i + 1 + (nameM ? nameM[0].length : 0);
      while (k < n && s[k] !== ">") {
        const am = /^\s+([^\s=>\/]+)(\s*=\s*)?/.exec(s.slice(k, k + 200));
        if (!am) { k++; continue; }
        const an = am[1].toLowerCase();
        k += am[0].length;
        if (am[2]) {
          if (s[k] === '"' || s[k] === "'") {
            const qc = s[k];
            const e = s.indexOf(qc, k + 1);
            const end = e < 0 ? n : e;
            attrs.push([an, k + 1, end]);
            k = end + 1;
          } else {
            const vm = /^[^\s>]+/.exec(s.slice(k));
            const len = vm ? vm[0].length : 0;
            attrs.push([an, k, k + len]);
            k += len;
          }
        }
      }
      const tagEnd = Math.min(k + 1, n);
      const get = (a) => attrs.find((x) => x[0] === a);
      for (const [an, a, b] of attrs) {
        if (VIS_ATTR.has(an)) out.push([a, b, "attr"]);
        if (an === "content" && tag === "meta") {
          const nm = get("name") || get("property");
          const nv = nm ? s.slice(nm[1], nm[2]).toLowerCase() : "";
          if (/description|title|og:site_name|apple-mobile-web-app-title|application-name/.test(nv)) out.push([a, b, "attr"]);
        }
      }
      i = tagEnd;
      if (tag === "script" && s[tagStart + 1] !== "/") {
        const close = findCI(s, "</script", i);
        const end = close < 0 ? n : close;
        const typ = get("type") ? s.slice(get("type")[1], get("type")[2]) : "";
        if (!get("src")) onScript && onScript(i, end, typ);
        i = end;
      } else if (tag === "style" && s[tagStart + 1] !== "/") {
        const close = findCI(s, "</style", i);
        i = close < 0 ? n : close;
      } else if ((tag === "textarea" || tag === "title") && s[tagStart + 1] !== "/") {
        // plain text content
        const close = findCI(s, "</" + tag, i);
        const end = close < 0 ? n : close;
        out.push([i, end, "text"]);
        i = end;
      }
      continue;
    }
    // text node
    let j = s.indexOf("<", i + 1);
    while (j >= 0 && !/[a-zA-Z\/!]/.test(s[j + 1] || "")) j = s.indexOf("<", j + 1);
    const end = j < 0 ? n : j;
    out.push([i, end, "text"]);
    i = end;
  }
  return out;
}

// ---------- JS analysis ----------
const SKIP_CALLS = new Set("getItem setItem removeItem querySelector querySelectorAll getElementById getElementsByClassName getElementsByTagName closest matches add remove toggle contains replace addEventListener removeEventListener createElement createElementNS setAttribute getAttribute hasAttribute removeAttribute toggleAttribute fetch postMessage includes indexOf lastIndexOf startsWith endsWith split test RegExp emit on off once dispatch dispatchEvent Event CustomEvent open transaction objectStore index get has set delete require import importScripts Worker SharedWorker importNode getPropertyValue setProperty removeProperty measureText font cache caches match keys define register track log warn error info debug assert".split(" "));
const SKIP_TAGS = /css|styled|keyframes|glsl|sql|gql|graphql|html?Raw|svg/i;
const VIS_JSX_ATTR = new Set([...VIS_ATTR, "label", "description", "text", "caption", "tooltip", "helperText", "heading", "subtitle", "hint", "message", "emptyText", "confirmText", "cancelText", "okText", "tagline", "blurb", "summary"]);
function calleeName(c) {
  if (!c) return "";
  if (c.type === "Identifier") return c.name;
  if (c.type === "MemberExpression" || c.type === "OptionalMemberExpression") return c.property && (c.property.name || c.property.value) || "";
  if (c.type === "Import") return "import";
  return "";
}
function walk(root, parent, key, fn) {
  // iterative depth-first walk; sets __p (parent) and __k (key) on every node
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    if (!node || typeof node.type !== "string") continue;
    fn(node, node.__p, node.__k);
    const keys = Object.keys(node);
    for (let i = keys.length - 1; i >= 0; i--) {
      const k = keys[i];
      if (k.startsWith("__") || k === "loc" || k === "extra" || k === "leadingComments" || k === "trailingComments" || k === "innerComments" || k === "start" || k === "end" || k === "tokens" || k === "comments" || k === "errors") continue;
      const v = node[k];
      if (Array.isArray(v)) { for (let j = v.length - 1; j >= 0; j--) { const c = v[j]; if (c && typeof c.type === "string") { c.__p = node; c.__k = k; c.__i = j; stack.push(c); } } }
      else if (v && typeof v.type === "string") { v.__p = node; v.__k = k; stack.push(v); }
    }
  }
}
function parseJS(code, file) {
  const ts = /\.tsx?$/.test(file);
  try {
    return parse(code, { sourceType: "unambiguous", errorRecovery: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, allowImportExportEverywhere: true, plugins: ["jsx", ...(ts ? ["typescript"] : []), "classProperties", "optionalChaining", "dynamicImport", "topLevelAwait"] });
  } catch (e) {
    try { return parse(code, { sourceType: "script", errorRecovery: true, plugins: ts ? ["typescript"] : [] }); } catch (e2) { if (process.env.DBG) console.error("PARSE", file, e.message.slice(0, 120), JSON.stringify(code.slice(0, 80))); return null; }
  }
}
// An English sentence used as the key of a translation map ("English text": "Texto"): convert it like text
function isTranslationKey(n) {
  const p = n.__p;
  if (!(p && p.type === "ObjectProperty" && n.__k === "key" && !p.computed && /\s/.test(n.value) && p.value && p.value.type === "StringLiteral")) return false;
  if (isForeignish(p.value.value)) return true;
  const obj = p.__p;
  if (!obj || obj.type !== "ObjectExpression") return false;
  if (obj.__tmap === undefined) {
    const props = obj.properties.filter((q) => q.type === "ObjectProperty" && q.key && q.key.type === "StringLiteral" && q.value && q.value.type === "StringLiteral");
    const foreign = props.filter((q) => isForeignish(q.value.value)).length;
    obj.__tmap = props.length >= 5 && foreign / props.length >= 0.3;
  }
  return obj.__tmap;
}
// Is this string one of the non-English entries of a translation table?
function isForeignish(v) { return typeof v === "string" && (FOREIGN.test(v) || ELISION.test(v)) && !ENGLISH.test(v); }
function inTranslation(n) {
  const p = n.__p;
  if (!p) return false;
  if (p.type === "ObjectProperty" && n.__k === "value" && p.key) {
    const k = String(p.key.name || p.key.value || "").toLowerCase();
    if (LANG_KEYS.has(k)) return true;
  }
  if (p.type === "ArrayExpression") {
    if (p.__tr === undefined) p.__tr = translationRow(p);
    return p.__tr && n.__i > 0;
  }
  return false;
}
function translationRow(p) {
  {
    const els = p.elements.filter((e) => e && (e.type === "StringLiteral" || e.type === "TemplateLiteral"));
    if (els.length >= 3) {
      const vals = els.map((e) => (e.type === "StringLiteral" ? e.value : e.quasis.map((q) => q.value.raw).join(" ")));
      const foreign = vals.filter(isForeignish).length;
      const allStr = p.elements.every((e) => e && (e.type === "StringLiteral" || e.type === "TemplateLiteral"));
      if (els.length > 60) return false; // long lists are data, not a translation row
      const shortRest = vals.slice(1).every((x) => x.trim().split(/\s+/).length <= 4);
      return (foreign >= 2 && foreign >= (els.length - 1) / 2) || (foreign >= 1 && allStr && els.length >= 4 && shortRest);
    }
  }
  return false;
}
// Is a string literal node in a position where its value is code, not text?
function codePosition(node) {
  const p = node.__p, k = node.__k;
  if (!p) return false;
  if ((p.type === "ObjectProperty" || p.type === "ObjectMethod" || p.type === "ClassProperty" || p.type === "ClassMethod" || p.type === "TSPropertySignature") && k === "key") return true;
  if (p.type === "BinaryExpression" && /^(===|!==|==|!=|in|instanceof)$/.test(p.operator)) return true;
  if (p.type === "SwitchCase" && k === "test") return true;
  if (/Import|Export/.test(p.type) && k === "source") return true;
  if ((p.type === "MemberExpression" || p.type === "OptionalMemberExpression") && k === "property") return true;
  if (p.type === "TSLiteralType" || p.type === "TSEnumMember") return true;
  if (p.type === "JSXAttribute") return true; // handled separately
  if ((p.type === "CallExpression" || p.type === "OptionalCallExpression" || p.type === "NewExpression") && k === "arguments") {
    const nm = calleeName(p.callee);
    const idx = p.arguments.indexOf(node);
    if ((nm === "replace" || nm === "replaceAll") && idx >= 1) return false;
    if (nm === "set" && idx >= 1) return false;
    if (nm === "setAttribute" && idx === 1) { const a0 = p.arguments[0]; return !(a0 && a0.type === "StringLiteral" && VIS_ATTR.has(a0.value)); }
    if (SKIP_CALLS.has(nm)) return true;
  }
  if (p.type === "AssignmentExpression" && k === "right") {
    const l = p.left;
    const nm = l && (l.property && (l.property.name || l.property.value) || l.name) || "";
    if (/^(id|className|type|name|value|key|href|src|rel|role|tagName|cssText|textContent_|dataset|htmlFor|action|method|accept|pattern|lang|dir)$/.test(nm)) return true;
  }
  if (p.type === "TaggedTemplateExpression") return true;
  return false;
}

// collect values the code uses as keys/values, across the whole app
const USED = new Set();
function collectUsed(ast) {
  walk(ast, null, null, (n) => {
    if (n.type === "StringLiteral" && !(n.__p && n.__p.type === "JSXAttribute") && codePosition(n) && !isTranslationKey(n)) USED.add(n.value);
    if (n.type === "Identifier") USED.add(n.name);
    if (n.type === "JSXAttribute" && n.value && n.value.type === "StringLiteral" && !VIS_JSX_ATTR.has(n.name.name)) USED.add(n.value.value);
  });
}

// ---------- per-file edit planning ----------
const report = { files: 0, changed: 0, edits: [], skipped: [] };
function noteSkip(file, v, why) {
  if (report.skipped.length < 4000) report.skipped.push([file, why, v.slice(0, 140)]);
}
const QUICK = /our|re\b|res\b|red\b|ring\b|is[ea]|ys[ei]|ll|grey|tyre|alumin|caesium|sulph|programme|storey|pyjama|plough|kerb|scept|aeroplane|artefact|cos[yi]|moustach|ageing|judgement|instalment|ful|fulfil|enrol|distil|instil|mould|smoulder|paed|haem|anaesth|oestr|foet|cheque|enquir|focuss|manoeuv|gaol|mum|whilst|amongst|learnt|dreamt|spelt|maths|specialit|post\s*code|petrol|napp|cling|rubbish|hospital|full stop|weekend|holiday|different to|lift to|queue|torch|mince|mobile phone|trousers|car park|fortnight|kitchen roll|windscreen|number plate|sat nav|high street|licenc|defenc|offenc|pretenc|practis|catalogu|analogu|jewell|sweets|pavement/i;
function britishIn(v) {
  if (v.length > 60000) return null; // data blobs, not prose
  if (!QUICK.test(v)) return null;
  const r = convertProse(v);
  return r.changes.length ? r : null;
}
function planString(file, raw, value, edits, base, mode) {
  // raw: source text of the string body (between quotes); base: offset of raw in file
  const r = britishIn(value);
  if (!r) return;
  if (mode !== "text" && mode !== "attr") {
    if (USED.has(value) || USED.has(value.trim())) return noteSkip(file, value, "used-as-code");
    if (!readable(value)) return noteSkip(file, value, "not-readable");
  } else if (SKIP_STR.some((re) => re.test(value)) || (CFG.maxLen && value.length > CFG.maxLen)) return noteSkip(file, value, "site-skip");
  if (FOREIGN.test(value) && !ENGLISH.test(value)) return noteSkip(file, value, "foreign");
  // apply on raw (escapes are not inside British words; convert raw directly)
  const rr = convertProse(raw);
  if (rr.text !== raw) edits.push([base, base + raw.length, rr.text, rr.changes]);
}
function planHTMLString(file, s, base, edits, scriptCb) {
  for (const [a, b, mode] of htmlRanges(s, scriptCb)) {
    const seg = s.slice(a, b);
    if (!seg.trim()) continue;
    if (mode === "text" && /^[\s\S]*[{};]\s*$/.test(seg) && /[{};=]/.test(seg) && /\b(function|var|const|let|return)\b/.test(seg)) continue;
    planString(file, seg, seg, edits, base + a, mode);
  }
}
function planJS(file, code, base, edits) {
  const ast = parseJS(code, file);
  if (!ast) { noteSkip(file, "(whole script)", "parse-failed"); return; }
  walk(ast, null, null, (n) => {
    if (n.type === "StringLiteral" || (n.type === "Literal" && typeof n.value === "string")) {
      if (n.__p && n.__p.type === "JSXAttribute") {
        const an = n.__p.name && (n.__p.name.name || "");
        if (!VIS_JSX_ATTR.has(an)) return;
        const raw = code.slice(n.start + 1, n.end - 1);
        return planString(file, raw, n.value, edits, base + n.start + 1, "attr");
      }
      if (n.__p && (n.__p.type === "ImportDeclaration" || n.__p.type === "ExportNamedDeclaration" || n.__p.type === "ExportAllDeclaration")) return;
      if (n.__p && n.__p.type === "Directive") return;
      if (isTranslationKey(n)) { const raw = code.slice(n.start + 1, n.end - 1); return planString(file, raw, n.value, edits, base + n.start + 1, "attr"); }
      if (codePosition(n)) return;
      if (inTranslation(n)) return;
      if (CFG.skipTuples && n.__p && n.__p.type === "ArrayExpression") { const ap = n.__p; if (ap.__tup === undefined) ap.__tup = ap.elements.length < 40 && ap.elements.some((e) => e && e.type === "StringLiteral" && /^[A-Z]{2,3}$/.test(e.value)); if (ap.__tup) return; }
      if (SKIP_STR.some((re) => re.test(n.value))) { if (britishIn(n.value)) noteSkip(file, n.value, "site-skip"); return; }
      if (CFG.skipProps) {
        let p = n.__p; if (p && p.type === "ArrayExpression") p = p.__p;
        if (p && p.type === "ObjectProperty" && p.key && CFG.skipProps.includes(p.key.name || p.key.value)) return;
      }
      const raw = code.slice(n.start + 1, n.end - 1);
      if (/<[a-zA-Z\/!]/.test(n.value) && /<\/?[a-zA-Z][\w-]*[\s>\/]/.test(n.value)) return planHTMLString(file, raw, base + n.start + 1, edits);
      return planString(file, raw, n.value, edits, base + n.start + 1, "string");
    }
    if (n.type === "TemplateLiteral") {
      if (n.__p && n.__p.type === "TaggedTemplateExpression") { const tg = n.__p.tag; const nm = tg && (tg.name || (tg.property && tg.property.name) || ""); if (SKIP_TAGS.test(nm) || !nm) return; }
      if (codePosition(n)) return;
      { const whole = n.quasis.map((q) => q.value.raw).join(" "); if (SKIP_STR.some((re) => re.test(whole))) { if (britishIn(whole)) noteSkip(file, whole, "site-skip"); return; } }
      // combined string with placeholders
      let comb = "", map = [];
      n.quasis.forEach((q, i) => {
        const raw = code.slice(q.start, q.end);
        for (let c = 0; c < raw.length; c++) { map.push(base + q.start + c); }
        comb += raw;
        if (i < n.quasis.length - 1) { comb += ""; map.push(-1); }
      });
      const local = [];
      if (/<\/?[a-zA-Z][\w-]*[\s>\/]/.test(comb)) planHTMLString(file, comb, 0, local);
      else planString(file, comb, comb.replace(//g, "X"), local, 0, "string");
      for (const [a, b, txt, ch] of local) {
        if (comb.slice(a, b).includes("")) {
          // split edit around placeholders: only safe if placeholder count unchanged and positions preserved
          const parts = comb.slice(a, b).split(""), nparts = txt.split("");
          if (parts.length !== nparts.length) continue;
          let off = a;
          parts.forEach((p, i) => { if (p !== nparts[i]) edits.push([map[off], map[off] + p.length, nparts[i], ch]); off += p.length + 1; });
        } else edits.push([map[a], map[a] + (b - a), txt, ch]);
      }
      return;
    }
    if (n.type === "JSXText") {
      const raw = code.slice(n.start, n.end);
      return planString(file, raw, raw, edits, base + n.start, "text");
    }
  });
}
function planJSON(file, code, edits) {
  // edit string values only (not keys)
  const re = /"((?:[^"\\]|\\.)*)"(\s*:)?/g;
  let m;
  while ((m = re.exec(code))) {
    if (m[2]) continue; // key
    let v; try { v = JSON.parse('"' + m[1] + '"'); } catch { continue; }
    planString(file, m[1], v, edits, m.index + 1, "string");
  }
}

// ---------- files ----------
const SKIP_DIR = /(^|\/)(node_modules|dist|build|\.git|\.output|\.vinxi|\.tanstack|coverage|base44\/functions|base44\/agents|base44\/entities)(\/|$)/;
const SKIP_FILE = /(\.min\.|vendor|three(\.module)?\.js$|jszip|pdf(\.worker)?\.js|tesseract|ffmpeg|lame|wasm|\bchunk-|sw\.js$|workbox|leaflet|chart(\.umd)?\.js$|d3\.|katex|mathjax|highlight|prism|codemirror|monaco|tone\.js|howler|hls|dash\.all|lottie|gsap|fflate|qrcode|jsqr|zxing|opencv|tfjs|onnx|mediapipe|ammo|cannon|rapier|babylon)/i;
function listFiles(dir) {
  const out = [];
  (function rec(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      const rel = path.relative(ROOT, p);
      if (SKIP_DIR.test(rel)) continue;
      if (e.isDirectory()) { if (!e.name.startsWith(".")) rec(p); continue; }
      if (!/\.(html?|jsx?|mjs|cjs|tsx?|json|webmanifest)$/i.test(e.name)) continue;
      if (/package(-lock)?\.json$|tsconfig|jsconfig|components\.json|\.eslintrc|vite\.config|tailwind\.config|postcss|wrangler/i.test(e.name)) continue;
      if (SKIP_FILE.test(rel)) continue;
      if (fs.statSync(p).size > 9_000_000) continue;
      out.push(p);
    }
  })(dir);
  return out;
}
const roots = ["src", "public", "index.html", "app", "pages", "components", "lib"].map((r) => path.join(ROOT, r)).filter((p) => fs.existsSync(p));
const files = [];
for (const r of roots) { if (fs.statSync(r).isDirectory()) files.push(...listFiles(r)); else files.push(r); }

// CSS class names used by the app (strings containing them are left alone)
const CLASSES = new Set();
function collectClasses(text) {
  for (const m of text.matchAll(/\.(-?[_a-zA-Z][\w-]*)(?=[^{}]*\{)/g)) CLASSES.add(m[1]);
  for (const m of text.matchAll(/class(?:Name)?\s*=\s*["'`]([^"'`]*)["'`]/g)) for (const t of m[1].split(/\s+/)) if (t && !t.includes("$")) CLASSES.add(t);
  for (const m of text.matchAll(/classList\.(?:add|remove|toggle|contains)\(([^)]*)\)/g)) for (const t of m[1].matchAll(/["'`]([\w-]+)["'`]/g)) CLASSES.add(t[1]);
}
// pass 1: collect code-used values
const sources = new Map();
for (const f of files) {
  const code = fs.readFileSync(f, "utf8");
  sources.set(f, code);
  if (process.env.DBG) process.stderr.write("P1 " + path.relative(ROOT, f) + " " + code.length + " " + Date.now() % 1000000 + "\n");
  collectClasses(code);
  if (/\.(jsx?|mjs|cjs|tsx?)$/.test(f)) { const a = parseJS(code, f); if (a) collectUsed(a); }
  else if (/\.html?$/.test(f)) {
    htmlRanges(code, (a, b, typ) => { if (!/json|template|text\/(x-)?(shader|glsl)|x-shader/i.test(typ)) { const ast = parseJS(code.slice(a, b), f); if (ast) collectUsed(ast); } });
  }
}
for (const w of CFG.alsoUsed || []) USED.add(w);
(function cssScan(d) { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (SKIP_DIR.test(path.relative(ROOT, p))) continue; if (e.isDirectory()) cssScan(p); else if (/\.(css|scss)$/.test(e.name)) collectClasses(fs.readFileSync(p, "utf8")); } })(ROOT);

// pass 2: plan + apply
for (const f of files) {
  const code = sources.get(f);
  const rel = path.relative(ROOT, f);
  const __t0 = Date.now();
  if (process.env.DBG) process.stderr.write("P2 " + rel + " " + code.length + "\n");
  if ((CFG.skipFiles || []).some((p) => new RegExp(p).test(rel))) continue;
  if (NONEN_FILE.test(rel) && !EN_FILE.test(path.basename(rel))) { report.skipped.push([rel, "translation-file", ""]); continue; }
  if (/\.json$/i.test(rel) && code.length > 200000) { report.skipped.push([rel, "reference-dataset", ""]); continue; }
  const edits = [];
  if (/\.(jsx?|mjs|cjs|tsx?)$/.test(f)) planJS(rel, code, 0, edits);
  else if (/\.(json|webmanifest)$/.test(f)) planJSON(rel, code, edits);
  else if (/\.html?$/.test(f)) {
    planHTMLString(rel, code, 0, edits, (a, b, typ) => {
      if (/ld\+json|application\/json/i.test(typ)) planJSON(rel, code.slice(a, b), edits.__json || []);
      else if (!/template|shader|glsl|text\/plain/i.test(typ)) planJS(rel, code.slice(a, b), a, edits);
    });
  }
  report.files++;
  if (!edits.length) continue;
  edits.sort((x, y) => y[0] - x[0]);
  // drop overlaps
  const clean = [];
  let lastStart = Infinity;
  for (const e of edits) { if (e[1] <= lastStart) { clean.push(e); lastStart = e[0]; } }
  let out = code;
  for (const [a, b, txt, ch] of clean) {
    out = out.slice(0, a) + txt + out.slice(b);
    for (const c of ch) report.edits.push([rel, c[0], c[1], code.slice(Math.max(0, a - 30), Math.min(code.length, b + 30)).replace(/\s+/g, " ").slice(0, 200)]);
  }
  if (out !== code) {
    report.changed++;
    if (APPLY) fs.writeFileSync(f, out);
  }
}
const sum = {};
for (const e of report.edits) { const k = e[1].toLowerCase() + "→" + e[2].toLowerCase(); sum[k] = (sum[k] || 0) + 1; }
fs.writeFileSync(path.join(process.env.OUT || "/tmp", "amer-report.json"), JSON.stringify({ ...report, summary: sum }, null, 1));
console.log(JSON.stringify({ apply: APPLY, files: report.files, changedFiles: report.changed, edits: report.edits.length, skipped: report.skipped.length, top: Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 40) }));
