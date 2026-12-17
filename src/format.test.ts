import { expect, test } from "bun:test";
import {
  createEquation,
  equationTex,
  equationText,
  operationTex,
  parseOperation,
  shownTex,
  type OperationKind,
} from "./equation";
import { fractionTex, fractionText, linearTex, rawSideTex } from "./format";
import { frac, type Fraction } from "./fraction";

test("fractionTex and fractionText", () => {
  expect(fractionTex(frac(3))).toBe("3");
  expect(fractionTex(frac(-3))).toBe("-3");
  expect(fractionTex(frac(3, 2))).toBe("\\frac{3}{2}");
  expect(fractionTex(frac(-3, 2))).toBe("-\\frac{3}{2}");
  expect(fractionText(frac(3))).toBe("3");
  expect(fractionText(frac(-3))).toBe("-3");
  expect(fractionText(frac(3, 2))).toBe("3/2");
  expect(fractionText(frac(-3, 2))).toBe("-3/2");
});

const linears: [Fraction, Fraction, string][] = [
  [frac(2), frac(3), "2x + 3"],
  [frac(3), frac(-3), "3x - 3"],
  [frac(1), frac(0), "x"],
  [frac(-1), frac(4), "-x + 4"],
  [frac(1, 2), frac(-1), "\\frac{1}{2}x - 1"],
  [frac(-3, 2), frac(0), "-\\frac{3}{2}x"],
  [frac(0), frac(7), "7"],
  [frac(0), frac(-5, 3), "-\\frac{5}{3}"],
  [frac(0), frac(0), "0"],
];

for (const [a, b, expected] of linears) {
  test(`linearTex gives ${expected}`, () => {
    expect(linearTex({ a, b }, "x")).toBe(expected);
  });
}

test("equationTex and equationText", () => {
  const eq = createEquation("x/2 - 1", "3");
  expect(equationTex(eq)).toBe("\\frac{1}{2}x - 1 = 3");
  expect(equationText(eq)).toBe("1/2x - 1 = 3");
});

const labels: [OperationKind, string, string][] = [
  ["add", "3", "+ 3"],
  ["sub", "2x", "- 2x"],
  ["sub", "2x + 1", "- \\left(2x + 1\\right)"],
  ["mul", "2", "\\times 2"],
  ["mul", "-1", "\\times \\left(-1\\right)"],
  ["div", "1/2", "\\div \\frac{1}{2}"],
];

for (const [kind, operand, expected] of labels) {
  test(`operationTex gives ${expected}`, () => {
    expect(operationTex(parseOperation(kind, operand, "x"), "x")).toBe(expected);
  });
}

const shown: [[string, string], OperationKind, string, string][] = [
  [["2x + 3", "7"], "sub", "3", "2x + 3 - 3 = 7 - 3"],
  [["3x - 3", "2x + 5"], "sub", "2x", "3x - 3 - 2x = 2x + 5 - 2x"],
  [["2x", "4"], "div", "2", "\\frac{2x}{2} = \\frac{4}{2}"],
  [
    ["x/2 + 1", "4"],
    "mul",
    "2",
    "\\left(\\frac{1}{2}x + 1\\right) \\times 2 = 4 \\times 2",
  ],
  [["3", "-x"], "mul", "-1", "3 \\times \\left(-1\\right) = -x \\times \\left(-1\\right)"],
  [["x", "1"], "add", "2x + 1", "x + \\left(2x + 1\\right) = 1 + \\left(2x + 1\\right)"],
];

for (const [sides, kind, operand, expected] of shown) {
  test(`shownTex gives ${expected}`, () => {
    const eq = createEquation(...sides);
    expect(shownTex(eq, parseOperation(kind, operand, "x"))).toBe(expected);
  });
}

test("rawSideTex", () => {
  expect(rawSideTex("  2×x − 1,5 ")).toBe("2 \\cdot x - 1.5");
});
