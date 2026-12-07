// js/canvasStudio.js — 512×512 ornament drawing engine
// Round clip / freeform custom shape, smoothed pointer drawing (mouse, pen, touch),
// eraser, bucket fill, whole-surface fill, 20-step undo, export to WebP/PNG.

const SIZE = 512;
const R = 210; // round ornament radius
const HISTORY_LIMIT = 20;

export class CanvasStudio {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    this.shape = options.shape || 'round';
    this.onChange = options.onChange || (() => {});
    this.activeColor = options.color || '#000000';
    this.brushSize = 12;
    this.tool = 'brush'; // 'brush' | 'eraser' | 'bucket'
    this.isDrawing = false;
    this.history = [];
    this.historyStep = -1;
    this.lastPoint = null;
    this.lastMid = null;

    this.initCanvas();
    this.bindEvents();
  }

  initCanvas() {
    this.canvas.width = SIZE;
    this.canvas.height = SIZE;
    this.ctx.save(); // base state, restored before every re-clip
    this.applyClipping();
    this.saveState();
  }

  applyClipping() {
    this.ctx.restore();
    this.ctx.save();
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    if (this.shape === 'round') {
      this.ctx.beginPath();
      this.ctx.arc(256, 256, R, 0, Math.PI * 2, true);
      this.ctx.closePath();
      this.ctx.clip();
    }
  }

  setShape(shape) {
    this.shape = shape;
    this.applyClipping();
  }

  // ─── Pointer drawing ──────────────────────────────────────────────────────
  getPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (SIZE / rect.width),
      y: (e.clientY - rect.top) * (SIZE / rect.height)
    };
  }

  prepareStroke() {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = this.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = this.activeColor;
    ctx.fillStyle = this.activeColor;
    ctx.lineWidth = this.brushSize;
  }

  bindEvents() {
    const startDraw = (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      const p = this.getPos(e);
      if (this.tool === 'bucket') {
        this.floodFill(Math.round(p.x), Math.round(p.y), this.activeColor);
        return;
      }
      this.canvas.setPointerCapture?.(e.pointerId);
      this.isDrawing = true;
      this.prepareStroke();
      // A single tap paints a dot
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, this.brushSize / 2, 0, Math.PI * 2);
      this.ctx.fill();
      this.lastPoint = p;
      this.lastMid = p;
    };

    const draw = (e) => {
      if (!this.isDrawing) return;
      e.preventDefault();
      const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      const ctx = this.ctx;
      for (const ev of events.length ? events : [e]) {
        const p = this.getPos(ev);
        const mid = { x: (this.lastPoint.x + p.x) / 2, y: (this.lastPoint.y + p.y) / 2 };
        ctx.beginPath();
        ctx.moveTo(this.lastMid.x, this.lastMid.y);
        ctx.quadraticCurveTo(this.lastPoint.x, this.lastPoint.y, mid.x, mid.y);
        ctx.stroke();
        this.lastPoint = p;
        this.lastMid = mid;
      }
    };

    const stopDraw = (e) => {
      if (!this.isDrawing) return;
      e.preventDefault();
      if (this.lastPoint && this.lastMid) {
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastMid.x, this.lastMid.y);
        this.ctx.lineTo(this.lastPoint.x, this.lastPoint.y);
        this.ctx.stroke();
      }
      this.isDrawing = false;
      this.ctx.globalCompositeOperation = 'source-over';
      this.saveState();
    };

    this.canvas.addEventListener('pointerdown', startDraw);
    this.canvas.addEventListener('pointermove', draw);
    this.canvas.addEventListener('pointerup', stopDraw);
    this.canvas.addEventListener('pointercancel', stopDraw);
    this.canvas.addEventListener('lostpointercapture', stopDraw);
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ─── Fills ────────────────────────────────────────────────────────────────
  /** "Fill Circle" (round) / "Fill Canvas" (custom). */
  fillBackground(color) {
    this.ctx.globalCompositeOperation = 'source-over';
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, SIZE, SIZE); // clip path limits it to the circle in round mode
    this.saveState();
  }

  /** Bucket fill a contiguous region (scanline flood fill with small tolerance). */
  floodFill(sx, sy, hex) {
    if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) return;
    if (this.shape === 'round' && Math.hypot(sx - 256, sy - 256) > R) return;
    const img = this.ctx.getImageData(0, 0, SIZE, SIZE);
    const d = img.data;
    const [fr, fg, fb] = hexToRgb(hex);
    const i0 = (sy * SIZE + sx) * 4;
    const tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2], ta = d[i0 + 3];
    if (ta === 255 && tr === fr && tg === fg && tb === fb) return;
    const TOL = 48;
    const match = (i) => {
      const a = d[i + 3];
      if (ta < 20) return a < 20; // filling transparent space
      return Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) + Math.abs(a - ta) <= TOL;
    };
    const inside = this.shape === 'round'
      ? (x, y) => (x - 256) ** 2 + (y - 256) ** 2 <= R * R
      : () => true;
    const seen = new Uint8Array(SIZE * SIZE);
    const stack = [[sx, sy]];
    while (stack.length) {
      const [x, y0] = stack.pop();
      let y = y0;
      while (y >= 0 && !seen[y * SIZE + x] && match((y * SIZE + x) * 4) && inside(x, y)) y--;
      y++;
      let left = false, right = false;
      while (y < SIZE && !seen[y * SIZE + x] && match((y * SIZE + x) * 4) && inside(x, y)) {
        const p = y * SIZE + x, i = p * 4;
        seen[p] = 1;
        d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = 255;
        if (x > 0) {
          const ok = !seen[p - 1] && match(i - 4) && inside(x - 1, y);
          if (ok && !left) { stack.push([x - 1, y]); left = true; } else if (!ok) left = false;
        }
        if (x < SIZE - 1) {
          const ok = !seen[p + 1] && match(i + 4) && inside(x + 1, y);
          if (ok && !right) { stack.push([x + 1, y]); right = true; } else if (!ok) right = false;
        }
        y++;
      }
    }
    this.ctx.putImageData(img, 0, 0);
    this.saveState();
  }

  // ─── History ──────────────────────────────────────────────────────────────
  saveState() {
    this.historyStep++;
    if (this.historyStep < this.history.length) this.history.length = this.historyStep;
    this.history.push(this.ctx.getImageData(0, 0, SIZE, SIZE));
    if (this.history.length > HISTORY_LIMIT) {
      this.history.shift();
      this.historyStep--;
    }
    this.onChange();
  }

  canUndo() { return this.historyStep > 0; }

  undo() {
    if (this.historyStep > 0) {
      this.historyStep--;
      this.ctx.putImageData(this.history[this.historyStep], 0, 0);
      this.onChange();
    }
  }

  clear() {
    this.ctx.clearRect(0, 0, SIZE, SIZE);
    this.saveState();
  }

  /** Restore a previously saved draft bitmap. */
  loadFromDataURL(url) {
    return new Promise((resolve) => {
      if (!url) return resolve();
      const img = new Image();
      img.onload = () => {
        this.ctx.clearRect(0, 0, SIZE, SIZE);
        this.ctx.drawImage(img, 0, 0, SIZE, SIZE);
        this.history = [];
        this.historyStep = -1;
        this.saveState();
        resolve();
      };
      img.onerror = () => resolve();
      img.src = url;
    });
  }

  isEmpty() {
    const d = this.ctx.getImageData(0, 0, SIZE, SIZE).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 8) return false;
    return true;
  }

  /** Lossless snapshot for draft persistence. */
  snapshot() {
    return this.canvas.toDataURL('image/png');
  }

  /** Final ornament (cap, sheen, uniform scaling) as WebP — PNG fallback. */
  exportDataURL() {
    return composeOrnament(this.canvas, this.shape);
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────
export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function alphaBounds(canvas) {
  const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  let minX = canvas.width, minY = canvas.height, maxX = -1, maxY = -1;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (d[(y * canvas.width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function drawCap(ctx, cx, topY, width) {
  // ring
  ctx.save();
  ctx.lineWidth = Math.max(4, width * 0.12);
  ctx.strokeStyle = '#B8860B';
  ctx.beginPath();
  ctx.ellipse(cx, topY - width * 0.28, width * 0.2, width * 0.26, 0, 0, Math.PI * 2);
  ctx.stroke();
  // metallic cap
  const h = width * 0.5;
  const g = ctx.createLinearGradient(cx - width / 2, 0, cx + width / 2, 0);
  g.addColorStop(0, '#8C6A1C');
  g.addColorStop(0.3, '#F8E7A0');
  g.addColorStop(0.55, '#D4A93C');
  g.addColorStop(1, '#7A5A14');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#5E4510';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(cx - width / 2, topY, width, h, 5)
    : ctx.rect(cx - width / 2, topY, width, h);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(94,69,16,0.5)';
  for (let i = 1; i < 4; i++) {
    const x = cx - width / 2 + (width / 4) * i;
    ctx.beginPath(); ctx.moveTo(x, topY + 3); ctx.lineTo(x, topY + h - 3); ctx.stroke();
  }
  ctx.restore();
}

/**
 * Compose the final ornament bitmap.
 *  round  → drawing + soft glass sheen + metallic cap.
 *  custom → trimmed to the painted silhouette and uniformly scaled to fill the
 *           512 square, so every ornament hangs at a consistent visual size.
 */
export function composeOrnament(src, shape) {
  const out = document.createElement('canvas');
  out.width = out.height = SIZE;
  const ctx = out.getContext('2d');

  if (shape === 'round') {
    ctx.drawImage(src, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.arc(256, 256, R, 0, Math.PI * 2);
    ctx.clip();
    const sheen = ctx.createRadialGradient(180, 170, 10, 200, 200, 260);
    sheen.addColorStop(0, 'rgba(255,255,255,0.45)');
    sheen.addColorStop(0.35, 'rgba(255,255,255,0.08)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = sheen;
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.restore();
    drawCap(ctx, 256, 256 - R - 14, 64);
  } else {
    const b = alphaBounds(src);
    if (b) {
      const pad = 22, capRoom = 46;
      const scale = Math.min((SIZE - pad * 2) / b.w, (SIZE - pad - capRoom) / b.h);
      const w = b.w * scale, h = b.h * scale;
      const dx = (SIZE - w) / 2;
      const dy = capRoom + (SIZE - capRoom - pad - h) / 2;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(src, b.x, b.y, b.w, b.h, dx, dy, w, h);
      drawCap(ctx, 256, dy - 12, 40);
    }
  }

  const webp = out.toDataURL('image/webp', 0.85);
  return webp.startsWith('data:image/webp') ? webp : out.toDataURL('image/png');
}
