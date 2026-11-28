// Downloads every app's icon and makes the sizes the installers need: node scripts/icons.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apps = JSON.parse(fs.readFileSync(path.join(root, "apps.json"), "utf8"));
for (const a of apps) {
  const dir = path.join(root, "build", a.id);
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(dir, "icon-src");
  const res = await fetch(a.icon, { redirect: "follow" });
  const type = res.headers.get("content-type") || "";
  if (!res.ok || !type.startsWith("image/")) throw new Error(`icon ${a.id}: ${a.icon} gave HTTP ${res.status} ${type} (needs a picture)`);
  fs.writeFileSync(src, Buffer.from(await res.arrayBuffer()));
  for (const size of [1024, 512, 192, 144, 96, 72, 48]) {
    execFileSync("convert", [src + "[0]", "-background", "none", "-resize", `${size}x${size}`, "-gravity", "center", "-extent", `${size}x${size}`, path.join(dir, `icon-${size}.png`)]);
  }
  console.log("icons ready: " + a.id);
}
