// An operation applied to both sides. Shared by equations and inequations.

import { MathError } from "./errors";
import { div, frac, isNegative, isZero, type Fraction } from "./fraction";
import {
  addLinear,
  isConstant,
  scaleLinear,
  subLinear,
  type Linear,
} from "./linear";
import { parseSide } from "./parser";

export type OperationKind = "add" | "sub" | "mul" | "div";

export interface Operation {
  readonly kind: OperationKind;
  readonly operand: Linear;
}

export function parseOperation(
  kind: OperationKind,
  text: string,
  variable: string,
): Operation {
  const parsed = parseSide(text);
  if (parsed.variable !== null && parsed.variable !== variable) {
    throw new MathError("useVariable", { variable });
  }
  if (kind === "mul" || kind === "div") {
    if (!isConstant(parsed.linear)) throw new MathError("constantOnly");
    if (isZero(parsed.linear.b)) throw new MathError("zeroFactor");
  }
  return { kind, operand: parsed.linear };
}

/** For `mul` and `div`: the number each side is multiplied by. */
export function factorOf(op: Operation): Fraction {
  return op.kind === "div" ? div(frac(1), op.operand.b) : op.operand.b;
}

/** True when the operation multiplies or divides by a negative number. */
export function hasNegativeFactor(op: Operation): boolean {
  return (op.kind === "mul" || op.kind === "div") && isNegative(op.operand.b);
}

/** Applies the operation to one side. */
export function applyToSide(side: Linear, op: Operation): Linear {
  switch (op.kind) {
    case "add":
      return addLinear(side, op.operand);
    case "sub":
      return subLinear(side, op.operand);
    case "mul":
    case "div":
      return scaleLinear(side, factorOf(op));
  }
}
