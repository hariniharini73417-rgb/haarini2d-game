import { COMPONENT, DIR_VECTORS, GRID_COLS, GRID_ROWS, TILE_SIZE } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render(components, simulation) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawGrid(ctx);
    this.drawBeams(ctx, simulation.segments);
    this.drawComponents(ctx, components, simulation.maxIntensity);
  }

  drawGrid(ctx) {
    ctx.strokeStyle = '#182436';
    ctx.lineWidth = 1;

    for (let x = 0; x <= GRID_COLS; x++) {
      const px = x * TILE_SIZE;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, GRID_ROWS * TILE_SIZE);
      ctx.stroke();
    }

    for (let y = 0; y <= GRID_ROWS; y++) {
      const py = y * TILE_SIZE;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(GRID_COLS * TILE_SIZE, py);
      ctx.stroke();
    }
  }

  drawBeams(ctx, segments) {
    ctx.save();
    ctx.lineCap = 'round';

    for (const seg of segments) {
      const x1 = (seg.x1 + 0.5) * TILE_SIZE;
      const y1 = (seg.y1 + 0.5) * TILE_SIZE;
      const x2 = (seg.x2 + 0.5) * TILE_SIZE;
      const y2 = (seg.y2 + 0.5) * TILE_SIZE;

      ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0.2, seg.amp)})`;
      ctx.lineWidth = 2 + seg.amp * 3;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawComponents(ctx, components, maxIntensity) {
    for (const item of components) {
      const cx = (item.x + 0.5) * TILE_SIZE;
      const cy = (item.y + 0.5) * TILE_SIZE;

      ctx.save();
      ctx.translate(cx, cy);

      switch (item.type) {
        case COMPONENT.EMITTER:
          this.drawEmitter(ctx, item.dir);
          break;
        case COMPONENT.DETECTOR:
          this.drawDetector(ctx, maxIntensity);
          break;
        case COMPONENT.MIRROR:
          this.drawMirror(ctx, item.dir, false);
          break;
        case COMPONENT.SPLITTER:
          this.drawMirror(ctx, item.dir, true);
          break;
        case COMPONENT.PHASE:
          this.drawPhaseShifter(ctx);
          break;
        case COMPONENT.WALL:
          this.drawWall(ctx);
          break;
      }

      ctx.restore();
    }
  }

  drawEmitter(ctx, dir) {
    const vec = DIR_VECTORS[dir];
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(vec.dx * 22, vec.dy * 22);
    ctx.stroke();
  }

  drawDetector(ctx, intensity) {
    const active = intensity >= 0.95;
    ctx.fillStyle = active ? 'rgba(34, 197, 94, 0.25)' : '#0f172a';
    ctx.strokeStyle = active ? '#22c55e' : '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.rect(-18, -18, 36, 36);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? '#22c55e' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMirror(ctx, orientation, isSplitter) {
    const angle = orientation % 2 === 0 ? -Math.PI / 4 : Math.PI / 4;
    ctx.rotate(angle);

    ctx.strokeStyle = isSplitter ? '#a855f7' : '#e2e8f0';
    ctx.lineWidth = isSplitter ? 3 : 5;
    if (isSplitter) {
      ctx.setLineDash([6, 4]);
    }

    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();
  }

  drawPhaseShifter(ctx) {
    ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('π', 0, 1);
  }

  drawWall(ctx) {
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.fillRect(-22, -22, 44, 44);
    ctx.strokeRect(-22, -22, 44, 44);
  }
}
