import {
  createGame,
  applyMove,
  isGameOver,
  winnerLabel,
  chooseAIMoveForState,
  type Difficulty,
  type GameState,
  type Player,
  type Point,
} from '../engine';
import { renderBoard } from './render';
import { pointToCell } from './input';
import './styles.css';

const SIZE = 15;
const HUMAN: Player = 1; // Black, moves first. White (the AI) is whoever is not the human.

const canvas = document.getElementById('board') as HTMLCanvasElement;
const statusEl = document.getElementById('status') as HTMLDivElement;
const moveEl = document.getElementById('moves') as HTMLSpanElement;
const diffEl = document.getElementById('difficulty') as HTMLSelectElement;
const newBtn = document.getElementById('new-game') as HTMLButtonElement;
const undoBtn = document.getElementById('undo') as HTMLButtonElement;

let game: GameState = createGame(SIZE);
let history: GameState[] = [];
let hover: Point | null = null;
let aiThinking = false;

/** Pick a cell size that keeps the board within the viewport, min 18px. */
function computeCell(): number {
  const maxBoard = Math.min(window.innerWidth - 24, 560);
  return Math.max(18, Math.floor(maxBoard / SIZE));
}

let cell = computeCell();

function render(): void {
  renderBoard(canvas, game, cell, hover, HUMAN);
  updateStatus();
}

function updateStatus(): void {
  if (isGameOver(game)) {
    statusEl.textContent = winnerLabel(game) ?? 'Game over';
    statusEl.className = 'status over';
  } else if (aiThinking) {
    statusEl.textContent = 'AI is thinking…';
    statusEl.className = 'status thinking';
  } else if (game.current === HUMAN) {
    statusEl.textContent = 'Your turn — Black';
    statusEl.className = 'status';
  } else {
    statusEl.textContent = 'AI turn — White';
    statusEl.className = 'status';
  }
  moveEl.textContent = String(game.moveCount);
}

function humanMove(p: Point): void {
  if (aiThinking || isGameOver(game) || game.current !== HUMAN) return;
  if (game.board[p.y * SIZE + p.x] !== 0) return;
  history.push(game);
  game = applyMove(game, p.x, p.y);
  render();
  if (isGameOver(game)) return;
  scheduleAI();
}

function scheduleAI(): void {
  aiThinking = true;
  updateStatus();
  // Defer so the "thinking" status paints before the (synchronous) search.
  setTimeout(() => {
    const difficulty = diffEl.value as Difficulty;
    const move = chooseAIMoveForState(game, difficulty);
    aiThinking = false;
    if (move) game = applyMove(game, move.x, move.y);
    render();
  }, 30);
}

function newGame(): void {
  game = createGame(SIZE);
  history = [];
  aiThinking = false;
  hover = null;
  render();
}

function undo(): void {
  if (aiThinking) return;
  // Revert back to the human's turn (undoes both the AI reply and the human move).
  while (history.length > 0) {
    const prev = history.pop() as GameState;
    if (prev.current === HUMAN) {
      game = prev;
      break;
    }
  }
  render();
}

canvas.addEventListener('click', (e) => {
  const p = pointToCell(canvas, e.clientX, e.clientY, SIZE, cell);
  if (p) humanMove(p);
});

canvas.addEventListener('pointermove', (e) => {
  if (game.current !== HUMAN || isGameOver(game)) return;
  const p = pointToCell(canvas, e.clientX, e.clientY, SIZE, cell);
  if (p?.x !== hover?.x || p?.y !== hover?.y) {
    hover = p;
    render();
  }
});

canvas.addEventListener('pointerleave', () => {
  if (hover) {
    hover = null;
    render();
  }
});

newBtn.addEventListener('click', newGame);
undoBtn.addEventListener('click', undo);

window.addEventListener('resize', () => {
  cell = computeCell();
  render();
});

render();
