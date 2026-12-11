// Thế giới dùng chung cho cảnh 3D (scene.js), nhân vật (actor.js) và đạo diễn (director.js).
// Toạ độ (x, z) tính theo "mét ảo"; máy quay mặc định nhìn về phía -z, nên z lớn = gần máy quay.
// Điểm có tên (marks) là nơi nhân vật đi tới / làm việc; thêm điểm mới ở đây rồi gọi bằng tên trong kịch bản (@kho).
window.WORLD = (function () {
  const AX = -40, BX = 40, GZ = -2;
  // Lòng suối khô chạy dọc trục x giữa hai trại (ngoằn ngoèo theo z). scene.js khoét địa hình theo hàm này.
  const streamZ = (x) => 6 + 4 * Math.sin(x * 0.11);
  const marks = {
    // ----- trại A (Cát Vàng) -----
    lua_a: [AX + 1.6, GZ + 4.2], ghe_a: [AX - 2.2, GZ + 5.4], kho_a: [AX + 9.6, GZ + 2.4], giua_a: [AX, GZ + 7],
    hoa_a1: [AX + 4, GZ + 9], hoa_a2: [AX - 9, GZ + 9.5], leu1: [AX - 11, GZ + 3.2], leu2: [AX - 6, GZ + 6.4], leu3: [AX + 5.8, GZ + 6.2], leu4: [AX + 12, GZ + 4],
    // ----- trại B (Trại Đá) -----
    lua_b: [BX + 1.6, GZ + 4.0], kho_b: [BX + 12.6, GZ + 1.4], giua_b: [BX, GZ + 7],
    ho1: [BX - 9, GZ + 5.2], ho2: [BX - 4, GZ + 6.8], ho3: [BX + 3, GZ + 7.4], tam_b: [BX - 12, GZ + 3],
    // ----- chung -----
    gieng: [AX + 8, -70],
    // ----- lòng suối khô (giữa hai trại), cồn cát, hẻm đá -----
    suoi_a: [-8, streamZ(-8)], suoi_b: [6, streamZ(6)], bo_suoi: [0, streamZ(0) + 7.5], ho_s1: [-2, streamZ(-2)], ho_s2: [10, streamZ(10)],
    cat1: [-6, -27], cat2: [16, -42], hem1: [27, -26], hem2: [27, -42],
  };
  // chỗ dựng lều (tên khớp marks): màu + cỡ. scene.js dựng sẵn (ẩn), tiến độ do lịch builds điều khiển.
  const tentSites = [
    { name: "leu1", color: 0xd9622a, s: 1.15 }, { name: "leu2", color: 0x2d6fb0, s: 1.1 },
    { name: "leu3", color: 0xc23a3a, s: 1.15 }, { name: "leu4", color: 0xe0b030, s: 1.05 },
  ];
  // chỗ đào hố (tên khớp marks): tiến độ hố do lịch digs điều khiển.
  const digSites = ["ho1", "ho2", "ho3", "hoa_a1", "hoa_a2", "ho_s1", "ho_s2"];
  // đồ vật 3D có sẵn lúc đầu (thùng ở kho): có thể bị nhấc đi (tHide) hoặc đặt thêm (tShow) bởi đạo diễn.
  const stock = [];
  [["kho_a", 0], ["kho_b", 0]].forEach(([m]) => { const [x, z] = marks[m]; for (let i = 0; i < 4; i++) stock.push({ type: "crate", x: x + (i % 2) * 1.25 - 0.6, z: z + (i > 1 ? 1.3 : 0), y: 0, ry: i * 0.3, tShow: 0, tHide: 1e9, mark: m }); });
  // Danh mục địa điểm: mỗi cảnh phải khai báo `Nơi:`. words = từ trong lời dẫn/hình chỉ nơi đó (check-script đối chiếu); home = điểm đứng mặc định.
  const places = {
    trai_a: { label: "Trại Cát Vàng", home: "giua_a", words: [] }, trai_b: { label: "Trại Đá", home: "giua_b", words: [] },
    suoi_kho: { label: "Lòng suối khô", home: "suoi_a", words: ["suối", "lòng suối", "lòng sông", "dòng chảy cũ"] },
    con_cat: { label: "Cồn cát", home: "cat1", words: ["cồn cát", "đồi cát", "đụn cát", "sườn cát"] },
    hem_da: { label: "Hẻm đá", home: "hem1", words: ["hẻm đá", "khe đá", "vách đá", "hẻm núi"] },
    gieng: { label: "Giếng xa", home: "gieng", words: ["giếng"] },
  };
  return { AX, BX, GZ, H: 2.4, marks, tentSites, digSites, stock, places, streamZ, mark(n) { if (Array.isArray(n)) return n; const m = marks[n]; if (!m) throw new Error("Điểm không có trong WORLD.marks: " + n); return m; } };
})();
