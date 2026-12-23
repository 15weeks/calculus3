/* 9장 extremum과 Lagrange multiplier: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 9, Extrema and Lagrange Multipliers: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: f_xx (A) = 주황 (c.miss), f_yy (C) = 초록 (c.ok), f_xy (B) = 파랑 (c.sig), ∇f = 빨강 (c.fa), ∇g (제약) = 보라 (c.vio), ∇h (둘째 제약) = 주황, 결과 = 검정 (c.ink) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const HR = w => Math.round(Math.min(430, Math.max(280, w * 0.86)));   // 두 칸 그림 높이 / height of side-by-side canvases
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const pt2 = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
const fC = (x, y) => x * x * x - 3 * x + y * y * y - 3 * y;   // §1–2 곡면 / surface of §1–2

/* 같은 눈금의 지도 상자 / map box with equal x and y scales */
function mapBox(w, h, xr, yr, pad) {
  const W = w - pad.l - pad.r, H = h - pad.t - pad.b, s = Math.min(W / (xr[1] - xr[0]), H / (yr[1] - yr[0]));
  const bw = s * (xr[1] - xr[0]), bh = s * (yr[1] - yr[0]);
  return { l: pad.l + (W - bw) / 2, t: pad.t + (H - bh) / 2, w: bw, h: bh, s };
}
/* 2D level curve (marching squares) / 2D contour lines (marching squares) */
function contour2(ctx, f, levels, xr, yr, X, Y, o = {}) {
  const n = o.n || 70, hx = (xr[1] - xr[0]) / n, hy = (yr[1] - yr[0]) / n, Z = [];
  for (let i = 0; i <= n; i++) { const row = new Float64Array(n + 1); for (let j = 0; j <= n; j++) row[j] = f(xr[0] + i * hx, yr[0] + j * hy); Z.push(row); }
  levels.forEach((L, li) => {
    ctx.save(); ctx.strokeStyle = typeof o.color === "function" ? o.color(L, li) : (o.color || "#888"); ctx.lineWidth = o.lw || 1.2;
    ctx.globalAlpha = o.alpha ?? 1; if (o.dash) ctx.setLineDash(o.dash);
    ctx.beginPath();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = [Z[i][j], Z[i + 1][j], Z[i + 1][j + 1], Z[i][j + 1]], P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = [];
      for (let e = 0; e < 4; e++) { const a = v[e] - L, b = v[(e + 1) % 4] - L; if ((a < 0) !== (b < 0)) { const t = a / (a - b), A = P[e], B = P[(e + 1) % 4]; cut.push([xr[0] + (A[0] + (B[0] - A[0]) * t) * hx, yr[0] + (A[1] + (B[1] - A[1]) * t) * hy]); } }
      for (let k = 0; k + 1 < cut.length; k += 2) { ctx.moveTo(X(cut[k][0]), Y(cut[k][1])); ctx.lineTo(X(cut[k + 1][0]), Y(cut[k + 1][1])); }
    }
    ctx.stroke(); ctx.restore();
  });
}
/* 직각 표시 (화면 좌표) / right-angle mark in screen coordinates */
function rmark2(ctx, x, y, u, v, s, color) {
  line(ctx, [[x + u[0] * s, y + u[1] * s], [x + (u[0] + v[0]) * s, y + (u[1] + v[1]) * s], [x + v[0] * s, y + v[1] * s]], color, 1.3);
}

/* ---------- §1 네 critical point와 2차 근사 / four critical points and their quadratic approximations ---------- */
(function () {
  const ZS = 0.55, CP = [[1, 1], [-1, -1], [1, -1], [-1, 1]];
  const KIND = [tr("극소", "local min"), tr("극대", "local max"), tr("saddle", "saddle"), tr("saddle", "saddle")];
  let k = 0;
  const f = fig3("cv1", H3, (S, c) => {
    const col = [c.ok, c.fa, c.miss, c.miss];
    S.axes({ x: [-2.3, 2.6], y: [-2.3, 2.6], z: [-2.5, 2.8], ticks: 1, labels: false });
    S.surface((x, y) => ZS * fC(x, y), [-2, 2], [-2, 2], { n: 30, color: c.sig, alpha: 0.62, colorBy: "z", mesh: 5 });
    const [x0, y0] = CP[k], A = 6 * x0, C = 6 * y0, z0 = fC(x0, y0);
    S.plane([x0, y0, ZS * z0], [0, 0, 1], 0.55, { color: c.muted, alpha: 0.35, n: 3, edgeColor: c.ink });
    S.psurf((h, kk) => [x0 + h, y0 + kk, ZS * (z0 + 0.5 * (A * h * h + C * kk * kk))], [-0.75, 0.75], [-0.75, 0.75], { n: 8, color: c.vio, alpha: 0.12, mesh: 1, meshColor: c.vio, meshAlpha: 0.95, bias: 0.05 });
    CP.forEach((p, i) => {
      const P = [p[0], p[1], ZS * fC(p[0], p[1])];
      S.point(P, { r: i === k ? 7 : 5, fill: col[i], bias: 0.3 });
      S.label(P, `${KIND[i]} ${pt2(p, 0)}`, { color: col[i], size: i === k ? 13 : 11.5, dy: -10 });
    });
    S.text2d(10, 18, tr("z = x³ − 3x + y³ − 3y (높이 0.55배)", "z = x³ − 3x + y³ − 3y (heights × 0.55)"), { color: c.muted, size: 11 });
  }, { az: 40, el: 40, range: 3.1, center: [0, 0, -0.2] });
  function upd() {
    const [x0, y0] = CP[k], A = 6 * x0, C = 6 * y0, D = A * C, z0 = fC(x0, y0);
    const q = `${fx(z0, 0)} ${A > 0 ? "+" : "−"} ${Math.abs(A / 2)}h² ${C > 0 ? "+" : "−"} ${Math.abs(C / 2)}k²`;
    setText("r1", tr(
      `점 ${pt2(CP[k], 0)} · f${eqT(z0, 0)}${fx(z0, 0)} · f_x = f_y = 0 (tangent plane 수평)\nf_xx = ${A}, f_yy = ${C}, f_xy = 0 → D = ${D} → ${KIND[k]}\n2차 근사: f ≈ ${q}  (h = x − ${fx(x0, 0)}, k = y − ${fx(y0, 0)})`,
      `point ${pt2(CP[k], 0)} · f${eqT(z0, 0)}${fx(z0, 0)} · f_x = f_y = 0 (horizontal tangent plane)\nf_xx = ${A}, f_yy = ${C}, f_xy = 0 → D = ${D} → ${KIND[k]}\nquadratic approximation: f ≈ ${q}  (h = x − ${fx(x0, 0)}, k = y − ${fx(y0, 0)})`));
    f.repaint();
  }
  bindSeg("i1s", v => { k = +v; upd(); });
  upd();
})();

/* ---------- §2 2계 판정 유도 그림 / second-derivative-test strip ---------- */
(function () {
  fig3("d2a", HS, (S, c) => {
    const P = [1, -1];
    const k3 = 0.35;  // 높이 0.35배 / heights × 0.35
    S.psurf((h, k) => [P[0] + h, P[1] + k, k3 * fC(P[0] + h, P[1] + k)], [-0.75, 0.75], [-0.75, 0.75], { n: 14, color: c.sig, alpha: 0.5, colorBy: "z", mesh: 0 });
    S.psurf((h, k) => [P[0] + h, P[1] + k, k3 * (3 * h * h - 3 * k * k)], [-0.75, 0.75], [-0.75, 0.75], { n: 6, color: c.ink, alpha: 0.0, mesh: 1, meshColor: c.ink, meshAlpha: 0.75, bias: 0.05 });
    S.arrow([P[0] - 0.95, P[1], 0], [P[0] + 0.95, P[1], 0], { color: c.miss, lw: 1.6, head: 8, alpha: 0.9 });
    S.arrow([P[0], P[1] - 0.95, 0], [P[0], P[1] + 0.95, 0], { color: c.ok, lw: 1.6, head: 8, alpha: 0.9 });
    S.point([P[0], P[1], 0], { r: 4.5, fill: c.ink, bias: 0.3 });
    S.label([P[0] + 0.95, P[1], 0], "x", { color: c.miss, it: true, size: 12 });
    S.label([P[0], P[1] + 0.95, 0], "y", { color: c.ok, it: true, size: 12 });
  }, { az: 32, el: 24, range: 1.0, center: [1, -1, 0], hint: false });
  fig("d2b", HS, (ctx, w, h, c) => {
    const box = { l: 34, t: 26, w: w - 46, h: h - 56 };
    const { X, Y } = axes(ctx, c, box, [0, 180], [-7, 7], { xt: [0, 45, 90, 135, 180], yt: [-6, 0, 6], xlabel: "θ (°)" });
    const pts = []; for (let i = 0; i <= 90; i++) { const t = 2 * i; pts.push([t, 6 * Math.cos(2 * t * DEG)]); }
    ctx.save(); ctx.beginPath(); ctx.moveTo(X(0), Y(0)); pts.forEach(p => ctx.lineTo(X(p[0]), Y(Math.max(0, p[1])))); ctx.lineTo(X(180), Y(0)); ctx.closePath(); ctx.fillStyle = alphac(c.sig, 0.2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); pts.forEach(p => ctx.lineTo(X(p[0]), Y(Math.min(0, p[1])))); ctx.lineTo(X(180), Y(0)); ctx.closePath(); ctx.fillStyle = alphac(c.fa, 0.2); ctx.fill(); ctx.restore();
    line(ctx, [[X(0), Y(0)], [X(180), Y(0)]], c.muted, 1);
    line(ctx, pts.map(p => [X(p[0]), Y(p[1])]), c.ink, 2.4);
    txt(ctx, tr("위로 (+)", "up (+)"), X(8), Y(4.6), { color: c.sig, size: 11.5, w: "600" });
    txt(ctx, tr("아래로 (−)", "down (−)"), X(90), Y(-4.2), { color: c.fa, size: 11.5, w: "600", align: "center" });
    txt(ctx, "g″(0) = 6 cos 2θ", w - 8, 16, { color: c.ink, size: 11.5, align: "right" });
  });
  fig("d2c", HS, (ctx, w, h, c) => {
    const items = [[1, 1, "D > 0, A > 0", tr("극소", "local min")], [-1, -1, "D > 0, A < 0", tr("극대", "local max")], [1, -1, "D < 0", tr("saddle", "saddle")]];
    const pw = (w - 16) / 3;
    items.forEach(([sx, sy, rule, name], i) => {
      const s = pw * 0.36, cx = 8 + pw * i + pw / 2, cy = h * 0.42 + (sx + sy) / 2 * s * 0.35;
      // 두 단면은 같은 점을 지나고, 폭을 달리해 겹쳐도 둘 다 보이게 / both slices pass through the dot; different widths keep both visible
      const par = (sg, col, ws) => { const pts = []; for (let k = -10; k <= 10; k++) { const u = k / 10; pts.push([cx + u * s * ws, cy - sg * u * u * s * 0.7]); } line(ctx, pts, col, 2.6); };
      par(sx, c.miss, 1); par(sy, c.ok, 0.62);
      dot(ctx, cx, cy, 4, c.ink);
      txt(ctx, name, cx, h - 34, { color: c.ink, size: 12.5, w: "700", align: "center" });
      txt(ctx, rule, cx, h - 16, { color: c.muted, size: 11, align: "center" });
    });
    txt(ctx, tr("주황 = x 단면, 초록 = y 단면", "orange = x slice, green = y slice"), w - 8, 16, { color: c.muted, size: 11, align: "right" });
  });
})();

/* ---------- §2 2차 곡면 탐색기 / quadratic-form explorer ---------- */
(function () {
  const st = { A: 2, B: 0, C: -2, th: 30 }, ZQ = 0.5;
  const PRE = { bowl: [2, 0, 2], dome: [-2, 0, -2], saddle: [2, 0, -2], hidden: [1, 2, 1], trough: [1, 1, 1] };
  const q = t => st.A * Math.cos(t) ** 2 + 2 * st.B * Math.cos(t) * Math.sin(t) + st.C * Math.sin(t) ** 2;
  const range = () => { const m = (st.A + st.C) / 2, r = Math.hypot((st.A - st.C) / 2, st.B); return [m - r, m + r]; };
  const f1 = fig3("cv2", HR, (S, c) => {
    S.axes({ x: [-1.7, 1.9], y: [-1.7, 1.9], z: [-2.2, 2.4], ticks: 0, labels: false });
    S.psurf((r, a) => { const x = r * Math.cos(a), y = r * Math.sin(a); return [x, y, ZQ * 0.5 * (st.A * x * x + 2 * st.B * x * y + st.C * y * y)]; }, [0, 1.4], [0, 2 * Math.PI], { nu: 12, nv: 40, color: c.sig, alpha: 0.55, colorBy: "z", mesh: 4, zclip: [-2.6, 2.6] });
    S.plane([0, 0, 0], [0, 0, 1], 0.5, { color: c.muted, alpha: 0.3, n: 2, edgeColor: c.ink });
    const t = st.th * DEG, qq = q(t), pts = [];
    for (let i = 0; i <= 40; i++) { const s = -1.4 + 2.8 * i / 40, z = ZQ * 0.5 * qq * s * s; if (Math.abs(z) <= 2.6) pts.push([s * Math.cos(t), s * Math.sin(t), z]); }
    S.curve(pts, { color: c.ink, lw: 2.8, bias: 0.1 });
    S.arrow([0, 0, 0], [1.25 * Math.cos(t), 1.25 * Math.sin(t), 0], { color: c.vio, lw: 2.4, head: 9 });
    S.label([1.25 * Math.cos(t), 1.25 * Math.sin(t), 0], "θ", { color: c.vio, size: 13, it: true });
    S.point([0, 0, 0], { r: 4.5, fill: c.ink, bias: 0.3 });
  }, { az: -55, el: 24, range: 2.0, center: [0, 0, 0] });
  const f2 = fig("cv2b", HR, (ctx, w, h, c) => {
    const [lo, hi] = range(), Mx = Math.max(Math.abs(lo), Math.abs(hi), 1) + 0.6;
    const box = { l: 36, t: 30, w: w - 48, h: h - 66 };
    const { X, Y } = axes(ctx, c, box, [0, 180], [-Mx, Mx], { xt: [0, 45, 90, 135, 180], yt: [-Math.floor(Mx), 0, Math.floor(Mx)], xlabel: "θ (°)" });
    const pts = []; for (let i = 0; i <= 180; i++) pts.push([i, q(i * DEG)]);
    ctx.save(); ctx.beginPath(); ctx.moveTo(X(0), Y(0)); pts.forEach(p => ctx.lineTo(X(p[0]), Y(Math.max(0, p[1])))); ctx.lineTo(X(180), Y(0)); ctx.closePath(); ctx.fillStyle = alphac(c.sig, 0.2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); pts.forEach(p => ctx.lineTo(X(p[0]), Y(Math.min(0, p[1])))); ctx.lineTo(X(180), Y(0)); ctx.closePath(); ctx.fillStyle = alphac(c.fa, 0.2); ctx.fill(); ctx.restore();
    line(ctx, [[X(0), Y(0)], [X(180), Y(0)]], c.muted, 1);
    line(ctx, pts.map(p => [X(p[0]), Y(p[1])]), c.ink, 2.4);
    line(ctx, [[X(st.th), box.t], [X(st.th), box.t + box.h]], c.vio, 1.2, [3, 3]);
    dot(ctx, X(st.th), Y(q(st.th * DEG)), 5.5, c.vio, c.bg);
    const D = st.A * st.C - st.B * st.B, verdict = D > 0 ? (st.A > 0 ? tr("극소 (그릇)", "local minimum (bowl)") : tr("극대 (엎은 그릇)", "local maximum (dome)")) : D < 0 ? tr("saddle", "saddle") : tr("판정 불가 (D = 0)", "no conclusion (D = 0)");
    txt(ctx, `D = AC − B²${eqT(D, 2)}${fx(D, 2)} → ${verdict}`, box.l, 16, { color: D < 0 ? c.fa : D > 0 ? c.sig : c.muted, size: 12, w: "700" });
    txt(ctx, tr("방향 θ의 단면 휘어짐 g″(0)", "slice curvature g″(0) in direction θ"), box.l + box.w, box.t + 14, { color: c.muted, size: 11, align: "right", halo: c.bg });
  });
  function upd() {
    ["A", "B", "C"].forEach((k, i) => { document.getElementById(["i2a", "i2b", "i2c"][i]).value = st[k]; setText(["o2a", "o2b", "o2c"][i], fx(st[k], 1)); });
    const [lo, hi] = range(), D = st.A * st.C - st.B * st.B, t = st.th * DEG;
    const tmax = ((0.5 * Math.atan2(2 * st.B, st.A - st.C) / DEG) + 180) % 180, tmin = (tmax + 90) % 180;
    setText("r2", tr(
      `A${eqT(st.A, 1)}${fx(st.A, 1)}, B${eqT(st.B, 1)}${fx(st.B, 1)}, C${eqT(st.C, 1)}${fx(st.C, 1)} → D = AC − B²${eqT(D, 2)}${fx(D, 2)}\n단면의 휘어짐: θ${eqT(tmin, 0)}${fx(tmin, 0)}°에서 ${fx(lo, 2)} … θ${eqT(tmax, 0)}${fx(tmax, 0)}°에서 ${fx(hi, 2)}\nθ = ${st.th}°: g″(0) = A cos²θ + 2B cos θ sin θ + C sin²θ${eqT(q(t), 3)}${fx(q(t), 3)}`,
      `A${eqT(st.A, 1)}${fx(st.A, 1)}, B${eqT(st.B, 1)}${fx(st.B, 1)}, C${eqT(st.C, 1)}${fx(st.C, 1)} → D = AC − B²${eqT(D, 2)}${fx(D, 2)}\nslice curvature: ${fx(lo, 2)} at θ${eqT(tmin, 0)}${fx(tmin, 0)}° … ${fx(hi, 2)} at θ${eqT(tmax, 0)}${fx(tmax, 0)}°\nθ = ${st.th}°: g″(0) = A cos²θ + 2B cos θ sin θ + C sin²θ${eqT(q(t), 3)}${fx(q(t), 3)}`));
    f1.repaint(); paint(f2);
  }
  [["i2a", "o2a", "A"], ["i2b", "o2b", "B"], ["i2c", "o2c", "C"]].forEach(([i, o, k]) => bindRange(i, o, v => fx(v, 1), v => { st[k] = v; upd(); }));
  bindRange("i2t", "o2t", v => v + "°", v => { st.th = v; upd(); });
  bindSeg("i2p", v => { [st.A, st.B, st.C] = PRE[v]; upd(); });
  upd();
})();

/* ---------- §3 삼각형 밭의 최댓값 / extrema on a triangular field ---------- */
(function () {
  let a = 3, s = 6.8;
  const L1 = 4, L2 = 4 * Math.SQRT2, PER = 8 + 4 * Math.SQRT2, ZT = 0.2, F0 = 15;
  const fT = (x, y) => 10 - (x - a) ** 2 - (y - a) ** 2;
  const zd = v => ZT * (v + F0);
  const onB = u => { // 둘레 위치 → 점 / perimeter position → point
    u = ((u % PER) + PER) % PER;
    if (u <= L1) return [u, 0];
    if (u <= L1 + L2) { const k = (u - L1) / L2; return [4 - 4 * k, 4 * k]; }
    return [0, 4 - (u - L1 - L2)];
  };
  function cands() {
    const out = [];
    if (2 * a < 4) out.push({ p: [a, a], kind: "in" });
    if (a > 0 && a < 4) { out.push({ p: [a, 0], kind: "edge" }); out.push({ p: [0, a], kind: "edge" }); }
    out.push({ p: [2, 2], kind: "edge" });
    [[0, 0], [4, 0], [0, 4]].forEach(p => out.push({ p, kind: "corner" }));
    out.forEach(o => { o.v = fT(o.p[0], o.p[1]); });
    const vmax = Math.max(...out.map(o => o.v)), vmin = Math.min(...out.map(o => o.v));
    out.forEach(o => { o.max = Math.abs(o.v - vmax) < 1e-9; o.min = Math.abs(o.v - vmin) < 1e-9; });
    return { out, vmax, vmin };
  }
  const f1 = fig3("cv3", HR, (S, c) => {
    S.axes({ x: [0, 4.6], y: [0, 4.5], z: [0, 5.4], ticks: 0, labels: false, names: ["x", "y", "f"] });
    S.psurf((u, w) => { const x = u, y = w * (4 - u); return [x, y, zd(fT(x, y))]; }, [0, 4], [0, 1], { nu: 24, nv: 12, color: c.sig, alpha: 0.6, colorBy: "z", mesh: 4 });
    S.curve([[0, 0, 0], [4, 0, 0], [0, 4, 0], [0, 0, 0]], { color: c.muted, lw: 1.4, dash: [5, 4] });
    const bd = []; for (let i = 0; i <= 160; i++) { const p = onB(PER * i / 160); bd.push([p[0], p[1], zd(fT(p[0], p[1]))]); }
    S.curve(bd, { color: c.ink, lw: 2.6, bias: 0.08 });
    const C = cands();
    C.out.forEach(o => {
      const P = [o.p[0], o.p[1], zd(o.v)], colr = o.max ? c.fa : o.min ? c.sig : o.kind === "in" ? c.vio : o.kind === "edge" ? c.ok : c.muted;
      S.point(P, { r: o.max || o.min ? 6.5 : 4.5, fill: colr, bias: 0.3 });
      if (o.max || o.min) S.label(P, `${o.max ? tr("최대", "max") : tr("최소", "min")} ${fx(o.v, 2)}`, { color: colr, size: 12.5, dy: -10 });
    });
    const W = onB(s);
    S.seg([W[0], W[1], 0], [W[0], W[1], zd(fT(W[0], W[1]))], { color: c.vio, lw: 1.2, dash: [3, 3] });
    S.point([W[0], W[1], zd(fT(W[0], W[1]))], { r: 5.5, fill: c.bg, stroke: c.vio, ring: true, bias: 0.4 });
    if (2 * a >= 4) S.point([a, a, zd(10)], { r: 4, fill: c.bg, stroke: c.muted, bias: 0.2 });
  }, { az: 28, el: 26, range: 3.4, center: [1.6, 1.6, 1.8] });
  const f2 = fig("cv3b", HR, (ctx, w, h, c) => {
    const box = { l: 36, t: 30, w: w - 46, h: h - 74 };
    const { X, Y } = axes(ctx, c, box, [0, PER], [-15, 11], { xt: [[0, "0"], [4, "4"], [L1 + L2, fx(L1 + L2, 2)], [PER, fx(PER, 2)]], yt: [-15, -10, -5, 0, 5, 10], xlabel: tr("경계 위치 s", "boundary position s") });
    [L1, L1 + L2].forEach(u => line(ctx, [[X(u), box.t], [X(u), box.t + box.h]], c.muted, 1, [4, 4]));
    txt(ctx, "y = 0", X(L1 / 2), box.t + box.h - 6, { color: c.muted, size: 11, align: "center" });
    txt(ctx, "x + y = 4", X(L1 + L2 / 2), box.t + box.h - 6, { color: c.muted, size: 11, align: "center" });
    txt(ctx, "x = 0", X(L1 + L2 + 2), box.t + box.h - 6, { color: c.muted, size: 11, align: "center" });
    const pts = []; for (let i = 0; i <= 200; i++) { const u = PER * i / 200, p = onB(u); pts.push([X(u), Y(fT(p[0], p[1]))]); }
    line(ctx, pts, c.ink, 2.4);
    if (2 * a < 4) { line(ctx, [[X(0), Y(10)], [X(PER), Y(10)]], c.vio, 1.4, [6, 4]); txt(ctx, tr("안쪽 꼭대기 10", "interior summit 10"), X(PER) - 4, Y(10) - 5, { color: c.vio, size: 11, align: "right", halo: c.bg }); }
    const C = cands();
    [[0, [0, 0]], [a, [a, 0]], [L1, [4, 0]], [L1 + L2 / 2, [2, 2]], [L1 + L2, [0, 4]], [L1 + L2 + (4 - a), [0, a]], [PER, [0, 0]]].forEach(([u, p]) => {
      if (u < 0 || u > PER) return;
      const o = C.out.find(o => Math.abs(o.p[0] - p[0]) < 1e-9 && Math.abs(o.p[1] - p[1]) < 1e-9); if (!o) return;
      dot(ctx, X(u), Y(o.v), o.max || o.min ? 5.5 : 4, o.max ? c.fa : o.min ? c.sig : o.kind === "edge" ? c.ok : c.muted, c.bg);
    });
    const W = onB(s);
    dot(ctx, X(s), Y(fT(W[0], W[1])), 6, c.bg, c.vio);
    txt(ctx, `f${eqT(fT(W[0], W[1]), 2)}${fx(fT(W[0], W[1]), 2)}`, X(s) + 8, Y(fT(W[0], W[1])) - 8, { color: c.vio, size: 11.5, w: "600", halo: c.bg });
    txt(ctx, tr("경계를 걸을 때의 높이", "height along the boundary"), box.l, 16, { color: c.ink, size: 11.5, w: "600" });
  });
  function upd() {
    const C = cands(), W = onB(s);
    const nm = o => `${pt2(o.p, 0)} ${fx(o.v, 2)}`;
    const ins = C.out.filter(o => o.kind === "in"), edg = C.out.filter(o => o.kind === "edge"), cor = C.out.filter(o => o.kind === "corner");
    const mx = C.out.filter(o => o.max).map(o => pt2(o.p, 0)).join(", "), mn = C.out.filter(o => o.min).map(o => pt2(o.p, 0)).join(", ");
    setText("r3", tr(
      `a${eqT(a, 1)}${fx(a, 1)} · 꼭대기 (${fx(a, 1)}, ${fx(a, 1)})는 ${2 * a < 4 ? "밭 안" : "밭 밖"}\n안쪽: ${ins.length ? ins.map(nm).join(" · ") : "없음"} · 변: ${edg.map(nm).join(" · ")} · 꼭짓점: ${cor.map(nm).join(" · ")}\n최댓값 ${fx(C.vmax, 2)} at ${mx} · 최솟값 ${fx(C.vmin, 2)} at ${mn} · 걷는 점 ${pt2(W, 2)}`,
      `a${eqT(a, 1)}${fx(a, 1)} · the summit (${fx(a, 1)}, ${fx(a, 1)}) is ${2 * a < 4 ? "inside" : "outside"} the field\ninterior: ${ins.length ? ins.map(nm).join(" · ") : "none"} · edges: ${edg.map(nm).join(" · ")} · corners: ${cor.map(nm).join(" · ")}\nmaximum ${fx(C.vmax, 2)} at ${mx} · minimum ${fx(C.vmin, 2)} at ${mn} · walker at ${pt2(W, 2)}`));
    f1.repaint(); paint(f2);
  }
  bindRange("i3a", "o3a", v => fx(v, 1), v => { a = v; upd(); });
  bindRange("i3s", "o3s", v => fx(v, 2), v => { s = v; upd(); });
  upd();
})();

/* ---------- §4 least squares 직선 / the least-squares line ---------- */
(function () {
  const XD = [0, 1, 2, 3], YD = [1, 3, 2, 5], ZS4 = 0.06;
  let m = 0.6, b = 2.2;
  const S = (mm, bb) => XD.reduce((s, x, i) => s + (YD[i] - mm * x - bb) ** 2, 0);
  const f1 = fig("cv4", HR, (ctx, w, h, c) => {
    const xr = [-0.6, 3.9], yr = [-0.8, 6.4], box = mapBox(w, h, xr, yr, { l: 30, r: 10, t: 26, b: 26 });
    const X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    ctx.save(); ctx.strokeStyle = c.line; ctx.strokeRect(box.l, box.t, box.w, box.h); ctx.restore();
    [0, 1, 2, 3].forEach(v => txt(ctx, String(v), X(v), box.t + box.h + 14, { color: c.muted, size: 10.5, align: "center", mono: true }));
    [0, 2, 4, 6].forEach(v => txt(ctx, String(v), box.l - 5, Y(v) + 3.5, { color: c.muted, size: 10.5, align: "right", mono: true }));
    clipBox(ctx, box);
    XD.forEach((x, i) => {
      const yl = m * x + b, r = YD[i] - yl, side = Math.abs(r), sx = x + side <= xr[1] ? 1 : -1;
      ctx.save(); ctx.fillStyle = alphac(c.fa, 0.16); ctx.strokeStyle = alphac(c.fa, 0.7); ctx.lineWidth = 1;
      const x0 = X(x), x1 = X(x + sx * side), y0 = Y(Math.min(YD[i], yl)), y1 = Y(Math.max(YD[i], yl));
      ctx.fillRect(Math.min(x0, x1), y1, Math.abs(x1 - x0), y0 - y1); ctx.strokeRect(Math.min(x0, x1), y1, Math.abs(x1 - x0), y0 - y1); ctx.restore();
      line(ctx, [[X(x), Y(YD[i])], [X(x), Y(yl)]], c.fa, 2);
    });
    line(ctx, [[X(xr[0]), Y(m * xr[0] + b)], [X(xr[1]), Y(m * xr[1] + b)]], c.fa, 2.6);
    ctx.restore();
    XD.forEach((x, i) => dot(ctx, X(x), Y(YD[i]), 5.5, c.ink, c.bg));
    txt(ctx, `y${eqT(m, 2)}${fx(m, 2)}x ${b < 0 ? "−" : "+"} ${fx(Math.abs(b), 2)}`, box.l + 6, box.t + 16, { color: c.fa, size: 12, w: "600", halo: c.bg });
    txt(ctx, `S = ${tr("빨간 넓이의 합", "total red area")}${eqT(S(m, b), 3)}${fx(S(m, b), 3)}`, box.l + box.w - 6, box.t + box.h - 8, { color: c.ink, size: 12, w: "600", align: "right", halo: c.bg });
  });
  const f2 = fig3("cv4b", HR, (Sc, c) => {
    Sc.axes({ x: [0, 2.3], y: [-0.4, 2.5], z: [0, 2.4], ticks: 0, labels: false, names: ["m", "b", "S"] });
    Sc.surface((mm, bb) => ZS4 * S(mm, bb), [0.3, 1.9], [-0.2, 2.4], { n: 28, color: c.sig, alpha: 0.6, colorBy: "z", mesh: 4 });
    Sc.contour((mm, bb) => S(mm, bb), [3, 4, 6, 10, 16], [0.3, 1.9], [-0.2, 2.4], { z: 0, color: c.muted, lw: 1.1, n: 50 });
    const P = [m, b, ZS4 * S(m, b)], Q = [1.1, 1.1, ZS4 * 2.7];
    Sc.seg([m, b, 0], P, { color: c.fa, lw: 1.2, dash: [3, 3] });
    Sc.point(P, { r: 6, fill: c.fa, bias: 0.4 }); Sc.point(Q, { r: 5, fill: c.ink, bias: 0.4 });
    Sc.label(Q, tr("바닥 (1.1, 1.1)", "bottom (1.1, 1.1)"), { color: c.ink, size: 12, dy: 18 });
  }, { az: 40, el: 30, range: 1.9, center: [1.1, 1.1, 0.7] });
  function upd() {
    const res = XD.map((x, i) => YD[i] - m * x - b);
    document.getElementById("i4m").value = m; document.getElementById("i4b").value = b; setText("o4m", fx(m, 2)); setText("o4b", fx(b, 2));
    setText("r4", tr(
      `m${eqT(m, 2)}${fx(m, 2)}, b${eqT(b, 2)}${fx(b, 2)} · residual ${res.map(r => fx(r, 2)).join(", ")} · S${eqT(S(m, b), 3)}${fx(S(m, b), 3)}\n가장 좋은 직선: m = b = 1.1, S = 2.7 (정규방정식 14m + 6b = 22, 6m + 4b = 11)`,
      `m${eqT(m, 2)}${fx(m, 2)}, b${eqT(b, 2)}${fx(b, 2)} · residuals ${res.map(r => fx(r, 2)).join(", ")} · S${eqT(S(m, b), 3)}${fx(S(m, b), 3)}\nbest line: m = b = 1.1, S = 2.7 (normal equations 14m + 6b = 22, 6m + 4b = 11)`));
    paint(f1); f2.repaint();
  }
  bindRange("i4m", "o4m", v => fx(v, 2), v => { m = v; upd(); });
  bindRange("i4b", "o4b", v => fx(v, 2), v => { b = v; upd(); });
  document.getElementById("b4m").addEventListener("click", () => { m = 1.1; b = 1.1; upd(); });
  upd();
})();

/* ---------- §5 Lagrange 유도 그림 / Lagrange derivation figure ---------- */
(function () {
  const ax = Math.sqrt(8), ay = Math.sqrt(2), xr = [-3.2, 3.2], yr = [-1.9, 1.9];
  const ell = () => { const p = []; for (let i = 0; i <= 120; i++) { const t = 2 * Math.PI * i / 120; p.push([ax * Math.cos(t), ay * Math.sin(t)]); } return p; };
  const base = (ctx, w, h, c, hi) => {
    const box = mapBox(w, h, xr, yr, { l: 6, r: 6, t: 30, b: 8 }), X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    contour2(ctx, (x, y) => x * y, [0.5, 1, 2, 3, 4], xr, yr, X, Y, { color: alphac(c.fa, 0.45), lw: 1 });
    contour2(ctx, (x, y) => x * y, [-0.5, -1, -2, -3, -4], xr, yr, X, Y, { color: alphac(c.sig, 0.45), lw: 1 });
    if (hi !== undefined) contour2(ctx, (x, y) => x * y, [hi], xr, yr, X, Y, { color: c.ink, lw: 2, dash: hi === 2 ? null : [5, 4], n: 90 });
    line(ctx, ell().map(p => [X(p[0]), Y(p[1])]), c.vio, 2.6);
    return { X, Y, s: box.s };
  };
  fig("d5a", HS, (ctx, w, h, c) => {
    const t = 20 * DEG, P = [ax * Math.cos(t), ay * Math.sin(t)], f0 = P[0] * P[1], { X, Y } = base(ctx, w, h, c, f0);
    const T = V3.unit([-ax * Math.sin(t), ay * Math.cos(t), 0]);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 0.9 * T[0]), Y(P[1] + 0.9 * T[1]), c.ink, 2.6, 10);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 0.32 * P[1]), Y(P[1] + 0.32 * P[0]), c.fa, 2.6, 10);
    dot(ctx, X(P[0]), Y(P[1]), 4.5, c.ink);
    txt(ctx, "r′", X(P[0] + 0.9 * T[0]) - 6, Y(P[1] + 0.9 * T[1]) - 6, { color: c.ink, size: 12.5, w: "700", align: "right", halo: c.bg });
    txt(ctx, "∇f", X(P[0] + 0.32 * P[1]) + 6, Y(P[1] + 0.32 * P[0]) + 4, { color: c.fa, size: 12.5, w: "700", halo: c.bg });
    txt(ctx, tr("f = 1.29, 아직 오름", "f = 1.29, still rising"), w - 8, 18, { color: c.ink, size: 11, align: "right" });
  });
  fig("d5b", HS, (ctx, w, h, c) => {
    const P = [2, 1], { X, Y } = base(ctx, w, h, c, 2), T = V3.unit([-2, 1, 0]);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 1.0 * T[0]), Y(P[1] + 1.0 * T[1]), c.ink, 2.6, 10);
    dot(ctx, X(P[0]), Y(P[1]), 5, c.ink, c.bg);
    txt(ctx, "xy = 2", X(-2.6), Y(-0.77) + 16, { color: c.ink, size: 11.5, w: "600", halo: c.bg });
    txt(ctx, "(2, 1)", X(P[0]) + 8, Y(P[1]) - 6, { color: c.ink, size: 11.5, halo: c.bg });
    txt(ctx, tr("닿기만 함 (접함)", "just touching (tangent)"), w - 8, 18, { color: c.ink, size: 11, align: "right" });
  });
  fig("d5c", HS, (ctx, w, h, c) => {
    const xr2 = [0.7, 3.4], yr2 = [0.05, 2.75], box = mapBox(w, h, xr2, yr2, { l: 6, r: 6, t: 26, b: 8 }), X = v => box.l + (v - xr2[0]) * box.s, Y = v => box.t + box.h - (v - yr2[0]) * box.s;
    contour2(ctx, (x, y) => x * y, [2], xr2, yr2, X, Y, { color: c.ink, lw: 1.6, n: 70 });
    const pe = []; for (let i = 0; i <= 60; i++) { const t = -0.2 + 1.2 * i / 60; pe.push([X(ax * Math.cos(t)), Y(ay * Math.sin(t))]); }
    line(ctx, pe, c.vio, 2.2);
    const P = [2, 1], g = [4, 8], f = [1, 2];
    line(ctx, [[X(P[0]), Y(P[1])], [X(P[0] + 0.2 * g[0]), Y(P[1] + 0.2 * g[1])]], alphac(c.vio, 0.55), 7);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 0.2 * g[0]), Y(P[1] + 0.2 * g[1]), c.vio, 2, 11);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 0.55 * f[0]), Y(P[1] + 0.55 * f[1]), c.fa, 3, 11);
    const T = V3.unit([-2, 1, 0]), gu = V3.unit([g[0], -g[1], 0]);
    rmark2(ctx, X(P[0]), Y(P[1]), [T[0], -T[1]], [gu[0], gu[1]], 10, c.ink);
    dot(ctx, X(P[0]), Y(P[1]), 4.5, c.ink);
    txt(ctx, "∇g = (4, 8)", X(P[0] + 0.2 * g[0]) + 6, Y(P[1] + 0.2 * g[1]) + 12, { color: c.vio, size: 12, w: "700", halo: c.bg });
    txt(ctx, "∇f = (1, 2) = ¼ ∇g", X(P[0] + 0.55 * f[0]) - 6, Y(P[1] + 0.55 * f[1]) + 4, { color: c.fa, size: 12, w: "700", align: "right", halo: c.bg });
  });
})();

/* ---------- §5 타원 위를 미끄러지는 점 / a point sliding on the ellipse ---------- */
(function () {
  const ax = Math.sqrt(8), ay = Math.sqrt(2);
  let t = 20;
  let geo = null;
  const f = fig("cv5", w => (w >= 700 ? Math.round(Math.min(420, Math.max(300, w * 0.48))) : Math.round(Math.min(720, w * 1.35))), (ctx, w, h, c) => {
    const side = w >= 700, L = side ? { x: 0, y: 0, w: w * 0.58, h } : { x: 0, y: 0, w, h: h * 0.6 }, R = side ? { x: w * 0.6, y: 0, w: w * 0.4, h } : { x: 0, y: h * 0.62, w, h: h * 0.38 };
    const xr = [-3.4, 3.4], yr = [-2.6, 2.6], box = mapBox(L.w, L.h, xr, yr, { l: 8, r: 8, t: 10, b: 10 });
    box.l += L.x; box.t += L.y;
    const X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    contour2(ctx, (x, y) => x * y, [0.5, 1, 2, 3, 4, 6], xr, yr, X, Y, { color: alphac(c.fa, 0.5), lw: 1.1 });
    contour2(ctx, (x, y) => x * y, [-0.5, -1, -2, -3, -4, -6], xr, yr, X, Y, { color: alphac(c.sig, 0.5), lw: 1.1 });
    line(ctx, [[X(xr[0]), Y(0)], [X(xr[1]), Y(0)]], c.line, 1); line(ctx, [[X(0), Y(yr[0])], [X(0), Y(yr[1])]], c.line, 1);
    const tr_ = t * DEG, P = [ax * Math.cos(tr_), ay * Math.sin(tr_)], fP = P[0] * P[1];
    contour2(ctx, (x, y) => x * y, [fP], xr, yr, X, Y, { color: c.ink, lw: 1.6, dash: [5, 4], n: 90 });
    const el = []; for (let i = 0; i <= 120; i++) { const a = 2 * Math.PI * i / 120; el.push([X(ax * Math.cos(a)), Y(ay * Math.sin(a))]); }
    line(ctx, el, c.vio, 3);
    const gf = [P[1], P[0]], gg = [2 * P[0], 8 * P[1]];
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 0.1 * gg[0]), Y(P[1] + 0.1 * gg[1]), c.vio, 3, 11);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 0.4 * gf[0]), Y(P[1] + 0.4 * gf[1]), c.fa, 3, 11);
    dot(ctx, X(P[0]), Y(P[1]), 7, c.bg, c.ink);
    txt(ctx, "∇f", X(P[0] + 0.4 * gf[0]) + 6, Y(P[1] + 0.4 * gf[1]) - 4, { color: c.fa, size: 13, w: "700", halo: c.bg });
    txt(ctx, "∇g", X(P[0] + 0.1 * gg[0]) + 6, Y(P[1] + 0.1 * gg[1]) + 12, { color: c.vio, size: 13, w: "700", halo: c.bg });
    txt(ctx, "x² + 4y² = 8", X(-2.2), Y(-1.75), { color: c.vio, size: 12, w: "600", halo: c.bg });
    // 아래·오른쪽 그래프: 타원 위의 f / graph of f along the ellipse
    const gb = { l: R.x + 38, t: R.y + 26, w: R.w - 48, h: R.h - 60 };
    const axg = axes(ctx, c, gb, [0, 360], [-2.5, 2.5], { xt: [0, 90, 180, 270, 360], yt: [-2, 0, 2], xlabel: "t (°)" });
    line(ctx, [[gb.l, axg.Y(0)], [gb.l + gb.w, axg.Y(0)]], c.muted, 1);
    const pts = []; for (let i = 0; i <= 180; i++) { const a = 2 * i; pts.push([axg.X(a), axg.Y(2 * Math.sin(2 * a * DEG))]); }
    line(ctx, pts, c.ink, 2.2);
    [45, 225].forEach(a => dot(ctx, axg.X(a), axg.Y(2), 4.5, c.fa)); [135, 315].forEach(a => dot(ctx, axg.X(a), axg.Y(-2), 4.5, c.sig));
    line(ctx, [[axg.X(t), gb.t], [axg.X(t), gb.t + gb.h]], c.vio, 1.2, [3, 3]);
    dot(ctx, axg.X(t), axg.Y(fP), 6, c.vio, c.bg);
    txt(ctx, tr("타원 위의 f = xy", "f = xy along the ellipse"), gb.l, R.y + 16, { color: c.ink, size: 11.5, w: "600" });
    geo = { X, Y, box, gb, axg };
  });
  dragOn(f, (sx, sy) => {
    if (!geo) return null;
    if (sx >= geo.gb.l && sx <= geo.gb.l + geo.gb.w && sy >= geo.gb.t - 8 && sy <= geo.gb.t + geo.gb.h + 8) return "R";
    if (sx >= geo.box.l && sx <= geo.box.l + geo.box.w && sy >= geo.box.t && sy <= geo.box.t + geo.box.h) return "L";
    return null;
  }, (k, sx, sy) => {
    if (k === "R") t = clamp((sx - geo.gb.l) / geo.gb.w * 360, 0, 360);
    else { const x = (sx - geo.box.l) / geo.box.s - 3.4, y = (geo.box.t + geo.box.h - sy) / geo.box.s - 2.6; t = ((Math.atan2(y / ay, x / ax) / DEG) + 360) % 360; }
    t = Math.round(t * 2) / 2; upd();
  });
  function upd() {
    const a = t * DEG, P = [ax * Math.cos(a), ay * Math.sin(a)], gf = [P[1], P[0]], gg = [2 * P[0], 8 * P[1]];
    const cr = gf[0] * gg[1] - gf[1] * gg[0], dt = gf[0] * gg[0] + gf[1] * gg[1], ang = Math.atan2(Math.abs(cr), dt) / DEG;
    const lam = Math.abs(cr) < 1e-6 * (1 + Math.hypot(...gf) * Math.hypot(...gg)) || ang < 0.6 || ang > 179.4 ? `λ${eqT(dt / (gg[0] * gg[0] + gg[1] * gg[1]), 3)}${fx(dt / (gg[0] * gg[0] + gg[1] * gg[1]), 3)}` : tr("나란하지 않음", "not parallel");
    setText("r5", tr(
      `t${eqT(t, 1)}${fx(t, 1)}° · P = ${pt2(P, 3)} · f = xy${eqT(P[0] * P[1], 3)}${fx(P[0] * P[1], 3)}\n∇f = (y, x) = ${pt2(gf, 3)} · ∇g = (2x, 8y) = ${pt2(gg, 3)} · 사이각 ${fx(ang, 1)}° → ${lam}\n최대 2 at (2, 1), (−2, −1) · 최소 −2 at (2, −1), (−2, 1)`,
      `t${eqT(t, 1)}${fx(t, 1)}° · P = ${pt2(P, 3)} · f = xy${eqT(P[0] * P[1], 3)}${fx(P[0] * P[1], 3)}\n∇f = (y, x) = ${pt2(gf, 3)} · ∇g = (2x, 8y) = ${pt2(gg, 3)} · angle ${fx(ang, 1)}° → ${lam}\nmaximum 2 at (2, 1), (−2, −1) · minimum −2 at (2, −1), (−2, 1)`));
    paint(f);
  }
  upd();
})();

/* ---------- §5 말안장 위로 올린 제약 곡선 / the constraint lifted onto the saddle ---------- */
(function () {
  const ax = Math.sqrt(8), ay = Math.sqrt(2), ZS = 0.4, Z0 = 2.0, zd = v => ZS * v + Z0;
  fig3("cv6", H3, (S, c) => {
    S.axes({ x: [-3.3, 3.6], y: [-3.3, 3.6], z: [0, 4.3], ticks: 0, labels: false });
    S.psurf((r, a) => { const x = r * Math.cos(a), y = r * Math.sin(a); return [x, y, zd(x * y)]; }, [0, 3], [0, 2 * Math.PI], { nu: 12, nv: 48, color: c.sig, alpha: 0.45, colorBy: "z", mesh: 4 });
    const N = 96, fl = [], up = [];
    for (let i = 0; i <= N; i++) { const t = 2 * Math.PI * i / N, x = ax * Math.cos(t), y = ay * Math.sin(t); fl.push([x, y, 0]); up.push([x, y, zd(x * y)]); }
    for (let i = 0; i < N; i += 2) S.poly([fl[i], fl[i + 2], up[i + 2], up[i]], { fill: c.vio, alpha: 0.12, shade: false, seam: false });
    S.curve(fl, { color: c.vio, lw: 2.4 });
    S.curve(up, { color: c.ink, lw: 3, bias: 0.1 });
    [[2, 1, 2], [-2, -1, 2], [2, -1, -2], [-2, 1, -2]].forEach(([x, y, v]) => {
      const P = [x, y, zd(v)], col = v > 0 ? c.fa : c.sig;
      S.point(P, { r: 6, fill: col, bias: 0.3 });
      S.label(P, `${v > 0 ? tr("최대", "max") : tr("최소", "min")} ${v}`, { color: col, size: 12, dy: v > 0 ? -10 : 18 });
      S.seg([x, y, 0], P, { color: col, lw: 1, dash: [3, 3] });
    });
    S.text2d(10, 18, tr("z = xy (높이 0.4배) 위의 타원 x² + 4y² = 8", "the ellipse x² + 4y² = 8 on z = xy (heights × 0.4)"), { color: c.muted, size: 11 });
  }, { az: 35, el: 28, range: 3.5, center: [0, 0, 1.8] });
})();

/* ---------- §6 제약 두 개: 원기둥과 기운 평면 / two constraints: cylinder and tilted plane ---------- */
(function () {
  let t = 63.4;
  const ts = Math.atan2(2, 1);
  const E = a => [Math.cos(a), Math.sin(a), Math.cos(a) + 2 * Math.sin(a)];
  const f = fig3("cv7", H3, (S, c) => {
    S.axes({ x: [-2, 2.4], y: [-2, 2.4], z: [-3.2, 3.6], ticks: 1, labels: false });
    S.psurf((a, z) => [Math.cos(a), Math.sin(a), z], [0, 2 * Math.PI], [-3, 3], { nu: 40, nv: 6, color: c.sig, alpha: 0.16, mesh: 4 });
    S.psurf((x, y) => [x, y, x + 2 * y], [-1.5, 1.5], [-1.5, 1.5], { n: 12, color: c.miss, alpha: 0.2, mesh: 3, zclip: [-3.2, 3.2] });
    const el = []; for (let i = 0; i <= 120; i++) el.push(E(2 * Math.PI * i / 120));
    S.curve(el, { color: c.ink, lw: 3, bias: 0.1 });
    const Hi = E(ts), Lo = E(ts + Math.PI);
    S.point(Hi, { r: 6, fill: c.fa, bias: 0.3 }); S.label(Hi, tr("최고점", "highest"), { color: c.fa, size: 12, dx: -12, dy: -8, align: "right" });
    S.point(Lo, { r: 6, fill: c.sig, bias: 0.3 }); S.label(Lo, tr("최저점", "lowest"), { color: c.sig, size: 12, dy: 18 });
    const a = t * DEG, P = E(a), T = V3.unit([-Math.sin(a), Math.cos(a), -Math.sin(a) + 2 * Math.cos(a)]);
    const gg = [2 * P[0], 2 * P[1], 0], gh = [1, 2, -1], k = 0.45;
    S.arrow(P, V3.add(P, V3.mul(T, 0.9)), { color: c.ink, lw: 2.6, head: 10, bias: 0.3 });
    S.arrow(P, V3.add(P, [0, 0, 0.9]), { color: c.fa, lw: 3, head: 11, bias: 0.3 });
    S.arrow(P, V3.add(P, V3.mul(gg, k)), { color: c.vio, lw: 2.6, head: 10, bias: 0.3 });
    S.arrow(P, V3.add(P, V3.mul(gh, k)), { color: c.miss, lw: 2.6, head: 10, bias: 0.3 });
    if (Math.abs(a - ts) < 0.6 * DEG) {
      const l = Math.sqrt(5) / 2, A1 = V3.add(P, V3.mul(gg, 0.9 * l));
      S.arrow(P, A1, { color: c.vio, lw: 1.8, head: 9, dash: [5, 3], bias: 0.35 });
      S.arrow(A1, V3.add(A1, V3.mul(gh, -0.9)), { color: c.miss, lw: 1.8, head: 9, dash: [5, 3], bias: 0.35 });
    }
    S.point(P, { r: 5.5, fill: c.ink, bias: 0.4 });
    S.label(V3.add(P, [0, 0, 0.9]), "∇f", { color: c.fa, size: 13, w: "700" });
    S.label(V3.add(P, V3.mul(gg, k)), "∇g", { color: c.vio, size: 13, w: "700", dy: 14 });
    S.label(V3.add(P, V3.mul(gh, k)), "∇h", { color: c.miss, size: 13, w: "700" });
    S.label(V3.add(P, V3.mul(T, 0.9)), "T", { color: c.ink, size: 13, w: "700" });
  }, { az: 30, el: 18, range: 3.4, center: [0, 0, 0.2] });
  function upd() {
    const a = t * DEG, P = E(a), Tr = [-Math.sin(a), Math.cos(a), -Math.sin(a) + 2 * Math.cos(a)], T = V3.unit(Tr), d = T[2];
    const at = Math.abs(a - ts) < 0.6 * DEG || Math.abs(a - ts - Math.PI) < 0.6 * DEG;
    setText("r7", tr(
      `t${eqT(t, 1)}${fx(t, 1)}° · 점 ${pt2(P, 3)} · 높이 z${eqT(P[2], 3)}${fx(P[2], 3)}\n∇f · T${eqT(d, 3)}${fx(d, 3)} ${at ? "→ 0: extremum (∇f가 ∇g, ∇h의 평면 안)" : "≠ 0: 더 오르거나 내릴 수 있음"}\n최고점 ≈ (0.447, 0.894, 2.236), λ = √5/2 ≈ 1.118, μ = −1: λ∇g + μ∇h = (1, 2, 0) + (−1, −2, 1) = (0, 0, 1) = ∇f`,
      `t${eqT(t, 1)}${fx(t, 1)}° · point ${pt2(P, 3)} · height z${eqT(P[2], 3)}${fx(P[2], 3)}\n∇f · T${eqT(d, 3)}${fx(d, 3)} ${at ? "→ 0: an extremum (∇f lies in the plane of ∇g and ∇h)" : "≠ 0: you can still go up or down"}\nhighest point ≈ (0.447, 0.894, 2.236), λ = √5/2 ≈ 1.118, μ = −1: λ∇g + μ∇h = (1, 2, 0) + (−1, −2, 1) = (0, 0, 1) = ∇f`));
    f.repaint();
  }
  bindRange("i7t", "o7t", v => fx(v, 1) + "°", v => { t = v; upd(); });
  upd();
})();
