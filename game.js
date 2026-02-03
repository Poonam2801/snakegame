import {
  createInitialState,
  queueDirection,
  step,
  DEFAULT_GRID_SIZE,
} from "./game-logic.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");
const touchControls = document.getElementById("touchControls");

const GRID_SIZE = DEFAULT_GRID_SIZE;
const CELL_SIZE = 20;
const TICK_MS = 120;

let state = createInitialState(GRID_SIZE);
let intervalId = null;

const palette = readPalette();

function readPalette() {
  const styles = getComputedStyle(document.documentElement);
  return {
    board: styles.getPropertyValue("--board").trim(),
    grid: styles.getPropertyValue("--grid").trim(),
    snake: styles.getPropertyValue("--snake").trim(),
    snakeHead: styles.getPropertyValue("--snake-head").trim(),
    food: styles.getPropertyValue("--food").trim(),
  };
}

function setupCanvas() {
  const size = GRID_SIZE * CELL_SIZE;
  const dpr = window.devicePixelRatio || 1;

  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function updateStatus(text) {
  statusEl.textContent = text;
}

function updateScore() {
  scoreEl.textContent = String(state.score);
}

function startGame() {
  if (!state.alive) {
    state = createInitialState(GRID_SIZE);
    updateScore();
    draw();
  }
  if (intervalId) {
    return;
  }
  intervalId = window.setInterval(onTick, TICK_MS);
  updateStatus("Running");
  pauseBtn.textContent = "Pause";
  pauseBtn.disabled = false;
}

function pauseGame() {
  if (!intervalId) {
    return;
  }
  window.clearInterval(intervalId);
  intervalId = null;
  pauseBtn.textContent = "Resume";
  updateStatus("Paused");
}

function togglePause() {
  if (!state.alive) {
    return;
  }
  if (intervalId) {
    pauseGame();
  } else {
    startGame();
  }
}

function restartGame() {
  state = createInitialState(GRID_SIZE);
  updateScore();
  draw();
  startGame();
}

function onTick() {
  state = step(state);
  updateScore();
  draw();

  if (!state.alive) {
    window.clearInterval(intervalId);
    intervalId = null;
    pauseBtn.disabled = true;
    if (state.won) {
      updateStatus("You win! Restart?");
    } else {
      updateStatus("Game Over. Restart?");
    }
  }
}

function handleDirection(dir) {
  state = queueDirection(state, dir);
}

function drawGrid() {
  ctx.fillStyle = palette.board;
  ctx.fillRect(0, 0, GRID_SIZE * CELL_SIZE, GRID_SIZE * CELL_SIZE);

  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;

  for (let i = 0; i <= GRID_SIZE; i += 1) {
    const pos = i * CELL_SIZE + 0.5;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, GRID_SIZE * CELL_SIZE);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(GRID_SIZE * CELL_SIZE, pos);
    ctx.stroke();
  }
}

function drawSnake() {
  state.snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? palette.snakeHead : palette.snake;
    ctx.fillRect(
      segment.x * CELL_SIZE + 1,
      segment.y * CELL_SIZE + 1,
      CELL_SIZE - 2,
      CELL_SIZE - 2
    );
  });
}

function drawFood() {
  if (!state.food) {
    return;
  }
  ctx.fillStyle = palette.food;
  ctx.beginPath();
  ctx.arc(
    state.food.x * CELL_SIZE + CELL_SIZE / 2,
    state.food.y * CELL_SIZE + CELL_SIZE / 2,
    CELL_SIZE * 0.35,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function draw() {
  drawGrid();
  drawFood();
  drawSnake();
}

function handleKey(event) {
  const key = event.key.toLowerCase();
  const map = {
    arrowup: "up",
    w: "up",
    arrowdown: "down",
    s: "down",
    arrowleft: "left",
    a: "left",
    arrowright: "right",
    d: "right",
  };

  if (key === " " || key === "space") {
    event.preventDefault();
    togglePause();
    return;
  }

  const dir = map[key];
  if (dir) {
    event.preventDefault();
    handleDirection(dir);
  }
}

function handleTouch(event) {
  const button = event.target.closest("[data-dir]");
  if (!button) {
    return;
  }
  event.preventDefault();
  handleDirection(button.dataset.dir);
}

setupCanvas();
updateScore();
draw();
updateStatus("Press Start");
pauseBtn.disabled = true;

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", restartGame);
pauseBtn.addEventListener("click", togglePause);
document.addEventListener("keydown", handleKey);

touchControls.addEventListener("pointerdown", handleTouch);
