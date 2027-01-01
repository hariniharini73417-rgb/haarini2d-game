import { COMPONENT, GRID_COLS, GRID_ROWS, TILE_SIZE } from './config.js';
import { LEVELS } from './levels.js';
import { simulateOptics } from './optics.js';
import { Renderer } from './renderer.js';

export class Game {
  constructor({ canvas, onStatusChange }) {
    this.canvas = canvas;
    this.onStatusChange = onStatusChange;
    this.renderer = new Renderer(canvas);
    this.levelIndex = 0;
    this.selectedTool = COMPONENT.MIRROR;
    this.components = [];
    this.simulation = { segments: [], maxIntensity: 0 };

    this.loadLevel(0);
  }

  setTool(tool) {
    this.selectedTool = tool;
  }

  loadLevel(index) {
    this.levelIndex = (index + LEVELS.length) % LEVELS.length;
    const level = LEVELS[this.levelIndex];
    this.components = [
      ...level.fixed.map((item) => ({ ...item })),
      ...level.initial.map((item) => ({ ...item })),
    ];
    this.recompute();
  }

  resetLevel() {
    this.loadLevel(this.levelIndex);
  }

  nextLevel() {
    this.loadLevel(this.levelIndex + 1);
  }

  prevLevel() {
    this.loadLevel(this.levelIndex - 1);
  }

  handleCanvasClick(clientX, clientY, isRightClick = false) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    const gx = Math.floor(((clientX - rect.left) * scaleX) / TILE_SIZE);
    const gy = Math.floor(((clientY - rect.top) * scaleY) / TILE_SIZE);

    if (gx < 0 || gx >= GRID_COLS || gy < 0 || gy >= GRID_ROWS) return;

    const existingIdx = this.components.findIndex((c) => c.x === gx && c.y === gy);
    const existing = existingIdx >= 0 ? this.components[existingIdx] : null;

    if (existing && existing.locked) return;

    if (isRightClick || this.selectedTool === 'erase') {
      if (existingIdx >= 0) {
        this.components.splice(existingIdx, 1);
        this.recompute();
      }
      return;
    }

    if (existing) {
      if (existing.type === this.selectedTool) {
        existing.dir = (existing.dir + 1) % 2;
      } else {
        existing.type = this.selectedTool;
        existing.dir = 0;
      }
    } else {
      this.components.push({
        x: gx,
        y: gy,
        type: this.selectedTool,
        dir: 0,
        locked: false,
      });
    }

    this.recompute();
  }

  recompute() {
    this.simulation = simulateOptics(this.components);
    this.renderer.render(this.components, this.simulation);

    const level = LEVELS[this.levelIndex];
    const solved = this.simulation.maxIntensity >= level.targetIntensity;
    if (this.onStatusChange) {
      this.onStatusChange({
        levelName: level.name,
        intensity: this.simulation.maxIntensity,
        solved,
      });
    }
  }
}
