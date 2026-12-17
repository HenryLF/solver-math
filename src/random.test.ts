import { expect, test } from "bun:test";
import { createEquation, getStatus, randomEquation } from "./equation";
import { frac } from "./fraction";
import type { Rng } from "./random";

/** A small seeded generator (mulberry32), so failures can be reproduced. */
function seeded(seed: number): Rng {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("random equations parse, are unsolved, and have the stated integer solution", () => {
  for (let seed = 0; seed < 2000; seed++) {
    const r = randomEquation(seeded(seed));
    const label = `seed ${seed}: ${r.left} = ${r.right}`;
    expect(Number.isInteger(r.solution), label).toBe(true);
    const eq = createEquation(r.left, r.right);
    expect(eq.variable, label).toBe("x");
    expect(getStatus(eq).kind, label).toBe("progress");
    // Plugging the solution in makes both sides equal.
    const at = (side: typeof eq.left) =>
      (side.a.n / side.a.d) * r.solution + side.b.n / side.b.d;
    expect(at(eq.left), label).toBeCloseTo(at(eq.right));
    // And it is the only solution: the x coefficients differ.
    expect(eq.left.a, label).not.toEqual(eq.right.a);
    expect(frac(r.solution)).toBeDefined();
  }
});

test("the variable letter can be chosen", () => {
  const r = randomEquation(seeded(1), "y");
  expect(createEquation(r.left, r.right).variable).toBe("y");
});
