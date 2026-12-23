/* 2장 dot product와 cross product: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 2, Dot and Cross Products: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: x component = 주황 (c.miss), y = 초록 (c.ok), z = 파랑 (c.sig); a = 빨강 (c.fa), b = 보라 (c.vio), 셋째 vector c = 초록, 결과 = 검정 (c.ink) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const DEGR = 180 / Math.PI;
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };

/* p에서 vector v만큼 세 걸음 (x 주황 → y 초록 → z 파랑) / three walks by v starting at p (x orange → y green → z blue) */
function walks(S, c, p, v, o = {}) {
  const b = V3.add(p, [v[0], 0, 0]), d = V3.add(b, [0, v[1], 0]), e = V3.add(d, [0, 0, v[2]]);
  const lw = o.lw || 2.4, head = o.head || 9, al = o.alpha;
  if (Math.abs(v[0]) > 1e-9) S.arrow(p, b, { color: c.miss, lw, head, alpha: al });
  if (Math.abs(v[1]) > 1e-9) S.arrow(b, d, { color: c.ok, lw, head, alpha: al });
  if (Math.abs(v[2]) > 1e-9) S.arrow(d, e, { color: c.sig, lw, head, alpha: al });
  return [p, b, d, e];
}
/* 직각 표시 / right-angle mark at q between unit directions u and v (size s) */
function rightMark(S, c, q, u, v, s, color) {
  S.curve([V3.add(q, V3.mul(u, s)), V3.add(V3.add(q, V3.mul(u, s)), V3.mul(v, s)), V3.add(q, V3.mul(v, s))], { color: color || c.muted, lw: 1.3, bias: 0.05 });
}
/* 보는 화면과 나란한 평면 안에서 끌기 / drag within the plane facing the viewer */
function dragView(f, p, sx, sy) { const n = f.view.d; return f.pickPlane(sx, sy, n, V3.dot(n, p)); }
/* 각 호: ctr에서 u 방향 → v 방향, 반지름 r (o.head면 끝에 화살촉) / angle arc at ctr from direction u to v, radius r (arrowhead at the end with o.head) */
function arc3(S, c, ctr, u, v, r, o = {}) {
  if (V3.len(u) < 1e-9 || V3.len(v) < 1e-9) return null;
  const e1 = V3.unit(u), w = V3.sub(v, V3.mul(e1, V3.dot(v, e1)));
  if (V3.len(w) < 1e-9) return null;
  const e2 = V3.unit(w), th = Math.acos(clamp(V3.dot(e1, V3.unit(v)), -1, 1)), n = 28, pts = [];
  for (let i = 0; i <= n; i++) { const t = th * i / n; pts.push(V3.add(ctr, V3.add(V3.mul(e1, r * Math.cos(t)), V3.mul(e2, r * Math.sin(t))))); }
  const col = o.color || c.ink, lw = o.lw || 1.6;
  S.curve(pts, { color: col, lw, bias: o.bias ?? 0.05 });
  if (o.head) S.arrow(pts[n - 4], pts[n], { color: col, lw, head: o.head, bias: o.bias ?? 0.05 });
  return { th, mid: V3.add(ctr, V3.add(V3.mul(e1, r * 1.35 * Math.cos(th / 2)), V3.mul(e2, r * 1.35 * Math.sin(th / 2)))) };
}
const vtxt = (v, d = 1) => vecStr(v, d);
/* parallelepiped 면 6개 / the six faces of the parallelepiped on a, b, c */
function pped(S, c, a, b, cc, o = {}) {
  const P = [O3, b, V3.add(b, cc), cc, a, V3.add(a, b), V3.add(V3.add(a, b), cc), V3.add(a, cc)];
  [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].forEach(f =>
    S.poly(f.map(i => P[i]), { fill: o.color || c.sig, alpha: o.alpha ?? 0.14, stroke: c.ink, lw: 0.9, salpha: o.edge ?? 0.55 }));
}

/* ---------- §1 cosine 법칙 → dot product 유도 그림 / law of cosines → dot product strip ---------- */
(function () {
  const a = [3, 1, 0], b = [1, 2, 2], F = V3.mul(a, V3.dot(a, b) / V3.dot(a, a));   // 그림자의 발 (1.5, 0.5, 0) / foot of the shadow
  const opt = { az: -58, el: 26, range: 2.45, center: [1.4, 1.1, 0.8], hint: false };
  const tri = (S, c, al) => {
    S.poly([O3, a, b], { fill: c.muted, alpha: 0.1, shade: false, bias: -1 });
    S.arrow(O3, a, { color: c.fa, lw: 2.8, head: 10, alpha: al });
    S.arrow(O3, b, { color: c.vio, lw: 2.8, head: 10, alpha: al });
    S.point(O3, { r: 3.5, fill: c.ink });
    S.label(a, "a", { color: c.fa, bold: true, size: 14, dx: 6, dy: 4 }); S.label(b, "b", { color: c.vio, bold: true, size: 14, dx: -16, dy: -4 });
  };
  const fa = fig3("d1a", HS, (S, c) => {
    tri(S, c, 1);
    S.arrow(b, a, { color: c.ink, lw: 2.6, head: 10 });
    S.label(V3.lerp(b, a, 0.5), "a − b", { color: c.ink, bold: true, size: 12.5, dx: 8, dy: -4 });
    const A = arc3(S, c, O3, a, b, 0.75);
    if (A) S.label(A.mid, "θ", { color: c.ink, size: 14, dx: -4, dy: 5, it: true });
  }, opt);
  const fb = fig3("d1b", HS, (S, c) => {
    tri(S, c, 0.45);
    S.seg(b, a, { color: c.ink, lw: 1.4, dash: [4, 3] });
    const w = walks(S, c, b, V3.sub(a, b), { lw: 2.6, head: 9 });
    S.label(V3.lerp(w[0], w[1], 0.5), "2", { color: c.miss, size: 12.5, dy: -8 });
    S.label(V3.lerp(w[1], w[2], 0.5), "−1", { color: c.ok, size: 12.5, dx: 6, dy: -4 });
    S.label(V3.lerp(w[2], w[3], 0.5), "−2", { color: c.sig, size: 12.5, dx: 8 });
    S.text2d(S.v.w - 8, S.v.h - 10, "|a − b|² = 4 + 1 + 4 = 9", { color: c.ink, size: 11.5, align: "right" });
  }, opt);
  const fc = fig3("d1c", HS, (S, c) => {
    tri(S, c, 1);
    S.seg(b, F, { color: c.muted, lw: 1.3, dash: [4, 3] });
    S.seg(O3, F, { color: c.ink, lw: 4.4, bias: 0.2 });
    rightMark(S, c, F, V3.unit(V3.neg(a)), V3.unit(V3.sub(b, F)), 0.28);
    S.label(V3.lerp(O3, F, 0.5), "|b| cos θ", { color: c.ink, size: 12, dx: -2, dy: 18 });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §2 사이각, a에 수직인 평면, 부호 / angle, the plane perpendicular to a, the sign ---------- */
(function () {
  let a = [3, 1, 0], b = [1, 2, 2];
  const f = fig3("cv2", H3, (S, c) => {
    S.axes({ x: [-3.6, 4.2], y: [-3.6, 4.2], z: [-3.2, 3.8], ticks: 1, labels: t => t % 2 === 0 });
    S.plane(O3, a, 2.8, { color: c.muted, alpha: 0.18, n: 6, edgeColor: c.muted });
    const d = V3.dot(a, b), F = V3.mul(a, d / V3.dot(a, a)), ua = V3.unit(a);
    S.seg(V3.mul(ua, -4), V3.mul(ua, 4.6), { color: c.fa, lw: 1, dash: [3, 4], alpha: 0.55 });
    S.arrow(O3, a, { color: c.fa, lw: 3, head: 12 });
    S.arrow(O3, b, { color: c.vio, lw: 3, head: 12 });
    S.seg(b, F, { color: c.muted, lw: 1.3, dash: [4, 3] });
    if (V3.len(F) > 1e-6) { S.seg(O3, F, { color: c.ink, lw: 4.6, bias: 0.3 }); rightMark(S, c, F, V3.mul(ua, d >= 0 ? -1 : 1), V3.unit(V3.sub(b, F)), 0.3); }
    const A = arc3(S, c, O3, a, b, 0.9);
    if (A) S.label(A.mid, "θ", { color: c.ink, size: 14, it: true, dx: -4, dy: 5 });
    S.point(b, { r: 6.5, fill: d > 1e-9 ? c.ok : d < -1e-9 ? c.miss : c.ink });
    S.point(a, { r: 5, fill: c.fa });
    S.label(a, "a", { color: c.fa, bold: true, size: 15 }); S.label(b, "b", { color: c.vio, bold: true, size: 15 });
    S.text2d(10, 18, tr("회색 평면 = a에 수직인 방향 (a · b = 0)", "grey plane = directions perpendicular to a (a · b = 0)"), { color: c.muted, size: 11.5 });
  }, {
    az: -35, el: 20, range: 4.3,
    pick: (x, y, f) => nearest3(f, [a, b], x, y, 22),
    drag: (h, x, y, f) => { const p = h === 0 ? a : b, q = dragView(f, p, x, y); if (q) { const s = q.map(v => clamp(snap(v), -3.5, 3.5)); if (V3.len(s) < 1e-9) return; if (h === 0) a = s; else b = s; upd(); } }
  });
  function upd() {
    const d = V3.dot(a, b), La = V3.len(a), Lb = V3.len(b), cs = d / (La * Lb), th = Math.acos(clamp(cs, -1, 1)) * DEGR;
    const terms = [0, 1, 2].map(i => fx(a[i], 1) + "·" + fx(b[i], 1)).join(" + ");
    const kind = Math.abs(d) < 1e-9 ? tr("직각: a · b = 0 (b가 회색 평면 위)", "right angle: a · b = 0 (b lies in the grey plane)")
      : d > 0 ? tr("예각: b가 a 쪽 (초록)", "acute: b is on a's side (green)") : tr("둔각: b가 a 반대쪽 (주황)", "obtuse: b is on the far side (orange)");
    setText("r2", `a = ${vtxt(a)} · b = ${vtxt(b)}\na · b = ${terms}${eqT(d, 2)}${fx(d, 2)} · |a||b| cos θ${eqT(La, 3)}${fx(La, 3)} × ${fx(Lb, 3)} × ${fx(cs, 3)}${eqT(La * Lb * cs, 2)}${fx(La * Lb * cs, 2)}\nθ${eqT(th, 1)}${fx(th, 1)}° → ` + kind);
    f.repaint();
  }
  upd();
})();

/* ---------- §3 projection과 수직 부분 / projection and the perpendicular part ---------- */
(function () {
  let a = [3, 1, 0], b = [1, 2, 2];
  const f = fig3("cv3", H3, (S, c) => {
    S.axes({ x: [-3.4, 4.2], y: [-3.4, 4.2], z: [-2.6, 3.8], ticks: 1, labels: t => t % 2 === 0, grid: "xy" });
    const d = V3.dot(a, b), F = V3.mul(a, d / V3.dot(a, a)), ua = V3.unit(a), bp = V3.sub(b, F);
    S.seg(V3.mul(ua, -4), V3.mul(ua, 4.6), { color: c.fa, lw: 1, dash: [3, 4], alpha: 0.55 });
    S.arrow(O3, a, { color: c.fa, lw: 2.6, head: 11 });
    S.arrow(O3, b, { color: c.vio, lw: 3, head: 12 });
    if (V3.len(F) > 1e-6) { S.arrow(O3, F, { color: c.ink, lw: 4, head: 12, bias: 0.3 }); S.label(V3.lerp(O3, F, 0.55), "b∥", { color: c.ink, bold: true, size: 13, dx: -4, dy: 18 }); }
    if (V3.len(bp) > 1e-6) {
      S.arrow(F, b, { color: c.ok, lw: 3.2, head: 12, bias: 0.3 });
      S.label(V3.lerp(F, b, 0.5), "b⊥", { color: c.ok, bold: true, size: 13, dx: 8 });
      if (V3.len(F) > 1e-6) rightMark(S, c, F, V3.mul(ua, d >= 0 ? -1 : 1), V3.unit(bp), 0.3);
    }
    S.point(a, { r: 5, fill: c.fa }); S.point(b, { r: 5.5, fill: c.vio });
    S.label(a, "a", { color: c.fa, bold: true, size: 15 }); S.label(b, "b", { color: c.vio, bold: true, size: 15 });
  }, {
    az: -35, el: 22, range: 4.2, center: [1, 1, 0.8],
    pick: (x, y, f) => nearest3(f, [a, b], x, y, 22),
    drag: (h, x, y, f) => { const p = h === 0 ? a : b, q = dragView(f, p, x, y); if (q) { const s = q.map(v => clamp(snap(v), -3.5, 3.5)); if (V3.len(s) < 1e-9) return; if (h === 0) a = s; else b = s; upd(); } }
  });
  function upd() {
    const d = V3.dot(a, b), La = V3.len(a), F = V3.mul(a, d / (La * La)), bp = V3.sub(b, F);
    setText("r3", tr(
      `comp = a · b / |a|${eqT(d, 2)}${fx(d, 2)} / ${fx(La, 3)}${eqT(d / La, 3)}${fx(d / La, 3)}\nb∥ = proj = ${vtxt(F, 3)} · b⊥ = b − proj = ${vtxt(bp, 3)}\n확인: b⊥ · a${eqT(V3.dot(bp, a), 6)}${fx(V3.dot(bp, a), 6)} · |b|²${eqT(V3.dot(b, b), 2)}${fx(V3.dot(b, b), 2)} = |b∥|² + |b⊥|²${eqT(V3.dot(F, F), 3)}${fx(V3.dot(F, F), 3)} + ${fx(V3.dot(bp, bp), 3)}`,
      `comp = a · b / |a|${eqT(d, 2)}${fx(d, 2)} / ${fx(La, 3)}${eqT(d / La, 3)}${fx(d / La, 3)}\nb∥ = proj = ${vtxt(F, 3)} · b⊥ = b − proj = ${vtxt(bp, 3)}\ncheck: b⊥ · a${eqT(V3.dot(bp, a), 6)}${fx(V3.dot(bp, a), 6)} · |b|²${eqT(V3.dot(b, b), 2)}${fx(V3.dot(b, b), 2)} = |b∥|² + |b⊥|²${eqT(V3.dot(F, F), 3)}${fx(V3.dot(F, F), 3)} + ${fx(V3.dot(bp, bp), 3)}`));
    f.repaint();
  }
  upd();
})();

/* ---------- §4 일: 비스듬히 끄는 썰매 (2D) / work: a sled pulled at a slant (2D) ---------- */
(function () {
  let th = 30, F = 50, D = 10;
  const f = fig("cv4", w => (w >= 620 ? 310 : 580), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 290), L = P[0], R = P[1], rad = th * Math.PI / 180;
    // 왼쪽: 썰매와 힘 / left: the sled and the force
    const y0 = L.y + L.h * 0.76, x0 = L.x + 24, sx = (L.w - 92) / 20, bw = 48, bh = 28;
    line(ctx, [[L.x + 4, y0], [L.x + L.w - 4, y0]], c.muted, 1.5);
    for (let x = L.x + 10; x < L.x + L.w - 4; x += 14) line(ctx, [[x, y0], [x - 7, y0 + 7]], c.line, 1);
    const xe = x0 + D * sx;
    ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = c.muted; ctx.strokeRect(xe, y0 - bh, bw, bh); ctx.restore();
    poly2(ctx, [[x0, y0], [x0 + bw, y0], [x0 + bw, y0 - bh], [x0, y0 - bh]], c.wash, c.ink, 1.5);
    arrow(ctx, x0 + bw / 2, y0 + 20, xe + bw / 2, y0 + 20, c.vio, 2.6);
    txt(ctx, `D = ${D} m`, (x0 + xe + bw) / 2, y0 + 38, { color: c.vio, align: "center", size: 12.5, w: "600" });
    const ox = x0 + bw, oy = y0 - bh / 2, fs = Math.min(oy - L.y - 30, L.w * 0.42) / 100;
    const fx1 = ox + F * fs * Math.cos(rad), fy1 = oy - F * fs * Math.sin(rad), px = ox + F * fs * Math.cos(rad);
    line(ctx, [[px, oy], [fx1, fy1]], c.muted, 1.3, [4, 3]);
    if (Math.abs(Math.cos(rad)) > 0.02) arrow(ctx, ox, oy, px, oy, c.ink, 4, 11);
    arrow(ctx, ox, oy, fx1, fy1, c.fa, 2.8, 11);
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(ox, oy, 24, -rad, 0); ctx.stroke(); ctx.restore();
    txt(ctx, "θ", ox + 30 * Math.cos(rad / 2), oy - 30 * Math.sin(rad / 2) + 4, { color: c.ink, size: 13, it: true });
    txt(ctx, `F = ${F} N`, fx1 + (Math.cos(rad) >= 0 ? 6 : -6), fy1 - 6, { color: c.fa, size: 12.5, w: "600", align: Math.cos(rad) >= 0 ? "left" : "right" });
    txt(ctx, `F cos θ${eqT(F * Math.cos(rad), 1)}${fx(F * Math.cos(rad), 1)} N`, px + (Math.cos(rad) >= 0 ? 8 : -8), oy + 4, { color: c.ink, size: 11.5, align: Math.cos(rad) >= 0 ? "left" : "right", halo: c.bg });
    txt(ctx, tr("앞으로 끄는 부분 (검정) · 들어 올리는 부분 (점선)", "forward part (black) · lifting part (dashed)"), L.x + 6, L.y + 16, { color: c.muted, size: 11.5 });
    // 오른쪽: 일 = 직사각형 넓이 / right: work = area of a rectangle
    const box = { l: R.x + 52, t: R.y + 26, w: R.w - 70, h: R.h - 70 };
    const ax = axes(ctx, c, box, [0, 20], [-100, 100], { xt: [0, 5, 10, 15, 20], yt: [-100, -50, 0, 50, 100], xlabel: tr("거리 (m)", "distance (m)"), ylabel: tr("D 방향 힘 F cos θ (N)", "force along D, F cos θ (N)") });
    const Fp = F * Math.cos(rad), X0 = ax.X(0), X1 = ax.X(D), Y0 = ax.Y(0), Y1 = ax.Y(Fp);
    poly2(ctx, [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], alphac(Fp >= 0 ? c.ok : c.miss, 0.28), c.ink, 1.6);
    line(ctx, [[X0, Y0], [box.l + box.w, Y0]], c.muted, 1);
    txt(ctx, `W${eqT(Fp * D, 1)}${fx(Fp * D, 1)} J`, (X0 + X1) / 2, (Y0 + Y1) / 2 + 4, { color: c.ink, size: 13, w: "700", align: "center", halo: c.bg });
  });
  function upd() {
    const rad = th * Math.PI / 180;
    setText("r4", tr(
      `W = |F| |D| cos θ = ${F} × ${D} × cos ${th}°${eqT(F * D * Math.cos(rad), 1)}${fx(F * D * Math.cos(rad), 1)} J\n앞으로 끄는 부분 F cos θ${eqT(F * Math.cos(rad), 1)}${fx(F * Math.cos(rad), 1)} N · 들어 올리는 부분 F sin θ${eqT(F * Math.sin(rad), 1)}${fx(F * Math.sin(rad), 1)} N (일 0)`,
      `W = |F| |D| cos θ = ${F} × ${D} × cos ${th}°${eqT(F * D * Math.cos(rad), 1)}${fx(F * D * Math.cos(rad), 1)} J\nforward part F cos θ${eqT(F * Math.cos(rad), 1)}${fx(F * Math.cos(rad), 1)} N · lifting part F sin θ${eqT(F * Math.sin(rad), 1)}${fx(F * Math.sin(rad), 1)} N (no work)`));
    paint(f);
  }
  bindRange("i4t", "o4t", v => v + "°", v => { th = v; upd(); });
  bindRange("i4f", "o4f", v => v + " N", v => { F = v; upd(); });
  bindRange("i4d", "o4d", v => v + " m", v => { D = v; upd(); });
  upd();
})();

/* ---------- §5 cross product: 넓이와 방향 / area and direction ---------- */
(function () {
  let a = [3, 1, 0], b = [1, 2, 2], ord = "ab";
  const f = fig3("cv5", H3, (S, c) => {
    S.axes({ x: [-3.4, 4.2], y: [-3.4, 4.2], z: [-3.4, 4], ticks: 1, labels: t => t % 2 === 0 });
    S.poly([O3, a, V3.add(a, b), b], { fill: c.vio, alpha: 0.2, stroke: c.vio, lw: 1.2, salpha: 0.6 });
    S.arrow(O3, a, { color: c.fa, lw: 3, head: 12 }); S.arrow(O3, b, { color: c.vio, lw: 3, head: 12 });
    const n = ord === "ab" ? V3.cross(a, b) : V3.cross(b, a), half = V3.mul(n, 0.5);
    if (V3.len(n) > 1e-9) {
      S.arrow(O3, half, { color: c.ink, lw: 3.6, head: 13, bias: 0.3 });
      S.label(half, (ord === "ab" ? "a × b" : "b × a") + tr(" (½ 길이)", " (half length)"), { color: c.ink, bold: true, size: 12.5 });
    }
    const A = ord === "ab" ? arc3(S, c, O3, a, b, 1.0, { head: 8, color: c.ink }) : arc3(S, c, O3, b, a, 1.0, { head: 8, color: c.ink });
    S.point(a, { r: 5, fill: c.fa }); S.point(b, { r: 5, fill: c.vio });
    S.label(a, "a", { color: c.fa, bold: true, size: 15 }); S.label(b, "b", { color: c.vio, bold: true, size: 15 });
  }, {
    az: -35, el: 20, range: 4.3, center: [0.8, 0.6, 0.6],
    pick: (x, y, f) => nearest3(f, [a, b], x, y, 22),
    drag: (h, x, y, f) => { const p = h === 0 ? a : b, q = dragView(f, p, x, y); if (q) { const s = q.map(v => clamp(snap(v), -3.5, 3.5)); if (V3.len(s) < 1e-9) return; if (h === 0) a = s; else b = s; upd(); } }
  });
  function upd() {
    const n = ord === "ab" ? V3.cross(a, b) : V3.cross(b, a), La = V3.len(a), Lb = V3.len(b);
    const th = Math.acos(clamp(V3.dot(a, b) / (La * Lb), -1, 1));
    const nm = ord === "ab" ? "a × b" : "b × a";
    setText("r5", tr(
      `${nm} = ${vtxt(n, 2)} · |${nm}|${eqT(V3.len(n), 3)}${fx(V3.len(n), 3)} = 평행사변형 넓이\n|a||b| sin θ${eqT(La, 3)}${fx(La, 3)} × ${fx(Lb, 3)} × sin ${fx(th * DEGR, 1)}°${eqT(La * Lb * Math.sin(th), 3)}${fx(La * Lb * Math.sin(th), 3)}\n수직 확인: (${nm}) · a${eqT(V3.dot(n, a), 6)}${fx(V3.dot(n, a), 6)}, (${nm}) · b${eqT(V3.dot(n, b), 6)}${fx(V3.dot(n, b), 6)}`,
      `${nm} = ${vtxt(n, 2)} · |${nm}|${eqT(V3.len(n), 3)}${fx(V3.len(n), 3)} = parallelogram area\n|a||b| sin θ${eqT(La, 3)}${fx(La, 3)} × ${fx(Lb, 3)} × sin ${fx(th * DEGR, 1)}°${eqT(La * Lb * Math.sin(th), 3)}${fx(La * Lb * Math.sin(th), 3)}\nperpendicular check: (${nm}) · a${eqT(V3.dot(n, a), 6)}${fx(V3.dot(n, a), 6)}, (${nm}) · b${eqT(V3.dot(n, b), 6)}${fx(V3.dot(n, b), 6)}`));
    f.repaint();
  }
  bindSeg("i5o", v => { ord = v; upd(); });
  upd();
})();

/* ---------- §6 그림자 넓이 = component (방 모서리) / shadow areas = components (a room corner) ---------- */
const ROOM = 5.2, P6 = [0.5, 0.5, 4.7];
function room(S, c) {
  const R = ROOM, g = { fill: c.wash, alpha: 0.7, shade: false, bias: -60, stroke: c.line, lw: 1, salpha: 1 };
  S.poly([[0, 0, 0], [R, 0, 0], [R, R, 0], [0, R, 0]], g);
  S.poly([[0, 0, 0], [0, R, 0], [0, R, R * 0.92], [0, 0, R * 0.92]], g);
  S.poly([[0, 0, 0], [R, 0, 0], [R, 0, R * 0.92], [0, 0, R * 0.92]], g);
  S.label([R + 0.1, 0, 0], "x", { color: c.ink, it: true, size: 13, w: "500", dx: 2, dy: 10 });
  S.label([0, R + 0.1, 0], "y", { color: c.ink, it: true, size: 13, w: "500", dy: 10 });
  S.label([0, 0, R * 0.92], "z", { color: c.ink, it: true, size: 13, w: "500", dx: 6, dy: 14 });
}
const quadOf = (a, b) => [P6, V3.add(P6, a), V3.add(V3.add(P6, a), b), V3.add(P6, b)];
const SHADOW = { xy: p => [p[0], p[1], 0], yz: p => [0, p[1], p[2]], zx: p => [p[0], 0, p[2]] };
function shadow(S, c, Q, pl, color, al = 0.4) { S.poly(Q.map(SHADOW[pl]), { fill: color, alpha: al, shade: false, bias: -40, stroke: color, lw: 1.2, salpha: 0.9 }); }
const ctrOf = Q => V3.mul(Q.reduce((s, p) => V3.add(s, p), O3), 1 / Q.length);
(function () {
  const a = [2, 1, -2], b = [1, 3, -2], n = V3.cross(a, b), Q = quadOf(a, b), C = ctrOf(Q), nh = V3.mul(V3.unit(n), 2.4);
  const opt = { az: 45, el: 26, range: 3.8, center: [2.5, 2.5, 2.4], hint: false };
  const patch = (S, c, al) => S.poly(Q, { fill: c.ink, alpha: al, shade: false, stroke: c.ink, lw: 1.2, salpha: 0.8 });
  const fa = fig3("d6a", HS, (S, c) => {
    room(S, c); shadow(S, c, Q, "xy", c.sig, 0.45);
    Q.forEach(p => S.seg(p, SHADOW.xy(p), { color: c.muted, lw: 1, dash: [3, 3], alpha: 0.8 }));
    patch(S, c, 0.3);
    S.arrow(C, V3.add(C, nh), { color: c.ink, lw: 2.8, head: 10, bias: 2 });
    S.arrow(C, V3.add(C, [0, 0, nh[2]]), { color: c.sig, lw: 2.8, head: 10, bias: 2 });
    const A = arc3(S, c, C, [0, 0, 1], n, 1.0, { bias: 2 });
    if (A) S.label(A.mid, "γ", { color: c.ink, size: 13, it: true, dx: -4, dy: 2 });
    S.label(V3.add(C, nh), "n", { color: c.ink, bold: true, size: 14, dx: -18, dy: -2 });
    S.label(V3.add(C, [0, 0, nh[2]]), "n_z", { color: c.sig, size: 13, dx: 8, dy: 4 });
    S.label(SHADOW.xy(C), "A_xy", { color: c.sig, size: 12.5, dx: -16, dy: 4 });
  }, opt);
  const fb = fig3("d6b", HS, (S, c) => {
    room(S, c); patch(S, c, 0.1);
    const s0 = SHADOW.xy(P6), A2 = [a[0], a[1], 0], B2 = [b[0], b[1], 0], E = V3.add(s0, V3.add(A2, B2));
    // 감싸는 직사각형과 빼는 조각 / the bounding rectangle and the pieces removed
    const at = (u, v) => V3.add(s0, [u, v, 0]);
    const grey = { fill: c.muted, alpha: 0.28, shade: false, bias: -45, stroke: c.muted, lw: 0.8, salpha: 0.8 };
    [[at(0, 0), at(2, 0), at(2, 1)], [at(2, 1), at(3, 1), at(3, 4)], [at(1, 3), at(1, 4), at(3, 4)], [at(0, 0), at(0, 3), at(1, 3)]].forEach(t => S.poly(t, grey));
    [[at(2, 0), at(3, 0), at(3, 1), at(2, 1)], [at(0, 3), at(1, 3), at(1, 4), at(0, 4)]].forEach(t => S.poly(t, grey));
    S.poly([at(0, 0), at(2, 1), at(3, 4), at(1, 3)], { fill: c.sig, alpha: 0.5, shade: false, bias: -42, stroke: c.sig, lw: 1.4, salpha: 1 });
    S.curve([at(0, 0), at(3, 0), at(3, 4), at(0, 4), at(0, 0)], { color: c.ink, lw: 1.2, dash: [4, 3], bias: -30 });
    S.arrow(s0, V3.add(s0, A2), { color: c.fa, lw: 2.6, head: 9, bias: -20 }); S.arrow(s0, V3.add(s0, B2), { color: c.vio, lw: 2.6, head: 9, bias: -20 });
    S.label(V3.add(s0, [1.5, 2, 0]), "5", { color: c.sig, size: 14, w: "700", dx: -4, dy: 6 });
    S.label(E, "3 × 4", { color: c.ink, size: 11.5, dx: 4, dy: 12 });
  }, opt);
  const fc = fig3("d6c", HS, (S, c) => {
    room(S, c);
    shadow(S, c, Q, "xy", c.sig); shadow(S, c, Q, "yz", c.miss); shadow(S, c, Q, "zx", c.ok);
    patch(S, c, 0.3);
    S.arrow(C, V3.add(C, nh), { color: c.ink, lw: 2.8, head: 10, bias: 2 });
    S.label(ctrOf(Q.map(SHADOW.xy)), "5", { color: c.sig, size: 13, w: "700" });
    S.label(ctrOf(Q.map(SHADOW.yz)), "4", { color: c.miss, size: 13, w: "700" });
    S.label(ctrOf(Q.map(SHADOW.zx)), "2", { color: c.ok, size: 13, w: "700" });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §6 그림자 셋과 area vector (끌기) / three shadows and the area vector (drag) ---------- */
(function () {
  let a = [2, 1, -2], b = [1, 3, -2];
  const f = fig3("cv6", H3, (S, c) => {
    room(S, c);
    const Q = quadOf(a, b), n = V3.cross(a, b), C = ctrOf(Q);
    shadow(S, c, Q, "xy", c.sig); shadow(S, c, Q, "yz", c.miss); shadow(S, c, Q, "zx", c.ok);
    S.poly(Q, { fill: c.ink, alpha: 0.28, shade: false, stroke: c.ink, lw: 1.2, salpha: 0.8 });
    S.arrow(P6, V3.add(P6, a), { color: c.fa, lw: 2.8, head: 11, bias: 1 }); S.arrow(P6, V3.add(P6, b), { color: c.vio, lw: 2.8, head: 11, bias: 1 });
    if (V3.len(n) > 1e-9) { const nh = V3.mul(n, 0.45); S.arrow(C, V3.add(C, nh), { color: c.ink, lw: 3, head: 11, bias: 2 }); S.label(V3.add(C, nh), "a × b", { color: c.ink, bold: true, size: 12.5 }); }
    S.point(V3.add(P6, a), { r: 5.5, fill: c.fa }); S.point(V3.add(P6, b), { r: 5.5, fill: c.vio });
    S.label(V3.add(P6, a), "a", { color: c.fa, bold: true, size: 14 }); S.label(V3.add(P6, b), "b", { color: c.vio, bold: true, size: 14 });
    S.label(ctrOf(Q.map(SHADOW.xy)), "A_xy" + eqT(n[2], 2) + fx(n[2], 2), { color: c.sig, size: 12, w: "700" });
    S.label(ctrOf(Q.map(SHADOW.yz)), "A_yz" + eqT(n[0], 2) + fx(n[0], 2), { color: c.miss, size: 12, w: "700" });
    S.label(ctrOf(Q.map(SHADOW.zx)), "A_zx" + eqT(n[1], 2) + fx(n[1], 2), { color: c.ok, size: 12, w: "700" });
    S.text2d(10, 18, tr("area vector는 ½ 길이로 그림", "area vector drawn at half length"), { color: c.muted, size: 11 });
  }, {
    az: 45, el: 26, range: 3.9, center: [2.5, 2.5, 2.4],
    pick: (x, y, f) => nearest3(f, [V3.add(P6, a), V3.add(P6, b)], x, y, 22),
    drag: (h, x, y, f) => {
      const p = V3.add(P6, h === 0 ? a : b), q = dragView(f, p, x, y); if (!q) return;
      const s = V3.sub(q, P6).map((v, i) => clamp(snap(v), i === 2 ? -4.5 : -0.4, i === 2 ? 0.4 : 4.5));
      if (V3.len(s) < 1e-9) return; if (h === 0) a = s; else b = s; upd();
    }
  });
  function upd() {
    const n = V3.cross(a, b);
    setText("r6", tr(
      `a = ${vtxt(a)} · b = ${vtxt(b)}\n그림자: yz 벽 A_yz${eqT(n[0], 2)}${fx(n[0], 2)} · zx 벽 A_zx${eqT(n[1], 2)}${fx(n[1], 2)} · 바닥 A_xy${eqT(n[2], 2)}${fx(n[2], 2)} → a × b = ${vtxt(n, 2)}\n넓이 = √(${fx(n[0] * n[0], 2)} + ${fx(n[1] * n[1], 2)} + ${fx(n[2] * n[2], 2)})${eqT(V3.len(n), 3)}${fx(V3.len(n), 3)} (넓이에 대한 피타고라스; 음수 = 그림자가 시계 방향으로 돎)`,
      `a = ${vtxt(a)} · b = ${vtxt(b)}\nshadows: yz wall A_yz${eqT(n[0], 2)}${fx(n[0], 2)} · zx wall A_zx${eqT(n[1], 2)}${fx(n[1], 2)} · floor A_xy${eqT(n[2], 2)}${fx(n[2], 2)} → a × b = ${vtxt(n, 2)}\narea = √(${fx(n[0] * n[0], 2)} + ${fx(n[1] * n[1], 2)} + ${fx(n[2] * n[2], 2)})${eqT(V3.len(n), 3)}${fx(V3.len(n), 3)} (Pythagoras for areas; negative = the shadow turns clockwise)`));
    f.repaint();
  }
  upd();
})();

/* ---------- §7 spanner와 bolt의 torque / torque on a wrench and bolt ---------- */
(function () {
  let F = [0, 30, 40], r = 0.4;
  const RS = 5, FSC = 1 / 25, TSC = 1 / 8;   // 그림 크기: r ×5, F ÷25, τ ÷8 / picture scales
  const f = fig3("cv7", H3, (S, c) => {
    S.axes({ x: [-1.6, 3.4], y: [-2.4, 2.6], z: [-1.4, 3], ticks: 0, color: c.line });
    S.seg([0, 0, -1.1], [0, 0, 0.7], { color: c.muted, lw: 8, alpha: 0.6 });
    const hex = Array.from({ length: 6 }, (_, i) => [0.32 * Math.cos(i * Math.PI / 3), 0.32 * Math.sin(i * Math.PI / 3), 0]);
    S.poly(hex, { fill: c.muted, alpha: 0.75, stroke: c.ink, lw: 1 });
    const E = [r * RS, 0, 0];
    S.seg(O3, E, { color: c.muted, lw: 12, alpha: 0.35 });
    S.arrow(O3, E, { color: c.vio, lw: 2.6, head: 11 });
    S.label(V3.mul(E, 0.5), "r", { color: c.vio, bold: true, size: 14, dy: 18 });
    const Fv = V3.mul(F, FSC);
    if (V3.len(Fv) > 1e-9) { walks(S, c, E, Fv, { lw: 1.4, head: 7, alpha: 0.8 }); S.arrow(E, V3.add(E, Fv), { color: c.fa, lw: 3, head: 12 }); S.label(V3.add(E, Fv), "F", { color: c.fa, bold: true, size: 15 }); }
    const tau = V3.cross([r, 0, 0], F), tv = V3.mul(tau, TSC);
    if (V3.len(tv) > 1e-9) {
      S.arrow(O3, tv, { color: c.ink, lw: 3.4, head: 12, bias: 0.5 }); S.label(tv, "τ", { color: c.ink, bold: true, size: 15 });
      if (Math.abs(tv[2]) > 1e-9) {
        S.arrow(O3, [0, 0, tv[2]], { color: c.sig, lw: 3.4, head: 12, bias: 0.6 });
        S.seg(tv, [0, 0, tv[2]], { color: c.muted, lw: 1.1, dash: [3, 3] });
        S.label([0, 0, tv[2]], "τ_z", { color: c.sig, size: 13, dx: -34 });
        const s = Math.sign(tv[2]), pts = Array.from({ length: 25 }, (_, i) => { const t = (-40 + 110 * i / 24) * Math.PI / 180 * s; return [0.75 * Math.cos(t), 0.75 * Math.sin(t), 0.02]; });
        S.curve(pts.slice(0, 22), { color: c.sig, lw: 2, bias: 0.4 }); S.arrow(pts[20], pts[24], { color: c.sig, lw: 2, head: 9, bias: 0.4 });
      }
    }
    S.text2d(10, 18, tr("그림 크기: r ×5, F ÷25, τ ÷8", "picture scales: r ×5, F ÷25, τ ÷8"), { color: c.muted, size: 11 });
  }, { az: -42, el: 24, range: 2.9, center: [0.9, 0, 0.7] });
  function upd() {
    const tau = V3.cross([r, 0, 0], F), Lf = V3.len(F);
    const th = Lf > 1e-9 ? Math.acos(clamp(F[0] / Lf, -1, 1)) * DEGR : 0;
    const sense = Math.abs(tau[2]) < 1e-9 ? tr("bolt는 돌지 않음", "the bolt does not turn") : tau[2] > 0 ? tr("위에서 보면 시계 반대 방향", "counterclockwise seen from above") : tr("위에서 보면 시계 방향", "clockwise seen from above");
    setText("r7", tr(
      `r = ⟨${fx(r, 2)}, 0, 0⟩ m · F = ${vtxt(F)} N (|F|${eqT(Lf, 2)}${fx(Lf, 2)}, r과의 각 ${fx(th, 1)}°)\nτ = r × F = ⟨0, −r F_z, r F_y⟩ = ${vtxt(tau, 2)} N·m · |τ|${eqT(V3.len(tau), 3)}${fx(V3.len(tau), 3)} = |r||F| sin θ\nbolt를 돌리는 부분 τ_z${eqT(tau[2], 2)}${fx(tau[2], 2)} N·m (${sense}) · 휘게 하는 부분 τ_y${eqT(tau[1], 2)}${fx(tau[1], 2)} N·m`,
      `r = ⟨${fx(r, 2)}, 0, 0⟩ m · F = ${vtxt(F)} N (|F|${eqT(Lf, 2)}${fx(Lf, 2)}, angle with r ${fx(th, 1)}°)\nτ = r × F = ⟨0, −r F_z, r F_y⟩ = ${vtxt(tau, 2)} N·m · |τ|${eqT(V3.len(tau), 3)}${fx(V3.len(tau), 3)} = |r||F| sin θ\nturning part τ_z${eqT(tau[2], 2)}${fx(tau[2], 2)} N·m (${sense}) · bending part τ_y${eqT(tau[1], 2)}${fx(tau[1], 2)} N·m`));
    f.repaint();
  }
  bindRange("i7x", "o7x", v => v + " N", v => { F[0] = v; upd(); });
  bindRange("i7y", "o7y", v => v + " N", v => { F[1] = v; upd(); });
  bindRange("i7z", "o7z", v => v + " N", v => { F[2] = v; upd(); });
  bindRange("i7r", "o7r", v => fx(v, 2) + " m", v => { r = v; upd(); });
  upd();
})();

/* ---------- §8 부피 유도 그림 / volume derivation figure ---------- */
(function () {
  const a = [1, 1, 2], b = [2, 0, 0], cc = [1, 3, 0], H = [0, 0, 2];
  const opt = { az: -42, el: 22, range: 3.15, center: [2, 2, 0.8], hint: false };
  const base = (S, c, al = 1) => {
    S.poly([O3, b, V3.add(b, cc), cc], { fill: c.vio, alpha: 0.2 * al, shade: false, stroke: c.vio, lw: 1, salpha: 0.6 * al });
    S.arrow(O3, b, { color: c.vio, lw: 2.6, head: 10, alpha: al }); S.arrow(O3, cc, { color: c.ok, lw: 2.6, head: 10, alpha: al });
    S.label(b, "b", { color: c.vio, bold: true, size: 13, dy: 14 }); S.label(cc, "c", { color: c.ok, bold: true, size: 13 });
    S.point(O3, { r: 3.5, fill: c.ink });
  };
  const fa = fig3("d8a", HS, (S, c) => {
    base(S, c);
    S.arrow(O3, [0, 0, 1.8], { color: c.ink, lw: 2.8, head: 10 });
    S.label([0, 0, 1.8], "n = b × c", { color: c.ink, bold: true, size: 12, dx: 8, dy: 4 });
    S.label(V3.mul(V3.add(b, cc), 0.5), "|n| = 6", { color: c.vio, size: 12, w: "700", dx: -12, dy: 6 });
  }, opt);
  const fb = fig3("d8b", HS, (S, c) => {
    base(S, c, 0.45);
    pped(S, c, a, b, cc, { alpha: 0.05, edge: 0.25 });
    S.arrow(O3, a, { color: c.fa, lw: 2.8, head: 10 }); S.label(a, "a", { color: c.fa, bold: true, size: 14 });
    S.seg(O3, H, { color: c.ink, lw: 4.2, bias: 0.3 });
    S.seg(a, H, { color: c.muted, lw: 1.2, dash: [4, 3] });
    rightMark(S, c, H, [0, 0, -1], V3.unit([1, 1, 0]), 0.28);
    S.label([0, 0, 1], "h = 2", { color: c.ink, size: 12.5, w: "700", dx: -44, dy: 4 });
  }, opt);
  const fc = fig3("d8c", HS, (S, c) => {
    pped(S, c, a, b, cc, { alpha: 0.16 });
    base(S, c);
    S.arrow(O3, a, { color: c.fa, lw: 2.8, head: 10 }); S.label(a, "a", { color: c.fa, bold: true, size: 14 });
    S.text2d(S.v.w - 8, S.v.h - 10, "V = 6 × 2 = 12", { color: c.ink, size: 12, w: "700", align: "right" });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §8 parallelepiped (끌기, 부호) / the parallelepiped (drag, sign) ---------- */
(function () {
  let a = [1, 1, 2], b = [2, 0, 0], cc = [1, 3, 0];
  const PRE = { ex: [1, 1, 2], flat: [1.5, 1.5, 0], down: [1, 1, -2] };
  const f = fig3("cv8", H3, (S, c) => {
    S.axes({ x: [-2.2, 4.2], y: [-2.2, 4.6], z: [-2.8, 3.4], ticks: 1, labels: t => t % 2 === 0, color: c.muted });
    pped(S, c, a, b, cc, { alpha: 0.15 });
    const n = V3.cross(b, cc), Ln = V3.len(n);
    if (Ln > 1e-9) {
      const u = V3.unit(n), h = V3.dot(a, u), Hp = V3.mul(u, h);
      S.arrow(O3, V3.mul(u, 1.4), { color: c.ink, lw: 2.4, head: 10, alpha: 0.85 }); S.label(V3.mul(u, 1.4), "b × c", { color: c.ink, size: 12, dx: -44 });
      if (Math.abs(h) > 1e-9) { S.seg(O3, Hp, { color: c.ink, lw: 4.2, bias: 0.4 }); S.seg(a, Hp, { color: c.muted, lw: 1.1, dash: [4, 3] }); }
    }
    S.arrow(O3, a, { color: c.fa, lw: 3, head: 12 }); S.arrow(O3, b, { color: c.vio, lw: 3, head: 12 }); S.arrow(O3, cc, { color: c.ok, lw: 3, head: 12 });
    [[a, "a", c.fa], [b, "b", c.vio], [cc, "c", c.ok]].forEach(([p, s, col]) => { S.point(p, { r: 5.5, fill: col }); S.label(p, s, { color: col, bold: true, size: 15 }); });
  }, {
    az: -42, el: 22, range: 3.6, center: [1.2, 1.4, 0.5],
    pick: (x, y, f) => nearest3(f, [a, b, cc], x, y, 22),
    drag: (h, x, y, f) => {
      const p = [a, b, cc][h], q = dragView(f, p, x, y); if (!q) return;
      const s = q.map(v => clamp(snap(v), -3, 3.5)); if (V3.len(s) < 1e-9) return;
      if (h === 0) a = s; else if (h === 1) b = s; else cc = s; upd();
    }
  });
  function upd() {
    const n = V3.cross(b, cc), T = V3.dot(a, n), Ln = V3.len(n);
    const sg = Math.abs(T) < 1e-9 ? tr("0: 세 vector가 한 평면 (납작한 상자)", "0: the three vectors are coplanar (a flat box)") : T > 0 ? tr("+: a가 b × c 쪽 (오른손 순서)", "+: a is on the side of b × c (right-handed order)") : tr("−: a가 반대쪽 (왼손 순서)", "−: a is on the other side (left-handed order)");
    setText("r8", tr(
      `a = ${vtxt(a)} · b = ${vtxt(b)} · c = ${vtxt(cc)}\nb × c = ${vtxt(n, 2)} (밑넓이 ${fx(Ln, 3)}) · 높이 a · (b × c)/|b × c| = ${Ln > 1e-9 ? fx(T / Ln, 3) : "—"}\na · (b × c) = det${eqT(T, 3)}${fx(T, 3)} → 부피 ${fx(Math.abs(T), 3)} · 부호 ${sg}`,
      `a = ${vtxt(a)} · b = ${vtxt(b)} · c = ${vtxt(cc)}\nb × c = ${vtxt(n, 2)} (base ${fx(Ln, 3)}) · height a · (b × c)/|b × c| = ${Ln > 1e-9 ? fx(T / Ln, 3) : "—"}\na · (b × c) = det${eqT(T, 3)}${fx(T, 3)} → volume ${fx(Math.abs(T), 3)} · sign ${sg}`));
    f.repaint();
  }
  bindSeg("i8p", v => { a = PRE[v].slice(); upd(); });
  upd();
})();
