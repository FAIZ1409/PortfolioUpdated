// GSAP + ScrollTrigger Choreography, Preloader, 3D Circular Project Orbit & Throttled 3D Tilt

import { rafThrottle } from './utils.js';

export function runPreloader(onComplete) {
  const loader = document.getElementById('preloader');
  const tensStrip = document.getElementById('tensStrip');
  const onesStrip = document.getElementById('onesStrip');
  const barFill = document.getElementById('preloaderBar');
  const words = document.querySelectorAll('.preloader-word');

  if (!loader || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (loader) loader.classList.add('is-done');
    onComplete?.();
    return;
  }

  document.body.style.overflow = 'hidden';
  const counter = { val: 0 };
  const gsap = window.gsap;

  if (!gsap) {
    loader.classList.add('is-done');
    document.body.style.overflow = '';
    onComplete?.();
    return;
  }

  gsap.to(counter, {
    val: 100,
    duration: 1.35,
    ease: 'power2.inOut',
    onUpdate: () => {
      const v = counter.val;
      if (tensStrip) tensStrip.style.transform = `translateY(${-(Math.floor(v / 10) % 10)}em)`;
      if (onesStrip) onesStrip.style.transform = `translateY(${-(Math.floor(v) % 10)}em)`;
      if (barFill) barFill.style.width = `${v}%`;

      const litCount = Math.floor((v / 100) * words.length);
      words.forEach((w, idx) => {
        if (idx <= litCount) w.classList.add('lit');
      });
    },
    onComplete: () => {
      words.forEach((w) => w.classList.add('lit'));
      setTimeout(() => {
        loader.classList.add('is-done');
        document.body.style.overflow = '';
        onComplete?.();
      }, 240);
    },
  });
}

export function initGSAPAnimations() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  // 1. Hero entrance
  gsap.from('.hero-copy > *', {
    y: 24,
    opacity: 0,
    duration: 0.7,
    stagger: 0.07,
    ease: 'power3.out',
    force3D: true,
    clearProps: 'transform',
  });

  gsap.from('.hero-portrait-stage', {
    scale: 0.92,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    force3D: true,
    clearProps: 'transform',
  });

  // 2. Stats Count-Up + Progress Bars
  const statsPanel = document.getElementById('statsPanel');
  if (statsPanel) {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: statsPanel,
        start: 'top 84%',
        toggleActions: 'play none none reverse',
      },
    });

    tl.fromTo(
      statsPanel,
      { y: 36, opacity: 0, scale: 0.97 },
      { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out', force3D: true }
    );

    statsPanel.querySelectorAll('.stat-item').forEach((item, i) => {
      const numEl = item.querySelector('.stat-num');
      const barEl = item.querySelector('.stat-bar-fill');
      const target = Number(item.dataset.value || 0);
      const decimals = Number(item.dataset.decimals || 0);
      const obj = { v: 0 };
      const at = 0.18 + i * 0.12;

      tl.fromTo(
        obj,
        { v: 0 },
        {
          v: target,
          duration: 1.6,
          ease: 'power3.out',
          onUpdate: () => {
            if (numEl) numEl.textContent = decimals > 0 ? obj.v.toFixed(decimals) : String(Math.round(obj.v));
          },
        },
        at
      ).fromTo(barEl, { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'power3.out' }, at);
    });
  }

  // 3. 3D Circular-Orbit Entry for Project Cards on First Scroll (smooth, zero scrub lag)
  const projectsGrid = document.getElementById('projectsGrid');
  const projectCards = gsap.utils.toArray('.projects-grid .project-card');
  if (projectsGrid && projectCards.length) {
    gsap.fromTo(
      projectCards,
      {
        opacity: 0,
        x: (i) => Math.cos((i / projectCards.length) * Math.PI * 2) * 260,
        y: (i) => Math.sin((i / projectCards.length) * Math.PI * 2) * 140 + 80,
        z: -320,
        rotateX: 20,
        rotateY: (i) => Math.cos((i / projectCards.length) * Math.PI * 2) * 38,
        rotateZ: (i) => Math.sin((i / projectCards.length) * Math.PI * 2) * 14,
        scale: 0.58,
        transformPerspective: 1200,
      },
      {
        opacity: 1,
        x: 0,
        y: 0,
        z: 0,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scale: 1,
        duration: 1.0,
        stagger: 0.065,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: projectsGrid,
          start: 'top 84%',
          once: true,
        },
      }
    );
  }

  // 4. About Portrait Materialization + Rings + Light Sweep
  const aboutPhoto = document.getElementById('aboutPhotoCard');
  if (aboutPhoto) {
    const ringA = document.getElementById('aboutRingA');
    const ringB = document.getElementById('aboutRingB');
    const sweep = document.getElementById('aboutSweep');

    gsap
      .timeline({
        scrollTrigger: {
          trigger: aboutPhoto,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      })
      .fromTo(
        aboutPhoto,
        { opacity: 0, scale: 0.82, rotateY: -10, transformPerspective: 1000 },
        {
          opacity: 1,
          scale: 1,
          rotateY: 0,
          duration: 1.0,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform',
        },
        0
      )
      .fromTo(
        [ringA, ringB].filter(Boolean),
        { scale: 0.4, opacity: 0.9 },
        { scale: 2.3, opacity: 0, duration: 1.2, ease: 'power2.out', stagger: 0.2 },
        0.1
      )
      .fromTo(
        sweep,
        { xPercent: -130, opacity: 0.85 },
        { xPercent: 220, opacity: 0, duration: 0.95, ease: 'power2.inOut' },
        0.5
      );
  }

  // 5. Experience Self-Drawing Line + Light-Scan Wipe
  const expWrap = document.getElementById('experienceTimeline');
  const expProgress = document.getElementById('expProgress');
  if (expWrap && expProgress) {
    gsap.fromTo(
      expProgress,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: expWrap,
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: 0.5,
        },
      }
    );

    expWrap.querySelectorAll('.exp-item').forEach((item) => {
      const card = item.querySelector('.exp-card');
      const scan = item.querySelector('.exp-scan');
      const node = item.querySelector('.exp-node');
      if (!card) return;

      gsap
        .timeline({
          scrollTrigger: {
            trigger: item,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        })
        .fromTo(node, { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)' }, 0)
        .fromTo(
          card,
          { clipPath: 'inset(0% 100% 0% 0% round 22px)', x: 28, opacity: 0.25 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 22px)',
            x: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'clipPath,transform',
          },
          0.12
        )
        .fromTo(
          scan,
          { left: '0%', opacity: 1 },
          { left: '100%', duration: 0.85, ease: 'power3.out' },
          0.12
        )
        .to(scan, { opacity: 0, duration: 0.25 }, 0.9);
    });
  }

  // 6. Staggered 3D Reveals (Pillars, Skills, Education, Certs, Achievements)
  const staggerGroups = [
    '.pillars-grid .pillar-card',
    '.skills-grid .skill-card',
    '.edu-stack .edu-card',
    '.cert-stack .cert-card',
    '.achievements-grid .ach-card',
  ];

  staggerGroups.forEach((selector) => {
    const items = gsap.utils.toArray(selector);
    if (!items.length) return;
    gsap.fromTo(
      items,
      { y: 26, opacity: 0, scale: 0.96, rotateX: 6, transformPerspective: 900 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        rotateX: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: items[0].parentElement,
          start: 'top 86%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });
}

export function init3DTiltAndSpotlights() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduced || !hasHover) return;

  // Stats Panel Pointer Spotlight (rAF-throttled)
  const statsPanel = document.getElementById('statsPanel');
  if (statsPanel) {
    const onStatsMove = rafThrottle((e) => {
      const r = statsPanel.getBoundingClientRect();
      statsPanel.style.setProperty('--mx', `${e.clientX - r.left}px`);
      statsPanel.style.setProperty('--my', `${e.clientY - r.top}px`);
      statsPanel.style.setProperty('--lo', '1');
    });
    statsPanel.addEventListener('pointermove', onStatsMove, { passive: true });
    statsPanel.addEventListener('pointerleave', () => {
      statsPanel.style.setProperty('--lo', '0');
    });
  }

  // Project Cards Smooth 3D Tilt + Radial Spotlight (rAF-throttled)
  document.querySelectorAll('.project-card').forEach((card) => {
    const onCardMove = rafThrottle((e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const nx = x / r.width - 0.5;
      const ny = y / r.height - 0.5;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      card.style.transform = `perspective(1000px) rotateY(${nx * 6}deg) rotateX(${-ny * 6}deg) translate3d(0, -4px, 0)`;
    });
    card.addEventListener('pointermove', onCardMove, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}
