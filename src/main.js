import './style.css';

const GRID_SIZE = 16;
const INITIAL_SPEED = 180;
const SCORE_PER_FOOD = 10;
const PLAYER_NAME = 'Guest';

const STATUS_META = {
  idle: {
    label: '待开始',
    className: 'idle',
    overlayTitle: '准备开吃',
    overlayText: '点击开始游戏，使用方向键或 WASD 控制蛇移动。',
  },
  running: {
    label: '运行中',
    className: 'running',
    overlayTitle: '游戏进行中',
    overlayText: '方向键 / WASD 控制方向，撞墙或撞到自己会结束。',
  },
  ended: {
    label: '已结束',
    className: 'ended',
    overlayTitle: '游戏结束',
    overlayText: '点击重新开始，立刻开始新的一局。',
  },
};

const app = document.querySelector('#app');

app.innerHTML = `
  <main class="layout">
    <section class="panel hero">
      <div>
        <p class="eyebrow">Snake Game Starter</p>
        <h1>贪吃蛇最小可运行骨架</h1>
        <p class="description">完整玩法现已接入当前骨架，支持从游戏页直接切换查看排行榜，并保留成绩提交接口用于联调后端。</p>
      </div>
      <div class="actions">
        <button id="startButton" class="primary">开始游戏</button>
        <button id="restartButton">重新开始</button>
        <button id="refreshButton">刷新排行榜</button>
      </div>
    </section>

    <section class="content">
      <div class="view-switcher" role="tablist" aria-label="页面切换">
        <button
          id="gameViewButton"
          class="view-switcher-button active"
          type="button"
          role="tab"
          aria-selected="true"
          aria-controls="gameViewPanel"
        >
          游戏
        </button>
        <button
          id="leaderboardViewButton"
          class="view-switcher-button"
          type="button"
          role="tab"
          aria-selected="false"
          aria-controls="leaderboardViewPanel"
        >
          排行榜
        </button>
      </div>

      <div id="gameViewPanel" class="panel board-panel" role="tabpanel">
        <div class="board-header">
          <div class="board-header-copy">
            <h2>游戏区域</h2>
            <p class="panel-tip">排行榜入口已放到游戏页，随时可以切换查看排名。</p>
          </div>
          <div class="board-header-actions">
            <button id="openLeaderboardButton" class="ghost-button" type="button">查看排行榜</button>
            <span id="statusBadge" class="badge idle">待开始</span>
          </div>
        </div>
        <div class="score-grid">
          <div class="score-card">
            <span>当前分数</span>
            <strong id="scoreValue">0</strong>
          </div>
          <div class="score-card">
            <span>蛇身长度</span>
            <strong id="lengthValue">3</strong>
          </div>
          <div class="score-card">
            <span>最近结算</span>
            <strong id="lastScoreValue">-</strong>
          </div>
        </div>
        <div class="game-board-wrap">
          <div class="game-board" id="gameBoard" aria-label="贪吃蛇棋盘"></div>
          <div class="board-overlay" id="boardOverlay">
            <strong id="overlayTitle">准备开吃</strong>
            <span id="overlayText">点击开始游戏，使用方向键或 WASD 控制蛇移动。</span>
          </div>
        </div>
        <p class="hint" id="hintText">吃到食物会立即加分并增长，游戏结束后自动提交成绩并刷新排行榜。</p>
        <p id="submitMessage" class="submit-message" aria-live="polite" hidden></p>
      </div>

      <aside id="leaderboardViewPanel" class="panel leaderboard-panel" role="tabpanel" hidden>
        <div class="board-header">
          <div class="board-header-copy">
            <h2>排行榜</h2>
            <p class="panel-tip">可从游戏页随时切回来，手动刷新获取最新排名。</p>
          </div>
          <div class="board-header-actions">
            <button id="backToGameButton" class="ghost-button" type="button">返回游戏</button>
            <span class="badge subtle">接口已接通</span>
          </div>
        </div>
        <ol id="leaderboardList" class="leaderboard-list"></ol>
        <p id="apiMessage" class="api-message">等待读取后端数据...</p>
      </aside>
    </section>
  </main>
`;

const scoreValue = document.querySelector('#scoreValue');
const lengthValue = document.querySelector('#lengthValue');
const lastScoreValue = document.querySelector('#lastScoreValue');
const statusBadge = document.querySelector('#statusBadge');
const leaderboardList = document.querySelector('#leaderboardList');
const apiMessage = document.querySelector('#apiMessage');
const hintText = document.querySelector('#hintText');
const submitMessage = document.querySelector('#submitMessage');
const gameBoard = document.querySelector('#gameBoard');
const boardOverlay = document.querySelector('#boardOverlay');
const overlayTitle = document.querySelector('#overlayTitle');
const overlayText = document.querySelector('#overlayText');
const startButton = document.querySelector('#startButton');
const restartButton = document.querySelector('#restartButton');
const refreshButton = document.querySelector('#refreshButton');
const gameViewButton = document.querySelector('#gameViewButton');
const leaderboardViewButton = document.querySelector('#leaderboardViewButton');
const openLeaderboardButton = document.querySelector('#openLeaderboardButton');
const backToGameButton = document.querySelector('#backToGameButton');
const gameViewPanel = document.querySelector('#gameViewPanel');
const leaderboardViewPanel = document.querySelector('#leaderboardViewPanel');

const cellElements = [];
const cellIndexMap = new Map();

let gameIntervalId = null;
let isSubmittingScore = false;
let activeView = 'game';
let state = createInitialState();

function createInitialState() {
  const snake = createInitialSnake();

  return {
    status: 'idle',
    snake,
    direction: { x: 1, y: 0 },
    queuedDirection: { x: 1, y: 0 },
    food: createFoodPosition(snake),
    score: 0,
    lastScore: null,
  };
}

function createInitialSnake() {
  return [
    { x: 5, y: 8 },
    { x: 4, y: 8 },
    { x: 3, y: 8 },
  ];
}

function createCellKey(position) {
  return `${position.x},${position.y}`;
}

function positionsEqual(first, second) {
  return first.x === second.x && first.y === second.y;
}

function createFoodPosition(snake) {
  const occupied = new Set(snake.map(createCellKey));
  const availableCells = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const key = `${x},${y}`;

      if (!occupied.has(key)) {
        availableCells.push({ x, y });
      }
    }
  }

  if (!availableCells.length) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * availableCells.length);
  return availableCells[randomIndex];
}

function buildBoard() {
  const fragment = document.createDocumentFragment();

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const cell = document.createElement('div');
      const key = `${x},${y}`;

      cell.className = 'cell';
      cell.dataset.x = String(x);
      cell.dataset.y = String(y);

      fragment.append(cell);
      cellElements.push(cell);
      cellIndexMap.set(key, cell);
    }
  }

  gameBoard.append(fragment);
}

function clearBoardClasses() {
  cellElements.forEach((cell) => {
    cell.className = 'cell';
  });
}

function renderBoard() {
  clearBoardClasses();

  state.snake.forEach((segment, index) => {
    const cell = cellIndexMap.get(createCellKey(segment));

    if (!cell) {
      return;
    }

    if (index === 0) {
      cell.classList.add('snake-head');
      return;
    }

    cell.classList.add('snake-body');
  });

  if (state.food) {
    const foodCell = cellIndexMap.get(createCellKey(state.food));

    if (foodCell) {
      foodCell.classList.add('food');
    }
  }
}

function renderStatus() {
  const meta = STATUS_META[state.status];

  statusBadge.textContent = meta.label;
  statusBadge.className = `badge ${meta.className}`;

  overlayTitle.textContent = meta.overlayTitle;
  overlayText.textContent =
    state.status === 'ended'
      ? `本局得分 ${state.score}，点击重新开始可立即再来一局。`
      : meta.overlayText;

  boardOverlay.classList.toggle('visible', state.status !== 'running');
}

function renderScoreboard() {
  scoreValue.textContent = String(state.score);
  lengthValue.textContent = String(state.snake.length);
  lastScoreValue.textContent = state.lastScore === null ? '-' : String(state.lastScore);
}

function renderHint() {
  if (state.status === 'running') {
    hintText.textContent = '游戏进行中：用方向键或 WASD 转向，不能直接掉头。';
    return;
  }

  if (state.status === 'ended') {
    hintText.textContent = '游戏结束后会自动提交成绩并刷新排行榜，也可以手动再刷一次排行榜。';
    return;
  }

  hintText.textContent = '点击开始游戏后立刻进入移动状态，吃到食物加 10 分。';
}

function setSubmitMessage(text, tone = 'info') {
  submitMessage.textContent = text;
  submitMessage.className = `submit-message ${tone}`;
  submitMessage.hidden = !text;
}

function clearSubmitMessage() {
  setSubmitMessage('');
}

function renderControls() {
  startButton.disabled = state.status === 'running';
  restartButton.disabled = state.status === 'idle' && state.score === 0;
}

function renderView() {
  const isGameView = activeView === 'game';

  gameViewButton.classList.toggle('active', isGameView);
  gameViewButton.setAttribute('aria-selected', String(isGameView));
  leaderboardViewButton.classList.toggle('active', !isGameView);
  leaderboardViewButton.setAttribute('aria-selected', String(!isGameView));
  gameViewPanel.hidden = !isGameView;
  leaderboardViewPanel.hidden = isGameView;
}

function renderGame() {
  renderView();
  renderBoard();
  renderStatus();
  renderScoreboard();
  renderHint();
  renderControls();
}

function switchView(nextView) {
  activeView = nextView;
  renderView();
}

function stopGameLoop() {
  if (gameIntervalId !== null) {
    window.clearInterval(gameIntervalId);
    gameIntervalId = null;
  }
}

function startGame() {
  if (state.status === 'running') {
    return;
  }

  clearSubmitMessage();

  if (state.status === 'ended') {
    state = {
      ...createInitialState(),
      lastScore: state.lastScore,
    };
  }

  state.status = 'running';
  renderGame();
  stopGameLoop();
  gameIntervalId = window.setInterval(tick, INITIAL_SPEED);
}

function restartGame() {
  const lastScore = state.status === 'ended' ? state.score : state.lastScore;

  stopGameLoop();
  clearSubmitMessage();
  state = {
    ...createInitialState(),
    lastScore: lastScore ?? null,
    status: 'running',
  };
  renderGame();
  gameIntervalId = window.setInterval(tick, INITIAL_SPEED);
}

function updateDirection(nextDirection) {
  if (state.status !== 'running') {
    return;
  }

  const currentDirection = state.direction;
  const isReverse =
    currentDirection.x + nextDirection.x === 0 &&
    currentDirection.y + nextDirection.y === 0;

  if (!isReverse) {
    state.queuedDirection = nextDirection;
  }
}

function handleKeydown(event) {
  const key = event.key.toLowerCase();
  const directionsByKey = {
    arrowup: { x: 0, y: -1 },
    w: { x: 0, y: -1 },
    arrowdown: { x: 0, y: 1 },
    s: { x: 0, y: 1 },
    arrowleft: { x: -1, y: 0 },
    a: { x: -1, y: 0 },
    arrowright: { x: 1, y: 0 },
    d: { x: 1, y: 0 },
  };

  const nextDirection = directionsByKey[key];

  if (!nextDirection) {
    return;
  }

  event.preventDefault();
  updateDirection(nextDirection);
}

function tick() {
  const nextDirection = state.queuedDirection;
  const nextHead = {
    x: state.snake[0].x + nextDirection.x,
    y: state.snake[0].y + nextDirection.y,
  };
  const collidedWithWall =
    nextHead.x < 0 ||
    nextHead.x >= GRID_SIZE ||
    nextHead.y < 0 ||
    nextHead.y >= GRID_SIZE;

  if (collidedWithWall) {
    void endGame();
    return;
  }

  const nextSnake = [nextHead, ...state.snake];
  const ateFood = state.food && positionsEqual(nextHead, state.food);

  if (!ateFood) {
    nextSnake.pop();
  }

  const collidedWithSelf = nextSnake
    .slice(1)
    .some((segment) => positionsEqual(segment, nextHead));

  if (collidedWithSelf) {
    void endGame();
    return;
  }

  state.direction = nextDirection;
  state.snake = nextSnake;

  if (ateFood) {
    state.score += SCORE_PER_FOOD;
    state.food = createFoodPosition(state.snake);

    if (!state.food) {
      void endGame();
      return;
    }
  }

  renderGame();
}

async function endGame() {
  if (state.status === 'ended') {
    return;
  }

  stopGameLoop();
  state.status = 'ended';
  state.lastScore = state.score;
  renderGame();
  await submitScore(state.score);
  await fetchLeaderboard();
}

function renderLeaderboard(items) {
  leaderboardList.innerHTML = '';

  if (!items.length) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'leaderboard-empty';
    emptyItem.textContent = '暂无成绩，等待首局提交';
    leaderboardList.append(emptyItem);
    return;
  }

  items.forEach((item, index) => {
    const li = document.createElement('li');
    const rank = document.createElement('span');
    const score = document.createElement('strong');
    const player = document.createElement('small');

    rank.textContent = `#${index + 1}`;
    score.textContent = String(item.score ?? 0);
    player.textContent = item.player || 'Guest';

    li.append(rank, score, player);
    leaderboardList.append(li);
  });
}

async function readResponsePayload(response) {
  const rawText = await response.text();

  if (!rawText) {
    return null;
  }

  try {
    return JSON.parse(rawText);
  } catch (_error) {
    return null;
  }
}

function getApiErrorMessage(payload, fallbackMessage) {
  return payload?.error?.message || payload?.message || fallbackMessage;
}

async function fetchLeaderboard() {
  apiMessage.textContent = '正在请求排行榜...';

  try {
    const response = await fetch('/api/leaderboard');
    const data = await readResponsePayload(response);

    if (!response.ok) {
      throw new Error(getApiErrorMessage(data, '排行榜接口暂不可用，请确认后端已启动'));
    }

    renderLeaderboard(Array.isArray(data?.items) ? data.items : []);
    apiMessage.textContent = data?.message || '排行榜读取成功';
  } catch (error) {
    renderLeaderboard([]);
    apiMessage.textContent = error instanceof Error ? error.message : '排行榜接口暂不可用，请确认后端已启动';
  }
}

async function submitScore(nextScore) {
  if (isSubmittingScore) {
    return;
  }

  isSubmittingScore = true;
  setSubmitMessage('正在提交本局成绩...', 'pending');

  try {
    const response = await fetch('/api/scores', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        player: PLAYER_NAME,
        score: nextScore,
      }),
    });
    const data = await readResponsePayload(response);

    if (!response.ok) {
      throw new Error(getApiErrorMessage(data, '成绩提交失败，请确认后端已启动'));
    }

    setSubmitMessage(data?.message || '成绩提交成功', 'success');
  } catch (error) {
    setSubmitMessage(
      error instanceof Error ? error.message : '成绩提交失败，请确认后端已启动',
      'error',
    );
  } finally {
    isSubmittingScore = false;
  }
}

buildBoard();
renderGame();

startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', restartGame);
refreshButton.addEventListener('click', fetchLeaderboard);
gameViewButton.addEventListener('click', () => switchView('game'));
leaderboardViewButton.addEventListener('click', () => switchView('leaderboard'));
openLeaderboardButton.addEventListener('click', () => switchView('leaderboard'));
backToGameButton.addEventListener('click', () => switchView('game'));
window.addEventListener('keydown', handleKeydown);

void fetchLeaderboard();
