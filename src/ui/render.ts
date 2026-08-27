import type { GameState, Point, Player } from '../engine';

/**
 * Draw the full board (background, grid, stones, last-move marker and the
 * human's hover preview) onto a 2D canvas.
 *
 * Stones are centred in each cell. The canvas backing store is sized to the
 * device pixel ratio so the result stays crisp on high-DPI screens.
 */
export function renderBoard(
  canvas: HTMLCanvasElement,
  state: GameState,
  cell: number,
  hover: Point | null,
  humanPlayer: Player,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const cssSize = state.size * cell;
  if (canvas.width !== Math.round(cssSize * dpr)) {
    canvas.width = Math.round(cssSize * dpr);
    canvas.height = Math.round(cssSize * dpr);
    canvas.style.width = `${cssSize}px`;
    canvas.style.height = `${cssSize}px`;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Wood background.
  ctx.fillStyle = '#e7b96a';
  ctx.fillRect(0, 0, cssSize, cssSize);

  // Grid lines.
  ctx.strokeStyle = 'rgba(70, 45, 15, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= state.size; i++) {
    const p = i * cell + 0.5;
    ctx.moveTo(p, 0);
    ctx.lineTo(p, cssSize);
    ctx.moveTo(0, p);
    ctx.lineTo(cssSize, p);
  }
  ctx.stroke();

  // Star points (traditional Go/Gomoku reference points) for larger boards.
  if (state.size >= 13) {
    const step = state.size >= 15 ? 4 : 3;
    const off = (state.size - 1) / 2;
    const positions = [
      [off, off],
      [step, step],
      [state.size - 1 - step, step],
      [step, state.size - 1 - step],
      [state.size - 1 - step, state.size - 1 - step],
    ];
    ctx.fillStyle = 'rgba(70, 45, 15, 0.7)';
    for (const [sx, sy] of positions) {
      ctx.beginPath();
      ctx.arc((sx + 0.5) * cell, (sy + 0.5) * cell, Math.max(2, cell * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Stones.
  const radius = cell * 0.42;
  for (let y = 0; y < state.size; y++) {
    for (let x = 0; x < state.size; x++) {
      const v = state.board[y * state.size + x];
      if (v === 0) continue;
      drawStone(ctx, (x + 0.5) * cell, (y + 0.5) * cell, radius, v as Player);
    }
  }

  // Last-move marker.
  if (state.lastMove) {
    const { x, y } = state.lastMove;
    ctx.strokeStyle = '#e53935';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, radius * 0.45, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Hover preview for the human (only on empty cells, while it's their turn).
  if (
    hover &&
    state.status === 'playing' &&
    state.current === humanPlayer &&
    state.board[hover.y * state.size + hover.x] === 0
  ) {
    ctx.globalAlpha = 0.4;
    drawStone(ctx, (hover.x + 0.5) * cell, (hover.y + 0.5) * cell, radius, humanPlayer);
    ctx.globalAlpha = 1;
  }
}

function drawStone(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, player: Player): void {
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  if (player === 1) {
    grad.addColorStop(0, '#5a5a5a');
    grad.addColorStop(1, '#0b0b0b');
  } else {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, '#cfcfcf');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = player === 1 ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
}
