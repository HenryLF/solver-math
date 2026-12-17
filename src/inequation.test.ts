import { expect, test } from "bun:test";
import { frac } from "./fraction";
import {
  createInequation,
  firstStep,
  flipRelation,
  getStatus,
  holds,
  inequationTex,
  inequationText,
  intervalTex,
  nextStep,
  operationTex,
  parseOperation,
  randomInequation,
  solutionTex,
  type OperationKind,
  type Relation,
  type Status,
} from "./inequation";
import type { Rng } from "./random";

test("flipRelation and holds", () => {
  expect(flipRelation("lt")).toBe("gt");
  expect(flipRelation("ge")).toBe("le");
  expect(holds(frac(1), "lt", frac(2))).toBe(true);
  expect(holds(frac(2), "lt", frac(2))).toBe(false);
  expect(holds(frac(2), "le", frac(2))).toBe(true);
  expect(holds(frac(1, 2), "gt", frac(1, 3))).toBe(true);
  expect(holds(frac(-1), "ge", frac(0))).toBe(false);
});

interface Sequence {
  start: [string, Relation, string];
  first: string;
  ops: [OperationKind, string, string, boolean][]; // kind, operand, result, flipped
  solved: Status;
}

const sequences: Sequence[] = [
  {
    start: ["2x + 3", "lt", "7"],
    first: "2x + 3 < 7",
    ops: [
      ["sub", "3", "2x < 4", false],
      ["div", "2", "x < 2", false],
    ],
    solved: { kind: "solved", relation: "lt", value: frac(2) },
  },
  {
    start: ["5", "le", "2 - x"],
    first: "5 \\leqslant -x + 2",
    ops: [
      ["sub", "2", "3 \\leqslant -x", false],
      ["mul", "-1", "-3 \\geqslant x", true],
    ],
    // -3 ≥ x, read with the variable on the left.
    solved: { kind: "solved", relation: "le", value: frac(-3) },
  },
  {
    start: ["-3x", "gt", "6"],
    first: "-3x > 6",
    ops: [["div", "-3", "x < -2", true]],
    solved: { kind: "solved", relation: "lt", value: frac(-2) },
  },
  {
    start: ["3(x - 1)", "ge", "2x + 5"],
    first: "3x - 3 \\geqslant 2x + 5",
    ops: [
      ["sub", "2x", "x - 3 \\geqslant 5", false],
      ["add", "3", "x \\geqslant 8", false],
    ],
    solved: { kind: "solved", relation: "ge", value: frac(8) },
  },
];

for (const seq of sequences) {
  test(`solves ${seq.first}`, () => {
    let step = firstStep(...seq.start);
    expect(step.op).toBeNull();
    expect(step.flipped).toBe(false);
    expect(inequationTex(step.inequation)).toBe(seq.first);
    for (const [kind, operand, expected, flipped] of seq.ops) {
      expect(getStatus(step.inequation).kind).toBe("progress");
      const op = parseOperation(kind, operand, step.inequation.variable);
      step = nextStep(step.inequation, op);
      expect(inequationTex(step.inequation)).toBe(expected);
      expect(step.flipped).toBe(flipped);
    }
    expect(getStatus(step.inequation)).toEqual(seq.solved);
  });
}

test("status when the variable cancels out", () => {
  const status = (l: string, r: Relation, right: string) =>
    getStatus(createInequation(l, r, right)).kind;
  expect(status("x + 1", "lt", "x + 2")).toBe("identity");
  expect(status("x + 1", "gt", "x + 2")).toBe("contradiction");
  expect(status("x", "lt", "x")).toBe("contradiction");
  expect(status("x", "le", "x")).toBe("identity");
  expect(status("2x", "lt", "4")).toBe("progress");
  expect(status("-x", "lt", "4")).toBe("progress");
});

test("first step shows the typed line only when it differs", () => {
  expect(firstStep("3(x - 1)", "le", "2x + 5").shownTex).toBe(
    "3(x - 1) \\leqslant 2x + 5",
  );
  expect(firstStep("2x+3", "lt", "7").shownTex).toBeNull();
});

const shown: [[string, Relation, string], OperationKind, string, string][] = [
  [["2x + 3", "lt", "7"], "sub", "3", "2x + 3 - 3 < 7 - 3"],
  [["2x", "lt", "4"], "div", "2", "2x \\times \\frac{1}{2} < 4 \\times \\frac{1}{2}"],
  [
    ["x/5 + 1", "lt", "0"],
    "mul",
    "-1",
    "\\left(\\frac{1}{5}x + 1\\right) \\times \\left(-1\\right) > 0 \\times \\left(-1\\right)",
  ],
];

for (const [start, kind, operand, expected] of shown) {
  test(`unsimplified line ${expected}`, () => {
    const q = createInequation(...start);
    const step = nextStep(q, parseOperation(kind, operand, "x"));
    expect(step.shownTex).toBe(expected);
  });
}

const labels: [OperationKind, string, string][] = [
  ["add", "3", "+ 3"],
  ["sub", "2x + 1", "- \\left(2x + 1\\right)"],
  ["mul", "2", "\\times 2"],
  ["mul", "-1", "\\times \\left(-1\\right)"],
  // A division is shown as a multiplication by the inverse.
  ["div", "2", "\\times \\frac{1}{2}"],
  ["div", "-3", "\\times \\left(-\\frac{1}{3}\\right)"],
  ["div", "1/2", "\\times 2"],
  ["div", "2/3", "\\times \\frac{3}{2}"],
];

for (const [kind, operand, expected] of labels) {
  test(`operationTex ${kind} ${operand} gives ${expected}`, () => {
    expect(operationTex(parseOperation(kind, operand, "x"), "x")).toBe(expected);
  });
}

test("text, solution and interval formatting", () => {
  expect(inequationText(createInequation("x/2 - 1", "ge", "3"))).toBe(
    "1/2x - 1 ≥ 3",
  );
  expect(solutionTex("x", "le", frac(3, 2))).toBe("x \\leqslant \\frac{3}{2}");
  expect(intervalTex("lt", frac(2), "fr")).toBe("\\left]-\\infty\\,;\\,2\\right[");
  expect(intervalTex("le", frac(2), "fr")).toBe("\\left]-\\infty\\,;\\,2\\right]");
  expect(intervalTex("gt", frac(2), "fr")).toBe("\\left]2\\,;\\,+\\infty\\right[");
  expect(intervalTex("ge", frac(2), "fr")).toBe("\\left[2\\,;\\,+\\infty\\right[");
  expect(intervalTex("lt", frac(2), "en")).toBe("\\left(-\\infty,\\,2\\right)");
  expect(intervalTex("ge", frac(2), "en")).toBe("\\left[2,\\,+\\infty\\right)");
});

function seeded(seed: number): Rng {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("random inequations parse, are unsolved, and use every relation", () => {
  const seen = new Set<Relation>();
  for (let seed = 0; seed < 1000; seed++) {
    const r = randomInequation(seeded(seed));
    const q = createInequation(r.left, r.relation, r.right);
    expect(getStatus(q).kind, `seed ${seed}`).toBe("progress");
    expect(q.left.a).not.toEqual(q.right.a);
    seen.add(r.relation);
  }
  expect(seen.size).toBe(4);
});
