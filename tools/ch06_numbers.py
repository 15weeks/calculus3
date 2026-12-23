# 6장 (다변수 함수와 quadric surface)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 6 (functions of several variables, quadric surfaces); the page's numbers come from here
# 실행 / run: python3 tools/ch06_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
x, y, z, m, t = sp.symbols("x y z m t", real=True)

print("§1 정의역 / domain")
f = sp.sqrt(9 - x**2 - y**2)
print("  f(1,2) = sqrt(9-1-4) =", f.subs({x: 1, y: 2}), " domain x^2+y^2 <= 9, range [0, 3]")
g = sp.log(y - x**2)
print("  g(1,3) = ln 2 =", float(g.subs({x: 1, y: 3})), " g(0,1) =", g.subs({x: 0, y: 1}))

print("§2 그래프 / graphs")
print("  plane z = 6 - 2x - 3y: intercepts x =", sp.solve(6 - 2*x, x), " y =", sp.solve(6 - 3*y, y), " z = 6")
print("  hemisphere z = sqrt(9 - x^2 - y^2): top z =", f.subs({x: 0, y: 0}))

print("§3 등고선 / level curves of f = 4 - x^2 - y^2")
r = [np.sqrt(4 - c) for c in range(0, 5)]
print("  levels c = 0..4 → radius sqrt(4 - c) =", np.round(r, 4))
print("  gaps between neighbouring circles =", np.round(-np.diff(r), 4))
print("  radial slope of 4 - r^2 is -2r: at r = 2 →", -4, ", at r = 1 →", -2)

print("§4 level surface / level surfaces")
T = 100 / (1 + x**2 + y**2 + z**2)
for Tv in (10, 20, 50):
    print(f"  T = {Tv} → x^2+y^2+z^2 = 100/T - 1 = {100 / Tv - 1:g} → radius {np.sqrt(100 / Tv - 1):.4f}")
print("  x^2+y^2-z^2 = 1: neck radius 1, radius at z = 2:", np.sqrt(1 + 4))
print("  x^2+y^2-z^2 = -1: vertices z = ±1;  = 0: cone, slope 45 deg")

print("§5 quadric")
print("  ellipsoid x^2/9 + y^2/4 + z^2 = 1: semi-axes 3, 2, 1")
k = 0.5
s = np.sqrt(1 - k**2)
print(f"  trace z = {k}: x^2/9 + y^2/4 = {1 - k**2} → semi-axes {3 * s:.4f}, {2 * s:.4f}")
print("  saddle z = y^2 - x^2: x = k → z = y^2 - k^2 (up), y = k → z = k^2 - x^2 (down), z = k → y^2 - x^2 = k")
for kk in (-1, 0, 1):
    print(f"    k = {kk}: parabola vertex heights x=k: {-kk**2}, y=k: {kk**2}")

print("§6 극한 / limits")
F = x*y / (x**2 + y**2)
along = sp.simplify(F.subs(y, m*x))
print("  xy/(x^2+y^2) along y = m x:", along)
for mv in (0, 1, -1, 2, sp.Rational(1, 2)):
    print(f"    m = {mv}: {along.subs(m, mv)} = {float(along.subs(m, mv)):.4f}")
G = (x**2 + x*y) / (x + y)
print("  (x^2+xy)/(x+y) at (1,2) =", G.subs({x: 1, y: 2}))
H = x**2*y / (x**2 + y**2)
print("  x^2 y/(x^2+y^2) in polar = r cos^2 sin →", sp.simplify(H.subs({x: t*sp.cos(m), y: t*sp.sin(m)})))
K = x**2*y / (x**4 + y**2)
print("  x^2 y/(x^4+y^2): along y = m x →", sp.limit(K.subs(y, m*x), x, 0), "; along y = x^2 →", sp.simplify(K.subs(y, x**2)))

print("문제 / problems")
f1 = sp.sqrt(16 - x**2 - 4*y**2)
print(" P1 f(2,1) = sqrt(8) =", float(f1.subs({x: 2, y: 1})), " range [0, 4]")
print(" P2 y - x^2 = c → y = x^2 + c, c = -1, 0, 1, 2")
print(" P3 x^2 + 4y^2 = 4 → x^2/4 + y^2 = 1: semi-axes 2, 1")
print(" P4 4x^2+9y^2+z^2 = 36 → x^2/9 + y^2/4 + z^2/36 = 1: semi-axes 3, 2, 6")
print(" P5 x^2 - y^2 + z^2 = 1: one sheet around the y axis; at y = 2 radius", np.sqrt(5))
print(" P6 x^2 + y^2 - z^2 = -4: two sheets, |z| >= 2; at z = 3 radius", np.sqrt(9 - 4))
print(" P7 x^2y/(x^4+y^2): y = 0 → 0, y = x^2 → 1/2")

print("시험 대비 / exam")
fE1 = sp.sqrt(y - x**2) / sp.log(4 - x**2 - y**2)
print(" E1 f(1,1) =", fE1.subs({x: 1, y: 1}), " f(0,1) = 1/ln 3 =", float(fE1.subs({x: 0, y: 1})), " (0, sqrt3): ln(4-3) =", sp.log(1))
print(" E2 sqrt(x^2+y^2) = c → radius c: 0 1 2 3 4 (gaps 1);  x^2+y^2 = c → radius sqrt(c):", np.round(np.sqrt(np.arange(5)), 4), " gaps", np.round(np.diff(np.sqrt(np.arange(5))), 4))
print(" E3 x^2+4y^2+9z^2 = 36 → semi-axes", np.sqrt(36), np.sqrt(36 / 4), np.sqrt(36 / 9), " z-axis at z = ±", np.sqrt(36 / 9))
eE4 = x**2 - 4*y**2 + z**2 - 2*x + 8*y - 2*z - 2
print(" E4 (x-1)^2 - 4(y-1)^2 + (z-1)^2 - lhs =", sp.expand((x - 1)**2 - 4*(y - 1)**2 + (z - 1)**2 - eE4), " trace y=2 radius", 2 * abs(2 - 1), " y=3 radius", 2 * abs(3 - 1))
r_, th = sp.symbols("r theta", positive=True)
fa = (x**2 - y**2) / (x**2 + y**2)
print(" E5a along y=0:", sp.limit(fa.subs(y, 0), x, 0), " along x=0:", sp.limit(fa.subs(x, 0), y, 0))
fb = (x**3 + y**3) / (x**2 + y**2)
print("    E5b polar:", sp.simplify(fb.subs({x: r_*sp.cos(th), y: r_*sp.sin(th)})), " |.| <= 2r → 0")
fc = (x**2 - 4*y**2) / (x - 2*y)
print("    E5c simplify:", sp.factor(fc), " at (2,1):", sp.factor(fc).subs({x: 2, y: 1}))
u_ = sp.symbols("u", positive=True)
print(" E6 lim sin(u)/u =", sp.limit(sp.sin(u_) / u_, u_, 0), " → c = 1")

print("MATLAB")
print(" M1 radii sqrt(4 - c), c = 0:1:3 →", np.round(np.sqrt(4 - np.arange(0, 4)), 4))
tt = 10.0 ** -np.arange(1, 7)
fn = lambda X, Y: X * Y / (X**2 + Y**2)
print(" M3 f(t, 0) =", fn(tt, 0 * tt))
print("    f(t, t) =", fn(tt, tt))
print("    f(t, 2t) =", fn(tt, 2 * tt))

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
r = [np.sqrt(4 - c) for c in (0, 1, 2, 3, 4)]; print(" s3 radii", np.round(r, 3), " gaps", np.round(-np.diff(r), 3))
for m in (0.5, 1, 2):
    x = 1e-4; print(f" s6 f3 on y = {m}x²:", x * x * (m * x * x) / (x**4 + (m * x * x)**2), " m/(1+m²) =", m / (1 + m * m))
th = np.linspace(0, 2 * np.pi, 100001); print(" E5(b) max|cos³θ + sin³θ| =", np.abs(np.cos(th)**3 + np.sin(th)**3).max(), "(≤ 2)")
print(" E3 semi-axes c = 36:", np.sqrt(36 / 1), np.sqrt(36 / 4), np.sqrt(36 / 9), " M2 radius_at_z2 =", np.sqrt(1 + 2**2))
for x in (0.5, 1.5):
    print(f" P2 perpendicular gap near x = {x}: Δy·cosφ =", 1 / np.sqrt(1 + (2 * x)**2))
