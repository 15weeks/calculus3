# 2장 (dot product와 cross product)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 2 (dot and cross products); the page's numbers come from here
# 실행 / run: python3 tools/ch02_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
deg = lambda r: float(np.degrees(r))
L = np.linalg.norm


def ang(a, b):
    return deg(np.arccos(np.dot(a, b) / (L(a) * L(b))))


print("§1 law of cosines → dot product: a = <3,1,0>, b = <1,2,2> (1장의 a, b / chapter 1's a, b)")
a, b = np.array([3, 1, 0]), np.array([1, 2, 2])
print("  a.b =", a @ b, " |a| = sqrt(10) =", L(a), " |b| =", L(b))
print("  cos theta =", (a @ b) / (L(a) * L(b)), " theta =", ang(a, b))
d = a - b
print("  a-b =", d, " |a-b|^2 =", d @ d, " law of cosines 10 + 9 - 2*5 =", 10 + 9 - 2 * 5)
print("  shadow of b on a = a.b/|a| =", (a @ b) / L(a), " foot point (a.b/|a|^2) a =", (a @ b) / (a @ a) * a)

print("§2 angles")
print("  <1,2,-1>.<3,-1,1> =", np.dot([1, 2, -1], [3, -1, 1]))
print("  cube diagonal vs edge:", ang([1, 1, 1], [1, 0, 0]), " vs face diagonal:", ang([1, 1, 1], [1, 1, 0]))

print("§3 projection of b = <1,2,2> onto a = <3,1,0>")
p = (a @ b) / (a @ a) * a
print("  comp =", (a @ b) / L(a), " proj =", p, " perp =", b - p, " perp.a =", (b - p) @ a)

print("§4 work")
print("  50 N at 30 deg, 10 m: W =", 50 * 10 * np.cos(np.radians(30)))
F, P, Q = np.array([3, 4, 5]), np.array([2, 1, 0]), np.array([4, 6, 2])
print("  F =", F, " D = Q-P =", Q - P, " W = F.D =", F @ (Q - P))

print("§5 cross product a x b (a = <3,1,0>, b = <1,2,2>)")
n = np.cross(a, b)
print("  a x b =", n, " |a x b| = sqrt(65) =", L(n), " |a||b| sin =", L(a) * L(b) * np.sin(np.radians(ang(a, b))))
print("  n.a =", n @ a, " n.b =", n @ b, " b x a =", np.cross(b, a))

print("§6 shadow areas: a = <2,1,-2>, b = <1,3,-2>")
a6, b6 = np.array([2, 1, -2]), np.array([1, 3, -2])
n6 = np.cross(a6, b6)
print("  a x b =", n6, " area =", L(n6), " area^2 =", n6 @ n6)
print("  xy shadow a1b2 - a2b1 =", a6[0] * b6[1] - a6[1] * b6[0], " yz shadow a2b3 - a3b2 =", a6[1] * b6[2] - a6[2] * b6[1], " zx shadow a3b1 - a1b3 =", a6[2] * b6[0] - a6[0] * b6[2])
print("  floor shadow by pieces: 3*4 - (1 + 1.5 + 1 + 1.5) (triangles) - 2*1 (rectangles) =", 12 - (1 + 1.5 + 1 + 1.5) - 2, " angle a,b =", ang(a6, b6))
a1, a2, a3, b1, b2, b3 = sp.symbols("a1 a2 a3 b1 b2 b3")
M = sp.Matrix([[sp.Symbol("i"), sp.Symbol("j"), sp.Symbol("k")], [a1, a2, a3], [b1, b2, b3]])
print("  determinant expansion:", sp.expand(M.det()))

print("§7 torque")
print("  0.25 m, 40 N at 60 deg: |tau| =", 0.25 * 40 * np.sin(np.radians(60)))
r, F7 = np.array([0.4, 0, 0]), np.array([0, 30, 40])
t = np.cross(r, F7)
print("  r =", r, " F =", F7, " |F| =", L(F7), " tau = r x F =", t, " |tau| =", L(t), " tau_z =", t[2])

print("§8 triple product")
a8, b8, c8 = np.array([1, 1, 2]), np.array([2, 0, 0]), np.array([1, 3, 0])
n8 = np.cross(b8, c8)
print("  b x c =", n8, " base =", L(n8), " height = a.n/|n| =", (a8 @ n8) / L(n8), " V = a.(b x c) =", a8 @ n8, " det =", np.linalg.det(np.array([a8, b8, c8])))
u, v, w = np.array([1, 2, 3]), np.array([2, 0, 1]), np.array([4, 4, 7])
print("  coplanar? det[u;v;w] =", round(np.linalg.det(np.array([u, v, w])), 10), " 2u+v =", 2 * u + v)

print("문제 / problems")
a, b = np.array([2, -1, 3]), np.array([1, 4, 2])
print(" P1 a.b =", a @ b, " |a| =", L(a), " |b| =", L(b), " cos =", (a @ b) / (L(a) * L(b)), " theta =", ang(a, b))
k = sp.Symbol("k")
print(" P2 k =", sp.solve(sp.Matrix([k, 2, -1]).dot(sp.Matrix([3, k, 4])), k))
a, b = np.array([2, 2, 1]), np.array([4, 1, 2])
p = (a @ b) / (a @ a) * a
print(" P3 a.b =", a @ b, " |a|^2 =", a @ a, " comp =", (a @ b) / L(a), " proj =", p, " perp =", b - p, " check =", (b - p) @ a)
print(" P4 W =", 20 * 15 * np.cos(np.radians(40)))
P, Q, R = np.array([1, 0, 1]), np.array([3, 2, 1]), np.array([1, 3, 4])
n = np.cross(Q - P, R - P)
print(" P5 PQ =", Q - P, " PR =", R - P, " n =", n, " |n| =", L(n), " area =", L(n) / 2)
n = np.cross([1, 1, 0], [0, 1, 1])
print(" P6 n =", n, " unit =", n / L(n))
A = np.array([[3, 0, 1], [0, 2, 1], [1, 1, 4]])
print(" P7 det =", np.linalg.det(A), " a.(b x c) =", A[0] @ np.cross(A[1], A[2]))

print("MATLAB")
a, b = np.array([2, -1, 3]), np.array([1, 4, 2])
print(" M1 dot =", a @ b, " acosd =", ang(a, b))
a, b = np.array([2, 2, 1]), np.array([4, 1, 2])
p = (a @ b) / (a @ a) * a
print(" M2 p =", p, " perp =", b - p, " dot(perp,a) =", (b - p) @ a)
P, Q, R = np.array([1, 0, 1]), np.array([3, 2, 1]), np.array([1, 3, 4])
n = np.cross(Q - P, R - P)
print(" M3 n =", n, " area =", L(n) / 2, " V =", abs(np.linalg.det(A)))

print("시험 대비 / exam")
P, Q, R = np.array([1, 2, 0]), np.array([3, 1, 2]), np.array([2, 4, 1])
u, w = Q - P, R - P
n = np.cross(u, w)
print(" E1 PQ =", u, " PR =", w, " dot =", u @ w, " |PQ| =", L(u), " |PR| =", L(w), " cos =", (u @ w) / (L(u) * L(w)), " angle =", ang(u, w))
print("    n = PQ x PR =", n, " |n| =", L(n), " area =", L(n) / 2, " unit normal =", n / L(n))
F, d = np.array([6, -3, 2]), np.array([2, 2, 1])
p = (F @ d) / (d @ d) * d
print(" E2 F.d =", F @ d, " |d| =", L(d), " comp =", (F @ d) / L(d), " proj =", p, " =", sp.Rational(8, 9) * sp.Matrix([2, 2, 1]).T, " perp =", F - p, " perp.d =", (F - p) @ d)
D = 9 * d / L(d)
print("    D (9 m along d) =", D, " W = F.D =", F @ D, " = comp*9 =", (F @ d) / L(d) * 9)
print(" E3 |a|=2,|b|=5,a.b=6: |axb|^2 =", 4 * 25 - 36, " |axb| =", np.sqrt(4 * 25 - 36), " cos =", 6 / 10, " theta =", deg(np.arccos(0.6)), " check 2*5*sin =", 10 * np.sin(np.arccos(0.6)))
k = sp.Symbol("k")
Mk = sp.Matrix([[1, 2, k], [0, 1, 3], [2, 1, 1]])
print(" E4 det =", sp.expand(Mk.det()), " coplanar k =", sp.solve(Mk.det(), k), " k=0 volume =", abs(Mk.det().subs(k, 0)))
r, F5 = np.array([0.2, 0.2, 0]), np.array([-30, 30, 0])
t5 = np.cross(r, F5)
print(" E5 tau =", t5, " |tau| =", L(t5), " |r| =", L(r), " |F| =", L(F5), " r.F =", r @ F5, " |r||F| =", L(r) * L(F5))
u, v = np.array([1, 1, 0]), np.array([1, -1, 2])
n = np.cross(u, v)
w = 3 * n / L(n)
print(" E6 u x v =", n, " |u x v| =", L(n), " w =", w, " |w| =", L(w), " V = w.(u x v) =", w @ n, " = 6 sqrt3 =", 6 * np.sqrt(3), " det =", np.linalg.det(np.array([u, v, w])))

# 학습자 검토 (2026-12-23) 때 고친 값 / values touched in the learner review (2026-12-23)
print("review")
print(" s1 shadow 5/√10 =", 5 / np.sqrt(10), " √10 × 5/√10 =", np.sqrt(10) * 5 / np.sqrt(10))
a_, b_ = np.array([3, 1, 0]), np.array([1, 2, 2]); th = np.arccos(a_ @ b_ / np.linalg.norm(a_) / np.linalg.norm(b_))
print(" s5 |a×b| =", np.linalg.norm(np.cross(a_, b_)), " |a||b| sin θ =", np.linalg.norm(a_) * np.linalg.norm(b_) * np.sin(th), " θ =", np.degrees(th))
a6, b6 = np.array([2, 1, -2]), np.array([1, 3, -2])
print(" s6 i-j+k expansion:", [1 * -2 - (-2) * 3, -(2 * -2 - (-2) * 1), 2 * 3 - 1 * 1], " cross:", np.cross(a6, b6))
print(" s7 τ = r×F:", np.cross([0.4, 0, 0], [0, 30, 40]), " 0.4·50 =", 0.4 * 50)
print(" E3 sin θ = √(1 − 0.6²) =", np.sqrt(1 - 0.36), " E5 0.2√2·30√2 =", 0.2 * np.sqrt(2) * 30 * np.sqrt(2))
print(" M3 det =", repr(np.linalg.det(np.array([[3, 0, 1], [0, 2, 1], [1, 1, 4]], float))))
