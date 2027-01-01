export const GRID_COLS = 12;
export const GRID_ROWS = 8;
export const TILE_SIZE = 64;

export const DIR = Object.freeze({
  RIGHT: 0,
  DOWN: 1,
  LEFT: 2,
  UP: 3,
});

export const DIR_VECTORS = Object.freeze({
  [DIR.RIGHT]: { dx: 1, dy: 0 },
  [DIR.DOWN]: { dx: 0, dy: 1 },
  [DIR.LEFT]: { dx: -1, dy: 0 },
  [DIR.UP]: { dx: 0, dy: -1 },
});

export const COMPONENT = Object.freeze({
  EMITTER: 'emitter',
  DETECTOR: 'detector',
  MIRROR: 'mirror',
  SPLITTER: 'splitter',
  PHASE: 'phase',
  WALL: 'wall',
  RING: 'ring',
  GEAR: 'gear',
  INTERACTION_BOX: 'interaction_box',
});

export const MAX_BEAM_STEPS = 128;
export const MIN_BEAM_AMPLITUDE = 0.05;
