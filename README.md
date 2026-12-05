# Calculus III, drawn: multivariable calculus in 15 chapters / 다변수 미적분 15장

Fifteen chapters in English and Korean: vectors, dot and cross products, lines and planes, curves and curvature, functions of several variables, partial derivatives, the chain rule and the gradient, extrema and Lagrange multipliers, double and triple integrals, change of variables and surface area, line integrals, Green's theorem, curl and divergence, surface integrals, Stokes' theorem and the divergence theorem.
한국어 + English 15장: vector, dot·cross product, 직선과 평면, 곡선과 curvature, 다변수 함수, 편미분, chain rule과 gradient, 극값과 Lagrange multiplier, 이중·삼중적분, 변수 변환과 곡면 넓이, 선적분, Green 정리, curl과 divergence, 면적분, Stokes 정리, Divergence 정리.

- Website / 웹사이트: https://15weeks.github.io/calculus3/ (Korean / 한국어: https://15weeks.github.io/calculus3/index-KR.html)
- Source / 원본 파일: https://github.com/15weeks/calculus3

## How the chapters work / 장을 읽는 법
- 3D figures rotate when you drag them; points and vectors can be dragged too. Double-click returns to the starting view.
- 3D 그림은 끌면 돌고, 점과 vector도 끌 수 있다. 두 번 누르면 처음 각도로.
- Every key formula is derived in a numbered "derivation strip": step pictures with the formula piece of each step in the same colour as the full formula.
- 중요한 식마다 번호 붙은 '유도 띠': 단계 그림과, 큰 식과 같은 색으로 칠한 단계마다의 식 조각.
- Each chapter ends with 7 problems, 6 exam-style problems (solutions open on click) and 3 MATLAB exercises.
- 장마다 연습 문제 7개, 시험 대비 문제 6개 (풀이는 눌러서 펼침), MATLAB 실습 3개.

## Use and copy / 쓰기와 copy
- Keep the whole site: **Fork** this repository, or **Code → Download ZIP** and open `index.html` (works offline; only the font comes from the web).
- 사이트 전체: 이 repository를 **Fork**하거나 **Code → Download ZIP**으로 받아 `index.html`을 연다 (인터넷 없이도 열린다; 글꼴만 web에서).

## Sources and credits / 출처
- The topic list follows the University of Maryland MATH 241 (Calculus III) course page; the chapters, figures, examples and problems are original.
- 주제 목록은 University of Maryland MATH 241 (Calculus III) 강의 소개 page를 따랐고, 장·그림·예제·문제는 모두 새로 만든 것이다.
- Further reading points to section numbers of the free textbook OpenStax *Calculus Volume 3* (Strang, Herman; CC BY-NC-SA); nothing is copied from it.
- 더 읽을 곳은 무료 교과서 OpenStax *Calculus Volume 3*의 절 번호만 적었다 (내용 복사 없음).
- `tools/chNN_numbers.py` recompute every number in each chapter (Python with numpy, sympy, scipy). The MATLAB exercises' expected values were checked with the same calculations in Python.
- `tools/chNN_numbers.py`가 장마다 모든 숫자를 다시 계산한다 (Python, numpy, sympy, scipy). MATLAB 실습의 기대값은 같은 계산을 Python으로 확인했다.
- KaTeX (MIT license) is bundled in `assets/katex/` for offline formulas. The 3D figures use a small engine in `assets/c3d.js` with no external library.
