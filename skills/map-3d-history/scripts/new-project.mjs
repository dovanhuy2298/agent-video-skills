#!/usr/bin/env node
// Tạo project video bản đồ mới từ starter và tải địa hình cho bbox.
// Dùng: node new-project.mjs <thư-mục-đích> --bbox W,S,E,N [--zoom 8] [--install]
//   zoom: 8 cho cả dải đất nước (~600 km), 11-12 cho một vùng ~100 km (xem SKILL.md, bảng độ nét).
//   --install: chạy npm install trong project sau khi tạo.
import { cp, readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const starter = path.join(here, "..", "assets", "starter");
const argv = process.argv.slice(2);
const dest = argv.find((a) => !a.startsWith("--") && argv[argv.indexOf(a) - 1] !== "--bbox" && argv[argv.indexOf(a) - 1] !== "--zoom");
const opt = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
const bbox = opt("bbox"), zoom = opt("zoom", "8");
if (!dest || !bbox) { console.error("Dùng: node new-project.mjs <thư-mục-đích> --bbox W,S,E,N [--zoom 8] [--install]"); process.exit(1); }

const target = path.resolve(dest);
try { if ((await readdir(target)).length) { console.error("Thư mục đích đã có nội dung: " + target); process.exit(1); } } catch { /* chưa tồn tại: ok */ }

await cp(starter, target, { recursive: true, filter: (s) => !/node_modules|\.hyperframes|[\\/]renders/.test(s) });
console.log("Đã tạo project:", target);

const run = (cmd, args, cwd) => { const r = cmd === "npm" ? spawnSync("npm " + args.join(" "), { cwd, stdio: "inherit", shell: true }) : spawnSync(cmd, args, { cwd, stdio: "inherit" }); if (r.status !== 0) process.exit(r.status || 1); };
run("node", [path.join(here, "fetch-terrain.mjs"), "--bbox", bbox, "--zoom", zoom, "--out", path.join(target, "assets", "tiles"), "--index", path.join(target, "index.html")], target);
if (argv.includes("--install")) run("npm", ["install"], target);

console.log(`
Tiếp theo (trong ${target}):
  1. Sửa scenario.js: camera, markers, routes, places, stats, clock. Đặt duration = data-duration trong index.html.
  2. (Tùy chọn) giọng đọc:  node ${path.join(here, "narration-beats.mjs")} narration.mp3   rồi   node ${path.join(here, "add-narration.mjs")} . narration.mp3
  3. npm install (nếu chưa) -> npx hyperframes check . -> npx hyperframes snapshot . --at 2,8,15,22 -> npx hyperframes render . -o renders/map.mp4 --fps 30 --workers 1 --crf 18`);
