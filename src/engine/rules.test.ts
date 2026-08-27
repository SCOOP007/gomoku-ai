import { describe, it, expect } from 'vitest';
import { createBoard, placeOnBoard, idx } from './board';
import { checkWinFrom, wouldWin, isBoardFull } from './rules';
import type { Board, Player } from './types';

/** Build a board from a list of stones (player -> [x,y] pairs). */
function build(size: number, stones: Array<[Player, number, number]>): Board {
  let b = createBoard(size);
  for (const [p, x, y] of stones) b = placeOnBoard(b, size, x, y, p);
  return b;
}

describe('rules / win detection', () => {
  it('detects a horizontal five', () => {
    const b = build(15, [
      [1, 3, 7],
      [1, 4, 7],
      [1, 5, 7],
      [1, 6, 7],
      [1, 7, 7],
    ]);
    expect(checkWinFrom(b, 15, 7, 7, 1)).toBe(true);
  });

  it('detects a vertical five', () => {
    const b = build(15, [
      [2, 9, 1],
      [2, 9, 2],
      [2, 9, 3],
      [2, 9, 4],
      [2, 9, 5],
    ]);
    expect(checkWinFrom(b, 15, 9, 5, 2)).toBe(true);
  });

  it('detects both diagonals', () => {
    const main = build(15, [
      [1, 2, 2],
      [1, 3, 3],
      [1, 4, 4],
      [1, 5, 5],
      [1, 6, 6],
    ]);
    expect(checkWinFrom(main, 15, 6, 6, 1)).toBe(true);

    const anti = build(15, [
      [1, 2, 6],
      [1, 3, 5],
      [1, 4, 4],
      [1, 5, 3],
      [1, 6, 2],
    ]);
    expect(checkWinFrom(anti, 15, 6, 2, 1)).toBe(true);
  });

  it('does not report a win for only four in a row', () => {
    const b = build(15, [
      [1, 3, 7],
      [1, 4, 7],
      [1, 5, 7],
      [1, 6, 7],
    ]);
    expect(checkWinFrom(b, 15, 6, 7, 1)).toBe(false);
  });

  it('wouldWin reports an immediate winning placement', () => {
    const b = build(15, [
      [1, 3, 7],
      [1, 4, 7],
      [1, 5, 7],
      [1, 6, 7],
    ]);
    expect(wouldWin(b, 15, 7, 7, 1)).toBe(true);
    expect(wouldWin(b, 15, 0, 0, 1)).toBe(false);
  });

  it('isBoardFull mirrors emptiness', () => {
    expect(isBoardFull(createBoard(3))).toBe(false);
    expect(isBoardFull(createBoard(3).map(() => 1 as const))).toBe(true);
  });

  it('exercises idx used by builders', () => {
    const b = createBoard(15);
    expect(b[idx(15, 0, 0)]).toBe(0);
  });
});
