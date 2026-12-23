/* 4장 vector 함수와 운동: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 4, Vector Functions and Motion: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: x component = 주황 (c.miss), y = 초록 (c.ok), z = 파랑 (c.sig); 위치 r·곡선 = 검정 (c.ink),
   속도 r′ = v = 빨강 (c.fa), 가속도 a = 보라 (c.vio) / position r and curves = black, velocity = red, acceleration = violet */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HR = w => Math.round(Math.min(430, Math.max(280, w * 0.92)));   // 두 칸짜리 그림 높이 / height of a half-width figure
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const TAU = 2 * Math.PI;
const pt = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };

/* p에서 vector v만큼 세 걸음 (x 주황 → y 초록 → z 파랑) / three walks by v starting at p (x orange → y green → z blue) */
function walks(S, c, p, v, o = {}) {
  const b = V3.add(p, [v[0], 0, 0]), d = V3.add(b, [0, v[1], 0]), e = V3.add(d, [0, 0, v[2]]);
  const lw = o.lw || 2.4, head = o.head || 9, al = o.alpha;
  if (Math.abs(v[0]) > 1e-9) S.arrow(p, b, { color: c.miss, lw, head, alpha: al, bias: o.bias });
  if (Math.abs(v[1]) > 1e-9) S.arrow(b, d, { color: c.ok, lw, head, alpha: al, bias: o.bias });
  if (Math.abs(v[2]) > 1e-9) S.arrow(d, e, { color: c.sig, lw, head, alpha: al, bias: o.bias });
}
/* 직각 표시 / right-angle mark at q between unit directions u and v (size s) */
function rightMark(S, c, q, u, v, s, color) {
  S.curve([V3.add(q, V3.mul(u, s)), V3.add(V3.add(q, V3.mul(u, s)), V3.mul(v, s)), V3.add(q, V3.mul(v, s))], { color: color || c.muted, lw: 1.3, bias: 0.05 });
}
/* 곡선의 점들 / sample points of a curve */
const samp = (r, a, b, n = 240) => Array.from({ length: n + 1 }, (_, i) => r(a + (b - a) * i / n));
/* 수치 derivative (그림용) / numerical derivatives (for drawing) */
const d1 = (r, t, h = 1e-4) => { const p = r(t + h), q = r(t - h); return [0, 1, 2].map(k => (p[k] - q[k]) / (2 * h)); };
/* 화면에 쓰는 vector / a vector as text */
const vtx = (v, d = 3) => vecStr(v, d);

/* 곡선 모음: r(t), 범위, 카메라 / curve library: r(t), range, camera */
const CURVES = {
  helix: { r: t => [2 * Math.cos(t), 2 * Math.sin(t), 0.5 * t], dr: t => [-2 * Math.sin(t), 2 * Math.cos(t), 0.5], a: 0, b: 4 * Math.PI,
    f: "⟨2cos t, 2sin t, 0.5t⟩", ax: { x: [-2.6, 3], y: [-2.6, 3], z: [0, 6.9] }, center: [0, 0, 3.1], range: 4.2, tt: [[0, "0"], [Math.PI, "π"], [2 * Math.PI, "2π"], [3 * Math.PI, "3π"], [4 * Math.PI, "4π"]] },
  ellipse: { r: t => [Math.cos(t), Math.sin(t), 2 - Math.sin(t)], dr: t => [-Math.sin(t), Math.cos(t), -Math.cos(t)], a: 0, b: TAU,
    f: "⟨cos t, sin t, 2 − sin t⟩", ax: { x: [-1.5, 1.8], y: [-1.5, 1.8], z: [0, 3.5] }, center: [0, 0, 1.6], range: 2.3, tt: [[0, "0"], [Math.PI / 2, "π/2"], [Math.PI, "π"], [1.5 * Math.PI, "3π/2"], [TAU, "2π"]] },
  cubic: { r: t => [t, t * t, t * t * t], dr: t => [1, 2 * t, 3 * t * t], a: -1.5, b: 1.5,
    f: "⟨t, t², t³⟩", ax: { x: [-1.8, 2], y: [0, 2.6], z: [-3.4, 3.6] }, center: [0, 1, 0], range: 3.4, tt: [[-1.5, "−1.5"], [-1, "−1"], [0, "0"], [1, "1"], [1.5, "1.5"]] },
  trefoil: { r: t => [(2 + Math.cos(3 * t)) * Math.cos(2 * t), (2 + Math.cos(3 * t)) * Math.sin(2 * t), Math.sin(3 * t)], a: 0, b: TAU,
    f: "⟨(2 + cos 3t) cos 2t, (2 + cos 3t) sin 2t, sin 3t⟩", ax: { x: [-3.4, 3.8], y: [-3.4, 3.8], z: [-1.6, 2] }, center: [0, 0, 0], range: 3.5, tt: [[0, "0"], [Math.PI / 2, "π/2"], [Math.PI, "π"], [1.5 * Math.PI, "3π/2"], [TAU, "2π"]] }
};
CURVES.trefoil.dr = t => d1(CURVES.trefoil.r, t);

/* ---------- §1 곡선 tracker / curve tracer ---------- */
(function () {
  let key = "helix", s = 0.12;   // s = 0..1 (곡선 범위 안의 비율 / fraction of the parameter range)
  const C = () => CURVES[key], tOf = () => C().a + (C().b - C().a) * s;
  const f = fig3("cv1", HR, (S, c) => {
    const cv = C(), t = tOf(), p = cv.r(t);
    S.axes({ ...cv.ax, ticks: 1, labels: v => v % 2 === 0 });
    S.curve(samp(cv.r, cv.a, cv.b, 360), { color: c.ink, lw: 2.2 });
    S.arrow(O3, p, { color: c.muted, lw: 1.4, head: 9, dash: [5, 4] });
    walks(S, c, O3, p, { lw: 1.5, head: 7, alpha: 0.8 });
    S.point(p, { r: 6.5, fill: c.ink });
    S.label(p, "r(t)", { color: c.ink, size: 13, w: "700" });
  }, { az: -35, el: 20, range: 4.2, center: [0, 0, 3.1] });
  const g = fig("cv1g", HR, (ctx, w, h, c) => {
    const cv = C(), t = tOf(), N = 300, ts = Array.from({ length: N + 1 }, (_, i) => cv.a + (cv.b - cv.a) * i / N), P = ts.map(cv.r);
    const cols = [c.miss, c.ok, c.sig], names = ["x(t)", "y(t)", "z(t)"], ph = (h - 26) / 3;
    for (let k = 0; k < 3; k++) {
      const vals = P.map(p => p[k]); let lo = Math.min(...vals), hi = Math.max(...vals);
      if (hi - lo < 1e-6) { lo -= 1; hi += 1; }
      const pad = (hi - lo) * 0.14, box = { l: 46, t: 6 + k * ph + 4, w: w - 58, h: ph - 20 };
      const yt = [lo, hi].map(v => [v, fx(v, 1)]);
      const A = axes(ctx, c, box, [cv.a, cv.b], [lo - pad, hi + pad], { xt: cv.tt.map(q => (k === 2 ? q : [q[0], ""])), yt });
      line(ctx, P.map((p, i) => [A.X(ts[i]), A.Y(p[k])]), cols[k], 2.2);
      const x = A.X(t); line(ctx, [[x, box.t], [x, box.t + box.h]], c.muted, 1, [3, 3]);
      dot(ctx, x, A.Y(cv.r(t)[k]), 5, cols[k], c.bg);
      txt(ctx, names[k], box.l + 8, box.t + 13, { color: cols[k], size: 12.5, w: "700", halo: c.bg });
    }
    txt(ctx, "t", w - 10, h - 6, { color: c.muted, size: 12, it: true, align: "right" });
  });
  const sl = document.getElementById("i1t");
  function upd() {
    const cv = C(), t = tOf(), p = cv.r(t);
    sl.value = Math.round(s * 1000); setText("o1t", fx(t, 2));
    setText("r1", `r(t) = ${cv.f}\nt${eqT(t, 3)}${fx(t, 3)} → r(t) = ⟨${p.map(v => fx(v, 3)).join(", ")}⟩`);
    g.repaint ? g.repaint() : paint(g);
  }
  const A = anim(f, dt => { s += dt / 9; if (s > 1) s -= 1; upd(); return true; });
  const pb = document.getElementById("b1p");
  pb.addEventListener("click", () => { if (A.playing) { A.pause(); pb.textContent = "▶"; } else { A.play(); pb.textContent = "❚❚"; } });
  bindSeg("i1c", v => { key = v; const cv = C(); f.view.range = cv.range; f.view.center = cv.center; upd(); f.repaint(); });
  sl.addEventListener("input", () => { s = +sl.value / 1000; upd(); f.repaint(); });
  upd();
})();

/* ---------- §2 limit: 세 걸음이 함께 줄어든다 / limits: the three walks shrink together ---------- */
(function () {
  const r = t => (Math.abs(t) < 1e-9 ? [1, 0, 1] : [Math.sin(t) / t, (1 - Math.cos(t)) / t, (Math.exp(t) - 1) / t]);
  const L = [1, 0, 1];
  let t = 0.5;
  const f = fig3("cv2", H3, (S, c) => {
    S.axes({ x: [0, 1.45], y: [-0.85, 0.9], z: [0, 2.55], ticks: 0.5, labels: v => Math.abs(v - Math.round(v)) < 1e-9 });
    S.curve(samp(r, -1.5, -0.004, 160), { color: c.ink, lw: 2.2 }); S.curve(samp(r, 0.004, 1.5, 160), { color: c.ink, lw: 2.2 });
    const p = r(t), d = V3.sub(p, L), rr = V3.len(d);
    // 거리 |r − L|를 반지름으로 하는 공: t → 0이면 줄어든다 / the ball of radius |r − L| shrinks as t → 0
    S.psurf((u, v) => V3.add(L, [rr * Math.sin(u) * Math.cos(v), rr * Math.sin(u) * Math.sin(v), rr * Math.cos(u)]), [0, Math.PI], [0, TAU], { nu: 10, nv: 20, color: c.fa, alpha: 0.08, mesh: 0, shade: false });
    walks(S, c, L, d, { lw: 2.6, head: 9, bias: 0.05 });
    S.seg(L, p, { color: c.fa, lw: 1.4, dash: [4, 3], bias: 0.05 });
    S.point(L, { r: 6, fill: c.bg, stroke: c.ink, ring: true, bias: 0.1 });
    S.label(L, "L = (1, 0, 1)", { color: c.ink, dx: -12, dy: 22, size: 12.5, align: "right" });
    S.point(p, { r: 6, fill: c.fa, bias: 0.1 });
    S.label(p, `r(${fx(t, 2)})`, { color: c.fa, size: 12.5, w: "700" });
  }, { az: -55, el: 18, range: 1.05, center: [0.85, 0.05, 1.12] });
  const sl = document.getElementById("i2t");
  function upd() {
    const p = r(t), d = V3.sub(p, L).map(Math.abs), dist = Math.hypot(...d);
    sl.value = t; setText("o2t", fx(t, 3));
    setText("r2", tr(
      `t${eqT(t, 3)}${fx(t, 3)}: r(t) = ⟨${p.map(v => fx(v, 4)).join(", ")}⟩\n|Δx|${eqT(d[0], 4)}${fx(d[0], 4)}, |Δy|${eqT(d[1], 4)}${fx(d[1], 4)}, |Δz|${eqT(d[2], 4)}${fx(d[2], 4)}\n가장 큰 걸음 ${fx(Math.max(...d), 4)} ≤ 거리 |r − L|${eqT(dist, 4)}${fx(dist, 4)} ≤ 세 걸음의 합 ${fx(d[0] + d[1] + d[2], 4)}`,
      `t${eqT(t, 3)}${fx(t, 3)}: r(t) = ⟨${p.map(v => fx(v, 4)).join(", ")}⟩\n|Δx|${eqT(d[0], 4)}${fx(d[0], 4)}, |Δy|${eqT(d[1], 4)}${fx(d[1], 4)}, |Δz|${eqT(d[2], 4)}${fx(d[2], 4)}\nlargest walk ${fx(Math.max(...d), 4)} ≤ distance |r − L|${eqT(dist, 4)}${fx(dist, 4)} ≤ sum of walks ${fx(d[0] + d[1] + d[2], 4)}`));
  }
  const A = anim(f, dt => { t *= Math.pow(0.35, dt); if (Math.abs(t) < 0.004) { t = Math.sign(t) * 0.004; upd(); return false; } upd(); return true; });
  document.getElementById("b2a").addEventListener("click", () => { if (Math.abs(t) < 0.01) t = 1.2; A.play(); });
  sl.addEventListener("input", () => { t = +sl.value; if (Math.abs(t) < 0.004) t = 0.004 * (t < 0 ? -1 : 1); upd(); f.repaint(); });
  upd();
})();

/* ---------- §3 유도 그림: secant → tangent / derivation figure: secant → tangent ---------- */
(function () {
  const cv = CURVES.helix, t0 = Math.PI / 3, P = cv.r(t0), R1 = cv.r(t0 + 1), R5 = cv.r(t0 + 0.5), D = cv.dr(t0);
  const arc = samp(cv.r, t0 - 1.1, t0 + 1.5, 90);
  const opt = { az: 58, el: 30, range: 1.75, center: [0.15, 1.55, 0.85], hint: false };
  const base = (S, c) => { S.curve(arc, { color: c.ink, lw: 2 }); S.point(P, { r: 4.5, fill: c.ink }); S.label(P, "r(t)", { color: c.ink, dx: 4, dy: 18, size: 12 }); };
  const fa = fig3("d3a", HS, (S, c) => {
    base(S, c);
    S.point(R1, { r: 4.5, fill: c.ink }); S.label(R1, "r(t + h)", { color: c.ink, dx: -8, dy: -10, size: 12, align: "right" });
    walks(S, c, P, V3.sub(R1, P), { lw: 2, head: 8, alpha: 0.85 });
    S.arrow(P, R1, { color: c.fa, lw: 2.6, head: 10, dash: [6, 4] });
    S.label(V3.lerp(P, R1, 0.5), "Δr", { color: c.fa, dx: -6, dy: -10, size: 13, bold: true });
  }, opt);
  const fb = fig3("d3b", HS, (S, c) => {
    base(S, c);
    S.point(R5, { r: 3.5, fill: c.muted });
    S.arrow(P, V3.add(P, V3.sub(R1, P)), { color: c.fa, lw: 2.2, head: 9, alpha: 0.4 });
    S.arrow(P, V3.add(P, V3.mul(V3.sub(R5, P), 2)), { color: c.fa, lw: 2.8, head: 10 });
    S.label(V3.add(P, V3.sub(R1, P)), "h = 1", { color: c.fa, dx: -6, dy: -10, size: 11, align: "right" });
    S.label(V3.add(P, V3.mul(V3.sub(R5, P), 2)), "h = 0.5", { color: c.fa, dx: 6, dy: -4, size: 11 });
  }, opt);
  const fc = fig3("d3c", HS, (S, c) => {
    base(S, c);
    S.curve([V3.add(P, V3.mul(D, -0.6)), V3.add(P, V3.mul(D, 1.25))], { color: c.muted, lw: 1.3, dash: [5, 4] });
    const R01 = cv.r(t0 + 0.1);
    S.arrow(P, V3.add(P, V3.mul(V3.sub(R01, P), 10)), { color: c.fa, lw: 2, head: 8, alpha: 0.35 });
    S.arrow(P, V3.add(P, D), { color: c.fa, lw: 3.4, head: 12 });
    S.label(V3.add(P, D), "r′(t)", { color: c.fa, size: 13, w: "700" });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §3 h를 줄이며 secant → tangent / shrinking h: secant → tangent ---------- */
(function () {
  let key = "helix", s = 0.2, lh = 0;   // h = 10^lh
  const C = () => CURVES[key], tOf = () => (key === "helix" ? 0.3 + (2 * Math.PI - 0.6) * s : -1.2 + 2.0 * s);
  // twisted cubic은 h가 크면 r(t + h)가 그림 밖으로 나가므로 h ≤ 0.6 / for the twisted cubic a large h throws r(t + h) off the picture, so h ≤ 0.6
  const hOf = () => (key === "cubic" ? Math.min(Math.pow(10, lh), 0.6) : Math.pow(10, lh));
  const f = fig3("cv3", H3, (S, c) => {
    const cv = C(), t = tOf(), h = hOf(), P = cv.r(t), Q = cv.r(t + h), D = cv.dr(t), sec = V3.mul(V3.sub(Q, P), 1 / h);
    S.axes({ ...cv.ax, ticks: 1, labels: v => v % 2 === 0 });
    const a = key === "helix" ? 0 : -1.5, b = key === "helix" ? 2 * Math.PI + 2.2 : 1.45;
    S.curve(samp(cv.r, a, b, 300), { color: c.ink, lw: 2 });
    const Ln = V3.len(D) || 1;
    S.curve([V3.add(P, V3.mul(D, -1.4 / Ln)), V3.add(P, V3.mul(D, 2.6 / Ln))], { color: c.muted, lw: 1.3, dash: [5, 4] });
    S.seg(P, Q, { color: c.fa, lw: 1.2, alpha: 0.6 });
    S.arrow(P, V3.add(P, sec), { color: c.fa, lw: 2.6, head: 11, dash: [6, 4], alpha: 0.85 });
    S.arrow(P, V3.add(P, D), { color: c.fa, lw: 3.2, head: 12 });
    S.point(Q, { r: 4, fill: c.muted }); S.point(P, { r: 6, fill: c.ink });
    S.label(V3.add(P, sec), "Δr/h", { color: c.fa, size: 12, dx: 8, dy: -8 });
    S.label(V3.add(P, D), "r′(t)", { color: c.fa, size: 13, w: "700", dx: 8, dy: 14 });
    S.label(Q, "r(t + h)", { color: c.muted, size: 11.5, dx: -8, dy: 18, align: "right" });
    S.label(P, "r(t)", { color: c.ink, size: 12, dx: -10, dy: 18, align: "right" });
  }, { az: -35, el: 22, range: 2.6, center: [0, 0, 3.1] });
  function upd() {
    const cv = C(), t = tOf(), h = hOf(), P = cv.r(t), Q = cv.r(t + h), D = cv.dr(t), sec = V3.mul(V3.sub(Q, P), 1 / h);
    setText("o3t", fx(t, 2)); setText("o3h", fx(h, 3));
    f.view.center = V3.add(P, V3.mul(D, 0.35));   // 그림이 지금 점을 따라간다 / the view follows the current point
    setText("r3", tr(
      `t${eqT(t, 3)}${fx(t, 3)}, h${eqT(h, 3)}${fx(h, 3)}\nΔr/h = ${vtx(sec)}\nr′(t) = ${vtx(D)} (|r′|${eqT(V3.len(D), 3)}${fx(V3.len(D), 3)})\n차이 |Δr/h − r′|${eqT(V3.len(V3.sub(sec, D)), 4)}${fx(V3.len(V3.sub(sec, D)), 4)}`,
      `t${eqT(t, 3)}${fx(t, 3)}, h${eqT(h, 3)}${fx(h, 3)}\nΔr/h = ${vtx(sec)}\nr′(t) = ${vtx(D)} (|r′|${eqT(V3.len(D), 3)}${fx(V3.len(D), 3)})\ngap |Δr/h − r′|${eqT(V3.len(V3.sub(sec, D)), 4)}${fx(V3.len(V3.sub(sec, D)), 4)}`));
    f.repaint();
  }
  bindSeg("i3c", v => { key = v; f.view.range = key === "helix" ? 2.6 : 2.3; upd(); });
  bindRange("i3t", "o3t", () => fx(tOf(), 2), v => { s = v / 1000; upd(); });
  bindRange("i3h", "o3h", v => fx(Math.pow(10, v), 3), v => { lh = v; upd(); });
  upd();
})();

/* ---------- §4 유도 그림: 길이 일정 ⇒ 수직 / derivation figure: constant length ⇒ perpendicular ---------- */
const SPH = {
  r: t => { const ph = 0.45 * Math.sin(3 * t); return [2 * Math.cos(ph) * Math.cos(t), 2 * Math.cos(ph) * Math.sin(t), 2 * Math.sin(ph)]; }
};
SPH.dr = t => d1(SPH.r, t);
function sphereShell(S, c, alpha) {
  S.psurf((u, v) => [2 * Math.sin(u) * Math.cos(v), 2 * Math.sin(u) * Math.sin(v), 2 * Math.cos(u)], [0, Math.PI], [0, TAU], { nu: 12, nv: 24, color: c.sig, alpha: alpha ?? 0.07, mesh: 0, shade: false });
  S.curve(samp(t => [2 * Math.cos(t), 2 * Math.sin(t), 0], 0, TAU, 72), { color: c.muted, lw: 1, alpha: 0.5 });   // 적도 / equator
}
(function () {
  const ts = 0.75, P = SPH.r(ts), D = SPH.dr(ts), Dn = V3.mul(V3.unit(D), 1.5);
  const opt = { az: 118, el: 18, range: 2.45, center: [0, 0, 0], hint: false };   // P가 테두리 가까이 보이게 (r이 짧아지지 않게) / P near the rim so r is not foreshortened
  const fa = fig3("d4a", HS, (S, c) => {
    sphereShell(S, c);
    S.curve(samp(SPH.r, 0, TAU, 240), { color: c.ink, lw: 2 });
    [0.15, 0.75, 1.5, 2.35, 3.3, 4.4, 5.4].forEach(t => S.arrow(O3, SPH.r(t), { color: c.ink, lw: 1.4, head: 7, alpha: 0.6 }));
    S.point(O3, { r: 3.5, fill: c.ink });
    S.text2d(S.v.w - 8, 18, "|r| = 2", { color: c.ink, size: 12.5, w: "700", align: "right" });
  }, opt);
  const fb = fig3("d4b", HS, (S, c) => {
    sphereShell(S, c);
    S.curve(samp(SPH.r, 0, TAU, 240), { color: c.muted, lw: 1.5 });
    S.arrow(O3, P, { color: c.ink, lw: 2.6, head: 10 }); S.label(V3.mul(P, 0.55), "r", { color: c.ink, bold: true, size: 14, dx: -14 });
    S.arrow(P, V3.add(P, Dn), { color: c.fa, lw: 3, head: 11, bias: 1 }); S.label(V3.add(P, Dn), "r′", { color: c.fa, bold: true, size: 14 });
    S.point(P, { r: 4.5, fill: c.ink, bias: 1 });
  }, opt);
  const fc = fig3("d4c", HS, (S, c) => {
    sphereShell(S, c, 0.1);
    const n = V3.unit(P);
    S.plane(P, n, 0.9, { color: c.vio, alpha: 0.28, n: 3 });
    S.arrow(O3, P, { color: c.ink, lw: 2.6, head: 10 });
    S.arrow(P, V3.add(P, Dn), { color: c.fa, lw: 3, head: 11, bias: 1 }); S.label(V3.add(P, Dn), "r′", { color: c.fa, bold: true, size: 14 });
    rightMark(S, c, P, V3.neg(n), V3.unit(D), 0.32, c.ink);
    S.point(P, { r: 4.5, fill: c.ink, bias: 1 });
    S.label(V3.mul(P, 0.55), "r", { color: c.ink, bold: true, size: 14, dx: -14 });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §4 구 위를 도는 점: r · r′ = 0 / a point circling on a sphere: r · r′ = 0 ---------- */
(function () {
  let mode = "sphere", t = 0.6;
  const HX = CURVES.helix;
  const cur = () => (mode === "sphere" ? SPH : { r: u => HX.r(u), dr: u => HX.dr(u) });
  const f = fig3("cv4", H3, (S, c) => {
    const C = cur(), p = C.r(t), d = C.dr(t);
    S.axes({ x: [-2.6, 2.9], y: [-2.6, 2.9], z: mode === "sphere" ? [-2.6, 2.9] : [-0.5, 3.6], ticks: 1, labels: v => v % 2 === 0 });
    if (mode === "sphere") { sphereShell(S, c, 0.09); S.curve(samp(SPH.r, 0, TAU, 260), { color: c.ink, lw: 2 }); }
    else S.curve(samp(HX.r, 0, TAU, 200), { color: c.ink, lw: 2 });
    S.arrow(O3, p, { color: c.ink, lw: 2.6, head: 10 });
    S.arrow(p, V3.add(p, V3.mul(d, 0.6)), { color: c.fa, lw: 3, head: 11, bias: 1 });
    S.point(p, { r: 5.5, fill: c.ink, bias: 1 });
    S.label(V3.mul(p, 0.5), "r", { color: c.ink, bold: true, size: 14, dx: -14 });
    S.label(V3.add(p, V3.mul(d, 0.6)), "r′", { color: c.fa, bold: true, size: 14 });
  }, { az: 140, el: 20, range: 3.0, center: [0, 0, 0.2] });
  const sl = document.getElementById("i4t");
  function upd() {
    const C = cur(), p = C.r(t), d = C.dr(t), dt = V3.dot(p, d), ang = Math.acos(clamp(dt / (V3.len(p) * V3.len(d)), -1, 1)) * 180 / Math.PI;
    sl.value = Math.round(t * 100); setText("o4t", fx(t, 2));
    setText("r4", tr(
      `t${eqT(t, 2)}${fx(t, 2)} · |r|${eqT(V3.len(p), 3)}${fx(V3.len(p), 3)} · r · r′${eqT(dt, 3)}${fx(dt, 3)} · r와 r′ 사이 각 ${fx(ang, 1)}°` + (mode === "sphere" ? "\n|r|이 늘 2 → r · r′ = 0 (수직)" : "\nhelix: r · r′ = t/4" + eqT(t / 4, 3) + fx(t / 4, 3) + " → |r|이 커지는 중이라 수직이 아님"),
      `t${eqT(t, 2)}${fx(t, 2)} · |r|${eqT(V3.len(p), 3)}${fx(V3.len(p), 3)} · r · r′${eqT(dt, 3)}${fx(dt, 3)} · angle between r and r′ ${fx(ang, 1)}°` + (mode === "sphere" ? "\n|r| stays 2 → r · r′ = 0 (perpendicular)" : "\nhelix: r · r′ = t/4" + eqT(t / 4, 3) + fx(t / 4, 3) + " → |r| is growing, so not perpendicular")));
  }
  const A = anim(f, dt => { t += dt * 0.45; if (t > TAU) t -= TAU; upd(); return true; });
  const pb = document.getElementById("b4p");
  pb.addEventListener("click", () => { if (A.playing) { A.pause(); pb.textContent = "▶"; } else { A.play(); pb.textContent = "❚❚"; } });
  bindSeg("i4c", v => { mode = v; upd(); f.repaint(); });
  sl.addEventListener("input", () => { t = +sl.value / 100; upd(); f.repaint(); });
  upd();
})();

/* ---------- §5 머리-꼬리 합으로 위치 되찾기 / recovering the position tip to tail ---------- */
(function () {
  const HX = CURVES.helix, T1 = 1.5 * Math.PI, END = HX.r(T1);
  let n = 6;
  const f = fig3("cv5", H3, (S, c) => {
    S.axes({ x: [-2.6, 3], y: [-2.6, 3], z: [0, 3.3], ticks: 1, labels: v => v % 2 === 0 });
    S.curve(samp(HX.r, 0, T1, 200), { color: c.ink, lw: 2.2 });
    const dt = T1 / n; let p = HX.r(0);
    for (let k = 0; k < n; k++) {
      const q = V3.add(p, V3.mul(HX.dr(k * dt), dt));
      if (n <= 16) S.arrow(p, q, { color: c.fa, lw: 2.4, head: 9 }); else S.seg(p, q, { color: c.fa, lw: 2.2 });
      p = q;
    }
    S.point(HX.r(0), { r: 5, fill: c.ink }); S.label(HX.r(0), tr("출발 (2, 0, 0)", "start (2, 0, 0)"), { color: c.ink, size: 11.5, dx: -10, dy: 18, align: "right" });
    S.point(END, { r: 5.5, fill: c.bg, stroke: c.ink, ring: true }); S.label(END, tr("실제 끝", "true end"), { color: c.ink, size: 11.5, dx: -10, dy: 16, align: "right" });
    S.point(p, { r: 5, fill: c.fa }); S.label(p, tr("합의 끝", "sum's end"), { color: c.fa, size: 11.5, dx: 10, dy: -8 });
  }, { az: -35, el: 26, range: 2.75, center: [0, 0, 1.2] });
  function upd() {
    const dt = T1 / n; let p = HX.r(0);
    for (let k = 0; k < n; k++) p = V3.add(p, V3.mul(HX.dr(k * dt), dt));
    const err = V3.len(V3.sub(p, END));
    setText("r5", tr(
      `n = ${n}, Δt${eqT(dt, 4)}${fx(dt, 4)}\n합의 끝 ${pt(p, 4)} · 실제 끝 ${pt(END, 4)}\n오차 ${fx(err, 4)} (n을 두 배로 하면 약 절반)`,
      `n = ${n}, Δt${eqT(dt, 4)}${fx(dt, 4)}\nsum's end ${pt(p, 4)} · true end ${pt(END, 4)}\nerror ${fx(err, 4)} (about half when n doubles)`));
    f.repaint();
  }
  bindRange("i5n", "o5n", v => String(v), v => { n = v; upd(); });
  upd();
})();

/* ---------- §6 속도와 가속도 / velocity and acceleration ---------- */
(function () {
  let mode = "uni", t = 2.5;
  // 같은 helix, 시계만 다르다: u(t) = t (일정) 또는 0.12 t² (빨라짐) / same helix, different clocks: u = t or u = 0.12 t²
  const U = () => (mode === "uni" ? [t, 1, 0] : [0.12 * t * t, 0.24 * t, 0.24]);
  const R = u => [2 * Math.cos(u), 2 * Math.sin(u), 0.5 * u], R1 = u => [-2 * Math.sin(u), 2 * Math.cos(u), 0.5], R2 = u => [-2 * Math.cos(u), -2 * Math.sin(u), 0];
  const state = () => { const [u, up, upp] = U(); const v = V3.mul(R1(u), up), a = V3.add(V3.mul(R2(u), up * up), V3.mul(R1(u), upp)); return { u, p: R(u), v, a }; };
  const f = fig3("cv6", H3, (S, c) => {
    const { u, p, v, a } = state();
    S.axes({ x: [-2.6, 3], y: [-2.6, 3], z: [0, 4.6], ticks: 1, labels: q => q % 2 === 0 });
    S.curve(samp(R, 0, 8, 260), { color: c.line, lw: 1.6, bias: -50 });   // 늘 뒤에 / always behind
    S.curve(samp(R, 0, Math.max(u, 0.001), 160), { color: c.ink, lw: 2.6 });
    S.seg([0, 0, p[2]], p, { color: c.muted, lw: 1, dash: [3, 3] });
    S.point([0, 0, p[2]], { r: 3, fill: c.muted });
    if (V3.len(v) > 1e-6) { S.arrow(p, V3.add(p, V3.mul(v, 0.7)), { color: c.fa, lw: 3, head: 11, bias: 1 }); S.label(V3.add(p, V3.mul(v, 0.7)), "v", { color: c.fa, bold: true, size: 14 }); }
    if (V3.len(a) > 1e-6) { S.arrow(p, V3.add(p, V3.mul(a, 0.55)), { color: c.vio, lw: 3, head: 11, bias: 1 }); S.label(V3.add(p, V3.mul(a, 0.55)), "a", { color: c.vio, bold: true, size: 14, dx: -14 }); }
    S.point(p, { r: 6, fill: c.ink, bias: 1.2 });
  }, { az: 25, el: 22, range: 3.4, center: [0, 0, 2] });
  const sl = document.getElementById("i6t");
  function upd() {
    const { v, a } = state(), sp = V3.len(v), am = V3.len(a), va = V3.dot(v, a);
    const ang = sp > 1e-9 && am > 1e-9 ? Math.acos(clamp(va / (sp * am), -1, 1)) * 180 / Math.PI : NaN;
    sl.value = t; setText("o6t", fx(t, 2));
    setText("r6", tr(
      `t${eqT(t, 2)}${fx(t, 2)} · v = ${vtx(v)} · 속력 |v|${eqT(sp, 3)}${fx(sp, 3)}\na = ${vtx(a)} · |a|${eqT(am, 3)}${fx(am, 3)} · v · a${eqT(va, 3)}${fx(va, 3)}${isFinite(ang) ? " · v와 a 사이 " + fx(ang, 1) + "°" : ""}\n` + (mode === "uni" ? "속력 일정 → a ⟂ v, a는 수평으로 z축을 향함" : (va > 1e-9 ? "v · a > 0 → 빨라지는 중 (a에 앞쪽 component가 있음)" : "출발 순간")),
      `t${eqT(t, 2)}${fx(t, 2)} · v = ${vtx(v)} · speed |v|${eqT(sp, 3)}${fx(sp, 3)}\na = ${vtx(a)} · |a|${eqT(am, 3)}${fx(am, 3)} · v · a${eqT(va, 3)}${fx(va, 3)}${isFinite(ang) ? " · angle between v and a " + fx(ang, 1) + "°" : ""}\n` + (mode === "uni" ? "constant speed → a ⟂ v, a points horizontally at the z axis" : (va > 1e-9 ? "v · a > 0 → speeding up (a has a forward share)" : "the starting instant"))));
  }
  const A = anim(f, dt => { t += dt * 0.8; if (t > 8) t = 0; upd(); return true; });
  const pb = document.getElementById("b6p");
  pb.addEventListener("click", () => { if (A.playing) { A.pause(); pb.textContent = "▶"; } else { A.play(); pb.textContent = "❚❚"; } });
  bindSeg("i6m", v => { mode = v; upd(); f.repaint(); });
  sl.addEventListener("input", () => { t = +sl.value; upd(); f.repaint(); });
  upd();
})();

/* ---------- §7 projectile 유도 그림 (2D) / projectile derivation figure (2D) ---------- */
(function () {
  const g = 9.8, v0 = 20, al = 60 * Math.PI / 180, vx = v0 * Math.cos(al), vy = v0 * Math.sin(al), T = 2 * vy / g;
  const pos = t => [vx * t, vy * t - 0.5 * g * t * t];
  const frame = (w, h) => {   // 같은 축척 / equal scales
    const Wx = vx * T * 1.04 + 2, Wy = vy * vy / (2 * g) * 1.12 + 1.5, s = Math.min((w - 24) / Wx, (h - 26) / Wy);
    const ox = 12, oy = h - 14;
    return { X: x => ox + x * s, Y: y => oy - y * s, s };
  };
  const ground = (ctx, w, h, c, F) => { line(ctx, [[6, F.Y(0)], [w - 6, F.Y(0)]], c.muted, 1.2); };
  const path = (ctx, c, F, al2) => line(ctx, samp(tt => [...pos(tt), 0], 0, T, 80).map(p => [F.X(p[0]), F.Y(p[1])]), c.ink, 1.6, al2 ? [4, 4] : null);
  const steps = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
  fig("d7a", HS, (ctx, w, h, c) => {
    const F = frame(w, h); ground(ctx, w, h, c, F); path(ctx, c, F, true);
    [0.3, 1.2, 1.77, 2.4, 3.2].forEach(tt => { const p = pos(tt), x = F.X(p[0]), y = F.Y(p[1]); arrow(ctx, x, y, x, y + 30, c.vio, 2.4, 8); dot(ctx, x, y, 3, c.ink); });
    txt(ctx, "a = ⟨0, −g⟩", w - 8, 18, { color: c.vio, size: 12, w: "700", align: "right" });
  });
  fig("d7b", HS, (ctx, w, h, c) => {
    const F = frame(w, h), k = 2.2;   // 속도 화살표 축척 (px per m/s) / velocity arrow scale
    ground(ctx, w, h, c, F); path(ctx, c, F, true);
    [0, 0.9, 1.77, 2.65, 3.5].forEach(tt => {
      const p = pos(tt), x = F.X(p[0]), y = F.Y(p[1]), vyt = vy - g * tt;
      line(ctx, [[x, y], [x + vx * k, y]], c.miss, 2); line(ctx, [[x + vx * k, y], [x + vx * k, y - vyt * k]], c.ok, 2);
      arrow(ctx, x, y, x + vx * k, y - vyt * k, c.fa, 2.6, 9); dot(ctx, x, y, 3, c.ink);
    });
    txt(ctx, tr("가로 그대로, 세로만 변함", "horizontal fixed, vertical changes"), w - 8, 18, { color: c.muted, size: 11.5, align: "right" });
  });
  fig("d7c", HS, (ctx, w, h, c) => {
    const F = frame(w, h); ground(ctx, w, h, c, F); path(ctx, c, F, false);
    steps.forEach(tt => { if (tt > T + 1e-9) return; const p = pos(tt), x = F.X(p[0]), y = F.Y(p[1]); line(ctx, [[x, y], [x, F.Y(0)]], c.muted, 1, [2, 3]); dot(ctx, x, y, 4, c.ink, c.bg); });
    txt(ctx, tr("점 사이 0.5 s", "dots 0.5 s apart"), w - 8, 18, { color: c.muted, size: 11.5, align: "right" });
  });
})();

/* ---------- §7 projectile 실험 / projectile explorer ---------- */
(function () {
  const g = 9.8;
  let al = 30, v0 = 20, h0 = 0, tf = 0.2;   // tf = 지금 시각 / 날아간 시간 / current time as a fraction of the flight
  const flight = (a, v, h) => { const vx = v * Math.cos(a * Math.PI / 180), vy = v * Math.sin(a * Math.PI / 180); const T = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g; return { vx, vy, T, R: vx * T, H: h + vy * vy / (2 * g), tH: vy / g }; };
  const f = fig("cv7", w => Math.round(Math.min(400, Math.max(250, w * 0.42))), (ctx, w, h, c) => {
    const cur = flight(al, v0, h0), ref = flight(45, v0, h0);
    const Wx = Math.max(cur.R, ref.R) * 1.06 + 3, Wy = Math.max(cur.H, ref.H) * 1.15 + 2;
    const box = { l: 46, t: 16, w: w - 60, h: h - 50 }, s = Math.min(box.w / Wx, box.h / Wy);
    const xr = [0, box.w / s], yr = [0, box.h / s];
    const step = v => (v > 60 ? 20 : v > 25 ? 10 : 5);
    const xt = [], yt = [];
    for (let x = 0; x <= xr[1]; x += step(xr[1])) xt.push(x);
    for (let y = 0; y <= yr[1]; y += step(yr[1])) yt.push(y);
    const A = axes(ctx, c, box, xr, yr, { xt, yt, xlabel: tr("수평 거리 (m)", "horizontal distance (m)"), ylabel: tr("높이 (m)", "height (m)") });
    const P = (o, t) => [o.vx * t, h0 + o.vy * t - 0.5 * g * t * t];
    const curve = (o, n = 120) => Array.from({ length: n + 1 }, (_, i) => { const p = P(o, o.T * i / n); return [A.X(p[0]), A.Y(p[1])]; });
    if (al !== 45) line(ctx, curve(ref), c.muted, 1.4, [5, 4]);
    line(ctx, curve(cur), c.ink, 2.4);
    if (h0 > 0) line(ctx, [[A.X(0), A.Y(0)], [A.X(0), A.Y(h0)]], c.muted, 3);
    // 최고점과 떨어진 곳 / top and landing point
    const top = P(cur, cur.tH);
    if (cur.tH > 0) { line(ctx, [[A.X(top[0]), A.Y(top[1])], [A.X(top[0]), A.Y(0)]], c.muted, 1, [2, 3]); txt(ctx, "H" + eqT(cur.H, 2) + fx(cur.H, 2) + " m", A.X(top[0]), A.Y(top[1]) - 14, { color: c.ink, size: 11.5, align: "center", halo: c.bg }); }
    dot(ctx, A.X(cur.R), A.Y(0), 4.5, c.ink); txt(ctx, "R" + eqT(cur.R, 2) + fx(cur.R, 2) + " m", A.X(cur.R) + 8, A.Y(0) - 8, { color: c.ink, size: 11.5, halo: c.bg });
    if (al !== 45) { const q = P(ref, ref.T * 0.93); txt(ctx, "45°", A.X(q[0]) + 6, A.Y(q[1]) - 4, { color: c.muted, size: 11, halo: c.bg }); }
    // 지금 공의 속도와 component / the ball's velocity and its components now
    const t = cur.T * tf, p = P(cur, t), x = A.X(p[0]), y = A.Y(p[1]), k = 2.0 * s / 6, vyt = cur.vy - g * t;
    line(ctx, [[x, y], [x + cur.vx * k, y]], c.miss, 2.4); line(ctx, [[x + cur.vx * k, y], [x + cur.vx * k, y - vyt * k]], c.ok, 2.4);
    arrow(ctx, x, y, x + cur.vx * k, y - vyt * k, c.fa, 3, 11);
    arrow(ctx, x, y, x, y + 9.8 * k, c.vio, 2.4, 9);
    dot(ctx, x, y, 6.5, c.ink, c.bg);
    txt(ctx, "v", x + cur.vx * k + 6, y - vyt * k - 4, { color: c.fa, size: 13, bold: true, halo: c.bg });
    txt(ctx, "a", x + 6, y + 9.8 * k + 4, { color: c.vio, size: 13, bold: true, halo: c.bg });
  });
  function upd() {
    const o = flight(al, v0, h0), t = o.T * tf, vyt = o.vy - g * t;
    setText("r7", tr(
      `α = ${al}°, v₀${eqT(v0, 1)}${fx(v0, 1)} m/s, h₀${eqT(h0, 1)}${fx(h0, 1)} m → v₀cos α${eqT(o.vx, 2)}${fx(o.vx, 2)}, v₀sin α${eqT(o.vy, 2)}${fx(o.vy, 2)} m/s\n날아간 시간 T${eqT(o.T, 3)}${fx(o.T, 3)} s · 거리 R${eqT(o.R, 2)}${fx(o.R, 2)} m · 최고 높이 H${eqT(o.H, 2)}${fx(o.H, 2)} m\nt${eqT(t, 2)}${fx(t, 2)} s: v = ⟨${fx(o.vx, 2)}, ${fx(vyt, 2)}⟩, 속력 ${fx(Math.hypot(o.vx, vyt), 2)} m/s`,
      `α = ${al}°, v₀${eqT(v0, 1)}${fx(v0, 1)} m/s, h₀${eqT(h0, 1)}${fx(h0, 1)} m → v₀cos α${eqT(o.vx, 2)}${fx(o.vx, 2)}, v₀sin α${eqT(o.vy, 2)}${fx(o.vy, 2)} m/s\ntime of flight T${eqT(o.T, 3)}${fx(o.T, 3)} s · range R${eqT(o.R, 2)}${fx(o.R, 2)} m · max height H${eqT(o.H, 2)}${fx(o.H, 2)} m\nt${eqT(t, 2)}${fx(t, 2)} s: v = ⟨${fx(o.vx, 2)}, ${fx(vyt, 2)}⟩, speed ${fx(Math.hypot(o.vx, vyt), 2)} m/s`));
    paint(f);
  }
  const A = anim(f, dt => { tf += dt / 3; if (tf > 1) { tf = 1; upd(); return false; } upd(); return true; });
  const pb = document.getElementById("b7p");
  pb.addEventListener("click", () => { tf = 0; A.play(); });
  bindRange("i7a", "o7a", v => v + "°", v => { al = v; upd(); });
  bindRange("i7v", "o7v", v => fx(v, 1) + " m/s", v => { v0 = v; upd(); });
  bindRange("i7h", "o7h", v => fx(v, 1) + " m", v => { h0 = v; upd(); });
  upd();
})();
