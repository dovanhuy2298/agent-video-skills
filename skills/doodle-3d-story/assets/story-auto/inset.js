// Khung minh hoạ ở góc phải-trên: sơ đồ hoạt hình giải thích CƠ CHẾ khoa học đang nói tới (đọc xong lời dẫn là hiểu).
// Mọi thứ chạy bằng tween GSAP trên timeline tạm dừng => hàm thuần của thời gian, an toàn khi HyperFrames tua/seek.
// Dùng: Inset.mount(root, tl, "bay-hoi", t0, t1, "Bẫy hơi nước"); danh sách id: Inset.ids. Thêm sơ đồ mới: đăng ký vào TEMPLATES.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (parent, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  const W = 640, H = 500;

  // ---- sơ đồ 1: bẫy hơi nước (hố + tấm nhựa + ca) ----
  const bayHoi = (svg, tl, a, len) => {
    const at = (f) => a + f * len, rep = (period, from) => Math.max(0, Math.ceil((len - (from - a)) / period) - 1);
    const defs = el(svg, "defs", {}); const gr = el(defs, "linearGradient", { id: "sky", x1: 0, y1: 0, x2: 0, y2: 1 }); el(gr, "stop", { offset: 0, "stop-color": "#8fd0ff" }); el(gr, "stop", { offset: 1, "stop-color": "#fdeec2" });
    el(svg, "rect", { x: 0, y: 64, width: W, height: 230, fill: "url(#sky)" });
    // mặt trời + tia nắng
    const sun = el(svg, "g", { transform: "translate(548 128)" }); const rays = el(sun, "g", {});
    for (let i = 0; i < 12; i++) el(rays, "rect", { x: -3, y: -64, width: 6, height: 22, rx: 3, fill: "#ffb300", transform: `rotate(${i * 30})` });
    el(sun, "circle", { r: 34, fill: "#ffd54a", stroke: "#f59e0b", "stroke-width": 4 });
    tl.fromTo(rays, { rotation: 0, svgOrigin: "548 128" }, { rotation: 60, svgOrigin: "548 128", duration: len, ease: "none" }, a);
    // đất + hố
    el(svg, "rect", { x: 0, y: 270, width: W, height: 160, fill: "#b98a5a" });
    el(svg, "path", { d: "M0 270 H190 L240 360 H400 L450 270 H640", fill: "none", stroke: "#8a6238", "stroke-width": 6 });
    el(svg, "path", { d: "M190 270 L240 360 H400 L450 270 Z", fill: "#8f6a42" });
    const dots = []; for (let i = 0; i < 16; i++) { const x = 30 + (i * 83) % 580, y = 300 + (i * 37) % 120; if (x > 175 && x < 465 && y < 365) continue; dots.push(el(svg, "circle", { cx: x, cy: y, r: 4.5, fill: "#4aa8ff", opacity: 0.0 })); }
    dots.forEach((d, i) => tl.to(d, { opacity: 0.85, duration: 0.5 }, at(0.06) + i * 0.05).to(d, { opacity: 0.35, duration: 1.1, yoyo: true, repeat: 6, ease: "sine.inOut" }, at(0.14) + i * 0.05));
    // nhiệt độ
    const tag = (x, y, txt, col, f) => { const g = el(svg, "g", { opacity: 0 }); el(g, "rect", { x: x - 66, y: y - 20, width: 132, height: 32, rx: 16, fill: col }); const t = el(g, "text", { x, y: y + 2, "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: "#fff", "font-family": "Be Vietnam Pro, sans-serif" }); t.textContent = txt; tl.to(g, { opacity: 1, duration: 0.4 }, at(f)); return g; };
    tag(110, 345, "đất nóng", "#d9480f", 0.14);
    // ca nước
    const cup = el(svg, "g", {}); el(cup, "rect", { x: 292, y: 318, width: 56, height: 42, rx: 6, fill: "rgba(255,255,255,.55)", stroke: "#2b2f3a", "stroke-width": 4 });
    const water = el(cup, "rect", { x: 296, y: 356, width: 48, height: 0, fill: "#3da5ff" }); tl.to(water, { attr: { y: 330, height: 26 }, duration: len * 0.3, ease: "none" }, at(0.68));
    // tấm nhựa (võng giữa) + đá chặn mép
    const P0 = [140, 262], P1 = [320, 312], P2 = [500, 262], B = (t, o = 0) => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1] + o];
    el(svg, "path", { d: `M${P0} Q${P1} ${P2}`, fill: "none", stroke: "rgba(210,235,255,.85)", "stroke-width": 9, "stroke-linecap": "round" });
    el(svg, "ellipse", { cx: 150, cy: 270, rx: 18, ry: 10, fill: "#7a7f89" }); el(svg, "ellipse", { cx: 490, cy: 270, rx: 18, ry: 10, fill: "#7a7f89" });
    tag(540, 226, "nhựa mát hơn", "#1c7ed6", 0.5);
    // hơi nước bốc lên từ đáy/vách hố
    const wisps = 12, per = 1.7; for (let i = 0; i < wisps; i++) { const x = 235 + (i * 47) % 170, y0 = 350 - (i % 3) * 14, w = el(svg, "g", { opacity: 0 }); el(w, "path", { d: "M0 0 q6 -8 0 -16 q-6 -8 0 -16", fill: "none", stroke: "#bfe3ff", "stroke-width": 7, "stroke-linecap": "round" }); const st = at(0.2) + (i / wisps) * per;
      tl.fromTo(w, { x, y: y0, opacity: 0 }, { y: 292 - (i % 3) * 6, opacity: 0.95, duration: per * 0.8, ease: "sine.out", repeat: rep(per, st), repeatDelay: per * 0.2 }, st); tl.to(w, { opacity: 0, duration: 0.01 }, at(1)); }
    // giọt đọng dưới nhựa, trượt xuống điểm thấp nhất rồi rơi vào ca
    const ts = [0.2, 0.32, 0.43, 0.57, 0.68, 0.8]; ts.forEach((t, i) => { const [x, y] = B(t, 9), [lx, ly] = B(0.5, 9), g = el(svg, "circle", { cx: 0, cy: 0, r: 9, fill: "#3da5ff", stroke: "#fff", "stroke-width": 2, opacity: 0 }), st = at(0.46) + i * 0.55, cyc = 3.4;
      tl.fromTo(g, { x, y, opacity: 0, scale: 0.2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.5, repeat: rep(cyc, st), repeatDelay: cyc - 0.5 }, st);
      tl.fromTo(g, { x, y }, { x: lx, y: ly, duration: 1.3, ease: "power1.in", repeat: rep(cyc, st + 0.6), repeatDelay: cyc - 1.3 }, st + 0.6);
      tl.fromTo(g, { y: ly }, { y: 338, opacity: 0, duration: 0.5, ease: "power2.in", repeat: rep(cyc, st + 1.9), repeatDelay: cyc - 0.5 }, st + 1.9); tl.to(g, { opacity: 0, duration: 0.01 }, at(1)); });
    // chú thích nhiều bước dưới khung, mỗi bước sáng lên đúng lúc
    const steps = [["1", "Nắng làm đất nóng, nước bốc hơi"], ["2", "Hơi bay lên, gặp nhựa mát hơn"], ["3", "Hơi ngưng thành giọt (như nắp nồi)"], ["4", "Giọt chảy xuống ca: ~0,5-1 lít/ngày"]];
    const cap = el(svg, "g", {}); steps.forEach(([n, txt], i) => { const g = el(cap, "g", { opacity: 0 }); el(g, "circle", { cx: 38, cy: 466, r: 17, fill: "#ffb36b" }); const nn = el(g, "text", { x: 38, y: 473, "text-anchor": "middle", "font-size": 22, "font-weight": 900, fill: "#1b1f33", "font-family": "Be Vietnam Pro, sans-serif" }); nn.textContent = n;
      const tt = el(g, "text", { x: 66, y: 473, "font-size": 23, "font-weight": 700, fill: "#eef1ff", "font-family": "Be Vietnam Pro, sans-serif" }); tt.textContent = txt;
      const s0 = at(0.08 + i * 0.22), s1 = i === 3 ? at(1) : at(0.08 + (i + 1) * 0.22) - 0.1; tl.to(g, { opacity: 1, duration: 0.3 }, s0); if (s1 > s0 + 0.5) tl.to(g, { opacity: 0, duration: 0.25 }, s1); });
  };

  const TEMPLATES = { "bay-hoi": { title: "Bẫy hơi nước", draw: bayHoi } };

  window.Inset = {
    ids: Object.keys(TEMPLATES),
    mount(root, tl, id, t0, t1, title) {
      const T = TEMPLATES[id]; if (!T) return; const dur = t1 - t0; if (dur < 4) return; const a = t0 + 0.6, len = Math.max(2.5, dur - 1.3);
      const box = document.createElement("div"); Object.assign(box.style, { position: "absolute", right: "36px", top: "36px", width: "620px", height: "484px", zIndex: 45, opacity: 0, borderRadius: "18px", overflow: "hidden", boxShadow: "0 10px 40px rgba(0,0,0,.55)", border: "3px solid #ffb36b", background: "#10131f" });
      const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", "100%"); svg.setAttribute("height", "100%"); box.appendChild(svg);
      el(svg, "rect", { x: 0, y: 0, width: W, height: H, fill: "#10131f" });
      const hd = el(svg, "text", { x: 24, y: 42, "font-size": 28, "font-weight": 900, fill: "#ffb36b", "font-family": "Be Vietnam Pro, sans-serif" }); hd.textContent = "🔬 " + (title || T.title);
      el(svg, "rect", { x: 0, y: 440, width: W, height: 60, fill: "#10131f" });
      T.draw(svg, tl, a, len); root.appendChild(box);
      tl.fromTo(box, { opacity: 0, y: -30, scale: 0.92, transformOrigin: "100% 0%" }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.4)" }, t0 + 0.2).to(box, { opacity: 0, y: -20, duration: 0.35 }, t1 - 0.4);
    },
  };
})();
