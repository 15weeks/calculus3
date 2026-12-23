# 10장 (이중적분)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 10 (double integrals); the page's numbers come from here
# 실행 / run: python3 tools/ch10_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp
from scipy import integrate

x, y, r, t = sp.symbols("x y r theta", real=True)
P = lambda *a: print(*a)

P("§1 기둥 / columns: f = 4 - x^2/4 - y^2/2 on R = [0,2] x [0,2]")
f = 4 - x**2 / 4 - y**2 / 2
V = sp.integrate(f, (y, 0, 2), (x, 0, 2))
P("  exact V =", V, "=", float(V), " average =", V / 4)
fn = sp.lambdify((x, y), f, "numpy")
for name, off in (("midpoint", 0.5), ("lower-left", 0.0), ("upper-right", 1.0)):
    for m in (2, 4, 8, 16):
        h = 2 / m
        c = (np.arange(m) + off) * h
        X, Y = np.meshgrid(c, c)
        S = fn(X, Y).sum() * h * h
        if name == "midpoint" or m == 2:
            P(f"  {name:11s} m=n={m:2d}: S = {S:.8f}  error = {S - float(V):.8f}  (midpoint formula 12 + 1/n^2 = {12 + 1 / m**2:.8f})")
P("  corner values f(0,0), f(2,0), f(0,2), f(2,2) =", [float(f.subs({x: a, y: b})) for a, b in ((0, 0), (2, 0), (0, 2), (2, 2))])

P("§2 Fubini: slice areas")
A = sp.integrate(f, (y, 0, 2)); B = sp.integrate(f, (x, 0, 2))
P("  A(x) =", sp.simplify(A), " A(0) =", float(A.subs(x, 0)), " A(2) =", float(A.subs(x, 2)), " int A dx =", sp.integrate(A, (x, 0, 2)))
P("  B(y) =", sp.simplify(B), " B(0) =", float(B.subs(y, 0)), " B(2) =", float(B.subs(y, 2)), " int B dy =", sp.integrate(B, (y, 0, 2)))
P("  swept so far: int_0^s A = 20 s/3 - s^3/6 ; at s = 1:", float(sp.integrate(A, (x, 0, 1))))

P("§3 영역 / regions")
D1_area = sp.integrate(2 * x - x**2, (x, 0, 2))
I1 = sp.integrate(sp.integrate(x * y, (y, x**2, 2 * x)), (x, 0, 2))
I2 = sp.integrate(sp.integrate(x * y, (x, y / 2, sp.sqrt(y))), (y, 0, 4))
P("  D1 between y=x^2 and y=2x: area =", D1_area, float(D1_area), " ∬xy (type I) =", I1, float(I1), " (type II) =", I2)
D3_area = sp.integrate(y + 2 - y**2, (y, -1, 2))
D3_typeI = sp.integrate(2 * sp.sqrt(x), (x, 0, 1)) + sp.integrate(sp.sqrt(x) - (x - 2), (x, 1, 4))
P("  D3 between x=y^2 and x=y+2: area (type II) =", D3_area, float(D3_area), " (type I, two pieces) =", sp.simplify(D3_typeI))
P("  quarter disk radius 2: area = pi =", float(sp.pi))

P("§4 순서 바꾸기 / reversing the order")
rev = sp.integrate(y * sp.exp(y**2), (y, 0, 1))
num = integrate.dblquad(lambda yy, xx: np.exp(yy**2), 0, 1, lambda xx: xx, lambda xx: 1)[0]
P("  ∫0^1∫x^1 e^{y^2} dy dx = ∫0^1 y e^{y^2} dy =", rev, "=", float(rev), " numeric =", num)
P("  e =", float(sp.E))

P("§5 극좌표 / polar")
for name, fr, R in (("paraboloid 4-r^2", 4 - r**2, 2), ("cone 2-r", 2 - r, 2), ("hemisphere sqrt(4-r^2)", sp.sqrt(4 - r**2), 2)):
    Vp = sp.integrate(fr * r, (r, 0, R)) * 2 * sp.pi
    P(f"  {name}: V = {sp.simplify(Vp)} = {float(Vp):.6f}")
    g = sp.lambdify(r, fr, "numpy")
    for n in (4, 8):
        e = np.linspace(0, R, n + 1); rm = (e[:-1] + e[1:]) / 2
        S = (g(rm) * np.pi * (e[1:]**2 - e[:-1]**2)).sum()
        P(f"     rings n={n}: sum = {S:.6f}")
G = sp.integrate(sp.exp(-r**2) * r, (r, 0, sp.oo)) * 2 * sp.pi
Vw = sp.integrate(4 - r**2, (r, 0, 2)) * 2 * sp.pi
P("  forgetting the r (wrong): ∫∫(4 - r^2) dr dθ =", Vw, float(Vw))
P("  Gaussian: ∬ e^{-(x^2+y^2)} dA =", G, " → ∫ e^{-x^2} dx = sqrt(pi) =", float(sp.sqrt(sp.pi)))
P("  Gaussian over r <= 2.5:", float(sp.pi * (1 - sp.exp(-6.25))))
dth = np.pi / 6
P("  polar piece r in [1, 1.5], dtheta = 30 deg: exact = %.6f, rbar*dr*dth = %.6f, r_inner*dr*dth = %.6f" % (0.5 * (1.5**2 - 1) * dth, 1.25 * 0.5 * dth, 1 * 0.5 * dth))

P("§6 응용 / applications")
P("  average of f on R:", float(V / 4))
Vb = 2 * sp.pi * sp.integrate((2 - 2 * r**2) * r, (r, 0, 1))
P("  between z = x^2+y^2 and z = 2-x^2-y^2: V =", Vb, float(Vb))
P("  area of D1 as a slab of height 1:", float(D1_area))

P("문제 / problems")
pts = [(0.5, 0.5), (0.5, 1.5), (1.5, 0.5), (1.5, 1.5)]
P(" P1 midpoint x^2+y^2 2x2:", sum(a * a + b * b for a, b in pts), " exact", sp.integrate(x**2 + y**2, (x, 0, 2), (y, 0, 2)), float(sp.Rational(32, 3)))
P(" P2 ∬(x+3y^2) on [0,2]x[0,1]: dy dx =", sp.integrate(x + 3 * y**2, (y, 0, 1), (x, 0, 2)), " dx dy =", sp.integrate(x + 3 * y**2, (x, 0, 2), (y, 0, 1)))
a3 = sp.integrate(sp.sqrt(x) - x**2, (x, 0, 1)); m3 = sp.integrate(x * (sp.sqrt(x) - x**2), (x, 0, 1))
P(" P3 area between y=sqrt(x), y=x^2:", a3, " ∬x dA =", m3, float(m3), " xbar =", m3 / a3, float(m3 / a3))
P(" P4 ∫0^2∫_{y/2}^1 e^{x^2} dx dy = ∫0^1 2x e^{x^2} dx =", sp.integrate(2 * x * sp.exp(x**2), (x, 0, 1)), float(sp.E - 1))
P(" P5 annulus ∬(x^2+y^2):", sp.integrate(r**3, (r, 1, 2)) * 2 * sp.pi, float(sp.integrate(r**3, (r, 1, 2)) * 2 * sp.pi))
P(" P6 tetra under z=1-x-y:", sp.integrate(1 - x - y, (y, 0, 1 - x), (x, 0, 1)))
avg = sp.integrate(r**2 * sp.cos(t)**2 * r, (r, 0, 1), (t, 0, 2 * sp.pi)) / sp.pi
P(" P7 average of x^2 on the unit disk:", sp.integrate(r**2 * sp.cos(t)**2 * r, (r, 0, 1), (t, 0, 2 * sp.pi)), "/ pi =", avg)

P("시험 대비 / exam")
e1 = sp.integrate(x**2 * sp.sqrt(1 + x**3), (x, 0, 1))
e1n = integrate.dblquad(lambda xx, yy: np.sqrt(1 + xx**3), 0, 1, lambda yy: np.sqrt(yy), lambda yy: 1)[0]
P(" E1 ∫0^1∫_{sqrt y}^1 sqrt(1+x^3) dx dy = ∫0^1 x^2 sqrt(1+x^3) dx =", sp.simplify(e1), float(e1), " numeric (given order) =", e1n)
e2 = sp.integrate(4 - y, (y, x**2, 4), (x, -2, 2))
P(" E2 solid under z = 4 - y over x^2 <= y <= 4:", e2, float(e2), " inner ∫(4-y)dy =", sp.factor(sp.integrate(4 - y, (y, x**2, 4))))
e3 = sp.integrate(r**3 * r, (r, 0, 2), (t, 0, sp.pi / 2))
e3n = integrate.dblquad(lambda yy, xx: (xx**2 + yy**2)**1.5, 0, 2, lambda xx: 0, lambda xx: np.sqrt(4 - xx**2))[0]
P(" E3 quarter disk ∬(x^2+y^2)^(3/2) =", e3, float(e3), " numeric =", e3n)
e4 = 2 * sp.integrate(sp.sqrt(16 - r**2) * r, (r, 2, 4)) * 2 * sp.pi
P(" E4 inside sphere rho=4, outside cylinder r=2:", sp.simplify(e4), float(e4), " (16 - 4)^(3/2)/3 =", sp.nsimplify(12**sp.Rational(3, 2) / 3))
TT = 20 + 2 * x + y
aT = sp.integrate(1, (y, 0, 3 - x), (x, 0, 3)); iT = sp.integrate(TT, (y, 0, 3 - x), (x, 0, 3))
P(" E5 triangle (0,0),(3,0),(0,3): area =", aT, " ∬T =", iT, float(iT), " average =", iT / aT, " T(centroid 1,1) =", TT.subs({x: 1, y: 1}),
  " ∬x =", sp.integrate(x, (y, 0, 3 - x), (x, 0, 3)), " ∬y =", sp.integrate(y, (y, 0, 3 - x), (x, 0, 3)))
e6 = sp.integrate(2 - x - y, (y, 0, 2 - x), (x, 0, 2))
P(" E6 ∫0^2∫0^{2-x}(2-x-y) dy dx =", e6, float(e6), " other order:", sp.integrate(2 - x - y, (x, 0, 2 - y), (y, 0, 2)))
P(" E3 pitfall: without the r, ∫0^{pi/2}∫0^2 r^3 dr dθ =", sp.integrate(r**3, (r, 0, 2), (t, 0, sp.pi / 2)))

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
from scipy.integrate import quad as _q
print(" s3 type I split:", _q(lambda x: 2 * np.sqrt(x), 0, 1)[0], _q(lambda x: np.sqrt(x) - x + 2, 1, 4)[0], 4 / 3, 19 / 6, 4 / 3 + 19 / 6)
print(" s5 piece:", 0.5 * (1.5**2 - 1) * np.pi / 6, 5 * np.pi / 48, 1.25 * 0.5 * np.pi / 6, " inner", 1 * 0.5 * np.pi / 6)
print(" s5 Gauss ∫ e^{-r²} r dr =", _q(lambda r: np.exp(-r * r) * r, 0, np.inf)[0])
print(" P6 inner at x = 0.3:", _q(lambda y: 1 - 0.3 - y, 0, 0.7)[0], (0.7)**2 / 2, " P7 avg r² =", 2 * np.pi / 4 / np.pi)
print(" E4 12^{3/2} =", 12**1.5, 24 * np.sqrt(3), " (1/3)·12^{3/2} =", 12**1.5 / 3, 8 * np.sqrt(3))
