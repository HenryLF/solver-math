# solver-math

The math core shared by the `equation` and `inequation` sites. Pure TypeScript: no DOM, no UI, no dependencies. All numbers are exact fractions.

| Module | Content |
| --- | --- |
| `errors` | `MathError` and its codes (the sites translate the codes) |
| `fraction` | exact rational numbers |
| `linear` | the type `a·x + b` and its arithmetic |
| `parser` | text → `Linear` |
| `operation` | an operation applied to both sides: parsing and applying to one side |
| `format` | TeX and plain text for fractions and linear expressions |
| `tokens` | `Linear` → list of objects to draw |
| `random` | random practice problems (two sides, integer solution) |
| `equation` | equations: steps, status, formatting (`÷`, unsimplified line), random equation |
| `inequation` | inequations: relations, flipping on a negative factor, status, formatting (`× 1/n`), intervals, random inequation |

## Use

The sites depend on it by path and import the modules they need:

```json
"dependencies": { "solver-math": "file:../solver-math" }
```

```ts
import { firstStep, nextStep } from "solver-math/inequation";
import { fractionTex } from "solver-math/format";
```

The package ships TypeScript sources (no build step): Bun bundles them with the site.

## Tests

```bash
bun test
```

Bun links each file of the package into the site's `node_modules`, so edits are picked up at once, but after **adding** a file run `bun install` again in each site.
