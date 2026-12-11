#!/usr/bin/env node
// Tải ô độ cao AWS Terrain Tiles (định dạng Terrarium) cho một bbox về project.
// Dùng: node fetch-terrain.mjs --bbox 106.2,16.4,107.4,17.3 --zoom 10 --out <project>/assets/tiles
// Ghi: <out>/{z}/{x}/{y}.png và <out>/meta.js (window.TILES) cho scene đọc.
// Nguồn: https://registry.opendata.aws/terrain-tiles/ (ghi credit trong scenario.credit).
import { mkdir, writeFile, access, readFile } from "node:fs/promises";
import path from "node:path";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const bbox = (arg("bbox") || "").split(",").map(Number);
const z = Number(arg("zoom", 10));
const out = arg("out", "assets/tiles");
if (bbox.length !== 4 || bbox.some(Number.isNaN)) {
  console.error("Thiếu --bbox west,south,east,north (độ thập phân)"); process.exit(1);
}
const [w, s, e, n] = bbox;
const tx = (lon) => Math.floor(((lon + 180) / 360) * 2 ** z);
const ty = (lat) => {
  const r = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z);
};
const x0 = tx(w), x1 = tx(e), y0 = ty(n), y1 = ty(s);
const nx = x1 - x0 + 1, ny = y1 - y0 + 1;
console.log(`z${z}: ${nx}x${ny} ô = ${nx * ny} tiles, ${nx * 256}x${ny * 256}px`);
if (nx * ny > 120) { console.error("Quá nhiều ô (>120). Giảm bbox hoặc zoom."); process.exit(1); }
if (nx * 256 > 4096 || ny * 256 > 4096) { console.error("Ảnh ghép >4096px. Giảm zoom/bbox."); process.exit(1); }

const exists = (p) => access(p).then(() => true, () => false);
const list = [];
for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) list.push([x, y]);

let done = 0;
async function get([x, y]) {
  const file = path.join(out, String(z), String(x), `${y}.png`);
  if (!(await exists(file))) {
    const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
    for (let attempt = 0; ; attempt++) {
      try {
        const r = await fetch(url);
        if (!r.ok) throw new Error(`${r.status} ${url}`);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, Buffer.from(await r.arrayBuffer()));
        break;
      } catch (err) { if (attempt >= 3) throw err; await new Promise((r) => setTimeout(r, 800 * (attempt + 1))); }
    }
  }
  done++;
}
const queue = [...list];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await get(queue.shift()); }));

const meta = { z, x0, y0, x1, y1, bbox, source: "AWS Terrain Tiles (Terrarium)" };
await mkdir(out, { recursive: true });
await writeFile(path.join(out, "meta.js"), "window.TILES=" + JSON.stringify(meta) + ";\n");
console.log(`OK ${done} ô -> ${out}`);

// Chèn <img> tĩnh vào index.html (giữa <!--TILES--> và <!--/TILES-->) để HyperFrames chờ ô tải xong trước khi chụp.
const idx = arg("index", path.join(path.dirname(path.resolve(out)), "..", "index.html"));
try {
  let html = await readFile(idx, "utf8");
  const imgs = list.map(([x, y]) => `<img class="tile" data-x="${x}" data-y="${y}" src="assets/tiles/${z}/${x}/${y}.png" style="display:none">`).join("\n");
  if (!html.includes("<!--TILES-->")) throw new Error("index.html thiếu dấu <!--TILES-->");
  html = html.replace(/<!--TILES-->[\s\S]*?<!--\/TILES-->/, `<!--TILES-->
${imgs}
<!--/TILES-->`);
  await writeFile(idx, html);
  console.log("Đã cập nhật", idx);
} catch (err) { console.error("Không cập nhật được index.html:", String(err), "- dùng --index <đường dẫn>"); process.exit(3); }
