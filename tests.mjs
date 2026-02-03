import assert from "node:assert/strict";
import test from "node:test";
import {
  createInitialState,
  queueDirection,
  step,
  spawnFood,
  DEFAULT_GRID_SIZE,
} from "./game-logic.js";

function createSequenceRng(values) {
  let index = 0;
  return () => {
    const value = values[index % values.length];
    index += 1;
    return value;
  };
}

test("createInitialState sets snake, direction, and food", () => {
  const rng = createSequenceRng([0]);
  const state = createInitialState(6, rng);

  assert.equal(state.gridSize, 6);
  assert.equal(state.direction, "right");
  assert.equal(state.nextDirection, "right");
  assert.equal(state.snake.length, 3);
  assert.ok(state.food);
  assert.ok(!state.snake.some((segment) => segment.x === state.food.x && segment.y === state.food.y));
});

test("queueDirection rejects opposite direction", () => {
  const state = createInitialState(6, createSequenceRng([0]));
  const next = queueDirection(state, "left");
  assert.equal(next.nextDirection, "right");
});

test("step moves snake forward", () => {
  const rng = createSequenceRng([0]);
  let state = createInitialState(6, rng);
  state = step(state, rng);

  assert.deepEqual(state.snake[0], { x: 4, y: 3 });
  assert.equal(state.snake.length, 3);
});

test("step grows snake and increases score when eating", () => {
  const rng = createSequenceRng([0]);
  let state = createInitialState(6, rng);
  const head = state.snake[0];
  state = {
    ...state,
    food: { x: head.x + 1, y: head.y },
  };

  state = step(state, rng);

  assert.equal(state.snake.length, 4);
  assert.equal(state.score, 1);
});

test("step ends game on wall collision", () => {
  const rng = createSequenceRng([0]);
  const state = {
    ...createInitialState(4, rng),
    snake: [{ x: 3, y: 0 }],
    direction: "right",
    nextDirection: "right",
  };

  const next = step(state, rng);
  assert.equal(next.alive, false);
});

test("step ends game on self collision", () => {
  const rng = createSequenceRng([0]);
  const state = {
    ...createInitialState(6, rng),
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 2, y: 4 },
      { x: 1, y: 4 },
      { x: 1, y: 3 },
    ],
    direction: "down",
    nextDirection: "down",
  };

  const next = step(state, rng);
  assert.equal(next.alive, false);
});

test("spawnFood returns null when board is full", () => {
  const snake = [];
  for (let y = 0; y < 2; y += 1) {
    for (let x = 0; x < 2; x += 1) {
      snake.push({ x, y });
    }
  }

  const food = spawnFood(snake, 2, createSequenceRng([0]));
  assert.equal(food, null);
});

test("step sets win state when no space for food", () => {
  const rng = createSequenceRng([0]);
  const snake = [];
  const size = 2;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      snake.push({ x, y });
    }
  }

  const state = {
    gridSize: size,
    snake: snake.slice(0, -1),
    direction: "right",
    nextDirection: "right",
    food: snake[snake.length - 1],
    score: 0,
    alive: true,
    won: false,
  };

  const next = step(state, rng);
  assert.equal(next.won, true);
  assert.equal(next.alive, false);
  assert.equal(next.snake.length, state.snake.length + 1);
});

test("DEFAULT_GRID_SIZE is 20", () => {
  assert.equal(DEFAULT_GRID_SIZE, 20);
});
