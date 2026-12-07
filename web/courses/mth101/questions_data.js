window.MTH101_MCQS = [
  {
    "p": 1,
    "q": "A relation f is a function from set X to set Y if and only if:",
    "o": [
      "Each x in X maps to at least two values",
      "Each x in X maps to a unique y in Y",
      "Every y in Y has a unique x",
      "f passes the horizontal line test"
    ],
    "a": 1,
    "e": "Correct Answer: Each x in X maps to a unique y in Y. — Verified by the Vertical Line Test in MTH101 Lecture 3.",
    "verified": true
  },
  {
    "p": 1,
    "q": "Which symmetry test identifies an odd function f(x)?",
    "o": [
      "f(-x) = f(x)",
      "f(-x) = -f(x)",
      "f(x) = 1/f(x)",
      "f(x+1) = f(x)"
    ],
    "a": 1,
    "e": "Correct Answer: f(-x) = -f(x). — Odd functions are symmetric about the origin (MTH101 Handouts).",
    "verified": true
  },
  {
    "p": 1,
    "q": "The distance between two points P(x1, y1) and Q(x2, y2) in the xy-plane is:",
    "o": [
      "|x2 - x1| + |y2 - y1|",
      "sqrt((x2 - x1)^2 + (y2 - y1)^2)",
      "(x2 - x1)/(y2 - y1)",
      "(x1 + x2)^2 + (y1 + y2)^2"
    ],
    "a": 1,
    "e": "Correct Answer: sqrt((x2 - x1)^2 + (y2 - y1)^2). — Derived from the Pythagorean theorem (MTH101 Lecture 2).",
    "verified": true
  },
  {
    "p": 1,
    "q": "What is the center and radius of the circle (x - 3)^2 + (y + 2)^2 = 16?",
    "o": [
      "Center (3, 2), r = 16",
      "Center (3, -2), r = 4",
      "Center (-3, 2), r = 4",
      "Center (3, -2), r = 16"
    ],
    "a": 1,
    "e": "Correct Answer: Center (3, -2), r = 4. — Standard form (x - h)^2 + (y - k)^2 = r^2.",
    "verified": true
  },
  {
    "p": 1,
    "q": "If f(x) = sqrt(x - 5), what is the natural domain of f over real numbers?",
    "o": [
      "x < 5",
      "x >= 5",
      "x > 5 only",
      "All real numbers"
    ],
    "a": 1,
    "e": "Correct Answer: x >= 5. — Real square roots require non-negative radicands (x - 5 >= 0).",
    "verified": true
  },
  {
    "p": 2,
    "q": "What is the value of lim_{x -> 0} (sin x) / x?",
    "o": [
      "0",
      "1",
      "Infinity",
      "Does not exist"
    ],
    "a": 1,
    "e": "Correct Answer: 1. — Fundamental trigonometric limit proved via the Squeeze Theorem in MTH101.",
    "verified": true
  },
  {
    "p": 2,
    "q": "For a function f to be continuous at x = c, which three conditions must ALL hold?",
    "o": [
      "f'(c)=0, f(c)=0, lim exists",
      "f(c) defined, lim_{x->c} f(x) exists, and lim_{x->c} f(x) = f(c)",
      "f is odd, periodic, and bounded",
      "Left limit != Right limit"
    ],
    "a": 1,
    "e": "Correct Answer: f(c) defined, lim_{x->c} f(x) exists, and lim_{x->c} f(x) = f(c). — Official continuity definition (MTH101).",
    "verified": true
  },
  {
    "p": 2,
    "q": "Which discontinuity occurs when lim_{x->c} f(x) exists as a finite number, but either f(c) is undefined or f(c) != limit?",
    "o": [
      "Infinite discontinuity",
      "Removable discontinuity",
      "Jump discontinuity",
      "Essential oscillation"
    ],
    "a": 1,
    "e": "Correct Answer: Removable discontinuity. — Redefining f(c) to equal the limit repairs the hole.",
    "verified": true
  },
  {
    "p": 2,
    "q": "As x -> infinity, what is the horizontal asymptote of f(x) = (3x^2 + 5) / (x^2 - 7)?",
    "o": [
      "y = 0",
      "y = 3",
      "y = -5/7",
      "No horizontal asymptote"
    ],
    "a": 1,
    "e": "Correct Answer: y = 3. — Dividing numerator and denominator by x^2 leaves 3 / 1 = 3.",
    "verified": true
  },
  {
    "p": 2,
    "q": "If f is continuous on [a, b] and N is strictly between f(a) and f(b), there exists c in (a, b) with f(c) = N. This is the:",
    "o": [
      "Mean Value Theorem",
      "Intermediate Value Theorem",
      "Squeeze Theorem",
      "Rolle's Theorem"
    ],
    "a": 1,
    "e": "Correct Answer: Intermediate Value Theorem. — Foundation of root isolation on closed intervals.",
    "verified": true
  },
  {
    "p": 3,
    "q": "If a function f is differentiable at x = c, then at x = c it MUST be:",
    "o": [
      "Zero",
      "Continuous",
      "Concave upward",
      "A local maximum"
    ],
    "a": 1,
    "e": "Correct Answer: Continuous. — Differentiability always implies continuity (converse |x| at 0 is false).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Using the Quotient Rule, what is d/dx [f(x) / g(x)]?",
    "o": [
      "f'(x) / g'(x)",
      "(g(x)f'(x) - f(x)g'(x)) / [g(x)]^2",
      "(f(x)g'(x) + g(x)f'(x)) / g(x)",
      "(f'(x)g(x) + f(x)g'(x)) / [g(x)]^2"
    ],
    "a": 1,
    "e": "Correct Answer: (g(x)f'(x) - f(x)g'(x)) / [g(x)]^2. — MTH101 Differentiation Rules.",
    "verified": true
  },
  {
    "p": 3,
    "q": "What is the derivative d/dx [ln(3x^2 + 1)]?",
    "o": [
      "1 / (3x^2 + 1)",
      "6x / (3x^2 + 1)",
      "6x * ln(3x^2 + 1)",
      "3x / (x^2 + 1)"
    ],
    "a": 1,
    "e": "Correct Answer: 6x / (3x^2 + 1). — Chain Rule applied to ln(u): u' / u.",
    "verified": true
  },
  {
    "p": 3,
    "q": "For y = x * e^x, what is dy/dx?",
    "o": [
      "e^x",
      "(x + 1)e^x",
      "x * e^(x-1)",
      "e^x / x"
    ],
    "a": 1,
    "e": "Correct Answer: (x + 1)e^x. — Product rule: 1*e^x + x*e^x.",
    "verified": true
  },
  {
    "p": 3,
    "q": "What is the derivative d/dx [sec(x)]?",
    "o": [
      "csc(x)cot(x)",
      "sec(x)tan(x)",
      "-sec^2(x)",
      "tan(x)"
    ],
    "a": 1,
    "e": "Correct Answer: sec(x)tan(x). — Standard trigonometric derivative (MTH101).",
    "verified": true
  },
  {
    "p": 4,
    "q": "At an interior point c where f''(c) < 0 and f'(c) = 0, the Second Derivative Test guarantees f(c) is a:",
    "o": [
      "Local minimum",
      "Local maximum",
      "Point of inflection",
      "Vertical asymptote"
    ],
    "a": 1,
    "e": "Correct Answer: Local maximum. — f''(c) < 0 implies concave downward shape at a horizontal tangent.",
    "verified": true
  },
  {
    "p": 4,
    "q": "Which hypothesis is required by Rolle's Theorem in addition to continuity on [a,b] and differentiability on (a,b)?",
    "o": [
      "f'(a) = f'(b)",
      "f(a) = f(b)",
      "f(0) = 0",
      "f''(x) > 0"
    ],
    "a": 1,
    "e": "Correct Answer: f(a) = f(b). — Rolle's Theorem then guarantees some c in (a,b) with f'(c) = 0.",
    "verified": true
  },
  {
    "p": 4,
    "q": "L'Hopital's Rule applies directly when lim f(x)/g(x) yields which indeterminate form?",
    "o": [
      "0 / 1",
      "0 / 0 or inf / inf",
      "1 / 0",
      "inf + inf"
    ],
    "a": 1,
    "e": "Correct Answer: 0 / 0 or inf / inf. — Differentiate numerator and denominator separately until resolved.",
    "verified": true
  },
  {
    "p": 4,
    "q": "What is Newton's iterative formula for approximating a root of f(x) = 0?",
    "o": [
      "x_{n+1} = x_n + f(x_n)/f'(x_n)",
      "x_{n+1} = x_n - f(x_n)/f'(x_n)",
      "x_{n+1} = x_n - f'(x_n)/f(x_n)",
      "x_{n+1} = (a + b) / 2"
    ],
    "a": 1,
    "e": "Correct Answer: x_{n+1} = x_n - f(x_n)/f'(x_n). — Tangent-line root approximation (MTH101).",
    "verified": true
  },
  {
    "p": 4,
    "q": "A point on the graph where the function is continuous and concavity changes sign (up to down or vice versa) is called an:",
    "o": [
      "Stationary point",
      "Inflection point",
      "Saddle asymptote",
      "Extreme point"
    ],
    "a": 1,
    "e": "Correct Answer: Inflection point. — Occurs where f'' changes sign across x = c.",
    "verified": true
  },
  {
    "p": 5,
    "q": "By the Fundamental Theorem of Calculus, what is d/dx [int_a^x f(t) dt] for continuous f?",
    "o": [
      "f(a)",
      "f(x)",
      "F(x) - F(a)",
      "0"
    ],
    "a": 1,
    "e": "Correct Answer: f(x). — Differentiation undoes integration of a continuous function.",
    "verified": true
  },
  {
    "p": 5,
    "q": "The infinite geometric series sum_{n=0}^inf a*r^n converges if and only if:",
    "o": [
      "r >= 1",
      "|r| < 1",
      "r = -1",
      "|r| > 1"
    ],
    "a": 1,
    "e": "Correct Answer: |r| < 1. — When |r| < 1, its exact sum is a / (1 - r).",
    "verified": true
  },
  {
    "p": 5,
    "q": "The p-series sum_{n=1}^inf (1 / n^p) converges if and only if:",
    "o": [
      "p = 1",
      "p > 1",
      "0 < p < 1",
      "p >= 0"
    ],
    "a": 1,
    "e": "Correct Answer: p > 1. — At p = 1 (Harmonic series) and p < 1, the series diverges.",
    "verified": true
  },
  {
    "p": 5,
    "q": "If lim_{n->inf} a_n != 0 for an infinite series sum a_n, then by the Divergence Test the series:",
    "o": [
      "Converges conditionally",
      "Must diverge",
      "Converges to lim a_n",
      "Requires the Ratio Test"
    ],
    "a": 1,
    "e": "Correct Answer: Must diverge. — Note that lim a_n = 0 is necessary but NOT sufficient (e.g., 1/n).",
    "verified": true
  },
  {
    "p": 5,
    "q": "By the Ratio Test, if L = lim_{n->inf} |a_{n+1} / a_n| < 1, the series sum a_n is:",
    "o": [
      "Divergent",
      "Absolutely convergent",
      "Inconclusive",
      "Oscillating"
    ],
    "a": 1,
    "e": "Correct Answer: Absolutely convergent. — If L > 1 it diverges; if L = 1 the test is inconclusive.",
    "verified": true
  }
];
window.MTH101_SUBJS = [
  {
    "p": 1,
    "q": "Define and explain Chain Rule in MTH101 (Calculus & Analytical Geometry).",
    "a": "Derivative of composite functions: d/dx[f(g(x))] = f'(g(x)) * g'(x). (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 2,
    "q": "Define and explain Concavity & Inflection Point in MTH101 (Calculus & Analytical Geometry).",
    "a": "Graph is concave up where f'' > 0; an inflection point is where concavity changes sign. (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Define and explain Continuity at x = c in MTH101 (Calculus & Analytical Geometry).",
    "a": "Requires three conditions: f(c) exists, lim_{x->c} f(x) exists, and both equal f(c). (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 4,
    "q": "Define and explain Critical Point in MTH101 (Calculus & Analytical Geometry).",
    "a": "Interior domain point c where f'(c) = 0 or f'(c) does not exist. (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 5,
    "q": "Define and explain Definite Integral in MTH101 (Calculus & Analytical Geometry).",
    "a": "Limit of Riemann sums representing signed net area between y = f(x) and the x-axis on [a, b]. (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 1,
    "q": "Define and explain Domain vs Range in MTH101 (Calculus & Analytical Geometry).",
    "a": "Domain is the valid set of input x values; Range is the resulting set of output f(x) values. (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 2,
    "q": "Define and explain Fundamental Theorem of Calculus in MTH101 (Calculus & Analytical Geometry).",
    "a": "Links integration and differentiation: int_a^b f(x)dx = F(b) - F(a) where F' = f. (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Define and explain Geometric Series in MTH101 (Calculus & Analytical Geometry).",
    "a": "Sum sum_{n=0}^inf a*r^n, converging to a/(1-r) if and only if |r| < 1. (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 4,
    "q": "Define and explain L'Hopital's Rule in MTH101 (Calculus & Analytical Geometry).",
    "a": "For 0/0 or inf/inf limits, lim f(x)/g(x) equals lim f'(x)/g'(x) if the latter limit exists. (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 5,
    "q": "Define and explain Mean Value Theorem (MVT) in MTH101 (Calculus & Analytical Geometry).",
    "a": "If f is continuous on [a,b] and differentiable on (a,b), some point c has instantaneous slope f'(c) equal to average slope. (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 1,
    "q": "Define and explain Newton's Method in MTH101 (Calculus & Analytical Geometry).",
    "a": "Iterative numerical root finder using tangent lines: x_{n+1} = x_n - f(x_n)/f'(x_n). (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 2,
    "q": "Define and explain One-Sided Limit in MTH101 (Calculus & Analytical Geometry).",
    "a": "Value approached by f(x) specifically from x > c (right-hand) or x < c (left-hand). (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Define and explain p-Series in MTH101 (Calculus & Analytical Geometry).",
    "a": "Series sum 1/n^p, which converges iff p > 1 and diverges for p <= 1 (Harmonic p = 1 diverges). (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 4,
    "q": "Define and explain Rolle's Theorem in MTH101 (Calculus & Analytical Geometry).",
    "a": "Special case of MVT: when f(a) = f(b), at least one c in (a,b) satisfies f'(c) = 0. (Official MTH101 syllabus concept).",
    "verified": true
  },
  {
    "p": 5,
    "q": "Define and explain Squeeze Theorem in MTH101 (Calculus & Analytical Geometry).",
    "a": "If g(x) <= f(x) <= h(x) near c and limits of g and h both equal L, then lim f(x) = L. (Official MTH101 syllabus concept).",
    "verified": true
  }
];
