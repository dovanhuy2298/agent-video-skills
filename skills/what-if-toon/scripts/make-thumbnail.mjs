#!/usr/bin/env node
// Tạo thumbnail 1280x720 (JPG <= 2 MB) từ MỘT KHUNG của video đã render: nhân vật hoạt hình + chữ Be Vietnam Pro lớn có viền.
// Chạy ngay sau khi render xong mỗi phần; xuất 2 phương án (A: dải chữ phía trên, B: chữ bên trái, nhân vật bên phải).
//
// Dùng:
//   node make-thumbnail.mjs --video videos/NNN-slug/pP/renders/film.mp4 --at 52 [--at-b 17] \
//     --kicker "MÔ PHỎNG 1 NĂM" --title "100 NGƯỜI NGỐC|vs 20 CHUYÊN GIA" --hook "AI TRỤ ĐƯỢC?" \
//     [--out videos/NNN-slug/pP/thumbnail] [--hf đường-dẫn/hyperframes] [--only a|b]
//
//   --title   các dòng ngăn bằng '|'; dòng cuối tô vàng. Tối đa 3 dòng (A hợp 2 dòng, B hợp 3 dòng).
//   --at      giây của khung dùng cho A; --at-b cho B (mặc định = --at). Chọn khung có 2-3 nhân vật, mặt biểu cảm rõ, ít chữ nhỏ.
//   --out     mặc định: <thư mục project của video>/thumbnail (ghi thumbnail-a.jpg, thumbnail-b.jpg, thumbnail.jpg = A).
//   --hf      mặc định: <project>/node_modules/.bin/hyperframes (project = thư mục cha của renders/).
// Cần ffmpeg trên PATH. Chặn từ chỉ cái chết trong chữ thumbnail.
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), skill = path.join(here, "..");
const args = process.argv.slice(2), opt = {};
for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) { const k = args[i].slice(2); opt[k] = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : true; }
const need = (k) => { if (!opt[k] || opt[k] === true) { console.error(`Thiếu --${k}. Xem đầu file để biết cách dùng.`); process.exit(1); } return opt[k]; };
const video = path.resolve(need("video")), kicker = need("kicker"), title = need("title"), hook = need("hook");
const atA = Number(need("at")), atB = Number(opt["at-b"] ?? atA);
const BAN = /(chết|tử vong|thi thể|xác chết|tự tử|giết|máu me|vong hồn|\bxác\b)/i;
for (const t of [kicker, title, hook]) if (BAN.test(t)) { console.error(`Chữ thumbnail có từ cấm (${BAN.exec(t)[0]}): ${t}`); process.exit(1); }
const lines = title.split("|").map((s) => s.trim()).filter(Boolean);
if (!lines.length || lines.length > 3) { console.error("--title cần 1-3 dòng ngăn bằng '|'"); process.exit(1); }
const project = path.resolve(path.dirname(video), ".."), outDir = path.resolve(opt.out || path.join(project, "thumbnail"));
const hfBase = opt.hf ? path.resolve(opt.hf) : path.join(project, "node_modules", ".bin", "hyperframes");
const hf = process.platform === "win32" && existsSync(hfBase + ".cmd") ? hfBase + ".cmd" : hfBase;
if (!existsSync(hf)) { console.error("Không thấy hyperframes: " + hf + " (đưa --hf hoặc chạy npm install trong project)"); process.exit(1); }
const run = (cmd, a, o = {}) => { const r = spawnSync(cmd, a, { encoding: "utf8", shell: process.platform === "win32" && /\.cmd$/i.test(cmd), ...o }); if (r.status) { console.error(r.stderr || r.stdout); process.exit(r.status); } return r; };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const titleHtml = lines.map((l, i) => (i === lines.length - 1 && lines.length > 1 ? `<span class="a">${esc(l)}</span>` : esc(l))).join("<br>");
const tpl = readFileSync(path.join(skill, "assets", "thumbnail", "template.html"), "utf8");

function make(layout, at) {
  const wd = path.join(outDir, "work-" + layout.toLowerCase()); mkdirSync(path.join(wd, "assets", "fonts"), { recursive: true });
  copyFileSync(path.join(skill, "assets", "starter", "assets", "gsap.min.js"), path.join(wd, "assets", "gsap.min.js"));
  for (const f of readdirSync(path.join(skill, "assets", "fonts"))) copyFileSync(path.join(skill, "assets", "fonts", f), path.join(wd, "assets", "fonts", f));
  run("ffmpeg", ["-v", "error", "-y", "-ss", String(at), "-i", video, "-frames:v", "1", path.join(wd, "assets", "bg.png")]);
  const fs = layout === "A" ? { A_FS: lines.length > 1 ? 112 : 150 } : { B_FS: lines.length > 2 ? 88 : 96 };
  const v = { LAYOUT: layout, KICKER: esc(kicker), TITLE: titleHtml, HOOK: esc(hook), A_TOP: 70, A_FS: 112, B_LEFT: 330, B_TOP: 45, B_W: 1300, B_FS: 96, ...fs };
  let html = tpl; for (const k in v) html = html.split(`{{${k}}}`).join(String(v[k]));
  writeFileSync(path.join(wd, "index.html"), html);
  run(hf, ["snapshot", ".", "--at", "0.3"], { cwd: wd });
  const base = path.join(wd, ".hyperframes", "artifacts", "snapshots");
  const snaps = readdirSync(base).map((d) => path.join(base, d, "frame-00-at-0.3s.png")).filter(existsSync).sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs);
  if (!snaps.length) { console.error("Không có snapshot."); process.exit(1); }
  const out = path.join(outDir, `thumbnail-${layout.toLowerCase()}.jpg`);
  for (const q of [3, 5, 8]) { run("ffmpeg", ["-v", "error", "-y", "-i", snaps.at(-1), "-q:v", String(q), out]); if (statSync(out).size <= 2_000_000) break; }
  console.log(`${out} ${Math.round(statSync(out).size / 1024)} KB`);
  return out;
}
mkdirSync(outDir, { recursive: true });
const only = (opt.only || "").toString().toUpperCase();
const a = only === "B" ? null : make("A", atA), b = only === "A" ? null : make("B", atB);
if (a) copyFileSync(a, path.join(outDir, "thumbnail.jpg"));
console.log("Xong. Xem lại ảnh: chữ đọc được khi thu nhỏ, không đè lên mặt nhân vật, không chạm góc phải dưới (YouTube chồng giờ phát).");
