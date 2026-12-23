/* 12장 변수 변환과 곡면 넓이: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 12, Change of Variables and Surface Area: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: u 방향 변 = 빨강 (c.fa), v 방향 변 = 보라 (c.vio), 셋째 방향 = 초록 (c.ok); component x 주황, y 초록, z 파랑 (1장과 같음) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const SIDE = 290;                                                       // 두 칸을 옆으로 놓는 최소 폭 / minimum panel width for side by side
const H2P = w => (w >= 2 * SIDE + 16 ? Math.round(Math.min(420, Math.max(280, w * 0.46))) : Math.round(Math.min(680, w * 1.45)));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const pt2 = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";

/* 같은 축척의 2D 틀 / a 2D frame with the same scale on both axes. box = {l, t, w, h} */
function frame(box, xr, yr, pad = 0.04) {
  const sx = (xr[1] - xr[0]) * (1 + 2 * pad), sy = (yr[1] - yr[0]) * (1 + 2 * pad);
  const s = Math.min(box.w / sx, box.h / sy);
  const cx = box.l + box.w / 2, cy = box.t + box.h / 2, mx = (xr[0] + xr[1]) / 2, my = (yr[0] + yr[1]) / 2;
  const X = x => cx + (x - mx) * s, Y = y => cy - (y - my) * s;
  return { s, X, Y, P: p => [X(p[0]), Y(p[1])], ix: px => mx + (px - cx) / s, iy: py => my - (py - cy) / s, xr, yr };
}
/* 2D 축 (원점이 틀 안이면 원점을 지나게) + 눈금 숫자 / 2D axes (through the origin when it is inside) + tick numbers */
function axes2(ctx, c, F, names, o = {}) {
  const xr = F.xr, yr = F.yr, st = o.step || 1;
  const x0 = clamp(0, xr[0], xr[1]), y0 = clamp(0, yr[0], yr[1]);
  ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.moveTo(F.X(xr[0]), F.Y(y0)); ctx.lineTo(F.X(xr[1]), F.Y(y0)); ctx.moveTo(F.X(x0), F.Y(yr[0])); ctx.lineTo(F.X(x0), F.Y(yr[1])); ctx.stroke();
  ctx.restore();
  for (let t = Math.ceil(xr[0] / st - 1e-9) * st; t <= xr[1] + 1e-9; t += st) {
    if (Math.abs(t - x0) < 1e-9 && Math.abs(y0) < 1e-9) continue;
    line(ctx, [[F.X(t), F.Y(y0) - 3], [F.X(t), F.Y(y0) + 3]], c.muted, 1);
    txt(ctx, fx(t, 2), F.X(t), F.Y(y0) + 14, { color: c.muted, size: 10, mono: true, align: "center" });
  }
  for (let t = Math.ceil(yr[0] / st - 1e-9) * st; t <= yr[1] + 1e-9; t += st) {
    if (Math.abs(t - y0) < 1e-9 && Math.abs(x0) < 1e-9) continue;
    line(ctx, [[F.X(x0) - 3, F.Y(t)], [F.X(x0) + 3, F.Y(t)]], c.muted, 1);
    txt(ctx, fx(t, 2), F.X(x0) - 6, F.Y(t) + 3.5, { color: c.muted, size: 10, mono: true, align: "right" });
  }
  if (names) {
    txt(ctx, names[0], F.X(xr[1]) + 2, F.Y(y0) - 6, { color: c.ink, size: 13, it: true, align: "right" });
    txt(ctx, names[1], F.X(x0) + 7, F.Y(yr[1]) + 4, { color: c.ink, size: 13, it: true });
  }
}
/* 투명도가 있는 꺾은선 / a polyline with alpha */
function pl(ctx, pts, color, lw = 1.5, alpha = 1, dash = null) { ctx.save(); ctx.globalAlpha = alpha; line(ctx, pts, color, lw, dash); ctx.restore(); }

/* 평면 변환 네 가지 / four maps of the plane (S = (u, v) 영역 / region) */
const MAPS = {
  polar: { T: (u, v) => [u * Math.cos(v), u * Math.sin(v)], J: u => u, S: [[0.5, 2], [0, Math.PI / 2]], nm: ["r", "θ"], f: "x = r cos θ, y = r sin θ", jt: "J = r", start: [1.2, 0.6] },
  square: { T: (u, v) => [u * u - v * v, 2 * u * v], J: (u, v) => 4 * (u * u + v * v), S: [[0.5, 1.5], [0, 1]], nm: ["u", "v"], f: "x = u² − v², y = 2uv", jt: "J = 4(u² + v²)", start: [1, 0.5] },
  linear: { T: (u, v) => [(2 * u + v) / 3, (u + 2 * v) / 3], J: () => 1 / 3, S: [[0, 3], [0, 3]], nm: ["u", "v"], f: "x = (2u + v)/3, y = (u + 2v)/3", jt: "J = 1/3", start: [1, 1] },
  hyper: { T: (u, v) => [Math.sqrt(u / v), Math.sqrt(u * v)], J: (u, v) => 1 / (2 * v), S: [[1, 3], [1, 4]], nm: ["u", "v"], f: "x = √(u/v), y = √(uv)", jt: "J = 1/(2v)", start: [2, 2] }
};
/* partial derivative vector (가운데 차분) / partial-derivative vectors (central differences) */
function partials(M, u, v, h = 1e-5) {
  const a = M.T(u + h, v), b = M.T(u - h, v), p = M.T(u, v + h), q = M.T(u, v - h);
  return [[(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h)], [(p[0] - q[0]) / (2 * h), (p[1] - q[1]) / (2 * h)]];
}
/* (u, v) 칸의 경계를 옮긴 다각형 / the mapped boundary of a (u, v) cell as a polygon */
function cellPoly(M, u0, v0, du, dv, m = 16) {
  const P = [];
  for (let k = 0; k < m; k++) P.push(M.T(u0 + du * k / m, v0));
  for (let k = 0; k < m; k++) P.push(M.T(u0 + du, v0 + dv * k / m));
  for (let k = 0; k < m; k++) P.push(M.T(u0 + du - du * k / m, v0 + dv));
  for (let k = 0; k < m; k++) P.push(M.T(u0, v0 + dv - dv * k / m));
  return P;
}
const shoelace = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/* 영역 S의 상을 감싸는 상자 / bounding box of the image of S (uv도 넣을지 / optionally including the uv rectangle) */
function bboxOf(M, withUV) {
  const S = M.S, xs = [], ys = [];
  for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) {
    const u = S[0][0] + (S[0][1] - S[0][0]) * i / 16, v = S[1][0] + (S[1][1] - S[1][0]) * j / 16, q = M.T(u, v);
    xs.push(q[0]); ys.push(q[1]); if (withUV) { xs.push(u); ys.push(v); }
  }
  return { x: [Math.min(...xs), Math.max(...xs)], y: [Math.min(...ys), Math.max(...ys)] };
}
/* (u, v) 격자의 상 (빨강 = v 일정, 보라 = u 일정) / image of the (u, v) grid (red = v fixed, violet = u fixed) */
function gridImage(ctx, c, F, P, S, N, o = {}) {
  const lw = o.lw || 1.2, al = o.alpha ?? 0.7, m = 40;
  for (let j = 0; j <= N; j++) { const v = S[1][0] + (S[1][1] - S[1][0]) * j / N; pl(ctx, Array.from({ length: m + 1 }, (_, k) => F.P(P(S[0][0] + (S[0][1] - S[0][0]) * k / m, v))), c.fa, lw, al); }
  for (let i = 0; i <= N; i++) { const u = S[0][0] + (S[0][1] - S[0][0]) * i / N; pl(ctx, Array.from({ length: m + 1 }, (_, k) => F.P(P(u, S[1][0] + (S[1][1] - S[1][0]) * k / m))), c.vio, lw, al); }
}

/* ---------- §1 격자가 휜다 (animation) / the grid bends (animation) ---------- */
(function () {
  let key = "polar", t = 1;
  const N = 8;
  const f = fig("cv1", w => Math.round(Math.min(460, Math.max(300, w * 0.6))), (ctx, w, h, c) => {
    const M = MAPS[key], S = M.S, bb = bboxOf(M, true);
    const F = frame({ l: 44, t: 26, w: w - 64, h: h - 56 }, bb.x, bb.y);
    const span = Math.max(bb.x[1] - bb.x[0], bb.y[1] - bb.y[0]);
    axes2(ctx, c, F, null, { step: span > 2.6 ? 1 : 0.5 });
    const P = (u, v) => { const q = M.T(u, v); return [u + (q[0] - u) * t, v + (q[1] - v) * t]; };
    gridImage(ctx, c, F, P, S, N, { lw: 1.3, alpha: 0.75 });
    const du = (S[0][1] - S[0][0]) / N, dv = (S[1][1] - S[1][0]) / N, u0 = S[0][0] + 4 * du, v0 = S[1][0] + 4 * dv;
    const cell = [];
    for (let k = 0; k < 12; k++) cell.push(P(u0 + du * k / 12, v0));
    for (let k = 0; k < 12; k++) cell.push(P(u0 + du, v0 + dv * k / 12));
    for (let k = 0; k < 12; k++) cell.push(P(u0 + du - du * k / 12, v0 + dv));
    for (let k = 0; k < 12; k++) cell.push(P(u0, v0 + dv - dv * k / 12));
    ctx.save(); ctx.globalAlpha = 0.45; poly2(ctx, cell.map(F.P), c.sig, null); ctx.restore();
    poly2(ctx, cell.map(F.P), null, c.ink, 1.6);
    const lab = t < 0.02 ? tr(`t = 0: (${M.nm[0]}, ${M.nm[1]}) 평면의 반듯한 격자`, `t = 0: the straight grid of the (${M.nm[0]}, ${M.nm[1]})-plane`)
      : t > 0.98 ? tr("t = 1: xy 평면의 상", "t = 1: the image in the xy-plane") : `t${eqT(t, 2)}${fx(t, 2)}`;
    txt(ctx, lab, 12, 16, { color: c.muted, size: 12 });
    txt(ctx, tr(`빨강: ${M.nm[1]} 일정 · 보라: ${M.nm[0]} 일정`, `red: ${M.nm[1]} fixed · violet: ${M.nm[0]} fixed`), w - 10, 16, { color: c.muted, size: 11.5, align: "right" });
  });
  function upd() {
    const M = MAPS[key], S = M.S, du = (S[0][1] - S[0][0]) / N, dv = (S[1][1] - S[1][0]) / N, u0 = S[0][0] + 4 * du, v0 = S[1][0] + 4 * dv;
    const A1 = shoelace(cellPoly(M, u0, v0, du, dv, 24)), A0 = du * dv, Jc = Math.abs(M.J(u0 + du / 2, v0 + dv / 2));
    setText("r1", tr(
      `${M.f} · ${M.jt}\n파란 칸: (${M.nm[0]}, ${M.nm[1]}) 넓이 ${fx(A0, 4)} → xy 넓이 ${fx(A1, 4)} (t = 1), 배율 ${fx(A1 / A0, 3)} ≈ 칸 가운데의 |J|${eqT(Jc, 3)}${fx(Jc, 3)}`,
      `${M.f} · ${M.jt}\nblue cell: (${M.nm[0]}, ${M.nm[1]}) area ${fx(A0, 4)} → xy area ${fx(A1, 4)} (t = 1), factor ${fx(A1 / A0, 3)} ≈ |J| at the cell centre${eqT(Jc, 3)}${fx(Jc, 3)}`));
    document.getElementById("i1t").value = t; setText("o1t", fx(t, 2));
    paint(f);
  }
  const A = anim(f, dt => { t = Math.min(1, t + dt / 2.4); document.getElementById("i1t").value = t; setText("o1t", fx(t, 2)); return t < 1; });
  document.getElementById("b1p").addEventListener("click", () => { t = 0; A.pause(); upd(); setTimeout(() => A.play(), 350); });
  bindSeg("i1m", v => { key = v; upd(); });
  bindRange("i1t", "o1t", v => fx(v, 2), v => { t = v; A.pause(); upd(); });
  upd();
})();

/* ---------- §2 Jacobian 유도 그림 / Jacobian derivation figure (squaring map, (1, 0.5), Δ = 0.2 / squaring map) ---------- */
(function () {
  const M = MAPS.square, u0 = 1, v0 = 0.5, D = 0.2, Tu = [2, 1], Tv = [-1, 2], O2 = M.T(u0, v0);
  const ticks = (ctx, c, F, us, vs, names) => {
    us.forEach(u => txt(ctx, fx(u, 2), F.X(u), F.Y(F.yr[0]) + 13, { color: c.muted, size: 10, mono: true, align: "center" }));
    vs.forEach(v => txt(ctx, fx(v, 2), F.X(F.xr[0]) - 4, F.Y(v) + 3.5, { color: c.muted, size: 10, mono: true, align: "right" }));
    txt(ctx, names[0], F.X(F.xr[1]), F.Y(F.yr[0]) + 13, { color: c.ink, size: 12.5, it: true, align: "right" });
    txt(ctx, names[1], F.X(F.xr[0]) - 4, F.Y(F.yr[1]) + 10, { color: c.ink, size: 12.5, it: true, align: "right" });
  };
  fig("d2a", HS, (ctx, w, h, c) => {
    const F = frame({ l: 40, t: 34, w: w - 50, h: h - 56 }, [0.7, 1.45], [0.25, 0.95], 0.02);
    for (let k = 0; k <= 7; k++) { const u = 0.7 + 0.1 * k; pl(ctx, [F.P([u, 0.25]), F.P([u, 0.95])], c.line, 1); }
    for (let k = 0; k <= 7; k++) { const v = 0.25 + 0.1 * k; if (v <= 0.951) pl(ctx, [F.P([0.7, v]), F.P([1.45, v])], c.line, 1); }
    const R = [[u0, v0], [u0 + D, v0], [u0 + D, v0 + D], [u0, v0 + D]];
    poly2(ctx, R.map(F.P), c.sigwash, c.ink, 1);
    arrow(ctx, F.X(u0), F.Y(v0), F.X(u0 + D), F.Y(v0), c.fa, 2.8, 10);
    arrow(ctx, F.X(u0), F.Y(v0), F.X(u0), F.Y(v0 + D), c.vio, 2.8, 10);
    txt(ctx, "Δu", F.X(u0 + D / 2), F.Y(v0) + 16, { color: c.fa, size: 12.5, w: "700", align: "center", halo: c.bg });
    txt(ctx, "Δv", F.X(u0) - 6, F.Y(v0 + D / 2) + 4, { color: c.vio, size: 12.5, w: "700", align: "right", halo: c.bg });
    dot(ctx, F.X(u0), F.Y(v0), 3.5, c.ink);
    ticks(ctx, c, F, [1, 1.2], [0.5, 0.7], ["u", "v"]);
  });
  const xyFrame = (w, h) => frame({ l: 40, t: 34, w: w - 50, h: h - 56 }, [0.25, 1.45], [0.85, 1.85], 0.02);
  const xyGrid = (ctx, c, F) => {
    for (let k = 0; k <= 8; k++) { const v = 0.3 + 0.1 * k; pl(ctx, Array.from({ length: 31 }, (_, i) => F.P(M.T(0.7 + 0.8 * i / 30, v))), c.fa, 1, 0.28); }
    for (let k = 0; k <= 8; k++) { const u = 0.7 + 0.1 * k; pl(ctx, Array.from({ length: 31 }, (_, i) => F.P(M.T(u, 0.2 + 0.8 * i / 30))), c.vio, 1, 0.28); }
  };
  fig("d2b", HS, (ctx, w, h, c) => {
    const F = xyFrame(w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(F.X(0.25) - 4, F.Y(1.85) - 4, F.X(1.45) - F.X(0.25) + 8, F.Y(0.85) - F.Y(1.85) + 8); ctx.clip();
    xyGrid(ctx, c, F);
    poly2(ctx, cellPoly(M, u0, v0, D, D).map(F.P), c.sigwash, c.ink, 1);
    ctx.restore();
    const a = [O2[0] + Tu[0] * D, O2[1] + Tu[1] * D], b = [O2[0] + Tv[0] * D, O2[1] + Tv[1] * D];
    arrow(ctx, F.X(O2[0]), F.Y(O2[1]), F.X(a[0]), F.Y(a[1]), c.fa, 2.8, 10);
    arrow(ctx, F.X(O2[0]), F.Y(O2[1]), F.X(b[0]), F.Y(b[1]), c.vio, 2.8, 10);
    txt(ctx, "T_u Δu", F.X(a[0]) + 4, F.Y(a[1]) + 14, { color: c.fa, size: 12, w: "700", halo: c.bg });
    txt(ctx, "T_v Δv", F.X(b[0]) - 6, F.Y(b[1]) - 4, { color: c.vio, size: 12, w: "700", align: "right", halo: c.bg });
    dot(ctx, F.X(O2[0]), F.Y(O2[1]), 3.5, c.ink);
    txt(ctx, "(0.75, 1)", F.X(O2[0]) + 2, F.Y(O2[1]) + 15, { color: c.muted, size: 10.5, mono: true, align: "center", halo: c.bg });
    ticks(ctx, c, F, [0.5, 1], [1, 1.5], ["x", "y"]);
  });
  fig("d2c", HS, (ctx, w, h, c) => {
    const F = xyFrame(w, h);
    const a = [O2[0] + Tu[0] * D, O2[1] + Tu[1] * D], b = [O2[0] + Tv[0] * D, O2[1] + Tv[1] * D], d = [a[0] + b[0] - O2[0], a[1] + b[1] - O2[1]];
    ctx.save(); ctx.globalAlpha = 0.12; poly2(ctx, [O2, a, d, b].map(F.P), c.ink, null); ctx.restore();
    poly2(ctx, [O2, a, d, b].map(F.P), null, c.ink, 1.6);
    pl(ctx, cellPoly(M, u0, v0, D, D).map(F.P).concat([F.P(O2)]), c.muted, 1.4, 1, [4, 3]);
    arrow(ctx, F.X(O2[0]), F.Y(O2[1]), F.X(a[0]), F.Y(a[1]), c.fa, 2.8, 10);
    arrow(ctx, F.X(O2[0]), F.Y(O2[1]), F.X(b[0]), F.Y(b[1]), c.vio, 2.8, 10);
    txt(ctx, "|J| Δu Δv = 5 × 0.04 = 0.2", w - 8, 16, { color: c.ink, size: 11.5, w: "700", align: "right" });
    txt(ctx, tr("점선: 진짜 칸 0.252", "dashed: true cell 0.252"), w - 8, 31, { color: c.muted, size: 11, align: "right" });
    ticks(ctx, c, F, [0.5, 1], [1, 1.5], ["x", "y"]);
  });
})();

/* ---------- §2 칸 끌기와 넓이 비율 / drag a cell, compare areas ---------- */
(function () {
  let key = "square", D = 0.2, cu = 1, cv = 0.5, geo = null;
  const fit = () => { const S = MAPS[key].S; cu = clamp(cu, S[0][0], S[0][1] - D); cv = clamp(cv, S[1][0], S[1][1] - D); };
  const f = fig("cv2", H2P, (ctx, w, h, c) => {
    const M = MAPS[key], S = M.S, [pa, pb] = panels(w, h, 2, 16, SIDE);
    const F1 = frame({ l: pa.x + 40, t: pa.y + 30, w: pa.w - 52, h: pa.h - 60 }, S[0], S[1]);
    const ss = Math.max(S[0][1] - S[0][0], S[1][1] - S[1][0]) > 2 ? 1 : 0.5;
    axes2(ctx, c, F1, M.nm, { step: ss });
    for (let k = 0; k <= 10; k++) { const u = S[0][0] + (S[0][1] - S[0][0]) * k / 10, v = S[1][0] + (S[1][1] - S[1][0]) * k / 10; pl(ctx, [F1.P([u, S[1][0]]), F1.P([u, S[1][1]])], c.line, 1); pl(ctx, [F1.P([S[0][0], v]), F1.P([S[0][1], v])], c.line, 1); }
    poly2(ctx, [[S[0][0], S[1][0]], [S[0][1], S[1][0]], [S[0][1], S[1][1]], [S[0][0], S[1][1]]].map(F1.P), null, c.muted, 1.2);
    poly2(ctx, [[cu, cv], [cu + D, cv], [cu + D, cv + D], [cu, cv + D]].map(F1.P), c.sigwash, c.ink, 1.2);
    arrow(ctx, F1.X(cu), F1.Y(cv), F1.X(cu + D), F1.Y(cv), c.fa, 2.6, 9);
    arrow(ctx, F1.X(cu), F1.Y(cv), F1.X(cu), F1.Y(cv + D), c.vio, 2.6, 9);
    txt(ctx, tr(`(${M.nm[0]}, ${M.nm[1]}) 평면: 칸을 끌어 보세요`, `(${M.nm[0]}, ${M.nm[1]})-plane: drag the cell`), pa.x + 8, pa.y + 16, { color: c.muted, size: 12 });
    const bb = bboxOf(M, false);
    const F2 = frame({ l: pb.x + 40, t: pb.y + 30, w: pb.w - 52, h: pb.h - 60 }, bb.x, bb.y);
    const sp = Math.max(bb.x[1] - bb.x[0], bb.y[1] - bb.y[0]);
    axes2(ctx, c, F2, ["x", "y"], { step: sp > 2.6 ? 1 : 0.5 });
    gridImage(ctx, c, F2, M.T, S, 10, { lw: 1, alpha: 0.35 });
    const poly = cellPoly(M, cu, cv, D, D, 20);
    poly2(ctx, poly.map(F2.P), c.sigwash, c.ink, 1.2);
    const [Tu, Tv] = partials(M, cu, cv), O = M.T(cu, cv);
    const a = [O[0] + Tu[0] * D, O[1] + Tu[1] * D], b = [O[0] + Tv[0] * D, O[1] + Tv[1] * D], d = [a[0] + b[0] - O[0], a[1] + b[1] - O[1]];
    pl(ctx, [O, a, d, b, O].map(F2.P), c.ink, 1.4, 1, [5, 3]);
    arrow(ctx, F2.X(O[0]), F2.Y(O[1]), F2.X(a[0]), F2.Y(a[1]), c.fa, 2.6, 9);
    arrow(ctx, F2.X(O[0]), F2.Y(O[1]), F2.X(b[0]), F2.Y(b[1]), c.vio, 2.6, 9);
    txt(ctx, tr("xy 평면: 휜 칸 (파랑)과 평행사변형 (점선)", "xy-plane: bent cell (blue) and parallelogram (dashed)"), pb.x + 8, pb.y + 16, { color: c.muted, size: 12 });
    geo = { F1, pa };
  });
  dragOn(f, (x, y) => {
    if (!geo) return null;
    const { F1, pa } = geo; if (x < pa.x || x > pa.x + pa.w || y < pa.y || y > pa.y + pa.h) return null;
    return [F1.ix(x) - cu, F1.iy(y) - cv];
  }, (off, x, y) => { const { F1 } = geo; cu = F1.ix(x) - (Math.abs(off[0]) < D * 1.5 ? off[0] : D / 2); cv = F1.iy(y) - (Math.abs(off[1]) < D * 1.5 ? off[1] : D / 2); fit(); upd(); });
  function upd() {
    const M = MAPS[key], [Tu, Tv] = partials(M, cu, cv), J = Tu[0] * Tv[1] - Tv[0] * Tu[1];
    const A = shoelace(cellPoly(M, cu, cv, D, D, 40)), ap = Math.abs(J) * D * D;
    setText("r2", tr(
      `${M.f} · 칸 모서리 (${M.nm[0]}, ${M.nm[1]}) = ${pt2([cu, cv])}, Δ${eqT(D, 2)}${fx(D, 2)}\nT_u${eqV(Tu, 3)}${vecStr(Tu, 3)} · T_v${eqV(Tv, 3)}${vecStr(Tv, 3)} · J${eqT(J, 4)}${fx(J, 4)}\n진짜 넓이 ${fx(A, 5)} · |J|ΔuΔv${eqT(ap, 5)}${fx(ap, 5)} · 비율 ${fx(A / ap, 4)}`,
      `${M.f} · cell corner (${M.nm[0]}, ${M.nm[1]}) = ${pt2([cu, cv])}, Δ${eqT(D, 2)}${fx(D, 2)}\nT_u${eqV(Tu, 3)}${vecStr(Tu, 3)} · T_v${eqV(Tv, 3)}${vecStr(Tv, 3)} · J${eqT(J, 4)}${fx(J, 4)}\ntrue area ${fx(A, 5)} · |J|ΔuΔv${eqT(ap, 5)}${fx(ap, 5)} · ratio ${fx(A / ap, 4)}`));
    paint(f);
  }
  bindSeg("i2m", v => { key = v; [cu, cv] = MAPS[v].start; fit(); upd(); });
  bindRange("i2d", "o2d", v => fx(v, 2), v => { D = v; fit(); upd(); });
  upd();
})();

/* ---------- §3 변수 변환 공식 유도 그림 (hyperbola 영역, f = xy) / change-of-variables strip (hyperbola region, f = xy) ---------- */
(function () {
  const M = MAPS.hyper, S = M.S;
  let n = 6;
  const cells = (cb) => {
    const du = (S[0][1] - S[0][0]) / n, dv = (S[1][1] - S[1][0]) / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cb(S[0][0] + i * du, S[1][0] + j * dv, du, dv);
  };
  const uvFrame = (w, h) => frame({ l: 34, t: 28, w: w - 44, h: h - 50 }, [0.8, 3.2], [0.8, 4.2], 0.02);
  const uvTicks = (ctx, c, F) => {
    [1, 2, 3].forEach(u => txt(ctx, String(u), F.X(u), F.Y(0.8) + 12, { color: c.muted, size: 10, mono: true, align: "center" }));
    [1, 2, 3, 4].forEach(v => txt(ctx, String(v), F.X(0.8) - 4, F.Y(v) + 3.5, { color: c.muted, size: 10, mono: true, align: "right" }));
    txt(ctx, "u", F.X(3.2), F.Y(0.8) + 12, { color: c.ink, size: 12.5, it: true, align: "right" });
    txt(ctx, "v", F.X(0.8) - 4, F.Y(4.2) - 6, { color: c.ink, size: 12.5, it: true, align: "right" });
  };
  const fA = fig("d3a", HS, (ctx, w, h, c) => {
    const F = frame({ l: 30, t: 24, w: w - 40, h: h - 42 }, [0.45, 1.8], [0.9, 3.55], 0.02);
    cells((u, v, du, dv) => { const P = cellPoly(M, u, v, du, dv, 6).map(F.P); poly2(ctx, P, rampc(c, c.fa, (u + du / 2 - 1) / 2), c.bg, 0.8); });
    poly2(ctx, cellPoly(M, 1, 1, 2, 3, 30).map(F.P), null, c.ink, 1.2);
    txt(ctx, "xy = 1", F.X(0.62), F.Y(1.75), { color: c.muted, size: 10.5, align: "right", halo: c.bg });
    txt(ctx, "xy = 3", F.X(1.62), F.Y(2.15), { color: c.muted, size: 10.5, halo: c.bg });
    txt(ctx, "y = 4x", F.X(0.62), F.Y(3.1), { color: c.muted, size: 10.5, align: "right", halo: c.bg });
    txt(ctx, "y = x", F.X(1.45), F.Y(1.2), { color: c.muted, size: 10.5, halo: c.bg });
    txt(ctx, tr("색 = f = xy", "colour = f = xy"), w - 8, 16, { color: c.muted, size: 11, align: "right" });
  });
  const fB = fig("d3b", HS, (ctx, w, h, c) => {
    const F = uvFrame(w, h);
    cells((u, v, du, dv) => { const t = (1 / (2 * (v + dv / 2)) - 0.125) / (0.5 - 0.125); poly2(ctx, [[u, v], [u + du, v], [u + du, v + dv], [u, v + dv]].map(F.P), rampc(c, c.vio, t), c.bg, 0.8); });
    uvTicks(ctx, c, F);
    txt(ctx, tr("색 = |J| = 1/(2v)", "colour = |J| = 1/(2v)"), w - 8, 16, { color: c.muted, size: 11, align: "right" });
  });
  const fC = fig("d3c", HS, (ctx, w, h, c) => {
    const F = uvFrame(w, h);
    cells((u, v, du, dv) => { const val = (u + du / 2) / (2 * (v + dv / 2)); poly2(ctx, [[u, v], [u + du, v], [u + du, v + dv], [u, v + dv]].map(F.P), rampc(c, c.ink, (val - 0.125) / (1.5 - 0.125)), c.bg, 0.8); });
    uvTicks(ctx, c, F);
    txt(ctx, tr("색 = f(T)·|J| = u/(2v)", "colour = f(T)·|J| = u/(2v)"), w - 8, 16, { color: c.muted, size: 11, align: "right" });
  });
  function upd() {
    let suv = 0, sxy = 0;
    cells((u, v, du, dv) => { const um = u + du / 2, vm = v + dv / 2; suv += um / (2 * vm) * du * dv; sxy += um * shoelace(cellPoly(M, u, v, du, dv, 8)); });
    setText("r3", tr(
      `${n} × ${n} 칸: (u, v)로 센 합 Σ f(T)|J|ΔuΔv${eqT(suv, 4)}${fx(suv, 4)} · xy 칸 넓이로 센 합 Σ f·ΔA${eqT(sxy, 4)}${fx(sxy, 4)} · 정확한 값 ln 16${eqT(Math.log(16), 4)}${fx(Math.log(16), 4)}`,
      `${n} × ${n} cells: sum over (u, v), Σ f(T)|J|ΔuΔv${eqT(suv, 4)}${fx(suv, 4)} · sum with xy cell areas, Σ f·ΔA${eqT(sxy, 4)}${fx(sxy, 4)} · exact ln 16${eqT(Math.log(16), 4)}${fx(Math.log(16), 4)}`));
    [fA, fB, fC].forEach(paint);
  }
  bindRange("i3n", "o3n", v => String(v), v => { n = v; upd(); });
  upd();
})();

/* ---------- §4 평행사변형과 타원 / parallelogram and ellipse ---------- */
(function () {
  let mode = "par", a = 3, b = 2;
  const f = fig("cv4", H2P, (ctx, w, h, c) => {
    const [pa, pb] = panels(w, h, 2, 16, SIDE);
    if (mode === "par") {
      const S = [[0, 3], [0, 3]], T = (u, v) => [(2 * u + v) / 3, (u + 2 * v) / 3];
      const F1 = frame({ l: pa.x + 34, t: pa.y + 30, w: pa.w - 46, h: pa.h - 60 }, [-0.3, 3.3], [-0.3, 3.3]);
      axes2(ctx, c, F1, ["u", "v"], { step: 1 });
      for (let k = 0; k <= 6; k++) { const s = k / 2; pl(ctx, [F1.P([0, s]), F1.P([3, s])], c.fa, 1.1, 0.6); pl(ctx, [F1.P([s, 0]), F1.P([s, 3])], c.vio, 1.1, 0.6); }
      poly2(ctx, [[0, 0], [3, 0], [3, 3], [0, 3]].map(F1.P), null, c.ink, 1.6);
      txt(ctx, tr("(u, v) 정사각형 [0, 3]²: 넓이 9", "(u, v) square [0, 3]²: area 9"), pa.x + 8, pa.y + 16, { color: c.muted, size: 12 });
      const F2 = frame({ l: pb.x + 34, t: pb.y + 30, w: pb.w - 46, h: pb.h - 60 }, [-0.6, 3.6], [-0.6, 3.6]);
      axes2(ctx, c, F2, ["x", "y"], { step: 1 });
      const ext = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]]; return [[p[0] - 0.35 * d[0], p[1] - 0.35 * d[1]], [q[0] + 0.35 * d[0], q[1] + 0.35 * d[1]]]; };
      const V4 = [[0, 0], [2, 1], [3, 3], [1, 2]];
      [[0, 3], [1, 2], [0, 1], [3, 2]].forEach(([i, j]) => pl(ctx, ext(V4[i], V4[j]).map(F2.P), c.muted, 1, 0.8, [4, 4]));
      for (let k = 0; k <= 6; k++) { const s = k / 2; pl(ctx, [F2.P(T(0, s)), F2.P(T(3, s))], c.fa, 1.1, 0.6); pl(ctx, [F2.P(T(s, 0)), F2.P(T(s, 3))], c.vio, 1.1, 0.6); }
      ctx.save(); ctx.globalAlpha = 0.18; poly2(ctx, V4.map(F2.P), c.sig, null); ctx.restore();
      poly2(ctx, V4.map(F2.P), null, c.ink, 1.6);
      V4.forEach((p, i) => { dot(ctx, F2.X(p[0]), F2.Y(p[1]), 3.5, c.ink); txt(ctx, pt2(p, 0), F2.X(p[0]) + [8, 8, 6, -8][i], F2.Y(p[1]) + [14, 14, -6, -6][i], { color: c.ink, size: 11, align: i === 3 ? "right" : "left", halo: c.bg }); });
      txt(ctx, "u = 0", F2.X(0.3), F2.Y(1.05), { color: c.fa, size: 11, align: "right", halo: c.bg });
      txt(ctx, "u = 3", F2.X(2.75), F2.Y(2.05), { color: c.fa, size: 11, halo: c.bg });
      txt(ctx, "v = 0", F2.X(1.25), F2.Y(0.4), { color: c.vio, size: 11, halo: c.bg });
      txt(ctx, "v = 3", F2.X(1.85), F2.Y(2.75), { color: c.vio, size: 11, align: "right", halo: c.bg });
      txt(ctx, tr("xy 평행사변형: 넓이 3", "xy parallelogram: area 3"), pb.x + 8, pb.y + 16, { color: c.muted, size: 12 });
    } else {
      const F1 = frame({ l: pa.x + 34, t: pa.y + 30, w: pa.w - 46, h: pa.h - 60 }, [-1.3, 1.3], [-1.3, 1.3]);
      axes2(ctx, c, F1, ["u", "v"], { step: 1 });
      const disk = (F, sx, sy) => {
        for (let k = 1; k <= 4; k++) pl(ctx, Array.from({ length: 73 }, (_, i) => F.P([sx * k / 4 * Math.cos(i * Math.PI / 36), sy * k / 4 * Math.sin(i * Math.PI / 36)])), c.fa, 1.1, 0.65);
        for (let k = 0; k < 12; k++) pl(ctx, [F.P([0, 0]), F.P([sx * Math.cos(k * Math.PI / 6), sy * Math.sin(k * Math.PI / 6)])], c.vio, 1.1, 0.6);
        ctx.save(); ctx.globalAlpha = 0.16; poly2(ctx, Array.from({ length: 72 }, (_, i) => F.P([sx * Math.cos(i * Math.PI / 36), sy * Math.sin(i * Math.PI / 36)])), c.sig, null); ctx.restore();
      };
      disk(F1, 1, 1);
      txt(ctx, tr("단위 원판: 넓이 π", "unit disk: area π"), pa.x + 8, pa.y + 16, { color: c.muted, size: 12 });
      const F2 = frame({ l: pb.x + 34, t: pb.y + 30, w: pb.w - 46, h: pb.h - 60 }, [-3.3, 3.3], [-3.3, 3.3]);
      axes2(ctx, c, F2, ["x", "y"], { step: 1 });
      disk(F2, a, b);
      txt(ctx, tr(`타원 x${eqT(a, 2)}${fx(a, 2)}u, y${eqT(b, 2)}${fx(b, 2)}v`, `ellipse x${eqT(a, 2)}${fx(a, 2)}u, y${eqT(b, 2)}${fx(b, 2)}v`), pb.x + 8, pb.y + 16, { color: c.muted, size: 12 });
    }
  });
  function upd() {
    setText("r4", mode === "par"
      ? tr("u = 2x − y, v = 2y − x → x = (2u + v)/3, y = (u + 2v)/3, J = 1/3 (모든 칸이 1/3로 줄어듦)\n넓이 = 9 × 1/3 = 3 · ∬(x + y) dA = ∬(u + v)·(1/3) du dv = 9",
        "u = 2x − y, v = 2y − x → x = (2u + v)/3, y = (u + 2v)/3, J = 1/3 (every cell shrinks to 1/3)\narea = 9 × 1/3 = 3 · ∬(x + y) dA = ∬(u + v)·(1/3) du dv = 9")
      : tr(`x${eqT(a, 2)}${fx(a, 2)}u, y${eqT(b, 2)}${fx(b, 2)}v → J = ab${eqT(a * b, 4)}${fx(a * b, 4)} (어디서나 같음)\n넓이 = π × ${fx(a * b, 4)}${eqT(Math.PI * a * b, 3)}${fx(Math.PI * a * b, 3)}`,
        `x${eqT(a, 2)}${fx(a, 2)}u, y${eqT(b, 2)}${fx(b, 2)}v → J = ab${eqT(a * b, 4)}${fx(a * b, 4)} (the same everywhere)\narea = π × ${fx(a * b, 4)}${eqT(Math.PI * a * b, 3)}${fx(Math.PI * a * b, 3)}`));
    paint(f);
  }
  bindSeg("i4m", v => { mode = v; upd(); });
  bindRange("i4a", "o4a", v => fx(v, 2), v => { a = v; if (mode !== "ell") { mode = "ell"; document.querySelectorAll("#i4m button").forEach(x => x.setAttribute("aria-pressed", x.dataset.v === "ell" ? "true" : "false")); } upd(); });
  bindRange("i4b", "o4b", v => fx(v, 2), v => { b = v; if (mode !== "ell") { mode = "ell"; document.querySelectorAll("#i4m button").forEach(x => x.setAttribute("aria-pressed", x.dataset.v === "ell" ? "true" : "false")); } upd(); });
  upd();
})();

/* ---------- §5 3D Jacobian: 구·cylindrical coordinates의 작은 칸 / 3D Jacobian: small cells in spherical and cylindrical coordinates ---------- */
(function () {
  let mode = "sph", R0 = 2, ph = 60, th = 45, D = 0.3;
  const SPH = (r, p, t) => [r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), r * Math.cos(p)];
  const CYL = (r, t, z) => [r * Math.cos(t), r * Math.sin(t), z];
  const Z0 = 0.4;
  const f = fig3("cv5", H3, (S, c) => {
    const p = ph * DEG, t = th * DEG;
    const map = mode === "sph" ? (a, b, q) => SPH(R0 + a, p + b, t + q) : (a, b, q) => CYL(R0 + a, t + b, Z0 + q);
    const P0 = map(0, 0, 0);
    f.view.center = V3.mul(P0, 0.62);
    S.axes({ x: [-3, 3.2], y: [-3, 3.2], z: [-2.6, 3], ticks: 0, color: c.line });
    if (mode === "sph") {
      // 지금 칸을 지나는 위도·경도 원과 적도 (반지름 ρ의 구 위) / the latitude and meridian circles through the cell, and the equator (on the sphere of radius ρ)
      const circ = fn => S.curve(Array.from({ length: 73 }, (_, i) => fn(2 * Math.PI * i / 72)), { color: c.muted, lw: 1.1, alpha: 0.55, bias: -50 });
      circ(a => SPH(R0, p, a)); circ(a => SPH(R0, a / 2, t)); circ(a => SPH(R0, a / 2, t + Math.PI));
      S.seg(O3, P0, { color: c.muted, lw: 1.2, dash: [4, 4] }); S.label(V3.mul(P0, 0.5), "ρ", { color: c.muted, size: 12.5, it: true });
    } else {
      const circ = (r, z) => S.curve(Array.from({ length: 73 }, (_, i) => CYL(r, 2 * Math.PI * i / 72, z)), { color: c.muted, lw: 1.1, alpha: 0.75, bias: -50 });
      circ(R0, 0); circ(R0, Z0);
      S.seg([0, 0, Z0], P0, { color: c.muted, lw: 1.2, dash: [4, 4] }); S.seg(CYL(R0, t, 0), P0, { color: c.muted, lw: 1, dash: [2, 3] });
      S.label(V3.mul(P0, 0.5), "r", { color: c.muted, size: 12.5, it: true });
    }
    // 휜 칸의 여섯 면 / the six faces of the bent cell
    const face = (fn) => S.psurf(fn, [0, 1], [0, 1], { nu: 4, nv: 4, color: c.sig, alpha: 0.42, mesh: 0 });
    face((s, q) => map(0, s * D, q * D)); face((s, q) => map(D, s * D, q * D));
    face((s, q) => map(s * D, 0, q * D)); face((s, q) => map(s * D, D, q * D));
    face((s, q) => map(s * D, q * D, 0)); face((s, q) => map(s * D, q * D, D));
    // 세 모서리 vector (차분) / the three edge vectors (differences)
    const h = 1e-5, dA = V3.mul(V3.sub(map(h, 0, 0), map(-h, 0, 0)), D / (2 * h)), dB = V3.mul(V3.sub(map(0, h, 0), map(0, -h, 0)), D / (2 * h)), dC = V3.mul(V3.sub(map(0, 0, h), map(0, 0, -h)), D / (2 * h));
    const Q = (i, j, k) => V3.add(P0, V3.add(V3.mul(dA, i), V3.add(V3.mul(dB, j), V3.mul(dC, k))));
    [[[0, 0, 1], [1, 0, 1]], [[0, 1, 0], [1, 1, 0]], [[0, 1, 1], [1, 1, 1]], [[1, 0, 0], [1, 1, 0]], [[0, 0, 1], [0, 1, 1]], [[1, 0, 1], [1, 1, 1]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]]]
      .forEach(([a, b]) => S.seg(Q(...a), Q(...b), { color: c.ink, lw: 1.1, dash: [4, 3], alpha: 0.8, bias: 0.3 }));
    S.arrow(P0, V3.add(P0, dA), { color: c.fa, lw: 3, head: 10, bias: 0.4 });
    S.arrow(P0, V3.add(P0, dB), { color: c.vio, lw: 3, head: 10, bias: 0.4 });
    S.arrow(P0, V3.add(P0, dC), { color: c.ok, lw: 3, head: 10, bias: 0.4 });
    S.point(P0, { r: 4, fill: c.ink, bias: 0.5 });
    const L = mode === "sph" ? ["Δρ", "ρΔφ", "ρ sin φ Δθ"] : ["Δr", "rΔθ", "Δz"];
    S.label(V3.add(P0, dA), L[0], { color: c.fa, size: 12.5 }); S.label(V3.add(P0, dB), L[1], { color: c.vio, size: 12.5 }); S.label(V3.add(P0, dC), L[2], { color: c.ok, size: 12.5 });
    S.text2d(10, 18, mode === "sph" ? tr("spherical coordinates: 휜 상자 ≈ parallelepiped (점선)", "spherical: bent box ≈ parallelepiped (dashed)") : tr("cylindrical coordinates: 휜 상자 ≈ parallelepiped (점선)", "cylindrical: bent box ≈ parallelepiped (dashed)"), { size: 11.5 });
  }, { az: 105, el: 32, range: 1.85 });
  function upd() {
    const p = ph * DEG, t = th * DEG;
    let s;
    if (mode === "sph") {
      const det = R0 * R0 * Math.sin(p), e = [D, R0 * D, R0 * Math.sin(p) * D];
      const exact = ((R0 + D) ** 3 - R0 ** 3) / 3 * (Math.cos(p) - Math.cos(p + D)) * D;
      s = tr(`(ρ, φ, θ) = (${fx(R0, 2)}, ${ph}°, ${th}°), Δ${eqT(D, 2)}${fx(D, 2)} (각도는 radian)\n세 변 Δρ${eqT(e[0], 3)}${fx(e[0], 3)} · ρΔφ${eqT(e[1], 3)}${fx(e[1], 3)} · ρ sin φ Δθ${eqT(e[2], 3)}${fx(e[2], 3)} → 곱 ${fx(e[0] * e[1] * e[2], 4)}\ndet = ρ² sin φ${eqT(det, 4)}${fx(det, 4)} → det·Δ³${eqT(det * D ** 3, 4)}${fx(det * D ** 3, 4)} · 휜 상자의 진짜 부피 ${fx(exact, 4)}`,
        `(ρ, φ, θ) = (${fx(R0, 2)}, ${ph}°, ${th}°), Δ${eqT(D, 2)}${fx(D, 2)} (angles in radians)\nedges Δρ${eqT(e[0], 3)}${fx(e[0], 3)} · ρΔφ${eqT(e[1], 3)}${fx(e[1], 3)} · ρ sin φ Δθ${eqT(e[2], 3)}${fx(e[2], 3)} → product ${fx(e[0] * e[1] * e[2], 4)}\ndet = ρ² sin φ${eqT(det, 4)}${fx(det, 4)} → det·Δ³${eqT(det * D ** 3, 4)}${fx(det * D ** 3, 4)} · true volume of the bent box ${fx(exact, 4)}`);
    } else {
      const exact = ((R0 + D) ** 2 - R0 ** 2) / 2 * D * D;
      s = tr(`(r, θ, z) = (${fx(R0, 2)}, ${th}°, ${fx(Z0, 1)}), Δ${eqT(D, 2)}${fx(D, 2)} (φ slider는 쓰지 않음)\n세 변 Δr${eqT(D, 3)}${fx(D, 3)} · rΔθ${eqT(R0 * D, 3)}${fx(R0 * D, 3)} · Δz${eqT(D, 3)}${fx(D, 3)} → det = r${eqT(R0, 2)}${fx(R0, 2)}, det·Δ³${eqT(R0 * D ** 3, 4)}${fx(R0 * D ** 3, 4)} · 진짜 부피 ${fx(exact, 4)}`,
        `(r, θ, z) = (${fx(R0, 2)}, ${th}°, ${fx(Z0, 1)}), Δ${eqT(D, 2)}${fx(D, 2)} (the φ slider is not used)\nedges Δr${eqT(D, 3)}${fx(D, 3)} · rΔθ${eqT(R0 * D, 3)}${fx(R0 * D, 3)} · Δz${eqT(D, 3)}${fx(D, 3)} → det = r${eqT(R0, 2)}${fx(R0, 2)}, det·Δ³${eqT(R0 * D ** 3, 4)}${fx(R0 * D ** 3, 4)} · true volume ${fx(exact, 4)}`);
    }
    setText("r5", s); f.repaint();
  }
  bindSeg("i5m", v => { mode = v; upd(); });
  bindRange("i5r", "o5r", v => fx(v, 1), v => { R0 = v; upd(); });
  bindRange("i5p", "o5p", v => v + "°", v => { ph = v; upd(); });
  bindRange("i5t", "o5t", v => v + "°", v => { th = v; upd(); });
  bindRange("i5d", "o5d", v => fx(v, 2), v => { D = v; upd(); });
  upd();
})();

/* ---------- §6 parametric surface 모음 / parametric surface gallery ---------- */
(function () {
  const TAU = 2 * Math.PI;
  const SURF = {
    sphere: { R: (u, v) => [2 * Math.sin(u) * Math.cos(v), 2 * Math.sin(u) * Math.sin(v), 2 * Math.cos(u)], ur: [0.001, Math.PI - 0.001], vr: [0, TAU], nm: ["φ", "θ"], f: "r(φ, θ) = ⟨2 sin φ cos θ, 2 sin φ sin θ, 2 cos φ⟩", rng: 2.7 },
    torus: { R: (u, v) => [(2 + 0.8 * Math.cos(v)) * Math.cos(u), (2 + 0.8 * Math.cos(v)) * Math.sin(u), 0.8 * Math.sin(v)], ur: [0, TAU], vr: [0, TAU], nm: ["u", "v"], f: "r(u, v) = ⟨(2 + 0.8 cos v) cos u, (2 + 0.8 cos v) sin u, 0.8 sin v⟩", rng: 3.1 },
    cone: { R: (u, v) => [v * Math.cos(u), v * Math.sin(u), v], ur: [0, TAU], vr: [0, 2], nm: ["θ", "r"], f: "r(θ, r) = ⟨r cos θ, r sin θ, r⟩", rng: 2.6 },
    cyl: { R: (u, v) => [1.5 * Math.cos(u), 1.5 * Math.sin(u), v], ur: [0, TAU], vr: [-1.5, 1.5], nm: ["θ", "z"], f: "r(θ, z) = ⟨1.5 cos θ, 1.5 sin θ, z⟩", rng: 2.4 },
    saddle: { R: (u, v) => [u, v, (u * u - v * v) / 2], ur: [-1.6, 1.6], vr: [-1.6, 1.6], nm: ["u", "v"], f: "r(u, v) = ⟨u, v, (u² − v²)/2⟩", rng: 2.4 }
  };
  let key = "sphere", fu = 0.34, fv = 0.12;
  const at = (s, k) => [s.ur[0] + (s.ur[1] - s.ur[0]) * fu, s.vr[0] + (s.vr[1] - s.vr[0]) * fv][k];
  const derivs = (s, u, v, h = 1e-5) => [V3.mul(V3.sub(s.R(u + h, v), s.R(u - h, v)), 1 / (2 * h)), V3.mul(V3.sub(s.R(u, v + h), s.R(u, v - h)), 1 / (2 * h))];
  const f = fig3("cv6", H3, (S, c) => {
    const s = SURF[key];
    S.axes({ x: [-3, 3.2], y: [-3, 3.2], z: [-2.4, 3], ticks: 0, color: c.line });
    S.psurf(s.R, s.ur, s.vr, { nu: 30, nv: 30, color: c.sig, alpha: 0.5, mesh: 0 });
    for (let j = 0; j <= 8; j++) { const v = s.vr[0] + (s.vr[1] - s.vr[0]) * j / 8; S.curve(Array.from({ length: 49 }, (_, i) => s.R(s.ur[0] + (s.ur[1] - s.ur[0]) * i / 48, v)), { color: c.fa, lw: 1.3, alpha: 0.7, bias: 0.01 }); }
    for (let i = 0; i <= 8; i++) { const u = s.ur[0] + (s.ur[1] - s.ur[0]) * i / 8; S.curve(Array.from({ length: 49 }, (_, k) => s.R(u, s.vr[0] + (s.vr[1] - s.vr[0]) * k / 48)), { color: c.vio, lw: 1.3, alpha: 0.7, bias: 0.01 }); }
    const u = at(s, 0), v = at(s, 1), P = s.R(u, v), [ru, rv] = derivs(s, u, v), n = V3.cross(ru, rv), k = 0.45;
    const a = V3.mul(ru, k), b = V3.mul(rv, k);
    S.poly([P, V3.add(P, a), V3.add(V3.add(P, a), b), V3.add(P, b)], { fill: c.ink, alpha: 0.2, stroke: c.ink, lw: 1, shade: false, bias: 0.6 });
    S.arrow(P, V3.add(P, a), { color: c.fa, lw: 3, head: 10, bias: 0.8 });
    S.arrow(P, V3.add(P, b), { color: c.vio, lw: 3, head: 10, bias: 0.8 });
    if (V3.len(n) > 1e-6) S.arrow(P, V3.add(P, V3.unit(n)), { color: c.ink, lw: 3, head: 11, bias: 0.9 });
    S.point(P, { r: 4.5, fill: c.ink, bias: 1 });
    S.label(V3.add(P, a), "r_{" + s.nm[0] + "}", { color: c.fa, size: 13 }); S.label(V3.add(P, b), "r_{" + s.nm[1] + "}", { color: c.vio, size: 13 });
    if (V3.len(n) > 1e-6) S.label(V3.add(P, V3.unit(n)), "n", { color: c.ink, bold: true, size: 13 });
  }, { az: 32, el: 24, range: 2.7 });
  function upd() {
    const s = SURF[key], u = at(s, 0), v = at(s, 1), P = s.R(u, v), [ru, rv] = derivs(s, u, v), n = V3.cross(ru, rv);
    const fmtP = (nm, val) => (nm === "φ" || nm === "θ") ? `${fx(val, 3)} (${fx(val * 180 / Math.PI, 1)}°)` : fx(val, 3);
    const uS = fmtP(s.nm[0], u), vS = fmtP(s.nm[1], v);
    f.view.range = s.rng;
    const A_ = `r_{${s.nm[0]}}`, B_ = `r_{${s.nm[1]}}`;
    setText("r6", `${s.f}\n${s.nm[0]} = ${uS}, ${s.nm[1]} = ${vS} → ${tr("점", "point")} ${pt2(P, 3)}\n${A_}${eqV(ru, 3)}${vecStr(ru, 3)} · ${B_}${eqV(rv, 3)}${vecStr(rv, 3)}\n${A_} × ${B_}${eqV(n, 3)}${vecStr(n, 3)} · |…|${eqT(V3.len(n), 4)}${fx(V3.len(n), 4)}`);
    f.repaint();
  }
  bindSeg("i6s", v => { key = v; upd(); });
  bindRange("i6u", "o6u", v => fx(v, 2), v => { fu = v; upd(); });
  bindRange("i6v", "o6v", v => fx(v, 2), v => { fv = v; upd(); });
  upd();
})();

/* ---------- §7 곡면 넓이 유도 그림 (z = (u² + v²)/2, (1, 0.5), Δ = 0.4) / surface-area derivation figure ---------- */
(function () {
  const g = (u, v) => [u, v, (u * u + v * v) / 2], u0 = 1, v0 = 0.5, D = 0.4, P = g(u0, v0);
  const ru = [D, 0, u0 * D], rv = [0, D, v0 * D];
  const opt = { az: 235, el: 22, range: 1.2, center: [1, 0.6, 0.55], hint: false };
  const floor = (S, c, strong) => {
    for (let k = 0; k <= 6; k++) { const u = 0.4 + 0.2 * k; S.seg([u, 0, 0], [u, 1.2, 0], { color: c.line, lw: 1, bias: -50 }); }
    for (let k = 0; k <= 6; k++) { const v = 0.2 * k; S.seg([0.4, v, 0], [1.6, v, 0], { color: c.line, lw: 1, bias: -50 }); }
    S.poly([[u0, v0, 0], [u0 + D, v0, 0], [u0 + D, v0 + D, 0], [u0, v0 + D, 0]], { fill: c.sig, alpha: strong ? 0.45 : 0.22, shade: false, stroke: c.ink, lw: 1, salpha: strong ? 1 : 0.5 });
    if (strong) { S.arrow([u0, v0, 0], [u0 + D, v0, 0], { color: c.fa, lw: 2.8, head: 10 }); S.arrow([u0, v0, 0], [u0, v0 + D, 0], { color: c.vio, lw: 2.8, head: 10 }); }
  };
  const surf = (S, c, al) => S.psurf(g, [0.4, 1.6], [0, 1.2], { nu: 12, nv: 12, color: c.sig, alpha: al, mesh: al > 0.2 ? 3 : 0 });
  const fa = fig3("d7a", HS, (S, c) => {
    surf(S, c, 0.12); floor(S, c, true);
    S.label([u0 + D / 2, v0, 0], "Δu", { color: c.fa, size: 12.5, dx: -6, dy: 16 }); S.label([u0, v0 + D / 2, 0], "Δv", { color: c.vio, size: 12.5, dx: -24, dy: 4 });
  }, opt);
  const fb = fig3("d7b", HS, (S, c) => {
    surf(S, c, 0.3); floor(S, c, false);
    S.psurf((s, q) => g(u0 + s * D, v0 + q * D), [0, 1], [0, 1], { nu: 6, nv: 6, color: c.sig, alpha: 0.85, mesh: 0, bias: 0.02 });
    [[u0, v0], [u0 + D, v0], [u0 + D, v0 + D], [u0, v0 + D]].forEach(([u, v]) => S.seg([u, v, 0], g(u, v), { color: c.muted, lw: 1, dash: [3, 3] }));
    S.arrow(P, V3.add(P, ru), { color: c.fa, lw: 2.8, head: 10, bias: 0.1 }); S.arrow(P, V3.add(P, rv), { color: c.vio, lw: 2.8, head: 10, bias: 0.1 });
    S.label(V3.add(P, ru), "r_u Δu", { color: c.fa, size: 12 }); S.label(V3.add(P, rv), "r_v Δv", { color: c.vio, size: 12, dx: -40, dy: -8 });
  }, opt);
  const fc = fig3("d7c", HS, (S, c) => {
    surf(S, c, 0.18); floor(S, c, false);
    const Q = [P, V3.add(P, ru), V3.add(V3.add(P, ru), rv), V3.add(P, rv)];
    S.poly(Q, { fill: c.ink, alpha: 0.28, stroke: c.ink, lw: 1.4, shade: false, bias: 0.1 });
    S.arrow(P, V3.add(P, ru), { color: c.fa, lw: 2.6, head: 9, bias: 0.2 }); S.arrow(P, V3.add(P, rv), { color: c.vio, lw: 2.6, head: 9, bias: 0.2 });
    const n = V3.unit([-u0, -v0, 1]);
    S.arrow(V3.mul(V3.add(Q[0], Q[2]), 0.5), V3.add(V3.mul(V3.add(Q[0], Q[2]), 0.5), V3.mul(n, 0.5)), { color: c.ink, lw: 2.8, head: 10, bias: 0.3 });
    S.label(V3.mul(V3.add(Q[0], Q[2]), 0.5), "0.24", { color: c.ink, size: 12.5, w: "700", dx: 10, dy: 16 });
    S.label([u0 + D / 2, v0 + D / 2, 0], "0.16", { color: c.muted, size: 11.5, dx: 4, dy: 16 });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §7 평평한 면 조각으로 덮은 paraboloid / a paraboloid covered with flat facets ---------- */
(function () {
  let n = 4, view = "facet";
  const EX = Math.PI / 6 * (17 * Math.sqrt(17) - 1);
  const G = (r, t) => [r * Math.cos(t), r * Math.sin(t), r * r];
  const tri = (a, b, d) => V3.len(V3.cross(V3.sub(b, a), V3.sub(d, a))) / 2;
  function facets(cb) {
    const nr = n, nt = 4 * n; let s = 0;
    for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) {
      const r0 = 2 * i / nr, r1 = 2 * (i + 1) / nr, t0 = 2 * Math.PI * j / nt, t1 = 2 * Math.PI * (j + 1) / nt;
      const a = G(r0, t0), b = G(r1, t0), cc = G(r1, t1), d = G(r0, t1);
      s += tri(a, b, cc) + tri(a, cc, d);
      if (cb) cb(a, b, cc, d);
    }
    return s;
  }
  const f = fig3("cv7", H3, (S, c) => {
    S.axes({ x: [-2.4, 2.6], y: [-2.4, 2.6], z: [0, 4.6], ticks: 1, labels: (t, k) => k === 2 && t % 2 === 0 });
    if (view === "facet") facets((a, b, cc, d) => { S.poly([a, b, cc], { fill: c.sig, alpha: 0.85, stroke: c.bg, lw: 0.7 }); S.poly([a, cc, d], { fill: c.sig, alpha: 0.85, stroke: c.bg, lw: 0.7 }); });
    else S.psurf(G, [0, 2], [0, 2 * Math.PI], { nu: 18, nv: 48, color: c.sig, alpha: 0.85, mesh: 3 });
  }, { az: 32, el: 22, range: 3.2, center: [0, 0, 1.9] });
  function upd() {
    const s = facets(null);
    setText("r7", tr(`n_r = ${n}, n_{θ} = ${4 * n}: 삼각형 ${2 * n * 4 * n}개의 넓이 합${eqT(s, 4)}${fx(s, 4)} · 정확한 값 (π/6)(17√17 − 1)${eqT(EX, 4)}${fx(EX, 4)} · 모자람 ${fx((EX - s) / EX * 100, 2)}%`,
      `n_r = ${n}, n_{θ} = ${4 * n}: total area of ${2 * n * 4 * n} triangles${eqT(s, 4)}${fx(s, 4)} · exact (π/6)(17√17 − 1)${eqT(EX, 4)}${fx(EX, 4)} · short by ${fx((EX - s) / EX * 100, 2)}%`));
    f.repaint();
  }
  bindRange("i7n", "o7n", v => String(v), v => { n = v; upd(); });
  bindSeg("i7v", v => { view = v; upd(); });
  upd();
})();
