import { expect, test } from "bun:test";
import { MathError } from "./errors";
import { abs, add, div, eq, frac, isInteger, isNegative, isZero, mul, neg, sub } from "./fraction";

test("frac normalizes sign, reduces, and has a single zero", () => {
  expect(frac(2, 4)).toEqual({ n: 1, d: 2 });
  expect(frac(3, -6)).toEqual({ n: -1, d: 2 });
  expect(frac(-3, -6)).toEqual({ n: 1, d: 2 });
  expect(frac(0, -5)).toEqual({ n: 0, d: 1 });
  expect(Object.is(frac(-0).n, 0)).toBe(true);
  expect(frac(7)).toEqual({ n: 7, d: 1 });
});

test("frac rejects a zero denominator and unsafe integers", () => {
  expect(() => frac(1, 0)).toThrow(MathError);
  expect(() => frac(2 ** 53)).toThrow(MathError);
  expect(() => frac(0.5)).toThrow(MathError);
  try {
    frac(1, 0);
  } catch (e) {
    expect((e as MathError).code).toBe("divisionByZero");
  }
  try {
    mul(frac(2 ** 40), frac(2 ** 40));
  } catch (e) {
    expect((e as MathError).code).toBe("numberTooLarge");
  }
});

test("arithmetic", () => {
  expect(add(frac(1, 2), frac(1, 3))).toEqual(frac(5, 6));
  expect(sub(frac(1, 2), frac(1, 3))).toEqual(frac(1, 6));
  expect(mul(frac(2, 3), frac(3, 4))).toEqual(frac(1, 2));
  expect(div(frac(1, 2), frac(-1, 4))).toEqual(frac(-2));
  expect(neg(frac(1, 2))).toEqual(frac(-1, 2));
  expect(abs(frac(-5, 3))).toEqual(frac(5, 3));
  expect(() => div(frac(1), frac(0))).toThrow(MathError);
});

test("predicates", () => {
  expect(eq(frac(2, 4), frac(1, 2))).toBe(true);
  expect(eq(frac(1, 2), frac(1, 3))).toBe(false);
  expect(isZero(frac(0))).toBe(true);
  expect(isNegative(frac(-1, 2))).toBe(true);
  expect(isNegative(frac(0))).toBe(false);
  expect(isInteger(frac(4, 2))).toBe(true);
  expect(isInteger(frac(1, 2))).toBe(false);
});
