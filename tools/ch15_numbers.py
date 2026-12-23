# 15장 (면적분, Stokes, Divergence 정리)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 15 (surface integrals, Stokes, divergence theorem); the page's numbers come from here
# 실행 / run: python3 tools/ch15_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

x, y, z, t, r, th, ph, u, v = sp.symbols("x y z t r theta phi u v", real=True)
pi = sp.pi


def show(name, val):
    print(f"  {name} = {sp.nsimplify(val)} ≈ {float(val):.4f}")


def curl(F):
    P, Q, R = F
    return sp.Matrix([sp.diff(R, y) - sp.diff(Q, z), sp.diff(P, z) - sp.diff(R, x), sp.diff(Q, x) - sp.diff(P, y)])


def div(F):
    return sp.diff(F[0], x) + sp.diff(F[1], y) + sp.diff(F[2], z)


# 단위구 매개화 (바깥 법선) / unit sphere parametrization (outward normal)
Sph = sp.Matrix([sp.sin(ph) * sp.cos(th), sp.sin(ph) * sp.sin(th), sp.cos(ph)])
Nsph = sp.simplify(Sph.diff(ph).cross(Sph.diff(th)))  # = sin φ · (바깥 unit normal / outward unit normal)
dS_sph = sp.sin(ph)


def on_sph(expr, a=1):
    return expr.subs({x: a * Sph[0], y: a * Sph[1], z: a * Sph[2]})


print("§1 곡면 위 스칼라 적분 / scalar surface integrals (upper unit hemisphere, dS = sin φ dφ dθ)")
for nm, dens in [("1", 1 + 0 * x), ("z", z), ("x^2", x**2)]:
    val = sp.integrate(on_sph(dens) * dS_sph, (ph, 0, pi / 2), (th, 0, 2 * pi))
    show("  ∬ " + nm + " dS", val)
for n in (3, 6, 12):
    nph, nth = n, 2 * n
    tot = {"1": 0.0, "z": 0.0, "x2": 0.0}
    for i in range(nph):
        pm = (i + 0.5) * (np.pi / 2) / nph
        for j in range(nth):
            tm = (j + 0.5) * 2 * np.pi / nth
            dS = np.sin(pm) * (np.pi / 2 / nph) * (2 * np.pi / nth)
            tot["1"] += dS; tot["z"] += np.cos(pm) * dS; tot["x2"] += (np.sin(pm) * np.cos(tm))**2 * dS
    print(f"  n = {n} ({nph * nth} patches): Σ ΔS {tot['1']:.4f}, Σ z ΔS {tot['z']:.4f}, Σ x² ΔS {tot['x2']:.4f}")
A_par = sp.integrate(sp.sqrt(1 + 4 * r**2) * r, (r, 0, 1), (th, 0, 2 * pi))
show("paraboloid z = x²+y², r ≤ 1 area", sp.simplify(A_par))

print("§2 flux 조각 / flux through a patch")
F = np.array([2, 0, 1]); n_ = np.array([0.6, 0, 0.8]); dS = 3
print("  F·n =", F @ n_, " rate =", F @ n_ * dS, "m^3/s", " |F| =", np.linalg.norm(F), " angle =", np.degrees(np.arccos(F @ n_ / np.linalg.norm(F))))

print("§3 flux 계산 / computing flux")
fields = {"<x,y,z>": sp.Matrix([x, y, z]), "<y,x,z>": sp.Matrix([y, x, z]), "<0,0,1>": sp.Matrix([0, 0, 1]), "<-y,x,0>": sp.Matrix([-y, x, 0])}
for nm, Fv in fields.items():
    fs = sp.integrate(sp.simplify(on_sph(Fv).dot(Nsph)), (ph, 0, pi), (th, 0, 2 * pi))
    Par = sp.Matrix([r * sp.cos(th), r * sp.sin(th), 4 - r**2])
    Npar = sp.simplify(Par.diff(r).cross(Par.diff(th)))
    fp = sp.integrate(sp.simplify(Fv.subs({x: Par[0], y: Par[1], z: Par[2]}).dot(Npar)), (r, 0, 2), (th, 0, 2 * pi))
    print(f"  {nm}: unit sphere outward {sp.nsimplify(fs)} ≈ {float(fs):.4f} · paraboloid z=4-r² upward {sp.nsimplify(fp)} ≈ {float(fp):.4f}")
print("  paraboloid normal r_r x r_θ =", list(Npar), "(= r <2x, 2y, 1>)")

print("§4 Stokes: F = <-y, x, xz>")
F = sp.Matrix([-y, x, x * z]); cF = curl(F)
print("  curl F =", list(cF))
c_line = sp.integrate((F.subs({x: sp.cos(t), y: sp.sin(t), z: 0})).dot(sp.Matrix([-sp.sin(t), sp.cos(t), 0])), (t, 0, 2 * pi))
show("  boundary circulation (unit circle, z = 0)", c_line)
h = sp.symbols("h", real=True)
Cap = sp.Matrix([r * sp.cos(th), r * sp.sin(th), h * (1 - r**2)])
Ncap = Cap.diff(r).cross(Cap.diff(th))
flux_cap = sp.integrate(sp.expand(cF.subs({x: Cap[0], y: Cap[1], z: Cap[2]}).dot(Ncap)), (th, 0, 2 * pi), (r, 0, 1))
print("  cap z = h(1 - r²): flux of curl =", sp.simplify(flux_cap), "(for every h)")
hem = sp.integrate(sp.simplify(on_sph(cF).dot(Nsph)), (ph, 0, pi / 2), (th, 0, 2 * pi))
show("  upper hemisphere", hem)
print("  triangle (1,0,0),(0,1,0),(0,0,1), F = <z, x, y>")
F = sp.Matrix([z, x, y]); print("   curl =", list(curl(F)))
Vt = [sp.Matrix([1, 0, 0]), sp.Matrix([0, 1, 0]), sp.Matrix([0, 0, 1])]
tot = 0
for i in range(3):
    A_, B_ = Vt[i], Vt[(i + 1) % 3]
    R_ = A_ + t * (B_ - A_)
    seg = sp.integrate(F.subs({x: R_[0], y: R_[1], z: R_[2]}).dot(B_ - A_), (t, 0, 1))
    tot += seg; print("   edge", list(A_), "→", list(B_), "=", seg)
print("   line total =", tot, " surface: curl·<1,1,1> dA over the shadow triangle (area 1/2) =", 3 * sp.Rational(1, 2))

print("§5 Divergence: cube [-1,1]^3")
def cube_faces(F):
    out = {}
    for k, var in enumerate((x, y, z)):
        others = [w for w in (x, y, z) if w != var]
        plus = sp.integrate(F[k].subs(var, 1), (others[0], -1, 1), (others[1], -1, 1))
        minus = -sp.integrate(F[k].subs(var, -1), (others[0], -1, 1), (others[1], -1, 1))
        out[str(var)] = (plus, minus)
    return out
for nm, Fv in [("<x, y^2, z>", sp.Matrix([x, y**2, z])), ("<x,y,z>", sp.Matrix([x, y, z])), ("<-y,x,0>", sp.Matrix([-y, x, 0])), ("<x^2,0,0>", sp.Matrix([x**2, 0, 0]))]:
    fc = cube_faces(Fv); tot = sum(a + b for a, b in fc.values())
    vol = sp.integrate(div(Fv), (x, -1, 1), (y, -1, 1), (z, -1, 1))
    print(f"  {nm}: div = {div(Fv)}; faces (+,−): x {fc['x']}, y {fc['y']}, z {fc['z']}; total {tot}; ∭ div dV = {vol}")
for n in (2, 3, 4):
    print(f"  n = {n}: internal faces 3n²(n−1) = {3 * n * n * (n - 1)}")
show("unit sphere <x,y,z>: ∭ 3 dV", 3 * sp.Rational(4, 3) * pi)
G = sp.Matrix([x, y, z]) / (x**2 + y**2 + z**2)**sp.Rational(3, 2)
print("  point charge r/|r|^3: div =", sp.simplify(div(G)))
a = sp.symbols("a", positive=True)
fl = sp.integrate(sp.simplify(on_sph(G, a).dot(Nsph * a**2)), (ph, 0, pi), (th, 0, 2 * pi))
print("  flux through sphere radius a =", sp.simplify(fl))

print("§6 닫힌 곡면 위 curl의 flux / flux of a curl through a closed surface")
F = sp.Matrix([-y, x, x * z]); cF = curl(F)
show("  unit sphere, curl <-y,x,xz>", sp.integrate(sp.simplify(on_sph(cF).dot(Nsph)), (ph, 0, pi), (th, 0, 2 * pi)))
print("  div curl F =", sp.simplify(div(cF)))

print("문제 / problems")
show(" P1 ∬ (x²+y²) dS, unit sphere", sp.integrate(sp.simplify(on_sph(x**2 + y**2) * dS_sph), (ph, 0, pi), (th, 0, 2 * pi)))
show(" P2 flux <0,0,z> out of unit sphere", sp.integrate(sp.simplify(on_sph(sp.Matrix([0, 0, z])).dot(Nsph)), (ph, 0, pi), (th, 0, 2 * pi)))
show("    ∭ 1 dV", sp.Rational(4, 3) * pi)
Cyl = sp.Matrix([2 * sp.cos(th), 2 * sp.sin(th), z]); Ncyl = Cyl.diff(th).cross(Cyl.diff(z))
side = sp.integrate(sp.simplify(sp.Matrix([Cyl[0], Cyl[1], 0]).dot(Ncyl)), (th, 0, 2 * pi), (z, 0, 3))
print("    cylinder normal r_θ × r_z =", list(sp.simplify(Ncyl)), "(outward)")
show(" P3 flux <x,y,0> out of the side of x²+y²=4, 0≤z≤3", side)
show("    div 2 × volume 12π", 2 * 12 * pi)
show(" P4 curl <0,0,2> through disk radius 2", 2 * pi * 4)
show(" P6 flux <x,y,z> out of the closed cylinder r ≤ 2, 0 ≤ z ≤ 3: div 3 × volume 12π", 3 * 12 * pi)
show(" P5 flux <x³,y³,z³> out of unit sphere = ∭ 3ρ² dV", sp.integrate(3 * r**2 * r**2 * sp.sin(ph), (r, 0, 1), (ph, 0, pi), (th, 0, 2 * pi)))

print("시험 대비 / exam")
# E1: F = <z, x, y>, 포물면 z = 1 - x² - y² (z ≥ 0), 위쪽 / paraboloid z = 1 - x² - y² (z ≥ 0), upward
F = sp.Matrix([z, x, y]); cF = curl(F)
line = sp.integrate(F.subs({x: sp.cos(t), y: sp.sin(t), z: 0}).dot(sp.Matrix([-sp.sin(t), sp.cos(t), 0])), (t, 0, 2 * pi))
Par = sp.Matrix([r * sp.cos(th), r * sp.sin(th), 1 - r**2]); Np = Par.diff(r).cross(Par.diff(th))
surf = sp.integrate(sp.expand(cF.subs({x: Par[0], y: Par[1], z: Par[2]}).dot(Np)), (th, 0, 2 * pi), (r, 0, 1))
print(" E1 line =", line, " paraboloid =", surf, " flat disk = curl·k · π =", cF[2] * pi, " n dS =", list(sp.simplify(Np / r)), "r dr dθ")
# E2: F = <xy, yz, zx>, 단위 정육면체 [0,1]^3 / unit cube [0,1]^3
F = sp.Matrix([x * y, y * z, z * x])
print(" E2 div =", div(F), " ∭ =", sp.integrate(div(F), (x, 0, 1), (y, 0, 1), (z, 0, 1)), " face x=1 flux =", sp.integrate(F[0].subs(x, 1), (y, 0, 1), (z, 0, 1)))
# E3: F = <y², x², z + 3>, 포물면 z = 4 - x² - y² 위쪽, 바닥 원판으로 닫기 / paraboloid z = 4 - x² - y² upward, closed with the floor disk
F = sp.Matrix([y**2, x**2, z + 3])
vol = sp.integrate((4 - r**2) * r, (r, 0, 2), (th, 0, 2 * pi))
Par = sp.Matrix([r * sp.cos(th), r * sp.sin(th), 4 - r**2]); Np = Par.diff(r).cross(Par.diff(th))
direct = sp.integrate(sp.expand(F.subs({x: Par[0], y: Par[1], z: Par[2]}).dot(Np)), (th, 0, 2 * pi), (r, 0, 2))
disk = sp.integrate(-(F[2].subs(z, 0)) * r, (r, 0, 2), (th, 0, 2 * pi))
print(" E3 div =", div(F), " volume =", vol, " ∭ div =", vol * div(F), " disk (normal -k) =", disk, " paraboloid = ∭ - disk =", vol - disk, " direct =", direct, float(direct))
# E4: C = 평면 z = 2 + x와 원기둥 x² + y² = 1의 교선 / intersection of the plane z = 2 + x with the cylinder x² + y² = 1
F = sp.Matrix([y**2, x, z**2]); cF = curl(F)
Rc = sp.Matrix([sp.cos(t), sp.sin(t), 2 + sp.cos(t)])
line = sp.integrate(sp.simplify(F.subs({x: Rc[0], y: Rc[1], z: Rc[2]}).dot(Rc.diff(t))), (t, 0, 2 * pi))
surf = sp.integrate((cF.dot(sp.Matrix([-1, 0, 1]))).subs({x: r * sp.cos(th), y: r * sp.sin(th)}) * r, (r, 0, 1), (th, 0, 2 * pi))
print(" E4 curl =", list(cF), " line =", line, " surface =", surf)
# E5: 점전하 field / point-charge field
print(" E5 div r/|r|^3 = 0 (above); flux through any sphere around the origin = 4π =", float(4 * pi))
# E6: F = <xz, yz, xy>, 구 x² + y² + z² = 4 중 z ≥ 1 / the part of x² + y² + z² = 4 with z ≥ 1
F = sp.Matrix([x * z, y * z, x * y]); cF = curl(F)
Rc = sp.Matrix([sp.sqrt(3) * sp.cos(t), sp.sqrt(3) * sp.sin(t), 1])
line = sp.integrate(sp.simplify(F.subs({x: Rc[0], y: Rc[1], z: Rc[2]}).dot(Rc.diff(t))), (t, 0, 2 * pi))
print(" E6 curl =", list(cF), " boundary circle radius √3 at z = 1: line =", line, " flat disk: curl·k = ", cF[2])

print("MATLAB")
print(" M1 hemisphere mass ∬ z dS = π =", float(pi))
print(" M2 paraboloid flux <y,x,z> = 8π =", float(8 * pi))
print(" M3 cube <x, y², z>: faces 16, ∭ (2 + 2y) dV = 16")

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
from scipy.integrate import quad as _q
inner = _q(lambda r: np.sqrt(1 + 4 * r * r) * r, 0, 1)[0]
print(" s1 paraboloid inner", inner, (5 * np.sqrt(5) - 1) / 12, " area", 2 * np.pi * inner, np.pi / 6 * (5 * np.sqrt(5) - 1))
print(" s1 average height", np.pi / (2 * np.pi))
F = np.array([2, 0, 1]); n = np.array([0.6, 0, 0.8]); print(" s2 F·n", F @ n, " flux m³/s", F @ n * 3, " alpha deg", np.degrees(np.arccos(F @ n / np.linalg.norm(F))))
print(" s5 inner faces N=4:", 3 * 4**2 * 3, " boxes", 4**3)
gx, gy = -1, -1; print(" s4 triangle n dS", [-gx, -gy, 1], " 3·½ =", 3 * 0.5)
rho = lambda x, y, z: np.sqrt(x*x + y*y + z*z); h = 1e-6; x0 = (0.3, -0.7, 0.5)
d = sum(((np.array(x0) + h * e)[k] / rho(*(np.array(x0) + h * e))**3 - (np.array(x0) - h * e)[k] / rho(*(np.array(x0) - h * e))**3) / (2 * h) for k, e in enumerate(np.eye(3)))
print(" E5 div r/|r|^3 at", x0, round(d, 6))
