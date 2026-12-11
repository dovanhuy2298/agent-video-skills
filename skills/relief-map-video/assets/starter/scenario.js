/* KỊCH BẢN MẪU (relief 2.5D): cuộc hành quân ra Bắc 1788-1789. Dùng để học cơ chế; MỌI dữ kiện (ngày, địa danh, số liệu, tuyến)
   phải được thay bằng nguồn đã kiểm chứng cho phim thật. Tuyến vẽ minh họa, không theo tỉ lệ.
   Địa hình mẫu: node scripts/new-project.mjs <dir> --bbox 103,15,110,22.5 --zoom 8
   Đơn vị thời gian: giây. lon/lat thập phân. dist = khoảng cách camera tới điểm nhìn (km).
   Schema đầy đủ: references/scenario-schema.md */
window.SCENARIO = {
  compositionId: "map3d", width: 1920, height: 1080, uiWidth: 1280, duration: 30, seed: 42,
  credit: "Bản đồ: dữ liệu địa hình AWS Terrain Tiles. Tuyến hành quân vẽ minh họa, không theo tỉ lệ.",
  terrain: { style: "relief", flat: 0.35, exaggeration: 2.0, shadeExag: 6, detail: 9, contourStep: 500, contourStrong: 1000, contourAlpha: 0.7, water: "#5f9fc4", coastSmooth: 3 },
  look: { fov: 38, haze: "#e6dcc2", fogFar: 3.4, drift: 0.5, vignette: 0.25, grain: 0.05 },
  camera: [
    { t: 0,    lon: 106.2,  lat: 18.8, dist: 520, heading: 0, pitch: 52 },
    { t: 3.5,  lon: 105.9,  lat: 20.4, dist: 330, heading: 0, pitch: 55, ease: "inOut" },
    { t: 5.2,  lon: 106.9,  lat: 17.3, dist: 300, heading: 0, pitch: 55, ease: "inOut" },
    { t: 8.0,  lon: 106.9,  lat: 17.3, dist: 300, heading: 0, pitch: 55 },
    { t: 11.2, lon: 106.1,  lat: 18.7, dist: 260, heading: 0, pitch: 56, ease: "inOut" },
    { t: 12.0, lon: 106.1,  lat: 18.7, dist: 260, heading: 0, pitch: 56 },
    { t: 15.0, lon: 105.95, lat: 20.0, dist: 210, heading: 0, pitch: 57, ease: "inOut" },
    { t: 18.0, lon: 105.9,  lat: 20.5, dist: 190, heading: 0, pitch: 57, ease: "inOut" },
    { t: 22.5, lon: 105.85, lat: 20.9, dist: 165, heading: 0, pitch: 58, ease: "inOut" },
    { t: 25,   lon: 105.85, lat: 20.9, dist: 165, heading: 0, pitch: 58 },
    { t: 30,   lon: 106.0,  lat: 19.6, dist: 440, heading: 0, pitch: 54, ease: "inOut" }
  ],
  places: [
    { text: "Thăng Long", lon: 105.8542, lat: 21.0285, from: 2.3,  to: 30, size: 18 },
    { text: "Phú Xuân",   lon: 107.5909, lat: 16.4637, from: 4.6,  to: 30, size: 18 },
    { text: "Nghệ An",    lon: 105.6922, lat: 18.6733, from: 9.6,  to: 30, size: 18 },
    { text: "Tam Điệp",   lon: 105.9156, lat: 20.1556, from: 12.4, to: 17.8, size: 18 }
  ],
  markers: [
    { lon: 105.80,   lat: 21.07,   emblem: "yellow-banner", from: 2.6,  to: 21.8, scale: 1.1, label: "QUÂN THANH" },
    { lon: 107.5909, lat: 16.4637, emblem: "red-banner",    from: 4.8,  to: 30,   scale: 1.1, label: "QUANG TRUNG" },
    { lon: 105.6922, lat: 18.6733, emblem: "red-banner",    from: 9.8,  to: 30 },
    { lon: 105.9156, lat: 20.1556, emblem: "red-banner",    from: 12.6, to: 30 },
    { lon: 105.89,   lat: 21.00,   emblem: "red-banner",    from: 21.9, to: 30,   scale: 1.2 }
  ],
  routes: [
    { style: "route", color: "#c4161c", width: 5, from: 8.0,  drawSec: 3.0, points: [[107.5909,16.4637],[106.62,17.47],[105.91,18.34],[105.6922,18.6733]] },
    { style: "route", color: "#c4161c", width: 5, from: 11.7, drawSec: 3.0, points: [[105.6922,18.6733],[105.78,19.81],[105.9156,20.1556]] },
    { style: "route", color: "#c4161c", width: 6, from: 15.8, drawSec: 5.8, points: [[105.9156,20.1556],[105.92,20.54],[105.87,20.88],[105.8542,21.0285]] }
  ],
  rings: [
    { lon: 105.9156, lat: 20.1556, radiusKm: 16, from: 12.6, to: 15.5, color: "#7a1f18", width: 6 },
    { lon: 105.8542, lat: 21.0285, radiusKm: 20, from: 21.9, to: 30,   color: "#7a1f18", width: 6 }
  ],
  stats: [
    { text: "Mùng 5 Tết Kỷ Dậu", sub: "30/1/1789 (dương lịch)", from: 18.1, to: 23.0, x: 50, y: 80 },
    { text: "Hành quân ra Bắc",  sub: "Quang Trung · 1788 – 1789", from: 24.2, to: 30, x: 50, y: 80 }
  ],
  clock: [ { from: 1, to: 14.6, text: "Cuối 1788" }, { from: 14.8, to: 30, text: "Tết Kỷ Dậu · 1789" } ],
  dim: [ { from: 18, to: 23.2, amount: 0.12 }, { from: 24, to: 30, amount: 0.12 } ]
};
