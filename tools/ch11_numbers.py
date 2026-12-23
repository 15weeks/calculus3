# 11장 (삼중적분과 질량 중심)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 11 (triple integrals and mass); the page's numbers come from here
# 실행 / run: python3 tools/ch11_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

x, y, z, r, th, rho, ph = sp.symbols("x y z r theta rho phi", real=True)
P = lambda *a: print(*a)
pi = sp.pi

P("§1 상자 / box [0,2]x[0,1]x[0,3], density x + y + z")
m = sp.integrate(x + y + z, (z, 0, 3), (y, 0, 1), (x, 0, 2))
P("  mass =", m, " volume = 6, average density =", m / 6, " parts:", [sp.integrate(v, (z, 0, 3), (y, 0, 1), (x, 0, 2)) for v in (x, y, z)])
P("§1 반구 / hemisphere radius 2 (z >= 0)")
J = rho**2 * sp.sin(ph)
Vh = sp.integrate(J, (rho, 0, 2), (ph, 0, pi / 2), (th, 0, 2 * pi))
Mz = sp.integrate(rho * sp.cos(ph) * J, (rho, 0, 2), (ph, 0, pi / 2), (th, 0, 2 * pi))
P("  V =", Vh, float(Vh), " ∭ z dV =", Mz, float(Mz), " mass with 3 - z =", sp.simplify(3 * Vh - Mz), float(3 * Vh - Mz), " zbar =", Mz / Vh)
for k in (2, 4, 8):
    h = 2 / k
    c = (np.arange(-k, k) + 0.5) * h; cz = (np.arange(k) + 0.5) * h
    X, Y, Z = np.meshgrid(c, c, cz, indexing="ij")
    ins = X**2 + Y**2 + Z**2 <= 4
    P(f"  voxels k={k}: h = {h}, N = {ins.sum()}, sum dV = {ins.sum() * h**3:.4f}, sum (3-z) dV = {((3 - Z) * ins).sum() * h**3:.4f}")

P("§2 사면체 / tetrahedron 2x + y + z = 2 (vertices (1,0,0), (0,2,0), (0,0,2))")
o1 = sp.integrate(1, (z, 0, 2 - 2 * x - y), (y, 0, 2 - 2 * x), (x, 0, 1))
o2 = sp.integrate(1, (x, 0, (2 - y - z) / 2), (y, 0, 2 - z), (z, 0, 2))
o3 = sp.integrate(1, (y, 0, 2 - 2 * x - z), (z, 0, 2 - 2 * x), (x, 0, 1))
P("  V (dz dy dx, dx dy dz, dy dz dx) =", o1, o2, o3)
mx = sp.integrate(x, (z, 0, 2 - 2 * x - y), (y, 0, 2 - 2 * x), (x, 0, 1))
my = sp.integrate(y, (z, 0, 2 - 2 * x - y), (y, 0, 2 - 2 * x), (x, 0, 1))
mz = sp.integrate(z, (z, 0, 2 - 2 * x - y), (y, 0, 2 - 2 * x), (x, 0, 1))
P("  ∭x, ∭y, ∭z =", mx, my, mz, " centroid =", (mx / o1, my / o1, mz / o1), " vertex average =", ((1 + 0 + 0 + 0) / 4, (0 + 2 + 0 + 0) / 4, (0 + 0 + 2 + 0) / 4))
P("  inner after dz: ∫0^{2-2x-y} x dz = x(2-2x-y); after dy:", sp.factor(sp.integrate(x * (2 - 2 * x - y), (y, 0, 2 - 2 * x))))

P("§3 원기둥 좌표 / cylindrical: bowl r^2 <= z <= 4")
Vb = sp.integrate(r, (z, r**2, 4), (r, 0, 2), (th, 0, 2 * pi))
Mb = sp.integrate(z * r, (z, r**2, 4), (r, 0, 2), (th, 0, 2 * pi))
P("  V =", Vb, float(Vb), " ∭ z dV =", Mb, float(Mb), " zbar =", Mb / Vb, float(Mb / Vb))
rr, dr, dt, dz = 1.5, 0.4, 0.5, 0.6
P("  piece r in [1.5, 1.9], dtheta 0.5, dz 0.6: exact = rbar dr dth dz =", (rr + dr / 2) * dr * dt * dz, " r dr dth dz =", rr * dr * dt * dz)

P("§4 구 좌표 / spherical")
for a, p0 in ((2, pi), (2, pi / 4), (3, pi / 4), (2, pi / 2)):
    Vc = sp.integrate(J, (rho, 0, a), (ph, 0, p0), (th, 0, 2 * pi))
    P(f"  a = {a}, phi0 = {p0}: V = {sp.simplify(Vc)} = {float(Vc):.6f}  (formula 2pi/3 a^3 (1-cos phi0) = {float(2*pi/3*a**3*(1-sp.cos(p0))):.6f})")
a0, p1, d = 2.0, np.pi / 3, 0.05
ex = ((a0 + 0.1)**3 - a0**3) / 3 * (np.cos(p1) - np.cos(p1 + d)) * d
ap = a0**2 * np.sin(p1) * 0.1 * d * d
P(f"  small wedge rho in [2, 2.1], phi in [60°, 60°+0.05], theta in [0, 0.05]: exact = {ex:.7f}, rho^2 sin phi drho dphi dtheta = {ap:.7f}, ratio = {ex / ap:.4f}")

P("§5 판 / lamina")
def lam(region, dens):
    if region == "half":
        A = sp.integrate(dens.subs({x: r * sp.cos(th), y: r * sp.sin(th)}) * r, (r, 0, 2), (th, 0, pi))
        Mx = sp.integrate((y * dens).subs({x: r * sp.cos(th), y: r * sp.sin(th)}) * r, (r, 0, 2), (th, 0, pi))
        My = sp.integrate((x * dens).subs({x: r * sp.cos(th), y: r * sp.sin(th)}) * r, (r, 0, 2), (th, 0, pi))
    elif region == "tri":
        A = sp.integrate(dens, (y, 0, 2 - x), (x, 0, 2)); Mx = sp.integrate(y * dens, (y, 0, 2 - x), (x, 0, 2)); My = sp.integrate(x * dens, (y, 0, 2 - x), (x, 0, 2))
    else:
        A = sp.integrate(dens, (y, 0, 4 - x**2), (x, -2, 2)); Mx = sp.integrate(y * dens, (y, 0, 4 - x**2), (x, -2, 2)); My = sp.integrate(x * dens, (y, 0, 4 - x**2), (x, -2, 2))
    A, Mx, My = map(sp.simplify, (A, Mx, My))
    return A, My, Mx, sp.simplify(My / A), sp.simplify(Mx / A)
for reg in ("half", "tri", "para"):
    for dens in (sp.Integer(1), 1 + y, 3 + x):
        m_, My_, Mx_, xb, yb = lam(reg, dens)
        P(f"  {reg:4s} δ = {str(dens):5s}: m = {m_} ({float(m_):.4f}), My = {My_}, Mx = {Mx_} ({float(Mx_):.4f}), xbar = {xb} ({float(xb):.4f}), ybar = {yb} ({float(yb):.4f})")
P("  seesaw 3 kg at x=1, 1 kg at x=5: xbar =", (3 * 1 + 1 * 5) / 4, " torques:", 3 * (1 - 2), 1 * (5 - 2))

P("§6 관성 moment / moments of inertia")
Ic = sp.integrate(r**2 * r, (z, 0, 2), (r, 0, 1), (th, 0, 2 * pi)); mc = sp.integrate(r, (z, 0, 2), (r, 0, 1), (th, 0, 2 * pi))
P("  solid cylinder a=1 h=2: I =", Ic, float(Ic), " m =", mc, float(mc), " I/(m a^2) =", Ic / mc)
a = sp.symbols("a", positive=True)
Ib = sp.integrate((rho * sp.sin(ph))**2 * J, (rho, 0, a), (ph, 0, pi), (th, 0, 2 * pi)); mb = sp.integrate(J, (rho, 0, a), (ph, 0, pi), (th, 0, 2 * pi))
P("  ball: I =", sp.simplify(Ib), " m =", mb, " I/(m a^2) =", sp.simplify(Ib / (mb * a**2)), " a=1:", float(Ib.subs(a, 1)), float(mb.subs(a, 1)))
P("  thin shell: dI/dm =", sp.simplify(sp.diff(Ib, a) / sp.diff(mb, a) / a**2), "* a^2")
g, al, L = 9.8, np.radians(20), 2.0
for name, k in (("solid sphere", 2 / 5), ("solid cylinder", 1 / 2), ("hollow sphere", 2 / 3), ("ring", 1.0)):
    acc = g * np.sin(al) / (1 + k)
    P(f"  {name:14s} k = {k:.4f}: a/(g sin α) = {1 / (1 + k):.4f}, a(20°) = {acc:.4f} m/s^2, time for 2 m = {np.sqrt(2 * L / acc):.4f} s")

P("문제 / problems")
P(" P1 ∭(x+2z) on [0,1]x[0,2]x[0,3] =", sp.integrate(x + 2 * z, (z, 0, 3), (y, 0, 2), (x, 0, 1)))
P(" P2 tetra x+2y+3z=6: V =", sp.integrate(1, (z, 0, (6 - x - 2 * y) / 3), (y, 0, (6 - x) / 2), (x, 0, 6)))
V3 = sp.integrate((6 - r * sp.cos(th) - r * sp.sin(th)) * r, (r, 0, 2), (th, 0, 2 * pi))
P(" P3 cylinder r<=2 under z = 6 - x - y:", V3, float(V3), " min height 6 - 2 sqrt 2 =", float(6 - 2 * sp.sqrt(2)))
V4 = sp.integrate(J, (rho, 1, 2), (ph, 0, pi), (th, 0, 2 * pi))
P(" P4 shell 1<=rho<=2:", V4, float(V4))
P(" P5 triangle (0,0),(2,0),(0,2), δ = x:", lam("tri", x)[3:], " m =", lam("tri", x)[0])
P(" P6 ball a=1: I = 8pi/15 =", float(8 * sp.pi / 15), " m = 4pi/3 =", float(4 * sp.pi / 3), " ratio =", sp.Rational(2, 5))
V7 = sp.integrate(J, (rho, 0, 3), (ph, 0, pi / 4), (th, 0, 2 * pi))
P(" P7 ice cream a=3, phi0=pi/4:", sp.simplify(V7), float(V7))

P("시험 대비 / exam")
V1 = sp.integrate((12 - 3 * r**2) * r, (r, 0, 2), (th, 0, 2 * pi))
P(" E1 between z = 2x^2 + y^2 and z = 12 - x^2 - 2y^2: meet where 3x^2 + 3y^2 = 12 → r = 2; V =", V1, float(V1))
chk = sp.integrate(sp.integrate((12 - x**2 - 2 * y**2) - (2 * x**2 + y**2), (y, -sp.sqrt(4 - x**2), sp.sqrt(4 - x**2))), (x, -2, 2))
P("    Cartesian check:", sp.simplify(chk))
I2 = sp.integrate(r * r * (4 - r * sp.sin(th)), (r, 0, 2), (th, 0, 2 * pi))
P(" E2 ∭ sqrt(x^2+y^2) dV, r <= 2, 0 <= z <= 4 - y:", sp.simplify(I2), float(I2), " min height 4 - 2 =", 2)
I3 = sp.integrate(rho * sp.cos(ph) * J, (rho, 1, 2), (ph, 0, pi / 3), (th, 0, 2 * pi))
P(" E3 ∭ z dV, 1 <= rho <= 2, phi <= pi/3:", I3, float(I3), " pieces: 2pi * (sin^2(pi/3)/2 = 3/8) * (15/4)")
m4 = sp.integrate(r**2 * r, (r, 0, 3), (th, 0, pi / 2)); My4 = sp.integrate(r * sp.cos(th) * r**2 * r, (r, 0, 3), (th, 0, pi / 2))
P(" E4 quarter disk a=3, δ = x^2+y^2: m =", m4, float(m4), " My =", My4, " xbar =", sp.simplify(My4 / m4), float(My4 / m4), " uniform centroid 4a/(3pi) =", float(4 * 3 / (3 * pi)))
a, h = sp.symbols("a h", positive=True)
Icone = sp.integrate(r**2 * r, (z, 0, h * (1 - r / a)), (r, 0, a), (th, 0, 2 * pi)); mcone = sp.integrate(r, (z, 0, h * (1 - r / a)), (r, 0, a), (th, 0, 2 * pi))
P(" E5 cone: I_z =", sp.simplify(Icone), " m =", sp.simplify(mcone), " I/(m a^2) =", sp.simplify(Icone / (mcone * a**2)))
V6 = sp.integrate(1, (x, 0, 1 - y - z), (y, 0, 1 - z), (z, 0, 1)); X6 = sp.integrate(x, (x, 0, 1 - y - z), (y, 0, 1 - z), (z, 0, 1))
P(" E6 tetra x+y+z<=1: V =", V6, " ∭x dV =", X6, " xbar =", X6 / V6, " check dz dy dx:", sp.integrate(x, (z, 0, 1 - x - y), (y, 0, 1 - x), (x, 0, 1)))

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
from scipy.integrate import quad as _q, tplquad as _t
print(" s3 ∭z dV bowl:", 2 * np.pi * _q(lambda r: (16 - r**4) / 2 * r, 0, 2)[0], 64 * np.pi / 3, " inner piece", 1.5 * 0.4 * 0.5 * 0.6, " exact", 0.5 * (1.9**2 - 1.5**2) * 0.5 * 0.6)
print(" s4 cone:", 2 * np.pi * (1 - np.cos(np.pi / 4)) * 8 / 3, " wedge exact", (2.1**3 - 8) / 3 * (np.cos(np.pi / 3) - np.cos(np.pi / 3 + 0.05)) * 0.05, " corner", 4 * np.sin(np.pi / 3) * 0.1 * 0.05 * 0.05)
print(" s5 half disk ∬y² dA:", _q(lambda t: np.sin(t)**2, 0, np.pi)[0] * 4, 2 * np.pi, " m = Mx =", 2 * np.pi + 16 / 3)
print(" s6 ∫sin³ =", _q(lambda p: np.sin(p)**3, 0, np.pi)[0], " shell dI/dm·R⁻² =", (8 * np.pi / 3) / (4 * np.pi))
g, al = 9.8, np.radians(20)
for k in [0.4, 0.5, 2 / 3, 1.0]:
    a = g * np.sin(al) / (1 + k); print(f"  k = {k:.3f}: a = {a:.4f}, t = {np.sqrt(2 * 2 / a):.4f}")
print(" P2 middle at x = 1:", _q(lambda y: (6 - 1 - 2 * y) / 3, 0, 2.5)[0], 25 / 12, " outer", _q(lambda x: (6 - x)**2 / 12, 0, 6)[0])
print(" P7:", 2 * np.pi * (1 - np.cos(np.pi / 4)) * 9, 9 * np.pi * (2 - np.sqrt(2)))
print(" E6 middle at x = 0.3:", _q(lambda y: 0.3 * (1 - 0.3 - y), 0, 0.7)[0], 0.3 * 0.49 / 2, " outer", _q(lambda x: x * (1 - x)**2 / 2, 0, 1)[0], 1 / 24)
