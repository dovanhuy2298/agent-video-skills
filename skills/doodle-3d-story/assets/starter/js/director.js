// Đạo diễn: biến "ai làm gì, ở đâu, bao lâu" thành đoạn chuyển động (seg) cho actor.js
// và thành lịch tác động lên môi trường 3D (lều dựng, hố đào, thùng nhấc/đặt) cho scene.js.
// Dùng trực tiếp trong story.js viết tay hoặc qua engine.js (tự biên dịch scenes.json).
//   const D = Director(); D.put("bao","kho_a",0); let t = D.go("bao", 1, "leu1", {gait:"khieng", hold:"crate"}); t = D.act("bao", t, "dat", 1.2, {hold:"crate"});
(function () {
  const WD = window.WORLD, SPEED = { di: 2.4, chay: 5.2, khieng: 2.0, keo: 1.8 };
  const SLOTS = [[0, 0], [-1.6, 0.9], [1.6, 0.9], [-0.9, -1.1], [1.1, -1.2], [-2.8, -0.2], [2.9, -0.1], [0, 2.0], [0, -2.2]]; // ô đứng quanh một điểm
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  window.Director = function () {
    const S = { looks: [[0, "night", 0.1]], cams: [[0, "wide"]], crowdA: [[0, 0.3]], crowdB: [[0, 0.3]], tents: [[0, 6]], pitsAt: 1e9, builds: [], digs: [], items: [], covers: [] };
    window.SCHED = S;
    const st = {}, items = WD.stock.concat(S.items);
    const A = (k) => { const a = Toon.actors.byKey[k]; if (!a) throw new Error("Không có nhân vật: " + k); return a; };
    const state = (k) => st[k] || (st[k] = { pos: [0, 0], dir: 1, dist: 0, hold: "", t: 0, shown: false });
    const pt = (m, i, spread) => { const p = WD.mark(m), o = spread ? SLOTS[i % SLOTS.length] : [0, 0]; return [p[0] + o[0], p[1] + o[1]]; };
    const push = (k, seg) => { const a = A(k), s = state(k); seg.from = seg.from || s.pos.slice(); if (a.segs.length && seg.t0 < a.segs[a.segs.length - 1].t0) seg.t0 = a.segs[a.segs.length - 1].t0; a.segs.push(seg); s.t = seg.t0; return seg; };
    const D = { S, items, state, pt, SLOTS, SPEED };
    // đặt nhân vật xuống (hiện ra) ở điểm, không đi
    D.put = (k, mark, t, o) => { o = o || {}; const s = state(k), pos = pt(mark, o.slot || 0, o.slot != null); s.pos = pos; s.dir = o.dir || s.dir; s.shown = true; if (o.hold != null) s.hold = o.hold; return push(k, { t0: t, from: pos, act: o.act || "dung", hold: s.hold, dir: s.dir, face: o.face || "neu", blend: o.blend != null ? o.blend : 0.02, show: true, adur: o.dur || 1, yaw: o.yaw }); };
    D.hide = (k, t) => { const s = state(k); if (!s.shown) return; s.shown = false; push(k, { t0: t, act: "dung", show: false, dir: s.dir, hold: s.hold, blend: 0.02 }); };
    // đi tới điểm (mark hoặc [x,z]); trả về giờ đến nơi
    D.go = (k, t, target, o) => { o = o || {}; const s = state(k), to = Array.isArray(target) && typeof target[0] === "number" ? target : pt(target, o.slot || 0, o.slot != null), gait = o.gait || "di";
      const len = near(s.pos, to); if (len < 0.15) return t; const dur = len / (o.speed || SPEED[gait] || 2.4), dir = to[0] === s.pos[0] ? s.dir : Math.sign(to[0] - s.pos[0]);
      if (o.hold != null) s.hold = o.hold;
      push(k, { t0: t, from: s.pos.slice(), to, dur, len, dist0: s.dist, gait, act: o.act || "dung", hold: s.hold, dir: o.dirAfter || dir, face: o.face || "neu", yaw: o.yaw, talk: false });
      s.dist += len; s.pos = to.slice(); s.dir = o.dirAfter || dir; return t + dur; };
    // làm việc tại chỗ trong dur giây
    D.act = (k, t, act, dur, o) => { o = o || {}; const s = state(k); const dir = o.dir || s.dir; if (o.hold != null) s.hold = o.hold;
      const seg = push(k, { t0: t, from: s.pos.slice(), act, adur: dur, hold: s.hold, dir, face: o.face || "neu", pick: !!o.pick, put: !!o.put, yaw: o.yaw, blend: o.blend, shiv: o.shiv, jk: o.jk, puff: o.puff });
      s.dir = dir;
      if (act === "nhat" && o.pick) D.pickItem(s.hold, s.pos, t + dur / 2);
      if (act === "nhat" && o.put) { D.dropItem(s.hold, s.pos, dir, t + dur / 2); }
      if (o.put) s.hold = ""; if (o.site && act === "bua") S.builds.push({ site: o.site, t0: t, t1: t + dur }); if (o.site && act === "dao") S.digs.push({ site: o.site, t0: t, t1: t + dur });
      return t + dur; };
    D.pickItem = (type, pos, t) => { const it = items.find((i) => i.type === type && i.tShow <= t && i.tHide > t && near([i.x, i.z], pos) < 4); if (it) it.tHide = t; return !!it; };
    D.dropItem = (type, pos, dir, t) => { if (type === "bundle") { const ds = WD.digSites.map((n) => [n, WD.marks[n]]).find(([, m]) => near([m[0] + 1.3, m[1]], pos) < 4.2); if (ds) { S.covers.push({ site: ds[0], t }); return null; } } const x = pos[0] + dir * 0.95, z = pos[1] - 0.15, stack = items.filter((i) => i.tShow <= t && i.tHide > t && near([i.x, i.z], [x, z]) < 0.7).length;
      const it = { type, x, z, y: stack * 0.56, ry: (items.length % 5) * 0.4, tShow: t, tHide: 1e9 }; items.push(it); S.items.push(it); return it; };
    D.talk = (k, a, b) => A(k).talkWins.push([a, b]);
    D.faceWin = (k, a, b, face) => A(k).faceWins.push([a, b, face]);
    D.look = (t, name, dur) => S.looks.push([t, name, dur == null ? 1.2 : dur]);
    D.cam = (t, key, dur) => S.cams.push([t, key, dur == null ? 1.0 : dur]);
    return D;
  };
})();
