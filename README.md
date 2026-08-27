# Gomoku AI

> Five-in-a-Row (Gomoku / Renju) against a small **alpha-beta** game engine — zero runtime dependencies, fully unit-tested, and playable in the browser.

You play **Black** and move first. Connect five stones in a row — horizontally, vertically, or diagonally — before the AI (White) does. The AI is not a scripted opponent: it searches candidate moves with **alpha-beta pruning** and scores positions with a **pattern-based evaluation** (open/closed runs), so it both builds its own threats and blocks yours.

```bash
npm install
npm run dev      # play at http://localhost:5173
npm test         # 34 unit tests
npm run build    # production bundle in dist/
```

---

## Features

- **Real game AI** — depth-limited alpha-beta search with candidate pruning and a shape-based evaluation function (not random, not hardcoded).
- **Three difficulties** — `easy` (1-ply greedy), `medium` (depth-2 search), `hard` (depth-4 search).
- **Tactical correctness** — the AI always takes an immediate win and always blocks an opponent's immediate win.
- **Responsive Canvas UI** — mouse + touch input, hover preview, last-move marker, star points, crisp on high-DPI screens.
- **Undo & New Game** — revert a full round (your move + the AI reply) or start fresh.
- **Zero dependencies at runtime** — the engine is pure TypeScript; only dev tooling (Vite, Vitest, ESLint, Prettier) is installed.

---

## Architecture

The codebase strictly separates the **engine** (pure logic, no DOM, fully tested in Node) from the **UI** (Canvas rendering + pointer input). The engine never imports anything from the UI, so it can be unit-tested in isolation and reused anywhere.

```mermaid
graph TD
  subgraph UI["UI layer (browser)"]
    MAIN["main.ts — controller / game loop"]
    RENDER["render.ts — Canvas drawing"]
    INPUT["input.ts — pointer → cell"]
    MAIN --> RENDER
    MAIN --> INPUT
  end

  subgraph ENGINE["Engine (pure TypeScript, no DOM)"]
    IDX["index.ts — GameState API<br/>createGame / applyMove / getValidMoves"]
    AI["ai.ts — evaluatePoint / evaluateBoard<br/>generateCandidates / alpha-beta / chooseAIMove"]
    RULES["rules.ts — checkWinFrom / wouldWin / isBoardFull"]
    BOARD["board.ts — createBoard / placeOnBoard / isEmpty"]
    TYPES["types.ts — Player / Board / Point / GameState"]
    IDX --> AI
    IDX --> RULES
    AI --> RULES
    AI --> BOARD
    RULES --> BOARD
    BOARD --> TYPES
  end

  MAIN --> IDX
```

### Engine design

| Module | Responsibility |
| --- | --- |
| `types.ts` | Domain types: `Player`, `Board` (flat array), `Point`, `GameState`, `Difficulty`, win directions. |
| `board.ts` | Board primitives — immutable placement, bounds checks, empty-cell enumeration. |
| `rules.ts` | Win detection from the last move (O(run length), not full scan) and draw detection. |
| `ai.ts` | The brain: `lineScore` shape scoring, `evaluatePoint`/`evaluateBoard`, `generateCandidates` (only cells near stones), and `chooseAIMove` (immediate win/block guards + alpha-beta). |
| `index.ts` | Immutable game-state API consumed by the UI. |

### Why the AI is decent

1. **Candidate pruning** — only empty cells within 2 squares of an existing stone are considered (the whole board on an empty board is just the centre). This keeps branching small.
2. **Shape evaluation** — each line shape maps to a score by length and number of open ends (e.g. an open four is worth far more than a blocked four). The board score is your shapes minus the opponent's.
3. **Alpha-beta pruning** — explores the best candidate moves first (ordered by the same heuristic) so it can prune whole subtrees.
4. **Tactical guards** — before searching, the AI checks for an immediate win and an immediate opponent win, so it never overlooks a one-move threat.

---

## Getting started

### Prerequisites
- Node.js 20+ (developed with Node 22).

### Install & run
```bash
npm install
npm run dev      # Vite dev server, open the printed URL
```

### Build for production
```bash
npm run build    # tsc --noEmit && vite build  →  dist/
npm run preview  # serve the built bundle locally
```

### Test & lint
```bash
npm test         # vitest run  (34 tests)
npm run test:watch
npm run lint     # eslint
npm run format   # prettier --write .
```

---

## How to play

1. Pick a difficulty from the dropdown.
2. Click / tap any intersection to place a Black stone.
3. The AI replies with a White stone.
4. Connect five — win, lose, or draw. Use **Undo** to take back a round or **New Game** to reset.

---

## Extending the project

The engine is framework-agnostic; here are natural next steps:

- **Bigger / smaller boards** — pass a `size` to `createGame(size)`. The UI defaults to 15×15.
- **Stronger AI** — raise `HARD_DEPTH` in `ai.ts`, increase `CANDIDATE_CAP`, or add a transposition table / iterative deepening.
- **Threat-space search** — extend `evaluateBoard` with explicit "four-three" / "double-four" detection for tighter endgames.
- **Let the human play White** — flip `HUMAN` / `AI` in `src/ui/main.ts`.
- **Reuse the engine headlessly** — import from `src/engine` in a Node CLI or server; it has no DOM imports.
- **Replay / share** — serialize `GameState.board` to a string and add load/save (the state is already plain data).

---

## Deployment

The app is a static site (no backend). After `npm run build`, the `dist/` folder can be served by any static host:

- **GitHub Pages** — enable Pages on the `main` branch (`/root` or `/docs`); the build uses a relative `base: './'` so it works under `https://<user>.github.io/<repo>/`.
- **Netlify / Vercel / Cloudflare Pages** — set the build command to `npm run build` and the publish directory to `dist`.
- **Any web server** — `npx serve dist` or copy `dist/` to your server root.

---

## Project layout

```
gomoku-ai/
├── index.html              # Vite entry
├── src/
│   ├── engine/             # pure logic, no DOM
│   │   ├── types.ts
│   │   ├── board.ts
│   │   ├── rules.ts
│   │   ├── ai.ts
│   │   ├── index.ts        # public GameState API
│   │   └── *.test.ts       # Vitest suites
│   └── ui/
│       ├── main.ts         # controller
│       ├── render.ts       # Canvas drawing
│       ├── input.ts        # pointer → cell
│       └── styles.css
├── package.json
├── tsconfig.json
├── vite.config.ts
├── eslint.config.js
└── .prettierrc
```

## License

MIT
