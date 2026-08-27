# Contributing to Gomoku AI

Thanks for helping improve the project. This document keeps the codebase consistent with the engineering standards it was built on.

## Architecture rules (non-negotiable)

- **The engine must stay DOM-free.** `src/engine/**` may not import from `src/ui/**` or reference `window` / `document` / `canvas`. This is what makes the logic unit-testable in Node.
- **The UI may depend on the engine, never the reverse.**
- **State is immutable.** Game transformations return a new `GameState`; never mutate a board or state in place outside of the dedicated helpers in `board.ts`.

## Tech stack

- TypeScript with `strict` mode (including `noUnusedLocals` / `noUnusedParameters`).
- Vite for the dev server and production build.
- Vitest for unit tests (`src/**/*.test.ts`).
- ESLint (flat config) + Prettier for formatting.

## Before opening a pull request

Run the full local gate and make sure everything is green:

```bash
npm run lint     # eslint . — must report no errors
npm test         # vitest run — all tests must pass
npm run build    # tsc --noEmit && vite build — must succeed
```

`npm run build` already runs `tsc --noEmit` before bundling, so a successful build implies the type check passed.

## Coding conventions

- **Formatting** is enforced by Prettier: 100-char print width, single quotes, semicolons, trailing commas. Run `npm run format` before committing.
- **Naming** — `camelCase` for variables/functions, `PascalCase` for types/interfaces. Prefer descriptive names (`checkWinFrom`, `generateCandidates`) over abbreviations.
- **Pure functions** — engine functions should be pure and total where possible; return values rather than mutating inputs.
- **Tests** — every new engine function needs unit tests covering the happy path and at least one edge case (bounds, empty input, terminal state). The AI must keep its win/block guarantees covered.
- **No new runtime dependencies** unless discussed — the project is intentionally dependency-free at runtime.

## Commit messages

Use short, imperative subjects:

```
add transposition table to alpha-beta search
fix off-by-one in candidate radius
```

## Reporting issues

Open an issue with: the difficulty used, the board state (or a sequence of moves), and the expected vs. actual behaviour.
