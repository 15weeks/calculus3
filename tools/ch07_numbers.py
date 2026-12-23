# 7장 (편미분과 tangent plane)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 7 (partial derivatives and tangent planes); the page's numbers come from here
# 실행 / run: python3 tools/ch07_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
x, y, t, h = sp.symbols("x y t h", real=True)

f = 4 - x**2 - 2*y**2           # 이 장의 주 예제 / the chapter's main example
fx, fy = sp.diff(f, x), sp.diff(f, y)
P = {x: 1, y: 1}
print("§1 편미분 / partial derivatives of f = 4 - x^2 - 2y^2 at (1,1)")
print("  f =", f.subs(P), " f_x =", fx, "=", fx.subs(P), " f_y =", fy, "=", fy.subs(P))
for hv in (0.5, 0.1, 0.01):
    q = (f.subs({x: 1 + hv, y: 1}) - f.subs(P)) / hv
    print(f"  secant slope h = {hv}: {float(q):.4f}")
g = x**2 * y**3
print("  x^2 y^3 at (2,1): f_x =", sp.diff(g, x).subs({x: 2, y: 1}), " f_y =", sp.diff(g, y).subs({x: 2, y: 1}))

print("§2 고계 / higher order: f = x^3 y^2 - 3xy")
F2 = x**3 * y**2 - 3*x*y
d = {"f_x": sp.diff(F2, x), "f_y": sp.diff(F2, y), "f_xx": sp.diff(F2, x, 2), "f_yy": sp.diff(F2, y, 2), "f_xy": sp.diff(F2, x, y), "f_yx": sp.diff(F2, y, x)}
for k, v in d.items():
    print(f"  {k} = {v} → at (1,2): {v.subs({x: 1, y: 2})}")
hh = 0.01
four = (F2.subs({x: 1 + hh, y: 2 + hh}) - F2.subs({x: 1 + hh, y: 2}) - F2.subs({x: 1, y: 2 + hh}) + F2.subs({x: 1, y: 2})) / hh**2
print("  four-corner estimate h = k = 0.01:", float(four))
print("  strip: z = xy at (0.5,0.5), h = k = 1: corners", [0.25, 0.75, 0.75, 2.25], " sum/(hk) =", 2.25 - 0.75 - 0.75 + 0.25)

print("§3 tangent plane at (1,1,1)")
u = sp.Matrix([1, 0, fx.subs(P)]); v = sp.Matrix([0, 1, fy.subs(P)])
n = u.cross(v)
print("  u =", list(u), " v =", list(v), " n = u x v =", list(n), " |n| = sqrt(21) =", float(sp.sqrt(n.dot(n))))
L = f.subs(P) + fx.subs(P) * (x - 1) + fy.subs(P) * (y - 1)
print("  plane z =", sp.expand(L))

print("§4 선형 근사 / linear approximation")
for (a, b) in ((1.1, 0.95), (1.05, 1.1)):
    Lv = float(L.subs({x: a, y: b})); fv = float(f.subs({x: a, y: b})); dz = Lv - 1; Dz = fv - 1
    print(f"  ({a}, {b}): L = {Lv:.4f}, f = {fv:.4f}, dz = {dz:.4f}, Δz = {Dz:.4f}, Δz - dz = {Dz - dz:.4f}")
print("  exact: Δz - dz = -(dx^2 + 2 dy^2)")
for w in (1, 0.1, 0.01):
    dx_, dy_ = 0.6 * w, 0.5 * w
    print(f"  window w = {w}: gap = {-(dx_**2 + 2 * dy_**2):.6f}, gap/w^2 = {-(0.36 + 0.5):.3f}")

print("§5 미분 가능성 / differentiability: xy/(x^2+y^2), f(0,0) = 0")
g5 = x*y / (x**2 + y**2)
print("  f(h,0) = f(0,h) = 0 → f_x(0,0) = f_y(0,0) = 0;  along y = x:", sp.simplify(g5.subs(y, x)))

print("§6 원기둥 / cylinder r = 10, h = 25, dr = dh = 0.1")
r0, h0, dr, dh = 10, 25, 0.1, 0.1
V = np.pi * r0**2 * h0
dV = np.pi * (2 * r0 * h0 * dr + r0**2 * dh)
DV = np.pi * ((r0 + dr)**2 * (h0 + dh) - r0**2 * h0)
print(f"  V = 2500π = {V:.2f}, dV = 60π = {dV:.2f} (shell {2 * np.pi * r0 * h0 * dr:.2f} = 50π, cap {np.pi * r0**2 * dh:.2f} = 10π), ΔV = {DV / np.pi:.3f}π = {DV:.2f}, relative {dV / V * 100:.2f}%")

print("문제 / problems")
p1 = x**2 * y + 3 * y**3
print(" P1 f_x(1,-1) =", sp.diff(p1, x).subs({x: 1, y: -1}), " f_y(1,-1) =", sp.diff(p1, y).subs({x: 1, y: -1}))
p2 = sp.exp(x) * sp.sin(y)
print(" P2 f_xx =", sp.diff(p2, x, 2), " f_yy =", sp.diff(p2, y, 2), " f_xy =", sp.diff(p2, x, y), " sum f_xx + f_yy =", sp.simplify(sp.diff(p2, x, 2) + sp.diff(p2, y, 2)))
p3 = x**2 + y**2
print(" P3 plane at (1,2,5): z =", sp.expand(5 + 2 * (x - 1) + 4 * (y - 2)))
p4 = sp.sqrt(x**2 + y**2)
L4 = 5 + sp.Rational(3, 5) * 0.02 + sp.Rational(4, 5) * (-0.03)
print(" P4 L =", float(L4), " exact sqrt(3.02^2 + 3.97^2) =", float(sp.sqrt(sp.Float(3.02)**2 + sp.Float(3.97)**2)))
print(" P5 dA = 20*0.1 + 30*0.1 =", 20 * 0.1 + 30 * 0.1, " A = 600, relative", (20 * 0.1 + 30 * 0.1) / 600 * 100, "%")
p6 = sp.sin(x**2 * y)
print(" P6 f_xy =", sp.simplify(sp.diff(p6, x, y)), " f_yx =", sp.simplify(sp.diff(p6, y, x)), " equal:", sp.simplify(sp.diff(p6, x, y) - sp.diff(p6, y, x)) == 0)
u7 = sp.exp(-t) * sp.sin(x)
print(" P7 u_t - u_xx =", sp.simplify(sp.diff(u7, t) - sp.diff(u7, x, 2)))

print("시험 대비 / exam")
e1 = x * sp.exp(x * y)
E1 = {"f_x": sp.diff(e1, x), "f_y": sp.diff(e1, y), "f_xy": sp.diff(e1, x, y), "f_yx": sp.diff(e1, y, x)}
for k, v in E1.items():
    print(f" E1 {k} = {sp.factor(v)} → at (1,0): {v.subs({x: 1, y: 0})}")
e2 = sp.sqrt(29 - x**2 - 4 * y**2)
Q = {x: 3, y: 2}
e2x, e2y = sp.diff(e2, x).subs(Q), sp.diff(e2, y).subs(Q)
print(" E2 f(3,2) =", e2.subs(Q), " f_x =", e2x, " f_y =", e2y)
L2 = e2.subs(Q) + e2x * (x - 3) + e2y * (y - 2)
print("    plane z =", sp.expand(L2), " L(2.9, 2.05) =", float(L2.subs({x: 2.9, y: 2.05})), " exact =", float(e2.subs({x: 2.9, y: 2.05})), " normal ∝", [3, 8, 2])
rC, hC, dC = 5, 12, 0.05
VC = np.pi * rC**2 * hC / 3
dVC = np.pi * (2 * rC * hC * dC + rC**2 * dC) / 3
print(f" E3 cone V = 100π = {VC:.2f}, dV = 7.25π/3 = {dVC:.3f}, relative {dVC / VC * 100:.2f}%, r share {2 * rC * hC / (2 * rC * hC + rC**2) * 100:.1f}%")
e4 = 2 * x * y / (x**2 + y**2)
print(" E4 along y = x:", sp.simplify(e4.subs(y, x)), " f(h,0)/h = 0 → f_x(0,0) = f_y(0,0) = 0")
e5 = x**2 + x * y + y**2 - 3 * x
sol = sp.solve([sp.diff(e5, x), sp.diff(e5, y)], [x, y])
print(" E5 f(1,1) =", e5.subs({x: 1, y: 1}), " f_x(1,1) =", sp.diff(e5, x).subs({x: 1, y: 1}), " f_y(1,1) =", sp.diff(e5, y).subs({x: 1, y: 1}), " horizontal at", sol, " z =", e5.subs(sol))
e6 = sp.log(x**2 + y**2)
print(" E6 u_xx =", sp.simplify(sp.diff(e6, x, 2)), " u_yy =", sp.simplify(sp.diff(e6, y, 2)), " sum =", sp.simplify(sp.diff(e6, x, 2) + sp.diff(e6, y, 2)))

print("MATLAB")
fn = lambda X, Y: 4 - X**2 - 2 * Y**2
hh = 1e-5
print(" M1 central differences:", (fn(1 + hh, 1) - fn(1 - hh, 1)) / (2 * hh), (fn(1, 1 + hh) - fn(1, 1 - hh)) / (2 * hh))
Lf = lambda X, Y: 7 - 2 * X - 4 * Y
print(" M2 L(1,1) =", Lf(1, 1), " f(1,1) =", fn(1, 1))
for s in (0.1, 0.01, 0.001):
    err = fn(1 + s, 1 + 2 * s) - Lf(1 + s, 1 + 2 * s)
    print(f" M3 s = {s}: err = {err:.3e}, err/s^2 = {err / s**2:.4f}")

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
g = lambda x, y: x**3 * y**2 - 3 * x * y; h = k = 0.01
print(" s2 four-corner at (1, 2), h = k = 0.01:", (g(1 + h, 2 + k) - g(1 + h, 2) - g(1, 2 + k) + g(1, 2)) / (h * k))
f4 = lambda x, y: 4 - x * x - 2 * y * y
for w in (0.1, 0.01):
    dx, dy = 0.6 * w, 0.5 * w; print(f" s4 figure w = {w}: (Δz − dz)/w² =", (f4(0.5 + dx, 0.5 + dy) - f4(0.5, 0.5) - (-1 * dx - 2 * dy)) / w**2)
print(" s4 example gap:", f4(1.05, 1.1) - f4(1, 1) - (-0.5), " −(dx² + 2dy²) =", -(0.05**2 + 2 * 0.1**2))
r, hh, dr, dh = 10, 25, 0.1, 0.1
ring = np.pi * (2 * r * dr + dr**2) * dh; extra = np.pi * hh * dr**2; DV = np.pi * ((r + dr)**2 * (hh + dh) - r * r * hh); dV = 60 * np.pi
print(" s6 ring + shell extra =", ring + extra, " ΔV − dV =", DV - dV, " ratio/π =", (ring + extra) / np.pi)
print(" E3 29/12 π =", 29 / 12 * np.pi, " 24/29 =", 24 / 29, " P4 √24.8813 =", np.sqrt(3.02**2 + 3.97**2), 3.02**2 + 3.97**2)
