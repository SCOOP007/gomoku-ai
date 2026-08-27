import { createBoard, isEmpty, placeOnBoard } from './board';
import { checkWinFrom, isBoardFull } from './rules';
import { chooseAIMove, DEFAULT_SIZE } from './ai';
import { DIRECTIONS, type Board, type Difficulty, type GameState, type GameStatus, type Player, type Point } from './types';

export * from './types';
export { createBoard, cloneBoard, getCell, isEmpty, inBounds, idx, emptyCells } from './board';
export { checkWinFrom, wouldWin, isBoardFull } from './rules';
export {
  evaluatePoint,
  evaluateBoard,
  generateCandidates,
  findWinningMove,
  findBlockingMove,
  lineScore,
  DEFAULT_SIZE,
} from './ai';

const other = (p: Player): Player => (p === 1 ? 2 : 1);

/** Create a fresh game on an empty `size` x `size` board. Black (1) moves first. */
export function createGame(size: number = DEFAULT_SIZE): GameState {
  return {
    size,
    board: createBoard(size),
    current: 1,
    status: 'playing',
    lastMove: null,
    moveCount: 0,
  };
}

/**
 * Apply `player`'s move at `(x, y)`, returning a NEW game state. The input is
 * never mutated. Throws if the game is over or the cell is occupied.
 */
export function applyMove(state: GameState, x: number, y: number): GameState {
  if (state.status !== 'playing') {
    throw new Error('cannot move: game is over');
  }
  if (!isEmpty(state.board, state.size, x, y)) {
    throw new Error(`cannot move: cell (${x}, ${y}) is occupied`);
  }

  const player = state.current;
  const board: Board = placeOnBoard(state.board, state.size, x, y, player);
  const won = checkWinFrom(board, state.size, x, y, player);

  let status: GameStatus;
  if (won) {
    status = player === 1 ? 'black_win' : 'white_win';
  } else if (isBoardFull(board)) {
    status = 'draw';
  } else {
    status = 'playing';
  }

  return {
    size: state.size,
    board,
    current: status === 'playing' ? other(player) : player,
    status,
    lastMove: { x, y },
    moveCount: state.moveCount + 1,
  };
}

/** All legal moves for the current player (empty when the game is over). */
export function getValidMoves(state: GameState): Point[] {
  if (state.status !== 'playing') return [];
  const moves: Point[] = [];
  for (let y = 0; y < state.size; y++) {
    for (let x = 0; x < state.size; x++) {
      if (isEmpty(state.board, state.size, x, y)) moves.push({ x, y });
    }
  }
  return moves;
}

/** Whether the game has reached a terminal state. */
export function isGameOver(state: GameState): boolean {
  return state.status !== 'playing';
}

/**
 * Pick the AI's move for the side to act in `state`. Returns `null` only when
 * the board is full (draw). Convenience wrapper around the AI module.
 */
export function chooseAIMoveForState(state: GameState, difficulty: Difficulty): Point | null {
  if (state.status !== 'playing') return null;
  return chooseAIMove(state, difficulty);
}

/** Human-readable winner label, or `null` if the game is still playing. */
export function winnerLabel(state: GameState): string | null {
  switch (state.status) {
    case 'black_win':
      return 'Black wins';
    case 'white_win':
      return 'White wins';
    case 'draw':
      return 'Draw';
    default:
      return null;
  }
}

export { DIRECTIONS };
