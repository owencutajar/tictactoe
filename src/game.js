const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const HUMAN = 'X';
const COMPUTER = 'O';

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset');
const scoreXEl = document.getElementById('score-x');
const scoreOEl = document.getElementById('score-o');
const scoreDrawEl = document.getElementById('score-draw');

let board = Array(9).fill(null);
let currentPlayer = HUMAN;
let gameOver = false;
let computerThinking = false;
let scores = { X: 0, O: 0, draw: 0 };

function checkWinner(cells) {
  for (const [a, b, c] of WIN_LINES) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { player: cells[a], line: [a, b, c] };
    }
  }
  return null;
}

function getWinner() {
  return checkWinner(board);
}

function isDraw(cells = board) {
  return cells.every((cell) => cell !== null);
}

function updateStatus(message, isWinner = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle('winner', isWinner);
}

function renderBoard() {
  const cells = boardEl.querySelectorAll('.cell');
  const humanTurn = currentPlayer === HUMAN && !gameOver && !computerThinking;

  cells.forEach((cell, i) => {
    const value = board[i];
    cell.textContent = value ?? '';
    cell.classList.remove('x', 'o', 'winning');
    if (value) {
      cell.classList.add(value.toLowerCase());
    }
    cell.disabled = gameOver || value !== null || !humanTurn;
    cell.setAttribute('aria-label', value ? `Cell ${i + 1}: ${value}` : `Cell ${i + 1}`);
  });
}

function highlightWin(line) {
  line.forEach((index) => {
    boardEl.querySelector(`[data-index="${index}"]`).classList.add('winning');
  });
}

function winnerMessage(player) {
  return player === HUMAN ? 'You win!' : 'Computer wins!';
}

function handleWin(winner) {
  gameOver = true;
  highlightWin(winner.line);
  scores[winner.player]++;
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  updateStatus(winnerMessage(winner.player), true);
  renderBoard();
}

function handleDraw() {
  gameOver = true;
  scores.draw++;
  scoreDrawEl.textContent = scores.draw;
  updateStatus("It's a draw!", true);
  renderBoard();
}

function getBestMove(cells, player) {
  const winner = checkWinner(cells);
  if (winner?.player === COMPUTER) return { score: 1, index: null };
  if (winner?.player === HUMAN) return { score: -1, index: null };
  if (isDraw(cells)) return { score: 0, index: null };

  const moves = [];
  for (let i = 0; i < 9; i++) {
    if (cells[i] !== null) continue;
    cells[i] = player;
    const result = getBestMove(cells, player === COMPUTER ? HUMAN : COMPUTER);
    moves.push({ index: i, score: result.score });
    cells[i] = null;
  }

  if (player === COMPUTER) {
    return moves.reduce((best, move) => (move.score > best.score ? move : best));
  }
  return moves.reduce((best, move) => (move.score < best.score ? move : best));
}

function makeComputerMove() {
  computerThinking = true;
  updateStatus('Computer is thinking...');
  renderBoard();

  setTimeout(() => {
    if (gameOver) {
      computerThinking = false;
      return;
    }

    const { index } = getBestMove([...board], COMPUTER);
    board[index] = COMPUTER;

    const winner = getWinner();
    if (winner) {
      computerThinking = false;
      handleWin(winner);
      return;
    }

    if (isDraw()) {
      computerThinking = false;
      handleDraw();
      return;
    }

    currentPlayer = HUMAN;
    computerThinking = false;
    updateStatus('Your turn');
    renderBoard();
  }, 400);
}

function handleCellClick(index) {
  if (gameOver || computerThinking || currentPlayer !== HUMAN || board[index] !== null) {
    return;
  }

  board[index] = HUMAN;

  const winner = getWinner();
  if (winner) {
    handleWin(winner);
    return;
  }

  if (isDraw()) {
    handleDraw();
    return;
  }

  currentPlayer = COMPUTER;
  renderBoard();
  makeComputerMove();
}

function resetGame() {
  board = Array(9).fill(null);
  currentPlayer = HUMAN;
  gameOver = false;
  computerThinking = false;
  updateStatus('Your turn');
  renderBoard();
}

boardEl.addEventListener('click', (e) => {
  const cell = e.target.closest('.cell');
  if (!cell) return;
  handleCellClick(Number(cell.dataset.index));
});

resetBtn.addEventListener('click', resetGame);

renderBoard();
