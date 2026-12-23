/* 1장 공간과 vector: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 1, Space and Vectors: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: x component = 주황 (c.miss), y = 초록 (c.ok), z = 파랑 (c.sig); vector a = 빨강 (c.fa), b = 보라 (c.vio), 결과 = 검정 (c.ink) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const pt = (p, d = 1) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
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
/* 두 꼭짓점 p, q의 점선 상자 / dashed box with opposite corners p and q */
function wireBox(S, c, p, q, o = {}) {
  const X = [p[0], q[0]], Y = [p[1], q[1]], Z = [p[2], q[2]];
  const P = (i, j, k) => [X[i], Y[j], Z[k]];
  const E = [];
  for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) E.push([P(0, j, k), P(1, j, k)]);
  for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) E.push([P(i, 0, k), P(i, 1, k)]);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) E.push([P(i, j, 0), P(i, j, 1)]);
  E.forEach(([a, b]) => { if (V3.len(V3.sub(a, b)) > 1e-9) S.curve([a, b], { color: o.color || c.muted, lw: 1, dash: [4, 4], alpha: o.alpha ?? 0.7 }); });
}
/* 직각 표시 / right-angle mark at q between unit directions u and v (size s) */
function rightMark(S, c, q, u, v, s, color) {
  S.curve([V3.add(q, V3.mul(u, s)), V3.add(V3.add(q, V3.mul(u, s)), V3.mul(v, s)), V3.add(q, V3.mul(v, s))], { color: color || c.muted, lw: 1.3, bias: 0.05 });
}
/* 보는 화면과 나란한 평면 안에서 끌기 / drag within the plane facing the viewer */
function dragView(f, p, sx, sy) { const n = f.view.d; return f.pickPlane(sx, sy, n, V3.dot(n, p)); }

/* ---------- §1 세 걸음 좌표 / three-walk coordinates ---------- */
(function () {
  let P = [2, 3, 4];
  const ax = ["i1x", "i1y", "i1z"], out = ["o1x", "o1y", "o1z"];
  const f = fig3("cv1", H3, (S, c) => {
    S.axes({ x: [-4.5, 4.9], y: [-4.5, 4.9], z: [-4.5, 4.9], ticks: 1, labels: t => t % 2 === 0, grid: "xy", gstep: 1 });
    wireBox(S, c, O3, P);
    walks(S, c, O3, P, { lw: 3, head: 11 });
    const sh = [[P[0], P[1], 0], [0, P[1], P[2]], [P[0], 0, P[2]]];
    sh.forEach(q => {
      if (V3.len(V3.sub(P, q)) < 1e-9) return;
      S.seg(P, q, { color: c.muted, lw: 1.2, dash: [3, 3] });
      S.point(q, { r: 4, fill: c.bg, stroke: c.muted });
      S.label(q, pt(q), { color: c.muted, size: 11, w: "500" });
    });
    S.point(P, { r: 6.5, fill: c.ink });
    S.label(P, "P" + pt(P), { color: c.ink, size: 13.5, w: "700" });
  }, {
    az: 32, el: 22, range: 5.7, offy: 8,
    pick: (x, y, f) => nearest3(f, [P], x, y, 22),
    drag: (h, x, y, f) => { const q = dragView(f, P, x, y); if (q) { P = q.map(v => clamp(snap(v), -4, 4)); upd(); } }
  });
  function upd() {
    ax.forEach((id, k) => { document.getElementById(id).value = P[k]; setText(out[k], fx(P[k], 1)); });
    const sg = P.map(v => (v > 0 ? "+" : v < 0 ? "−" : "0")).join(", ");
    setText("r1", tr(
      `P = ${pt(P)}   부호 (${sg})\n그림자: xy-평면 ${pt([P[0], P[1], 0])} · yz-평면 ${pt([0, P[1], P[2]])} · xz-평면 ${pt([P[0], 0, P[2]])}\nxy-평면까지 |z|${eqT(Math.abs(P[2]), 2)}${fx(Math.abs(P[2]), 2)} · z축까지 √(x² + y²)${eqT(Math.hypot(P[0], P[1]), 2)}${fx(Math.hypot(P[0], P[1]), 2)} · 원점까지 ${fx(V3.len(P), 2)}`,
      `P = ${pt(P)}   signs (${sg})\nshadows: xy-plane ${pt([P[0], P[1], 0])} · yz-plane ${pt([0, P[1], P[2]])} · xz-plane ${pt([P[0], 0, P[2]])}\nto the xy-plane |z|${eqT(Math.abs(P[2]), 2)}${fx(Math.abs(P[2]), 2)} · to the z axis √(x² + y²)${eqT(Math.hypot(P[0], P[1]), 2)}${fx(Math.hypot(P[0], P[1]), 2)} · to the origin ${fx(V3.len(P), 2)}`));
    f.repaint();
  }
  ax.forEach((id, k) => bindRange(id, out[k], v => fx(v, 1), v => { P[k] = v; upd(); }));
  upd();
})();

/* ---------- §2 거리 공식 유도 그림 / distance-formula derivation figure ---------- */
(function () {
  // 그림의 예: 세 걸음 (4, 4, 2) → 바닥 대각선 √32, 거리 6 / pictured example: walks (4, 4, 2) → floor diagonal √32, distance 6
  const D = [4, 4, 2], F = [4, 4, 0], X1 = [4, 0, 0];
  const opt = { az: -30, el: 27, range: 3.4, center: [2, 2, 0.9], hint: false };
  const base = (S, c) => {
    wireBox(S, c, O3, D, { alpha: 0.45 });
    S.point(O3, { r: 4, fill: c.ink }); S.point(D, { r: 4, fill: c.ink });
    S.label(O3, "P₁", { color: c.ink, dx: -22, dy: 4, size: 12 }); S.label(D, "P₂", { color: c.ink, size: 12 });
  };
  const fa = fig3("d2a", HS, (S, c) => {
    base(S, c);
    S.arrow(O3, X1, { color: c.miss, lw: 2.6, head: 9 }); S.arrow(X1, F, { color: c.ok, lw: 2.6, head: 9 });
    S.seg(O3, F, { color: c.fa, lw: 3.4 });
    rightMark(S, c, X1, [-1, 0, 0], [0, 1, 0], 0.5);
    S.label([2, 0, 0], "Δx = 4", { color: c.miss, dx: -30, dy: 20, size: 11.5 });
    S.label([4, 2, 0], "Δy = 4", { color: c.ok, dx: 4, dy: 18, size: 11.5 });
    S.label([2, 2, 0], "d_xy", { color: c.fa, dx: -6, dy: -10, size: 12.5 });
  }, opt);
  const fb = fig3("d2b", HS, (S, c) => {
    base(S, c);
    S.curve([O3, X1, F], { color: c.muted, lw: 1.2, alpha: 0.5 });
    S.seg(O3, F, { color: c.fa, lw: 3.4 });
    S.arrow(F, D, { color: c.sig, lw: 2.6, head: 9 });
    S.seg(O3, D, { color: c.ink, lw: 3.2 });
    rightMark(S, c, F, V3.unit([-1, -1, 0]), [0, 0, 1], 0.5);
    S.label([2, 2, 0], "d_xy", { color: c.fa, dx: 0, dy: 18, size: 12.5 });
    S.label([4, 4, 1], "Δz = 2", { color: c.sig, dx: 8, dy: 4, size: 11.5 });
    S.label([2, 2, 1], "d", { color: c.ink, dx: -10, dy: -10, size: 13, it: true });
  }, opt);
  const fc = fig3("d2c", HS, (S, c) => {
    base(S, c);
    walks(S, c, O3, D, { lw: 2.6, head: 9 });
    S.seg(O3, F, { color: c.fa, lw: 1.4, dash: [4, 3], alpha: 0.6 });
    S.seg(O3, D, { color: c.ink, lw: 3.4 });
    S.label([2, 2, 1], "d = 6", { color: c.ink, dx: -24, dy: -12, size: 13, w: "700" });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §2 구와 그 식 / a sphere and its equation ---------- */
(function () {
  const st = { a: 1, b: -1, c: 1, r: 2 };
  const f = fig3("cv2", H3, (S, c) => {
    S.axes({ x: [-4, 4.6], y: [-4, 4.6], z: [-4, 4.6], ticks: 1, labels: t => t % 2 === 0 });
    const C = [st.a, st.b, st.c], r = st.r;
    S.psurf((u, v) => [C[0] + r * Math.sin(u) * Math.cos(v), C[1] + r * Math.sin(u) * Math.sin(v), C[2] + r * Math.cos(u)], [0, Math.PI], [0, 2 * Math.PI], { nu: 16, nv: 30, color: c.sig, alpha: 0.5, mesh: 4 });
    const Q = V3.add(C, V3.mul(V3.unit([0.6, 1, 0.75]), r));
    S.seg(C, Q, { color: c.fa, lw: 2.8, bias: 20 });
    S.point(C, { r: 5, fill: c.ink, bias: 20 }); S.point(Q, { r: 4, fill: c.fa, bias: 20 });
    S.label(V3.lerp(C, Q, 0.55), "r" + eqT(r, 1) + fx(r, 1), { color: c.fa, size: 12.5 });
    S.label(C, "C" + pt(C), { color: c.ink, dx: -8, dy: 18, align: "right", size: 12 });
  }, { az: 32, el: 20, range: 5.3 });
  const sq = (v, a) => (a === 0 ? `${v}^2` : `(${v} ${a > 0 ? "-" : "+"} ${fx(Math.abs(a), 1)})^2`);
  const lin = (k, v) => (k === 0 ? "" : ` ${k > 0 ? "+" : "-"} ${Math.abs(k) === 1 ? "" : fx(Math.abs(k), 1)}${v}`);
  function upd() {
    const { a, b, c: cc, r } = st, k0 = a * a + b * b + cc * cc - r * r;
    const std = `${sq("x", a)} + ${sq("y", b)} + ${sq("z", cc)}${eqT(r * r, 2)}${fx(r * r, 2)}`;
    const exp = `x^2 + y^2 + z^2${lin(-2 * a, "x")}${lin(-2 * b, "y")}${lin(-2 * cc, "z")}${k0 === 0 ? "" : ` ${k0 > 0 ? "+" : "-"} ${fx(Math.abs(k0), 2)}`} = 0`;
    const el = document.getElementById("r2"); el.innerHTML = '<span class="t1"></span><br><span class="t2"></span><br><span class="t3"></span>';
    texInto(el.querySelector(".t1"), std); texInto(el.querySelector(".t2"), exp);
    const d0 = Math.hypot(a, b, cc);
    el.querySelector(".t3").textContent = tr(
      `원점에서 중심까지 ${fx(d0, 2)} ${d0 < r ? "<" : d0 > r ? ">" : "="} r${eqT(r, 1)}${fx(r, 1)} → 원점은 구의 ${d0 < r ? "안" : d0 > r ? "밖" : "위"}`,
      `origin to center ${fx(d0, 2)} ${d0 < r ? "<" : d0 > r ? ">" : "="} r${eqT(r, 1)}${fx(r, 1)} → the origin is ${d0 < r ? "inside" : d0 > r ? "outside" : "on"} the sphere`);
    f.repaint();
  }
  [["i2a", "o2a", "a"], ["i2b", "o2b", "b"], ["i2c", "o2c", "c"], ["i2r", "o2r", "r"]].forEach(([i, o, k]) => bindRange(i, o, v => fx(v, 1), v => { st[k] = v; upd(); }));
  upd();
})();

/* ---------- §3 식 하나 = 곡면 하나 / one equation, one surface ---------- */
(function () {
  let mode = "cyl", k = 1.5;
  const circ = (r, z0, n = 72) => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n), z0]);
  const f = fig3("cv3", H3, (S, c) => {
    S.axes({ x: [-3.6, 4], y: [-3.6, 4], z: [-3.4, 3.8], ticks: 1, labels: t => t % 2 === 0 });
    if (mode === "plane") S.plane([0, 0, k], [0, 0, 1], 3, { color: c.sig, alpha: 0.45 });
    if (mode === "diag") {
      S.plane([0, 0, 0], [1, -1, 0], 3.2, { color: c.sig, alpha: 0.42 });
      S.curve([[-2.6, -2.6, 0], [0, 0, 0], [2.6, 2.6, 0]], { color: c.fa, lw: 3.4, bias: 0.06 });
    }
    if (mode === "cyl") {
      S.psurf((t, z) => [2 * Math.cos(t), 2 * Math.sin(t), z], [0, 2 * Math.PI], [-2.8, 2.8], { nu: 40, nv: 8, color: c.sig, alpha: 0.5, mesh: 4 });
      S.curve(circ(2, 0), { color: c.fa, lw: 3.4, bias: 0.06 });
    }
    if (mode === "pcyl") {
      S.psurf((x, z) => [x, x * x, z], [-1.85, 1.85], [-2.8, 2.8], { nu: 30, nv: 8, color: c.sig, alpha: 0.5, mesh: 4 });
      S.curve(Array.from({ length: 61 }, (_, i) => { const x = -1.85 + 3.7 * i / 60; return [x, x * x, 0]; }), { color: c.fa, lw: 3.4, bias: 0.06 });
    }
    if (mode === "sphere" || mode === "cut") {
      S.psurf((u, v) => [3 * Math.sin(u) * Math.cos(v), 3 * Math.sin(u) * Math.sin(v), 3 * Math.cos(u)], [0, Math.PI], [0, 2 * Math.PI], { nu: 18, nv: 32, color: c.sig, alpha: mode === "cut" ? 0.32 : 0.5, mesh: 4 });
    }
    if (mode === "cut") {
      S.plane([0, 0, k], [0, 0, 1], 3.4, { color: c.miss, alpha: 0.28 });
      if (Math.abs(k) < 3) S.curve(circ(Math.sqrt(9 - k * k), k), { color: c.fa, lw: 3.6, bias: 0.3 });
      else if (Math.abs(k) === 3) S.point([0, 0, k], { r: 5, fill: c.fa });
    }
  }, { az: 35, el: 22, range: 4.7 });
  const TXT = {
    plane: () => tr(`z${eqT(k, 2)}${fx(k, 2)}: 높이 ${fx(k, 2)}에 놓인 수평 평면. x와 y는 아무 값이나 (자유 둘).`, `z${eqT(k, 2)}${fx(k, 2)}: the horizontal plane at height ${fx(k, 2)}; x and y are free (two freedoms).`),
    diag: () => tr("y = x: 평면에서는 직선 (빨강)이던 식. z가 없으니 z 방향으로 뻗어 z축을 품은 수직 평면이 됩니다.", "y = x: a line in the plane (red). z is missing, so it extends along z into a vertical plane containing the z axis."),
    cyl: () => tr("x² + y² = 4: 평면에서는 반지름 2인 원 (빨강). z가 식에 없으니 z 방향으로 끝없이 → 원기둥 (cylinder).", "x² + y² = 4: a circle of radius 2 in the plane (red). z is missing, so it runs on forever along z → a cylinder."),
    pcyl: () => tr("y = x²: 평면의 포물선 (빨강)을 z 방향으로 민 parabolic cylinder.", "y = x²: the plane parabola (red) slid along z, a parabolic cylinder."),
    sphere: () => tr("x² + y² + z² = 9: 원점까지 거리가 3인 점 전체 = 반지름 3인 구 (§2).", "x² + y² + z² = 9: every point at distance 3 from the origin = the sphere of radius 3 (§2)."),
    cut: () => Math.abs(k) < 3
      ? tr(`구 ∩ 평면 z${eqT(k, 2)}${fx(k, 2)}: x² + y² = 9 − ${fx(k * k, 4)}${eqT(9 - k * k, 4)}${fx(9 - k * k, 4)} → 반지름 ${fx(Math.sqrt(9 - k * k), 3)}인 원 (식 두 개 = 곡선).`, `sphere ∩ plane z${eqT(k, 2)}${fx(k, 2)}: x² + y² = 9 − ${fx(k * k, 4)}${eqT(9 - k * k, 4)}${fx(9 - k * k, 4)} → a circle of radius ${fx(Math.sqrt(9 - k * k), 3)} (two equations = a curve).`)
      : Math.abs(k) === 3 ? tr(`z${eqT(k, 2)}${fx(k, 2)}: 구와 한 점에서만 닿습니다 (0, 0, ${fx(k, 2)}).`, `z${eqT(k, 2)}${fx(k, 2)}: the plane touches the sphere at one point (0, 0, ${fx(k, 2)}).`)
        : tr(`|k| > 3: 평면이 구 밖에 있어 만나지 않습니다.`, `|k| > 3: the plane misses the sphere entirely.`)
  };
  function upd() { setText("r3", TXT[mode]()); f.repaint(); }
  bindSeg("i3s", v => { mode = v; upd(); });
  bindRange("i3k", "o3k", v => fx(v, 2), v => { k = v; upd(); });
  upd();
})();

/* ---------- §4 두 점이 정하는 vector / the vector between two points ---------- */
(function () {
  let P = [1, 2, 0], Q = [4, 3, 2];
  const f = fig3("cv4", H3, (S, c) => {
    S.axes({ x: [-2, 5.4], y: [-2, 5.4], z: [-2, 4.8], ticks: 1, labels: t => t % 2 === 0, grid: "xy" });
    const v = V3.sub(Q, P);
    walks(S, c, P, v, { lw: 2.2, head: 9 });
    S.arrow(P, Q, { color: c.fa, lw: 3.4, head: 13 });
    if (V3.len(v) > 1e-9) {
      S.arrow(O3, v, { color: c.fa, lw: 2, head: 10, dash: [6, 4], alpha: 0.75 });
      S.point(v, { r: 3.5, fill: c.fa });
      S.label(v, pt(v, 1), { color: c.fa, size: 11.5, w: "500" });
    }
    S.point(P, { r: 6, fill: c.ink }); S.point(Q, { r: 6, fill: c.ink });
    S.label(P, "P", { color: c.ink, dx: -16, dy: 4, size: 14, w: "700" }); S.label(Q, "Q", { color: c.ink, size: 14, w: "700" });
  }, {
    az: -32, el: 22, range: 4.8, center: [1.4, 1.4, 1],
    pick: (x, y, f) => nearest3(f, [P, Q], x, y, 22),
    drag: (h, x, y, f) => { const p = h === 0 ? P : Q, q = dragView(f, p, x, y); if (q) { const s = q.map(v => clamp(snap(v), -2, 4.5)); if (h === 0) P = s; else Q = s; upd(); } }
  });
  function upd() {
    const v = V3.sub(Q, P), L = V3.len(v);
    setText("r4", tr(
      `P = ${pt(P)} → Q = ${pt(Q)}\nPQ = Q − P${eqV(v, 1)}${vecStr(v, 1)} · |PQ| = √(${fx(v[0] * v[0], 2)} + ${fx(v[1] * v[1], 2)} + ${fx(v[2] * v[2], 2)})${eqT(L, 3)}${fx(L, 3)}\n원점에서 시작하면 끝점 ${pt(v)} = 이 vector의 position vector`,
      `P = ${pt(P)} → Q = ${pt(Q)}\nPQ = Q − P${eqV(v, 1)}${vecStr(v, 1)} · |PQ| = √(${fx(v[0] * v[0], 2)} + ${fx(v[1] * v[1], 2)} + ${fx(v[2] * v[2], 2)})${eqT(L, 3)}${fx(L, 3)}\nstarted at the origin it ends at ${pt(v)}: the position vector of the same vector`));
    f.repaint();
  }
  upd();
})();

/* ---------- §5 덧셈 유도 그림 / addition derivation figure ---------- */
(function () {
  const a = [3, 1, 0], b = [1, 2, 2], s = V3.add(a, b);
  const opt = { az: -35, el: 25, range: 2.9, center: [2, 1.5, 0.7], hint: false };
  const ground = (S, c) => { const g = { color: c.line, lw: 1, bias: -50 }; S.curve([[0, 0, 0], [4.6, 0, 0]], g); S.curve([[0, 0, 0], [0, 3.4, 0]], g); S.curve([[0, 0, 0], [0, 0, 2.2]], g); S.point(O3, { r: 3.5, fill: c.ink }); S.label(O3, "O", { color: c.muted, dx: -14, dy: 4, size: 11 }); };
  const fa = fig3("d5a", HS, (S, c) => {
    ground(S, c); walks(S, c, O3, a, { lw: 2.6 });
    S.arrow(O3, a, { color: c.fa, lw: 3.2, head: 11 }); S.label(a, "a", { color: c.fa, bold: true, size: 14 });
  }, opt);
  const fb = fig3("d5b", HS, (S, c) => {
    ground(S, c); S.arrow(O3, a, { color: c.fa, lw: 2.4, head: 10, alpha: 0.45 });
    walks(S, c, a, b, { lw: 2.6 });
    S.arrow(a, s, { color: c.vio, lw: 3.2, head: 11 }); S.label(V3.lerp(a, s, 0.55), "b", { color: c.vio, bold: true, size: 14, dx: -18 });
  }, opt);
  const fc = fig3("d5c", HS, (S, c) => {
    ground(S, c);
    S.arrow(O3, [3, 0, 0], { color: c.miss, lw: 2.8, head: 0.1 }); S.arrow([3, 0, 0], [4, 0, 0], { color: c.miss, lw: 2.8, head: 9, alpha: 0.55 });
    S.arrow([4, 0, 0], [4, 1, 0], { color: c.ok, lw: 2.8, head: 0.1 }); S.arrow([4, 1, 0], [4, 3, 0], { color: c.ok, lw: 2.8, head: 9, alpha: 0.55 });
    S.arrow([4, 3, 0], s, { color: c.sig, lw: 2.8, head: 9, alpha: 0.55 });
    S.arrow(O3, s, { color: c.ink, lw: 3.4, head: 12 }); S.label(s, "a + b", { color: c.ink, bold: true, size: 13 });
    S.label([2, 0, 0], "3 + 1", { color: c.miss, dx: -10, dy: 18, size: 11.5 }); S.label([4, 2, 0], "1 + 2", { color: c.ok, dx: 4, dy: 18, size: 11.5 }); S.label([4, 3, 1], "0 + 2", { color: c.sig, dx: 8, dy: 4, size: 11.5 });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §5 덧셈, 뺄셈, scalar 곱, 조합 / sums, differences, scalar multiples, combinations ---------- */
(function () {
  let a = [3, 1, 0], b = [1, 2, 2], mode = "sum", cc = 1.5;
  const f = fig3("cv5", H3, (S, c) => {
    S.axes({ x: [-3, 5.2], y: [-3, 5.2], z: [-2.6, 4.2], ticks: 1, labels: t => t % 2 === 0, grid: "xy" });
    const s = V3.add(a, b), d = V3.sub(a, b);
    if (mode === "span") {
      S.psurf((u, v) => V3.add(V3.mul(a, u), V3.mul(b, v)), [-1, 1.5], [-1, 1.5], { nu: 10, nv: 10, color: c.vio, alpha: 0.22, mesh: 2 });
      for (let i = -2; i <= 3; i++) for (let j = -2; j <= 3; j++) S.point(V3.add(V3.mul(a, i / 2), V3.mul(b, j / 2)), { r: 2.2, fill: c.muted, stroke: c.bg });
    }
    const ca = V3.mul(a, cc);
    if (V3.len(ca) > 1e-9) { S.seg(O3, ca, { color: c.fa, lw: 8, alpha: 0.22 }); S.point(ca, { r: 4, fill: c.fa }); S.label(ca, fx(cc, 1) + "a", { color: c.fa, size: 12, dy: 16, dx: 4 }); }
    S.arrow(O3, a, { color: c.fa, lw: 3, head: 12 }); S.arrow(O3, b, { color: c.vio, lw: 3, head: 12 });
    if (mode === "sum") {
      S.arrow(a, s, { color: c.vio, lw: 2, head: 10, dash: [6, 4], alpha: 0.8 }); S.arrow(b, s, { color: c.fa, lw: 2, head: 10, dash: [6, 4], alpha: 0.8 });
      S.arrow(O3, s, { color: c.ink, lw: 3.4, head: 13 }); S.label(s, "a + b", { color: c.ink, bold: true, size: 13 });
    }
    if (mode === "diff") {
      S.arrow(b, a, { color: c.ink, lw: 3.2, head: 12 }); S.label(V3.lerp(b, a, 0.5), "a − b", { color: c.ink, bold: true, size: 13 });
      S.arrow(O3, d, { color: c.ink, lw: 1.8, head: 10, dash: [6, 4], alpha: 0.7 });
    }
    S.label(a, "a", { color: c.fa, bold: true, size: 14 }); S.label(b, "b", { color: c.vio, bold: true, size: 14 });
    S.point(a, { r: 5, fill: c.fa }); S.point(b, { r: 5, fill: c.vio });
  }, {
    az: -35, el: 22, range: 4.6, center: [1.2, 1.2, 0.6],
    pick: (x, y, f) => nearest3(f, [a, b], x, y, 22),
    drag: (h, x, y, f) => { const p = h === 0 ? a : b, q = dragView(f, p, x, y); if (q) { const s = q.map(v => clamp(snap(v), -3, 4)); if (V3.len(s) < 1e-9) return; if (h === 0) a = s; else b = s; upd(); } }
  });
  function upd() {
    const s = V3.add(a, b), d = V3.sub(a, b), ca = V3.mul(a, cc);
    const L = [V3.len(a), V3.len(b), V3.len(s)];
    let line3 = "";
    if (mode === "span") {
      const n = V3.cross(a, b);
      line3 = V3.len(n) < 1e-9 ? tr("a와 b가 평행: 조합 s a + t b는 직선 하나뿐 (평면이 안 됨)", "a and b are parallel: the combinations s a + t b fill only a line, not a plane")
        : tr("회색 점 = s, t가 0.5 간격일 때의 s a + t b. 모두 원점을 지나는 한 평면 위에 있습니다.", "Grey dots = s a + t b with s, t in steps of 0.5; all lie on one plane through the origin.");
    } else line3 = tr(`|a + b|${eqT(L[2], 3)}${fx(L[2], 3)} ≤ |a| + |b|${eqT(L[0] + L[1], 3)}${fx(L[0] + L[1], 3)} (삼각 부등식)`, `|a + b|${eqT(L[2], 3)}${fx(L[2], 3)} ≤ |a| + |b|${eqT(L[0] + L[1], 3)}${fx(L[0] + L[1], 3)} (triangle inequality)`);
    setText("r5", `a${eqV(a, 1)}${vecStr(a, 1)} · b${eqV(b, 1)}${vecStr(b, 1)}\na + b${eqV(s, 1)}${vecStr(s, 1)} · a − b${eqV(d, 1)}${vecStr(d, 1)} · ${fx(cc, 1)}a${eqV(ca, 2)}${vecStr(ca, 2)}\n` + line3);
    f.repaint();
  }
  bindSeg("i5m", v => { mode = v; upd(); });
  bindRange("i5c", "o5c", v => fx(v, 1), v => { cc = v; upd(); });
  upd();
})();

/* ---------- §6 길이, unit vector, i·j·k / length, unit vector, i, j, k ---------- */
(function () {
  let v = [2, -1, 2];
  const circle = (pl, n = 72) => Array.from({ length: n + 1 }, (_, i) => { const t = 2 * Math.PI * i / n, a = Math.cos(t), b = Math.sin(t); return pl === "xy" ? [a, b, 0] : pl === "xz" ? [a, 0, b] : [0, a, b]; });
  const f = fig3("cv6", H3, (S, c) => {
    S.axes({ x: [-3.2, 3.7], y: [-3.2, 3.7], z: [-3.2, 3.7], ticks: 1, labels: t => t % 2 === 0 });
    S.psurf((p, q) => [Math.sin(p) * Math.cos(q), Math.sin(p) * Math.sin(q), Math.cos(p)], [0, Math.PI], [0, 2 * Math.PI], { nu: 12, nv: 24, color: c.muted, alpha: 0.16, mesh: 0 });
    ["xy", "xz", "yz"].forEach(pl => S.curve(circle(pl), { color: c.muted, lw: 1, alpha: 0.7 }));
    wireBox(S, c, O3, v, { alpha: 0.5 });
    walks(S, c, O3, v, { lw: 1.6, head: 8, alpha: 0.85 });
    S.arrow(O3, [1, 0, 0], { color: c.miss, lw: 3.4, head: 10 }); S.arrow(O3, [0, 1, 0], { color: c.ok, lw: 3.4, head: 10 }); S.arrow(O3, [0, 0, 1], { color: c.sig, lw: 3.4, head: 10 });
    S.label([1, 0, 0], "i", { color: c.miss, bold: true, size: 14, dx: -4, dy: 16 }); S.label([0, 1, 0], "j", { color: c.ok, bold: true, size: 14, dy: 14 }); S.label([0, 0, 1], "k", { color: c.sig, bold: true, size: 14, dx: -16 });
    S.arrow(O3, v, { color: c.fa, lw: 3, head: 12 }); S.point(v, { r: 5.5, fill: c.fa });
    S.label(v, "v", { color: c.fa, bold: true, size: 15 });
    const u = V3.unit(v);
    S.arrow(O3, u, { color: c.ink, lw: 3.6, head: 11, bias: 0.2 }); S.point(u, { r: 3.5, fill: c.ink, bias: 0.25 });
    S.label(u, "u", { color: c.ink, bold: true, size: 14, dx: 8, dy: 14 });
  }, {
    az: 30, el: 22, range: 3.9,
    pick: (x, y, f) => nearest3(f, [v], x, y, 22),
    drag: (h, x, y, f) => { const q = dragView(f, v, x, y); if (q) { const s = q.map(t => clamp(snap(t), -3, 3)); if (V3.len(s) > 1e-9) { v = s; upd(); } } }
  });
  const sgn = (k, s) => (k === 0 ? "" : (k > 0 ? " + " : " − ") + (Math.abs(k) === 1 ? "" : fx(Math.abs(k), 1)) + s);
  function upd() {
    const L = V3.len(v), u = V3.mul(v, 1 / L), ang = u.map(x => Math.acos(clamp(x, -1, 1)) * 180 / Math.PI);
    let ijk = (sgn(v[0], "i") + sgn(v[1], "j") + sgn(v[2], "k")).replace(/^ \+ /, "").replace(/^ − /, "−");
    setText("r6", tr(
      `v${eqV(v, 1)}${vecStr(v, 1)} = ${ijk}\n|v| = √(${fx(v[0] * v[0], 2)} + ${fx(v[1] * v[1], 2)} + ${fx(v[2] * v[2], 2)})${eqT(L, 3)}${fx(L, 3)} · u = v/|v|${eqV(u, 3)}${vecStr(u, 3)}\ndirection angles α${eqT(ang[0], 1)}${fx(ang[0], 1)}°, β${eqT(ang[1], 1)}${fx(ang[1], 1)}°, γ${eqT(ang[2], 1)}${fx(ang[2], 1)}° (u의 component = cos α, cos β, cos γ)`,
      `v${eqV(v, 1)}${vecStr(v, 1)} = ${ijk}\n|v| = √(${fx(v[0] * v[0], 2)} + ${fx(v[1] * v[1], 2)} + ${fx(v[2] * v[2], 2)})${eqT(L, 3)}${fx(L, 3)} · u = v/|v|${eqV(u, 3)}${vecStr(u, 3)}\ndirection angles α${eqT(ang[0], 1)}${fx(ang[0], 1)}°, β${eqT(ang[1], 1)}${fx(ang[1], 1)}°, γ${eqT(ang[2], 1)}${fx(ang[2], 1)}° (u's components = cos α, cos β, cos γ)`));
    f.repaint();
  }
  upd();
})();

/* ---------- §7 세 cable과 힘 다각형 / three cables and the force polygon ---------- */
(function () {
  const A0 = [[-2, -1, 2], [2, -1, 2], [1, 2, 2]], NM = ["A", "B", "C"], TN = ["T_A", "T_B", "T_C"];
  let An = A0.map(p => p.slice()), W = 80;
  const SC = 1 / 25;  // 그림에서 25 N = 1 / 25 N per unit in the picture
  const cols = c => [c.fa, c.vio, c.ok];
  const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  function solve() {
    // U의 열 = cable 방향 unit vector; U T = (0, 0, W)를 Cramer로 / columns of U = cable unit vectors; solve U T = (0, 0, W) by Cramer's rule
    const u = An.map(p => V3.unit(p)), U = [0, 1, 2].map(r => u.map(col => col[r])), D = det3(U), rhs = [0, 0, W];
    if (Math.abs(D) < 1e-6) return { ok: false, u };
    const T = [0, 1, 2].map(k => det3(U.map((row, r) => row.map((x, j) => (j === k ? rhs[r] : x)))) / D);
    return { ok: true, u, T };
  }
  const H7 = w => Math.round(Math.min(400, Math.max(270, w * 0.92)));
  const f1 = fig3("cv7", H7, (S, c) => {
    const R = solve(), C = cols(c);
    S.axes({ x: [-3, 3.3], y: [-3, 3.3], z: [-3.6, 2.8], ticks: 0, color: c.line });
    S.plane([0, 0, 2], [0, 0, 1], 3, { color: c.muted, alpha: 0.16, n: 4, edgeColor: c.muted });
    An.forEach((p, i) => {
      S.seg(O3, p, { color: c.muted, lw: 1.4 });
      S.point(p, { r: 5.5, fill: c.bg, stroke: C[i], ring: true });
      S.label(p, NM[i], { color: C[i], size: 13, w: "700" });
      if (R.ok) { const t = V3.mul(R.u[i], R.T[i] * SC); if (Math.abs(R.T[i]) > 0.5) S.arrow(O3, t, { color: C[i], lw: 3, head: 11, dash: R.T[i] < 0 ? [5, 4] : null }); }
    });
    S.arrow(O3, [0, 0, -W * SC], { color: c.sig, lw: 3, head: 11 }); S.label([0, 0, -W * SC], "W", { color: c.sig, bold: true, size: 13 });
    S.point(O3, { r: 5, fill: c.ink });
    S.text2d(10, 18, tr("천장 z = 2 m, 고리 = 원점, 화살표 1칸 = 25 N", "ceiling z = 2 m, ring = origin, 1 unit of arrow = 25 N"), { color: c.muted, size: 11 });
  }, {
    az: 36, el: 18, range: 3.6, center: [0, 0, 0],
    pick: (x, y, f) => nearest3(f, An, x, y, 20),
    drag: (h, x, y, f) => { const q = f.pickPlane(x, y, [0, 0, 1], 2); if (q) { An[h] = [clamp(snap(q[0], 0.25), -3, 3), clamp(snap(q[1], 0.25), -3, 3), 2]; upd(); } }
  });
  const f2 = fig3("cv7b", H7, (S, c) => {
    const R = solve(), C = cols(c);
    if (!R.ok) { S.text2d(10, 18, tr("세 cable이 한 평면에 있어 풀 수 없습니다", "The three cables lie in one plane: no solution"), { color: c.fa, size: 12 }); return; }
    let p = O3;
    R.u.forEach((u, i) => { const q = V3.add(p, V3.mul(u, R.T[i] * SC)); if (Math.abs(R.T[i]) > 0.5) S.arrow(p, q, { color: C[i], lw: 3, head: 11, dash: R.T[i] < 0 ? [5, 4] : null }); S.label(V3.lerp(p, q, 0.5), TN[i], { color: C[i], size: 12.5, dx: i === 0 ? -34 : 8 }); p = q; });
    const q = V3.add(p, [0, 0, -W * SC]);
    S.arrow(p, q, { color: c.sig, lw: 3, head: 11 }); S.label(V3.lerp(p, q, 0.5), "W", { color: c.sig, bold: true, size: 13 });
    S.point(O3, { r: 5.5, fill: c.ink }); S.label(O3, tr("출발 = 끝", "start = end"), { color: c.ink, size: 11.5, dx: 8, dy: 16 });
    S.text2d(10, 18, tr("힘 다각형 (머리에 꼬리 잇기)", "Force polygon (tip to tail)"), { color: c.muted, size: 11 });
  }, { az: 36, el: 18, range: 2.2, center: [0, 0, 1.5], hint: false });
  link3([f1, f2]);
  function upd() {
    const R = solve();
    let s;
    if (!R.ok) s = tr("세 cable이 한 평면 위에 있어 무게를 받칠 수 없습니다 (식 3개가 독립이 아님).", "The three cables lie in one plane and cannot hold the weight (the 3 equations are not independent).");
    else {
      s = `T_A${eqT(R.T[0], 1)}${fx(R.T[0], 1)} N · T_B${eqT(R.T[1], 1)}${fx(R.T[1], 1)} N · T_C${eqT(R.T[2], 1)}${fx(R.T[2], 1)} N · ` + tr(`합 ${fx(R.T[0] + R.T[1] + R.T[2], 1)} N (W = ${W} N)`, `sum ${fx(R.T[0] + R.T[1] + R.T[2], 1)} N (W = ${W} N)`);
      s += "\n" + tr("고정점 ", "anchors ") + An.map((p, i) => NM[i] + pt(p, 2)).join(" · ");
      const neg = R.T.map((t, i) => (t < -1e-9 ? NM[i] : null)).filter(Boolean);
      if (neg.length) s += "\n" + tr(`⚠ cable ${neg.join(", ")}의 tension이 음수: 밀어야 한다는 뜻이라 이 배치로는 매달 수 없습니다.`, `⚠ cable ${neg.join(", ")} has negative tension: it would have to push, so this layout cannot hold the lamp.`);
    }
    setText("r7", s); f1.repaint(); f2.repaint();
  }
  bindRange("i7w", "o7w", v => v + " N", v => { W = v; upd(); });
  document.getElementById("b7r").addEventListener("click", () => { An = A0.map(p => p.slice()); upd(); });
  upd();
})();
