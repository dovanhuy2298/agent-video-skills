// Sinh js/data.js + js/story.js (động cơ hành động) cho một phần từ scenes.json + narration/captions.json.
// Dùng: node build-story.mjs <project> [--next "Phần 2: ..."] [--title1 "..."] [--title2 "..."] [--source "Nguồn: ..."] [--cast cast.json] [--max-scenes N] [--refresh]
//   --max-scenes N : chỉ dựng N cảnh đầu (xem thử nhanh). --refresh: ghi đè world.js/actor.js/director.js/scene.js bằng bản mới của skill.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseActs, deriveActs, loadWorld } from "./acts-grammar.mjs";
const argv = process.argv.slice(2); const proj = argv[0];
if (!proj) { console.error("Dùng: node build-story.mjs <project> [--max-scenes N] [--refresh] ..."); process.exit(1); }
const opt = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
const here = path.dirname(fileURLToPath(import.meta.url)), skill = path.join(here, "..");
const sc = JSON.parse(readFileSync(path.join(proj, "scenes.json"), "utf8"));
let caps = JSON.parse(readFileSync(path.join(proj, "narration", "captions.json"), "utf8"));
const castFile = existsSync(path.join(proj, opt("cast", "cast.json"))) ? path.join(proj, opt("cast", "cast.json")) : path.join(skill, "assets", "story-auto", "cast-default.json");
const CASTT = Object.fromEntries(Object.entries(JSON.parse(readFileSync(castFile, "utf8"))).filter(([k]) => !k.startsWith("_")));
const KEY = Object.fromEntries(Object.entries(CASTT).map(([n, v]) => [n, v.key]));
const world = loadWorld();
const FACEW = [["trung tính", "neu"], ["bất ngờ", "bat"], ["lạnh", "lanh"], ["vui", "vui"], ["cười", "vui"]];
const faceOf = (w) => { for (const [a, b] of FACEW) if (w.includes(a)) return b; return "neu"; };
const norm = (s) => s.toLowerCase();
const stripTags = (s) => s.replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
let scenes = sc.scenes; const maxN = +opt("max-scenes", 0); if (maxN) scenes = scenes.slice(0, maxN);
const SCN = []; let tents = 3, prevCamp = "", prevPlace = ""; const warns = []; let nExplicit = 0;
scenes.forEach((s) => {
  const cast = s.cast.map((n) => KEY[n]).filter(Boolean);
  const text = norm(s.narr + " " + s.visual);
  let look = s.kit === "sa-mac-ngay" ? "day" : s.kit === "sa-mac-bao" ? "haze" : s.kit === "mat-cat" ? "haze" : "night";
  if (/hoàng hôn|chiều tà/.test(text) && look !== "night") look = "dusk";
  const campOfKey = (k) => Object.values(CASTT).find((v) => v.key === k).camp;
  const inA = cast.filter((k) => campOfKey(k) === "A").length, inB = cast.filter((k) => campOfKey(k) === "B").length;
  const camp = inA && !inB ? "A" : inB && !inA ? "B" : "";
  const faces = {}; for (const p of (s.emo || "").split(";")) for (const [n, k] of Object.entries(KEY)) { if (p.trim().startsWith(n + " ")) { const rest = p.trim().slice(n.length + 1); faces[k] = rest.split(/ rồi | -> |→/).map(faceOf).slice(0, 2); } }
  const A = s.a, B = s.b; const bub = [];
  for (let i = A; i <= B; i++) { const t = norm(caps[i].text); for (const [n, v] of Object.entries(CASTT)) { if (v.catch && cast.includes(v.key) && t.includes(norm(v.catch).replace(/[!.]/g, ""))) bub.push({ k: v.key, i, txt: v.catch }); } }
  // hành động: ưu tiên dòng `Hành động:` của kịch bản; thiếu thì tự suy ra
  let acts; const raw = (s.acts || "").trim();
  if (raw && !raw.startsWith("(")) { const r = parseActs(raw, KEY, world, camp || "A"); acts = r.acts.filter((a) => cast.includes(a.who) || (warns.push(`Cảnh ${s.id}: hành động của nhân vật không có trong cảnh: ${a.who}`), false)); r.errors.forEach((e) => warns.push(`Cảnh ${s.id}: ${e}`)); nExplicit++; }
  else acts = deriveActs(s, cast, camp || "A", world);
  let chip = ""; if (s.know && !/^\(/.test(s.know)) { const k0 = stripTags(s.know); if (/\[[^\]]*(FM|ch\.|tr\.|\d{4}|Hardin|Ostrom|Galton|Ringelmann)[^\]]*\]/.test(s.know) && k0.length > 8) { chip = k0.split(/(?<=[.])\s/)[0]; if (chip.length > 110) chip = chip.slice(0, 107).replace(/\s\S*$/, "") + "…"; } }
  // chuỗi suy luận -> các thẻ nối tiếp trên màn hình (Thấy/Hiểu/Cân nhắc/Làm/Hệ quả/Sửa)
  const steps = []; if (s.why) { const re = /(Thấy|Hiểu|Cân nhắc|Làm|Hệ quả|Sửa)\s*:\s*([^]*?)(?=(?:Thấy|Hiểu|Cân nhắc|Làm|Hệ quả|Sửa)\s*:|$)/g; let m; while ((m = re.exec(s.why))) steps.push({ k: m[1], txt: m[2].trim().replace(/\.$/, "") }); }
  const panel = s.kit === "mat-cat" ? { title: "Giải thích", text: s.visual.replace(/^[^:]*:\s*/, "").replace(/\.$/, "") } : null;
  tents = Math.min(24, tents + (/dựng|lều|trại/.test(norm(s.narr)) && camp === "A" ? 2 : 0));
  // nơi diễn ra: dòng `Nơi:` hoặc suy từ từ khoá địa điểm trong lời dẫn/hình; mặc định là trại của phe trong cảnh
  const PL = world.places || {}; let place = (s.place || "").trim().replace(/\s*[(（].*$/, ""); if (place && !PL[place]) { warns.push(`Cảnh ${s.id}: Nơi: '${place}' không có trong danh mục (${Object.keys(PL).join(", ")})`); place = ""; }
  if (!place) { const tx = (s.narr + " " + s.visual).toLowerCase(); for (const [id, pl] of Object.entries(PL)) if ((pl.words || []).some((w) => tx.includes(w))) { place = id; break; } }
  if (!place) place = camp === "B" ? "trai_b" : "trai_a";
  const fade = !SCN.length || SCN[SCN.length - 1].look !== look || prevCamp !== camp || prevPlace !== place; prevCamp = camp; prevPlace = place;
  let inset = null; if (s.inset && !/^\(/.test(s.inset.trim())) { const [iid, ...rest] = s.inset.split("|"); inset = { id: iid.trim(), title: rest.join("|").trim() }; if (s.b >= s.a && caps[s.b].end - caps[s.a].start < 6) warns.push(`Cảnh ${s.id}: có Minh họa nhưng cảnh chỉ ${(caps[s.b].end - caps[s.a].start).toFixed(1)}s (<6s): các bước sơ đồ sẽ chạy nhanh, nên kéo dài lời dẫn.`); }
  SCN.push({ a: A, b: B, shot: (s.shot || "").trim().toLowerCase().replace(/\s*[(（].*$/, ""), look, camp, place, inset, cast, faces, chip: steps.length ? "" : chip, steps, bub, acts, panel, fade, tents, crowdA: !/^trai_/.test(place) ? 0 : camp === "A" ? (look === "night" ? 0.6 : 1) : 0.3, crowdB: !/^trai_/.test(place) ? 0 : camp === "B" ? (look === "night" ? 1 : 0.6) : 0.12 });
});
const lastB = SCN[SCN.length - 1].b; if (maxN) caps = caps.slice(0, lastB + 1);
const DUR = +(caps[caps.length - 1].end + 3.4).toFixed(1);
const META = { part: sc.part, title: sc.title, next: opt("next", ""), title1: opt("title1", ""), title2: opt("title2", ""), source: opt("source", "") };
const used = new Set(SCN.flatMap((s) => s.cast)); const CASTOUT = {}; for (const [n, v] of Object.entries(CASTT)) if (used.has(v.key)) CASTOUT[v.key] = Object.assign({ name: n }, v);
mkdirSync(path.join(proj, "js"), { recursive: true });
writeFileSync(path.join(proj, "js", "data.js"), `window.CAPS=${JSON.stringify(caps)};window.DUR=${DUR};window.CAST=${JSON.stringify(CASTOUT)};window.SCN=${JSON.stringify(SCN)};window.META=${JSON.stringify(META)};\n`);
copyFileSync(path.join(skill, "assets", "story-auto", "engine.js"), path.join(proj, "js", "story.js"));
copyFileSync(path.join(skill, "assets", "story-auto", "inset.js"), path.join(proj, "js", "inset.js"));
for (const f of ["world.js", "actor.js", "director.js", "scene.js"]) { const dst = path.join(proj, "js", f); if (!existsSync(dst) || argv.includes("--refresh")) copyFileSync(path.join(skill, "assets", "starter", "js", f), dst); }
// index.html: thời lượng, chip rộng hơn, thứ tự script
const ip = path.join(proj, "index.html"); let h = readFileSync(ip, "utf8");
h = h.replace(/(id="root"[^>]*data-duration=")[\d.]+/, "$1" + DUR);
if (maxN) h = h.replace(/(<audio[^>]*data-duration=")[\d.]+/, "$1" + (DUR - 1).toFixed(2));
if (!h.includes(".chip{max-width")) h = h.replace("<style>", "<style>.chip{max-width:1120px;line-height:1.25}");
h = h.replace(/<script src="js\/doodle\.js"><\/script>\s*/g, "").replace(/<script src="js\/(world|actor|director|data|inset|story)\.js"><\/script>\s*/g, "");
h = h.replace('<script type="module" src="js/scene.js"></script>', ["world", "actor", "director", "data", "inset", "story"].map((n) => `<script src="js/${n}.js"></script>`).join("\n") + '\n<script type="module" src="js/scene.js"></script>');
writeFileSync(ip, h);
warns.forEach((w) => console.log("CẢNH BÁO: " + w));
const mv = SCN.reduce((n, s) => n + s.acts.filter((a) => ["di", "chay", "khieng", "keo", "dao", "bua", "nhat"].includes(a.do)).length, 0);
console.log(`DUR=${DUR}s, ${SCN.length} cảnh (${nExplicit} có dòng Hành động, ${SCN.length - nExplicit} tự suy ra), ${SCN.reduce((n, s) => n + s.acts.length, 0)} hành động (${mv} di chuyển/làm việc), ${SCN.filter((s) => s.chip).length} chip, ${SCN.reduce((n, s) => n + s.bub.length, 0)} bong bóng`);
