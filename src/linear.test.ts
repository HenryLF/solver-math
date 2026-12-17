import { expect, test } from "bun:test";
import { frac } from "./fraction";
import { addLinear, constant, isConstant, scaleLinear, subLinear, variable } from "./linear";

test("linear arithmetic", () => {
  const p = { a: frac(2), b: frac(3) };
  const q = { a: frac(1, 2), b: frac(-1) };
  expect(addLinear(p, q)).toEqual({ a: frac(5, 2), b: frac(2) });
  expect(subLinear(p, q)).toEqual({ a: frac(3, 2), b: frac(4) });
  expect(scaleLinear(p, frac(1, 2))).toEqual({ a: frac(1), b: frac(3, 2) });
  expect(variable()).toEqual({ a: frac(1), b: frac(0) });
  expect(constant(frac(7))).toEqual({ a: frac(0), b: frac(7) });
  expect(isConstant(constant(frac(7)))).toBe(true);
  expect(isConstant(variable())).toBe(false);
});
