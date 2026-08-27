import { describe, it, expect } from 'vitest';
import { createBoard, idx, inBounds, isEmpty, isFull, placeOnBoard, cloneBoard, emptyCells } from './board';

describe('board', () => {
  it('creates an all-empty board of the right size', () => {
    const b = createBoard(15);
    expect(b.length).toBe(15 * 15);
    expect(b.every((c) => c === 0)).toBe(true);
  });

  it('maps (x, y) to a flat index', () => {
    expect(idx(15, 0, 0)).toBe(0);
    expect(idx(15, 14, 0)).toBe(14);
    expect(idx(15, 0, 14)).toBe(15 * 14);
    expect(idx(15, 3, 2)).toBe(2 * 15 + 3);
  });

  it('reports in-bounds correctly', () => {
    expect(inBounds(15, 0, 0)).toBe(true);
    expect(inBounds(15, 14, 14)).toBe(true);
    expect(inBounds(15, -1, 0)).toBe(false);
    expect(inBounds(15, 0, 15)).toBe(false);
  });

  it('isEmpty reflects occupancy', () => {
    const b = createBoard(15);
    expect(isEmpty(b, 15, 7, 7)).toBe(true);
    const b2 = placeOnBoard(b, 15, 7, 7, 1);
    expect(isEmpty(b2, 15, 7, 7)).toBe(false);
  });

  it('placeOnBoard does not mutate the original board', () => {
    const b = createBoard(15);
    const b2 = placeOnBoard(b, 15, 3, 4, 2);
    expect(b[idx(15, 3, 4)]).toBe(0);
    expect(b2[idx(15, 3, 4)]).toBe(2);
  });

  it('cloneBoard returns an independent copy', () => {
    const b = createBoard(15);
    const c = cloneBoard(b);
    c[0] = 1;
    expect(b[0]).toBe(0);
  });

  it('isFull detects a completely filled board', () => {
    const b = createBoard(3);
    expect(isFull(b)).toBe(false);
    const full = b.map(() => 1 as const);
    expect(isFull(full)).toBe(true);
  });

  it('emptyCells lists all free cells in row-major order', () => {
    const b = createBoard(3);
    expect(emptyCells(b, 3).length).toBe(9);
    const b2 = placeOnBoard(b, 3, 0, 0, 1);
    expect(emptyCells(b2, 3).length).toBe(8);
    expect(emptyCells(b2, 3)[0]).toEqual({ x: 1, y: 0 });
  });
});
