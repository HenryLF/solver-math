import { MathError } from "./errors";
import { div, frac, isZero, type Fraction } from "./fraction";
import {
  addLinear,
  constant,
  isConstant,
  scaleLinear,
  subLinear,
  variable,
  type Linear,
} from "./linear";

type Symbol = "+" | "-" | "*" | "/" | "(" | ")";

type Token =
  | { readonly type: "num"; readonly value: Fraction }
  | { readonly type: "var"; readonly name: string }
  | { readonly type: "sym"; readonly value: Symbol };

const MAX_DIGITS = 9;
const SYMBOLS = "+-*/()";

export function normalizeInput(text: string): string {
  return text
    .replace(/[×·]/g, "*")
    .replace(/[÷:]/g, "/")
    .replace(/−/g, "-")
    .replace(/,/g, ".");
}

function isDigit(c: string | undefined): c is string {
  return c !== undefined && c >= "0" && c <= "9";
}

function tokenize(text: string): { tokens: Token[]; variable: string | null } {
  const tokens: Token[] = [];
  let variableName: string | null = null;
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === undefined) break;
    if (/\s/.test(c)) {
      i++;
    } else if (isDigit(c)) {
      let digits = "";
      while (isDigit(text[i])) digits += text[i++];
      let decimals = 0;
      if (text[i] === "." && isDigit(text[i + 1])) {
        i++;
        while (isDigit(text[i])) {
          digits += text[i++];
          decimals++;
        }
      }
      if (digits.length > MAX_DIGITS) throw new MathError("numberTooLong");
      tokens.push({ type: "num", value: frac(Number(digits), 10 ** decimals) });
    } else if (/[a-zA-Z]/.test(c)) {
      if (variableName !== null && variableName !== c) {
        throw new MathError("oneVariable");
      }
      variableName = c;
      tokens.push({ type: "var", name: c });
      i++;
    } else if (SYMBOLS.includes(c)) {
      tokens.push({ type: "sym", value: c as Symbol });
      i++;
    } else {
      // Report whole code points, so an emoji is not cut in half.
      const char = String.fromCodePoint(text.codePointAt(i) ?? 0);
      throw new MathError("unexpectedChar", { char });
    }
  }
  return { tokens, variable: variableName };
}

function multiply(p: Linear, q: Linear): Linear {
  if (!isConstant(p) && !isConstant(q)) throw new MathError("notFirstDegree");
  return isConstant(p) ? scaleLinear(q, p.b) : scaleLinear(p, q.b);
}

function divide(p: Linear, q: Linear): Linear {
  if (!isConstant(q)) throw new MathError("divideByVariable");
  if (isZero(q.b)) throw new MathError("divisionByZero");
  return scaleLinear(p, div(frac(1), q.b));
}

export function parseSide(text: string): {
  linear: Linear;
  variable: string | null;
} {
  const normalized = normalizeInput(text);
  if (normalized.trim() === "") throw new MathError("emptyExpression");
  const { tokens, variable: variableName } = tokenize(normalized);
  let pos = 0;

  const isSym = (value: Symbol): boolean => {
    const token = tokens[pos];
    return token !== undefined && token.type === "sym" && token.value === value;
  };

  function expr(): Linear {
    let result = term();
    for (;;) {
      if (isSym("+")) {
        pos++;
        result = addLinear(result, term());
      } else if (isSym("-")) {
        pos++;
        result = subLinear(result, term());
      } else {
        return result;
      }
    }
  }

  function term(): Linear {
    let result = unary();
    for (;;) {
      if (isSym("*")) {
        pos++;
        result = multiply(result, unary());
      } else if (isSym("/")) {
        pos++;
        result = divide(result, unary());
      } else if (tokens[pos]?.type === "var" || isSym("(")) {
        result = multiply(result, unary()); // implicit multiplication
      } else {
        return result;
      }
    }
  }

  function unary(): Linear {
    if (isSym("-")) {
      pos++;
      return scaleLinear(unary(), frac(-1));
    }
    if (isSym("+")) {
      pos++;
      return unary();
    }
    return primary();
  }

  function primary(): Linear {
    const token = tokens[pos];
    if (token === undefined) throw new MathError("invalidExpression");
    pos++;
    if (token.type === "num") return constant(token.value);
    if (token.type === "var") return variable();
    if (token.value !== "(") throw new MathError("invalidExpression");
    const inner = expr();
    if (!isSym(")")) throw new MathError("invalidExpression");
    pos++;
    return inner;
  }

  const linear = expr();
  if (pos < tokens.length) throw new MathError("invalidExpression");
  return { linear, variable: variableName };
}
