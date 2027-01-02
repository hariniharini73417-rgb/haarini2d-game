import { COMPONENT, DIR_VECTORS, GRID_COLS, GRID_ROWS, TILE_SIZE } from './config.js';

const EMBER_COUNT = 28;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.embers = Array.from({ length: EMBER_COUNT }, () => this.createEmber(true));
  }

  createEmber(randomY = false) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + Math.random() * 24,
      vx: (Math.random() - 0.5) * 14,
      vy: -(16 + Math.random() * 26),
      size: 1.2 + Math.random() * 2.2,
      life: 0.35 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
    };
  }

  updateParticles(dt) {
    const h = this.canvas.height;
    const w = this.canvas.width;
    for (let i = 0; i < this.embers.length; i++) {
      const e = this.embers[i];
      e.x += (e.vx + Math.sin(e.phase + e.y * 0.03) * 8) * dt;
      e.y += e.vy * dt;
      if (e.y < -10 || e.x < -10 || e.x > w + 10) {
        this.embers[i] = this.createEmber(false);
      }
    }
  }

  render(
    components,
    simulation,
    timeSec = 0,
    hoverCell = null,
    selectedTool = null,
    player = null,
    slagChannels = [],
    nearestInteractable = null,
    puzzleState = null
  ) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    this.drawFoundryBackdrop(ctx, w, h, timeSec);
    this.drawMoltenSlagChannels(ctx, w, h, timeSec);
    this.drawBenchGrid(ctx, w, h);
    this.drawSlagPits(ctx, slagChannels, timeSec);
    this.drawSyncConduits(ctx, components, puzzleState, timeSec);
    this.drawHoverReticle(ctx, hoverCell, selectedTool, components);
    this.drawBeams(ctx, simulation.segments, timeSec);
    this.drawComponents(ctx, components, simulation, timeSec, puzzleState);
    if (player) {
      this.drawInteractionPrompt(ctx, nearestInteractable, puzzleState, timeSec);
      this.drawPlayer(ctx, player, timeSec);
    }
    this.drawEmbers(ctx, timeSec);
    this.drawVignetteAndFrame(ctx, w, h);
  }

  drawFoundryBackdrop(ctx, w, h, timeSec) {
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.72);
    bgGrad.addColorStop(0, '#1e1714');
    bgGrad.addColorStop(0.65, '#130f0d');
    bgGrad.addColorStop(1, '#090706');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle molten under-glow pulsing beneath the bench grates
    const pulse = 0.08 + Math.sin(timeSec * 1.4) * 0.025;
    const slagGlow = ctx.createLinearGradient(0, h * 0.72, 0, h);
    slagGlow.addColorStop(0, 'rgba(255, 107, 26, 0)');
    slagGlow.addColorStop(1, `rgba(255, 95, 20, ${pulse})`);
    ctx.fillStyle = slagGlow;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
  }

  drawMoltenSlagChannels(ctx, w, h, timeSec) {
    const pulse = 0.65 + Math.sin(timeSec * 2.1) * 0.2;
    ctx.save();

    // Glowing slag troughs along top and bottom edges
    const channelHeight = 7;
    const gradTop = ctx.createLinearGradient(0, 0, w, 0);
    gradTop.addColorStop(0, '#8f2406');
    gradTop.addColorStop(0.5, '#ff7b1c');
    gradTop.addColorStop(1, '#8f2406');

    ctx.globalAlpha = 0.45 * pulse;
    ctx.fillStyle = gradTop;
    ctx.fillRect(0, 0, w, channelHeight);
    ctx.fillRect(0, h - channelHeight, w, channelHeight);

    // Grate bars over slag channels
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#181210';
    for (let x = 0; x < w; x += 24) {
      ctx.fillRect(x, 0, 8, channelHeight);
      ctx.fillRect(x, h - channelHeight, 8, channelHeight);
    }

    ctx.restore();
  }

  drawBenchGrid(ctx, w, h) {
    // Iron plate tile seams
    ctx.strokeStyle = 'rgba(74, 59, 50, 0.35)';
    ctx.lineWidth = 1;

    for (let x = 0; x <= GRID_COLS; x++) {
      const px = x * TILE_SIZE;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }

    for (let y = 0; y <= GRID_ROWS; y++) {
      const py = y * TILE_SIZE;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(w, py);
      ctx.stroke();
    }

    // Rivet dots at tile intersections
    ctx.fillStyle = 'rgba(110, 88, 74, 0.42)';
    for (let x = 1; x < GRID_COLS; x++) {
      for (let y = 1; y < GRID_ROWS; y++) {
        ctx.beginPath();
        ctx.arc(x * TILE_SIZE, y * TILE_SIZE, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawSlagPits(ctx, slagChannels, timeSec) {
    if (!slagChannels || slagChannels.length === 0) return;

    const pulse = 0.75 + Math.sin(timeSec * 2.4) * 0.2;
    ctx.save();

    for (const slag of slagChannels) {
      const px = slag.x * TILE_SIZE;
      const py = slag.y * TILE_SIZE;
      const pad = 4;
      const size = TILE_SIZE - pad * 2;

      // Recessed molten slag glow
      const grad = ctx.createRadialGradient(
        px + TILE_SIZE * 0.5,
        py + TILE_SIZE * 0.5,
        4,
        px + TILE_SIZE * 0.5,
        py + TILE_SIZE * 0.5,
        TILE_SIZE * 0.65
      );
      grad.addColorStop(0, `rgba(255, 196, 77, ${0.72 * pulse})`);
      grad.addColorStop(0.55, `rgba(255, 107, 26, ${0.58 * pulse})`);
      grad.addColorStop(1, 'rgba(120, 28, 6, 0.75)');

      ctx.fillStyle = grad;
      ctx.fillRect(px + pad, py + pad, size, size);

      // Protective iron grate bars
      ctx.fillStyle = 'rgba(20, 15, 13, 0.78)';
      for (let gx = px + pad + 6; gx < px + TILE_SIZE - pad; gx += 12) {
        ctx.fillRect(gx, py + pad, 4, size);
      }

      // Caution iron rim
      ctx.strokeStyle = '#524036';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + pad, py + pad, size, size);
    }

    ctx.restore();
  }

  drawHoverReticle(ctx, hoverCell, selectedTool, components) {
    if (!hoverCell) return;
    const { x, y } = hoverCell;
    if (x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS) return;

    const occupied = components.find((c) => c.x === x && c.y === y);
    const px = x * TILE_SIZE;
    const py = y * TILE_SIZE;

    ctx.save();
    ctx.strokeStyle = occupied && occupied.locked
      ? 'rgba(248, 113, 113, 0.55)'
      : 'rgba(255, 166, 77, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);

    if (!occupied && selectedTool && selectedTool !== 'erase') {
      ctx.globalAlpha = 0.28;
      ctx.translate(px + TILE_SIZE * 0.5, py + TILE_SIZE * 0.5);
      if (selectedTool === COMPONENT.MIRROR) this.drawMirror(ctx, 0, false);
      if (selectedTool === COMPONENT.SPLITTER) this.drawMirror(ctx, 0, true);
      if (selectedTool === COMPONENT.PHASE) this.drawPhaseShifter(ctx, 0);
    }
    ctx.restore();
  }

  drawBeams(ctx, segments, timeSec) {
    ctx.save();
    ctx.lineCap = 'round';
    const shimmer = 0.92 + Math.sin(timeSec * 8) * 0.08;

    for (const seg of segments) {
      const x1 = (seg.x1 + 0.5) * TILE_SIZE;
      const y1 = (seg.y1 + 0.5) * TILE_SIZE;
      const x2 = (seg.x2 + 0.5) * TILE_SIZE;
      const y2 = (seg.y2 + 0.5) * TILE_SIZE;

      // Outer plasma glow
      ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0.22, seg.amp * 0.85 * shimmer)})`;
      ctx.lineWidth = 4 + seg.amp * 4;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Hot coherent core
      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(224, 242, 254, ${Math.max(0.45, seg.amp)})`;
      ctx.lineWidth = 1.5 + seg.amp * 1.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawSyncConduits(ctx, components, puzzleState, timeSec) {
    if (!puzzleState || !puzzleState.synchronized) return;

    const nodes = components.filter(
      (c) => c.type === COMPONENT.RING || c.type === COMPONENT.GEAR
    );
    if (nodes.length === 0) return;

    const hub = components.find((c) => c.type === COMPONENT.INTERACTION_BOX);
    const pulse = 0.65 + Math.sin(timeSec * 6) * 0.25;

    ctx.save();
    ctx.strokeStyle = `rgba(52, 211, 153, ${pulse})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -timeSec * 36;
    ctx.shadowColor = '#34d399';
    ctx.shadowBlur = 10;

    ctx.beginPath();
    if (hub) {
      const hx = (hub.x + 0.5) * TILE_SIZE;
      const hy = (hub.y + 0.5) * TILE_SIZE;
      for (const node of nodes) {
        ctx.moveTo(hx, hy);
        ctx.lineTo((node.x + 0.5) * TILE_SIZE, (node.y + 0.5) * TILE_SIZE);
      }
    } else if (nodes.length >= 2) {
      for (let i = 0; i < nodes.length; i++) {
        const nx = (nodes[i].x + 0.5) * TILE_SIZE;
        const ny = (nodes[i].y + 0.5) * TILE_SIZE;
        if (i === 0) ctx.moveTo(nx, ny);
        else ctx.lineTo(nx, ny);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  drawComponents(ctx, components, simulation, timeSec, puzzleState = null) {
    const maxIntensity = puzzleState && puzzleState.solved ? 1 : (simulation.maxIntensity || 0);
    const energizedTiles = simulation.energizedTiles || new Set();
    const isSynced = Boolean(puzzleState && puzzleState.synchronized);

    for (const item of components) {
      const cx = (item.x + 0.5) * TILE_SIZE;
      const cy = (item.y + 0.5) * TILE_SIZE;

      ctx.save();
      ctx.translate(cx, cy);

      switch (item.type) {
        case COMPONENT.EMITTER:
          this.drawEmitter(ctx, item.dir, timeSec);
          break;
        case COMPONENT.DETECTOR:
          this.drawDetector(ctx, maxIntensity, timeSec);
          break;
        case COMPONENT.MIRROR:
          this.drawMirror(ctx, item.dir, false);
          break;
        case COMPONENT.SPLITTER:
          this.drawMirror(ctx, item.dir, true);
          break;
        case COMPONENT.PHASE:
          this.drawPhaseShifter(ctx, timeSec);
          break;
        case COMPONENT.WALL:
          this.drawWall(ctx);
          break;
        case COMPONENT.RING:
          this.drawRing(ctx, isSynced || energizedTiles.has(`${item.x},${item.y}`), timeSec, item.tier || 1);
          break;
        case COMPONENT.GEAR:
          this.drawGear(ctx, item.dir, timeSec, isSynced, item.tier || 1, item.teeth || 8);
          break;
        case COMPONENT.INTERACTION_BOX:
          this.drawInteractionBox(ctx, puzzleState, timeSec, item.hasPuzzleSymbol);
          break;
      }

      ctx.restore();
    }
  }

  drawEmitter(ctx, dir, timeSec) {
    const vec = DIR_VECTORS[dir];
    const pulse = 0.85 + Math.sin(timeSec * 4) * 0.15;

    // Heavy cast-iron housing
    ctx.fillStyle = '#261e1a';
    ctx.strokeStyle = '#7c6252';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Copper aperture nozzle
    ctx.strokeStyle = '#ff9e2c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(vec.dx * 23, vec.dy * 23);
    ctx.stroke();

    // Glowing plasma core
    ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  drawDetector(ctx, intensity, timeSec) {
    const active = intensity >= 0.95;
    const pulse = 0.8 + Math.sin(timeSec * 5) * 0.2;

    ctx.fillStyle = active ? 'rgba(52, 211, 153, 0.18)' : '#1c1613';
    ctx.strokeStyle = active ? '#34d399' : '#c2702b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.rect(-20, -20, 40, 40);
    ctx.fill();
    ctx.stroke();

    // Intensity gauge arc
    if (intensity > 0.01) {
      ctx.strokeStyle = active ? '#34d399' : '#ffc44d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * intensity);
      ctx.stroke();
    }

    ctx.fillStyle = active ? `rgba(52, 211, 153, ${pulse})` : '#ff8c2e';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMirror(ctx, orientation, isSplitter) {
    const angle = orientation % 2 === 0 ? -Math.PI / 4 : Math.PI / 4;
    ctx.rotate(angle);

    // Steel backing bracket
    ctx.strokeStyle = '#52433b';
    ctx.lineWidth = 8;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(-21, 0);
    ctx.lineTo(21, 0);
    ctx.stroke();

    // Reflective / beam-splitter surface
    ctx.strokeStyle = isSplitter ? '#c084fc' : '#f1f5f9';
    ctx.lineWidth = isSplitter ? 3 : 4;
    if (isSplitter) {
      ctx.setLineDash([6, 4]);
    }
    ctx.beginPath();
    ctx.moveTo(-21, 0);
    ctx.lineTo(21, 0);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  drawPhaseShifter(ctx, timeSec) {
    const glow = 0.22 + Math.sin(timeSec * 3) * 0.06;
    ctx.fillStyle = `rgba(255, 123, 28, ${glow})`;
    ctx.strokeStyle = '#ff9e2c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('π', 0, 1);
  }

  drawWall(ctx) {
    ctx.fillStyle = '#241d19';
    ctx.strokeStyle = '#4a3b32';
    ctx.lineWidth = 2;
    ctx.fillRect(-23, -23, 46, 46);
    ctx.strokeRect(-23, -23, 46, 46);

    // Diagonal blast-plate brace
    ctx.strokeStyle = '#382d27';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -18);
    ctx.lineTo(18, 18);
    ctx.moveTo(18, -18);
    ctx.lineTo(-18, 18);
    ctx.stroke();
  }

  drawRing(ctx, energized, timeSec, tier = 1) {
    const pulse = 0.8 + Math.sin(timeSec * 4) * 0.2;

    // Outer brass containment ring
    ctx.strokeStyle = energized ? '#38bdf8' : '#f59e0b';
    ctx.lineWidth = tier >= 3 ? 4 : 3.5;
    if (energized) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = tier >= 2 ? 15 : 12;
    }
    ctx.beginPath();
    ctx.arc(0, 0, tier >= 3 ? 21 : 19, 0, Math.PI * 2);
    ctx.stroke();

    // Inner resonance ring
    ctx.shadowBlur = 0;
    ctx.strokeStyle = energized
      ? `rgba(125, 211, 252, ${pulse})`
      : 'rgba(255, 196, 77, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();

    if (tier >= 2) {
      // Counter-rotating mid harmonic ring for Levels 2 & 3
      ctx.save();
      ctx.rotate(-timeSec * (energized ? 1.8 : 0.6));
      ctx.strokeStyle = energized ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 191, 36, 0.7)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (tier >= 3) {
      // Inner plasma core ring for Level 3
      ctx.fillStyle = energized ? `rgba(56, 189, 248, ${0.45 * pulse})` : 'rgba(245, 158, 11, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rotating alignment ticks
    const tickCount = tier >= 3 ? 6 : tier === 2 ? 6 : 4;
    ctx.rotate(timeSec * (energized ? 1.4 : 0.4));
    ctx.strokeStyle = energized ? '#e0f2fe' : '#fbbf24';
    ctx.lineWidth = 2;
    for (let i = 0; i < tickCount; i++) {
      ctx.rotate((Math.PI * 2) / tickCount);
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(tier >= 3 ? 24 : 22, 0);
      ctx.stroke();
    }
  }

  drawGear(ctx, dir, timeSec, isSynced = false, tier = 1, teeth = 8) {
    const spinRate = isSynced ? 1.8 : 0.7;
    const spin = (dir % 2 === 0 ? 1 : -1) * timeSec * spinRate;
    const outerR = tier >= 3 ? 25 : 23;
    const innerR = tier >= 3 ? 19 : 17;

    ctx.rotate(spin);

    // Gear teeth silhouette
    ctx.fillStyle = isSynced ? '#0f766e' : tier >= 3 ? '#9a3412' : '#b45309';
    ctx.strokeStyle = isSynced ? '#34d399' : '#fbbf24';
    ctx.lineWidth = 1.6;
    if (isSynced) {
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = tier >= 2 ? 13 : 10;
    }
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = a0 + (Math.PI / teeth) * 0.45;
      const a2 = a0 + (Math.PI / teeth) * 1.0;
      const a3 = a0 + (Math.PI / teeth) * 1.45;

      if (i === 0) {
        ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      } else {
        ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      }
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    if (tier >= 2) {
      // Spoked cutout rim for Levels 2 & 3
      ctx.fillStyle = '#181210';
      ctx.beginPath();
      ctx.arc(0, 0, innerR - 3, 0, Math.PI * 2);
      ctx.fill();

      const spokes = tier >= 3 ? 4 : 3;
      ctx.strokeStyle = isSynced ? '#34d399' : '#d97706';
      ctx.lineWidth = 2.5;
      for (let s = 0; s < spokes; s++) {
        const angle = (s / spokes) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * (innerR - 2), Math.sin(angle) * (innerR - 2));
        ctx.stroke();
      }
    }

    // Inner steel hub
    ctx.fillStyle = '#29211d';
    ctx.strokeStyle = '#a68b78';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, tier >= 3 ? 10 : 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (tier >= 3) {
      // Planetary hub rivets for Level 3
      ctx.fillStyle = isSynced ? '#34d399' : '#ffd166';
      for (let r = 0; r < 4; r++) {
        const ra = (r / 4) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(ra) * 6, Math.sin(ra) * 6, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = isSynced ? '#34d399' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawInteractionBox(ctx, puzzleState, timeSec, hasPuzzleSymbol = false) {
    const isActivated = Boolean(puzzleState && puzzleState.activated);
    const isSolved = Boolean(puzzleState && puzzleState.solved);
    const pulse = 0.75 + Math.sin(timeSec * 5) * 0.25;

    const accent = isSolved ? '#34d399' : isActivated ? '#38bdf8' : '#f59e0b';

    // Industrial control console housing
    ctx.fillStyle = '#1f1916';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    if (isActivated || isSolved || hasPuzzleSymbol) {
      ctx.shadowColor = accent;
      ctx.shadowBlur = hasPuzzleSymbol ? 14 : 10;
    }
    ctx.beginPath();
    ctx.roundRect(-21, -21, 42, 42, 6);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Inner control panel plate
    ctx.fillStyle = '#2d241f';
    ctx.fillRect(-14, -14, 28, 28);

    if (hasPuzzleSymbol) {
      // Clearly visible interlocking interferometer puzzle symbol (Φ)
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 1, 7.5, 0, Math.PI * 2);
      ctx.moveTo(0, -9.5);
      ctx.lineTo(0, 11.5);
      ctx.stroke();

      ctx.fillStyle = isSolved ? '#34d399' : '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Two-stage indicator LEDs (1/2 and 2/2)
    ctx.fillStyle = isActivated || isSolved ? `rgba(56, 189, 248, ${pulse})` : '#473a32';
    ctx.beginPath();
    ctx.arc(-6, -4, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isSolved ? `rgba(52, 211, 153, ${pulse})` : '#473a32';
    ctx.beginPath();
    ctx.arc(6, -4, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Console switch bar
    ctx.fillStyle = accent;
    ctx.fillRect(-8, 5, 16, 4);
  }

  drawInteractionPrompt(ctx, targetItem, puzzleState, timeSec) {
    if (!targetItem || (puzzleState && puzzleState.solved)) return;

    const px = targetItem.x * TILE_SIZE;
    const py = targetItem.y * TILE_SIZE;
    const isActivated = Boolean(puzzleState && puzzleState.activated);
    const pulse = 0.7 + Math.sin(timeSec * 6) * 0.28;

    ctx.save();
    ctx.strokeStyle = isActivated
      ? `rgba(56, 189, 248, ${pulse})`
      : `rgba(255, 196, 77, ${pulse})`;
    ctx.lineWidth = isActivated ? 2.5 : 2;
    ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);

    // Floating [E] interaction prompt badge
    const label = isActivated ? '[E] Sync & Solve (2/2)' : '[E] Activate (1/2)';
    const badgeWidth = isActivated ? 128 : 108;
    const badgeX = Math.max(badgeWidth / 2 + 4, Math.min(this.canvas.width - badgeWidth / 2 - 4, px + TILE_SIZE * 0.5));
    const badgeY = py < 26 ? py + TILE_SIZE + 12 : py - 10;

    ctx.fillStyle = 'rgba(15, 12, 10, 0.94)';
    ctx.strokeStyle = isActivated ? '#38bdf8' : '#ffc44d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(badgeX - badgeWidth / 2, badgeY - 10, badgeWidth, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isActivated ? '#bae6fd' : '#ffd166';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, badgeX, badgeY + 0.5);
    ctx.restore();
  }

  drawEmbers(ctx, timeSec) {
    ctx.save();
    for (const e of this.embers) {
      const flicker = 0.55 + Math.sin(timeSec * 6 + e.phase) * 0.35;
      ctx.fillStyle = `rgba(255, 152, 56, ${e.life * flicker})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawPlayer(ctx, player, timeSec) {
    const bob = player.isMoving ? Math.sin(player.walkPhase) * 1.6 : 0;
    const visorPulse = 0.85 + Math.sin(timeSec * 4.5) * 0.15;

    ctx.save();
    ctx.translate(player.x, player.y + bob);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 12 - bob, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(player.facingAngle);

    // Heat-shielded foundry shoulders / suit
    ctx.fillStyle = '#2d2521';
    ctx.strokeStyle = '#8b6f5c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-11, -13, 22, 26, 7);
    ctx.fill();
    ctx.stroke();

    // Copper backpack / regulator pack
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-13, -7, 5, 14);

    // Foundry helmet
    ctx.fillStyle = '#3f342e';
    ctx.strokeStyle = '#a68b78';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(2, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing amber visor facing forward
    ctx.fillStyle = `rgba(255, 180, 56, ${visorPulse})`;
    ctx.shadowColor = '#ff9e2c';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(6.5, 0, 4.2, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.fill();

    ctx.restore();
  }

  drawVignetteAndFrame(ctx, w, h) {
    const vignette = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.32, w * 0.5, h * 0.5, w * 0.72);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.48)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }
}
