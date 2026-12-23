/* 8장 Chain rule과 gradient: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 8, Chain Rule and Gradient: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: x 쪽 (f_x, Δx) = 주황 (c.miss), y 쪽 = 초록 (c.ok), 높이 = 파랑 (c.sig), ∇f = 빨강 (c.fa), 방향 u·r′ = 보라 (c.vio), 결과 = 검정 (c.ink)
   무대 / stage: 그릇 f = x² + xy + y², 산 h = 9 − f (bowl and hill) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const HR = w => Math.round(Math.min(430, Math.max(280, w * 0.86)));   // 두 칸 그림 높이 / height of side-by-side canvases
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const pt2 = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
const fB = (x, y) => x * x + x * y + y * y;                // 그릇 / bowl
const gB = (x, y) => [2 * x + y, x + 2 * y];               // 그릇의 gradient / gradient of the bowl
const hH = (x, y) => 9 - fB(x, y);                         // 산 / hill
const gH = (x, y) => [-(2 * x + y), -(x + 2 * y)];         // 산의 gradient / gradient of the hill
const ZS = 0.3, Z0 = 5;                                    // 산 높이 그리기: z = 0.3 (h + 5) / drawing the hill: z = 0.3 (h + 5)
const zd = h => ZS * (h + Z0);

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
    ctx.save(); ctx.strokeStyle = typeof o.color === "function" ? o.color(L, li) : (o.color || "#888"); ctx.lineWidth = typeof o.lw === "function" ? o.lw(L) : (o.lw || 1.2);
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
/* 높이 색 바탕 (한 색 계열, 옅게) / height-tinted background (one hue, light) */
function heat2(ctx, c, f, xr, yr, X, Y, lo, hi, base, n = 56, k = 0.55) {
  const hx = (xr[1] - xr[0]) / n, hy = (yr[1] - yr[0]) / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = f(xr[0] + (i + 0.5) * hx, yr[0] + (j + 0.5) * hy);
    ctx.fillStyle = rampc(c, base, k * (v - lo) / (hi - lo));
    const x0 = X(xr[0] + i * hx), x1 = X(xr[0] + (i + 1) * hx), y0 = Y(yr[0] + j * hy), y1 = Y(yr[0] + (j + 1) * hy);
    ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) + 0.7, Math.abs(y1 - y0) + 0.7);
  }
}
/* 직각 표시 (화면 좌표) / right-angle mark in screen coordinates */
function rmark2(ctx, x, y, u, v, s, color) {
  line(ctx, [[x + u[0] * s, y + u[1] * s], [x + (u[0] + v[0]) * s, y + (u[1] + v[1]) * s], [x + v[0] * s, y + v[1] * s]], color, 1.3);
}
/* 2D 지도의 바탕: 산 h의 색과 level curve / map background: tint and contours of the hill h */
function hillMap(ctx, c, xr, yr, X, Y, levels) {
  heat2(ctx, c, hH, xr, yr, X, Y, -6, 9, c.sig, 56, 0.3);
  contour2(ctx, hH, levels, xr, yr, X, Y, { color: c.muted, lw: 1, alpha: 0.75 });
}

/* ---------- §1 tree diagram과 원 위의 걷기 / tree diagram and the walk around the circle ---------- */
(function () {
  let t = 0.52, player = null;
  const K = 0.8;  // 속도 화살표 배율 / velocity arrow scale
  const f1 = fig3("cv1", HR, (S, c) => {
    S.axes({ x: [-1.9, 2.2], y: [-1.9, 2.2], z: [0, 3.7], ticks: 1, labels: false });
    S.psurf((r, a) => [r * Math.cos(a), r * Math.sin(a), fB(r * Math.cos(a), r * Math.sin(a))], [0, 1.5], [0, 2 * Math.PI], { nu: 12, nv: 44, color: c.sig, alpha: 0.5, colorBy: "z", mesh: 4 });
    const circ = [], lift = [];
    for (let i = 0; i <= 96; i++) { const a = 2 * Math.PI * i / 96, x = Math.cos(a), y = Math.sin(a); circ.push([x, y, 0]); lift.push([x, y, fB(x, y)]); }
    S.curve(circ, { color: c.muted, lw: 1.3, dash: [5, 4] });
    S.curve(lift, { color: c.ink, lw: 2.2, bias: 0.06 });
    const x = Math.cos(t), y = Math.sin(t), z = fB(x, y), xp = -Math.sin(t), yp = Math.cos(t), g = gB(x, y), zp = g[0] * xp + g[1] * yp;
    const Q = [x, y, 0], P = [x, y, z], Qx = [x + K * xp, y, 0], Qv = [x + K * xp, y + K * yp, 0];
    S.seg(Q, P, { color: c.muted, lw: 1.2, dash: [3, 3] });
    S.arrow(Q, Qx, { color: c.miss, lw: 2.4, head: 9 }); S.arrow(Qx, Qv, { color: c.ok, lw: 2.4, head: 9 });
    S.arrow(Q, Qv, { color: c.vio, lw: 2.2, head: 10, alpha: 0.85 });
    const H = [Qv[0], Qv[1], z], T = [Qv[0], Qv[1], z + K * zp];
    S.seg(P, H, { color: c.vio, lw: 1.4, dash: [4, 3], alpha: 0.8, bias: 0.3 });
    S.arrow(H, T, { color: c.sig, lw: 2.8, head: 9, bias: 0.3 });
    S.arrow(P, T, { color: c.ink, lw: 2.8, head: 11, bias: 0.3 });
    S.point(P, { r: 5.5, fill: c.ink, bias: 0.4 }); S.point(Q, { r: 4.5, fill: c.bg, stroke: c.ink });
    S.label(Q, tr("개미", "ant"), { color: c.ink, size: 12, dx: -34, dy: 14 });
    S.label(T, "dz/dt", { color: c.sig, size: 12.5, dx: 6, dy: 4 });
    S.text2d(10, 18, tr("높이 = 온도 z = f(x, y)", "height = temperature z = f(x, y)"), { color: c.muted, size: 11 });
  }, { az: 28, el: 24, range: 2.25, center: [0, 0, 1.1] });
  const f2 = fig("cv1t", HR, (ctx, w, h, c) => {
    const x = Math.cos(t), y = Math.sin(t), g = gB(x, y), xp = -Math.sin(t), yp = Math.cos(t), p1 = g[0] * xp, p2 = g[1] * yp, dz = p1 + p2;
    const fs = Math.max(11, Math.min(13, w / 32));
    const Zn = [w / 2, 34], Xn = [w * 0.27, h * 0.33], Yn = [w * 0.73, h * 0.33], T1 = [w * 0.27, h * 0.57], T2 = [w * 0.73, h * 0.57];
    line(ctx, [Zn, Xn], c.miss, 2.6); line(ctx, [Zn, Yn], c.ok, 2.6); line(ctx, [Xn, T1], c.miss, 2.6); line(ctx, [Yn, T2], c.ok, 2.6);
    [[Zn, "z"], [Xn, "x"], [Yn, "y"], [T1, "t"], [T2, "t"]].forEach(([p, s]) => { dot(ctx, p[0], p[1], 14, c.bg, c.ink); txt(ctx, s, p[0], p[1] + 5, { color: c.ink, size: 15, align: "center", it: true, w: "600" }); });
    const lab = (a, b, s, col, side) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; txt(ctx, s, mx + side * 10, my + 4, { color: col, size: fs, align: side < 0 ? "right" : "left", halo: c.bg }); };
    lab(Zn, Xn, "f_x" + eqT(g[0], 2) + fx(g[0], 2), c.miss, -1); lab(Zn, Yn, "f_y" + eqT(g[1], 2) + fx(g[1], 2), c.ok, 1);
    lab(Xn, T1, "x′" + eqT(xp, 2) + fx(xp, 2), c.miss, -1); lab(Yn, T2, "y′" + eqT(yp, 2) + fx(yp, 2), c.ok, 1);
    txt(ctx, tr("곱", "product") + ": " + fx(p1, 2), T1[0], T1[1] + 34, { color: c.miss, size: fs, align: "center", w: "600" });
    txt(ctx, tr("곱", "product") + ": " + fx(p2, 2), T2[0], T2[1] + 34, { color: c.ok, size: fs, align: "center", w: "600" });
    // 수직선 위의 덧셈 / the sum on a number line
    const box = { l: 26, t: h - 62, w: w - 52, h: 24 }, X = v => box.l + (v + 2.5) / 5 * box.w, yl = box.t + 14;
    line(ctx, [[box.l, yl], [box.l + box.w, yl]], c.muted, 1);
    [-2, -1, 0, 1, 2].forEach(v => { line(ctx, [[X(v), yl - 4], [X(v), yl + 4]], c.muted, 1); txt(ctx, fx(v, 0), X(v), yl + 18, { color: c.muted, size: 10.5, align: "center", mono: true }); });
    if (Math.abs(p1) > 0.02) arrow(ctx, X(0), yl - 8, X(p1), yl - 8, c.miss, 3, 9);
    if (Math.abs(p2) > 0.02) arrow(ctx, X(p1), yl - 16, X(p1 + p2), yl - 16, c.ok, 3, 9);
    dot(ctx, X(dz), yl, 5.5, c.ink, c.bg);
    txt(ctx, "dz/dt" + eqT(dz, 3) + fx(dz, 3), X(dz), yl - 26, { color: c.ink, size: fs, align: "center", w: "700", halo: c.bg });
    txt(ctx, tr("가지마다 곱하고, 길마다 더한다", "multiply along branches, add over paths"), w / 2, h - 8, { color: c.muted, size: 11, align: "center" });
  });
  function upd() {
    const x = Math.cos(t), y = Math.sin(t), g = gB(x, y), xp = -Math.sin(t), yp = Math.cos(t), p1 = g[0] * xp, p2 = g[1] * yp;
    document.getElementById("i1t").value = t.toFixed(2); setText("o1t", fx(t, 2));
    setText("r1", `t${eqT(t, 2)}${fx(t, 2)} · (x, y) = ${pt2([x, y], 3)} · z${eqT(fB(x, y), 3)}${fx(fB(x, y), 3)}\nf_x${eqT(g[0], 3)}${fx(g[0], 3)}, f_y${eqT(g[1], 3)}${fx(g[1], 3)} · x′${eqT(xp, 3)}${fx(xp, 3)}, y′${eqT(yp, 3)}${fx(yp, 3)}\ndz/dt = f_x x′ + f_y y′${eqT(p1, 3)}${fx(p1, 3)} + ${fx(p2, 3)}${eqT(p1 + p2, 3)}${fx(p1 + p2, 3)}  (cos 2t${eqT(Math.cos(2 * t), 3)}${fx(Math.cos(2 * t), 3)})`);
    f1.repaint(); paint(f2);
  }
  bindRange("i1t", "o1t", v => fx(v, 2), v => { t = v; upd(); });
  const btn = document.getElementById("b1p");
  btn.addEventListener("click", () => {
    if (!player) player = anim(f1, dt => { t = (t + dt * 0.7) % (2 * Math.PI); upd(); return true; });
    if (player.playing) { player.pause(); btn.textContent = tr("▶ 걷기", "▶ Walk"); } else { player.play(); btn.textContent = tr("❚❚ 멈춤", "❚❚ Pause"); }
  });
  upd();
})();

/* ---------- §1 chain rule 유도 그림 / chain-rule derivation figure ---------- */
(function () {
  const t0 = Math.PI / 6, dt = 0.35;
  const A = [Math.cos(t0), Math.sin(t0)], B = [Math.cos(t0 + dt), Math.sin(t0 + dt)];
  fig("d1a", HS, (ctx, w, h, c) => {
    const xr = [0.4, 1.12], yr = [0.3, 0.98], box = mapBox(w, h, xr, yr, { l: 12, r: 12, t: 22, b: 20 });
    const X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    const arc = [];
    for (let i = 0; i <= 60; i++) { const a = t0 - 0.25 + (dt + 0.5) * i / 60; arc.push([X(Math.cos(a)), Y(Math.sin(a))]); }
    line(ctx, arc, c.muted, 1.2, [5, 4]);
    const seg = []; for (let i = 0; i <= 30; i++) { const a = t0 + dt * i / 30; seg.push([X(Math.cos(a)), Y(Math.sin(a))]); }
    line(ctx, seg, c.ink, 3);
    arrow(ctx, X(A[0]), Y(A[1]), X(B[0]), Y(A[1]), c.miss, 2.6, 9);
    arrow(ctx, X(B[0]), Y(A[1]), X(B[0]), Y(B[1]), c.ok, 2.6, 9);
    dot(ctx, X(A[0]), Y(A[1]), 4.5, c.ink); dot(ctx, X(B[0]), Y(B[1]), 4.5, c.bg, c.ink);
    txt(ctx, "Δx", (X(A[0]) + X(B[0])) / 2, Y(A[1]) + 18, { color: c.miss, size: 13, align: "center", w: "700" });
    txt(ctx, "Δy", X(B[0]) - 8, (Y(A[1]) + Y(B[1])) / 2 + 4, { color: c.ok, size: 13, align: "right", w: "700" });
    txt(ctx, "t", X(A[0]) + 8, Y(A[1]) + 4, { color: c.ink, size: 12, it: true });
    txt(ctx, "t + Δt", X(B[0]) + 8, Y(B[1]) - 4, { color: c.ink, size: 12 });
    txt(ctx, tr("바닥 (위에서 본 모습)", "the floor, seen from above"), w - 8, h - 6, { color: c.muted, size: 11, align: "right" });
  });
  const P = [A[0], A[1], fB(A[0], A[1])], g = gB(A[0], A[1]), dX = B[0] - A[0], dY = B[1] - A[1];
  fig3("d1b", HS, (S, c) => {
    const xr = [A[0] - 0.42, A[0] + 0.25], yr = [A[1] - 0.22, A[1] + 0.45];
    S.surface(fB, xr, yr, { n: 14, color: c.sig, alpha: 0.42, colorBy: "z", mesh: 0 });
    S.psurf((x, y) => [x, y, P[2] + g[0] * (x - A[0]) + g[1] * (y - A[1])], xr, yr, { n: 4, color: c.muted, alpha: 0.32, mesh: 1, meshColor: c.muted, meshAlpha: 0.6 });
    const S1 = [A[0] + dX, A[1], P[2] + g[0] * dX], S2 = [A[0] + dX, A[1] + dY, S1[2] + g[1] * dY], Ps = [S2[0], S2[1], fB(S2[0], S2[1])];
    S.arrow(P, S1, { color: c.miss, lw: 3, head: 10, bias: 0.3 }); S.arrow(S1, S2, { color: c.ok, lw: 3, head: 10, bias: 0.3 });
    S.seg(S2, Ps, { color: c.ink, lw: 1.3, dash: [3, 3], bias: 0.3 });
    S.point(P, { r: 4.5, fill: c.ink, bias: 0.4 }); S.point(S2, { r: 4, fill: c.bg, stroke: c.ink, bias: 0.4 }); S.point(Ps, { r: 4, fill: c.ink, bias: 0.4 });
    S.label(V3.lerp(P, S1, 0.5), "f_x Δx", { color: c.miss, size: 12, dx: -52, dy: 14 });
    S.label(V3.lerp(S1, S2, 0.5), "f_y Δy", { color: c.ok, size: 12, dx: 8, dy: 4 });
  }, { az: 28, el: 24, range: 0.55, center: [A[0] - 0.05, A[1] + 0.1, P[2] - 0.05], hint: false });
  const z = s => 1 + 0.5 * Math.sin(2 * s);
  fig("d1c", HS, (ctx, w, h, c) => {
    const box = { l: 34, t: 26, w: w - 46, h: h - 54 };
    const { X, Y } = axes(ctx, c, box, [0, 1.6], [0.9, 1.6], { xt: [0, 0.5, 1, 1.5], yt: [1, 1.2, 1.4], xlabel: "t", xit: true });
    clipBox(ctx, { l: box.l, t: box.t - 4, w: box.w, h: box.h + 4 });
    const pts = []; for (let i = 0; i <= 80; i++) { const s = 1.6 * i / 80; pts.push([X(s), Y(z(s))]); }
    line(ctx, pts, c.sig, 2.4);
    const sec = [[0.5, 0.35], [0.25, 0.6], [0.1, 0.9]];
    sec.forEach(([d, al]) => {
      const s1 = t0 + d;
      ctx.save(); ctx.globalAlpha = al; line(ctx, [[X(t0), Y(z(t0))], [X(s1), Y(z(s1))]], c.vio, 2, [5, 3]); ctx.restore();
      dot(ctx, X(s1), Y(z(s1)), 3, c.vio);
    });
    line(ctx, [[X(t0 - 0.45), Y(z(t0) - 0.5 * 0.45)], [X(t0 + 0.4), Y(z(t0) + 0.5 * 0.4)]], c.ink, 2);
    ctx.restore();
    dot(ctx, X(t0), Y(z(t0)), 4.5, c.ink);
    // secant 기울기 범례 / legend of secant slopes
    const lx = X(0.62), ly = Y(1.13);
    txt(ctx, "Δt → Δz/Δt", lx, ly, { color: c.muted, size: 10.5 });
    sec.forEach(([d, al], i) => { const m = (z(t0 + d) - z(t0)) / d; txt(ctx, `${fx(d, 2)} → ${fx(m, 2)}`, lx, ly + 13 * (i + 1), { color: c.vio, size: 10.5, mono: true }); });
    txt(ctx, tr("tangent line 0.5", "tangent 0.5"), X(t0) - 8, Y(z(t0)) + 16, { color: c.ink, size: 11, align: "right", w: "600", halo: c.bg });
    txt(ctx, "z(t) = 1 + ½ sin 2t", w - 8, 16, { color: c.sig, size: 11.5, align: "right" });
  });
})();

/* ---------- §2 implicit function: level curve 위의 기울기 / implicit curve: slope on a level curve ---------- */
(function () {
  let c0 = 3, al = Math.PI / 4;
  const rOf = (a, c) => Math.sqrt(c / (1 + Math.cos(a) * Math.sin(a)));
  const xr = [-3.3, 3.3], yr = [-3.3, 3.3];
  let geo = null;
  const f = fig("cv2", w => Math.round(Math.min(470, Math.max(300, w * 0.62))), (ctx, w, h, c) => {
    const box = mapBox(w, h, xr, yr, { l: 30, r: 10, t: 14, b: 24 });
    const X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    geo = { X, Y, s: box.s, box };
    contour2(ctx, fB, [1, 2, 3, 4, 5, 6, 7, 8, 10], xr, yr, X, Y, { color: c.muted, lw: 1, alpha: 0.55 });
    line(ctx, [[X(xr[0]), Y(0)], [X(xr[1]), Y(0)]], c.line, 1); line(ctx, [[X(0), Y(yr[0])], [X(0), Y(yr[1])]], c.line, 1);
    txt(ctx, "x", X(xr[1]) - 4, Y(0) - 6, { color: c.muted, size: 12, align: "right", it: true }); txt(ctx, "y", X(0) + 6, Y(yr[1]) + 12, { color: c.muted, size: 12, it: true });
    contour2(ctx, fB, [c0], xr, yr, X, Y, { color: c.ink, lw: 2.6, n: 110 });
    const r = rOf(al, c0), P = [r * Math.cos(al), r * Math.sin(al)], Fx = 2 * P[0] + P[1], Fy = P[0] + 2 * P[1];
    const L = Math.hypot(Fx, Fy), T = [Fy / L, -Fx / L];
    line(ctx, [[X(P[0] - 1.7 * T[0]), Y(P[1] - 1.7 * T[1])], [X(P[0] + 1.7 * T[0]), Y(P[1] + 1.7 * T[1])]], c.vio, 2.2, [6, 4]);
    if (Math.abs(Fy) > 0.08) {
      const run = 0.9 * (P[0] < 1.8 ? 1 : -1), rise = -Fx / Fy * run;
      if (Math.abs(rise) < 2.4) {
        arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + run), Y(P[1]), c.miss, 2.6, 9);
        arrow(ctx, X(P[0] + run), Y(P[1]), X(P[0] + run), Y(P[1] + rise), c.ok, 2.6, 9);
        txt(ctx, "Δx" + eqT(run, 1) + fx(run, 1), X(P[0] + run / 2), Y(P[1]) + (rise > 0 ? 16 : -10), { color: c.miss, size: 11.5, align: "center", halo: c.bg });
        txt(ctx, "Δy" + eqT(rise, 2) + fx(rise, 2), X(P[0] + run) + (run > 0 ? 6 : -6), Y(P[1] + rise / 2) + 4, { color: c.ok, size: 11.5, align: run > 0 ? "left" : "right", halo: c.bg });
      }
    }
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 0.17 * Fx), Y(P[1] + 0.17 * Fy), c.fa, 2.6, 10);
    txt(ctx, "∇F", X(P[0] + 0.17 * Fx) + 6, Y(P[1] + 0.17 * Fy) - 4, { color: c.fa, size: 13, w: "700", halo: c.bg });
    dot(ctx, X(P[0]), Y(P[1]), 6, c.ink, c.bg);
    txt(ctx, "P", X(P[0]) - 10, Y(P[1]) - 8, { color: c.ink, size: 13, w: "700", align: "right", halo: c.bg });
    txt(ctx, `x² + xy + y²${eqT(c0, 1)}${fx(c0, 1)}`, box.l + 6, box.t + 16, { color: c.ink, size: 12, w: "600", halo: c.bg });
  });
  dragOn(f, (sx, sy) => {
    if (!geo) return null;
    const r = rOf(al, c0), P = [r * Math.cos(al), r * Math.sin(al)];
    return Math.hypot(geo.X(P[0]) - sx, geo.Y(P[1]) - sy) < 22 ? 1 : null;
  }, (k, sx, sy) => {
    const x = (sx - geo.box.l) / geo.s + xr[0], y = (geo.box.t + geo.box.h - sy) / geo.s + yr[0];
    al = Math.atan2(y, x); upd();
  });
  function upd() {
    const r = rOf(al, c0), P = [r * Math.cos(al), r * Math.sin(al)], Fx = 2 * P[0] + P[1], Fy = P[0] + 2 * P[1];
    const slope = Math.abs(Fy) < 1e-3 ? tr("F_y = 0 → tangent line이 수직 (dy/dx 없음)", "F_y = 0 → vertical tangent (no dy/dx)") : `dy/dx = −F_x/F_y${eqT(-Fx / Fy, 3)}${fx(-Fx / Fy, 3)}`;
    setText("r2", `c${eqT(c0, 1)}${fx(c0, 1)} · P = ${pt2(P, 3)}\nF_x = 2x + y${eqT(Fx, 3)}${fx(Fx, 3)}, F_y = x + 2y${eqT(Fy, 3)}${fx(Fy, 3)} → ${slope}`);
    paint(f);
  }
  bindRange("i2c", "o2c", v => fx(v, 1), v => { c0 = v; upd(); });
  upd();
})();

/* 산을 u 방향 세운 평면으로 자른 단면 그리기 (§3 유도 그림과 그림이 같이 씀) / slice of the hill by an upright plane along u (shared by the §3 strip and figure) */
function hillSurface(S, c) {
  S.psurf((r, a) => { const x = r * Math.cos(a), y = r * Math.sin(a); return [x, y, zd(hH(x, y))]; }, [0, 3], [0, 2 * Math.PI], { nu: 14, nv: 48, color: c.sig, alpha: 0.5, colorBy: "z", mesh: 4 });
}
function sliceRange(P, u) {
  // |P + s u| = 3 의 두 근 / the two roots of |P + s u| = 3
  const b = P[0] * u[0] + P[1] * u[1], cc = P[0] * P[0] + P[1] * P[1] - 9, d = Math.sqrt(Math.max(0, b * b - cc));
  return [-b - d, -b + d];
}
function drawSlice(S, c, P, u, o = {}) {
  const [s0, s1] = sliceRange(P, u), pts = [], N = 60;
  let top = 0;
  for (let i = 0; i <= N; i++) { const s = s0 + (s1 - s0) * i / N, x = P[0] + s * u[0], y = P[1] + s * u[1], z = zd(hH(x, y)); pts.push([x, y, z]); top = Math.max(top, z); }
  top += 0.35;
  for (let i = 0; i < 12; i++) {
    const a = s0 + (s1 - s0) * i / 12, b = s0 + (s1 - s0) * (i + 1) / 12;
    S.poly([[P[0] + a * u[0], P[1] + a * u[1], 0], [P[0] + b * u[0], P[1] + b * u[1], 0], [P[0] + b * u[0], P[1] + b * u[1], top], [P[0] + a * u[0], P[1] + a * u[1], top]], { fill: c.vio, alpha: 0.16, shade: false, seam: false });
  }
  S.curve(pts, { color: c.ink, lw: 2.6, bias: 0.08 });
  const g = gH(P[0], P[1]), D = g[0] * u[0] + g[1] * u[1], zP = zd(hH(P[0], P[1]));
  const dir = V3.unit([u[0], u[1], ZS * D]), L = o.tan || 0.9;
  S.seg(V3.add([P[0], P[1], zP], V3.mul(dir, -L)), V3.add([P[0], P[1], zP], V3.mul(dir, L)), { color: c.ink, lw: 2, dash: [6, 4], bias: 0.2 });
  S.seg([P[0], P[1], 0], [P[0], P[1], zP], { color: c.muted, lw: 1.2, dash: [3, 3] });
  S.arrow([P[0], P[1], 0], [P[0] + u[0], P[1] + u[1], 0], { color: c.vio, lw: 2.8, head: 11 });
  S.point([P[0], P[1], zP], { r: 5.5, fill: c.ink, bias: 0.3 });
  S.point([P[0], P[1], 0], { r: 5, fill: c.bg, stroke: c.ink });
  return { D, zP };
}

/* ---------- §3 directional derivative 유도 그림 / directional-derivative derivation figure ---------- */
(function () {
  const P = [1, 2], u = [0.6, -0.8], g = gH(1, 2);
  fig3("d3a", HS, (S, c) => {
    hillSurface(S, c);
    drawSlice(S, c, P, u, { tan: 0.8 });
    S.label([P[0] + u[0], P[1] + u[1], 0], "u", { color: c.vio, bold: true, size: 13 });
    S.label([P[0] + 2.2 * u[0], P[1] + 2.2 * u[1], zd(hH(P[0] + 2.2 * u[0], P[1] + 2.2 * u[1]))], "g(s)", { color: c.ink, size: 12, dy: -8 });
  }, { az: 62, el: 24, range: 3.1, center: [0.9, 0.7, 1.9], hint: false });
  fig("d3b", HS, (ctx, w, h, c) => {
    const xr = [0.15, 2.35], yr = [0.75, 2.55], box = mapBox(w, h, xr, yr, { l: 10, r: 10, t: 14, b: 18 });
    const X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    hillMap(ctx, c, xr, yr, X, Y, [-2, 0, 2, 4, 6]);
    line(ctx, [[X(P[0] - 0.9 * u[0]), Y(P[1] - 0.9 * u[1])], [X(P[0] + 1.9 * u[0]), Y(P[1] + 1.9 * u[1])]], c.vio, 1.3, [5, 4]);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + u[0]), Y(P[1]), c.miss, 2.6, 9);
    arrow(ctx, X(P[0] + u[0]), Y(P[1]), X(P[0] + u[0]), Y(P[1] + u[1]), c.ok, 2.6, 9);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + u[0]), Y(P[1] + u[1]), c.vio, 3, 11);
    dot(ctx, X(P[0]), Y(P[1]), 5, c.ink, c.bg);
    txt(ctx, "u₁ = 0.6", X(P[0] + u[0] / 2), Y(P[1]) - 8, { color: c.miss, size: 12, align: "center", halo: c.bg });
    txt(ctx, "u₂ = −0.8", X(P[0] + u[0]) + 6, Y(P[1] + u[1] / 2) + 4, { color: c.ok, size: 12, halo: c.bg });
    txt(ctx, "P", X(P[0]) - 8, Y(P[1]) - 6, { color: c.ink, size: 13, w: "700", align: "right", halo: c.bg });
    txt(ctx, "u", X(P[0] + u[0] * 0.5) - 10, Y(P[1] + u[1] * 0.5) + 14, { color: c.vio, size: 13, bold: true, halo: c.bg });
    txt(ctx, tr("바닥 (위에서)", "floor, from above"), w - 8, h - 4, { color: c.muted, size: 11, align: "right", halo: c.bg });
  });
  fig("d3c", HS, (ctx, w, h, c) => {
    const k = 0.3, G = [g[0] * k, g[1] * k], xr = [-1.55, 1.05], yr = [-1.85, 0.45], box = mapBox(w, h, xr, yr, { l: 10, r: 10, t: 22, b: 10 });
    const X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    const D = g[0] * u[0] + g[1] * u[1], sh = [u[0] * D * k, u[1] * D * k];
    line(ctx, [[X(-0.5 * u[0]), Y(-0.5 * u[1])], [X(1.4 * u[0]), Y(1.4 * u[1])]], c.muted, 1, [4, 4]);
    line(ctx, [[X(G[0]), Y(G[1])], [X(sh[0]), Y(sh[1])]], c.muted, 1.3, [4, 3]);
    const ux = [u[0], -u[1]], nx = [G[0] - sh[0], -(G[1] - sh[1])], nl = Math.hypot(nx[0], nx[1]);
    rmark2(ctx, X(sh[0]), Y(sh[1]), [-ux[0], -ux[1]], [nx[0] / nl, nx[1] / nl], 9, c.muted);
    arrow(ctx, X(0), Y(0), X(G[0]), Y(G[1]), c.fa, 3, 11);
    arrow(ctx, X(0), Y(0), X(u[0]), Y(u[1]), c.vio, 2.6, 10);
    line(ctx, [[X(0), Y(0)], [X(sh[0]), Y(sh[1])]], c.ink, 5);
    const a0 = Math.atan2(-u[1], u[0]), a1 = Math.atan2(-G[1], G[0]);
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(X(0), Y(0), 22, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke(); ctx.restore();
    txt(ctx, "θ", X(0) + 4, Y(0) + 34, { color: c.ink, size: 13, it: true });
    txt(ctx, "∇h", X(G[0]) - 6, Y(G[1]) + 4, { color: c.fa, size: 13, w: "700", align: "right", halo: c.bg });
    txt(ctx, "u", X(u[0]) + 6, Y(u[1]) + 4, { color: c.vio, size: 13, bold: true, halo: c.bg });
    txt(ctx, "|∇h| cos θ = 1.6", w / 2 + 20, h - 8, { color: c.ink, size: 11.5, w: "600", align: "center", halo: c.bg });
    dot(ctx, X(0), Y(0), 4.5, c.ink);
  });
})();

/* ---------- §3 산을 자른 단면 (끌기·돌리기) / slicing the hill (drag and turn) ---------- */
(function () {
  let P = [1, 2], phi = 306.87;
  const f = fig3("cv3", H3, (S, c) => {
    S.axes({ x: [-3.3, 3.6], y: [-3.3, 3.6], z: [0, 4.3], ticks: 0, names: ["x", "y", "h"] });
    hillSurface(S, c);
    const u = [Math.cos(phi * DEG), Math.sin(phi * DEG)], g = gH(P[0], P[1]);
    S.arrow([P[0], P[1], 0], [P[0] + 0.22 * g[0], P[1] + 0.22 * g[1], 0], { color: c.fa, lw: 2.8, head: 11 });
    S.label([P[0] + 0.22 * g[0], P[1] + 0.22 * g[1], 0], "∇h", { color: c.fa, size: 13, w: "700" });
    drawSlice(S, c, P, u, { tan: 1.0 });
    S.label([P[0] + u[0], P[1] + u[1], 0], "u", { color: c.vio, bold: true, size: 13 });
    S.label([P[0], P[1], zd(hH(P[0], P[1]))], "P", { color: c.ink, size: 13, w: "700", dx: -16 });
  }, {
    az: 62, el: 24, range: 3.3, center: [0, 0, 1.6],
    pick: (x, y, f) => nearest3(f, [[P[0], P[1], 0]], x, y, 22),
    drag: (h, x, y, f) => { const q = f.pickPlane(x, y, [0, 0, 1], 0); if (q) { const r = Math.hypot(q[0], q[1]), k = r > 2.6 ? 2.6 / r : 1; P = [Math.round(q[0] * k * 10) / 10, Math.round(q[1] * k * 10) / 10]; upd(); } }
  });
  function upd() {
    const u = [Math.cos(phi * DEG), Math.sin(phi * DEG)], g = gH(P[0], P[1]), D = g[0] * u[0] + g[1] * u[1], G = Math.hypot(g[0], g[1]);
    const th = G > 1e-9 ? Math.acos(clamp(D / G, -1, 1)) / DEG : 0;
    setText("r3", `P = ${pt2(P, 1)} · h(P)${eqT(hH(P[0], P[1]), 2)}${fx(hH(P[0], P[1]), 2)} · ∇h = ${pt2(g, 2)}\nφ${eqT(phi, 1)}${fx(phi, 1)}° · u = ${pt2(u, 3)}\nD_u h = h_x u₁ + h_y u₂${eqT(g[0] * u[0], 3)}${fx(g[0] * u[0], 3)} + ${fx(g[1] * u[1], 3)}${eqT(D, 3)}${fx(D, 3)} = |∇h| cos θ${eqT(G, 3)}${fx(G, 3)} × cos ${fx(th, 1)}°`);
    f.repaint();
  }
  bindRange("i3p", "o3p", v => fx(v, 1) + "°", v => { phi = v; upd(); });
  upd();
})();

/* ---------- §4 방향 바퀴와 cosine 그래프 / direction wheel and the cosine graph ---------- */
(function () {
  let phi = 306.87;
  const P = [1, 2], g = gH(1, 2), G = Math.hypot(g[0], g[1]), phiMax = (Math.atan2(g[1], g[0]) / DEG + 360) % 360, phiTop = (Math.atan2(-2, -1) / DEG + 360) % 360;
  let geo = null;
  const f = fig("cv4", w => (w >= 640 ? Math.round(Math.min(380, Math.max(300, w * 0.42))) : Math.round(Math.min(680, w * 1.55))), (ctx, w, h, c) => {
    const side = w >= 640, gap = 18;
    const L = side ? { x: 0, y: 0, w: (w - gap) / 2, h } : { x: 0, y: 0, w, h: h * 0.55 }, R = side ? { x: (w + gap) / 2, y: 0, w: (w - gap) / 2, h } : { x: 0, y: h * 0.58, w, h: h * 0.42 };
    // 왼쪽 지도 / left map
    const xr = [-0.55, 2.55], yr = [0.45, 3.55], box = mapBox(L.w, L.h, xr, yr, { l: 8, r: 8, t: 22, b: 8 });
    box.l += L.x; box.t += L.y;
    const X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    ctx.save(); ctx.beginPath(); ctx.rect(box.l, box.t, box.w, box.h); ctx.clip();
    hillMap(ctx, c, xr, yr, X, Y, [-4, -2, 0, 2, 4, 6, 8]);
    line(ctx, [[X(P[0]), Y(P[1])], [X(P[0] - 2), Y(P[1] - 4)]], c.muted, 1.6, [6, 4]);
    ctx.restore();
    const rr = 0.9, u = [Math.cos(phi * DEG), Math.sin(phi * DEG)];
    ctx.save(); ctx.strokeStyle = c.vio; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X(P[0]), Y(P[1]), rr * box.s, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
    const k = 0.2, Gs = [g[0] * k, g[1] * k], D = g[0] * u[0] + g[1] * u[1], sh = [u[0] * D * k, u[1] * D * k];
    line(ctx, [[X(P[0] - 1.1 * u[0]), Y(P[1] - 1.1 * u[1])], [X(P[0] + 1.1 * u[0]), Y(P[1] + 1.1 * u[1])]], c.vio, 1, [3, 3]);
    line(ctx, [[X(P[0] + Gs[0]), Y(P[1] + Gs[1])], [X(P[0] + sh[0]), Y(P[1] + sh[1])]], c.muted, 1.2, [4, 3]);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + Gs[0]), Y(P[1] + Gs[1]), c.fa, 3, 11);
    line(ctx, [[X(P[0]), Y(P[1])], [X(P[0] + sh[0]), Y(P[1] + sh[1])]], c.ink, 5);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + rr * u[0]), Y(P[1] + rr * u[1]), c.vio, 3, 11);
    dot(ctx, X(P[0] + rr * u[0]), Y(P[1] + rr * u[1]), 6, c.vio, c.bg);
    dot(ctx, X(P[0]), Y(P[1]), 4.5, c.ink);
    txt(ctx, "∇h", X(P[0] + Gs[0]) - 6, Y(P[1] + Gs[1]) + 4, { color: c.fa, size: 13, w: "700", align: "right", halo: c.bg });
    txt(ctx, "u", X(P[0] + rr * u[0]) + 9, Y(P[1] + rr * u[1]) - 6, { color: c.vio, size: 13, bold: true, halo: c.bg });
    txt(ctx, "P(1, 2)", X(P[0]) + 8, Y(P[1]) - 8, { color: c.ink, size: 12, w: "600", halo: c.bg });
    txt(ctx, tr("꼭대기 쪽 (점선)", "toward the summit (dashed)"), box.l + 6, box.t + box.h - 8, { color: c.muted, size: 11, halo: c.bg });
    txt(ctx, tr("지도: 산 h의 level curve", "map: contours of the hill h"), L.x + 8, 15, { color: c.muted, size: 11 });
    // 오른쪽 그래프 / right graph
    const gb = { l: R.x + 40, t: R.y + 24, w: R.w - 52, h: R.h - 58 };
    const ax = axes(ctx, c, gb, [0, 360], [-7.2, 7.2], { xt: [0, 90, 180, 270, 360], yt: [-6, -3, 0, 3, 6], xlabel: "φ (°)" });
    line(ctx, [[gb.l, ax.Y(0)], [gb.l + gb.w, ax.Y(0)]], c.muted, 1);
    const pts = []; for (let i = 0; i <= 180; i++) { const p = 2 * i; pts.push([ax.X(p), ax.Y(g[0] * Math.cos(p * DEG) + g[1] * Math.sin(p * DEG))]); }
    line(ctx, pts, c.ink, 2.4);
    line(ctx, [[ax.X(0), ax.Y(G)], [ax.X(360), ax.Y(G)]], c.fa, 1, [4, 4]); line(ctx, [[ax.X(0), ax.Y(-G)], [ax.X(360), ax.Y(-G)]], c.fa, 1, [4, 4]);
    txt(ctx, "|∇h| = 6.40", gb.l + 4, ax.Y(G) - 5, { color: c.fa, size: 11, halo: c.bg });
    dot(ctx, ax.X(phiMax), ax.Y(G), 4.5, c.fa);
    txt(ctx, tr("최대", "max"), ax.X(phiMax) - 8, ax.Y(G) + 16, { color: c.fa, size: 11, align: "right", w: "600", halo: c.bg });
    const Dt = g[0] * Math.cos(phiTop * DEG) + g[1] * Math.sin(phiTop * DEG);
    dot(ctx, ax.X(phiTop), ax.Y(Dt), 4, c.bg, c.muted);
    line(ctx, [[ax.X(phi), gb.t], [ax.X(phi), gb.t + gb.h]], c.vio, 1.2, [3, 3]);
    dot(ctx, ax.X(phi), ax.Y(D), 6, c.vio, c.bg);
    txt(ctx, "D_u h" + eqT(D, 2) + fx(D, 2), ax.X(phi) + (phi > 250 ? -8 : 8), ax.Y(D) + (D > 4 ? 16 : -8), { color: c.vio, size: 12, w: "600", align: phi > 250 ? "right" : "left", halo: c.bg });
    txt(ctx, "D_u h = |∇h| cos θ", gb.l, R.y + 14, { color: c.ink, size: 11.5, w: "600" });
    geo = { P, X, Y, box, rr, R, gb, ax };
  });
  dragOn(f, (sx, sy) => {
    if (!geo) return null;
    if (sx >= geo.gb.l && sx <= geo.gb.l + geo.gb.w && sy >= geo.gb.t - 10 && sy <= geo.gb.t + geo.gb.h + 10) return "R";
    const dx = (sx - geo.X(P[0])) / geo.box.s, dy = -(sy - geo.Y(P[1])) / geo.box.s;
    return Math.hypot(dx, dy) < geo.rr * 1.5 ? "L" : null;
  }, (k, sx, sy) => {
    if (k === "R") phi = Math.round(clamp((sx - geo.gb.l) / geo.gb.w * 360, 0, 360));
    else { const dx = sx - geo.X(P[0]), dy = -(sy - geo.Y(P[1])); phi = Math.round(((Math.atan2(dy, dx) / DEG) + 360) % 360); }
    upd();
  });
  function upd() {
    const u = [Math.cos(phi * DEG), Math.sin(phi * DEG)], D = g[0] * u[0] + g[1] * u[1], th = Math.acos(clamp(D / G, -1, 1)) / DEG;
    setText("r4", tr(
      `φ${eqT(phi, 1)}${fx(phi, 1)}° · u = ${pt2(u, 3)} · θ${eqT(th, 1)}${fx(th, 1)}°\nD_u h = ∇h · u = (−4)(${fx(u[0], 3)}) + (−5)(${fx(u[1], 3)})${eqT(D, 3)}${fx(D, 3)} = 6.403 × cos ${fx(th, 1)}°\n최대 6.403 (φ = 231.3°) · 꼭대기 쪽 6.261 (φ = 243.4°) · 0인 방향 φ = 141.3°, 321.3°`,
      `φ${eqT(phi, 1)}${fx(phi, 1)}° · u = ${pt2(u, 3)} · θ${eqT(th, 1)}${fx(th, 1)}°\nD_u h = ∇h · u = (−4)(${fx(u[0], 3)}) + (−5)(${fx(u[1], 3)})${eqT(D, 3)}${fx(D, 3)} = 6.403 × cos ${fx(th, 1)}°\nmaximum 6.403 (φ = 231.3°) · toward the summit 6.261 (φ = 243.4°) · zero at φ = 141.3°, 321.3°`));
    paint(f);
  }
  upd();
})();

/* ---------- §5 ∇f ⟂ level curve 유도 그림 / strip: ∇f ⟂ level curve ---------- */
(function () {
  const P = [1, 2], g = gH(1, 2), T = [5 / Math.sqrt(41), -4 / Math.sqrt(41)];
  const rOf = a => Math.sqrt(7 / (1 + Math.cos(a) * Math.sin(a)));
  const xr = [-3.6, 3.6], yr = [-3.6, 3.6];
  fig("d5a", HS, (ctx, w, h, c) => {
    const box = mapBox(w, h, xr, yr, { l: 8, r: 8, t: 8, b: 8 }), X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    contour2(ctx, hH, [0, 4, 6, 8], xr, yr, X, Y, { color: c.muted, lw: 1, alpha: 0.6 });
    contour2(ctx, hH, [2], xr, yr, X, Y, { color: c.ink, lw: 2.4, n: 100 });
    const a0 = Math.atan2(2, 1);
    for (let k = -3; k <= 3; k++) { const a = a0 + k * 0.25, r = rOf(a); dot(ctx, X(r * Math.cos(a)), Y(r * Math.sin(a)), k === 0 ? 5.5 : 3, k === 0 ? c.ink : c.muted); }
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 1.1 * T[0]), Y(P[1] + 1.1 * T[1]), c.vio, 3, 11);
    txt(ctx, "r′(t)", X(P[0] + 1.1 * T[0]) + 4, Y(P[1] + 1.1 * T[1]) + 14, { color: c.vio, size: 12.5, w: "700", halo: c.bg });
    txt(ctx, "h = 2", X(-1.2), Y(-2.2), { color: c.ink, size: 12, w: "600", halo: c.bg });
  });
  fig("d5b", HS, (ctx, w, h, c) => {
    const box = { l: 30, t: 22, w: w - 42, h: h - 50 };
    const { X, Y } = axes(ctx, c, box, [0, 6.283], [0, 7.5], { xt: [[0, "0"], [3.1416, "π"], [6.2832, "2π"]], yt: [0, 2, 4, 6], xlabel: "t", xit: true });
    const circ = []; for (let i = 0; i <= 120; i++) { const a = 6.2832 * i / 120; circ.push([X(a), Y(4 - 2.5 * Math.sin(2 * a))]); }
    line(ctx, circ, c.muted, 1.6, [5, 4]);
    line(ctx, [[X(0), Y(2)], [X(6.2832), Y(2)]], c.ink, 3);
    txt(ctx, tr("level curve 위: h = 2 (기울기 0)", "on the contour: h = 2 (slope 0)"), X(0.2), Y(2) + 16, { color: c.ink, size: 11.5, w: "600", halo: c.bg });
    txt(ctx, tr("원 위: 오르내림", "on a circle: ups and downs"), X(6.1), Y(6.8), { color: c.muted, size: 11, align: "right", halo: c.bg });
    txt(ctx, tr("걷는 동안의 높이", "height during the walk"), 48, 14, { color: c.muted, size: 11 });
  });
  fig("d5c", HS, (ctx, w, h, c) => {
    const xr2 = [-0.3, 2.3], yr2 = [0.5, 2.9], box = mapBox(w, h, xr2, yr2, { l: 8, r: 8, t: 8, b: 8 }), X = v => box.l + (v - xr2[0]) * box.s, Y = v => box.t + box.h - (v - yr2[0]) * box.s;
    contour2(ctx, hH, [2], xr2, yr2, X, Y, { color: c.ink, lw: 2, n: 80 });
    const k = 0.24;
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + k * g[0]), Y(P[1] + k * g[1]), c.fa, 3, 11);
    arrow(ctx, X(P[0]), Y(P[1]), X(P[0] + 0.95 * T[0]), Y(P[1] + 0.95 * T[1]), c.vio, 3, 11);
    const gu = V3.unit([g[0], -g[1], 0]), tu = [T[0], -T[1]];
    rmark2(ctx, X(P[0]), Y(P[1]), [gu[0], gu[1]], tu, 11, c.ink);
    dot(ctx, X(P[0]), Y(P[1]), 4.5, c.ink);
    txt(ctx, "∇h = (−4, −5)", X(P[0] + k * g[0]) + 6, Y(P[1] + k * g[1]) + 4, { color: c.fa, size: 12, w: "700", halo: c.bg });
    txt(ctx, "r′ ∥ (5, −4)", X(P[0] + 0.95 * T[0]) + 2, Y(P[1] + 0.95 * T[1]) + 18, { color: c.vio, size: 12, w: "700", align: "center", halo: c.bg });
    txt(ctx, "P", X(P[0]) - 8, Y(P[1]) - 8, { color: c.ink, size: 13, w: "700", align: "right", halo: c.bg });
  });
})();

/* ---------- §5 gradient field와 가장 가파른 길 / gradient field and the steepest path ---------- */
(function () {
  let Sp = [1, 2];
  const xr = [-3, 3], yr = [-3, 3];
  let geo = null, path = [], plen = 0;
  function climb() {
    // 단위 gradient 따라 RK4 / RK4 along the unit gradient
    const u = p => { const g = gH(p[0], p[1]), L = Math.hypot(g[0], g[1]); return L < 1e-9 ? [0, 0] : [g[0] / L, g[1] / L]; };
    let p = Sp.slice(); path = [p.slice()]; plen = 0; const ds = 0.02;
    for (let i = 0; i < 800; i++) {
      if (Math.hypot(p[0], p[1]) < 0.02) break;  // 꼭대기 (0, 0) 바로 앞 / just short of the summit (0, 0)
      const k1 = u(p), k2 = u([p[0] + ds / 2 * k1[0], p[1] + ds / 2 * k1[1]]), k3 = u([p[0] + ds / 2 * k2[0], p[1] + ds / 2 * k2[1]]), k4 = u([p[0] + ds * k3[0], p[1] + ds * k3[1]]);
      p = [p[0] + ds / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + ds / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
      path.push(p.slice()); plen += ds;
    }
    plen += Math.hypot(p[0], p[1]); path.push([0, 0]);
  }
  const f = fig("cv5", w => Math.round(Math.min(500, Math.max(300, w * 0.66))), (ctx, w, h, c) => {
    const box = mapBox(w, h, xr, yr, { l: 30, r: 10, t: 12, b: 24 }), X = v => box.l + (v - xr[0]) * box.s, Y = v => box.t + box.h - (v - yr[0]) * box.s;
    geo = { X, Y, box };
    hillMap(ctx, c, xr, yr, X, Y, [-6, -4, -2, 0, 2, 4, 6, 8]);
    for (let x = -2.7; x <= 2.71; x += 0.6) for (let y = -2.7; y <= 2.71; y += 0.6) {
      const g = gH(x, y), L = Math.hypot(g[0], g[1]); if (L < 1e-6) continue;
      const len = Math.min(0.5, 0.18 + 0.03 * L), e = [x + g[0] / L * len, y + g[1] / L * len];
      arrow(ctx, X(x), Y(y), X(e[0]), Y(e[1]), alphac(c.fa, 0.8), 1.6, 6);
    }
    line(ctx, [[X(Sp[0]), Y(Sp[1])], [X(0), Y(0)]], c.muted, 1.8, [6, 4]);
    line(ctx, path.map(p => [X(p[0]), Y(p[1])]), c.ink, 3);
    for (let i = 30; i < path.length - 10; i += 30) { const a = path[i - 8], b = path[i]; arrow(ctx, X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), c.ink, 3, 11); }
    dot(ctx, X(0), Y(0), 5, c.ink);
    txt(ctx, tr("꼭대기 (0, 0), h = 9", "summit (0, 0), h = 9"), X(0) + 8, Y(0) + 16, { color: c.ink, size: 11.5, w: "600", halo: c.bg });
    dot(ctx, X(Sp[0]), Y(Sp[1]), 7, c.bg, c.ink);
    txt(ctx, "S", X(Sp[0]) + 10, Y(Sp[1]) - 8, { color: c.ink, size: 13, w: "700", halo: c.bg });
    txt(ctx, tr("빨강 = ∇h (길이는 줄임)", "red = ∇h (lengths scaled)"), box.l + 6, box.t + 14, { color: c.fa, size: 11.5, halo: c.bg });
  });
  dragOn(f, (sx, sy) => (geo && Math.hypot(geo.X(Sp[0]) - sx, geo.Y(Sp[1]) - sy) < 22 ? 1 : null), (k, sx, sy) => {
    const x = (sx - geo.box.l) / geo.box.s + xr[0], y = (geo.box.t + geo.box.h - sy) / geo.box.s + yr[0];
    Sp = [clamp(Math.round(x * 10) / 10, -2.9, 2.9), clamp(Math.round(y * 10) / 10, -2.9, 2.9)]; upd();
  });
  function upd() {
    climb();
    const d = Math.hypot(Sp[0], Sp[1]);
    setText("r5", tr(
      `S = ${pt2(Sp, 1)} · h(S)${eqT(hH(Sp[0], Sp[1]), 2)}${fx(hH(Sp[0], Sp[1]), 2)} · 오르는 높이 ${fx(9 - hH(Sp[0], Sp[1]), 2)}\n가장 가파른 길 ${fx(plen, 3)} · 꼭대기까지 직선 ${fx(d, 3)} (${fx(d > 1e-9 ? (plen / d - 1) * 100 : 0, 1)}% 더 김)`,
      `S = ${pt2(Sp, 1)} · h(S)${eqT(hH(Sp[0], Sp[1]), 2)}${fx(hH(Sp[0], Sp[1]), 2)} · climb ${fx(9 - hH(Sp[0], Sp[1]), 2)}\nsteepest path ${fx(plen, 3)} · straight line to the summit ${fx(d, 3)} (${fx(d > 1e-9 ? (plen / d - 1) * 100 : 0, 1)}% longer)`));
    paint(f);
  }
  upd();
})();

/* ---------- §6 level surface와 tangent plane / level surface and tangent plane ---------- */
(function () {
  let th = 54.74, ph = 45;
  const A = Math.sqrt(6), B = Math.sqrt(3), C = Math.sqrt(2);
  const R = (t, p) => [A * Math.cos(p) * Math.cos(t), B * Math.cos(p) * Math.sin(t), C * Math.sin(p)];
  const f = fig3("cv6", H3, (S, c) => {
    S.axes({ x: [-3.2, 3.5], y: [-2.6, 2.9], z: [-2.2, 2.7], ticks: 1, labels: false });
    S.psurf(R, [0, 2 * Math.PI], [-Math.PI / 2, Math.PI / 2], { nu: 40, nv: 20, color: c.sig, alpha: 0.36, mesh: 4 });
    const t = th * DEG, p = ph * DEG, P = R(t, p);
    const par = [], mer = [];
    for (let i = 0; i <= 80; i++) { par.push(R(2 * Math.PI * i / 80, p)); mer.push(R(t, -Math.PI / 2 + Math.PI * i / 80)); }
    S.curve(par, { color: c.miss, lw: 2.2, bias: 0.05 }); S.curve(mer, { color: c.ok, lw: 2.2, bias: 0.05 });
    const Tt = V3.unit([-A * Math.cos(p) * Math.sin(t), B * Math.cos(p) * Math.cos(t), 0]), Tp = V3.unit([-A * Math.sin(p) * Math.cos(t), -B * Math.sin(p) * Math.sin(t), C * Math.cos(p)]);
    const g = [2 * P[0], 4 * P[1], 6 * P[2]];
    S.plane(P, g, 1.05, { color: c.vio, alpha: 0.3, n: 4 });
    S.arrow(P, V3.add(P, V3.mul(Tt, 0.95)), { color: c.miss, lw: 2.8, head: 10, bias: 0.3 });
    S.arrow(P, V3.add(P, V3.mul(Tp, 0.95)), { color: c.ok, lw: 2.8, head: 10, bias: 0.3 });
    S.arrow(P, V3.add(P, V3.mul(g, 0.22)), { color: c.fa, lw: 3, head: 12, bias: 0.3 });
    S.point(P, { r: 5.5, fill: c.ink, bias: 0.4 });
    S.label(V3.add(P, V3.mul(g, 0.22)), "∇F", { color: c.fa, size: 13, w: "700" });
    S.label(P, "P", { color: c.ink, size: 13, w: "700", dx: -16, dy: 14 });
    S.text2d(10, 18, "x² + 2y² + 3z² = 6", { color: c.muted, size: 11.5 });
  }, { az: 35, el: 20, range: 3.0 });
  function upd() {
    const t = th * DEG, p = ph * DEG, P = R(t, p), g = [2 * P[0], 4 * P[1], 6 * P[2]];
    const Tt = [-A * Math.cos(p) * Math.sin(t), B * Math.cos(p) * Math.cos(t), 0], Tp = [-A * Math.sin(p) * Math.cos(t), -B * Math.sin(p) * Math.sin(t), C * Math.cos(p)];
    const z0 = v => (Math.abs(v) < 5e-4 ? 0 : v);
    setText("r6", tr(
      `P = ${pt2(P, 3)} · ∇F = (2x, 4y, 6z) = ${pt2(g, 3)}\n평면: ${fx(g[0], 3)}(x − ${fx(P[0], 3)}) + ${fx(g[1], 3)}(y − ${fx(P[1], 3)}) + ${fx(g[2], 3)}(z − ${fx(P[2], 3)}) = 0\n∇F · (위도선 tangent line)${eqT(z0(V3.dot(g, Tt)), 3)}${fx(z0(V3.dot(g, Tt)), 3)} · ∇F · (경도선 tangent line)${eqT(z0(V3.dot(g, Tp)), 3)}${fx(z0(V3.dot(g, Tp)), 3)}`,
      `P = ${pt2(P, 3)} · ∇F = (2x, 4y, 6z) = ${pt2(g, 3)}\nplane: ${fx(g[0], 3)}(x − ${fx(P[0], 3)}) + ${fx(g[1], 3)}(y − ${fx(P[1], 3)}) + ${fx(g[2], 3)}(z − ${fx(P[2], 3)}) = 0\n∇F · (parallel tangent)${eqT(z0(V3.dot(g, Tt)), 3)}${fx(z0(V3.dot(g, Tt)), 3)} · ∇F · (meridian tangent)${eqT(z0(V3.dot(g, Tp)), 3)}${fx(z0(V3.dot(g, Tp)), 3)}`));
    f.repaint();
  }
  bindRange("i6t", "o6t", v => fx(v, 1) + "°", v => { th = v; upd(); });
  bindRange("i6p", "o6p", v => v + "°", v => { ph = v; upd(); });
  upd();
})();
