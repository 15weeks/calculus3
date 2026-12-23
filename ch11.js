/* 11장 triple integral과 center of mass: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 11, Triple Integrals and Mass: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: 조각의 세 변 = 주황 (x, Δr, Δρ) · 초록 (y, rΔθ, ρΔφ) · 파랑 (z, Δz, ρ sin φ Δθ); 부피에 곱해지는 r, ρ² sin φ·판 = 빨강 (c.fa); 질량 = 보라 (c.vio) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const H2 = w => Math.round(Math.min(420, Math.max(300, w * 0.52)));   // 2D 그림 높이 / 2D figure height
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const lin = (a, b, n) => Array.from({ length: n + 1 }, (_, k) => a + (b - a) * k / n);
const sph = (r, p, t) => [r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), r * Math.cos(p)];   // (ρ, φ, θ) → (x, y, z)
// DEG (= π/180)는 c3d.js에 이미 있다 / DEG (= π/180) already comes from c3d.js

/* ---------- §1 반구를 작은 상자로 / a hemisphere from small boxes ---------- */
(function () {
  let k = 4, dens = "one";
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  function count() {
    const h = 2 / k, N = 2 * k; let n = 0, s1 = 0, s2 = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < k; l++) {
      const x = -2 + (i + 0.5) * h, y = -2 + (j + 0.5) * h, z = (l + 0.5) * h;
      if (x * x + y * y + z * z <= 4) { n++; s1 += h ** 3; s2 += (3 - z) * h ** 3; }
    }
    return { n, s1, s2, h };
  }
  const f = fig3("cv1", H3, (S, c) => {
    S.axes({ x: [-2.7, 3], y: [-2.7, 3], z: [0, 2.9], ticks: 1, labels: (t, ax) => (ax === 2 ? t === 2 : Math.abs(t) === 2) });
    const h = 2 / k, N = 2 * k;
    const ins = (i, j, l) => {
      if (i < 0 || j < 0 || l < 0 || i >= N || j >= N || l >= k) return false;
      const x = -2 + (i + 0.5) * h, y = -2 + (j + 0.5) * h, z = (l + 0.5) * h;
      return x * x + y * y + z * z <= 4;
    };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < k; l++) {
      if (!ins(i, j, l)) continue;
      const x0 = -2 + i * h, y0 = -2 + j * h, z0 = l * h, x1 = x0 + h, y1 = y0 + h, z1 = z0 + h, zc = z0 + h / 2;
      const col = dens === "one" ? c.sig : rampc(c, c.sig, 0.15 + 0.85 * ((3 - zc) - 1) / 2);
      // 이웃이 비어 있는 면만 그린다 (밖에서 보이는 면) / draw only faces whose neighbour is empty (the visible ones)
      DIRS.forEach(d => {
        if (ins(i + d[0], j + d[1], l + d[2])) return;
        const q = d[0] === 1 ? [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]
          : d[0] === -1 ? [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]]
          : d[1] === 1 ? [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]
          : d[1] === -1 ? [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]
          : d[2] === 1 ? [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]
          : [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]];
        S.poly(q, { fill: col, alpha: 1, stroke: c.bg, lw: 0.6, salpha: 0.85 });
      });
    }
    // 참 반구의 테두리 (빨강) / outline of the true hemisphere (red)
    S.curve(lin(0, 2 * Math.PI, 72).map(a => [2 * Math.cos(a), 2 * Math.sin(a), 0]), { color: c.fa, lw: 1.8, bias: 0.3 });
    [0, Math.PI / 2].forEach(t0 => S.curve(lin(0, Math.PI, 48).map(a => [2 * Math.cos(a) * Math.cos(t0), 2 * Math.cos(a) * Math.sin(t0), 2 * Math.sin(a)]), { color: c.fa, lw: 1.4, bias: 0.3, alpha: 0.85 }));
  }, { az: -40, el: 24, range: 2.75, center: [0, 0, 0.9] });
  function upd() {
    const r = count(), V = 16 * Math.PI / 3, M = 12 * Math.PI;
    setText("r1", dens === "one"
      ? tr(`k = ${k}: 한 변 h${eqT(r.h, 3)}${fx(r.h, 3)}, 상자 ${r.n}개 · Σ ΔV${eqT(r.s1, 4)}${fx(r.s1, 4)} · 참 부피 16π/3${eqT(V, 4)}${fx(V, 4)}`, `k = ${k}: side h${eqT(r.h, 3)}${fx(r.h, 3)}, ${r.n} boxes · Σ ΔV${eqT(r.s1, 4)}${fx(r.s1, 4)} · true volume 16π/3${eqT(V, 4)}${fx(V, 4)}`)
      : tr(`k = ${k}: 한 변 h${eqT(r.h, 3)}${fx(r.h, 3)}, 상자 ${r.n}개 · Σ (3 − z) ΔV${eqT(r.s2, 4)}${fx(r.s2, 4)} · 참 질량 12π${eqT(M, 4)}${fx(M, 4)}\n진한 색 = 무거움 (바닥 δ = 3, 꼭대기 δ = 1)`, `k = ${k}: side h${eqT(r.h, 3)}${fx(r.h, 3)}, ${r.n} boxes · Σ (3 − z) ΔV${eqT(r.s2, 4)}${fx(r.s2, 4)} · true mass 12π${eqT(M, 4)}${fx(M, 4)}\ndarker = heavier (δ = 3 at the bottom, 1 at the top)`));
    f.repaint();
  }
  bindRange("i1k", "o1k", v => String(v), v => { k = v; upd(); });
  bindSeg("i1d", v => { dens = v; upd(); });
  upd();
})();

/* ---------- §2 tetrahedron: 선분 → 판 → 입체 / the tetrahedron: segment → slab → solid ---------- */
(function () {
  let ord = "zyx", u = 0.35, v = 0.4;
  const A = [1, 0, 0], B = [0, 2, 0], C = [0, 0, 2];
  const f = fig3("cv2", H3, (S, c) => {
    S.axes({ x: [0, 1.7], y: [0, 2.7], z: [0, 2.7], ticks: 1 });
    [[O3, A, B], [O3, A, C], [O3, B, C], [A, B, C]].forEach(t => S.poly(t, { fill: c.muted, alpha: 0.1, stroke: c.muted, lw: 1.1, salpha: 0.8, shade: false }));
    const thick = (a, b, col) => { S.seg(a, b, { color: col, lw: 4.2, bias: 0.6 }); S.point(a, { r: 3.6, fill: col, bias: 0.65 }); S.point(b, { r: 3.6, fill: col, bias: 0.65 }); };
    if (ord === "zyx" || ord === "yzx") {
      const x0 = u, m = 2 - 2 * x0;   // 판 x = x0: y, z ≥ 0, y + z ≤ m / slab x = x0: y, z ≥ 0, y + z ≤ m
      S.poly([[x0, 0, 0], [x0, m, 0], [x0, 0, m]], { fill: c.fa, alpha: 0.3, stroke: c.fa, lw: 1.6, shade: false, bias: 0.2 });
      thick(O3, A, c.miss);
      if (ord === "zyx") { const y0 = v * m; S.seg([x0, 0, 0], [x0, m, 0], { color: c.ok, lw: 3, bias: 0.5 }); thick([x0, y0, 0], [x0, y0, m - y0], c.sig); }
      else { const z0 = v * m; S.seg([x0, 0, 0], [x0, 0, m], { color: c.sig, lw: 3, bias: 0.5 }); thick([x0, 0, z0], [x0, m - z0, z0], c.ok); }
      S.label([x0, m * 0.55, m * 0.3], tr("판 x = ", "slab x = ") + fx(x0, 2), { color: c.fa, size: 12, w: "700", dx: 10 });
    } else {
      const z0 = 2 * u, m = 2 - z0;    // 판 z = z0: 2x + y ≤ m / slab z = z0: 2x + y ≤ m
      S.poly([[0, 0, z0], [m / 2, 0, z0], [0, m, z0]], { fill: c.fa, alpha: 0.3, stroke: c.fa, lw: 1.6, shade: false, bias: 0.2 });
      thick(O3, C, c.sig);
      const y0 = v * m; S.seg([0, 0, z0], [0, m, z0], { color: c.ok, lw: 3, bias: 0.5 }); thick([0, y0, z0], [(m - y0) / 2, y0, z0], c.miss);
      S.label([m * 0.2, m * 0.55, z0], tr("판 z = ", "slab z = ") + fx(z0, 2), { color: c.fa, size: 12, w: "700", dx: 10, dy: -8 });
    }
  }, { az: 38, el: 22, range: 1.75, center: [0.45, 0.9, 0.8] });
  function upd() {
    let s;
    if (ord === "zyx") { const x0 = u, m = 2 - 2 * x0, y0 = v * m; s = `dz dy dx: x${eqT(x0, 2)}${fx(x0, 2)} (0 → 1) · y${eqT(y0, 3)}${fx(y0, 3)} (0 → 2 − 2x${eqT(m, 3)}${fx(m, 3)}) · z: 0 → 2 − 2x − y${eqT(m - y0, 3)}${fx(m - y0, 3)}\n∫₀¹ ∫₀^(2−2x) ∫₀^(2−2x−y) dz dy dx = 2/3`; }
    else if (ord === "yzx") { const x0 = u, m = 2 - 2 * x0, z0 = v * m; s = `dy dz dx: x${eqT(x0, 2)}${fx(x0, 2)} (0 → 1) · z${eqT(z0, 3)}${fx(z0, 3)} (0 → 2 − 2x${eqT(m, 3)}${fx(m, 3)}) · y: 0 → 2 − 2x − z${eqT(m - z0, 3)}${fx(m - z0, 3)}\n∫₀¹ ∫₀^(2−2x) ∫₀^(2−2x−z) dy dz dx = 2/3`; }
    else { const z0 = 2 * u, m = 2 - z0, y0 = v * m; s = `dx dy dz: z${eqT(z0, 2)}${fx(z0, 2)} (0 → 2) · y${eqT(y0, 3)}${fx(y0, 3)} (0 → 2 − z${eqT(m, 3)}${fx(m, 3)}) · x: 0 → (2 − y − z)/2${eqT((m - y0) / 2, 3)}${fx((m - y0) / 2, 3)}\n∫₀² ∫₀^(2−z) ∫₀^((2−y−z)/2) dx dy dz = 2/3`; }
    setText("r2", s + tr("\n굵은 선 = 가장 안쪽 변수, 판 위의 가는 선 = 가운데 변수, 축 위의 굵은 선 = 바깥 변수의 범위", "\nthick segment = innermost variable, thin line on the slab = middle variable, thick line on an axis = outer range"));
    f.repaint();
  }
  bindSeg("i2o", val => { ord = val; upd(); });
  bindRange("i2u", "o2u", val => fx(val, 2), val => { u = val; upd(); });
  bindRange("i2v", "o2v", val => fx(val, 2), val => { v = val; upd(); });
  upd();
})();

/* ---------- §3 cylindrical coordinates의 작은 조각 / a small cylindrical piece ---------- */
(function () {
  let R = 1.5, TH = 0.6, Z = 0.8, s = 1;
  const f = fig3("cv3", H3, (S, c) => {
    S.axes({ x: [-0.4, 2.5], y: [-0.4, 2.5], z: [0, 2.2], ticks: 1, labels: (t, ax) => t === 2 });
    const dr = 0.4 * s, dt = 0.5 * s, dz = 0.6 * s, r1 = R + dr, t1 = TH + dt, z1 = Z + dz;
    S.curve(lin(-0.3, Math.PI / 2 + 0.3, 40).map(a => [2.1 * Math.cos(a), 2.1 * Math.sin(a), 0]), { color: c.line, lw: 1, bias: -50 });
    const P0 = [R * Math.cos(TH), R * Math.sin(TH), 0], P = [P0[0], P0[1], Z];
    S.seg(O3, P0, { color: c.fa, lw: 2.4 }); S.label(V3.mul(P0, 0.62), "r", { color: c.fa, it: true, size: 14, w: "700", dx: 2, dy: -10 });
    S.curve(lin(0, TH, 24).map(a => [0.55 * Math.cos(a), 0.55 * Math.sin(a), 0]), { color: c.muted, lw: 1.5 });
    S.label([0.42 * Math.cos(TH / 2), 0.42 * Math.sin(TH / 2), 0], "θ", { color: c.ink, size: 13, w: "700", dx: -6, dy: 18 });
    S.seg(P0, P, { color: c.muted, lw: 1.2, dash: [4, 3] });
    const col = c.vio, al = 0.36;
    S.psurf((t, z) => [R * Math.cos(t), R * Math.sin(t), z], [TH, t1], [Z, z1], { nu: 8, nv: 1, color: col, alpha: al, mesh: 0 });
    S.psurf((t, z) => [r1 * Math.cos(t), r1 * Math.sin(t), z], [TH, t1], [Z, z1], { nu: 8, nv: 1, color: col, alpha: al, mesh: 0 });
    S.psurf((rr, t) => [rr * Math.cos(t), rr * Math.sin(t), z1], [R, r1], [TH, t1], { nu: 1, nv: 8, color: col, alpha: al, mesh: 0 });
    S.psurf((rr, t) => [rr * Math.cos(t), rr * Math.sin(t), Z], [R, r1], [TH, t1], { nu: 1, nv: 8, color: col, alpha: al, mesh: 0 });
    [TH, t1].forEach(t => S.poly([[R * Math.cos(t), R * Math.sin(t), Z], [r1 * Math.cos(t), r1 * Math.sin(t), Z], [r1 * Math.cos(t), r1 * Math.sin(t), z1], [R * Math.cos(t), R * Math.sin(t), z1]], { fill: col, alpha: al }));
    S.seg(P, [r1 * Math.cos(TH), r1 * Math.sin(TH), Z], { color: c.miss, lw: 4, bias: 0.5 });
    S.curve(lin(TH, t1, 16).map(a => [R * Math.cos(a), R * Math.sin(a), Z]), { color: c.ok, lw: 4, bias: 0.5 });
    S.seg(P, [P[0], P[1], z1], { color: c.sig, lw: 4, bias: 0.5 });
    S.label([(R + dr / 2) * Math.cos(TH), (R + dr / 2) * Math.sin(TH), Z], "Δr", { color: c.miss, size: 13, w: "700", dx: 4, dy: 16 });
    S.label([R * Math.cos(TH + dt / 2), R * Math.sin(TH + dt / 2), Z], "rΔθ", { color: c.ok, size: 13, w: "700", dx: -34, dy: 14 });
    S.label([P[0], P[1], Z + dz / 2], "Δz", { color: c.sig, size: 13, w: "700", dx: -26, dy: 4 });
    S.point(P, { r: 4.5, fill: c.ink, bias: 0.6 });
  }, { az: -30, el: 24, range: 1.45, center: [1.0, 0.75, 0.85] });
  function upd() {
    const dr = 0.4 * s, dt = 0.5 * s, dz = 0.6 * s, rb = R + dr / 2;
    setText("r3", tr(
      `P: r${eqT(R, 2)}${fx(R, 2)}, θ${eqT(TH, 2)}${fx(TH, 2)} rad (${fx(TH / DEG, 1)}°), z${eqT(Z, 2)}${fx(Z, 2)} → x = r cos θ${eqT(R * Math.cos(TH), 3)}${fx(R * Math.cos(TH), 3)}, y = r sin θ${eqT(R * Math.sin(TH), 3)}${fx(R * Math.sin(TH), 3)}\n조각: Δr${eqT(dr, 3)}${fx(dr, 3)}, Δθ${eqT(dt, 3)}${fx(dt, 3)}, Δz${eqT(dz, 3)}${fx(dz, 3)} → r Δr Δθ Δz${eqT(R * dr * dt * dz, 4)}${fx(R * dr * dt * dz, 4)} · 정확한 부피 r̄ Δr Δθ Δz${eqT(rb * dr * dt * dz, 4)}${fx(rb * dr * dt * dz, 4)} (r̄${eqT(rb, 3)}${fx(rb, 3)})`,
      `P: r${eqT(R, 2)}${fx(R, 2)}, θ${eqT(TH, 2)}${fx(TH, 2)} rad (${fx(TH / DEG, 1)}°), z${eqT(Z, 2)}${fx(Z, 2)} → x = r cos θ${eqT(R * Math.cos(TH), 3)}${fx(R * Math.cos(TH), 3)}, y = r sin θ${eqT(R * Math.sin(TH), 3)}${fx(R * Math.sin(TH), 3)}\npiece: Δr${eqT(dr, 3)}${fx(dr, 3)}, Δθ${eqT(dt, 3)}${fx(dt, 3)}, Δz${eqT(dz, 3)}${fx(dz, 3)} → r Δr Δθ Δz${eqT(R * dr * dt * dz, 4)}${fx(R * dr * dt * dz, 4)} · exact volume r̄ Δr Δθ Δz${eqT(rb * dr * dt * dz, 4)}${fx(rb * dr * dt * dz, 4)} (r̄${eqT(rb, 3)}${fx(rb, 3)})`));
    f.repaint();
  }
  bindRange("i3r", "o3r", val => fx(val, 2), val => { R = val; upd(); });
  bindRange("i3t", "o3t", val => fx(val, 2), val => { TH = val; upd(); });
  bindRange("i3z", "o3z", val => fx(val, 2), val => { Z = val; upd(); });
  bindRange("i3s", "o3s", val => fx(val, 2), val => { s = val; upd(); });
  upd();
})();

/* ---------- §4 spherical coordinates 조각 유도 그림 / spherical-piece derivation figure ---------- */
(function () {
  const R0 = 2, P0 = 50 * DEG, T0 = 35 * DEG, dR = 0.45, dP = 16 * DEG, dT = 24 * DEG;
  const P = sph(R0, P0, T0);
  const opt = { az: 80, el: 20, range: 1.45, center: [0.75, 0.5, 1.0], hint: false }, optWide = { ...opt, range: 1.9, center: [0.15, 0.15, 1.0] };
  const base = (S, c) => {
    const g = { color: c.line, lw: 1, bias: -50 };
    S.curve([O3, [2.3, 0, 0]], g); S.curve([O3, [0, 2.3, 0]], g); S.curve([O3, [0, 0, 2.5]], g);
    S.label([2.3, 0, 0], "x", { color: c.muted, it: true, size: 12, w: "500", dx: -2, dy: 14 }); S.label([0, 2.3, 0], "y", { color: c.muted, it: true, size: 12, w: "500", dx: 4 }); S.label([0, 0, 2.5], "z", { color: c.muted, it: true, size: 12, w: "500", dx: 6, dy: 4 });
    S.point(O3, { r: 3, fill: c.ink });
  };
  const wedge = (S, c, al) => {
    const o = { color: c.vio, alpha: al, mesh: 0, nu: 4, nv: 4 };
    S.psurf((p, t) => sph(R0 + dR, p, t), [P0, P0 + dP], [T0, T0 + dT], o);
    S.psurf((p, t) => sph(R0, p, t), [P0, P0 + dP], [T0, T0 + dT], o);
    S.psurf((r, t) => sph(r, P0, t), [R0, R0 + dR], [T0, T0 + dT], o);
    S.psurf((r, t) => sph(r, P0 + dP, t), [R0, R0 + dR], [T0, T0 + dT], o);
    S.psurf((r, p) => sph(r, p, T0), [R0, R0 + dR], [P0, P0 + dP], o);
    S.psurf((r, p) => sph(r, p, T0 + dT), [R0, R0 + dR], [P0, P0 + dP], o);
  };
  const fa = fig3("d4a", HS, (S, c) => {
    base(S, c);
    const Pf = [P[0], P[1], 0], Zp = [0, 0, P[2]];
    S.seg(O3, P, { color: c.ink, lw: 2.4 }); S.label(V3.mul(P, 0.55), "ρ", { color: c.ink, size: 13, w: "700", dx: 6, dy: 4 });
    S.seg(Zp, P, { color: c.fa, lw: 2.8, bias: 0.2 }); S.label(V3.lerp(Zp, P, 0.5), "ρ sin φ", { color: c.fa, size: 12, w: "700", dx: -20, dy: -8 });
    S.curve(lin(0, P0, 20).map(p => sph(0.6, p, T0)), { color: c.muted, lw: 1.5 }); S.label(sph(0.75, P0 / 2, T0), "φ", { color: c.ink, size: 13, w: "700", dx: 2, dy: -2 });
    S.seg(P, Pf, { color: c.muted, lw: 1.1, dash: [3, 3] }); S.seg(O3, Pf, { color: c.muted, lw: 1.1, dash: [3, 3] });
    S.curve(lin(0, T0, 20).map(t => [0.55 * Math.cos(t), 0.55 * Math.sin(t), 0]), { color: c.muted, lw: 1.5 }); S.label([0.7 * Math.cos(T0 / 2), 0.7 * Math.sin(T0 / 2), 0], "θ", { color: c.ink, size: 13, w: "700", dy: 14 });
    S.point(P, { r: 4, fill: c.ink, bias: 0.3 }); S.label(P, "P", { color: c.ink, size: 13, w: "700" });
  }, opt);
  const fb = fig3("d4b", HS, (S, c) => {
    base(S, c);
    S.seg(O3, P, { color: c.ink, lw: 1.4, alpha: 0.5 });
    const Q = sph(R0 + dR, P0, T0);
    S.seg(P, Q, { color: c.miss, lw: 4, bias: 0.3 }); S.label(V3.lerp(P, Q, 0.5), "Δρ", { color: c.miss, size: 13, w: "700", dx: -26, dy: -4 });
    S.point(P, { r: 4, fill: c.ink, bias: 0.3 }); S.label(P, "P", { color: c.ink, size: 13, w: "700", dx: 6, dy: 14 });
  }, opt);
  const fc = fig3("d4c", HS, (S, c) => {
    base(S, c);
    S.curve(lin(0, Math.PI / 1.4, 40).map(p => sph(R0, p, T0)), { color: c.muted, lw: 1.1, dash: [4, 3] });
    S.seg(O3, P, { color: c.ink, lw: 1.4, alpha: 0.5 }); S.seg(O3, sph(R0, P0 + dP, T0), { color: c.ink, lw: 1.1, alpha: 0.4 });
    S.curve(lin(P0, P0 + dP, 16).map(p => sph(R0, p, T0)), { color: c.ok, lw: 4, bias: 0.3 });
    S.label(sph(R0, P0 + dP / 2, T0), "ρΔφ", { color: c.ok, size: 13, w: "700", dx: 8 });
    S.point(P, { r: 4, fill: c.ink, bias: 0.3 }); S.label(P, "P", { color: c.ink, size: 13, w: "700", dx: -16, dy: -6 });
  }, opt);
  const fd = fig3("d4d", HS, (S, c) => {
    base(S, c);
    S.curve(lin(0, 2 * Math.PI, 72).map(t => sph(R0, P0, t)), { color: c.fa, lw: 1.3, dash: [5, 4], alpha: 0.8 });
    S.seg([0, 0, P[2]], P, { color: c.fa, lw: 1.6, alpha: 0.8 });
    wedge(S, c, 0.3);
    S.seg(P, sph(R0 + dR, P0, T0), { color: c.miss, lw: 3.4, bias: 0.4 });
    S.curve(lin(P0, P0 + dP, 12).map(p => sph(R0, p, T0)), { color: c.ok, lw: 3.4, bias: 0.4 });
    S.curve(lin(T0, T0 + dT, 12).map(t => sph(R0, P0, t)), { color: c.sig, lw: 4, bias: 0.45 });
    S.label(sph(R0, P0, T0 + dT), "ρ sin φ Δθ", { color: c.sig, size: 12, w: "700", dx: 6, dy: -6 });
    S.point(P, { r: 4, fill: c.ink, bias: 0.5 });
  }, optWide);
  link3([fa, fb, fc, fd]);
})();

/* ---------- §4 아이스크림 콘 / the ice-cream cone ---------- */
(function () {
  let p0 = 45, a = 2;
  const f = fig3("cv4", H3, (S, c) => {
    const P0 = p0 * DEG;
    S.axes({ x: [-3.2, 3.4], y: [-3.2, 3.4], z: [-3.2, 3.5], ticks: 1, labels: t => Math.abs(t) === 2 });
    S.psurf((p, t) => sph(a, p, t), [0, Math.PI], [0, 2 * Math.PI], { nu: 12, nv: 24, color: c.muted, alpha: 0.05, mesh: 0, shade: false });
    S.psurf((p, t) => sph(a, p, t), [0, P0], [0, 2 * Math.PI], { nu: Math.max(3, Math.round(P0 / 0.15)), nv: 36, color: c.sig, alpha: 0.8, mesh: 3 });
    if (Math.abs(p0 - 90) <= 0.5) S.psurf((r, t) => [r * Math.cos(t), r * Math.sin(t), 0], [0, a], [0, 2 * Math.PI], { nu: 6, nv: 36, color: c.miss, alpha: 0.55, mesh: 3 });
    else if (p0 < 179.5) S.psurf((r, t) => sph(r, P0, t), [0, a], [0, 2 * Math.PI], { nu: 8, nv: 36, color: c.miss, alpha: 0.55, mesh: 3 });
    S.curve(lin(0, P0, 24).map(p => sph(0.85, p, Math.PI / 4)), { color: c.ink, lw: 2, bias: 3 });
    S.label(sph(1.0, P0 / 2, Math.PI / 4), "φ₀", { color: c.ink, size: 13, w: "700", dx: 4 });
  }, { az: -45, el: 16, range: 3.2, center: [0, 0, 0.2] });
  function upd() {
    const P0 = p0 * DEG, Vv = 2 * Math.PI / 3 * a ** 3 * (1 - Math.cos(P0));
    setText("r4", tr(
      `φ₀ = ${p0}°, a${eqT(a, 1)}${fx(a, 1)}: V = ∫₀^(2π) ∫₀^(φ₀) ∫₀^a ρ² sin φ dρ dφ dθ = (2π/3)·a³·(1 − cos φ₀)${eqT(Vv, 4)}${fx(Vv, 4)}\n` + (p0 === 90 ? "φ₀ = 90°: 반구 (2/3)πa³" : p0 === 180 ? "φ₀ = 180°: 공 전체 (4/3)πa³" : "φ₀ = 90°면 반구, 180°면 공 전체"),
      `φ₀ = ${p0}°, a${eqT(a, 1)}${fx(a, 1)}: V = ∫₀^(2π) ∫₀^(φ₀) ∫₀^a ρ² sin φ dρ dφ dθ = (2π/3)·a³·(1 − cos φ₀)${eqT(Vv, 4)}${fx(Vv, 4)}\n` + (p0 === 90 ? "φ₀ = 90°: the hemisphere (2/3)πa³" : p0 === 180 ? "φ₀ = 180°: the whole ball (4/3)πa³" : "φ₀ = 90° gives the hemisphere, 180° the whole ball")));
    f.repaint();
  }
  bindRange("i4p", "o4p", val => val + "°", val => { p0 = val; upd(); });
  bindRange("i4a", "o4a", val => fx(val, 1), val => { a = val; upd(); });
  upd();
})();

/* ---------- §5 center of mass 유도 그림 (2D) / centre-of-mass derivation figure (2D) ---------- */
(function () {
  const pin = (ctx, x, y, col, bg) => { poly2(ctx, [[x, y], [x - 9, y + 16], [x + 9, y + 16]], col, bg, 1.5); };
  fig("d5a", HS, (ctx, w, h, c) => {
    const X = x => 22 + x / 6 * (w - 44), yb = Math.round(h * 0.56);
    line(ctx, [[X(0), yb], [X(6), yb]], c.ink, 4);
    for (let k = 0; k <= 6; k++) { line(ctx, [[X(k), yb + 2], [X(k), yb + 7]], c.muted, 1); txt(ctx, String(k), X(k), yb + 40, { color: c.muted, size: 10.5, mono: true, align: "center" }); }
    pin(ctx, X(2), yb + 3, c.fa, c.bg);
    const box = (x, m) => { const sd = 13 * Math.sqrt(m); poly2(ctx, [[X(x) - sd / 2, yb - 2], [X(x) + sd / 2, yb - 2], [X(x) + sd / 2, yb - 2 - sd], [X(x) - sd / 2, yb - 2 - sd]], c.vio, c.bg, 1); txt(ctx, m + " kg", X(x), yb - sd - 8, { color: c.vio, size: 12, w: "700", align: "center" }); };
    box(1, 3); box(5, 1);
    line(ctx, [[X(2), yb + 24], [X(1), yb + 24]], c.miss, 2); line(ctx, [[X(2), yb + 24], [X(5), yb + 24]], c.miss, 2, [4, 3]);
    txt(ctx, "1", (X(1) + X(2)) / 2, yb + 20, { color: c.miss, size: 11, w: "700", align: "center" }); txt(ctx, "3", (X(2) + X(5)) / 2, yb + 20, { color: c.miss, size: 11, w: "700", align: "center" });
    txt(ctx, "x̄ = 2", X(2), 18, { color: c.fa, size: 13, w: "700", align: "center" });
  });
  const plate = (ctx, w, h, c, hl) => {
    const s = Math.min((w - 30) / 4.6, (h - 30) / 2.5), ox = w / 2, oy = h - 18;
    const X = x => ox + x * s, Y = y => oy - y * s;
    const st = 0.25;
    for (let x = -2; x < 2 - 1e-9; x += st) for (let y = 0; y < 2 - 1e-9; y += st) {
      const xc = x + st / 2, yc = y + st / 2;
      if (xc * xc + yc * yc > 4) continue;
      poly2(ctx, [[X(x), Y(y)], [X(x + st), Y(y)], [X(x + st), Y(y + st)], [X(x), Y(y + st)]], rampc(c, c.vio, 0.15 + 0.7 * yc / 2), c.bg, 0.8);
    }
    line(ctx, lin(0, Math.PI, 60).map(a => [X(2 * Math.cos(a)), Y(2 * Math.sin(a))]).concat([[X(-2), Y(0)], [X(2), Y(0)]]), c.ink, 1.4);
    return { X, Y, s };
  };
  fig("d5b", HS, (ctx, w, h, c) => {
    const { X, Y } = plate(ctx, w, h, c);
    poly2(ctx, [[X(0.75), Y(1)], [X(1), Y(1)], [X(1), Y(1.25)], [X(0.75), Y(1.25)]], null, c.ink, 2.4);
    txt(ctx, "Δm = δ ΔA", X(1) + 8, Y(1.25) - 4, { color: c.vio, size: 12, w: "700", halo: c.bg });
    txt(ctx, "δ = 1 + y", w - 8, 16, { color: c.muted, size: 11.5, align: "right" });
  });
  fig("d5c", HS, (ctx, w, h, c) => {
    const { X, Y } = plate(ctx, w, h, c);
    line(ctx, [[X(0), Y(0)], [X(0), Y(1)]], c.fa, 1.2, [3, 3]);
    dot(ctx, X(0), Y(1), 6, c.fa, c.bg);
    txt(ctx, "(x̄, ȳ) = (0, 1)", X(0) + 10, Y(1) - 8, { color: c.fa, size: 12.5, w: "700", halo: c.bg });
    txt(ctx, "δ = 1 + y", w - 8, 16, { color: c.muted, size: 11.5, align: "right" });
  });
})();

/* ---------- §5 판의 center of mass / the centre of mass of a plate ---------- */
(function () {
  let shape = "half", dens = "one";
  const SH = {
    half: { a: -2, b: 2, lo: () => 0, hi: x => Math.sqrt(Math.max(0, 4 - x * x)), win: [[-2.6, 2.6], [-0.5, 2.6]] },
    tri: { a: 0, b: 2, lo: () => 0, hi: x => 2 - x, win: [[-0.6, 2.7], [-0.5, 2.6]] },
    para: { a: -2, b: 2, lo: () => 0, hi: x => 4 - x * x, win: [[-2.6, 2.6], [-0.5, 4.4]] }
  };
  // 밀도와 y 방향 정확한 integral / densities and their exact y-integrals
  const DEN = {
    one: { f: () => 1, I0: (x, p, q) => q - p, I1: (x, p, q) => (q * q - p * p) / 2 },
    y: { f: (x, y) => 1 + y, I0: (x, p, q) => (q - p) + (q * q - p * p) / 2, I1: (x, p, q) => (q * q - p * p) / 2 + (q ** 3 - p ** 3) / 3 },
    x: { f: x => 3 + x, I0: (x, p, q) => (3 + x) * (q - p), I1: (x, p, q) => (3 + x) * (q * q - p * p) / 2 }
  };
  function moments(sh, dn) {
    const n = 4000, hx = (sh.b - sh.a) / n; let m = 0, My = 0, Mx = 0;
    for (let k = 0; k < n; k++) { const x = sh.a + (k + 0.5) * hx, p = sh.lo(x), q = sh.hi(x), i0 = dn.I0(x, p, q) * hx; m += i0; My += x * i0; Mx += dn.I1(x, p, q) * hx; }
    return { m, My, Mx, xb: My / m, yb: Mx / m };
  }
  const f = fig("cv5", H2, (ctx, w, h, c) => {
    const sh = SH[shape], dn = DEN[dens], [[x0, x1], [y0, y1]] = sh.win;
    const s = Math.min((w - 40) / (x1 - x0), (h - 40) / (y1 - y0)), ox = (w - s * (x1 - x0)) / 2, oy = (h - s * (y1 - y0)) / 2;
    const X = x => ox + (x - x0) * s, Y = y => h - oy - (y - y0) * s;
    // 밀도로 칠한 판 / the plate shaded by density
    let dmin = Infinity, dmax = -Infinity; const st = 0.1, cells = [];
    for (let x = sh.a; x < sh.b - 1e-9; x += st) { const xc = x + st / 2, p = sh.lo(xc), q = sh.hi(xc); for (let y = 0; y < q + st; y += st) { const yc = y + st / 2; if (y > q) continue; const d = dn.f(xc, yc); dmin = Math.min(dmin, d); dmax = Math.max(dmax, d); cells.push([x, y, d]); } }
    const outline = lin(sh.a, sh.b, 160).map(x => [X(x), Y(sh.hi(x))]).concat([[X(sh.b), Y(0)], [X(sh.a), Y(0)]]);
    ctx.save(); ctx.beginPath(); outline.forEach((q, n) => (n ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.clip();
    cells.forEach(([x, y, d]) => poly2(ctx, [[X(x), Y(y)], [X(x + st), Y(y)], [X(x + st), Y(y + st)], [X(x), Y(y + st)]], rampc(c, c.vio, dmax > dmin ? 0.12 + 0.75 * (d - dmin) / (dmax - dmin) : 0.4)));
    ctx.restore();
    ctx.save(); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
    for (let k = Math.ceil(x0); k <= x1; k++) { ctx.beginPath(); ctx.moveTo(X(k), Y(y0)); ctx.lineTo(X(k), Y(y1)); ctx.stroke(); }
    for (let k = Math.ceil(y0); k <= y1; k++) { ctx.beginPath(); ctx.moveTo(X(x0), Y(k)); ctx.lineTo(X(x1), Y(k)); ctx.stroke(); }
    ctx.restore();
    arrow(ctx, X(x0), Y(0), X(x1), Y(0), c.muted, 1.3, 8); arrow(ctx, X(0), Y(y0), X(0), Y(y1), c.muted, 1.3, 8);
    txt(ctx, "x", X(x1) - 4, Y(0) - 8, { color: c.ink, it: true, size: 13, align: "right" }); txt(ctx, "y", X(0) + 8, Y(y1) + 12, { color: c.ink, it: true, size: 13 });
    for (let k = Math.ceil(x0); k <= x1; k++) if (k) txt(ctx, k < 0 ? "−" + (-k) : String(k), X(k), Y(0) + 15, { color: c.muted, size: 10.5, mono: true, align: "center" });
    for (let k = Math.ceil(y0); k <= y1; k++) if (k) txt(ctx, String(k), X(0) - 6, Y(k) + 4, { color: c.muted, size: 10.5, mono: true, align: "right" });
    line(ctx, outline.concat([outline[0]]), c.ink, 1.6);
    // centroid (빈 원)와 center of mass (빨간 받침) / centroid (hollow) and centre of mass (red pin)
    const G = moments(sh, DEN.one), M = moments(sh, dn);
    dot(ctx, X(G.xb), Y(G.yb), 6, null, c.ink);
    line(ctx, [[X(M.xb), Y(0)], [X(M.xb), Y(M.yb)]], c.fa, 1.2, [4, 3]); line(ctx, [[X(0), Y(M.yb)], [X(M.xb), Y(M.yb)]], c.fa, 1.2, [4, 3]);
    dot(ctx, X(M.xb), Y(M.yb), 6.5, c.fa, c.bg);
    poly2(ctx, [[X(M.xb), Y(M.yb) + 7], [X(M.xb) - 6, Y(M.yb) + 18], [X(M.xb) + 6, Y(M.yb) + 18]], c.fa);
    txt(ctx, `(${fx(M.xb, 3)}, ${fx(M.yb, 3)})`, X(M.xb) + 12, Y(M.yb) - 8, { color: c.fa, size: 12.5, w: "700", halo: c.bg });
  });
  function upd() {
    const sh = SH[shape], M = moments(sh, DEN[dens]), G = moments(sh, DEN.one);
    const dname = { one: "δ = 1", y: "δ = 1 + y", x: "δ = 3 + x" }[dens];
    setText("r5", tr(
      `${dname}: m${eqT(M.m, 4)}${fx(M.m, 4)}, M_y${eqT(M.My, 4)}${fx(M.My, 4)}, M_x${eqT(M.Mx, 4)}${fx(M.Mx, 4)} → (x̄, ȳ) = (M_y/m, M_x/m)${eqV([M.xb, M.yb], 4)}(${fx(M.xb, 4)}, ${fx(M.yb, 4)})\n빈 원 = 고른 밀도의 centroid (${fx(G.xb, 4)}, ${fx(G.yb, 4)})`,
      `${dname}: m${eqT(M.m, 4)}${fx(M.m, 4)}, M_y${eqT(M.My, 4)}${fx(M.My, 4)}, M_x${eqT(M.Mx, 4)}${fx(M.Mx, 4)} → (x̄, ȳ) = (M_y/m, M_x/m)${eqV([M.xb, M.yb], 4)}(${fx(M.xb, 4)}, ${fx(M.yb, 4)})\nhollow circle = the centroid for uniform density (${fx(G.xb, 4)}, ${fx(G.yb, 4)})`));
    paint(f);
  }
  bindSeg("i5s", val => { shape = val; upd(); });
  bindSeg("i5d", val => { dens = val; upd(); });
  upd();
})();

/* ---------- §6 경사면 경주 / the ramp race ---------- */
(function () {
  let al = 20, t = 0;
  const L = 2, g = 9.8, SLOW = 0.5;   // 2 m 경사면, 느린 화면 ×0.5 / a 2 m ramp, slow motion ×0.5
  const OBJ = [
    { k: 0.4, ko: "속이 찬 공", en: "solid ball", col: c => c.fa, kind: "ball" },
    { k: 0.5, ko: "속이 찬 원통", en: "solid cylinder", col: c => c.sig, kind: "cyl" },
    { k: 2 / 3, ko: "속 빈 공", en: "hollow ball", col: c => c.ok, kind: "shell" },
    { k: 1, ko: "고리", en: "hoop", col: c => c.vio, kind: "hoop" }
  ];
  const acc = k => g * Math.sin(al * DEG) / (1 + k);
  const tEnd = k => Math.sqrt(2 * L / acc(k));
  const f = fig("cv6", w => Math.round(Math.min(380, Math.max(300, w * 0.44))), (ctx, w, h, c) => {
    const A = al * DEG, R = 12, gap = 2 * R + 14, d = [Math.cos(A), Math.sin(A)], n = [Math.sin(A), -Math.cos(A)];
    const S0 = [24 + 3 * gap * Math.sin(A) + 6, 26 + 2 * R];
    const Lp = Math.min((w - 150 - S0[0]) / Math.cos(A), (h - 16 - S0[1] - 3 * gap * Math.cos(A)) / Math.sin(A));
    OBJ.forEach((o, i) => {
      const Si = [S0[0] - i * gap * n[0], S0[1] - i * gap * n[1]], Ei = [Si[0] + Lp * d[0], Si[1] + Lp * d[1]];
      line(ctx, [Si, Ei], c.muted, 2);
      line(ctx, [[Ei[0] + n[0] * 4, Ei[1] + n[1] * 4], [Ei[0] + n[0] * (2 * R + 8), Ei[1] + n[1] * (2 * R + 8)]], c.ink, 2, [3, 2]);
      const s = Math.min(L, 0.5 * acc(o.k) * t * t), u = s / L * Lp, C = [Si[0] + u * d[0] + R * n[0], Si[1] + u * d[1] + R * n[1]], col = o.col(c);
      if (o.kind === "ball" || o.kind === "cyl") dot(ctx, C[0], C[1], R, col, c.bg);
      else if (o.kind === "shell") { dot(ctx, C[0], C[1], R, alphac(col, 0.22), null); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(C[0], C[1], R - 1, 0, 2 * Math.PI); ctx.stroke(); ctx.restore(); }
      else { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(C[0], C[1], R - 2, 0, 2 * Math.PI); ctx.stroke(); ctx.restore(); }
      const rot = u / R + 0.4;   // 미끄러지지 않고 구름: 각 = 거리 / 반지름 / rolling without slipping: angle = distance / radius
      line(ctx, [C, [C[0] + (R - 2) * Math.cos(rot), C[1] + (R - 2) * Math.sin(rot)]], o.kind === "ball" || o.kind === "cyl" ? c.bg : col, 2);
      if (o.kind === "ball") dot(ctx, C[0] - R * 0.35, C[1] - R * 0.35, 2.6, alphac("#ffffff", 0.7));
      const lab = tr(o.ko, o.en) + "  k" + eqT(o.k, 3) + fx(o.k, 3);
      txt(ctx, lab, Ei[0] + 12, Ei[1] + n[1] * R + 4, { color: col, size: 12, w: "700" });
      if (s >= L) txt(ctx, fx(tEnd(o.k), 3) + " s", Ei[0] + 12, Ei[1] + n[1] * R + 19, { color: c.ink, size: 11.5, mono: true });
    });
    txt(ctx, tr(`경사 ${al}° · 길이 2 m · 느린 화면 ×0.5 · t${eqT(t, 2)}${fx(t, 2)} s`, `slope ${al}° · length 2 m · slow motion ×0.5 · t${eqT(t, 2)}${fx(t, 2)} s`), w - 10, h - 10, { color: c.muted, size: 11.5, align: "right" });
  });
  const run = anim(f, dt => { t += dt * SLOW; const tm = Math.max(...OBJ.map(o => tEnd(o.k))); if (t >= tm) { t = tm + 1e-6; return false; } return true; });
  function upd() {
    setText("r6", OBJ.map(o => tr(`${o.ko} (k${eqT(o.k, 3)}${fx(o.k, 3)}): a = g sin α/(1 + k)${eqT(acc(o.k), 3)}${fx(acc(o.k), 3)} m/s², 2 m에 ${fx(tEnd(o.k), 3)} s`, `${o.en} (k${eqT(o.k, 3)}${fx(o.k, 3)}): a = g sin α/(1 + k)${eqT(acc(o.k), 3)}${fx(acc(o.k), 3)} m/s², 2 m in ${fx(tEnd(o.k), 3)} s`)).join("\n"));
    paint(f);
  }
  bindRange("i6a", "o6a", val => val + "°", val => { al = val; t = 0; run.pause(); upd(); });
  document.getElementById("b6go").addEventListener("click", () => { t = 0; run.play(); });
  document.getElementById("b6re").addEventListener("click", () => { run.pause(); t = 0; paint(f); });
  upd();
})();
