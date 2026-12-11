// Tách một phần của script.md thành: narration.txt, narration/sent_true.json (câu phụ đề đúng lời gốc), scenes.json (cảnh -> khoảng câu).
// Dùng: node prep-part.mjs <script.md> <số phần> <thư mục project>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
// Thêm `--scenes 1.1,1.4,2.3` để chỉ lấy các cảnh đó (làm video preview ngắn, không dựng cả phần).
const argv = process.argv.slice(2);
const si = argv.indexOf("--scenes"); const only = si >= 0 ? (argv[si + 1] || "").split(",").map((s) => s.trim()).filter(Boolean) : null;
if (si >= 0) argv.splice(si, 2);
const [script, pn, proj] = argv;
if (!script || !pn || !proj) { console.error("Dùng: node prep-part.mjs <script.md> <số phần> <project> [--scenes 1.1,1.4]"); process.exit(1); }
const md = readFileSync(script, "utf8");
const parts = md.split(/^## Phần /m).slice(1);
const part = parts.find((p) => p.startsWith(pn + " ")) || parts.find((p) => p.startsWith(pn + "\u00a0"));
if (!part) { console.error("Không thấy phần " + pn); process.exit(1); }
const title = part.split("\n")[0].replace(/^\d+\s*[—-]\s*/, "").trim();
let scenes = part.split(/^### Cảnh /m).slice(1).map((b) => {
  const head = b.split("\n")[0];
  const m = head.match(/^([\d.]+)\s*—\s*kit:\s*([^—]+?)\s*—\s*nhân vật:\s*(.*)$/);
  const f = (k) => ((b.match(new RegExp("^" + k + ":\s*(.*)$", "m")) || [])[1] || "").trim();
  return { id: m ? m[1] : head, kit: m ? m[2].trim() : "sa-mac-dem", cast: m ? m[3].split(",").map((s) => s.trim()).filter((s) => s && !s.startsWith("(")) : [], narr: f("Lời dẫn"), visual: f("Hình"), emo: f("Biểu cảm"), acts: f("Hành động"), place: f("Nơi"), inset: f("Minh họa"), shot: f("Cỡ cảnh"), why: f("Suy luận"), know: f("Kiến thức") };
});
if (only) {
  const missing = only.filter((id) => !scenes.some((s) => s.id === id));
  if (missing.length) { console.error("Không thấy cảnh: " + missing.join(", ")); process.exit(1); }
  scenes = only.map((id) => scenes.find((s) => s.id === id)); // giữ thứ tự người dùng liệt kê
}
const MAXW = 15;
const splitSent = (t) => {
  const out = [];
  for (const s of t.split(/(?<=[.!?…])\s+/).filter(Boolean)) {
    let cur = s;
    while (cur.split(/\s+/).length > MAXW + 4) {
      const w = cur.split(/\s+/); let best = -1, bd = 1e9;
      w.forEach((x, i) => { if (/[,;:]$/.test(x) && i > 3 && i < w.length - 4) { const d = Math.abs(i - w.length / 2); if (d < bd) { bd = d; best = i; } } });
      if (best < 0) break;
      out.push(w.slice(0, best + 1).join(" ")); cur = w.slice(best + 1).join(" ");
    }
    out.push(cur);
  }
  return out;
};
const sents = []; scenes.forEach((sc) => { const ss = splitSent(sc.narr); sc.a = sents.length; sents.push(...ss); sc.b = sents.length - 1; });
mkdirSync(path.join(proj, "narration"), { recursive: true });
writeFileSync(path.join(proj, "narration.txt"), scenes.map((s) => s.narr).join("\n") + "\n");
writeFileSync(path.join(proj, "narration", "sent_true.json"), JSON.stringify(sents, null, 0));
writeFileSync(path.join(proj, "scenes.json"), JSON.stringify({ part: +pn, title, scenes }, null, 1));
const words = scenes.reduce((n, s) => n + s.narr.split(/\s+/).length, 0);
console.log(`Phần ${pn} "${title}": ${scenes.length} cảnh, ${sents.length} câu phụ đề, ${words} từ ≈ ${(words / 4.1 / 60).toFixed(1)} phút`);
