import type { Board, Cell, Point, Player } from './types';

/** Create an empty board of the given side length. */
export function createBoard(size: number): Board {
  return new Array<Cell>(size * size).fill(0);
}

/** Index of cell `(x, y)` in the flat board array. */
export function idx(size: number, x: number, y: number): number {
  return y * size + x;
}

/** Whether `(x, y)` lies within the board bounds. */
export function inBounds(size: number, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < size && y < size;
}

/** Read the cell at `(x, y)`. Assumes the coordinate is in bounds. */
export function getCell(board: Board, size: number, x: number, y: number): Cell {
  return board[idx(size, x, y)];
}

/** Whether the cell at `(x, y)` is empty and in bounds. */
export function isEmpty(board: Board, size: number, x: number, y: number): boolean {
  return inBounds(size, x, y) && board[idx(size, x, y)] === 0;
}

/** Return a shallow copy of the board (cells are primitives, so a slice suffices). */
export function cloneBoard(board: Board): Board {
  return board.slice();
}

/**
 * Place `player` at `(x, y)` on a copy of `board` and return the copy.
 * The original board is not mutated.
 */
export function placeOnBoard(board: Board, size: number, x: number, y: number, player: Player): Board {
  const next = cloneBoard(board);
  next[idx(size, x, y)] = player;
  return next;
}

/** Whether every cell on the board is occupied. */
export function isFull(board: Board): boolean {
  return board.every((c) => c !== 0);
}

/** All empty cells on the board, ordered row-major. */
export function emptyCells(board: Board, size: number): Point[] {
  const cells: Point[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (board[idx(size, x, y)] === 0) cells.push({ x, y });
    }
  }
  return cells;
}
