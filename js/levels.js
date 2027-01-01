import { COMPONENT, DIR } from './config.js';

export const LEVELS = [
  {
    id: 1,
    name: '01 — First Fringe',
    targetIntensity: 0.95,
    fixed: [
      { x: 1, y: 4, type: COMPONENT.EMITTER, dir: DIR.RIGHT, locked: true },
      { x: 10, y: 1, type: COMPONENT.DETECTOR, dir: DIR.LEFT, locked: true },
      { x: 5, y: 4, type: COMPONENT.WALL, dir: 0, locked: true },
    ],
    initial: [
      { x: 3, y: 4, type: COMPONENT.MIRROR, dir: 0, locked: false },
    ],
  },
  {
    id: 2,
    name: '02 — Crucible Split',
    targetIntensity: 0.95,
    fixed: [
      { x: 1, y: 4, type: COMPONENT.EMITTER, dir: DIR.RIGHT, locked: true },
      { x: 9, y: 4, type: COMPONENT.DETECTOR, dir: DIR.LEFT, locked: true },
    ],
    initial: [
      { x: 4, y: 4, type: COMPONENT.SPLITTER, dir: 0, locked: false },
      { x: 4, y: 1, type: COMPONENT.MIRROR, dir: 1, locked: false },
      { x: 7, y: 1, type: COMPONENT.MIRROR, dir: 0, locked: false },
      { x: 7, y: 4, type: COMPONENT.SPLITTER, dir: 0, locked: false },
    ],
  },
];
