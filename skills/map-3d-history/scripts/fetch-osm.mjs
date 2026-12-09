#!/usr/bin/env node
// Tải sông/suối và đường chính từ OpenStreetMap (Overpass API) trong bbox, ghi assets/osm.js.
// Dùng: node fetch-osm.mjs --bbox 106.2,16.4,107.4,17.3 --out <project>/assets/osm.js
// Tùy chọn: scene vẫn chạy nếu không có osm.js (chỉ mất nét sông/đường). Credit: © OpenStreetMap contributors (ODbL).
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const [w, s, e, n] = (arg("bbox") || "").split(",").map(Number);
const out = arg("out", "assets/osm.js");
if ([w, s, e, n].some((v) => v === undefined || Number.isNaN(v))) { console.error("Thiếu --bbox w,s,e,n"); process.exit(1); }

const q = `[out:json][timeout:90];(
 way["waterway"="river"](${s},${w},${n},${e});
 way["waterway"="stream"]["name"](${s},${w},${n},${e});
 way["highway"~"^(trunk|primary|secondary)$"](${s},${w},${n},${e});
);out geom tags;`;
const endpoints = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
let data;
for (const url of endpoints) {
  try {
    const r = await fetch(url, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" } });
    if (!r.ok) throw new Error(r.status);
    data = await r.json(); break;
  } catch (err) { console.error("Overpass lỗi", url, String(err)); }
}
if (!data) { console.error("Không tải được OSM. Bỏ qua, scene vẫn chạy."); process.exit(2); }

const r5 = (v) => Math.round(v * 1e4) / 1e4;
const water = [], roads = [];
for (const el of data.elements) {
  if (!el.geometry) continue;
  const line = el.geometry.map((p) => [r5(p.lon), r5(p.lat)]);
  (el.tags.waterway ? water : roads).push(line);
}
await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, "window.OSM=" + JSON.stringify({ water, roads }) + ";\n");
console.log(`OK water=${water.length} roads=${roads.length} -> ${out}`);
