import { expect, test } from "bun:test";
import { frac } from "./fraction";
import { parseSide } from "./parser";
import { MAX_TOKENS, sideTokens, type Token } from "./tokens";

const tokens = (text: string): Token[] => sideTokens(parseSide(text).linear);
const whole = (kind: Token["kind"], negative = false): Token => ({
  kind,
  negative,
  fill: frac(1),
  badge: null,
});

test("2x + 3", () => {
  expect(tokens("2x + 3")).toEqual([
    whole("var"),
    whole("var"),
    whole("unit"),
    whole("unit"),
    whole("unit"),
  ]);
});

test("-x", () => {
  expect(tokens("-x")).toEqual([whole("var", true)]);
});

test("1/2x", () => {
  expect(tokens("1/2x")).toEqual([
    { kind: "var", negative: false, fill: frac(1, 2), badge: null },
  ]);
});

test("-5/2", () => {
  expect(tokens("-5/2")).toEqual([
    whole("unit", true),
    whole("unit", true),
    { kind: "unit", negative: true, fill: frac(1, 2), badge: null },
  ]);
});

test("25", () => {
  expect(tokens("25")).toEqual([
    { kind: "unit", negative: false, fill: frac(1), badge: "×25" },
  ]);
});

test("0", () => {
  expect(tokens("0")).toEqual([]);
});

test("the limit is MAX_TOKENS whole objects", () => {
  expect(tokens(`${MAX_TOKENS}`)).toHaveLength(MAX_TOKENS);
  expect(tokens(`${MAX_TOKENS}.5`)).toHaveLength(MAX_TOKENS + 1);
  expect(tokens(`-${MAX_TOKENS + 1}.5x`)).toEqual([
    { kind: "var", negative: true, fill: frac(1), badge: "×27/2" },
  ]);
});
