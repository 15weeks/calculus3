# 12장 (변수 변환과 곡면 넓이)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 12 (change of variables and surface area); the page's numbers come from here
# 실행 / run: python3 tools/ch12_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp
from scipy import integrate

np.set_printoptions(precision=4, suppress=True)
u, v, x, y, r, t, rho, phi, th, z = sp.symbols("u v x y r t rho phi theta z", real=True)


def jac(X, Y, a, b):
    # 2×2 Jacobian 행렬식 / 2×2 Jacobian determinant
    return sp.simplify(sp.Matrix([[sp.diff(X, a), sp.diff(X, b)], [sp.diff(Y, a), sp.diff(Y, b)]]).det())


print("§1–2 제곱 사상 / squaring map T(u, v) = (u² − v², 2uv)")
X, Y = u**2 - v**2, 2 * u * v
J = jac(X, Y, u, v)
print("  J =", sp.factor(J), " at (1, 0.5):", J.subs({u: 1, v: sp.Rational(1, 2)}), " T(1, 0.5) =", (X.subs({u: 1, v: 0.5}), Y.subs({u: 1, v: 0.5})))
print("  partials at (1, 0.5): x_u, x_v, y_u, y_v =", [sp.diff(e, s).subs({u: 1, v: sp.Rational(1, 2)}) for e in (X, Y) for s in (u, v)])
for d in (0.4, 0.2, 0.1, 0.05):
    exact = float(sp.integrate(J, (u, 1, 1 + d), (v, 0.5, 0.5 + d)))
    approx = 5 * d * d
    print(f"  cell Δ = {d}: exact image area {exact:.6f}, |J(1,0.5)|Δ² = {approx:.6f}, ratio {exact / approx:.4f}")
print("§1 극좌표 / polar: J =", jac(u * sp.cos(v), u * sp.sin(v), u, v))

print("§3 쌍곡선 영역 / hyperbola region: u = xy ∈ [1, 3], v = y/x ∈ [1, 4], x = √(u/v), y = √(uv)")
Xh, Yh = sp.sqrt(u / v), sp.sqrt(u * v)
Jh = sp.simplify(jac(Xh, Yh, u, v).subs({u: sp.Symbol("U", positive=True), v: sp.Symbol("W", positive=True)}))
print("  J =", Jh)
I_xy = sp.integrate(u / (2 * v), (u, 1, 3), (v, 1, 4))
A_R = sp.integrate(1 / (2 * v), (u, 1, 3), (v, 1, 4))
print("  ∬ xy dA = ∬ u/(2v) du dv =", sp.nsimplify(I_xy), "=", float(I_xy), "  area =", A_R, "=", float(A_R))
# 직접 (x, y)로 검산: 영역 = {1 ≤ xy ≤ 3, x ≤ y ≤ 4x} / direct check in (x, y)
f = lambda yy, xx: xx * yy
g = lambda yy, xx: 1.0
def lim_lo(xx): return max(xx, 1 / xx)
def lim_hi(xx): return min(4 * xx, 3 / xx)
tot = integrate.quad(lambda xx: integrate.quad(lambda yy: xx * yy, lim_lo(xx), lim_hi(xx))[0] if lim_hi(xx) > lim_lo(xx) else 0, 0.5, np.sqrt(3), points=[1])[0]
area = integrate.quad(lambda xx: max(0, lim_hi(xx) - lim_lo(xx)), 0.5, np.sqrt(3), points=[1, np.sqrt(3) / 2 * 2 / np.sqrt(3)])[0]
print("  direct (x, y) check: ∬ xy =", round(tot, 6), " area =", round(area, 6))

print("§4 평행사변형 / parallelogram (0,0),(2,1),(3,3),(1,2): u = 2x − y, v = 2y − x")
Xp, Yp = (2 * u + v) / 3, (u + 2 * v) / 3
Jp = jac(Xp, Yp, u, v)
print("  x, y =", Xp, Yp, " J =", Jp, " ∬(x + y) dA =", sp.integrate((Xp + Yp) * Jp, (u, 0, 3), (v, 0, 3)), " area =", sp.integrate(Jp, (u, 0, 3), (v, 0, 3)))
verts = np.array([[0, 0], [2, 1], [3, 3], [1, 2]])
print("  shoelace area =", 0.5 * abs(sum(verts[i, 0] * verts[(i + 1) % 4, 1] - verts[(i + 1) % 4, 0] * verts[i, 1] for i in range(4))))
print("  corners (u,v) → (x,y):", [(float(Xp.subs({u: a, v: b})), float(Yp.subs({u: a, v: b}))) for a, b in ((0, 0), (3, 0), (3, 3), (0, 3))])
print("§4 타원 / ellipse a = 3, b = 2: x = 3u, y = 2v, J =", jac(3 * u, 2 * v, u, v), " area 6π =", 6 * np.pi)

print("§5 구 좌표 / spherical")
S3 = sp.Matrix([rho * sp.sin(phi) * sp.cos(th), rho * sp.sin(phi) * sp.sin(th), rho * sp.cos(phi)])
J3 = sp.simplify(S3.jacobian([rho, phi, th]).det())
print("  det =", J3)
C3 = sp.Matrix([r * sp.cos(th), r * sp.sin(th), z])
print("  cylindrical det =", sp.simplify(C3.jacobian([r, th, z]).det()))
pt0 = {rho: 2, phi: sp.pi / 3, th: sp.pi / 4}
print("  at (ρ, φ, θ) = (2, π/3, π/4): det =", float(J3.subs(pt0)), " edges (Δ = 0.3): Δρ =", 0.3, " ρΔφ =", 0.6, " ρ sin φ Δθ =", float(2 * sp.sin(sp.pi / 3) * 0.3), " product =", float(0.3 * 0.6 * 2 * sp.sin(sp.pi / 3) * 0.3), " det·Δ³ =", float(J3.subs(pt0) * 0.027))
E = sp.integrate(sp.exp(rho**3) * rho**2 * sp.sin(phi), (rho, 0, 1), (phi, 0, sp.pi), (th, 0, 2 * sp.pi))
print("  ∭_ball e^(ρ³) dV =", sp.simplify(E), "=", float(E))
print("  ball radius 2 volume 32π/3 =", float(32 * sp.pi / 3))

print("§6 구 r(φ, θ), a = 2, (φ, θ) = (π/3, π/4)")
a = 2
R = sp.Matrix([a * sp.sin(phi) * sp.cos(th), a * sp.sin(phi) * sp.sin(th), a * sp.cos(phi)])
Rp, Rt = R.diff(phi), R.diff(th)
cr = Rp.cross(Rt)
sub = {phi: sp.pi / 3, th: sp.pi / 4}
print("  point =", [round(float(e.subs(sub)), 4) for e in R], " r_φ =", [round(float(e.subs(sub)), 4) for e in Rp], " r_θ =", [round(float(e.subs(sub)), 4) for e in Rt])
print("  r_φ × r_θ =", [round(float(e.subs(sub)), 4) for e in cr], " |…| =", round(float(sp.sqrt(sum(e**2 for e in cr)).subs(sub)), 4), " symbolic |…| =", sp.simplify(sp.sqrt(sp.simplify(sum(e**2 for e in cr)))))
print("  tangent plane: (√6/2)x + (√6/2)y + z = 4, √6/2 =", np.sqrt(6) / 2)
print("  sphere area 16π =", float(16 * sp.pi))
Rt_ = sp.Matrix([(2 + sp.Rational(4, 5) * sp.cos(v)) * sp.cos(u), (2 + sp.Rational(4, 5) * sp.cos(v)) * sp.sin(u), sp.Rational(4, 5) * sp.sin(v)])
print("  torus R = 2, r = 0.8: |r_u × r_v| =", sp.simplify(sp.sqrt(sp.simplify(sum(e**2 for e in Rt_.diff(u).cross(Rt_.diff(v)))))), " area 4π²Rr =", float(4 * sp.pi**2 * 2 * sp.Rational(4, 5)))

print("§7 곡면 넓이 / surface area")
fz = (x**2 + y**2) / 2
ru, rv = sp.Matrix([1, 0, x]), sp.Matrix([0, 1, y])
n = ru.cross(rv)
print("  z = (x²+y²)/2: r_x × r_y =", list(n), " at (1, 0.5): ", list(n.subs({x: 1, y: 0.5})), " |…| =", float(sp.sqrt(sum(e**2 for e in n)).subs({x: 1, y: 0.5})))
print("  edges Δ = 0.4: r_u Δu =", [0.4, 0, 0.4], " r_v Δv =", [0, 0.4, 0.2], " parallelogram area =", 1.5 * 0.16)
patch = integrate.dblquad(lambda yy, xx: np.sqrt(1 + xx**2 + yy**2), 1, 1.4, 0.5, 0.9)[0]
print("  true patch area over [1,1.4]×[0.5,0.9] =", round(patch, 5))
Apar = sp.integrate(r * sp.sqrt(1 + 4 * r**2), (r, 0, 2), (th, 0, 2 * sp.pi))
print("  paraboloid z = x²+y², r ≤ 2: A =", sp.simplify(Apar), "=", float(Apar))
def facets(nr, nt):
    # 평평한 사각 면 (삼각형 둘)의 넓이 합 / sum of flat quad facets (two triangles each)
    rr = np.linspace(0, 2, nr + 1); tt = np.linspace(0, 2 * np.pi, nt + 1)
    P = np.array([[[ri * np.cos(tj), ri * np.sin(tj), ri * ri] for tj in tt] for ri in rr])
    s = 0.0
    for i in range(nr):
        for j in range(nt):
            a_, b_, c_, d_ = P[i, j], P[i + 1, j], P[i + 1, j + 1], P[i, j + 1]
            s += 0.5 * np.linalg.norm(np.cross(b_ - a_, c_ - a_)) + 0.5 * np.linalg.norm(np.cross(c_ - a_, d_ - a_))
    return s
for k in (2, 4, 8, 16, 32):
    print(f"  facets n_r = {k}, n_θ = {4 * k}: {facets(k, 4 * k):.4f}")

print("문제 / problems")
print(" P1 polar J =", jac(u * sp.cos(v), u * sp.sin(v), u, v))
print(" P2 T(u,v) = (2u + v, u − v): J =", jac(2 * u + v, u - v, u, v))
print(" P3 u = x+y, v = x−y on [0,2]²: ∬(x² − y²) dA =", sp.integrate(u * v * sp.Rational(1, 2), (u, 0, 2), (v, 0, 2)), " |J| =", abs(jac((u + v) / 2, (u - v) / 2, u, v)))
print(" P4 ellipse x²/9 + y²/4 ≤ 1: ∬ x² dA =", sp.integrate((3 * r * sp.cos(th))**2 * 6 * r, (r, 0, 1), (th, 0, 2 * sp.pi)), "=", float(sp.integrate((3 * r * sp.cos(th))**2 * 6 * r, (r, 0, 1), (th, 0, 2 * sp.pi))))
P5 = sp.integrate(rho**2 * sp.sin(phi), (rho, 1, 2), (phi, 0, sp.pi / 2), (th, 0, sp.pi / 2))
print(" P5 first-octant shell 1 ≤ ρ ≤ 2:", P5, "=", float(P5))
print(" P6 plane z = 2 + 3x + 4y over [0,2]×[0,1]: √26·2 =", 2 * np.sqrt(26))
print(" P7 cone z = √(x²+y²), z ≤ 2: 4√2π =", 4 * np.sqrt(2) * np.pi)
print(" M1 polygon area of the mapped cell [1,1.1]×[0.5,0.6] (400 boundary points):")
def cellpoly(u0, v0, d, m=100):
    pts = []
    for k in range(m): pts.append((u0 + d * k / m, v0))
    for k in range(m): pts.append((u0 + d, v0 + d * k / m))
    for k in range(m): pts.append((u0 + d - d * k / m, v0 + d))
    for k in range(m): pts.append((u0, v0 + d - d * k / m))
    P = np.array([(a * a - b * b, 2 * a * b) for a, b in pts])
    return 0.5 * abs(np.dot(P[:, 0], np.roll(P[:, 1], -1)) - np.dot(P[:, 1], np.roll(P[:, 0], -1)))
print("   ", round(cellpoly(1, 0.5, 0.1), 6), " vs |J|Δ² = 0.05")
print(" M1 finite-difference J at (1, 0.5) (h = 1e-6):", round(((1 + 1e-6)**2 - 0.25 - (1 - 0.25)) / 1e-6 * (2 * 1 * (0.5 + 1e-6) - 1) / 1e-6 - ((1 - (0.5 + 1e-6)**2) - 0.75) / 1e-6 * (2 * (1 + 1e-6) * 0.5 - 1) / 1e-6, 4))

print("시험 대비 / exam")
# E1: u = x + y, v = x − 2y, R: 1 ≤ u ≤ 3, −3 ≤ v ≤ 0
Xe, Ye = (2 * u + v) / 3, (u - v) / 3
Je = jac(Xe, Ye, u, v)
print(" E1 x, y =", Xe, Ye, " J =", Je, " ∂(u,v)/∂(x,y) =", jac(x + y, x - 2 * y, x, y),
      " ∬(x+y)² dA =", sp.integrate(u**2 * abs(Je), (u, 1, 3), (v, -3, 0)), "=", float(sp.integrate(u**2 * abs(Je), (u, 1, 3), (v, -3, 0))),
      " area =", sp.integrate(abs(Je), (u, 1, 3), (v, -3, 0)))
print("    corners (u,v)→(x,y):", [(sp.nsimplify(Xe.subs({u: a, v: b})), sp.nsimplify(Ye.subs({u: a, v: b}))) for a, b in ((1, -3), (3, -3), (3, 0), (1, 0))])
# E2: ∬ cos((x − y)/(x + y)) over the triangle x, y ≥ 0, x + y ≤ 1; u = x − y, v = x + y
J2 = jac((u + v) / 2, (v - u) / 2, u, v)
E2 = sp.integrate(sp.integrate(sp.cos(u / v) * abs(J2), (u, -v, v)), (v, 0, 1))
print(" E2 J =", J2, " value =", sp.simplify(E2), "=", float(E2))
chk = integrate.dblquad(lambda yy, xx: np.cos((xx - yy) / (xx + yy)) if xx + yy > 0 else 1.0, 0, 1, 0, lambda xx: 1 - xx)[0]
print("    direct numeric check:", round(chk, 6))
# E3: ellipsoid a, b, c = 2, 3, 4
w = sp.symbols("w", real=True)
print(" E3 J =", sp.Matrix([2 * u, 3 * v, 4 * w]).jacobian([u, v, w]).det(), " volume 32π =", float(32 * sp.pi),
      " ∭ z² dV =", sp.integrate(16 * (rho * sp.cos(phi))**2 * 24 * rho**2 * sp.sin(phi), (rho, 0, 1), (phi, 0, sp.pi), (th, 0, 2 * sp.pi)),
      "=", float(sp.integrate(16 * (rho * sp.cos(phi))**2 * 24 * rho**2 * sp.sin(phi), (rho, 0, 1), (phi, 0, sp.pi), (th, 0, 2 * sp.pi))))
# E4: helicoid r(u, v) = <u cos v, u sin v, v>
Rh = sp.Matrix([u * sp.cos(v), u * sp.sin(v), v])
ch = Rh.diff(u).cross(Rh.diff(v))
s0 = {u: 1, v: sp.pi / 2}
print(" E4 point", list(Rh.subs(s0)), " r_u", list(Rh.diff(u).subs(s0)), " r_v", list(Rh.diff(v).subs(s0)), " n", [sp.simplify(e.subs(s0)) for e in ch],
      " |n| =", sp.simplify(sp.sqrt(sp.simplify(sum(e**2 for e in ch)))))
Ah = sp.integrate(sp.sqrt(1 + u**2), (u, 0, 1)) * 2 * sp.pi
print("    area 0≤u≤1, 0≤v≤2π =", sp.simplify(Ah), "=", float(Ah), " π/2 =", float(sp.pi / 2))
# E5: z = xy inside x² + y² = 3
A5 = sp.integrate(sp.sqrt(1 + r**2) * r, (r, 0, sp.sqrt(3)), (th, 0, 2 * sp.pi))
print(" E5 area =", sp.simplify(A5), "=", float(A5))
# E6: cap of the sphere of radius 2 above z = 1
A6 = sp.integrate(4 * sp.sin(phi), (phi, 0, sp.pi / 3), (th, 0, 2 * sp.pi))
A6b = sp.integrate(2 * r / sp.sqrt(4 - r**2), (r, 0, sp.sqrt(3)), (th, 0, 2 * sp.pi))
print(" E6 cap area (sphere) =", A6, "=", float(A6), "  graph check =", sp.simplify(A6b))

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
from scipy.integrate import quad as _q
x, y = 0.7, 1.9; print(" s3 ∂(u,v)/∂(x,y) =", y / x + x * y / x**2, 2 * y / x)
r0, p0, d = 2, np.pi / 3, 0.3
print(" s5 box", r0**2 * np.sin(p0) * d**3, " bent cell", ((r0 + d)**3 - r0**3) / 3 * (np.cos(p0) - np.cos(p0 + d)) * d)
th = np.pi / 4; Tr = np.array([np.sin(p0) * np.cos(th), np.sin(p0) * np.sin(th), np.cos(p0)]); Tp = r0 * np.array([np.cos(p0) * np.cos(th), np.cos(p0) * np.sin(th), -np.sin(p0)]); Tt = r0 * np.sin(p0) * np.array([-np.sin(th), np.cos(th), 0])
print(" s5 dots", Tr @ Tp, Tr @ Tt, Tp @ Tt, " det", np.linalg.det(np.array([Tr, Tp, Tt])), r0**2 * np.sin(p0))
n = np.array([2.121320, 2.121320, 1.732051]); print(" s6 n/√3", n / np.sqrt(3), " plane rhs", 1.5 + 1.5 + 1)
print(" s7 strip |⟨−1,−0.5,1⟩| =", np.linalg.norm([-1, -0.5, 1]), " ∫√(1+4r²) r dr", _q(lambda r: np.sqrt(1 + 4 * r * r) * r, 0, 2)[0], (17 * np.sqrt(17) - 1) / 12)
F = lambda u: 0.5 * (u * np.sqrt(1 + u * u) + np.log(u + np.sqrt(1 + u * u)))
print(" E4 antiderivative", F(1) - F(0), _q(lambda u: np.sqrt(1 + u * u), 0, 1)[0], " torus", 4 * np.pi**2 * 2 * 0.8)
