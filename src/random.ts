// Random practice problems: two sides that are equal for exactly one integer
// value of the variable, so solving never lets fractions get out of hand.
// equation.ts and inequation.ts turn a draw into an equation or an inequation.

/** Returns a number in [0, 1), like Math.random. Injected so tests are repeatable. */
export type Rng = () => number;

export interface RandomSides {
  readonly left: string;
  readonly right: string;
  readonly solution: number; // the value for which both sides are equal
}

function int(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

/** A non-zero integer in [-max, -min] ∪ [min, max]. */
function nonZero(rng: Rng, min: number, max: number): number {
  const n = int(rng, min, max);
  return rng() < 0.5 ? -n : n;
}

/** `k·x` as typed: `3x`, `x`, `-x`, `-2x`. */
function term(k: number, v: string): string {
  if (k === 1) return v;
  if (k === -1) return `-${v}`;
  return `${k}${v}`;
}

/** Appends a constant to an expression: `2x + 3`, `2x - 3`, or `2x` for 0. */
function plus(expr: string, c: number): string {
  if (c === 0) return expr;
  return c > 0 ? `${expr} + ${c}` : `${expr} - ${-c}`;
}

type Template = (rng: Rng, v: string) => RandomSides;

const TEMPLATES: readonly Template[] = [
  // ax + b = c
  (rng, v) => {
    const s = int(rng, -10, 10);
    const a = nonZero(rng, 2, 9);
    const b = nonZero(rng, 1, 12);
    const left = plus(term(a, v), b);
    const right = String(a * s + b);
    // Sometimes put the variable on the right, for variety.
    return rng() < 0.25
      ? { left: right, right: left, solution: s }
      : { left, right, solution: s };
  },
  // ax + b = cx + d, with a ≠ c
  (rng, v) => {
    const s = int(rng, -10, 10);
    const a = nonZero(rng, 1, 9);
    const c = a + nonZero(rng, 1, 4);
    const b = int(rng, -12, 12);
    const d = (a - c) * s + b;
    return {
      left: plus(term(a, v), b),
      right: c === 0 ? String(d) : plus(term(c, v), d),
      solution: s,
    };
  },
  // a(x + b) = cx + d, with c ≠ a
  (rng, v) => {
    const s = int(rng, -10, 10);
    const a = int(rng, 2, 6);
    const b = nonZero(rng, 1, 9);
    const c = a - int(rng, 1, 4);
    const d = a * (s + b) - c * s;
    return {
      left: `${a}(${plus(v, b)})`,
      right: c === 0 ? String(d) : plus(term(c, v), d),
      solution: s,
    };
  },
  // x/a + b = c, with the solution a multiple of a
  (rng, v) => {
    const a = int(rng, 2, 5);
    const s = a * int(rng, -4, 4);
    const b = nonZero(rng, 1, 9);
    return { left: plus(`${v}/${a}`, b), right: String(s / a + b), solution: s };
  },
];

/** One draw. It can come out already solved, such as `x` and `-6`. */
export function randomSides(rng: Rng = Math.random, v = "x"): RandomSides {
  const template = TEMPLATES[int(rng, 0, TEMPLATES.length - 1)] ?? TEMPLATES[0]!;
  return template(rng, v);
}

/** A random integer in [min, max]. */
export function randomInt(rng: Rng, min: number, max: number): number {
  return int(rng, min, max);
}
