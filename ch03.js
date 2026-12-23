/* 3장 직선과 평면: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 3, Lines and Planes: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: 첫 직선·출발점 vector·첫 평면 = 빨강 (c.fa), 방향·normal·둘째 직선·둘째 평면 = 보라 (c.vio), 결과 (거리, line of intersection, 그림자) = 검정 (c.ink), 평면 면 = 파랑 (c.sig) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const DEGR = 180 / Math.PI;
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const pt = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
const vtxt = (v, d = 2) => vecStr(v, d);

/* 직각 표시 / right-angle mark at q between unit directions u and v (size s) */
function rightMark(S, c, q, u, v, s, color) {
  S.curve([V3.add(q, V3.mul(u, s)), V3.add(V3.add(q, V3.mul(u, s)), V3.mul(v, s)), V3.add(q, V3.mul(v, s))], { color: color || c.muted, lw: 1.3, bias: 0.05 });
}
/* 보는 화면과 나란한 평면 안에서 끌기 / drag within the plane facing the viewer */
function dragView(f, p, sx, sy) { const n = f.view.d; return f.pickPlane(sx, sy, n, V3.dot(n, p)); }
/* 각 호 / angle arc at ctr from direction u to v, radius r */
function arc3(S, c, ctr, u, v, r, o = {}) {
  if (V3.len(u) < 1e-9 || V3.len(v) < 1e-9) return null;
  const e1 = V3.unit(u), w = V3.sub(v, V3.mul(e1, V3.dot(v, e1)));
  if (V3.len(w) < 1e-9) return null;
  const e2 = V3.unit(w), th = Math.acos(clamp(V3.dot(e1, V3.unit(v)), -1, 1)), n = 24, pts = [];
  for (let i = 0; i <= n; i++) { const t = th * i / n; pts.push(V3.add(ctr, V3.add(V3.mul(e1, r * Math.cos(t)), V3.mul(e2, r * Math.sin(t))))); }
  S.curve(pts, { color: o.color || c.ink, lw: o.lw || 1.5, bias: o.bias ?? 0.05 });
  return { th, mid: V3.add(ctr, V3.add(V3.mul(e1, r * 1.35 * Math.cos(th / 2)), V3.mul(e2, r * 1.35 * Math.sin(th / 2)))) };
}
/* 직선을 상자 [−B, B]³ 안으로 자르기 / clip a line to the box [−B, B]³ → [start, end, t0, t1] or null */
function clipLine(P, v, B) {
  let t0 = -1e9, t1 = 1e9;
  for (let k = 0; k < 3; k++) {
    if (Math.abs(v[k]) < 1e-12) { if (Math.abs(P[k]) > B) return null; continue; }
    let a = (-B - P[k]) / v[k], b = (B - P[k]) / v[k]; if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
  }
  return t0 > t1 ? null : [V3.add(P, V3.mul(v, t0)), V3.add(P, V3.mul(v, t1)), t0, t1];
}
function drawLine(S, P, v, B, o) {
  const L = clipLine(P, v, B); if (!L) return null;
  S.curve([0, 0.2, 0.4, 0.6, 0.8, 1].map(k => V3.lerp(L[0], L[1], k)), o); return L;
}
/* 평면 n·r = d의 조각: 점 c에서 가장 가까운 평면 위의 점이 중심 / patch of the plane n·r = d centred at the point of the plane nearest to c */
function planeAt(S, n, d, c, half, o) { const p0 = V3.sub(c, V3.mul(n, (V3.dot(n, c) - d) / V3.dot(n, n))); S.plane(p0, n, half, o); return p0; }
const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
function solve3(M, r) {
  const D = det3(M); if (Math.abs(D) < 1e-12) return null;
  return [0, 1, 2].map(k => det3(M.map((row, i) => row.map((x, j) => (j === k ? r[i] : x)))) / D);
}
/* 일차식 글자: [2, 1, 2], 5 → "2x + y + 2z = 5" / a linear equation as text */
function eqStr(n, d) {
  let s = "";
  ["x", "y", "z"].forEach((nm, k) => {
    const a = n[k]; if (Math.abs(a) < 1e-9) return;
    const mag = Math.abs(Math.abs(a) - 1) < 1e-9 ? "" : fx(Math.abs(a), 2);
    s += (s ? (a > 0 ? " + " : " − ") : (a > 0 ? "" : "−")) + mag + nm;
  });
  return (s || "0") + "" + eqT(d, 2) + fx(d, 2);
}
/* symmetric equations 글자 / symmetric equations as text */
function symStr(P, v) {
  const nm = ["x", "y", "z"], parts = [], fixed = [];
  nm.forEach((s, k) => {
    if (Math.abs(v[k]) < 1e-9) { fixed.push(`${s}${eqT(P[k], 2)}${fx(P[k], 2)}`); return; }
    const num = Math.abs(P[k]) < 1e-9 ? s : `(${s} ${P[k] > 0 ? "−" : "+"} ${fx(Math.abs(P[k]), 2)})`;
    parts.push(Math.abs(v[k] - 1) < 1e-9 ? num : `${num}/${v[k] < 0 ? "(" + fx(v[k], 2) + ")" : fx(v[k], 2)}`);
  });
  return parts.join(" = ") + (fixed.length ? (parts.length ? ", " : "") + fixed.join(", ") : "");
}
/* 원점에서 나가는 연한 세 축 (유도 그림용) / faint axis stubs from the origin (for strips) */
function stubs(S, c, L = [4.2, 2.6, 3.2]) {
  const g = { color: c.line, lw: 1, bias: -50 };
  S.curve([O3, [L[0], 0, 0]], g); S.curve([O3, [0, L[1], 0]], g); S.curve([O3, [0, 0, L[2]]], g);
  S.label([L[0], 0, 0], "x", { color: c.muted, it: true, size: 12, w: "500", dx: 2, dy: 12 });
  S.label([0, L[1], 0], "y", { color: c.muted, it: true, size: 12, w: "500", dy: 12 });
  S.label([0, 0, L[2]], "z", { color: c.muted, it: true, size: 12, w: "500", dx: 6, dy: 10 });
  S.point(O3, { r: 3, fill: c.muted });
}

/* ---------- §1 직선 식 유도 그림 / line-equation derivation figure ---------- */
(function () {
  const P0 = [1, 0, 2], v = [2, 1, -1], at = t => V3.add(P0, V3.mul(v, t));
  const opt = { az: -60, el: 18, range: 3.3, center: [2.4, 0.9, 1.1], hint: false };
  const fa = fig3("d1a", HS, (S, c) => {
    stubs(S, c);
    S.arrow(O3, P0, { color: c.fa, lw: 2.8, head: 10 }); S.arrow(P0, at(1), { color: c.vio, lw: 2.8, head: 10 });
    S.point(P0, { r: 4.5, fill: c.ink });
    S.label(V3.mul(P0, 0.5), "r₀", { color: c.fa, bold: true, size: 13, dx: -22 }); S.label(P0, "P₀", { color: c.ink, size: 12.5, dx: -24, dy: -4 });
    S.label(at(1), "v", { color: c.vio, bold: true, size: 14 });
  }, opt);
  const fb = fig3("d1b", HS, (S, c) => {
    stubs(S, c);
    S.arrow(O3, P0, { color: c.fa, lw: 2.2, head: 9, alpha: 0.4 });
    S.arrow(P0, at(1), { color: c.vio, lw: 2.8, head: 10 }); S.arrow(at(1), at(2), { color: c.vio, lw: 2.8, head: 10, dash: [5, 3] });
    S.point(P0, { r: 4, fill: c.ink }); S.point(at(2), { r: 5.5, fill: c.ink });
    S.label(P0, "P₀", { color: c.ink, size: 12.5, dx: -24, dy: -4 }); S.label(at(2), "P", { color: c.ink, bold: true, size: 13 });
    S.label(at(1), "t v (t = 2)", { color: c.vio, size: 12, dx: 2, dy: -8 });
  }, opt);
  const fc = fig3("d1c", HS, (S, c) => {
    stubs(S, c);
    S.curve([at(-1.2), at(0), at(1), at(2.4)], { color: c.ink, lw: 2.4 });
    S.arrow(O3, P0, { color: c.fa, lw: 2.2, head: 9, alpha: 0.5 });
    S.arrow(O3, at(2), { color: c.muted, lw: 1.4, head: 8, dash: [4, 3] });
    [-1, 0, 1, 2].forEach(t => { S.point(at(t), { r: 4, fill: t === 0 ? c.fa : c.ink }); S.label(at(t), "t" + eqT(t, 0) + fx(t, 0), { color: c.ink, size: 11, dx: 4, dy: -10 }); });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §1 직선 위를 움직이는 점 / a point moving along the line ---------- */
(function () {
  let P0 = [1, 0, 2], v = [2, 1, -1], t = 1.5;
  const f = fig3("cv1", H3, (S, c) => {
    S.axes({ x: [-3.6, 5.6], y: [-3.6, 4.6], z: [-3.6, 4.6], ticks: 1, labels: s => s % 2 === 0 });
    drawLine(S, P0, v, 5.2, { color: c.ink, lw: 1.6, alpha: 0.7 });
    for (let k = -3; k <= 4; k++) { const q = V3.add(P0, V3.mul(v, k)); if (q.every(x => Math.abs(x) <= 5.2)) S.point(q, { r: 2.6, fill: c.muted, stroke: c.bg }); }
    const P = V3.add(P0, V3.mul(v, t));
    S.arrow(O3, P0, { color: c.fa, lw: 2.8, head: 11 });
    S.arrow(P0, V3.add(P0, v), { color: c.vio, lw: 3, head: 11 });
    if (Math.abs(t) > 0.05) S.arrow(P0, P, { color: c.ink, lw: 2.2, head: 10, bias: 0.2, alpha: 0.85 });
    S.seg(O3, P, { color: c.muted, lw: 1.1, dash: [4, 3] });
    S.point(P0, { r: 5.5, fill: c.fa }); S.point(V3.add(P0, v), { r: 5.5, fill: c.vio }); S.point(P, { r: 6, fill: c.ink, bias: 0.3 });
    S.label(P0, "P₀", { color: c.fa, size: 13, w: "700", dx: -26, dy: -2 }); S.label(V3.add(P0, v), "v", { color: c.vio, bold: true, size: 14 });
    S.label(P, "P(t)", { color: c.ink, size: 13, w: "700", dy: 16 });
  }, {
    az: -35, el: 20, range: 4.8, center: [1.3, 0.8, 0.8],
    pick: (x, y, f) => nearest3(f, [P0, V3.add(P0, v)], x, y, 22),
    drag: (h, x, y, f) => {
      const p = h === 0 ? P0 : V3.add(P0, v), q = dragView(f, p, x, y); if (!q) return;
      const s = q.map(w => clamp(snap(w), -4, 4.5));
      if (h === 0) P0 = s; else { const nv = V3.sub(s, P0); if (V3.len(nv) > 1e-9) v = nv; }
      upd();
    }
  });
  function upd() {
    const P = V3.add(P0, V3.mul(v, t)), nm = ["x", "y", "z"];
    const par = nm.map((s, k) => `${s}${eqT(P0[k], 2)}${fx(P0[k], 2)} ${v[k] < 0 ? "−" : "+"} ${fx(Math.abs(v[k]), 2)}t`).join(", ");
    setText("r1", tr(
      `r(t) = ${vtxt(P0)} + t ${vtxt(v)} → t${eqT(t, 1)}${fx(t, 1)}: P = ${pt(P)}\nparametric: ${par}\nsymmetric: ${symStr(P0, v)}`,
      `r(t) = ${vtxt(P0)} + t ${vtxt(v)} → t${eqT(t, 1)}${fx(t, 1)}: P = ${pt(P)}\nparametric: ${par}\nsymmetric: ${symStr(P0, v)}`));
    f.repaint();
  }
  bindRange("i1t", "o1t", s => fx(s, 1), s => { t = s; upd(); });
  upd();
})();

/* ---------- §2 두 직선: 평행, 교차, 꼬임 / two lines: parallel, intersecting, skew ---------- */
(function () {
  const L1 = { P: [1, 0, 1], v: [2, 1, 0] };
  const PRE = { meet: { P: [2, 1, 3], v: [1, 0, -2] }, skew: { P: [0, 2, -1], v: [1, 0, 1] }, par: { P: [0, 0, 3], v: [-4, -2, 0] } };
  let L2 = { P: PRE.meet.P.slice(), v: PRE.meet.v.slice() };
  function rel() {
    const m = V3.cross(L1.v, L2.v), w = V3.sub(L2.P, L1.P);
    if (V3.len(m) < 1e-9) {
      const foot = V3.add(L1.P, V3.mul(L1.v, V3.dot(w, L1.v) / V3.dot(L1.v, L1.v))), dist = V3.len(V3.sub(L2.P, foot));
      return { kind: dist < 1e-9 ? "same" : "par", dist, A: foot, B: L2.P, m };
    }
    const a = V3.dot(L1.v, L1.v), b = V3.dot(L1.v, L2.v), cc = V3.dot(L2.v, L2.v), w0 = V3.sub(L1.P, L2.P), d = V3.dot(L1.v, w0), e = V3.dot(L2.v, w0), den = a * cc - b * b;
    const t = (b * e - cc * d) / den, s = (a * e - b * d) / den, A = V3.add(L1.P, V3.mul(L1.v, t)), B = V3.add(L2.P, V3.mul(L2.v, s));
    const dist = Math.abs(V3.dot(w, m)) / V3.len(m), ang = Math.acos(clamp(Math.abs(V3.dot(L1.v, L2.v)) / Math.sqrt(a * cc), 0, 1)) * DEGR;
    return { kind: dist < 1e-6 ? "meet" : "skew", dist, A, B, t, s, ang, m };
  }
  const f = fig3("cv2", H3, (S, c) => {
    S.axes({ x: [-4.2, 4.8], y: [-4.2, 4.8], z: [-4.2, 4.6], ticks: 1, labels: s => s % 2 === 0, color: c.muted });
    drawLine(S, L1.P, L1.v, 4.6, { color: c.fa, lw: 2.6 }); drawLine(S, L2.P, L2.v, 4.6, { color: c.vio, lw: 2.6 });
    S.arrow(L1.P, V3.add(L1.P, L1.v), { color: c.fa, lw: 3.2, head: 11, bias: 0.2 }); S.arrow(L2.P, V3.add(L2.P, L2.v), { color: c.vio, lw: 3.2, head: 11, bias: 0.2 });
    S.point(L1.P, { r: 4.5, fill: c.fa }); S.point(L2.P, { r: 5.5, fill: c.vio }); S.point(V3.add(L2.P, L2.v), { r: 5, fill: c.vio });
    S.label(V3.add(L1.P, V3.mul(L1.v, 1.6)), "L₁", { color: c.fa, size: 14, w: "700" }); S.label(V3.add(L2.P, V3.mul(L2.v, -0.8)), "L₂", { color: c.vio, size: 14, w: "700" });
    const R = rel();
    if (R.kind === "meet") { S.point(R.A, { r: 7, fill: c.bg, stroke: c.ink, ring: true, bias: 0.5 }); S.label(R.A, pt(R.A, 2), { color: c.ink, size: 12, w: "700" }); }
    else if (R.kind !== "same") {
      S.seg(R.A, R.B, { color: c.ink, lw: 2.6, dash: [5, 3], bias: 0.5 }); S.point(R.A, { r: 4, fill: c.ink }); S.point(R.B, { r: 4, fill: c.ink });
      S.label(V3.lerp(R.A, R.B, 0.5), "D" + eqT(R.dist, 3) + fx(R.dist, 3), { color: c.ink, size: 12.5, w: "700" });
    }
  }, {
    az: -40, el: 20, range: 4.5, center: [1.2, 0.8, 0.8],
    pick: (x, y, f) => nearest3(f, [L2.P, V3.add(L2.P, L2.v)], x, y, 22),
    drag: (h, x, y, f) => {
      const p = h === 0 ? L2.P : V3.add(L2.P, L2.v), q = dragView(f, p, x, y); if (!q) return;
      const s = q.map(w => clamp(snap(w), -4, 4.5));
      if (h === 0) L2.P = s; else { const nv = V3.sub(s, L2.P); if (V3.len(nv) > 1e-9) L2.v = nv; }
      upd();
    }
  });
  function upd() {
    const R = rel(), head = `L₁: ${vtxt(L1.P)} + t ${vtxt(L1.v)} · L₂: ${vtxt(L2.P)} + s ${vtxt(L2.v)}\n`;
    let s;
    if (R.kind === "same") s = tr("방향이 평행하고 한 점을 함께 지남: 같은 직선입니다.", "Parallel directions and a shared point: the same line.");
    else if (R.kind === "par") s = tr(`v₁ × v₂ = 0 → 평행. 두 직선 사이 거리 ${fx(R.dist, 3)}`, `v₁ × v₂ = 0 → parallel; distance between the lines ${fx(R.dist, 3)}`);
    else if (R.kind === "meet") s = tr(`v₁ × v₂ = ${vtxt(R.m)} ≠ 0, 거리 0 → 만남: t${eqT(R.t, 3)}${fx(R.t, 3)}, s${eqT(R.s, 3)}${fx(R.s, 3)}, 교점 ${pt(R.A)}, 사이각 ${fx(R.ang, 2)}°`, `v₁ × v₂ = ${vtxt(R.m)} ≠ 0, distance 0 → intersecting: t${eqT(R.t, 3)}${fx(R.t, 3)}, s${eqT(R.s, 3)}${fx(R.s, 3)}, point ${pt(R.A)}, angle ${fx(R.ang, 2)}°`);
    else s = tr(`v₁ × v₂ = ${vtxt(R.m)} ≠ 0, 거리 ${fx(R.dist, 3)} > 0 → skew. 가장 가까운 점 ${pt(R.A)} (L₁), ${pt(R.B)} (L₂)`, `v₁ × v₂ = ${vtxt(R.m)} ≠ 0, distance ${fx(R.dist, 3)} > 0 → skew. Closest points ${pt(R.A)} (L₁), ${pt(R.B)} (L₂)`);
    setText("r2", head + s); f.repaint();
  }
  bindSeg("i2p", k => { L2 = { P: PRE[k].P.slice(), v: PRE[k].v.slice() }; upd(); });
  upd();
})();

/* ---------- §3 평면 식 유도 그림 / plane-equation derivation figure ---------- */
(function () {
  const n = [2, 1, 2], P0 = [1, 1, 1], nh = V3.unit(n), e1 = V3.unit(V3.cross(n, [0, 0, 1])), e2 = V3.unit(V3.cross(n, e1));
  const dir = a => V3.add(V3.mul(e1, Math.cos(a)), V3.mul(e2, Math.sin(a)));
  const opt = { az: -40, el: 18, range: 2.3, center: [1, 1, 1.35], hint: false };
  const nArrow = (S, c) => { S.arrow(P0, V3.add(P0, V3.mul(nh, 1.6)), { color: c.vio, lw: 3, head: 11, bias: 0.3 }); S.label(V3.add(P0, V3.mul(nh, 1.6)), "n", { color: c.vio, bold: true, size: 14 }); };
  const fa = fig3("d3a", HS, (S, c) => {
    S.plane(P0, n, 1.6, { color: c.muted, alpha: 0.06, edgeColor: c.muted, n: 2 });
    nArrow(S, c); S.point(P0, { r: 5, fill: c.ink }); S.label(P0, "P₀", { color: c.ink, size: 12.5, dx: -26, dy: 4 });
  }, opt);
  const fb = fig3("d3b", HS, (S, c) => {
    S.plane(P0, n, 1.6, { color: c.sig, alpha: 0.16, n: 4 });
    [0.3, 2.4, 4.3].forEach(a => { const q = V3.add(P0, V3.mul(dir(a), 1.25)); S.arrow(P0, q, { color: c.fa, lw: 2.4, head: 9, bias: 0.1 }); S.point(q, { r: 3, fill: c.fa }); rightMark(S, c, P0, nh, dir(a), 0.2, c.ink); });
    nArrow(S, c); S.point(P0, { r: 4.5, fill: c.ink });
    S.label(V3.add(P0, V3.mul(dir(0.3), 1.25)), "r − r₀", { color: c.fa, size: 12, w: "700", dx: 4, dy: 12 });
  }, opt);
  const fc = fig3("d3c", HS, (S, c) => {
    S.plane(P0, n, 1.6, { color: c.sig, alpha: 0.24, n: 6 });
    const P = V3.add(P0, V3.add(V3.mul(e1, 0.3), V3.mul(e2, 1.2)));
    S.arrow(P0, P, { color: c.fa, lw: 2.4, head: 9, bias: 0.1 }); S.point(P, { r: 4.5, fill: c.ink });
    S.label(P, "P(x, y, z)", { color: c.ink, size: 12, dx: 6, dy: 12 });
    nArrow(S, c); S.point(P0, { r: 4.5, fill: c.ink }); S.label(P0, "P₀", { color: c.ink, size: 12.5, dx: -26, dy: 4 });
    S.text2d(S.v.w - 8, S.v.h - 10, "2x + y + 2z = 5", { color: c.ink, size: 12.5, w: "700", align: "right" });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §3 normal과 점으로 정한 평면 / a plane from a normal and a point ---------- */
(function () {
  let P0 = [1, 1, 1], n = [2, 1, 2];
  const f = fig3("cv3", H3, (S, c) => {
    S.axes({ x: [-4, 4.6], y: [-4, 4.6], z: [-4, 4.6], ticks: 1, labels: s => s % 2 === 0, color: c.muted });
    const d = V3.dot(n, P0);
    planeAt(S, n, d, P0, 3.0, { color: c.sig, alpha: 0.22, n: 6 });
    const F0 = V3.mul(n, d / V3.dot(n, n));
    if (V3.len(F0) > 1e-6) {
      S.seg(O3, F0, { color: c.ink, lw: 2.2, dash: [5, 3], bias: 0.3 }); S.point(F0, { r: 4, fill: c.ink });
      S.label(V3.mul(F0, 0.5), "|d|/|n|" + eqT(Math.abs(d) / V3.len(n), 3) + fx(Math.abs(d) / V3.len(n), 3), { color: c.ink, size: 12, w: "700", dx: -8, dy: 16, align: "right" });
    }
    S.arrow(P0, V3.add(P0, n), { color: c.vio, lw: 3, head: 12, bias: 0.4 });
    S.point(P0, { r: 6, fill: c.fa, bias: 0.4 }); S.point(V3.add(P0, n), { r: 5.5, fill: c.vio, bias: 0.4 });
    S.label(P0, "P₀", { color: c.fa, size: 13, w: "700", dx: -26 }); S.label(V3.add(P0, n), "n", { color: c.vio, bold: true, size: 15 });
  }, {
    az: -40, el: 20, range: 4.4, center: [0.8, 0.8, 0.9],
    pick: (x, y, f) => nearest3(f, [P0, V3.add(P0, n)], x, y, 22),
    drag: (h, x, y, f) => {
      const p = h === 0 ? P0 : V3.add(P0, n), q = dragView(f, p, x, y); if (!q) return;
      const s = q.map(w => clamp(snap(w), -3.5, 4));
      if (h === 0) P0 = s; else { const nv = V3.sub(s, P0); if (V3.len(nv) > 1e-9) n = nv; }
      upd();
    }
  });
  function upd() {
    const d = V3.dot(n, P0);
    setText("r3", tr(
      `n = ${vtxt(n)} · P₀ = ${pt(P0)} → d = n · r₀${eqT(d, 2)}${fx(d, 2)}\n평면: ${eqStr(n, d)} (coefficient = normal의 component)\n원점에서 평면까지 |d|/|n|${isRound(Math.abs(d), 2) && isRound(V3.len(n), 3) ? " = " : " ≈ "}${fx(Math.abs(d), 2)}/${fx(V3.len(n), 3)}${eqT(Math.abs(d) / V3.len(n), 3)}${fx(Math.abs(d) / V3.len(n), 3)}`,
      `n = ${vtxt(n)} · P₀ = ${pt(P0)} → d = n · r₀${eqT(d, 2)}${fx(d, 2)}\nplane: ${eqStr(n, d)} (coefficients = the normal's components)\ndistance from the origin |d|/|n|${isRound(Math.abs(d), 2) && isRound(V3.len(n), 3) ? " = " : " ≈ "}${fx(Math.abs(d), 2)}/${fx(V3.len(n), 3)}${eqT(Math.abs(d) / V3.len(n), 3)}${fx(Math.abs(d) / V3.len(n), 3)}`));
    f.repaint();
  }
  upd();
})();

/* ---------- §4 세 점이 정하는 평면 / the plane through three points ---------- */
(function () {
  let P = [1, 0, 0], Q = [0, 2, 0], R = [0, 0, 3];
  const f = fig3("cv4", H3, (S, c) => {
    S.axes({ x: [-3, 4.2], y: [-3, 4.2], z: [-3, 4.2], ticks: 1, labels: s => s % 2 === 0, color: c.muted });
    const u = V3.sub(Q, P), w = V3.sub(R, P), n = V3.cross(u, w), G = V3.mul(V3.add(V3.add(P, Q), R), 1 / 3);
    if (V3.len(n) > 1e-9) {
      planeAt(S, n, V3.dot(n, P), G, 3.0, { color: c.sig, alpha: 0.14, n: 6 });
      S.poly([P, Q, R], { fill: c.sig, alpha: 0.32, shade: false, stroke: c.sig, lw: 1.2, salpha: 0.8, bias: 0.05 });
      const nh = V3.mul(V3.unit(n), 1.8);
      S.arrow(G, V3.add(G, nh), { color: c.ink, lw: 3, head: 12, bias: 0.4 }); S.label(V3.add(G, nh), "n = PQ × PR", { color: c.ink, size: 12.5, w: "700" });
    }
    S.arrow(P, Q, { color: c.fa, lw: 2.8, head: 11, bias: 0.2 }); S.arrow(P, R, { color: c.vio, lw: 2.8, head: 11, bias: 0.2 });
    [[P, "P"], [Q, "Q"], [R, "R"]].forEach(([p, s]) => { S.point(p, { r: 6, fill: c.ink, bias: 0.4 }); S.label(p, s + pt(p, 1), { color: c.ink, size: 12.5, w: "700" }); });
  }, {
    az: -40, el: 22, range: 3.8, center: [0.6, 0.8, 1],
    pick: (x, y, f) => nearest3(f, [P, Q, R], x, y, 22),
    drag: (h, x, y, f) => {
      const p = [P, Q, R][h], q = dragView(f, p, x, y); if (!q) return;
      const s = q.map(w => clamp(snap(w), -3, 4));
      if (h === 0) P = s; else if (h === 1) Q = s; else R = s; upd();
    }
  });
  function upd() {
    const u = V3.sub(Q, P), w = V3.sub(R, P), n = V3.cross(u, w), d = V3.dot(n, P);
    setText("r4", V3.len(n) < 1e-9
      ? tr(`PQ = ${vtxt(u)} · PR = ${vtxt(w)} → PQ × PR = 0: 세 점이 한 직선 위 (collinear). 평면이 하나로 정해지지 않습니다.`, `PQ = ${vtxt(u)} · PR = ${vtxt(w)} → PQ × PR = 0: the points are collinear and fix no single plane.`)
      : tr(`PQ = ${vtxt(u)} · PR = ${vtxt(w)} → n = PQ × PR = ${vtxt(n)}\n평면: ${eqStr(n, d)} · 확인: Q → ${fx(V3.dot(n, Q), 2)}, R → ${fx(V3.dot(n, R), 2)}`,
        `PQ = ${vtxt(u)} · PR = ${vtxt(w)} → n = PQ × PR = ${vtxt(n)}\nplane: ${eqStr(n, d)} · check: Q → ${fx(V3.dot(n, Q), 2)}, R → ${fx(V3.dot(n, R), 2)}`));
    f.repaint();
  }
  upd();
})();

/* ---------- §5 두 평면: 각과 line of intersection / two planes: angle and intersection line ---------- */
(function () {
  const n1 = [1, 1, 1], d1 = 1;
  const PRE = { ex: [1, -2, 3], perp: [1, -1, 0], par: [1, 1, 1] };
  let n2 = PRE.ex.slice(), d2 = 1;
  function geo() {
    const u = V3.cross(n1, n2);
    if (V3.len(u) < 1e-9) return { par: true, u };
    const M = solve3([n1, n2, u], [d1, d2, 0]);
    const c = V3.dot(n1, n2) / (V3.len(n1) * V3.len(n2));
    return { par: false, u, M, th: Math.acos(Math.min(1, Math.abs(c))) * DEGR };
  }
  const f = fig3("cv5", H3, (S, c) => {
    S.axes({ x: [-3.6, 4], y: [-3.6, 4], z: [-3.6, 4], ticks: 1, labels: s => s % 2 === 0, color: c.muted });
    const G = geo();
    if (G.par) {
      const p1 = planeAt(S, n1, d1, O3, 2.6, { color: c.fa, alpha: 0.18 }), p2 = planeAt(S, n2, d2, O3, 2.6, { color: c.vio, alpha: 0.18 });
      S.arrow(p1, V3.add(p1, V3.mul(V3.unit(n1), 1.3)), { color: c.fa, lw: 2.8, head: 10 }); S.arrow(p2, V3.add(p2, V3.mul(V3.unit(n2), 1.3)), { color: c.vio, lw: 2.8, head: 10 });
      S.seg(p1, p2, { color: c.ink, lw: 2.2, dash: [5, 3] });
      return;
    }
    planeAt(S, n1, d1, G.M, 2.6, { color: c.fa, alpha: 0.17 }); planeAt(S, n2, d2, G.M, 2.6, { color: c.vio, alpha: 0.17 });
    drawLine(S, G.M, G.u, 3.8, { color: c.ink, lw: 3.4, bias: 0.3 });
    const a = V3.mul(V3.unit(n1), 1.4), b0 = V3.unit(n2), b = V3.mul(V3.dot(n1, n2) < 0 ? V3.neg(b0) : b0, 1.4);
    S.arrow(G.M, V3.add(G.M, a), { color: c.fa, lw: 3, head: 11, bias: 0.5 }); S.arrow(G.M, V3.add(G.M, b), { color: c.vio, lw: 3, head: 11, bias: 0.5 });
    S.label(V3.add(G.M, a), "n₁", { color: c.fa, size: 14, w: "700" }); S.label(V3.add(G.M, b), "n₂", { color: c.vio, size: 14, w: "700" });
    const A = arc3(S, c, G.M, a, b, 0.6, { bias: 0.5 });
    if (A) S.label(A.mid, "θ", { color: c.ink, size: 13, it: true, dx: -4, dy: 5 });
    S.point(G.M, { r: 4.5, fill: c.ink, bias: 0.6 });
    const Lb = clipLine(G.M, G.u, 3.8); if (Lb) S.label(Lb[1], tr("line of intersection", "line"), { color: c.ink, size: 12.5, w: "700" });
  }, { az: -35, el: 18, range: 3.9, center: [0.4, 0, 0.3] });
  function upd() {
    const G = geo(), e2 = eqStr(n2, d2);
    let s;
    if (G.par) {
      const k = V3.len(n2) / V3.len(n1), D = Math.abs(d2 / k - d1) / V3.len(n1);
      s = tr(`n₁ × n₂ = 0 → 평행. 두 평면 사이 거리 |${fx(d2, 2)} − ${fx(d1, 2)}|/|n|${eqT(D, 3)}${fx(D, 3)}`, `n₁ × n₂ = 0 → parallel; distance between the planes |${fx(d2, 2)} − ${fx(d1, 2)}|/|n|${eqT(D, 3)}${fx(D, 3)}`);
    } else s = tr(
      `사이각: cos θ = |n₁ · n₂|/(|n₁||n₂|)${isRound(V3.len(n1) * V3.len(n2), 3) ? " = " : " ≈ "}${fx(Math.abs(V3.dot(n1, n2)), 2)}/${fx(V3.len(n1) * V3.len(n2), 3)} → θ${eqT(G.th, 2)}${fx(G.th, 2)}°\nline of intersection 방향 u = n₁ × n₂ = ${vtxt(G.u)} · 원점에 가장 가까운 점 ${pt(G.M, 3)} (z = 0으로 구한 점과 다른 점이어도 같은 직선 위)`,
      `angle: cos θ = |n₁ · n₂|/(|n₁||n₂|)${eqT(Math.abs(V3.dot(n1, n2)), 2)}${fx(Math.abs(V3.dot(n1, n2)), 2)}/${fx(V3.len(n1) * V3.len(n2), 3)} → θ${eqT(G.th, 2)}${fx(G.th, 2)}°\nline direction u = n₁ × n₂ = ${vtxt(G.u)} · point nearest the origin ${pt(G.M, 3)}`);
    setText("r5", `${eqStr(n1, d1)} · ${e2}\n` + s); f.repaint();
  }
  const D2 = { ex: 1, perp: 0, par: 4 };
  bindSeg("i5p", k => { n2 = PRE[k].slice(); d2 = D2[k]; const el = document.getElementById("i5d"); el.value = d2; setText("o5d", fx(d2, 1)); upd(); });
  bindRange("i5d", "o5d", v => fx(v, 1), v => { d2 = v; upd(); });
  upd();
})();

/* ---------- §6 점과 평면 사이 거리 유도 그림 / point-to-plane distance strip ---------- */
(function () {
  const n = [1, 2, 2], nh = V3.unit(n), P0 = [0, 1, 1], P1 = [2, 1, 3], F = [4 / 3, -1 / 3, 5 / 3], S2 = V3.add(P0, V3.mul(nh, 2));
  const opt = { az: -20, el: 20, range: 2.2, center: [1.1, 1, 1.8], hint: false };
  const base = (S, c, lab0 = true) => {
    S.plane(V3.lerp(P0, F, 0.5), n, 1.75, { color: c.sig, alpha: 0.2, n: 4 });
    S.point(P0, { r: 4.5, fill: c.ink }); S.point(P1, { r: 5, fill: c.fa });
    if (lab0) S.label(P0, "P₀", { color: c.ink, size: 12.5, dx: -26, dy: 4 });
    S.label(P1, "P₁", { color: c.fa, size: 13, w: "700" });
  };
  const fa = fig3("d6a", HS, (S, c) => {
    base(S, c);
    S.arrow(P0, P1, { color: c.fa, lw: 2.8, head: 10, bias: 0.2 }); S.label(V3.lerp(P0, P1, 0.5), "w", { color: c.fa, bold: true, size: 14, dx: -14 });
    S.arrow(P0, V3.add(P0, V3.mul(nh, 1.3)), { color: c.vio, lw: 2.8, head: 10, bias: 0.2 }); S.label(V3.add(P0, V3.mul(nh, 1.3)), "n", { color: c.vio, bold: true, size: 14 });
  }, opt);
  const fb = fig3("d6b", HS, (S, c) => {
    base(S, c);
    S.seg(V3.add(P0, V3.mul(nh, -0.4)), V3.add(P0, V3.mul(nh, 2.6)), { color: c.vio, lw: 1.2, dash: [4, 3], alpha: 0.8 });
    S.arrow(P0, P1, { color: c.fa, lw: 2.4, head: 9, alpha: 0.75, bias: 0.2 });
    S.seg(P0, S2, { color: c.ink, lw: 4.2, bias: 0.4 });
    S.seg(P1, S2, { color: c.muted, lw: 1.2, dash: [4, 3] });
    rightMark(S, c, S2, V3.neg(nh), V3.unit(V3.sub(P1, S2)), 0.2, c.ink);
    S.label(V3.lerp(P0, S2, 0.55), "D = 2", { color: c.ink, size: 12.5, w: "700", dx: 4, dy: 16 });
  }, opt);
  const fc = fig3("d6c", HS, (S, c) => {
    base(S, c, false);
    S.seg(P1, F, { color: c.ink, lw: 4.2, bias: 0.4 }); S.point(F, { r: 4, fill: c.ink, bias: 0.5 });
    rightMark(S, c, F, nh, V3.unit(V3.sub(P0, F)), 0.2, c.ink);
    S.label(F, tr("foot of the perpendicular", "foot"), { color: c.ink, size: 11.5, dx: -10, dy: 16, align: "right" });
    S.label(V3.lerp(P1, F, 0.5), "D = 2", { color: c.ink, size: 12.5, w: "700" });
    S.text2d(S.v.w - 8, S.v.h - 10, "|2 + 2 + 6 − 4| / 3 = 2", { color: c.ink, size: 12, align: "right", halo: true });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §6 거리 세 가지 (끌기) / three distances (drag) ---------- */
(function () {
  let mode = "plane", P1 = [2, 1, 3], Q = [1, 3, 2];
  const n = [1, 2, 2], d = 4, v = [1, 1, 1];
  const L1 = { P: [1, 0, 1], v: [2, 1, 0] }, L3 = { P: [0, 2, -1], v: [1, 0, 1] }, A = [3, 1, 1], B = [2.5, 2, 1.5];
  const f = fig3("cv6", H3, (S, c) => {
    S.axes({ x: [-3.6, 4.4], y: [-3.6, 4.4], z: [-3.6, 4.4], ticks: 1, labels: s => s % 2 === 0, color: c.muted });
    if (mode === "plane") {
      const s = (V3.dot(n, P1) - d) / V3.dot(n, n), Fp = V3.sub(P1, V3.mul(n, s));
      planeAt(S, n, d, P1, 3.0, { color: c.sig, alpha: 0.2, n: 6 });
      S.seg(P1, Fp, { color: c.ink, lw: 3.6, bias: 0.4 }); S.point(Fp, { r: 4, fill: c.ink, bias: 0.5 });
      rightMark(S, c, Fp, V3.mul(V3.unit(n), Math.sign(s) || 1), V3.unit(V3.cross(n, [0, 0, 1])), 0.25, c.ink);
      S.point(P1, { r: 6.5, fill: c.fa, bias: 0.6 }); S.label(P1, "P₁" + pt(P1, 1), { color: c.fa, size: 13, w: "700" });
      S.label(V3.lerp(P1, Fp, 0.5), "D" + eqT(Math.abs(V3.dot(n, P1) - d) / V3.len(n), 3) + fx(Math.abs(V3.dot(n, P1) - d) / V3.len(n), 3), { color: c.ink, size: 12.5, w: "700", dx: 8 });
    } else if (mode === "line") {
      const foot = V3.mul(v, V3.dot(Q, v) / V3.dot(v, v));
      S.poly([O3, v, V3.add(v, Q), Q], { fill: c.sig, alpha: 0.16, shade: false, stroke: c.sig, lw: 1, salpha: 0.6 });
      drawLine(S, O3, v, 4.2, { color: c.vio, lw: 2.6 });
      S.arrow(O3, v, { color: c.vio, lw: 3, head: 11, bias: 0.2 }); S.label(v, "v", { color: c.vio, bold: true, size: 14, dx: 6, dy: 14 });
      S.arrow(O3, Q, { color: c.fa, lw: 2.2, head: 9, alpha: 0.7 });
      S.seg(Q, foot, { color: c.ink, lw: 3.6, bias: 0.4 }); S.point(foot, { r: 4, fill: c.ink, bias: 0.5 });
      if (V3.len(V3.sub(Q, foot)) > 1e-6) rightMark(S, c, foot, V3.unit(v), V3.unit(V3.sub(Q, foot)), 0.25, c.ink);
      S.point(Q, { r: 6.5, fill: c.fa, bias: 0.6 }); S.label(Q, "Q" + pt(Q, 1), { color: c.fa, size: 13, w: "700" });
      S.label(V3.lerp(Q, foot, 0.5), "D" + eqT(V3.len(V3.cross(Q, v)) / V3.len(v), 3) + fx(V3.len(V3.cross(Q, v)) / V3.len(v), 3), { color: c.ink, size: 12.5, w: "700", dx: 8 });
    } else {
      drawLine(S, L1.P, L1.v, 4.2, { color: c.fa, lw: 2.6 }); drawLine(S, L3.P, L3.v, 4.2, { color: c.vio, lw: 2.6 });
      S.seg(A, B, { color: c.ink, lw: 3.6, bias: 0.4 }); S.point(A, { r: 5, fill: c.fa, bias: 0.5 }); S.point(B, { r: 5, fill: c.vio, bias: 0.5 });
      rightMark(S, c, A, V3.unit(L1.v), V3.unit(V3.sub(B, A)), 0.25, c.ink); rightMark(S, c, B, V3.unit(L3.v), V3.unit(V3.sub(A, B)), 0.25, c.ink);
      S.label(A, "(3, 1, 1)", { color: c.fa, size: 12, w: "700", dx: -70, dy: 18 }); S.label(B, "(2.5, 2, 1.5)", { color: c.vio, size: 12, w: "700" });
      S.label(V3.add(L1.P, V3.mul(L1.v, -1.2)), "L₁", { color: c.fa, size: 14, w: "700" }); S.label(V3.add(L3.P, V3.mul(L3.v, -1.5)), "L₂", { color: c.vio, size: 14, w: "700" });
    }
  }, {
    az: -15, el: 22, range: 4.3, center: [1, 0.8, 1],
    pick: (x, y, f) => (mode === "skew" ? null : nearest3(f, [mode === "plane" ? P1 : Q], x, y, 22)),
    drag: (h, x, y, f) => {
      const p = mode === "plane" ? P1 : Q, q = dragView(f, p, x, y); if (!q) return;
      const s = q.map(w => clamp(snap(w), -3.5, 4));
      if (mode === "plane") P1 = s; else Q = s; upd();
    }
  });
  function upd() {
    let s;
    if (mode === "plane") {
      const val = V3.dot(n, P1) - d;
      s = tr(`평면 x + 2y + 2z = 4, P₁ = ${pt(P1, 1)}\n(n · P₁ − d)/|n| = (${fx(V3.dot(n, P1), 2)} − 4)/3${eqT(val / 3, 3)}${fx(val / 3, 3)} (부호 = normal 쪽 +, 반대쪽 −) → 거리 D${eqT(Math.abs(val) / 3, 3)}${fx(Math.abs(val) / 3, 3)}`,
        `plane x + 2y + 2z = 4, P₁ = ${pt(P1, 1)}\n(n · P₁ − d)/|n| = (${fx(V3.dot(n, P1), 2)} − 4)/3${eqT(val / 3, 3)}${fx(val / 3, 3)} (sign: + on the normal's side, − on the other) → distance D${eqT(Math.abs(val) / 3, 3)}${fx(Math.abs(val) / 3, 3)}`);
    } else if (mode === "line") {
      const cr = V3.cross(Q, v), foot = V3.mul(v, V3.dot(Q, v) / V3.dot(v, v));
      s = tr(`직선 t⟨1, 1, 1⟩, Q = ${pt(Q, 1)}: Q × v = ${vtxt(cr)}, |Q × v|${eqT(V3.len(cr), 3)}${fx(V3.len(cr), 3)} (평행사변형 넓이)\n÷ |v|${eqT(V3.len(v), 3)}${fx(V3.len(v), 3)} → 거리 ${fx(V3.len(cr) / V3.len(v), 3)} · 가장 가까운 점 ${pt(foot, 3)}`,
        `line t⟨1, 1, 1⟩, Q = ${pt(Q, 1)}: Q × v = ${vtxt(cr)}, |Q × v|${eqT(V3.len(cr), 3)}${fx(V3.len(cr), 3)} (parallelogram area)\n÷ |v|${eqT(V3.len(v), 3)}${fx(V3.len(v), 3)} → distance ${fx(V3.len(cr) / V3.len(v), 3)} · closest point ${pt(foot, 3)}`);
    } else s = tr("§2의 skew인 두 직선: common perpendicular의 방향 = v₁ × v₂ = ⟨1, −2, −1⟩, 길이 3/√6 ≈ 1.225 (양 끝에서 두 직선과 직각)", "The skew lines of §2: the common perpendicular points along v₁ × v₂ = ⟨1, −2, −1⟩ and has length 3/√6 ≈ 1.225 (at right angles to both lines)");
    setText("r6", s); f.repaint();
  }
  // 보기마다 잘 보이는 각도 (점–직선은 평행사변형을 정면에서) / a good view per mode (point–line faces the parallelogram)
  const CAM = { plane: [-15, 22], line: [-100, 30], skew: [-15, 22] };
  bindSeg("i6m", k => { mode = k; [f.view.az, f.view.el] = CAM[k]; [f.view.az0, f.view.el0] = CAM[k]; upd(); });
  upd();
})();
