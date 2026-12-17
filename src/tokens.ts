import { fractionText } from "./format";
import { abs, frac, isNegative, isZero, sub, type Fraction } from "./fraction";
import type { Linear } from "./linear";

export interface Token {
  readonly kind: "var" | "unit"; // a box for the variable, a weight for 1
  readonly negative: boolean;
  readonly fill: Fraction; // 0 < fill <= 1. 1 means a whole object.
  readonly badge: string | null; // for example "×25", otherwise null
}

export const MAX_TOKENS = 12;

function quantityTokens(kind: Token["kind"], q: Fraction): Token[] {
  if (isZero(q)) return [];
  const negative = isNegative(q);
  const m = abs(q);
  const whole = Math.floor(m.n / m.d);
  if (whole > MAX_TOKENS) {
    return [{ kind, negative, fill: frac(1), badge: `×${fractionText(m)}` }];
  }
  const tokens: Token[] = [];
  for (let i = 0; i < whole; i++) {
    tokens.push({ kind, negative, fill: frac(1), badge: null });
  }
  const rest = sub(m, frac(whole));
  if (!isZero(rest)) tokens.push({ kind, negative, fill: rest, badge: null });
  return tokens;
}

export function sideTokens(side: Linear): Token[] {
  return [...quantityTokens("var", side.a), ...quantityTokens("unit", side.b)];
}
