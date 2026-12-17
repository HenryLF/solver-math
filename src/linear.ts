import { add, frac, isZero, mul, sub, type Fraction } from "./fraction";

export interface Linear {
  readonly a: Fraction; // coefficient of the variable
  readonly b: Fraction; // constant
}

export function constant(f: Fraction): Linear {
  return { a: frac(0), b: f };
}

export function variable(): Linear {
  return { a: frac(1), b: frac(0) };
}

export function addLinear(p: Linear, q: Linear): Linear {
  return { a: add(p.a, q.a), b: add(p.b, q.b) };
}

export function subLinear(p: Linear, q: Linear): Linear {
  return { a: sub(p.a, q.a), b: sub(p.b, q.b) };
}

export function scaleLinear(l: Linear, k: Fraction): Linear {
  return { a: mul(l.a, k), b: mul(l.b, k) };
}

export function isConstant(l: Linear): boolean {
  return isZero(l.a);
}
