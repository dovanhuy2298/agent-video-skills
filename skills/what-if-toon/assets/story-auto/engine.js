// Động cơ dựng tự động v2: biên dịch window.SCN (có `acts`) thành HÀNH ĐỘNG THẬT của nhân vật trong thế giới 3D,
// máy quay bám người, môi trường đổi theo việc họ làm, cộng phụ đề/chip/bong bóng/tựa. Dữ liệu do build-story.mjs sinh ra js/data.js.
// Cần: world.js, actor.js, director.js nạp trước; scene.js (module) nạp sau.
(function () {
  const tl = window.__tl, root = document.getElementById("root"), chars = document.getElementById("chars");
  const C = window.CAPS, T = (i) => C[i].start, E = (i) => C[i].end, DUR = window.DUR, SC = window.SCN, M = window.META, CAST = window.CAST;
  const mkDiv = (id, cls, html, st) => { const d = document.createElement("div"); if (id) d.id = id; if (cls) d.className = cls; d.innerHTML = html || ""; if (st) Object.assign(d.style, st); root.appendChild(d); return d; };
  const D = Director(), S = D.S, WD = window.WORLD;

  // ---- nhân vật ----
  const P = {}; for (const k in CAST) P[k] = Toon.actor(chars, Object.assign({ key: k }, CAST[k]));
  const NAME = (k) => CAST[k].name + (CAST[k].domain ? " · " + CAST[k].domain : "");

  // ---- mốc thời gian từng cảnh (nửa khoảng nghỉ giữa hai cảnh) ----
  SC.forEach((s, i) => { s.t0 = i === 0 ? 0 : (E(SC[i - 1].b) + T(s.a)) / 2; s.t1 = i === SC.length - 1 ? DUR : (E(s.b) + T(SC[i + 1].a)) / 2; });

  // ---- lịch môi trường ----
  SC.forEach((s) => { D.look(s.t0, s.look, s.fade ? 0.05 : 1.2); S.crowdA.push([s.t0, s.crowdA]); S.crowdB.push([s.t0, s.crowdB]); S.tents.push([s.t0, s.tents]); });
  S.pitsAt = 1e9;

  // ---- hành động ----
  const DEFDUR = { nhat: 1.2, dat: 1.2, uong: 3, lau: 2.5, nhin: 3, chi: 2.5, ghi: 5, mung: 3, lanh: 4, cai: 4, vay: 2.5, dao: 8, bua: 7, ngoi: 6, nam: 6, dung: 3 };
  const REST_AFTER = new Set(["nhat", "dat", "uong", "lau", "nhin", "chi", "vay", "di", "chay", "khieng", "keo"]); // việc có điểm dừng: xong thì về tư thế đứng
  const FACE_OF = { mung: "vui", lanh: "lanh", cai: "bat", uong: "vui" };
  const CARRYING = new Set(["crate", "sack", "bundle"]);
  const PLACES = WD.places || {};
  const homeOf = (camp, i, place) => { const pl = place && PLACES[place]; return D.pt(pl ? pl.home : camp === "B" ? "giua_b" : "giua_a", i, true); };
  const workspot = (act, mark) => { const m = WD.marks[mark]; if (!m) return null; if (act === "dao") return { p: [m[0] - 0.5, m[1] + 0.3], dir: 1 }; const ts = WD.tentSites.find((t) => t.name === mark); if (act === "bua" && ts) return { p: [m[0] - 3.9 * ts.s, m[1] + 3.0 * ts.s], dir: 1 }; return null; };
  const lastCamp = {};
  SC.forEach((s, si) => {
    const camp = s.camp || (s.cast.some((k) => CAST[k].camp === "B") && !s.cast.some((k) => CAST[k].camp === "A") ? "B" : "A");
    const dur = s.t1 - s.t0, shown = new Set(s.cast);
    for (const k in P) if (!shown.has(k)) D.hide(k, s.t0);
    s.cast.forEach((k, i) => { const st = D.state(k); if (!st.shown || lastCamp[k] !== camp || s.fade) { const h = homeOf(camp, i, s.place); st.shown = false; D.put(k, h, s.t0, { dir: i % 2 ? -1 : 1, face: "neu", hold: "" }); } lastCamp[k] = camp; });
    s.cast.forEach((k, i) => {
      const mine = s.acts.filter((a) => a.who === k); let cursor = s.t0 + 0.25 + 0.14 * i; const list = mine.length ? mine : [{ who: k, do: "dung" }];
      const fc = (s.faces && s.faces[k]) || ["neu"]; if (fc[1]) D.faceWin(k, (s.t0 + s.t1) / 2, s.t1, fc[1]); const f0 = fc[0] || "neu";
      list.forEach((a, ai) => {
        const last = ai === list.length - 1, st = D.state(k); let t = Math.max(cursor, s.t0 + (a.at || 0));
        if (ai > 0 && t > s.t1 - 0.4) return; // hết giờ cảnh: bỏ việc còn dư (cảnh sau sẽ đặt lại nhân vật)
        const hold = a.hold !== undefined ? a.hold : (["di", "chay", "dung", "khieng", "dat", "nhat"].includes(a.do) && st.hold ? st.hold : "");
        const face = FACE_OF[a.do] || f0, adur = a.dur || (last ? Math.max(2, s.t1 - 0.3 - t) : DEFDUR[a.do] || 3);
        const spot = (a.do === "dao" || a.do === "bua") && a.to ? workspot(a.do, a.to) : null;
        if (["di", "chay", "khieng", "keo"].includes(a.do)) { cursor = D.go(k, t, a.to || homeOf(camp, i, s.place), { gait: a.do, hold, face, slot: a.to ? i : null, speed: a.speed }); return; }
        if (spot) { t = D.go(k, t, spot.p, { gait: "di", hold: "", face }); }
        else if (a.to) t = D.go(k, t, a.to, { gait: CARRYING.has(hold) ? "khieng" : "di", hold, face, slot: i });
        if (a.do === "nhat") { cursor = D.act(k, t, "nhat", adur, { hold: a.hold || "crate", pick: true, face }); return; }
        if (a.do === "dat") { cursor = D.act(k, t, "nhat", adur, { hold: hold || "crate", put: true, face }); return; }
        const end = D.act(k, t, a.do, adur, { hold, face, dir: spot ? spot.dir : undefined, site: a.site, jk: 0 });
        if (a.do === "cai") D.talk(k, t, end);
        cursor = end;
        if (REST_AFTER.has(a.do) && !last) { /* việc kế tiếp tự đặt lại tư thế */ }
        else if (REST_AFTER.has(a.do) && end < s.t1 - 0.6) D.act(k, end, "dung", s.t1 - end, { hold: CARRYING.has(hold) ? hold : "", face: f0 });
      });
      const ls = list[list.length - 1]; if (["di", "chay", "khieng", "keo"].includes(ls.do) && cursor < s.t1 - 0.4) D.act(k, cursor, "dung", s.t1 - cursor, { hold: CARRYING.has(D.state(k).hold) ? D.state(k).hold : "", face: f0 });
    });
    // ---- máy quay ----
    const prim = [...new Set(s.acts.filter((a) => ["dao", "bua", "khieng", "keo", "chay", "nhat", "di"].includes(a.do)).map((a) => a.who))].filter((k) => shown.has(k)), all = s.cast.length ? s.cast : [];
    const f0 = prim[0] || all[0], f1 = prim[1] || prim[0] || all[1] || all[0];
    // Cỡ cảnh ghi ở `Cỡ cảnh:` (xem references/shots.md): toan (establishing), trung, can (mặt), insert (vật/tay), keo-ra (cận rồi kéo ra lộ), cao.
    const SHOTS = { toan: { track: all, off: [0, 5.5, 24] }, trung: { track: all, off: [0.4, 2.4, 8.5] }, can: { track: [f0], off: [0.9, 1.9, 3.6] }, insert: { track: [f0], off: [0.5, 0.9, 2.4] }, cao: { track: all, off: [0, 9, 16] } };
    const fixed = SHOTS[s.shot];
    if (all.length && (fixed || s.shot === "keo-ra")) { if (s.shot === "keo-ra") { D.cam(s.t0, { track: [f0], off: [0.5, 0.9, 2.4] }, s.fade ? 0.05 : 1.0); D.cam(s.t0 + Math.max(2, dur * 0.45), SHOTS.toan, Math.min(3.5, dur * 0.4)); } else D.cam(s.t0, fixed, s.fade ? 0.05 : 1.0); return; }
    const shot = (n) => { if (!all.length) return camp === "B" ? "B" : "A"; const m = n % 4; return m === 0 ? { track: all, off: [0.4, 2.4, 8.5] } : m === 1 ? { track: [f0], off: [2.8, 2.3, 8.2] } : m === 2 ? { track: [f1], off: [-2.6, 2.2, 7.8], lx: 0 } : { track: all, off: [-1, 3.2, 12] }; };
    const n0 = si % 2 ? 1 : 0; let n = n0; for (let u = 0; u < Math.max(1, dur - 3); u += 7.2, n++) D.cam(s.t0 + u, shot(n), u === 0 ? (s.fade ? 0.05 : 1.2) : 0.9);
  });

  // ---- bong bóng thoại, nhãn tên, chip, bảng giải thích ----
  const vig = document.getElementById("vig"), stage = document.getElementById("stage");
  tl.to(G, { t: DUR, duration: DUR, ease: "none", rig: 1 }, 0);
  const fade = mkDiv("fade"); tl.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 1.0, immediateRender: false }, 0);
  const panel = mkDiv("pn", "", "", { position: "absolute", inset: "0", background: "linear-gradient(#1b1f33,#10131f)", zIndex: 35, opacity: 0 });
  const chip = (txt, a, b) => { const c = mkDiv("", "chip", txt); tl.fromTo(c, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.35 }, a).fromTo(c, { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, b); };
  const big = (html, a, b, top) => { const c = mkDiv("", "", html, { position: "absolute", left: "0", right: "0", top: (top || 120) + "px", textAlign: "center", fontWeight: 900, fontSize: "68px", color: "#fff", textShadow: "0 4px 18px #000", zIndex: 45, opacity: 0 }); tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, a).fromTo(c, { opacity: 1 }, { opacity: 0, duration: 0.4, immediateRender: false }, b); };
  SC.forEach((s, i) => {
    tl.fromTo(stage, { scale: 1 }, { scale: 1.04, duration: s.t1 - s.t0, ease: "none" }, s.t0);
    if (i > 0 && s.fade) tl.fromTo(fade, { opacity: 0 }, { opacity: 1, duration: 0.1, immediateRender: false }, s.t0 - 0.1).fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.25, immediateRender: false }, s.t0);
    tl.set(vig, { opacity: s.look === "day" ? 0.35 : 1 }, s.t0);
    if (s.t1 - s.t0 > 3.5) s.cast.forEach((k) => { const el = mkDiv("", "", NAME(k), { position: "absolute", left: "0px", top: "0px", fontSize: "32px", fontWeight: 800, color: "#fff", background: "rgba(14,16,30,.62)", padding: "2px 16px", borderRadius: "12px", opacity: 0, zIndex: 30, whiteSpace: "nowrap" }); Toon.tag(el, P[k], [[s.t0 + 0.4, Math.min(s.t0 + 4.2, s.t1 - 0.3)]], 6 + 38 * s.cast.indexOf(k)); });
    (s.bub || []).forEach((o) => { if (!P[o.k] || s.cast.indexOf(o.k) < 0) return; const el = mkDiv("", "bub", o.txt); Toon.bubble(el, P[o.k], [[T(o.i) + 0.1, E(o.i) + 0.4]]); });
    if (s.inset && window.Inset) window.Inset.mount(root, tl, s.inset.id, s.t0, s.t1, s.inset.title);
    if (s.panel) { const pd = mkDiv("", "", `<div style="font-size:54px;font-weight:900;color:#ffb36b;margin-bottom:26px">${s.panel.title}</div><div style="font-size:44px;font-weight:700;line-height:1.35;color:#eef1ff;max-width:1400px">${s.panel.text}</div>`, { position: "absolute", left: "0", right: "0", top: "250px", textAlign: "center", zIndex: 36, opacity: 0, padding: "0 260px" });
      tl.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, s.t0 + 0.1).fromTo(pd, { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, s.t0 + 0.3).fromTo(pd, { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, s.t1 - 0.3).fromTo(panel, { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, s.t1 - 0.2); }
    if (s.steps && s.steps.length) { // chuỗi suy luận: các thẻ Thấy → Hiểu → ... nối tiếp, thấy được chiều sâu của nhân vật
      const TTL = M.title1 ? 3.3 : 0.4, a0 = Math.max(s.t0 + 0.3, TTL), a1 = s.t1 - 0.3, MIN = 1.9, need = ["Thấy", "Hiểu", "Làm", "Cân nhắc", "Hệ quả", "Sửa"], maxN = Math.max(1, Math.floor((a1 - a0) / MIN));
      let use = s.steps.slice(); while (use.length > maxN) { const drop = need.slice().reverse().find((k) => use.some((u) => u.k === k)); use.splice(use.findIndex((u) => u.k === drop), 1); }
      const L = (a1 - a0) / use.length; use.forEach((u, j) => { const html = `<b style="color:#ffb36b;letter-spacing:1px">${u.k.toUpperCase()}</b>&nbsp; ${u.txt}`; chip(html, a0 + j * L, a0 + (j + 1) * L - 0.12); }); }
    else { const ce = Math.min(s.t1 - 0.7, s.t0 + 8, DUR - 3.7); if (s.chip && ce - (s.t0 + 0.3) >= 2.0) chip(s.chip, s.t0 + 0.3, ce); }
  });
  const cap = mkDiv("cap", "", ""); C.forEach((c) => { const d = mkDiv("", "", c.text); cap.appendChild(d); tl.fromTo(d, { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, c.start).fromTo(d, { opacity: 1 }, { opacity: 0, duration: 0.15, immediateRender: false }, c.end + 0.05); });
  if (M.title1) { big(M.title1, 0.8, 3.1, 90); big("<span style='font-size:44px;font-weight:700'>" + M.title2 + "</span>", 1.4, 3.1, 190); }
  else big("PHẦN " + M.part + " · " + M.title, 0.6, 5, 110);
  const src = mkDiv("src", "", M.source || "Mô phỏng minh họa", { position: "absolute", left: "0", right: "0", top: "260px", textAlign: "center", fontSize: "34px", color: "#fff", zIndex: 45, opacity: 0 });
  big(M.next || "", DUR - 3.4, DUR - 0.6, 120); tl.fromTo(src, { opacity: 0 }, { opacity: 1, duration: 0.5, immediateRender: false }, DUR - 3.4).fromTo(src, { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, DUR - 0.6);
  tl.fromTo(fade, { opacity: 0 }, { opacity: 1, duration: 0.5, immediateRender: false }, DUR - 0.5);
  tl.set({}, {}, DUR);
  G._p.apply();
})();
