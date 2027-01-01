import {
  COMPONENT,
  DIR,
  DIR_VECTORS,
  GRID_COLS,
  GRID_ROWS,
  MAX_BEAM_STEPS,
  MIN_BEAM_AMPLITUDE,
} from './config.js';

function reflectSlash(dir) {
  // '/' mirror (orientation 0)
  switch (dir) {
    case DIR.RIGHT: return DIR.UP;
    case DIR.UP: return DIR.RIGHT;
    case DIR.LEFT: return DIR.DOWN;
    case DIR.DOWN: return DIR.LEFT;
    default: return dir;
  }
}

function reflectBackslash(dir) {
  // '\' mirror (orientation 1)
  switch (dir) {
    case DIR.RIGHT: return DIR.DOWN;
    case DIR.DOWN: return DIR.RIGHT;
    case DIR.LEFT: return DIR.UP;
    case DIR.UP: return DIR.LEFT;
    default: return dir;
  }
}

function reflectDirection(dir, orientation) {
  return orientation % 2 === 0 ? reflectSlash(dir) : reflectBackslash(dir);
}

function keyFor(x, y) {
  return `${x},${y}`;
}

/**
 * Traces coherent wave packets across the optical bench and computes
 * constructive/destructive interference at each detector.
 */
export function simulateOptics(components) {
  const board = new Map();
  const emitters = [];
  const detectors = [];

  for (const item of components) {
    board.set(keyFor(item.x, item.y), item);
    if (item.type === COMPONENT.EMITTER) emitters.push(item);
    if (item.type === COMPONENT.DETECTOR) detectors.push(item);
  }

  const segments = [];
  const energizedTiles = new Set();
  // Map<detectorKey, Array<{ re: number, im: number }>>
  const detectorPhasors = new Map();
  for (const d of detectors) {
    detectorPhasors.set(keyFor(d.x, d.y), []);
  }

  const queue = emitters.map((emitter) => ({
    x: emitter.x,
    y: emitter.y,
    dir: emitter.dir,
    amp: 1,
    phase: 0,
    steps: 0,
  }));

  const visited = new Set();

  while (queue.length > 0) {
    const ray = queue.shift();
    if (ray.steps >= MAX_BEAM_STEPS || ray.amp < MIN_BEAM_AMPLITUDE) continue;

    const vec = DIR_VECTORS[ray.dir];
    const nx = ray.x + vec.dx;
    const ny = ray.y + vec.dy;

    if (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS) {
      continue;
    }

    const stateKey = `${nx},${ny},${ray.dir},${Math.round(ray.phase * 100)}`;
    if (visited.has(stateKey)) continue;
    visited.add(stateKey);

    segments.push({
      x1: ray.x,
      y1: ray.y,
      x2: nx,
      y2: ny,
      amp: ray.amp,
      phase: ray.phase,
    });

    const cell = board.get(keyFor(nx, ny));
    if (!cell) {
      queue.push({
        x: nx,
        y: ny,
        dir: ray.dir,
        amp: ray.amp,
        phase: ray.phase,
        steps: ray.steps + 1,
      });
      continue;
    }

    switch (cell.type) {
      case COMPONENT.WALL:
      case COMPONENT.EMITTER:
      case COMPONENT.GEAR:
        break;

      case COMPONENT.RING:
        energizedTiles.add(keyFor(nx, ny));
        queue.push({
          x: nx,
          y: ny,
          dir: ray.dir,
          amp: ray.amp,
          phase: ray.phase,
          steps: ray.steps + 1,
        });
        break;

      case COMPONENT.DETECTOR: {
        const list = detectorPhasors.get(keyFor(nx, ny));
        if (list) {
          list.push({
            re: ray.amp * Math.cos(ray.phase),
            im: ray.amp * Math.sin(ray.phase),
          });
        }
        break;
      }

      case COMPONENT.MIRROR:
        queue.push({
          x: nx,
          y: ny,
          dir: reflectDirection(ray.dir, cell.dir),
          amp: ray.amp,
          phase: ray.phase + Math.PI,
          steps: ray.steps + 1,
        });
        break;

      case COMPONENT.PHASE:
        queue.push({
          x: nx,
          y: ny,
          dir: ray.dir,
          amp: ray.amp,
          phase: ray.phase + Math.PI,
          steps: ray.steps + 1,
        });
        break;

      case COMPONENT.SPLITTER: {
        const splitAmp = ray.amp / Math.SQRT2;
        // Transmitted wave
        queue.push({
          x: nx,
          y: ny,
          dir: ray.dir,
          amp: splitAmp,
          phase: ray.phase,
          steps: ray.steps + 1,
        });
        // Reflected wave (+pi/2 phase shift on beam splitter)
        queue.push({
          x: nx,
          y: ny,
          dir: reflectDirection(ray.dir, cell.dir),
          amp: splitAmp,
          phase: ray.phase + Math.PI / 2,
          steps: ray.steps + 1,
        });
        break;
      }
    }
  }

  let maxIntensity = 0;
  for (const phasors of detectorPhasors.values()) {
    let re = 0;
    let im = 0;
    for (const p of phasors) {
      re += p.re;
      im += p.im;
    }
    const intensity = re * re + im * im;
    if (intensity > maxIntensity) {
      maxIntensity = intensity;
    }
  }

  return {
    segments,
    energizedTiles,
    maxIntensity: Math.min(1, maxIntensity),
  };
}
