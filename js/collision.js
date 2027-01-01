import { COMPONENT, TILE_SIZE } from './config.js';

const SOLID_INSETS = Object.freeze({
  [COMPONENT.WALL]: 2,
  [COMPONENT.EMITTER]: 6,
  [COMPONENT.DETECTOR]: 4,
  [COMPONENT.GEAR]: 4,
});

export function isSolidComponent(component) {
  return Object.prototype.hasOwnProperty.call(SOLID_INSETS, component.type);
}

export function getSolidRects(components = [], slagChannels = []) {
  const rects = [];

  for (const item of components) {
    if (!isSolidComponent(item)) continue;
    const inset = SOLID_INSETS[item.type];
    rects.push({
      left: item.x * TILE_SIZE + inset,
      right: (item.x + 1) * TILE_SIZE - inset,
      top: item.y * TILE_SIZE + inset,
      bottom: (item.y + 1) * TILE_SIZE - inset,
    });
  }

  for (const slag of slagChannels) {
    const inset = 4;
    rects.push({
      left: slag.x * TILE_SIZE + inset,
      right: (slag.x + 1) * TILE_SIZE - inset,
      top: slag.y * TILE_SIZE + inset,
      bottom: (slag.y + 1) * TILE_SIZE - inset,
    });
  }

  return rects;
}

export function circleIntersectsRect(cx, cy, radius, rect) {
  const closestX = Math.max(rect.left, Math.min(cx, rect.right));
  const closestY = Math.max(rect.top, Math.min(cy, rect.bottom));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < radius * radius;
}

export function circleCollidesWithRects(cx, cy, radius, rects) {
  for (const rect of rects) {
    if (circleIntersectsRect(cx, cy, radius, rect)) {
      return true;
    }
  }
  return false;
}
