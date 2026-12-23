# 13장 (vector field와 선적분)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 13 (vector fields and line integrals); the page's numbers come from here
# 실행 / run: python3 tools/ch13_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

t, s, x, y, z = sp.symbols("t s x y z", real=True)


def line_int(F, r, a, b):
    # ∫ F(r(t)) · r'(t) dt (F는 x, y[, z]의 식 / F in x, y[, z])
    vars_ = (x, y, z)[:len(r)]
    sub = dict(zip(vars_, r))
    return sp.simplify(sp.integrate(sum(Fi.subs(sub) * sp.diff(ri, t) for Fi, ri in zip(F, r)), (t, a, b)))


def scal_int(f, r, a, b):
    # ∫ f(r(t)) |r'(t)| dt
    vars_ = (x, y, z)[:len(r)]
    sub = dict(zip(vars_, r))
    sp_ = sp.sqrt(sum(sp.diff(ri, t)**2 for ri in r))
    return sp.simplify(sp.integrate(sp.simplify(f.subs(sub) * sp_), (t, a, b)))


print("§1 회전 field / rotation F = ⟨−y, x⟩ at (1, 2):", (-2, 1), " F·r =", -2 * 1 + 1 * 2, " |F| =", np.sqrt(5), " |r| =", np.sqrt(5))
print("§1 gradient of f = x² − y² at (1, 1):", (2, -2))

print("§2 울타리 / fence: C quarter circle radius 2, f = 1 + xy")
rC = (2 * sp.cos(t), 2 * sp.sin(t))
val = scal_int(1 + x * y, rC, 0, sp.pi / 2)
print("  ∫ f ds =", val, "=", float(val), "  length =", float(scal_int(sp.Integer(1), rC, 0, sp.pi / 2)))
print("  max height f at t = π/4:", 1 + 2 * np.cos(np.pi / 4) * 2 * np.sin(np.pi / 4))
for n in (4, 8, 16):
    tm = (np.arange(n) + 0.5) * (np.pi / 2) / n
    ds = 2 * (np.pi / 2) / n
    print(f"  midpoint sum n = {n}: {np.sum((1 + 4 * np.cos(tm) * np.sin(tm)) * ds):.4f}")

print("§3 일 / work: straight move, F = ⟨3, 2⟩, d = ⟨4, 1⟩")
F0, d0 = np.array([3, 2]), np.array([4, 1])
print("  F·d =", F0 @ d0, " |F| =", np.linalg.norm(F0), " |d| =", np.linalg.norm(d0), " cos θ =", F0 @ d0 / np.linalg.norm(F0) / np.linalg.norm(d0), " |F|cos θ =", F0 @ d0 / np.linalg.norm(d0))
G = (-y, x)
print("  G = ⟨−y, x⟩ arc (2,0)→(0,2):", line_int(G, rC, 0, sp.pi / 2), "=", float(line_int(G, rC, 0, sp.pi / 2)))
seg = (2 - 2 * t, 2 * t)
print("  G segment (2,0)→(0,2):", line_int(G, seg, 0, 1))
print("  integrand on the arc:", sp.simplify(sum(Gi.subs({x: rC[0], y: rC[1]}) * sp.diff(ri, t) for Gi, ri in zip(G, rC))))
print("  integrand on the segment:", sp.simplify(sum(Gi.subs({x: seg[0], y: seg[1]}) * sp.diff(ri, t) for Gi, ri in zip(G, seg))))
H = (y, x)
print("  H = ⟨y, x⟩ = ∇(xy): arc", line_int(H, rC, 0, sp.pi / 2), " segment", line_int(H, seg, 0, 1))

print("§4 재매개화 / reparametrization t = (π/2)s²:")
rs = (2 * sp.cos(sp.pi / 2 * s**2), 2 * sp.sin(sp.pi / 2 * s**2))
integrand = sp.simplify(sum(Gi.subs({x: rs[0], y: rs[1]}) * sp.diff(ri, s) for Gi, ri in zip(G, rs)))
print("  integrand =", integrand, " ∫0^1 =", sp.integrate(integrand, (s, 0, 1)))
rrev = (2 * sp.cos(sp.pi / 2 - t), 2 * sp.sin(sp.pi / 2 - t))
print("  reversed:", line_int(G, rrev, 0, sp.pi / 2), " length either way:", float(sp.pi))

print("§5–6 conservative F = ⟨2xy + 1, x² + 2y⟩ = ∇(x²y + x + y²), A(0,0) → B(1,2)")
f = x**2 * y + x + y**2
F = (sp.diff(f, x), sp.diff(f, y))
print("  F =", F, " f(B) − f(A) =", f.subs({x: 1, y: 2}) - f.subs({x: 0, y: 0}))
paths = {"line (t, 2t)": (t, 2 * t), "parabola (t, 2t²)": (t, 2 * t**2)}
for k, rp in paths.items():
    print("  ", k, ": F →", line_int(F, rp, 0, 1), "  G = ⟨−y, x⟩ →", line_int(G, rp, 0, 1))
legs = line_int(F, (t, 0 * t), 0, 1) + line_int(F, (1 + 0 * t, t), 0, 2)
legsG = line_int(G, (t, 0 * t), 0, 1) + line_int(G, (1 + 0 * t, t), 0, 2)
print("   axes (0,0)→(1,0)→(1,2): F →", legs, "  G →", legsG)
print("  test: ∂P/∂y =", sp.diff(F[0], y), " ∂Q/∂x =", sp.diff(F[1], x), " | G: ∂P/∂y =", sp.diff(G[0], y), " ∂Q/∂x =", sp.diff(G[1], x))
print("  strip point t = 0.5 on the line: r =", (0.5, 1), " r' =", (1, 2), " ∇f =", tuple(e.subs({x: 0.5, y: 1}) for e in F),
      " ∇f·r' =", sum(e.subs({x: 0.5, y: 1}) * d for e, d in zip(F, (1, 2))))
h = sp.expand(f.subs({x: t, y: 2 * t}))
print("  height along the line f(r(t)) =", h, " derivative =", sp.diff(h, t), " at 0.5:", sp.diff(h, t).subs(t, sp.Rational(1, 2)))
print("  find potential: ∫ P dx =", sp.integrate(F[0], x), " then g'(y) = Q − ∂/∂y(...) =", sp.simplify(F[1] - sp.diff(sp.integrate(F[0], x), y)))
print("  closed loop G around unit circle:", line_int(G, (sp.cos(t), sp.sin(t)), 0, 2 * sp.pi))

print("문제 / problems")
print(" P1 at (3, 4): ⟨x, y⟩ =", (3, 4), " ⟨−y, x⟩ =", (-4, 3), " |.| = 5")
print(" P2 ∫(x + y) ds on (0,0)→(3,4):", scal_int(x + y, (3 * t, 4 * t), 0, 1))
Fp = (x**2, x * y)
print(" P3 F = ⟨x², xy⟩ on y = x² (0,0)→(1,1):", line_int(Fp, (t, t**2), 0, 1), "=", float(line_int(Fp, (t, t**2), 0, 1)))
print(" P4 same F on y = x:", line_int(Fp, (t, t), 0, 1), "=", float(line_int(Fp, (t, t), 0, 1)), " test ∂P/∂y =", sp.diff(Fp[0], y), " ∂Q/∂x =", sp.diff(Fp[1], x))
F3 = (-y, x, z)
W3 = line_int(F3, (sp.cos(t), sp.sin(t), t), 0, 2 * sp.pi)
print(" P5 helix F = ⟨−y, x, z⟩:", W3, "=", float(W3))
m3 = scal_int(z, (sp.cos(t), sp.sin(t), t), 0, 2 * sp.pi)
print(" P5b helix wire density z: mass =", m3, "=", float(m3))
fe = sp.exp(x * y) + y**2
Fe = (sp.diff(fe, x), sp.diff(fe, y))
print(" P6 F =", Fe, " f(1,2) − f(0,0) =", sp.simplify(fe.subs({x: 1, y: 2}) - fe.subs({x: 0, y: 0})), "=", float(fe.subs({x: 1, y: 2}) - fe.subs({x: 0, y: 0})))
print(" P7 ∮ G around the unit circle = 2π =", 2 * np.pi)

print("시험 대비 / exam")
fe1 = x * sp.exp(y) + x**2 + y**3
F1 = (sp.exp(y) + 2 * x, x * sp.exp(y) + 3 * y**2)
print(" E1 F = ∇f?", [sp.simplify(F1[0] - sp.diff(fe1, x)), sp.simplify(F1[1] - sp.diff(fe1, y))], " P_y =", sp.diff(F1[0], y), " Q_x =", sp.diff(F1[1], x))
print("    f(2,1) − f(0,0) =", fe1.subs({x: 2, y: 1}) - fe1.subs({x: 0, y: 0}), "=", float(fe1.subs({x: 2, y: 1})),
      "  direct along (2t², t⁵):", float(line_int(F1, (2 * t**2, t**5), 0, 1)))
F2 = (y, z, x)
W2a = line_int(F2, (t, t**2, t**3), 0, 1); W2b = line_int(F2, (t, t, t), 0, 1)
print(" E2 twisted cubic:", W2a, "=", float(W2a), "  segment:", W2b)
m3 = scal_int(y, (2 * sp.cos(t), 2 * sp.sin(t)), 0, sp.pi)
ybar = scal_int(y * y, (2 * sp.cos(t), 2 * sp.sin(t)), 0, sp.pi) / m3
print(" E3 semicircle r = 2, density y: mass =", m3, " ȳ =", sp.simplify(ybar), "=", float(ybar), " length =", float(scal_int(sp.Integer(1), (2 * sp.cos(t), 2 * sp.sin(t)), 0, sp.pi)))
P4, Q4 = -y / (x**2 + y**2), x / (x**2 + y**2)
print(" E4 P_y − Q_x =", sp.simplify(sp.diff(P4, y) - sp.diff(Q4, x)), " P_y =", sp.factor(sp.diff(P4, y)), " ∮ unit circle =", line_int((P4, Q4), (sp.cos(t), sp.sin(t)), 0, 2 * sp.pi))
F5 = (2 * x * y**3, 3 * x**2 * y**2)
print(" E5 parabola:", line_int(F5, (t, t**2), 0, 1), " f = x²y³:", [sp.simplify(F5[0] - sp.diff(x**2 * y**3, x)), sp.simplify(F5[1] - sp.diff(x**2 * y**3, y))],
      " triangle loop:", line_int(F5, (t, 0 * t), 0, 1) + line_int(F5, (1 + 0 * t, t), 0, 1) + line_int(F5, (1 - t, 1 - t), 0, 1))
F6 = (y, x**2)
W6 = line_int(F6, (2 * t, 4 * t), 0, 1); W6b = line_int(F6, (2 - 2 * t, 4 - 4 * t), 0, 1); W6c = line_int(F6, (2 * t**2, 4 * t**2), 0, 1)
S6 = scal_int(x, (2 * t, 4 * t), 0, 1); S6b = scal_int(x, (2 - 2 * t, 4 - 4 * t), 0, 1)
print(" E6 C1:", W6, "=", float(W6), " C2 (reversed):", W6b, " C3 (t²):", W6c, "  ∫x ds C1:", S6, "=", float(S6), " C2:", S6b)

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
from scipy.integrate import quad as _q
print(" s3 wind W =", _q(lambda t: 1 - 4 * t * t, 0, 1)[0], -1 / 3)
print(" s4 accel integrand at u = 0.5:", 4 * np.pi * 0.5, " area", _q(lambda u: 4 * np.pi * u, 0, 1)[0], 2 * np.pi)
G = lambda x, y: np.array([-y, x])
leg1 = _q(lambda x: G(x, 0) @ [1, 0], 0, 1)[0]; leg2 = _q(lambda y: G(1, y) @ [0, 1], 0, 2)[0]
print(" s5 G on (0,0)→(1,0)→(1,2):", leg1 + leg2, " other corner:", _q(lambda y: G(0, y) @ [0, 1], 0, 2)[0] + _q(lambda x: G(x, 2) @ [1, 0], 0, 1)[0])
print(" s10 P7 curl·area:", 2 * np.pi)
