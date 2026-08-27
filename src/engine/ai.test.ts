import { describe, it, expect } from 'vitest';
import { createBoard, placeOnBoard, isEmpty } from './board';
import {
  lineScore,
  evaluatePoint,
  evaluateBoard,
  generateCandidates,
  findWinningMove,
  findBlockingMove,
  chooseAIMove,
} from './ai';
import type { Board, Player } from './types';

function build(size: number, stones: Array<[Player, number, number]>): Board {
  let b = createBoard(size);
  for (const [p, x, y] of stones) b = placeOnBoard(b, size, x, y, p);
  return b;
}

describe('ai / scoring', () => {
  it('lineScore rewards length and open ends', () => {
    expect(lineScore(5, 0)).toBe(1_000_000);
    expect(lineScore(4, 2)).toBe(100_000);
    expect(lineScore(4, 1)).toBe(10_000);
    expect(lineScore(4, 0)).toBe(0);
    expect(lineScore(3, 2)).toBe(5_000);
    expect(lineScore(2, 2)).toBe(200);
    expect(lineScore(1, 2)).toBe(10);
  });

  it('evaluatePoint scores an extending stone correctly', () => {
    const b = placeOnBoard(createBoard(15), 15, 7, 7, 1);
    // Extending the horizontal pair gives run of 2, two open ends (200) +
    // three single-open directions (10 each) = 230.
    expect(evaluatePoint(b, 15, 8, 7, 1)).toBe(230);
  });

  it('evaluateBoard favours the side with the stronger shape', () => {
    const b = build(15, [
      [1, 5, 5],
      [1, 6, 5],
      [1, 7, 5],
    ]);
    expect(evaluateBoard(b, 15, 1)).toBeGreaterThan(0);
    expect(evaluateBoard(b, 15, 2)).toBeLessThan(0);
  });
});

describe('ai / candidates', () => {
  it('returns the centre on an empty board', () => {
    const cands = generateCandidates(createBoard(15), 15);
    expect(cands).toEqual([{ x: 7, y: 7 }]);
  });

  it('collects empty cells around existing stones only', () => {
    const b = placeOnBoard(createBoard(15), 15, 7, 7, 1);
    const cands = generateCandidates(b, 15);
    expect(cands.length).toBe(24); // 5x5 neighbourhood minus the centre
    expect(cands.some((c) => c.x === 7 && c.y === 7)).toBe(false);
    expect(cands.some((c) => c.x === 8 && c.y === 7)).toBe(true);
    expect(cands.some((c) => c.x === 12 && c.y === 12)).toBe(false);
  });
});

describe('ai / tactical moves', () => {
  it('finds the winning move', () => {
    const b = build(15, [
      [1, 0, 7],
      [1, 1, 7],
      [1, 2, 7],
      [1, 3, 7],
    ]);
    expect(findWinningMove(b, 15, 1)).toEqual({ x: 4, y: 7 });
  });

  it('returns null when no winning move exists', () => {
    const b = build(15, [
      [1, 0, 7],
      [1, 1, 7],
      [1, 2, 7],
    ]);
    expect(findWinningMove(b, 15, 1)).toBeNull();
  });

  it('blocks the opponent winning move', () => {
    const b = build(15, [
      [2, 0, 7],
      [2, 1, 7],
      [2, 2, 7],
      [2, 3, 7],
    ]);
    expect(findBlockingMove(b, 15, 2)).toEqual({ x: 4, y: 7 });
  });

  it('chooseAIMove takes an immediate win at every difficulty', () => {
    const state = {
      board: build(15, [
        [1, 0, 7],
        [1, 1, 7],
        [1, 2, 7],
        [1, 3, 7],
      ]),
      size: 15,
      current: 1 as Player,
    };
    for (const d of ['easy', 'medium', 'hard'] as const) {
      expect(chooseAIMove(state, d)).toEqual({ x: 4, y: 7 });
    }
  });

  it('chooseAIMove blocks an immediate loss at every difficulty', () => {
    const state = {
      board: build(15, [
        [2, 0, 7],
        [2, 1, 7],
        [2, 2, 7],
        [2, 3, 7],
      ]),
      size: 15,
      current: 1 as Player,
    };
    for (const d of ['easy', 'medium', 'hard'] as const) {
      expect(chooseAIMove(state, d)).toEqual({ x: 4, y: 7 });
    }
  });

  it('chooseAIMove returns the centre on an empty board', () => {
    const state = { board: createBoard(15), size: 15, current: 1 as Player };
    expect(chooseAIMove(state, 'hard')).toEqual({ x: 7, y: 7 });
  });

  it('chooseAIMove always returns a legal, empty cell', () => {
    const state = {
      board: build(15, [
        [1, 7, 7],
        [2, 7, 8],
        [1, 8, 7],
      ]),
      size: 15,
      current: 2 as Player,
    };
    const move = chooseAIMove(state, 'medium');
    expect(move).not.toBeNull();
    expect(isEmpty(state.board, 15, move!.x, move!.y)).toBe(true);
  });
});
