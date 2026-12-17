// Formatting shared by equations and inequations. Everything that is
// specific to one of them lives in equation.ts or inequation.ts.

import { abs, isInteger, isNegative, isZero, type Fraction } from "./fraction";
import type { Linear } from "./linear";
import type { Operation } from "./operation";
import { normalizeInput } from "./parser";

export function fractionTex(f: Fraction): string {
  if (isInteger(f)) return String(f.n);
  return `${isNegative(f) ? "-" : ""}\\frac{${Math.abs(f.n)}}{${f.d}}`;
}

export function fractionText(f: Fraction): string {
  return isInteger(f) ? String(f.n) : `${f.n}/${f.d}`;
}

function formatLinear(
  l: Linear,
  variable: string,
  format: (f: Fraction) => string,
): string {
  if (isZero(l.a)) return format(l.b);
  let result: string;
  if (l.a.n === 1 && l.a.d === 1) result = variable;
  else if (l.a.n === -1 && l.a.d === 1) result = `-${variable}`;
  else result = format(l.a) + variable;
  if (isZero(l.b)) return result;
  return isNegative(l.b)
    ? `${result} - ${format(abs(l.b))}`
    : `${result} + ${format(l.b)}`;
}

export function linearTex(l: Linear, variable: string): string {
  return formatLinear(l, variable, fractionTex);
}

/** Plain text, for accessibility labels: `1/2x - 1`. */
export function linearText(l: Linear, variable: string): string {
  return formatLinear(l, variable, fractionText);
}

export function hasTwoTerms(l: Linear): boolean {
  return !isZero(l.a) && !isZero(l.b);
}

export function paren(tex: string): string {
  return `\\left(${tex}\\right)`;
}

/** The operand, in parentheses when it has two terms or starts with a minus. */
export function operandTex(op: Operation, variable: string): string {
  const tex = linearTex(op.operand, variable);
  return hasTwoTerms(op.operand) || tex.startsWith("-") ? paren(tex) : tex;
}

export function rawSideTex(text: string): string {
  return normalizeInput(text).trim().replaceAll("*", " \\cdot ");
}
