// Ngữ pháp dòng `Hành động:` của kịch bản + bộ tự suy ra hành động khi kịch bản chưa ghi.
// Dùng chung cho check-script.mjs (kiểm lỗi) và build-story.mjs (biên dịch ra JSON cho engine.js).
//
//   Hành động: Bảo nhặt thùng, khiêng thùng tới @leu1, đặt thùng; Tí đóng búa @leu1 9s; Hà ghi chép; Sáu uống nước 3s, lau mồ hôi
//   - `;` ngăn các nhân vật (làm SONG SONG); `,` ngăn các việc nối tiếp của một nhân vật.
//   - @tên = điểm trong WORLD.marks (kho, lua, giua tự thêm hậu tố trại: @kho -> kho_a/kho_b). `Ns` = thời lượng. `lúc Ns` = bắt đầu sau N giây từ đầu cảnh.
//   - Việc cuối của mỗi nhân vật không ghi thời lượng sẽ kéo dài tới hết cảnh.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export function loadWorld() {
  const w = {}; new Function("window", readFileSync(path.join(here, "..", "assets", "starter", "js", "world.js"), "utf8"))(w); return w.WORLD;
}

// [regex, việc, vật cầm mặc định]. Chọn việc có từ khoá xuất hiện SỚM nhất trong cụm.
export const VERBS = [
  [/bỏ xuống|đặt|hạ xuống|\bhạ\b/, "dat"], [/nhặt|lấy|nhấc|nâng|bốc|bóp|nắn|sờ/, "nhat"], [/khiêng|mang|vác|\bbê\b|chuyển/, "khieng"], [/kéo|lôi|\bkéo\b/, "keo"],
  [/chạy|vội|lao tới|phóng/, "chay"], [/đào|cuốc|xúc|bới/, "dao"], [/đóng|búa|dựng|căng|cắm cọc/, "bua"], [/uống|nhấp/, "uong"], [/lau|mồ hôi|thở dốc/, "lau"],
  [/nhìn|ngóng|quan sát|ngắm|trông/, "nhin"], [/\bchỉ\b/, "chi"], [/ghi|đo\b|tính|đếm|vẽ|ký/, "ghi"], [/ngồi/, "ngoi"], [/nằm|ngủ|ngã/, "nam"],
  [/mừng|reo|nhảy|hò|vui/, "mung"], [/\brun\b|lạnh|co ro|rét/, "lanh"], [/cãi|tranh|la lối|cự|giận|trách/, "cai"], [/vẫy|chào/, "vay"], [/đứng|chờ|đợi/, "dung"],
  [/\bđi\b|bước|tới|ra\b|về|sang/, "di"],
];
//  của JS chỉ hiểu ASCII: dựng lại các regex với ranh giới chữ cái Unicode để "đi", "bê", "chỉ"... khớp đúng.
const BND = String.raw`(?:(?<![\p{L}])(?=[\p{L}])|(?<=[\p{L}])(?![\p{L}]))`;
const ub = (re) => new RegExp(re.source.split(String.raw`\b`).join(BND), "u");
VERBS.forEach((v) => (v[0] = ub(v[0])));
export const DEFAULT_HOLD = { dao: "shovel", bua: "hammer", uong: "bottle", ghi: "clip", keo: "sack", khieng: "crate", nhat: "crate" };
const ITEM_WORDS = [[/đất|cát|sỏi|bùn/, "soil"], [/bao tải|\bbao\b/, "sack"], [/thùng|hòm/, "crate"], [/\bcan\b|bình/, "jug"], [/bạt|cuộn/, "bundle"], [/xẻng/, "shovel"], [/cuốc/, "pick"], [/búa/, "hammer"], [/\bxô\b/, "bucket"], [/chai/, "bottle"], [/bảng|sổ|giấy/, "clip"]];
export const VERB_NAMES = ["di", "chay", "khieng", "keo", "nhat", "dat", "dao", "bua", "uong", "lau", "nhin", "chi", "ghi", "ngoi", "nam", "mung", "lanh", "cai", "vay", "dung"];

ITEM_WORDS.forEach((v) => (v[0] = ub(v[0])));
const norm = (s) => s.toLowerCase().normalize("NFC");
export function resolveMark(name, camp, world) {
  const n = name.toLowerCase();
  if (world.marks[n]) return n;
  if (["kho", "lua", "giua"].includes(n)) { const k = n + "_" + (camp === "B" ? "b" : "a"); if (world.marks[k]) return k; }
  return null;
}
const pickVerb = (t) => { let best = null; for (const [re, v] of VERBS) { const m = re.exec(t); if (m && (!best || m.index < best.i)) best = { i: m.index, v }; } return best && best.v; };
const itemOf = (t) => { for (const [re, it] of ITEM_WORDS) if (re.test(t)) return it; return ""; };

// text: nội dung sau "Hành động:"; names: { "Bảo": "bao", "Thím Sáu": "sau", ... }
export function parseActs(text, names, world, camp) {
  const acts = [], errors = [], list = Object.keys(names).sort((a, b) => b.length - a.length);
  const alias = {}; for (const n of list) { const last = n.split(" ").pop(); if (!alias[last.toLowerCase()]) alias[last.toLowerCase()] = names[n]; }
  for (const chunk of text.split(";").map((s) => s.trim()).filter(Boolean)) {
    const lc = norm(chunk); let key = null, rest = chunk;
    for (const n of list) if (lc.startsWith(n.toLowerCase() + " ") || lc === n.toLowerCase()) { key = names[n]; rest = chunk.slice(n.length).trim(); break; }
    if (!key) { const w = lc.split(/\s+/)[0]; if (alias[w]) { key = alias[w]; rest = chunk.slice(w.length).trim(); } }
    if (!key) { errors.push(`không rõ nhân vật ở đầu cụm "${chunk}" (phải bắt đầu bằng tên: ${Object.keys(names).join(", ")})`); continue; }
    for (const ph of rest.split(",").map((s) => s.trim()).filter(Boolean)) {
      const t = norm(ph), a = { who: key };
      const at = /lúc\s+(\d+(?:[.,]\d+)?)\s*s/.exec(t); if (at) a.at = parseFloat(at[1].replace(",", "."));
      const du = /(?<!lúc\s)(\d+(?:[.,]\d+)?)\s*s\b/.exec(t.replace(/lúc\s+\d+(?:[.,]\d+)?\s*s/, "")); if (du) a.dur = parseFloat(du[1].replace(",", "."));
      const mk = /@([\w]+)/.exec(t);
      if (mk) { const m = resolveMark(mk[1], camp, world); if (!m) errors.push(`điểm @${mk[1]} không có trong WORLD.marks (cụm "${ph}")`); else a.to = m; }
      const v = pickVerb(t.replace(/@[\w]+/g, " ").replace(/\d+(?:[.,]\d+)?\s*s\b/g, " "));
      if (!v) { errors.push(`không hiểu việc trong cụm "${ph}" (dùng: ${VERB_NAMES.join("/")} hoặc từ đồng nghĩa)`); continue; }
      a.do = v; const it = itemOf(t.replace(/@[\w]+/g, " "));
      if (it) a.hold = it; else if (DEFAULT_HOLD[v]) a.hold = DEFAULT_HOLD[v];
      if (v === "dao" && /cuốc/.test(t)) a.hold = "pick";
      if (a.to && (v === "dao" || v === "bua")) { if (world.digSites.includes(a.to) || world.tentSites.some((s) => s.name === a.to)) a.site = a.to; }
      acts.push(a);
    }
  }
  return { acts, errors };
}

// Suy ra hành động từ lời dẫn + hình khi kịch bản chưa có `Hành động:` (đủ để cảnh có chuyển động, nên viết tay để chính xác hơn).
export function deriveActs(scene, castKeys, camp, world) {
  const text = norm((scene.narr || "") + " " + (scene.visual || ""));
  const out = [], used = new Set();
  const has = (re) => re.test(text);
  const at = (a) => { out.push(a); used.add(a.who); };
  const free = () => castKeys.find((k) => !used.has(k)) || castKeys[0];
  const sites = camp === "B" ? ["ho1", "ho2", "ho3"] : ["hoa_a1", "hoa_a2"], tents = ["leu1", "leu2", "leu3", "leu4"];
  if (!castKeys.length) return out;
  if (has(/đào|cuốc|hầm|hố/)) castKeys.slice(0, 2).forEach((k, i) => at({ who: k, do: "dao", hold: i ? "pick" : "shovel", to: sites[i], site: sites[i] }));
  if (has(/dựng|lều|cọc|căng|bạt/) && camp !== "B") { const k = free(); const s = tents[out.length % 4]; at({ who: k, do: "bua", hold: "hammer", to: s, site: s }); }
  if (has(/khiêng|mang|vác|thùng|chuyển|bê/) && castKeys.length > used.size) { const k = free(); at({ who: k, do: "nhat", hold: "crate" }); out.push({ who: k, do: "khieng", hold: "crate", to: "lua_" + (camp === "B" ? "b" : "a") }); out.push({ who: k, do: "dat", hold: "crate" }); }
  if (has(/kéo|lôi/) && castKeys.length > used.size) at({ who: free(), do: "keo", hold: "sack", to: "giua_" + (camp === "B" ? "b" : "a") });
  if (has(/uống|khát|nước/) && castKeys.length > used.size) at({ who: free(), do: "uong", hold: "bottle", dur: 3 });
  if (has(/ghi|đo|tính|đếm|kế hoạch|bảng/) && castKeys.length > used.size) at({ who: free(), do: "ghi", hold: "clip" });
  if (has(/chạy|vội|hối hả/) && castKeys.length > used.size) at({ who: free(), do: "chay", to: "giua_" + (camp === "B" ? "b" : "a") });
  if (has(/lạnh|run|rét|co ro/)) castKeys.slice(0, 3).forEach((k) => { if (!used.has(k)) at({ who: k, do: "lanh" }); });
  if (has(/ngồi|lửa trại|bên lửa/)) castKeys.filter((k) => !used.has(k)).slice(0, 3).forEach((k) => at({ who: k, do: "ngoi", to: "lua_" + (camp === "B" ? "b" : "a") }));
  if (has(/cãi|tranh|giận|la lối|trách/)) castKeys.filter((k) => !used.has(k)).slice(0, 2).forEach((k) => at({ who: k, do: "cai" }));
  if (has(/mừng|reo|vui|thắng|ăn mừng|cười/) && !used.size) castKeys.slice(0, 3).forEach((k) => at({ who: k, do: "mung" }));
  if (has(/nóng|mệt|mồ hôi|kiệt|khô/) && castKeys.length > used.size) at({ who: free(), do: "lau" });
  if (has(/nhìn xa|xa xa|chân trời|tìm|quan sát|ngóng/) && castKeys.length > used.size) at({ who: free(), do: "nhin" });
  // người còn lại: đi lại nhẹ nhàng hoặc nói chuyện, để không ai đứng trơ
  castKeys.filter((k) => !used.has(k)).forEach((k, i) => out.push({ who: k, do: i % 2 ? "cai" : "nhin" }));
  return out;
}
