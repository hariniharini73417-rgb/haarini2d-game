import { COMPONENT, GRID_COLS, GRID_ROWS, TILE_SIZE } from './config.js';

const SOLID_TYPES = new Set([
  COMPONENT.WALL,
  COMPONENT.EMITTER,
  COMPONENT.DETECTOR,
]);

export class Player {
  constructor(tileX = 2, tileY = 6) {
    this.radius = 15;
    this.speed = 195;
    this.facingAngle = 0;
    this.isMoving = false;
    this.walkPhase = 0;
    this.setTilePosition(tileX, tileY);
  }

  setTilePosition(tileX, tileY) {
    this.x = (tileX + 0.5) * TILE_SIZE;
    this.y = (tileY + 0.5) * TILE_SIZE;
    this.isMoving = false;
  }

  update(dt, keys, components) {
    let moveX = 0;
    let moveY = 0;

    if (keys.has('KeyW') || keys.has('ArrowUp')) moveY -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) moveY += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;

    if (moveX === 0 && moveY === 0) {
      this.isMoving = false;
      return;
    }

    const len = Math.hypot(moveX, moveY);
    const nx = moveX / len;
    const ny = moveY / len;

    this.isMoving = true;
    this.facingAngle = Math.atan2(ny, nx);
    this.walkPhase += dt * 10;

    const nextX = this.x + nx * this.speed * dt;
    if (!this.collidesAt(nextX, this.y, components)) {
      this.x = nextX;
    }

    const nextY = this.y + ny * this.speed * dt;
    if (!this.collidesAt(this.x, nextY, components)) {
      this.y = nextY;
    }
  }

  collidesAt(px, py, components) {
    const minX = this.radius + 4;
    const maxX = GRID_COLS * TILE_SIZE - this.radius - 4;
    const minY = this.radius + 8;
    const maxY = GRID_ROWS * TILE_SIZE - this.radius - 8;

    if (px < minX || px > maxX || py < minY || py > maxY) {
      return true;
    }

    for (const item of components) {
      if (!SOLID_TYPES.has(item.type)) continue;

      const left = item.x * TILE_SIZE + 8;
      const right = (item.x + 1) * TILE_SIZE - 8;
      const top = item.y * TILE_SIZE + 8;
      const bottom = (item.y + 1) * TILE_SIZE - 8;

      const closestX = Math.max(left, Math.min(px, right));
      const closestY = Math.max(top, Math.min(py, bottom));
      const dx = px - closestX;
      const dy = py - closestY;

      if (dx * dx + dy * dy < this.radius * this.radius) {
        return true;
      }
    }

    return false;
  }

  getCurrentTile() {
    return {
      x: Math.floor(this.x / TILE_SIZE),
      y: Math.floor(this.y / TILE_SIZE),
    };
  }
}
