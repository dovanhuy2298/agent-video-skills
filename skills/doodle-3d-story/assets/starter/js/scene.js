import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// Bộ cảnh sa mạc tổng quát: 2 trại (A = Cát Vàng, B = Trại Đá), giếng xa, nhiều "look" (đêm/ngày/hoàng hôn/bụi vàng).
// Hợp đồng: window.GL.update(t) dựng lại khung hình theo thời gian t, không dùng thời gian thực hay random lúc chạy.
// Lịch (do director/story.js đặt): window.SCHED = { looks:[[t,tên,thời lượng chuyển]], cams:[[t,khoá|{track,off,ly},thời lượng chuyển]], crowdA:[[t,biên độ]], crowdB:[[t,biên độ]], tents:[[t,số lều nền]], pitsAt:t,
//   builds:[{site,t0,t1}] (dựng lều), digs:[{site,t0,t1}] (đào hố), items:[{type,x,z,y,ry,tShow,tHide}] (thùng/can nhấc-đặt) }
// Máy quay: khoá chuỗi (wide, A, Aw, Afar, B, Bhi) hoặc {track:["bao","ha"], off:[dx,dy,dz], ly} để bám nhân vật.
// Cung cấp cho actor.js: GL.project(x,y,z) -> {x,y,d}, GL.groundY(x,z), GL.lookName(t).
const SCHED = Object.assign({ looks: [[0, "night", 0.1]], cams: [[0, "wide"]], crowdA: [[0, 0.3]], crowdB: [[0, 0.3]], tents: [[0, 6]], pitsAt: 1e9, builds: [], digs: [], items: [], covers: [] }, window.SCHED || {});
const WD = window.WORLD;
let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const W = 1920, H = 1080, AX = WD.AX, BX = WD.BX, GZ = WD.GZ;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b1430); scene.fog = new THREE.FogExp2(0x16254a, 0.016);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 900);

// ----- canvas textures -----
const cv = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const glowTex = (inner, outer) => cv(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, inner); r.addColorStop(0.3, outer); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const cloudTex = (seedv) => cv(512, 256, (g, w, h) => { let s = seedv; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 70; i++) { const x = w * 0.15 + r() * w * 0.7, y = h * 0.35 + r() * h * 0.3, rad = 22 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(235,240,255,.30)"); gr.addColorStop(1, "rgba(235,240,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); } });
const moonTex = cv(512, 512, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, "#fff9e6"); r.addColorStop(1, "#e9eaf2"); g.fillStyle = r; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * h, rad = 8 + rnd() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(150,155,175,.35)"); gr.addColorStop(1, "rgba(150,155,175,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); } });
const flameTex = cv(128, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h * 0.7, 4, w / 2, h * 0.6, h * 0.5); r.addColorStop(0, "rgba(255,250,200,1)"); r.addColorStop(0.35, "rgba(255,170,50,.9)"); r.addColorStop(0.75, "rgba(255,80,10,.4)"); r.addColorStop(1, "rgba(255,60,0,0)"); g.fillStyle = r; g.beginPath(); g.moveTo(w / 2, 6); g.bezierCurveTo(w * 0.95, h * 0.45, w * 0.85, h * 0.95, w / 2, h * 0.98); g.bezierCurveTo(w * 0.15, h * 0.95, w * 0.05, h * 0.45, w / 2, 6); g.fill(); });

// ----- bầu trời -----
const skyU = { cTop: { value: new THREE.Color() }, cMid: { value: new THREE.Color() }, cHor: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 cTop,cMid,cHor;varying vec3 p;void main(){float h=clamp(normalize(p).y,0.,1.);vec3 col=mix(cHor,cMid,smoothstep(0.,.25,h));col=mix(col,cTop,smoothstep(.2,.8,h));gl_FragColor=vec4(col,1.);}" }));
scene.add(sky);
const starG = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, e = 0.12 + rnd() * 1.2, r = 650; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r * -1); }
starG.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }); scene.add(new THREE.Points(starG, starM));
const moonM = new THREE.MeshBasicMaterial({ map: moonTex, fog: false, transparent: true });
const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 48, 32), moonM); moon.position.set(-18, 42, -200); scene.add(moon);
const haloM = new THREE.SpriteMaterial({ map: glowTex("rgba(230,236,255,.9)", "rgba(150,175,255,.28)"), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true });
const halo = new THREE.Sprite(haloM); halo.scale.set(80, 80, 1); halo.position.copy(moon.position); scene.add(halo);
const sunM = new THREE.SpriteMaterial({ map: glowTex("rgba(255,252,235,1)", "rgba(255,225,150,.55)"), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true });
const sun = new THREE.Sprite(sunM); sun.scale.set(150, 150, 1); sun.position.set(-34, 62, -210); scene.add(sun);
const clouds = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(150 + rnd() * 110, 50 + rnd() * 35), new THREE.MeshBasicMaterial({ map: cloudTex(7 + i * 31), transparent: true, depthWrite: false, fog: false, opacity: 0.75 })); m.position.set(-170 + i * 46 + rnd() * 20, 28 + rnd() * 30, -230 - rnd() * 40); scene.add(m); clouds.push(m); }

// ----- địa hình: nền phẳng quanh hai trại + giếng, núi phía xa -----
const noise = (x, z) => Math.sin(x * 0.13 + 1.3) * Math.cos(z * 0.11) + 0.5 * Math.sin(x * 0.31 + z * 0.27) + 0.25 * Math.sin(x * 0.71 - z * 0.53);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Địa hình: nền quanh hai trại + núi xa + LÒNG SUỐI KHÔ (khoét theo WORLD.streamZ) + cồn cát.
const streamD = (x, z) => ({ dz: z - WD.streamZ(x), mx: ss(-30, -21, x) * ss(30, 21, x) });
const bedK = (x, z) => { const q = streamD(x, z); return q.mx * (1 - ss(3.2, 5.8, Math.abs(q.dz))); };      // 1 = đáy suối
const bandK = (x, z) => { const q = streamD(x, z); return q.mx * (1 - ss(5.8, 13, Math.abs(q.dz))); };      // vùng bờ suối (làm phẳng)
const DUNES = [[-6, -36, 11, 4.5], [18, -50, 14, 6.5], [-28, -62, 16, 6], [-18, -30, 9, 3]];
const duneK = (x, z) => DUNES.reduce((m, [cx, cz, r, h]) => m + h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * r * r)), 0);
const hgt = (x, z) => { const d = Math.min(Math.hypot(x - AX, z - GZ), Math.hypot(x - BX, z - GZ)); const near = (noise(x, z) * 1.2 + 1) * ss(14, 40, d) * 1.4; const base = near + ss(-22, -100, z) * 10 * (0.6 + 0.4 * Math.sin(x * 0.045)) + ss(-40, -170, z) * 16 * (0.6 + 0.5 * Math.cos(x * 0.03));
  const dn = duneK(x, z); return base * (1 - 0.9 * bandK(x, z)) - 1.8 * bedK(x, z) + dn + (dn > 0.3 ? 0.09 * Math.sin(x * 1.4 + z * 0.5) * Math.min(1, dn / 3) : 0); };
const tg = new THREE.PlaneGeometry(520, 420, 520, 420); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -60);
const pos = tg.attributes.position, cols = []; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = hgt(x, z); pos.setY(i, y); const v = (0.8 + 0.2 * noise(x * 3, z * 3)) * (0.86 + 0.14 * noise(x * 0.37 + 5, z * 0.41)) * (0.93 + 0.07 * noise(x * 0.09, z * 0.08 + 2)); let r = 0.72, g = 0.58, bl = 0.42; const bk = bedK(x, z), bn = bandK(x, z), dn = Math.min(1, duneK(x, z) / 3);
  r += (0.82 - r) * bn * 0.6; g += (0.7 - g) * bn * 0.6; bl += (0.55 - bl) * bn * 0.6;        // bờ suối nhạt hơn
  r += (0.46 - r) * bk; g += (0.39 - g) * bk; bl += (0.32 - bl) * bk;                          // đáy suối sẫm, ẩm
  r += (0.9 - r) * dn * 0.7; g += (0.76 - g) * dn * 0.7; bl += (0.48 - bl) * dn * 0.7;         // cồn cát vàng
  cols.push(r * v, g * v, bl * v); }
tg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); tg.computeVertexNormals();
// hạt cát/đất mịn: texture nhiễu dùng làm map + bumpMap, lát theo toạ độ thế giới (~3 m / ô)
const grain = cv(512, 512, (g, w, h) => { const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 150 + rnd() * 70; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(520 / 1.6, 420 / 1.6); grain.anisotropy = 8;
// gợn gió: sóng uốn theo nhiễu, hai thang tỉ lệ không chung bội để khỏi lặp
const ripple = (sc) => { const t = cv(1024, 1024, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w * Math.PI * 2, v = y / h * Math.PI * 2, wv = Math.sin(u * 3 + 1.8 * Math.sin(v * 2 + Math.sin(u * 2)) + 0.9 * Math.sin(v * 5 + u)) * 0.5 + 0.5, n = 0.55 * wv + 0.25 * (Math.sin(u * 7 + v * 3) * 0.5 + 0.5) + 0.2 * rnd(), c = 90 + n * 150; const i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = c; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(520 / sc, 420 / sc); t.anisotropy = 8; return t; };
const rippleA = ripple(9);
const groundM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: grain, bumpMap: rippleA, bumpScale: 4 });
const ground = new THREE.Mesh(tg, groundM); ground.receiveShadow = true; scene.add(ground);

// ----- ánh sáng -----
const hemi = new THREE.HemisphereLight(0x4a62a8, 0x241f2c, 0.5); scene.add(hemi);
const dir = new THREE.DirectionalLight(0xa9c2ff, 1.5); dir.castShadow = true; dir.shadow.mapSize.set(2048, 2048); Object.assign(dir.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 220 }); scene.add(dir); scene.add(dir.target);

// ----- đạo cụ -----
const mat = (c, r = 0.9, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const sh = (o) => o.traverse((q) => (q.castShadow = q.receiveShadow = true));
const barrel = (x, z, s = 1, c = 0xb07a3a) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * s, 0.55 * s, 1.5 * s, 20), mat(c, 0.8)); b.position.y = 0.75 * s; g.add(b); for (const y of [0.25, 0.75, 1.25]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.6 * s, 0.04 * s, 8, 24), mat(0x2a2420, 0.5, 0.6)); r.rotation.x = Math.PI / 2; r.position.y = y * s; g.add(r); } sh(g); g.position.set(x, hgt(x, z), z); scene.add(g); return g; };
const crate = (x, z, s = 1, ry = 0, y = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2 * s, 1 * s, 1.2 * s), mat(0x7a5530, 0.85)); m.position.set(x, hgt(x, z) + 0.5 * s + y, z); m.rotation.y = ry; sh(m); scene.add(m); };
const tent = (x, z, s, ry, c = 0xc8b48a) => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.ConeGeometry(3 * s, 3.2 * s, 4), mat(c, 1)); t.position.y = 1.6 * s; t.rotation.y = Math.PI / 4; g.add(t); sh(g); g.position.set(x, hgt(x, z), z); g.rotation.y = ry; scene.add(g); return g; };
const pole = (x, z, h = 7, flag = null) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 8), mat(0x3a2e22)); m.position.set(x, hgt(x, z) + h / 2, z); m.castShadow = true; scene.add(m); if (flag) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1), new THREE.MeshStandardMaterial({ color: flag, side: THREE.DoubleSide, roughness: 1 })); f.position.set(x + 0.8, hgt(x, z) + h - 0.6, z); f.castShadow = true; scene.add(f); return f; } };
const bench = (x, z) => { const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 0.9), mat(0x8a5a30)); top.position.y = 1.0; g.add(top); for (const lx of [-2.3, 2.3]) for (const lz of [-0.3, 0.3]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), mat(0x6a4524)); l.position.set(lx, 0.5, lz); g.add(l); } sh(g); g.position.set(x, hgt(x, z), z); scene.add(g); };
const rockGeo = (r, seg = 2) => { const g = new THREE.IcosahedronGeometry(r, seg), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.28 * Math.sin(x * 2.1 + z * 1.7) * Math.cos(y * 2.3 + x) + 0.1 * Math.sin(x * 6 + y * 5 + z * 4); p.setXYZ(i, x * k, y * k * 0.9, z * k); } g.computeVertexNormals(); return g; };
const rocks = (cx, cz, n, spread, big) => { for (let i = 0; i < n; i++) { const r = (big ? 0.8 : 0.3) + rnd() * (big ? 2.2 : 1.2), m = new THREE.Mesh(rockGeo(r), mat([0x6a5e56, 0x7a6c60, 0x5c524c][i % 3], 1)); const x = cx + (rnd() - 0.5) * spread; let z = cz + (rnd() - 0.5) * spread * 0.6; if (z > GZ - 2) z = GZ - 2 - (z - (GZ - 2)) * 0.35; /* giữ dải sân khấu z>GZ-2 trống: SVG nhân vật luôn nằm trên 3D */ m.scale.y = big ? 1.2 : 0.6; m.position.set(x, hgt(x, z) + r * 0.4, z); m.rotation.set(rnd() * 3, rnd() * 3, 0); sh(m); scene.add(m); } };

// Trại A (Cát Vàng): lều, cờ, thùng, ghế dài, đống lửa lớn
const TCOL = [0xd9622a, 0x2d6fb0, 0xc23a3a, 0xe0b030, 0x3a9a5a, 0xa8509a];
const tentsA = []; for (let i = 0; i < 24; i++) { const row = Math.floor(i / 8), col = i % 8; const x = AX - 22 + col * 6.3 + (row % 2) * 2.2 + (rnd() - 0.5) * 1.5, z = GZ - 6 - row * 7 + (rnd() - 0.5) * 2; tentsA.push(tent(x, z, 0.9 + rnd() * 0.4, rnd() * 3, TCOL[i % 6])); }
const flags = []; [[-28, -4, 8, 0xd9622a], [-16, -6, 9, 0x2d6fb0], [-52, -5, 8, 0xc23a3a], [-34, -14, 9, 0xe0b030]].forEach(([x, z, h, c]) => { const f = pole(x, z, h, c); if (f) flags.push(f); });
barrel(AX + 7.2, GZ - 2.4, 1.1); barrel(AX + 8.4, GZ - 1.6, 1.0, 0x9a6a30); barrel(AX + 7.6, GZ - 0.6, 0.9); barrel(AX - 9, GZ - 3, 1.1, 0xa87030); crate(AX + 9.2, GZ - 3.4, 1.1, 0.4); crate(AX + 9.4, GZ - 3.4, 0.9, 0.2, 1.05); bench(AX - 2.2, GZ + 3.6);
// Trại B (Trại Đá): vách đá, bạt trắng căng cao, hầm (hiện theo lịch), thùng gọn gàng, lửa nhỏ
rocks(BX + 2, GZ - 10, 14, 20, true); rocks(BX, GZ + 2, 30, 50, false);
const tarps = [], pits = new THREE.Group(); pits.visible = false; scene.add(pits);
for (let i = 0; i < 5; i++) { const x = BX - 10 + i * 5.2, z = GZ + 1.5 + ((i % 2) ? 1.2 : 0);
  const tp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 3.0), new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 1, side: THREE.DoubleSide })); tp.position.set(x, hgt(x, z) + 2.4, z); tp.rotation.set(0.12, (i - 2) * 0.1, 0.05); sh(tp); scene.add(tp); tarps.push(tp);
  for (const [dx, dz] of [[-2, -1.4], [2, -1.4], [-2, 1.4], [2, 1.4]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 6), mat(0x4a3a2a)); p.position.set(x + dx, hgt(x + dx, z + dz) + 1.2, z + dz); p.castShadow = true; scene.add(p); }
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshStandardMaterial({ color: 0x2a1f16, roughness: 1 })); hole.rotation.x = -Math.PI / 2; hole.scale.set(1.2, 0.8, 1); hole.position.set(x, hgt(x, z) + 0.05, z); pits.add(hole);
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 8, 0, 6.283, 0, 1.2), mat(0xb89460, 1)); mound.scale.set(1.5, 0.55, 0.6); mound.position.set(x, hgt(x, z - 1.4) + 0.05, z - 1.5); sh(mound); pits.add(mound); }
barrel(BX + 12, GZ - 1.5, 1.0, 0x8a8f95); barrel(BX + 13.4, GZ - 0.6, 0.9, 0x8a8f95); crate(BX + 12.6, GZ - 2.6, 1.0, 0.3);
// giếng xa + vòng đá + cột mốc
const WELL = new THREE.Vector3(AX + 8, 0, -78); const wg = new THREE.Group(); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, s = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 0), mat(0x8a8078, 1)); s.position.set(Math.cos(a) * 3.4, 0.7, Math.sin(a) * 3.4); wg.add(s); } const wp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 9, 8), mat(0x3a2e22)); wp.position.y = 4.5; wg.add(wp); const wd = new THREE.Mesh(new THREE.CircleGeometry(2.8, 20), mat(0x15233a, 0.2)); wd.rotation.x = -Math.PI / 2; wd.position.y = 0.2; wg.add(wd); sh(wg); wg.position.set(WELL.x, hgt(WELL.x, WELL.z), WELL.z); scene.add(wg);
const mirage = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,255,240,.55)", "rgba(255,245,210,.2)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); mirage.scale.set(80, 6, 1); mirage.position.set(WELL.x, hgt(WELL.x, WELL.z) + 2.2, WELL.z + 4); scene.add(mirage);
// cỏ khô quanh hai trại
// cỏ khô: bụi lá cong vẽ bằng canvas (2 mặt phẳng chéo, alphaTest) — thay cho gai nón
const tuftTex = cv(256, 256, (g, w, h) => { const cols = ["#9c8a52", "#b09a5c", "#7e6e3e", "#c2ad70", "#8a7a48"]; for (let i = 0; i < 26; i++) { const x0 = w / 2 + (rnd() - 0.5) * 70, lean = (rnd() - 0.5) * 130, top = 30 + rnd() * 120; g.strokeStyle = cols[i % 5]; g.lineWidth = 3 + rnd() * 3; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, h - 4); g.quadraticCurveTo(x0 + lean * 0.2, h - top * 0.6, x0 + lean, h - top - 20); g.stroke(); } });
const tuftGeo = (() => { const a = new THREE.PlaneGeometry(1, 1); a.translate(0, 0.5, 0); const b = a.clone(); b.rotateY(Math.PI / 2); const m = new THREE.BufferGeometry(); const merge = (g1, g2) => { const pos = new Float32Array([...g1.attributes.position.array, ...g2.attributes.position.array]), uv = new Float32Array([...g1.attributes.uv.array, ...g2.attributes.uv.array]), nor = new Float32Array([...g1.attributes.normal.array, ...g2.attributes.normal.array]), idx = [...g1.index.array, ...Array.from(g2.index.array, (v) => v + g1.attributes.position.count)]; m.setAttribute("position", new THREE.BufferAttribute(pos, 3)); m.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); m.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); m.setIndex(idx); }; merge(a, b); return m; })();
const tuftM = new THREE.MeshStandardMaterial({ map: tuftTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 });
const tufts = (n, pick) => { const m = new THREE.InstancedMesh(tuftGeo, tuftM, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const [x, z] = pick(i), sc = 0.4 + rnd() * 0.65; o.position.set(x, hgt(x, z) - 0.02, z); o.scale.set(sc * 1.1, sc * (0.7 + rnd() * 0.5), sc * 1.1); o.rotation.set(0, rnd() * 6, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.frustumCulled = false; scene.add(m); return m; };
tufts(2200, (i) => [(i % 2 ? AX : BX) + (rnd() - 0.5) * 80, -18 + rnd() * 46]);


// ----- trang trí từng địa điểm: lòng suối nứt nẻ + cuội + cây khô; hẻm đá đỏ; (cồn cát là địa hình) -----
{ const crack = cv(512, 512, (g, w, h) => { g.fillStyle = "#8d7659"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${90 + rnd() * 40},${72 + rnd() * 30},${52 + rnd() * 20},.35)`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 20 + rnd() * 50, 0, 7); g.fill(); }
    const N = 11, P = []; for (let j = 0; j <= N; j++) { P.push([]); for (let i = 0; i <= N; i++) P[j].push([((i + (rnd() - 0.5) * 0.7) / N) * w, ((j + (rnd() - 0.5) * 0.7) / N) * h]); }
    g.strokeStyle = "#3c2f22"; g.lineWidth = 4; g.lineCap = "round"; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { g.beginPath(); g.moveTo(...P[j][i]); g.lineTo(...P[j][i + 1]); g.moveTo(...P[j][i]); g.lineTo(...P[j + 1][i]); g.stroke(); } });
  crack.wrapS = crack.wrapT = THREE.RepeatWrapping;
  const NX = 90, NZ = 8, rp = [], ruv = [], ri = []; for (let a = 0; a <= NX; a++) for (let b = 0; b <= NZ; b++) { const x = -22 + (a / NX) * 44, dz = -3.6 + (b / NZ) * 7.2, z = WD.streamZ(x) + dz; rp.push(x, hgt(x, z) + 0.05, z); ruv.push(x / 5, dz / 5); }
  for (let a = 0; a < NX; a++) for (let b = 0; b < NZ; b++) { const i = a * (NZ + 1) + b; ri.push(i, i + 1, i + NZ + 1, i + 1, i + NZ + 2, i + NZ + 1); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(ruv, 2)); rg.setIndex(ri); rg.computeVertexNormals();
  const bedM = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: crack, roughness: 1, transparent: true, opacity: 0.9 })); bedM.receiveShadow = true; scene.add(bedM);
  const peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ roughness: 1 }), 320), dm = new THREE.Object3D(), pc = new THREE.Color();
  for (let i = 0; i < 320; i++) { const x = -24 + rnd() * 48, z = WD.streamZ(x) + (rnd() - 0.5) * 11; dm.position.set(x, hgt(x, z) + 0.06, z); dm.scale.set(0.6 + rnd() * 1.2, 0.5 + rnd() * 0.6, 0.6 + rnd() * 1.2); dm.rotation.set(rnd() * 3, rnd() * 3, 0); dm.updateMatrix(); peb.setMatrixAt(i, dm.matrix); const t = 0.4 + rnd() * 0.35; peb.setColorAt(i, pc.setRGB(t, t * 0.93, t * 0.82)); } peb.castShadow = peb.receiveShadow = true; scene.add(peb);
  const wood = mat(0x4a3a2c, 1), deadTree = (x, z, s) => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.22 * s, 3.4 * s, 7), wood); tr.position.y = 1.7 * s; g.add(tr);
    [[0.7, 0.5, 2.4], [-0.6, -0.4, 2.8], [0.2, 1.2, 3.0], [-0.3, 2.2, 2.0]].forEach(([tx, ry, y]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.09 * s, 1.7 * s, 5), wood); b.position.set(tx * 0.5 * s, y * s, 0); b.rotation.set(0, ry, tx); g.add(b); }); sh(g); g.position.set(x, hgt(x, z), z); scene.add(g); };
  [[-19, 8.2, 1], [-12, -8.5, 1.15], [-3, 14.5, 0.9], [8, -6.6, 1.1], [15, 15, 1.2], [21, 4, 0.95]].forEach(([x, dz, s]) => deadTree(x, WD.streamZ(x) + dz, s));
  tufts(520, () => { const x = -28 + rnd() * 56, side = rnd() < 0.5 ? -1 : 1; return [x, WD.streamZ(x) + side * (5 + rnd() * 9)]; }); tufts(500, () => { const x = -30 + rnd() * 60, z = -20 - rnd() * 40; return [x, z]; });
  // hẻm đá đỏ (hai dãy vách quanh x=27, z -20..-50)
  const redRock = [0x8a5a44, 0x9a6648, 0x7a4c3a]; for (let i = 0; i < 24; i++) { const side = i % 2 ? 1 : -1, z = -20 - (i >> 1) * 2.6, x = 27 + side * (6.2 + rnd() * 1.2), h = 6 + rnd() * 8; const m = new THREE.Mesh((() => { const g = new THREE.BoxGeometry(2.6 + rnd() * 2, h, 3 + rnd() * 2, 5, 12, 5), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), k = 0.3 * Math.sin(y * 1.3 + x) + 0.18 * Math.sin(y * 4.1 + z * 2) + 0.12 * Math.sin(x * 3 + z * 3); p.setXYZ(j, x + k * Math.sign(x) * 0.8, y, z + k * Math.sign(z) * 0.8); } g.computeVertexNormals(); return g; })(), mat(redRock[i % 3], 1)); m.position.set(x, hgt(x, z) + h / 2 - 0.3, z); m.rotation.y = (rnd() - 0.5) * 0.4; sh(m); scene.add(m); }
}

// ----- lửa trại (hai đống) -----
const fires = [];
const makeFire = (fx, fz, k, shadow) => { const g = { x: fx, z: fz, k, sp: [], flames: [], smoke: [] };
  const logM = mat(0x3a2414, 1); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * k, 0.12 * k, 1.5 * k, 8), logM); l.position.set(fx, 0.14, fz); l.rotation.set(Math.PI / 2 - 0.25, (i / 5) * 3.14, 0); l.castShadow = true; scene.add(l); }
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, s = new THREE.Mesh(new THREE.SphereGeometry(0.22 * k, 8, 6), mat(0x5a5a64, 1)); s.scale.y = 0.7; s.position.set(fx + Math.cos(a) * 1.0 * k, 0.1, fz + Math.sin(a) * 1.0 * k); s.castShadow = true; scene.add(s); }
  const flameTexture = cv(128, 256, (gg, w, h) => { const r = gg.createRadialGradient(w / 2, h * 0.7, 4, w / 2, h * 0.6, h * 0.5); r.addColorStop(0, "rgba(255,250,200,1)"); r.addColorStop(0.35, "rgba(255,170,50,.9)"); r.addColorStop(0.75, "rgba(255,80,10,.4)"); r.addColorStop(1, "rgba(255,60,0,0)"); gg.fillStyle = r; gg.beginPath(); gg.moveTo(w / 2, 6); gg.bezierCurveTo(w * 0.95, h * 0.45, w * 0.85, h * 0.95, w / 2, h * 0.98); gg.bezierCurveTo(w * 0.15, h * 0.95, w * 0.05, h * 0.45, w / 2, 6); gg.fill(); });
  for (const [sx, sy, o] of [[1.2, 2.0, 1], [0.8, 1.5, 0.9], [0.5, 1.1, 1]]) { const m = new THREE.SpriteMaterial({ map: flameTexture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o }); const f = new THREE.Sprite(m); f.scale.set(sx * k, sy * k, 1); f.position.set(fx, 0.2 + sy * k * 0.5, fz + 0.05); scene.add(f); g.flames.push([f, sx * k, sy * k, m, o]); }
  const spp = []; for (let i = 0; i < 60; i++) spp.push(fx + (rnd() - 0.5) * 1.4 * k, 1 + rnd() * 3.5 * k, fz + (rnd() - 0.5) * 1.4 * k);
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(spp, 3)); const sm = new THREE.PointsMaterial({ color: 0xffb040, size: 0.07, blending: THREE.AdditiveBlending, transparent: true }); g.sparks = new THREE.Points(sg, sm); g.sm = sm; g.spBase = Float32Array.from(spp); scene.add(g.sparks);
  g.gm = new THREE.SpriteMaterial({ map: glowTex("rgba(255,170,70,.55)", "rgba(255,110,20,.18)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); g.glow = new THREE.Sprite(g.gm); g.glow.scale.set(7 * k, 5 * k, 1); g.glow.position.set(fx, 1.4 * k, fz); scene.add(g.glow);
  g.light = new THREE.PointLight(0xff8a30, 55 * k, 30, 1.7); g.light.position.set(fx, 1.1, fz); if (shadow) { g.light.castShadow = true; g.light.shadow.mapSize.set(1024, 1024); } scene.add(g.light);
  for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(150,160,190,.25)", "rgba(110,120,160,.1)"), transparent: true, depthWrite: false })); s.scale.set((2 + i * 0.5) * k, (2 + i * 0.5) * k, 1); s.position.set(fx + i * 0.15, 3 + i * 1.3 * k, fz - 0.3); scene.add(s); g.smoke.push(s); }
  fires.push(g); return g; };
makeFire(AX + 1.6, GZ + 4.2, 1.15, true); makeFire(BX + 1.6, GZ + 4.0, 0.7, false);

// ----- NPC đám đông: vài mẫu vẽ nguệch (giống nhân vật chính) nhân bản ra nhiều; đứng thở nhẹ hoặc đi bộ qua lại, KHÔNG nhún nhảy -----
// Mỗi mẫu có khung đứng + 4 khung bước, vẽ cho hai hướng. Dùng Sprite luôn quay về máy quay.
const INK = "#161210";
const NPC_A = [{ shirt: "#d9622a", hair: "cap", cloth: "#2d4f7c" }, { shirt: "#e8e4d8", hair: "bun", cloth: "#161210" }, { shirt: "#4c9a5a", hair: "tuft", cloth: "#c23a3a" }];
const NPC_B = [{ shirt: "#6a7a90", hair: "cap", cloth: "#e8c020" }, { shirt: "#3a6a4a", hair: "bun", cloth: "#161210" }, { shirt: "#cbb78c", hair: "wrap", cloth: "#2c8f8a" }];
const drawNPC = (v, walk, ph, dir) => cv(128, 256, (g, w) => {
  g.translate(w / 2, 0); if (dir < 0) g.scale(-1, 1); g.lineWidth = 6; g.lineCap = g.lineJoin = "round"; g.strokeStyle = INK;
  const s = walk ? Math.sin(ph) : 0, c = walk ? Math.cos(ph) : 0, hip = 152, sh = 108, lx = walk ? 3 : 12, ax = walk ? 0 : 26;
  const line = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const leg = (x0, a, k) => { const kx = x0 + Math.sin(a) * 42, ky = hip + Math.cos(a) * 42, ex = kx + Math.sin(a - k) * 42, ey = ky + Math.cos(a - k) * 42; line([[x0, hip], [kx, ky], [ex, ey], [ex + 16, ey + 3]]); };
  const arm = (x0, a, k) => { const ex = x0 + Math.sin(a) * 34, ey = sh + Math.cos(a) * 34, hx = ex + Math.sin(a + k) * 32, hy = ey + Math.cos(a + k) * 32; line([[x0, sh], [ex, ey], [hx, hy]]); g.fillStyle = "#f7f3ea"; g.beginPath(); g.arc(hx, hy, 6, 0, 7); g.fill(); g.stroke(); };
  const A = 0.5, K = 0.55;
  leg(-lx, walk ? -A * s : 0.04, walk ? K * Math.max(0, -c) : 0); arm(-ax, walk ? 0.45 * s : 0.08, 0.25);
  g.fillStyle = v.shirt; g.beginPath(); g.roundRect(walk ? -22 : -28, 100, walk ? 44 : 56, 54, 8); g.fill(); g.stroke();
  leg(lx, walk ? A * s : -0.04, walk ? K * Math.max(0, c) : 0);
  const hx = walk ? 8 : 0, hy = 60; g.fillStyle = "#f7f3ea"; g.beginPath(); g.arc(hx, hy, 38, 0, 7); g.fill(); g.stroke();
  g.fillStyle = v.hair === "tuft" || v.hair === "bun" ? INK : v.cloth;
  if (v.hair === "cap") { g.beginPath(); g.moveTo(hx - 38, hy - 8); g.quadraticCurveTo(hx - 34, hy - 46, hx, hy - 46); g.quadraticCurveTo(hx + 34, hy - 46, hx + 38, hy - 8); g.fill(); if (walk) { g.beginPath(); g.moveTo(hx + 8, hy - 12); g.lineTo(hx + 52, hy - 8); g.lineTo(hx + 46, hy + 2); g.lineTo(hx + 8, hy - 4); g.fill(); } }
  else if (v.hair === "bun") { g.beginPath(); g.arc(hx, hy - 46, 13, 0, 7); g.fill(); g.beginPath(); g.moveTo(hx - 36, hy - 10); g.quadraticCurveTo(hx, hy - 52, hx + 36, hy - 10); g.quadraticCurveTo(hx, hy - 28, hx - 36, hy - 10); g.fill(); }
  else if (v.hair === "wrap") { g.beginPath(); g.moveTo(hx - 40, hy + 4); g.quadraticCurveTo(hx - 42, hy - 48, hx, hy - 48); g.quadraticCurveTo(hx + 42, hy - 48, hx + 40, hy + 4); g.lineTo(hx + 28, hy - 12); g.quadraticCurveTo(hx, hy - 26, hx - 28, hy - 12); g.fill(); }
  else { g.beginPath(); g.moveTo(hx - 34, hy - 16); g.quadraticCurveTo(hx - 20, hy - 46, hx + 4, hy - 44); g.quadraticCurveTo(hx + 30, hy - 40, hx + 36, hy - 16); g.quadraticCurveTo(hx + 14, hy - 30, hx - 34, hy - 16); g.fill(); }
  g.fillStyle = "#fff"; g.lineWidth = 4; const ex = walk ? [hx + 8, hx + 26] : [hx - 14, hx + 14];
  ex.forEach((x) => { g.beginPath(); g.arc(x, hy + 2, 8, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + (walk ? 3 : 0), hy + 3, 3, 0, 7); g.fill(); g.fillStyle = "#fff"; });
  g.lineWidth = 4; g.beginPath(); g.moveTo(hx + (walk ? 12 : -10), hy + 24); g.quadraticCurveTo(hx + (walk ? 20 : 0), hy + 30, hx + (walk ? 30 : 10), hy + 24); g.stroke();
  arm(ax, walk ? -0.45 * s : -0.08, 0.25);
});
const npcTex = (set) => set.map((v) => ({ idle: [drawNPC(v, false, 0, 1), drawNPC(v, false, 0, -1)], walk: [1, -1].map((d) => [0, 1, 2, 3].map((i) => drawNPC(v, true, (i / 4) * 6.283, d))) }));
const mkCrowd = (n, set, cx, zr, walkFrac, H0) => { const tex = npcTex(set), P = [], mats = [];
  const sh = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 14), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }), n); sh.frustumCulled = false; scene.add(sh);
  for (let i = 0; i < n; i++) { const m = new THREE.SpriteMaterial({ map: tex[0].idle[0], fog: true }), sp = new THREE.Sprite(m); sp.center.set(0.5, 0); scene.add(sp); mats.push(m);
    P.push({ x: cx + (rnd() - 0.5) * zr[0], z: zr[1] + rnd() * zr[2], v: i % set.length, face: rnd() < 0.5 ? 1 : -1, walker: rnd() < walkFrac, span: 3 + rnd() * 5, sp: 0.7 + rnd() * 0.5, off: rnd() * 20, ph: rnd() * 6.28, h: H0 * (0.92 + rnd() * 0.16), sprite: sp }); }
  return { P, tex, sh, n }; };
const dummy = new THREE.Object3D();
const stepAt = (arr, t) => { let v = arr[0][1]; for (const [a, b] of arr) if (t >= a) v = b; return v; };
const npcCol = new THREE.Color();
const updCrowd = (c, amp, t, tint) => { for (let i = 0; i < c.n; i++) { const p = c.P[i], T = c.tex[p.v]; let x = p.x, dir = p.face, tx = T.idle[dir > 0 ? 0 : 1], bob = 1 + 0.012 * Math.sin(t * 1.6 + p.ph);
    if (p.walker && amp > 0.05) { const L = p.span, d = (t * p.sp + p.off) % (2 * L), fwd = d < L; x = p.x - L / 2 + (fwd ? d : 2 * L - d); dir = fwd ? 1 : -1; const f = Math.floor((((t * p.sp + p.off) / 1.7) % 1) * 4) % 4; tx = T.walk[dir > 0 ? 0 : 1][f]; bob = 1; }
    const off = amp < 0.01; p.sprite.visible = !off; /* amp=0: nơi xa trại, không có đám đông */ const y = hgt(x, p.z); p.sprite.position.set(x, y, p.z); p.sprite.scale.set(p.h * 0.5, p.h * bob, 1); p.sprite.material.map = tx; p.sprite.material.color.copy(tint);
    dummy.position.set(x, y + 0.03, p.z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(off ? 0 : p.h * 0.34, off ? 0 : p.h * 0.2, 1); dummy.updateMatrix(); c.sh.setMatrixAt(i, dummy.matrix); } c.sh.instanceMatrix.needsUpdate = true; };
const crowdA = mkCrowd(100, NPC_A, AX, [64, -13, 10], 0.18, 2.2), crowdB = mkCrowd(20, NPC_B, BX, [34, -9, 6], 0.25, 2.2); // dải z<GZ+1: sau sân khấu

// ----- đạo cụ động: lều được dựng, hố được đào, thùng được nhấc/đặt (do hành động nhân vật quyết định) -----
const clamp01 = (v) => Math.min(1, Math.max(0, v)), BUILD_SECS = 7, DIG_SECS = 12;
const worked = (list, site, t) => list.reduce((n, w) => (w.site === site ? n + Math.min(Math.max(t - w.t0, 0), w.t1 - w.t0) : n), 0);
const backOut = (u) => { const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const sites = {};
(WD.tentSites || []).forEach((ts) => { const [x, z] = WD.marks[ts.name]; const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3 * ts.s, 3.4 * ts.s, 4), mat(ts.color, 1)); cone.position.y = 1.7 * ts.s; cone.rotation.y = Math.PI / 4; g.add(cone);
  const flap = new THREE.Mesh(new THREE.PlaneGeometry(1.3 * ts.s, 1.9 * ts.s), new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1, side: THREE.DoubleSide })); flap.position.set(0, 0.95 * ts.s, 2.07 * ts.s); flap.rotation.x = -0.1; g.add(flap);
  sh(g); const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.4 * ts.s, 6.4 * ts.s), new THREE.MeshStandardMaterial({ color: 0x7a6a50, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.04; floor.receiveShadow = true;
  const pegs = []; for (const [dx, dz] of [[-3.1, -3.1], [3.1, -3.1], [-3.1, 3.1], [3.1, 3.1]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.5, 6), mat(0x4a3a2a)); p.position.set(dx * ts.s, 0.2, dz * ts.s); p.castShadow = true; pegs.push(p); }
  const root = new THREE.Group(); root.add(g, floor, ...pegs); root.position.set(x, hgt(x, z), z); root.visible = false; scene.add(root); sites[ts.name] = { root, g, floor, pegs, s: ts.s }; });
const digs = {};
(WD.digSites || []).forEach((name) => { const [x, z] = WD.marks[name]; const y = hgt(x, z);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28), new THREE.MeshStandardMaterial({ color: 0x1d140d, roughness: 1 })); hole.rotation.x = -Math.PI / 2; hole.position.set(x + 1.3, y + 0.06, z);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.12, 8, 28), mat(0x9a7a4a, 1)); rim.rotation.x = Math.PI / 2; rim.position.set(x + 1.3, y + 0.08, z);
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1.4, 18, 10, 0, 6.283, 0, 1.45), mat(0xb89460, 1)); mound.position.set(x - 0.9, y, z - 1.2); mound.castShadow = mound.receiveShadow = true;
  const sheet = new THREE.Mesh(new THREE.CircleGeometry(1.75, 28), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, roughness: 0.15, transparent: true, opacity: 0.5, side: THREE.DoubleSide })); sheet.rotation.x = -Math.PI / 2; sheet.position.set(x + 1.3, y + 0.3, z); sheet.visible = false; // tấm nhựa phủ miệng hố (lịch covers)
  const drops = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)), new THREE.PointsMaterial({ color: 0xbfe6ff, size: 0.12, transparent: true, opacity: 0.9 })); drops.visible = false; // giọt nước đọng chảy xuống
  hole.visible = rim.visible = mound.visible = false; scene.add(hole, rim, mound, sheet, drops); digs[name] = { hole, rim, mound, sheet, drops, x: x + 1.3, y, z }; });
const itemMeshes = [], ITEM_MAKE = {
  crate: () => new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.62), mat(0xa8743a, 0.85)),
  jug: () => new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.8, 0.4), mat(0x3a7bd5, 0.6)),
  bundle: () => new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.1, 12), mat(0xd8cdb0, 1)),
};
const ITEM_H = { crate: 0.275, jug: 0.4, bundle: 0.22 };
const addItem = (it) => { const m = (ITEM_MAKE[it.type] || ITEM_MAKE.crate)(); m.castShadow = m.receiveShadow = true; if (it.type === "bundle") m.rotation.z = Math.PI / 2; m.position.set(it.x, hgt(it.x, it.z) + (ITEM_H[it.type] || 0.35) + (it.y || 0), it.z); m.rotation.y += it.ry || 0; m.visible = false; scene.add(m); itemMeshes.push([m, it]); };
(WD.stock || []).forEach(addItem); SCHED.items.forEach(addItem);
const updDynamic = (t) => {
  for (const name in sites) { const o = sites[name], w = worked(SCHED.builds, name, t), p = clamp01(w / BUILD_SECS), q = p <= 0 ? 0 : Math.max(0.02, backOut(p));
    o.root.visible = p > 0; o.g.scale.set(0.55 + 0.45 * Math.min(q, 1.1), Math.max(0.02, q), 0.55 + 0.45 * Math.min(q, 1.1)); o.g.visible = p > 0.12; o.floor.scale.setScalar(Math.min(1, 0.3 + p * 1.4)); }
  for (const name in digs) { const o = digs[name], p = clamp01(worked(SCHED.digs, name, t) / DIG_SECS), on = p > 0.001;
    const cv0 = SCHED.covers.find((c) => c.site === name), cu = cv0 ? clamp01((t - cv0.t) / 0.6) : 0; o.sheet.visible = cu > 0; if (cu > 0) { o.sheet.scale.setScalar(0.4 + 0.6 * cu); o.sheet.position.y = o.y + 0.3 - 0.12 * cu; }
    o.drops.visible = cu >= 1; if (cu >= 1) { const a = o.drops.geometry.attributes.position; for (let i = 0; i < 3; i++) { const u = ((t - cv0.t) * 0.35 + i / 3) % 1; a.setXYZ(i, o.x + (i - 1) * 0.35, o.y + 0.25 - 0.1 - u * 0.2, o.z + (i - 1) * 0.1); } a.needsUpdate = true; }
    o.hole.visible = o.rim.visible = o.mound.visible = on; if (on) { const r = 0.3 + 0.85 * p; o.hole.scale.set(r / 1.5, r / 1.5 * 0.8, 1); o.rim.scale.set(r / 1.5, r / 1.5 * 0.8, 1); o.mound.scale.set(0.18 + 0.5 * p, 0.12 + 0.34 * p, 0.18 + 0.5 * p); } }
  itemMeshes.forEach(([m, it]) => { m.visible = t >= it.tShow && t < it.tHide; });
};

// ----- hậu kỳ -----
const comp = new EffectComposer(renderer); comp.setSize(W, H); comp.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.7, 0.6, 0.8); comp.addPass(bloom); comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: "uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.299,0.587,0.114)); c.rgb = mix(c.rgb, c.rgb * vec3(0.93,0.97,1.08), smoothstep(0.5,0.0,l)); c.rgb = mix(c.rgb, c.rgb * vec3(1.07,1.0,0.9), smoothstep(0.35,0.9,l)); c.rgb = mix(vec3(l), c.rgb, 1.12); float d = distance(vUv, vec2(0.5)); c.rgb *= 1.0 - 0.5 * smoothstep(0.35, 0.85, d); gl_FragColor = c; }" })); // grading chia tông + vignette
comp.addPass(new OutputPass());

// ----- looks -----
const L = (o) => o;
const LOOKS = {
  night: L({ top: 0x081029, mid: 0x1a2e61, hor: 0x334780, fog: 0x16254a, fogD: 0.012, hemiS: 0x4a62a8, hemiG: 0x241f2c, hemiI: 0.5, dirC: 0xa9c2ff, dirI: 1.5, off: [-22, 40, -30], star: 0.8, moon: 1, sun: 0, expo: 0.95, fire: 1, bloom: 0.7, gnd: 0x6b7392, cloud: 0.7, tint: 0x8d9bd0 }),
  day: L({ top: 0x3c82d0, mid: 0x8fc0ee, hor: 0xf1e2c0, fog: 0xe8d6b0, fogD: 0.0055, hemiS: 0xbfd8ff, hemiG: 0xb08a5a, hemiI: 0.95, dirC: 0xfff1d0, dirI: 2.7, off: [-35, 55, 30], star: 0, moon: 0, sun: 1, expo: 1.0, fire: 0, bloom: 0.25, gnd: 0xffffff, cloud: 0.5, tint: 0xffffff }),
  dusk: L({ top: 0x2b3a7a, mid: 0xc0664a, hor: 0xffb060, fog: 0xc08a60, fogD: 0.009, hemiS: 0xffc090, hemiG: 0x60402c, hemiI: 0.7, dirC: 0xffa860, dirI: 2.2, off: [-50, 16, 8], star: 0.15, moon: 0, sun: 0.8, expo: 0.98, fire: 0.75, bloom: 0.5, gnd: 0xe8b08e, cloud: 0.6, tint: 0xf0b898 }),
  haze: L({ top: 0x6a5a40, mid: 0xc8a060, hor: 0xe8c070, fog: 0xcfa860, fogD: 0.013, hemiS: 0xd8b078, hemiG: 0x705030, hemiI: 0.8, dirC: 0xffd890, dirI: 1.5, off: [-30, 30, 20], star: 0, moon: 0, sun: 0.35, expo: 0.95, fire: 0.35, bloom: 0.3, gnd: 0xdcb880, cloud: 0.3, tint: 0xe8d0a8 }),
};
const CAMS = { wide: [[0, 16, 78], [0, 3, -6]], A: [[AX + 0.2, 2.6, 17.5], [AX, 3, 0]], Aw: [[AX, 9, 30], [AX, 1.6, -5]], Afar: [[AX + 2, 2.6, 17.5], [AX + 8, 2.6, -75]], B: [[BX + 0.2, 2.6, 17.5], [BX, 3, 0]], Bhi: [[BX - 2, 6.5, 26], [BX, 1.4, -1]] };
const cl = (v) => Math.min(1, Math.max(0, v)), sm = (v) => { v = cl(v); return v * v * (3 - 2 * v); };
const cA = new THREE.Color(), cB = new THREE.Color();
const mixC = (a, b, u) => { cA.set(a); cB.set(b); return cA.lerp(cB, u); };
const seg = (arr, t) => { let i = 0; for (let k = 0; k < arr.length; k++) if (t >= arr[k][0]) i = k; return i; };
const lookAt = (t) => { const i = seg(SCHED.looks, t), cur = LOOKS[SCHED.looks[i][1]], prev = LOOKS[SCHED.looks[Math.max(0, i - 1)][1]], dur = SCHED.looks[i][2] || 0.8, u = i === 0 ? 1 : sm((t - SCHED.looks[i][0]) / dur); return [prev, cur, u]; };
const camVec = (key) => CAMS[key];
const _pj = new THREE.Vector3();
// khung máy quay tại thời điểm t: khoá chuỗi (tĩnh) hoặc bám nhân vật
const camAt = (key, t) => {
  if (typeof key === "string") { const k = camVec(key) || CAMS.wide; return { p: k[0], l: k[1] }; }
  const tr = (key.track || []).filter((n) => window.Toon && Toon.posAt(n, t)), off = key.off || [2.5, 2.3, 10];
  if (!tr.length) return { p: CAMS.wide[0], l: CAMS.wide[1] };
  let cx = 0, cz = 0, n = 0; for (let j = 0; j < 5; j++) tr.forEach((nm) => { const q = Toon.posAt(nm, Math.max(0, t - j * 0.22)) || Toon.posAt(nm, t); cx += q[0]; cz += q[1]; n++; });
  cx /= n; cz /= n; let sp = 0; tr.forEach((a) => { const qa = Toon.posAt(a, t); tr.forEach((b) => { const qb = Toon.posAt(b, t); sp = Math.max(sp, Math.hypot(qa[0] - qb[0], qa[1] - qb[1])); }); });
  const d = Math.max(off[2], sp * 1.35 + 6.5), ly = key.ly == null ? 1.5 : key.ly;
  return { p: [cx + off[0] + (key.sway ? Math.sin(t * 0.5) * key.sway : 0), Math.max(1.4, off[1] + sp * 0.08), cz + d], l: [cx + (key.lx || 0), ly, cz] };
};

window.GL = { update(t) {
  // look
  const [p, c, u] = lookAt(t), n = (k) => p[k] + (c[k] - p[k]) * u;
  skyU.cTop.value.copy(mixC(p.top, c.top, u)); skyU.cMid.value.copy(mixC(p.mid, c.mid, u)); skyU.cHor.value.copy(mixC(p.hor, c.hor, u));
  scene.fog.color.copy(mixC(p.fog, c.fog, u)); scene.fog.density = n("fogD"); scene.background.copy(skyU.cHor.value);
  hemi.color.copy(mixC(p.hemiS, c.hemiS, u)); hemi.groundColor.copy(mixC(p.hemiG, c.hemiG, u)); hemi.intensity = n("hemiI");
  dir.color.copy(mixC(p.dirC, c.dirC, u)); dir.intensity = n("dirI"); groundM.color.copy(mixC(p.gnd, c.gnd, u));
  starM.opacity = 0.8 * n("star") / 0.8; moonM.opacity = n("moon"); haloM.opacity = n("moon") * 0.55; moon.visible = halo.visible = n("moon") > 0.01; sunM.opacity = n("sun"); sun.visible = n("sun") > 0.01;
  clouds.forEach((m) => (m.material.opacity = n("cloud"))); renderer.toneMappingExposure = n("expo"); bloom.strength = n("bloom");
  mirage.material.opacity = Math.max(0, n("sun") - 0.3) * 0.6 * (0.8 + 0.2 * Math.sin(t * 1.7));
  // camera
  const ci = seg(SCHED.cams, t), kc = camAt(SCHED.cams[ci][1], t), kp = camAt(SCHED.cams[Math.max(0, ci - 1)][1], t), cu = ci === 0 ? 1 : sm((t - SCHED.cams[ci][0]) / (SCHED.cams[ci][2] || 0.9));
  const cp = [0, 1, 2].map((a) => kp.p[a] + (kc.p[a] - kp.p[a]) * cu), lp = [0, 1, 2].map((a) => kp.l[a] + (kc.l[a] - kp.l[a]) * cu);
  camera.position.set(cp[0], cp[1], cp[2]); camera.lookAt(lp[0], lp[1], lp[2]); camera.updateMatrixWorld(true);
  const off = [0, 1, 2].map((a) => p.off[a] + (c.off[a] - p.off[a]) * u); dir.position.set(lp[0] + off[0], off[1], lp[2] + off[2]); dir.target.position.set(lp[0], 0, lp[2]);
  // lửa
  const fireK = n("fire");
  fires.forEach((f, fi) => { f.flames.forEach(([fl, sx, sy, m, o], i) => { const k = 1 + 0.09 * Math.sin(t * (17 + i * 5) + i * 2 + fi) + 0.05 * Math.sin(t * 41 + i); fl.scale.set(sx * (1 + 0.06 * Math.sin(t * 23 + i)), sy * k, 1); fl.position.y = 0.2 + sy * k * 0.5; m.opacity = o * fireK; });
    f.light.intensity = 55 * f.k * fireK * (1 + 0.14 * Math.sin(t * 23 + fi) + 0.08 * Math.sin(t * 37 + 1)); f.gm.opacity = fireK; f.sm.opacity = fireK; f.glow.scale.set(7 * f.k * (1 + 0.04 * Math.sin(t * 19)), 5 * f.k * (1 + 0.05 * Math.sin(t * 27)), 1);
    const a = f.sparks.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const uu = (t * 0.5 + i * 0.137) % 1; a.setXYZ(i, f.spBase[i * 3] + Math.sin(t * 2 + i) * 0.3 * uu, 0.6 + uu * 4.2 * f.k, f.spBase[i * 3 + 2]); } a.needsUpdate = true;
    f.smoke.forEach((s, i) => { s.position.x = f.x + i * 0.15 + Math.sin(t * 0.6 + i) * 0.3; s.material.opacity = fireK; }); });
  // lều theo lịch, hầm theo lịch, cờ phấp phới
  const nt = stepAt(SCHED.tents, t); tentsA.forEach((g, i) => (g.visible = i < nt)); pits.visible = t >= SCHED.pitsAt;
  flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 2.2 + i) * 0.35; });
  npcCol.copy(mixC(p.tint, c.tint, u)); updCrowd(crowdA, stepAt(SCHED.crowdA, t), t, npcCol); updCrowd(crowdB, stepAt(SCHED.crowdB, t), t, npcCol); updDynamic(t);
  comp.render();
},
project(x, y, z) { _pj.set(x, y, z).applyMatrix4(camera.matrixWorldInverse); const d = -_pj.z; _pj.applyMatrix4(camera.projectionMatrix); return { x: (_pj.x * 0.5 + 0.5) * W, y: (-_pj.y * 0.5 + 0.5) * H, d }; },
groundY: (x, z) => hgt(x, z),
lookName: (t) => SCHED.looks[seg(SCHED.looks, t)][1] };
window.GL.update(0);
