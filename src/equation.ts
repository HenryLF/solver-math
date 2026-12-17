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
import { eq, frac, isZero, type Fraction } from "./fraction";
import { isConstant, type Linear } from "./linear";
import { applyToSide, type Operation } from "./operation";
import { parseSide } from "./parser";
import { randomSides, type RandomSides, type Rng } from "./random";

export { parseOperation, type Operation, type OperationKind } from "./operation";

export interface Equation {
  readonly variable: string; // one letter
  readonly left: Linear;
  readonly right: Linear;
}

export interface Step {
  readonly op: Operation | null; // null only for the first step
  readonly shownTex: string | null; // the unsimplified line
  readonly equation: Equation; // the simplified result
}

export type Status =
  | { kind: "solved"; value: Fraction }
  | { kind: "identity" } // true for every value of the variable
  | { kind: "contradiction" } // no solution
  | { kind: "progress" };

export function createEquation(leftText: string, rightText: string): Equation {
  const left = parseSide(leftText);
  const right = parseSide(rightText);
  const variable = left.variable ?? right.variable;
  if (variable === null) throw new MathError("needVariable");
  if (right.variable !== null && right.variable !== variable) {
    throw new MathError("oneVariable");
  }
  return { variable, left: left.linear, right: right.linear };
}

export function applyOperation(equation: Equation, op: Operation): Equation {
  return {
    variable: equation.variable,
    left: applyToSide(equation.left, op),
    right: applyToSide(equation.right, op),
  };
}

export function firstStep(leftText: string, rightText: string): Step {
  const equation = createEquation(leftText, rightText);
  const typed = `${rawSideTex(leftText)} = ${rawSideTex(rightText)}`;
  const strip = (s: string): string => s.replace(/\s/g, "");
  return {
    op: null,
    shownTex: strip(typed) === strip(equationTex(equation)) ? null : typed,
    equation,
  };
}

export function nextStep(current: Equation, op: Operation): Step {
  return {
    op,
    shownTex: shownTex(current, op),
    equation: applyOperation(current, op),
  };
}

function isBareVariable(l: Linear): boolean {
  return eq(l.a, frac(1)) && isZero(l.b);
}

export function getStatus(equation: Equation): Status {
  const { left, right } = equation;
  if (isBareVariable(left) && isConstant(right)) {
    return { kind: "solved", value: right.b };
  }
  if (isBareVariable(right) && isConstant(left)) {
    return { kind: "solved", value: left.b };
  }
  if (eq(left.a, right.a)) {
    return { kind: eq(left.b, right.b) ? "identity" : "contradiction" };
  }
  return { kind: "progress" };
}

// Formatting

export function equationTex(eq: Equation): string {
  return `${linearTex(eq.left, eq.variable)} = ${linearTex(eq.right, eq.variable)}`;
}

export function equationText(eq: Equation): string {
  return `${linearText(eq.left, eq.variable)} = ${linearText(eq.right, eq.variable)}`;
}

export function operationTex(op: Operation, variable: string): string {
  const p = operandTex(op, variable);
  switch (op.kind) {
    case "add":
      return `+ ${p}`;
    case "sub":
      return `- ${p}`;
    case "mul":
      return `\\times ${p}`;
    case "div":
      return `\\div ${p}`;
  }
}

export function shownTex(eq: Equation, op: Operation): string {
  const p = operandTex(op, eq.variable);
  const side = (l: Linear): string => {
    const s = linearTex(l, eq.variable);
    switch (op.kind) {
      case "add":
        return `${s} + ${p}`;
      case "sub":
        return `${s} - ${p}`;
      case "mul":
        return `${hasTwoTerms(l) ? paren(s) : s} \\times ${p}`;
      case "div":
        return `\\frac{${s}}{${fractionTex(op.operand.b)}}`;
    }
  };
  return `${side(eq.left)} = ${side(eq.right)}`;
}

// Random practice equations

export type RandomEquation = RandomSides;

export function randomEquation(rng: Rng = Math.random, v = "x"): RandomEquation {
  for (;;) {
    const result = randomSides(rng, v);
    // Some draws come out already solved, such as `x = -6`: try again.
    if (getStatus(createEquation(result.left, result.right)).kind === "progress") {
      return result;
    }
  }
}
