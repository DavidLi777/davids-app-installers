// Downloads every app's icon and makes the sizes the installers need: node scripts/icons.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apps = JSON.parse(fs.readFileSync(path.join(root, "apps.json"), "utf8"));
const skipped = [];
for (const a of apps) {
  const dir = path.join(root, "build", a.id);
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(dir, "icon-src");
  let res, type = "";
  try { res = await fetch(a.icon, { redirect: "follow" }); type = res.headers.get("content-type") || ""; } catch (e) { res = { ok: false, status: e.message }; }
  if (!res.ok || !type.startsWith("image/")) {
    // One dead site must not stop every other app's build: skip it for this run only.
    console.log(`::warning::skipping ${a.id}: icon ${a.icon} gave HTTP ${res.status} ${type} (needs a picture)`);
    skipped.push(a.id);
    continue;
  }
  fs.writeFileSync(src, Buffer.from(await res.arrayBuffer()));
  for (const size of [1024, 512, 192, 144, 96, 72, 48]) {
    execFileSync("convert", [src + "[0]", "-background", "none", "-resize", `${size}x${size}`, "-gravity", "center", "-extent", `${size}x${size}`, path.join(dir, `icon-${size}.png`)]);
  }
  console.log("icons ready: " + a.id);
}
if (skipped.length) {
  // Later build steps read apps.json, so drop the skipped apps from this run's copy (never committed).
  fs.writeFileSync(path.join(root, "apps.json"), JSON.stringify(apps.filter((a) => !skipped.includes(a.id)), null, 2) + "\n");
  console.log("skipped this run: " + skipped.join(", "));
}
