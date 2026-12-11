#!/usr/bin/env node
// Tìm các đoạn có tiếng trong file giọng đọc (qua khoảng lặng) để gắn hình đúng nhịp lời.
// Dùng: node narration-beats.mjs narration.mp3 [--offset 1.0] [--gap 0.28] [--noise -40] [--json]
//   --offset: số giây giọng đọc sẽ bị lùi trong video (khớp data-start của <audio>); mốc in ra đã cộng offset.
//   --gap: khoảng lặng tối thiểu (giây) để tách hai đoạn. TTS của kênh chèn 0.35 s giữa các đoạn văn.
// Cần ffmpeg trên PATH.
import { spawnSync } from "node:child_process";

const argv = process.argv.slice(2);
const file = argv.find((a) => !a.startsWith("--") && !/^-?\d/.test(a));
const opt = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? Number(argv[i + 1]) : d; };
if (!file) { console.error("Dùng: node narration-beats.mjs narration.mp3 [--offset 1.0] [--gap 0.28] [--noise -40] [--json]"); process.exit(1); }
const offset = opt("offset", 0), gap = opt("gap", 0.28), noise = opt("noise", -40);

const r = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-af", `silencedetect=noise=${noise}dB:d=${gap}`, "-f", "null", "-"], { encoding: "utf8" });
if (r.error) { console.error("Không chạy được ffmpeg:", r.error.message); process.exit(1); }
const log = r.stderr || "";
const dur = /Duration:\s*(\d+):(\d+):([\d.]+)/.exec(log);
if (!dur) { console.error("Không đọc được thời lượng. Log ffmpeg:\n" + log.slice(-400)); process.exit(1); }
const total = +dur[1] * 3600 + +dur[2] * 60 + +dur[3];

const sil = [];
let cur = null;
for (const m of log.matchAll(/silence_(start|end):\s*(-?[\d.]+)/g)) {
  if (m[1] === "start") cur = { s: Math.max(0, +m[2]) };
  else if (cur) { cur.e = +m[2]; sil.push(cur); cur = null; }
}
if (cur) { cur.e = total; sil.push(cur); }

const segs = [];
let t = 0;
for (const x of sil) { if (x.s > t + 0.05) segs.push([t, x.s]); t = x.e; }
if (total > t + 0.05) segs.push([t, total]);

const out = segs.map(([s, e], i) => ({ i: i + 1, start: +(s + offset).toFixed(2), end: +(e + offset).toFixed(2), dur: +(e - s).toFixed(2) }));
if (argv.includes("--json")) console.log(JSON.stringify({ total: +(total + offset).toFixed(2), offset, segments: out }, null, 2));
else {
  console.log(`Giọng đọc ${total.toFixed(2)} s, offset ${offset} s -> kết thúc ở ${(total + offset).toFixed(2)} s trong video. Ngưỡng tách: lặng >= ${gap} s.`);
  for (const o of out) console.log(`  #${o.i}  ${String(o.start).padStart(6)} -> ${String(o.end).padStart(6)}  (${o.dur} s)`);
  console.log("Đặt from/to của marker, tuyến, số liệu trùng các mốc này. Khớp từng câu với đoạn bằng cách nghe, vì đoạn có thể gồm nhiều câu.");
}
