import { COMPONENT, GRID_COLS, GRID_ROWS, TILE_SIZE } from './config.js';
import { LEVELS } from './levels.js';
import { simulateOptics } from './optics.js';
import { Player } from './player.js';
import { Renderer } from './renderer.js';

const INTERACTION_RANGE = TILE_SIZE * 1.15;
const PUZZLE_OBJECT_TYPES = new Set([
  COMPONENT.MIRROR,
  COMPONENT.SPLITTER,
  COMPONENT.PHASE,
  COMPONENT.RING,
  COMPONENT.GEAR,
  COMPONENT.INTERACTION_BOX,
]);

export class Game {
  constructor({ canvas, onStatusChange, onTimerChange }) {
    this.canvas = canvas;
    this.onStatusChange = onStatusChange;
    this.onTimerChange = onTimerChange;
    this.renderer = new Renderer(canvas);
    this.player = new Player(2, 6);
    this.keys = new Set();
    this.levelIndex = 0;
    this.selectedTool = COMPONENT.MIRROR;
    this.components = [];
    this.slagChannels = [];
    this.simulation = { segments: [], maxIntensity: 0, energizedTiles: new Set() };
    this.puzzleState = this.createInitialPuzzleState();
    this.score = 0;
    this.completedLevels = new Set();
    this.elapsedSeconds = 0;
    this.levelTimeRemaining = 60;
    this.isPaused = false;
    this.gameState = 'playing'; // 'playing' | 'level_won' | 'victory' | 'lost'
    this.lastReportedSecond = -1;
    this.hoverCell = null;
    this.nearestInteractable = null;
    this.lastFrameTime = 0;
    this.rafId = null;

    this.loadLevel(0);
    this.startLoop();
  }

  createInitialPuzzleState() {
    return {
      validPresses: 0,
      activated: false,
      synchronized: false,
      solved: false,
    };
  }

  startLoop() {
    const tick = (nowMs) => {
      const timeSec = nowMs * 0.001;
      const dt = this.lastFrameTime ? Math.min(0.05, (nowMs - this.lastFrameTime) * 0.001) : 0.016;
      this.lastFrameTime = nowMs;

      if (this.gameState === 'playing' && !this.isPaused) {
        this.elapsedSeconds += dt;
        this.levelTimeRemaining = Math.max(0, this.levelTimeRemaining - dt);

        const remainingSec = Math.ceil(this.levelTimeRemaining);
        if (remainingSec !== this.lastReportedSecond) {
          this.lastReportedSecond = remainingSec;
          if (this.onTimerChange) {
            this.onTimerChange({
              remainingSeconds: remainingSec,
              elapsedSeconds: Math.floor(this.elapsedSeconds),
            });
          }
        }

        if (this.levelTimeRemaining <= 0) {
          this.gameState = 'lost';
          this.clearKeys();
          this.recompute();
        } else {
          this.player.update(dt, this.keys, this.components, this.slagChannels);
        }
      }

      this.nearestInteractable = this.gameState === 'playing' && !this.isPaused && !this.puzzleState.solved
        ? this.findNearestInteractable()
        : null;
      this.renderer.updateParticles(dt);
      this.renderer.render(
        this.components,
        this.simulation,
        timeSec,
        this.hoverCell,
        this.selectedTool,
        this.player,
        this.slagChannels,
        this.nearestInteractable,
        this.puzzleState
      );

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  findNearestInteractable() {
    let best = null;
    let bestDist = INTERACTION_RANGE;

    for (const item of this.components) {
      if (!PUZZLE_OBJECT_TYPES.has(item.type)) continue;
      if (
        item.locked &&
        item.type !== COMPONENT.RING &&
        item.type !== COMPONENT.GEAR &&
        item.type !== COMPONENT.INTERACTION_BOX
      ) {
        continue;
      }

      const cx = (item.x + 0.5) * TILE_SIZE;
      const cy = (item.y + 0.5) * TILE_SIZE;
      const dist = Math.hypot(this.player.x - cx, this.player.y - cy);
      if (dist <= bestDist) {
        // Prioritize the central/level interaction box when within range
        if (item.type === COMPONENT.INTERACTION_BOX) {
          return item;
        }
        bestDist = dist;
        best = item;
      }
    }

    return best;
  }

  setTool(tool) {
    this.selectedTool = tool;
  }

  loadLevel(index) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = LEVELS[this.levelIndex];
    this.puzzleState = this.createInitialPuzzleState();
    this.gameState = 'playing';
    this.isPaused = false;
    this.levelTimeRemaining = level.timeLimit || 60;
    this.lastReportedSecond = Math.ceil(this.levelTimeRemaining);
    this.components = [
      ...level.fixed.map((item) => ({ ...item, pressCount: 0, synchronized: false })),
      ...level.initial.map((item) => ({ ...item, pressCount: 0, synchronized: false })),
    ];
    this.slagChannels = level.slagChannels ? level.slagChannels.map((s) => ({ ...s })) : [];
    const spawn = level.spawn || { x: 2, y: 6 };
    this.player.setTilePosition(spawn.x, spawn.y);
    this.nearestInteractable = this.findNearestInteractable();
    if (this.onTimerChange) {
      this.onTimerChange({
        remainingSeconds: Math.ceil(this.levelTimeRemaining),
        elapsedSeconds: Math.floor(this.elapsedSeconds),
      });
    }
    this.recompute();
  }

  togglePause() {
    if (this.gameState !== 'playing') return;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.clearKeys();
    }
    this.recompute();
  }

  resetLevel() {
    this.loadLevel(this.levelIndex);
  }

  restartGame() {
    this.score = 0;
    this.completedLevels.clear();
    this.elapsedSeconds = 0;
    this.loadLevel(0);
  }

  isLevelComplete() {
    const level = LEVELS[this.levelIndex];
    const opticalSolved = this.simulation.maxIntensity >= level.targetIntensity;
    if (level.id === 1) {
      return this.puzzleState.solved || opticalSolved;
    }
    // Levels 2 and 3 require their two-press gear synchronization puzzle to be completed
    return this.puzzleState.synchronized && this.puzzleState.solved;
  }

  canAdvanceNext() {
    return this.levelIndex < LEVELS.length - 1 && this.isLevelComplete();
  }

  canGoPrev() {
    return this.levelIndex > 0;
  }

  nextLevel() {
    if (!this.canAdvanceNext()) return;
    this.loadLevel(this.levelIndex + 1);
  }

  prevLevel() {
    if (!this.canGoPrev()) return;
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

  handleKeyDown(code, isRepeat = false) {
    this.keys.add(code);
    if (isRepeat) return;

    if (code === 'KeyP' || code === 'Escape') {
      this.togglePause();
      return;
    }

    if (code === 'KeyR') {
      if (this.gameState === 'victory') {
        this.restartGame();
      } else {
        this.resetLevel();
      }
      return;
    }

    if (this.gameState !== 'playing' || this.isPaused) return;

    if (code === 'KeyE') {
      this.handleEKeyInteraction();
    } else if (code === 'Space') {
      const tile = this.player.getCurrentTile();
      this.interactAtTile(tile.x, tile.y, false);
    }
  }

  handleEKeyInteraction() {
    // Prevent extra presses from triggering duplicate completion
    if (this.gameState !== 'playing' || this.isPaused || this.puzzleState.solved) return;

    const target = this.findNearestInteractable();
    if (!target) return;

    this.puzzleState.validPresses += 1;
    target.pressCount = (target.pressCount || 0) + 1;

    if (this.puzzleState.validPresses === 1) {
      // First valid E press: activate the puzzle
      this.puzzleState.activated = true;
      if (!target.locked) {
        target.dir = (target.dir + 1) % 2;
      }
      this.recompute();
      return;
    }

    if (this.puzzleState.validPresses === 2) {
      // Second valid E press: connect & synchronize all required rings and gears, then solve
      this.synchronizeAndSolvePuzzle();
    }
  }

  synchronizeAndSolvePuzzle() {
    if (this.puzzleState.solved) return;

    this.puzzleState.synchronized = true;
    this.puzzleState.solved = true;

    for (const item of this.components) {
      if (item.type === COMPONENT.RING || item.type === COMPONENT.GEAR) {
        item.synchronized = true;
      }
    }

    this.nearestInteractable = null;
    this.recompute();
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
    if (this.gameState !== 'playing' || this.isPaused) return;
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
        existing.pressCount = 0;
      } else {
        existing.type = this.selectedTool;
        existing.dir = 0;
        existing.pressCount = 0;
      }
    } else {
      this.components.push({
        x: gx,
        y: gy,
        type: this.selectedTool,
        dir: 0,
        locked: false,
        pressCount: 0,
        synchronized: false,
      });
    }

    this.recompute();
  }

  recompute() {
    this.simulation = simulateOptics(this.components);

    const level = LEVELS[this.levelIndex];
    const solved = this.isLevelComplete();
    const intensity = this.puzzleState.solved ? 1 : this.simulation.maxIntensity;
    const synchronizedCount = this.components.filter((c) => c.synchronized).length;

    if (solved && this.gameState === 'playing') {
      if (!this.completedLevels.has(level.id)) {
        this.completedLevels.add(level.id);
        const timeBonus = Math.round(this.levelTimeRemaining) * 5;
        const syncBonus = synchronizedCount * 50;
        this.score += 250 + syncBonus + timeBonus;
      }
      this.gameState = this.levelIndex === LEVELS.length - 1 ? 'victory' : 'level_won';
      this.clearKeys();
    }

    if (this.onStatusChange) {
      this.onStatusChange({
        levelId: level.id,
        levelName: level.name,
        story: level.story || '',
        intensity,
        solved,
        gameState: this.gameState,
        isPaused: this.isPaused,
        score: this.score,
        elapsedSeconds: Math.floor(this.elapsedSeconds),
        synchronizedCount,
        canAdvanceNext: this.canAdvanceNext(),
        canGoPrev: this.canGoPrev(),
        isFinalLevel: this.levelIndex === LEVELS.length - 1,
        puzzleState: { ...this.puzzleState },
      });
    }
  }
}
