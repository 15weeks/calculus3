/* 5장 arc length와 curvature: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 5, Arc Length and Curvature: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: 곡선 = 검정 (c.ink), 현·T = 빨강 (c.fa), N = 보라 (c.vio), B = 초록 (c.ok), osculating circle = 주황 점선 (c.miss)
   curve = black, chords and T = red, N = violet, B = green, osculating circle = dashed orange */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HR = w => Math.round(Math.min(430, Math.max(280, w * 0.92)));   // 두 칸짜리 그림 높이 / height of a half-width figure
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const TAU = 2 * Math.PI;
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const samp = (r, a, b, n = 240) => Array.from({ length: n + 1 }, (_, i) => r(a + (b - a) * i / n));
const d1 = (r, t, h = 1e-4) => { const p = r(t + h), q = r(t - h); return [0, 1, 2].map(k => (p[k] - q[k]) / (2 * h)); };
const d2 = (r, t, h = 1e-3) => { const p = r(t + h), q = r(t - h), m = r(t); return [0, 1, 2].map(k => (p[k] - 2 * m[k] + q[k]) / (h * h)); };
const vtx = (v, d = 3) => vecStr(v, d);
function rightMark(S, c, q, u, v, s, color) {
  S.curve([V3.add(q, V3.mul(u, s)), V3.add(V3.add(q, V3.mul(u, s)), V3.mul(v, s)), V3.add(q, V3.mul(v, s))], { color: color || c.muted, lw: 1.3, bias: 0.05 });
}
/* 그 점의 T, N, B, κ / T, N, B and κ at a point */
function frame(C, t) {
  const r1 = C.r1(t), r2 = C.r2(t), cr = V3.cross(r1, r2), sp = V3.len(r1), cl = V3.len(cr);
  const T = V3.mul(r1, 1 / sp), B = cl > 1e-12 ? V3.mul(cr, 1 / cl) : [0, 0, 0], N = V3.cross(B, T);
  return { T, N, B, kappa: cl / (sp * sp * sp), speed: sp };
}

/* 곡선 모음 / curve library */
const HX = { r: t => [2 * Math.cos(t), 2 * Math.sin(t), 0.5 * t], r1: t => [-2 * Math.sin(t), 2 * Math.cos(t), 0.5], r2: t => [-2 * Math.cos(t), -2 * Math.sin(t), 0], a: 0, b: TAU,
  center: [0, 0, 1.57], range: 2.6, ax: { x: [-2.5, 2.9], y: [-2.5, 2.9], z: [0, 3.6] } };
const CU = { r: t => [t, t * t, 2 * t * t * t / 3], r1: t => [1, 2 * t, 2 * t * t], r2: t => [0, 2, 4 * t], a: 0, b: 1.5,
  center: [0.75, 1.1, 1.05], range: 1.55, ax: { x: [0, 1.9], y: [0, 2.6], z: [0, 2.6] } };
const TRr = t => [(2 + Math.cos(3 * t)) * Math.cos(2 * t), (2 + Math.cos(3 * t)) * Math.sin(2 * t), Math.sin(3 * t)];
const TR = { r: TRr, r1: t => d1(TRr, t), r2: t => d2(TRr, t), a: 0, b: TAU, center: [0, 0, 0], range: 3.3, ax: { x: [-3.3, 3.8], y: [-3.3, 3.8], z: [-1.5, 1.9] } };
const CV = { helix: HX, cubic: CU, trefoil: TR };
/* trefoil knot 길이 (수치 integral 대신 아주 잘게 나눈 chord의 합) / trefoil length (a very fine chord sum in place of a numerical integral) */
const TR_LEN = (() => { const P = samp(TRr, 0, TAU, 8000); let L = 0; for (let i = 1; i < P.length; i++) L += V3.len(V3.sub(P[i], P[i - 1])); return L; })();
const EXACT = { helix: 2 * Math.PI * Math.sqrt(4.25), cubic: 1.5 + 2 * Math.pow(1.5, 3) / 3, trefoil: TR_LEN };

/* ---------- §1 유도 그림: chord의 합 → integral / derivation figure: chord sum → integral ---------- */
(function () {
  const opt = { az: -35, el: 24, range: 2.45, center: [0, 0, 1.57], hint: false };
  const chords = n => Array.from({ length: n + 1 }, (_, i) => HX.r(TAU * i / n));
  const base = (S, c) => S.curve(samp(HX.r, 0, TAU, 220), { color: c.ink, lw: 2 });
  const fa = fig3("d1a", HS, (S, c) => {
    base(S, c); const P = chords(6);
    for (let i = 1; i < P.length; i++) S.seg(P[i - 1], P[i], { color: c.fa, lw: 2.8, bias: 0.05 });
    P.forEach(p => S.point(p, { r: 3.2, fill: c.fa, bias: 0.06 }));
    S.text2d(S.v.w - 8, 18, "n = 6", { color: c.fa, size: 12, w: "700", align: "right" });
  }, opt);
  const fb = fig3("d1b", HS, (S, c) => {
    base(S, c); const P = chords(6), t1 = TAU / 6;
    for (let i = 1; i < P.length; i++) S.seg(P[i - 1], P[i], { color: c.fa, lw: 2, alpha: i === 2 ? 1 : 0.28, bias: 0.05 });
    S.seg(P[1], P[2], { color: c.fa, lw: 3.4, bias: 0.06 });
    S.arrow(P[1], V3.add(P[1], V3.mul(HX.r1(t1), TAU / 6)), { color: c.ink, lw: 2.2, head: 9, dash: [5, 4], bias: 0.07 });
    S.label(P[2], "Δr", { color: c.fa, bold: true, size: 13, dx: 8, dy: 16 });
    S.label(V3.add(P[1], V3.mul(HX.r1(t1), TAU / 6)), "r′Δt", { color: c.ink, size: 12, dx: -10, dy: -8, align: "right" });
  }, opt);
  const fc = fig3("d1c", HS, (S, c) => {
    base(S, c); const P = chords(24);
    for (let i = 1; i < P.length; i++) S.seg(P[i - 1], P[i], { color: c.fa, lw: 2, bias: 0.3 });   // 곡선 위에 / above the curve
    S.text2d(S.v.w - 8, 18, "n = 24", { color: c.fa, size: 12, w: "700", align: "right" });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §1 꺾은선과 integral / polygon and integral ---------- */
(function () {
  let key = "helix", n = 6;
  const f = fig3("cv1", H3, (S, c) => {
    const C = CV[key];
    S.axes({ ...C.ax, ticks: 1, labels: v => v % 2 === 0 });
    S.curve(samp(C.r, C.a, C.b, 400), { color: c.ink, lw: 2 });
    const P = Array.from({ length: n + 1 }, (_, i) => C.r(C.a + (C.b - C.a) * i / n));
    for (let i = 1; i < P.length; i++) S.seg(P[i - 1], P[i], { color: c.fa, lw: 2.6, bias: 0.05 });
    if (n <= 24) P.forEach(p => S.point(p, { r: 3.4, fill: c.fa, bias: 0.06 }));
  }, { az: -35, el: 22, range: HX.range, center: HX.center });
  function upd() {
    const C = CV[key], P = Array.from({ length: n + 1 }, (_, i) => C.r(C.a + (C.b - C.a) * i / n));
    let L = 0; for (let i = 1; i < P.length; i++) L += V3.len(V3.sub(P[i], P[i - 1]));
    const ex = EXACT[key];
    const how = key === "helix" ? "2π√4.25" : key === "cubic" ? "∫₀^1.5 (1 + 2t²) dt" : tr("수치 integral", "numerical integral");
    setText("r1", tr(
      `n = ${n}: 꺾은선 길이 ${fx(L, 4)}\n적분 ${how}${eqT(ex, 4)}${fx(ex, 4)} · 차이 ${fx(ex - L, 4)} (chord는 늘 호보다 짧다)`,
      `n = ${n}: polygon length ${fx(L, 4)}\nintegral ${how}${eqT(ex, 4)}${fx(ex, 4)} · gap ${fx(ex - L, 4)} (a chord is never longer than its arc)`));
    f.repaint();
  }
  bindSeg("i1c", v => { key = v; f.view.range = CV[key].range; f.view.center = CV[key].center; upd(); });
  bindRange("i1n", "o1n", v => String(v), v => { n = v; upd(); });
  upd();
})();

/* ---------- §2 같은 t 간격 vs 같은 s 간격 / equal t steps vs equal s steps ---------- */
(function () {
  let mode = "both";
  const T1 = 1.6, sOf = t => t + 2 * t * t * t / 3;
  const tOf = s => { let t = Math.min(T1, s); for (let k = 0; k < 40; k++) t -= (sOf(t) - s) / (1 + 2 * t * t); return t; };   // Newton
  const tT = Array.from({ length: 9 }, (_, i) => 0.2 * i), sS = Array.from({ length: 9 }, (_, i) => 0.5 * i), tS = sS.map(tOf);
  const f = fig3("cv2", HR, (S, c) => {
    S.axes({ x: [0, 2], y: [0, 2.9], z: [0, 3], ticks: 1, labels: v => v % 2 === 0 });
    S.curve(samp(CU.r, 0, T1, 200), { color: c.ink, lw: 2.2 });
    if (mode !== "s") tT.forEach(t => S.point(CU.r(t), { r: 4.5, fill: c.bg, stroke: c.muted, ring: true, bias: 0.05 }));
    if (mode !== "t") tS.forEach(t => S.point(CU.r(t), { r: 4, fill: c.fa, bias: 0.06 }));
    S.label(CU.r(0), "t = 0", { color: c.muted, size: 11.5, dx: -6, dy: 16, align: "right" });
    S.label(CU.r(T1), "t = 1.6", { color: c.muted, size: 11.5 });
  }, { az: -40, el: 18, range: 1.75, center: [0.8, 1.25, 1.35] });
  const g = fig("cv2g", HR, (ctx, w, h, c) => {
    const box = { l: 46, t: 22, w: w - 62, h: h - 64 };
    const A = axes(ctx, c, box, [0, T1], [0, 4.5], { xt: [0, 0.4, 0.8, 1.2, 1.6], yt: [0, 1, 2, 3, 4], xlabel: "t", ylabel: "s(t) = t + 2t³/3" });
    line(ctx, samp(t => [A.X(t), A.Y(sOf(t)), 0], 0, T1, 120), c.ink, 2.4);
    if (mode !== "s") tT.forEach(t => { line(ctx, [[A.X(t), A.Y(0)], [A.X(t), A.Y(sOf(t))]], c.muted, 1, [3, 3]); dot(ctx, A.X(t), A.Y(sOf(t)), 4, c.bg, c.muted); });
    if (mode !== "t") sS.forEach((s, i) => { const t = tS[i]; line(ctx, [[A.X(0), A.Y(s)], [A.X(t), A.Y(s)], [A.X(t), A.Y(0)]], c.fa, 1.2, [4, 3]); dot(ctx, A.X(t), A.Y(s), 3.8, c.fa); });
  });
  function upd() {
    const pieces = tT.slice(1).map((t, i) => sOf(t) - sOf(tT[i]));
    setText("r2", tr(
      `같은 t 간격 (0.2)마다 걸은 거리: ${pieces.map(v => fx(v, 3)).join(", ")}\n같은 s 간격 (0.5)에 해당하는 t: ${tS.map(v => fx(v, 3)).join(", ")}`,
      `distance walked per equal step of t (0.2): ${pieces.map(v => fx(v, 3)).join(", ")}\nthe t for equal steps of s (0.5): ${tS.map(v => fx(v, 3)).join(", ")}`));
    f.repaint(); paint(g);
  }
  bindSeg("i2m", v => { mode = v; upd(); });
  upd();
})();

/* ---------- §3 T와 unit sphere 위의 T / T on the curve and on the unit sphere ---------- */
(function () {
  let key = "helix", s = 0.15;
  const tOf = () => CV[key].a + (CV[key].b - CV[key].a) * s;
  const Tof = (C, t) => V3.unit(C.r1(t));
  const LT = { helix: 1.1, cubic: 0.5, trefoil: 1.1 };
  const f = fig3("cv3", HR, (S, c) => {
    const C = CV[key], t = tOf(), L = LT[key];
    S.axes({ ...C.ax, ticks: 0, color: c.line });
    S.curve(samp(C.r, C.a, C.b, 360), { color: c.ink, lw: 2 });
    for (let i = 0; i <= 16; i++) { const u = C.a + (C.b - C.a) * i / 16, p = C.r(u); S.arrow(p, V3.add(p, V3.mul(Tof(C, u), L)), { color: c.fa, lw: 1.6, head: 7, alpha: 0.4 }); }
    const p = C.r(t);
    S.arrow(p, V3.add(p, V3.mul(Tof(C, t), L)), { color: c.fa, lw: 3.2, head: 11, bias: 0.5 });
    S.point(p, { r: 5.5, fill: c.ink, bias: 0.5 });
    S.label(V3.add(p, V3.mul(Tof(C, t), L)), "T", { color: c.fa, bold: true, size: 14 });
  }, { az: -35, el: 22, range: HX.range, center: HX.center });
  const g = fig3("cv3b", HR, (S, c) => {
    const C = CV[key], t = tOf(), T = Tof(C, t);
    S.psurf((u, v) => [Math.sin(u) * Math.cos(v), Math.sin(u) * Math.sin(v), Math.cos(u)], [0, Math.PI], [0, TAU], { nu: 12, nv: 24, color: c.sig, alpha: 0.07, mesh: 0, shade: false });
    S.curve(samp(u => [Math.cos(u), Math.sin(u), 0], 0, TAU, 72), { color: c.muted, lw: 1, alpha: 0.6 });
    S.curve(samp(u => Tof(C, u), C.a, C.b, 400), { color: c.fa, lw: 2.2, bias: 0.02 });
    S.arrow(O3, T, { color: c.fa, lw: 3.2, head: 11, bias: 0.5 });
    S.point(T, { r: 5, fill: c.fa, bias: 0.6 });
    S.point(O3, { r: 3.5, fill: c.ink });
    S.label(T, "T", { color: c.fa, bold: true, size: 14 });
    S.text2d(S.v.w - 8, 18, tr("unit sphere (반지름 1)", "unit sphere (radius 1)"), { color: c.muted, size: 11.5, align: "right" });
  }, { az: -35, el: 22, range: 1.3, center: [0, 0, 0], hint: false });
  link3([f, g]);
  const sl = document.getElementById("i3t");
  function upd() {
    const C = CV[key], t = tOf(), T = Tof(C, t);
    sl.value = Math.round(s * 1000); setText("o3t", fx(t, 2));
    setText("r3", tr(
      `t${eqT(t, 3)}${fx(t, 3)}: T = ${vtx(T)} · |T|${eqT(V3.len(T), 3)}${fx(V3.len(T), 3)}` + (key === "helix" ? "\nhelix: T의 z component는 늘 0.243 → 머리가 높이 0.243인 원을 돈다" : ""),
      `t${eqT(t, 3)}${fx(t, 3)}: T = ${vtx(T)} · |T|${eqT(V3.len(T), 3)}${fx(V3.len(T), 3)}` + (key === "helix" ? "\nhelix: T's z component stays 0.243 → its tip circles at height 0.243" : "")));
    paint(g);
  }
  const A = anim(f, dt => { s += dt / 10; if (s > 1) s -= 1; upd(); return true; });
  const pb = document.getElementById("b3p");
  pb.addEventListener("click", () => { if (A.playing) { A.pause(); pb.textContent = "▶"; } else { A.play(); pb.textContent = "❚❚"; } });
  bindSeg("i3c", v => { key = v; f.view.range = CV[key].range; f.view.center = CV[key].center; upd(); f.repaint(); });
  sl.addEventListener("input", () => { s = +sl.value / 1000; upd(); f.repaint(); });
  upd();
})();

/* ---------- §4 원의 curvature 유도 그림 (2D) / the curvature of a circle, strip (2D) ---------- */
(function () {
  const th1 = 0.55, dth = 0.75;
  const setup = (w, h, R) => { const s = Math.min(w, h) / (2 * R + 1.2) * 0.95; return { s, cx: w * 0.42, cy: h * 0.55, P: th => [w * 0.42 + R * s * Math.cos(th), h * 0.55 - R * s * Math.sin(th)] }; };
  fig("d4a", HS, (ctx, w, h, c) => {
    const R = 1, F = setup(w, h, R), p1 = F.P(th1), p2 = F.P(th1 + dth);
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(F.cx, F.cy, R * F.s, 0, TAU); ctx.stroke();
    ctx.strokeStyle = c.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(F.cx, F.cy, R * F.s, -th1, -(th1 + dth), true); ctx.stroke(); ctx.restore();
    line(ctx, [[F.cx, F.cy], p1], c.muted, 1.2, [4, 3]); line(ctx, [[F.cx, F.cy], p2], c.muted, 1.2, [4, 3]);
    ctx.save(); ctx.strokeStyle = c.miss; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(F.cx, F.cy, 18, -th1, -(th1 + dth), true); ctx.stroke(); ctx.restore();
    txt(ctx, "Δθ", F.cx + 22 * Math.cos(th1 + dth / 2) + 2, F.cy - 22 * Math.sin(th1 + dth / 2) - 2, { color: c.miss, size: 12 });
    txt(ctx, "R", F.cx + (p1[0] - F.cx) * 0.5 + 8, F.cy + (p1[1] - F.cy) * 0.5 + 12, { color: c.muted, size: 12, it: true });
    dot(ctx, p1[0], p1[1], 4, c.ink); dot(ctx, p2[0], p2[1], 4, c.ink);
    txt(ctx, "Δs = RΔθ", w - 8, 18, { color: c.ink, size: 12, w: "700", align: "right" });
  });
  fig("d4b", HS, (ctx, w, h, c) => {
    const R = 1, F = setup(w, h, R), L = Math.min(w, h) * 0.26;
    const p1 = F.P(th1), p2 = F.P(th1 + dth), t1 = [-Math.sin(th1), -Math.cos(th1)], t2 = [-Math.sin(th1 + dth), -Math.cos(th1 + dth)];
    ctx.save(); ctx.strokeStyle = c.line; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(F.cx, F.cy, R * F.s, 0, TAU); ctx.stroke(); ctx.restore();
    arrow(ctx, p1[0], p1[1], p1[0] + L * t1[0], p1[1] + L * t1[1], c.fa, 2.4, 9); arrow(ctx, p2[0], p2[1], p2[0] + L * t2[0], p2[1] + L * t2[1], c.fa, 2.4, 9);
    // 오른쪽 아래에 두 T를 한 점에서 / both T's from one point at the lower right
    const q = [w - L - 14, h - 22];
    arrow(ctx, q[0], q[1], q[0] + L * t1[0], q[1] + L * t1[1], c.fa, 2.4, 9); arrow(ctx, q[0], q[1], q[0] + L * t2[0], q[1] + L * t2[1], c.fa, 2.4, 9);
    line(ctx, [[q[0] + L * t1[0], q[1] + L * t1[1]], [q[0] + L * t2[0], q[1] + L * t2[1]]], c.fa, 1.6, [4, 3]);
    txt(ctx, "ΔT", (q[0] * 2 + L * (t1[0] + t2[0])) / 2 - 22, (q[1] * 2 + L * (t1[1] + t2[1])) / 2 + 2, { color: c.fa, size: 12, w: "700", halo: c.bg });
    txt(ctx, "|T| = 1", w - 8, 18, { color: c.fa, size: 12, w: "700", align: "right" });
  });
  fig("d4c", HS, (ctx, w, h, c) => {
    const cy = h * 0.55, s = Math.min(w / 6.4, h / 4.6);
    [[1, w * 0.27, "κ = 1"], [2, w * 0.66, "κ = 1/2"]].forEach(([R, cx, lab]) => {
      ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R * s, 0, TAU); ctx.stroke(); ctx.restore();
      line(ctx, [[cx, cy], [cx + R * s, cy]], c.muted, 1.2, [4, 3]); txt(ctx, "R = " + R, cx + R * s / 2, cy - 6, { color: c.muted, size: 11, align: "center" });
      txt(ctx, lab, cx, cy + R * s + 16, { color: c.fa, size: 12, w: "700", align: "center", halo: c.bg });
    });
  });
})();

/* ---------- §4 osculating circle (2D) / the osculating circle (2D) ---------- */
(function () {
  const CRV = {
    parab: { r: t => [t, t * t], r1: t => [1, 2 * t], r2: () => [0, 2], a: -2, b: 2, box: [-2.6, 2.6, -0.8, 4.4] },
    ellip: { r: t => [2 * Math.cos(t), Math.sin(t)], r1: t => [-2 * Math.sin(t), Math.cos(t)], r2: t => [-2 * Math.cos(t), -Math.sin(t)], a: 0, b: TAU, box: [-2.7, 2.7, -1.9, 1.9] },
    sine: { r: t => [t, Math.sin(t)], r1: t => [1, Math.cos(t)], r2: t => [0, -Math.sin(t)], a: 0, b: TAU, box: [-0.4, 6.7, -1.9, 1.9] }
  };
  let key = "parab", s = 0.7;
  const tOf = () => CRV[key].a + (CRV[key].b - CRV[key].a) * s;
  // 부호 있는 κ: 왼쪽으로 돌면 + / signed κ: positive when turning left
  const kap = (C, t) => { const p = C.r1(t), q = C.r2(t), sp = Math.hypot(p[0], p[1]); return (p[0] * q[1] - p[1] * q[0]) / (sp * sp * sp); };
  const f = fig("cv4", HR, (ctx, w, h, c) => {
    const C = CRV[key], [x0, x1, y0, y1] = C.box, sc = Math.min((w - 16) / (x1 - x0), (h - 16) / (y1 - y0));
    const ox = (w - sc * (x1 - x0)) / 2 - sc * x0, oy = (h + sc * (y1 - y0)) / 2 + sc * y0;
    const X = x => ox + sc * x, Y = y => oy - sc * y;
    line(ctx, [[X(x0), Y(0)], [X(x1), Y(0)]], c.line, 1); line(ctx, [[X(0), Y(y0)], [X(0), Y(y1)]], c.line, 1);
    line(ctx, samp(t => [...C.r(t), 0], C.a, C.b, 300).map(p => [X(p[0]), Y(p[1])]), c.ink, 2.4);
    const t = tOf(), p = C.r(t), d = C.r1(t), sp = Math.hypot(d[0], d[1]), T = [d[0] / sp, d[1] / sp], k = kap(C, t);
    const N = k >= 0 ? [-T[1], T[0]] : [T[1], -T[0]], ak = Math.abs(k);
    if (ak > 1e-3) {
      const rho = 1 / ak, cc = [p[0] + N[0] * rho, p[1] + N[1] * rho];
      ctx.save(); ctx.strokeStyle = c.miss; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(X(cc[0]), Y(cc[1]), rho * sc, 0, TAU); ctx.stroke(); ctx.restore();
      line(ctx, [[X(p[0]), Y(p[1])], [X(cc[0]), Y(cc[1])]], c.miss, 1.2);
      dot(ctx, X(cc[0]), Y(cc[1]), 4, c.miss);
    }
    const L = 48;
    arrow(ctx, X(p[0]), Y(p[1]), X(p[0]) + L * T[0], Y(p[1]) - L * T[1], c.fa, 2.8, 10);
    arrow(ctx, X(p[0]), Y(p[1]), X(p[0]) + L * N[0], Y(p[1]) - L * N[1], c.vio, 2.8, 10);
    txt(ctx, "T", X(p[0]) + (L + 10) * T[0] - 4, Y(p[1]) - (L + 10) * T[1] + 4, { color: c.fa, size: 13, bold: true, halo: c.bg });
    txt(ctx, "N", X(p[0]) + (L + 12) * N[0] - 4, Y(p[1]) - (L + 12) * N[1] + 4, { color: c.vio, size: 13, bold: true, halo: c.bg });
    dot(ctx, X(p[0]), Y(p[1]), 5.5, c.ink, c.bg);
  });
  const g = fig("cv4g", HR, (ctx, w, h, c) => {
    const C = CRV[key], N = 300, ts = Array.from({ length: N + 1 }, (_, i) => C.a + (C.b - C.a) * i / N), ks = ts.map(t => Math.abs(kap(C, t)));
    const hi = Math.max(...ks) * 1.1, box = { l: 44, t: 22, w: w - 58, h: h - 62 };
    const A = axes(ctx, c, box, [C.a, C.b], [0, hi], { xt: key === "parab" ? [-2, -1, 0, 1, 2] : [[0, "0"], [Math.PI, "π"], [TAU, "2π"]], yt: [0, hi / 2.2, hi / 1.1].map(v => [v, fx(v, 2)]), xlabel: key === "parab" ? "x" : "t", ylabel: "κ" });
    line(ctx, ts.map((t, i) => [A.X(t), A.Y(ks[i])]), c.miss, 2.4);
    const t = tOf(); line(ctx, [[A.X(t), box.t], [A.X(t), box.t + box.h]], c.muted, 1, [3, 3]);
    dot(ctx, A.X(t), A.Y(Math.abs(kap(C, t))), 5, c.miss, c.bg);
  });
  const sl = document.getElementById("i4t");
  function upd() {
    const C = CRV[key], t = tOf(), k = Math.abs(kap(C, t)), p = C.r(t);
    sl.value = Math.round(s * 1000); setText("o4t", fx(t, 2));
    const d = C.r1(t), sp = Math.hypot(d[0], d[1]), T = [d[0] / sp, d[1] / sp], ks = kap(C, t), N = ks >= 0 ? [-T[1], T[0]] : [T[1], -T[0]];
    const cc = k > 1e-3 ? [p[0] + N[0] / k, p[1] + N[1] / k] : null;
    setText("r4", tr(
      `점 (${fx(p[0], 3)}, ${fx(p[1], 3)}) · κ${eqT(k, 4)}${fx(k, 4)} · ρ = 1/κ = ${k > 1e-3 ? fx(1 / k, 3) : "∞ (직선처럼)"}` + (cc ? `\n접촉원 중심 (${fx(cc[0], 3)}, ${fx(cc[1], 3)}) = 점 + N/κ` : "\nκ = 0: osculating circle이 직선이 됨 (변곡점)"),
      `point (${fx(p[0], 3)}, ${fx(p[1], 3)}) · κ${eqT(k, 4)}${fx(k, 4)} · ρ = 1/κ = ${k > 1e-3 ? fx(1 / k, 3) : "∞ (like a line)"}` + (cc ? `\nosculating circle centre (${fx(cc[0], 3)}, ${fx(cc[1], 3)}) = point + N/κ` : "\nκ = 0: the osculating circle becomes a line (inflection point)")));
    paint(f); paint(g);
  }
  const A = anim(f, dt => { s += dt / 9; if (s > 1) s -= 1; upd(); return true; });
  const pb = document.getElementById("b4p");
  pb.addEventListener("click", () => { if (A.playing) { A.pause(); pb.textContent = "▶"; } else { A.play(); pb.textContent = "❚❚"; } });
  bindSeg("i4c", v => { key = v; s = v === "parab" ? 0.7 : v === "ellip" ? 0.02 : 0.25; upd(); });
  sl.addEventListener("input", () => { s = +sl.value / 1000; upd(); });
  upd();
})();

/* ---------- §4 유도 그림: κ = |r′ × r″| / |r′|³ / derivation figure ---------- */
(function () {
  const t0 = 1, P = CU.r(t0), k = 0.26;
  const r1 = CU.r1(t0), r2 = CU.r2(t0);              // ⟨1,2,2⟩, ⟨0,2,4⟩
  const T = V3.unit(r1), N = V3.mul([-2, -1, 2], 1 / 3);  // tools/ch05_numbers.py
  const A1 = V3.add(P, V3.mul(r1, k)), A2 = V3.add(P, V3.mul(r2, k)), Tt = V3.add(P, V3.mul(T, 4 * k));   // r″의 T component 끝 / end of r″'s T component
  const opt = { az: -38, el: 24, range: 1.12, center: [0.95, 1.3, 1.1], hint: false };
  const base = (S, c) => { S.curve(samp(CU.r, 0.25, 1.55, 160), { color: c.ink, lw: 2 }); S.point(P, { r: 4.5, fill: c.ink, bias: 0.5 }); };
  const fa = fig3("d4d", HS, (S, c) => {
    base(S, c); S.arrow(P, A1, { color: c.fa, lw: 3, head: 10, bias: 0.5 }); S.label(A1, "r′ = s′T", { color: c.fa, size: 12.5, w: "700" });
  }, opt);
  const fb = fig3("d4e", HS, (S, c) => {
    base(S, c);
    S.arrow(P, A1, { color: c.fa, lw: 2, head: 8, alpha: 0.4, bias: 0.4 });
    S.arrow(P, Tt, { color: c.fa, lw: 2.4, head: 9, dash: [5, 4], bias: 0.5 });
    S.arrow(Tt, A2, { color: c.vio, lw: 2.4, head: 9, dash: [5, 4], bias: 0.5 });
    S.arrow(P, V3.add(P, V3.mul(N, 2 * k)), { color: c.vio, lw: 3, head: 10, bias: 0.5 });
    S.arrow(P, A2, { color: c.ink, lw: 3, head: 11, bias: 0.6 });
    S.label(A2, "r″", { color: c.ink, bold: true, size: 13 });
    S.label(Tt, "s″T", { color: c.fa, size: 12, dx: 8, dy: 12 });
    S.label(V3.add(P, V3.mul(N, 2 * k)), "κs′²N", { color: c.vio, size: 12, dx: -8, dy: -6, align: "right" });
  }, opt);
  const fc = fig3("d4f", HS, (S, c) => {
    base(S, c);
    S.poly([P, A1, V3.add(A1, V3.sub(A2, P)), A2], { fill: c.ok, alpha: 0.22, shade: false, bias: 0.3 });
    S.arrow(P, A1, { color: c.fa, lw: 3, head: 10, bias: 0.5 });
    S.arrow(P, A2, { color: c.ink, lw: 2.6, head: 10, bias: 0.5 });
    S.seg(V3.add(P, V3.mul(T, V3.dot(V3.sub(A2, P), T))), A2, { color: c.vio, lw: 3, bias: 0.6 });
    rightMark(S, c, V3.add(P, V3.mul(T, V3.dot(V3.sub(A2, P), T))), V3.mul(T, -1), V3.unit(V3.sub(A2, V3.add(P, V3.mul(T, V3.dot(V3.sub(A2, P), T))))), 0.08, c.vio);
    S.label(A1, "r′", { color: c.fa, bold: true, size: 13 });
    S.label(A2, "r″", { color: c.ink, bold: true, size: 13 });
    S.text2d(S.v.w - 8, S.v.h - 10, tr("넓이 = 밑변 × 높이", "area = base × height"), { color: c.ok, size: 11.5, w: "700", align: "right" });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §5 TNB frame / the TNB frame ---------- */
(function () {
  let key = "helix", s = 0.4;   // T가 화면과 나란한 순간에서 시작 / start where T lies across the view
  const LF = { helix: 1.0, cubic: 0.45, trefoil: 0.9 };
  const tOf = () => (key === "cubic" ? -1.4 + 2.8 * s : CV[key].a + (CV[key].b - CV[key].a) * s);
  const CUw = { ...CU, a: -1.5 };
  const C = () => (key === "cubic" ? CUw : CV[key]);
  const f = fig3("cv5", H3, (S, c) => {
    const K = C(), t = tOf(), p = K.r(t), F = frame(K, t), L = LF[key];
    const ax = key === "cubic" ? { x: [-1.6, 1.9], y: [0, 2.6], z: [-2.4, 2.6] } : K.ax;
    S.axes({ ...ax, ticks: 0, color: c.line });
    S.curve(samp(K.r, K.a, K.b, 360), { color: c.ink, lw: 2 });
    S.plane(p, F.B, L * 0.95, { color: c.vio, alpha: 0.16, n: 3, edgeColor: c.vio });
    if (F.kappa > 1e-4) {
      const rho = 1 / F.kappa, cc = V3.add(p, V3.mul(F.N, rho));
      if (rho < 8) S.curve(samp(u => V3.add(cc, V3.add(V3.mul(F.N, -rho * Math.cos(u)), V3.mul(F.T, rho * Math.sin(u)))), 0, TAU, 120), { color: c.miss, lw: 1.8, dash: [6, 4], bias: 0.2 });
    }
    S.arrow(p, V3.add(p, V3.mul(F.T, L)), { color: c.fa, lw: 3, head: 11, bias: 0.6 });
    S.arrow(p, V3.add(p, V3.mul(F.N, L)), { color: c.vio, lw: 3, head: 11, bias: 0.6 });
    S.arrow(p, V3.add(p, V3.mul(F.B, L)), { color: c.ok, lw: 3, head: 11, bias: 0.6 });
    S.label(V3.add(p, V3.mul(F.T, L)), "T", { color: c.fa, bold: true, size: 14 });
    S.label(V3.add(p, V3.mul(F.N, L)), "N", { color: c.vio, bold: true, size: 14 });
    S.label(V3.add(p, V3.mul(F.B, L)), "B", { color: c.ok, bold: true, size: 14 });
    S.point(p, { r: 5.5, fill: c.ink, bias: 0.7 });
  }, { az: -35, el: 22, range: HX.range, center: HX.center });
  const sl = document.getElementById("i5t");
  function upd() {
    const K = C(), t = tOf(), F = frame(K, t);
    sl.value = Math.round(s * 1000); setText("o5t", fx(t, 2));
    setText("r5", `t${eqT(t, 3)}${fx(t, 3)} · κ${eqT(F.kappa, 4)}${fx(F.kappa, 4)} · ρ = ${F.kappa > 1e-4 ? fx(1 / F.kappa, 3) : "∞"}\nT = ${vtx(F.T)}\nN = ${vtx(F.N)}\nB = ${vtx(F.B)}`);
  }
  const A = anim(f, dt => { s += dt / 12; if (s > 1) s -= 1; upd(); return true; });
  const pb = document.getElementById("b5p");
  pb.addEventListener("click", () => { if (A.playing) { A.pause(); pb.textContent = "▶"; } else { A.play(); pb.textContent = "❚❚"; } });
  bindSeg("i5c", v => {
    key = v;
    const cam = v === "cubic" ? { range: 2.3, center: [0.2, 1.2, 0] } : { range: CV[v].range, center: CV[v].center };
    f.view.range = cam.range; f.view.center = cam.center; if (v === "cubic") s = 0.86; upd(); f.repaint();
  });
  sl.addEventListener("input", () => { s = +sl.value / 1000; upd(); f.repaint(); });
  upd();
})();

/* ---------- §6 굽은 길의 차: a = a_T T + a_N N / a car on a bend ---------- */
(function () {
  const Ax = 150, By = 90, MU_G = 0.8 * 9.8;   // 타원 경주로 (m), 마찰 한계 / elliptical track (m), friction limit
  let th = 0, v = 20, aT = 0;
  const f = fig("cv6", w => Math.round(Math.min(440, Math.max(280, w * 0.62))), (ctx, w, h, c) => {
    const sc = Math.min((w - 20) / (2 * Ax + 40), (h - 20) / (2 * By + 40)), cx = w / 2, cy = h / 2;
    const X = x => cx + sc * x, Y = y => cy - sc * y;
    const P = t => [Ax * Math.cos(t), By * Math.sin(t)];
    // 길 / the road
    line(ctx, samp(t => [...P(t), 0], 0, TAU, 240).map(p => [X(p[0]), Y(p[1])]), c.line, Math.max(8, 10 * sc));
    line(ctx, samp(t => [...P(t), 0], 0, TAU, 240).map(p => [X(p[0]), Y(p[1])]), c.muted, 1.2, [8, 8]);
    const t = th * Math.PI / 180, p = P(t), d = [-Ax * Math.sin(t), By * Math.cos(t)], sp = Math.hypot(...d), T = [d[0] / sp, d[1] / sp], N = [-T[1], T[0]];
    const kap = Ax * By / Math.pow(Ax * Ax * Math.sin(t) ** 2 + By * By * Math.cos(t) ** 2, 1.5), rho = 1 / kap, aN = kap * v * v;
    const cc = [p[0] + N[0] * rho, p[1] + N[1] * rho];
    ctx.save(); ctx.strokeStyle = c.miss; ctx.lineWidth = 1.6; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(X(cc[0]), Y(cc[1]), rho * sc, 0, TAU); ctx.stroke(); ctx.restore();
    dot(ctx, X(cc[0]), Y(cc[1]), 3.5, c.miss);
    // 차 / the car
    const px = X(p[0]), py = Y(p[1]), ang = Math.atan2(-T[1], T[0]);
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.fillStyle = c.ink; ctx.fillRect(-11, -6, 22, 12); ctx.fillStyle = c.bg; ctx.fillRect(3, -4, 5, 8); ctx.restore();
    // 마찰 원과 가속도 / friction circle and accelerations
    const k = 12;   // px per m/s²
    ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(px, py, MU_G * k, 0, TAU); ctx.stroke(); ctx.restore();
    const at = [T[0] * aT, T[1] * aT], an = [N[0] * aN, N[1] * aN], tot = [at[0] + an[0], at[1] + an[1]], skid = Math.hypot(...tot) > MU_G;
    // 전체 a를 먼저 굵고 옅게, 그 위에 두 component / the total a first, thick and pale, then the two components on top
    arrow(ctx, px, py, px + k * tot[0], py - k * tot[1], skid ? c.fa : c.ink, 6, 14);
    if (Math.abs(aT) > 0.05) arrow(ctx, px, py, px + k * at[0], py - k * at[1], c.fa, 2.6, 10);
    arrow(ctx, px, py, px + k * an[0], py - k * an[1], c.vio, 2.6, 10);
    if (Math.abs(aT) > 0.05) txt(ctx, "a_T", px + k * at[0] + 6, py - k * at[1] - 4, { color: c.fa, size: 12, w: "700", halo: c.bg });
    txt(ctx, "a_N", px + k * an[0] * 0.55, py - k * an[1] * 0.55 - 10, { color: c.vio, size: 12, w: "700", halo: c.bg });
    txt(ctx, "a", px + k * tot[0] - 6, py - k * tot[1] + 18, { color: skid ? c.fa : c.ink, size: 13, bold: true, halo: c.bg });
    txt(ctx, "ρ" + eqT(rho, 1) + fx(rho, 1) + " m", 10, 18, { color: c.miss, size: 12, w: "700" });
    txt(ctx, tr("회색 점선 원 = 마찰 한계 0.8 g", "grey dashed circle = friction limit 0.8 g"), w - 10, h - 10, { color: c.muted, size: 11, align: "right" });
  });
  function upd() {
    const t = th * Math.PI / 180, kap = Ax * By / Math.pow(Ax * Ax * Math.sin(t) ** 2 + By * By * Math.cos(t) ** 2, 1.5), rho = 1 / kap, aN = v * v / rho, tot = Math.hypot(aN, aT);
    setText("r6", tr(
      `ρ${eqT(rho, 1)}${fx(rho, 1)} m · 속력 ${fx(v, 1)} m/s (${fx(v * 3.6, 0)} km/h) · a_N = v²/ρ${eqT(aN, 2)}${fx(aN, 2)} m/s² · a_T${eqT(aT, 1)}${fx(aT, 1)} m/s²\n|a| = √(a_T² + a_N²)${eqT(tot, 2)}${fx(tot, 2)} m/s²${eqT(tot / 9.8, 2)}${fx(tot / 9.8, 2)} g` + (tot > MU_G ? "\n⚠ 마찰 한계 (7.84 m/s²)를 넘음: 미끄러짐" : "\n마찰 한계 안 (7.84 m/s²)"),
      `ρ${eqT(rho, 1)}${fx(rho, 1)} m · speed ${fx(v, 1)} m/s (${fx(v * 3.6, 0)} km/h) · a_N = v²/ρ${eqT(aN, 2)}${fx(aN, 2)} m/s² · a_T${eqT(aT, 1)}${fx(aT, 1)} m/s²\n|a| = √(a_T² + a_N²)${eqT(tot, 2)}${fx(tot, 2)} m/s²${eqT(tot / 9.8, 2)}${fx(tot / 9.8, 2)} g` + (tot > MU_G ? "\n⚠ beyond the friction limit (7.84 m/s²): skid" : "\nwithin the friction limit (7.84 m/s²)")));
    paint(f);
  }
  bindRange("i6p", "o6p", v2 => v2 + "°", v2 => { th = v2; upd(); });
  bindRange("i6v", "o6v", v2 => fx(v2, 1) + " m/s", v2 => { v = v2; upd(); });
  bindRange("i6a", "o6a", v2 => fx(v2, 1) + " m/s²", v2 => { aT = v2; upd(); });
  upd();
})();
