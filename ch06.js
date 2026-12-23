/* 6장 다변수 함수와 quadric surface: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 6, Functions of Several Variables: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: x 방향 = 주황 (c.miss), y = 초록 (c.ok), 높이 z = 파랑 (c.sig); 단면·level curve = 빨강 (c.fa) */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 그림 그림 높이 / derivation-strip picture height
const H2 = w => Math.round(Math.min(400, Math.max(270, w * 0.92)));   // 나란한 두 그림의 높이 / height of side-by-side figures
const snap = (v, st = 0.25) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const O3 = [0, 0, 0];
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const circ3 = (r, z0, n = 72) => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n), z0]);
const lin = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

/* 2D marching squares: G(u, v) = 0인 선분들 / segments where G(u, v) = 0 */
function isoSegs(G, ur, vr, n = 60) {
  const hu = (ur[1] - ur[0]) / n, hv = (vr[1] - vr[0]) / n, Z = [];
  for (let i = 0; i <= n; i++) { Z.push([]); for (let j = 0; j <= n; j++) Z[i].push(G(ur[0] + i * hu, vr[0] + j * hv)); }
  const out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = [Z[i][j], Z[i + 1][j], Z[i + 1][j + 1], Z[i][j + 1]];
    if (v.some(x => !isFinite(x))) continue;
    const u0 = ur[0] + i * hu, v0 = vr[0] + j * hv, P = [[u0, v0], [u0 + hu, v0], [u0 + hu, v0 + hv], [u0, v0 + hv]];
    const cut = [];
    for (let e = 0; e < 4; e++) {
      const a = v[e], b = v[(e + 1) % 4];
      if ((a < 0) !== (b < 0)) { const t = a / (a - b), A = P[e], B = P[(e + 1) % 4]; cut.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
    }
    if (cut.length >= 2) out.push([cut[0], cut[1]]);
    if (cut.length === 4) out.push([cut[2], cut[3]]);
  }
  return out;
}

/* ---------- §1 domain과 출력 막대 / domain and the output stick ---------- */
(function () {
  let mode = "hemi", P = [1, 2];
  const FN = {
    hemi: { f: (x, y) => Math.sqrt(9 - x * x - y * y), dom: (x, y) => x * x + y * y <= 9 + 1e-9 },
    log: { f: (x, y) => Math.log(y - x * x), dom: (x, y) => y - x * x > 1e-9 }
  };
  const f = fig3("cv1", H3, (S, c) => {
    const F = FN[mode];
    S.axes({ x: [-3.6, 4], y: [-3.6, 4], z: [-3.2, 3.9], ticks: 1, labels: t => t % 2 === 0 });
    if (mode === "hemi") {
      const ring = circ3(3, 0);
      S.poly(ring, { fill: c.sig, alpha: 0.15, shade: false, seam: false, bias: -40 });
      S.curve(ring, { color: c.sig, lw: 1.6, alpha: 0.85, bias: -39 });
      S.psurf((r, t) => [r * Math.cos(t), r * Math.sin(t), Math.sqrt(Math.max(0, 9 - r * r))], [0, 3], [0, 2 * Math.PI], { nu: 12, nv: 36, color: c.sig, alpha: 0.16, mesh: 0 });
      S.seg([0, 0, 0], [0, 0, 3], { color: c.sig, lw: 8, alpha: 0.3, bias: 2 });
      S.label([0, 0, 3], tr("range [0, 3]", "range [0, 3]"), { color: c.sig, dx: -86, dy: 4, size: 11.5 });
    } else {
      const xs = lin(-1.9, 1.9, 60), par = xs.map(x => [x, x * x, 0]);
      const reg = par.concat([[1.9, 3.8, 0], [-1.9, 3.8, 0]]);
      S.poly(reg, { fill: c.sig, alpha: 0.15, shade: false, seam: false, bias: -40 });
      S.curve(par, { color: c.sig, lw: 1.6, dash: [5, 4], alpha: 0.9, bias: -39 });
      S.surface((x, y) => Math.log(y - x * x), [-1.9, 1.9], [-0.2, 3.8], { n: 40, color: c.sig, alpha: 0.16, mesh: 0, zclip: [-3.2, 3.6], domain: (x, y) => y - x * x > 0.03 });
      S.seg([0, 0, -3.1], [0, 0, 3.6], { color: c.sig, lw: 8, alpha: 0.3, bias: 2 });
      S.label([0, 0, 3.4], tr("range: 모든 실수", "range: all reals"), { color: c.sig, dx: -110, dy: 4, size: 11.5 });
    }
    const [x, y] = P, ok = F.dom(x, y);
    if (Math.abs(x) > 1e-9) S.arrow(O3, [x, 0, 0], { color: c.miss, lw: 2.4, head: 9 });
    if (Math.abs(y) > 1e-9) S.arrow([x, 0, 0], [x, y, 0], { color: c.ok, lw: 2.4, head: 9 });
    if (ok) {
      const z = F.f(x, y);
      if (Math.abs(z) > 1e-6) S.arrow([x, y, 0], [x, y, z], { color: c.sig, lw: 3.6, head: 12 });
      S.point([x, y, z], { r: 5, fill: c.sig });
      S.label([x, y, z], "z" + eqT(z, 3) + fx(z, 3), { color: c.sig, size: 13, w: "700" });
    } else {
      const q = f.proj([x, y, 0]);
      S.draw2d(ctx => { ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q[0] - 8, q[1] - 8); ctx.lineTo(q[0] + 8, q[1] + 8); ctx.moveTo(q[0] + 8, q[1] - 8); ctx.lineTo(q[0] - 8, q[1] + 8); ctx.stroke(); ctx.restore(); });
    }
    S.point([x, y, 0], { r: 5.5, fill: c.ink });
    S.label([x, y, 0], `(${fx(x, 2)}, ${fx(y, 2)})`, { color: c.ink, dx: 8, dy: 16, size: 12 });
  }, {
    az: 30, el: 24, range: 4.5, center: [0, 0.4, 0.6],
    pick: (x, y, f) => nearest3(f, [[P[0], P[1], 0]], x, y, 22),
    drag: (h, x, y, f) => { const q = f.pickPlane(x, y, [0, 0, 1], 0); if (q) { P = [clamp(snap(q[0]), -3.5, 3.5), clamp(snap(q[1]), -3.5, 3.75)]; upd(); } }
  });
  function upd() {
    const [x, y] = P, F = FN[mode], ok = F.dom(x, y);
    let s;
    if (mode === "hemi") {
      const r2 = x * x + y * y;
      s = ok ? tr(`입력 (${fx(x, 2)}, ${fx(y, 2)}): x² + y²${eqT(r2, 4)}${fx(r2, 4)} ≤ 9 → 정의됨\n출력 z = √(9 − ${fx(r2, 4)})${eqT(F.f(x, y), 3)}${fx(F.f(x, y), 3)}\ndomain: x² + y² ≤ 9 (반지름 3인 원판) · range: [0, 3]`,
        `input (${fx(x, 2)}, ${fx(y, 2)}): x² + y²${eqT(r2, 4)}${fx(r2, 4)} ≤ 9 → defined\noutput z = √(9 − ${fx(r2, 4)})${eqT(F.f(x, y), 3)}${fx(F.f(x, y), 3)}\ndomain: x² + y² ≤ 9 (disk of radius 3) · range: [0, 3]`)
        : tr(`입력 (${fx(x, 2)}, ${fx(y, 2)}): x² + y²${eqT(r2, 4)}${fx(r2, 4)} > 9 → √ 안이 음수 → 정의되지 않음 (빨간 ✕)\ndomain: x² + y² ≤ 9 · range: [0, 3]`,
          `input (${fx(x, 2)}, ${fx(y, 2)}): x² + y²${eqT(r2, 4)}${fx(r2, 4)} > 9 → negative under √ → undefined (red ✕)\ndomain: x² + y² ≤ 9 · range: [0, 3]`);
    } else {
      const d = y - x * x;
      s = ok ? tr(`입력 (${fx(x, 2)}, ${fx(y, 2)}): y − x²${eqT(d, 4)}${fx(d, 4)} > 0 → 정의됨\n출력 z = ln(${fx(d, 4)})${eqT(F.f(x, y), 3)}${fx(F.f(x, y), 3)}\ndomain: y > x² (포물선 위쪽, 점선 경계는 제외) · range: 모든 실수`,
        `input (${fx(x, 2)}, ${fx(y, 2)}): y − x²${eqT(d, 4)}${fx(d, 4)} > 0 → defined\noutput z = ln(${fx(d, 4)})${eqT(F.f(x, y), 3)}${fx(F.f(x, y), 3)}\ndomain: y > x² (above the parabola, dashed boundary excluded) · range: all reals`)
        : tr(`입력 (${fx(x, 2)}, ${fx(y, 2)}): y − x²${eqT(d, 4)}${fx(d, 4)} ≤ 0 → log 안이 0 이하 → 정의되지 않음 (빨간 ✕)\ndomain: y > x² · range: 모든 실수`,
          `input (${fx(x, 2)}, ${fx(y, 2)}): y − x²${eqT(d, 4)}${fx(d, 4)} ≤ 0 → log of a non-positive number → undefined (red ✕)\ndomain: y > x² · range: all reals`);
    }
    setText("r1", s); f.repaint();
  }
  bindSeg("i1f", v => { mode = v; P = v === "hemi" ? [1, 2] : [1, 3]; upd(); });
  upd();
})();

/* ---------- §2 막대 꼭대기가 곡면이 된다 / stick tops become the surface ---------- */
(function () {
  let mode = "hemi", N = 6, full = false;
  const FN = {
    plane: { f: (x, y) => 6 - 2 * x - 3 * y, xr: [0, 3], yr: [0, 2], dom: (x, y) => 6 - 2 * x - 3 * y >= -1e-9, view: { range: 4.2, center: [1.2, 0.8, 2.4], az: 48, el: 16 } },
    hemi: { f: (x, y) => Math.sqrt(Math.max(0, 9 - x * x - y * y)), xr: [-3, 3], yr: [-3, 3], dom: (x, y) => x * x + y * y <= 9, view: { range: 4.2, center: [0, 0, 1.2], az: 32, el: 22 } },
    bowl: { f: (x, y) => (x * x + y * y) / 3, xr: [-2.6, 2.6], yr: [-2.6, 2.6], dom: () => true, view: { range: 4, center: [0, 0, 1.4], az: 32, el: 22 } },
    wave: { f: (x, y) => Math.sin(x) * Math.cos(y), xr: [-3, 3], yr: [-3, 3], dom: () => true, view: { range: 4, center: [0, 0, 0], az: 32, el: 28 } }
  };
  const f = fig3("cv2", H3, (S, c) => {
    const F = FN[mode];
    S.axes({ x: [-3.4, 3.9], y: [-3.4, 3.9], z: [-1.6, mode === "plane" ? 6.6 : 3.8], ticks: 1, labels: t => t % 2 === 0 });
    if (full) {
      if (mode === "plane") S.psurf((u, v) => [3 * u, 2 * (1 - u) * v, 6 * (1 - u) * (1 - v)], [0, 1], [0, 1], { nu: 14, nv: 14, color: c.sig, colorBy: "z", alpha: 0.9, mesh: 2 });
      else if (mode === "hemi") S.psurf((r, t) => [r * Math.cos(t), r * Math.sin(t), Math.sqrt(Math.max(0, 9 - r * r))], [0, 3], [0, 2 * Math.PI], { nu: 14, nv: 40, color: c.sig, colorBy: "z", alpha: 0.9, mesh: 2 });
      else S.surface(F.f, F.xr, F.yr, { n: 34, color: c.sig, colorBy: "z", alpha: 0.9, mesh: 4 });
    } else {
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = F.xr[0] + (i + 0.5) * (F.xr[1] - F.xr[0]) / N, y = F.yr[0] + (j + 0.5) * (F.yr[1] - F.yr[0]) / N;
        if (!F.dom(x, y)) continue;
        const z = F.f(x, y);
        S.seg([x, y, 0], [x, y, z], { color: c.sig, lw: 1.3, alpha: 0.55 });
        S.point([x, y, z], { r: N > 10 ? 2.4 : 3.4, fill: c.sig });
        S.point([x, y, 0], { r: 1.6, fill: c.muted, stroke: c.muted });
      }
    }
    if (mode === "plane") { [[3, 0, 0], [0, 2, 0], [0, 0, 6]].forEach(p => { S.point(p, { r: 5, fill: c.ink }); S.label(p, `(${p.join(", ")})`, { color: c.ink, size: 12 }); }); }
  }, { az: 32, el: 22, range: 4.2, center: [0, 0, 1.2] });
  let lastMode = mode;
  function upd() {
    const F = FN[mode]; f.view.range = F.view.range; f.view.center = F.view.center;
    if (mode !== lastMode) { f.view.az = f.view.az0 = F.view.az; f.view.el = f.view.el0 = F.view.el; lastMode = mode; }
    const n = N * N;
    const desc = {
      plane: tr("z = 6 − 2x − 3y: 1차식이라 평면. 축과 만나는 점 (3, 0, 0), (0, 2, 0), (0, 0, 6).", "z = 6 − 2x − 3y: first degree, so a plane; it meets the axes at (3, 0, 0), (0, 2, 0), (0, 0, 6)."),
      hemi: tr("z = √(9 − x² − y²): 구 x² + y² + z² = 9의 위쪽 반 (꼭대기 (0, 0, 3)).", "z = √(9 − x² − y²): the upper half of the sphere x² + y² + z² = 9 (top at (0, 0, 3))."),
      bowl: tr("z = (x² + y²)/3: 원점에서 가장 낮은 그릇 (§5의 elliptic paraboloid).", "z = (x² + y²)/3: a bowl lowest at the origin (the elliptic paraboloid of §5)."),
      wave: tr("z = sin x cos y: peak와 골짜기가 바둑판처럼 번갈아 나옵니다.", "z = sin x cos y: peaks and valleys alternate like a chessboard.")
    }[mode];
    setText("r2", (full ? tr("모든 막대의 꼭대기 = 곡면 (그래프)\n", "the tops of all sticks = the surface (the graph)\n") : tr(`막대 ${N} × ${N} = ${n}개 (domain 안의 것만), 꼭대기 = 점 (x, y, f(x, y))\n`, `${N} × ${N} = ${n} sticks (only those in the domain); tops = points (x, y, f(x, y))\n`)) + desc);
    document.getElementById("b2s").setAttribute("aria-pressed", String(full));
    f.repaint();
  }
  bindSeg("i2f", v => { mode = v; upd(); });
  bindRange("i2n", "o2n", v => String(v), v => { N = v; full = false; upd(); });
  document.getElementById("b2s").addEventListener("click", () => { full = !full; upd(); });
  upd();
})();

/* ---------- §3 contour map 유도 그림 / contour-map derivation figure ---------- */
(function () {
  const F = (x, y) => 4 - x * x - y * y, cc = 2, rc = Math.sqrt(4 - cc);
  const dome = (S, c, al) => S.psurf((r, t) => [r * Math.cos(t), r * Math.sin(t), 4 - r * r], [0, 2], [0, 2 * Math.PI], { nu: 10, nv: 36, color: c.sig, colorBy: "z", alpha: al, mesh: 0 });
  const opt = { az: 30, el: 26, range: 2.9, center: [0, 0, 1.6], hint: false };
  const fa = fig3("d3a", HS, (S, c) => {
    dome(S, c, 0.85);
    S.plane([0, 0, cc], [0, 0, 1], 2.4, { color: c.sig, alpha: 0.22, n: 3, edgeColor: c.sig });
    S.curve(circ3(rc, cc), { color: c.fa, lw: 3.2, bias: 0.3 });
    S.label([2.4, -2.4, cc], "z = c", { color: c.sig, size: 12, dx: 2 });
  }, opt);
  const fb = fig3("d3b", HS, (S, c) => {
    dome(S, c, 0.22);
    S.curve(circ3(2, 0), { color: c.muted, lw: 1, alpha: 0.7, bias: -20 });
    S.curve(circ3(rc, cc), { color: c.fa, lw: 2, alpha: 0.6, bias: 0.3 });
    for (let k = 0; k < 6; k++) { const t = 2 * Math.PI * k / 6, p = [rc * Math.cos(t), rc * Math.sin(t)]; S.seg([p[0], p[1], cc], [p[0], p[1], 0], { color: c.fa, lw: 1.1, dash: [3, 3], alpha: 0.7 }); }
    S.curve(circ3(rc, 0), { color: c.fa, lw: 3.4, bias: 0.3 });
    S.label([rc, 0, 0], "f = c", { color: c.fa, size: 12, dx: 4, dy: 16 });
  }, opt);
  link3([fa, fb]);
  fig("d3c", HS, (ctx, w, h, c) => {
    const R = 2.3, s = Math.min(w, h) / (2 * R) * 0.92, cx = w / 2, cy = h / 2 + 4;
    line(ctx, [[cx - R * s, cy], [cx + R * s, cy]], c.line, 1); line(ctx, [[cx, cy - R * s], [cx, cy + R * s]], c.line, 1);
    txt(ctx, "x", cx + R * s - 4, cy - 6, { color: c.muted, it: true, size: 12, align: "right" }); txt(ctx, "y", cx + 6, cy - R * s + 12, { color: c.muted, it: true, size: 12 });
    [0, 1, 2, 3].forEach(L => {
      const r = Math.sqrt(4 - L), col = L === cc ? c.fa : rampc(c, c.sig, 0.35 + 0.2 * L);
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = L === cc ? 3 : 1.8; ctx.beginPath(); ctx.arc(cx, cy, r * s, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
      const ang = [-0.45, 3.6, -1.05, 2.45][L];   // 라벨이 겹치지 않게 각을 나눔 / spread the labels over different angles
      txt(ctx, "c = " + L, cx + r * s * Math.cos(ang), cy + r * s * Math.sin(ang) + 4, { color: col, size: 11, halo: c.bg, w: L === cc ? "700" : "500", align: Math.cos(ang) > 0 ? "left" : "right" });
    });
    dot(ctx, cx, cy, 3.2, c.ink);
    txt(ctx, tr("바깥이 촘촘 = 가파름", "crowded outside = steep"), cx - R * s + 2, cy + R * s - 2, { color: c.muted, size: 11 });
  });
})();

/* ---------- §3 곡면 ↔ contour map / surface ↔ contour map ---------- */
(function () {
  let mode = "dome", t = 0.5;
  const hills = (x, y) => 3 * Math.exp(-((x - 1) ** 2 + (y - 0.5) ** 2)) + 2 * Math.exp(-((x + 1) ** 2 + (y + 0.8) ** 2) / 0.7);
  const FN = {
    dome: { f: (x, y) => 4 - x * x - y * y, xr: [-2.05, 2.05], yr: [-2.05, 2.05], zr: [0, 4], levels: [0, 1, 2, 3], floor: -1.4, dom: (x, y) => x * x + y * y <= 4.2, R: 2.2 },
    hills: { f: hills, xr: [-3, 3], yr: [-3, 3], zr: [0.1, 3], levels: [0.25, 0.75, 1.25, 1.75, 2.25, 2.75], floor: -1.4, dom: null, R: 3 },
    saddle: { f: (x, y) => (y * y - x * x) / 2, xr: [-2.2, 2.2], yr: [-2.2, 2.2], zr: [-2, 2], levels: [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2], floor: -3.4, dom: null, R: 2.2 }
  };
  const cOf = () => { const F = FN[mode]; return F.zr[0] + t * (F.zr[1] - F.zr[0]); };
  const lvlCol = (c, F, L) => rampc(c, c.sig, 0.25 + 0.75 * (L - F.zr[0]) / ((F.zr[1] - F.zr[0]) || 1));
  const f1 = fig3("cv3", H2, (S, c) => {
    const F = FN[mode], cv = cOf();
    if (mode === "dome") S.psurf((r, q) => [r * Math.cos(q), r * Math.sin(q), 4 - r * r], [0, 2], [0, 2 * Math.PI], { nu: 14, nv: 40, color: c.sig, colorBy: "z", alpha: 0.88, mesh: 2 });
    else S.surface(F.f, F.xr, F.yr, { n: 36, color: c.sig, colorBy: "z", alpha: 0.88, mesh: 4 });
    S.plane([0, 0, F.floor], [0, 0, 1], F.R + 0.3, { color: c.muted, alpha: 0.08, n: 2, edgeColor: c.muted });
    S.contour(F.f, F.levels, F.xr, F.yr, { n: 56, z: F.floor, color: L => lvlCol(c, F, L), lw: 1.4, domain: F.dom, bias: -0.5 });
    S.plane([0, 0, cv], [0, 0, 1], F.R + 0.3, { color: c.sig, alpha: 0.18, n: 3, edgeColor: c.sig });
    const segs = S.contour(F.f, [cv], F.xr, F.yr, { n: 64, z: cv, color: c.fa, lw: 3, bias: 0.5, domain: F.dom });
    S.contour(F.f, [cv], F.xr, F.yr, { n: 64, z: F.floor, color: c.fa, lw: 3, bias: 0.2, domain: F.dom });
    for (let i = 0; i < segs.length; i += Math.max(1, Math.floor(segs.length / 7))) { const p = segs[i][0]; S.seg(p, [p[0], p[1], F.floor], { color: c.fa, lw: 1, dash: [3, 3], alpha: 0.55 }); }
    S.text2d(10, 18, tr("아래 바닥 = contour map", "floor below = contour map"), { color: c.muted, size: 11 });
  }, { az: 32, el: 24, range: 3.3, center: [0, 0, 0.6] });
  const f2 = fig("cv3b", H2, (ctx, w, h, c) => {
    const F = FN[mode], cv = cOf(), R = F.R, s = Math.min(w, h - 26) / (2 * R) * 0.94, cx = w / 2, cy = (h - 26) / 2 + 22;
    const X = u => cx + u * s, Y = v => cy - v * s;
    line(ctx, [[X(-R), Y(0)], [X(R), Y(0)]], c.line, 1); line(ctx, [[X(0), Y(-R)], [X(0), Y(R)]], c.line, 1);
    txt(ctx, "x", X(R) - 2, Y(0) - 6, { color: c.muted, it: true, size: 12, align: "right" }); txt(ctx, "y", X(0) + 6, Y(R) + 12, { color: c.muted, it: true, size: 12 });
    const draw = (L, col, lw) => isoSegs((u, v) => F.f(u, v) - L, F.xr, F.yr, 80).forEach(([a, b]) => {
      if (F.dom && !F.dom((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) return;
      line(ctx, [[X(a[0]), Y(a[1])], [X(b[0]), Y(b[1])]], col, lw);
    });
    F.levels.forEach(L => draw(L, lvlCol(c, F, L), 1.6));
    draw(cv, c.fa, 3);
    txt(ctx, tr("위에서 본 지도: 빨강 = 높이 c의 level curve", "Map from above: red = the level curve at height c"), 10, 16, { color: c.muted, size: 11 });
    const lg = F.levels.length;
    txt(ctx, tr(`옅음 → 선명 = 낮음 → 높음 (${fx(F.levels[0], 2)} … ${fx(F.levels[lg - 1], 2)})`, `faint → vivid = low → high (${fx(F.levels[0], 2)} … ${fx(F.levels[lg - 1], 2)})`), 10, h - 8, { color: c.muted, size: 11 });
  });
  function upd() {
    const cv = cOf();
    setText("o3c", fx(cv, 2));
    let s;
    if (mode === "dome") s = cv < 4 ? tr(`c${eqT(cv, 2)}${fx(cv, 2)}: 4 − x² − y² = c → x² + y²${eqT(4 - cv, 3)}${fx(4 - cv, 3)} → 반지름 ${fx(Math.sqrt(4 - cv), 3)}인 원`, `c${eqT(cv, 2)}${fx(cv, 2)}: 4 − x² − y² = c → x² + y²${eqT(4 - cv, 3)}${fx(4 - cv, 3)} → a circle of radius ${fx(Math.sqrt(4 - cv), 3)}`) : tr("c = 4: 꼭대기 점 하나 (0, 0)", "c = 4: the single top point (0, 0)");
    else if (mode === "hills") s = tr(`c${eqT(cv, 2)}${fx(cv, 2)}: 낮은 c에서는 두 peak를 함께 감싸는 고리, 높은 c에서는 peak마다 따로 닫힌 고리. 고리가 둘로 갈라지는 높이에 saddle이 있습니다.`, `c${eqT(cv, 2)}${fx(cv, 2)}: at low c one loop surrounds both peaks; at high c each peak has its own closed loop. Where the loop splits in two there is a saddle.`);
    else s = Math.abs(cv) < 0.01 ? tr("c = 0: y² − x² = 0 → 두 직선 y = ±x (saddle point에서 교차)", "c = 0: y² − x² = 0 → the two lines y = ±x crossing at the saddle point")
      : cv > 0 ? tr(`c${eqT(cv, 2)}${fx(cv, 2)} > 0: y² − x²${eqT(2 * cv, 2)}${fx(2 * cv, 2)} → y 방향으로 열린 hyperbola`, `c${eqT(cv, 2)}${fx(cv, 2)} > 0: y² − x²${eqT(2 * cv, 2)}${fx(2 * cv, 2)} → hyperbolas opening along y`)
        : tr(`c${eqT(cv, 2)}${fx(cv, 2)} < 0: x² − y²${eqT(-2 * cv, 2)}${fx(-2 * cv, 2)} → x 방향으로 열린 hyperbola`, `c${eqT(cv, 2)}${fx(cv, 2)} < 0: x² − y²${eqT(-2 * cv, 2)}${fx(-2 * cv, 2)} → hyperbolas opening along x`);
    setText("r3", s); f1.repaint(); paint(f2);
  }
  const sl = document.getElementById("i3c");
  sl.addEventListener("input", () => { t = +sl.value; upd(); });
  bindSeg("i3f", v => { mode = v; t = v === "dome" ? 0.5 : v === "hills" ? 0.45 : 0.75; sl.value = t; upd(); });
  upd();
})();

/* ---------- §4 level surface ---------- */
(function () {
  let mode = "temp", t = 0.125;
  const cOf = () => (mode === "temp" ? 10 + 80 * t : -2 + 4 * t);
  const sphere = (S, c, R, col, al, mesh = 3) => S.psurf((p, q) => [R * Math.sin(p) * Math.cos(q), R * Math.sin(p) * Math.sin(q), R * Math.cos(p)], [0, Math.PI], [0, 2 * Math.PI], { nu: 16, nv: 32, color: col, alpha: al, mesh });
  const f = fig3("cv4", H3, (S, c) => {
    S.axes({ x: [-3.3, 3.7], y: [-3.3, 3.7], z: [-3, 3.5], ticks: 1, labels: tt => tt % 2 === 0 });
    const cv = cOf();
    if (mode === "temp") {
      [10, 20, 50].forEach(T => { const R = Math.sqrt(100 / T - 1); S.curve(circ3(R, 0), { color: c.muted, lw: 1, dash: [4, 4], alpha: 0.8 }); });
      const R = Math.sqrt(100 / cv - 1);
      sphere(S, c, R, rampc(c, c.fa, 0.35 + 0.65 * (cv - 10) / 80), 0.55);
      S.point(O3, { r: 4.5, fill: c.fa });
      S.label([0, R * 0.6, R * 0.8], "T" + eqT(cv, 1) + fx(cv, 1), { color: c.fa, size: 12.5, w: "700" });
    } else {
      const col = c.sig, Z = 2.5;
      if (Math.abs(cv) < 0.03) S.psurf((zz, q) => [Math.abs(zz) * Math.cos(q), Math.abs(zz) * Math.sin(q), zz], [-Z, Z], [0, 2 * Math.PI], { nu: 24, nv: 32, color: col, alpha: 0.55, mesh: 3 });
      else if (cv > 0) S.psurf((zz, q) => { const r = Math.sqrt(cv + zz * zz); return [r * Math.cos(q), r * Math.sin(q), zz]; }, [-Z, Z], [0, 2 * Math.PI], { nu: 24, nv: 32, color: col, alpha: 0.55, mesh: 3 });
      else {
        const Smax = Math.sqrt(Z * Z + cv);
        [1, -1].forEach(sg => S.psurf((s, q) => [s * Math.cos(q), s * Math.sin(q), sg * Math.sqrt(s * s - cv)], [0, Smax], [0, 2 * Math.PI], { nu: 12, nv: 32, color: col, alpha: 0.55, mesh: 3 }));
      }
    }
  }, { az: 30, el: 20, range: 3.7 });
  function upd() {
    const cv = cOf(); setText("o4c", mode === "temp" ? "T" + eqT(cv, 1) + fx(cv, 1) : fx(cv, 2));
    let s;
    if (mode === "temp") { const R2 = 100 / cv - 1; s = tr(`T${eqT(cv, 1)}${fx(cv, 1)}: x² + y² + z² = 100/${fx(cv, 1)} − 1${eqT(R2, 3)}${fx(R2, 3)} → 반지름 ${abt(Math.sqrt(R2), 3)}${fx(Math.sqrt(R2), 3)}인 구 (원점은 T = 100, 점선 = T 10, 20, 50의 적도)`, `T${eqT(cv, 1)}${fx(cv, 1)}: x² + y² + z² = 100/${fx(cv, 1)} − 1${eqT(R2, 3)}${fx(R2, 3)} → a sphere of radius ${abt(Math.sqrt(R2), 3)}${fx(Math.sqrt(R2), 3)} (T = 100 at the origin; dashed = equators of T = 10, 20, 50)`); }
    else if (Math.abs(cv) < 0.03) s = tr("c = 0: z = ±√(x² + y²), 45°로 벌어진 원뿔 (cone)", "c = 0: z = ±√(x² + y²), a cone opening at 45°");
    else if (cv > 0) s = tr(`c${eqT(cv, 2)}${fx(cv, 2)} > 0: 한 장 (hyperboloid of one sheet), 허리 반지름 √c${eqT(Math.sqrt(cv), 3)}${fx(Math.sqrt(cv), 3)}`, `c${eqT(cv, 2)}${fx(cv, 2)} > 0: one sheet (hyperboloid of one sheet), waist radius √c${eqT(Math.sqrt(cv), 3)}${fx(Math.sqrt(cv), 3)}`);
    else s = tr(`c${eqT(cv, 2)}${fx(cv, 2)} < 0: 두 장 (hyperboloid of two sheets), 꼭짓점 z = ±√|c|${eqT(Math.sqrt(-cv), 3)}±${fx(Math.sqrt(-cv), 3)}`, `c${eqT(cv, 2)}${fx(cv, 2)} < 0: two sheets (hyperboloid of two sheets), tips at z = ±√|c|${eqT(Math.sqrt(-cv), 3)}±${fx(Math.sqrt(-cv), 3)}`);
    setText("r4", s); f.repaint();
  }
  const sl = document.getElementById("i4c");
  sl.addEventListener("input", () => { t = +sl.value; upd(); });
  bindSeg("i4f", v => { mode = v; t = v === "temp" ? 0.125 : 0.75; sl.value = t; upd(); });
  sl.value = t; upd();
})();

/* ---------- §5 saddle 곡면 유도 그림 / saddle derivation figure ---------- */
(function () {
  const F = (x, y) => y * y - x * x, L = 1.4, K = [-1, 0, 1];
  const opt = { az: 32, el: 22, range: 2.45, center: [0, 0, 0], hint: false };
  const base = (S, c, al) => S.surface(F, [-L, L], [-L, L], { n: 22, color: c.muted, alpha: al, mesh: 0 });
  const xTr = k => lin(-L, L, 40).map(y => [k, y, F(k, y)]);
  const yTr = k => lin(-L, L, 40).map(x => [x, k, F(x, k)]);
  const zTr = k => {   // y² − x² = k, 정사각형 안 / inside the square
    const out = [];
    if (k > 0) [1, -1].forEach(sg => out.push(lin(-L, L, 40).map(x => [x, sg * Math.sqrt(k + x * x), k]).filter(p => Math.abs(p[1]) <= L)));
    else if (k < 0) [1, -1].forEach(sg => out.push(lin(-L, L, 40).map(y => [sg * Math.sqrt(-k + y * y), y, k]).filter(p => Math.abs(p[0]) <= L)));
    else { out.push([[-L, -L, 0], [L, L, 0]]); out.push([[-L, L, 0], [L, -L, 0]]); }
    return out;
  };
  const fa = fig3("d5a", HS, (S, c) => {
    base(S, c, 0.22);
    K.forEach(k => { S.plane([k, 0, 0], [1, 0, 0], L, { color: c.miss, alpha: 0.08, n: 2, edge: false }); S.curve(xTr(k), { color: c.miss, lw: 3, bias: 0.2 }); });
    S.label([1, L, F(1, L)], "x = k", { color: c.miss, size: 12, w: "700" });
  }, opt);
  const fb = fig3("d5b", HS, (S, c) => {
    base(S, c, 0.22);
    K.forEach(k => { S.plane([0, k, 0], [0, 1, 0], L, { color: c.ok, alpha: 0.08, n: 2, edge: false }); S.curve(yTr(k), { color: c.ok, lw: 3, bias: 0.2 }); });
    S.label([L, 1, F(L, 1)], "y = k", { color: c.ok, size: 12, w: "700" });
  }, opt);
  const fc = fig3("d5c", HS, (S, c) => {
    base(S, c, 0.3);
    K.forEach(k => { S.curve(xTr(k), { color: c.miss, lw: 1.4, alpha: 0.6, bias: 0.1 }); S.curve(yTr(k), { color: c.ok, lw: 1.4, alpha: 0.6, bias: 0.1 }); });
    K.forEach(k => zTr(k).forEach(pts => { if (pts.length > 1) S.curve(pts, { color: c.sig, lw: 3, bias: 0.25 }); }));
    S.label([0, L, F(0, L)], "z = k", { color: c.sig, size: 12, w: "700" });
  }, opt);
  link3([fa, fb, fc]);
})();

/* ---------- §5 quadric 모음과 단면 / quadric gallery and traces ---------- */
(function () {
  let q = "ell", tp = "z", k = 0.5, A = 2, B = 1.5, C = 1;
  const BOX = 3.2;
  const IMP = {
    ell: (x, y, z) => x * x / (A * A) + y * y / (B * B) + z * z / (C * C) - 1,
    h1: (x, y, z) => x * x / (A * A) + y * y / (B * B) - z * z / (C * C) - 1,
    h2: (x, y, z) => -x * x / (A * A) - y * y / (B * B) + z * z / (C * C) - 1,
    cone: (x, y, z) => x * x / (A * A) + y * y / (B * B) - z * z / (C * C),
    ep: (x, y, z) => x * x / (A * A) + y * y / (B * B) - z / C,
    hp: (x, y, z) => y * y / (B * B) - x * x / (A * A) - z / C
  };
  const EQ = {
    ell: () => `x²/${fx(A * A, 4)} + y²/${fx(B * B, 4)} + z²/${fx(C * C, 4)} = 1`,
    h1: () => `x²/${fx(A * A, 4)} + y²/${fx(B * B, 4)} − z²/${fx(C * C, 4)} = 1`,
    h2: () => `−x²/${fx(A * A, 4)} − y²/${fx(B * B, 4)} + z²/${fx(C * C, 4)} = 1`,
    cone: () => `z²/${fx(C * C, 4)} = x²/${fx(A * A, 4)} + y²/${fx(B * B, 4)}`,
    ep: () => `z/${fx(C, 2)} = x²/${fx(A * A, 4)} + y²/${fx(B * B, 4)}`,
    hp: () => `z/${fx(C, 2)} = y²/${fx(B * B, 4)} − x²/${fx(A * A, 4)}`
  };
  const NAME = { ell: "ellipsoid", h1: "hyperboloid of one sheet", h2: "hyperboloid of two sheets", cone: "elliptic cone", ep: "elliptic paraboloid", hp: "hyperbolic paraboloid" };
  function drawSurface(S, c) {
    const o = { color: c.sig, alpha: 0.5, mesh: 3, colorBy: "z" }, m = Math.max(A, B), TP = [0, 2 * Math.PI];
    if (q === "ell") S.psurf((p, t) => [A * Math.sin(p) * Math.cos(t), B * Math.sin(p) * Math.sin(t), C * Math.cos(p)], [0, Math.PI], TP, { ...o, nu: 16, nv: 32 });
    if (q === "h1") { const sm = BOX / m, Z = sm > 1 ? Math.min(3, C * Math.sqrt(sm * sm - 1)) : 0.5; S.psurf((zz, t) => { const s = Math.sqrt(1 + zz * zz / (C * C)); return [A * s * Math.cos(t), B * s * Math.sin(t), zz]; }, [-Z, Z], TP, { ...o, nu: 18, nv: 32 }); }
    if (q === "h2") { const Smax = Math.min(BOX / m, Math.sqrt(Math.max(0, (3 / C) ** 2 - 1))); [1, -1].forEach(sg => S.psurf((s, t) => [A * s * Math.cos(t), B * s * Math.sin(t), sg * C * Math.sqrt(1 + s * s)], [0, Smax], TP, { ...o, nu: 10, nv: 32 })); }
    if (q === "cone") { const Sm = Math.min(3 / C, BOX / m); S.psurf((s, t) => [A * s * Math.cos(t), B * s * Math.sin(t), C * s], [-Sm, Sm], TP, { ...o, nu: 18, nv: 32 }); }
    if (q === "ep") { const Sm = Math.min(Math.sqrt(3 / C), BOX / m); S.psurf((s, t) => [A * s * Math.cos(t), B * s * Math.sin(t), C * s * s], [0, Sm], TP, { ...o, nu: 12, nv: 32 }); }
    if (q === "hp") S.surface((x, y) => C * (y * y / (B * B) - x * x / (A * A)), [-BOX, BOX], [-BOX, BOX], { ...o, n: 28, zclip: [-3, 3] });
  }
  function traceKind() {
    const K = k, a2 = A * A, b2 = B * B, c2 = C * C;
    // 타원 꼴 단면: 우변 r > 0이면 타원, 0이면 점, 음수면 없음 / ellipse-type trace: right side r > 0 ellipse, 0 a point, negative none
    const ell = (r, u, v) => (r > 1e-9 ? tr(`타원 (${u}, ${v}의 식, 우변 ${fx(r, 3)})`, `an ellipse (in ${u} and ${v}, right side ${fx(r, 3)})`) : Math.abs(r) <= 1e-9 ? tr("점 하나", "a single point") : tr("단면 없음 (우변이 음수)", "no trace (negative right side)"));
    if (tp === "z") {
      if (q === "ell") return ell(1 - K * K / c2, "x", "y");
      if (q === "h1") return tr("타원 (늘 있음)", "an ellipse (always)");
      if (q === "h2") return ell(K * K / c2 - 1, "x", "y");
      if (q === "cone") return Math.abs(K) < 1e-9 ? tr("점 하나 (꼭짓점)", "a single point (the tip)") : tr("타원", "an ellipse");
      if (q === "ep") return K > 1e-9 ? tr("타원", "an ellipse") : Math.abs(K) <= 1e-9 ? tr("점 하나 (바닥점)", "a single point (the bottom)") : tr("단면 없음", "no trace");
      if (q === "hp") return Math.abs(K) < 1e-9 ? tr("두 직선 (saddle point에서 교차)", "two lines crossing at the saddle point") : K > 0 ? tr("y 방향으로 열린 hyperbola", "a hyperbola opening along y") : tr("x 방향으로 열린 hyperbola", "a hyperbola opening along x");
    }
    const sideA = tp === "x" ? a2 : b2, other = tp === "x" ? "y" : "x";
    if (q === "ell") return ell(1 - K * K / sideA, other, "z");
    if (q === "h1") { const r = 1 - K * K / sideA; return Math.abs(r) < 1e-9 ? tr("두 직선", "two lines") : r > 0 ? tr(`${other} 방향으로 열린 hyperbola`, `a hyperbola opening along ${other}`) : tr("z 방향으로 열린 hyperbola", "a hyperbola opening along z"); }
    if (q === "h2") return tr("z 방향으로 열린 hyperbola", "a hyperbola opening along z");
    if (q === "cone") return Math.abs(K) < 1e-9 ? tr("두 직선 (꼭짓점을 지남)", "two lines through the tip") : tr("z 방향으로 열린 hyperbola", "a hyperbola opening along z");
    if (q === "ep") return tr("위로 열린 포물선", "a parabola opening upward");
    if (q === "hp") return tp === "x" ? tr("위로 열린 포물선", "a parabola opening upward") : tr("아래로 열린 포물선", "a parabola opening downward");
    return "";
  }
  const f = fig3("cv5", H3, (S, c) => {
    S.axes({ x: [-3.4, 3.8], y: [-3.4, 3.8], z: [-3.2, 3.6], ticks: 1, labels: t => t % 2 === 0 });
    drawSurface(S, c);
    const col = { x: c.miss, y: c.ok, z: c.sig }[tp], n = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[tp];
    S.plane(V3.mul(n, k), n, BOX, { color: col, alpha: 0.16, n: 3, edgeColor: col });
    const G = tp === "x" ? (u, v) => IMP[q](k, u, v) : tp === "y" ? (u, v) => IMP[q](u, k, v) : (u, v) => IMP[q](u, v, k);
    const to3 = tp === "x" ? p => [k, p[0], p[1]] : tp === "y" ? p => [p[0], k, p[1]] : p => [p[0], p[1], k];
    isoSegs(G, [-BOX, BOX], [-3, 3], 70).forEach(([a, b]) => S.seg(to3(a), to3(b), { color: c.fa, lw: 3, bias: 0.4 }));
    S.label(V3.add(V3.mul(n, k), V3.mul(tp === "z" ? [1, -1, 0] : tp === "x" ? [0, -1, 1] : [1, 0, 1], BOX * 0.72)), `${tp}${eqT(k, 1)}${fx(k, 1)}`, { color: col, size: 12.5, w: "700" });
  }, { az: 34, el: 20, range: 4.1 });
  function upd() {
    setText("r5", `${NAME[q]}: ${EQ[q]()}\n` + tr(`단면 ${tp}${eqT(k, 1)}${fx(k, 1)} → ${traceKind()}`, `trace ${tp}${eqT(k, 1)}${fx(k, 1)} → ${traceKind()}`));
    f.repaint();
  }
  bindSeg("i5q", v => { q = v; upd(); });
  bindSeg("i5t", v => { tp = v; upd(); });
  bindRange("i5k", "o5k", v => fx(v, 1), v => { k = v; upd(); });
  bindRange("i5a", "o5a", v => fx(v, 2), v => { A = v; upd(); });
  bindRange("i5b", "o5b", v => fx(v, 2), v => { B = v; upd(); });
  bindRange("i5c", "o5c", v => fx(v, 2), v => { C = v; upd(); });
  upd();
})();

/* ---------- §6 원점으로 가는 길과 limit / paths into the origin and limits ---------- */
(function () {
  let fn = "f1", path = "line", m = 1;
  const ZS = 2;   // z축 2배 (그림에만) / z axis ×2 (drawing only)
  const FN = {
    f1: (x, y) => x * y / (x * x + y * y),
    f2: (x, y) => x * x * y / (x * x + y * y),
    f3: (x, y) => x * x * y / (x ** 4 + y * y)
  };
  const pathPt = s => (path === "line" ? [s, m * s] : [s, m * s * s]);
  const f = fig3("cv6", H3, (S, c) => {
    S.axes({ x: [-2, 2.3], y: [-2, 2.3], z: [-1.5, 1.7], ticks: 1, labels: (t, kk) => kk !== 2 && t % 1 === 0 });
    const o = { color: c.sig, colorBy: "z", alpha: 0.82, mesh: 3 };
    if (fn === "f1") S.psurf((r, t) => [r * Math.cos(t), r * Math.sin(t), ZS * 0.5 * Math.sin(2 * t)], [0.03, 1.8], [0, 2 * Math.PI], { ...o, nu: 10, nv: 48, zrange: [-1, 1] });
    if (fn === "f2") S.psurf((r, t) => [r * Math.cos(t), r * Math.sin(t), ZS * r * Math.cos(t) ** 2 * Math.sin(t)], [0, 1.8], [0, 2 * Math.PI], { ...o, nu: 12, nv: 48, zrange: [-1.4, 1.4] });
    if (fn === "f3") S.surface((x, y) => ZS * FN.f3(x, y), [-1.5, 1.5], [-1.5, 1.5], { ...o, n: 56, domain: (x, y) => x * x + y * y > 0.0009, zrange: [-1, 1] });
    const lim = path === "line" ? 1.6 : Math.min(1.5, Math.sqrt(1.5 / Math.max(Math.abs(m), 1e-9)));
    const ss = lin(lim, 0.004, 90);
    const fl = ss.map(s => { const p = pathPt(s); return [p[0], p[1], 0]; });
    const up = ss.map(s => { const p = pathPt(s); return [p[0], p[1], ZS * FN[fn](p[0], p[1])]; });
    S.curve(fl, { color: c.fa, lw: 2, dash: [5, 4], alpha: 0.85, bias: -0.2 });
    S.curve(up, { color: c.fa, lw: 3.6, bias: 0.6 });
    S.arrow(up[60], up[78], { color: c.fa, lw: 3, head: 11, bias: 0.7 });
    S.point(O3, { r: 4.5, fill: c.ink });
    S.text2d(10, 18, tr("z축은 2배로 그림", "z axis drawn ×2"), { color: c.muted, size: 11 });
  }, { az: 22, el: 38, range: 2.3, center: [0, 0, 0] });
  function upd() {
    const g = FN[fn], vals = [1, 0.1, 0.01, 0.001].map(s => { const p = pathPt(s); return g(p[0], p[1]); });
    const pn = path === "line" ? `y${eqT(m, 1)}${fx(m, 1)}x` : `y${eqT(m, 1)}${fx(m, 1)}x²`;
    const limv = (() => { const p = pathPt(1e-7); return g(p[0], p[1]); })();
    let verdict;
    if (fn === "f1") verdict = tr("길마다 값이 다름 (직선에서 m/(1 + m²)) → limit 없음", "the value depends on the path (m/(1 + m²) on lines) → no limit");
    else if (fn === "f2") verdict = tr("어느 길이든 0 (|f| ≤ r) → limit 0", "every path gives 0 (|f| ≤ r) → the limit is 0");
    else verdict = tr("모든 직선에서 0이지만 y = m x²에서는 m/(1 + m²) → limit 없음", "0 along every line, but m/(1 + m²) along y = m x² → no limit");
    setText("r6", tr(`길 ${pn}: x = 1, 0.1, 0.01, 0.001에서 f = ${vals.map(v => fx(v, 4)).join(", ")}\n이 길을 따른 limit ≈ ${fx(limv, 4)}\n${verdict}`,
      `path ${pn}: f = ${vals.map(v => fx(v, 4)).join(", ")} at x = 1, 0.1, 0.01, 0.001\nlimit along this path ≈ ${fx(limv, 4)}\n${verdict}`));
    f.repaint();
  }
  bindSeg("i6f", v => { fn = v; upd(); });
  bindSeg("i6p", v => { path = v; upd(); });
  bindRange("i6m", "o6m", v => fx(v, 1), v => { m = v; upd(); });
  upd();
})();
