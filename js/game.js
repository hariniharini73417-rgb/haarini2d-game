import { COMPONENT, GRID_COLS, GRID_ROWS, TILE_SIZE } from './config.js';
import { LEVELS } from './levels.js';
import { simulateOptics } from './optics.js';
import { Player } from './player.js';
import { Renderer } from './renderer.js';

export class Game {
  constructor({ canvas, onStatusChange }) {
    this.canvas = canvas;
    this.onStatusChange = onStatusChange;
    this.renderer = new Renderer(canvas);
    this.player = new Player(2, 6);
    this.keys = new Set();
    this.levelIndex = 0;
    this.selectedTool = COMPONENT.MIRROR;
    this.components = [];
    this.slagChannels = [];
    this.simulation = { segments: [], maxIntensity: 0 };
    this.hoverCell = null;
    this.lastFrameTime = 0;
    this.rafId = null;

    this.loadLevel(0);
    this.startLoop();
  }

  startLoop() {
    const tick = (nowMs) => {
      const timeSec = nowMs * 0.001;
      const dt = this.lastFrameTime ? Math.min(0.05, (nowMs - this.lastFrameTime) * 0.001) : 0.016;
      this.lastFrameTime = nowMs;

      this.player.update(dt, this.keys, this.components, this.slagChannels);
      this.renderer.updateParticles(dt);
      this.renderer.render(
        this.components,
        this.simulation,
        timeSec,
        this.hoverCell,
        this.selectedTool,
        this.player,
        this.slagChannels
      );

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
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
    this.slagChannels = level.slagChannels ? level.slagChannels.map((s) => ({ ...s })) : [];
    const spawn = level.spawn || { x: 2, y: 6 };
    this.player.setTilePosition(spawn.x, spawn.y);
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

  screenToGrid(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: Math.floor(((clientX - rect.left) * scaleX) / TILE_SIZE),
      y: Math.floor(((clientY - rect.top) * scaleY) / TILE_SIZE),
    };
  }

  handlePointerMove(clientX, clientY) {
    const cell = this.screenToGrid(clientX, clientY);
    if (cell.x < 0 || cell.x >= GRID_COLS || cell.y < 0 || cell.y >= GRID_ROWS) {
      this.hoverCell = null;
      return;
    }
    this.hoverCell = cell;
  }

  clearPointer() {
    this.hoverCell = null;
  }

  handleKeyDown(code) {
    this.keys.add(code);
    if (code === 'Space' || code === 'KeyE') {
      const tile = this.player.getCurrentTile();
      this.interactAtTile(tile.x, tile.y, false);
    }
  }

  handleKeyUp(code) {
    this.keys.delete(code);
  }

  clearKeys() {
    this.keys.clear();
  }

  handleCanvasClick(clientX, clientY, isRightClick = false) {
    const { x: gx, y: gy } = this.screenToGrid(clientX, clientY);
    this.interactAtTile(gx, gy, isRightClick);
  }

  interactAtTile(gx, gy, isRightClick = false) {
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
