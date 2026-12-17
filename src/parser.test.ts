import { expect, test } from "bun:test";
import { MathError, type MathErrorCode } from "./errors";
import { frac, type Fraction } from "./fraction";
import { normalizeInput, parseSide } from "./parser";

const cases: [string, Fraction, Fraction][] = [
  ["2x + 3", frac(2), frac(3)],
  ["3(x - 1)", frac(3), frac(-3)],
  ["x/2 + 1", frac(1, 2), frac(1)],
  ["1.5x", frac(3, 2), frac(0)],
  ["1,5", frac(0), frac(3, 2)],
  ["-(x - 4)", frac(-1), frac(4)],
  ["2x - x", frac(1), frac(0)],
  ["1/2x", frac(1, 2), frac(0)],
  ["2 × 3 − 1", frac(0), frac(5)],
  ["(x + 1)(3)", frac(3), frac(3)],
  ["1.25", frac(0), frac(5, 4)],
  ["6 ÷ 3 : 2", frac(0), frac(1)],
  ["x/-2", frac(-1, 2), frac(0)],
  ["+x · 2", frac(2), frac(0)],
];

for (const [text, a, b] of cases) {
  test(`parses ${text}`, () => {
    expect(parseSide(text).linear).toEqual({ a, b });
  });
}

test("reports the variable", () => {
  expect(parseSide("2y + 1").variable).toBe("y");
  expect(parseSide("12").variable).toBeNull();
});

test("normalizeInput", () => {
  expect(normalizeInput("2×3·4÷5:6−1,5")).toBe("2*3*4/5/6-1.5");
});

const errors: [string, MathErrorCode][] = [
  ["", "emptyExpression"],
  ["   ", "emptyExpression"],
  ["x*x", "notFirstDegree"],
  ["xx", "notFirstDegree"],
  ["1/x", "divideByVariable"],
  ["2x + y", "oneVariable"],
  ["x + X", "oneVariable"],
  ["1/0", "divisionByZero"],
  ["(x + 1", "invalidExpression"],
  ["2 +", "invalidExpression"],
  ["x2", "invalidExpression"],
  ["2 3", "invalidExpression"],
  ["()", "invalidExpression"],
  ["2 = 3", "unexpectedChar"],
  ["2 $ 3", "unexpectedChar"],
  ["1234567890", "numberTooLong"],
  ["12345.67890", "numberTooLong"],
];

for (const [text, code] of errors) {
  test(`rejects "${text}" with ${code}`, () => {
    let caught: unknown;
    try {
      parseSide(text);
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(MathError);
    expect((caught as MathError).code).toBe(code);
  });
}

test("unexpectedChar carries the character", () => {
  try {
    parseSide("2 $ 3");
    throw new Error("should have thrown");
  } catch (e) {
    expect((e as MathError).params).toEqual({ char: "$" });
  }
});
