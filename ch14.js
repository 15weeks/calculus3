/* 14장 Green's theorem, curl, divergence: 그림 code (c3.js, c3d.js 다음에 읽는다)
   Chapter 14, Green's theorem, curl and divergence: figure code (loaded after c3.js and c3d.js)
   색 약속 / colour code: P (x 성분) 주황 c.miss, Q (y 성분) 초록 c.ok, circulation·curl 빨강 c.fa, flux·divergence 보라 c.vio,
   + 넓이 파랑 c.sig, − 넓이 주황 c.miss, field 화살표 회색 c.muted */
"use strict";

const H2 = w => Math.round(Math.min(460, Math.max(300, w * 0.6)));    // 2D 그림 높이 / 2D figure height
const H3 = w => Math.round(Math.min(440, Math.max(300, w * 0.6)));    // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(220, Math.max(170, w * 0.8)));    // 유도 그림 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.1) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const setText = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const TAU = 2 * Math.PI;

/* 2D 세계 ↔ 화면 (가로세로 같은 축척) / 2D world ↔ screen (equal scales). R = 짧은 변 반폭에 들어갈 길이 / half-size fitting the shorter side */
function map2(w, h, R, cx = 0, cy = 0) {
  const s = Math.min(w, h) / (2 * R);
  return { s, X: x => w / 2 + (x - cx) * s, Y: y => h / 2 - (y - cy) * s, x: px => cx + (px - w / 2) / s, y: py => cy - (py - h / 2) / s };
}
/* 바탕 격자와 축 / backdrop grid and axes */
function grid2(ctx, c, T, w, h, o = {}) {
  const x0 = T.x(0), x1 = T.x(w), y0 = T.y(h), y1 = T.y(0), st = o.step || 1;
  ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = c.line; ctx.globalAlpha = o.alpha ?? 0.8;
  for (let x = Math.ceil(x0 / st) * st; x <= x1; x += st) { ctx.beginPath(); ctx.moveTo(T.X(x), 0); ctx.lineTo(T.X(x), h); ctx.stroke(); }
  for (let y = Math.ceil(y0 / st) * st; y <= y1; y += st) { ctx.beginPath(); ctx.moveTo(0, T.Y(y)); ctx.lineTo(w, T.Y(y)); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(0, T.Y(0)); ctx.lineTo(w, T.Y(0)); ctx.moveTo(T.X(0), 0); ctx.lineTo(T.X(0), h); ctx.stroke();
  ctx.restore();
  if (o.labels !== false) {
    txt(ctx, "x", w - 8, T.Y(0) - 7, { color: c.muted, it: true, size: 13, align: "right" });
    txt(ctx, "y", T.X(0) + 7, 15, { color: c.muted, it: true, size: 13 });
    for (let x = Math.ceil(x0); x <= x1; x++) if (x !== 0) txt(ctx, fx(x, 0), T.X(x), T.Y(0) + 13, { color: c.muted, size: 10, mono: true, align: "center", halo: c.bg });
    for (let y = Math.ceil(y0); y <= y1; y++) if (y !== 0) txt(ctx, fx(y, 0), T.X(0) - 5, T.Y(y) + 3.5, { color: c.muted, size: 10, mono: true, align: "right", halo: c.bg });
  }
}
/* field 화살표 (격자점 가운데에 놓음) / field arrows centered on grid points */
function quiver2(ctx, c, T, w, h, F, o = {}) {
  const st = o.step || 0.5, x0 = T.x(0), x1 = T.x(w), y0 = T.y(h), y1 = T.y(0);
  const sc = o.scale || 0.2, mx = o.max || 0.42;
  ctx.save(); ctx.globalAlpha = o.alpha ?? 0.7;
  for (let x = Math.ceil(x0 / st) * st; x <= x1 + 1e-9; x += st) for (let y = Math.ceil(y0 / st) * st; y <= y1 + 1e-9; y += st) {
    if (o.skip && o.skip(x, y)) continue;
    const v = F(x, y), L = Math.hypot(v[0], v[1]);
    if (!(L > 1e-9) || !isFinite(L)) continue;
    let k = sc; if (L * k > mx) k = mx / L;
    const dx = v[0] * k / 2, dy = v[1] * k / 2;
    arrow(ctx, T.X(x - dx), T.Y(y - dy), T.X(x + dx), T.Y(y + dy), o.color || c.muted, 1.2, 6);
  }
  ctx.restore();
}
/* 원 둘레의 circulation과 바깥 flux (가운데점 규칙) / circulation and outward flux around a circle (midpoint rule) */
function loopInt(F, C, R, N = 1440) {
  let cir = 0, flx = 0; const ds = TAU * R / N;
  for (let k = 0; k < N; k++) {
    const t = TAU * (k + 0.5) / N, ct = Math.cos(t), st = Math.sin(t), v = F(C[0] + R * ct, C[1] + R * st);
    cir += (-v[0] * st + v[1] * ct) * ds; flx += (v[0] * ct + v[1] * st) * ds;
  }
  return [cir, flx];
}
/* 원 그리기 + 방향 화살촉 / a circle with orientation arrowheads */
function circle2(ctx, T, C, R, color, lw = 2, heads = 4) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(T.X(C[0]), T.Y(C[1]), R * T.s, 0, TAU); ctx.stroke(); ctx.restore();
  for (let k = 0; k < heads; k++) {
    const t = TAU * (k + 0.125) / heads, p = [C[0] + R * Math.cos(t), C[1] + R * Math.sin(t)], d = [-Math.sin(t), Math.cos(t)];
    arrow(ctx, T.X(p[0] - d[0] * 0.01), T.Y(p[1] - d[1] * 0.01), T.X(p[0] + d[0] * 0.01), T.Y(p[1] + d[1] * 0.01), color, 1, 10);
  }
}
/* 2D canvas 위 점 끌기 도우미 / helper for dragging points on a 2D canvas */
function near2(T, pts, px, py, rad = 16) {
  let best = null, bd = rad;
  pts.forEach((p, i) => { const d = Math.hypot(T.X(p[0]) - px, T.Y(p[1]) - py); if (d < bd) { bd = d; best = i; } });
  return best;
}

/* ---------- §1 circulation과 flux / circulation and flux ---------- */
(function () {
  const FL = {
    spiral: (x, y) => [0.5 * x - y, x + 0.5 * y], rot: (x, y) => [-y, x], src: (x, y) => [x, y],
    shear: (x, y) => [y, 0], non: (x, y) => [x * x, x * y]
  };
  const NAME = { spiral: "⟨x/2 − y, x + y/2⟩", rot: "⟨−y, x⟩", src: "⟨x, y⟩", shear: "⟨y, 0⟩", non: "⟨x², xy⟩" };
  let key = "spiral", C = [0.4, 0.3], R = 1;
  const RV = 2.6;
  const f = fig("cv1", H2, (ctx, w, h, c) => {
    const T = map2(w, h, RV), F = FL[key];
    grid2(ctx, c, T, w, h);
    quiver2(ctx, c, T, w, h, F, { step: 0.5, scale: 0.14, max: 0.32, alpha: 0.42 });
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(T.X(C[0]), T.Y(C[1]), R * T.s, 0, TAU); ctx.fill(); ctx.restore();
    circle2(ctx, T, C, R, c.ink, 2, 4);
    const n = 16, sc = 0.32 / Math.max(1, Math.max(...Array.from({ length: n }, (_, k) => { const t = TAU * k / n; return Math.hypot(...F(C[0] + R * Math.cos(t), C[1] + R * Math.sin(t))); })) / 2);
    for (let k = 0; k < n; k++) {
      const t = TAU * k / n, ct = Math.cos(t), st = Math.sin(t), p = [C[0] + R * ct, C[1] + R * st], v = F(p[0], p[1]);
      const ft = -v[0] * st + v[1] * ct, fn = v[0] * ct + v[1] * st;
      const q = [p[0] + ct * 0.07, p[1] + st * 0.07];
      if (Math.abs(ft) * sc * T.s > 2) arrow(ctx, T.X(q[0]), T.Y(q[1]), T.X(q[0] - st * ft * sc), T.Y(q[1] + ct * ft * sc), c.fa, 2.6, 8);
      if (Math.abs(fn) * sc * T.s > 2) arrow(ctx, T.X(p[0]), T.Y(p[1]), T.X(p[0] + ct * fn * sc), T.Y(p[1] + st * fn * sc), c.vio, 2.4, 8);
    }
    dot(ctx, T.X(C[0]), T.Y(C[1]), 5.5, c.ink, c.bg);
    txt(ctx, "C", T.X(C[0] + R * 0.72) + 4, T.Y(C[1] + R * 0.72) - 4, { color: c.ink, it: true, size: 14, w: "600", halo: c.bg });
    txt(ctx, "F = " + NAME[key], 10, 18, { color: c.ink, size: 12.5, w: "600", halo: c.bg });
    txt(ctx, tr("빨강 F·T (따라감) · 보라 F·n (나감)", "red F·T (along) · violet F·n (out)"), 10, 36, { color: c.muted, size: 11.5, halo: c.bg });
  });
  dragOn(f, (px, py) => {
    const T = map2(f.w, f.h, RV), d = Math.hypot(px - T.X(C[0]), py - T.Y(C[1]));
    if (d < 18) return "c";
    if (Math.abs(d - R * T.s) < 10) return "r";
    return null;
  }, (k, px, py) => {
    const T = map2(f.w, f.h, RV);
    if (k === "c") C = [clamp(snap(T.x(px)), -2, 2), clamp(snap(T.y(py)), -1.8, 1.8)];
    else { R = clamp(snap(Math.hypot(T.x(px) - C[0], T.y(py) - C[1])), 0.4, 1.6); document.getElementById("i1r").value = R; setText("o1r", fx(R, 1)); }
    upd();
  });
  function upd() {
    const [cir, flx] = loopInt(FL[key], C, R);
    setText("r1", tr(
      `F = ${NAME[key]} · 원: 중심 (${fx(C[0], 1)}, ${fx(C[1], 1)}), 반지름 ${fx(R, 1)}\ncirculation ∮ F·T ds${eqT(cir, 3)}${fx(cir, 3)} · flux ∮ F·n ds${eqT(flx, 3)}${fx(flx, 3)}`,
      `F = ${NAME[key]} · circle: center (${fx(C[0], 1)}, ${fx(C[1], 1)}), radius ${fx(R, 1)}\ncirculation ∮ F·T ds${eqT(cir, 3)}${fx(cir, 3)} · flux ∮ F·n ds${eqT(flx, 3)}${fx(flx, 3)}`));
    f.repaint ? f.repaint() : paint(f);
  }
  bindSeg("i1f", v => { key = v; upd(); });
  bindRange("i1r", "o1r", v => fx(v, 1), v => { R = v; upd(); });
  upd();
})();

/* ---------- §2 Green's theorem 유도 그림 / Green's theorem derivation figure ---------- */
(function () {
  // 한 사각형: 세계 좌표 [0, 1]², 변의 화살표는 조금 안쪽에 / one square in world [0, 1]²; edge arrows drawn slightly inset
  const sqEdges = (x0, y0, h, ins) => [
    [[x0 + ins, y0 + ins * 0.6], [x0 + h - ins, y0 + ins * 0.6]],          // 아래 → / bottom →
    [[x0 + h - ins * 0.6, y0 + ins], [x0 + h - ins * 0.6, y0 + h - ins]],  // 오른쪽 ↑ / right ↑
    [[x0 + h - ins, y0 + h - ins * 0.6], [x0 + ins, y0 + h - ins * 0.6]],  // 위 ← / top ←
    [[x0 + ins * 0.6, y0 + h - ins], [x0 + ins * 0.6, y0 + ins]]           // 왼쪽 ↓ / left ↓
  ];
  const outline = (ctx, T, x0, y0, h, color, lw = 1.2, dash) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.strokeRect(T.X(x0), T.Y(y0 + h), h * T.s, h * T.s); ctx.restore(); };
  const ar = (ctx, T, e, color, lw = 2.6, hd = 9) => arrow(ctx, T.X(e[0][0]), T.Y(e[0][1]), T.X(e[1][0]), T.Y(e[1][1]), color, lw, hd);
  fig("d2a", HS, (ctx, w, h, c) => {
    const T = map2(w, h, 0.95, 0.5, 0.45), E = sqEdges(0, 0, 1, 0.12);
    outline(ctx, T, 0, 0, 1, c.line);
    // P가 위로 갈수록 줄어드는 모습: 안쪽 가로 화살표 / P shrinking upward: horizontal arrows inside
    [0.22, 0.5, 0.78].forEach((yy, i) => { const L = 0.5 - i * 0.14; arrow(ctx, T.X(0.5 - L / 2), T.Y(yy), T.X(0.5 + L / 2), T.Y(yy), c.muted, 1.3, 6); });
    ar(ctx, T, E[0], c.miss); ar(ctx, T, E[2], c.miss);
    txt(ctx, "P(x, y) h", T.X(0.5), T.Y(0) + 16, { color: c.miss, size: 11.5, align: "center", w: "600" });
    txt(ctx, "−P(x, y + h) h", T.X(0.5), T.Y(1) - 7, { color: c.miss, size: 11.5, align: "center", w: "600" });
  });
  fig("d2b", HS, (ctx, w, h, c) => {
    const T = map2(w, h, 0.95, 0.5, 0.45), E = sqEdges(0, 0, 1, 0.12);
    outline(ctx, T, 0, 0, 1, c.line);
    [0.22, 0.5, 0.78].forEach((xx, i) => { const L = 0.22 + i * 0.14; arrow(ctx, T.X(xx), T.Y(0.5 - L / 2), T.X(xx), T.Y(0.5 + L / 2), c.muted, 1.3, 6); });
    ar(ctx, T, E[1], c.ok); ar(ctx, T, E[3], c.ok);
    txt(ctx, "Q(x + h, y) h", T.X(1) - 4, T.Y(1) - 7, { color: c.ok, size: 11.5, align: "right", w: "600" });
    txt(ctx, "−Q(x, y) h", T.X(0) + 4, T.Y(0) + 16, { color: c.ok, size: 11.5, w: "600" });
  });
  fig("d2c", HS, (ctx, w, h, c) => {
    const T = map2(w, h, 1.0, 1, 0.42);
    [0, 1].forEach(i => {
      outline(ctx, T, i, 0, 1, c.line);
      const E = sqEdges(i, 0, 1, 0.12);
      E.forEach((e, k) => { const shared = (i === 0 && k === 1) || (i === 1 && k === 3); ar(ctx, T, e, shared ? c.muted : c.fa, shared ? 2 : 2.4, 8); });
    });
    txt(ctx, tr("공유 변: ↑ + ↓ = 0", "shared edge: ↑ + ↓ = 0"), T.X(1), T.Y(0) + 18, { color: c.ink, size: 11.5, align: "center", w: "700", halo: c.bg });
  });
  fig("d2d", HS, (ctx, w, h, c) => {
    // 계단 모양 영역: 5 × 4 격자에서 몇 칸 / a staircase region: some cells of a 5 × 4 grid
    const cells = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [4, 2], [2, 3], [3, 3]];
    const has = new Set(cells.map(q => q.join(","))), hh = 0.5;
    const T = map2(w, h, 1.35, 1.25, 1.0);
    ctx.save(); ctx.fillStyle = c.sigwash; cells.forEach(([i, j]) => ctx.fillRect(T.X(i * hh), T.Y((j + 1) * hh), hh * T.s + 0.5, hh * T.s + 0.5)); ctx.restore();
    cells.forEach(([i, j]) => {
      const E = sqEdges(i * hh, j * hh, hh, 0.07), nb = [[i, j - 1], [i + 1, j], [i, j + 1], [i - 1, j]];
      E.forEach((e, k) => { const inner = has.has(nb[k].join(",")); ar(ctx, T, e, inner ? c.line : c.fa, inner ? 1.2 : 2.2, inner ? 5 : 7); });
    });
    txt(ctx, "D", T.X(1.25), T.Y(0.95), { color: c.sig, it: true, size: 14, w: "700", halo: c.bg, align: "center" });
  });
})();

/* ---------- §2 원 안의 작은 사각형들 / small squares inside a circle ---------- */
(function () {
  const RR = 1.5;
  const FL = {
    rot: { F: (x, y) => [-y, x], curl: () => 2, exact: 9 * Math.PI / 2, name: "⟨−y, x⟩" },
    cub: { F: (x, y) => [-y * y * y, x * x * x], curl: (x, y) => 3 * (x * x + y * y), exact: 243 * Math.PI / 32, name: "⟨−y³, x³⟩" },
    mix: { F: (x, y) => [y * y, 3 * x], curl: (x, y) => 3 - 2 * y, exact: 27 * Math.PI / 4, name: "⟨y², 3x⟩" }
  };
  let key = "rot", n = 8;
  // 곧은 변의 line integral (Simpson: 3차까지 정확) / line integral along a straight edge (Simpson: exact up to cubics)
  function edgeInt(F, ax, ay, bx, by) {
    const g = (X, Y) => { const v = F(X, Y); return v[0] * (bx - ax) + v[1] * (by - ay); };
    return (g(ax, ay) + 4 * g((ax + bx) / 2, (ay + by) / 2) + g(bx, by)) / 6;
  }
  function cells() {
    const h = 2 * RR / n, out = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x0 = -RR + i * h, y0 = -RR + j * h, cx = x0 + h / 2, cy = y0 + h / 2;
      if (cx * cx + cy * cy <= RR * RR) out.push([i, j, x0, y0]);
    }
    return { h, out, set: new Set(out.map(q => q[0] + "," + q[1])) };
  }
  const f = fig("cv2", H2, (ctx, w, h, c) => {
    const T = map2(w, h, 1.9), Fd = FL[key];
    grid2(ctx, c, T, w, h, { alpha: 0.5 });
    quiver2(ctx, c, T, w, h, Fd.F, { step: 0.5, scale: 0.12, max: 0.36, alpha: 0.35 });
    const { h: hh, out, set } = cells(), px = hh * T.s, ins = hh * 0.16, small = px < 26;
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.globalAlpha = 0.8; out.forEach(([, , x0, y0]) => ctx.fillRect(T.X(x0), T.Y(y0 + hh), px + 0.5, px + 0.5)); ctx.restore();
    ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(T.X(0), T.Y(0), RR * T.s, 0, TAU); ctx.stroke(); ctx.restore();
    out.forEach(([i, j, x0, y0]) => {
      const E = [[[x0, y0], [x0 + hh, y0]], [[x0 + hh, y0], [x0 + hh, y0 + hh]], [[x0 + hh, y0 + hh], [x0, y0 + hh]], [[x0, y0 + hh], [x0, y0]]];
      const nb = [[i, j - 1], [i + 1, j], [i, j + 1], [i - 1, j]];
      E.forEach((e, k) => {
        const inner = set.has(nb[k][0] + "," + nb[k][1]);
        // 안쪽으로 조금 밀고 양끝을 줄인 화살표 / an arrow pushed slightly inward and shortened at both ends
        const dx = e[1][0] - e[0][0], dy = e[1][1] - e[0][1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
        const a = [e[0][0] + ux * ins + nx * ins * 0.55, e[0][1] + uy * ins + ny * ins * 0.55], b = [e[1][0] - ux * ins + nx * ins * 0.55, e[1][1] - uy * ins + ny * ins * 0.55];
        if (small) { line(ctx, [[T.X(a[0]), T.Y(a[1])], [T.X(b[0]), T.Y(b[1])]], inner ? c.line : c.fa, inner ? 1 : 2.2); }
        else arrow(ctx, T.X(a[0]), T.Y(a[1]), T.X(b[0]), T.Y(b[1]), inner ? c.muted : c.fa, inner ? 1.1 : 2.2, inner ? 5 : 7);
      });
    });
    txt(ctx, "F = " + Fd.name + ", n = " + n, 10, 18, { color: c.ink, size: 12.5, w: "600", halo: c.bg });
    txt(ctx, tr("빨강 = 짝 없는 바깥 변, 회색 = 지워지는 공유 변", "red = unpaired outer edges, grey = shared edges that cancel"), 10, 36, { color: c.muted, size: 11.5, halo: c.bg });
  });
  function upd() {
    const Fd = FL[key], { h, out, set } = cells();
    let sumSq = 0, stair = 0, riem = 0, inner = 0;
    out.forEach(([i, j, x0, y0]) => {
      const E = [[x0, y0, x0 + h, y0], [x0 + h, y0, x0 + h, y0 + h], [x0 + h, y0 + h, x0, y0 + h], [x0, y0 + h, x0, y0]];
      const nb = [[i, j - 1], [i + 1, j], [i, j + 1], [i - 1, j]];
      E.forEach((e, k) => { const v = edgeInt(Fd.F, ...e); sumSq += v; if (set.has(nb[k][0] + "," + nb[k][1])) inner++; else stair += v; });
      riem += Fd.curl(x0 + h / 2, y0 + h / 2) * h * h;
    });
    setText("r2", tr(
      `작은 사각형 ${out.length}개 · 지워지는 공유 변 ${inner / 2}개 (양쪽에서 한 번씩)\nΣ 작은 사각형의 circulation${eqT(sumSq, 4)}${fx(sumSq, 4)} = 계단 경계의 circulation ${fx(stair, 4)}\nΣ curl(가운데) ΔA${eqT(riem, 4)}${fx(riem, 4)} · 원의 값 ∮_C = ∬_D (Q_x − P_y) dA${eqT(Fd.exact, 4)}${fx(Fd.exact, 4)}`,
      `${out.length} small squares · ${inner / 2} shared edges cancel (once from each side)\nΣ circulation of the small squares${eqT(sumSq, 4)}${fx(sumSq, 4)} = circulation of the staircase boundary ${fx(stair, 4)}\nΣ curl(center) ΔA${eqT(riem, 4)}${fx(riem, 4)} · the circle's value ∮_C = ∬_D (Q_x − P_y) dA${eqT(Fd.exact, 4)}${fx(Fd.exact, 4)}`));
    paint(f);
  }
  bindSeg("i2f", v => { key = v; upd(); });
  bindRange("i2n", "o2n", v => String(v), v => { n = v; upd(); });
  upd();
})();

/* ---------- §3 넓이 공식 유도 그림 / area-formula derivation figure ---------- */
(function () {
  const Vq = [[1, 0], [4, 1], [3, 4], [0, 3]];
  const poly = (ctx, T, pts, fill, stroke, lw = 1.6) => poly2(ctx, pts.map(p => [T.X(p[0]), T.Y(p[1])]), fill, stroke, lw);
  const base = (ctx, c, T) => { ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(0, T.Y(0)); ctx.lineTo(9999, T.Y(0)); ctx.moveTo(T.X(0), 0); ctx.lineTo(T.X(0), 9999); ctx.stroke(); ctx.restore(); };
  const edgeArrows = (ctx, T, color) => Vq.forEach((p, i) => { const q = Vq[(i + 1) % 4]; arrow(ctx, T.X(p[0]), T.Y(p[1]), T.X(p[0] + (q[0] - p[0]) * 0.58), T.Y(p[1] + (q[1] - p[1]) * 0.58), color, 1.8, 8); line(ctx, [[T.X(p[0]), T.Y(p[1])], [T.X(q[0]), T.Y(q[1])]], color, 1.8); });
  const T0 = (w, h) => map2(w, h, 2.45, 2, 2);
  fig("d3a", HS, (ctx, w, h, c) => {
    const T = T0(w, h); base(ctx, c, T);
    quiver2(ctx, c, T, w, h, (x, y) => [-y / 2, x / 2], { step: 1, scale: 0.28, max: 0.7, alpha: 0.55, color: c.fa });
    poly(ctx, T, Vq, alphac(c.sig, 0.14), null); edgeArrows(ctx, T, c.ink);
    txt(ctx, "Q_x − P_y = 1", T.X(2), T.Y(2) + 4, { color: c.fa, size: 12.5, w: "700", align: "center", halo: c.bg });
  });
  fig("d3b", HS, (ctx, w, h, c) => {
    const T = T0(w, h); base(ctx, c, T);
    poly(ctx, T, Vq, null, c.line, 1.2);
    poly(ctx, T, [[0, 0], [4, 1], [3, 4]], alphac(c.sig, 0.28), c.sig, 1.6);
    arrow(ctx, T.X(4), T.Y(1), T.X(3), T.Y(4), c.ink, 2.4, 10);
    dot(ctx, T.X(0), T.Y(0), 4, c.bg, c.ink);
    txt(ctx, "+6.5", T.X(2.4), T.Y(1.8), { color: c.sig, size: 13, w: "700", align: "center", halo: c.bg });
    txt(ctx, "O", T.X(0) - 6, T.Y(0) + 14, { color: c.ink, size: 12, align: "right" });
  });
  fig("d3c", HS, (ctx, w, h, c) => {
    const T = T0(w, h); base(ctx, c, T);
    const vals = [0.5, 6.5, 4.5, -1.5];
    Vq.forEach((p, i) => { const q = Vq[(i + 1) % 4], pos = vals[i] > 0; poly(ctx, T, [[0, 0], p, q], alphac(pos ? c.sig : c.miss, pos ? 0.2 : 0.38), pos ? c.sig : c.miss, 1); });
    edgeArrows(ctx, T, c.ink);
    dot(ctx, T.X(0), T.Y(0), 4, c.bg, c.ink);
    const lab = [[2.1, 0.25], [2.65, 1.7], [1.25, 2.45], [0.06, 1.25]];
    vals.forEach((v, i) => txt(ctx, (v > 0 ? "+" : "−") + fx(Math.abs(v), 1), T.X(lab[i][0]), T.Y(lab[i][1]), { color: v > 0 ? c.sig : c.miss, size: 12, w: "700", align: "center", halo: c.bg }));
  });
})();

/* ---------- §3 shoelace와 planimeter / shoelace and planimeter ---------- */
(function () {
  const PRE = { sq: [[1, 0], [4, 1], [3, 4], [0, 3]], cc: [[0, 0], [4, 0], [4, 3], [2, 1.5], [0, 3]] };
  let Vs = PRE.sq.map(p => p.slice()), O = [0, 0], prog = null;
  const T0 = (w, h) => map2(w, h, 2.7, 2, 2);
  const term = (O, p, q) => (p[0] - O[0]) * (q[1] - O[1]) - (q[0] - O[0]) * (p[1] - O[1]);
  const f = fig("cv3", H2, (ctx, w, h, c) => {
    const T = T0(w, h), m = Vs.length;
    grid2(ctx, c, T, w, h, { alpha: 0.6 });
    const upto = prog === null ? m : prog;
    for (let i = 0; i < m; i++) {
      if (i >= Math.ceil(upto)) break;
      const p = Vs[i], q0 = Vs[(i + 1) % m], fr = Math.min(1, upto - i), q = [p[0] + (q0[0] - p[0]) * fr, p[1] + (q0[1] - p[1]) * fr];
      const t = term(O, p, q), pos = t >= 0;
      poly2(ctx, [O, p, q].map(r => [T.X(r[0]), T.Y(r[1])]), alphac(pos ? c.sig : c.miss, pos ? 0.2 : 0.36), pos ? c.sig : c.miss, 1);
      if (fr === 1 && Math.abs(t) > 0.05) { const g = [(O[0] + p[0] + q[0]) / 3, (O[1] + p[1] + q[1]) / 3]; txt(ctx, (t >= 0 ? "+" : "−") + fx(Math.abs(t) / 2, 2), T.X(g[0]), T.Y(g[1]) + 4, { color: pos ? c.sig : c.miss, size: 12, w: "700", align: "center", halo: c.bg }); }
    }
    for (let i = 0; i < m; i++) {
      const p = Vs[i], q = Vs[(i + 1) % m];
      line(ctx, [[T.X(p[0]), T.Y(p[1])], [T.X(q[0]), T.Y(q[1])]], c.ink, 2);
      arrow(ctx, T.X(p[0]), T.Y(p[1]), T.X(p[0] + (q[0] - p[0]) * 0.56), T.Y(p[1] + (q[1] - p[1]) * 0.56), c.ink, 2, 9);
    }
    Vs.forEach((p, i) => { dot(ctx, T.X(p[0]), T.Y(p[1]), 6, c.ink, c.bg); txt(ctx, `P${"₁₂₃₄₅₆"[i]}(${fx(p[0], 1)}, ${fx(p[1], 1)})`, T.X(p[0]) + 8, T.Y(p[1]) - 8, { color: c.ink, size: 11.5, halo: c.bg }); });
    dot(ctx, T.X(O[0]), T.Y(O[1]), 6, c.bg, c.ink); txt(ctx, "O", T.X(O[0]) - 8, T.Y(O[1]) + 15, { color: c.ink, size: 12.5, w: "700", align: "right", halo: c.bg });
    if (prog !== null && prog < m) {
      const i = Math.floor(prog), fr = prog - i, p = Vs[i], q = Vs[(i + 1) % m], z = [p[0] + (q[0] - p[0]) * fr, p[1] + (q[1] - p[1]) * fr];
      dot(ctx, T.X(z[0]), T.Y(z[1]), 7, c.fa, c.bg);
    }
  });
  dragOn(f, (px, py) => { const T = T0(f.w, f.h), k = near2(T, Vs.concat([O]), px, py, 18); return k; }, (k, px, py) => {
    const T = T0(f.w, f.h), p = [clamp(snap(T.x(px), 0.5), -1, 5.5), clamp(snap(T.y(py), 0.5), -0.5, 4.5)];
    if (k === Vs.length) O = p; else Vs[k] = p;
    prog = null; upd();
  });
  const A = anim(f, dt => { prog += dt * 0.7; if (prog >= Vs.length) { prog = Vs.length; upd(); return false; } upd(); return true; });
  function upd() {
    const m = Vs.length, terms = Vs.map((p, i) => term(O, p, Vs[(i + 1) % m]));
    const tot = terms.reduce((s, t) => s + t, 0);
    let s = tr("항 x_i y_{i+1} − x_{i+1} y_i (O 기준): ", "terms x_i y_{i+1} − x_{i+1} y_i (relative to O): ") + terms.map(t => fx(t, 2)).join(", ") + "\n";
    s += tr(`넓이 = ½ × ${fx(tot, 2)}${eqT(tot / 2, 3)}${fx(tot / 2, 3)}`, `area = ½ × ${fx(tot, 2)}${eqT(tot / 2, 3)}${fx(tot / 2, 3)}`);
    if (tot < 0) s += tr(" (시계 방향으로 돌아 음수)", " (negative: the vertices run clockwise)");
    if (prog !== null && prog < m) {
      const i = Math.floor(prog), fr = prog - i, p = Vs[i], q = Vs[(i + 1) % m], z = [p[0] + (q[0] - p[0]) * fr, p[1] + (q[1] - p[1]) * fr];
      let run = 0; for (let k = 0; k < i; k++) run += terms[k]; run += term(O, p, z);
      s += "\n" + tr(`planimeter: 지금까지 ½∮(x dy − y dx)${eqT(run / 2, 3)}${fx(run / 2, 3)}`, `planimeter: ½∮(x dy − y dx) so far${eqT(run / 2, 3)}${fx(run / 2, 3)}`);
    }
    setText("r3", s); paint(f);
  }
  bindSeg("i3s", v => { Vs = PRE[v].map(p => p.slice()); O = [0, 0]; prog = null; A.pause(); upd(); });
  document.getElementById("b3p").addEventListener("click", () => { prog = 0; A.play(); });
  upd();
})();

/* ---------- §4 flux 형태 유도 그림 / flux-form derivation figure ---------- */
(function () {
  const outline = (ctx, T, x0, y0, hh, color) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.strokeRect(T.X(x0), T.Y(y0 + hh), hh * T.s, hh * T.s); ctx.restore(); };
  fig("d4a", HS, (ctx, w, h, c) => {
    const T = map2(w, h, 1.05, 0.5, 0.5);
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(T.X(0), T.Y(1), T.s, T.s); ctx.restore(); outline(ctx, T, 0, 0, 1, c.muted);
    arrow(ctx, T.X(-0.42), T.Y(0.5), T.X(0.06), T.Y(0.5), c.miss, 2.4, 9);
    arrow(ctx, T.X(0.94), T.Y(0.5), T.X(1.5), T.Y(0.5), c.miss, 3.2, 11);
    txt(ctx, tr("들어옴", "in"), T.X(-0.2), T.Y(0.5) - 9, { color: c.miss, size: 11.5, align: "center", halo: c.bg });
    txt(ctx, tr("나감", "out"), T.X(1.24), T.Y(0.5) - 9, { color: c.miss, size: 11.5, align: "center", halo: c.bg });
    txt(ctx, "P(x, y) h", T.X(-0.2), T.Y(0.5) + 19, { color: c.miss, size: 11, align: "center", halo: c.bg });
    txt(ctx, "P(x + h, y) h", T.X(1.22), T.Y(0.5) + 19, { color: c.miss, size: 11, align: "center", halo: c.bg });
  });
  fig("d4b", HS, (ctx, w, h, c) => {
    const T = map2(w, h, 1.05, 0.5, 0.5);
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(T.X(0), T.Y(1), T.s, T.s); ctx.restore(); outline(ctx, T, 0, 0, 1, c.muted);
    arrow(ctx, T.X(0.5), T.Y(-0.42), T.X(0.5), T.Y(0.06), c.ok, 2.4, 9);
    arrow(ctx, T.X(0.5), T.Y(0.94), T.X(0.5), T.Y(1.5), c.ok, 3.2, 11);
    txt(ctx, "Q(x, y) h", T.X(0.5) + 10, T.Y(-0.22), { color: c.ok, size: 11, halo: c.bg });
    txt(ctx, "Q(x, y + h) h", T.X(0.5) + 10, T.Y(1.26), { color: c.ok, size: 11, halo: c.bg });
  });
  fig("d4c", HS, (ctx, w, h, c) => {
    const T = map2(w, h, 1.35, 1, 0.5);
    [0, 1].forEach(i => { ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(T.X(i), T.Y(1), T.s, T.s); ctx.restore(); outline(ctx, T, i, 0, 1, c.muted); });
    arrow(ctx, T.X(0.72), T.Y(0.62), T.X(1.28), T.Y(0.62), c.muted, 2, 8);
    txt(ctx, tr("A의 나감 = B의 들어옴", "A's out = B's in"), T.X(1), T.Y(-0.4) + 16, { color: c.ink, size: 11, align: "center", w: "600", halo: c.bg });
    txt(ctx, "A", T.X(0.14), T.Y(0.8), { color: c.muted, size: 13, w: "700", align: "center" }); txt(ctx, "B", T.X(1.86), T.Y(0.8), { color: c.muted, size: 13, w: "700", align: "center" });
    [[-0.05, 0.5, -0.45, 0.5], [2.05, 0.5, 2.45, 0.5], [0.5, 1.05, 0.5, 1.4], [1.5, 1.05, 1.5, 1.4], [0.5, -0.05, 0.5, -0.3], [1.5, -0.05, 1.5, -0.3]].forEach(a => arrow(ctx, T.X(a[0]), T.Y(a[1]), T.X(a[2]), T.Y(a[3]), c.vio, 2.4, 9));
  });
})();

/* ---------- §5 2D 물레방아 / 2D paddle wheel ---------- */
(function () {
  const FL = {
    shear: { F: (x, y) => [y, 0], curl: () => -1, P0: [0.2, 1.1], name: "⟨y, 0⟩" },
    rot: { F: (x, y) => [-y, x], curl: () => 2, P0: [1.2, 0], name: "⟨−y, x⟩" },
    vort: { F: (x, y) => { const r2 = x * x + y * y; return r2 < 1e-6 ? [0, 0] : [-y / r2, x / r2]; }, curl: () => 0, P0: [1.2, 0], name: "⟨−y, x⟩/(x² + y²)" },
    sq: { F: (x, y) => [0, x * x], curl: x => 2 * x, P0: [1, -1.6], name: "⟨0, x²⟩" }
  };
  let key = "shear", P = FL.shear.P0.slice(), ang = 0, drift = false, frame = 0;
  const RV = 2.3, RW = 0.34;
  const f = fig("cv5", H2, (ctx, w, h, c) => {
    const T = map2(w, h, RV), Fd = FL[key];
    grid2(ctx, c, T, w, h, { alpha: 0.6 });
    quiver2(ctx, c, T, w, h, Fd.F, { step: 0.5, scale: 0.2, max: 0.42, alpha: 0.6, skip: key === "vort" ? (x, y) => x * x + y * y < 0.09 : null });
    const X = T.X(P[0]), Y = T.Y(P[1]), r = RW * T.s;
    ctx.save(); ctx.fillStyle = alphac(c.fa, 0.08); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    for (let k = 0; k < 4; k++) {
      const a = ang + k * Math.PI / 2;
      line(ctx, [[X + Math.cos(a) * r * 0.18, Y - Math.sin(a) * r * 0.18], [X + Math.cos(a) * r, Y - Math.sin(a) * r]], k === 0 ? c.ink : c.fa, k === 0 ? 4 : 3.2);
    }
    dot(ctx, X, Y, 4, c.ink, c.bg);
    const cu = Fd.curl(P[0], P[1]);
    if (Math.abs(cu) > 1e-6) {  // 도는 방향 표시 / spin-direction mark
      const s = cu > 0 ? 1 : -1, a0 = 0.3, a1 = 1.6;
      ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X, Y, r * 1.28, -a1, -a0); ctx.stroke(); ctx.restore();
      const ae = s > 0 ? a1 : a0, ex = X + Math.cos(-ae) * r * 1.28, ey = Y + Math.sin(-ae) * r * 1.28, tx = -s * Math.sin(ae), ty = -s * Math.cos(ae);
      arrow(ctx, ex - tx * 6, ey - ty * 6, ex + tx * 2, ey + ty * 2, c.fa, 1.6, 8);
    }
    if (key === "vort") { dot(ctx, T.X(0), T.Y(0), 5, c.bg, c.muted); }
    txt(ctx, "F = " + Fd.name, 10, 18, { color: c.ink, size: 12.5, w: "600", halo: c.bg });
    txt(ctx, tr("검은 날개 = 방향 표시", "black blade = orientation marker"), 10, 36, { color: c.muted, size: 11.5, halo: c.bg });
  });
  function rk2(dt) {
    const F = FL[key].F, a = F(P[0], P[1]), m = [P[0] + a[0] * dt / 2, P[1] + a[1] * dt / 2], b = F(m[0], m[1]);
    P = [P[0] + b[0] * dt, P[1] + b[1] * dt];
  }
  const A = anim(f, dt => {
    ang += 0.5 * FL[key].curl(P[0], P[1]) * dt;
    if (drift) { for (let k = 0; k < 4; k++) rk2(dt / 4); if (Math.abs(P[0]) > 3.3 || Math.abs(P[1]) > 2.4) P = FL[key].P0.slice(); }
    if (++frame % 4 === 0) upd(false);
    return true;
  });
  dragOn(f, (px, py) => { const T = map2(f.w, f.h, RV); return Math.hypot(px - T.X(P[0]), py - T.Y(P[1])) < RW * T.s + 10 ? 1 : null; }, (k, px, py) => {
    const T = map2(f.w, f.h, RV); P = [clamp(T.x(px), -3, 3), clamp(T.y(py), -2.2, 2.2)]; upd();
  });
  function upd(rep = true) {
    const cu = FL[key].curl(P[0], P[1]), om = cu / 2;
    const dir = Math.abs(om) < 1e-9 ? tr("안 돎", "no spin") : om > 0 ? tr("반시계", "counterclockwise") : tr("시계 방향", "clockwise");
    setText("r5", tr(
      `물레방아 위치 (${fx(P[0], 2)}, ${fx(P[1], 2)}) · curl = Q_x − P_y${eqT(cu, 2)}${fx(cu, 2)}\n물레방아 angular velocity ω = curl/2${eqT(om, 2)}${fx(om, 2)} rad/s (${dir})${drift ? " · 띄움: 흐름을 따라 이동" : ""}`,
      `wheel at (${fx(P[0], 2)}, ${fx(P[1], 2)}) · curl = Q_x − P_y${eqT(cu, 2)}${fx(cu, 2)}\nwheel angular velocity ω = curl/2${eqT(om, 2)}${fx(om, 2)} rad/s (${dir})${drift ? " · floating: carried by the flow" : ""}`));
    if (rep) paint(f);
  }
  const bp = document.getElementById("b5p");
  bp.addEventListener("click", () => { if (A.playing) { A.pause(); bp.textContent = tr("▶ 돌리기", "▶ Play"); } else { A.play(); bp.textContent = tr("⏸ 멈춤", "⏸ Pause"); } });
  bindSeg("i5f", v => { key = v; P = FL[v].P0.slice(); ang = 0; upd(); });
  bindSeg("i5d", v => { drift = v === "on"; upd(); });
  document.getElementById("b5r").addEventListener("click", () => { P = FL[key].P0.slice(); ang = 0; upd(); });
  upd();
})();

/* ---------- §5 3D curl과 물레방아 축 / 3D curl and the wheel axis ---------- */
(function () {
  const W = [0, 0.6, 0.8], CU = [0, 1.2, 1.6];
  let th = 45, ph = 45, ang = 0;
  const nv = () => [Math.sin(th * DEG) * Math.cos(ph * DEG), Math.sin(th * DEG) * Math.sin(ph * DEG), Math.cos(th * DEG)];
  const pts = [];
  [-1.5, 0, 1.5].forEach(x => [-1.5, 0, 1.5].forEach(y => [-1.2, 0, 1.2].forEach(z => { if (x || y || z) pts.push([x, y, z]); })));
  const f = fig3("cv5b", H3, (S, c) => {
    S.axes({ x: [-2.2, 2.4], y: [-2.2, 2.4], z: [-2, 2.3], ticks: 0, color: c.line });
    S.quiver(p => V3.cross(W, p), pts, { scale: 0.42, color: c.muted, lw: 1.3, head: 7, alpha: 0.8 });
    const n = nv(), a = V3.unit(Math.abs(n[2]) < 0.9 ? V3.cross(n, [0, 0, 1]) : V3.cross(n, [1, 0, 0])), b = V3.cross(n, a), R = 0.95;
    // 원판 테두리 / rim of the wheel
    S.curve(Array.from({ length: 49 }, (_, i) => { const t = TAU * i / 48; return V3.add(V3.mul(a, R * Math.cos(t)), V3.mul(b, R * Math.sin(t))); }), { color: c.fa, lw: 1.2, alpha: 0.7 });
    for (let k = 0; k < 4; k++) {   // 축과 나란한 날개 4장 / four blades parallel to the axis
      const t = ang + k * Math.PI / 2, d = V3.add(V3.mul(a, Math.cos(t)), V3.mul(b, Math.sin(t)));
      const r0 = V3.mul(d, 0.16), r1 = V3.mul(d, R), hn = V3.mul(n, 0.2);
      S.poly([V3.sub(r0, hn), V3.sub(r1, hn), V3.add(r1, hn), V3.add(r0, hn)], { fill: k === 0 ? c.ink : c.fa, alpha: 0.85 });
    }
    S.arrow([0, 0, 0], V3.mul(n, 1.7), { color: c.sig, lw: 3, head: 11 }); S.label(V3.mul(n, 1.7), "n", { color: c.sig, bold: true, size: 14 });
    S.arrow([0, 0, 0], CU, { color: c.fa, lw: 3.6, head: 13, bias: 0.5 }); S.label(CU, "curl F = 2ω", { color: c.fa, size: 13, w: "700" });
  }, { az: 28, el: 18, range: 2.5 });
  const A = anim(f, dt => { ang += 0.5 * V3.dot(CU, nv()) * dt; return true; });
  function upd() {
    const n = nv(), s = 0.5 * V3.dot(CU, n);
    setText("r5b", tr(
      `n${eqV(n, 2)}${vecStr(n, 2)} · curl F = ⟨0, 1.2, 1.6⟩ (|curl F| = 2)\n물레방아 angular velocity ½ (curl F)·n${eqT(s, 3)}${fx(s, 3)} rad/s${Math.abs(s) < 0.005 ? " (n ⟂ curl: 안 돎)" : Math.abs(s - 1) < 0.005 ? " (n ∥ curl: 가장 빠름)" : ""}`,
      `n${eqV(n, 2)}${vecStr(n, 2)} · curl F = ⟨0, 1.2, 1.6⟩ (|curl F| = 2)\nwheel angular velocity ½ (curl F)·n${eqT(s, 3)}${fx(s, 3)} rad/s${Math.abs(s) < 0.005 ? " (n ⟂ curl: no spin)" : Math.abs(s - 1) < 0.005 ? " (n ∥ curl: fastest)" : ""}`));
    f.repaint();
  }
  bindRange("i5t", "o5t", v => v + "°", v => { th = v; upd(); });
  bindRange("i5a", "o5a", v => v + "°", v => { ph = v; upd(); });
  const bq = document.getElementById("b5q");
  bq.addEventListener("click", () => { if (A.playing) { A.pause(); bq.textContent = tr("▶ 돌리기", "▶ Play"); } else { A.play(); bq.textContent = tr("⏸ 멈춤", "⏸ Pause"); } });
  upd();
})();

/* ---------- §6 divergence: 물감 얼룩 / divergence: a blob of dye ---------- */
(function () {
  const FL = {
    src: { F: (x, y) => [x / 2, y / 2], div: 1, name: "⟨x, y⟩/2" }, sink: { F: (x, y) => [-x / 2, -y / 2], div: -1, name: "−⟨x, y⟩/2" },
    rot: { F: (x, y) => [-y, x], div: 0, name: "⟨−y, x⟩" }, sad: { F: (x, y) => [x / 2, -y / 2], div: 0, name: "⟨x, −y⟩/2" }
  };
  const START = { src: [0.6, 0.4], sink: [1.6, 1.0], rot: [1.0, 0.2], sad: [-1.2, 1.4] };
  let key = "src", C0 = START.src.slice(), t = 0, bd = [], A0 = 1, parts = [], frame = 0;
  const RV = 2.4, SIDE = 0.6, rng = makeLcg(7);
  function makeLcg(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
  function blob() {
    bd = []; const k = 12, h = SIDE / 2;
    for (let i = 0; i < k; i++) bd.push([C0[0] - h + SIDE * i / k, C0[1] - h]);
    for (let i = 0; i < k; i++) bd.push([C0[0] + h, C0[1] - h + SIDE * i / k]);
    for (let i = 0; i < k; i++) bd.push([C0[0] + h - SIDE * i / k, C0[1] + h]);
    for (let i = 0; i < k; i++) bd.push([C0[0] - h, C0[1] + h - SIDE * i / k]);
    t = 0; A0 = area(bd);
  }
  function area(pts) { let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  function step(p, dt) { const F = FL[key].F, a = F(p[0], p[1]), m = [p[0] + a[0] * dt / 2, p[1] + a[1] * dt / 2], b = F(m[0], m[1]); return [p[0] + b[0] * dt, p[1] + b[1] * dt]; }
  function seed() { parts = Array.from({ length: 90 }, () => [(rng() * 2 - 1) * 3.4, (rng() * 2 - 1) * 2.4, rng() * 3]); }
  const f = fig("cv6", H2, (ctx, w, h, c) => {
    const T = map2(w, h, RV), Fd = FL[key];
    grid2(ctx, c, T, w, h, { alpha: 0.6 });
    quiver2(ctx, c, T, w, h, Fd.F, { step: 0.6, scale: 0.3, max: 0.45, alpha: 0.45 });
    ctx.save(); ctx.fillStyle = c.muted; ctx.globalAlpha = 0.55; parts.forEach(p => { ctx.beginPath(); ctx.arc(T.X(p[0]), T.Y(p[1]), 1.8, 0, TAU); ctx.fill(); }); ctx.restore();
    poly2(ctx, bd.map(p => [T.X(p[0]), T.Y(p[1])]), alphac(c.fa, 0.25), c.fa, 2);
    const g = bd.reduce((s, p) => [s[0] + p[0] / bd.length, s[1] + p[1] / bd.length], [0, 0]);
    txt(ctx, "A(t)", T.X(g[0]), T.Y(g[1]) + 4, { color: c.fa, size: 12, w: "700", align: "center", halo: c.bg });
    txt(ctx, "F = " + Fd.name + " · div F" + eqT(Fd.div, 0) + fx(Fd.div, 0), 10, 18, { color: c.ink, size: 12.5, w: "600", halo: c.bg });
  });
  const A = anim(f, dt => {
    const n = 3; for (let k = 0; k < n; k++) bd = bd.map(p => step(p, dt / n));
    t += dt;
    parts = parts.map(p => { let q = step(p, dt); q[2] = p[2] - dt; if (Math.abs(q[0]) > 3.6 || Math.abs(q[1]) > 2.6 || q[2] < 0 || Math.hypot(q[0], q[1]) < 0.05) q = [(rng() * 2 - 1) * 3.4, (rng() * 2 - 1) * 2.4, 1.5 + rng() * 2]; return q; });
    const out = bd.every(p => Math.abs(p[0]) > 3.6 || Math.abs(p[1]) > 2.6) || area(bd) / A0 > 40 || area(bd) / A0 < 0.02 || t > 12;
    if (++frame % 3 === 0 || out) upd(false);
    if (out) { setPlay(false); return false; }
    return true;
  });
  dragOn(f, (px, py) => { const T = map2(f.w, f.h, RV), g = bd.reduce((s, p) => [s[0] + p[0] / bd.length, s[1] + p[1] / bd.length], [0, 0]); return Math.hypot(px - T.X(g[0]), py - T.Y(g[1])) < 30 ? 1 : null; }, (k, px, py) => {
    const T = map2(f.w, f.h, RV); C0 = [clamp(T.x(px), -2.8, 2.8), clamp(T.y(py), -1.9, 1.9)]; blob(); upd();
  });
  function upd(rep = true) {
    const r = area(bd) / A0, d = FL[key].div;
    setText("r6", tr(
      `t${eqT(t, 2)}${fx(t, 2)} · 넓이 비 A(t)/A(0)${eqT(r, 3)}${fx(r, 3)} · e^(div·t)${eqT(Math.exp(d * t), 3)}${fx(Math.exp(d * t), 3)} · div F = ${d}`,
      `t${eqT(t, 2)}${fx(t, 2)} · area ratio A(t)/A(0)${eqT(r, 3)}${fx(r, 3)} · e^(div·t)${eqT(Math.exp(d * t), 3)}${fx(Math.exp(d * t), 3)} · div F = ${d}`));
    if (rep) paint(f);
  }
  const bp = document.getElementById("b6p");
  function setPlay(on) { if (on) { A.play(); bp.textContent = tr("⏸ 멈춤", "⏸ Pause"); } else { A.pause(); bp.textContent = tr("▶ 흘려 보내기", "▶ Play"); } }
  bp.addEventListener("click", () => setPlay(!A.playing));
  bindSeg("i6f", v => { key = v; C0 = START[v].slice(); blob(); seed(); setPlay(false); upd(); });
  document.getElementById("b6r").addEventListener("click", () => { C0 = START[key].slice(); blob(); setPlay(false); upd(); });
  seed(); blob(); upd();
})();

/* ---------- §7 소용돌이와 고리 / the vortex and a loop ---------- */
(function () {
  const F = (x, y) => { const r2 = x * x + y * y; return r2 < 1e-9 ? [0, 0] : [-y / r2, x / r2]; };
  let C = [0.6, 0.2], R = 1;
  const RV = 2.4;
  const f = fig("cv7", H2, (ctx, w, h, c) => {
    const T = map2(w, h, RV);
    grid2(ctx, c, T, w, h, { alpha: 0.6 });
    quiver2(ctx, c, T, w, h, F, { step: 0.4, scale: 0.25, max: 0.34, alpha: 0.6, skip: (x, y) => x * x + y * y < 0.1 });
    const inside = Math.hypot(C[0], C[1]) < R;
    ctx.save(); ctx.fillStyle = inside ? alphac(c.fa, 0.12) : c.sigwash; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(T.X(C[0]), T.Y(C[1]), R * T.s, 0, TAU); ctx.fill(); ctx.restore();
    circle2(ctx, T, C, R, inside ? c.fa : c.ink, 2.2, 4);
    dot(ctx, T.X(C[0]), T.Y(C[1]), 5, c.ink, c.bg);
    ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(T.X(0), T.Y(0), 6, 0, TAU); ctx.stroke(); ctx.restore();
    txt(ctx, tr("원점: F 정의 안 됨", "origin: F undefined"), T.X(0) + 9, T.Y(0) + 18, { color: c.fa, size: 11.5, halo: c.bg });
    txt(ctx, "F = ⟨−y, x⟩/(x² + y²)", 10, 18, { color: c.ink, size: 12.5, w: "600", halo: c.bg });
  });
  dragOn(f, (px, py) => {
    const T = map2(f.w, f.h, RV), d = Math.hypot(px - T.X(C[0]), py - T.Y(C[1]));
    if (d < 18) return "c"; if (Math.abs(d - R * T.s) < 10) return "r"; return null;
  }, (k, px, py) => {
    const T = map2(f.w, f.h, RV);
    if (k === "c") C = [clamp(snap(T.x(px)), -2.6, 2.6), clamp(snap(T.y(py)), -1.8, 1.8)];
    else { R = clamp(snap(Math.hypot(T.x(px) - C[0], T.y(py) - C[1])), 0.3, 1.8); document.getElementById("i7r").value = R; setText("o7r", fx(R, 1)); }
    upd();
  });
  function upd() {
    const d0 = Math.hypot(C[0], C[1]);
    let s;
    if (Math.abs(d0 - R) < 0.05) s = tr("고리가 원점 (F가 정의되지 않는 점)을 지나 circulation을 정할 수 없습니다.", "The loop passes through the origin, where F is undefined, so the circulation is not defined.");
    else {
      const [cir] = loopInt(F, C, R, 4000);
      s = tr(`∮ F·dr${eqT(cir, 3)}${fx(cir, 3)} (${d0 < R ? "원점을 감쌈 → 2π" : "원점을 감싸지 않음 → 0"})\n고리 안 어디서나 curl = 0${d0 < R ? ", 단 원점에는 F가 없어 Green's theorem을 쓸 수 없음" : " → Green's theorem으로 circulation 0"}`,
        `∮ F·dr${eqT(cir, 3)}${fx(cir, 3)} (${d0 < R ? "encloses the origin → 2π" : "does not enclose the origin → 0"})\ncurl = 0 everywhere in the loop${d0 < R ? ", but F is missing at the origin, so Green's theorem does not apply" : " → Green's theorem gives circulation 0"}`);
    }
    setText("r7", s); paint(f);
  }
  bindRange("i7r", "o7r", v => fx(v, 1), v => { R = v; upd(); });
  upd();
})();
