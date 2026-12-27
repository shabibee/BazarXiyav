/* آماده‌سازی پوشه www برای Capacitor از روی فایل‌های PWA در ریشه مخزن */
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const www = join(root, "www");

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

for (const item of ["index.html", "manifest.webmanifest", "service-worker.js", "css", "js", "icons"]) {
  cpSync(join(root, item), join(www, item), { recursive: true });
}

console.log("www آماده شد:", www);
