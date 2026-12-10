// Interactive 2D Cyan/Indigo Spark & Trail Cursor + Magnetic Buttons
// Optimized: sleeps when idle (zero CPU when mouse stops) + debounced resize.

import { debounce, rafThrottle } from './utils.js';

export function initSparkCursor() {
  const canvas = document.getElementById('spark-cursor');
  if (
    !canvas ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(pointer: fine)').matches
  ) {
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const SPARK_POOL = 90;
  const TRAIL_MAX = 12;
  const sparks = Array.from({ length: SPARK_POOL }, () => ({
    x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, size: 1,
  }));
  const trail = [];

  let sparkIdx = 0;
  let mouseX = -9999;
  let mouseY = -9999;
  let prevX = -9999;
  let prevY = -9999;
  let dpr = 1;
  let active = false;
  let rafId = 0;
  let lastTime = performance.now();

  const onResize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  };
  onResize();
  window.addEventListener('resize', debounce(onResize, 150), { passive: true });

  const spawnSpark = (x, y, vx, vy, speed) => {
    const s = sparks[sparkIdx];
    sparkIdx = (sparkIdx + 1) % SPARK_POOL;
    const angle = Math.atan2(vy, vx) + Math.PI + (Math.random() - 0.5) * 2.4;
    const force = 0.05 + Math.random() * 0.22 * (0.5 + speed);
    s.x = x;
    s.y = y;
    s.vx = Math.cos(angle) * force + vx * 0.02;
    s.vy = Math.sin(angle) * force + vy * 0.02;
    s.max = 240 + Math.random() * 200;
    s.life = s.max;
    s.size = 1.2 + Math.random() * 1.6;
  };

  const wakeLoop = () => {
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(render);
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      active = true;
      if (prevX < -9000) {
        prevX = mouseX;
        prevY = mouseY;
      }
      const dx = mouseX - prevX;
      const dy = mouseY - prevY;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        const speed = Math.min(dist / 25, 1.5);
        const count = dist > 20 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          spawnSpark(mouseX, mouseY, dx, dy, speed);
        }
        trail.push({ x: mouseX, y: mouseY, t: performance.now() });
        if (trail.length > TRAIL_MAX) trail.shift();
        prevX = mouseX;
        prevY = mouseY;
      }
      wakeLoop();
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerdown',
    (e) => {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        spawnSpark(e.clientX, e.clientY, Math.cos(a) * 14, Math.sin(a) * 14, 1.4);
      }
      wakeLoop();
    },
    { passive: true }
  );

  const render = (now) => {
    const dt = Math.min(now - lastTime, 48);
    lastTime = now;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    while (trail.length > 0 && now - trail[0].t > 200) {
      trail.shift();
    }
    if (trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      for (let i = 1; i < trail.length; i++) {
        ctx.lineTo(trail[i].x, trail[i].y);
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    let aliveSparks = 0;
    for (let i = 0; i < SPARK_POOL; i++) {
      const s = sparks[i];
      if (s.life <= 0) continue;
      aliveSparks++;
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.95;
      s.vy *= 0.95;
      const alpha = Math.max(0, s.life / s.max);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? `rgba(56, 189, 248, ${alpha})` : `rgba(129, 140, 248, ${alpha})`;
      ctx.fill();
    }

    if (active) {
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.fill();
    }

    if (aliveSparks > 0 || trail.length > 1) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = 0;
    }
  };
}

export function initMagneticButtons() {
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(pointer: fine)').matches
  ) {
    return;
  }

  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    const onMove = rafThrottle((e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.22;
      const y = (e.clientY - r.top - r.height / 2) * 0.22;
      btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    btn.addEventListener('pointermove', onMove, { passive: true });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}
