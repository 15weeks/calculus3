# 5장 (호의 길이와 curvature)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 5 (arc length and curvature); the page's numbers come from here
# 실행 / run: python3 tools/ch05_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp
from scipy.integrate import quad

np.set_printoptions(precision=4, suppress=True)
t, s, x = sp.symbols("t s x", real=True)


def num(v):
    return np.array([float(sp.N(c)) for c in v])


def kappa(r, tv):
    r1, r2 = r.diff(t), r.diff(t, 2)
    c = r1.cross(r2)
    return sp.simplify((sp.sqrt(c.dot(c)) / sp.sqrt(r1.dot(r1))**3).subs(t, tv))


print("§1 호의 길이 / arc length")
rc = sp.Matrix([t, t**2, sp.Rational(2, 3) * t**3])
sp_c = sp.factor(sp.simplify(sp.sqrt(rc.diff(t).dot(rc.diff(t)))))
print("  cubic <t, t^2, 2t^3/3>: |r'| =", sp_c, " L(0..1) =", sp.integrate(1 + 2 * t**2, (t, 0, 1)), "=", float(sp.Rational(5, 3)), " L(0..1.5) =", float(sp.integrate(1 + 2 * t**2, (t, 0, sp.Rational(3, 2)))))
f = sp.lambdify(t, rc, "numpy")
for n in [1, 2, 4, 8, 16]:
    ts = np.linspace(0, 1, n + 1); P = np.array([np.array(f(v), dtype=float).ravel() for v in ts])
    Lp = np.linalg.norm(np.diff(P, axis=0), axis=1).sum()
    print(f"   n={n}: polygon = {Lp:.5f}, error = {5/3 - Lp:.5f}")
rh = sp.Matrix([2 * sp.cos(t), 2 * sp.sin(t), t / 2])
Lh = 2 * sp.pi * sp.sqrt(sp.Rational(17, 4))
print("  helix <2cos t, 2sin t, 0.5t>: |r'| = sqrt(4.25) =", float(sp.sqrt(sp.Rational(17, 4))), " one turn L =", float(Lh), " unrolled sqrt((4pi)^2 + pi^2) =", float(sp.sqrt((4 * sp.pi)**2 + sp.pi**2)))
fh = sp.lambdify(t, rh, "numpy")
for n in [6, 12, 24]:
    ts = np.linspace(0, 2 * np.pi, n + 1); P = np.array([np.array(fh(v), dtype=float).ravel() for v in ts])
    print(f"   helix n={n}: polygon = {np.linalg.norm(np.diff(P, axis=0), axis=1).sum():.4f}")
tre = lambda u: np.array([(2 + np.cos(3 * u)) * np.cos(2 * u), (2 + np.cos(3 * u)) * np.sin(2 * u), np.sin(3 * u)])
tre_sp = lambda u: np.linalg.norm((tre(u + 1e-6) - tre(u - 1e-6)) / 2e-6)
print("  trefoil length (numerical) =", quad(tre_sp, 0, 2 * np.pi, limit=200)[0])

print("§2 호의 길이 함수 / arc-length function")
print("  helix s = sqrt(4.25) t; at s = 10: t =", 10 / np.sqrt(4.25), " r =", np.array(fh(10 / np.sqrt(4.25)), dtype=float).ravel())
print("  cubic s(t) = t + 2t^3/3; s(1) =", 1 + 2 / 3, " s(1.6) =", 1.6 + 2 * 1.6**3 / 3)
for sv in [0.5, 1.0, 2.0, 4.0]:
    tv = [float(r) for r in sp.solve(sp.Eq(t + 2 * t**3 / 3, sv), t) if r.is_real][0]
    print(f"   s = {sv}: t = {tv:.4f}")
dt_ticks = [0.2 * k for k in range(9)]
sv = [v + 2 * v**3 / 3 for v in dt_ticks]
print("  equal-t (0.2) arc pieces:", np.round(np.diff(sv), 4))

print("§3 unit tangent T")
Th = rh.diff(t) / sp.sqrt(sp.Rational(17, 4))
print("  helix T(0) =", num(Th.subs(t, 0)), " z-component always", float(0.5 / np.sqrt(4.25)), " ring radius", np.sqrt(1 - 0.25 / 4.25))
print("  cubic T(1) = <1,2,2>/3 =", num(rc.diff(t).subs(t, 1) / 3))

print("§4 curvature")
print("  circle radius R: kappa = 1/R")
print("  helix kappa =", float(kappa(rh, 0)), "= 2/4.25 =", 2 / 4.25, " rho =", 4.25 / 2)
for xv in [0, 1]:
    k = 2 / (1 + (2 * xv)**2)**1.5
    print(f"  parabola y=x^2 at x={xv}: kappa = {k:.4f}, rho = {1/k:.4f}")
re_ = sp.Matrix([2 * sp.cos(t), sp.sin(t), 0])
for tv in [0, sp.pi / 2]:
    k = sp.simplify(kappa(re_, tv).subs(t, tv)); print(f"  ellipse <2cos t, sin t> at t={tv}: kappa = {float(k):.4f}, rho = {1/float(k):.4f}")
kc = sp.simplify(kappa(rc, 1).subs(t, 1))
r1v, r2v = rc.diff(t).subs(t, 1), rc.diff(t, 2).subs(t, 1)
print("  cubic at t=1: r' =", list(r1v), " r'' =", list(r2v), " r' x r'' =", list(r1v.cross(r2v)), " |.| =", sp.sqrt(r1v.cross(r2v).dot(r1v.cross(r2v))), " kappa =", kc, float(kc), " rho =", float(1 / kc))
print("  decomposition r'' = s'' T + kappa s'^2 N: s' = 3, s'' = d(1+2t^2)/dt = 4t = 4, normal part =", float(kc * 9))

print("§5 TNB")
T1 = r1v / 3; N1 = (r2v - 4 * T1) / 2; B1 = T1.cross(N1)
print("  cubic t=1: T =", list(T1), " N =", list(N1), " B =", list(B1), " T.N =", T1.dot(N1), " |N| =", sp.sqrt(N1.dot(N1)))
C1 = rc.subs(t, 1) + N1 / kc
print("  osculating circle centre r(1) + N/kappa =", list(C1), num(C1))
Bh = rh.diff(t).cross(rh.diff(t, 2)); Bh = Bh / sp.sqrt(Bh.dot(Bh))
print("  helix t=0: T =", num(Th.subs(t, 0)), " B =", num(Bh.subs(t, 0)), " N = B x T =", num(Bh.subs(t, 0).cross(Th.subs(t, 0))))

print("§6 가속도 성분 / acceleration components")
v6, a6 = r1v, r2v
print("  cubic t=1: a_T = v.a/|v| =", v6.dot(a6) / 3, " a_N = |v x a|/|v| =", sp.sqrt(v6.cross(a6).dot(v6.cross(a6))) / 3, " check sqrt(|a|^2 - aT^2) =", sp.sqrt(a6.dot(a6) - 16))
print("  car 20 m/s, R = 50 m: a_N =", 20**2 / 50, " (", 8 / 9.8, "g ), braking 3 → |a| =", np.hypot(8, 3))
a_, b_ = 150, 90
print("  elliptical track 150 x 90 m: R at ends =", b_**2 / a_, " R at sides =", a_**2 / b_, " a_N at 20 m/s:", 400 / (b_**2 / a_), 400 / (a_**2 / b_), " skid limit 0.8 g =", 0.8 * 9.8)

print("문제 / problems")
r1p = sp.Matrix([2 * t, t**2, sp.log(t)])
print(" P1 |r'|^2 - (2t + 1/t)^2 =", sp.simplify(r1p.diff(t).dot(r1p.diff(t)) - (2 * t + 1 / t)**2), " L =", sp.integrate(2 * t + 1 / t, (t, 1, sp.E)), "=", float(sp.E**2))
r2p = sp.Matrix([3 * sp.cos(t), 3 * sp.sin(t), 4 * t])
print(" P2 |r'| =", sp.simplify(sp.sqrt(r2p.diff(t).dot(r2p.diff(t)))), " s = 5pi → t = pi: point", num(r2p.subs(t, sp.pi)))
k3 = sp.simplify(kappa(r2p, 0))
print(" P3 helix kappa =", k3, float(k3), " rho =", float(1 / k3))
k4 = 6 / (1 + 9)**1.5
print(" P4 y = x^3 at x = 1: kappa =", k4, " rho =", 1 / k4)
r5 = sp.Matrix([sp.cos(t), sp.sin(t), t]); T5 = r5.diff(t) / sp.sqrt(2)
N5 = T5.diff(t) / sp.sqrt(T5.diff(t).dot(T5.diff(t)))
print(" P5 t=0: T =", list(T5.subs(t, 0)), " N =", list(N5.subs(t, 0)), " B =", list(sp.simplify(T5.cross(N5)).subs(t, 0)))
v7, a7 = np.array([1, 2]), np.array([0, 2])
print(" P6 a_T =", v7 @ a7 / np.linalg.norm(v7), " a_N =", abs(v7[0] * a7[1] - v7[1] * a7[0]) / np.linalg.norm(v7), " kappa =", 2 / 5**1.5)
print(" P7 a_N =", 25**2 / 125, " |a| =", np.hypot(5, 4))

print("MATLAB")
print(" M1 integral =", quad(lambda u: 1 + 2 * u**2, 0, 1)[0])
print(" M2 kappa(1) =", 6 / 27, " rho =", 27 / 6, " parabola kappa(1) =", 2 / 5**1.5, " centre =", np.array([1, 1]) + np.array([-2, 1]) / np.sqrt(5) * 5**1.5 / 2)
print(" M3 helix t=0: T =", num(Th.subs(t, 0)), " B =", num(Bh.subs(t, 0)), " kappa =", 2 / 4.25)

print("시험 대비 / exam")
e1 = sp.Matrix([sp.sqrt(2) * t, sp.exp(t), sp.exp(-t)])
print(" E1 |r'|^2 - (e^t + e^-t)^2 =", sp.simplify(e1.diff(t).dot(e1.diff(t)) - (sp.exp(t) + sp.exp(-t))**2), " L(0..1) =", sp.simplify(sp.integrate(sp.exp(t) + sp.exp(-t), (t, 0, 1))), "=", float(sp.E - 1 / sp.E))
print("    s(t) = e^t - e^-t = 2 sinh t; t(s) = asinh(s/2); s(1) =", float(2 * sp.sinh(1)))
ke = sp.exp(x) / (1 + sp.exp(2 * x))**sp.Rational(3, 2)
xs = sp.solve(sp.diff(ke, x), x)
print(" E2 kappa(x) = e^x/(1+e^2x)^(3/2); critical x =", xs, [float(v) for v in xs], " kappa max =", float(ke.subs(x, xs[0])), " rho =", float(1 / ke.subs(x, xs[0])), " point y =", float(sp.exp(xs[0])))
e3 = sp.Matrix([t, t**2, t**3]); a1, a2 = e3.diff(t).subs(t, 1), e3.diff(t, 2).subs(t, 1); cr = a1.cross(a2)
print(" E3 r' =", list(a1), " r'' =", list(a2), " r' x r'' =", list(cr), " |.| =", sp.sqrt(cr.dot(cr)), float(sp.sqrt(cr.dot(cr))), " |r'| =", float(sp.sqrt(14)))
k_e3 = sp.sqrt(cr.dot(cr)) / sp.sqrt(14)**3
B3 = cr / sp.sqrt(cr.dot(cr)); T3 = a1 / sp.sqrt(14); N3 = B3.cross(T3)
print("    kappa =", sp.nsimplify(k_e3), float(k_e3), " B =", list(sp.simplify(B3)), " N =", list(sp.simplify(N3)), " N*sqrt(266) =", [sp.simplify(c * sp.sqrt(266)) for c in N3])
print("    osculating plane: 3(x-1) - 3(y-1) + (z-1) = 0 → 3x - 3y + z =", 3 - 3 + 1)
e4 = sp.Matrix([t**2, 2 * t, sp.log(t)]); v4 = e4.diff(t); a4 = v4.diff(t)
print(" E4 |v|^2 - (2t + 1/t)^2 =", sp.simplify(v4.dot(v4) - (2 * t + 1 / t)**2), " a =", list(a4), " a_T = d|v|/dt =", sp.diff(2 * t + 1 / t, t), " at 1:", sp.diff(2 * t + 1 / t, t).subs(t, 1),
      " |a|^2(1) =", a4.dot(a4).subs(t, 1), " a_N =", sp.sqrt(a4.dot(a4).subs(t, 1) - 1), " kappa =", sp.sqrt(4) / 9, float(sp.Rational(2, 9)))
fx_ = x**2 - 4 * x + 5
kk = sp.Abs(sp.diff(fx_, x, 2)) / (1 + sp.diff(fx_, x)**2)**sp.Rational(3, 2)
print(" E5 kappa at x=2:", kk.subs(x, 2), " rho =", 1 / kk.subs(x, 2), " vertex (2,", fx_.subs(x, 2), ") centre (2,", fx_.subs(x, 2) + sp.Rational(1, 2), ")")
r_e5 = sp.Matrix([x, sp.Function("f")(x), 0])
cr5 = r_e5.diff(x).cross(r_e5.diff(x, 2))
print("    3D formula for <x, f(x), 0>: r' x r'' =", list(cr5), " |r'| = sqrt(1 + f'^2)")
print(" E6 v max = sqrt(0.7*9.8*80) =", np.sqrt(0.7 * 9.8 * 80), "m/s =", np.sqrt(0.7 * 9.8 * 80) * 3.6, "km/h; 20 m/s with braking 3: a_N =", 400 / 80, " |a| =", np.hypot(5, 3))

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
for dth in (0.5, 0.1, 0.01):
    print(f" s4 Δθ = {dth}: 2 sin(Δθ/2)/Δθ =", 2 * np.sin(dth / 2) / dth)
t_ = 0.7; r1 = np.array([-2 * np.sin(t_), 2 * np.cos(t_), 0.5]); r2 = np.array([-2 * np.cos(t_), -2 * np.sin(t_), 0])
cr = np.cross(r1, r2); print(" s4 helix r′×r″ =", cr, " vs ⟨sin t, −cos t, 4⟩ =", [np.sin(t_), -np.cos(t_), 4], " κ =", np.linalg.norm(cr) / np.linalg.norm(r1)**3, 2 / 4.25)
print(" s4 ellipse a/b², b/a² =", 2 / 1, 1 / 4, " track b²/a, a²/b =", 90**2 / 150, 150**2 / 90)
T = np.array([1, 2, 2]) / 3; B = np.array([2, -2, 1]) / 3; print(" s5 B×T =", np.cross(B, T) * 3, " centre", np.array([1, 1, 2 / 3]) + 1.5 * np.array([-2, -1, 2]), " 11/3 =", 11 / 3)
print(" s5 r′×r″ = κ s′³ B:", np.cross([1, 2, 2], [0, 2, 4]), (2 / 9) * 27 * B)
print(" P6 2/(5√5) =", 2 / (5 * np.sqrt(5)), " E1(c) t(s=2.35) =", np.log((2.35 + np.sqrt(2.35**2 + 4)) / 2), " (t=1 expected)")
xs = -0.5 * np.log(2); print(" E2(b) 1 − 2e^{2x} at x* ± 0.1:", 1 - 2 * np.exp(2 * (xs - 0.1)), 1 - 2 * np.exp(2 * (xs + 0.1)))
print(" E6 √548.8 =", np.sqrt(548.8))
