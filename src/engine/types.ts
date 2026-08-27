/**
 * Core domain types for the Gomoku engine.
 *
 * The engine is intentionally free of any DOM / rendering concerns so that the
 * exact same code can be unit-tested in Node and reused by the browser UI.
 */

/** Black or white. Black (1) moves first by convention. */
export type Player = 1 | 2;

/** A board cell: 0 = empty, otherwise a {@link Player} value. */
export type Cell = 0 | Player;

/**
 * The board is a flat, row-major array of {@link Cell} values.
 * `board[y * size + x]` holds the stone at column `x`, row `y`.
 */
export type Board = Cell[];

/** A board coordinate. Both axes are 0-indexed and `< size`. */
export interface Point {
  x: number;
  y: number;
}

/** Outcome of a game. */
export type GameStatus = 'playing' | 'black_win' | 'white_win' | 'draw';

/** AI strength. Higher difficulty searches deeper. */
export type Difficulty = 'easy' | 'medium' | 'hard';

/** Immutable snapshot of a game in progress. */
export interface GameState {
  /** Side length of the (square) board. */
  size: number;
  board: Board;
  /** Whose turn it is. */
  current: Player;
  status: GameStatus;
  /** The most recently placed stone, or `null` on an empty board. */
  lastMove: Point | null;
  /** Number of stones placed so far. */
  moveCount: number;
}

/** Number of consecutive stones required to win. */
export const WIN_COUNT = 5;

/** The four line directions: horizontal, vertical, and the two diagonals. */
export const DIRECTIONS: ReadonlyArray<Point> = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 1 },
  { x: 1, y: -1 },
];
