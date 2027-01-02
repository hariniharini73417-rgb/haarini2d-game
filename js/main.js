import { Game } from './game.js';

const canvas = document.getElementById('game-canvas');
const levelNameEl = document.getElementById('level-name');
const hudScoreEl = document.getElementById('hud-score');
const hudTimerEl = document.getElementById('hud-timer');
const puzzleStatusEl = document.getElementById('puzzle-status');
const detectorStatusEl = document.getElementById('detector-status');
const statusBannerEl = document.getElementById('status-banner');
const prevLevelBtn = document.getElementById('btn-prev-level');
const nextLevelBtn = document.getElementById('btn-next-level');
const pauseBtn = document.getElementById('btn-pause');
const overlayEl = document.getElementById('game-overlay');
const overlayKickerEl = document.getElementById('overlay-kicker');
const overlayTitleEl = document.getElementById('overlay-title');
const overlayMessageEl = document.getElementById('overlay-message');
const overlayScoreEl = document.getElementById('overlay-score');
const overlayTimeEl = document.getElementById('overlay-time');
const overlayPrimaryBtn = document.getElementById('btn-overlay-primary');
const overlaySecondaryBtn = document.getElementById('btn-overlay-secondary');
const toolButtons = document.querySelectorAll('.tool-btn');

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const game = new Game({
  canvas,
  onTimerChange: ({ remainingSeconds }) => {
    hudTimerEl.textContent = formatTime(remainingSeconds);
    hudTimerEl.className = `stat-value ${remainingSeconds <= 15 ? 'status-warn' : 'status-idle'}`;
  },
  onStatusChange: ({
    levelId,
    levelName,
    story,
    intensity,
    solved,
    gameState,
    isPaused,
    score,
    elapsedSeconds,
    synchronizedCount,
    canAdvanceNext,
    canGoPrev,
    isFinalLevel,
    puzzleState,
  }) => {
    levelNameEl.textContent = levelName;
    hudScoreEl.textContent = String(score);
    const pct = Math.round(intensity * 100);
    detectorStatusEl.textContent = `${pct}%`;
    detectorStatusEl.className = `stat-value ${solved ? 'status-pass' : 'status-idle'}`;

    pauseBtn.disabled = gameState !== 'playing';
    pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';

    if (puzzleState && puzzleState.synchronized) {
      puzzleStatusEl.textContent = 'Synchronized (2/2)';
      puzzleStatusEl.className = 'stat-value status-pass';
    } else if (puzzleState && puzzleState.activated) {
      puzzleStatusEl.textContent = 'Activated (1/2)';
      puzzleStatusEl.className = 'stat-value status-active';
    } else if (solved) {
      puzzleStatusEl.textContent = 'Solved';
      puzzleStatusEl.className = 'stat-value status-pass';
    } else {
      puzzleStatusEl.textContent = 'Standby (0/2)';
      puzzleStatusEl.className = 'stat-value status-idle';
    }

    prevLevelBtn.disabled = !canGoPrev;
    nextLevelBtn.disabled = !canAdvanceNext;

    if (gameState === 'victory') {
      overlayEl.className = 'game-overlay is-victory';
      overlayKickerEl.textContent = 'CRUCIBLE VICTORY';
      overlayTitleEl.textContent = 'All 3 Levels Synchronized!';
      overlayMessageEl.textContent = `You stabilized the foundry interferometer and synchronized ${synchronizedCount} rings and gears in the final chamber.`;
      overlayScoreEl.textContent = String(score);
      overlayTimeEl.textContent = formatTime(elapsedSeconds);
      overlayPrimaryBtn.textContent = 'Play Again';
      overlaySecondaryBtn.textContent = 'Replay Level 3';
      overlayEl.hidden = false;
    } else if (gameState === 'level_won') {
      overlayEl.className = 'game-overlay is-win';
      overlayKickerEl.textContent = `LEVEL 0${levelId} COMPLETE`;
      overlayTitleEl.textContent = 'Puzzle Solved';
      overlayMessageEl.textContent = puzzleState && puzzleState.synchronized
        ? `${synchronizedCount} rings and gears synchronized. Ready for the next crucible.`
        : 'Crucible alignment achieved. Proceed to the next level.';
      overlayScoreEl.textContent = String(score);
      overlayTimeEl.textContent = formatTime(elapsedSeconds);
      overlayPrimaryBtn.textContent = 'Next Level';
      overlaySecondaryBtn.textContent = 'Replay Level';
      overlayEl.hidden = false;
    } else if (gameState === 'lost') {
      overlayEl.className = 'game-overlay is-lose';
      overlayKickerEl.textContent = 'CRUCIBLE OVERHEATED';
      overlayTitleEl.textContent = 'TIME UP!';
      overlayMessageEl.textContent = 'The 60-second timer expired before the puzzle was solved. Restart the current level to try again.';
      overlayScoreEl.textContent = String(score);
      overlayTimeEl.textContent = formatTime(elapsedSeconds);
      overlayPrimaryBtn.textContent = 'Restart Level';
      overlaySecondaryBtn.textContent = 'Restart Run';
      overlayEl.hidden = false;
    } else if (isPaused) {
      overlayEl.className = 'game-overlay';
      overlayKickerEl.textContent = 'GAME PAUSED';
      overlayTitleEl.textContent = 'Timer Paused';
      overlayMessageEl.textContent = 'Crucible simulation and countdown timer are paused.';
      overlayScoreEl.textContent = String(score);
      overlayTimeEl.textContent = formatTime(elapsedSeconds);
      overlayPrimaryBtn.textContent = 'Resume';
      overlaySecondaryBtn.textContent = 'Restart Level';
      overlayEl.hidden = false;
    } else {
      overlayEl.hidden = true;
    }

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

pauseBtn.addEventListener('click', () => game.togglePause());
document.getElementById('btn-reset').addEventListener('click', () => game.resetLevel());
document.getElementById('btn-restart').addEventListener('click', () => game.restartGame());
document.getElementById('btn-prev-level').addEventListener('click', () => game.prevLevel());
document.getElementById('btn-next-level').addEventListener('click', () => game.nextLevel());

overlayPrimaryBtn.addEventListener('click', () => {
  if (game.isPaused && game.gameState === 'playing') {
    game.togglePause();
  } else if (game.gameState === 'victory') {
    game.restartGame();
  } else if (game.gameState === 'level_won') {
    game.nextLevel();
  } else {
    game.resetLevel();
  }
});

overlaySecondaryBtn.addEventListener('click', () => {
  if (game.gameState === 'lost') {
    game.restartGame();
  } else {
    game.resetLevel();
  }
});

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
