#!/usr/bin/env node
// Kiểm tra kịch bản đầy đủ (markdown) theo references/script-template.md. Không giới hạn độ dài.
// Dùng: node check-script.mjs <script.md>
// Lỗi (exit 1): thiếu Lời dẫn/Hình, dòng Kiến thức không có nguồn hoặc [GIẢ ĐỊNH], từ cấm trong lời/tựa.
// Cảnh báo: phần quá dài (gợi ý tách), phần quá ngắn, cảnh thiếu Biểu cảm.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseActs, loadWorld } from "./acts-grammar.mjs";
const file = process.argv[2];
if (!file) { console.error("Dùng: node check-script.mjs <script.md>"); process.exit(1); }
const lines = readFileSync(file, "utf8").split(/\r?\n/);
// bảng tên nhân vật: mặc định của skill + cast.json cạnh script (nếu có)
const here = path.dirname(fileURLToPath(import.meta.url)), world = loadWorld();
const readCast = (f) => (existsSync(f) ? Object.entries(JSON.parse(readFileSync(f, "utf8"))).filter(([k]) => !k.startsWith("_")) : []);
const NAMES = Object.fromEntries([...readCast(path.join(here, "..", "assets", "story-auto", "cast-default.json")), ...readCast(path.join(path.dirname(file), "cast.json"))].map(([n, v]) => [n, v.key]));
const INSETS = [...readFileSync(path.join(here, "..", "assets", "story-auto", "inset.js"), "utf8").matchAll(/^\s*const TEMPLATES = \{(.*)\};/gm)].flatMap((m) => [...m[1].matchAll(/"([\w-]+)":\s*\{/g)].map((x) => x[1]));
const MOVE = new Set(["di", "chay", "khieng", "keo", "dao", "bua", "nhat", "dat"]);
const BAN = /(chết|tử vong|thi thể|xác chết|tự tử|giết|máu me|\bxác\b)/i;
const WPS = 4.1; // từ/giây của giọng đọc (đo thực: phim 001 phần 1, 722 từ = 173 s)
const errs = [], warns = [];
const parts = []; let part = null, scene = null;
const words = (s) => (s.match(/\S+/g) || []).length;
lines.forEach((raw, i) => {
  const l = raw.trim(), at = `dòng ${i + 1}`;
  if (/^# /.test(l) && BAN.test(l)) errs.push(`${at}: tựa có từ cấm: ${l}`);
  let m;
  if ((m = /^##\s+Phần\s+(\d+)\s*[—-]\s*(.+)$/i.exec(l))) { part = { n: +m[1], name: m[2], scenes: [], words: 0 }; parts.push(part); scene = null; return; }
  if ((m = /^###\s+Cảnh\s+([\d.]+)\s*[—-]\s*(.+)$/i.exec(l))) { if (!part) { errs.push(`${at}: Cảnh nằm ngoài Phần`); return; } scene = { id: m[1], head: m[2], voice: "", visual: "", mood: "", acts: "", why: "", realKnow: false, at }; part.scenes.push(scene); return; }
  if (!scene) return;
  if ((m = /^Lời dẫn:\s*(.*)$/i.exec(l))) { scene.voice = m[1]; part.words += words(m[1]); if (BAN.test(m[1])) errs.push(`${at}: lời dẫn có từ cấm (${BAN.exec(m[1])[0]})`); }
  else if ((m = /^Hình:\s*(.*)$/i.exec(l))) scene.visual = m[1];
  else if ((m = /^Biểu cảm:\s*(.*)$/i.exec(l))) scene.mood = m[1];
  else if ((m = /^Suy luận:\s*(.*)$/i.exec(l))) scene.why = m[1];
  else if ((m = /^Cỡ cảnh:\s*(.*)$/i.exec(l))) scene.shot = m[1].trim().toLowerCase().replace(/\s*[(（].*$/, "");
  else if ((m = /^Treo:\s*(.*)$/i.exec(l))) scene.hook = m[1].trim();
  else if ((m = /^Nhớ:\s*(.*)$/i.exec(l))) scene.recall = m[1].trim();
  else if ((m = /^Nơi:\s*(.*)$/i.exec(l))) scene.place = m[1].trim().replace(/\s*[(（].*$/, "");
  else if ((m = /^Minh họa:\s*(.*)$/i.exec(l))) scene.inset = m[1].trim();
  else if ((m = /^Hành động:\s*(.*)$/i.exec(l))) scene.acts = m[1];
  else if ((m = /^Kiến thức:\s*(.*)$/i.exec(l))) { if (!/\[GIẢ ĐỊNH\]\s*$/i.test(m[1])) scene.realKnow = true; if (!/\[[^\]]+\]\s*$/.test(m[1])) errs.push(`${at}: dòng Kiến thức thiếu thẻ nguồn cuối dòng, ví dụ [FM21-76 ch.13] hoặc [GIẢ ĐỊNH]`); }
});
if (!parts.length) errs.push("Không có '## Phần N — Tên' nào.");
for (const p of parts) {
  if (!p.scenes.length) errs.push(`Phần ${p.n}: không có cảnh.`);
  for (const s of p.scenes) { if (!s.voice) errs.push(`Cảnh ${s.id} (${s.at}): thiếu 'Lời dẫn:'`); if (!s.visual) errs.push(`Cảnh ${s.id} (${s.at}): thiếu 'Hình:'`); if (!s.mood) warns.push(`Cảnh ${s.id}: chưa ghi 'Biểu cảm:'`);
    if (s.realKnow && !s.why) warns.push(`Cảnh ${s.id}: có kiến thức thật nhưng thiếu 'Suy luận:' (Thấy→Hiểu→Cân nhắc→Làm→Hệ quả, gắn với một chuyên gia; xem character-depth.md)`);
    else if (s.why && !/(thấy|hiểu|làm)/i.test(s.why)) warns.push(`Cảnh ${s.id}: 'Suy luận:' nên có đủ Thấy/Hiểu/Cân nhắc/Làm/Hệ quả`);
    { const PL = world.places || {}, tx = (s.voice + " " + s.visual).toLowerCase();
      if (s.place && !PL[s.place]) errs.push(`Cảnh ${s.id} (${s.at}): Nơi: '${s.place}' không có (dùng: ${Object.keys(PL).join(", ")})`);
      else if (!s.place) warns.push(`Cảnh ${s.id}: chưa ghi 'Nơi:' (mặc định trại; ghi rõ nếu lời dẫn nói ở suối/cồn cát/hẻm đá/giếng)`);
      else for (const [id, pl] of Object.entries(PL)) if (id !== s.place && (pl.words || []).some((w) => tx.includes(w))) errs.push(`Cảnh ${s.id} (${s.at}): lời dẫn/hình nhắc '${pl.words.find((w) => tx.includes(w))}' (${id}) nhưng Nơi: là ${s.place}. Sửa Nơi: hoặc lời dẫn cho khớp.`);
      const okActs = s.acts && !/^\(/.test(s.acts.trim()) ? parseActs(s.acts, NAMES, world, "A").acts : [], has = (...d) => okActs.some((a) => d.includes(a.do));
      const need = [[/(đào hố|đào |cuốc)/, ["dao"], "đào"], [/(đóng cọc|búa|dựng lều)/, ["bua"], "đóng/dựng"], [/(khiêng|vác)/, ["khieng"], "khiêng"], [/(bốc đất|bốc cát|nhặt)/, ["nhat"], "bốc/nhặt"], [/(?<![\p{L}])chạy/u, ["chay"], "chạy"], [/(?<![\p{L}])uống/u, ["uong"], "uống"]];
      if (s.acts && !/^\(/.test(s.acts.trim())) for (const [re, d, label] of need) if (re.test(tx) && !has(...d)) warns.push(`Cảnh ${s.id}: lời dẫn nói '${label}' nhưng 'Hành động:' không có việc tương ứng — người xem sẽ thấy lời và hình lệch nhau.`); }
    if (s.inset && !/^\(/.test(s.inset)) { const iid = s.inset.split("|")[0].trim(); if (!INSETS.includes(iid)) errs.push(`Cảnh ${s.id} (${s.at}): Minh họa: '${iid}' không có (dùng: ${INSETS.join(", ")})`); }
    const castN = (s.head.match(/nhân vật:\s*(.*)$/i) || [, ""])[1];
    if (castN && !/^\(/.test(castN.trim())) {
      p.withCast = (p.withCast || 0) + 1;
      if (!s.acts || /^\(/.test(s.acts.trim())) warns.push(`Cảnh ${s.id}: chưa có 'Hành động:' (dựng sẽ tự suy ra, thường kém chính xác; nên ghi việc nhân vật làm)`);
      else { const r = parseActs(s.acts, NAMES, world, /Lan|Minh|Cường|Hoa|Tâm/.test(castN) ? "B" : "A"); r.errors.forEach((e) => errs.push(`Cảnh ${s.id} (${s.at}): Hành động: ${e}`)); if (r.acts.some((a) => MOVE.has(a.do))) p.withMove = (p.withMove || 0) + 1; }
    } }
  if (p.withCast && (p.withMove || 0) / p.withCast < 0.5) warns.push(`Phần ${p.n}: chỉ ${p.withMove || 0}/${p.withCast} cảnh có việc thật (đi/chạy/khiêng/kéo/đào/đóng/nhặt/đặt). Phim hoạt hình cần người LÀM VIỆC trong môi trường, không chỉ đứng nói: thêm hành động.`);
  // ---- giữ chân / kiến thức đọng lại / cỡ cảnh (xem references/hook.md, shots.md, learning.md) ----
  { const SHOTS = ["toan", "trung", "can", "insert", "keo-ra", "cao"]; let cum = 0, lastHook = 0, firstHookAt = null, prevShot = "", prevPlace = "", recalls = new Set();
    p.scenes.forEach((s, idx) => { const w = words(s.voice);
      if (s.shot && !SHOTS.includes(s.shot)) errs.push(`Cảnh ${s.id} (${s.at}): 'Cỡ cảnh:' '${s.shot}' không có (dùng: ${SHOTS.join(", ")})`);
      if (s.shot && s.shot === prevShot && s.place === prevPlace) warns.push(`Cảnh ${s.id}: cùng cỡ cảnh '${s.shot}' với cảnh liền trước, đổi một bậc cỡ hoặc góc.`);
      if (s.place && prevPlace && s.place !== prevPlace && s.shot !== "toan") warns.push(`Cảnh ${s.id}: đổi địa điểm (${prevPlace} → ${s.place}) nhưng chưa có 'Cỡ cảnh: toan' (cảnh establishing 2-4 s).`);
      prevShot = s.shot || ""; prevPlace = s.place || prevPlace;
      if (s.hook) { if (firstHookAt == null) firstHookAt = cum; lastHook = cum; }
      if (s.recall) recalls.add(s.recall);
      if (!s.hook && cum - lastHook > 2.8 * 60 * WPS && w) { warns.push(`Cảnh ${s.id}: đã hơn ~3 phút lời dẫn không có 'Treo:' (mini-hook: kết quả bất ngờ / con số đổi / "nhưng vấn đề là..."). Người xem dễ rời đi.`); lastHook = cum; }
      cum += w; });
    const first = p.scenes[0];
    if (first) { if (/^(xin\s+)?chào|^chào mừng|^hôm nay|^trong video|^các bạn|^mình là|đăng ký|subscribe/i.test(first.voice.trim())) errs.push(`Phần ${p.n}: lời mở đầu là chào hỏi/giới thiệu kênh. Mở bằng hành động hoặc tình huống cụ thể (references/hook.md).`);
      if (!first.shot) warns.push(`Phần ${p.n}: cảnh mở đầu chưa có 'Cỡ cảnh:' (nên 'can' hoặc 'insert' cho cold open, rồi 'keo-ra').`); }
    if (p.n === 1 || p.hookRequired) { if (firstHookAt == null) warns.push(`Phần ${p.n}: chưa có 'Treo:' nào (câu hỏi lớn treo đến cuối phim, đặt trong ~45 giây đầu).`); else if (firstHookAt > 50 * WPS) warns.push(`Phần ${p.n}: câu 'Treo:' đầu tiên ở ~${Math.round(firstHookAt / WPS)} s, nên trong 45 s đầu.`); }
    if (!recalls.size) warns.push(`Phần ${p.n}: chưa có 'Nhớ:' (câu quy tắc "nếu... thì..." cho mỗi ý chính, tối đa 3 ý/phần; cảnh cuối truy hồi lại).`);
    else if (recalls.size > 3) warns.push(`Phần ${p.n}: có ${recalls.size} ý 'Nhớ:' (>3): người xem khó nhớ hết, gom lại.`);
    const lastS = p.scenes[p.scenes.length - 1]; if (lastS && !lastS.hook && p.n < parts.length) warns.push(`Phần ${p.n}: cảnh cuối chưa có 'Treo:' (móc sang phần sau).`); }
  const min = p.words / WPS / 60;
  console.log(`Phần ${p.n} — ${p.name}: ${p.scenes.length} cảnh, ${p.words} từ ≈ ${min.toFixed(1)} phút`);
  if (p.words && min > 15) warns.push(`Phần ${p.n} ≈ ${min.toFixed(1)} phút: dài quá 15 phút, nên tách làm hai phần.`);
  if (p.words && min < 10) warns.push(`Phần ${p.n} chỉ ≈ ${min.toFixed(1)} phút: cần 10-15 phút (2.500-3.700 từ). Thêm cảnh có cơ chế thật + nguồn, đừng kéo dài lời.`);
}
const total = parts.reduce((a, p) => a + p.words, 0);
console.log(`Tổng: ${parts.length} phần, ${total} từ ≈ ${(total / WPS / 60).toFixed(1)} phút lời dẫn (không giới hạn).`);
warns.forEach((w) => console.log("CẢNH BÁO: " + w));
errs.forEach((e) => console.log("LỖI: " + e));
process.exit(errs.length ? 1 : 0);
