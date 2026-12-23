# 9장 (극값과 Lagrange multiplier)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 9 (extrema and Lagrange multipliers); the page's numbers come from here
# 실행 / run: python3 tools/ch09_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
x, y, z, lam, mu = sp.symbols("x y z lambda mu", real=True)

def classify(f, pts):
    fxx, fyy, fxy = sp.diff(f, x, 2), sp.diff(f, y, 2), sp.diff(f, x, y)
    for P in pts:
        s = {x: P[0], y: P[1]}
        A, C, B = fxx.subs(s), fyy.subs(s), fxy.subs(s)
        D = A * C - B**2
        kind = "saddle" if D < 0 else ("min" if A > 0 else "max") if D > 0 else "test fails"
        print(f"   {P}: f = {f.subs(s)}, f_xx = {A}, f_yy = {C}, f_xy = {B}, D = {D} → {kind}")

print("§1–2 f = x^3 - 3x + y^3 - 3y")
f = x**3 - 3*x + y**3 - 3*y
crit = sp.solve([sp.diff(f, x), sp.diff(f, y)], [x, y], dict=True)
pts = sorted([(c[x], c[y]) for c in crit], key=lambda p: (-p[0], -p[1]))
classify(f, pts)
print("  range on [-2,2]^2:", float(f.subs({x: -1, y: -1})), "max,", float(f.subs({x: 1, y: 1})), "min (edges: x^3-3x in [-2,2])")
h, k = sp.symbols("h k", real=True)
print("  quadratic approx at the saddle (1,-1):", sp.expand(sp.series(f.subs({x: 1 + h, y: -1 + k}), h, 0, 3).removeO()))
print("  exact f(1+h, -1+k) =", sp.expand(f.subs({x: 1 + h, y: -1 + k})))
th = np.radians(np.arange(0, 181, 15))
print("  slice curvature at the saddle q(θ) = 6cos^2θ - 6sin^2θ = 6cos2θ:", np.round(6 * np.cos(2 * th), 3), " zero at 45°, 135°")
print("§2 hidden saddle f = x^2 + 4xy + y^2: f_xx=2 f_xy=4 f_yy=2 D =", 2 * 2 - 16)
q = lambda A, B, C, t: A * np.cos(t)**2 + 2 * B * np.cos(t) * np.sin(t) + C * np.sin(t)**2
tt = np.radians(np.linspace(0, 180, 1801))
qq = q(2, 4, 2, tt)
print("  q range:", qq.min(), qq.max(), " at", np.degrees(tt[qq.argmin()]), np.degrees(tt[qq.argmax()]),
      " negative for θ in", np.degrees(tt[qq < 0]).min(), "to", np.degrees(tt[qq < 0]).max())
print("  along y=-x: f =", sp.expand((x**2 + 4*x*y + y**2).subs(y, -x)), " along y=x:", sp.expand((x**2 + 4*x*y + y**2).subs(y, x)))
print("  eigenvalues of [[2,4],[4,2]]:", np.linalg.eigvalsh([[2, 4], [4, 2]]))
for nm, (A, B, C) in {"bowl": (2, 0, 2), "dome": (-2, 0, -2), "saddle": (2, 0, -2), "hidden": (1, 2, 1), "trough": (1, 1, 1)}.items():
    lo, hi = (A + C) / 2 - np.hypot((A - C) / 2, B), (A + C) / 2 + np.hypot((A - C) / 2, B)
    print(f"  preset {nm}: D = {A*C - B*B}, slice curvature range [{lo:.3f}, {hi:.3f}]")

print("§3 closed triangle (0,0),(4,0),(0,4); f = 10 - (x-a)^2 - (y-a)^2")
for a in (3, 1):
    F = 10 - (x - a)**2 - (y - a)**2
    cand = {"interior": [(a, a)] if 2 * a < 4 else [], "edge y=0": [(a, 0)] if 0 < a < 4 else [], "edge x=0": [(0, a)] if 0 < a < 4 else [],
            "edge x+y=4": [(2, 2)], "corners": [(0, 0), (4, 0), (0, 4)]}
    print(f"  a = {a}:", {kk: [(p, F.subs({x: p[0], y: p[1]})) for p in v] for kk, v in cand.items()})
    # 경계 위 1변수 함수 / one-variable functions on the edges
    print("   edge x+y=4: f(x, 4-x) =", sp.expand(F.subs(y, 4 - x)), " edge y=0:", sp.expand(F.subs(y, 0)))
print("  perimeter =", 8 + 4 * np.sqrt(2))

print("§4 least squares: (0,1), (1,3), (2,2), (3,5)")
X = np.array([0, 1, 2, 3.]); Y = np.array([1, 3, 2, 5.])
A = np.column_stack([X, np.ones(4)])
m_, b_ = np.linalg.lstsq(A, Y, rcond=None)[0]
res = Y - (m_ * X + b_)
print("  sums: n, Sx, Sy, Sxx, Sxy =", 4, X.sum(), Y.sum(), (X**2).sum(), (X * Y).sum())
print("  m, b =", round(m_, 4), round(b_, 4), " residuals =", np.round(res, 4), " S =", round((res**2).sum(), 4))
print("  Hessian S_mm, S_mb, S_bb =", 2 * (X**2).sum(), 2 * X.sum(), 2 * 4, " D =", (2 * (X**2).sum()) * 8 - (2 * X.sum())**2)
Sf = lambda m, b: ((Y - m * X - b)**2).sum()
print("  S(1,1) =", Sf(1, 1), " S range on the figure window [0.3,1.9]x[-0.2,2.4]:",
      round(min(Sf(m, b) for m in np.linspace(0.3, 1.9, 33) for b in np.linspace(-0.2, 2.4, 53)), 4), round(max(Sf(m, b) for m in np.linspace(0.3, 1.9, 33) for b in np.linspace(-0.2, 2.4, 53)), 4))

print("§5 Lagrange: f = xy on x^2 + 4y^2 = 8")
f5, g5 = x * y, x**2 + 4 * y**2
sol = sp.solve([sp.diff(f5, x) - lam * sp.diff(g5, x), sp.diff(f5, y) - lam * sp.diff(g5, y), g5 - 8], [x, y, lam], dict=True)
for s_ in sol: print("  ", s_, " f =", f5.subs(s_))
print("  at (2,1): grad f =", (1, 2), " grad g =", (4, 8), " lambda = 1/4")
t20 = np.radians(20)
P = np.array([np.sqrt(8) * np.cos(t20), np.sqrt(2) * np.sin(t20)])
print("  strip point t = 20°:", np.round(P, 4), " f =", round(P[0] * P[1], 4), " f along ellipse = 2 sin 2t =", round(2 * np.sin(2 * t20), 4))
T = np.array([-np.sqrt(8) * np.sin(t20), np.sqrt(2) * np.cos(t20)])
print("   r'(t) =", np.round(T, 4), " grad f . r' =", round(np.array([P[1], P[0]]) @ T, 4), " = d/dt(2 sin 2t) = 4cos40° =", round(4 * np.cos(np.radians(40)), 4))
print("  surface z = xy over the disk r<=3: max", 4.5)

print("§6 two constraints: max z on x^2+y^2=1, z = x + 2y")
sol = sp.solve([0 - (lam * 2 * x + mu * 1), 0 - (lam * 2 * y + mu * 2), 1 - (mu * (-1)), x**2 + y**2 - 1, z - x - 2 * y], [x, y, z, lam, mu], dict=True)
for s_ in sol: print("  ", {kk: (sp.nsimplify(v), float(v)) for kk, v in s_.items()})
xs, ys = 1 / np.sqrt(5), 2 / np.sqrt(5)
print("  check λ∇g + μ∇h at max:", np.sqrt(5) / 2 * np.array([2 * xs, 2 * ys, 0]) + (-1) * np.array([1, 2, -1]))

print("문제 / problems")
f1 = x**2 + x*y + y**2 - 3*x
c1 = sp.solve([sp.diff(f1, x), sp.diff(f1, y)], [x, y], dict=True); print(" P1", c1); classify(f1, [(c1[0][x], c1[0][y])])
f2 = x**3 - 3*x*y + y**3
c2 = [c for c in sp.solve([sp.diff(f2, x), sp.diff(f2, y)], [x, y], dict=True) if c[x].is_real and c[y].is_real]
print(" P2", c2); classify(f2, [(c[x], c[y]) for c in c2])
print(" P3 x^2 + 4xy + y^2: D =", 2 * 2 - 4**2)
f4 = x**2 + y**2 - 2*x
print(" P4 interior (1,0): f =", f4.subs({x: 1, y: 0}), "; boundary f = 4 - 2x: at (-2,0)", f4.subs({x: -2, y: 0}), " at (2,0)", f4.subs({x: 2, y: 0}))
s5 = sp.solve([2 * x - lam, 2 * y - 2 * lam, x + 2 * y - 5], [x, y, lam], dict=True); print(" P5", s5, " f =", (x**2 + y**2).subs(s5[0]), " dist", np.sqrt(5))
V, g6 = x * y * z, x * y + 2 * x * z + 2 * y * z
s6 = [s_ for s_ in sp.solve([sp.diff(V, v) - lam * sp.diff(g6, v) for v in (x, y, z)] + [g6 - 27], [x, y, z, lam], dict=True) if all(s_[v] > 0 for v in (x, y, z))]
print(" P6 open box area 27:", s6, " V =", [V.subs(s_) for s_ in s6])
s7 = sp.solve([2 * x - lam - mu, 2 * y - lam + mu, 2 * z - lam, x + y + z - 3, x - y - 1], [x, y, z, lam, mu], dict=True)
print(" P7", s7, " dist^2 =", (x**2 + y**2 + z**2).subs(s7[0]), "=", float(sp.sqrt((x**2 + y**2 + z**2).subs(s7[0]))))
print("  direction n1 x n2 =", np.cross([1, 1, 1], [1, -1, 0]), " dot with point =", np.dot([1.5, 0.5, 1], np.cross([1, 1, 1], [1, -1, 0])))

print("MATLAB")
for P in [(1, 1), (-1, -1), (1, -1), (-1, 1)]:
    xx, yy = P; print(f" M1 ({xx:2d},{yy:2d}) f = {xx**3 - 3*xx + yy**3 - 3*yy:3d}  D = {36*xx*yy:4d}  fxx = {6*xx:3d}")
print(" M2 c =", np.round(np.linalg.lstsq(A, Y, rcond=None)[0], 4), " polyfit =", np.round(np.polyfit(X, Y, 1), 4), " S =", round(((Y - np.polyval(np.polyfit(X, Y, 1), X))**2).sum(), 4))
t = np.linspace(0, 2 * np.pi, 3601)
xe, ye = np.sqrt(8) * np.cos(t), np.sqrt(2) * np.sin(t)
kk = np.argmax(xe * ye)
print(" M3 fmax =", (xe * ye)[kk], " at x, y =", xe[kk], ye[kk], " k =", kk + 1, " lambda = y/(2x) =", ye[kk] / (2 * xe[kk]))

print("시험 대비 / exam")
fE1 = x**2 - 3*x*y + y**3
cE1 = [c for c in sp.solve([sp.diff(fE1, x), sp.diff(fE1, y)], [x, y], dict=True) if c[x].is_real]
print(" E1", cE1); classify(fE1, [(c[x], c[y]) for c in cE1])
print("    f(2.25, 1.5) =", float(fE1.subs({x: sp.Rational(9, 4), y: sp.Rational(3, 2)})), " along x = 0: f = y^3 → no absolute max/min")
fE2 = x**2 + 2*y**2 - 2*x + 3
print(" E2 interior crit:", sp.solve([sp.diff(fE2, x), sp.diff(fE2, y)], [x, y]), " f =", fE2.subs({x: 1, y: 0}))
gb = sp.expand(fE2.subs(y**2, 4 - x**2).subs(y, sp.sqrt(4 - x**2)))
print("    boundary f = ", sp.expand(x**2 + 2 * (4 - x**2) - 2*x + 3), " vertex x = -1 →", (-1)**2 + 2 * 3 - 2 * (-1) + 3, " (2,0):", fE2.subs({x: 2, y: 0}), " (-2,0):", fE2.subs({x: -2, y: 0}))
print("    Lagrange check λ = 2: 2x - 2 = 4x → x = -1, y = ±sqrt3 =", np.sqrt(3))
Vv = 108
zb = (Vv / 4) ** (1 / 3)
print(" E3 open box V = 108: z =", zb, " x = y =", 2 * zb, " area =", (2 * zb)**2 + 4 * (2 * zb) * zb, " λ from (y+2z) = λ yz:", (2 * zb + 2 * zb) / ((2 * zb) * zb))
d2 = (x - 1)**2 + y**2
sE4 = sp.solve([sp.diff(d2, x) - lam * 2 * x, sp.diff(d2, y) - lam * 4 * y, x**2 + 2 * y**2 - 6], [x, y, lam], dict=True)
for s_ in sE4: print("   E4", {k: sp.nsimplify(v) for k, v in s_.items()}, " dist =", float(sp.sqrt(d2.subs(s_))))
fE5 = x + y + z
sE5 = sp.solve([1 - (lam * 2 * x + mu), 1 - (lam * 2 * y), 1 - mu, x**2 + y**2 - 2, x + z - 1], [x, y, z, lam, mu], dict=True)
for s_ in sE5: print("   E5", {k: (sp.nsimplify(v), round(float(v), 4)) for k, v in s_.items()}, " f =", sp.nsimplify(fE5.subs(s_)), float(fE5.subs(s_)))
a_, b_, c_, d_ = 2, 1, -2, 9
n2 = a_**2 + b_**2 + c_**2
print(" E6 plane 2x + y - 2z = 9: closest point", [d_ * v / n2 for v in (a_, b_, c_)], " distance |d|/|n| =", abs(d_) / np.sqrt(n2))

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
for c in (8, 9):
    y2 = c / 8; print(f" s5 max of xy on x² + 4y² = {c}:", 2 * y2, " c/4 =", c / 4)
t = np.arctan(2); print(" s6 t* = atan 2 =", np.degrees(t), "°, z =", np.cos(t) + 2 * np.sin(t), " √5 =", np.sqrt(5), " λ = √5/2 =", np.sqrt(5) / 2)
x = y = 3; z = 1.5; lam = x / 4; print(" P6 g =", x * y + 2 * x * z + 2 * y * z, " V =", x * y * z, " λ =", lam, " check eq1:", y * z, lam * (y + 2 * z))
print(" P7 dir =", np.cross([1, 1, 1], [1, -1, 0]))
