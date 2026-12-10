import { SITE, ROLES, PROJECTS, CERTIFICATIONS, BOT_MAIN_CHIPS, BOT_KB } from './data.js';
import { initWebGLScenes } from './scene3d.js';
import { initSparkCursor, initMagneticButtons } from './cursor.js';
import { runPreloader, initGSAPAnimations, init3DTiltAndSpotlights } from './animations.js';
import { initProjectVisuals, drawProjectScene } from './projectVisuals.js';
import { initThorButtons } from './thorButton.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbarAndScroll();
  initTypewriter();
  renderProjects();
  renderCertifications();
  initProjectVisuals();
  initProjectFilters();
  initDetailModal();
  initFormspreeContact();
  initChatbot();

  initWebGLScenes();
  initSparkCursor();
  initMagneticButtons();
  initThorButtons();
  init3DTiltAndSpotlights();

  runPreloader(() => {
    initGSAPAnimations();
    window.ScrollTrigger?.refresh();
  });

  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});

/* ───────── Theme Switcher ───────── */
function initTheme() {
  const root = document.documentElement;
  const btns = [
    document.getElementById('themeToggleNav'),
    document.getElementById('themeToggleDock'),
  ].filter(Boolean);

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    btns.forEach((btn) => {
      const icon = btn.querySelector('i');
      if (icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
    try {
      localStorage.setItem('faiz-theme', theme);
    } catch {
      // ignore storage errors
    }
  };

  let saved = 'dark';
  try {
    saved = localStorage.getItem('faiz-theme') || 'dark';
  } catch {
    saved = 'dark';
  }
  applyTheme(saved);

  btns.forEach((btn) =>
    btn.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    })
  );
}

/* ───────── Navbar, Mobile Drawer & Scrollspy ───────── */
function initNavbarAndScroll() {
  const navbar = document.getElementById('navbar');
  const progress = document.getElementById('scrollProgress');
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');

  const onScroll = () => {
    const y = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    navbar?.classList.toggle('scrolled', y > 40);
    if (progress) progress.style.width = `${h > 0 ? (y / h) * 100 : 0}%`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggleDrawer = (open) => {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    const icon = menuBtn.querySelector('i');
    if (icon) icon.className = open ? 'fas fa-xmark' : 'fas fa-bars';
    document.body.style.overflow = open ? 'hidden' : '';
  };

  menuBtn?.addEventListener('click', () => toggleDrawer(!drawer?.classList.contains('open')));
  drawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggleDrawer(false)));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('open')) toggleDrawer(false);
  });

  // Scrollspy
  const navLinks = Array.from(document.querySelectorAll('#navLinks a'));
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href')));
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
          });
        }
      });
    },
    { rootMargin: '-42% 0px -52% 0px' }
  );
  sections.forEach((s) => s && spy.observe(s));
}

/* ───────── Role Typewriter ───────── */
function initTypewriter() {
  const el = document.getElementById('roleTypewriter');
  if (!el) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = ROLES.join(' · ');
    return;
  }

  let ri = 0;
  let ci = 0;
  let deleting = false;

  const tick = () => {
    const word = ROLES[ri];
    el.textContent = word.slice(0, ci);
    if (!deleting && ci < word.length) {
      ci++;
      setTimeout(tick, 68);
    } else if (!deleting) {
      deleting = true;
      setTimeout(tick, 1500);
    } else if (ci > 0) {
      ci--;
      setTimeout(tick, 32);
    } else {
      deleting = false;
      ri = (ri + 1) % ROLES.length;
      setTimeout(tick, 260);
    }
  };
  tick();
}

/* ───────── Render Projects & Certifications ───────── */
function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;

  grid.innerHTML = PROJECTS.map(
    (p, index) => `
    <article
      class="glass-card project-card project-visual-card"
      data-cats="${p.filters.join(' ')}"
      data-modal-type="project"
      data-index="${index}"
      tabindex="0"
      role="button"
      aria-label="Inspect ${p.title}"
    >
      <div class="project-spotlight" aria-hidden="true"></div>
      <div class="project-thumb-wrap">
        <canvas class="project-live-canvas" data-project="${p.id}" aria-hidden="true"></canvas>
        <span class="project-cat-pill">${p.category}</span>
        <div class="project-hover-overlay">
          <div class="hover-brief">
            <p><strong>What:</strong> ${p.whatItIs}</p>
            <p><strong>Why:</strong> ${p.whyUseIt}</p>
          </div>
          <span class="hover-cta">Click for contribution <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></span>
        </div>
      </div>
      <div class="project-card-body">
        <h3>${p.title}</h3>
        <div class="tech-chips">
          ${p.tech.slice(0, 4).map((t) => `<span class="chip">${t}</span>`).join('')}
        </div>
      </div>
    </article>
  `
  ).join('');
}

function renderCertifications() {
  const stack = document.getElementById('certStack');
  if (!stack) return;

  stack.innerHTML = CERTIFICATIONS.map(
    (c, index) => `
    <article
      class="glass-card cert-card"
      data-modal-type="cert"
      data-index="${index}"
      tabindex="0"
      role="button"
      aria-label="Inspect certification: ${c.title}"
    >
      <div class="cert-left">
        <div class="cert-icon"><i class="fas fa-certificate" aria-hidden="true"></i></div>
        <div>
          <h3>${c.title}</h3>
          <small>${c.issuer} · ${c.date}</small>
        </div>
      </div>
      <i class="fas fa-chevron-right" style="color:var(--text-muted);font-size:0.85rem" aria-hidden="true"></i>
    </article>
  `
  ).join('');
}

/* ───────── Project Category Filters ───────── */
function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.toggle('active', b === btn));
      const filter = btn.dataset.filter;
      cards.forEach((card) => {
        const cats = (card.dataset.cats || '').split(' ');
        const show = filter === 'all' || cats.includes(filter);
        card.classList.toggle('is-hidden', !show);
      });
      window.ScrollTrigger?.refresh();
    });
  });
}

/* ───────── Accessible Detail Modal (Projects & Certifications) ───────── */
function initDetailModal() {
  const backdrop = document.getElementById('detailModal');
  const closeBtn = document.getElementById('modalClose');
  const prevBtn = document.getElementById('modalPrev');
  const nextBtn = document.getElementById('modalNext');
  const catEl = document.getElementById('modalCategory');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  if (!backdrop) return;

  let currentType = 'project';
  let currentIndex = 0;
  let lastFocused = null;

  const renderModalContent = () => {
    if (currentType === 'project') {
      const p = PROJECTS[currentIndex];
      catEl.textContent = p.category;
      titleEl.textContent = p.title;
      bodyEl.innerHTML = `
        <div class="modal-visual">
          <canvas id="modalLiveCanvas" aria-hidden="true"></canvas>
        </div>
        <div class="modal-summary-grid">
          <div class="modal-info-box">
            <h4>What it is</h4>
            <p>${p.whatItIs}</p>
          </div>
          <div class="modal-info-box">
            <h4>Why we use it</h4>
            <p>${p.whyUseIt}</p>
          </div>
        </div>
        <div class="modal-info-box">
          <h4>My Contribution</h4>
          <ul class="project-bullets">${p.contribution.map((c) => `<li>${c}</li>`).join('')}</ul>
        </div>
        <div class="tech-chips">${p.tech.map((t) => `<span class="chip">${t}</span>`).join('')}</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.8rem;margin-top:0.25rem;">
          ${
            p.url
              ? `<a href="${p.url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Open Repository <i class="fas fa-arrow-up-right-from-square"></i></a>`
              : ''
          }
          <button type="button" id="modalInquireBtn" class="btn btn-ghost btn-sm">Inquire About This Project</button>
        </div>
      `;
      requestAnimationFrame(() => {
        const mc = document.getElementById('modalLiveCanvas');
        if (mc && mc.parentElement) {
          const r = mc.parentElement.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          mc.width = Math.round(r.width * dpr);
          mc.height = Math.round(r.height * dpr);
          const ctx = mc.getContext('2d');
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          drawProjectScene(ctx, p.id, r.width, r.height, performance.now() * 0.001);
        }
      });
      document.getElementById('modalInquireBtn')?.addEventListener('click', () => {
        closeModal();
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      const c = CERTIFICATIONS[currentIndex];
      catEl.textContent = c.category;
      titleEl.textContent = c.title;
      bodyEl.innerHTML = `
        <p style="font-family:var(--font-mono);font-size:0.85rem;color:var(--accent);">${c.issuer} · ${c.date}</p>
        <p style="color:var(--text-muted);font-size:1rem;">${c.summary}</p>
        <div class="tech-chips">${c.skills.map((s) => `<span class="chip">${s}</span>`).join('')}</div>
      `;
    }
  };

  const openModal = (type, index) => {
    lastFocused = document.activeElement;
    currentType = type;
    currentIndex = index;
    renderModalContent();
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  };

  const closeModal = () => {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocused?.focus?.();
  };

  const navigate = (dir) => {
    const list = currentType === 'project' ? PROJECTS : CERTIFICATIONS;
    currentIndex = (currentIndex + dir + list.length) % list.length;
    renderModalContent();
  };

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-modal-type]');
    if (!trigger) return;
    openModal(trigger.dataset.modalType, Number(trigger.dataset.index));
  });

  document.addEventListener('keydown', (e) => {
    const trigger = e.target.closest?.('[data-modal-type]');
    if (trigger && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      openModal(trigger.dataset.modalType, Number(trigger.dataset.index));
      return;
    }
    if (!backdrop.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') navigate(-1);
    if (e.key === 'ArrowRight') navigate(1);
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  closeBtn?.addEventListener('click', closeModal);
  prevBtn?.addEventListener('click', () => navigate(-1));
  nextBtn?.addEventListener('click', () => navigate(1));
}

/* ───────── Formspree Contact Form ───────── */
function initFormspreeContact() {
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const submitText = document.getElementById('submitText');
  const statusEl = document.getElementById('formStatus');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitBtn.disabled) return;

    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    submitBtn.disabled = true;
    submitText.textContent = 'Sending...';
    statusEl.className = 'form-status';
    statusEl.textContent = '';

    try {
      const res = await fetch(SITE.formspreeUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          subject: subject || `Portfolio Inquiry from ${name}`,
          message,
          _subject: `Portfolio Inquiry from ${name}`,
        }),
      });

      if (!res.ok) throw new Error('Formspree request failed');

      statusEl.textContent = `Thank you, ${name}! Your message has been dispatched.`;
      statusEl.className = 'form-status ok';
      form.reset();
    } catch {
      statusEl.textContent = `Couldn't send via Formspree right now. Please email me directly at ${SITE.email}.`;
      statusEl.className = 'form-status err';
    } finally {
      submitBtn.disabled = false;
      submitText.textContent = 'Send Message';
    }
  });
}

/* ───────── Faiz Assistant Chatbot ───────── */
function initChatbot() {
  const win = document.getElementById('botWindow');
  const toggle = document.getElementById('botToggle');
  const close = document.getElementById('botClose');
  const msgs = document.getElementById('botMsgs');
  const form = document.getElementById('botForm');
  const input = document.getElementById('botInput');
  if (!win || !toggle) return;

  const addMessage = (text, who, opts = {}) => {
    const wrap = document.createElement('div');
    wrap.className = `bmsg ${who}`;

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = text;
    wrap.appendChild(bubble);

    if (opts.links) {
      const linksDiv = document.createElement('div');
      linksDiv.className = 'blinks';
      opts.links.forEach((l) => {
        const a = document.createElement('a');
        a.href = l.href;
        a.textContent = l.text;
        if (/^http|\.pdf$/.test(l.href)) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        linksDiv.appendChild(a);
      });
      wrap.appendChild(linksDiv);
    }

    if (opts.chips) {
      const chipsDiv = document.createElement('div');
      chipsDiv.className = 'bchips';
      opts.chips.forEach(([label, query]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'bchip';
        b.textContent = label;
        b.addEventListener('click', () => ask(query));
        chipsDiv.appendChild(b);
      });
      wrap.appendChild(chipsDiv);
    }

    msgs.appendChild(wrap);
    msgs.scrollTo({ top: msgs.scrollHeight, behavior: 'smooth' });
  };

  const ask = (q) => {
    if (!q) return;
    addMessage(q, 'user');
    setTimeout(() => {
      const hit = BOT_KB.find((item) => item.re.test(q));
      if (hit) {
        addMessage(hit.text, 'bot', hit);
      } else {
        addMessage(
          "I can tell you about Faiz's skills, projects, experience, education, achievements, or how to contact him.",
          'bot',
          { chips: BOT_MAIN_CHIPS }
        );
      }
    }, 450);
  };

  const setOpen = (open) => {
    win.classList.toggle('open', open);
    win.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    const icon = toggle.querySelector('i');
    if (icon) icon.className = open ? 'fas fa-xmark' : 'fas fa-robot';
    if (open) {
      if (!msgs.children.length) {
        addMessage("Hello! I'm Faiz's assistant. How can I help you today?", 'bot', { chips: BOT_MAIN_CHIPS });
      }
      setTimeout(() => input?.focus(), 250);
    }
  };

  toggle.addEventListener('click', () => setOpen(!win.classList.contains('open')));
  close?.addEventListener('click', () => setOpen(false));
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (val) {
      input.value = '';
      ask(val);
    }
  });
}
