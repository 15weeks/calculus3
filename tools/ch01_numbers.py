# 1장 (공간과 vector)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 1 (space and vectors); the page's numbers come from here
# 실행 / run: python3 tools/ch01_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
x, y, z = sp.symbols("x y z", real=True)

print("§1 점 / point P(2, 3, 4)")
P = np.array([2, 3, 4])
print("  shadows xy, yz, xz:", [2, 3, 0], [0, 3, 4], [2, 0, 4])
print("  distance to z-axis = sqrt(x^2+y^2) =", np.hypot(2, 3), " to xy-plane =", 4)

print("§2 거리 / distance P1(1, 0, -1) → P2(3, 3, 5)")
P1, P2 = np.array([1, 0, -1]), np.array([3, 3, 5])
d = P2 - P1
print("  delta =", d, " floor diagonal sqrt(13) =", np.hypot(d[0], d[1]), " distance =", np.linalg.norm(d))
print("§2 구 / sphere x^2+y^2+z^2-2x+4y-6z=2")
e = x**2 + y**2 + z**2 - 2*x + 4*y - 6*z - 2
print("  check (x-1)^2+(y+2)^2+(z-3)^2-16 =", sp.expand((x - 1)**2 + (y + 2)**2 + (z - 3)**2 - 16 - e))

print("§3 구와 평면 / sphere x^2+y^2+z^2=25 cut by z=3 → circle radius", np.sqrt(25 - 9))

print("§4 vector PQ: P(1,2,0) → Q(4,3,2)")
P, Q = np.array([1, 2, 0]), np.array([4, 3, 2])
v = Q - P
print("  PQ =", v, " length sqrt(14) =", np.linalg.norm(v))

print("§5 a = <3,1,0>, b = <1,2,2>")
a, b = np.array([3, 1, 0]), np.array([1, 2, 2])
print("  a+b =", a + b, " 2a-b =", 2 * a - b, " |a| =", np.linalg.norm(a), " |b| =", np.linalg.norm(b), " |a+b| =", np.linalg.norm(a + b))

print("§6 v = <2,-1,2>")
v = np.array([2, -1, 2])
u = v / np.linalg.norm(v)
print("  |v| =", np.linalg.norm(v), " u =", u, " 10u =", 10 * u)
ang = np.degrees(np.arccos(u))
print("  direction angles (deg) =", ang)

print("§7 세 cable / three cables, W = 80 N, anchors A(-2,-1,2) B(2,-1,2) C(1,2,2)")
A, B, C = np.array([-2, -1, 2]), np.array([2, -1, 2]), np.array([1, 2, 2])
U = np.column_stack([A / np.linalg.norm(A), B / np.linalg.norm(B), C / np.linalg.norm(C)])
T = np.linalg.solve(U, [0, 0, 80])
print("  tensions TA, TB, TC =", T, " sum =", T.sum())
print("  force vectors:", [list(np.round(T[i] * U[:, i], 4)) for i in range(3)])
print("  closing check:", U @ T - [0, 0, 80])

print("문제 / problems")
print(" P1 point (3,-2,5): to xz-plane |y| = 2, to z-axis sqrt(13) =", np.hypot(3, -2))
print(" P2 distance (2,-1,4)→(-1,3,16):", np.linalg.norm(np.array([-1, 3, 16]) - [2, -1, 4]))
e = x**2 + y**2 + z**2 + 6*x - 4*z - 3
print(" P3 check (x+3)^2+y^2+(z-2)^2-16 - e =", sp.expand((x + 3)**2 + y**2 + (z - 2)**2 - 16 - e), " xy-plane circle r = sqrt(12) =", np.sqrt(12))
P, Q = np.array([1, 0, 2]), np.array([3, 4, 6])
w = Q - P
print(" P4 PQ =", w, " length", np.linalg.norm(w), " unit", w / np.linalg.norm(w), " midpoint", (P + Q) / 2)
a, b = np.array([1, -2, 2]), np.array([3, 0, -4])
print(" P5 |a|, |b| =", np.linalg.norm(a), np.linalg.norm(b), " a+b =", a + b, " 3a-2b =", 3 * a - 2 * b, " b unit =", b / np.linalg.norm(b))
F1, F2 = np.array([3, -1, 4]), np.array([-5, 2, 1])
F3 = -(F1 + F2)
print(" P6 F3 =", F3, " |F3| =", np.linalg.norm(F3))
print(" P7 u = <2,-4,6> = -2 * <-1,2,-3>:", np.array([2, -4, 6]) / np.array([-1, 2, -3]))

print("시험 대비 / exam")
A, B = np.array([1, -2, 3]), np.array([5, 4, -1])
M = (A + B) / 2; r2 = np.sum((B - A) ** 2) / 4
print(" E1 center", M, " |AB|^2 =", np.sum((B - A) ** 2), " r^2 =", r2, " r =", np.sqrt(r2))
print("    xz-plane circle r^2 =", r2 - M[1] ** 2, " r =", np.sqrt(r2 - M[1] ** 2))
zz = sp.solve(sp.Eq((0 - 3)**2 + (0 - 1)**2 + (z - 1)**2, 17), z)
print("    z-axis hits z =", zz, [float(v) for v in zz])
P, Q = np.array([2, -1, 0]), np.array([4, 3, 4])
v = Q - P; L = np.linalg.norm(v); u = v / L
print(" E2 PQ", v, "|PQ|", L, " u", u, " R = P + PQ/4 =", P + v / 4, " 9(-u) =", -9 * u)
print(" E3 can volume 20*pi =", 20 * np.pi)
T1 = sp.nsimplify(100) / (sp.sin(sp.pi / 6) + sp.cos(sp.pi / 6) * sp.tan(sp.pi / 4))
T2 = T1 * sp.cos(sp.pi / 6) / sp.cos(sp.pi / 4)
print(" E4 T1 =", sp.nsimplify(sp.simplify(T1)), float(T1), " T2 =", sp.simplify(T2), float(T2))
print("    check x:", float(-T1 * sp.cos(sp.pi / 6) + T2 * sp.cos(sp.pi / 4)), " y:", float(T1 * sp.sin(sp.pi / 6) + T2 * sp.sin(sp.pi / 4)))
A, B, C = np.array([1, 1, 1]), np.array([3, 2, 3]), np.array([2, -1, 1])
ab, ac, bc = [np.sum((q - p) ** 2) for p, q in ((A, B), (A, C), (B, C))]
print(" E5 |AB|^2, |AC|^2, |BC|^2 =", ab, ac, bc, " right at A:", ab + ac == bc, " area =", 0.5 * np.sqrt(ab) * np.sqrt(ac))
e = sp.expand((x - 1)**2 + y**2 + (z - 2)**2 - ((x - 3)**2 + (y - 4)**2 + z**2))
print(" E6 equidistant:", e, "= 0 → divide by 4:", sp.simplify(e / 4), " midpoint check:", 2 + 2 * 2 - 1)

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
print(" s1 lifted floor segment |(2,3,0)-(0,0,0)| =", np.hypot(2, 3), " P1:", np.hypot(3, -2))
x_, y_, z_ = sp.symbols("x_ y_ z_")
print(" E1(c) z = 1 ± √7 =", [float(1 + sp.sqrt(7)), float(1 - sp.sqrt(7))], " r^2 = (|AB|/2)^2 =", (np.sqrt(68) / 2) ** 2)
T1e = 100 * (sp.sqrt(3) - 1); T2e = T1e * sp.sqrt(3) / sp.sqrt(2)
print(" E4 T2 = T1√3/√2 = 50√2(3−√3) = 150√2 − 50√6:", sp.simplify(T2e - 50 * sp.sqrt(2) * (3 - sp.sqrt(3))) == 0,
      sp.simplify(T2e - (150 * sp.sqrt(2) - 50 * sp.sqrt(6))) == 0, float(T2e))
for Cc in ([1, 2, 2], [-1, -2, 2]):
    U = np.array([[-2, -1, 2], [2, -1, 2], Cc], float).T / 3
    print(" M3 C =", Cc, " T =", np.round(np.linalg.solve(U, [0, 0, 80]), 6))
print(" s6 beta = arccos(-1/3) =", np.degrees(np.arccos(-1 / 3)), "(0°–180°)")
