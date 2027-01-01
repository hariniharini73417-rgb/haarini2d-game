import { Game } from './game.js';

const canvas = document.getElementById('game-canvas');
const levelNameEl = document.getElementById('level-name');
const detectorStatusEl = document.getElementById('detector-status');
const statusBannerEl = document.getElementById('status-banner');
const toolButtons = document.querySelectorAll('.tool-btn');

const game = new Game({
  canvas,
  onStatusChange: ({ levelName, intensity, solved }) => {
    levelNameEl.textContent = levelName;
    const pct = Math.round(intensity * 100);
    detectorStatusEl.textContent = `${pct}%`;
    detectorStatusEl.className = `stat-value ${solved ? 'status-pass' : 'status-idle'}`;

    if (solved) {
      statusBannerEl.textContent = 'Constructive Interference Achieved!';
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
