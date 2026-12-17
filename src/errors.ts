export type MathErrorCode =
  | "emptyExpression"
  | "invalidExpression"
  | "unexpectedChar"
  | "numberTooLong"
  | "numberTooLarge"
  | "divisionByZero"
  | "notFirstDegree"
  | "divideByVariable"
  | "oneVariable"
  | "needVariable"
  | "useVariable"
  | "constantOnly"
  | "zeroFactor";

export class MathError extends Error {
  constructor(
    readonly code: MathErrorCode,
    readonly params: Record<string, string> = {},
  ) {
    super(code);
  }
}
