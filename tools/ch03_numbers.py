# 3장 (직선과 평면)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 3 (lines and planes); the page's numbers come from here
# 실행 / run: python3 tools/ch03_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
L = np.linalg.norm
deg = lambda r: float(np.degrees(r))


def closest(P1, v1, P2, v2):
    # 두 직선에서 가장 가까운 두 점 / closest points of two lines
    w0 = P1 - P2
    a, b, c, d, e = v1 @ v1, v1 @ v2, v2 @ v2, v1 @ w0, v2 @ w0
    den = a * c - b * b
    t, s = (b * e - c * d) / den, (a * e - b * d) / den
    return t, s, P1 + t * v1, P2 + s * v2


print("§1 line through P0(1,0,2) with v = <2,1,-1>")
P0, v = np.array([1, 0, 2]), np.array([2, 1, -1])
for tv in (-1, 0, 1, 2):
    print("  t =", tv, " r =", P0 + tv * v)
print("  meets the xy-plane (z = 0) at t = 2 →", P0 + 2 * v)

print("§2 two lines")
P1, v1 = np.array([1, 0, 1]), np.array([2, 1, 0])
P2, v2 = np.array([2, 1, 3]), np.array([1, 0, -2])
t, s = sp.symbols("t s")
print("  intersect L1, L2:", sp.solve([1 + 2 * t - (2 + s), t - 1, 1 - (3 - 2 * s)], [t, s]), " point", P1 + 1 * v1)
print("  angle between L1, L2: cos =", (v1 @ v2) / (L(v1) * L(v2)), " theta =", deg(np.arccos((v1 @ v2) / (L(v1) * L(v2)))))
P3, v3 = np.array([0, 2, -1]), np.array([1, 0, 1])
m = np.cross(v1, v3)
print("  skew L1, L3: v1 x v3 =", m, " P3-P1 =", P3 - P1, " dot =", (P3 - P1) @ m, " distance =", abs((P3 - P1) @ m) / L(m))
tt, ss, Q1, Q2 = closest(P1, v1, P3, v3)
print("  closest points t, s =", tt, ss, " Q1 =", Q1, " Q2 =", Q2, " |Q1Q2| =", L(Q1 - Q2))
P4, v4 = np.array([0, 0, 3]), np.array([-4, -2, 0])
print("  parallel L4: v4 x v1 =", np.cross(v4, v1), " distance =", L(np.cross(P4 - P1, v1)) / L(v1))

print("§3 plane through P0(1,1,1) with n = <2,1,2>")
n, P0 = np.array([2, 1, 2]), np.array([1, 1, 1])
print("  d = n.P0 =", n @ P0, " |n| =", L(n), " distance from origin d/|n| =", (n @ P0) / L(n))

print("§4 plane through P(1,0,0), Q(0,2,0), R(0,0,3)")
P, Q, R = np.array([1, 0, 0]), np.array([0, 2, 0]), np.array([0, 0, 3])
n = np.cross(Q - P, R - P)
print("  PQ =", Q - P, " PR =", R - P, " n =", n, " d =", n @ P, " check Q, R:", n @ Q, n @ R)

print("§5 planes x+y+z = 1 and x-2y+3z = 1")
n1, n2 = np.array([1, 1, 1]), np.array([1, -2, 3])
c = (n1 @ n2) / (L(n1) * L(n2))
print("  n1.n2 =", n1 @ n2, " |n1| =", L(n1), " |n2| =", L(n2), " cos =", c, " theta =", deg(np.arccos(c)))
u = np.cross(n1, n2)
print("  direction n1 x n2 =", u, " point with z = 0:", np.linalg.solve([[1, 1], [1, -2]], [1, 1]))
for tv in (0, 1):
    p = np.array([1, 0, 0]) + tv * u
    print("   t =", tv, " p =", p, " checks:", n1 @ p, n2 @ p)

print("§6 distances")
n, d, P1 = np.array([1, 2, 2]), 4, np.array([2, 1, 3])
D = abs(n @ P1 - d) / L(n)
P0 = np.array([0, 1, 1])
print("  point (2,1,3) to x+2y+2z=4: |2+2+6-4|/3 =", D, " P0 on plane:", n @ P0, " b = P1-P0 =", P1 - P0, " n.b =", n @ (P1 - P0))
F = P1 - D * n / L(n)
print("  foot F =", F, " n.F =", n @ F)
Q, v = np.array([1, 3, 2]), np.array([1, 1, 1])
cr = np.cross(Q, v)
print("  point (1,3,2) to line t<1,1,1>: Q x v =", cr, " distance =", L(cr) / L(v), " foot =", (Q @ v) / (v @ v) * v)
print("  parallel planes x+2y+2z=4 and =13: distance =", abs(13 - 4) / 3)

print("문제 / problems")
A, B = np.array([2, -1, 3]), np.array([4, 0, 1])
v = B - A
print(" P1 v =", v, " z = 0 at t =", 3 / 2, " point", A + 1.5 * v)
Pa, va, Pb, vb = np.array([1, 2, 0]), np.array([1, -1, 2]), np.array([2, 0, 3]), np.array([2, 1, -1])
sol = sp.solve([1 + t - (2 + 2 * s), 2 - t - s], [t, s])
print(" P2 x, y equations give", sol, " z check: 2t =", 2 * sol[t], " vs 3 - s =", 3 - sol[s], " (y, z give t = s = 1: x 2 vs 4)")
m = np.cross(va, vb)
print("    va x vb =", m, " |m|^2 =", m @ m, " (Pb-Pa).m =", (Pb - Pa) @ m, " distance =", abs((Pb - Pa) @ m) / L(m))
print(" P3 2x + y - z: at (1,-2,3) →", 2 * 1 - 2 - 3)
A, B, C = np.array([1, 1, 0]), np.array([2, 0, 1]), np.array([0, 2, 2])
n = np.cross(B - A, C - A)
print(" P4 AB =", B - A, " AC =", C - A, " n =", n, " x+y at A,B,C:", A[0] + A[1], B[0] + B[1], C[0] + C[1])
n1, n2 = np.array([2, -1, 1]), np.array([1, 1, 2])
print(" P5 cos =", (n1 @ n2) / (L(n1) * L(n2)), " theta =", deg(np.arccos((n1 @ n2) / (L(n1) * L(n2)))), " n1 x n2 =", np.cross(n1, n2), " point:", np.linalg.solve([[2, -1], [1, 1]], [3, 1]))
print(" P6 distance =", abs(2 * 1 - 2 * 2 + 3 - 5) / 3)
P, v = np.array([2, -1, 1]), np.array([1, 2, -1])
print(" P7 t =", sp.solve((2 + t) + (-1 + 2 * t) + (1 - t) - 4, t), " point", P + 1 * v)
nn = np.array([1, 1, 1])
sphi = abs(v @ nn) / (L(v) * L(nn))
print("    sin(phi) =", sphi, " phi =", deg(np.arcsin(sphi)))

print("MATLAB")
P, Q, R = np.array([1, 0, 0]), np.array([0, 2, 0]), np.array([0, 0, 3])
n = np.cross(Q - P, R - P)
print(" M1 n =", n, " d =", n @ P)
n1, n2 = np.array([1, 1, 1]), np.array([1, -2, 3])
print(" M2 v =", np.cross(n1, n2), " p(z=0) =", np.linalg.solve(np.array([n1[:2], n2[:2]]), [1, 1]), " angle =", deg(np.arccos((n1 @ n2) / (L(n1) * L(n2)))))
print(" M3 D =", abs(np.array([1, 2, 2]) @ np.array([2, 1, 3]) - 4) / 3)
P1, v1, P2, v2 = np.array([1, 0, 1]), np.array([2, 1, 0]), np.array([0, 2, -1]), np.array([1, 0, 1])
m = np.cross(v1, v2)
print("    Dl =", abs((P2 - P1) @ m) / L(m))

print("시험 대비 / exam")
A, B, v = np.array([1, -1, 2]), np.array([2, 1, 0]), np.array([1, -1, 3])
n = np.cross(B - A, v)
print(" E1 AB =", B - A, " n = AB x v =", n, " d = n.A =", n @ A, " checks B, B+v:", n @ B, n @ (B + v), " z-axis: z =", (n @ A) / n[2])
P1, v1, P2, v2 = np.array([1, 1, 0]), np.array([2, -1, 1]), np.array([2, -1, 0]), np.array([1, 1, 1])
print(" E2", sp.solve([1 + 2 * t - (2 + s), 1 - t - (-1 + s), t - s], [t, s]), " point", P1 + 1 * v1)
c = abs(v1 @ v2) / (L(v1) * L(v2))
m = np.cross(v1, v2)
print("    cos =", c, " angle =", deg(np.arccos(c)), " n = v1 x v2 =", m, " d =", m @ np.array([3, 0, 1]), " checks P1, P2:", m @ P1, m @ P2)
P1, v1, P2, v2 = np.array([0, 0, 0]), np.array([1, 1, 0]), np.array([1, 0, 3]), np.array([0, 1, 1])
print(" E3 x,y equations:", sp.solve([t - 1, t - s], [t, s]), " z: 0 vs 3 + s =", 3 + 1)
m = np.cross(v1, v2)
print("    n = v1 x v2 =", m, " (P2-P1).n =", (P2 - P1) @ m, " |n| =", L(m), " distance =", abs((P2 - P1) @ m) / L(m), " planes d1 =", m @ P1, " d2 =", m @ P2)
n1, n2 = np.array([2, -1, 2]), np.array([1, 2, -2])
u = np.cross(n1, n2)
c = abs(n1 @ n2) / (L(n1) * L(n2))
print(" E4 n1.n2 =", n1 @ n2, " cos =", c, " angle =", deg(np.arccos(c)), " u =", u, " point z=0:", np.linalg.solve([[2, -1], [1, 2]], [1, 3]), " t=1:", np.array([1, 1, 0]) + u, " checks:", n1 @ (np.array([1, 1, 0]) + u), n2 @ (np.array([1, 1, 0]) + u))
n, d, P = np.array([1, 2, -2]), 4, np.array([3, 1, -2])
k = (n @ P - d) / (n @ n)
F, Pr = P - k * n, P - 2 * k * n
print(" E5 n.P - d =", n @ P - d, " D =", abs(n @ P - d) / L(n), " foot =", F, " =", [sp.Rational(22, 9), sp.Rational(-1, 9), sp.Rational(-8, 9)], " n.F =", n @ F, " reflection =", Pr, " =", [sp.Rational(17, 9), sp.Rational(-11, 9), sp.Rational(2, 9)])
P, v = np.array([2, -1, 1]), np.array([1, 2, -1])
print(" E6a 3x - y + z along the line:", sp.expand(3 * (2 + t) - (-1 + 2 * t) + (1 - t)), " n.v =", np.array([3, -1, 1]) @ v)
n2 = np.array([1, -1, -1])
print(" E6b n2.v =", n2 @ v, " n2.P =", n2 @ P, " distance =", abs(n2 @ P) / L(n2))
nn = np.array([1, 1, 1])
print(" E6c sin(phi) =", abs(v @ nn) / (L(v) * L(nn)), " phi =", deg(np.arcsin(abs(v @ nn) / (L(v) * L(nn)))))

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
L1P, L1v, L3P, L3v = np.array([1, 0, 1]), np.array([2, 1, 0]), np.array([0, 2, -1]), np.array([1, 0, 1])
A_, B_ = L1P + 1 * L1v, L3P + 2.5 * L3v
print(" s2 closest points", A_, B_, " joining", B_ - A_, " v1×v3", np.cross(L1v, L3v), " dist", np.linalg.norm(B_ - A_), 3 / np.sqrt(6))
print(" s2 v1·v2 =", L1v @ np.array([1, 0, -2]), " |v1|,|v2| =", np.linalg.norm(L1v), np.linalg.norm([1, 0, -2]))
n6 = np.array([1, 2, 2]); P1 = np.array([2, 1, 3])
print(" s6 foot P1 − (n·P1 − d)/|n|² n =", P1 - (n6 @ P1 - 4) / 9 * n6, " n·w =", n6 @ (P1 - np.array([0, 1, 1])))
Q = np.array([1, 3, 2]); v = np.array([1, 1, 1]); print(" s6 projection of Q on v =", (Q @ v) / (v @ v) * v, " (4,0,0) → 2nd plane:", abs(4 - 13) / 3)
print(" P2 (r2 − r1)·(v1×v2) =", np.array([1, -2, 3]) @ np.cross([1, -1, 2], [2, 1, -1]), np.cross([1, -1, 2], [2, 1, -1]))
nE = np.array([1, 2, -2]); PE = np.array([3, 1, -2]); print(" E5 foot", PE - 5 / 9 * nE, " reflection", PE - 10 / 9 * nE)
vL = np.array([1, 2, -1]); nL = np.array([1, 1, 1]); al = np.degrees(np.arccos(abs(vL @ nL) / np.linalg.norm(vL) / np.linalg.norm(nL)))
print(" E6 α =", al, " φ = 90° − α =", 90 - al)
