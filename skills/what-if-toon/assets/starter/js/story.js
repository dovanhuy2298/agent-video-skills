// Mẫu viết TAY (clip 26 s, không giọng đọc): Trại A dựng lều, Trại B đào hố. Dùng khi muốn tự đạo diễn từng chuyển động.
// Với phim đầy đủ KHÔNG viết file này: dùng `scripts/build-story.mjs` (biên dịch dòng `Hành động:` của kịch bản thành chuyển động).
// API đạo diễn (director.js): D.put(ai, điểm, t) · D.go(ai, t, điểm|[x,z], {gait:"di|chay|khieng|keo", hold}) → giờ đến nơi
//   D.act(ai, t, việc, thời_lượng, {hold, site, pick, put, face}) → giờ xong · D.cam(t, khoá|{track:[ai], off:[dx,dy,dz]}, thời_lượng_chuyển) · D.look(t, "day|night|dusk|haze")
// Việc: dung di chay khieng keo nhat(+pick/put) dao bua uong lau nhin chi ghi ngoi nam mung lanh cai vay. Điểm: xem js/world.js.
const tl = window.__tl, DUR = 26, chars = document.getElementById("chars");
const D = Director();
const MK = {
  bao: { shirt: "#d9622a", pat: "M106 226 h48 M106 246 h48", hair: "cap", cloth: "#2d4f7c" }, ha: { shirt: "#e8e4d8", hair: "bun", glasses: true },
  ti: { shirt: "#4c9a5a", hair: "cap", cloth: "#c23a3a" }, sau: { shirt: "#e08aa8", hair: "wrap", cloth: "#7a4aa0" },
  lan: { shirt: "#cbb78c", hair: "wrap", cloth: "#2c8f8a", glasses: true }, minh: { shirt: "#f2f2f2", hair: "tuft" },
  cuong: { shirt: "#6a7a90", hair: "cap", cloth: "#e8c020" }, hoa: { shirt: "#3a6a4a", hair: "bun", glasses: true },
};
for (const k in MK) Toon.actor(chars, Object.assign({ key: k }, MK[k]));
D.look(0, "day", 0.1);
const W = WORLD.marks;
// --- 0-12 s, Trại A: Bảo nhặt thùng từ kho, khiêng tới chỗ lều rồi đặt xuống; Tí đóng cọc dựng lều (lều 3D mọc dần); Hà ghi chép; Sáu uống nước
["bao", "ti", "ha", "sau"].forEach((k) => D.put(k, k === "bao" ? "kho_a" : k === "ti" ? "leu1" : k === "ha" ? "lua_a" : "leu2", 0));
let t = D.act("bao", 0.4, "nhat", 1.2, { hold: "crate", pick: true });
t = D.go("bao", t, "leu1", { gait: "khieng", hold: "crate" }); t = D.act("bao", t, "nhat", 1.2, { hold: "crate", put: true }); D.go("bao", t + 0.4, "ghe_a", {});
D.go("ti", 0.5, [W.leu1[0] - 4.2, W.leu1[1] + 3.3], {}); D.act("ti", 3.2, "bua", 9, { hold: "hammer", site: "leu1" });
D.act("ha", 0.3, "ghi", 12, { hold: "clip" });
let ts = D.go("sau", 1, "lua_a", { slot: 2 }); ts = D.act("sau", ts, "uong", 3, { hold: "bottle" }); D.act("sau", ts, "lau", 4, {});
D.cam(0, { track: ["bao"], off: [2.2, 2.2, 8] }, 0.1); D.cam(4.2, { track: ["ti"], off: [3.5, 2.2, 8] }, 1.0); D.cam(8.5, { track: ["ti", "sau"], off: [1, 2.6, 11] }, 1.2);
// --- 12-26 s, Trại B: Lan và Minh đào hố (hố sâu dần, đất đắp lên), Cường kéo bao, Hoa chạy tới
["bao", "ti", "ha", "sau"].forEach((k) => D.hide(k, 12));
D.put("lan", [W.ho1[0] - 0.5, W.ho1[1] + 0.3], 12, {}); D.put("minh", [W.ho2[0] - 0.5, W.ho2[1] + 0.3], 12, {}); D.put("cuong", "kho_b", 12, { dir: -1 }); D.put("hoa", "giua_b", 12, {});
D.act("lan", 12.2, "dao", 14, { hold: "shovel", site: "ho1" }); D.act("minh", 12.6, "dao", 14, { hold: "pick", site: "ho2" });
D.go("cuong", 12.4, [W.ho3[0] + 3, W.ho3[1] + 1], { gait: "keo", hold: "sack" }); D.go("hoa", 12.6, [W.ho1[0] - 4, W.ho1[1] + 2.5], { gait: "chay" });
D.cam(12, { track: ["lan", "minh"], off: [1.5, 2.4, 9] }, 0.1); D.cam(19, { track: ["cuong", "hoa", "lan"], off: [0, 2.8, 11] }, 1.4);
tl.to(G, { t: DUR, duration: DUR, ease: "none", rig: 1 }, 0); G._p.apply();
tl.set({}, {}, DUR);
