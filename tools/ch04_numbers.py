# 4장 (vector 함수와 운동)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 4 (vector functions and motion); the page's numbers come from here
# 실행 / run: python3 tools/ch04_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
t, s, h = sp.symbols("t s h", real=True)


def show(name, v):
    print(f"  {name} =", np.array([float(sp.N(x)) for x in v]))


print("§1 원기둥 x^2+y^2=1 ∩ 평면 y+z=2 / cylinder ∩ plane: r(t) = <cos t, sin t, 2 - sin t>")
r_el = sp.Matrix([sp.cos(t), sp.sin(t), 2 - sp.sin(t)])
for tv in [0, sp.pi / 2, sp.pi, 3 * sp.pi / 2]:
    show(f"r({tv})", r_el.subs(t, tv))
print("  check cylinder:", sp.simplify(r_el[0]**2 + r_el[1]**2), " plane y+z:", sp.simplify(r_el[1] + r_el[2]))
print("§1 helix r(t) = <2cos t, 2sin t, 0.5 t>")
r_hx = sp.Matrix([2 * sp.cos(t), 2 * sp.sin(t), t / 2])
for tv in [0, sp.pi / 2, sp.pi, 2 * sp.pi]:
    show(f"r({tv})", r_hx.subs(t, tv))
print("  rise per turn = pi =", float(sp.pi))

print("§2 극한 / limit of <sin t/t, (1-cos t)/t, (e^t-1)/t> as t→0")
r_lim = sp.Matrix([sp.sin(t) / t, (1 - sp.cos(t)) / t, (sp.exp(t) - 1) / t])
L = [sp.limit(c, t, 0) for c in r_lim]
print("  limit =", L)
for tv in [0.5, 0.1, 0.01, -0.5]:
    p = np.array([float(c.subs(t, tv)) for c in r_lim]); d = p - np.array([1, 0, 1])
    print(f"  t={tv}: r = {p}, |dx|,|dy|,|dz| = {np.abs(d)}, dist = {np.linalg.norm(d):.4f}, max = {np.abs(d).max():.4f}, sum = {np.abs(d).sum():.4f}")

print("§3 helix 미분 / derivative at t0 = pi/3")
rp_hx = r_hx.diff(t)
t0 = sp.pi / 3
show("r(t0)", r_hx.subs(t, t0)); show("r'(t0)", rp_hx.subs(t, t0))
print("  |r'| = sqrt(4.25) =", float(sp.sqrt(sp.Rational(17, 4))))
for hv in [1, 0.5, 0.1, 0.01]:
    sec = (r_hx.subs(t, t0 + hv) - r_hx.subs(t, t0)) / hv
    err = (sec - rp_hx.subs(t, t0)).norm()
    print(f"  h={hv}: secant = {np.array([float(x) for x in sec])}, |secant - r'| = {float(err):.4f}")
print("  tangent line: L(s) = r(t0) + s r'(t0); at s = 1:", np.array([float(x) for x in r_hx.subs(t, t0) + rp_hx.subs(t, t0)]))

print("§4 곱의 미분 / product rule: u = <1, t, t^2>, v = <t, 2, -1>")
u = sp.Matrix([1, t, t**2]); v = sp.Matrix([t, 2, -1])
print("  u.v =", sp.expand(u.dot(v)), " (u.v)' =", sp.expand(u.dot(v).diff(t)), " u'.v + u.v' =", sp.expand(u.diff(t).dot(v) + u.dot(v.diff(t))), " at t=1:", (u.dot(v).diff(t)).subs(t, 1))
print("§4 구 위의 곡선 / curve on a sphere: |r| = 2 → r.r' = 0")
phi = sp.Rational(9, 20) * sp.sin(3 * t)
r_sp = 2 * sp.Matrix([sp.cos(phi) * sp.cos(t), sp.cos(phi) * sp.sin(t), sp.sin(phi)])
print("  |r|^2 simplified:", sp.simplify(r_sp.dot(r_sp)), " r.r' simplified:", sp.simplify(r_sp.dot(r_sp.diff(t))))
print("  helix r.r' = ", sp.simplify(r_hx.dot(rp_hx)), " (not 0: |r| changes)")

print("§5 적분 / integrals")
print("  int_0^pi <cos t, sin t, 1> dt =", [sp.integrate(c, (t, 0, sp.pi)) for c in [sp.cos(t), sp.sin(t), 1]])
vel = sp.Matrix([1, 2 * t, 3 * t**2]); r0 = sp.Matrix([1, -1, 2])
rr = r0 + vel.integrate((t, 0, t)) if False else r0 + sp.Matrix([sp.integrate(c, (t, 0, t)) for c in vel])
print("  r(t) =", list(rr), " r(2) =", list(rr.subs(t, 2)))
# 한 바퀴 전체는 왼쪽 합이 우연히 정확하므로 (주기 함수) 3/4 바퀴를 쓴다 / a full turn makes the left sum exact by accident (periodic), so use 3/4 of a turn
print("  Euler tip-to-tail sum of helix velocity over [0, 3pi/2], start (2,0,0); exact end (0, -2, 3pi/4)")
vf = lambda tt: np.array([-2 * np.sin(tt), 2 * np.cos(tt), 0.5])
END = np.array([0, -2, 3 * np.pi / 4]); print("   exact end =", END)
for n in [3, 6, 12, 24, 48, 96]:
    ts = np.linspace(0, 1.5 * np.pi, n + 1); dt = ts[1] - ts[0]; p = np.array([2.0, 0, 0])
    for k in range(n): p = p + vf(ts[k]) * dt
    print(f"   n={n}: end = {p}, error = {np.linalg.norm(p - END):.4f}")

print("§6 helix 운동 / helix motion")
vv = rp_hx; aa = vv.diff(t)
print("  v =", list(vv), " |v| =", sp.sqrt(sp.simplify(vv.dot(vv))), "=", float(sp.sqrt(sp.simplify(vv.dot(vv)))))
print("  a =", list(aa), " |a| =", sp.simplify(sp.sqrt(aa.dot(aa))), " v.a =", sp.simplify(vv.dot(aa)), " F = m a, m = 0.5 kg → |F| =", 0.5 * 2, "N")
print("  speeding up on the same helix: u = 0.12 t^2")
uu = sp.Rational(3, 25) * t**2
r_acc = r_hx.subs(t, uu); v_acc = r_acc.diff(t); a_acc = v_acc.diff(t)
for tv in [2, 4]:
    vn = np.array([float(x) for x in v_acc.subs(t, tv)]); an = np.array([float(x) for x in a_acc.subs(t, tv)])
    ang = np.degrees(np.arccos(vn @ an / np.linalg.norm(vn) / np.linalg.norm(an)))
    print(f"   t={tv}: |v| = {np.linalg.norm(vn):.4f}, |a| = {np.linalg.norm(an):.4f}, v.a = {vn @ an:.4f}, angle(v,a) = {ang:.2f} deg")

print("§7 포물체 / projectile, g = 9.8")
g = 9.8
for v0, al in [(20, 30), (20, 60), (20, 45)]:
    a = np.radians(al)
    T = 2 * v0 * np.sin(a) / g; R = v0**2 * np.sin(2 * a) / g; H = (v0 * np.sin(a))**2 / (2 * g)
    print(f"  v0={v0}, alpha={al}: T = {T:.4f} s, R = {R:.4f} m, H = {H:.4f} m, vx = {v0*np.cos(a):.4f}, vy0 = {v0*np.sin(a):.4f}")
a = np.radians(30); v0 = 20
for tv in [0, 0.5, 1.0, 1.5, 2.0]:
    print(f"   t={tv}: v = <{v0*np.cos(a):.3f}, {v0*np.sin(a)-g*tv:.3f}>, r = <{v0*np.cos(a)*tv:.3f}, {v0*np.sin(a)*tv-0.5*g*tv**2:.3f}>")

print("문제 / problems")
r1 = sp.Matrix([t, t**2, t**3])
print(" P1 r'(t) =", list(r1.diff(t)), " r(1) =", list(r1.subs(t, 1)), " r'(1) =", list(r1.diff(t).subs(t, 1)))
print(" P2 limit:", [sp.limit(c, t, 0) for c in [(sp.exp(t) - 1) / t, (sp.sqrt(1 + t) - 1) / t, sp.sin(2 * t) / t]])
r3 = sp.Matrix([2 * sp.cos(t), 2 * sp.sin(t), 1 + 2 * sp.cos(t)])
print(" P3 highest/lowest z:", [list(r3.subs(t, tv)) for tv in [0, sp.pi]])
r4 = sp.Matrix([sp.cos(t), sp.sin(t), t])
r4pp = r4.diff(t, 2)
print(" P4 (r x r')' = r x r'' at t=pi/2:", list(r4.subs(t, sp.pi / 2).cross(r4pp.subs(t, sp.pi / 2))), " check via derivative:", list(sp.simplify((r4.cross(r4.diff(t))).diff(t)).subs(t, sp.pi / 2)))
v5 = sp.Matrix([2 * t, sp.cos(t), sp.exp(-t)]); r50 = sp.Matrix([0, 1, 1])
r5 = r50 + sp.Matrix([sp.integrate(c, (t, 0, t)) for c in v5])
print(" P5 r(t) =", list(sp.simplify(r5)), " r(pi) =", [float(x) for x in r5.subs(t, sp.pi)])
r6 = sp.Matrix([t, t**2, 2 * t**3 / 3]); v6 = r6.diff(t); a6 = v6.diff(t)
print(" P6 |v| =", sp.factor(sp.simplify(sp.sqrt(v6.dot(v6)))), " at t=1: v =", list(v6.subs(t, 1)), " a =", list(a6.subs(t, 1)), " |a| =", float(sp.sqrt(a6.dot(a6)).subs(t, 1)), " v.a =", v6.dot(a6).subs(t, 1))
v0, al, h0 = 15, np.radians(40), 1.5
vx, vy = v0 * np.cos(al), v0 * np.sin(al)
T = (vy + np.sqrt(vy**2 + 2 * g * h0)) / g
print(f" P7 vx = {vx:.4f}, vy0 = {vy:.4f}, landing t = {T:.4f} s, distance = {vx*T:.4f} m, max height = {h0 + vy**2/(2*g):.4f} m")
print("MATLAB")
hh = 1e-5; f = lambda tt: np.array([2 * np.cos(tt), 2 * np.sin(tt), 0.5 * tt]); t0n = np.pi / 3
dr = (f(t0n + hh) - f(t0n - hh)) / (2 * hh)
print(" M1 central difference r'(pi/3) =", dr, " norm =", np.linalg.norm(dr))
for n in [10, 100, 1000]:
    ts = np.linspace(0, 1.5 * np.pi, n + 1); dt = ts[1] - ts[0]; p = np.array([2.0, 0, 0])
    for k in range(n): p = p + vf(ts[k]) * dt
    print(f" M2 n={n} end =", p, " err =", np.linalg.norm(p - END))
als = np.arange(1, 90); Rs = 20**2 * np.sin(np.radians(2 * als)) / g
print(" M3 T, R, H (20 m/s, 30 deg):", 2 * 20 * 0.5 / g, 400 * np.sin(np.radians(60)) / g, 100 / (2 * g), " Rmax =", Rs.max(), "at", als[Rs.argmax()])

print("시험 대비 / exam")
# E1 포물면 z = x^2 + y^2 ∩ 평면 z = 2x + 3 / paraboloid ∩ plane
e1 = sp.Matrix([1 + 2 * sp.cos(t), 2 * sp.sin(t), 5 + 4 * sp.cos(t)])
print(" E1 check paraboloid:", sp.simplify(e1[0]**2 + e1[1]**2 - e1[2]), " plane:", sp.simplify(2 * e1[0] + 3 - e1[2]))
print("    r(pi/2) =", list(e1.subs(t, sp.pi / 2)), " r'(pi/2) =", list(e1.diff(t).subs(t, sp.pi / 2)), " highest", list(e1.subs(t, 0)), " lowest", list(e1.subs(t, sp.pi)))
# E2 가속도 → 속도 → 위치 / acceleration → velocity → position
a2 = sp.Matrix([6 * t, 2, 12 * t**2]); v20 = sp.Matrix([1, 0, -1]); r20 = sp.Matrix([0, 1, 0])
v2 = v20 + sp.Matrix([sp.integrate(c, (t, 0, t)) for c in a2]); r2 = r20 + sp.Matrix([sp.integrate(c, (t, 0, t)) for c in v2])
print(" E2 v(t) =", list(v2), " r(t) =", list(r2), " r(1) =", list(r2.subs(t, 1)), " v(1) =", list(v2.subs(t, 1)), " speed =", sp.sqrt(v2.subs(t, 1).dot(v2.subs(t, 1))), float(sp.sqrt(29)))
# E3 원뿔 나선 / conical spiral
r3 = sp.Matrix([sp.exp(t) * sp.cos(t), sp.exp(t) * sp.sin(t), sp.exp(t)]); v3 = r3.diff(t); a3 = v3.diff(t)
print(" E3 |v|^2 =", sp.simplify(v3.dot(v3)), " r.v =", sp.simplify(r3.dot(v3)), " |r|^2 =", sp.simplify(r3.dot(r3)))
cos3 = sp.simplify(r3.dot(v3) / sp.sqrt(sp.simplify(r3.dot(r3)) * sp.simplify(v3.dot(v3))))
print("    cos angle =", cos3, float(cos3), " angle =", float(sp.acos(cos3) * 180 / sp.pi), "deg  a(t) =", list(sp.simplify(a3 / sp.exp(t))), "* e^t, a(0) =", list(a3.subs(t, 0)))
# E4 벽 맞히기 / hitting a wall: 35 deg, 30 m away, 4 m high
g = 9.8; al = np.radians(35); D = 30.0; Hh = 4.0
v0 = np.sqrt(g * D**2 / (2 * np.cos(al)**2 * (D * np.tan(al) - Hh)))
tw = D / (v0 * np.cos(al)); vyw = v0 * np.sin(al) - g * tw
print(f" E4 30 tan35 = {D*np.tan(al):.4f}, v0 = {v0:.4f} m/s, t = {tw:.4f} s, vy at wall = {vyw:.4f} (falling), check y = {v0*np.sin(al)*tw - 0.5*g*tw**2:.4f}")
print(f"    top at t = {v0*np.sin(al)/g:.4f} s, x = {v0*np.cos(al)*v0*np.sin(al)/g:.4f} m, H = {(v0*np.sin(al))**2/(2*g):.4f} m")
# E5 두 곡선의 각 / angle between two curves at the origin
u1 = np.array([1, 0, 0]); u2 = np.array([1, 2, 1])
print(" E5 cos =", u1 @ u2 / np.linalg.norm(u2), " = 1/sqrt(6); angle =", np.degrees(np.arccos(1 / np.sqrt(6))))
# E6 원운동 / circular motion
R_, w_ = sp.symbols("R omega", positive=True)
r6 = sp.Matrix([R_ * sp.cos(w_ * t), R_ * sp.sin(w_ * t), 0]); a6 = r6.diff(t, 2)
print(" E6 a + w^2 r =", list(sp.simplify(a6 + w_**2 * r6)), " |v|^2 / R =", sp.simplify(r6.diff(t).dot(r6.diff(t)) / R_), " |a| =", sp.simplify(sp.sqrt(a6.dot(a6))))
print("    15 m/s, R = 45 m: |a| =", 15**2 / 45, "m/s^2 =", 15**2 / 45 / 9.8, "g")

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
print(" s1 π/4, π/2, π/6, 3π/4 =", np.pi / 4, np.pi / 2, np.pi / 6, 3 * np.pi / 4, " √3 =", np.sqrt(3))
for t_ in (2, 4):
    print(f" s6 t = {t_}: speed √4.25·0.24t =", np.sqrt(4.25) * 0.24 * t_)
v0, al, g = 20, np.radians(30), 9.8
print(" s7 10√3 =", 10 * np.sqrt(3), " T =", 2 * v0 * np.sin(al) / g, " R = v0² sin2α/g =", v0**2 * np.sin(2 * al) / g,
      " R = v0 cos α T =", v0 * np.cos(al) * 2 * v0 * np.sin(al) / g, " H =", (v0 * np.sin(al))**2 / (2 * g))
print(" P6 v·a/|v| =", 12 / 3, " E6(c) 15²/45 =", 15**2 / 45, " ratio to g =", 15**2 / 45 / 9.8)
t_ = 1.7; r_ = np.array([np.exp(t_) * np.cos(t_), np.exp(t_) * np.sin(t_), np.exp(t_)]); print(" E3 x²+y² − z² =", r_[0]**2 + r_[1]**2 - r_[2]**2)
print(" E4(a) 4410/(v0² cos²35°) with v0 = 19.66:", 4410 / (19.66**2 * np.cos(np.radians(35))**2))
