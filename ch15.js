/* 15장 surface integral, Stokes, divergence theorem: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 15, surface integrals, Stokes and the divergence theorem: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: F 빨강 c.fa, normal n 파랑 c.sig, r_u 주황 c.miss, r_v 초록 c.ok, flux 보라 c.vio, 경계 빨강,
   부호: + 파랑, − 주황 / sign: + blue, − orange */
"use strict";

const H3 = w => Math.round(Math.min(460, Math.max(300, w * 0.62)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(220, Math.max(170, w * 0.8)));    // 유도 그림 그림 높이 / derivation-strip picture height
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const TAU = 2 * Math.PI, O3 = [0, 0, 0];
const sph = (a, p, t) => [a * Math.sin(p) * Math.cos(t), a * Math.sin(p) * Math.sin(t), a * Math.cos(p)];
/* 부호 색: + 파랑, − 주황, 진하기 = 크기 / sign colour: + blue, − orange, depth = size */
function signCol(c, v, vmax) {
  const t = Math.min(1, Math.abs(v) / (vmax || 1)), base = v >= 0 ? c.sig : c.miss;
  return mixc(c.dark ? c.bg : "#ffffff", base, 0.2 + 0.68 * t);
}
/* 원 위의 방향 화살표 (경계 곡선) / orientation arrows along a circle (a boundary curve) */
function ringArrows(S, c, R, z, k, color, lw = 3) {
  const pts = Array.from({ length: 97 }, (_, i) => { const t = TAU * i / 96; return [R * Math.cos(t), R * Math.sin(t), z]; });
  S.curve(pts, { color, lw, bias: 0.05 });
  for (let i = 0; i < k; i++) { const t = TAU * (i + 0.3) / k; S.arrow([R * Math.cos(t), R * Math.sin(t), z], [R * Math.cos(t + 0.18), R * Math.sin(t + 0.18), z], { color, lw, head: 12, bias: 0.06 }); }
}

/* ---------- §1 반구 위 scalar integral / scalar surface integral on a hemisphere ---------- */
(function () {
  let dens = "z", n = 6;
  const D = { one: () => 1, z: p => p[2], x2: p => p[0] * p[0] };
  const EX = { one: TAU, z: Math.PI, x2: TAU / 3 }, NM = { one: "1", z: "z", x2: "x²" };
  const f = fig3("cv1", H3, (S, c) => {
    S.axes({ x: [-1.4, 1.7], y: [-1.4, 1.7], z: [-0.15, 1.6], ticks: 0, color: c.line });
    const nph = n, nth = 2 * n, dp = (Math.PI / 2) / nph, dt = TAU / nth;
    const mesh = c.dark ? mixc(c.sig, "#ffffff", 0.35) : mixc(c.sig, "#000000", 0.25);
    const hi = Math.min(nph - 1, Math.floor(nph * 0.55)), hj = Math.round((30 * DEG) / dt) % nth;
    for (let i = 0; i < nph; i++) for (let j = 0; j < nth; j++) {
      const p0 = i * dp, p1 = p0 + dp, t0 = j * dt, t1 = t0 + dt, pm = p0 + dp / 2, tm = t0 + dt / 2;
      const val = D[dens](sph(1, pm, tm)), hl = i === hi && j === hj;
      S.poly([sph(1, p0, t0), sph(1, p1, t0), sph(1, p1, t1), sph(1, p0, t1)], { fill: dens === "one" ? rampc(c, c.sig, 0.5) : rampc(c, c.sig, 0.08 + 0.92 * val), alpha: 0.95, shade: false, stroke: hl ? c.fa : mesh, lw: hl ? 2.4 : 0.7, salpha: hl ? 1 : 0.55 });
    }
    // 한 조각의 두 변 vector / the two edge vectors of one patch
    const p0 = hi * dp, t0 = hj * dt, P = sph(1, p0, t0);
    const rp = [Math.cos(p0) * Math.cos(t0), Math.cos(p0) * Math.sin(t0), -Math.sin(p0)], rt = [-Math.sin(p0) * Math.sin(t0), Math.sin(p0) * Math.cos(t0), 0];
    S.arrow(P, V3.add(P, V3.mul(rp, dp)), { color: c.miss, lw: 2.6, head: 9, bias: 0.3 });
    S.arrow(P, V3.add(P, V3.mul(rt, dt)), { color: c.ok, lw: 2.6, head: 9, bias: 0.3 });
    S.label(V3.add(P, V3.mul(rp, dp)), "r_{φ} Δφ", { color: c.miss, size: 12, dx: 6, dy: 12 });
    S.label(V3.add(P, V3.mul(rt, dt)), "r_{θ} Δθ", { color: c.ok, size: 12, dx: 4, dy: -6 });
    S.text2d(10, 18, "δ = " + NM[dens] + tr(" (색: 흐림 = 작음, 선명 = 큼)", " (colour: faint = small, strong = large)"), { color: c.ink, size: 12, halo: true });
  }, { az: 30, el: 26, range: 1.45, center: [0, 0, 0.45] });
  function upd() {
    const nph = n, nth = 2 * n, dp = (Math.PI / 2) / nph, dt = TAU / nth;
    let sum = 0, area = 0;
    for (let i = 0; i < nph; i++) for (let j = 0; j < nth; j++) {
      const pm = (i + 0.5) * dp, tm = (j + 0.5) * dt, dS = Math.sin(pm) * dp * dt;
      sum += D[dens](sph(1, pm, tm)) * dS; area += dS;
    }
    setText("r1", tr(
      `조각 ${nph} × ${nth} = ${nph * nth}개 · Σ δ ΔS${eqT(sum, 4)}${fx(sum, 4)} (정확한 값 ∬ ${NM[dens]} dS${eqT(EX[dens], 4)}${fx(EX[dens], 4)})\nΣ ΔS${eqT(area, 4)}${fx(area, 4)} (반구 넓이 2π${eqT(TAU, 4)}${fx(TAU, 4)}) · ΔS ≈ sin φ Δφ Δθ`,
      `${nph} × ${nth} = ${nph * nth} patches · Σ δ ΔS${eqT(sum, 4)}${fx(sum, 4)} (exact ∬ ${NM[dens]} dS${eqT(EX[dens], 4)}${fx(EX[dens], 4)})\nΣ ΔS${eqT(area, 4)}${fx(area, 4)} (hemisphere area 2π${eqT(TAU, 4)}${fx(TAU, 4)}) · ΔS ≈ sin φ Δφ Δθ`));
    f.repaint();
  }
  bindSeg("i1d", v => { dens = v; upd(); });
  bindRange("i1n", "o1n", v => String(v), v => { n = v; upd(); });
  upd();
})();

/* ---------- §2 flux 유도 그림 / flux derivation figure ---------- */
(function () {
  const opt = { az: -38, el: 20, range: 1.25, center: [0.2, 0.05, 0.45], hint: false };
  const sq = [[-0.55, -0.55, 0], [0.55, -0.55, 0], [0.55, 0.55, 0], [-0.55, 0.55, 0]];
  const patch = (S, c) => { S.poly(sq, { fill: c.sig, alpha: 0.22, stroke: c.ink, lw: 1.4 }); S.label([-0.55, -0.55, 0], "ΔS", { color: c.ink, size: 12, dx: -26, dy: 12 }); };
  const fa = fig3("d2a", HS, (S, c) => {
    const Fd = [0.55, 0.2, 0.8], top = sq.map(p => V3.add(p, Fd));
    patch(S, c);
    for (let i = 0; i < 4; i++) S.poly([sq[i], sq[(i + 1) % 4], top[(i + 1) % 4], top[i]], { fill: c.fa, alpha: 0.13, stroke: c.fa, lw: 0.8, salpha: 0.6 });
    S.poly(top, { fill: c.fa, alpha: 0.18, stroke: c.fa, lw: 1 });
    S.arrow([-0.55, -0.55, 0], V3.add([-0.55, -0.55, 0], Fd), { color: c.fa, lw: 2.4, head: 9, bias: 0.2 });
    S.label(V3.add([-0.55, -0.55, 0], V3.mul(Fd, 0.6)), "F Δt", { color: c.fa, size: 12, dx: -40, dy: 0 });
    S.arrow(O3, [0, 0, 0.62], { color: c.sig, lw: 2.6, head: 9, bias: 0.4 }); S.label([0, 0, 0.62], "n", { color: c.sig, bold: true, size: 13 });
    S.curve([[0.62, 0.62, 0], [0.62, 0.62, 0.8]], { color: c.sig, lw: 1.6, dash: [4, 3], bias: 0.5 });
    S.label([0.62, 0.62, 0.4], "(F·n) Δt", { color: c.sig, size: 11.5, dx: 6 });
  }, opt);
  const fb = fig3("d2b", HS, (S, c) => {
    const F = [0.75, 0.25, 0.6], Fn = [0, 0, 0.6];
    patch(S, c);
    S.arrow(O3, F, { color: c.fa, lw: 2.8, head: 10, bias: 0.4 }); S.label(F, "F", { color: c.fa, bold: true, size: 13 });
    S.arrow(O3, Fn, { color: c.ink, lw: 2.6, head: 9, bias: 0.4 }); S.label(Fn, "(F·n) n", { color: c.ink, size: 11.5, dx: -54, dy: -2 });
    S.arrow(Fn, F, { color: c.muted, lw: 2, head: 8, dash: [4, 3], bias: 0.4 });
    S.label(V3.lerp(Fn, F, 0.35), tr("미끄러짐", "slides"), { color: c.muted, size: 11, dx: -24, dy: -10 });
    // n과 F 사이의 각 α / the angle α between n and F
    const u = [0, 0, 1], w = V3.unit(F), arc = Array.from({ length: 13 }, (_, i) => V3.mul(V3.unit(V3.lerp(u, w, i / 12)), 0.28));
    S.curve(arc, { color: c.ink, lw: 1.2, bias: 0.45 }); S.label(arc[6], "α", { color: c.ink, size: 12, dx: 4, dy: -2, it: true });
  }, opt);
  const fc = fig3("d2c", HS, (S, c) => {
    const g = (x, y) => 0.45 - 0.22 * x * x + 0.12 * y * y;
    S.surface(g, [-1, 1], [-1, 1], { n: 12, color: c.sig, alpha: 0.3, mesh: 3 });
    const u0 = -0.1, u1 = 0.5, v0 = -0.35, v1 = 0.25, R = (x, y) => [x, y, g(x, y)];
    S.poly([R(u0, v0), R(u1, v0), R(u1, v1), R(u0, v1)], { fill: c.sig, alpha: 0.55, stroke: c.ink, lw: 1.6, bias: 0.05 });
    const P = R(u0, v0), ru = V3.sub(R(u1, v0), P), rv = V3.sub(R(u0, v1), P), N = V3.mul(V3.unit(V3.cross(ru, rv)), 0.55);
    S.arrow(P, V3.add(P, ru), { color: c.miss, lw: 2.6, head: 9, bias: 0.3 }); S.label(V3.add(P, ru), "r_u Δu", { color: c.miss, size: 11.5, dx: 2, dy: 14 });
    S.arrow(P, V3.add(P, rv), { color: c.ok, lw: 2.6, head: 9, bias: 0.3 }); S.label(V3.add(P, rv), "r_v Δv", { color: c.ok, size: 11.5, dx: -56, dy: 2 });
    S.arrow(P, V3.add(P, N), { color: c.sig, lw: 2.6, head: 9, bias: 0.3 }); S.label(V3.add(P, N), "r_u × r_v", { color: c.sig, size: 11.5, dx: 4 });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §3 곡면의 flux / flux through surfaces ---------- */
(function () {
  let surf = "par", key = "swap";
  const FL = { rad: p => p, swap: p => [p[1], p[0], p[2]], up: () => [0, 0, 1], swirl: p => [-p[1], p[0], 0] };
  const NMF = { rad: "⟨x, y, z⟩", swap: "⟨y, x, z⟩", up: "⟨0, 0, 1⟩", swirl: "⟨−y, x, 0⟩" };
  const EX = { sph: { rad: 4 * Math.PI, swap: 4 * Math.PI / 3, up: 0, swirl: 0 }, par: { rad: 24 * Math.PI, swap: 8 * Math.PI, up: 4 * Math.PI, swirl: 0 } };
  const EXS = { sph: { rad: "4π", swap: "4π/3", up: "0", swirl: "0" }, par: { rad: "24π", swap: "8π", up: "4π", swirl: "0" } };
  const SURF = {
    sph: { R: (u, v) => sph(1, u, v), N: (u, v) => { const s = Math.sin(u); return [s * s * Math.cos(v), s * s * Math.sin(v), s * Math.cos(u)]; }, ur: [0, Math.PI], vr: [0, TAU], nu: 12, nv: 24, range: 1.5, center: [0, 0, 0], sc: 0.35 },
    par: { R: (u, v) => [u * Math.cos(v), u * Math.sin(v), 4 - u * u], N: (u, v) => [2 * u * u * Math.cos(v), 2 * u * u * Math.sin(v), u], ur: [0, 2], vr: [0, TAU], nu: 8, nv: 24, range: 2.8, center: [0, 0, 1.7], sc: 0.55 }
  };
  const f = fig3("cv3", H3, (S, c) => {
    const Sf = SURF[surf], F = FL[key], du = (Sf.ur[1] - Sf.ur[0]) / Sf.nu, dv = (Sf.vr[1] - Sf.vr[0]) / Sf.nv;
    const vals = [];
    for (let i = 0; i < Sf.nu; i++) for (let j = 0; j < Sf.nv; j++) {
      const um = Sf.ur[0] + (i + 0.5) * du, vm = Sf.vr[0] + (j + 0.5) * dv, N = Sf.N(um, vm), L = V3.len(N);
      vals.push(L > 1e-9 ? V3.dot(F(Sf.R(um, vm)), N) / L : 0);
    }
    const vmax = Math.max(1e-6, ...vals.map(Math.abs));
    S.axes({ x: surf === "par" ? [-2.6, 2.9] : [-1.5, 1.8], y: surf === "par" ? [-2.6, 2.9] : [-1.5, 1.8], z: surf === "par" ? [-0.3, 4.6] : [-1.5, 1.8], ticks: 0, color: c.line });
    const mesh = c.dark ? mixc(c.line, "#ffffff", 0.2) : mixc(c.line, "#000000", 0.15);
    for (let i = 0; i < Sf.nu; i++) for (let j = 0; j < Sf.nv; j++) {
      const u0 = Sf.ur[0] + i * du, v0 = Sf.vr[0] + j * dv;
      S.poly([Sf.R(u0, v0), Sf.R(u0 + du, v0), Sf.R(u0 + du, v0 + dv), Sf.R(u0, v0 + dv)], { fill: signCol(c, vals[i * Sf.nv + j], vmax), alpha: 0.9, stroke: mesh, lw: 0.6, salpha: 0.6 });
    }
    for (let i = 1; i < Sf.nu; i += 2) for (let j = 1; j < Sf.nv; j += 4) {
      const um = Sf.ur[0] + (i + 0.5) * du, vm = Sf.vr[0] + (j + 0.5) * dv, P = Sf.R(um, vm), N = Sf.N(um, vm), L = V3.len(N);
      if (L < 1e-9) continue;
      S.arrow(P, V3.add(P, V3.mul(N, Sf.sc / L)), { color: c.sig, lw: 1.8, head: 7, bias: 0.05 });
      const Fv = F(P), FL2 = V3.len(Fv);
      if (FL2 > 1e-9) S.arrow(P, V3.add(P, V3.mul(Fv, Math.min(Sf.sc * 0.75, 0.2 * FL2) / FL2)), { color: c.fa, lw: 1.8, head: 7, bias: 0.06 });
    }
    S.text2d(10, 18, "F = " + NMF[key] + tr(" · 파랑 = normal 쪽 (+), 주황 = 반대 (−)", " · blue = along n (+), orange = against n (−)"), { color: c.ink, size: 12, halo: true });
  }, { az: -32, el: 22, range: 2.8, center: [0, 0, 1.7] });
  function upd() {
    const Sf = SURF[surf], F = FL[key], NU = 80, NV = 160, du = (Sf.ur[1] - Sf.ur[0]) / NU, dv = (Sf.vr[1] - Sf.vr[0]) / NV;
    let flux = 0;
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const um = Sf.ur[0] + (i + 0.5) * du, vm = Sf.vr[0] + (j + 0.5) * dv; flux += V3.dot(F(Sf.R(um, vm)), Sf.N(um, vm)) * du * dv; }
    f.view.range = Sf.range; f.view.center = Sf.center;
    setText("r3", tr(
      `${surf === "sph" ? "unit sphere, 바깥 normal" : "paraboloid z = 4 − x² − y² (z ≥ 0), 위쪽 normal"} · F = ${NMF[key]}\nflux ∬ F·n dS ≈ ${fx(flux, 4)} (조각 ${NU} × ${NV}의 가운데점 합) · 정확한 값 ${EXS[surf][key]}${eqT(EX[surf][key], 4)}${fx(EX[surf][key], 4)}`,
      `${surf === "sph" ? "unit sphere, outward normal" : "paraboloid z = 4 − x² − y² (z ≥ 0), upward normal"} · F = ${NMF[key]}\nflux ∬ F·n dS ≈ ${fx(flux, 4)} (midpoint sum over ${NU} × ${NV} patches) · exact ${EXS[surf][key]}${eqT(EX[surf][key], 4)}${fx(EX[surf][key], 4)}`));
    f.repaint();
  }
  bindSeg("i3s", v => { surf = v; upd(); });
  bindSeg("i3f", v => { key = v; upd(); });
  upd();
})();

/* ---------- §4 Stokes 유도 그림 / Stokes derivation figure ---------- */
(function () {
  const H = 0.8, NR = 3, NT = 8;
  const C = (r, t) => [r * Math.cos(t), r * Math.sin(t), H * (1 - r * r)];
  const tile = (i, j) => { const r0 = i / NR, r1 = (i + 1) / NR, t0 = TAU * j / NT, t1 = TAU * (j + 1) / NT; return [C(r0, t0), C(r1, t0), C(r1, t1), C(r0, t1)]; };
  const ctr = q => V3.mul(V3.add(V3.add(q[0], q[1]), V3.add(q[2], q[3])), 0.25);
  // 타일 둘레의 화살표 (위에서 보아 반시계, 중심 쪽으로 조금 안쪽) / arrows around a tile (counterclockwise from above, slightly inset)
  function tileArrows(S, c, q, colorOf) {
    const m = ctr(q), ins = p => V3.lerp(p, m, 0.2);
    for (let k = 0; k < 4; k++) { const a = ins(q[k]), b = ins(q[(k + 1) % 4]); S.arrow(V3.lerp(a, b, 0.08), V3.lerp(a, b, 0.92), { color: colorOf(k), lw: 2.2, head: 8, bias: 0.12 }); }
  }
  const all = (S, c, o = {}) => { for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) S.poly(tile(i, j), { fill: c.sig, alpha: o.alpha ?? 0.16, stroke: c.line, lw: 0.8, salpha: 0.9 }); };
  const opt = { az: -30, el: 32, range: 1.12, center: [0, 0, 0.3], hint: false };
  const fa = fig3("d4a", HS, (S, c) => {
    all(S, c);
    const q = tile(1, 6); S.poly(q, { fill: c.fa, alpha: 0.25, bias: 0.05 });
    tileArrows(S, c, q, () => c.fa);
    const r = 1.5 / NR, t = TAU * 6.5 / NT, m = C(r, t), N = V3.unit([2 * H * r * r * Math.cos(t), 2 * H * r * r * Math.sin(t), r]);
    S.arrow(m, V3.add(m, V3.mul(N, 0.5)), { color: c.sig, lw: 2.4, head: 9, bias: 0.2 }); S.label(V3.add(m, V3.mul(N, 0.5)), "n", { color: c.sig, bold: true, size: 13 });
  }, opt);
  const fb = fig3("d4b", HS, (S, c) => {
    all(S, c);
    const A = tile(1, 5), B = tile(1, 6);
    S.poly(A, { fill: c.fa, alpha: 0.18, bias: 0.05 }); S.poly(B, { fill: c.fa, alpha: 0.18, bias: 0.05 });
    tileArrows(S, c, A, k => (k === 2 ? c.muted : c.fa));
    tileArrows(S, c, B, k => (k === 0 ? c.muted : c.fa));
    S.label(C(1.5 / NR, TAU * 6 / NT), "↑↓ = 0", { color: c.ink, size: 11.5, dx: 8, dy: 22, w: "700" });
  }, opt);
  const fc = fig3("d4c", HS, (S, c) => {
    all(S, c, { alpha: 0.22 });
    ringArrows(S, c, 1, 0, 4, c.fa, 2.8);
    S.label([0.2, -0.2, H * 0.95], "S", { color: c.sig, it: true, size: 14, w: "700" });
    S.label([0.75, -0.75, 0], "∂S", { color: c.fa, size: 13, w: "700", dx: 4, dy: 14 });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §4 같은 경계, 다른 곡면 / same boundary, different surfaces ---------- */
(function () {
  let h = 0.8;
  const NR = 6, NT = 24;
  const f = fig3("cv4", H3, (S, c) => {
    S.axes({ x: [-1.4, 1.6], y: [-1.4, 1.6], z: [-1.2, 1.8], ticks: 0, color: c.line });
    const R = (r, t) => [r * Math.cos(t), r * Math.sin(t), h * (1 - r * r)];
    const N = (r, t) => [2 * h * r * r * Math.cos(t), 2 * h * r * r * Math.sin(t), r];
    const curlF = p => [0, -p[2], 2];
    const vals = [];
    for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) { const rm = (i + 0.5) / NR, tm = TAU * (j + 0.5) / NT, Nv = N(rm, tm); vals.push(V3.dot(curlF(R(rm, tm)), Nv) / V3.len(Nv)); }
    const vmax = Math.max(2.2, ...vals.map(Math.abs));
    const mesh = c.dark ? mixc(c.line, "#ffffff", 0.2) : mixc(c.line, "#000000", 0.15);
    for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) {
      const r0 = i / NR, r1 = (i + 1) / NR, t0 = TAU * j / NT, t1 = TAU * (j + 1) / NT;
      S.poly([R(r0, t0), R(r1, t0), R(r1, t1), R(r0, t1)], { fill: signCol(c, vals[i * NT + j], vmax), alpha: 0.9, stroke: mesh, lw: 0.6, salpha: 0.6 });
    }
    for (let k = 0; k < 8; k++) { const t = TAU * k / 8, p = R(0.55, t), cu = curlF(p); S.arrow(p, V3.add(p, V3.mul(cu, 0.16)), { color: c.fa, lw: 1.8, head: 7, bias: 0.08 }); }
    ringArrows(S, c, 1, 0, 4, c.fa, 3);
    S.text2d(10, 18, "F = ⟨−y, x, xz⟩ · ∇ × F = ⟨0, −z, 2⟩ (" + tr("빨간 화살표", "red arrows") + ")", { color: c.ink, size: 12, halo: true });
  }, { az: -30, el: 24, range: 1.55, center: [0, 0, 0.2] });
  function upd() {
    const NRf = 40, NTf = 80; let tot = 0;
    for (let i = 0; i < NRf; i++) for (let j = 0; j < NTf; j++) {
      const r = (i + 0.5) / NRf, t = TAU * (j + 0.5) / NTf, z = h * (1 - r * r);
      tot += (-z * 2 * h * r * r * Math.sin(t) + 2 * r) * (1 / NRf) * (TAU / NTf);
    }
    let lin = 0; const M = 720;
    for (let k = 0; k < M; k++) { const t = TAU * (k + 0.5) / M; lin += (Math.sin(t) * Math.sin(t) + Math.cos(t) * Math.cos(t)) * TAU / M; }
    setText("r4", tr(
      `곡면 z${eqT(h, 1)}${fx(h, 1)}(1 − x² − y²)${Math.abs(h) < 1e-9 ? " (평평한 원판)" : h > 0 ? " (위로 부풂)" : " (아래로 가라앉음)"}\nΣ (∇×F)·n ΔS${eqT(tot, 4)}${fx(tot, 4)} · 경계 ∮ F·dr${eqT(lin, 4)}${fx(lin, 4)} (정확히 2π)`,
      `surface z${eqT(h, 1)}${fx(h, 1)}(1 − x² − y²)${Math.abs(h) < 1e-9 ? " (flat disk)" : h > 0 ? " (bulging up)" : " (sinking down)"}\nΣ (∇×F)·n ΔS${eqT(tot, 4)}${fx(tot, 4)} · boundary ∮ F·dr${eqT(lin, 4)}${fx(lin, 4)} (exactly 2π)`));
    f.repaint();
  }
  bindRange("i4h", "o4h", v => fx(v, 1), v => { h = v; upd(); });
  upd();
})();

/* ---------- §5 Divergence 유도 그림 / divergence derivation figure ---------- */
(function () {
  const opt = { az: -36, el: 22, range: 1.3, center: [0, 0, 0], hint: false };
  const faceArrows = (S, c, lo, hi, which, color, len = 0.35) => {   // 바깥 면마다 짧은 화살표 / a short arrow on each outer face
    const m = V3.mul(V3.add(lo, hi), 0.5);
    which.forEach(([k, s]) => { const p = m.slice(); p[k] = s > 0 ? hi[k] : lo[k]; const q = p.slice(); q[k] += s * len; S.arrow(p, q, { color, lw: 2, head: 8, bias: 0.2 }); });
  };
  const fa = fig3("d5a", HS, (S, c) => {
    S.box([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5], { color: c.sig, alpha: 0.16, stroke: c.ink, lw: 1 });
    const pairs = [[0, c.miss, "P_x ΔV"], [1, c.ok, "Q_y ΔV"], [2, c.sig, "R_z ΔV"]];
    pairs.forEach(([k, col, lab]) => {
      const a = [0, 0, 0], b = [0, 0, 0]; a[k] = 0.5; b[k] = 1.05; S.arrow(a, b, { color: col, lw: 3, head: 10, bias: 0.3 });
      const d = [0, 0, 0], e = [0, 0, 0]; d[k] = -0.88; e[k] = -0.5; S.arrow(d, e, { color: col, lw: 1.8, head: 8, bias: 0.3 });
      S.label(b, lab, { color: col, size: 11.5 });
    });
  }, opt);
  const fb = fig3("d5b", HS, (S, c) => {
    S.box([-1, -0.5, -0.5], [0, 0.5, 0.5], { color: c.sig, alpha: 0.14, stroke: c.ink, lw: 1 });
    S.box([0, -0.5, -0.5], [1, 0.5, 0.5], { color: c.sig, alpha: 0.14, stroke: c.ink, lw: 1 });
    S.poly([[0, -0.5, -0.5], [0, 0.5, -0.5], [0, 0.5, 0.5], [0, -0.5, 0.5]], { fill: c.muted, alpha: 0.35, bias: 0.1 });
    S.arrow([0, -0.12, 0.12], [0.42, -0.12, 0.12], { color: c.muted, lw: 2.2, head: 8, bias: 0.4 });
    S.arrow([0, 0.12, -0.12], [-0.42, 0.12, -0.12], { color: c.muted, lw: 2.2, head: 8, bias: 0.4 });
    S.label([0, 0, 0.5], "n + (−n) → 0", { color: c.ink, size: 11.5, dx: -40, dy: -10, w: "700" });
    faceArrows(S, c, [-1, -0.5, -0.5], [0, 0.5, 0.5], [[0, -1]], c.vio); faceArrows(S, c, [0, -0.5, -0.5], [1, 0.5, 0.5], [[0, 1]], c.vio);
  }, { ...opt, range: 1.45 });
  const fc = fig3("d5c", HS, (S, c) => {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
      const lo = [-1.5 + i, -1 + j, -1 + k], hi = [lo[0] + 1, lo[1] + 1, lo[2] + 1];
      S.box(lo, hi, { color: c.sig, alpha: 0.1, stroke: c.line, lw: 0.8 });
      const out = [];
      if (i === 0) out.push([0, -1]); if (i === 2) out.push([0, 1]);
      if (j === 0) out.push([1, -1]); if (j === 1) out.push([1, 1]);
      if (k === 0) out.push([2, -1]); if (k === 1) out.push([2, 1]);
      faceArrows(S, c, lo, hi, out, c.vio, 0.4);
    }
    S.label([1.5, 1, 1], "∂E", { color: c.vio, size: 13, w: "700" });
  }, { ...opt, range: 2.1 });
  link3([fa, fb, fc]);
})();

/* ---------- §5 정육면체를 작은 상자로 / the cube cut into small boxes ---------- */
(function () {
  let key = "a", mode = "out", n = 2;
  const FL = {
    a: { F: p => [p[0], p[1] * p[1], p[2]], div: p => 2 + 2 * p[1], name: "⟨x, y², z⟩", ex: 16 },
    rad: { F: p => p, div: () => 3, name: "⟨x, y, z⟩", ex: 24 },
    swirl: { F: p => [-p[1], p[0], 0], div: () => 0, name: "⟨−y, x, 0⟩", ex: 0 },
    xx: { F: p => [p[0] * p[0], 0, 0], div: p => 2 * p[0], name: "⟨x², 0, 0⟩", ex: 0 }
  };
  // 면 k (0 = x, 1 = y, 2 = z), s = ±1 위의 작은 정사각형 / small squares on face k (0 = x, 1 = y, 2 = z), side s = ±1
  function faceSquares(k, s, m) {
    const out = [], h = 2 / m, a = (k + 1) % 3, b = (k + 2) % 3;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
      const P = (ua, ub) => { const p = [0, 0, 0]; p[k] = s; p[a] = ua; p[b] = ub; return p; };
      const u0 = -1 + i * h, v0 = -1 + j * h;
      out.push({ q: [P(u0, v0), P(u0 + h, v0), P(u0 + h, v0 + h), P(u0, v0 + h)], m: P(u0 + h / 2, v0 + h / 2), area: h * h });
    }
    return out;
  }
  const f = fig3("cv5", H3, (S, c) => {
    const Fd = FL[key];
    if (mode === "out") {
      let vmax = 1e-6; const faces = [];
      for (let k = 0; k < 3; k++) for (const s of [1, -1]) faceSquares(k, s, n).forEach(o => { const v = Fd.F(o.m)[k] * s; vmax = Math.max(vmax, Math.abs(v)); faces.push([k, s, o, v]); });
      faces.forEach(([k, s, o, v]) => {
        S.poly(o.q, { fill: signCol(c, v, vmax), alpha: 0.72, stroke: c.ink, lw: 0.7, salpha: 0.5 });
        if (Math.abs(v) > 1e-9) { const d = [0, 0, 0]; d[k] = s * 0.42 * (v / vmax); const p = o.m, q = V3.add(p, d); S.arrow(v > 0 ? p : q, v > 0 ? q : p, { color: c.vio, lw: 2, head: 8, bias: 0.05 }); }
      });
      // 안쪽 칸막이 (지워지는 공유 면) / inner partitions (the shared faces that cancel)
      for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) {
        const x = -1 + 2 * i / n, a = (k + 1) % 3, b = (k + 2) % 3;
        for (let j = 0; j <= n; j++) {
          const t = -1 + 2 * j / n;
          const P1 = [0, 0, 0], P2 = [0, 0, 0]; P1[k] = x; P2[k] = x; P1[a] = t; P2[a] = t; P1[b] = -1; P2[b] = 1; S.curve([P1, V3.lerp(P1, P2, 0.5), P2], { color: c.muted, lw: 0.9, alpha: 0.7 });
          const Q1 = [0, 0, 0], Q2 = [0, 0, 0]; Q1[k] = x; Q2[k] = x; Q1[b] = t; Q2[b] = t; Q1[a] = -1; Q2[a] = 1; S.curve([Q1, V3.lerp(Q1, Q2, 0.5), Q2], { color: c.muted, lw: 0.9, alpha: 0.7 });
        }
      }
    } else {
      const h = 2 / n; let vmax = 1e-6; const boxes = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
        const m = [-1 + (i + 0.5) * h, -1 + (j + 0.5) * h, -1 + (k + 0.5) * h], d = Fd.div(m);
        vmax = Math.max(vmax, Math.abs(d)); boxes.push([m, d]);
      }
      boxes.forEach(([m, d]) => { const r = h * 0.38; S.box(V3.sub(m, [r, r, r]), V3.add(m, [r, r, r]), { color: Math.abs(d) < 1e-9 ? c.muted : signCol(c, d, vmax), alpha: 0.85, stroke: c.ink, lw: 0.6 }); });
    }
    S.text2d(10, 18, "F = " + Fd.name + " · div F = " + ({ a: "2 + 2y", rad: "3", swirl: "0", xx: "2x" })[key], { color: c.ink, size: 12, halo: true });
  }, { az: -36, el: 24, range: 2.05 });
  function upd() {
    const Fd = FL[key], fl = [[0, 0], [0, 0], [0, 0]], m = 20;
    for (let k = 0; k < 3; k++) [1, -1].forEach((s, si) => faceSquares(k, s, m).forEach(o => { fl[k][si] += Fd.F(o.m)[k] * s * o.area; }));
    const tot = fl.reduce((t, p) => t + p[0] + p[1], 0), h = 2 / n;
    let sd = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) sd += Fd.div([-1 + (i + 0.5) * h, -1 + (j + 0.5) * h, -1 + (k + 0.5) * h]) * h * h * h;
    const nm = ["x", "y", "z"], parts = fl.map((p, k) => `${nm[k]}: ${fx(p[0], 3)} ${p[1] < 0 ? "−" : "+"} ${fx(Math.abs(p[1]), 3)}`).join(" · ");
    setText("r5", tr(
      `바깥 면 flux (+면, −면) ${parts}\n합${eqT(tot, 3)}${fx(tot, 3)} · Σ div(가운데) ΔV${eqT(sd, 3)}${fx(sd, 3)} (상자 ${n ** 3}개) · 안쪽 공유 면 ${3 * n * n * (n - 1)}개는 모두 지워짐`,
      `outer-face flux (+face, −face) ${parts}\ntotal${eqT(tot, 3)}${fx(tot, 3)} · Σ div(center) ΔV${eqT(sd, 3)}${fx(sd, 3)} (${n ** 3} boxes) · all ${3 * n * n * (n - 1)} inner shared faces cancel`));
    f.repaint();
  }
  bindSeg("i5f", v => { key = v; upd(); });
  bindSeg("i5m", v => { mode = v; upd(); });
  bindRange("i5n", "o5n", v => String(v), v => { n = v; upd(); });
  upd();
})();

/* ---------- §6 다섯 정리 / the five theorems ---------- */
(function () {
  // ① calculus의 기본 정리 (2D) / fundamental theorem of calculus (2D)
  fig("d6a", HS, (ctx, w, h, c) => {
    const X = x => 18 + (w - 36) * x / 3.2, Y = y => h - 34 - (h - 60) * y / 1.6, fn = x => 0.25 + 0.12 * x + 0.09 * x * x, a = 0.6, b = 2.7;
    line(ctx, [[X(0), Y(0)], [X(3.2), Y(0)]], c.muted, 1);
    line(ctx, Array.from({ length: 41 }, (_, i) => { const x = 0.1 + 3 * i / 40; return [X(x), Y(fn(x))]; }), c.muted, 1.6);
    line(ctx, [[X(a), Y(0)], [X(b), Y(0)]], c.sig, 5);
    line(ctx, [[X(a), Y(0)], [X(a), Y(fn(a))]], c.fa, 2.4); line(ctx, [[X(b), Y(0)], [X(b), Y(fn(b))]], c.fa, 2.4);
    dot(ctx, X(a), Y(0), 5, c.fa, c.bg); dot(ctx, X(b), Y(0), 5, c.fa, c.bg);
    txt(ctx, "a (−)", X(a), Y(0) + 17, { color: c.fa, size: 12, align: "center", w: "600" }); txt(ctx, "b (+)", X(b), Y(0) + 17, { color: c.fa, size: 12, align: "center", w: "600" });
    txt(ctx, "f", X(3.05), Y(fn(3.05)) - 6, { color: c.muted, size: 13, it: true });
    txt(ctx, "f′", X((a + b) / 2), Y(0) - 9, { color: c.sig, size: 13, it: true, align: "center", w: "700" });
  });
  const opt = { az: -32, el: 24, range: 1.25, center: [0, 0, 0.35], hint: false };
  // ② line integral의 기본 정리 / fundamental theorem for line integrals
  const fb = fig3("d6b", HS, (S, c) => {
    const pts = Array.from({ length: 61 }, (_, i) => { const t = 0.2 + 3.6 * i / 60; return [0.9 * Math.cos(t), 0.9 * Math.sin(t), 0.25 * t - 0.1]; });
    S.curve(pts, { color: c.sig, lw: 3.4 });
    S.point(pts[0], { r: 5.5, fill: c.fa }); S.point(pts[60], { r: 5.5, fill: c.fa });
    S.label(pts[0], "A (−)", { color: c.fa, size: 12, w: "700" }); S.label(pts[60], "B (+)", { color: c.fa, size: 12, w: "700" });
    S.label(pts[30], "C", { color: c.sig, it: true, size: 13, w: "700", dx: 8 });
  }, opt);
  // ③ Green (2D)
  fig("d6c", HS, (ctx, w, h, c) => {
    const cx = w / 2, cy = h / 2 + 2, R = Math.min(w, h) * 0.34, blob = t => R * (1 + 0.18 * Math.cos(3 * t) + 0.08 * Math.sin(2 * t));
    const pts = Array.from({ length: 121 }, (_, i) => { const t = TAU * i / 120; return [cx + blob(t) * Math.cos(t), cy - blob(t) * Math.sin(t)]; });
    poly2(ctx, pts, alphac(c.sig, 0.22), null);
    line(ctx, pts, c.fa, 2.8);
    [0.3, 2.4, 4.4].forEach(t => { const p = [cx + blob(t) * Math.cos(t), cy - blob(t) * Math.sin(t)], q = [cx + blob(t + 0.12) * Math.cos(t + 0.12), cy - blob(t + 0.12) * Math.sin(t + 0.12)]; arrow(ctx, p[0], p[1], q[0], q[1], c.fa, 2.8, 11); });
    txt(ctx, "D", cx, cy + 5, { color: c.sig, it: true, size: 15, w: "700", align: "center" });
    txt(ctx, "∂D", cx + R * 1.05, cy - R * 0.95, { color: c.fa, size: 13, w: "700" });
  });
  // ④ Stokes
  const fd = fig3("d6d", HS, (S, c) => {
    S.psurf((r, t) => [r * Math.cos(t), r * Math.sin(t), 0.75 * (1 - r * r)], [0, 1], [0, TAU], { nu: 6, nv: 24, color: c.sig, alpha: 0.4, mesh: 2 });
    ringArrows(S, c, 1, 0, 3, c.fa, 2.8);
    S.label([0, 0, 0.8], "S", { color: c.sig, it: true, size: 14, w: "700" });
  }, opt);
  // ⑤ Divergence
  const fe = fig3("d6e", HS, (S, c) => {
    S.psurf((p, t) => sph(0.8, p, t), [0, Math.PI], [0, TAU], { nu: 12, nv: 24, color: c.sig, alpha: 0.32, mesh: 3 });
    [[0.5, 0.3], [1.2, 1.5], [1.6, 3.4], [2.3, 4.8], [0.9, 5.6], [2.0, 2.4]].forEach(([p, t]) => { const P = sph(0.8, p, t); S.arrow(P, sph(1.2, p, t), { color: c.fa, lw: 2.4, head: 9, bias: 0.1 }); });
    S.label([0, 0, 0], "E", { color: c.sig, it: true, size: 14, w: "700", dx: -4, dy: 4 });
    S.label(sph(1.2, 0.5, 0.3), "∂E", { color: c.fa, size: 13, w: "700" });
  }, { ...opt, center: [0, 0, 0] });
  link3([fb, fd, fe]);
})();
