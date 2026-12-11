#!/usr/bin/env node
// Tạo giọng đọc (TTS cục bộ trong Docker) + mốc câu (Whisper align) và gắn vào project.
// Dùng: node narrate.mjs <project> <narration.txt> [--start 1] [--lang vi]
// Cần: Docker Desktop (tự bật nếu tắt), docker-compose.yml ở gốc repo có dịch vụ tts-local và ai.
// Ghi: <project>/narration/{narration.mp3,cues.json,sentences.json}; gắn <audio> vào index.html.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const pos = argv.filter((a, i) => !a.startsWith("--") && !(argv[i - 1] || "").startsWith("--"));
const opt = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
const [project, txt] = pos.map((p) => path.resolve(p));
if (!project || !txt) { console.error("Dùng: node narrate.mjs <project> <narration.txt> [--start 1] [--lang vi]"); process.exit(1); }
const start = Number(opt("start", 1)), lang = opt("lang", "vi");

let root = path.dirname(project);
while (!existsSync(path.join(root, "docker-compose.yml"))) { const up = path.dirname(root); if (up === root) { console.error("Không thấy docker-compose.yml ở các thư mục cha của project."); process.exit(1); } root = up; }
const run = (cmd, args, o = {}) => spawnSync(cmd, args, { encoding: "utf8", cwd: root, maxBuffer: 1 << 28, ...o, env: { ...process.env, MSYS_NO_PATHCONV: "1" } });

// Docker engine có thể đang tắt: thử bật Docker Desktop (Windows) rồi đợi.
if (run("docker", ["ps"]).status !== 0) {
  console.log("Docker chưa chạy, đang bật Docker Desktop...");
  spawnSync("powershell", ["-NoProfile", "-Command", "Start-Process 'C:\\Program Files\\Docker\\Docker\\Docker Desktop.exe'"]);
  let ok = false; for (let i = 0; i < 40 && !ok; i++) { spawnSync("powershell", ["-NoProfile", "-Command", "Start-Sleep 5"]); ok = run("docker", ["ps"]).status === 0; }
  if (!ok) { console.error("Docker không lên sau ~200 s. Bật Docker Desktop thủ công rồi chạy lại."); process.exit(1); }
}
const bridge = path.join(root, "samples", "_bridge"); mkdirSync(bridge, { recursive: true });
copyFileSync(txt, path.join(bridge, "in.txt"));
const dc = (svc, script, args) => { const r = run("docker", ["compose", "-p", "ytb-agent-lab", "run", "--rm", "-T", svc, "python", `/verify/${script}`, ...args]); if (r.status) { console.error((r.stderr || r.stdout).slice(-800)); process.exit(1); } return r; };
console.log("Tạo giọng (TTS)...");
dc("tts-local", "synth.py", [lang, "/work/samples/_bridge/in.txt", "/work/samples/_bridge/out.mp3"]);
copyFileSync(path.join(bridge, "out.mp3"), path.join(bridge, "narration.mp3"));
console.log("Căn mốc từ (Whisper)...");
dc("ai", "align.py", [lang, "/work/samples/_bridge/narration.mp3", "/work/samples/_bridge/cues.json"]);

const out = path.join(project, "narration"); mkdirSync(out, { recursive: true });
copyFileSync(path.join(bridge, "narration.mp3"), path.join(out, "narration.mp3"));
const words = JSON.parse(readFileSync(path.join(bridge, "cues.json"), "utf8")).words;
writeFileSync(path.join(out, "cues.json"), JSON.stringify(words, null, 1));
const sent = []; let cur = null;
for (const w of words) { const t = w.word.trim(); if (!cur) cur = { start: w.start, text: "" }; cur.text += (cur.text ? " " : "") + t; cur.end = w.end; if (/[.:!?…]$/.test(t)) { sent.push(cur); cur = null; } }
if (cur) sent.push(cur);
const sentences = sent.map((s) => ({ start: +(s.start + start).toFixed(2), end: +(s.end + start).toFixed(2), text: s.text }));
writeFileSync(path.join(out, "sentences.json"), JSON.stringify(sentences, null, 1));
console.log(`\nMốc câu (giây trong video, đã cộng --start ${start}). Whisper có thể nghe sai chữ; lời gốc nằm trong narration.txt:`);
sentences.forEach((s) => console.log(`  ${s.start.toFixed(2)} -> ${s.end.toFixed(2)}  ${s.text}`));
const r = spawnSync(process.execPath, [path.join(here, "add-narration.mjs"), project, path.join(out, "narration.mp3"), "--start", String(start)], { stdio: "inherit" });
process.exit(r.status || 0);
