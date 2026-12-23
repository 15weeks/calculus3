/* MATH241 Calculus III 15장 계획. 차례 page, 왼쪽 메뉴, wiki 장 page (tools/study_import.py)가 모두 이 파일 하나에서 나온다
   MATH241 Calculus III 15-chapter plan. The home pages, the left menu and the wiki chapter pages (tools/study_import.py) all come from this one file
   주제 출처: UMD MATH 241 강의 소개 page의 Topics (by chapter) XI–XV. 더 읽기: OpenStax Calculus Volume 3 (Strang, Herman; CC BY-NC-SA) 절 번호
   Topic source: the "Topics (by chapter)" XI–XV on UMD's MATH 241 course page. Further reading: OpenStax Calculus Volume 3 (Strang, Herman; CC BY-NC-SA) section numbers */
"use strict";

/* Part: 차례 page 지도의 열. "|"는 줄바꿈 / Parts: the columns of the home-page map. "|" is a line break */
const C3_PARTS = [
  { ko: "Part I|공간과 vector (XI)", en: "Part I|Space and vectors (XI)", ch: [1, 2, 3] },
  { ko: "Part II|공간 곡선 (XII)", en: "Part II|Curves in space (XII)", ch: [4, 5] },
  { ko: "Part III|Partial derivative (XIII)", en: "Part III|Partial derivatives (XIII)", ch: [6, 7, 8, 9] },
  { ko: "Part IV|Multiple integral (XIV)", en: "Part IV|Multiple integrals (XIV)", ch: [10, 11, 12] },
  { ko: "Part V|Vector 해석 (XV)", en: "Part V|Vector calculus (XV)", ch: [13, 14, 15] }
];

/* 장마다: file (언어 표시 없는 이름), name (짧은 장 이름), week, topic, goal, lab (MATLAB 실습), ref (더 읽기 + UMD 주제), sections, figures, src (UMD 주제 줄)
   Per chapter: file (base name), name (short), week, topic, goal, lab (MATLAB practice), ref (further reading + UMD topic), sections, figures, src (UMD topic line)
   절과 그림은 [한글, 영어] 짝 / sections and figures are [Korean, English] pairs */
const C3_PLAN = [
  {
    n: 1, file: "ch01-space-vectors", ready: true, week: 1,
    name: { ko: "공간과 vector", en: "Space and Vectors" },
    topic: { ko: "3차원 좌표, 거리 공식, 구와 원기둥, vector의 component·덧셈·scalar 곱, 길이와 unit vector, 힘의 equilibrium", en: "3D coordinates, the distance formula, spheres and cylinders, vector components, addition and scalar multiples, length and unit vectors, forces in equilibrium" },
    goal: { ko: "점 하나를 세 번 걸어서 찾아가는 것에서 시작해, 거리 공식과 vector 연산이 모두 'component마다 따로'라는 한 생각에서 나온다는 것을 그림으로 본다.", en: "Starting from reaching a point in three walks, see in pictures that the distance formula and every vector operation come from one idea: handle each component separately." },
    lab: { ko: "MATLAB: plot3·quiver3로 점과 vector 그리기, norm과 unit vector, 세 cable tension을 연립방정식으로", en: "MATLAB: points and vectors with plot3 and quiver3, norm and unit vectors, three cable tensions as a linear system" },
    ref: { ko: "OpenStax Calculus Vol. 3 §2.1–2.2 · UMD 주제 XI (Cartesian coordinates of space, Vectors)", en: "OpenStax Calculus Vol. 3 §2.1–2.2 · UMD topic XI (Cartesian coordinates of space, Vectors)" },
    sections: [
      ["3차원 좌표: 세 번 걸어 점 찾기", "3D coordinates: three walks to a point"],
      ["거리 공식: 피타고라스 두 번", "The distance formula: Pythagoras twice"],
      ["방정식 하나 = 곡면 하나", "One equation, one surface"],
      ["vector: 화살표와 component", "Vectors: arrows and components"],
      ["덧셈과 scalar 곱", "Addition and scalar multiples"],
      ["길이, unit vector, i·j·k", "Length, unit vectors, i, j, k"],
      ["응용: 힘의 equilibrium", "Application: forces in equilibrium"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["점 끌기: x, y, z 세 걸음과 세 좌표평면의 그림자", "Drag a point: the three walks in x, y, z and its shadows on the coordinate planes"],
      ["거리 공식 유도 띠 (바닥 대각선 → 높이 → 3D 대각선)", "Distance-formula derivation strip (floor diagonal → height → space diagonal)"],
      ["방정식 → 곡면: 평면, 원기둥, 구 (slider)", "Equation → surface: planes, cylinders, spheres (sliders)"],
      ["두 점이 정하는 vector와 원점으로 옮긴 같은 vector", "The vector between two points and the same vector moved to the origin"],
      ["덧셈 유도 띠: component끼리 더하는 이유", "Addition derivation strip: why components add"],
      ["평행사변형과 scalar 곱, s a + t b가 덮는 평면", "Parallelogram and scalar multiples; the plane covered by s a + t b"],
      ["Component 상자와 unit sphere 위의 unit vector", "Component box and the unit vector on the unit sphere"],
      ["세 cable에 매단 무게: 힘 다각형이 닫힌다", "A weight on three cables: the force polygon closes"]
    ],
    src: ["UMD MATH 241 XI: Cartesian coordinates of space · Vectors"]
  },
  {
    n: 2, file: "ch02-dot-cross", ready: true, week: 2,
    name: { ko: "Dot·cross product", en: "Dot and Cross Products" },
    topic: { ko: "dot product의 두 정의와 cosine 법칙, 각과 orthogonality, projection, 일, cross product의 넓이와 방향, determinant 계산, torque, 세 vector의 부피", en: "The two definitions of the dot product and the law of cosines, angles and orthogonality, projections, work, the cross product's area and direction, the determinant formula, torque, the volume of three vectors" },
    goal: { ko: "dot product는 '얼마나 같은 방향인가', cross product는 '얼마나 다른 방향이고 어느 쪽인가'를 재는 도구임을, 두 공식이 왜 같은지 그림으로 유도하며 익힌다.", en: "Learn the dot product as 'how much in the same direction' and the cross product as 'how much across, and which way', deriving in pictures why each pair of formulas agrees." },
    lab: { ko: "MATLAB: dot, cross, 각도, projection, det로 부피", en: "MATLAB: dot, cross, angles, projections, volume with det" },
    ref: { ko: "OpenStax Calculus Vol. 3 §2.3–2.4 · UMD 주제 XI (Dot and cross product)", en: "OpenStax Calculus Vol. 3 §2.3–2.4 · UMD topic XI (Dot and cross product)" },
    sections: [
      ["dot product: 두 정의가 같은 이유", "The dot product: why two definitions agree"],
      ["각과 orthogonality", "Angles and orthogonality"],
      ["Projection과 component 분해", "Projections and decomposition"],
      ["일 (work)", "Work"],
      ["cross product: 넓이와 방향", "The cross product: area and direction"],
      ["Component로 계산: 그림자 넓이", "Computing with components: shadow areas"],
      ["torque", "Torque"],
      ["세 vector의 부피 (triple product)", "The volume of three vectors (triple product)"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["cosine 법칙에서 dot product로 유도 띠", "Derivation strip: from the law of cosines to the dot product"],
      ["두 vector 끌기: 각, dot product의 부호, 그림자", "Drag two vectors: angle, sign of the dot product, the shadow"],
      ["Projection과 수직 component 분해", "Projection and the perpendicular part"],
      ["cross product 평행사변형과 오른손 normal (3D)", "Cross-product parallelogram and right-hand normal (3D)"],
      ["Component = 세 좌표평면 위 그림자의 넓이", "Components = areas of the shadows on the three coordinate planes"],
      ["spanner의 torque", "Torque on a wrench"],
      ["Parallelepiped 부피와 부호", "Parallelepiped volume and its sign"]
    ],
    src: ["UMD MATH 241 XI: Dot and cross product"]
  },
  {
    n: 3, file: "ch03-lines-planes", ready: true, week: 3,
    name: { ko: "직선과 평면", en: "Lines and Planes" },
    topic: { ko: "직선의 vector·매개·symmetric equations, 평행·교차·꼬인 직선, normal로 정하는 평면, 세 점의 평면, 두 평면의 각과 line of intersection, 점·직선·평면 사이 거리", en: "Vector, parametric and symmetric equations of a line, parallel, intersecting and skew lines, planes from a normal, the plane through three points, angles and intersection lines of planes, distances between points, lines and planes" },
    goal: { ko: "직선 = 점 + 방향, 평면 = 점 + normal이라는 두 그림만으로 모든 방정식과 거리 공식을 끌어낸다.", en: "Derive every equation and distance formula from two pictures: a line is a point plus a direction, a plane is a point plus a normal." },
    lab: { ko: "MATLAB: 직선과 평면 그리기, line of intersection, 거리 계산", en: "MATLAB: drawing lines and planes, intersection lines, distances" },
    ref: { ko: "OpenStax Calculus Vol. 3 §2.5 · UMD 주제 XI (Lines, Planes)", en: "OpenStax Calculus Vol. 3 §2.5 · UMD topic XI (Lines, Planes)" },
    sections: [
      ["직선: 점 + 방향", "Lines: a point plus a direction"],
      ["두 직선: 평행, 교차, 꼬임", "Two lines: parallel, intersecting, skew"],
      ["평면: 점 + normal", "Planes: a point plus a normal"],
      ["세 점이 정하는 평면", "The plane through three points"],
      ["두 평면: 각과 line of intersection", "Two planes: angle and intersection line"],
      ["거리: 점·직선·평면", "Distances: points, lines, planes"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["t를 움직이면 r₀ + t v가 직선을 그린다", "Moving t traces the line r₀ + t v"],
      ["두 직선 분류와 가장 가까운 두 점", "Classifying two lines and their closest points"],
      ["평면 유도 띠: n과 수직인 모든 vector", "Plane derivation strip: every vector perpendicular to n"],
      ["세 점 끌기 → 평면과 normal", "Drag three points → the plane and its normal"],
      ["두 평면의 line of intersection과 사이각", "Intersection line and angle of two planes"],
      ["점과 평면 사이 거리 = n 방향 그림자", "Point-to-plane distance = the shadow along n"]
    ],
    src: ["UMD MATH 241 XI: Lines · Planes"]
  },
  {
    n: 4, file: "ch04-vector-functions", ready: true, week: 4,
    name: { ko: "Vector 함수와 운동", en: "Vector Functions and Motion" },
    topic: { ko: "공간 곡선과 vector 함수, limit과 연속, derivative = tangent vector, derivative 규칙, integral, 속도·속력·가속도, projectile motion", en: "Space curves and vector-valued functions, limits and continuity, the derivative as a tangent vector, differentiation rules, integrals, velocity, speed and acceleration, projectile motion" },
    goal: { ko: "곡선을 '시간마다 위치를 주는 함수'로 보고, secant vector가 tangent vector로 줄어드는 그림에서 derivative를 다시 만든다.", en: "See a curve as a function that gives a position at each time, and rebuild the derivative from the picture of secant vectors shrinking to a tangent vector." },
    lab: { ko: "MATLAB: fplot3로 곡선, 수치 derivative와 tangent, projectile trajectory", en: "MATLAB: curves with fplot3, numerical derivatives and tangents, projectile paths" },
    ref: { ko: "OpenStax Calculus Vol. 3 §3.1, 3.2, 3.4 · UMD 주제 XII (Vector-valued functions, Tangents)", en: "OpenStax Calculus Vol. 3 §3.1, 3.2, 3.4 · UMD topic XII (Vector-valued functions, Tangents)" },
    sections: [
      ["vector 함수 = 움직이는 점의 길", "Vector functions: the path of a moving point"],
      ["Limit과 연속: component마다", "Limits and continuity, component by component"],
      ["Derivative = tangent vector", "The derivative is a tangent vector"],
      ["Derivative 규칙", "Differentiation rules"],
      ["Integral: 속도에서 위치로", "Integrals: from velocity to position"],
      ["속도, 속력, 가속도", "Velocity, speed, acceleration"],
      ["Projectile motion", "Projectile motion"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["곡선 tracker: t slider와 x(t), y(t), z(t) 그래프", "Curve tracer: t slider with the x(t), y(t), z(t) graphs"],
      ["유도 띠: secant vector가 tangent vector가 될 때까지", "Derivation strip: secant vectors becoming the tangent vector"],
      ["helix 위의 속도와 가속도 (animation)", "Velocity and acceleration on a helix (animation)"],
      ["길이가 일정한 r(t)는 r′(t)와 수직", "A constant-length r(t) is perpendicular to r′(t)"],
      ["projectile: 각도와 속력 slider", "Projectile: angle and speed sliders"]
    ],
    src: ["UMD MATH 241 XII: Vector-valued functions · Tangents"]
  },
  {
    n: 5, file: "ch05-arc-curvature", ready: true, week: 5,
    name: { ko: "Arc length와 curvature", en: "Arc Length and Curvature" },
    topic: { ko: "Arc length와 arc length parametrization, unit tangent T, curvature κ와 osculating circle, normal N과 binormal B (TNB), 가속도의 tangent line·normal component", en: "Arc length and arc-length parametrization, the unit tangent T, curvature κ and the osculating circle, the normal N and binormal B (TNB), tangential and normal components of acceleration" },
    goal: { ko: "곡선이 '얼마나 길고, 얼마나 빨리 휘는가'를 T가 도는 빠르기로 정의하고, 차를 몰 때 느끼는 두 가속도로 이어 본다.", en: "Define how long a curve is and how fast it bends through the turning rate of T, and connect it to the two accelerations you feel when driving." },
    lab: { ko: "MATLAB: integral로 arc length, curvature 계산과 osculating circle 그리기", en: "MATLAB: arc length with integral, computing curvature and drawing the osculating circle" },
    ref: { ko: "OpenStax Calculus Vol. 3 §3.3–3.4 · UMD 주제 XII (Tangents, Normals, Curvature)", en: "OpenStax Calculus Vol. 3 §3.3–3.4 · UMD topic XII (Tangents, Normals, Curvature)" },
    sections: [
      ["Arc length: 작은 조각 더하기", "Arc length: adding small pieces"],
      ["Arc length로 parametrization", "Parametrizing by arc length"],
      ["unit tangent T", "The unit tangent T"],
      ["curvature: T가 도는 빠르기", "Curvature: how fast T turns"],
      ["normal N, binormal B, TNB frame", "Normal N, binormal B and the TNB frame"],
      ["가속도의 tangential·normal component", "Tangential and normal components of acceleration"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["유도 띠: 꺾은선 길이 → integral", "Derivation strip: polygon length → integral"],
      ["곡선 위를 미끄러지는 osculating circle", "The osculating circle sliding along a curve"],
      ["κ = |r′ × r″| / |r′|³ 유도 띠", "Derivation strip for κ = |r′ × r″| / |r′|³"],
      ["helix를 따라 움직이는 TNB frame (animation)", "The TNB frame moving along a helix (animation)"],
      ["굽은 길의 차: a = a_T T + a_N N", "A car on a curved road: a = a_T T + a_N N"]
    ],
    src: ["UMD MATH 241 XII: Tangents · Normals · Curvature"]
  },
  {
    n: 6, file: "ch06-multivariable-functions", ready: true, week: 6,
    name: { ko: "다변수 함수와 quadric surface", en: "Functions of Several Variables" },
    topic: { ko: "두·세 변수 함수, 그래프 곡면, level curve와 contour map, level surface, quadric surface 6가지와 trace, limit과 연속 (길마다 다른 limit)", en: "Functions of two and three variables, graphs as surfaces, level curves and contour maps, level surfaces, the six quadric surfaces and their traces, limits and continuity (limits that depend on the path)" },
    goal: { ko: "곡면을 높이 지도 (contour map)와 오가며 읽고, 단면 (trace)으로 quadric surface를 알아본다.", en: "Read a surface back and forth with its height map (contour map) and recognize quadric surfaces from their cross-sections (traces)." },
    lab: { ko: "MATLAB: fsurf, fcontour, fimplicit3로 곡면·level curve·quadric", en: "MATLAB: surfaces, contours and quadrics with fsurf, fcontour and fimplicit3" },
    ref: { ko: "OpenStax Calculus Vol. 3 §4.1–4.2, 2.6 · UMD 주제 XIII (Quadric surfaces)", en: "OpenStax Calculus Vol. 3 §4.1–4.2, 2.6 · UMD topic XIII (Quadric surfaces)" },
    sections: [
      ["두 변수 함수: 평면에서 높이로", "Functions of two variables: from the plane to a height"],
      ["그래프 = 곡면", "The graph is a surface"],
      ["level curve와 contour map", "Level curves and contour maps"],
      ["세 변수 함수와 level surface", "Functions of three variables and level surfaces"],
      ["quadric surface: 단면으로 알아보기", "Quadric surfaces: recognizing them by their traces"],
      ["Limit과 연속", "Limits and continuity"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["곡면과 contour map을 잇는 수평 절단면", "Horizontal slicing planes linking a surface and its contour map"],
      ["quadric 모음: coefficient slider와 x, y, z 단면", "Quadric gallery: coefficient sliders and x, y, z traces"],
      ["level surface 묶음 (f = c를 바꾸며)", "Families of level surfaces (changing f = c)"],
      ["원점으로 가는 길마다 다른 limit", "A different limit along each path to the origin"]
    ],
    src: ["UMD MATH 241 XIII: Quadric surfaces"]
  },
  {
    n: 7, file: "ch07-partial-tangent", ready: true, week: 7,
    name: { ko: "Partial derivative와 tangent plane", en: "Partial Derivatives and Tangent Planes" },
    topic: { ko: "Partial derivative = 한 방향 단면의 기울기, higher-order partial derivative와 Clairaut 정리, tangent plane, linear approximation과 differential, differentiability, 오차 추정", en: "Partial derivatives as slopes of slices, higher-order partials and Clairaut's theorem, tangent planes, linear approximation and differentials, differentiability, error estimates" },
    goal: { ko: "곡면을 두 방향으로 잘라 얻은 두 기울기가 tangent plane 하나를 정한다는 것을 보고, 확대하면 곡면이 평평해지는 것으로 linear approximation을 이해한다.", en: "See that the two slopes from slicing a surface in two directions fix one tangent plane, and understand linear approximation as the surface flattening out when you zoom in." },
    lab: { ko: "MATLAB: 수치 partial derivative, tangent plane 그리기, linear approximation 오차", en: "MATLAB: numerical partial derivatives, drawing tangent planes, linear-approximation error" },
    ref: { ko: "OpenStax Calculus Vol. 3 §4.3–4.4 · UMD 주제 XIII (Partial derivatives, Tangent planes)", en: "OpenStax Calculus Vol. 3 §4.3–4.4 · UMD topic XIII (Partial derivatives, Tangent planes)" },
    sections: [
      ["Partial derivative: 한 방향 단면의 기울기", "Partial derivatives: slopes of one-direction slices"],
      ["Higher-order partial derivative와 Clairaut 정리", "Higher-order partials and Clairaut's theorem"],
      ["tangent plane: 두 tangent line이 정하는 평면", "Tangent planes: the plane of two tangent lines"],
      ["Linear approximation과 differential", "Linear approximation and differentials"],
      ["Differentiability", "Differentiability"],
      ["응용: 오차 추정", "Application: estimating errors"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["곡면 위 점 끌기: x 단면과 y 단면의 tangent line", "Drag a point on a surface: tangent lines of the x- and y-slices"],
      ["유도 띠: 두 기울기 → normal → tangent plane 식", "Derivation strip: two slopes → normal → tangent-plane equation"],
      ["확대하면 평평해진다 (zoom slider)", "Zoom in and it flattens (zoom slider)"],
      ["dz와 Δz 비교", "Comparing dz with Δz"],
      ["Partial derivative는 있는데 derivative 불가능한 곡면", "A surface with partial derivatives that is not differentiable"]
    ],
    src: ["UMD MATH 241 XIII: Partial derivatives"]
  },
  {
    n: 8, file: "ch08-chain-gradient", ready: true, week: 8,
    name: { ko: "Chain rule과 gradient", en: "Chain Rule and Gradient" },
    topic: { ko: "chain rule과 tree diagram, implicit differentiation, directional derivative, gradient = 가장 가파른 방향, gradient ⟂ level curve, level surface의 tangent plane", en: "The chain rule and tree diagrams, implicit differentiation, directional derivatives, the gradient as the steepest direction, gradient ⟂ level curves, tangent planes to level surfaces" },
    goal: { ko: "chain rule 하나로 directional derivative = ∇f · u를 끌어내고, 등산 지도 위에서 gradient가 왜 가장 가파르고 level curve와 수직인지 본다.", en: "Derive D_u f = ∇f · u from the chain rule alone, and see on a hiking map why the gradient is steepest and perpendicular to the contours." },
    lab: { ko: "MATLAB: gradient와 quiver로 gradient field, contour 위 directional derivative", en: "MATLAB: gradient fields with gradient and quiver, directional derivatives on a contour map" },
    ref: { ko: "OpenStax Calculus Vol. 3 §4.5–4.6 · UMD 주제 XIII (Chain rule, Directional derivatives, Gradients)", en: "OpenStax Calculus Vol. 3 §4.5–4.6 · UMD topic XIII (Chain rule, Directional derivatives, Gradients)" },
    sections: [
      ["chain rule: 변화가 전해지는 길", "The chain rule: paths of change"],
      ["Parameter 두 개와 implicit differentiation", "Two parameters and implicit differentiation"],
      ["directional derivative: 아무 방향의 기울기", "Directional derivatives: the slope in any direction"],
      ["gradient: 가장 가파른 방향", "The gradient: the steepest direction"],
      ["gradient ⟂ level curve", "The gradient is perpendicular to level curves"],
      ["level surface와 tangent plane", "Level surfaces and tangent planes"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["tree diagram과 곡선 위를 움직이는 점의 dz/dt", "Tree diagram and dz/dt for a point moving along a curve"],
      ["유도 띠: 직선을 따라가는 chain rule → ∇f · u", "Derivation strip: the chain rule along a line → ∇f · u"],
      ["방향 u 돌리기: D_u f가 cosine을 그린다", "Turning u: D_u f traces a cosine"],
      ["contour map 위 gradient field와 등산로", "Gradient field on a contour map and a hiking path"],
      ["level surface의 normal = ∇F", "The normal to a level surface = ∇F"]
    ],
    src: ["UMD MATH 241 XIII: Chain rule · Directional derivatives · Gradients"]
  },
  {
    n: 9, file: "ch09-extrema-lagrange", ready: true, week: 9,
    name: { ko: "Extremum과 Lagrange multiplier", en: "Extrema and Lagrange Multipliers" },
    topic: { ko: "Critical point, 2계 판정법 (Hessian, D), 닫힌 영역의 최댓값·최솟값, least squares 직선, Lagrange multiplier (∇f ∥ ∇g), 제약 두 개", en: "Critical points, the 2nd-derivative test (Hessian, D), absolute extrema on closed regions, the least-squares line, Lagrange multipliers (∇f ∥ ∇g), two constraints" },
    goal: { ko: "Critical point 근처를 그릇·saddle 모양 2차 근사로 읽어 판정법을 유도하고, 제약 곡선이 level curve에 닿는 순간에서 Lagrange 식을 본다.", en: "Derive the 2nd-derivative test by reading a critical point's neighbourhood as a bowl or saddle (the 2nd-order, quadratic approximation), and see the Lagrange equation at the moment the constraint curve touches a contour." },
    lab: { ko: "MATLAB: critical point 찾기, fminsearch, 제약 optimization 확인", en: "MATLAB: finding critical points, fminsearch, checking constrained optima" },
    ref: { ko: "OpenStax Calculus Vol. 3 §4.7–4.8 · UMD 주제 XIII (Extreme values, Lagrange multipliers)", en: "OpenStax Calculus Vol. 3 §4.7–4.8 · UMD topic XIII (Extreme values, Lagrange multipliers)" },
    sections: [
      ["Critical point: tangent plane이 수평", "Critical points: a horizontal tangent plane"],
      ["second-derivative test: 그릇과 saddle", "The second-derivative test: bowls and saddles"],
      ["닫힌 영역의 최댓값과 최솟값", "Absolute extrema on a closed region"],
      ["응용: least squares 직선", "Application: the least-squares line"],
      ["Lagrange multiplier: level curve에 닿을 때", "Lagrange multipliers: when a contour touches"],
      ["제약 두 개", "Two constraints"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["곡면의 critical point와 2차 근사 (최소, 최대, saddle)", "Critical points and their quadratic approximations (min, max, saddle)"],
      ["유도 띠: Taylor 2차식 → D의 부호", "Derivation strip: second-order Taylor → sign of D"],
      ["삼각형 영역의 경계를 따라가며 최댓값 찾기", "Following the boundary of a triangle to find the maximum"],
      ["제약 곡선 위를 미끄러지는 점: ∇f와 ∇g가 나란해질 때", "A point sliding on the constraint: when ∇f and ∇g line up"],
      ["곡면 위의 제약 곡선 (3D)", "The constraint curve on the surface (3D)"]
    ],
    src: ["UMD MATH 241 XIII: Extreme values · Lagrange multipliers"]
  },
  {
    n: 10, file: "ch10-double-integrals", ready: true, week: 10,
    name: { ko: "Double integral", en: "Double Integrals" },
    topic: { ko: "기둥으로 쌓은 부피 (Riemann 합), iterated integral과 Fubini, 일반 영역 (type I·II), integral 순서 바꾸기, polar coordinates dA = r dr dθ, 넓이·평균값·부피", en: "Volume from columns (Riemann sums), iterated integrals and Fubini, general regions (type I and II), reversing the order, polar coordinates dA = r dr dθ, area, average value and volume" },
    goal: { ko: "부피를 기둥의 합으로, 그 합을 단면 넓이의 integral로 다시 묶는 그림에서 Fubini를 이해하고, polar coordinates의 r이 어디서 오는지 본다.", en: "Understand Fubini from the picture of regrouping a sum of columns into an integral of slice areas, and see where the r in polar coordinates comes from." },
    lab: { ko: "MATLAB: integral2, 영역 그리기, polar coordinates integral", en: "MATLAB: integral2, drawing regions, polar integrals" },
    ref: { ko: "OpenStax Calculus Vol. 3 §5.1–5.3 · UMD 주제 XIV (Double integrals, Volume)", en: "OpenStax Calculus Vol. 3 §5.1–5.3 · UMD topic XIV (Double integrals, Volume)" },
    sections: [
      ["부피를 기둥으로: Riemann 합", "Volume from columns: Riemann sums"],
      ["Iterated integral과 Fubini: 단면으로 자르기", "Iterated integrals and Fubini: slicing"],
      ["일반 영역: type I과 type II", "General regions: type I and type II"],
      ["Integral 순서 바꾸기", "Reversing the order of integration"],
      ["Polar coordinates: dA = r dr dθ", "Polar coordinates: dA = r dr dθ"],
      ["응용: 넓이, 평균값, 부피", "Applications: area, average value, volume"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["격자 위 기둥 (m × n slider)이 부피로", "Columns on a grid (m × n slider) approaching the volume"],
      ["단면 넓이 A(x)가 쓸고 지나가며 부피를 만든다", "The slice area A(x) sweeping out the volume"],
      ["type I·II 영역과 세로·가로 띠", "Type I and II regions with vertical and horizontal strips"],
      ["유도 띠: polar coordinates 작은 조각의 넓이 ≈ r Δr Δθ", "Derivation strip: area of a small polar piece ≈ r Δr Δθ"],
      ["Polar coordinates로 구한 부피 (원뿔, paraboloid)", "Volumes in polar coordinates (cone, paraboloid)"]
    ],
    src: ["UMD MATH 241 XIV: Double and triple integrals · Volume"]
  },
  {
    n: 11, file: "ch11-triple-integrals", ready: true, week: 11,
    name: { ko: "Triple integral과 center of mass", en: "Triple Integrals and Mass" },
    topic: { ko: "작은 상자로 쌓는 triple integral, integral 순서와 경계 (tetrahedron), cylindrical coordinates, spherical coordinates dV = ρ² sin φ dρ dφ dθ, 질량·moment·center of mass, moment of inertia", en: "Triple integrals from small boxes, order and limits (tetrahedra), cylindrical coordinates, spherical coordinates dV = ρ² sin φ dρ dφ dθ, mass, moments and centres of mass, moments of inertia" },
    goal: { ko: "Spherical coordinates의 작은 쐐기 세 변 (dρ, ρ dφ, ρ sin φ dθ)을 그림으로 재서 dV를 끌어내고, center of mass를 '균형 잡히는 점'으로 계산한다.", en: "Derive dV by measuring the three edges of a small spherical wedge (dρ, ρ dφ, ρ sin φ dθ) in a picture, and compute the centre of mass as the balancing point." },
    lab: { ko: "MATLAB: integral3, cylindrical·spherical coordinates integral, center of mass", en: "MATLAB: integral3, cylindrical and spherical integrals, centres of mass" },
    ref: { ko: "OpenStax Calculus Vol. 3 §5.4–5.6, 2.7 · UMD 주제 XIV (Double and triple integrals, Moments and centers of gravity)", en: "OpenStax Calculus Vol. 3 §5.4–5.6, 2.7 · UMD topic XIV (Double and triple integrals, Moments and centers of gravity)" },
    sections: [
      ["Triple integral: 작은 상자의 질량 더하기", "Triple integrals: adding the mass of small boxes"],
      ["Integral 순서와 경계", "Order of integration and limits"],
      ["Cylindrical coordinates", "Cylindrical coordinates"],
      ["Spherical coordinates", "Spherical coordinates"],
      ["질량, moment, center of mass", "Mass, moments, centre of mass"],
      ["Moment of inertia", "Moments of inertia"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["입체를 작은 상자로 나누기", "Cutting a solid into small boxes"],
      ["Tetrahedron의 세 가지 integral 순서", "Three orders of integration for a tetrahedron"],
      ["Cylindrical coordinates의 작은 조각", "The small piece in cylindrical coordinates"],
      ["유도 띠: spherical coordinates 쐐기의 세 변 → dV", "Derivation strip: three edges of a spherical wedge → dV"],
      ["판의 center of mass: 밀도를 바꾸면 균형점이 움직인다", "Centre of mass of a plate: the balance point moves with the density"]
    ],
    src: ["UMD MATH 241 XIV: Double and triple integrals · Moments and centers of gravity"]
  },
  {
    n: 12, file: "ch12-change-variables-area", ready: true, week: 12,
    name: { ko: "변수 변환과 곡면 넓이", en: "Change of Variables and Surface Area" },
    topic: { ko: "변환 T(u, v)와 휘어진 격자, Jacobian = 넓이 배율, 변수 변환 공식, 평행사변형·타원 영역, 3D Jacobian, parametric surface, 곡면 넓이 |r_u × r_v|", en: "Transformations T(u, v) and curved grids, the Jacobian as an area scale factor, the change-of-variables formula, parallelogram and ellipse regions, 3D Jacobians, parametric surfaces, surface area |r_u × r_v|" },
    goal: { ko: "작은 사각형이 변환 뒤 평행사변형이 되는 그림 하나로 Jacobian과 곡면 넓이 공식을 함께 끌어낸다.", en: "Derive both the Jacobian and the surface-area formula from one picture: a small rectangle becoming a parallelogram after the map." },
    lab: { ko: "MATLAB: 변환 격자 그리기, Jacobian 계산, 곡면 넓이 수치 integral", en: "MATLAB: drawing mapped grids, computing Jacobians, numerical surface area" },
    ref: { ko: "OpenStax Calculus Vol. 3 §5.7, 6.6 · UMD 주제 XIV (Change of variable, Surface area)", en: "OpenStax Calculus Vol. 3 §5.7, 6.6 · UMD topic XIV (Change of variable, Surface area)" },
    sections: [
      ["변환: 격자가 휘어진다", "Transformations: the grid bends"],
      ["Jacobian: 넓이 배율", "The Jacobian: an area scale factor"],
      ["변수 변환 공식", "The change-of-variables formula"],
      ["예: 평행사변형과 타원 영역", "Examples: parallelogram and ellipse regions"],
      ["3D Jacobian: cylindrical·spherical coordinates 다시 보기", "3D Jacobians: cylindrical and spherical again"],
      ["Parametric surface", "Parametric surfaces"],
      ["곡면 넓이", "Surface area"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["(u, v) 격자가 (x, y) 격자로 바뀌는 animation", "Animation: the (u, v) grid turning into the (x, y) grid"],
      ["유도 띠: 작은 사각형 → 평행사변형 → |det|", "Derivation strip: small rectangle → parallelogram → |det|"],
      ["타원 넓이를 변환으로", "The area of an ellipse by a change of variables"],
      ["parametric surface 모음 (구, torus, 원뿔)과 u·v 격자선", "Parametric surfaces (sphere, torus, cone) with u and v grid lines"],
      ["유도 띠: r_u Δu, r_v Δv가 만드는 조각 → 곡면 넓이", "Derivation strip: the patch spanned by r_u Δu and r_v Δv → surface area"]
    ],
    src: ["UMD MATH 241 XIV: Change of variable · Surface area"]
  },
  {
    n: 13, file: "ch13-line-integrals", ready: true, week: 13,
    name: { ko: "Vector field와 line integral", en: "Vector Fields and Line Integrals" },
    topic: { ko: "vector field와 gradient field, scalar line integral ∫ f ds, vector line integral = 일 ∫ F · dr, 방향과 parametrization, conservative field와 potential, line integral의 기본 정리, path independence 판정", en: "Vector fields and gradient fields, scalar line integrals ∫ f ds, vector line integrals as work ∫ F · dr, orientation and parametrization, conservative fields and potentials, the fundamental theorem for line integrals, the path-independence test" },
    goal: { ko: "곡선을 따라 'tangential component × 길이'를 더하는 그림으로 일을 정의하고, potential이 있으면 길과 상관없이 끝점만 본다는 것을 확인한다.", en: "Define work by adding 'tangential component × length' along a curve, and confirm that with a potential only the endpoints matter, not the path." },
    lab: { ko: "MATLAB: quiver로 vector field, integral로 line integral, 두 경로 비교", en: "MATLAB: vector fields with quiver, line integrals with integral, comparing two paths" },
    ref: { ko: "OpenStax Calculus Vol. 3 §6.1–6.3 · UMD 주제 XV (Line integrals)", en: "OpenStax Calculus Vol. 3 §6.1–6.3 · UMD topic XV (Line integrals)" },
    sections: [
      ["vector field: 바람 지도", "Vector fields: a wind map"],
      ["Scalar line integral: 철사의 질량", "Scalar line integrals: the mass of a wire"],
      ["vector line integral = 일", "Vector line integrals are work"],
      ["방향과 parametrization", "Orientation and parametrization"],
      ["conservative field와 기본 정리", "Conservative fields and the fundamental theorem"],
      ["Path independence 판정과 potential 찾기", "Testing path independence and finding a potential"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["vector field 모음과 흘러가는 입자", "A gallery of vector fields with drifting particles"],
      ["곡선 위의 울타리: ∫ f ds", "A fence on a curve: ∫ f ds"],
      ["유도 띠: tangential component × 길이 → ∫ F · dr", "Derivation strip: tangential component × length → ∫ F · dr"],
      ["두 경로의 일 비교 (conservative vs 아님)", "Work along two paths (conservative vs not)"],
      ["potential level curve와 gradient field", "Potential contours and the gradient field"]
    ],
    src: ["UMD MATH 241 XV: Line and surface integrals"]
  },
  {
    n: 14, file: "ch14-green-curl-div", ready: true, week: 14,
    name: { ko: "Green's theorem, curl, divergence", en: "Green's Theorem, Curl, Divergence" },
    topic: { ko: "circulation과 경계를 지나는 flux, Green's theorem (작은 사각형의 상쇄), 넓이 공식과 planimeter, flux 형태와 2D divergence, curl (회전), divergence (퍼짐), 항등식과 3D conservative 판정", en: "Circulation and flux across a boundary, Green's theorem (cancellation of small squares), the area formula and the planimeter, the flux form and 2D divergence, curl (rotation), divergence (spreading), identities and the 3D conservative test" },
    goal: { ko: "영역을 작은 사각형으로 나누면 안쪽 변의 circulation이 서로 지워지고 경계만 남는다는 그림 하나로 Green's theorem을 유도하고, curl과 divergence를 물레방아와 퍼지는 입자로 본다.", en: "Derive Green's theorem from one picture, cutting the region into small squares whose inner edges cancel so only the boundary remains, and see curl and divergence as a paddle wheel and spreading particles." },
    lab: { ko: "MATLAB: curl, divergence, Green's theorem 양변 수치 확인", en: "MATLAB: curl, divergence, checking both sides of Green's theorem numerically" },
    ref: { ko: "OpenStax Calculus Vol. 3 §6.4–6.5 · UMD 주제 XV (Green's theorem)", en: "OpenStax Calculus Vol. 3 §6.4–6.5 · UMD topic XV (Green's theorem)" },
    sections: [
      ["Circulation과 flux (2D)", "Circulation and flux (2D)"],
      ["Green's theorem: 작은 사각형의 상쇄", "Green's theorem: small squares cancel"],
      ["넓이 공식과 planimeter", "The area formula and the planimeter"],
      ["flux 형태와 divergence (2D)", "The flux form and divergence (2D)"],
      ["curl: 물레방아", "Curl: the paddle wheel"],
      ["divergence: 퍼져 나감", "Divergence: spreading out"],
      ["항등식과 3D conservative 판정", "Identities and the 3D conservative test"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["유도 띠: 작은 사각형 하나의 circulation → 상쇄 → Green", "Derivation strip: one small square's circulation → cancellation → Green"],
      ["격자를 잘게 나누면 안쪽 변이 지워진다 (n slider)", "Finer grids: inner edges cancel (n slider)"],
      ["다각형 넓이를 경계로 재기 (shoelace)", "Measuring a polygon's area from its boundary (shoelace)"],
      ["field 속 물레방아의 회전", "A paddle wheel spinning in a field"],
      ["퍼지는 입자와 source·sink", "Spreading particles, sources and sinks"]
    ],
    src: ["UMD MATH 241 XV: Green's theorem"]
  },
  {
    n: 15, file: "ch15-surface-stokes-divergence", ready: true, week: 15,
    name: { ko: "Surface integral, Stokes, divergence theorem", en: "Surface Integrals, Stokes, Divergence" },
    topic: { ko: "곡면 위 scalar integral, 방향 있는 곡면과 flux ∬ F · n dS, flux 계산, Stokes' theorem, divergence theorem, calculus 기본 정리 다섯 가지를 하나로", en: "Scalar surface integrals, oriented surfaces and flux ∬ F · n dS, computing flux, Stokes' theorem, the divergence theorem, the five fundamental theorems as one" },
    goal: { ko: "작은 조각을 지나는 흐름 F · n ΔS에서 flux를 만들고, Green의 상쇄 그림을 곡면과 입체로 넓혀 Stokes와 divergence theorem을 얻은 뒤, calculus의 기본 정리들을 한 그림으로 묶는다.", en: "Build flux from the flow F · n ΔS through a small patch, extend Green's cancellation picture to surfaces and solids to get Stokes' and the divergence theorem, and tie the fundamental theorems of calculus into one picture." },
    lab: { ko: "MATLAB: 곡면 위 normal과 flux 수치 integral, 두 정리의 양변 확인", en: "MATLAB: surface normals and numerical flux, checking both sides of the two theorems" },
    ref: { ko: "OpenStax Calculus Vol. 3 §6.6–6.8 · UMD 주제 XV (Line and surface integrals, Stokes' theorem, Divergence theorem)", en: "OpenStax Calculus Vol. 3 §6.6–6.8 · UMD topic XV (Line and surface integrals, Stokes' theorem, Divergence theorem)" },
    sections: [
      ["곡면 위 scalar integral", "Scalar surface integrals"],
      ["flux: 조각을 지나는 흐름", "Flux: flow through a patch"],
      ["flux 계산", "Computing flux"],
      ["Stokes' theorem", "Stokes' theorem"],
      ["Divergence theorem", "The divergence theorem"],
      ["다섯 정리를 하나로", "Five theorems as one"],
      ["연습 문제", "Problems"],
      ["시험 대비 문제", "Exam-style problems"],
      ["MATLAB 실습", "MATLAB practice"],
      ["정리와 기호 사전", "Summary and dictionary"]
    ],
    figures: [
      ["유도 띠: 기운 조각을 지나는 흐름 → F · n ΔS → flux", "Derivation strip: flow through a tilted patch → F · n ΔS → flux"],
      ["곡면 위 normal과 flux (field 고르기)", "Normals on a surface and the flux (choose a field)"],
      ["곡면 위 Green 타일: 경계 circulation = curl flux", "Green's tiles on a surface: boundary circulation = curl flux"],
      ["유도 띠: 작은 상자의 flux 상쇄 → divergence theorem", "Derivation strip: flux of small boxes cancels → divergence theorem"],
      ["기본 정리 다섯 개의 한 그림", "One picture of the five fundamental theorems"]
    ],
    src: ["UMD MATH 241 XV: Line and surface integrals · Stokes' theorem · Divergence theorem"]
  }
];
