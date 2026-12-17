import { MathError } from "./errors";

export interface Fraction {
  readonly n: number; // numerator, an integer, carries the sign
  readonly d: number; // denominator, an integer, always > 0
}

function gcd(a: number, b: number): number {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

export function frac(n: number, d = 1): Fraction {
  if (d === 0) throw new MathError("divisionByZero");
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) {
    throw new MathError("numberTooLarge");
  }
  if (n === 0) return { n: 0, d: 1 };
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(Math.abs(n), d);
  return { n: n / g, d: d / g };
}

export function add(a: Fraction, b: Fraction): Fraction {
  return frac(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function sub(a: Fraction, b: Fraction): Fraction {
  return frac(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function mul(a: Fraction, b: Fraction): Fraction {
  return frac(a.n * b.n, a.d * b.d);
}

export function div(a: Fraction, b: Fraction): Fraction {
  if (b.n === 0) throw new MathError("divisionByZero");
  return frac(a.n * b.d, a.d * b.n);
}

export function neg(f: Fraction): Fraction {
  return frac(-f.n, f.d);
}

export function abs(f: Fraction): Fraction {
  return frac(Math.abs(f.n), f.d);
}

export function eq(a: Fraction, b: Fraction): boolean {
  return a.n === b.n && a.d === b.d;
}

export function isZero(f: Fraction): boolean {
  return f.n === 0;
}

export function isNegative(f: Fraction): boolean {
  return f.n < 0;
}

export function isInteger(f: Fraction): boolean {
  return f.d === 1;
}
