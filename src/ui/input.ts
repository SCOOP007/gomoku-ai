import type { Point } from '../engine';

/**
 * Convert a pointer event's client coordinates into a board cell, accounting
 * for the canvas's on-screen (CSS) size and border. Returns `null` when the
 * pointer is outside the playable area.
 */
export function pointToCell(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
  size: number,
  cell: number,
): Point | null {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((clientX - rect.left) / cell);
  const y = Math.floor((clientY - rect.top) / cell);
  if (x < 0 || y < 0 || x >= size || y >= size) return null;
  return { x, y };
}
