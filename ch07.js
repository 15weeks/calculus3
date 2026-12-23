/* 7장 partial derivative와 tangent plane: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 7, Partial Derivatives and Tangent Planes: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: x 방향 = 주황 (c.miss), y 방향 = 초록 (c.ok), 높이 변화 = 파랑 (c.sig), normal·dz = 빨강 (c.fa), tangent plane = 회색 (c.ink) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const H2 = w => Math.round(Math.min(400, Math.max(270, w * 0.92)));   // 나란한 두 그림 / side-by-side figures
const snap = (v, st = 0.1) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const lin = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

/* 이 장의 주 예제 / the chapter's main example: f = 4 − x² − 2y² */
const F = (x, y) => 4 - x * x - 2 * y * y, Fx = x => -2 * x, Fy = y => -4 * y;
const inDome = (x, y) => x * x + 2 * y * y <= 3.9;
function dome(S, c, o = {}) {   // 타원 바닥 위의 돔 (z ≥ 0) / the dome over its elliptical base (z ≥ 0)
  S.psurf((r, t) => [2 * r * Math.cos(t), Math.SQRT2 * r * Math.sin(t), 4 - 4 * r * r], [0, 1], [0, 2 * Math.PI], { nu: 12, nv: 40, color: c.sig, colorBy: "z", zrange: [0, 4], alpha: o.alpha ?? 0.72, mesh: o.mesh ?? 3 });
}
const xSlice = (b, ext = 0) => { const m = Math.sqrt(Math.max(0, 4 - 2 * b * b)) + ext; return lin(-m, m, 50).map(x => [x, b, F(x, b)]); };
const ySlice = (a, ext = 0) => { const m = Math.sqrt(Math.max(0, (4 - a * a) / 2)) + ext; return lin(-m, m, 50).map(y => [a, y, F(a, y)]); };

/* ---------- §1 partial derivative 유도 그림 / partial-derivative derivation figure ---------- */
(function () {
  const A = [1, 1, 1], h = 0.5, B = [1 + h, 1, F(1 + h, 1)];
  const opt = { az: -78, el: 16, range: 2.4, center: [0.1, 0.6, 1.2], hint: false };
  const base = (S, c) => {
    dome(S, c, { alpha: 0.16, mesh: 0 });
    S.plane([0, 1, 1.5], [0, 1, 0], 2, { color: c.miss, alpha: 0.1, n: 2, edgeColor: c.miss });
  };
  const curve = (S, c, lw, al) => S.curve(lin(-1.6, 1.6, 50).map(x => [x, 1, F(x, 1)]), { color: c.miss, lw, alpha: al, bias: 0.2 });
  const fa = fig3("d1a", HS, (S, c) => {
    base(S, c); curve(S, c, 3.4, 1);
    S.point(A, { r: 4.5, fill: c.ink }); S.label(A, "P", { color: c.ink, size: 12, w: "700" });
    S.label([-1.6, 1, 2.6], "y = 1", { color: c.miss, size: 12, w: "700", dx: 0 });
  }, opt);
  const fb = fig3("d1b", HS, (S, c) => {
    base(S, c); curve(S, c, 2, 0.7);
    const C = [B[0], 1, A[2]];
    S.seg(V3.add(A, V3.mul(V3.sub(B, A), -0.5)), V3.add(A, V3.mul(V3.sub(B, A), 1.5)), { color: c.fa, lw: 1.8, bias: 0.3 });
    S.seg(A, C, { color: c.miss, lw: 2.6, bias: 0.4 }); S.arrow(C, B, { color: c.sig, lw: 2.6, head: 8, bias: 0.4 });
    S.point(A, { r: 4.5, fill: c.ink }); S.point(B, { r: 4, fill: c.fa });
    S.label(V3.lerp(A, C, 0.5), "h", { color: c.miss, size: 12.5, dy: -8, it: true });
    S.label(V3.lerp(C, B, 0.5), "Δz", { color: c.sig, size: 12.5, dx: 8 });
  }, opt);
  const fc = fig3("d1c", HS, (S, c) => {
    base(S, c); curve(S, c, 2, 0.7);
    [0.5, 0.25].forEach(hh => { const Bh = [1 + hh, 1, F(1 + hh, 1)]; S.seg(V3.add(A, V3.mul(V3.sub(Bh, A), -0.6)), V3.add(A, V3.mul(V3.sub(Bh, A), 1.6)), { color: c.fa, lw: 1.2, alpha: 0.45, bias: 0.25 }); });
    const t = [1, 0, -2], u = V3.mul(t, 0.55);
    S.seg(V3.sub(A, u), V3.add(A, u), { color: c.miss, lw: 3.4, bias: 0.4 });
    S.point(A, { r: 4.5, fill: c.ink });
    S.label(V3.add(A, u), tr("기울기 −2", "slope −2"), { color: c.miss, size: 12, w: "700" });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §1 곡면 위의 점과 두 단면 / a point on the surface and its two slices ---------- */
(function () {
  let a = 1, b = 1;
  const f1 = fig3("cv1", H2, (S, c) => {
    dome(S, c, { alpha: 0.55, mesh: 3 });
    S.plane([0, b, 1.6], [0, 1, 0], 2.2, { color: c.miss, alpha: 0.08, n: 2, edgeColor: c.miss });
    S.plane([a, 0, 1.6], [1, 0, 0], 2.2, { color: c.ok, alpha: 0.08, n: 2, edgeColor: c.ok });
    S.curve(xSlice(b), { color: c.miss, lw: 3, bias: 0.3 });
    S.curve(ySlice(a), { color: c.ok, lw: 3, bias: 0.3 });
    const P = [a, b, F(a, b)], tu = V3.mul([1, 0, Fx(a)], 0.5), tv = V3.mul([0, 1, Fy(b)], 0.4);
    S.seg(V3.sub(P, tu), V3.add(P, tu), { color: c.miss, lw: 2.2, dash: [5, 3], bias: 0.5 });
    S.seg(V3.sub(P, tv), V3.add(P, tv), { color: c.ok, lw: 2.2, dash: [5, 3], bias: 0.5 });
    S.seg([a, b, 0], P, { color: c.muted, lw: 1.2, dash: [3, 3] });
    S.point(P, { r: 5.5, fill: c.ink, bias: 0.6 }); S.point([a, b, 0], { r: 5, fill: c.ink });
    S.label([a, b, 0], `(${fx(a, 1)}, ${fx(b, 1)})`, { color: c.ink, size: 12, dx: 8, dy: 16 });
    S.curve(lin(0, 2 * Math.PI, 60).map(t => [2 * Math.cos(t), Math.SQRT2 * Math.sin(t), 0]), { color: c.muted, lw: 1, alpha: 0.7, bias: -30 });
  }, {
    az: 28, el: 24, range: 2.9, center: [0, 0, 1.3],
    pick: (x, y, f) => nearest3(f, [[a, b, 0], [a, b, F(a, b)]], x, y, 22),
    drag: (hh, x, y, f) => { const q = f.pickPlane(x, y, [0, 0, 1], 0); if (q) { const na = clamp(snap(q[0]), -1.8, 1.8), nb = clamp(snap(q[1]), -1.3, 1.3); if (inDome(na, nb)) { a = na; b = nb; upd(); } } }
  });
  const f2 = fig("cv1b", H2, (ctx, w, h, c) => {
    const pad = 46, ph = (h - 30) / 2 - 22;
    const P1 = { l: pad, t: 26, w: w - pad - 16, h: ph }, P2 = { l: pad, t: 26 + ph + 44, w: w - pad - 16, h: ph };
    const draw = (box, xr, g, s0, slope, col, name, slTxt) => {
      const A = axes(ctx, c, box, xr, [-2, 4.5], { xt: [-2, -1, 0, 1, 2].filter(v => v >= xr[0] && v <= xr[1]), yt: [-2, 0, 2, 4], cross: true, xlabel: name[0], ylabel: "z", xit: true, yit: true });
      clipBox(ctx, box);
      line(ctx, lin(xr[0], xr[1], 80).map(v => [A.X(v), A.Y(g(v))]), col, 2.6);
      line(ctx, [[A.X(s0 - 1), A.Y(g(s0) - slope)], [A.X(s0 + 1), A.Y(g(s0) + slope)]], col, 1.8, [5, 3]);
      ctx.restore();
      dot(ctx, A.X(s0), A.Y(g(s0)), 5, c.ink);
      txt(ctx, name[1], box.l + 4, box.t - 8, { color: col, size: 12, w: "600" });
      txt(ctx, slTxt, box.l + box.w, box.t - 8, { color: col, size: 12, w: "700", align: "right" });
    };
    draw(P1, [-2, 2], x => F(x, b), a, Fx(a), c.miss, ["x", tr(`z = f(x, ${fx(b, 1)})  (y 고정)`, `z = f(x, ${fx(b, 1)})  (y fixed)`)], `f_x${eqT(Fx(a), 2)}${fx(Fx(a), 2)}`);
    draw(P2, [-1.5, 1.5], y => F(a, y), b, Fy(b), c.ok, ["y", tr(`z = f(${fx(a, 1)}, y)  (x 고정)`, `z = f(${fx(a, 1)}, y)  (x fixed)`)], `f_y${eqT(Fy(b), 2)}${fx(Fy(b), 2)}`);
  });
  function upd() {
    setText("r1", tr(`P = (${fx(a, 1)}, ${fx(b, 1)}) · f = 4 − ${fx(a * a, 2)} − 2(${fx(b * b, 2)})${eqT(F(a, b), 3)}${fx(F(a, b), 3)}\nf_x(a, b) = −2a${eqT(Fx(a), 2)}${fx(Fx(a), 2)} (주황 단면의 기울기) · f_y(a, b) = −4b${eqT(Fy(b), 2)}${fx(Fy(b), 2)} (초록 단면의 기울기)`,
      `P = (${fx(a, 1)}, ${fx(b, 1)}) · f = 4 − ${fx(a * a, 2)} − 2(${fx(b * b, 2)})${eqT(F(a, b), 3)}${fx(F(a, b), 3)}\nf_x(a, b) = −2a${eqT(Fx(a), 2)}${fx(Fx(a), 2)} (slope of the orange slice) · f_y(a, b) = −4b${eqT(Fy(b), 2)}${fx(Fy(b), 2)} (slope of the green slice)`));
    f1.repaint(); paint(f2);
  }
  upd();
})();

/* ---------- §2 Clairaut 유도 그림 (z = xy) / Clairaut derivation figure (z = xy) ---------- */
(function () {
  const g = (x, y) => x * y, a = 0.5, b = 0.5, h = 1, k = 1;
  const opt = { az: -68, el: 14, range: 1.55, center: [0.8, 0.8, 1.05], hint: false };
  const base = (S, c) => S.surface(g, [0, 1.6], [0, 1.6], { n: 12, color: c.sig, colorBy: "z", alpha: 0.28, mesh: 2 });
  const xline = yy => lin(0, 1.6, 20).map(x => [x, yy, g(x, yy)]);
  const tri = (S, c, yy, col) => {   // 기울기 삼각형 / slope triangle
    const p = [a, yy, g(a, yy)], q = [a + h, yy, g(a, yy)], r = [a + h, yy, g(a + h, yy)];
    S.seg(p, q, { color: c.miss, lw: 1.8, dash: [4, 3], bias: 0.3 }); S.seg(q, r, { color: c.sig, lw: 1.8, dash: [4, 3], bias: 0.3 });
    S.point(p, { r: 3.5, fill: col }); S.point(r, { r: 3.5, fill: col });
  };
  const fa = fig3("d2a", HS, (S, c) => {
    base(S, c); S.curve(xline(b), { color: c.miss, lw: 3.2, bias: 0.25 }); tri(S, c, b, c.miss);
    S.label([1.6, b, g(1.6, b)], tr("기울기 0.5", "slope 0.5"), { color: c.miss, size: 12, w: "700" });
  }, opt);
  const fb = fig3("d2b", HS, (S, c) => {
    base(S, c); S.curve(xline(b), { color: c.miss, lw: 1.8, alpha: 0.5, bias: 0.25 });
    S.curve(xline(b + k), { color: c.fa, lw: 3.2, bias: 0.25 }); tri(S, c, b + k, c.fa);
    S.label([1.2, b + k, g(1.2, b + k)], tr("기울기 1.5", "slope 1.5"), { color: c.fa, size: 12, w: "700", dx: -84, dy: -4 });
  }, opt);
  const fc = fig3("d2c", HS, (S, c) => {
    base(S, c);
    const Cn = [[a, b, "+"], [a + h, b, "−"], [a, b + k, "−"], [a + h, b + k, "+"]];
    S.curve([[a, b, 0], [a + h, b, 0], [a + h, b + k, 0], [a, b + k, 0], [a, b, 0]], { color: c.muted, lw: 1.2, bias: -1 });
    Cn.forEach(([x, y, sg]) => {
      const z = g(x, y), col = sg === "+" ? c.ok : c.fa;
      S.seg([x, y, 0], [x, y, z], { color: c.muted, lw: 1.2, dash: [3, 3] });
      S.point([x, y, z], { r: 5, fill: col, bias: 0.3 });
      S.label([x, y, z], `${sg} ${fx(z, 2)}`, { color: col, size: 12, w: "700" });
    });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §3 tangent plane 유도 그림 / tangent-plane derivation figure ---------- */
(function () {
  const P = [1, 1, 1], u = [1, 0, -2], v = [0, 1, -4], n = V3.cross(u, v);   // n = (2, 4, 1)
  const su = V3.mul(u, 0.32), sv = V3.mul(v, 0.28), sn = V3.mul(n, 0.24);
  const opt = { az: 25, el: 55, range: 1.05, center: [1, 1, 0.95], hint: false };
  const patch = (S, c, al) => S.surface(F, [0.6, 1.4], [0.6, 1.4], { n: 12, color: c.sig, colorBy: "z", alpha: al, mesh: 3 });
  const vecs = (S, c) => {
    S.seg(V3.sub(P, V3.mul(u, 0.3)), V3.add(P, V3.mul(u, 0.3)), { color: c.miss, lw: 1.2, alpha: 0.6, bias: 0.3 });
    S.seg(V3.sub(P, V3.mul(v, 0.22)), V3.add(P, V3.mul(v, 0.22)), { color: c.ok, lw: 1.2, alpha: 0.6, bias: 0.3 });
    S.arrow(P, V3.add(P, su), { color: c.miss, lw: 3, head: 10, bias: 0.5 }); S.arrow(P, V3.add(P, sv), { color: c.ok, lw: 3, head: 10, bias: 0.5 });
    S.label(V3.add(P, su), "u", { color: c.miss, bold: true, size: 14 }); S.label(V3.add(P, sv), "v", { color: c.ok, bold: true, size: 14, dx: -16 });
  };
  const fa = fig3("d3a", HS, (S, c) => { patch(S, c, 0.6); vecs(S, c); S.point(P, { r: 4.5, fill: c.ink, bias: 0.6 }); }, opt);
  const fb = fig3("d3b", HS, (S, c) => {
    patch(S, c, 0.35); vecs(S, c);
    S.arrow(P, V3.add(P, sn), { color: c.fa, lw: 3.2, head: 11, bias: 0.6 }); S.label(V3.add(P, sn), "n", { color: c.fa, bold: true, size: 14 });
    const ru = V3.unit(u), rn = V3.unit(n), rv = V3.unit(v);
    S.curve([V3.add(P, V3.mul(ru, 0.09)), V3.add(V3.add(P, V3.mul(ru, 0.09)), V3.mul(rn, 0.09)), V3.add(P, V3.mul(rn, 0.09))], { color: c.ink, lw: 1.2, bias: 0.7 });
    S.curve([V3.add(P, V3.mul(rv, 0.09)), V3.add(V3.add(P, V3.mul(rv, 0.09)), V3.mul(rn, 0.09)), V3.add(P, V3.mul(rn, 0.09))], { color: c.ink, lw: 1.2, bias: 0.7 });
    S.point(P, { r: 4.5, fill: c.ink, bias: 0.6 });
  }, opt);
  const fc = fig3("d3c", HS, (S, c) => {
    patch(S, c, 0.45);
    S.psurf((s, t) => [1 + s, 1 + t, 1 - 2 * s - 4 * t], [-0.38, 0.38], [-0.28, 0.28], { nu: 4, nv: 4, color: c.ink, alpha: 0.22, mesh: 0, shade: false });
    S.curve([[0.62, 0.72, 1 + 0.76 + 1.12], [1.38, 0.72, 1 - 0.76 + 1.12], [1.38, 1.28, 1 - 0.76 - 1.12], [0.62, 1.28, 1 + 0.76 - 1.12], [0.62, 0.72, 1 + 0.76 + 1.12]], { color: c.ink, lw: 1.2, alpha: 0.8, bias: 0.4 });
    S.arrow(P, V3.add(P, sn), { color: c.fa, lw: 3.2, head: 11, bias: 0.6 }); S.label(V3.add(P, sn), "n", { color: c.fa, bold: true, size: 14 });
    S.point(P, { r: 4.5, fill: c.ink, bias: 0.6 }); S.label(P, "P", { color: c.ink, size: 12, w: "700", dx: -16, dy: 14 });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §3 움직이는 tangent plane / a moving tangent plane ---------- */
(function () {
  let a = 1, b = 1;
  const f = fig3("cv3", H3, (S, c) => {
    dome(S, c, { alpha: 0.7, mesh: 3 });
    const z0 = F(a, b), fxv = Fx(a), fyv = Fy(b), P = [a, b, z0], hw = 0.45;
    S.psurf((s, t) => [a + s, b + t, z0 + fxv * s + fyv * t], [-hw, hw], [-hw, hw], { nu: 4, nv: 4, color: c.ink, alpha: 0.14, mesh: 0, shade: false, bias: 0.3 });
    const cornerZ = (s, t) => [a + s, b + t, z0 + fxv * s + fyv * t];
    S.curve([cornerZ(-hw, -hw), cornerZ(hw, -hw), cornerZ(hw, hw), cornerZ(-hw, hw), cornerZ(-hw, -hw)], { color: c.ink, lw: 1.2, alpha: 0.7, bias: 0.4 });
    S.arrow(P, V3.add(P, V3.mul([1, 0, fxv], 0.45)), { color: c.miss, lw: 2.6, head: 9, bias: 0.6 });
    S.arrow(P, V3.add(P, V3.mul([0, 1, fyv], 0.35)), { color: c.ok, lw: 2.6, head: 9, bias: 0.6 });
    const n = [-fxv, -fyv, 1], nn = V3.mul(V3.unit(n), 1.1);
    S.arrow(P, V3.add(P, nn), { color: c.fa, lw: 3, head: 11, bias: 0.7 }); S.label(V3.add(P, nn), "n", { color: c.fa, bold: true, size: 14 });
    S.seg([a, b, 0], P, { color: c.muted, lw: 1.2, dash: [3, 3] });
    S.point(P, { r: 5, fill: c.ink, bias: 0.8 }); S.point([a, b, 0], { r: 5, fill: c.ink });
    S.curve(lin(0, 2 * Math.PI, 60).map(t => [2 * Math.cos(t), Math.SQRT2 * Math.sin(t), 0]), { color: c.muted, lw: 1, alpha: 0.7, bias: -30 });
  }, {
    az: 25, el: 38, range: 2.8, center: [0, 0, 1.2],
    pick: (x, y, f) => nearest3(f, [[a, b, 0], [a, b, F(a, b)]], x, y, 22),
    drag: (hh, x, y, f) => { const q = f.pickPlane(x, y, [0, 0, 1], 0); if (q) { const na = clamp(snap(q[0]), -1.8, 1.8), nb = clamp(snap(q[1]), -1.3, 1.3); if (inDome(na, nb)) { a = na; b = nb; upd(); } } }
  });
  const term = (k, s) => (Math.abs(k) < 1e-9 ? "" : ` ${k > 0 ? "+" : "−"} ${fx(Math.abs(k), 2)}${s}`);
  function upd() {
    const z0 = F(a, b), fxv = Fx(a), fyv = Fy(b), c0 = z0 - fxv * a - fyv * b;
    const eq = (fx(c0, 2) + term(fxv, "x") + term(fyv, "y"));
    setText("r3", tr(`P = (${fx(a, 1)}, ${fx(b, 1)}, ${fx(z0, 3)}) · f_x${eqT(fxv, 2)}${fx(fxv, 2)} · f_y${eqT(fyv, 2)}${fx(fyv, 2)}\ntangent plane: z${eqT(z0, 3)}${fx(z0, 3)}${term(fxv, "(x − " + fx(a, 1) + ")")}${term(fyv, "(y − " + fx(b, 1) + ")")} = ${eq}\nnormal n = ⟨−f_x, −f_y, 1⟩ = ⟨${fx(-fxv, 2)}, ${fx(-fyv, 2)}, 1⟩`,
      `P = (${fx(a, 1)}, ${fx(b, 1)}, ${fx(z0, 3)}) · f_x${eqT(fxv, 2)}${fx(fxv, 2)} · f_y${eqT(fyv, 2)}${fx(fyv, 2)}\ntangent plane: z${eqT(z0, 3)}${fx(z0, 3)}${term(fxv, "(x − " + fx(a, 1) + ")")}${term(fyv, "(y − " + fx(b, 1) + ")")} = ${eq}\nnormal n = ⟨−f_x, −f_y, 1⟩ = ⟨${fx(-fxv, 2)}, ${fx(-fyv, 2)}, 1⟩`));
    f.repaint();
  }
  upd();
})();

/* ---------- §4 확대하면 평평해진다 / zoom in and it flattens ---------- */
(function () {
  const a = 0.5, b = 0.5, f0 = F(a, b), fxv = Fx(a), fyv = Fy(b), QX = 0.6, QY = 0.5;
  let s = 0;
  const W = () => 0.9 * Math.pow(10, -s);
  const f = fig3("cv4", H3, (S, c) => {
    const w = W(), Z = (X, Y) => (F(a + w * X, b + w * Y) - f0) / w;
    S.surface(Z, [-1, 1], [-1, 1], { n: 22, color: c.sig, colorBy: "z", alpha: 0.78, mesh: 4, zrange: [-3.3, 3.3], zclip: [-3.6, 3.6] });
    S.surface((X, Y) => fxv * X + fyv * Y, [-1, 1], [-1, 1], { n: 4, color: c.ink, alpha: 0.12, mesh: 0, shade: false, bias: 0.05 });
    S.curve([[-1, -1, 3], [1, -1, 1], [1, 1, -3], [-1, 1, -1], [-1, -1, 3]], { color: c.ink, lw: 1.2, alpha: 0.75, bias: 0.1 });
    S.curve([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-1, -1, 0]], { color: c.muted, lw: 1, dash: [4, 4], bias: -20 });
    const zs = Z(QX, QY), zp = fxv * QX + fyv * QY;
    S.seg([QX, QY, 0], [QX, QY, zs], { color: c.sig, lw: 4, bias: 2 });
    S.seg([QX + 0.06, QY, 0], [QX + 0.06, QY, zp], { color: c.fa, lw: 4, bias: 2 });
    S.point([QX, QY, zs], { r: 4, fill: c.sig, bias: 2.1 }); S.point([QX + 0.06, QY, zp], { r: 4, fill: c.fa, bias: 2.1 });
    S.label([QX, QY, zs], "Δz", { color: c.sig, size: 12.5, w: "700", dx: -30 }); S.label([QX + 0.06, QY, zp], "dz", { color: c.fa, size: 12.5, w: "700", dx: 8, dy: 12 });
    S.point([0, 0, 0], { r: 5, fill: c.ink, bias: 2 }); S.label([0, 0, 0], "P", { color: c.ink, size: 12, w: "700", dx: -16 });
    S.point([QX, QY, 0], { r: 3, fill: c.muted }); S.label([QX, QY, 0], "Q", { color: c.muted, size: 12, dx: 6, dy: 14 });
    S.text2d(10, 18, tr(`보이는 범위의 절반 너비 w${eqT(w, 4)}${fx(w, 4)} (x, y, z 같은 배율)`, `window half-width w${eqT(w, 4)}${fx(w, 4)} (same scale in x, y, z)`), { color: c.muted, size: 11 });
  }, { az: -12, el: 18, range: 2.3, center: [0, 0, -0.5] });
  function upd() {
    const w = W(), dx = QX * w, dy = QY * w, dz = fxv * dx + fyv * dy, Dz = F(a + dx, b + dy) - f0, gap = Dz - dz;
    setText("o4z", "×" + fx(Math.pow(10, s), 1));
    setText("r4", tr(`P = (0.5, 0.5), f = 3.25, f_x = −1, f_y = −2 · Q = P + (${fx(dx, 4)}, ${fx(dy, 4)})\ndz${eqT(dz, 5)}${fx(dz, 5)} · Δz${eqT(Dz, 5)}${fx(Dz, 5)} · Δz − dz${eqT(gap, 6)}${fx(gap, 6)} · (Δz − dz)/w²${eqT(gap / (w * w), 3)}${fx(gap / (w * w), 3)}`,
      `P = (0.5, 0.5), f = 3.25, f_x = −1, f_y = −2 · Q = P + (${fx(dx, 4)}, ${fx(dy, 4)})\ndz${eqT(dz, 5)}${fx(dz, 5)} · Δz${eqT(Dz, 5)}${fx(Dz, 5)} · Δz − dz${eqT(gap, 6)}${fx(gap, 6)} · (Δz − dz)/w²${eqT(gap / (w * w), 3)}${fx(gap / (w * w), 3)}`));
    f.repaint();
  }
  const sl = document.getElementById("i4z");
  sl.addEventListener("input", () => { s = +sl.value; upd(); });
  upd();
})();

/* ---------- §5 평평해지지 않는 곡면 / a surface that never flattens ---------- */
(function () {
  let s = 0;
  const W = () => Math.pow(10, -s);
  const f = fig3("cv5", H3, (S, c) => {
    const w = W();
    S.psurf((r, t) => [r * Math.cos(t), r * Math.sin(t), Math.sin(2 * t) / (2 * w)], [0.02, 1], [0, 2 * Math.PI], { nu: 8, nv: 56, color: c.sig, colorBy: "z", zrange: [-0.5, 0.5], alpha: 0.8, mesh: 4, zclip: [-3, 3] });
    S.plane([0, 0, 0], [0, 0, 1], 1, { color: c.ink, alpha: 0.14, n: 2, edgeColor: c.muted, shade: false });
    const diag = Math.min(3, 0.5 / w);
    S.seg([0.7, 0.7, 0], [0.7, 0.7, diag], { color: c.fa, lw: 3.2, bias: 2 });
    S.label([0.7, 0.7, diag], tr(`y = x: 높이 1/(2w)${eqT(0.5 / w, 2)}${fx(0.5 / w, 2)}`, `y = x: height 1/(2w)${eqT(0.5 / w, 2)}${fx(0.5 / w, 2)}`), { color: c.fa, size: 12, w: "700" });
    S.point([0, 0, 0], { r: 4.5, fill: c.ink, bias: 2 });
    S.text2d(10, 18, tr("회색 = partial derivative가 말하는 평면 z = 0", "grey = the plane z = 0 suggested by the partials"), { color: c.muted, size: 11 });
  }, { az: 24, el: 26, range: 1.9, center: [0, 0, 0.4] });
  function upd() {
    const w = W();
    setText("o5z", "×" + fx(Math.pow(10, s), 1));
    setText("r5", tr(`보이는 범위의 절반 너비 w${eqT(w, 4)}${fx(w, 4)} (x, y, z 같은 배율) → y = x 위의 높이 0.5를 w로 나눈 ${fx(0.5 / w, 3)}\n§4의 곡면은 확대할수록 평면에 붙었지만, 이 곡면은 점점 가팔라집니다: differentiable하지 않음 (f_x(0, 0) = f_y(0, 0) = 0인데도)`,
      `window half-width w${eqT(w, 4)}${fx(w, 4)} (same scale in x, y, z) → the height 0.5 on y = x divided by w gives ${fx(0.5 / w, 3)}\nThe §4 surface hugged its plane as we zoomed; this one only gets steeper: not differentiable (even though f_x(0, 0) = f_y(0, 0) = 0)`));
    f.repaint();
  }
  const sl = document.getElementById("i5z");
  sl.addEventListener("input", () => { s = +sl.value; upd(); });
  upd();
})();

/* ---------- §6 원기둥의 껍질과 뚜껑 / the cylinder's shell and lid ---------- */
(function () {
  const r0 = 10, h0 = 25, U = 5;   // 그림 1칸 = 5 cm / 1 unit in the picture = 5 cm
  let dr = 1.5, dh = 1.5;
  const f = fig3("cv6", H3, (S, c) => {
    const R = r0 / U, Hh = h0 / U, dR = dr / U, dH = dh / U, TP = [0, 2 * Math.PI];
    S.psurf((t, z) => [R * Math.cos(t), R * Math.sin(t), z], TP, [0, Hh], { nu: 40, nv: 6, color: c.muted, alpha: 0.22, mesh: 0 });
    S.psurf((q, t) => [q * Math.cos(t), q * Math.sin(t), Hh], [0, R], TP, { nu: 4, nv: 40, color: c.muted, alpha: 0.22, mesh: 0 });
    if (dR > 1e-9) {   // 앞쪽에 창을 내어 (0 ~ 1.2 rad) 안쪽 원기둥과 껍질 두께 (잘린 면 두 장)가 보이게 / leave a front window (0 to 1.2 rad) so the inner cylinder and the shell thickness (two cut faces) show
      const T0 = 1.2, T1 = 2 * Math.PI, TS = [T0, T1];
      S.psurf((t, z) => [(R + dR) * Math.cos(t), (R + dR) * Math.sin(t), z], TS, [0, Hh], { nu: 30, nv: 6, color: c.fa, alpha: 0.5, mesh: 0 });
      S.psurf((q, t) => [q * Math.cos(t), q * Math.sin(t), Hh], [R, R + dR], TS, { nu: 1, nv: 30, color: c.fa, alpha: 0.6, mesh: 0 });
      [T0, T1].forEach(t => S.poly([[R * Math.cos(t), R * Math.sin(t), 0], [(R + dR) * Math.cos(t), (R + dR) * Math.sin(t), 0], [(R + dR) * Math.cos(t), (R + dR) * Math.sin(t), Hh], [R * Math.cos(t), R * Math.sin(t), Hh]], { fill: c.fa, alpha: 0.75 }));
      S.label([(R + dR) * Math.cos(-0.5), (R + dR) * Math.sin(-0.5), Hh * 0.45], "2πrh·dr", { color: c.fa, size: 12.5, w: "700" });
    }
    if (dH > 1e-9) {
      S.psurf((t, z) => [R * Math.cos(t), R * Math.sin(t), z], TP, [Hh, Hh + dH], { nu: 40, nv: 2, color: c.sig, alpha: 0.5, mesh: 0 });
      S.psurf((q, t) => [q * Math.cos(t), q * Math.sin(t), Hh + dH], [0, R], TP, { nu: 4, nv: 40, color: c.sig, alpha: 0.5, mesh: 0 });
      S.label([0, 0, Hh + dH], "πr²·dh", { color: c.sig, size: 12.5, w: "700", dy: -10 });
    }
    if (dR > 1e-9 && dH > 1e-9) {
      [Hh, Hh + dH].forEach(z => S.curve(lin(0, 2 * Math.PI, 60).map(t => [(R + dR) * Math.cos(t), (R + dR) * Math.sin(t), z]), { color: c.ink, lw: 1.2, dash: [4, 3], alpha: 0.8 }));
    }
    S.seg([0, 0, 0], [R, 0, 0], { color: c.ink, lw: 1.6, bias: 1 }); S.label([R / 2, 0, 0], "r = 10", { color: c.ink, size: 12, dy: 14 });
    S.seg([R, 0, 0], [R, 0, Hh], { color: c.ink, lw: 1.6, bias: 1 }); S.label([R, 0, Hh / 2], "h = 25", { color: c.ink, size: 12 });
    S.text2d(10, 18, tr("그림 1칸 = 5 cm, dr·dh는 크게 그림", "1 unit = 5 cm; dr and dh drawn large"), { color: c.muted, size: 11 });
  }, { az: 32, el: 20, range: 3.7, center: [0, 0, 2.6] });
  function upd() {
    const V0 = Math.PI * r0 * r0 * h0, sh = 2 * Math.PI * r0 * h0 * dr, lid = Math.PI * r0 * r0 * dh, dV = sh + lid;
    const DV = Math.PI * ((r0 + dr) ** 2 * (h0 + dh) - r0 * r0 * h0);
    setText("r6", tr(`V = π·10²·25${eqT(V0, 2)}${fx(V0, 2)} cm³\ndV = 껍질 ${fx(sh, 2)} + 뚜껑 ${fx(lid, 2)}${eqT(dV, 2)}${fx(dV, 2)} · 실제 ΔV${eqT(DV, 2)}${fx(DV, 2)} · 차이 (모서리 고리 + 껍질의 dr² 부분) ${fx(DV - dV, 2)}\nrelative error dV/V${eqT(dV / V0 * 100, 2)}${fx(dV / V0 * 100, 2)}% = 2(${fx(dr, 2)}/10) + ${fx(dh, 2)}/25`,
      `V = π·10²·25${eqT(V0, 2)}${fx(V0, 2)} cm³\ndV = shell ${fx(sh, 2)} + lid ${fx(lid, 2)}${eqT(dV, 2)}${fx(dV, 2)} · actual ΔV${eqT(DV, 2)}${fx(DV, 2)} · gap (corner ring + the shell's dr² part) ${fx(DV - dV, 2)}\nrelative error dV/V${eqT(dV / V0 * 100, 2)}${fx(dV / V0 * 100, 2)}% = 2(${fx(dr, 2)}/10) + ${fx(dh, 2)}/25`));
    f.repaint();
  }
  bindRange("i6r", "o6r", v => fx(v, 1), v => { dr = v; upd(); });
  bindRange("i6h", "o6h", v => fx(v, 1), v => { dh = v; upd(); });
  upd();
})();
