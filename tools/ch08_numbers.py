# 8장 (chain rule과 gradient)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 8 (chain rule and gradient); the page's numbers come from here
# 실행 / run: python3 tools/ch08_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp
from scipy.integrate import quad

np.set_printoptions(precision=4, suppress=True)
x, y, z, t, s, r, th = sp.symbols("x y z t s r theta", real=True)

print("§1 chain rule: f = x^2 + xy + y^2, x = cos t, y = sin t, t0 = pi/6")
f = x**2 + x*y + y**2
fx, fy = sp.diff(f, x), sp.diff(f, y)
X, Y = sp.cos(t), sp.sin(t)
t0 = sp.pi / 6
sub = {x: X.subs(t, t0), y: Y.subs(t, t0)}
vals = [float(X.subs(t, t0)), float(Y.subs(t, t0)), float(f.subs(sub)), float(fx.subs(sub)), float(fy.subs(sub)),
        float(sp.diff(X, t).subs(t, t0)), float(sp.diff(Y, t).subs(t, t0))]
print("  x, y, f, f_x, f_y, x', y' =", np.round(vals, 4))
print("  terms f_x x' =", round(vals[3] * vals[5], 4), " f_y y' =", round(vals[4] * vals[6], 4), " sum =", round(vals[3] * vals[5] + vals[4] * vals[6], 4))
zt = sp.simplify(f.subs({x: X, y: Y}))
print("  z(t) =", zt, " dz/dt =", sp.simplify(sp.diff(zt, t)), " at t0 =", float(sp.diff(zt, t).subs(t, t0)))
print("  z range on the circle: min", float(zt.subs(t, 3 * sp.pi / 4)), " max", float(zt.subs(t, sp.pi / 4)))
for dt in (0.5, 0.25, 0.1):
    t1 = float(t0) + dt
    dx, dy = np.cos(t1) - vals[0], np.sin(t1) - vals[1]
    lin = vals[3] * dx + vals[4] * dy
    act = float(zt.subs(t, t1)) - vals[2]
    print(f"  strip dt={dt}: dx={dx:.4f} dy={dy:.4f} linear dz={lin:.4f} actual dz={act:.4f} dz/dt lin={lin/dt:.4f} act={act/dt:.4f}")

print("§2 polar: z = f(x, y), x = r cos th, y = r sin th, r = 2, th = pi/6")
sub = {x: 2 * sp.cos(sp.pi / 6), y: 2 * sp.sin(sp.pi / 6)}
fxv, fyv = float(fx.subs(sub)), float(fy.subs(sub))
c, sn = np.cos(np.pi / 6), np.sin(np.pi / 6)
print("  x, y =", float(sub[x]), float(sub[y]), " f_x, f_y =", round(fxv, 4), round(fyv, 4))
print("  dz/dr = f_x cos + f_y sin =", round(fxv * c + fyv * sn, 4), " exact 4 + sqrt3 =", 4 + np.sqrt(3))
print("  dz/dth = -f_x r sin + f_y r cos =", round(-fxv * 2 * sn + fyv * 2 * c, 4))
fp = sp.simplify(f.subs({x: r * sp.cos(th), y: r * sp.sin(th)}))
print("  direct: f(r, th) =", fp, " d/dr =", float(sp.diff(fp, r).subs({r: 2, th: sp.pi / 6})), " d/dth =", float(sp.diff(fp, th).subs({r: 2, th: sp.pi / 6})))
print("  implicit x^2 + xy + y^2 = 3: dy/dx = -F_x/F_y")
for P in [(1, 1), (-1, 2), (sp.sqrt(3), 0), (1, -2)]:
    Fx, Fy = fx.subs({x: P[0], y: P[1]}), fy.subs({x: P[0], y: P[1]})
    print(f"   at {P}: F = {f.subs({x: P[0], y: P[1]})}, F_x = {Fx}, F_y = {Fy}, dy/dx = {sp.nsimplify(-Fx / Fy) if Fy != 0 else 'vertical'}")
print("  sphere x^2+y^2+z^2 = 9 at (1,2,2): dz/dx = -x/z =", -1 / 2, " dz/dy = -y/z =", -2 / 2)

print("§3 directional derivative: h = 9 - x^2 - xy - y^2, P = (1, 2)")
h = 9 - x**2 - x*y - y**2
hx, hy = sp.diff(h, x), sp.diff(h, y)
P = {x: 1, y: 2}
g = np.array([float(hx.subs(P)), float(hy.subs(P))])
print("  h(P) =", h.subs(P), " grad h =", g, " |grad h| = sqrt(41) =", np.linalg.norm(g))
u = np.array([3 / 5, -4 / 5])
D = g @ u
print("  u = (3/5, -4/5): D_u h =", D, " theta =", np.degrees(np.arccos(D / np.linalg.norm(g))))
sl = sp.expand(h.subs({x: 1 + sp.Rational(3, 5) * s, y: 2 - sp.Rational(4, 5) * s}))
print("  slice g(s) =", sl, " g'(0) =", sp.diff(sl, s).subs(s, 0))
for name, v in [("east (1,0)", (1, 0)), ("north (0,1)", (0, 1)), ("south (0,-1)", (0, -1))]:
    print("  ", name, "D =", g @ np.array(v))

print("§4 steepest: direction grad/|grad| =", g / np.linalg.norm(g), " angle phi* =", np.degrees(np.arctan2(g[1], g[0])) % 360)
lev = np.array([5, -4]) / np.sqrt(41)
print("  level directions ±(5,-4)/sqrt41 =", lev, " D =", g @ lev)
us = -np.array([1, 2]) / np.sqrt(5)
print("  toward summit (-1,-2)/sqrt5: D = 14/sqrt5 =", g @ us, " angle to grad =", np.degrees(np.arccos((g @ us) / np.linalg.norm(g))))
print("  phi of max/min/zeros (deg):", (np.degrees(np.arctan2(g[1], g[0])) % 360), (np.degrees(np.arctan2(g[1], g[0])) + 180) % 360,
      (np.degrees(np.arctan2(g[1], g[0])) + 90) % 360, (np.degrees(np.arctan2(g[1], g[0])) - 90) % 360)

print("§5 contour through P: x^2 + xy + y^2 = 7; tangent (5,-4); grad . tangent =", g @ np.array([5, -4]), " dy/dx =", -4 / 5)
sp_len = quad(lambda tt: np.sqrt(40.5 * np.exp(-6 * tt) + 0.5 * np.exp(-2 * tt)), 0, np.inf)[0]
print("  steepest-ascent path from (1,2): X(t) = (1.5e^-3t - 0.5e^-t, 1.5e^-3t + 0.5e^-t), length =", round(sp_len, 4), " straight =", np.sqrt(5), " gain =", 9 - 2)
# 수치로 다시: 단위 gradient 따라 RK4 / again numerically: RK4 along the unit gradient
def grad(p): return np.array([-2 * p[0] - p[1], -p[0] - 2 * p[1]])
p = np.array([1.0, 2.0]); L = 0.0; ds = 1e-3
while np.linalg.norm(grad(p)) > 1e-3:
    k1 = grad(p) / np.linalg.norm(grad(p)); k2 = grad(p + ds / 2 * k1); k2 /= np.linalg.norm(k2)
    k3 = grad(p + ds / 2 * k2); k3 /= np.linalg.norm(k3); k4 = grad(p + ds * k3); k4 /= np.linalg.norm(k4)
    p = p + ds / 6 * (k1 + 2 * k2 + 2 * k3 + k4); L += ds
    if L > 10: break
print("  RK4 check: length to |grad| < 1e-3 =", round(L, 3), " end", p)

print("§6 ellipsoid x^2 + 2y^2 + 3z^2 = 6 at P(1,1,1)")
F = x**2 + 2*y**2 + 3*z**2
gF = [sp.diff(F, v).subs({x: 1, y: 1, z: 1}) for v in (x, y, z)]
print("  F(P) =", F.subs({x: 1, y: 1, z: 1}), " grad F =", gF, " plane: 2(x-1)+4(y-2... ) -> x + 2y + 3z = 6")
th0 = np.degrees(np.arctan(np.sqrt(2))); print("  parameters: theta =", th0, " phi = 45")
print("  semi-axes:", np.sqrt(6), np.sqrt(3), np.sqrt(2))
# 위선·경선 접선 vector와 수직 확인 / latitude and meridian tangents are perpendicular to grad F
TH, PH = sp.symbols("TH PH", real=True)
R = sp.Matrix([sp.sqrt(6) * sp.cos(PH) * sp.cos(TH), sp.sqrt(3) * sp.cos(PH) * sp.sin(TH), sp.sqrt(2) * sp.sin(PH)])
vals0 = {TH: sp.atan(sp.sqrt(2)), PH: sp.pi / 4}
print("  R(theta0, phi0) =", [sp.nsimplify(sp.simplify(e.subs(vals0))) for e in R])
for nm, v in (("d/dtheta", TH), ("d/dphi", PH)):
    tv = [float(e) for e in R.diff(v).subs(vals0)]
    print(f"   {nm} tangent = {np.round(tv, 4)}, grad.tangent = {np.dot([2, 4, 6], tv):.2e}")
print("  graph z = h at (1,2): tangent plane z = 2 - 4(x-1) - 5(y-2) = 16 - 4x - 5y; check", 16 - 4 - 10)

print("문제 / problems")
f1 = x**2 * y
print(" P1 z = x^2 y, x = 1+t, y = t^2 at t=1: dz/dt =", sp.diff(f1.subs({x: 1 + t, y: t**2}), t).subs(t, 1),
      " chain:", (2 * 2 * 1) * 1 + (2**2) * 2)
S_, T_ = sp.symbols("S T")
f2 = (S_ + T_)**2 - (S_ - T_)**2
print(" P2 z = x^2 - y^2, x = s+t, y = s-t: dz/ds =", sp.diff(f2, S_).subs({S_: 1, T_: 2}), " dz/dt =", sp.diff(f2, T_).subs({S_: 1, T_: 2}))
F3 = x**2 * y + y**3 - 10
print(" P3 x^2 y + y^3 = 10 at (1,2): F =", F3.subs({x: 1, y: 2}), " F_x =", sp.diff(F3, x).subs({x: 1, y: 2}), " F_y =", sp.diff(F3, y).subs({x: 1, y: 2}),
      " dy/dx =", -sp.diff(F3, x).subs({x: 1, y: 2}) / sp.diff(F3, y).subs({x: 1, y: 2}), "=", float(-4 / 13))
f4 = x**2 * y - y**2
g4 = np.array([float(sp.diff(f4, x).subs({x: 2, y: 1})), float(sp.diff(f4, y).subs({x: 2, y: 1}))])
print(" P4 f = x^2 y - y^2 at (2,1): grad =", g4, " D_u (u = (0.6,0.8)) =", g4 @ [0.6, 0.8], " max =", np.linalg.norm(g4), " dir", g4 / np.linalg.norm(g4))
T5 = 100 - x**2 - 2*y**2 - 3*z**2
g5 = np.array([float(sp.diff(T5, v).subs({x: 1, y: 1, z: 1})) for v in (x, y, z)])
print(" P5 grad T =", g5, " |grad T| =", np.linalg.norm(g5), " toward origin D =", g5 @ (-np.ones(3) / np.sqrt(3)))
print(" P6 hyperboloid x^2 + y^2 - z^2 = 1 at (1,1,1): grad =", [2, 2, -2], " plane x + y - z = 1")
print(" P7 grad (3,4): zero directions ±(4,-3)/5; D = 2.5 → cos θ = 0.5 → θ =", np.degrees(np.arccos(0.5)))

print("MATLAB")
ff = lambda xx, yy: xx**2 + xx * yy + yy**2
zf = lambda tt: ff(np.cos(tt), np.sin(tt))
hh = 1e-5; t0f = np.pi / 6
print(" M1 central difference =", (zf(t0f + hh) - zf(t0f - hh)) / (2 * hh), " chain rule = 0.5")
xs = np.arange(-3, 3.0001, 0.25)
XX, YY = np.meshgrid(xs, xs)
HH = 9 - XX**2 - XX * YY - YY**2
HY, HX = np.gradient(HH, 0.25)  # numpy: 축 0 = y, 축 1 = x / axis 0 = y, axis 1 = x
i, j = 20, 16  # MATLAB H(21,17)
print(" M2 grid point", XX[i, j], YY[i, j], " Hx =", HX[i, j], " Hy =", HY[i, j])
phi = np.linspace(0, 2 * np.pi, 361)
Dp = -4 * np.cos(phi) - 5 * np.sin(phi)
k = np.argmax(Dp)
print(" M3 Dmax =", Dp[k], " at", np.degrees(phi[k]), "deg; exact", np.sqrt(41), np.degrees(np.arctan2(-5, -4)) % 360, " Dmin =", Dp.min(), " at", np.degrees(phi[np.argmin(Dp)]))

print("시험 대비 / exam")
S_, T_ = sp.symbols("s t", real=True)
zE = (S_ * T_)**2 * (S_ + T_) + (S_ + T_)**3
print(" E1 z = x^2 y + y^3, x = st, y = s+t at (1,2): x, y =", 2, 3, " f_x = 2xy =", 12, " f_y = x^2 + 3y^2 =", 4 + 27,
      " dz/ds =", sp.diff(zE, S_).subs({S_: 1, T_: 2}), " dz/dt =", sp.diff(zE, T_).subs({S_: 1, T_: 2}), " chain:", 12 * 2 + 31 * 1, 12 * 1 + 31 * 1)
r0, h0, dr, dh = 5, 12, 0.2, -0.5
dV = 2 * np.pi * r0 * h0 * dr + np.pi * r0**2 * dh
dA = (4 * np.pi * r0 + 2 * np.pi * h0) * dr + 2 * np.pi * r0 * dh
print(" E2 dV/dt =", dV, "=", dV / np.pi, "pi;  dA/dt =", dA, "=", dA / np.pi, "pi")
fE3 = x**2 * y + y * z**2
gE3 = np.array([float(sp.diff(fE3, v).subs({x: 1, y: -1, z: 2})) for v in (x, y, z)])
uE3 = np.array([2, 1, 2]) / 3
print(" E3 grad f =", gE3, " |grad| = sqrt(45) =", np.linalg.norm(gE3), " u =", uE3, " D =", gE3 @ uE3, "= -7/3")
FE4 = x*y + y*z + z*x
gE4 = [FE4.diff(v).subs({x: 1, y: 2, z: 3}) for v in (x, y, z)]
print(" E4 F(P) =", FE4.subs({x: 1, y: 2, z: 3}), " grad =", gE4, " plane 5x + 4y + 3z =", 5 + 8 + 9, " normal line at z=0: t = -1 →", (1 - 5, 2 - 4, 3 - 3))
gf, gg = np.array([2 * 2, -2 * 1]), np.array([1, 2])
print(" E5 grad(x^2-y^2) . grad(xy) = 2xy - 2xy = 0; at (2,1):", gf, gg, gf @ gg)
FE6 = x**2 + y**2 + z**2 + x*y*z - 4
print(" E6 points with x=y=1: z =", sp.solve(FE6.subs({x: 1, y: 1}), z))
Fx6, Fy6, Fz6 = [FE6.diff(v).subs({x: 1, y: 1, z: 1}) for v in (x, y, z)]
print("    F_x, F_y, F_z =", Fx6, Fy6, Fz6, " dz/dx =", -Fx6 / Fz6, " dz/dy =", -Fy6 / Fz6, " estimate z(1.1, 0.95) =", 1 - 1 * 0.1 - 1 * (-0.05))
zz = [float(v) for v in sp.solve(FE6.subs({x: sp.Rational(11, 10), y: sp.Rational(95, 100)}), z)]
print("    actual z(1.1, 0.95) =", [round(v, 4) for v in zz])

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
zt = lambda t: 1 + 0.5 * np.sin(2 * t); t0 = np.pi / 6
print(" s1 secants:", [round((zt(t0 + d) - zt(t0)) / d, 4) for d in (0.5, 0.25, 0.1)], " orange", (np.sqrt(3) + 0.5) * -0.5, " green", (np.sqrt(3) / 2 + 1) * np.sqrt(3) / 2)
print(" s2 ∂z/∂r =", 4 + np.sqrt(3), " ∂z/∂θ =", -(2 * np.sqrt(3) + 1) + (3 + 2 * np.sqrt(3)))
g = lambda s_: 2 + 1.6 * s_ - 0.52 * s_**2; print(" s3 g(1) − g(0) =", g(1) - g(0))
print(" s5 2.373/√5 =", 2.373 / np.sqrt(5))
gF = np.array([2, 4, 6]); print(" s6 slice tangents · ∇F:", gF @ [3, 0, -1], gF @ [0, 3, -2])
x, y, z = 1, 1, -2; print(" E6(c) at z = −2: F_x, F_y, F_z =", 2 * x + y * z, 2 * y + x * z, 2 * z + x * y)
