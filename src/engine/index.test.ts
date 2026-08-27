import { describe, it, expect } from 'vitest';
import { createGame, applyMove, getValidMoves, isGameOver, winnerLabel, chooseAIMoveForState } from './index';
import type { GameState } from './types';

describe('game state', () => {
  it('starts in a playing state with black to move', () => {
    const g = createGame(15);
    expect(g.status).toBe('playing');
    expect(g.current).toBe(1);
    expect(g.moveCount).toBe(0);
    expect(g.lastMove).toBeNull();
  });

  it('applyMove places a stone and switches the turn', () => {
    let g = createGame(15);
    g = applyMove(g, 7, 7);
    expect(g.board[7 * 15 + 7]).toBe(1);
    expect(g.current).toBe(2);
    expect(g.moveCount).toBe(1);
    expect(g.lastMove).toEqual({ x: 7, y: 7 });
  });

  it('applyMove throws on an occupied cell', () => {
    const g = applyMove(createGame(15), 7, 7);
    expect(() => applyMove(g, 7, 7)).toThrow();
  });

  it('applyMove throws after the game is over', () => {
    // A terminal (draw) state on a 3x3 board — no five-in-a-row is possible.
    const drawn: GameState = {
      size: 3,
      board: [1, 2, 1, 2, 1, 2, 2, 1, 1],
      current: 1,
      status: 'draw',
      lastMove: { x: 2, y: 2 },
      moveCount: 9,
    };
    expect(drawn.status).toBe('draw');
    expect(() => applyMove(drawn, 0, 0)).toThrow();
  });

  it('detects a black win through applyMove', () => {
    let g = createGame(15);
    // Black builds 5 in a row; white plays harmless elsewhere.
    const blackMoves = [
      [0, 7],
      [1, 7],
      [2, 7],
      [3, 7],
      [4, 7],
    ];
    const whiteMoves = [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
    ];
    for (let i = 0; i < blackMoves.length; i++) {
      g = applyMove(g, blackMoves[i][0], blackMoves[i][1]); // black
      if (i < whiteMoves.length) g = applyMove(g, whiteMoves[i][0], whiteMoves[i][1]); // white
    }
    expect(g.status).toBe('black_win');
    expect(winnerLabel(g)).toBe('Black wins');
  });

  it('getValidMoves is empty once the game is over', () => {
    const g: GameState = {
      size: 3,
      board: [1, 2, 1, 2, 1, 2, 2, 1, 1],
      current: 1,
      status: 'draw',
      lastMove: { x: 2, y: 2 },
      moveCount: 9,
    };
    expect(getValidMoves(g)).toEqual([]);
    expect(isGameOver(g)).toBe(true);
  });

  it('chooseAIMoveForState delegates and respects the difficulty', () => {
    let g = createGame(15);
    g = applyMove(g, 7, 7); // black; now white (AI) to move
    const move = chooseAIMoveForState(g, 'medium');
    expect(move).not.toBeNull();
    expect(g.board[move!.y * 15 + move!.x]).toBe(0);
  });
});
