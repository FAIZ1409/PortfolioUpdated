// Thor Lightning Button Effect
// Renders electric cyan/white lightning arcs INSIDE buttons on hover/pointermove.

export function initThorButtons() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const buttons = document.querySelectorAll('.btn');
  buttons.forEach((btn) => {
    // Ensure button clips internal lightning cleanly
    btn.style.overflow = 'hidden';
    btn.style.isolation = 'isolate';

    const canvas = document.createElement('canvas');
    canvas.className = 'thor-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;border-radius:inherit;';
    btn.prepend(canvas);

    // Ensure button text/icons sit above the lightning canvas
    Array.from(btn.children).forEach((child) => {
      if (child !== canvas && getComputedStyle(child).position === 'static') {
        child.style.position = 'relative';
        child.style.zIndex = '1';
      }
    });

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let hovering = false;
    let pointerX = 0;
    let pointerY = 0;
    let w = 0;
    let h = 0;
    let raf = 0;
    let power = 0;

    const resize = () => {
      const r = btn.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawBolt = (x1, y1, x2, y2, displace, depth) => {
      if (depth <= 0) {
        ctx.lineTo(x2, y2);
        return;
      }
      const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
      const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
      drawBolt(x1, y1, midX, midY, displace * 0.55, depth - 1);
      drawBolt(midX, midY, x2, y2, displace * 0.55, depth - 1);
    };

    const tick = () => {
      power += ((hovering ? 1 : 0) - power) * 0.18;
      ctx.clearRect(0, 0, w, h);

      if (power < 0.02) {
        power = 0;
        raf = 0;
        return;
      }

      // Subtle electric core glow around pointer
      const glow = ctx.createRadialGradient(pointerX, pointerY, 2, pointerX, pointerY, w * 0.65);
      glow.addColorStop(0, `rgba(56, 189, 248, ${0.35 * power})`);
      glow.addColorStop(0.5, `rgba(129, 140, 248, ${0.15 * power})`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Draw 3 jagged Thor lightning arcs inside the button
      for (let b = 0; b < 3; b++) {
        const edgeSide = Math.floor(Math.random() * 4);
        let ex = 0;
        let ey = 0;
        if (edgeSide === 0) { ex = Math.random() * w; ey = 0; }
        else if (edgeSide === 1) { ex = w; ey = Math.random() * h; }
        else if (edgeSide === 2) { ex = Math.random() * w; ey = h; }
        else { ex = 0; ey = Math.random() * h; }

        // Outer cyan glow stroke
        ctx.beginPath();
        ctx.moveTo(pointerX, pointerY);
        drawBolt(pointerX, pointerY, ex, ey, 16, 3);
        ctx.strokeStyle = b === 0 ? `rgba(56, 189, 248, ${0.85 * power})` : `rgba(129, 140, 248, ${0.75 * power})`;
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.stroke();

        // Inner white-hot lightning core
        ctx.strokeStyle = `rgba(240, 249, 255, ${0.9 * power})`;
        ctx.lineWidth = 0.9;
        ctx.shadowBlur = 0;
        ctx.stroke();
      }

      raf = requestAnimationFrame(tick);
    };

    btn.addEventListener('pointerenter', (e) => {
      resize();
      const r = btn.getBoundingClientRect();
      pointerX = e.clientX - r.left;
      pointerY = e.clientY - r.top;
      hovering = true;
      if (!raf) raf = requestAnimationFrame(tick);
    });

    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      pointerX = e.clientX - r.left;
      pointerY = e.clientY - r.top;
    });

    btn.addEventListener('pointerleave', () => {
      hovering = false;
    });
  });
}
