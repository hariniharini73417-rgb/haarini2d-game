import { COMPONENT, GRID_COLS, GRID_ROWS, TILE_SIZE } from './config.js';

const SOLID_TYPES = new Set([
  COMPONENT.WALL,
  COMPONENT.EMITTER,
  COMPONENT.DETECTOR,
]);

const SLAG_CHANNEL_HEIGHT = 7;
const BENCH_PADDING = 3;

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current, target, factor) {
  const diff = normalizeAngle(target - current);
  return normalizeAngle(current + diff * Math.min(1, factor));
}

export class Player {
  constructor(tileX = 2, tileY = 6) {
    this.radius = 15;
    this.maxSpeed = 215;
    this.acceleration = 1900;
    this.deceleration = 2400;
    this.turnSpeed = 16;
    this.vx = 0;
    this.vy = 0;
    this.facingAngle = 0;
    this.isMoving = false;
    this.walkPhase = 0;
    this.setTilePosition(tileX, tileY);
  }

  getPlayableBounds() {
    const benchWidth = GRID_COLS * TILE_SIZE;
    const benchHeight = GRID_ROWS * TILE_SIZE;
    return {
      minX: this.radius + BENCH_PADDING,
      maxX: benchWidth - this.radius - BENCH_PADDING,
      minY: this.radius + SLAG_CHANNEL_HEIGHT + BENCH_PADDING,
      maxY: benchHeight - this.radius - SLAG_CHANNEL_HEIGHT - BENCH_PADDING,
    };
  }

  clampToPlayableArea() {
    const bounds = this.getPlayableBounds();
    if (this.x < bounds.minX) {
      this.x = bounds.minX;
      if (this.vx < 0) this.vx = 0;
    } else if (this.x > bounds.maxX) {
      this.x = bounds.maxX;
      if (this.vx > 0) this.vx = 0;
    }

    if (this.y < bounds.minY) {
      this.y = bounds.minY;
      if (this.vy < 0) this.vy = 0;
    } else if (this.y > bounds.maxY) {
      this.y = bounds.maxY;
      if (this.vy > 0) this.vy = 0;
    }
  }

  setTilePosition(tileX, tileY) {
    this.x = (tileX + 0.5) * TILE_SIZE;
    this.y = (tileY + 0.5) * TILE_SIZE;
    this.vx = 0;
    this.vy = 0;
    this.isMoving = false;
    this.clampToPlayableArea();
  }

  update(dt, keys, components, slagChannels = []) {
    let inputX = 0;
    let inputY = 0;

    if (keys.has('KeyW') || keys.has('ArrowUp')) inputY -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) inputY += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) inputX -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) inputX += 1;

    const hasInput = inputX !== 0 || inputY !== 0;

    if (hasInput) {
      const len = Math.hypot(inputX, inputY);
      const targetVx = (inputX / len) * this.maxSpeed;
      const targetVy = (inputY / len) * this.maxSpeed;

      this.vx = this.approach(this.vx, targetVx, this.acceleration * dt);
      this.vy = this.approach(this.vy, targetVy, this.acceleration * dt);

      const targetAngle = Math.atan2(inputY, inputX);
      this.facingAngle = lerpAngle(this.facingAngle, targetAngle, this.turnSpeed * dt);
    } else {
      this.vx = this.approach(this.vx, 0, this.deceleration * dt);
      this.vy = this.approach(this.vy, 0, this.deceleration * dt);
    }

    const speed = Math.hypot(this.vx, this.vy);
    this.isMoving = speed > 6;
    if (this.isMoving) {
      this.walkPhase += dt * (4 + (speed / this.maxSpeed) * 7);
    }

    const nextX = this.x + this.vx * dt;
    if (!this.collidesAt(nextX, this.y, components, slagChannels)) {
      this.x = nextX;
    } else {
      this.vx = 0;
    }

    const nextY = this.y + this.vy * dt;
    if (!this.collidesAt(this.x, nextY, components, slagChannels)) {
      this.y = nextY;
    } else {
      this.vy = 0;
    }

    this.clampToPlayableArea();
  }

  approach(current, target, maxDelta) {
    if (current < target) return Math.min(target, current + maxDelta);
    if (current > target) return Math.max(target, current - maxDelta);
    return target;
  }

  collidesAt(px, py, components, slagChannels = []) {
    const bounds = this.getPlayableBounds();
    if (px < bounds.minX || px > bounds.maxX || py < bounds.minY || py > bounds.maxY) {
      return true;
    }

    for (const item of components) {
      if (!SOLID_TYPES.has(item.type)) continue;
      if (this.overlapsTileBox(px, py, item.x, item.y, 8)) {
        return true;
      }
    }

    for (const slag of slagChannels) {
      if (this.overlapsTileBox(px, py, slag.x, slag.y, 4)) {
        return true;
      }
    }

    return false;
  }

  overlapsTileBox(px, py, tileX, tileY, inset) {
    const left = tileX * TILE_SIZE + inset;
    const right = (tileX + 1) * TILE_SIZE - inset;
    const top = tileY * TILE_SIZE + inset;
    const bottom = (tileY + 1) * TILE_SIZE - inset;

    const closestX = Math.max(left, Math.min(px, right));
    const closestY = Math.max(top, Math.min(py, bottom));
    const dx = px - closestX;
    const dy = py - closestY;

    return dx * dx + dy * dy < this.radius * this.radius;
  }

  getCurrentTile() {
    return {
      x: Math.max(0, Math.min(GRID_COLS - 1, Math.floor(this.x / TILE_SIZE))),
      y: Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(this.y / TILE_SIZE))),
    };
  }
}
