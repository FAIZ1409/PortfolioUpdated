// Real-time, problem-statement-specific 16:9 visualizations for each project.
// Automatically pauses offscreen canvases via IntersectionObserver for 60fps efficiency.

import { debounce } from './utils.js';

export function initProjectVisuals() {
  const canvases = Array.from(document.querySelectorAll('.project-live-canvas'));
  if (!canvases.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const activeSet = new Set();

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) activeSet.add(entry.target);
        else activeSet.delete(entry.target);
      });
    },
    { rootMargin: '100px' }
  );

  const states = canvases.map((canvas) => {
    io.observe(canvas);
    return {
      canvas,
      ctx: canvas.getContext('2d'),
      id: canvas.dataset.project,
      w: 0,
      h: 0,
    };
  });

  const resizeAll = () => {
    states.forEach((s) => {
      const rect = s.canvas.parentElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      s.w = rect.width;
      s.h = rect.height;
      s.canvas.width = Math.round(rect.width);
      s.canvas.height = Math.round(rect.height);
    });
  };
  resizeAll();
  window.addEventListener('resize', debounce(resizeAll, 150), { passive: true });

  // Throttled to ~30fps for smooth, low-CPU 2D live previews
  let lastDraw = 0;
  const renderFrame = (now) => {
    if (!reduced) requestAnimationFrame(renderFrame);
    if (!reduced && now - lastDraw < 33) return;
    lastDraw = now;
    const t = reduced ? 0 : now * 0.001;
    states.forEach((s) => {
      if (!activeSet.has(s.canvas) || !s.w || !s.h) return;
      drawProjectScene(s.ctx, s.id, s.w, s.h, t);
    });
  };
  requestAnimationFrame(renderFrame);
}

export function drawProjectScene(ctx, id, w, h, t) {
  // Deep slate-navy background + subtle tech grid
  ctx.fillStyle = '#050b18';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
  ctx.lineWidth = 1;
  const step = Math.max(20, Math.round(w / 14));
  ctx.beginPath();
  for (let x = step; x < w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = step; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  switch (id) {
    case 'areniq':
      drawArenIQ(ctx, w, h, t);
      break;
    case 'solartrace':
      drawSolarTrace(ctx, w, h, t);
      break;
    case 'fra-atlas':
      drawFraAtlas(ctx, w, h, t);
      break;
    case 'food-freshness':
      drawFoodFreshness(ctx, w, h, t);
      break;
    case 'expense-tracker':
      drawExpenseTracker(ctx, w, h, t);
      break;
    case 'financial-analyser':
      drawFinancialAnalyser(ctx, w, h, t);
      break;
    case 'mood-predictor':
      drawMoodPredictor(ctx, w, h, t);
      break;
    case 'magic-eraser':
      drawMagicEraser(ctx, w, h, t);
      break;
    default:
      drawPortfolio3D(ctx, w, h, t);
  }
}

function drawArenIQ(ctx, w, h, t) {
  // Water body polygon (NDWI blue)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h * 0.48);
  ctx.bezierCurveTo(w * 0.28, h * 0.18, w * 0.62, h * 0.22, w * 0.78, h * 0.44);
  ctx.bezierCurveTo(w * 0.85, h * 0.68, w * 0.56, h * 0.86, w * 0.28, h * 0.78);
  ctx.closePath();
  ctx.fillStyle = 'rgba(14, 165, 233, 0.22)';
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Satellite radar sweep line
  const sweepX = ((t * 0.25) % 1) * w;
  const grad = ctx.createLinearGradient(sweepX - 40, 0, sweepX, 0);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(sweepX - 40, 0, 40, h);

  // Encroachment alert boxes pulsing
  const alerts = [
    [0.64, 0.36, '#f43f5e', 'MINING'],
    [0.36, 0.65, '#f59e0b', 'FILLING'],
  ];
  alerts.forEach(([ax, ay, col, label], i) => {
    const pulse = 0.6 + 0.4 * Math.sin(t * 3 + i * 2);
    const x = w * ax;
    const y = h * ay;
    ctx.strokeStyle = col;
    ctx.globalAlpha = pulse;
    ctx.strokeRect(x - 18, y - 14, 36, 28);
    ctx.fillStyle = col;
    ctx.font = 'bold 9px monospace';
    ctx.fillText(label, x - 18, y - 18);
  });
  ctx.restore();
}

function drawSolarTrace(ctx, w, h, t) {
  // Irradiance heatmap blobs
  const hotspots = [
    [0.32, 0.52, '#f59e0b'],
    [0.65, 0.45, '#fb923c'],
  ];
  hotspots.forEach(([hx, hy, col]) => {
    const g = ctx.createRadialGradient(w * hx, h * hy, 4, w * hx, h * hy, w * 0.22);
    g.addColorStop(0, col + '55');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

  // Sun-path arc
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.85, w * 0.32, Math.PI, 0);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // Moving sun along arc
  const ang = Math.PI + ((Math.sin(t * 0.6) * 0.5 + 0.5) * Math.PI);
  const sx = w * 0.5 + Math.cos(ang) * w * 0.32;
  const sy = h * 0.85 + Math.sin(ang) * w * 0.32;
  ctx.beginPath();
  ctx.arc(sx, sy, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();

  // Siting pin
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(w * 0.65, h * 0.46, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawFraAtlas(ctx, w, h, t) {
  // Topographic GIS contour rings
  const cx = w * 0.52;
  const cy = h * 0.52;
  for (let i = 1; i <= 5; i++) {
    ctx.beginPath();
    const rx = i * w * 0.075 + Math.sin(t + i) * 2;
    const ry = i * h * 0.085;
    ctx.ellipse(cx, cy, rx, ry, -0.2, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(16, 185, 129, ${0.55 - i * 0.08})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // GIS Nodes
  const nodes = [[0.3, 0.4], [0.52, 0.52], [0.7, 0.38], [0.6, 0.7]];
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.beginPath();
  nodes.forEach(([nx, ny], idx) => {
    if (idx === 0) ctx.moveTo(w * nx, h * ny);
    else ctx.lineTo(w * nx, h * ny);
  });
  ctx.stroke();
  nodes.forEach(([nx, ny]) => {
    ctx.beginPath();
    ctx.arc(w * nx, h * ny, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#10b981';
    ctx.fill();
  });
}

function drawFoodFreshness(ctx, w, h, t) {
  // CV Detection Bounding Box
  const bx = w * 0.26;
  const by = h * 0.22;
  const bw = w * 0.3;
  const bh = h * 0.58;
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);

  // Produce silhouette inside box
  ctx.beginPath();
  ctx.arc(bx + bw / 2, by + bh / 2 + 4, Math.min(bw, bh) * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(34, 197, 94, 0.28)';
  ctx.fill();

  // Scanning laser inside box
  const scanY = by + ((Math.sin(t * 2.2) * 0.5 + 0.5) * bh);
  ctx.strokeStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(bx, scanY);
  ctx.lineTo(bx + bw, scanY);
  ctx.stroke();

  // RGB / Freshness bars on right
  const bars = [
    ['FRESH', 0.88, '#22c55e'],
    ['COLOR', 0.74, '#38bdf8'],
    ['RIPE', 0.62, '#eab308'],
  ];
  bars.forEach(([lbl, val, col], i) => {
    const y = h * (0.32 + i * 0.18);
    const x = w * 0.62;
    const maxW = w * 0.28;
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(lbl, x, y - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x, y, maxW, 7);
    ctx.fillStyle = col;
    ctx.fillRect(x, y, maxW * (val + Math.sin(t * 2 + i) * 0.04), 7);
  });
}

function drawExpenseTracker(ctx, w, h, t) {
  // Animated bar chart + trend line
  const bars = 7;
  const startX = w * 0.14;
  const gap = (w * 0.72) / bars;
  const pts = [];
  for (let i = 0; i < bars; i++) {
    const ratio = 0.28 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 0.9));
    const bh = h * ratio;
    const x = startX + i * gap;
    const y = h * 0.84 - bh;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.45)' : 'rgba(129, 140, 248, 0.45)';
    ctx.fillRect(x, y, gap * 0.56, bh);
    pts.push([x + gap * 0.28, y - 8]);
  }
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawFinancialAnalyser(ctx, w, h, t) {
  // Document card + OCR scan beam + anomaly flag
  const dx = w * 0.28;
  const dy = h * 0.16;
  const dw = w * 0.44;
  const dh = h * 0.7;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeRect(dx, dy, dw, dh);

  for (let i = 0; i < 5; i++) {
    const ly = dy + 22 + i * (dh * 0.14);
    ctx.fillStyle = i === 3 ? 'rgba(244, 63, 94, 0.65)' : 'rgba(148, 163, 184, 0.3)';
    ctx.fillRect(dx + 16, ly, dw - 32 - (i % 2) * 24, 7);
  }

  const scanY = dy + ((t * 0.45) % 1) * dh;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(dx - 8, scanY);
  ctx.lineTo(dx + dw + 8, scanY);
  ctx.stroke();
}

function drawMoodPredictor(ctx, w, h, t) {
  // Facial landmark mesh nodes
  const cx = w * 0.36;
  const cy = h * 0.52;
  const rx = w * 0.12;
  const ry = h * 0.26;
  ctx.strokeStyle = 'rgba(236, 72, 153, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  const pts = [
    [cx - rx * 0.4, cy - ry * 0.25],
    [cx + rx * 0.4, cy - ry * 0.25],
    [cx, cy + ry * 0.05],
    [cx - rx * 0.35, cy + ry * 0.42],
    [cx + rx * 0.35, cy + ry * 0.42],
  ];
  pts.forEach(([px, py], i) => {
    const pulse = 3 + Math.sin(t * 3 + i) * 1;
    ctx.beginPath();
    ctx.arc(px, py, pulse, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
  });

  // Emotion bars
  const moods = [['HAPPY', 0.85, '#ec4899'], ['CALM', 0.6, '#38bdf8']];
  moods.forEach(([m, v, c], i) => {
    const y = h * (0.38 + i * 0.22);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(m, w * 0.58, y - 5);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(w * 0.58, y, w * 0.3, 8);
    ctx.fillStyle = c;
    ctx.fillRect(w * 0.58, y, w * 0.3 * (v + Math.sin(t * 2 + i) * 0.05), 8);
  });
}

function drawMagicEraser(ctx, w, h, t) {
  // Moving finger cursor + particle dissolve trail
  const fx = w * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4)));
  const fy = h * (0.5 + 0.22 * Math.cos(t * 2.1));

  for (let i = 0; i < 14; i++) {
    const lag = i * 0.08;
    const px = w * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin((t - lag) * 1.4)));
    const py = h * (0.5 + 0.22 * Math.cos((t - lag) * 2.1));
    ctx.beginPath();
    ctx.arc(px, py, (14 - i) * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(168, 85, 247, ${(14 - i) / 18})`;
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(fx, fy, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fill();
}

function drawPortfolio3D(ctx, w, h, t) {
  // Rotating 3D wireframe cube
  const cx = w * 0.5;
  const cy = h * 0.52;
  const s = Math.min(w, h) * 0.22;
  const verts = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const cosY = Math.cos(t * 0.9), sinY = Math.sin(t * 0.9);
  const cosX = Math.cos(t * 0.6), sinX = Math.sin(t * 0.6);

  const proj = verts.map(([x, y, z]) => {
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const f = 3 / (3.8 - z2);
    return [cx + x1 * s * f, cy + y2 * s * f];
  });

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  edges.forEach(([a, b]) => {
    ctx.moveTo(proj[a][0], proj[a][1]);
    ctx.lineTo(proj[b][0], proj[b][1]);
  });
  ctx.stroke();
}
