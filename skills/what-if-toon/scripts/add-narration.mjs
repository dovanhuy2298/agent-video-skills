#!/usr/bin/env node
// Gắn (hoặc thay) giọng đọc vào project: copy vào assets/narration.mp3 và ghi thẻ <audio> giữa
// <!--NARRATION--> và <!--/NARRATION--> trong index.html.
// Dùng: node add-narration.mjs <project> <file.mp3> [--start 1] [--volume 1]
// Cần ffprobe trên PATH. Không tự đổi data-duration của video: hãy giữ phần đuôi sau lời (>= 3 s) rồi đặt thời lượng.
import { readFile, writeFile, copyFile, mkdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

const argv = process.argv.slice(2);
const pos = argv.filter((a, i) => !a.startsWith("--") && !(argv[i - 1] || "").startsWith("--"));
const opt = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
const [project, mp3] = pos;
if (!project || !mp3) { console.error("Dùng: node add-narration.mjs <project> <file.mp3> [--start 1] [--volume 1]"); process.exit(1); }
const start = Number(opt("start", 1)), volume = Number(opt("volume", 1));

const pr = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3], { encoding: "utf8" });
const dur = parseFloat((pr.stdout || "").trim());
if (!(dur > 0)) { console.error("ffprobe không đọc được thời lượng:", (pr.stderr || "").slice(0, 200)); process.exit(1); }

const assets = path.join(project, "assets");
await mkdir(assets, { recursive: true });
await copyFile(mp3, path.join(assets, "narration.mp3"));

const indexPath = path.join(project, "index.html");
let html = await readFile(indexPath, "utf8");
if (!/<!--NARRATION-->[\s\S]*?<!--\/NARRATION-->/.test(html)) { console.error("index.html thiếu cặp dấu <!--NARRATION--> ... <!--/NARRATION-->"); process.exit(1); }
const tag = `<audio id="narration" data-start="${start}" data-duration="${dur.toFixed(2)}" data-track-index="1" data-volume="${volume}" src="assets/narration.mp3"></audio>`;
html = html.replace(/<!--NARRATION-->[\s\S]*?<!--\/NARRATION-->/, () => `<!--NARRATION-->\n${tag}\n<!--/NARRATION-->`);
await writeFile(indexPath, html);
console.log(`Đã gắn giọng đọc ${dur.toFixed(2)} s, bắt đầu ở giây ${start}, kết thúc ở ${(start + dur).toFixed(2)} s.`);
