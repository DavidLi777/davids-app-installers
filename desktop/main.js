// Desktop app for one of David's websites.
// The window shows the live website. Every page, script, picture and sound it loads is saved on this
// computer, and the installer already carries a saved copy of the site, so the app opens and works
// with no internet. Sign-in, purchases and syncing pick up again as soon as the connection is back.
const { app, BrowserWindow, session, shell, protocol, Menu } = require("electron");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const CFG = require("./app-config.json");
const START = new URL(CFG.url);
const SNAPSHOT_MODE = process.argv.includes("--snapshot");
const MAX_FILE = 80 * 1024 * 1024; // larger files are streamed, not saved

// Hosts that open inside the app window: the site itself, its sign-in and payment pages.
const INSIDE = [START.hostname, /(^|\.)base44\.(app|com)$/, /(^|\.)davidsapplicationstore\.com$/, /(^|\.)stripe\.com$/, /(^|\.)stripe\.network$/,
  /^accounts\.google\.com$/, /^appleid\.apple\.com$/, /(^|\.)google\.com$/, /(^|\.)gstatic\.com$/, /(^|\.)googleapis\.com$/];
const isInside = (u) => { try { const h = new URL(u).hostname; return INSIDE.some((r) => (typeof r === "string" ? h === r : r.test(h))); } catch { return false; } };

app.setName(CFG.name);
const cacheDir = SNAPSHOT_MODE ? path.resolve(process.env.SNAPSHOT_OUT || "snapshot") : path.join(app.getPath("userData"), "offline");
const bundled = app.isPackaged ? path.join(process.resourcesPath, "snapshot") : path.join(__dirname, "snapshot");
fs.mkdirSync(cacheDir, { recursive: true });

// One saved response = <key>.bin (body) + <key>.json (status and headers).
const keyOf = (url) => { const u = new URL(url); u.hash = ""; return crypto.createHash("sha1").update(u.toString()).digest("hex"); };
const KEEP = ["content-type", "content-language", "cache-control", "etag", "last-modified", "access-control-allow-origin"];

function readSaved(dir, key) {
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(dir, key + ".json"), "utf8"));
    const body = fs.readFileSync(path.join(dir, key + ".bin"));
    return new Response(body.length ? body : null, { status: meta.status || 200, headers: meta.headers || {} });
  } catch { return null; }
}
const fromDisk = (url) => { const k = keyOf(url); return readSaved(cacheDir, k) || readSaved(bundled, k); };

async function save(url, res) {
  try {
    const len = Number(res.headers.get("content-length") || 0);
    if (len > MAX_FILE) return;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > MAX_FILE) return;
    const headers = {};
    for (const h of KEEP) { const v = res.headers.get(h); if (v) headers[h] = v; }
    const k = keyOf(url);
    fs.writeFileSync(path.join(cacheDir, k + ".bin"), buf);
    fs.writeFileSync(path.join(cacheDir, k + ".json"), JSON.stringify({ url, status: res.status, headers }));
  } catch { /* disk full or similar: the page still works online */ }
}

// The page the site's own router would show when a deep link isn't saved: the start page.
function offlinePage(req) {
  if (req.method !== "GET") return null;
  const dest = req.headers.get("sec-fetch-dest") || "";
  const accept = req.headers.get("accept") || "";
  if (dest === "document" || dest === "iframe" || accept.includes("text/html")) {
    const u = new URL(req.url);
    if (u.hostname === START.hostname) return fromDisk(START.toString()) || fromDisk(u.origin + "/index.html");
  }
  return null;
}

function offlineNotice() {
  const html = `<!doctype html><meta charset="utf-8"><title>${CFG.name}</title><body style="margin:0;display:grid;place-items:center;height:100vh;font:16px system-ui;background:${CFG.color || "#111"};color:#fff;text-align:center"><div><h2>${CFG.name}</h2><p>This page needs the internet the first time it opens.<br>Connect once and it will work offline from then on.</p><button onclick="location.reload()" style="padding:10px 18px;border-radius:999px;border:0;font-weight:600">Try again</button></div>`;
  return new Response(html, { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
}

function installNetwork(ses) {
  ses.protocol.handle("https", async (req) => {
    const isGet = req.method === "GET";
    const ranged = !!req.headers.get("range");
    try {
      const res = await ses.fetch(req, { bypassCustomProtocolHandlers: true });
      if (isGet && !ranged && res.status === 200) save(req.url, res.clone());
      return res;
    } catch (err) {
      if (!isGet) throw err;
      const saved = fromDisk(req.url) || offlinePage(req);
      if (saved) return saved;
      const dest = req.headers.get("sec-fetch-dest") || "";
      if (dest === "document") return offlineNotice();
      throw err;
    }
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 360, minHeight: 480,
    title: CFG.name, backgroundColor: CFG.color || "#111111", autoHideMenuBar: true, show: !SNAPSHOT_MODE,
    icon: path.join(__dirname, "icon.png"),
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: true },
  });
  // A plain Chrome identity, so sign-in with Google and payments work as in a browser.
  win.webContents.setUserAgent(win.webContents.getUserAgent().replace(/\s?Electron\/[\d.]+/, "").replace(new RegExp("\\s?" + app.getName().replace(/[^\w]/g, ".") + "\\/[\\d.]+"), ""));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isInside(url)) return { action: "allow", overrideBrowserWindowOptions: { autoHideMenuBar: true, icon: path.join(__dirname, "icon.png") } };
    shell.openExternal(url); return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => { if (!isInside(url) && /^https?:/.test(url)) { e.preventDefault(); shell.openExternal(url); } });
  win.loadURL(START.toString());
  if (process.env.WRAPPER_SELFTEST) win.webContents.on("did-finish-load", async () => { const t = await win.webContents.executeJavaScript("document.title + ' | ' + (document.body && document.body.innerText.slice(0,80))"); console.log("SELFTEST " + t); app.exit(0); });
  return win;
}

// Visit the site and its main pages so the installer carries everything needed offline.
async function takeSnapshot() {
  const win = createWindow();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await new Promise((r) => win.webContents.once("did-finish-load", r)).catch(() => {});
  await wait(15000);
  const extra = (CFG.snapshotPaths || []).map((p) => new URL(p, START).toString());
  for (const u of extra) { try { await win.loadURL(u); await wait(6000); } catch { /* skip */ } }
  // Pull in every file the page referenced (scripts, styles, pictures, sounds the page listed).
  try {
    const urls = await win.webContents.executeJavaScript(`Array.from(new Set(performance.getEntriesByType('resource').map(e=>e.name).concat(Array.from(document.querySelectorAll('link[href],script[src],img[src],source[src],audio[src],video[src]')).map(e=>e.href||e.src)))).filter(u=>u.startsWith('https:'))`);
    for (const u of urls) { try { const r = await session.defaultSession.fetch(u); if (r.status === 200) await save(u, r); } catch { /* skip */ } }
  } catch { /* skip */ }
  await wait(2000);
  const n = fs.readdirSync(cacheDir).filter((f) => f.endsWith(".json")).length;
  console.log(`snapshot: ${n} files saved for ${CFG.name}`);
  app.exit(n > 0 ? 0 : 1);
}

const lock = SNAPSHOT_MODE || app.requestSingleInstanceLock();
if (!lock) app.quit();
else {
  app.on("second-instance", () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(() => {
    if (process.platform !== "darwin") Menu.setApplicationMenu(null);
    installNetwork(session.defaultSession);
    if (SNAPSHOT_MODE) takeSnapshot(); else createWindow();
    app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
  });
  app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
}
