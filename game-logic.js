export const DEFAULT_GRID_SIZE = 20;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createInitialState(gridSize = DEFAULT_GRID_SIZE, rng = Math.random) {
  const mid = Math.floor(gridSize / 2);
  const snake = [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
  ];

  const direction = "right";
  const food = spawnFood(snake, gridSize, rng);

  return {
    gridSize,
    snake,
    direction,
    nextDirection: direction,
    food,
    score: 0,
    alive: true,
    won: false,
  };
}

export function queueDirection(state, dir) {
  if (!DIRECTIONS[dir]) {
    return state;
  }
  if (state.nextDirection !== state.direction && dir !== state.nextDirection) {
    return state;
  }
  if (OPPOSITE[dir] === state.direction) {
    return state;
  }
  if (dir === state.nextDirection) {
    return state;
  }
  return { ...state, nextDirection: dir };
}

export function step(state, rng = Math.random) {
  if (!state.alive) {
    return state;
  }

  const direction = state.nextDirection;
  const move = DIRECTIONS[direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + move.x, y: head.y + move.y };

  if (isOutOfBounds(nextHead, state.gridSize)) {
    return { ...state, direction, alive: false };
  }

  const willGrow = isSameCell(nextHead, state.food);
  const body = willGrow ? state.snake : state.snake.slice(0, -1);

  if (body.some((segment) => isSameCell(segment, nextHead))) {
    return { ...state, direction, alive: false };
  }

  const nextSnake = willGrow
    ? [nextHead, ...state.snake]
    : [nextHead, ...state.snake.slice(0, -1)];

  let nextFood = state.food;
  let won = state.won;

  if (willGrow) {
    nextFood = spawnFood(nextSnake, state.gridSize, rng);
    if (!nextFood) {
      won = true;
    }
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    nextDirection: direction,
    food: nextFood,
    score: willGrow ? state.score + 1 : state.score,
    alive: state.alive && !won,
    won,
  };
}

export function spawnFood(snake, gridSize, rng = Math.random) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const empty = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        empty.push({ x, y });
      }
    }
  }

  if (empty.length === 0) {
    return null;
  }

  const index = Math.floor(rng() * empty.length);
  return empty[index];
}

export function isOutOfBounds(cell, gridSize) {
  return cell.x < 0 || cell.y < 0 || cell.x >= gridSize || cell.y >= gridSize;
}

export function isSameCell(a, b) {
  return a && b && a.x === b.x && a.y === b.y;
}
