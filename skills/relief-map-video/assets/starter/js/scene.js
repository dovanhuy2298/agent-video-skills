/* Scene bản đồ 3D lịch sử. Toàn bộ hình là HÀM THUẦN của thời gian t (giây):
   không timer, không Math.random, không wall-clock -> seek tới đâu render đúng tới đó.
   Đọc window.SCENARIO, window.TILES (assets/tiles/meta.js), window.OSM (tùy chọn). */
(function () {
  var S = window.SCENARIO, T = window.TILES, OSM = window.OSM || { water: [], roads: [] };
  var W = S.width, H = S.height, TS = 256;
  var UW = S.uiWidth || W, UH = Math.round(UW * H / W), UK = W / UW; // UI (chữ/SVG) thiết kế ở UW, tự phóng lên W
  var root = document.getElementById("root");

  // ---------- tiện ích ----------
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  var EASE = {
    linear: function (k) { return k; },
    inOut: function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; },
    out: function (k) { return 1 - Math.pow(1 - k, 3); },
    in: function (k) { return k * k * k; },
    outBack: function (k) { var c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  };
  function vis(t, from, to, fade) { // 0..1 mờ vào/ra quanh [from,to]
    fade = fade == null ? 0.45 : fade;
    if (to == null) to = 1e9;
    return clamp((t - from) / fade, 0, 1) * clamp((to - t) / fade, 0, 1);
  }
  var Z2 = Math.pow(2, T.z);
  function mercPx(lon, lat) { // px toàn cầu ở zoom T.z
    var r = lat * Math.PI / 180;
    return [((lon + 180) / 360) * TS * Z2, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * TS * Z2];
  }
  var GW = (T.x1 - T.x0 + 1) * TS, GH = (T.y1 - T.y0 + 1) * TS;
  var ox = T.x0 * TS, oy = T.y0 * TS;
  var latMid = (T.bbox[1] + T.bbox[3]) / 2;
  var mpp = 156543.03392 * Math.cos(latMid * Math.PI / 180) / Z2; // mét / px
  var EXAG = (S.terrain && S.terrain.exaggeration) || 2;
  var RELIEF = !!(S.terrain && S.terrain.style === "relief"); // chế độ bản đồ nổi khối 2.5D (mặt gần phẳng)
  var FLAT = RELIEF ? (S.terrain.flat == null ? 0.25 : S.terrain.flat) : 1; // hệ số độ cao thật của lưới
  var hscale = EXAG / mpp * FLAT; // mét độ cao -> đơn vị thế giới (1 đv = 1 px)
  function toWorld(lon, lat) { var p = mercPx(lon, lat); return [p[0] - ox - GW / 2, p[1] - oy - GH / 2]; }

  // ---------- trạng thái ----------
  var ready = false, heights, renderer, scene, camera, mesh, scorchMesh, flagEls = [];
  var svg, gRings, gRoutes, gBase, vigEl, dimEl, grainEl, clockEl, creditEl;
  var heightCanvas, reliefMat;

  // ---------- 1. ghép ô độ cao ----------
  function readHeights() {
    var c = document.createElement("canvas"); c.width = GW; c.height = GH;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    var imgs = document.querySelectorAll("img.tile");
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      ctx.drawImage(im, (+im.dataset.x - T.x0) * TS, (+im.dataset.y - T.y0) * TS);
    }
    heightCanvas = c; // giữ lại để shader relief đọc trực tiếp (mã hóa Terrarium)
    var d = ctx.getImageData(0, 0, GW, GH).data, h = new Float32Array(GW * GH);
    for (var p = 0, j = 0; p < h.length; p++, j += 4) h[p] = d[j] * 256 + d[j + 1] + d[j + 2] / 256 - 32768;
    return h;
  }
  function hAt(px, py) { // độ cao (m) bilinear tại px ảnh
    px = clamp(px, 0, GW - 1.001); py = clamp(py, 0, GH - 1.001);
    var x = px | 0, y = py | 0, fx = px - x, fy = py - y, i = y * GW + x;
    var a = heights[i], b = heights[i + 1], c = heights[i + GW], d = heights[i + GW + 1];
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  }
  function groundY(lon, lat) {
    var w = toWorld(lon, lat);
    return Math.max(0, hAt(w[0] + GW / 2, w[1] + GH / 2)) * hscale;
  }

  // ---------- 2. nướng albedo (màu độ cao + bóng đồi + rừng + sông/đường) ----------
  var DEFAULT_PAL = [[0, "#6f7a44"], [150, "#7d8a3e"], [400, "#6a7436"], [800, "#5a5a3a"], [1200, "#7a6a50"], [1800, "#a08a68"]];
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function ramp(stops, m) {
    if (m <= stops[0][0]) return stops[0][2];
    for (var i = 1; i < stops.length; i++) if (m <= stops[i][0]) {
      var k = (m - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]), a = stops[i - 1][2], b = stops[i][2];
      return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
    }
    return stops[stops.length - 1][2];
  }
  function noiseField(seed, w, h, cell) { // value noise nhiều octave, seed cố định
    var out = new Float32Array(w * h), amp = 1, tot = 0;
    for (var o = 0; o < 4; o++) {
      var cw = Math.ceil(w / cell) + 2, ch = Math.ceil(h / cell) + 2, r = rng(seed + o * 101), g = new Float32Array(cw * ch);
      for (var i = 0; i < g.length; i++) g[i] = r();
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        var gx = x / cell, gy = y / cell, x0 = gx | 0, y0 = gy | 0, fx = gx - x0, fy = gy - y0;
        fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        var v = lerp(lerp(g[y0 * cw + x0], g[y0 * cw + x0 + 1], fx), lerp(g[(y0 + 1) * cw + x0], g[(y0 + 1) * cw + x0 + 1], fx), fy);
        out[y * w + x] += v * amp;
      }
      tot += amp; amp *= 0.5; cell = Math.max(2, cell / 2);
    }
    for (var q = 0; q < out.length; q++) out[q] /= tot;
    return out;
  }
  function bakeAlbedo() {
    var pal = ((S.terrain && S.terrain.palette) || DEFAULT_PAL).map(function (s) { return [s[0], s[1], hex(s[1])]; });
    var water = hex((S.terrain && S.terrain.water) || "#2f4a52");
    var c = document.createElement("canvas"); c.width = GW; c.height = GH;
    var ctx = c.getContext("2d"), img = ctx.createImageData(GW, GH), d = img.data;
    var forest = noiseField(S.seed || 42, GW, GH, 6), blotch = noiseField((S.seed || 42) + 7, GW, GH, 40);
    var az = 315 * Math.PI / 180, alt = 38 * Math.PI / 180, ze = (S.terrain && S.terrain.shadeExag) || 3.2;
    var lx = Math.cos(alt) * Math.sin(az), ly = Math.cos(alt) * Math.cos(az), lz = Math.sin(alt);
    var cellM = mpp;
    for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++) {
      var i = y * GW + x, hh = heights[i];
      var xl = heights[y * GW + Math.max(0, x - 1)], xr = heights[y * GW + Math.min(GW - 1, x + 1)];
      var yu = heights[Math.max(0, y - 1) * GW + x], yd = heights[Math.min(GH - 1, y + 1) * GW + x];
      var dzdx = (xr - xl) / (2 * cellM) * ze, dzdy = (yd - yu) / (2 * cellM) * ze;
      var nl = Math.sqrt(dzdx * dzdx + dzdy * dzdy + 1);
      var shade = clamp((-dzdx * lx + dzdy * ly + lz) / nl, 0, 1); // 0..1
      var land = clamp(hh / 6, 0, 1); land = land * land * (3 - 2 * land); // bờ biển mềm, không răng cưa
      var lc = ramp(pal, Math.max(hh, 0)), col = [lerp(water[0], lc[0], land), lerp(water[1], lc[1], land), lerp(water[2], lc[2], land)];
      var f = forest[i], b = blotch[i];
      var tex = 1 + land * ((0.78 + 0.42 * f) * (0.9 + 0.2 * b) - 1); // lốm đốm tán rừng
      var k = (0.50 + 0.85 * shade) * tex;
      var o = i * 4;
      d[o] = clamp(col[0] * k, 0, 255); d[o + 1] = clamp(col[1] * k, 0, 255); d[o + 2] = clamp(col[2] * k, 0, 255); d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    function line(pts, color, wpx, alpha) {
      ctx.beginPath();
      for (var i = 0; i < pts.length; i++) { var p = mercPx(pts[i][0], pts[i][1]); if (i) ctx.lineTo(p[0] - ox, p[1] - oy); else ctx.moveTo(p[0] - ox, p[1] - oy); }
      ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = wpx; ctx.lineJoin = "round"; ctx.stroke(); ctx.globalAlpha = 1;
    }
    ctx.lineCap = "round";
    OSM.water.forEach(function (l) { line(l, "#9fb7b8", 1.6, .55); });
    OSM.roads.forEach(function (l) { line(l, "#d9cfb0", 1.2, .6); });
    return c;
  }
  function bakeScorch() { // vết bom/cháy: đốm tối quanh các điểm
    var sc = S.scorch; if (!sc) return null;
    var c = document.createElement("canvas"); c.width = GW; c.height = GH;
    var ctx = c.getContext("2d"), r = rng((S.seed || 42) + 99);
    (sc.areas || []).forEach(function (a) {
      var w = toWorld(a.lon, a.lat), cx = w[0] + GW / 2, cy = w[1] + GH / 2, rad = a.radiusKm * 1000 / mpp;
      for (var i = 0; i < (a.count || 260); i++) {
        var ang = r() * 6.2832, dist = Math.sqrt(r()) * rad, x = cx + Math.cos(ang) * dist, y = cy + Math.sin(ang) * dist, s = 2 + r() * 7;
        var g = ctx.createRadialGradient(x, y, 0, x, y, s);
        g.addColorStop(0, "rgba(20,15,10," + (0.45 + r() * 0.35) + ")"); g.addColorStop(1, "rgba(20,15,10,0)");
        ctx.fillStyle = g; ctx.fillRect(x - s, y - s, s * 2, s * 2);
      }
    });
    return c;
  }

  // Relief shader: bóng đồi 4 hướng, màu độ cao, đường đồng mức, nhiễu chi tiết, sương giấy, TẤT CẢ tính trên từng pixel màn hình
  // -> luôn nét ở mọi mức zoom (khác với nướng texture rồi phóng to).
  function reliefMaterial() {
    var T2 = S.terrain, NL = String.fromCharCode(10);
    var ht = new THREE.CanvasTexture(heightCanvas);
    ht.minFilter = ht.magFilter = THREE.NearestFilter; ht.generateMipmaps = false; ht.flipY = true;
    var pal = (T2.reliefPalette || [[0, "#4f9140"], [150, "#6fa843"], [400, "#b9b04c"], [700, "#b07f40"], [1100, "#80512f"], [1600, "#f0e6d6"]]).slice(0, 6); // palette "vivid" đậm, đã chọn
    while (pal.length < 6) pal.push(pal[pal.length - 1]);
    function v3(h) { var c = hex(h); return new THREE.Vector3(c[0] / 255, c[1] / 255, c[2] / 255); }
    var haze = (S.look && S.look.haze) || "#e6dcc2";
    var fs = ["precision highp float;",
      "uniform sampler2D hmap; uniform vec2 gsize; uniform float coastR, mpp, ze, cStep, cStrong, cAlpha, detailAmt, fogNear, fogFar;",
      "uniform vec3 stopsCol[6]; uniform float stopsH[6]; uniform vec3 seaCol, fogCol;",
      "varying vec2 vUv; varying float vDepth;",
      "float texH(vec2 ip) { vec2 uv = vec2((ip.x + 0.5) / gsize.x, 1.0 - (ip.y + 0.5) / gsize.y); vec3 c = texture2D(hmap, uv).rgb * 255.0; return c.r * 256.0 + c.g + c.b / 256.0 - 32768.0; }",
      "float H(vec2 p) { vec2 q = p - 0.5; vec2 f = floor(q); vec2 w = q - f; return mix(mix(texH(f), texH(f + vec2(1.0, 0.0)), w.x), mix(texH(f + vec2(0.0, 1.0)), texH(f + vec2(1.0, 1.0)), w.x), w.y); }",
      "float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
      "float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }",
      "float HD(vec2 p) { return H(p) + detailAmt * ((vn(p * 0.55) - 0.5) * 5.0 + (vn(p * 1.15) - 0.5) * 2.4 + (vn(p * 2.3) - 0.5) * 1.3); }",
      "vec3 tint(float m) { vec3 c = stopsCol[0]; for (int i = 1; i < 6; i++) { if (m > stopsH[i - 1]) { float k = clamp((m - stopsH[i - 1]) / max(stopsH[i] - stopsH[i - 1], 1.0), 0.0, 1.0); c = mix(stopsCol[i - 1], stopsCol[i], k); } } return c; }",
      "float cline(float h, float step) { float x = h / step; float w = max(fwidth(x), 1e-5); float d = abs(fract(x - 0.5) - 0.5) / (w * 1.2); return (1.0 - clamp(d, 0.0, 1.0)) * (1.0 - smoothstep(0.12, 0.4, w)); }",
      "void main() {",
      "  vec2 p = vec2(vUv.x * gsize.x, (1.0 - vUv.y) * gsize.y);",
      "  float h = H(p); float e = 1.0;",
      "  float dzdx = (HD(p + vec2(e, 0.0)) - HD(p - vec2(e, 0.0))) / (2.0 * e * mpp) * ze;",
      "  float dzdy = (HD(p + vec2(0.0, e)) - HD(p - vec2(0.0, e))) / (2.0 * e * mpp) * ze;",
      "  float nl = sqrt(dzdx * dzdx + dzdy * dzdy + 1.0);",
      "  float alt = 0.7330; float ca = cos(alt); float sa = sin(alt); float sh = 0.0;",
      "  float az[4]; az[0] = 3.9270; az[1] = 4.7124; az[2] = 5.4978; az[3] = 6.2832; float wt[4]; wt[0] = 0.1; wt[1] = 0.3; wt[2] = 0.4; wt[3] = 0.2;",
      "  for (int i = 0; i < 4; i++) { float lx = ca * sin(az[i]); float ly = ca * cos(az[i]); sh += wt[i] * max(0.0, (-dzdx * lx + dzdy * ly + sa) / nl); }",
      "  float hm = (H(p + vec2(coastR, 0.0)) + H(p - vec2(coastR, 0.0)) + H(p + vec2(0.0, coastR)) + H(p - vec2(0.0, coastR))) * 0.25; float land = clamp((max(h, hm) - 0.5) / 2.0, 0.0, 1.0);",
      "  vec3 col = mix(seaCol, tint(max(h, 0.0)), land);",
      "  float k = mix(0.97, 0.35 + 0.95 * sh, land);",
      "  float lines = max(cline(h, cStep) * 0.17, cline(h, cStrong) * 0.34) * step(1.0, h);",
      "  k *= 1.0 - cAlpha * lines;",
      "  float n = 0.975 + 0.05 * hash(gl_FragCoord.xy);",
      "  vec3 outc = col * k * n;",
      "  float f = smoothstep(fogNear, fogFar, vDepth);",
      "  gl_FragColor = vec4(mix(outc, fogCol, f), 1.0);",
      "}"].join(NL);
    var vs = ["varying vec2 vUv; varying float vDepth;",
      "void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }"].join(NL);
    reliefMat = new THREE.ShaderMaterial({
      vertexShader: vs, fragmentShader: fs,
      uniforms: {
        hmap: { value: ht }, coastR: { value: T2.coastSmooth || 0 }, gsize: { value: new THREE.Vector2(GW, GH) }, mpp: { value: mpp }, ze: { value: T2.shadeExag || 2.6 },
        cStep: { value: T2.contourStep || 100 }, cStrong: { value: T2.contourStrong || 500 }, cAlpha: { value: T2.contourAlpha == null ? 1 : T2.contourAlpha },
        detailAmt: { value: T2.detail == null ? 1 : T2.detail }, fogNear: { value: 1e9 }, fogFar: { value: 2e9 },
        stopsCol: { value: pal.map(function (q) { return v3(q[1]); }) }, stopsH: { value: pal.map(function (q) { return q[0]; }) },
        seaCol: { value: v3(T2.water || "#5f9fc4") }, fogCol: { value: v3(haze) }
      }
    });
    return reliefMat;
  }

  // ---------- 3. dựng three.js ----------
  function buildScene() {
    var cv = document.createElement("canvas"); cv.id = "gl"; cv.width = W; cv.height = H;
    cv.style.cssText = "position:absolute;left:0;top:0;width:" + W + "px;height:" + H + "px";
    root.insertBefore(cv, root.firstChild); if (RELIEF) root.classList.add("relief");
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H, false); renderer.setPixelRatio(1);
    scene = new THREE.Scene();
    var haze = (S.look && S.look.haze) || "#1b1d16";
    scene.background = new THREE.Color(haze);
    scene.fog = new THREE.Fog(haze, 1, 2); // chỉnh mỗi khung theo khoảng cách camera
    camera = new THREE.PerspectiveCamera((S.look && S.look.fov) || 38, W / H, 5, 20000);

    var segX = Math.min(GW - 1, (S.terrain && S.terrain.meshSegments) || 1000), segY = Math.round(segX * GH / GW);
    var g = new THREE.PlaneGeometry(GW, GH, segX, segY); g.rotateX(-Math.PI / 2);
    var pos = g.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var px = pos.getX(i) + GW / 2, py = pos.getZ(i) + GH / 2;
      pos.setY(i, Math.max(0, hAt(px, py)) * hscale);
    }
    g.computeVertexNormals();
    var mat;
    if (RELIEF) mat = reliefMaterial();
    else {
      var tex = new THREE.CanvasTexture(bakeAlbedo()); tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex.encoding = THREE.sRGBEncoding;
      mat = new THREE.MeshBasicMaterial({ map: tex });
    }
    if (!RELIEF) mat.onBeforeCompile = function (sh) { // chi tiết mịn tiling nhân lên albedo -> bề mặt không bị "bôi sáp" khi camera sát
      sh.uniforms.detail = { value: detailTex() };
      sh.uniforms.dScale = { value: new THREE.Vector2(GW / 34, GH / 34) };
      sh.uniforms.dScale2 = { value: new THREE.Vector2(GW / 7, GH / 7) };
      var NL = String.fromCharCode(10);
      sh.fragmentShader = ["uniform sampler2D detail; uniform vec2 dScale; uniform vec2 dScale2;", sh.fragmentShader].join(NL).replace("#include <map_fragment>",
        ["#include <map_fragment>",
         "float d1 = texture2D(detail, vUv * dScale).r; float d2 = texture2D(detail, vUv * dScale2 + 0.37).g;",
         "diffuseColor.rgb *= (0.62 + 0.76 * d1) * (0.8 + 0.4 * d2);"].join(NL));
    };
    mesh = new THREE.Mesh(g, mat);
    scene.add(mesh);
    var sc = bakeScorch();
    if (sc) {
      var t2 = new THREE.CanvasTexture(sc);
      scorchMesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t2, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      scene.add(scorchMesh);
    }
  }

  function detailTex() { // 512x512 nhiễu seed cố định, kênh R thô, kênh G mịn
    var n = 512, c = document.createElement("canvas"); c.width = c.height = n;
    var cx = c.getContext("2d"), im = cx.createImageData(n, n), r = rng(2024);
    var a = new Float32Array(n * n), b = new Float32Array(n * n);
    for (var i = 0; i < a.length; i++) { a[i] = r(); b[i] = r(); }
    function blur(src, rad) { var o = new Float32Array(src.length); for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var t = 0, k = 0; for (var dy = -rad; dy <= rad; dy++) for (var dx = -rad; dx <= rad; dx++) { t += src[((y + dy + n) % n) * n + ((x + dx + n) % n)]; k++; } o[y * n + x] = t / k; } return o; }
    var a1 = blur(a, 2), a2 = blur(a, 5), b1 = blur(b, 1);
    for (var j = 0; j < a.length; j++) {
      var v1 = clamp(0.5 + (a1[j] - a2[j]) * 7, 0, 1), v2 = clamp(0.5 + (b[j] - b1[j]) * 3.2, 0, 1);
      im.data[j * 4] = v1 * 255; im.data[j * 4 + 1] = v2 * 255; im.data[j * 4 + 2] = 128; im.data[j * 4 + 3] = 255;
    }
    cx.putImageData(im, 0, 0);
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
  }

  // ---------- 4. lớp phủ DOM/SVG ----------
  var NS = "http://www.w3.org/2000/svg";
  var ui; // lớp giao diện, scale UK
  function el(tag, cls, parent, css) { var e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; (parent || ui).appendChild(e); return e; }
  function sv(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; }
  var EMBLEMS = {
    "stripes-star": '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#f4f4f4"/><g fill="#b22234"><rect y="0" width="36" height="3.4"/><rect y="6.8" width="36" height="3.4"/><rect y="13.7" width="36" height="3.4"/><rect y="20.5" width="36" height="3.5"/></g><rect width="16" height="13" fill="#3c3b6e"/><g fill="#fff"><circle cx="4" cy="3.5" r="1"/><circle cx="8" cy="3.5" r="1"/><circle cx="12" cy="3.5" r="1"/><circle cx="6" cy="7" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="4" cy="10.2" r="1"/><circle cx="8" cy="10.2" r="1"/><circle cx="12" cy="10.2" r="1"/></g></svg>',
    "red-star": '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#c4161c"/><polygon fill="#ffd400" points="18,3.2 20.6,10.6 28.4,10.6 22.1,15 24.5,22 18,17.7 11.5,22 13.9,15 7.6,10.6 15.4,10.6"/></svg>',
    "red-banner": '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#b3201f"/><rect x="2" y="2" width="32" height="20" fill="none" stroke="#e8c04a" stroke-width="1.6"/></svg>',
    "yellow-banner": '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#e9b830"/><rect x="2" y="2" width="32" height="20" fill="none" stroke="#2a4a7a" stroke-width="1.6"/></svg>',
    "plain": '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#2b3a4a"/><rect x="3" y="3" width="30" height="18" fill="none" stroke="#efe9d8" stroke-width="2"/></svg>'
  };
  function buildOverlay() {
    ui = document.createElement("div"); ui.id = "ui";
    ui.style.cssText = "position:absolute;left:0;top:0;width:" + UW + "px;height:" + UH + "px;transform-origin:0 0;transform:scale(" + UK + ")";
    root.appendChild(ui);
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + UW + " " + UH); svg.setAttribute("width", UW); svg.setAttribute("height", UH);
    svg.style.cssText = "position:absolute;left:0;top:0;pointer-events:none";
    ui.appendChild(svg);
    var defs = sv("defs", {});
    var f = sv("filter", { id: "glow", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
    sv("feGaussianBlur", { stdDeviation: "5" }, f);
    gBase = sv("g", {}); gRings = sv("g", {}); gRoutes = sv("g", {});

    (S.bases || []).forEach(function (b) { b._el = sv("path", { fill: b.fill || "rgba(90,50,30,.45)", stroke: b.stroke || "rgba(60,30,20,.9)", "stroke-width": 2 }, gBase); });
    (S.routes || []).forEach(function (r) {
      var col = r.color || (r.style === "arrow" ? "#e83a30" : "#f2503f");
      r._pts = densify(r.points, r.stepKm || 0.4);
      r._cum = [0]; // chiều dài tích lũy theo mét thế giới (để cắt theo tiến độ)
      for (var i = 1; i < r._pts.length; i++) r._cum.push(r._cum[i - 1] + Math.hypot(r._pts[i][0] - r._pts[i - 1][0], r._pts[i][1] - r._pts[i - 1][1]));
      if (r.style === "arrow") {
        r._core = sv("path", { fill: "none", stroke: col, "stroke-width": r.width || 9, "stroke-linecap": "butt", "stroke-linejoin": "round" }, gRoutes);
        r._head = sv("polygon", { fill: col }, gRoutes);
      } else {
        r._glow = sv("path", { fill: "none", stroke: col, "stroke-width": 11, opacity: .55, filter: "url(#glow)", "stroke-linecap": "round", "stroke-linejoin": "round" }, gRoutes);
        r._core = sv("path", { fill: "none", stroke: col, "stroke-width": r.width || 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" }, gRoutes);
        r._beads = sv("path", { fill: "none", stroke: "#fff", "stroke-width": (r.width || 4.5) * 0.9, "stroke-linecap": "round", "stroke-dasharray": "0.1 20", "stroke-linejoin": "round" }, gRoutes);
      }
    });
    (S.rings || []).forEach(function (r) {
      r._path = sv("path", { fill: "none", stroke: r.color || "#f1ecdc", "stroke-width": r.width || 7, pathLength: 1, "stroke-linecap": "round" }, gRings);
    });
    (S.markers || []).forEach(function (m) {
      var d = el("div", "mk", null, "position:absolute;left:0;top:0;opacity:0;transform-origin:50% 100%;will-change:transform");
      d.innerHTML = (m.label ? '<div class="mk-label">' + m.label + "</div>" : "") +
        '<div class="mk-flag">' + (EMBLEMS[m.emblem] || EMBLEMS.plain) + "</div>" +
        '<div class="mk-pole"></div><div class="mk-foot"></div>';
      m._el = d;
    });
    (S.places || []).forEach(function (p) { p._el = el("div", "place", null, "position:absolute;left:0;top:0;opacity:0"); p._el.textContent = p.text; if (p.size) p._el.style.fontSize = p.size + "px"; });
    (S.stats || []).forEach(function (s) {
      var d = el("div", "stat", null, "position:absolute;opacity:0;text-align:center;left:" + (s.x == null ? 50 : s.x) + "%;top:" + (s.y == null ? 45 : s.y) + "%");
      d.innerHTML = '<div class="stat-n">' + s.text + '</div><div class="stat-bar"></div><div class="stat-s">' + (s.sub || "") + "</div>";
      s._el = d; s._bar = d.querySelector(".stat-bar");
    });
    (S.cards || []).forEach(function (c) {
      var d = el("div", "card", null, "position:absolute;opacity:0;left:" + c.x + "px;top:" + c.y + "px");
      d.innerHTML = "<b>" + c.title + "</b><i>" + (c.sub || "") + "</i>"; c._el = d;
    });
    (S.callouts || []).forEach(function (c) { // chú thích kéo dây từ điểm bản đồ ra nhãn màn hình
      c._line = sv("line", { stroke: "#f1ecdc", "stroke-width": 2 }, gRings);
      c._el = el("div", "place", null, "position:absolute;opacity:0;white-space:nowrap;font-size:" + (c.size || 20) + "px");
      c._el.textContent = c.text;
    });
    dimEl = el("div", "dim", root, "position:absolute;inset:0;background:#000;opacity:0;pointer-events:none");
    vigEl = el("div", "vig", root, "position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0," + ((S.look && S.look.vignette != null) ? S.look.vignette : 0.38) + ") 100%)");
    grainEl = el("canvas", "grain", root, "position:absolute;inset:0;width:" + W + "px;height:" + H + "px;pointer-events:none;mix-blend-mode:overlay;opacity:" + ((S.look && S.look.grain != null) ? S.look.grain : 0.10) + "");
    grainEl.width = Math.min(W, 960); grainEl.height = Math.round(grainEl.width * H / W); // hạt mịn, không kéo giãn thành đốm
    clockEl = el("div", "clock", null, "position:absolute;right:28px;top:22px;opacity:0");
    if (S.credit) { creditEl = el("div", "credit", null, "position:absolute;left:14px;bottom:8px"); creditEl.textContent = S.credit; }
  }
  var grainFrames = [];
  function makeGrain(ix) {
    if (grainFrames[ix]) return grainFrames[ix];
    var w = grainEl.width, h = grainEl.height, c = document.createElement("canvas"); c.width = w; c.height = h;
    var cx = c.getContext("2d"), im = cx.createImageData(w, h), r = rng(1234 + ix * 77);
    for (var i = 0; i < w * h; i++) { var v = 110 + r() * 60 | 0; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    cx.putImageData(im, 0, 0); return (grainFrames[ix] = c);
  }
  function densify(pts, stepKm) { // [lon,lat]... -> điểm thế giới dày (x,z,groundY)
    var out = [], stepPx = stepKm * 1000 / mpp;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = toWorld(pts[i][0], pts[i][1]), b = toWorld(pts[i + 1][0], pts[i + 1][1]);
      var n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / stepPx));
      for (var k = 0; k < n; k++) { var f = k / n; out.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); }
    }
    var l = toWorld(pts[pts.length - 1][0], pts[pts.length - 1][1]); out.push([l[0], l[1]]);
    out.forEach(function (p) { p[2] = Math.max(0, hAt(p[0] + GW / 2, p[1] + GH / 2)) * hscale; });
    return out;
  }

  // ---------- 5. camera ----------
  function camAt(t) {
    var K = S.camera, i = 0;
    while (i < K.length - 2 && t >= K[i + 1].t) i++;
    var a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    var k = b.t === a.t ? 1 : clamp((t - a.t) / (b.t - a.t), 0, 1);
    k = (EASE[b.ease || "inOut"] || EASE.inOut)(k);
    var dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)); // zoom theo log -> nhịp mượt
    return { lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), dist: dist, heading: lerp(a.heading || 0, b.heading || 0, k), pitch: lerp(a.pitch, b.pitch, k) };
  }
  function placeCamera(t) {
    var c = camAt(t), drift = (S.look && S.look.drift) == null ? 1 : S.look.drift;
    var w = toWorld(c.lon, c.lat), ty = groundY(c.lon, c.lat);
    var d = c.dist * 1000 / mpp, hd = (c.heading + Math.sin(t * 0.21) * 0.8 * drift) * Math.PI / 180, pt = (c.pitch + Math.sin(t * 0.17 + 1) * 0.6 * drift) * Math.PI / 180;
    var hx = Math.sin(hd), hz = -Math.cos(hd);
    camera.position.set(w[0] - hx * d * Math.cos(pt), ty + d * Math.sin(pt), w[1] - hz * d * Math.cos(pt));
    camera.lookAt(w[0], ty, w[1]);
    camera.near = Math.max(2, d * 0.02); camera.far = d * 6 + GW; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    scene.fog.near = d * 1.4; scene.fog.far = d * ((S.look && S.look.fogFar) || 4.2);
    if (reliefMat) { reliefMat.uniforms.fogNear.value = scene.fog.near; reliefMat.uniforms.fogFar.value = scene.fog.far; }
    return d;
  }
  var _v = null;
  function project(x, y, z) { // -> {x,y,s,ok}
    _v = _v || new THREE.Vector3();
    _v.set(x, y, z).project(camera);
    return { x: (_v.x * 0.5 + 0.5) * UW, y: (-_v.y * 0.5 + 0.5) * UH, ok: _v.z < 1 && _v.z > -1 };
  }
  function projLL(lon, lat, lift) { var w = toWorld(lon, lat); return project(w[0], groundY(lon, lat) + (lift || 0), w[1]); }

  // ---------- 6. vẽ một khung ----------
  function renderFrame(t) {
    if (!ready) return;
    var d = placeCamera(t), refD = ((S.camera[0].dist) * 1000 / mpp);
    if (scorchMesh) {
      var sk = S.scorch.keys || [[0, 0], [1e9, 0]], o = sk[0][1];
      for (var i = 1; i < sk.length; i++) if (t >= sk[i - 1][0]) o = t >= sk[i][0] ? sk[i][1] : lerp(sk[i - 1][1], sk[i][1], (t - sk[i - 1][0]) / (sk[i][0] - sk[i - 1][0]));
      scorchMesh.material.opacity = clamp(o, 0, 1);
    }
    renderer.render(scene, camera);

    (S.bases || []).forEach(function (b) {
      var v = vis(t, b.from, b.to, .6), pts = [];
      for (var a = 0; a <= 40; a++) { var an = a / 40 * 6.2832, dx = Math.cos(an) * b.radiusKm * 1000 / mpp, dz = Math.sin(an) * b.radiusKm * 1000 / mpp, w = toWorld(b.lon, b.lat); var p = project(w[0] + dx, groundY(b.lon, b.lat) + 1.5, w[1] + dz); pts.push(p.x.toFixed(1) + "," + p.y.toFixed(1)); }
      b._el.setAttribute("d", "M" + pts.join("L") + "Z"); b._el.setAttribute("opacity", v);
    });
    (S.routes || []).forEach(function (r) {
      var k = clamp((t - r.from) / (r.drawSec || 2), 0, 1); k = EASE.inOut(k);
      var hold = r.to == null ? 1 : vis(t, -1e9, r.to, .5);
      var total = r._cum[r._cum.length - 1], lim = total * k, segs = [], cur = [], last = null, prevLast = null;
      function pushPt(x, y, z) { // điểm ngoài tầm nhìn (sau camera) cắt đoạn, tránh đường bị chiếu ngược
        var q = project(x, y + 2, z);
        if (q.ok) { cur.push(q.x.toFixed(1) + "," + q.y.toFixed(1)); prevLast = last; last = q; } else if (cur.length) { segs.push(cur); cur = []; }
      }
      for (var i = 0; i < r._pts.length; i++) {
        var P = r._pts[i];
        if (r._cum[i] > lim) {
          if (i > 0) { var f = (lim - r._cum[i - 1]) / (r._cum[i] - r._cum[i - 1]), A = r._pts[i - 1]; pushPt(lerp(A[0], P[0], f), lerp(A[2], P[2], f), lerp(A[1], P[1], f)); }
          break;
        }
        pushPt(P[0], P[2], P[1]);
      }
      if (cur.length) segs.push(cur);
      var dd = segs.filter(function (g) { return g.length > 1; }).map(function (g) { return "M" + g.join("L"); }).join(""), vis0 = k > 0 ? hold : 0;
      r._core.setAttribute("d", dd); r._core.setAttribute("opacity", vis0);
      if (r._glow) { r._glow.setAttribute("d", dd); r._glow.setAttribute("opacity", .55 * vis0); }
      if (r._beads) { r._beads.setAttribute("d", dd); r._beads.setAttribute("stroke-dashoffset", (-(t * 28) % 20.1).toFixed(2)); r._beads.setAttribute("opacity", vis0); }
      if (r._head) {
        if (last && prevLast) {
          var ang = Math.atan2(last.y - prevLast.y, last.x - prevLast.x), sz = (r.width || 9) * 2.6, e = [last.x, last.y];
          var hp = [[e[0] + Math.cos(ang) * sz * .9, e[1] + Math.sin(ang) * sz * .9], [e[0] + Math.cos(ang + 2.4) * sz, e[1] + Math.sin(ang + 2.4) * sz], [e[0] + Math.cos(ang - 2.4) * sz, e[1] + Math.sin(ang - 2.4) * sz]];
          r._head.setAttribute("points", hp.map(function (a) { return a[0].toFixed(1) + "," + a[1].toFixed(1); }).join(" "));
        }
        r._head.setAttribute("opacity", vis0 * (k > .98 && last ? 1 : 0));
      }
    });
    (S.rings || []).forEach(function (r) {
      var v = vis(t, r.from, r.to, .5), prog = EASE.out(clamp((t - r.from) / (r.drawSec || 1.1), 0, 1)), pts = [], w = toWorld(r.lon, r.lat), rad = r.radiusKm * 1000 / mpp, gy = groundY(r.lon, r.lat) + 2;
      for (var a = 0; a <= 64; a++) { var an = a / 64 * 6.2832 - 1.5708, p = project(w[0] + Math.cos(an) * rad, gy, w[1] + Math.sin(an) * rad); pts.push(p.x.toFixed(1) + "," + p.y.toFixed(1)); }
      r._path.setAttribute("d", "M" + pts.join("L")); r._path.setAttribute("stroke-dasharray", prog.toFixed(3) + " 1"); r._path.setAttribute("opacity", v);
    });
    (S.markers || []).forEach(function (m) {
      var v = vis(t, m.from, m.to, .4), e = m._el;
      if (v <= 0) { if (e.style.opacity !== "0") e.style.opacity = "0"; return; }
      var p = projLL(m.lon, m.lat, 0), w = toWorld(m.lon, m.lat);
      var cd = camera.position.distanceTo(new THREE.Vector3(w[0], groundY(m.lon, m.lat), w[1]));
      var sc = clamp(Math.pow(refD / cd, 0.55), 0.45, 1.5) * (m.scale || 1);
      var pop = EASE.outBack(clamp((t - m.from) / 0.5, 0, 1)), drop = (1 - EASE.out(clamp((t - m.from) / 0.45, 0, 1))) * -40;
      e.style.opacity = p.ok ? v : 0;
      e.style.transform = "translate(" + (p.x - 24).toFixed(1) + "px," + (p.y - 64 + drop).toFixed(1) + "px) scale(" + (sc * (0.4 + 0.6 * pop)).toFixed(3) + ")";
    });
    (S.places || []).forEach(function (pl) {
      var v = vis(t, pl.from, pl.to, .8), e = pl._el;
      if (v <= 0) { e.style.opacity = "0"; return; }
      var p = projLL(pl.lon, pl.lat, 4), cd = camera.position.distanceTo(new THREE.Vector3(toWorld(pl.lon, pl.lat)[0], 0, toWorld(pl.lon, pl.lat)[1]));
      var sc = clamp(Math.pow(refD / cd, 0.4), 0.6, 1.4);
      e.style.opacity = p.ok ? v : 0;
      e.style.transform = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px) translate(-50%,-50%) scale(" + sc.toFixed(3) + ")";
    });
    (S.stats || []).forEach(function (s) {
      var v = vis(t, s.from, s.to, .5), rise = (1 - EASE.out(clamp((t - s.from) / .6, 0, 1))) * 16;
      s._el.style.opacity = v; s._el.style.transform = "translate(-50%,-50%) translateY(" + rise.toFixed(1) + "px)";
      s._bar.style.transform = "scaleX(" + EASE.out(clamp((t - s.from - .15) / .5, 0, 1)).toFixed(3) + ")";
    });
    (S.cards || []).forEach(function (c) { var v = vis(t, c.from, c.to, .5); c._el.style.opacity = v; c._el.style.transform = "translateY(" + ((1 - EASE.out(clamp((t - c.from) / .5, 0, 1))) * 14).toFixed(1) + "px)"; });
    (S.callouts || []).forEach(function (c) {
      var v = vis(t, c.from, c.to, .5), p = projLL(c.lon, c.lat, 3);
      c._el.style.opacity = v; c._el.style.left = c.x + "px"; c._el.style.top = c.y + "px";
      c._line.setAttribute("x1", p.x.toFixed(1)); c._line.setAttribute("y1", p.y.toFixed(1));
      c._line.setAttribute("x2", (c.x + 6)); c._line.setAttribute("y2", (c.y + 24)); c._line.setAttribute("opacity", v * (EASE.out(clamp((t - c.from) / .5, 0, 1))));
    });
    var dm = 0; (S.dim || []).forEach(function (x) { dm = Math.max(dm, x.amount * vis(t, x.from, x.to, x.fade || .6)); });
    dimEl.style.opacity = dm;
    var cl = (S.clock || []).filter(function (x) { return t >= x.from && t < x.to; })[0];
    if (cl) { clockEl.textContent = cl.text; clockEl.style.opacity = vis(t, cl.from, cl.to, .4); } else clockEl.style.opacity = 0;
    var gi = Math.floor(t * 12) % 6, gc = grainEl.getContext("2d"); gc.drawImage(makeGrain(gi), 0, 0);
  }

  // Công cụ kiểm tra dữ liệu: window.__map.heightAt(lon,lat) -> mét (<=0 là biển). Dùng để chắc điểm route nằm trên đất.
  window.__map = { heightAt: function (lon, lat) { var w = toWorld(lon, lat); return hAt(w[0] + GW / 2, w[1] + GH / 2); } };

  // ---------- 7. khởi động ----------
  function init() {
    heights = readHeights(); buildScene(); buildOverlay(); ready = true; renderFrame(tl.time());
    window.__mapReady = true;
  }
  var tl = window.__mapTL; // tạo inline trong index.html
  tl.to({}, { duration: S.duration, ease: "none", onUpdate: function () { renderFrame(tl.time()); } }, 0);
  window.addEventListener("hf-seek", function (e) { if (e && e.detail && typeof e.detail.time === "number") renderFrame(e.detail.time); });
  if (document.readyState === "complete") init(); else window.addEventListener("load", init);
})();
