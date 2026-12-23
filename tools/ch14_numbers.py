# 14장 (Green 정리, curl, divergence)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 14 (Green's theorem, curl, divergence); the page's numbers come from here
# 실행 / run: python3 tools/ch14_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp
from scipy import integrate

x, y, z, t, r, th = sp.symbols("x y z t r theta", real=True)
pi = sp.pi


def circ_flux(P, Q, a=0, b=0, R=1):
    # 원 (중심 (a, b), 반지름 R, 반시계)을 따라 순환과 바깥 flux / circulation and outward flux on a circle (center (a, b), radius R, counterclockwise)
    X, Y = a + R * sp.cos(t), b + R * sp.sin(t)
    dX, dY = sp.diff(X, t), sp.diff(Y, t)
    Pt, Qt = P.subs({x: X, y: Y}), Q.subs({x: X, y: Y})
    c = sp.integrate(sp.simplify(Pt * dX + Qt * dY), (t, 0, 2 * pi))
    f = sp.integrate(sp.simplify(Pt * dY - Qt * dX), (t, 0, 2 * pi))
    return sp.simplify(c), sp.simplify(f)


def show(name, v):
    print(f"  {name} = {sp.nsimplify(v)} ≈ {float(v):.4f}")


print("§1 순환과 flux / circulation and flux (unit circle)")
for nm, P, Q in [("rotation <-y,x>", -y, x), ("source <x,y>", x, y), ("spiral <x/2-y, x+y/2>", x / 2 - y, x + y / 2), ("shear <y,0>", y, 0 * x)]:
    c, f = circ_flux(P, Q)
    print(f" {nm}: circulation {c} ≈ {float(c):.4f}, flux {f} ≈ {float(f):.4f}")
c, f = circ_flux(x**2, x * y, sp.Rational(2, 5), sp.Rational(3, 10), 1)
print(" nonuniform <x^2, xy>, center (0.4, 0.3), R 1: circulation", c, "≈", round(float(c), 4), " flux", f, "≈", round(float(f), 4))
print("  (curl = y → b·πR², div = 3x → 3a·πR²)")

print("§2 Green: F = <xy, x^2> on the unit square")
P, Q = x * y, x**2
edges = {
    "bottom y=0, x 0→1": sp.integrate(P.subs(y, 0), (x, 0, 1)),
    "right x=1, y 0→1": sp.integrate(Q.subs(x, 1), (y, 0, 1)),
    "top y=1, x 1→0": sp.integrate(P.subs(y, 1), (x, 1, 0)),
    "left x=0, y 1→0": sp.integrate(Q.subs(x, 0), (y, 1, 0)),
}
for k, v in edges.items():
    print("  ", k, "=", v)
print("  line total =", sum(edges.values()), " double integral of (Q_x - P_y) =", sp.integrate(sp.diff(Q, x) - sp.diff(P, y), (x, 0, 1), (y, 0, 1)))
c, _ = circ_flux(-y**3, x**3)
show("unit disk, F = <-y^3, x^3>: circulation", c)
dbl = sp.integrate((3 * r**2) * r, (r, 0, 1), (th, 0, 2 * pi))
show("  double integral of 3(x^2+y^2)", dbl)

print("§2 grid figure (disk R = 1.5)")
R = sp.Rational(3, 2)
for nm, P, Q in [("rotation <-y,x>", -y, x), ("cubic <-y^3,x^3>", -y**3, x**3), ("<y^2, 3x>", y**2, 3 * x)]:
    c, _ = circ_flux(P, Q, 0, 0, R)
    show("  " + nm, c)


def staircase(Pf, Qf, n, Rr=1.5):
    # 원 안에 중심이 있는 작은 사각형들의 순환 합 = 계단 경계의 순환 (Simpson, 3차까지 정확)
    # sum of the circulations of the small squares whose centers lie in the disk = circulation of the staircase boundary (Simpson, exact to cubics)
    h = 2 * Rr / n
    tot = 0.0; riem = 0.0
    for i in range(n):
        for j in range(n):
            x0, y0 = -Rr + i * h, -Rr + j * h
            cx, cy = x0 + h / 2, y0 + h / 2
            if cx * cx + cy * cy > Rr * Rr:
                continue
            def edge(ax, ay, bx, by):
                mx, my = (ax + bx) / 2, (ay + by) / 2
                dx, dy = bx - ax, by - ay
                g = lambda X, Y: Pf(X, Y) * dx + Qf(X, Y) * dy
                return (g(ax, ay) + 4 * g(mx, my) + g(bx, by)) / 6
            tot += edge(x0, y0, x0 + h, y0) + edge(x0 + h, y0, x0 + h, y0 + h) + edge(x0 + h, y0 + h, x0, y0 + h) + edge(x0, y0 + h, x0, y0)
    return tot


for n in (4, 8, 16, 24):
    print(f"  n = {n}: staircase circulation, rotation {staircase(lambda X, Y: -Y, lambda X, Y: X, n):.4f}, cubic {staircase(lambda X, Y: -Y**3, lambda X, Y: X**3, n):.4f}")

print("§3 넓이 / area")
V = [(1, 0), (4, 1), (3, 4), (0, 3)]
terms = [V[i][0] * V[(i + 1) % 4][1] - V[(i + 1) % 4][0] * V[i][1] for i in range(4)]
print("  shoelace terms", terms, " sum", sum(terms), " area", sum(terms) / 2)
V2 = [(0, 0), (4, 0), (4, 3), (2, 1.5), (0, 3)]
terms2 = [V2[i][0] * V2[(i + 1) % 5][1] - V2[(i + 1) % 5][0] * V2[i][1] for i in range(5)]
print("  concave preset terms", terms2, " area", sum(terms2) / 2)
a, b = 3, 2
X, Y = a * sp.cos(t), b * sp.sin(t)
A = sp.integrate((X * sp.diff(Y, t) - Y * sp.diff(X, t)) / 2, (t, 0, 2 * pi))
show("ellipse a=3, b=2 area", A)

print("§4 flux 형태 / flux form")
_, f = circ_flux(x, y); show("unit disk F=<x,y> flux", f)
_, f = circ_flux(x**3, y**3); show("unit disk F=<x^3,y^3> flux", f)
show("  double integral of 3(x^2+y^2)", dbl)

print("§5 curl")
F = sp.Matrix([x * y, y * z, z * x])
def curl(F):
    P, Q, Rz = F
    return sp.Matrix([sp.diff(Rz, y) - sp.diff(Q, z), sp.diff(P, z) - sp.diff(Rz, x), sp.diff(Q, x) - sp.diff(P, y)])
def div(F):
    return sp.diff(F[0], x) + sp.diff(F[1], y) + sp.diff(F[2], z)
cF = curl(F)
print("  F = <xy, yz, zx>: curl =", list(cF), " at (1,2,3):", list(cF.subs({x: 1, y: 2, z: 3})), " div =", div(F), "→", div(F).subs({x: 1, y: 2, z: 3}))
w = sp.Matrix([0, sp.Rational(3, 5), sp.Rational(4, 5)])
G = w.cross(sp.Matrix([x, y, z]))
print("  rigid rotation w x r, w = <0, 0.6, 0.8>: F =", list(G), " curl =", list(curl(G)), " |curl| =", sp.sqrt(sum(c_**2 for c_ in curl(G))))
for nm, P, Q in [("rotation <-y,x>", -y, x), ("shear <y,0>", y, 0 * x), ("<0, x^2> at x=1", 0 * x, x**2)]:
    cz = sp.diff(Q, x) - sp.diff(P, y)
    print(f"  2D {nm}: curl = {cz}, wheel spin = curl/2 = {sp.simplify(cz / 2)}", ("→ at x=1: " + str((cz / 2).subs(x, 1))) if "x^2" in nm else "")
Pv, Qv = -y / (x**2 + y**2), x / (x**2 + y**2)
print("  vortex <-y, x>/(x^2+y^2): curl =", sp.simplify(sp.diff(Qv, x) - sp.diff(Pv, y)), " div =", sp.simplify(sp.diff(Pv, x) + sp.diff(Qv, y)))

print("§6 divergence: patch area ratio e^(div t) for linear fields")
for nm, d in [("source <x,y>/2", 1), ("sink -<x,y>/2", -1), ("rotation", 0), ("saddle <x,-y>/2", 0)]:
    print(f"  {nm}: div {d}, area ratio at t=1: {np.exp(d):.4f}, t=2: {np.exp(2 * d):.4f}")

print("§7 항등식과 potential / identities and potentials")
f_ = sp.Function("f")(x, y, z)
grad = sp.Matrix([sp.diff(f_, v) for v in (x, y, z)])
print("  curl(grad f) =", list(sp.simplify(curl(grad))))
Pg, Qg, Rg = [sp.Function(n)(x, y, z) for n in "PQR"]
print("  div(curl F) =", sp.simplify(div(curl(sp.Matrix([Pg, Qg, Rg])))))
F = sp.Matrix([2 * x * y + z, x**2, x])
print("  F = <2xy+z, x^2, x>: curl =", list(curl(F)))
pot = x**2 * y + x * z
print("  potential x^2 y + x z, grad =", [sp.diff(pot, v) for v in (x, y, z)], " work (0,0,0)→(1,2,3) =", pot.subs({x: 1, y: 2, z: 3}))
c, _ = circ_flux(Pv, Qv)
print("  vortex circulation around the unit circle =", c, "≈", round(float(c), 4))
c2, _ = circ_flux(Pv, Qv, 2, 0, 1)
print("  vortex circulation around the circle center (2,0), R 1 =", c2)

print("문제 / problems")
print(" P1 ∮ 3y dx + 5x dy, circle R=2: (5-3)·π·4 =", 2 * np.pi * 4, "= 8π")
print(" P2 ellipse a=4, b=3 area 12π =", 12 * np.pi)
V3 = [(0, 0), (5, 0), (5, 2), (2, 4), (0, 3)]
terms3 = [V3[i][0] * V3[(i + 1) % 5][1] - V3[(i + 1) % 5][0] * V3[i][1] for i in range(5)]
print(" P3 shoelace terms", terms3, " area", sum(terms3) / 2)
F = sp.Matrix([z, x, y]); print(" P4 F=<z,x,y>: curl", list(curl(F)), " div", div(F))
G = sp.Matrix([x**2 * y, -x * y**2, 0]); print("    G=<x^2 y, -x y^2, 0>: curl", list(curl(G)), " div", sp.simplify(div(G)))
F = sp.Matrix([y * z, x * z, x * y + 2 * z]); print(" P5 F=<yz, xz, xy+2z>: curl", list(curl(F)), " potential xyz + z^2 grad", [sp.diff(x * y * z + z**2, v) for v in (x, y, z)])
_, f = circ_flux(x**3, y**3, 0, 0, 2); show(" P6 flux <x^3,y^3> circle R=2", f)

print("MATLAB")
print(" M1 spiral: curl z = 2, div = 1 (linear field, central differences exact)")
lin = integrate.quad(lambda s: np.sin(s)**4 + np.cos(s)**4, 0, 2 * np.pi)[0]
dbl_n = integrate.dblquad(lambda rr, tt: 3 * rr**2 * rr, 0, 2 * np.pi, 0, 1)[0]
print(f" M2 line {lin:.4f}, double {dbl_n:.4f}")
xs, ys = np.array([1, 4, 3, 0]), np.array([0, 1, 4, 3])
print(" M3 shoelace", 0.5 * np.sum(xs * np.roll(ys, -1) - np.roll(xs, -1) * ys))

print("시험 대비 / exam")
# E1: ∮ y^2 dx + 3xy dy, 영역 x^2 ≤ y ≤ 2x / region x^2 ≤ y ≤ 2x
P, Q = y**2, 3 * x * y
g = sp.diff(Q, x) - sp.diff(P, y)
dbl = sp.integrate(g, (y, x**2, 2 * x), (x, 0, 2))
low = sp.integrate((P.subs({x: t, y: t**2}) * 1 + Q.subs({x: t, y: t**2}) * 2 * t), (t, 0, 2))
up = sp.integrate((P.subs({x: t, y: 2 * t}) * 1 + Q.subs({x: t, y: 2 * t}) * 2), (t, 2, 0))
print(" E1 Q_x - P_y =", g, " double =", dbl, float(dbl), " parabola part", low, " line part", up, " total", low + up)
# E2: F = <x^2 y, -x y^2>, 단위원 / unit disk
P, Q = x**2 * y, -x * y**2
c, _ = circ_flux(P, Q)
dbl = sp.integrate((sp.diff(Q, x) - sp.diff(P, y)).subs({x: r * sp.cos(th), y: r * sp.sin(th)}) * r, (r, 0, 1), (th, 0, 2 * pi))
print(" E2 line =", c, float(c), " double =", sp.simplify(dbl), float(dbl), " curl =", sp.diff(Q, x) - sp.diff(P, y))
# E3: astroid
X, Y = sp.cos(t)**3, sp.sin(t)**3
A = sp.integrate(sp.simplify((X * sp.diff(Y, t) - Y * sp.diff(X, t)) / 2), (t, 0, 2 * pi))
print(" E3 astroid area =", A, float(A), " ratio to unit disk =", float(A / pi))
# E4: F = <2xz + y^2, 2xy, x^2 + 3z^2>
F = sp.Matrix([2 * x * z + y**2, 2 * x * y, x**2 + 3 * z**2])
pot = x**2 * z + x * y**2 + z**3
print(" E4 curl =", list(curl(F)), " grad(pot) - F =", [sp.simplify(sp.diff(pot, v) - F[i]) for i, v in enumerate((x, y, z))])
hx, hy, hz = sp.cos(t), sp.sin(t), t / pi
direct = sp.integrate(sp.simplify(F.subs({x: hx, y: hy, z: hz}).dot(sp.Matrix([sp.diff(hx, t), sp.diff(hy, t), sp.diff(hz, t)]))), (t, 0, pi))
print("    f(-1,0,1) - f(1,0,0) =", pot.subs({x: -1, y: 0, z: 1}) - pot.subs({x: 1, y: 0, z: 0}), " direct helix integral =", sp.simplify(direct))
# E5: ∮ (e^{x^2} - y^3) dx + (x^3 + cos y) dy, 고리 영역 1 ≤ r ≤ 2 / annulus 1 ≤ r ≤ 2
Pn = lambda X, Y: np.exp(X**2) - Y**3
Qn = lambda X, Y: X**3 + np.cos(Y)
def num_loop(Rr, sgn):
    f_ = lambda s: (Pn(Rr * np.cos(s), Rr * np.sin(s)) * (-Rr * np.sin(s)) + Qn(Rr * np.cos(s), Rr * np.sin(s)) * (Rr * np.cos(s)))
    return sgn * integrate.quad(f_, 0, 2 * np.pi, limit=400)[0]
outer, inner = num_loop(2, 1), num_loop(1, -1)
print(f" E5 outer ccw {outer:.4f} + inner cw {inner:.4f} = {outer + inner:.4f};  45π/2 = {45 * np.pi / 2:.4f};  wrong (inner ccw) 51π/2 = {51 * np.pi / 2:.4f}")
print("    disk r≤2: 24π =", 24 * np.pi, " disk r≤1: 3π/2 =", 1.5 * np.pi)
# E6
F = sp.Matrix([x * z, x * y * z, -y**2])
print(" E6 curl =", list(curl(F)), " div =", div(F), " at (1,1,1): curl", list(curl(F).subs({x: 1, y: 1, z: 1})), " div", div(F).subs({x: 1, y: 1, z: 1}))
G = sp.Matrix([x * y, y * z, z * x]); print("    div<xy, yz, zx> =", div(G), " (must be 0 for a curl)")

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
from scipy.integrate import quad as _q
for cx, cy in [(0, 0), (0.7, -0.4)]:
    T = lambda t: np.array([-np.sin(t), np.cos(t)]); Pt = lambda t: np.array([cx + np.cos(t), cy + np.sin(t)])
    rot = lambda p: np.array([-p[1], p[0]]); src = lambda p: p
    print(f" s1 centre ({cx},{cy}): rot flux", round(_q(lambda t: rot(Pt(t)) @ (Pt(t) - [cx, cy]), 0, 2 * np.pi)[0], 6), " src circ", round(_q(lambda t: src(Pt(t)) @ T(t), 0, 2 * np.pi)[0], 6))
print(" s2 rotation circle r = 1.5:", 2 * np.pi * 1.5**2)
xi, yi, xj, yj = 4, 1, 3, 4; print(" s3 edge (4,1)→(3,4):", 0.5 * (xi * yj - xj * yi))
print(" E2 ∫ −½ sin² 2t:", _q(lambda t: -0.5 * np.sin(2 * t)**2, 0, 2 * np.pi)[0], -np.pi / 2, " E5", 45 * np.pi / 2, 24 * np.pi - 1.5 * np.pi)
