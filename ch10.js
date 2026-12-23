/* 10장 double integral: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 10, Double Integrals: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: x 방향 폭 = 주황 (c.miss), y 방향 폭 = 초록 (c.ok), 높이 f = 파랑 (c.sig), 단면 넓이·polar coordinates의 r = 빨강 (c.fa), 결과 = 검정 (c.ink) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const H2 = w => Math.round(Math.min(420, Math.max(300, w * 0.55)));   // 2D 그림 높이 / 2D figure height
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const F10 = (x, y) => 4 - x * x / 4 - y * y / 2;   // §1, §2, §6의 곡면 / the surface of §1, §2, §6
const lin = (a, b, n) => Array.from({ length: n + 1 }, (_, k) => a + (b - a) * k / n);

/* 바닥의 옅은 축 (그림 뒤로) / faint floor axes kept behind everything */
function ground(S, c, L = [2.5, 2.5, 4.4]) {
  const g = { color: c.line, lw: 1, bias: -50 };
  S.curve([[0, 0, 0], [L[0], 0, 0]], g); S.curve([[0, 0, 0], [0, L[1], 0]], g); S.curve([[0, 0, 0], [0, 0, L[2]]], g);
  S.label([L[0], 0, 0], "x", { color: c.muted, it: true, size: 12, dx: -2, dy: 14, w: "500" });
  S.label([0, L[1], 0], "y", { color: c.muted, it: true, size: 12, dx: 4, dy: 4, w: "500" });
}
/* x = x0에서 자른 단면 (빨간 다각형) / the slice cut at x = x0 (a red polygon) */
function sliceX(x0, k = 24) { return [[x0, 0, 0]].concat(lin(0, 2, k).map(y => [x0, y, F10(x0, y)]), [[x0, 2, 0]]); }
function sliceY(y0, k = 24) { return [[0, y0, 0]].concat(lin(0, 2, k).map(x => [x, y0, F10(x, y0)]), [[2, y0, 0]]); }

/* ---------- §1 기둥으로 쌓은 부피 / volume from columns ---------- */
(function () {
  let m = 4, n = 4, samp = "mid";
  const OFF = { mid: 0.5, ll: 0, ur: 1 };
  const f = fig3("cv1", H3, (S, c) => {
    S.axes({ x: [0, 2.7], y: [0, 2.7], z: [0, 4.7], ticks: 1 });
    const hx = 2 / m, hy = 2 / n, o = OFF[samp];
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      const xs = (i + o) * hx, ys = (j + o) * hy, h = F10(xs, ys);
      S.box([i * hx, j * hy, 0], [(i + 1) * hx, (j + 1) * hy, h], { color: c.sig, alpha: 0.9, stroke: c.bg, lw: 0.7 });
      if (m * n <= 49) S.point([xs, ys, h], { r: 2.8, fill: c.fa, stroke: c.bg, bias: 0.03 });
    }
    S.surface(F10, [0, 2], [0, 2], { n: 20, color: c.muted, alpha: 0.16, mesh: 4, shade: false, meshAlpha: 0.75 });
    S.label([0, 2, F10(0, 2)], "z = f(x, y)", { color: c.muted, size: 12, dx: 8, dy: -8 });
  }, { az: 45, el: 27, range: 2.85, center: [1.0, 1.0, 1.75] });
  function upd() {
    const hx = 2 / m, hy = 2 / n, o = OFF[samp];
    let s = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) s += F10((i + o) * hx, (j + o) * hy);
    s *= hx * hy;
    const nm = { mid: tr("중점", "midpoint"), ll: tr("왼쪽 아래 모서리", "lower-left corner"), ur: tr("오른쪽 위 모서리", "upper-right corner") }[samp];
    setText("r1", tr(
      `m × n = ${m} × ${n} = ${m * n}칸 · Δx${eqT(hx, 4)}${fx(hx, 4)}, Δy${eqT(hy, 4)}${fx(hy, 4)}, ΔA${eqT(hx * hy, 4)}${fx(hx * hy, 4)} · sample point = ${nm} (빨간 점)\n합 Σ f ΔA${eqT(s, 5)}${fx(s, 5)} · 참 부피 12 · 오차 ${s >= 12 ? "+" : "−"}${fx(Math.abs(s - 12), 5)}`,
      `m × n = ${m} × ${n} = ${m * n} cells · Δx${eqT(hx, 4)}${fx(hx, 4)}, Δy${eqT(hy, 4)}${fx(hy, 4)}, ΔA${eqT(hx * hy, 4)}${fx(hx * hy, 4)} · sample = ${nm} (red dots)\nsum Σ f ΔA${eqT(s, 5)}${fx(s, 5)} · true volume 12 · error ${s >= 12 ? "+" : "−"}${fx(Math.abs(s - 12), 5)}`));
    f.repaint();
  }
  bindRange("i1m", "o1m", v => String(v), v => { m = v; upd(); });
  bindRange("i1n", "o1n", v => String(v), v => { n = v; upd(); });
  bindSeg("i1s", v => { samp = v; upd(); });
  upd();
})();

/* ---------- §2 Fubini 유도 그림 / Fubini derivation figure ---------- */
(function () {
  const N = 4, h = 2 / N, I = 1, xi = (I + 0.5) * h;   // 강조하는 줄 i = 1 (x = 0.75) / the highlighted row i = 1 (x = 0.75)
  const opt = { az: 45, el: 25, range: 2.5, center: [1.0, 1.0, 1.6], hint: false };
  const cols = (S, c, hl, alphaOff = 0.13) => {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const on = hl === null || hl === i, z = F10((i + 0.5) * h, (j + 0.5) * h);
      S.box([i * h, j * h, 0], [(i + 1) * h, (j + 1) * h, z], { color: c.sig, alpha: on ? 0.9 : alphaOff, stroke: on ? c.bg : null, lw: 0.7 });
    }
  };
  const fa = fig3("d2a", HS, (S, c) => { ground(S, c); cols(S, c, null); }, opt);
  const fb = fig3("d2b", HS, (S, c) => {
    ground(S, c); cols(S, c, I);
    S.label([xi, -0.2, 0], "x_i", { color: c.miss, size: 12, dx: -18, dy: 16 });
    S.arrow([I * h, -0.2, 0], [(I + 1) * h, -0.2, 0], { color: c.miss, lw: 2, head: 6 });
  }, opt);
  const fc = fig3("d2c", HS, (S, c) => {
    ground(S, c); cols(S, c, I, 0.07);
    [I * h, (I + 1) * h].forEach(x0 => S.curve(sliceX(x0, 16), { color: c.fa, lw: 1.1, dash: [3, 3], alpha: 0.7 }));
    S.poly(sliceX(xi), { fill: c.fa, alpha: 0.72, shade: false, bias: 0.4 });
    S.curve(sliceX(xi), { color: c.fa, lw: 2, bias: 0.45 });
    S.label([xi, 1, 1.6], "A(x_i)", { color: c.fa, size: 12.5, w: "700", dx: 6 });
    S.arrow([I * h, -0.18, 0], [(I + 1) * h, -0.18, 0], { color: c.miss, lw: 2, head: 6 });
    S.label([xi, -0.18, 0], "Δx", { color: c.miss, size: 12, dx: -22, dy: 16 });
  }, opt);
  const fd = fig3("d2d", HS, (S, c) => {
    ground(S, c);
    S.surface(F10, [0, 2], [0, 2], { n: 12, color: c.muted, alpha: 0.12, mesh: 3, shade: false });
    lin(0.125, 1.875, 7).forEach(x0 => { S.poly(sliceX(x0, 16), { fill: c.fa, alpha: 0.32, shade: false }); S.curve(sliceX(x0, 16), { color: c.fa, lw: 1.2 }); });
    S.text2d(S.v.w - 10, 20, "∫ A(x) dx", { color: c.fa, size: 13, w: "700", align: "right" });
  }, opt);
  link3([fa, fb, fc, fd]);
})();

/* ---------- §2 단면이 쓸고 지나가며 쌓는 부피 / a slice sweeping out the volume ---------- */
(function () {
  let t = 0.8, dir = "x";
  const Ax = s => 20 / 3 - s * s / 2, By = s => 22 / 3 - s * s;           // 단면 넓이 / slice areas
  const cumA = s => 20 * s / 3 - s ** 3 / 6, cumB = s => 22 * s / 3 - s ** 3 / 3;   // 지금까지 쌓인 부피 / volume so far
  const f = fig3("cv2", H3, (S, c) => {
    S.axes({ x: [0, 2.7], y: [0, 2.7], z: [0, 4.7], ticks: 1 });
    const done = { color: c.sig, alpha: 0.82, mesh: 4 }, rest = { color: c.muted, alpha: 0.14, mesh: 4, shade: false };
    if (dir === "x") {
      if (t > 0.02) S.surface(F10, [0, t], [0, 2], { ...done, nx: Math.max(2, Math.round(t * 9)), ny: 14 });
      if (t < 1.98) S.surface(F10, [t, 2], [0, 2], { ...rest, nx: Math.max(2, Math.round((2 - t) * 9)), ny: 14 });
      if (t > 0.02) [0, 2].forEach(y0 => S.poly([[0, y0, 0], [t, y0, 0]].concat(lin(t, 0, 8).map(x => [x, y0, F10(x, y0)])), { fill: c.sig, alpha: 0.5, shade: false }));
      const sl = sliceX(t);
      S.poly(sl, { fill: c.fa, alpha: 0.78, shade: false, bias: 0.3 }); S.curve(sl, { color: c.fa, lw: 2.2, bias: 0.35 });
      S.label([t, 1, F10(t, 1) * 0.5], "A(x)", { color: c.fa, size: 13, w: "700", dx: 8 });
    } else {
      if (t > 0.02) S.surface(F10, [0, 2], [0, t], { ...done, ny: Math.max(2, Math.round(t * 9)), nx: 14 });
      if (t < 1.98) S.surface(F10, [0, 2], [t, 2], { ...rest, ny: Math.max(2, Math.round((2 - t) * 9)), nx: 14 });
      if (t > 0.02) [0, 2].forEach(x0 => S.poly([[x0, 0, 0], [x0, t, 0]].concat(lin(t, 0, 8).map(y => [x0, y, F10(x0, y)])), { fill: c.sig, alpha: 0.5, shade: false }));
      const sl = sliceY(t);
      S.poly(sl, { fill: c.fa, alpha: 0.78, shade: false, bias: 0.3 }); S.curve(sl, { color: c.fa, lw: 2.2, bias: 0.35 });
      S.label([1, t, F10(1, t) * 0.5], "B(y)", { color: c.fa, size: 13, w: "700", dx: 8 });
    }
  }, { az: 45, el: 25, range: 2.85, center: [1.0, 1.0, 1.7] });
  const g = fig("cv2b", w => Math.round(Math.min(230, Math.max(180, w * 0.3))), (ctx, w, hh, c) => {
    const F = dir === "x" ? Ax : By, nm = dir === "x" ? "A(x)" : "B(y)";
    const box = { l: 50, t: 22, w: Math.max(120, w - 80), h: hh - 58 };
    const { X, Y } = axes(ctx, c, box, [0, 2], [0, 8], { xt: [0, 0.5, 1, 1.5, 2], yt: [0, 2, 4, 6, 8], xlabel: dir, ylabel: tr("단면 넓이 ", "slice area ") + nm });
    const pts = lin(0, 2, 60).map(s => [X(s), Y(F(s))]);
    const sh = lin(0, t, 40).map(s => [X(s), Y(F(s))]);
    if (t > 0) poly2(ctx, [[X(0), Y(0)]].concat(sh, [[X(t), Y(0)]]), alphac(c.fa, 0.28));
    line(ctx, pts, c.fa, 2.4);
    line(ctx, [[X(t), Y(0)], [X(t), Y(F(t))]], c.fa, 1.4, [4, 3]); dot(ctx, X(t), Y(F(t)), 4.5, c.fa, c.bg);
    const cum = dir === "x" ? cumA(t) : cumB(t);
    txt(ctx, tr(`색칠한 넓이 = 쌓인 부피 ${fx(cum, 3)} / 12`, `shaded area = volume so far ${fx(cum, 3)} / 12`), box.l + box.w, box.t + 4, { color: c.ink, align: "right", size: 12.5, w: "600" });
  });
  function upd() {
    const F = dir === "x" ? Ax : By, cum = dir === "x" ? cumA(t) : cumB(t);
    setText("r2", dir === "x"
      ? tr(`x${eqT(t, 2)}${fx(t, 2)}: A(x) = 20/3 − x²/2${eqT(F(t), 4)}${fx(F(t), 4)} · 지금까지 쌓인 부피 ∫₀ˣ A${eqT(cum, 4)}${fx(cum, 4)} · 끝까지 12`, `x${eqT(t, 2)}${fx(t, 2)}: A(x) = 20/3 − x²/2${eqT(F(t), 4)}${fx(F(t), 4)} · volume so far ∫₀ˣ A${eqT(cum, 4)}${fx(cum, 4)} · all the way 12`)
      : tr(`y${eqT(t, 2)}${fx(t, 2)}: B(y) = 22/3 − y²${eqT(F(t), 4)}${fx(F(t), 4)} · 지금까지 쌓인 부피 ∫₀ʸ B${eqT(cum, 4)}${fx(cum, 4)} · 끝까지 12`, `y${eqT(t, 2)}${fx(t, 2)}: B(y) = 22/3 − y²${eqT(F(t), 4)}${fx(F(t), 4)} · volume so far ∫₀ʸ B${eqT(cum, 4)}${fx(cum, 4)} · all the way 12`));
    f.repaint(); paint(g);
  }
  bindSeg("i2d", v => { dir = v; upd(); });
  bindRange("i2t", "o2t", v => fx(v, 2), v => { t = v; upd(); });
  upd();
})();

/* ---------- §3 type I·II 영역과 띠 / type I and II regions with strips ---------- */
(function () {
  let reg = 0, strip = "v", t = 0.6;
  const sq = Math.sqrt;
  const R = [
    { win: [[-0.7, 2.9], [-0.6, 4.6]], a: 0, b: 2, g1: x => x * x, g2: x => 2 * x, c: 0, d: 4, h1: y => y / 2, h2: y => sq(y),
      curves: [{ f: x => x * x, x: [-0.4, 2.12], name: "y = x²", at: 2.05, dx: 8, dy: 4 }, { f: x => 2 * x, x: [-0.25, 2.25], name: "y = 2x", at: 1.0, dx: -52, dy: -4 }],
      gname: ["x²", "2x"], hname: ["y/2", "√y"], I: "0 ≤ x ≤ 2, x² ≤ y ≤ 2x", II: "0 ≤ y ≤ 4, y/2 ≤ x ≤ √y", intI: "∫₀² ∫ from x² to 2x … dy dx", intII: "∫₀⁴ ∫ from y/2 to √y … dx dy" },
    { win: [[-0.6, 2.7], [-0.6, 2.7]], a: 0, b: 2, g1: () => 0, g2: x => sq(Math.max(0, 4 - x * x)), c: 0, d: 2, h1: () => 0, h2: y => sq(Math.max(0, 4 - y * y)),
      curves: [{ circle: 2, name: "x² + y² = 4", at: 0.35, dx: 8, dy: -8 }],
      gname: ["0", "√(4 − x²)"], hname: ["0", "√(4 − y²)"], I: "0 ≤ x ≤ 2, 0 ≤ y ≤ √(4 − x²)", II: "0 ≤ y ≤ 2, 0 ≤ x ≤ √(4 − y²)", intI: "∫₀² ∫ from 0 to √(4 − x²) … dy dx", intII: "∫₀² ∫ from 0 to √(4 − y²) … dx dy" },
    { win: [[-0.6, 4.7], [-1.6, 2.7]], a: 0, b: 4, g1: x => (x <= 1 ? -sq(x) : x - 2), g2: x => sq(x), c: -1, d: 2, h1: y => y * y, h2: y => y + 2,
      curves: [{ fy: y => y * y, y: [-1.45, 2.05], name: "x = y²", at: 1.6, dx: 8, dy: 4 }, { fy: y => y + 2, y: [-1.45, 2.4], name: "x = y + 2", at: -0.9, dx: 8, dy: 10 }],
      gname: ["−√x / x − 2", "√x"], hname: ["y²", "y + 2"], I: "0 ≤ x ≤ 1: −√x ≤ y ≤ √x;  1 ≤ x ≤ 4: x − 2 ≤ y ≤ √x", II: "−1 ≤ y ≤ 2, y² ≤ x ≤ y + 2", intI: "∫₀¹ ∫ from −√x to √x … dy dx + ∫₁⁴ ∫ from x − 2 to √x … dy dx", intII: "∫₋₁² ∫ from y² to y + 2 … dx dy" }
  ];
  const f = fig("cv3", H2, (ctx, w, h, c) => {
    const r = R[reg], [[x0, x1], [y0, y1]] = r.win;
    const s = Math.min((w - 40) / (x1 - x0), (h - 40) / (y1 - y0));
    const ox = (w - s * (x1 - x0)) / 2, oy = (h - s * (y1 - y0)) / 2;
    const X = x => ox + (x - x0) * s, Y = y => h - oy - (y - y0) * s;
    // 격자와 축 / grid and axes
    ctx.save(); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
    for (let k = Math.ceil(x0); k <= x1; k++) { ctx.beginPath(); ctx.moveTo(X(k), Y(y0)); ctx.lineTo(X(k), Y(y1)); ctx.stroke(); }
    for (let k = Math.ceil(y0); k <= y1; k++) { ctx.beginPath(); ctx.moveTo(X(x0), Y(k)); ctx.lineTo(X(x1), Y(k)); ctx.stroke(); }
    ctx.restore();
    arrow(ctx, X(x0), Y(0), X(x1), Y(0), c.muted, 1.3, 8); arrow(ctx, X(0), Y(y0), X(0), Y(y1), c.muted, 1.3, 8);
    txt(ctx, "x", X(x1) - 4, Y(0) - 8, { color: c.ink, it: true, size: 13, align: "right" }); txt(ctx, "y", X(0) + 8, Y(y1) + 12, { color: c.ink, it: true, size: 13 });
    for (let k = Math.ceil(x0); k <= x1; k++) if (k) txt(ctx, String(k), X(k), Y(0) + 15, { color: c.muted, size: 10.5, mono: true, align: "center" });
    for (let k = Math.ceil(y0); k <= y1; k++) if (k) txt(ctx, k < 0 ? "−" + (-k) : String(k), X(0) - 6, Y(k) + 4, { color: c.muted, size: 10.5, mono: true, align: "right" });
    // 영역 / the region
    const top = lin(r.a, r.b, 120).map(x => [X(x), Y(r.g2(x))]), bot = lin(r.b, r.a, 120).map(x => [X(x), Y(r.g1(x))]);
    poly2(ctx, top.concat(bot), alphac(c.sig, 0.16), c.ink, 1.6);
    txt(ctx, "D", X((r.a + r.b) / 2) - (reg === 2 ? 30 : 6), Y((r.g1((r.a + r.b) / 2) + r.g2((r.a + r.b) / 2)) / 2) + 5, { color: c.sig, size: 15, w: "700", it: true });
    // 경계 곡선 (label) / boundary curves (labels)
    r.curves.forEach(cv => {
      let pts;
      if (cv.circle) pts = lin(-0.15, Math.PI / 2 + 0.15, 60).map(a => [X(cv.circle * Math.cos(a)), Y(cv.circle * Math.sin(a))]);
      else if (cv.f) pts = lin(cv.x[0], cv.x[1], 80).map(x => [X(x), Y(cv.f(x))]);
      else pts = lin(cv.y[0], cv.y[1], 80).map(y => [X(cv.fy(y)), Y(y)]);
      line(ctx, pts, c.muted, 1.3, [5, 4]);
      const p = cv.circle ? [cv.circle * Math.cos(cv.at), cv.circle * Math.sin(cv.at)] : cv.f ? [cv.at, cv.f(cv.at)] : [cv.fy(cv.at), cv.at];
      txt(ctx, cv.name, X(p[0]) + cv.dx, Y(p[1]) + cv.dy, { color: c.ink, size: 12.5, w: "600", halo: c.bg });
    });
    // 띠 / the strip
    if (strip === "v") {
      const xv = r.a + t * (r.b - r.a), dx = (r.b - r.a) / 26, lo = r.g1(xv), hi = r.g2(xv);
      poly2(ctx, [[X(xv - dx / 2), Y(lo)], [X(xv + dx / 2), Y(lo)], [X(xv + dx / 2), Y(hi)], [X(xv - dx / 2), Y(hi)]], alphac(c.miss, 0.55), c.miss, 1.4);
      dot(ctx, X(xv), Y(lo), 5, c.ok, c.bg); dot(ctx, X(xv), Y(hi), 5, c.ok, c.bg);
      txt(ctx, "y" + eqT(hi, 3) + fx(hi, 3), X(xv) + 10, Y(hi) - 6, { color: c.ok, size: 12, w: "700", halo: c.bg });
      txt(ctx, "y" + eqT(lo, 3) + fx(lo, 3), X(xv) + 10, Y(lo) + 16, { color: c.ok, size: 12, w: "700", halo: c.bg });
      txt(ctx, "dx", X(xv), Math.min(h - 6, Y(lo) + 32), { color: c.miss, size: 12, w: "700", align: "center", it: true, halo: c.bg });
    } else {
      const yv = r.c + t * (r.d - r.c), dy = (r.d - r.c) / 26, lo = r.h1(yv), hi = r.h2(yv);
      poly2(ctx, [[X(lo), Y(yv - dy / 2)], [X(hi), Y(yv - dy / 2)], [X(hi), Y(yv + dy / 2)], [X(lo), Y(yv + dy / 2)]], alphac(c.ok, 0.55), c.ok, 1.4);
      dot(ctx, X(lo), Y(yv), 5, c.miss, c.bg); dot(ctx, X(hi), Y(yv), 5, c.miss, c.bg);
      txt(ctx, "x" + eqT(lo, 3) + fx(lo, 3), X(lo) - 8, Y(yv) - 9, { color: c.miss, size: 12, w: "700", align: "right", halo: c.bg });
      txt(ctx, "x" + eqT(hi, 3) + fx(hi, 3), X(hi) + 8, Y(yv) - 9, { color: c.miss, size: 12, w: "700", halo: c.bg });
      txt(ctx, "dy", X(Math.max(hi, 0)) + 14, Y(yv) + 18, { color: c.ok, size: 12, w: "700", it: true, halo: c.bg });
    }
  });
  function upd() {
    const r = R[reg];
    let s;
    if (strip === "v") {
      const xv = r.a + t * (r.b - r.a);
      s = tr(`세로 띠 x${eqT(xv, 3)}${fx(xv, 3)}: y는 ${fx(r.g1(xv), 3)}에서 ${fx(r.g2(xv), 3)}까지 (아래 경계 y = ${r.gname[0]}, 위 경계 y = ${r.gname[1]})\ntype I: D = {${r.I}}\n∬ f dA = ${r.intI}`,
        `vertical strip x${eqT(xv, 3)}${fx(xv, 3)}: y runs from ${fx(r.g1(xv), 3)} to ${fx(r.g2(xv), 3)} (lower edge y = ${r.gname[0]}, upper edge y = ${r.gname[1]})\ntype I: D = {${r.I}}\n∬ f dA = ${r.intI}`);
      if (reg === 2) s += tr(`\n⚠ 아래 경계가 x = 1에서 y = −√x → y = x − 2로 바뀝니다 (지금 ${xv <= 1 ? "y = −√x" : "y = x − 2"}): type I은 integral 두 개`, `\n⚠ the lower edge switches at x = 1 from y = −√x to y = x − 2 (now ${xv <= 1 ? "y = −√x" : "y = x − 2"}): type I needs two integrals`);
    } else {
      const yv = r.c + t * (r.d - r.c);
      s = tr(`가로 띠 y${eqT(yv, 3)}${fx(yv, 3)}: x는 ${fx(r.h1(yv), 3)}에서 ${fx(r.h2(yv), 3)}까지 (왼쪽 x = ${r.hname[0]}, 오른쪽 x = ${r.hname[1]})\ntype II: D = {${r.II}}\n∬ f dA = ${r.intII}`,
        `horizontal strip y${eqT(yv, 3)}${fx(yv, 3)}: x runs from ${fx(r.h1(yv), 3)} to ${fx(r.h2(yv), 3)} (left x = ${r.hname[0]}, right x = ${r.hname[1]})\ntype II: D = {${r.II}}\n∬ f dA = ${r.intII}`);
    }
    setText("r3", s); paint(f);
  }
  bindSeg("i3r", v => { reg = +v; upd(); });
  bindSeg("i3s", v => { strip = v; upd(); });
  bindRange("i3t", "o3t", v => fx(v, 2), v => { t = v; upd(); });
  upd();
})();

/* ---------- §4 순서 바꾸기: 같은 삼각형, 두 방향의 띠 / reversing the order: one triangle, strips both ways ---------- */
(function () {
  let t = 0.55;
  const ey = y => Math.exp(y * y);
  const simpson = (g, a, b, n = 200) => { if (b <= a) return 0; const h = (b - a) / n; let s = g(a) + g(b); for (let k = 1; k < n; k++) s += g(a + k * h) * (k % 2 ? 4 : 2); return s * h / 3; };
  const f = fig("cv4", w => (w >= 526 ? Math.round(Math.min(400, Math.max(300, w * 0.46))) : Math.round(Math.min(680, w * 1.25))), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 26, 250);
    P.forEach((p, k) => {
      const side = Math.min(p.w - 70, p.h - 78), bx = { l: p.x + (p.w - side) / 2 + 10, t: p.y + 40, w: side, h: side };
      const { X, Y } = axes(ctx, c, bx, [0, 1.05], [0, 1.05], { xt: [0, 0.5, 1], yt: [0, 0.5, 1], xlabel: "x", ylabel: "y", grid: false });
      for (let i = 0; i < 40; i++) {
        const y0 = i / 40, y1 = (i + 1) / 40, v = (ey((y0 + y1) / 2) - 1) / (Math.E - 1);
        poly2(ctx, [[X(0), Y(y0)], [X(y0), Y(y0)], [X(y1), Y(y1)], [X(0), Y(y1)]], rampc(c, c.sig, 0.12 + 0.7 * v));
      }
      poly2(ctx, [[X(0), Y(0)], [X(1), Y(1)], [X(0), Y(1)]], null, c.ink, 1.6);
      txt(ctx, "y = x", X(0.62) + 6, Y(0.62) + 14, { color: c.ink, size: 12, w: "600", halo: c.bg });
      if (k === 0) {
        const dx = 1 / 30;
        poly2(ctx, [[X(t - dx / 2), Y(t)], [X(t + dx / 2), Y(t)], [X(t + dx / 2), Y(1)], [X(t - dx / 2), Y(1)]], alphac(c.miss, 0.6), c.miss, 1.4);
        dot(ctx, X(t), Y(t), 5, c.ok, c.bg); dot(ctx, X(t), Y(1), 5, c.ok, c.bg);
        txt(ctx, "y = x", X(t) + 9, Y(t) + 14, { color: c.ok, size: 11.5, w: "700", halo: c.bg }); txt(ctx, "y = 1", X(t) + 9, Y(1) - 8, { color: c.ok, size: 11.5, w: "700", halo: c.bg });
        txt(ctx, tr("주어진 순서: 세로 띠, dy 먼저", "Given order: vertical strips, dy first"), p.x + p.w / 2, p.y + 18, { color: c.ink, size: 12.5, w: "700", align: "center" });
      } else {
        const dy = 1 / 30;
        poly2(ctx, [[X(0), Y(t - dy / 2)], [X(t), Y(t - dy / 2)], [X(t), Y(t + dy / 2)], [X(0), Y(t + dy / 2)]], alphac(c.ok, 0.65), c.ok, 1.4);
        dot(ctx, X(0), Y(t), 5, c.miss, c.bg); dot(ctx, X(t), Y(t), 5, c.miss, c.bg);
        txt(ctx, "x = 0", X(0) - 8, Y(t) + 4, { color: c.miss, size: 11.5, w: "700", align: "right", halo: c.bg }); txt(ctx, "x = y", X(t) + 9, Y(t) + 15, { color: c.miss, size: 11.5, w: "700", halo: c.bg });
        txt(ctx, tr("바꾼 순서: 가로 띠, dx 먼저", "Reversed: horizontal strips, dx first"), p.x + p.w / 2, p.y + 18, { color: c.ink, size: 12.5, w: "700", align: "center" });
      }
    });
  });
  function upd() {
    const left = simpson(ey, t, 1), right = t * ey(t);
    setText("r4", tr(
      `왼쪽 x${eqT(t, 2)}${fx(t, 2)}: 안쪽 ∫ e^(y²) dy (y: ${fx(t, 2)} → 1) ≈ ${fx(left, 4)} — 원시함수가 없어 수치로만\n오른쪽 y${eqT(t, 2)}${fx(t, 2)}: 안쪽 ∫ e^(y²) dx (x: 0 → ${fx(t, 2)}) = y·e^(y²)${eqT(right, 4)}${fx(right, 4)} — e^(y²)은 x에 대해 상수\n두 순서 모두 전체 = (e − 1)/2 ≈ 0.8591`,
      `left x${eqT(t, 2)}${fx(t, 2)}: inner ∫ e^(y²) dy (y: ${fx(t, 2)} → 1) ≈ ${fx(left, 4)}, numerically only (no antiderivative)\nright y${eqT(t, 2)}${fx(t, 2)}: inner ∫ e^(y²) dx (x: 0 → ${fx(t, 2)}) = y·e^(y²)${eqT(right, 4)}${fx(right, 4)}, since e^(y²) is constant in x\nboth orders give the total (e − 1)/2 ≈ 0.8591`));
    paint(f);
  }
  bindRange("i4t", "o4t", v => fx(v, 2), v => { t = v; upd(); });
  upd();
})();

/* ---------- §5 polar coordinates 넓이 유도 그림 (2D) / polar-area derivation figure (2D) ---------- */
(function () {
  const D2R = Math.PI / 180;
  const sector = (ctx, X, Y, r0, r1, a0, a1, fill, stroke, lw = 1.4) => {
    const pts = lin(a0, a1, 30).map(a => [X(r1 * Math.cos(a)), Y(r1 * Math.sin(a))]).concat(lin(a1, a0, 30).map(a => [X(r0 * Math.cos(a)), Y(r0 * Math.sin(a))]));
    poly2(ctx, pts, fill, stroke, lw);
  };
  const arc = (ctx, X, Y, r, a0, a1, color, lw, dash) => line(ctx, lin(a0, a1, 40).map(a => [X(r * Math.cos(a)), Y(r * Math.sin(a))]), color, lw, dash);
  const frame = (w, h, win) => {
    const [[x0, x1], [y0, y1]] = win, s = Math.min((w - 16) / (x1 - x0), (h - 16) / (y1 - y0));
    const ox = (w - s * (x1 - x0)) / 2, oy = (h - s * (y1 - y0)) / 2;
    return { X: x => ox + (x - x0) * s, Y: y => h - oy - (y - y0) * s, s };
  };
  const A0 = 30 * D2R, A1 = 60 * D2R, R0 = 1, R1 = 1.5;
  fig("d5a", HS, (ctx, w, h, c) => {
    const { X, Y } = frame(w, h, [[-2.2, 2.2], [-2.2, 2.2]]);
    for (let k = -2; k <= 2; k += 0.5) { line(ctx, [[X(k), Y(-2.1)], [X(k), Y(2.1)]], c.line, 1); line(ctx, [[X(-2.1), Y(k)], [X(2.1), Y(k)]], c.line, 1); }
    [0.5, 1, 1.5, 2].forEach(r => arc(ctx, X, Y, r, 0, 2 * Math.PI, c.muted, r === 2 ? 1.8 : 1.1));
    for (let a = 0; a < 360; a += 30) line(ctx, [[X(0), Y(0)], [X(2 * Math.cos(a * D2R)), Y(2 * Math.sin(a * D2R))]], c.muted, 1.1);
    sector(ctx, X, Y, R0, R1, A0, A1, alphac(c.fa, 0.5), c.fa, 2);
    dot(ctx, X(0), Y(0), 3, c.ink);
  });
  fig("d5b", HS, (ctx, w, h, c) => {
    const { X, Y } = frame(w, h, [[-0.15, 1.65], [-0.1, 1.45]]);
    line(ctx, [[X(0), Y(0)], [X(1.62 * Math.cos(A0)), Y(1.62 * Math.sin(A0))]], c.muted, 1.1, [4, 3]);
    line(ctx, [[X(0), Y(0)], [X(1.62 * Math.cos(A1)), Y(1.62 * Math.sin(A1))]], c.muted, 1.1, [4, 3]);
    sector(ctx, X, Y, R0, R1, A0, A1, alphac(c.fa, 0.22), null);
    arc(ctx, X, Y, R1, A0, A1, c.muted, 1.4);
    line(ctx, [[X(R0 * Math.cos(A1)), Y(R0 * Math.sin(A1))], [X(R1 * Math.cos(A1)), Y(R1 * Math.sin(A1))]], c.muted, 1.4);
    arc(ctx, X, Y, R0, A0, A1, c.ok, 3.4);
    line(ctx, [[X(R0 * Math.cos(A0)), Y(R0 * Math.sin(A0))], [X(R1 * Math.cos(A0)), Y(R1 * Math.sin(A0))]], c.miss, 3.4);
    arc(ctx, X, Y, 0.28, A0, A1, c.ok, 1.6);
    txt(ctx, "Δθ", X(0.36 * Math.cos(45 * D2R)) + 2, Y(0.36 * Math.sin(45 * D2R)) + 4, { color: c.ok, size: 12, w: "700" });
    const mid = 45 * D2R;
    txt(ctx, "rΔθ", X(0.86 * Math.cos(mid)) - 4, Y(0.86 * Math.sin(mid)) + 4, { color: c.ok, size: 12.5, w: "700", align: "right", halo: c.bg });
    txt(ctx, "Δr", X(1.25 * Math.cos(A0)) + 4, Y(1.25 * Math.sin(A0)) + 15, { color: c.miss, size: 12.5, w: "700", halo: c.bg });
    txt(ctx, "r", X(0.5 * Math.cos(A0)) + 2, Y(0.5 * Math.sin(A0)) + 14, { color: c.fa, size: 12.5, w: "700", it: true });
    dot(ctx, X(0), Y(0), 3, c.ink);
  });
  fig("d5c", HS, (ctx, w, h, c) => {
    const { X, Y } = frame(w, h, [[-0.15, 1.65], [-0.1, 1.45]]);
    sector(ctx, X, Y, 0, R1, A0, A1, alphac(c.muted, 0.12), c.ink, 1.3);
    sector(ctx, X, Y, 0, R0, A0, A1, alphac(c.muted, 0.32), c.muted, 1.1);
    sector(ctx, X, Y, R0, R1, A0, A1, alphac(c.fa, 0.5), c.fa, 2);
    const mid = 45 * D2R;
    txt(ctx, "½ r² Δθ", X(0.55 * Math.cos(mid)) + 4, Y(0.55 * Math.sin(mid)) + 4, { color: c.muted, size: 11.5, w: "600", halo: c.bg });
    txt(ctx, "ΔA", X(1.25 * Math.cos(mid)) - 10, Y(1.25 * Math.sin(mid)) + 5, { color: c.fa, size: 13, w: "700", halo: c.bg });
    arc(ctx, X, Y, 1.25, A0 + 0.05, A1 - 0.05, c.fa, 1.3, [3, 3]);
    txt(ctx, "r̄", X(1.25 * Math.cos(A1)) - 12, Y(1.25 * Math.sin(A1)) + 2, { color: c.fa, size: 12.5, w: "700", it: true, halo: c.bg });
  });
  fig("d5d", HS, (ctx, w, h, c) => {
    const { X, Y } = frame(w, h, [[-2.2, 2.2], [-2.2, 2.2]]);
    for (let r = 0; r < 2; r += 0.5) for (let a = 0; a < 360; a += 30) {
      const k = (r + 0.25) / 1.75;
      sector(ctx, X, Y, r, r + 0.5, a * D2R, (a + 30) * D2R, rampc(c, c.fa, 0.1 + 0.55 * k), c.bg, 1);
    }
    sector(ctx, X, Y, 0.5, 1, 90 * D2R, 120 * D2R, null, c.ink, 2); sector(ctx, X, Y, 1.5, 2, 0, 30 * D2R, null, c.ink, 2);
    txt(ctx, "r̄ = 0.75", X(-0.95), Y(1.25), { color: c.ink, size: 11.5, w: "700", align: "center", halo: c.bg });
    txt(ctx, "r̄ = 1.75", X(1.65), Y(1.15), { color: c.ink, size: 11.5, w: "700", align: "center", halo: c.bg });
  });
})();

/* ---------- §5 polar coordinates로 구한 부피: 고리 모양 기둥 / polar volumes: ring-shaped columns ---------- */
(function () {
  let kind = "para", n = 4;
  const K = {
    para: { R: 2, f: r => 4 - r * r, ex: 8 * Math.PI, exs: "8π", range: 3.0, center: [0, 0, 1.7], name: "z = 4 − r²" },
    cone: { R: 2, f: r => 2 - r, ex: 8 * Math.PI / 3, exs: "8π/3", range: 2.5, center: [0, 0, 0.8], name: "z = 2 − r" },
    hemi: { R: 2, f: r => Math.sqrt(Math.max(0, 4 - r * r)), ex: 16 * Math.PI / 3, exs: "16π/3", range: 2.6, center: [0, 0, 0.9], name: "z = √(4 − r²)" },
    gauss: { R: 2.5, f: r => Math.exp(-r * r), ex: Math.PI * (1 - Math.exp(-6.25)), exs: "π(1 − e^(−6.25))", range: 2.7, center: [0, 0, 0.35], name: "z = e^(−r²)" }
  };
  const T0 = 0, T1 = Math.PI;   // 앞쪽 절반 (y < 0)을 잘라 단면이 보이게 / the front half (y < 0) is cut away to show the cross-section
  const f = fig3("cv5", H3, (S, c) => {
    const k = K[kind];
    S.axes({ x: [-k.R - 0.6, k.R + 0.8], y: [-k.R - 0.6, k.R + 0.8], z: [0, kind === "para" ? 4.3 : kind === "gauss" ? 1.5 : 2.6], ticks: 0, names: ["x", "", "z"] });
    for (let i = 0; i < n; i++) {
      const r0 = k.R * i / n, r1 = k.R * (i + 1) / n, hh = k.f((r0 + r1) / 2), col = i % 2 ? c.sig : mixc(c.sig, c.bg, 0.4);
      if (hh <= 1e-6) continue;
      S.psurf((u, v) => [u * Math.cos(v), u * Math.sin(v), hh], [r0, r1], [T0, T1], { nu: 1, nv: 24, color: col, alpha: 0.97, mesh: 0 });
      S.psurf((v, z) => [r1 * Math.cos(v), r1 * Math.sin(v), z], [T0, T1], [0, hh], { nu: 24, nv: 1, color: col, alpha: 0.97, mesh: 0 });
      // 단면 (진한 색 + 테두리) / the cross-section (darker, outlined)
      [T0, T1].forEach(th => S.poly([[r0 * Math.cos(th), r0 * Math.sin(th), 0], [r1 * Math.cos(th), r1 * Math.sin(th), 0], [r1 * Math.cos(th), r1 * Math.sin(th), hh], [r0 * Math.cos(th), r0 * Math.sin(th), hh]], { fill: mixc(c.sig, c.ink, 0.25), alpha: 0.95, stroke: c.bg, lw: 1, shade: false, bias: 0.05 }));
    }
    // 참 곡면의 단면 곡선 (빨강) / the true surface's profile in the cut plane (red)
    const prof = lin(-k.R, k.R, 80).map(x => [x, 0, k.f(Math.abs(x))]);
    S.curve(prof, { color: c.fa, lw: 2.6, bias: 0.4 });
    S.psurf((u, v) => [u * Math.cos(v), u * Math.sin(v), k.f(u)], [0, k.R], [T0, T1], { nu: 10, nv: 18, color: c.muted, alpha: 0.06, mesh: 3, shade: false, meshAlpha: 0.35 });
    S.label([-k.R * 0.75, 0, k.f(k.R * 0.75)], k.name, { color: c.fa, size: 12.5, w: "700", dx: -8, dy: -10, align: "right" });
  }, { az: -52, el: 22, range: 3.0, center: [0, 0, 1.7] });
  function upd() {
    const k = K[kind];
    f.view.range = k.range; f.view.center = k.center;
    let s = 0;
    for (let i = 0; i < n; i++) { const r0 = k.R * i / n, r1 = k.R * (i + 1) / n; s += k.f((r0 + r1) / 2) * Math.PI * (r1 * r1 - r0 * r0); }
    const d = s - k.ex;
    setText("r5", tr(
      `${k.name}, 고리 n = ${n}개: Σ f(r̄)·π(r₂² − r₁²)${eqT(s, 4)}${fx(s, 4)} · 참 부피 ${k.exs}${eqT(k.ex, 4)}${fx(k.ex, 4)} · 차이 ${d >= 0 ? "+" : "−"}${fx(Math.abs(d), 4)}\n고리 하나의 바닥 = π(r₂² − r₁²) = 2π·r̄·Δr (둘레 × 폭)` + (kind === "gauss" ? "\n그림은 r ≤ 2.5까지, 평면 전체 (r → ∞)로는 π = 3.1416" : ""),
      `${k.name}, n = ${n} rings: Σ f(r̄)·π(r₂² − r₁²)${eqT(s, 4)}${fx(s, 4)} · true volume ${k.exs}${eqT(k.ex, 4)}${fx(k.ex, 4)} · difference ${d >= 0 ? "+" : "−"}${fx(Math.abs(d), 4)}\none ring's base = π(r₂² − r₁²) = 2π·r̄·Δr (circumference × width)` + (kind === "gauss" ? "\nthe picture stops at r = 2.5; over the whole plane (r → ∞) the volume is π = 3.1416" : "")));
    f.repaint();
  }
  bindSeg("i5s", v => { kind = v; upd(); });
  bindRange("i5n", "o5n", v => String(v), v => { n = v; upd(); });
  upd();
})();

/* ---------- §6 넓이, 평균값 (물 고르기), 두 곡면 사이 / area, average value (levelling water), between surfaces ---------- */
(function () {
  let mode = "avg", lev = 0;
  const VIEW = { avg: { range: 2.85, center: [1.0, 1.0, 1.7], az: 45, el: 25 }, btw: { range: 2.0, center: [0, 0, 0.95], az: -40, el: 20 }, area: { range: 2.9, center: [1.1, 1.9, 0.4], az: 40, el: 32 } };
  const wallX = (S, g, x0, col) => { const ys = lin(0, 2, 8); for (let k = 0; k < 8; k++) { const a = ys[k], b = ys[k + 1]; S.poly([[x0, a, 0], [x0, b, 0], [x0, b, g(x0, b)], [x0, a, g(x0, a)]], { fill: col, alpha: 0.55, shade: false }); } };
  const wallY = (S, g, y0, col) => { const xs = lin(0, 2, 8); for (let k = 0; k < 8; k++) { const a = xs[k], b = xs[k + 1]; S.poly([[a, y0, 0], [b, y0, 0], [b, y0, g(b, y0)], [a, y0, g(a, y0)]], { fill: col, alpha: 0.55, shade: false }); } };
  const f = fig3("cv6", H3, (S, c) => {
    if (mode === "avg") {
      S.axes({ x: [0, 2.7], y: [0, 2.7], z: [0, 4.7], ticks: 1 });
      const g = (x, y) => (1 - lev) * F10(x, y) + lev * 3;
      S.surface(g, [0, 2], [0, 2], { n: 16, color: c.sig, alpha: 0.85, mesh: 4 });
      wallX(S, g, 0, c.sig); wallX(S, g, 2, c.sig); wallY(S, g, 0, c.sig); wallY(S, g, 2, c.sig);
      S.curve([[0, 0, 3], [2, 0, 3], [2, 2, 3], [0, 2, 3], [0, 0, 3]], { color: c.ink, lw: 1.8, dash: [6, 4], bias: 0.5 });
      S.label([0, 2, 3], "f_avg = 3", { color: c.ink, size: 13, w: "700", dx: 12, dy: 4 });
    } else if (mode === "btw") {
      S.axes({ x: [-1.6, 1.9], y: [-1.6, 1.9], z: [0, 2.5], ticks: 1 });
      S.psurf((r, th) => [r * Math.cos(th), r * Math.sin(th), r * r], [0, 1], [0, 2 * Math.PI], { nu: 8, nv: 36, color: c.sig, alpha: 0.85, mesh: 2 });
      S.psurf((r, th) => [r * Math.cos(th), r * Math.sin(th), 2 - r * r], [0, 1], [0, 2 * Math.PI], { nu: 8, nv: 36, color: c.fa, alpha: 0.45, mesh: 2 });
      S.curve(lin(0, 2 * Math.PI, 72).map(a => [Math.cos(a), Math.sin(a), 1]), { color: c.ink, lw: 2, bias: 0.2 });
      const r = 0.45, a = -0.6, P = [r * Math.cos(a), r * Math.sin(a)];
      S.seg([P[0], P[1], r * r], [P[0], P[1], 2 - r * r], { color: c.ink, lw: 3.2, bias: 2 });
      S.point([P[0], P[1], r * r], { r: 3.5, fill: c.sig, bias: 2 }); S.point([P[0], P[1], 2 - r * r], { r: 3.5, fill: c.fa, bias: 2 });
      S.label([P[0], P[1], 1], "z_top − z_bot", { color: c.ink, size: 12, w: "700", dx: 10 });
      S.label([1, 0, 1], tr("r = 1에서 만남", "meet at r = 1"), { color: c.ink, size: 11.5, dx: 8, dy: 14 });
    } else {
      S.axes({ x: [0, 2.7], y: [0, 4.7], z: [0, 1.8], ticks: 1 });
      const xs = lin(0, 2, 40), top = xs.map(x => [x, 2 * x]), bot = xs.map(x => [x, x * x]);
      for (let k = 0; k < 40; k++) {
        const q = [[xs[k], bot[k][1]], [xs[k + 1], bot[k + 1][1]], [xs[k + 1], top[k + 1][1]], [xs[k], top[k][1]]];
        S.poly(q.map(p => [p[0], p[1], 1]), { fill: c.miss, alpha: 0.75, shade: false });
        S.poly(q.map(p => [p[0], p[1], 0]), { fill: c.miss, alpha: 0.18, shade: false });
        S.poly([[xs[k], top[k][1], 0], [xs[k + 1], top[k + 1][1], 0], [xs[k + 1], top[k + 1][1], 1], [xs[k], top[k][1], 1]], { fill: c.miss, alpha: 0.45, shade: false });
        S.poly([[xs[k], bot[k][1], 0], [xs[k + 1], bot[k + 1][1], 0], [xs[k + 1], bot[k + 1][1], 1], [xs[k], bot[k][1], 1]], { fill: c.miss, alpha: 0.45, shade: false });
      }
      S.label([2, 4, 1], tr("높이 1", "height 1"), { color: c.ink, size: 12, w: "700", dx: 8 });
      S.label([1, 1.5, 0], "D", { color: c.ink, size: 14, w: "700", it: true, dx: 4, dy: 18 });
    }
  }, { ...VIEW.avg });
  function upd() {
    const v = VIEW[mode]; f.view.range = v.range; f.view.center = v.center;
    let s;
    if (mode === "avg") s = tr(`고르기 t${eqT(lev, 2)}${fx(lev, 2)}: 높이 = (1 − t)·f + t·3 → 부피 = (1 − t)·12 + t·12 = 12 (그대로)\n바닥 넓이 4 → 평균 높이 f_avg = 12 / 4 = 3 (점선 = 높이 3)`, `levelling t${eqT(lev, 2)}${fx(lev, 2)}: height = (1 − t)·f + t·3 → volume = (1 − t)·12 + t·12 = 12 (unchanged)\nbase area 4 → average height f_avg = 12 / 4 = 3 (dashed = height 3)`);
    else if (mode === "btw") s = tr("위 z = 2 − r², 아래 z = r², r = 1 (z = 1)에서 만남\nV = ∫∫ (2 − 2r²) r dr dθ = 2π · ½ = π ≈ 3.1416", "top z = 2 − r², bottom z = r², meeting at r = 1 (z = 1)\nV = ∫∫ (2 − 2r²) r dr dθ = 2π · ½ = π ≈ 3.1416");
    else s = tr("D: y = x²와 y = 2x 사이, 높이 1인 판 → 부피의 숫자 = 넓이 = ∫₀² (2x − x²) dx = 4/3 ≈ 1.3333", "D between y = x² and y = 2x, a slab of height 1 → the volume's number = the area = ∫₀² (2x − x²) dx = 4/3 ≈ 1.3333");
    setText("r6", s); f.repaint();
  }
  bindSeg("i6m", v => { mode = v; const w = VIEW[v]; f.view.az = w.az; f.view.el = w.el; f.view.az0 = w.az; f.view.el0 = w.el; upd(); });
  bindRange("i6t", "o6t", v => fx(v, 2), v => { lev = v; upd(); });
  upd();
})();
