import { getCell, inBounds, isFull } from './board';
import { DIRECTIONS, WIN_COUNT, type Board, type Player, type Point } from './types';

/**
 * Count how many consecutive `player` stones pass through `(x, y)` along a
 * single direction, extending both forwards and backwards from the anchor.
 *
 * The anchor cell itself must already contain `player`; otherwise the result
 * is 0.
 */
function consecutiveInDirection(
  board: Board,
  size: number,
  x: number,
  y: number,
  dir: Point,
  player: Player,
): number {
  if (getCell(board, size, x, y) !== player) return 0;
  let count = 1;
  // Forward.
  let cx = x + dir.x;
  let cy = y + dir.y;
  while (inBounds(size, cx, cy) && getCell(board, size, cx, cy) === player) {
    count++;
    cx += dir.x;
    cy += dir.y;
  }
  // Backward.
  cx = x - dir.x;
  cy = y - dir.y;
  while (inBounds(size, cx, cy) && getCell(board, size, cx, cy) === player) {
    count++;
    cx -= dir.x;
    cy -= dir.y;
  }
  return count;
}

/**
 * Whether `player` has formed a winning line (>= {@link WIN_COUNT} in a row)
 * that passes through the most recently placed stone at `(x, y)`.
 *
 * Only the four lines through `(x, y)` are examined, which is sufficient and
 * far cheaper than scanning the whole board after every move.
 */
export function checkWinFrom(board: Board, size: number, x: number, y: number, player: Player): boolean {
  for (const dir of DIRECTIONS) {
    if (consecutiveInDirection(board, size, x, y, dir, player) >= WIN_COUNT) {
      return true;
    }
  }
  return false;
}

/** Whether placing `player` at `(x, y)` would immediately win. */
export function wouldWin(board: Board, size: number, x: number, y: number, player: Player): boolean {
  // Temporarily simulate the placement on a copy.
  const simulated = board.slice();
  simulated[y * size + x] = player;
  return checkWinFrom(simulated, size, x, y, player);
}

/** Whether the board is completely full (used to detect a draw). */
export function isBoardFull(board: Board): boolean {
  return isFull(board);
}
