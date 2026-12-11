#!/usr/bin/env node
// Chụp bảng thử tư thế nhân vật (mọi hành động ở nhiều thời điểm) để kiểm tư thế/đạo cụ mới.
// Dùng: node pose-gallery.mjs <thư-mục-project-có-node_modules> [giây,giây,...]   (mặc định 0.4,1.1,1.8)
import { cpSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), skill = path.join(here, "..");
const proj = path.resolve(process.argv[2] || "."), at = process.argv[3] || "0.4,1.1,1.8";
if (!existsSync(path.join(proj, "node_modules", ".bin"))) { console.error("Cần một project đã `npm install` (có node_modules/.bin/hyperframes): " + proj); process.exit(1); }
const dir = path.join(proj, ".pose-gallery"); rmSync(dir, { recursive: true, force: true }); mkdirSync(path.join(dir, "js"), { recursive: true });
cpSync(path.join(skill, "assets", "pose-gallery", "index.html"), path.join(dir, "index.html")); cpSync(path.join(skill, "assets", "pose-gallery", "gallery.js"), path.join(dir, "js", "gallery.js"));
for (const f of ["world.js", "actor.js"]) cpSync(path.join(skill, "assets", "starter", "js", f), path.join(dir, "js", f));
cpSync(path.join(skill, "assets", "starter", "assets", "gsap.min.js"), path.join(dir, "assets", "gsap.min.js"));
const r = spawnSync(`node_modules/.bin/hyperframes snapshot .pose-gallery --at ${at}`, { cwd: proj, stdio: "inherit", shell: true });
console.log("Ảnh nằm trong " + path.join(dir, ".hyperframes", "artifacts", "snapshots") + " (xem contact-sheet.jpg)."); process.exit(r.status || 0);
