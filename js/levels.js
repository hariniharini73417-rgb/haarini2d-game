import { COMPONENT, DIR } from './config.js';

export const LEVELS = [
  {
    id: 1,
    name: '01 — Slag Channel',
    story: 'Engage the foundry control console (press E twice) to synchronize the channel ring and gear.',
    timeLimit: 60,
    targetIntensity: 0.95,
    spawn: { x: 1, y: 6 },
    slagChannels: [
      { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 },
      { x: 4, y: 6 }, { x: 4, y: 7 }, { x: 5, y: 7 }, { x: 6, y: 7 },
      { x: 9, y: 6 }, { x: 10, y: 6 }, { x: 11, y: 6 },
    ],
    fixed: [
      { x: 1, y: 4, type: COMPONENT.EMITTER, dir: DIR.RIGHT, locked: true },
      { x: 10, y: 2, type: COMPONENT.DETECTOR, dir: DIR.LEFT, locked: true },
      // Foundry blast walls forming narrow optical corridor
      { x: 5, y: 3, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 5, y: 4, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 5, y: 5, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 5, y: 6, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 7, y: 0, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 7, y: 1, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 8, y: 4, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 8, y: 5, type: COMPONENT.WALL, dir: 0, locked: true },
      // Puzzle rings, foundry gears & Level 1 interaction box
      { x: 6, y: 2, type: COMPONENT.RING, dir: 0, locked: true },
      { x: 6, y: 5, type: COMPONENT.GEAR, dir: 0, locked: true },
      { x: 3, y: 6, type: COMPONENT.INTERACTION_BOX, dir: 0, locked: true },
    ],
    initial: [
      { x: 3, y: 4, type: COMPONENT.MIRROR, dir: 1, locked: false },
      { x: 3, y: 2, type: COMPONENT.MIRROR, dir: 0, locked: false },
    ],
  },
  {
    id: 2,
    name: '02 — Crucible Split',
    story: 'Twin-arm interferometer core unstable. Engage the central puzzle console to phase-lock both rings.',
    timeLimit: 60,
    targetIntensity: 0.95,
    spawn: { x: 1, y: 6 },
    slagChannels: [
      { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 10, y: 0 }, { x: 11, y: 0 },
      { x: 5, y: 2 }, { x: 6, y: 2 },
      { x: 5, y: 6 }, { x: 6, y: 6 },
      { x: 0, y: 7 }, { x: 1, y: 7 }, { x: 10, y: 7 }, { x: 11, y: 7 },
    ],
    fixed: [
      { x: 1, y: 4, type: COMPONENT.EMITTER, dir: DIR.RIGHT, locked: true },
      { x: 10, y: 4, type: COMPONENT.DETECTOR, dir: DIR.LEFT, locked: true },
      // Side baffles & foundry obstacles preserving central chamber
      { x: 2, y: 1, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 9, y: 1, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 4, y: 6, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 7, y: 6, type: COMPONENT.WALL, dir: 0, locked: true },
      // Puzzle rings, foundry gears & exact-center interaction box (384, 256)
      { x: 6, y: 1, type: COMPONENT.RING, dir: 0, locked: true, tier: 2 },
      { x: 6, y: 5, type: COMPONENT.RING, dir: 0, locked: true, tier: 2 },
      { x: 2, y: 6, type: COMPONENT.GEAR, dir: 0, locked: true, tier: 2, teeth: 10 },
      { x: 9, y: 6, type: COMPONENT.GEAR, dir: 1, locked: true, tier: 2, teeth: 10 },
      { x: 4, y: 2, type: COMPONENT.GEAR, dir: 1, locked: true, tier: 2, teeth: 8 },
      { x: 5.5, y: 3.5, type: COMPONENT.INTERACTION_BOX, dir: 0, locked: true, hasPuzzleSymbol: true },
    ],
    initial: [
      { x: 3, y: 4, type: COMPONENT.SPLITTER, dir: 0, locked: false },
      { x: 3, y: 1, type: COMPONENT.MIRROR, dir: 0, locked: false },
      { x: 8, y: 1, type: COMPONENT.MIRROR, dir: 1, locked: false },
      { x: 8, y: 4, type: COMPONENT.SPLITTER, dir: 1, locked: false },
    ],
  },
  {
    id: 3,
    name: '03 — Twin-Forge Resonance',
    story: 'Navigate the Twin-Forge slag hazards to the final chamber and synchronize the end puzzle console.',
    timeLimit: 60,
    targetIntensity: 0.95,
    spawn: { x: 1, y: 2 },
    slagChannels: [
      { x: 4, y: 0 }, { x: 4, y: 1 },
      { x: 3, y: 5 }, { x: 3, y: 6 },
      { x: 7, y: 3 }, { x: 7, y: 4 },
      { x: 9, y: 6 }, { x: 10, y: 6 }, { x: 11, y: 6 },
    ],
    fixed: [
      { x: 1, y: 6, type: COMPONENT.EMITTER, dir: DIR.RIGHT, locked: true },
      { x: 10, y: 1, type: COMPONENT.DETECTOR, dir: DIR.LEFT, locked: true },
      // Staggered foundry walls & narrow channels
      { x: 4, y: 2, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 4, y: 3, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 4, y: 4, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 7, y: 0, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 7, y: 5, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 7, y: 6, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 9, y: 3, type: COMPONENT.WALL, dir: 0, locked: true },
      { x: 9, y: 4, type: COMPONENT.WALL, dir: 0, locked: true },
      // Progressive Level 3 rings, compound gears & end-of-level interaction box
      { x: 5, y: 3, type: COMPONENT.RING, dir: 0, locked: true, tier: 3 },
      { x: 8, y: 1, type: COMPONENT.RING, dir: 0, locked: true, tier: 3 },
      { x: 2, y: 2, type: COMPONENT.RING, dir: 0, locked: true, tier: 3 },
      { x: 2, y: 4, type: COMPONENT.GEAR, dir: 0, locked: true, tier: 3, teeth: 12 },
      { x: 8, y: 5, type: COMPONENT.GEAR, dir: 1, locked: true, tier: 3, teeth: 12 },
      { x: 6, y: 2, type: COMPONENT.GEAR, dir: 0, locked: true, tier: 3, teeth: 10 },
      { x: 10, y: 4, type: COMPONENT.GEAR, dir: 1, locked: true, tier: 3, teeth: 12 },
      { x: 10, y: 2, type: COMPONENT.INTERACTION_BOX, dir: 0, locked: true, hasPuzzleSymbol: true },
    ],
    initial: [
      { x: 5, y: 6, type: COMPONENT.MIRROR, dir: 1, locked: false },
      { x: 5, y: 1, type: COMPONENT.MIRROR, dir: 0, locked: false },
    ],
  },
];
