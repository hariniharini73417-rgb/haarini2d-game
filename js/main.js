import { Game } from './game.js';

const canvas = document.getElementById('game-canvas');
const levelNameEl = document.getElementById('level-name');
const detectorStatusEl = document.getElementById('detector-status');
const statusBannerEl = document.getElementById('status-banner');
const prevLevelBtn = document.getElementById('btn-prev-level');
const nextLevelBtn = document.getElementById('btn-next-level');
const toolButtons = document.querySelectorAll('.tool-btn');

const game = new Game({
  canvas,
  onStatusChange: ({
    levelId,
    levelName,
    story,
    intensity,
    solved,
    synchronizedCount,
    canAdvanceNext,
    canGoPrev,
    isFinalLevel,
    puzzleState,
  }) => {
    levelNameEl.textContent = levelName;
    const pct = Math.round(intensity * 100);
    detectorStatusEl.textContent = `${pct}%`;
    detectorStatusEl.className = `stat-value ${solved ? 'status-pass' : 'status-idle'}`;

    prevLevelBtn.disabled = !canGoPrev;
    nextLevelBtn.disabled = !canAdvanceNext;

    if (solved) {
      if (isFinalLevel && puzzleState && puzzleState.synchronized) {
        statusBannerEl.textContent = `All 3 Crucible Levels Complete — ${synchronizedCount} Rings & Gears Synchronized!`;
      } else {
        statusBannerEl.textContent = puzzleState && puzzleState.synchronized
          ? `Level ${levelId} Complete — ${synchronizedCount} Rings & Gears Synchronized!`
          : 'Constructive Interference Achieved!';
      }
      statusBannerEl.hidden = false;
    } else if (puzzleState && puzzleState.activated) {
      statusBannerEl.textContent = 'Puzzle Activated — Press E again to sync rings & gears (1/2)';
      statusBannerEl.hidden = false;
    } else if (story) {
      statusBannerEl.textContent = story;
      statusBannerEl.hidden = false;
    } else {
      statusBannerEl.hidden = true;
    }
  },
});

for (const btn of toolButtons) {
  btn.addEventListener('click', () => {
    for (const other of toolButtons) {
      other.classList.remove('is-active');
    }
    btn.classList.add('is-active');
    game.setTool(btn.dataset.tool);
  });
}

canvas.addEventListener('mousemove', (event) => {
  game.handlePointerMove(event.clientX, event.clientY);
});

canvas.addEventListener('mouseleave', () => {
  game.clearPointer();
});

canvas.addEventListener('click', (event) => {
  game.handleCanvasClick(event.clientX, event.clientY, false);
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  game.handleCanvasClick(event.clientX, event.clientY, true);
});

document.getElementById('btn-reset').addEventListener('click', () => game.resetLevel());
document.getElementById('btn-prev-level').addEventListener('click', () => game.prevLevel());
document.getElementById('btn-next-level').addEventListener('click', () => game.nextLevel());

const MOVEMENT_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
]);

window.addEventListener('keydown', (event) => {
  if (MOVEMENT_CODES.has(event.code)) {
    event.preventDefault();
  }
  game.handleKeyDown(event.code, event.repeat);
});

window.addEventListener('keyup', (event) => {
  game.handleKeyUp(event.code);
});

window.addEventListener('blur', () => {
  game.clearKeys();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    game.clearKeys();
  }
});
