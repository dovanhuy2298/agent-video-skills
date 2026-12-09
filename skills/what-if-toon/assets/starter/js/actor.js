// Nhân vật nguệch có xương thật, đứng trong thế giới 3D và LÀM VIỆC (đi, chạy, khiêng, đào, đóng búa, uống nước...).
// Mọi chuyển động là HÀM CỦA THỜI GIAN G.t (không tween): seek/render ổn định, nhanh, không trễ khung.
// Dòng thời gian của mỗi nhân vật = danh sách đoạn (seg) do director.js nạp; actor.eval(t) chọn đoạn và tính tư thế.
(function () {
  const NS = "http://www.w3.org/2000/svg", INK = "#161210", PI2 = Math.PI * 2, S = Math.sin, C = Math.cos;
  const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a || {}) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const frac = (ph) => { const x = ph / PI2; return x - Math.floor(x); };
  const WD = window.WORLD || { H: 2.4 };
  const STRIDE = 2.1;          // mét ảo mỗi chu kỳ bước (hai bước)
  const FIG_H = 360;           // cao thân (đơn vị viewBox) từ gót chân tới đỉnh tóc
  window.G = { t: 0 };
  const ACTORS = [], BUBBLES = [], TAGS = [];

  // ---------- thư viện tư thế (góc độ, dương = về phía trước; nhân vật luôn vẽ quay sang phải, lật bằng dir) ----------
  const REST = { lean: 0, tilt: 0, hn: 0, hf: 0, kn: 6, kf: 6, sn: 6, en: 8, sf: 4, ef: 6, dy: 0, rot: 0 };
  const P = (o) => Object.assign({}, REST, o);
  const CARRY = { // tư thế tay khi ôm đồ gắn vào thân
    crate: { sn: 62, en: 75, sf: 58, ef: 78, lean: -4 }, clip: { sn: 46, en: 100, sf: 42, ef: 106, lean: 0 },
    bundle: { sn: 128, en: 62, sf: 40, ef: 40, lean: -3 }, sack: { sn: -26, en: 6, sf: -22, ef: 8, lean: 12 },
  };
  const gait = (k) => (ph, hold) => {
    const run = k > 1.2, s = S(ph), c = C(ph), A = run ? 46 : 27, K = run ? 64 : 34;
    let p = P({ hn: A * s, hf: -A * s, kn: 6 + K * Math.max(0, c), kf: 6 + K * Math.max(0, -c), sn: -(run ? 56 : 24) * s, sf: (run ? 56 : 24) * s, en: run ? 88 : 16 + 10 * Math.max(0, s), ef: run ? 88 : 16 + 10 * Math.max(0, -s), lean: run ? 15 : 4, dy: -(run ? 9 : 4) * c * c });
    const cr = hold && CARRY[hold]; if (cr) p = Object.assign(p, cr, { lean: cr.lean + (run ? 8 : 0) });
    return p;
  };
  const strike = (x) => (x < 0.68 ? sm(x / 0.68) : 1 - Math.pow((x - 0.68) / 0.32, 2)); // giơ chậm, giáng nhanh
  const ACTS = {
    dung: (c) => P({ sn: 6 + 2 * S(c.t * 1.7), en: 8 + 2 * S(c.t * 1.7), dy: -1.2 * S(c.t * 1.7), lean: 0.6 * S(c.t * 1.7) }),
    dao: (c) => { const u = (1 - C(c.ph)) / 2; return P({ hn: 16, hf: -14, kn: 16 + 8 * u, kf: 10, lean: 6 + 26 * u, sn: 34 + 22 * u, en: 96 * (1 - u) + 4 * u, sf: 28 + 22 * u, ef: 100 * (1 - u) + 6 * u, dy: 4 * u }); },
    bua: (c) => { const w = strike(frac(c.ph)); return P({ hn: 8, hf: -10, kn: 30, kf: 26, lean: 8 + 16 * (1 - w), sn: 34 + 88 * w, en: 12 + 82 * w, sf: 30, ef: 60, dy: 8 }); },
    nhat: (c) => { const b = S(clamp(c.t / c.dur, 0, 1) * Math.PI); return P({ hn: 10 * b, hf: -6 * b, kn: 8 + 40 * b, kf: 8 + 32 * b, lean: 6 + 52 * b, sn: 12 + 60 * b, en: 8 + 14 * b, sf: 10 + 54 * b, ef: 10 + 16 * b, dy: 10 * b }); },
    uong: (c) => { const u = sm(c.t / 0.5), g = 1 + 0.12 * S(c.t * 7) * u; return P({ sn: lerp(6, 96, u) , en: lerp(8, 128, u) * g, tilt: -12 * u, lean: -3 * u }); },
    lau: (c) => { const u = sm(c.t / 0.4); return P({ sn: lerp(6, 112, u), en: lerp(8, 146 + 14 * S(c.ph * 3), u), tilt: 5 * u, lean: 7 * u, kn: 12, kf: 12 }); },
    nhin: (c) => { const u = sm(c.t / 0.5); return P({ sn: lerp(6, 104, u), en: lerp(8, 138, u), tilt: -4 * u, lean: -2 * u }); },
    chi: (c) => { const u = sm(c.t / 0.3); return P({ sn: lerp(6, 90, u), en: lerp(8, 4, u), tilt: 3 * u, lean: -2 * u }); },
    ghi: (c) => Object.assign(P({ tilt: 8, en: 100 + 5 * S(c.ph) }), CARRY.clip, { en: 100 + 6 * S(c.ph * 2) }),
    ngoi: (c) => { const u = sm(c.t / 0.5); return P({ dy: 66 * u, hn: 66 * u, hf: 58 * u, kn: 6 + 100 * u, kf: 6 + 96 * u, lean: -4 * u, sn: lerp(6, 36, u), en: lerp(8, 70, u), sf: lerp(4, 34, u), ef: lerp(6, 72, u) }); },
    nam: (c) => { const u = sm(c.t / 0.8); return P({ rot: -90 * u, dy: 70 * u, hn: 4 * u, hf: -2 * u, sn: 10, en: 10 }); },
    mung: (c) => { const j = Math.abs(S(c.ph / 2)); return P({ sn: 150, en: 14 + 10 * S(c.ph * 2), sf: 146, ef: 12, dy: -18 * j, kn: 10 + 18 * (1 - j), kf: 10 + 18 * (1 - j), tilt: 3 * S(c.ph) }); },
    lanh: (c) => P({ sn: 30, en: 128, sf: 26, ef: 130, lean: 7, kn: 20, kf: 20, hn: 6, hf: -4 }),
    cai: (c) => P({ sn: 50 + 36 * S(c.ph * 1.3), en: 70 + 30 * S(c.ph * 1.3 + 1), sf: 34 + 30 * S(c.ph * 1.1 + 2), ef: 60 + 26 * S(c.ph + 0.5), tilt: 5 * S(c.ph * 0.9), lean: 2 + 2 * S(c.ph) }),
    vay: (c) => { const u = sm(c.t / 0.35); return P({ sn: lerp(6, 142, u), en: lerp(8, 34 + 26 * S(c.ph * 3), u), tilt: 4 * u }); },
  };
  const GAIT = { di: gait(1), chay: gait(1.8), khieng: gait(1), keo: gait(1) };
  const RATE = { dao: 0.8, bua: 1.7, lau: 1.1, cai: 1.15, mung: 1.6, ghi: 2.2, vay: 1.4, uong: 0.5 };
  const YAW = { dung: 0.45, di: 0.92, chay: 0.95, khieng: 0.92, keo: 0.92, dao: 0.9, bua: 0.9, nhat: 0.9, uong: 0.7, lau: 0.7, nhin: 0.85, chi: 0.65, ghi: 0.85, ngoi: 0.6, nam: 0.6, mung: 0.12, lanh: 0.2, cai: 0.4, vay: 0.35 };
  const FACE = { neu: [1, 0, 0, 0, 0], vui: [0, 1, 0, 0, 1], bat: [0, 0, 1, 0, 2], lanh: [0, 0, 0, 1, 4] };
  const FACEK = ["neu", "vui", "bat", "lanh"];

  // ---------- đạo cụ: at "tay" gắn vào cẳng tay (gốc = bàn tay, trục +y theo cẳng tay), at "than" gắn vào thân ----------
  const ITEMS = {
    shovel: { at: "tay", rot: -14, draw(g) { mk("path", { d: "M0 -50 L0 128", stroke: "#8b5a2b", "stroke-width": 8 }, g); mk("path", { d: "M-15 -50 L15 -50", stroke: "#8b5a2b", "stroke-width": 8 }, g); mk("path", { d: "M-17 124 L17 124 L12 166 Q0 178 -12 166Z", fill: "#aab4be", "stroke-width": 6 }, g); } },
    pick: { at: "tay", rot: -14, draw(g) { mk("path", { d: "M0 -40 L0 120", stroke: "#8b5a2b", "stroke-width": 8 }, g); mk("path", { d: "M-44 108 Q0 84 44 108", fill: "none", stroke: "#8a929c", "stroke-width": 12 }, g); } },
    hammer: { at: "tay", rot: 0, draw(g) { mk("path", { d: "M0 -26 L0 74", stroke: "#8b5a2b", "stroke-width": 8 }, g); mk("path", { d: "M-26 66 H26 V92 H-26Z", fill: "#6b7078", "stroke-width": 6 }, g); } },
    jug: { at: "tay", grav: true, draw(g) { mk("path", { d: "M-8 8 Q0 -14 8 8", fill: "none", "stroke-width": 6 }, g); mk("path", { d: "M-24 10 H24 L28 76 Q0 86 -28 76Z", fill: "#3a7bd5", "stroke-width": 6 }, g); mk("circle", { cx: 12, cy: 10, r: 5, fill: "#fff", "stroke-width": 4 }, g); } },
    bucket: { at: "tay", grav: true, draw(g) { mk("path", { d: "M-22 -8 Q0 -40 22 -8", fill: "none", "stroke-width": 5 }, g); mk("path", { d: "M-24 0 H24 L18 54 H-18Z", fill: "#8a9199", "stroke-width": 6 }, g); } },
    bottle: { at: "tay", grav: true, draw(g) { mk("path", { d: "M-10 14 H10 V60 Q0 66 -10 60Z", fill: "#9fd6ff", "stroke-width": 5 }, g); mk("path", { d: "M-4 14 V2 H4 V14", fill: "#fff", "stroke-width": 5 }, g); } },
    crate: { at: "than", draw(g) { mk("rect", { x: 46, y: -130, width: 84, height: 80, fill: "#a8743a", "stroke-width": 6 }, g); mk("path", { d: "M46 -90 H130 M88 -130 V-50", "stroke-width": 4 }, g); } },
    clip: { at: "than", draw(g) { mk("rect", { x: 44, y: -122, width: 52, height: 68, fill: "#efe2bd", "stroke-width": 5 }, g); mk("path", { d: "M54 -104 H86 M54 -90 H86 M54 -76 H78", "stroke-width": 3 }, g); } },
    bundle: { at: "than", draw(g) { mk("rect", { x: -34, y: -190, width: 96, height: 34, rx: 16, fill: "#d8cdb0", "stroke-width": 6, transform: "rotate(-14 0 -170)" }, g); } },
    soil: { at: "tay", grav: true, draw(g) { mk("path", { d: "M-16 10 Q-20 -6 -4 -10 Q10 -16 18 -2 Q24 10 12 16 Q-4 20 -16 10Z", fill: "#8a6a47", "stroke-width": 5 }, g); mk("circle", { cx: -4, cy: 0, r: 2.5, fill: "#5c452d", stroke: "none" }, g); mk("circle", { cx: 8, cy: 6, r: 2, fill: "#5c452d", stroke: "none" }, g); } },
    sack: { at: "keo", draw(g) { mk("path", { d: "M-34 -2 Q-120 50 -196 66", fill: "none", "stroke-width": 4 }, g); mk("path", { d: "M-186 86 Q-196 28 -244 26 Q-296 30 -300 86Z", fill: "#c9b48a", "stroke-width": 6 }, g); } },
  };

  // ---------- dựng nhân vật ----------
  let uid = 0;
  const makeActor = function (host, o) {
    o = Object.assign({ key: "x", shirt: "#d9622a", jacket: "#5a3a2a", hair: "tuft", glasses: false, cloth: "#2c8f8a", skin: "#f7f3ea", pat: null }, o);
    const id = ++uid, a = { key: o.key, segs: [], st: null, o };
    const svg = mk("svg", { viewBox: "0 0 260 440", width: 260, height: 440 }, host);
    Object.assign(svg.style, { position: "absolute", left: "0px", top: "0px", overflow: "visible", transformOrigin: "0 0", display: "none" });
    const defs = mk("defs", {}, svg), flt = mk("filter", { id: "wob" + id, x: "-10%", y: "-10%", width: "120%", height: "120%" }, defs);
    const turb = mk("feTurbulence", { type: "fractalNoise", baseFrequency: ".03", numOctaves: 2, seed: 1, result: "n" }, flt); mk("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: 5 }, flt);
    const shadow = mk("ellipse", { cx: 130, cy: 384, rx: 78, ry: 13, fill: "rgba(0,0,0,.38)" }, svg);
    const fig = mk("g", { filter: `url(#wob${id})`, stroke: INK, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" }, svg);
    const body = mk("g", {}, fig);
    // chân
    const mkLeg = () => { const h = mk("g", {}, body); mk("path", { d: "M0 0 L0 44" }, h); const k = mk("g", { transform: "translate(0 44)" }, h); mk("path", { d: "M0 0 L0 38" }, k); mk("path", { d: "M0 38 L24 42", "stroke-width": 11 }, k); return { h, k }; };
    // tay (gốc ở vai)
    const mkArm = (parent) => { const s = mk("g", {}, parent); mk("path", { d: "M0 0 L0 48" }, s); const e = mk("g", { transform: "translate(0 48)" }, s); mk("path", { d: "M0 0 L0 44" }, e); const hand = mk("circle", { cx: 0, cy: 48, r: 8, fill: o.skin, "stroke-width": 5 }, e); return { s, e, hand }; };
    const farLeg = mkLeg(), nearLeg = mkLeg();
    const torso = mk("g", {}, body), farArm = mkArm(torso);
    const tw = mk("g", {}, torso);
    mk("path", { d: "M-40 -102 Q0 -118 40 -102 L34 0 Q0 11 -34 0Z", fill: o.shirt }, tw);
    if (o.pat) mk("path", { d: o.pat.replace(/M(\d+) /g, (m, x) => "M" + (x - 130) + " ").replace(/M(-?\d+) (\d+)/g, (m, x, y) => "M" + x + " " + (y - 296)), stroke: "#f4d9a8", "stroke-width": 7 }, tw);
    const jacket = mk("g", { opacity: 0 }, tw); mk("path", { d: "M-40 -104 Q0 -122 40 -104 L34 10 Q0 20 -34 10Z", fill: o.jacket }, jacket); mk("path", { d: "M0 -112 L0 12 M-20 -112 L0 -88 L20 -112" }, jacket);
    const bodyItems = {}; for (const k in ITEMS) if (ITEMS[k].at === "than") { const g = mk("g", { opacity: 0 }, torso); ITEMS[k].draw(g); bodyItems[k] = g; }
    const neck = mk("g", {}, torso), head = mk("g", { transform: "translate(0 -194)" }, neck);
    mk("circle", { cx: 0, cy: 0, r: 72, fill: o.skin }, head);
    const brim = mk("g", {}, head);
    if (o.hair === "tuft") { mk("path", { d: "M-62 -30 Q-44 -78 4 -76 Q52 -72 64 -30 Q30 -52 4 -50 Q-30 -50 -62 -30Z", fill: INK }, head); mk("circle", { cx: -40, cy: -48, r: 17, fill: INK }, head); }
    else if (o.hair === "cap") { mk("path", { d: "M-66 -22 Q-60 -86 0 -86 Q60 -86 66 -22Z", fill: o.cloth }, head); mk("path", { d: "M10 -26 L84 -20 L74 -8 L10 -14Z", fill: o.cloth }, brim); }
    else if (o.hair === "wrap") { mk("path", { d: "M-70 6 Q-78 -86 0 -88 Q78 -86 70 6 L50 -20 Q0 -44 -50 -20Z", fill: o.cloth }, head); mk("path", { d: "M-62 -10 Q-96 20 -74 62 Q-52 30 -50 0Z", fill: o.cloth }, head); }
    else if (o.hair === "bun") { mk("circle", { cx: 0, cy: -84, r: 24, fill: INK }, head); mk("path", { d: "M-66 -20 Q-60 -78 0 -76 Q60 -78 66 -20 Q30 -46 0 -46 Q-30 -46 -66 -20Z", fill: INK }, head); }
    const face = mk("g", {}, head), L = [-26, 26];
    const mkEye = (kind) => { const g = mk("g", { opacity: 0 }, face);
      if (kind === "neu") { L.forEach((x) => { mk("circle", { cx: x, cy: -2, r: 15, fill: "#fff" }, g); mk("circle", { cx: x + 3, cy: 0, r: 6, fill: INK, stroke: "none" }, g); }); mk("path", { d: "M-42 -26 Q-26 -32 -12 -26 M12 -26 Q26 -32 42 -26" }, g); }
      if (kind === "vui") { L.forEach((x) => mk("path", { d: `M${x - 13} 2 Q${x} -16 ${x + 13} 2` }, g)); mk("path", { d: "M-42 -24 Q-26 -36 -12 -24 M12 -24 Q26 -36 42 -24" }, g); mk("ellipse", { cx: -48, cy: 24, rx: 12, ry: 7, fill: "#ff8a8a", stroke: "none", opacity: 0.7 }, g); mk("ellipse", { cx: 48, cy: 24, rx: 12, ry: 7, fill: "#ff8a8a", stroke: "none", opacity: 0.7 }, g); }
      if (kind === "bat") { L.forEach((x) => { mk("circle", { cx: x, cy: -2, r: 19, fill: "#fff" }, g); mk("circle", { cx: x + 2, cy: -2, r: 5, fill: INK, stroke: "none" }, g); }); mk("path", { d: "M-44 -34 Q-26 -50 -10 -34 M10 -34 Q26 -50 44 -34" }, g); mk("path", { d: "M-80 -40 l-18 -10 M-84 -6 l-22 0 M80 -40 l18 -10 M84 -6 l22 0", "stroke-width": 5 }, g); }
      if (kind === "lanh") { L.forEach((x) => mk("path", { d: `M${x - 13} 0 Q${x} 8 ${x + 13} 0` }, g)); mk("path", { d: "M-42 -18 Q-26 -28 -12 -22 M12 -22 Q26 -28 42 -18" }, g); mk("ellipse", { cx: 0, cy: 8, rx: 64, ry: 46, fill: "#8ab8ff", stroke: "none", opacity: 0.25 }, g); mk("path", { d: "M-92 -10 l0 22 M-100 -10 l0 22 M92 -10 l0 22 M100 -10 l0 22", "stroke-width": 4, stroke: "#5a7ac0" }, g); }
      return g; };
    const eyes = FACEK.map(mkEye);
    if (o.glasses) { mk("circle", { cx: -26, cy: -2, r: 24, "stroke-width": 5 }, face); mk("circle", { cx: 26, cy: -2, r: 24, "stroke-width": 5 }, face); mk("path", { d: "M-2 -2 L2 -2", "stroke-width": 5 }, face); }
    const nose = mk("path", { d: "M62 8 q16 8 2 18", "stroke-width": 5, opacity: 0 }, face);
    const mouths = [
      mk("path", { d: "M-24 38 Q0 44 24 38" }, face), mk("path", { d: "M-30 32 Q0 62 30 32 Q0 44 -30 32Z", fill: "#9a2a2a" }, face),
      mk("path", { d: "M-14 34 Q0 22 14 34 Q14 62 0 64 Q-14 62 -14 34Z", fill: "#7a2222" }, face), mk("path", { d: "M-24 50 Q0 30 24 50" }, face),
      mk("path", { d: "M-26 42 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10", "stroke-width": 6 }, face)];
    const talkM = mk("path", { d: "M-20 34 Q0 62 20 34 Q0 40 -20 34Z", fill: "#7a2222" }, face);
    const nearArm = mkArm(torso);
    const handItems = {}; for (const k in ITEMS) if (ITEMS[k].at === "tay") { const g = mk("g", { opacity: 0 }, nearArm.e); ITEMS[k].draw(g); handItems[k] = g; }
    const dragItems = {}; for (const k in ITEMS) if (ITEMS[k].at === "keo") { const g = mk("g", { opacity: 0 }, body); ITEMS[k].draw(g); dragItems[k] = g; }
    const soil = [0, 1, 2, 3].map(() => mk("circle", { r: 7, fill: "#a8814e", stroke: "none", opacity: 0 }, svg));
    const puffs = [0, 1, 2].map(() => mk("circle", { r: 8, fill: "#e8f0ff", stroke: "none", opacity: 0 }, svg));
    a.svg = svg; a.head = head;

    // ---------- tính trạng thái tại thời điểm t ----------
    const stride = (seg) => (seg.len || 0);
    const segAt = (t) => { let lo = 0, hi = a.segs.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (a.segs[m].t0 <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
    const raw = (seg, t) => {
      const mv = seg.to && seg.dur > 0, u = mv ? clamp((t - seg.t0) / seg.dur, 0, 1) : 1, e = mv ? u * u * (3 - 2 * u) * 0.3 + u * 0.7 : 1, moving = mv && u < 1;
      const x = mv ? lerp(seg.from[0], seg.to[0], e) : seg.from[0], z = mv ? lerp(seg.from[1], seg.to[1], e) : seg.from[1];
      const tt = Math.max(0, t - seg.t0 - (mv ? seg.dur : 0)), act = seg.act || "dung";
      let pose, holdA = seg.hold ? 1 : 0, yaw = seg.yaw != null ? seg.yaw : (moving ? 0.92 : (YAW[act] != null ? YAW[act] : 0.5));
      if (moving) pose = GAIT[seg.gait || "di"](((seg.dist0 || 0) + stride(seg) * e) / STRIDE * PI2, seg.hold);
      else pose = (ACTS[act] || ACTS.dung)({ t: tt, ph: tt * (RATE[act] || 1) * PI2, hold: seg.hold, dur: seg.adur || 1 });
      if (!moving && act === "dung" && seg.hold && CARRY[seg.hold]) pose = Object.assign(pose, CARRY[seg.hold]);
      if (act === "nhat" && !moving) { const mid = seg.t0 + (mv ? seg.dur : 0) + (seg.adur || 1) / 2; holdA = seg.put ? (t < mid ? 1 : 0) : (t >= mid ? 1 : 0); }
      return { x, z, pose, hold: seg.hold || "", holdA, dir: seg.dir || 1, yaw, face: seg.face || "neu", talk: !!seg.talk, act, moving, tt, show: seg.show !== false, shiv: seg.shiv || (act === "lanh" ? 1 : 0), jk: seg.jk || 0, puff: seg.puff || 0, ph: tt * (RATE[act] || 1) };
    };
    const mixObj = (p, q, w) => { const r = {}; for (const k in q) r[k] = lerp(p[k], q[k], w); return r; };
    const inWin = (wins, t) => { for (const w of wins) if (t >= w[0] && t <= w[1]) return w; return null; };
    a.talkWins = []; a.faceWins = [];
    a.compute = function (t) { // thuần: không ghi trạng thái (máy quay hỏi vị trí quá khứ)
      const i = segAt(t); if (i < 0) return null;
      const seg = a.segs[i], cur = raw(seg, t), BL = seg.blend || 0.28, w = i > 0 ? sm((t - seg.t0) / BL) : 1;
      let st = cur;
      if (w < 1) { const prev = raw(a.segs[i - 1], seg.t0); st = Object.assign({}, cur, { pose: mixObj(prev.pose, cur.pose, w), yaw: lerp(prev.yaw, cur.yaw, w), flip: lerp(prev.dir, cur.dir, sm((t - seg.t0) / 0.2)), pface: prev.face, fw: w, hold: cur.hold || prev.hold, holdA: cur.hold ? cur.holdA : prev.holdA * (1 - w), phold: prev.hold, show: cur.show || prev.show }); if (cur.hold && prev.hold && cur.hold !== prev.hold) { st.phold = prev.hold; st.pa = (1 - w) * prev.holdA; } }
      else st.flip = cur.dir;
      if (inWin(a.talkWins, t)) st.talk = true;
      const fw = inWin(a.faceWins, t); if (fw) { const k = sm((t - fw[0]) / 0.2); if (st.fw == null || st.fw >= 1) { st.pface = st.face; st.fw = k; } st.face = fw[2]; }
      else for (const f of a.faceWins) if (t > f[1] && t < f[1] + 0.25) { st.pface = f[2]; st.fw = sm((t - f[1]) / 0.25); break; }
      return st;
    };
    a.eval = function (t) { a.st = a.compute(t); };

    // ---------- đặt lên màn hình ----------
    let lastSeed = 0, lastFilter = "";
    const FIL = { night: "drop-shadow(0 0 14px rgba(255,140,40,.40)) brightness(.92)", day: "drop-shadow(0 8px 6px rgba(70,45,20,.30)) brightness(1.05)", dusk: "drop-shadow(0 0 12px rgba(255,150,60,.35)) brightness(.97)", haze: "drop-shadow(0 6px 8px rgba(90,60,20,.35)) brightness(.98)" };
    a.place = function (t) {
      const st = a.st, GL = window.GL, d = (v) => v.toFixed(2);
      if (!st || !st.show) { svg.style.display = "none"; a.vis = false; return; }
      let px, py, sc, depth = 20;
      if (a.screen) { px = a.screen.x; py = a.screen.y; sc = a.screen.s; }
      else { if (!GL || !GL.project) { svg.style.display = "none"; return; }
        const gy = GL.groundY(st.x, st.z), p0 = GL.project(st.x, gy, st.z), p1 = GL.project(st.x, gy + WD.H, st.z);
        if (p0.d < 1 || p1.d < 1) { svg.style.display = "none"; a.vis = false; return; }
        sc = (p0.y - p1.y) / FIG_H; px = p0.x; py = p0.y; depth = p0.d; }
      svg.style.display = ""; a.vis = true;
      svg.style.transform = `translate(${d(px - 130 * sc)}px,${d(py - 382 * sc)}px) scale(${d(sc)})`; svg.style.zIndex = String(Math.round(10000 - depth * 20));
      a.sx = px; a.sy = py; a.hx = px; a.hy = py - FIG_H * sc; a.sc = sc;
      if (GL && GL.lookName) { const f = FIL[GL.lookName(t)] || FIL.day; if (f !== lastFilter) { svg.style.filter = f; lastFilter = f; } }
      const p = st.pose, ay = st.yaw, fl = st.flip, sh = st.shiv ? S(t * 62) * 3.2 : 0, shy = st.shiv ? C(t * 55) * 1.6 : 0;
      const seed = 1 + (Math.floor(t * 8) % 5); if (seed !== lastSeed) { turb.setAttribute("seed", String(seed)); lastSeed = seed; }
      fig.setAttribute("transform", `translate(${d(130 + sh)} 0) scale(${d(Math.abs(fl) < 0.02 ? 0.02 : fl)} 1) translate(-130 0)`);
      body.setAttribute("transform", `translate(130 ${d(296 + p.dy + shy)}) rotate(${d(p.rot)})`);
      const aw = 1 - ay, lx = aw * 17, sx = aw * 30;
      nearLeg.h.setAttribute("transform", `translate(${d(lx)} 0) rotate(${d(-p.hn)})`); nearLeg.k.setAttribute("transform", `translate(0 44) rotate(${d(p.kn)})`);
      farLeg.h.setAttribute("transform", `translate(${d(-lx)} 0) rotate(${d(-p.hf)})`); farLeg.k.setAttribute("transform", `translate(0 44) rotate(${d(p.kf)})`);
      torso.setAttribute("transform", `rotate(${d(p.lean)})`); tw.setAttribute("transform", `scale(${d(1 - 0.2 * ay)} 1)`);
      const shY = -90;
      nearArm.s.setAttribute("transform", `translate(${d(sx)} ${shY}) rotate(${d(-p.sn)})`); nearArm.e.setAttribute("transform", `translate(0 48) rotate(${d(-p.en)})`);
      farArm.s.setAttribute("transform", `translate(${d(-sx)} ${shY}) rotate(${d(-p.sf)})`); farArm.e.setAttribute("transform", `translate(0 48) rotate(${d(-p.ef)})`);
      jacket.setAttribute("opacity", st.jk);
      neck.setAttribute("transform", `translate(0 -100) rotate(${d(p.tilt)}) translate(0 100)`);
      face.setAttribute("transform", `translate(${d(38 * ay)} 0) scale(${d(1 - 0.3 * ay)} 1)`); nose.setAttribute("opacity", d(clamp((ay - 0.5) * 2, 0, 1))); brim.setAttribute("transform", `translate(10 0) scale(${d(0.2 + 0.8 * ay)} 1) translate(-10 0)`);
      // biểu cảm (pha trộn từ mặt trước)
      const cw = st.fw != null ? st.fw : 1, fa = FACE[st.face] || FACE.neu, fb = st.pface ? FACE[st.pface] || FACE.neu : fa;
      for (let k = 0; k < 4; k++) eyes[k].setAttribute("opacity", d(lerp(fb[k], fa[k], cw)));
      const talking = st.talk && Math.sin(t * 20) > 0, mi = fa[4];
      mouths.forEach((m, i) => m.setAttribute("opacity", !talking && i === mi ? 1 : 0)); talkM.setAttribute("opacity", talking ? 1 : 0);
      // đạo cụ
      for (const k in handItems) { const on = (st.hold === k ? st.holdA : 0) + (st.phold === k ? (st.pa != null ? st.pa : 0) : 0); handItems[k].setAttribute("opacity", d(clamp(on, 0, 1)));
        const it = ITEMS[k], rot = it.grav ? (p.sn + p.en - p.lean - p.rot) : (it.rot || 0); handItems[k].setAttribute("transform", `translate(0 48) rotate(${d(rot)})`); }
      for (const k in bodyItems) bodyItems[k].setAttribute("opacity", d(clamp((st.hold === k ? st.holdA : 0) + (st.phold === k ? (st.pa != null ? st.pa : 0) : 0), 0, 1)));
      for (const k in dragItems) dragItems[k].setAttribute("opacity", d(clamp(st.hold === k ? st.holdA : 0, 0, 1)));
      // đất văng khi đào
      const sg = fl < 0 ? -1 : 1;
      for (let i = 0; i < 4; i++) { let on = 0, cx = 0, cy = 0; if (st.act === "dao" && !st.moving) { const q = (frac(st.ph * PI2) + i * 0.09) % 1; if (q > 0.45 && q < 0.95) { const r = (q - 0.45) / 0.5; on = 1 - r * r; cx = 70 + 70 * r - 20 * i * r; cy = 330 - 130 * 4 * r * (1 - r) + 40 * r; } } soil[i].setAttribute("opacity", d(on)); soil[i].setAttribute("cx", d(130 + sg * cx)); soil[i].setAttribute("cy", d(cy)); }
      // hơi thở lạnh
      const pa = st.puff || 0; puffs.forEach((c, i) => { const u = (t * 0.55 + i / 3) % 1; c.setAttribute("cx", d(130 + (i - 1) * 14 + 40 * ay * (fl < 0 ? -1 : 1) + Math.sin(u * 5 + i) * 6)); c.setAttribute("cy", d(150 - u * 70)); c.setAttribute("r", d(6 + u * 16)); c.setAttribute("opacity", d((1 - u) * pa * 0.8)); });
    };
    ACTORS.push(a); if (!ACTORS.byKey) ACTORS.byKey = {}; ACTORS.byKey[a.key] = a;
    return a;
  };

  // ---------- bong bóng thoại / nhãn tên: bám đầu nhân vật, bật theo cửa sổ thời gian ----------
  const winA = (wins, t, fi) => { let r = 0; for (const [a, b] of wins) { if (t >= a && t <= b) r = Math.max(r, Math.min(1, (t - a) / fi, (b - t) / fi)); } return r; };
  const follow = (list, t) => list.forEach((o) => { const a = o.actor, k = winA(o.wins, t, o.fade || 0.25); if (!a.vis || k <= 0) { o.el.style.opacity = 0; return; }
    const w = o.el.offsetWidth, h = o.el.offsetHeight;
    o.el.style.opacity = k; o.el.style.left = Math.round(clamp(a.hx - w / 2 + (o.dx || 0), 20, 1900 - w)) + "px"; o.el.style.top = Math.round(a.hy - h - (o.dy || 18)) + "px"; o.el.style.transform = `scale(${(0.85 + 0.15 * k).toFixed(3)})`; });

  window.Toon = {
    actors: ACTORS, actor: makeActor, ITEMS, CARRY, STRIDE,
    bubble(el, actor, wins) { BUBBLES.push({ el, actor, wins, dy: 22 }); }, tag(el, actor, wins, dy) { TAGS.push({ el, actor, wins, dy: dy == null ? 6 : dy }); },
    posAt(key, t) { const a = ACTORS.byKey[key]; if (!a) return null; const st = a.compute(t); return st ? [st.x, st.z] : null; },
    evalAll(t) { ACTORS.forEach((a) => a.eval(t)); },
  };
  gsap.registerPlugin({ name: "rig", init(target) { this.t = target; return true; }, render() { G._p.apply(); } });
  G._p = { apply() { const t = G.t; ACTORS.forEach((a) => a.eval(t)); if (window.GL) window.GL.update(t); ACTORS.forEach((a) => a.place(t)); follow(BUBBLES, t); follow(TAGS, t); } };
})();
