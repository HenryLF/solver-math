import { expect, test } from "bun:test";
import {
  createEquation,
  equationTex,
  firstStep,
  getStatus,
  nextStep,
  parseOperation,
  type OperationKind,
} from "./equation";
import { MathError, type MathErrorCode } from "./errors";
import { frac, type Fraction } from "./fraction";

function codeOf(fn: () => unknown): MathErrorCode | null {
  try {
    fn();
  } catch (e) {
    expect(e).toBeInstanceOf(MathError);
    return (e as MathError).code;
  }
  return null;
}

test("createEquation errors", () => {
  expect(codeOf(() => createEquation("3", "3"))).toBe("needVariable");
  expect(codeOf(() => createEquation("x", "y"))).toBe("oneVariable");
  expect(codeOf(() => createEquation("", "x"))).toBe("emptyExpression");
});

test("createEquation takes the variable from either side", () => {
  expect(createEquation("5", "2 - y").variable).toBe("y");
});

interface Sequence {
  start: [string, string];
  first: string;
  ops: [OperationKind, string, string][]; // kind, operand, expected equation
  value: Fraction;
}

const sequences: Sequence[] = [
  {
    start: ["2x + 3", "7"],
    first: "2x + 3 = 7",
    ops: [
      ["sub", "3", "2x = 4"],
      ["div", "2", "x = 2"],
    ],
    value: frac(2),
  },
  {
    start: ["3(x - 1)", "2x + 5"],
    first: "3x - 3 = 2x + 5",
    ops: [
      ["sub", "2x", "x - 3 = 5"],
      ["add", "3", "x = 8"],
    ],
    value: frac(8),
  },
  {
    start: ["x/2 + 1", "4"],
    first: "\\frac{1}{2}x + 1 = 4",
    ops: [
      ["mul", "2", "x + 2 = 8"],
      ["sub", "2", "x = 6"],
    ],
    value: frac(6),
  },
  {
    start: ["5", "2 - x"],
    first: "5 = -x + 2",
    ops: [
      ["sub", "2", "3 = -x"],
      ["mul", "-1", "-3 = x"],
    ],
    value: frac(-3),
  },
  {
    start: ["0.5x", "1,5"],
    first: "\\frac{1}{2}x = \\frac{3}{2}",
    ops: [["div", "1/2", "x = 3"]],
    value: frac(3),
  },
];

for (const seq of sequences) {
  test(`solves ${seq.start.join(" = ")}`, () => {
    let step = firstStep(...seq.start);
    expect(step.op).toBeNull();
    expect(equationTex(step.equation)).toBe(seq.first);
    for (const [kind, operand, expected] of seq.ops) {
      expect(getStatus(step.equation).kind).not.toBe("solved");
      const op = parseOperation(kind, operand, step.equation.variable);
      step = nextStep(step.equation, op);
      expect(step.op).toBe(op);
      expect(equationTex(step.equation)).toBe(expected);
    }
    expect(getStatus(step.equation)).toEqual({ kind: "solved", value: seq.value });
  });
}

test("status", () => {
  const status = (l: string, r: string) => getStatus(createEquation(l, r)).kind;
  expect(status("x + 1", "x + 2")).toBe("contradiction");
  expect(status("2(x + 1)", "2x + 2")).toBe("identity");
  expect(status("x", "x")).toBe("identity");
  expect(status("2x", "4")).toBe("progress");
});

test("parseOperation errors", () => {
  expect(codeOf(() => parseOperation("mul", "x", "x"))).toBe("constantOnly");
  expect(codeOf(() => parseOperation("div", "0", "x"))).toBe("zeroFactor");
  expect(codeOf(() => parseOperation("mul", "0", "x"))).toBe("zeroFactor");
  expect(codeOf(() => parseOperation("add", "y", "x"))).toBe("useVariable");
  try {
    parseOperation("add", "y", "x");
  } catch (e) {
    expect((e as MathError).params).toEqual({ variable: "x" });
  }
});

test("add and sub accept any linear operand", () => {
  expect(parseOperation("sub", "2x + 1", "x").operand).toEqual({
    a: frac(2),
    b: frac(1),
  });
});

test("first step shows the typed line only when it differs", () => {
  expect(firstStep("3(x - 1)", "2x + 5").shownTex).toBe("3(x - 1) = 2x + 5");
  expect(firstStep("2x+3", "7").shownTex).toBeNull();
  expect(firstStep("2*x", "4").shownTex).toBe("2 \\cdot x = 4");
});

test("nextStep keeps the unsimplified line", () => {
  const first = firstStep("2x + 3", "7");
  const step = nextStep(first.equation, parseOperation("sub", "3", "x"));
  expect(step.shownTex).toBe("2x + 3 - 3 = 7 - 3");
});
