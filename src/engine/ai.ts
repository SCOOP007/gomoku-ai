import { cloneBoard, getCell, idx, inBounds, isEmpty, placeOnBoard } from './board';
import { checkWinFrom, wouldWin } from './rules';
import { DIRECTIONS, type Board, type Difficulty, type Player, type Point } from './types';

/** Side length used when none is supplied. */
export const DEFAULT_SIZE = 15;

/** How far (in cells) around an existing stone we consider candidate moves. */
const CANDIDATE_RADIUS = 2;

/** Max candidates examined at each interior search node (keeps branching bounded). */
const CANDIDATE_CAP = 12;

/** Search depth per difficulty. */
const MEDIUM_DEPTH = 2;
const HARD_DEPTH = 4;

/** Score returned when a side has already won; `+depth` favours sooner wins. */
const WIN_SCORE = 10_000_000;

/** Weight applied to the opponent's threat when scoring a move (slightly > 1 to block). */
const DEFENSE_WEIGHT = 1.05;

const other = (p: Player): Player => (p === 1 ? 2 : 1);

/**
 * Map a (consecutive count, open ends) line shape to a score. Open ends are
 * cells directly beyond the run that are still empty; a wall or enemy stone
 * closes an end. Five-or-more is an immediate win.
 */
export function lineScore(count: number, openEnds: number): number {
  if (count >= 5) return 1_000_000;
  if (count === 4) return openEnds === 2 ? 100_000 : openEnds === 1 ? 10_000 : 0;
  if (count === 3) return openEnds === 2 ? 5_000 : openEnds === 1 ? 500 : 0;
  if (count === 2) return openEnds === 2 ? 200 : openEnds === 1 ? 50 : 0;
  if (count === 1) return openEnds === 2 ? 10 : openEnds === 1 ? 1 : 0;
  return 0;
}

/**
 * Examine the line through `(x, y)` in one direction, treating `(x, y)` as
 * occupied by `player`. Returns the length of the resulting run and how many
 * of its two ends are open.
 */
function evalDirection(
  board: Board,
  size: number,
  x: number,
  y: number,
  dir: Point,
  player: Player,
): { count: number; openEnds: number } {
  let count = 1;
  let openEnds = 0;

  // Forward.
  let fx = x + dir.x;
  let fy = y + dir.y;
  while (inBounds(size, fx, fy) && getCell(board, size, fx, fy) === player) {
    count++;
    fx += dir.x;
    fy += dir.y;
  }
  if (inBounds(size, fx, fy) && getCell(board, size, fx, fy) === 0) openEnds++;

  // Backward.
  let bx = x - dir.x;
  let by = y - dir.y;
  while (inBounds(size, bx, by) && getCell(board, size, bx, by) === player) {
    count++;
    bx -= dir.x;
    by -= dir.y;
  }
  if (inBounds(size, bx, by) && getCell(board, size, bx, by) === 0) openEnds++;

  return { count, openEnds };
}

/**
 * Value of `player` placing a stone at the empty cell `(x, y)`, summed across
 * all four directions. Higher means a stronger shape is created there.
 */
export function evaluatePoint(board: Board, size: number, x: number, y: number, player: Player): number {
  if (!isEmpty(board, size, x, y)) return 0;
  let score = 0;
  for (const dir of DIRECTIONS) {
    const { count, openEnds } = evalDirection(board, size, x, y, dir, player);
    score += lineScore(count, openEnds);
  }
  return score;
}

/**
 * Full-board evaluation from `player`'s perspective: the sum of `player`'s
 * line shapes minus the opponent's. Each maximal run is scored exactly once.
 */
export function evaluateBoard(board: Board, size: number, player: Player): number {
  let mine = 0;
  let theirs = 0;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cell = getCell(board, size, x, y);
      if (cell === 0) continue;
      for (const dir of DIRECTIONS) {
        const px = x - dir.x;
        const py = y - dir.y;
        const isRunStart = !inBounds(size, px, py) || getCell(board, size, px, py) !== cell;
        if (!isRunStart) continue;
        const { count, openEnds } = evalDirection(board, size, x, y, dir, cell);
        const s = lineScore(count, openEnds);
        if (cell === player) mine += s;
        else theirs += s;
      }
    }
  }
  return mine - theirs;
}

/**
 * Candidate moves: every empty cell within {@link CANDIDATE_RADIUS} of an
 * existing stone. On an empty board the centre is the only candidate.
 */
export function generateCandidates(board: Board, size: number, radius = CANDIDATE_RADIUS): Point[] {
  const seen = new Set<number>();
  const candidates: Point[] = [];
  let hasStone = false;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (getCell(board, size, x, y) === 0) continue;
      hasStone = true;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (!inBounds(size, nx, ny)) continue;
          if (getCell(board, size, nx, ny) !== 0) continue;
          const key = idx(size, nx, ny);
          if (seen.has(key)) continue;
          seen.add(key);
          candidates.push({ x: nx, y: ny });
        }
      }
    }
  }

  if (!hasStone) {
    const c = Math.floor(size / 2);
    return [{ x: c, y: c }];
  }
  return candidates;
}

/** Quick heuristic ordering score for a candidate from `toMove`'s perspective. */
function candidateScore(board: Board, size: number, c: Point, toMove: Player): number {
  const opp = other(toMove);
  return evaluatePoint(board, size, c.x, c.y, toMove) + DEFENSE_WEIGHT * evaluatePoint(board, size, c.x, c.y, opp);
}

function orderCandidates(board: Board, size: number, candidates: Point[], toMove: Player): Point[] {
  return candidates
    .map((c) => ({ c, s: candidateScore(board, size, c, toMove) }))
    .sort((a, b) => b.s - a.s)
    .map((e) => e.c);
}

/**
 * Alpha-beta search returning the score of `board` from `me`'s perspective.
 * `toMove` is the side to act at this node; `depth` remaining plies.
 */
function alphaBeta(
  board: Board,
  size: number,
  toMove: Player,
  depth: number,
  alpha: number,
  beta: number,
  me: Player,
): number {
  if (depth === 0) return evaluateBoard(board, size, me);

  const candidates = generateCandidates(board, size);
  if (candidates.length === 0) return evaluateBoard(board, size, me);

  const maximizing = toMove === me;
  const ordered = orderCandidates(board, size, candidates, toMove).slice(0, CANDIDATE_CAP);

  if (maximizing) {
    let best = -Infinity;
    for (const c of ordered) {
      const nb = placeOnBoard(board, size, c.x, c.y, toMove);
      const v = checkWinFrom(nb, size, c.x, c.y, toMove)
        ? WIN_SCORE + depth
        : alphaBeta(nb, size, other(toMove), depth - 1, alpha, beta, me);
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }

  let best = Infinity;
  for (const c of ordered) {
    const nb = placeOnBoard(board, size, c.x, c.y, toMove);
    const v = checkWinFrom(nb, size, c.x, c.y, toMove)
      ? -(WIN_SCORE + depth)
      : alphaBeta(nb, size, other(toMove), depth - 1, alpha, beta, me);
    if (v < best) best = v;
    if (best < beta) beta = best;
    if (alpha >= beta) break;
  }
  return best;
}

/** The move that lets `player` win immediately, if any. */
export function findWinningMove(board: Board, size: number, player: Player): Point | null {
  for (const c of generateCandidates(board, size)) {
    if (wouldWin(board, size, c.x, c.y, player)) return c;
  }
  return null;
}

/** The cell that must be blocked to stop `player` from winning next, if any. */
export function findBlockingMove(board: Board, size: number, player: Player): Point | null {
  return findWinningMove(board, size, player);
}

/** Greedy 1-ply best move (used by the easy difficulty). */
function greedyMove(board: Board, size: number, candidates: Point[], me: Player): Point {
  let best = candidates[0];
  let bestScore = -Infinity;
  for (const c of candidates) {
    const s =
      evaluatePoint(board, size, c.x, c.y, me) +
      DEFENSE_WEIGHT * evaluatePoint(board, size, c.x, c.y, other(me));
    if (s > bestScore) {
      bestScore = s;
      best = c;
    }
  }
  return best;
}

/**
 * Choose the AI's move for the side to act in `state`.
 *
 * The decision order is: (1) take an immediate win, (2) block the opponent's
 * immediate win, (3) search or greedily pick the best shape. Always returns a
 * legal, empty cell (or `null` only if the board is full).
 */
export function chooseAIMove(state: { board: Board; size: number; current: Player }, difficulty: Difficulty): Point | null {
  const { board, size, current } = state;
  const me = current;
  const opp = other(me);
  const candidates = generateCandidates(board, size);
  if (candidates.length === 0) return null;

  // 1. Win now.
  const win = findWinningMove(board, size, me);
  if (win) return win;

  // 2. Block the opponent's win.
  const block = findBlockingMove(board, size, opp);
  if (block) return block;

  // 3. Depth-limited search (or greedy for "easy").
  if (difficulty === 'easy') {
    return greedyMove(board, size, candidates, me);
  }

  const depth = difficulty === 'hard' ? HARD_DEPTH : MEDIUM_DEPTH;
  const ordered = orderCandidates(board, size, candidates, me);
  let bestScore = -Infinity;
  let bestMoves: Point[] = [];

  for (const c of ordered) {
    const nb = placeOnBoard(board, size, c.x, c.y, me);
    const v = checkWinFrom(nb, size, c.x, c.y, me)
      ? WIN_SCORE + depth
      : alphaBeta(nb, size, opp, depth - 1, -Infinity, Infinity, me);
    if (v > bestScore) {
      bestScore = v;
      bestMoves = [c];
    } else if (v === bestScore) {
      bestMoves.push(c);
    }
  }

  return bestMoves[0] ?? ordered[0] ?? candidates[0];
}

/** Re-export for callers that want a fresh board without importing board directly. */
export { createBoard } from './board';
export { cloneBoard };
