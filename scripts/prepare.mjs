// Prepares the desktop and Android projects for one app: node scripts/prepare.mjs <app-id>
// Writes desktop/app-config.json, desktop/icon.png, desktop/builder.json and android/app-config.properties + icons.
// Needs ImageMagick (convert) and an icon file already downloaded to build/<id>/icon-src.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
const apps = JSON.parse(fs.readFileSync(path.join(root, "apps.json"), "utf8"));
const app = apps.find((a) => a.id === id);
if (!app) { console.error("Unknown app id: " + id); process.exit(1); }
const version = process.env.APP_VERSION || "1.0.0";
const pkgId = "com.davidsapplicationstore." + id.replace(/[^a-z0-9]/g, "");

// Icons are made once on Linux (scripts/icons.mjs) as build/<id>/icon-<size>.png; this copies them,
// or makes them with ImageMagick when they're missing.
const src = path.join(root, "build", id, "icon-src");
const icon = (size, out) => {
  const made = path.join(root, "build", id, `icon-${size}.png`);
  if (fs.existsSync(made)) { fs.copyFileSync(made, out); return; }
  if (!fs.existsSync(src)) { console.error("Missing icon: " + src); process.exit(1); }
  execFileSync("convert", [src + "[0]", "-background", "none", "-resize", `${size}x${size}`, "-gravity", "center", "-extent", `${size}x${size}`, out], { stdio: "inherit" });
};

// ---------- desktop ----------
const desk = path.join(root, "desktop");
fs.writeFileSync(path.join(desk, "app-config.json"), JSON.stringify({ id, name: app.name, url: app.url, color: app.color, snapshotPaths: app.snapshotPaths || [] }, null, 2));
icon(1024, path.join(desk, "icon.png"));
fs.mkdirSync(path.join(desk, "snapshot"), { recursive: true });
const builder = {
  appId: pkgId,
  productName: app.name,
  copyright: "© David Li",
  directories: { output: path.join(root, "dist", id), buildResources: "build-res" },
  files: ["main.js", "app-config.json", "icon.png", "package.json"],
  extraResources: [{ from: "snapshot", to: "snapshot" }],
  extraMetadata: { name: id, version, description: app.name + " — works offline", desktopName: id + ".desktop" },
  icon: "icon.png",
  win: { target: [{ target: "nsis", arch: ["x64"] }], artifactName: `${id}-windows.exe`, signAndEditExecutable: process.platform === "win32" },
  nsis: { oneClick: true, perMachine: false, createDesktopShortcut: true, createStartMenuShortcut: true, runAfterFinish: true, shortcutName: app.name, uninstallDisplayName: app.name, deleteAppDataOnUninstall: false },
  mac: { target: [{ target: "dmg", arch: ["universal"] }], artifactName: `${id}-mac.dmg`, category: "public.app-category.lifestyle", identity: process.env.CSC_LINK ? undefined : "-", hardenedRuntime: false, gatekeeperAssess: false },
  dmg: { title: app.name, writeUpdateInfo: false },
  linux: { target: ["AppImage", "deb"], category: "Utility", maintainer: "David Li <davidsapplicationstore@gmail.com>", synopsis: app.name, executableName: id },
  appImage: { artifactName: `${id}-linux.AppImage` },
  deb: { artifactName: `${id}-linux.deb`, packageName: id },
  publish: null,
};
fs.writeFileSync(path.join(desk, "builder.json"), JSON.stringify(builder, null, 2));

// ---------- android ----------
const and = path.join(root, "android");
if (fs.existsSync(and)) {
  fs.writeFileSync(path.join(and, "app-config.properties"),
    `appId=${pkgId}\nappName=${app.name.replace(/\\/g, "")}\nstartUrl=${app.url}\nthemeColor=${app.color || "#111111"}\nversionName=${version}\nversionCode=${process.env.APP_VERSION_CODE || 1}\n`);
  const res = path.join(and, "app", "src", "main", "res");
  const sizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  for (const [d, px] of Object.entries(sizes)) {
    const dir = path.join(res, "mipmap-" + d);
    fs.mkdirSync(dir, { recursive: true });
    icon(px, path.join(dir, "ic_launcher.png"));
  }
}
console.log(`prepared ${id} (${app.name}) v${version}`);
