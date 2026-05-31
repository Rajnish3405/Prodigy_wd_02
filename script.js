const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");

const restartBtn = document.getElementById("restart");
const newMatchBtn = document.getElementById("newMatch");

const pvpBtn = document.getElementById("pvp");
const aiBtn = document.getElementById("ai");

const xScoreEl = document.getElementById("xScore");
const oScoreEl = document.getElementById("oScore");
const drawScoreEl = document.getElementById("drawScore");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;
let vsAI = false;

let xScore = 0;
let oScore = 0;
let drawScore = 0;

const winningConditions = [
  [0,1,2],
  [3,4,5],
  [6,7,8],
  [0,3,6],
  [1,4,7],
  [2,5,8],
  [0,4,8],
  [2,4,6]
];

pvpBtn.addEventListener("click", () => {
  vsAI = false;
  newMatch();
  statusText.textContent = "Player vs Player";
});

aiBtn.addEventListener("click", () => {
  vsAI = true;
  newMatch();
  statusText.textContent = "Player vs AI";
});

cells.forEach(cell => {
  cell.addEventListener("click", handleCellClick);
});

restartBtn.addEventListener("click", restartRound);
newMatchBtn.addEventListener("click", newMatch);

function handleCellClick(e) {
  const index = e.target.dataset.index;

  if (board[index] !== "" || !gameActive) return;

  makeMove(index, currentPlayer);

  if (checkWinner(currentPlayer)) {
    endGame(currentPlayer);
    return;
  }

  if (isDraw()) {
    drawScore++;
    updateScores();
    statusText.textContent = "It's a Draw!";
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.textContent = `Player ${currentPlayer}'s Turn`;

  if (vsAI && currentPlayer === "O" && gameActive) {
    setTimeout(aiMove, 500);
  }
}

function makeMove(index, player) {
  board[index] = player;
  cells[index].textContent = player;
}

function aiMove() {
  let bestMove = minimax(board, "O").index;

  makeMove(bestMove, "O");

  if (checkWinner("O")) {
    endGame("O");
    return;
  }

  if (isDraw()) {
    drawScore++;
    updateScores();
    statusText.textContent = "It's a Draw!";
    gameActive = false;
    return;
  }

  currentPlayer = "X";
  statusText.textContent = "Player X's Turn";
}

function checkWinner(player) {
  for (let condition of winningConditions) {
    const [a,b,c] = condition;

    if (
      board[a] === player &&
      board[b] === player &&
      board[c] === player
    ) {
      cells[a].classList.add("win");
      cells[b].classList.add("win");
      cells[c].classList.add("win");
      return true;
    }
  }
  return false;
}

function endGame(winner) {
  gameActive = false;

  if (winner === "X") {
    xScore++;
  } else {
    oScore++;
  }

  updateScores();
  statusText.textContent = `${winner} Wins! 🎉`;
}

function isDraw() {
  return !board.includes("");
}

function updateScores() {
  xScoreEl.textContent = xScore;
  oScoreEl.textContent = oScore;
  drawScoreEl.textContent = drawScore;
}

function restartRound() {
  board = ["", "", "", "", "", "", "", "", ""];
  gameActive = true;
  currentPlayer = "X";

  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove("win");
  });

  statusText.textContent = "Player X's Turn";
}

function newMatch() {
  xScore = 0;
  oScore = 0;
  drawScore = 0;

  updateScores();
  restartRound();
}

function minimax(newBoard, player) {
  const availableSpots = newBoard
    .map((val, index) => val === "" ? index : null)
    .filter(val => val !== null);

  if (winning(newBoard, "X")) {
    return { score: -10 };
  }

  if (winning(newBoard, "O")) {
    return { score: 10 };
  }

  if (availableSpots.length === 0) {
    return { score: 0 };
  }

  const moves = [];

  for (let i = 0; i < availableSpots.length; i++) {
    let move = {};
    move.index = availableSpots[i];

    newBoard[availableSpots[i]] = player;

    if (player === "O") {
      let result = minimax(newBoard, "X");
      move.score = result.score;
    } else {
      let result = minimax(newBoard, "O");
      move.score = result.score;
    }

    newBoard[availableSpots[i]] = "";
    moves.push(move);
  }

  let bestMove;

  if (player === "O") {
    let bestScore = -Infinity;

    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score > bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  } else {
    let bestScore = Infinity;

    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score < bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  }

  return moves[bestMove];
}

function winning(board, player) {
  return winningConditions.some(condition => {
    return condition.every(index => {
      return board[index] === player;
    });
  });
}