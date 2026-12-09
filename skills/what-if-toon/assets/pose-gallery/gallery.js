// Bảng thử tư thế (không cần 3D): mỗi ô một hành động. Dùng để xem tư thế/đạo cụ mới trước khi đưa vào phim.
// Chạy: node scripts/pose-gallery.mjs  (tạo thư mục tạm + chụp contact sheet). Thêm việc mới: sửa CELLS.
const host = document.getElementById("chars");
const CELLS = [
  ["di", {}], ["chay", {}], ["khieng", { hold: "crate" }], ["keo", { hold: "sack" }], ["dao", { hold: "shovel" }], ["bua", { hold: "hammer" }], ["uong", { hold: "bottle" }], ["lau", {}],
  ["chi", {}], ["ghi", { hold: "clip" }], ["ngoi", {}], ["nam", {}], ["mung", {}], ["lanh", {}], ["cai", {}], ["nhat", { hold: "crate", pick: true }],
];
const SK = ["#d9622a", "#e8e4d8", "#4c9a5a", "#e08aa8"], HAIR = ["cap", "bun", "tuft", "wrap"];
CELLS.forEach(([act, extra], i) => {
  const a = Toon.actor(host, { key: act, shirt: SK[i % 4], hair: HAIR[i % 4], glasses: i % 3 === 1, cloth: ["#2d4f7c", "#c23a3a", "#7a4aa0", "#2c8f8a"][i % 4] });
  const col = i % 8, row = (i / 8) | 0; a.screen = { x: 130 + col * 235, y: 450 + row * 470, s: 0.58 };
  const mv = ["di", "chay", "khieng", "keo"].includes(act);
  const seg = Object.assign({ t0: 0, from: [0, 0], act: mv ? "dung" : act, dir: 1, face: act === "mung" ? "vui" : act === "lanh" ? "lanh" : "neu", talk: act === "cai", adur: 2 }, extra);
  if (mv) Object.assign(seg, { to: [60, 0], dur: 60, gait: act, len: 60 });
  a.segs.push(seg);
  const lab = document.createElement("div"); lab.textContent = act; Object.assign(lab.style, { position: "absolute", left: col * 235 + 40 + "px", top: row * 470 + 210 + "px", color: "#fff", font: "700 30px sans-serif" }); host.appendChild(lab);
});
__tl.to(G, { t: 6, duration: 6, ease: "none", rig: 1 }, 0); G._p.apply();
