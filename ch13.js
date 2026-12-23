/* 13장 vector field와 line integral: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 13, Vector Fields and Line Integrals: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: field·함수 = 빨강 (c.fa), 이동·tangent = 보라 (c.vio), 결과 (일, tangential component, 높이 차) = 검정 (c.ink); component x 주황, y 초록 */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const SIDE = 290;                                                       // 두 칸을 옆으로 놓는 최소 폭 / minimum panel width for side by side
const H2P = w => (w >= 2 * SIDE + 16 ? Math.round(Math.min(420, Math.max(280, w * 0.46))) : Math.round(Math.min(680, w * 1.45)));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const snap = (v, st = 0.5) => Math.round(v / st) * st;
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
function pl(ctx, pts, color, lw = 1.5, alpha = 1, dash = null) { ctx.save(); ctx.globalAlpha = alpha; line(ctx, pts, color, lw, dash); ctx.restore(); }
/* level curve (marching squares, 2D) / contour lines (marching squares, 2D) */
function contour2(ctx, F, f, levels, n, colorOf, lw = 1.2) {
  const xr = F.xr, yr = F.yr, hx = (xr[1] - xr[0]) / n, hy = (yr[1] - yr[0]) / n, Z = [];
  for (let i = 0; i <= n; i++) { Z.push([]); for (let j = 0; j <= n; j++) Z[i].push(f(xr[0] + i * hx, yr[0] + j * hy)); }
  levels.forEach(L => {
    ctx.save(); ctx.strokeStyle = colorOf(L); ctx.lineWidth = lw; ctx.beginPath();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = [Z[i][j], Z[i + 1][j], Z[i + 1][j + 1], Z[i][j + 1]];
      const P = [[xr[0] + i * hx, yr[0] + j * hy], [xr[0] + (i + 1) * hx, yr[0] + j * hy], [xr[0] + (i + 1) * hx, yr[0] + (j + 1) * hy], [xr[0] + i * hx, yr[0] + (j + 1) * hy]];
      const cut = [];
      for (let e = 0; e < 4; e++) { const a = v[e] - L, b = v[(e + 1) % 4] - L; if ((a < 0) !== (b < 0)) { const t = a / (a - b), A = P[e], B = P[(e + 1) % 4]; cut.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } }
      for (let k = 0; k + 1 < cut.length; k += 2) { ctx.moveTo(F.X(cut[k][0]), F.Y(cut[k][1])); ctx.lineTo(F.X(cut[k + 1][0]), F.Y(cut[k + 1][1])); }
    }
    ctx.stroke(); ctx.restore();
  });
}
/* Simpson integral / Simpson's rule */
function simpson(g, a, b, n = 240) { if (b === a) return 0; const h = (b - a) / n; let s = g(a) + g(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h); return s * h / 3; }
/* field 화살표 격자 (길이는 가장 센 화살표 기준으로 줄임) / a grid of field arrows (scaled by the strongest arrow) */
function fieldArrows(ctx, c, F, fld, step, maxLen, alpha = 0.5, color) {
  const xs = [], k = [];
  let mx = 0;
  for (let x = Math.ceil(F.xr[0] / step) * step; x <= F.xr[1] + 1e-9; x += step) for (let y = Math.ceil(F.yr[0] / step) * step; y <= F.yr[1] + 1e-9; y += step) { const v = fld(x, y); xs.push([x, y, v]); mx = Math.max(mx, Math.hypot(v[0], v[1])); }
  const s = maxLen / (mx || 1);
  ctx.save(); ctx.globalAlpha = alpha;
  xs.forEach(([x, y, v]) => { if (Math.hypot(v[0], v[1]) * s * F.s < 2) return; arrow(ctx, F.X(x), F.Y(y), F.X(x + v[0] * s), F.Y(y + v[1] * s), color || c.fa, 1.2, 6); });
  ctx.restore();
  return s;
}

/* 이 장의 field와 길 / this chapter's fields and paths */
const FLD = {
  G: { F: (x, y) => [-y, x], f: null, name: "G = ⟨−y, x⟩" },
  F: { F: (x, y) => [2 * x * y + 1, x * x + 2 * y], f: (x, y) => x * x * y + x + y * y, name: "F = ⟨2xy + 1, x² + 2y⟩", pot: "f = x²y + x + y²" },
  H: { F: (x, y) => [y, x], f: (x, y) => x * y, name: "H = ⟨y, x⟩", pot: "f = xy" },
  E: { F: (x, y) => [y * Math.exp(x * y), x * Math.exp(x * y) + 2 * y], f: (x, y) => Math.exp(x * y) + y * y, name: "⟨y e^(xy), x e^(xy) + 2y⟩", pot: "f = e^(xy) + y²" },
  K: { F: (x, y) => [x * x, x * y], f: null, name: "K = ⟨x², xy⟩" }
};
const PATHS = {
  arc: { r: s => [2 * Math.cos(Math.PI * s / 2), 2 * Math.sin(Math.PI * s / 2)], d: s => [-Math.PI * Math.sin(Math.PI * s / 2), Math.PI * Math.cos(Math.PI * s / 2)], ko: "4분원 (2, 0) → (0, 2)", en: "quarter circle (2, 0) → (0, 2)" },
  seg: { r: s => [2 - 2 * s, 2 * s], d: () => [-2, 2], ko: "선분 (2, 0) → (0, 2)", en: "segment (2, 0) → (0, 2)" },
  line: { r: s => [s, 2 * s], d: () => [1, 2], ko: "선 (0, 0) → (1, 2)", en: "line (0, 0) → (1, 2)" },
  par: { r: s => [s, 2 * s * s], d: s => [1, 4 * s], ko: "포물선 y = 2x², (0, 0) → (1, 2)", en: "parabola y = 2x², (0, 0) → (1, 2)" }
};
const dotf = (fld, P) => s => { const p = P.r(s), d = P.d(s), v = fld(p[0], p[1]); return v[0] * d[0] + v[1] * d[1]; };

/* ---------- §1 vector field 모음과 흘러가는 입자 / vector-field gallery with drifting particles ---------- */
(function () {
  const FIELDS = {
    rot: { F: (x, y) => [-y, x], f: "F = ⟨−y, x⟩" },
    src: { F: (x, y) => [x, y], f: "F = ⟨x, y⟩" },
    saddle: { F: (x, y) => [x, -y], f: "F = ⟨x, −y⟩ = ∇((x² − y²)/2)" },
    shear: { F: (x, y) => [y, 0], f: "F = ⟨y, 0⟩" },
    spiral: { F: (x, y) => [-y - 0.3 * x, x - 0.3 * y], f: "F = ⟨−y − 0.3x, x − 0.3y⟩" },
    unif: { F: () => [1, 0.5], f: "F = ⟨1, 0.5⟩" }
  };
  const R = 3.2, NP = 140;
  let key = "rot", probe = [1, 2], geo = null, mx = 1;
  const spawn = () => ({ p: [-3 + 6 * Math.random(), -3 + 6 * Math.random()], age: Math.random() * 4 });
  let parts = Array.from({ length: NP }, spawn);
  const maxNorm = fld => { let m = 0; for (let x = -3; x <= 3; x += 0.5) for (let y = -3; y <= 3; y += 0.5) m = Math.max(m, Math.hypot(...fld(x, y))); return m || 1; };
  const f = fig("cv1", w => Math.round(Math.min(480, Math.max(300, w * 0.62))), (ctx, w, h, c) => {
    const F = frame({ l: 10, t: 26, w: w - 20, h: h - 36 }, [-R, R], [-R, R], 0.01); geo = F;
    axes2(ctx, c, F, ["x", "y"], { step: 1 });
    const fld = FIELDS[key].F, k = 0.42 / mx;
    ctx.save(); ctx.globalAlpha = 0.6;
    for (let x = -3; x <= 3.001; x += 0.5) for (let y = -3; y <= 3.001; y += 0.5) { const v = fld(x, y); if (Math.hypot(v[0], v[1]) * k * F.s < 2) continue; arrow(ctx, F.X(x), F.Y(y), F.X(x + v[0] * k), F.Y(y + v[1] * k), c.sig, 1.3, 6); }
    ctx.restore();
    ctx.save(); ctx.fillStyle = c.ink; ctx.globalAlpha = 0.8;
    parts.forEach(q => { ctx.beginPath(); ctx.arc(F.X(q.p[0]), F.Y(q.p[1]), 2.3, 0, 2 * Math.PI); ctx.fill(); });
    ctx.restore();
    const v = fld(probe[0], probe[1]);
    if (Math.hypot(v[0], v[1]) > 1e-9) arrow(ctx, F.X(probe[0]), F.Y(probe[1]), F.X(probe[0] + v[0] * k * 1.6), F.Y(probe[1] + v[1] * k * 1.6), c.fa, 3.2, 12);
    dot(ctx, F.X(probe[0]), F.Y(probe[1]), 6.5, c.fa, c.bg);
    txt(ctx, FIELDS[key].f, 10, 16, { color: c.ink, size: 12.5, w: "600" });
    txt(ctx, tr("파랑 = field, 점 = 입자, 빨강 = probe", "blue = field, dots = particles, red = probe"), w - 10, 16, { color: c.muted, size: 11.5, align: "right" });
  });
  const A = anim(f, dt => {
    const fld = FIELDS[key].F, sp = 1.1 / mx;
    parts.forEach((q, i) => {
      const v = fld(q.p[0], q.p[1]);
      q.p = [q.p[0] + v[0] * sp * dt, q.p[1] + v[1] * sp * dt]; q.age += dt;
      if (Math.abs(q.p[0]) > R || Math.abs(q.p[1]) > R || q.age > 5 || (key === "spiral" && Math.hypot(...q.p) < 0.08)) parts[i] = spawn();
    });
    return true;
  });
  dragOn(f, (x, y) => (geo && Math.hypot(x - geo.X(probe[0]), y - geo.Y(probe[1])) < 20 ? 1 : null),
    (on, x, y) => { probe = [clamp(snap(geo.ix(x)), -3, 3), clamp(snap(geo.iy(y)), -3, 3)]; upd(); });
  function upd() {
    const v = FIELDS[key].F(probe[0], probe[1]);
    setText("r1", tr(`${FIELDS[key].f}\nprobe ${pt2(probe, 1)}: F${eqV(v, 2)}${vecStr(v, 2)} · |F|${eqT(Math.hypot(v[0], v[1]), 3)}${fx(Math.hypot(v[0], v[1]), 3)} · F · (위치 vector)${eqT(v[0] * probe[0] + v[1] * probe[1], 2)}${fx(v[0] * probe[0] + v[1] * probe[1], 2)}`,
      `${FIELDS[key].f}\nprobe ${pt2(probe, 1)}: F${eqV(v, 2)}${vecStr(v, 2)} · |F|${eqT(Math.hypot(v[0], v[1]), 3)}${fx(Math.hypot(v[0], v[1]), 3)} · F · (position vector)${eqT(v[0] * probe[0] + v[1] * probe[1], 2)}${fx(v[0] * probe[0] + v[1] * probe[1], 2)}`));
    paint(f);
  }
  bindSeg("i1f", v => { key = v; mx = maxNorm(FIELDS[key].F); parts = Array.from({ length: NP }, spawn); upd(); });
  document.getElementById("b1p").addEventListener("click", () => { if (A.playing) A.pause(); else A.play(); });
  mx = maxNorm(FIELDS[key].F);
  upd(); A.play();
})();

/* ---------- §2 곡선 위의 울타리 / a fence on a curve ---------- */
(function () {
  let mode = "fence", n = 4;
  const fz = (x, y) => 1 + x * y, C = t => [2 * Math.cos(t), 2 * Math.sin(t), 0], top = t => { const p = C(t); return [p[0], p[1], fz(p[0], p[1])]; };
  const f = fig3("cv2", H3, (S, c) => {
    S.axes({ x: [0, 2.9], y: [0, 2.9], z: [0, 3.7], ticks: 1, labels: (t, k) => k === 2 || t === 2 });
    S.psurf((r, t) => [r * Math.cos(t), r * Math.sin(t), fz(r * Math.cos(t), r * Math.sin(t))], [1.45, 2.4], [0, Math.PI / 2], { nu: 5, nv: 24, color: c.fa, alpha: 0.12, mesh: 0, shade: false });  // C 둘레의 곡면 띠 / a band of the surface around C
    const tt = Array.from({ length: 61 }, (_, i) => Math.PI / 2 * i / 60);
    if (mode === "fence") S.psurf((t, s) => { const p = C(t); return [p[0], p[1], s * fz(p[0], p[1])]; }, [0, Math.PI / 2], [0, 1], { nu: 30, nv: 3, color: c.fa, alpha: 0.42, mesh: 0 });
    else for (let i = 0; i < n; i++) {
      const t0 = Math.PI / 2 * i / n, t1 = Math.PI / 2 * (i + 1) / n, hm = fz(...C((t0 + t1) / 2)), a = C(t0), b = C(t1);
      S.poly([a, b, [b[0], b[1], hm], [a[0], a[1], hm]], { fill: c.fa, alpha: 0.5, stroke: c.fa, lw: 1, salpha: 0.9 });
    }
    S.curve(tt.map(top), { color: c.fa, lw: 2.6, bias: 0.05 });
    S.curve(tt.map(C), { color: c.vio, lw: 3.4, bias: 0.05 });
    S.label(C(Math.PI / 4), "C", { color: c.vio, size: 14, w: "700", dx: 8, dy: 16 });
    S.label(top(Math.PI / 4), "f = 1 + xy", { color: c.fa, size: 12.5, dx: 8 });
    S.point(C(0), { r: 4, fill: c.ink }); S.point(C(Math.PI / 2), { r: 4, fill: c.ink });
  }, { az: 28, el: 18, range: 2.5, center: [1.1, 1.1, 1.2] });
  function upd() {
    let s = "";
    if (mode === "fence") s = tr(`C 위에서 ∫ f ds = ∫₀^(π/2) (1 + 4 cos t sin t)·2 dt = π + 4${eqT(Math.PI + 4, 4)}${fx(Math.PI + 4, 4)}\n(f = 1이면 길이 π${eqT(Math.PI, 4)}${fx(Math.PI, 4)})`,
      `∫ f ds over C = ∫₀^(π/2) (1 + 4 cos t sin t)·2 dt = π + 4${eqT(Math.PI + 4, 4)}${fx(Math.PI + 4, 4)}\n(with f = 1 it is the length π${eqT(Math.PI, 4)}${fx(Math.PI, 4)})`);
    else {
      let sum = 0; const ds = 2 * (Math.PI / 2) / n;
      for (let i = 0; i < n; i++) { const tm = Math.PI / 2 * (i + 0.5) / n; sum += fz(2 * Math.cos(tm), 2 * Math.sin(tm)) * ds; }
      s = tr(`n = ${n}: Σ f(가운데) Δs${eqT(sum, 4)}${fx(sum, 4)} (Δs${eqT(ds, 4)}${fx(ds, 4)}) · 정확한 값 π + 4${eqT(Math.PI + 4, 4)}${fx(Math.PI + 4, 4)}`, `n = ${n}: Σ f(middle) Δs${eqT(sum, 4)}${fx(sum, 4)} (Δs${eqT(ds, 4)}${fx(ds, 4)}) · exact π + 4${eqT(Math.PI + 4, 4)}${fx(Math.PI + 4, 4)}`);
    }
    setText("r2", s); f.repaint();
  }
  bindSeg("i2m", v => { mode = v; upd(); });
  bindRange("i2n", "o2n", v => String(v), v => { n = v; if (mode !== "sum") { mode = "sum"; document.querySelectorAll("#i2m button").forEach(x => x.setAttribute("aria-pressed", x.dataset.v === "sum" ? "true" : "false")); } upd(); });
  upd();
})();

/* ---------- §3 일의 유도 그림 / work derivation figure ---------- */
(function () {
  fig("d3a", HS, (ctx, w, h, c) => {
    const F = frame({ l: 12, t: 30, w: w - 24, h: h - 40 }, [-0.4, 4.6], [-0.9, 2.5], 0.02);
    const F0 = [3, 2], d0 = [4, 1], k = 14 / 17, pr = [d0[0] * k, d0[1] * k];
    poly2(ctx, [[-0.25, -0.25], [0.25, -0.25], [0.25, 0.25], [-0.25, 0.25]].map(F.P), c.wash, c.ink, 1.2);
    pl(ctx, [F.P(F0), F.P(pr)], c.muted, 1.2, 1, [4, 3]);
    pl(ctx, [F.P([0, 0]), F.P(pr)], c.ink, 6, 0.55);
    arrow(ctx, F.X(0), F.Y(0), F.X(d0[0]), F.Y(d0[1]), c.vio, 3, 11);
    arrow(ctx, F.X(0), F.Y(0), F.X(F0[0]), F.Y(F0[1]), c.fa, 3, 11);
    const a1 = Math.atan2(d0[1], d0[0]), a2 = Math.atan2(F0[1], F0[0]);
    ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(F.X(0), F.Y(0), 0.9 * F.s, -a2, -a1); ctx.stroke(); ctx.restore();
    txt(ctx, "θ", F.X(0.95 * Math.cos((a1 + a2) / 2)) + 4, F.Y(0.95 * Math.sin((a1 + a2) / 2)) + 4, { color: c.muted, size: 12, it: true });
    txt(ctx, "F", F.X(F0[0]) - 2, F.Y(F0[1]) - 6, { color: c.fa, size: 14, bold: true, align: "right" });
    txt(ctx, "d", F.X(d0[0]) + 4, F.Y(d0[1]) + 14, { color: c.vio, size: 14, bold: true });
    txt(ctx, "|F| cos θ", F.X(pr[0] / 2) + 4, F.Y(pr[1] / 2) + 18, { color: c.ink, size: 11.5, w: "700", halo: c.bg });
  });
  const G = (x, y) => [1, -x], r = s => [s, 2 * s * s], dr = s => [1, 4 * s];  // 바람 field ⟨1, −x⟩ / the wind field ⟨1, −x⟩
  const frameB = (w, h) => frame({ l: 12, t: 30, w: w - 24, h: h - 40 }, [-0.35, 1.75], [-0.3, 2.35], 0.02);
  fig("d3b", HS, (ctx, w, h, c) => {
    const F = frameB(w, h);
    fieldArrows(ctx, c, F, G, 0.5, 0.32, 0.25);
    const n = 5;
    for (let i = 0; i < n; i++) {
      const a = r(i / n), b = r((i + 1) / n), v = G(a[0], a[1]);
      arrow(ctx, F.X(a[0]), F.Y(a[1]), F.X(b[0]), F.Y(b[1]), c.vio, 2.6, 9);
      if (Math.hypot(v[0], v[1]) > 1e-9) arrow(ctx, F.X(a[0]), F.Y(a[1]), F.X(a[0] + v[0] * 0.32), F.Y(a[1] + v[1] * 0.32), c.fa, 2.4, 9);
      dot(ctx, F.X(a[0]), F.Y(a[1]), 3, c.ink);
    }
    txt(ctx, "Δr_i", F.X(r(0.7)[0]) + 8, F.Y(r(0.7)[1]) + 10, { color: c.vio, size: 12, w: "700", halo: c.bg });
    txt(ctx, "F(P_i)", F.X(r(0.6)[0]) - 6, F.Y(r(0.6)[1]) - 10, { color: c.fa, size: 12, w: "700", align: "right", halo: c.bg });
  });
  fig("d3c", HS, (ctx, w, h, c) => {
    const F = frameB(w, h);
    pl(ctx, Array.from({ length: 61 }, (_, i) => F.P(r(i / 60))), c.vio, 2.6);
    [0.1, 0.3, 0.5, 0.7, 0.9].forEach(s => {
      const p = r(s), d = dr(s), L = Math.hypot(d[0], d[1]), T = [d[0] / L, d[1] / L], v = G(p[0], p[1]), ft = v[0] * T[0] + v[1] * T[1];
      pl(ctx, [F.P(p), F.P([p[0] + T[0] * ft * 0.32, p[1] + T[1] * ft * 0.32])], c.ink, 7, 0.6);
      arrow(ctx, F.X(p[0]), F.Y(p[1]), F.X(p[0] + v[0] * 0.32), F.Y(p[1] + v[1] * 0.32), c.fa, 2, 8);
      dot(ctx, F.X(p[0]), F.Y(p[1]), 3, c.ink);
    });
    txt(ctx, tr("검정 = F · T: 앞으로 +, 뒤로 −", "black = F · T: forward +, backward −"), w - 8, 16, { color: c.muted, size: 11, align: "right" });
  });
})();

/* ---------- §3 field 속 길의 일 / work along a path in a field ---------- */
(function () {
  let fk = "G", pk = "arc", tau = 0.6;
  const f = fig("cv3", H2P, (ctx, w, h, c) => {
    const [pa, pb] = panels(w, h, 2, 16, SIDE), fld = FLD[fk].F, P = PATHS[pk];
    const F = frame({ l: pa.x + 34, t: pa.y + 28, w: pa.w - 44, h: pa.h - 54 }, [-0.6, 2.6], [-0.6, 2.6]);
    axes2(ctx, c, F, ["x", "y"], { step: 1 });
    const k = fieldArrows(ctx, c, F, fld, 0.4, 0.3, 0.35);
    pl(ctx, Array.from({ length: 81 }, (_, i) => F.P(P.r(i / 80))), c.vio, 3);
    const e0 = P.r(0.96), e1 = P.r(1);
    arrow(ctx, F.X(e0[0]), F.Y(e0[1]), F.X(e1[0]), F.Y(e1[1]), c.vio, 3, 12);
    const p = P.r(tau), d = P.d(tau), v = fld(p[0], p[1]), L = Math.hypot(d[0], d[1]), T = [d[0] / L, d[1] / L], ft = v[0] * T[0] + v[1] * T[1];
    pl(ctx, [F.P(p), F.P([p[0] + T[0] * ft * k * 1.6, p[1] + T[1] * ft * k * 1.6])], c.ink, 7, 0.55);
    arrow(ctx, F.X(p[0]), F.Y(p[1]), F.X(p[0] + v[0] * k * 1.6), F.Y(p[1] + v[1] * k * 1.6), c.fa, 3, 11);
    arrow(ctx, F.X(p[0]), F.Y(p[1]), F.X(p[0] + T[0] * 0.55), F.Y(p[1] + T[1] * 0.55), c.vio, 2.4, 9);
    dot(ctx, F.X(p[0]), F.Y(p[1]), 5, c.ink, c.bg);
    txt(ctx, tr("빨강 F, 보라 tangent, 검정 막대 F · T", "red F, violet tangent, black bar F · T"), pa.x + 8, pa.y + 16, { color: c.muted, size: 11.5 });
    // 오른쪽: integrand 그래프 / right: the integrand graph
    const g = dotf(fld, P), N = 120, gs = Array.from({ length: N + 1 }, (_, i) => g(i / N));
    let lo = Math.min(0, ...gs), hi = Math.max(0, ...gs); if (hi - lo < 1e-6) { hi += 1; lo -= 1; }
    const pad = (hi - lo) * 0.12; lo -= lo < 0 ? pad : 0; hi += pad;
    const box = { l: pb.x + 46, t: pb.y + 50, w: pb.w - 60, h: pb.h - 90 };
    const ax = axes(ctx, c, box, [0, 1], [lo, hi], { xt: [0, 0.5, 1], yt: [lo, 0, hi].filter((v, i, a) => a.indexOf(v) === i).map(v => [v, fx(v, 2)]), xlabel: "t", ylabel: "F(r(t)) · r′(t)" });
    const m = Math.round(tau * N);
    const fillPart = (sign, col) => {
      ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax.X(0), ax.Y(0));
      for (let i = 0; i <= m; i++) ctx.lineTo(ax.X(i / N), ax.Y(sign > 0 ? Math.max(0, gs[i]) : Math.min(0, gs[i])));
      ctx.lineTo(ax.X(m / N), ax.Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
    };
    fillPart(1, c.ok); fillPart(-1, c.miss);
    pl(ctx, gs.map((v, i) => [ax.X(i / N), ax.Y(v)]), c.ink, 2);
    pl(ctx, [[ax.X(tau), box.t], [ax.X(tau), box.t + box.h]], c.muted, 1, 1, [4, 3]);
    txt(ctx, tr("칠한 넓이 = 지금까지의 일 (초록 +, 주황 −)", "shaded area = work so far (green +, orange −)"), pb.x + 8, pb.y + 16, { color: c.muted, size: 11.5 });
  });
  function upd() {
    const fld = FLD[fk].F, P = PATHS[pk], g = dotf(fld, P), W = simpson(g, 0, 1), Wt = simpson(g, 0, tau, 120);
    const a = P.r(0), b = P.r(1);
    setText("r3", tr(`${FLD[fk].name} · ${P.ko}\n지금까지 (s${eqT(tau, 2)}${fx(tau, 2)}) ${fx(Wt, 4)} · 전체 일 W${eqT(W, 4)}${fx(W, 4)}`,
      `${FLD[fk].name} · ${P.en}\nso far (s${eqT(tau, 2)}${fx(tau, 2)}) ${fx(Wt, 4)} · total work W${eqT(W, 4)}${fx(W, 4)}`) + (FLD[fk].f ? tr(`\nf(B) − f(A)${eqT(FLD[fk].f(b[0], b[1]) - FLD[fk].f(a[0], a[1]), 4)}${fx(FLD[fk].f(b[0], b[1]) - FLD[fk].f(a[0], a[1]), 4)} (potential ${FLD[fk].pot})`, `\nf(B) − f(A)${eqT(FLD[fk].f(b[0], b[1]) - FLD[fk].f(a[0], a[1]), 4)}${fx(FLD[fk].f(b[0], b[1]) - FLD[fk].f(a[0], a[1]), 4)} (potential ${FLD[fk].pot})`) : ""));
    paint(f);
  }
  bindSeg("i3f", v => { fk = v; upd(); });
  bindSeg("i3p", v => { pk = v; upd(); });
  bindRange("i3t", "o3t", v => fx(v, 2), v => { tau = v; upd(); });
  upd();
})();

/* ---------- §4 방향과 parametrization / orientation and parametrization ---------- */
(function () {
  let mode = "steady", s = 1;
  const T = { steady: q => Math.PI / 2 * q, accel: q => Math.PI / 2 * q * q, rev: q => Math.PI / 2 * (1 - q) };
  const dT = { steady: () => Math.PI / 2, accel: q => Math.PI * q, rev: () => -Math.PI / 2 };
  const r = t => [2 * Math.cos(t), 2 * Math.sin(t)];
  const g = q => 4 * dT[mode](q), sp = q => 2 * Math.abs(dT[mode](q));
  const f = fig("cv4", H2P, (ctx, w, h, c) => {
    const [pa, pb] = panels(w, h, 2, 16, SIDE);
    const F = frame({ l: pa.x + 34, t: pa.y + 28, w: pa.w - 44, h: pa.h - 54 }, [-0.4, 2.5], [-0.4, 2.5]);
    axes2(ctx, c, F, ["x", "y"], { step: 1 });
    fieldArrows(ctx, c, F, (x, y) => [-y, x], 0.5, 0.28, 0.28);
    pl(ctx, Array.from({ length: 61 }, (_, i) => F.P(r(Math.PI / 2 * i / 60))), c.vio, 3);
    [0.3, 0.65, 0.98].forEach(q => { const a = r(T[mode](q - 0.03)), b = r(T[mode](q)); arrow(ctx, F.X(a[0]), F.Y(a[1]), F.X(b[0]), F.Y(b[1]), c.vio, 3, 12); });
    const t = T[mode](s), p = r(t), vel = [-2 * Math.sin(t) * dT[mode](s), 2 * Math.cos(t) * dT[mode](s)], G = [-p[1], p[0]];
    arrow(ctx, F.X(p[0]), F.Y(p[1]), F.X(p[0] + G[0] * 0.28), F.Y(p[1] + G[1] * 0.28), c.fa, 2.4, 9);
    if (Math.hypot(...vel) > 1e-6) arrow(ctx, F.X(p[0]), F.Y(p[1]), F.X(p[0] + vel[0] * 0.18), F.Y(p[1] + vel[1] * 0.18), c.vio, 3, 11);
    dot(ctx, F.X(p[0]), F.Y(p[1]), 6, c.ink, c.bg);
    txt(ctx, tr("보라 = 속도 dr/du, 빨강 = G", "violet = velocity dr/du, red = G"), pa.x + 8, pa.y + 16, { color: c.muted, size: 11.5 });
    const box = { l: pb.x + 46, t: pb.y + 50, w: pb.w - 60, h: pb.h - 90 };
    const ax = axes(ctx, c, box, [0, 1], [-7, 13], { xt: [0, 0.5, 1], yt: [[-2 * Math.PI, "−2π"], [0, "0"], [2 * Math.PI, "2π"], [4 * Math.PI, "4π"]], xlabel: "u", ylabel: "G · dr/du" });
    const N = 100, m = Math.round(s * N);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = mode === "rev" ? c.miss : c.ok; ctx.beginPath(); ctx.moveTo(ax.X(0), ax.Y(0));
    for (let i = 0; i <= m; i++) ctx.lineTo(ax.X(i / N), ax.Y(g(i / N)));
    ctx.lineTo(ax.X(m / N), ax.Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
    pl(ctx, Array.from({ length: N + 1 }, (_, i) => [ax.X(i / N), ax.Y(g(i / N))]), c.ink, 2.2);
    pl(ctx, Array.from({ length: N + 1 }, (_, i) => [ax.X(i / N), ax.Y(sp(i / N))]), c.muted, 1.6, 1, [5, 4]);
    txt(ctx, tr("실선 = integrand, 점선 = 속력", "solid = integrand, dashed = speed"), pb.x + 8, pb.y + 16, { color: c.muted, size: 11.5 });
  });
  function upd() {
    const W = simpson(g, 0, s, 100), Wt = simpson(g, 0, 1, 100), Ls = simpson(sp, 0, s, 100);
    const name = { steady: tr("일정하게 t = (π/2)u", "steady t = (π/2)u"), accel: tr("점점 빨리 t = (π/2)u²", "speeding up t = (π/2)u²"), rev: tr("거꾸로 t = (π/2)(1 − u)", "reversed t = (π/2)(1 − u)") }[mode];
    setText("r4", tr(`${name}\nu${eqT(s, 2)}${fx(s, 2)}까지: 일 ${fx(W, 4)} · 걸은 길이 ${fx(Ls, 4)}\n끝까지: 일 ${fx(Wt, 4)} (2π${eqT(2 * Math.PI, 4)}${fx(2 * Math.PI, 4)}) · 길이 π${eqT(Math.PI, 4)}${fx(Math.PI, 4)}`,
      `${name}\nup to u${eqT(s, 2)}${fx(s, 2)}: work ${fx(W, 4)} · length walked ${fx(Ls, 4)}\nwhole path: work ${fx(Wt, 4)} (2π${eqT(2 * Math.PI, 4)}${fx(2 * Math.PI, 4)}) · length π${eqT(Math.PI, 4)}${fx(Math.PI, 4)}`));
    document.getElementById("i4s").value = s; setText("o4s", fx(s, 2));
    paint(f);
  }
  const A = anim(f, dt => { s = Math.min(1, s + dt / 3); upd(); return s < 1; });
  document.getElementById("b4p").addEventListener("click", () => { A.pause(); s = 0; upd(); A.play(); });
  bindSeg("i4m", v => { mode = v; upd(); });
  bindRange("i4s", "o4s", v => fx(v, 2), v => { A.pause(); s = v; upd(); });
  upd();
})();

/* ---------- §5 line integral의 기본 정리 유도 그림 / fundamental-theorem derivation figure ---------- */
(function () {
  const f = FLD.F.f, lv = [0.5, 1, 2, 3, 4, 5, 6, 7, 8];
  const frameC = (w, h) => frame({ l: 12, t: 30, w: w - 24, h: h - 40 }, [-0.35, 1.6], [-0.3, 2.45], 0.02);
  const contours = (ctx, c, F) => contour2(ctx, F, f, lv, 48, L => rampc(c, c.fa, 0.25 + 0.75 * L / 8), 1.2);
  fig("d5a", HS, (ctx, w, h, c) => {
    const F = frameC(w, h);
    contours(ctx, c, F);
    pl(ctx, [F.P([0, 0]), F.P([1, 2])], c.ink, 2.4);
    const p = [0.5, 1];
    arrow(ctx, F.X(p[0]), F.Y(p[1]), F.X(p[0] + 2 * 0.2), F.Y(p[1] + 2.25 * 0.2), c.fa, 2.8, 10);
    arrow(ctx, F.X(p[0]), F.Y(p[1]), F.X(p[0] + 1 * 0.2), F.Y(p[1] + 2 * 0.2), c.vio, 2.8, 10);
    dot(ctx, F.X(p[0]), F.Y(p[1]), 4, c.ink);
    txt(ctx, "∇f", F.X(p[0] + 0.4) + 6, F.Y(p[1] + 0.45) + 4, { color: c.fa, size: 13, w: "700", halo: c.bg });
    txt(ctx, "r′", F.X(p[0] + 0.2) - 6, F.Y(p[1] + 0.4) - 2, { color: c.vio, size: 13, w: "700", align: "right", halo: c.bg });
    txt(ctx, tr("level curve = f의 높이", "contours = heights of f"), w - 8, 16, { color: c.muted, size: 11, align: "right" });
  });
  fig("d5b", HS, (ctx, w, h, c) => {
    const box = { l: 40, t: 34, w: w - 56, h: h - 64 };
    const ax = axes(ctx, c, box, [0, 1], [0, 7.6], { xt: [0, 0.5, 1], yt: [0, 3.5, 7], xlabel: "t", ylabel: "h(t) = f(r(t))", grid: false });
    pl(ctx, Array.from({ length: 61 }, (_, i) => { const t = i / 60; return [ax.X(t), ax.Y(2 * t ** 3 + 4 * t * t + t)]; }), c.ink, 2.4);
    const t0 = 0.5, h0 = 1.75, sl = 6.5;
    pl(ctx, [[ax.X(t0 - 0.22), ax.Y(h0 - 0.22 * sl)], [ax.X(t0 + 0.22), ax.Y(h0 + 0.22 * sl)]], c.fa, 2, 1, [5, 3]);
    dot(ctx, ax.X(t0), ax.Y(h0), 4, c.ink);
    txt(ctx, tr("기울기 6.5", "slope 6.5"), ax.X(t0 + 0.24) + 2, ax.Y(h0 + 0.22 * sl) + 2, { color: c.fa, size: 11.5, w: "700", halo: c.bg });
    dot(ctx, ax.X(1), ax.Y(7), 4, c.ink); txt(ctx, "7", ax.X(1) - 8, ax.Y(7) + 4, { color: c.ink, size: 12, w: "700", align: "right" });
  });
  fig("d5c", HS, (ctx, w, h, c) => {
    const F = frameC(w, h);
    contours(ctx, c, F);
    pl(ctx, [F.P([0, 0]), F.P([1, 2])], c.ink, 2.4);
    pl(ctx, Array.from({ length: 41 }, (_, i) => F.P([i / 40, 2 * (i / 40) ** 2])), c.ink, 2.4, 1, [6, 4]);
    dot(ctx, F.X(0), F.Y(0), 4.5, c.ink); dot(ctx, F.X(1), F.Y(2), 4.5, c.ink);
    txt(ctx, "A: f = 0", F.X(0) + 8, F.Y(0) + 4, { color: c.ink, size: 12, w: "700", halo: c.bg });
    txt(ctx, "B: f = 7", F.X(1) - 8, F.Y(2) - 4, { color: c.ink, size: 12, w: "700", align: "right", halo: c.bg });
    txt(ctx, tr("실선·점선: 두 길", "solid, dashed: two paths"), w - 8, 16, { color: c.muted, size: 11, align: "right" });
  });
})();

/* ---------- §5 두 길의 일 비교 / work along two paths ---------- */
(function () {
  let fk = "F", Cp = [1.3, 0.3], geo = null;
  const A = [0, 0], B = [1, 2];
  const bez = (C, s) => [(1 - s) * (1 - s) * A[0] + 2 * (1 - s) * s * C[0] + s * s * B[0], (1 - s) * (1 - s) * A[1] + 2 * (1 - s) * s * C[1] + s * s * B[1]];
  const dbez = (C, s) => [2 * (1 - s) * (C[0] - A[0]) + 2 * s * (B[0] - C[0]), 2 * (1 - s) * (C[1] - A[1]) + 2 * s * (B[1] - C[1])];
  const f = fig("cv5", w => Math.round(Math.min(440, Math.max(300, w * 0.55))), (ctx, w, h, c) => {
    const F = frame({ l: 34, t: 28, w: w - 44, h: h - 52 }, [-1, 2.6], [-0.5, 2.7]); geo = F;
    axes2(ctx, c, F, ["x", "y"], { step: 1 });
    const fld = FLD[fk].F;
    if (FLD[fk].f) contour2(ctx, F, FLD[fk].f, [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 50, L => rampc(c, c.fa, 0.2 + 0.6 * clamp(L, 0, 10) / 10), 1);
    fieldArrows(ctx, c, F, fld, 0.4, 0.28, 0.3);
    pl(ctx, [F.P(A), F.P(Cp), F.P(B)], c.muted, 1, 1, [3, 3]);
    pl(ctx, [F.P(A), F.P(B)], c.ink, 2.6);
    arrow(ctx, F.X(0.9), F.Y(1.8), F.X(1), F.Y(2), c.ink, 2.6, 11);
    pl(ctx, Array.from({ length: 61 }, (_, i) => F.P(bez(Cp, i / 60))), c.vio, 3);
    const e0 = bez(Cp, 0.95); arrow(ctx, F.X(e0[0]), F.Y(e0[1]), F.X(B[0]), F.Y(B[1]), c.vio, 3, 12);
    ctx.save(); ctx.fillStyle = c.bg; ctx.strokeStyle = c.vio; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(F.X(Cp[0]) - 6, F.Y(Cp[1]) - 6, 12, 12); ctx.fill(); ctx.stroke(); ctx.restore();
    dot(ctx, F.X(0), F.Y(0), 5, c.ink); dot(ctx, F.X(1), F.Y(2), 5, c.ink);
    txt(ctx, "A", F.X(0) - 8, F.Y(0) + 16, { color: c.ink, size: 13, w: "700", align: "right" });
    txt(ctx, "B", F.X(1) + 8, F.Y(2) - 6, { color: c.ink, size: 13, w: "700" });
    txt(ctx, tr("검정 = 직선, 보라 = 끌 수 있는 길 (네모를 끄세요)", "black = straight line, violet = draggable path (drag the square)"), 10, 16, { color: c.muted, size: 11.5 });
  });
  dragOn(f, (x, y) => (geo && Math.hypot(x - geo.X(Cp[0]), y - geo.Y(Cp[1])) < 22 ? 1 : null),
    (on, x, y) => { Cp = [clamp(geo.ix(x), -0.9, 2.5), clamp(geo.iy(y), -0.4, 2.6)]; upd(); });
  function upd() {
    const fld = FLD[fk].F;
    const W1 = simpson(s => { const v = fld(s, 2 * s); return v[0] + 2 * v[1]; }, 0, 1);
    const W2 = simpson(s => { const p = bez(Cp, s), d = dbez(Cp, s), v = fld(p[0], p[1]); return v[0] * d[0] + v[1] * d[1]; }, 0, 1);
    setText("r5", tr(`${FLD[fk].name}\n직선 A → B: ${fx(W1, 4)} · 보라 길 A → B: ${fx(W2, 4)}\n닫힌 길 (보라로 가서 직선으로 돌아옴): ∮${eqT(W2 - W1, 4)}${fx(W2 - W1, 4)}`,
      `${FLD[fk].name}\nstraight A → B: ${fx(W1, 4)} · violet path A → B: ${fx(W2, 4)}\nclosed loop (out along violet, back along the line): ∮${eqT(W2 - W1, 4)}${fx(W2 - W1, 4)}`) + (FLD[fk].f ? tr(` · f(B) − f(A)${eqT(FLD[fk].f(1, 2) - FLD[fk].f(0, 0), 4)}${fx(FLD[fk].f(1, 2) - FLD[fk].f(0, 0), 4)}`, ` · f(B) − f(A)${eqT(FLD[fk].f(1, 2) - FLD[fk].f(0, 0), 4)}${fx(FLD[fk].f(1, 2) - FLD[fk].f(0, 0), 4)}`) : ""));
    paint(f);
  }
  bindSeg("i5f", v => { fk = v; upd(); });
  document.getElementById("b5r").addEventListener("click", () => { Cp = [1.3, 0.3]; upd(); });
  upd();
})();

/* ---------- §6 판정과 potential / the test and the potential ---------- */
(function () {
  let fk = "F", probe = [0.5, 1], geo = null;
  const R = [-2, 2];
  const levelsOf = fn => {
    const v = []; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) v.push(fn(-2 + 0.2 * i, -2 + 0.2 * j));
    v.sort((a, b) => a - b); const lo = v[Math.floor(v.length * 0.04)], hi = v[Math.floor(v.length * 0.96)];
    return Array.from({ length: 13 }, (_, i) => lo + (hi - lo) * i / 12);
  };
  const f = fig("cv6", w => Math.round(Math.min(460, Math.max(300, w * 0.6))), (ctx, w, h, c) => {
    const F = frame({ l: 34, t: 28, w: w - 44, h: h - 52 }, R, R); geo = F;
    axes2(ctx, c, F, ["x", "y"], { step: 1 });
    const fd = FLD[fk];
    if (fd.f) { const lv = levelsOf(fd.f); contour2(ctx, F, fd.f, lv, 60, L => rampc(c, c.fa, 0.2 + 0.75 * (L - lv[0]) / (lv[12] - lv[0])), 1.2); }
    // 길이를 눌러 그린 화살표 (센 곳도 보이게) / arrows with compressed length (so strong spots stay readable)
    const pts = []; for (let x = -1.8; x <= 1.81; x += 0.4) for (let y = -1.8; y <= 1.81; y += 0.4) pts.push([x, y, fd.F(x, y)]);
    const norms = pts.map(p => Math.hypot(p[2][0], p[2][1])).sort((a, b) => a - b), med = norms[Math.floor(norms.length / 2)] || 1;
    ctx.save(); ctx.globalAlpha = 0.75;
    pts.forEach(([x, y, v]) => { const L = Math.hypot(v[0], v[1]); if (L < 1e-9) return; const len = 0.32 * L / (L + med); arrow(ctx, F.X(x), F.Y(y), F.X(x + v[0] / L * len), F.Y(y + v[1] / L * len), c.sig, 1.3, 6); });
    ctx.restore();
    dot(ctx, F.X(probe[0]), F.Y(probe[1]), 6.5, c.fa, c.bg);
    txt(ctx, fd.name, 10, 16, { color: c.ink, size: 12.5, w: "600" });
    if (fd.f) txt(ctx, tr(`level curve = potential ${fd.pot}`, `contours = potential ${fd.pot}`), w - 10, 16, { color: c.fa, size: 11.5, align: "right" });
  });
  dragOn(f, (x, y) => (geo && Math.hypot(x - geo.X(probe[0]), y - geo.Y(probe[1])) < 20 ? 1 : null),
    (on, x, y) => { probe = [clamp(snap(geo.ix(x), 0.25), -2, 2), clamp(snap(geo.iy(y), 0.25), -2, 2)]; upd(); });
  function upd() {
    const fd = FLD[fk], h = 1e-4, [x, y] = probe;
    const Py = (fd.F(x, y + h)[0] - fd.F(x, y - h)[0]) / (2 * h), Qx = (fd.F(x + h, y)[1] - fd.F(x - h, y)[1]) / (2 * h);
    const verdict = fd.f ? tr(`어디서나 P_y = Q_x → conservative, potential ${fd.pot}`, `P_y = Q_x everywhere → conservative, potential ${fd.pot}`)
      : tr("P_y ≠ Q_x (어딘가에서) → conservative 아님: potential 없음", "P_y ≠ Q_x (somewhere) → not conservative: no potential");
    setText("r6", tr(`${fd.name}\nprobe ${pt2(probe, 2)}: P_y${eqT(Py, 3)}${fx(Py, 3)} · Q_x${eqT(Qx, 3)}${fx(Qx, 3)}\n${verdict}`, `${fd.name}\nprobe ${pt2(probe, 2)}: P_y${eqT(Py, 3)}${fx(Py, 3)} · Q_x${eqT(Qx, 3)}${fx(Qx, 3)}\n${verdict}`));
    paint(f);
  }
  bindSeg("i6f", v => { fk = v; upd(); });
  upd();
})();
