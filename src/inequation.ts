import { MathError } from "./errors";
import {
  fractionTex,
  hasTwoTerms,
  linearTex,
  linearText,
  operandTex,
  paren,
  rawSideTex,
} from "./format";
import { eq, frac, isNegative, isZero, sub, type Fraction } from "./fraction";
import { isConstant, type Linear } from "./linear";
import {
  applyToSide,
  factorOf,
  hasNegativeFactor,
  type Operation,
} from "./operation";
import { parseSide } from "./parser";
import { randomInt, randomSides, type RandomSides, type Rng } from "./random";

export { parseOperation, type Operation, type OperationKind } from "./operation";

/** `lt` is <, `le` is ≤, `gt` is >, `ge` is ≥. Read as "left REL right". */
export type Relation = "lt" | "le" | "gt" | "ge";

export const RELATIONS: readonly Relation[] = ["lt", "le", "gt", "ge"];

export interface Inequation {
  readonly variable: string; // one letter
  readonly left: Linear;
  readonly relation: Relation;
  readonly right: Linear;
}

export interface Step {
  readonly op: Operation | null; // null only for the first step
  // The line before simplifying: as typed for the first step (null when it
  // is the same as the result), then the operation written on both sides.
  readonly shownTex: string | null;
  readonly flipped: boolean; // the operation reversed the relation
  readonly inequation: Inequation; // the simplified result
}

export type Status =
  // Always written with the variable on the left: `x REL value`.
  | { kind: "solved"; relation: Relation; value: Fraction }
  | { kind: "identity" } // true for every value of the variable
  | { kind: "contradiction" } // no solution
  | { kind: "progress" };

/** The relation read from right to left: `a < b` is `b > a`. */
export function flipRelation(relation: Relation): Relation {
  switch (relation) {
    case "lt":
      return "gt";
    case "le":
      return "ge";
    case "gt":
      return "lt";
    case "ge":
      return "le";
  }
}

/** Which side the relation says is the bigger one. */
export function biggerSide(relation: Relation): "left" | "right" {
  return relation === "lt" || relation === "le" ? "right" : "left";
}

/** True for ≤ and ≥. */
export function allowsEqual(relation: Relation): boolean {
  return relation === "le" || relation === "ge";
}

/** Whether `a REL b` is true for two numbers. */
export function holds(a: Fraction, relation: Relation, b: Fraction): boolean {
  const diff = sub(a, b);
  if (isZero(diff)) return allowsEqual(relation);
  return isNegative(diff) === (biggerSide(relation) === "right");
}

export function createInequation(
  leftText: string,
  relation: Relation,
  rightText: string,
): Inequation {
  const left = parseSide(leftText);
  const right = parseSide(rightText);
  const variable = left.variable ?? right.variable;
  if (variable === null) throw new MathError("needVariable");
  if (right.variable !== null && right.variable !== variable) {
    throw new MathError("oneVariable");
  }
  return { variable, left: left.linear, relation, right: right.linear };
}

/** Multiplying or dividing by a negative number reverses the relation. */
export function applyOperation(current: Inequation, op: Operation): Inequation {
  return {
    variable: current.variable,
    left: applyToSide(current.left, op),
    relation: hasNegativeFactor(op)
      ? flipRelation(current.relation)
      : current.relation,
    right: applyToSide(current.right, op),
  };
}

export function firstStep(
  leftText: string,
  relation: Relation,
  rightText: string,
): Step {
  const inequation = createInequation(leftText, relation, rightText);
  const typed = `${rawSideTex(leftText)} ${relationTex(relation)} ${rawSideTex(rightText)}`;
  const strip = (s: string): string => s.replace(/\s/g, "");
  return {
    op: null,
    shownTex: strip(typed) === strip(inequationTex(inequation)) ? null : typed,
    flipped: false,
    inequation,
  };
}

export function nextStep(current: Inequation, op: Operation): Step {
  return {
    op,
    shownTex: shownTex(current, op),
    flipped: hasNegativeFactor(op),
    inequation: applyOperation(current, op),
  };
}

function isBareVariable(l: Linear): boolean {
  return eq(l.a, frac(1)) && isZero(l.b);
}

export function getStatus(inequation: Inequation): Status {
  const { left, relation, right } = inequation;
  if (isBareVariable(left) && isConstant(right)) {
    return { kind: "solved", relation, value: right.b };
  }
  if (isBareVariable(right) && isConstant(left)) {
    return { kind: "solved", relation: flipRelation(relation), value: left.b };
  }
  if (eq(left.a, right.a)) {
    // The variable cancels out: what is left compares two numbers.
    return {
      kind: holds(left.b, relation, right.b) ? "identity" : "contradiction",
    };
  }
  return { kind: "progress" };
}

// Formatting

export function relationTex(relation: Relation): string {
  switch (relation) {
    case "lt":
      return "<";
    case "le":
      return "\\leqslant";
    case "gt":
      return ">";
    case "ge":
      return "\\geqslant";
  }
}

export function relationText(relation: Relation): string {
  switch (relation) {
    case "lt":
      return "<";
    case "le":
      return "≤";
    case "gt":
      return ">";
    case "ge":
      return "≥";
  }
}

export function inequationTex(q: Inequation): string {
  return `${linearTex(q.left, q.variable)} ${relationTex(q.relation)} ${linearTex(q.right, q.variable)}`;
}

/** Plain text, for accessibility labels. */
export function inequationText(q: Inequation): string {
  return `${linearText(q.left, q.variable)} ${relationText(q.relation)} ${linearText(q.right, q.variable)}`;
}

/**
 * The short label of an operation. A division is written as a multiplication
 * by the inverse: dividing by 2 is `\times \frac{1}{2}`, dividing by 2/3 is
 * `\times \frac{3}{2}`.
 */
export function operationTex(op: Operation, variable: string): string {
  if (op.kind === "mul" || op.kind === "div") {
    const k = fractionTex(factorOf(op));
    return `\\times ${k.startsWith("-") ? paren(k) : k}`;
  }
  return `${op.kind === "add" ? "+" : "-"} ${operandTex(op, variable)}`;
}

/**
 * The unsimplified line: the operation written out on both sides. The
 * relation is already the new one, reversed when the factor is negative.
 * A division is written as a multiplication by the inverse, as in
 * `operationTex`.
 */
export function shownTex(q: Inequation, op: Operation): string {
  const label = operationTex(op, q.variable);
  const scales = op.kind === "mul" || op.kind === "div";
  const side = (l: Linear): string => {
    const s = linearTex(l, q.variable);
    return `${scales && hasTwoTerms(l) ? paren(s) : s} ${label}`;
  };
  const relation = hasNegativeFactor(op) ? flipRelation(q.relation) : q.relation;
  return `${side(q.left)} ${relationTex(relation)} ${side(q.right)}`;
}

/** The solved form, variable on the left: `x < 2`. */
export function solutionTex(
  variable: string,
  relation: Relation,
  value: Fraction,
): string {
  return `${variable} ${relationTex(relation)} ${fractionTex(value)}`;
}

/** How intervals are written: `(2, +∞)` in English, `]2 ; +∞[` in French. */
export type IntervalStyle = "en" | "fr";

/** The solutions of `x REL value` as an interval. */
export function intervalTex(
  relation: Relation,
  value: Fraction,
  style: IntervalStyle,
): string {
  const v = fractionTex(value);
  const sep = style === "fr" ? "\\,;\\," : ",\\,";
  const [open, close] = style === "fr" ? ["]", "["] : ["(", ")"];
  // The bracket next to the value is closed when equality is allowed.
  if (biggerSide(relation) === "right") {
    return `\\left${open}-\\infty${sep}${v}\\right${allowsEqual(relation) ? "]" : close}`;
  }
  return `\\left${allowsEqual(relation) ? "[" : open}${v}${sep}+\\infty\\right${close}`;
}

// Random practice inequations

export interface RandomInequation extends RandomSides {
  readonly relation: Relation;
}

export function randomInequation(
  rng: Rng = Math.random,
  v = "x",
): RandomInequation {
  for (;;) {
    const relation = RELATIONS[randomInt(rng, 0, RELATIONS.length - 1)] ?? "lt";
    const result = { ...randomSides(rng, v), relation };
    // Some draws come out already solved, such as `x < -6`: try again.
    const status = getStatus(createInequation(result.left, relation, result.right));
    if (status.kind === "progress") return result;
  }
}
