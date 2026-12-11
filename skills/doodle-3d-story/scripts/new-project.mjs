#!/usr/bin/env node
// Tạo project phim (một phần) từ starter: nhân vật nguệch + cảnh 3D đêm sa mạc.
// Dùng: node new-project.mjs <thư-mục-đích> [--install]
// --install: npm install rồi chép three (build + addons) vào assets/three để trang tải được offline.
import { cp, readdir, mkdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const dest = argv.find((a) => !a.startsWith("--"));
if (!dest) { console.error("Dùng: node new-project.mjs <thư-mục-đích> [--install]"); process.exit(1); }
const target = path.resolve(dest);
try { if ((await readdir(target)).length) { console.error("Thư mục đích đã có nội dung: " + target); process.exit(1); } } catch { /* chưa có: ok */ }
await cp(path.join(here, "..", "assets", "starter"), target, { recursive: true, filter: (s) => !/node_modules|\.hyperframes|[\/]renders/.test(s) });
console.log("Đã tạo project:", target);
if (argv.includes("--install")) {
  const r = spawnSync("npm install --no-audit --no-fund", { cwd: target, stdio: "inherit", shell: true });
  if (r.status) process.exit(r.status);
  const nm = path.join(target, "node_modules", "three"), out = path.join(target, "assets", "three");
  await mkdir(path.join(out, "addons"), { recursive: true });
  await cp(path.join(nm, "build"), path.join(out, "build"), { recursive: true });
  for (const d of ["postprocessing", "shaders", "math"]) await cp(path.join(nm, "examples", "jsm", d), path.join(out, "addons", d), { recursive: true });
  console.log("Đã chép three vào assets/three (build + addons).");
} else console.log("Chưa cài thư viện: chạy lại với --install (cần cho three.js).");
console.log("Tiếp theo: node scripts/narrate.mjs <project> <narration.txt> -> sửa js/story.js -> npx hyperframes check . -> snapshot -> render");
