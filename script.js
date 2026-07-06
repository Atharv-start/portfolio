
(function () {
  'use strict';
  /* ─── CONFIGURATION ─── */
  const CONFIG = {
    loadingDuration: 2200,
    typingSpeed: 55,
    typingPause: 1800,
    particleCount: 50,
    xpLevels: [
      { threshold: 0, label: 'LVL 1 — Explorer' },
      { threshold: 15, label: 'LVL 2 — Apprentice' },
      { threshold: 35, label: 'LVL 3 — Developer' },
      { threshold: 55, label: 'LVL 4 — Architect' },
      { threshold: 75, label: 'LVL 5 — Veteran' },
      { threshold: 90, label: 'LVL MAX — Legend' },
    ],
    taglines: [
      'Full-Stack Developer · Systems Integrator · Open-Source Contributor',
      'Building reliable systems, one commit at a time.',
      'JavaScript & C++ across enterprise and open-source battlegrounds.',
      'CS undergrad with real-world production battle scars.',
    ],
  };
  /* ═══════════════════════════════════════════════════
     LOADING SCREEN
     ═══════════════════════════════════════════════════ */
  function initLoader() {
    const screen = document.getElementById('loading-screen');
    const barFill = document.getElementById('loader-bar-fill');
    const loaderText = document.getElementById('loader-text');
    const messages = [
      'INITIALIZING SYSTEMS...',
      'LOADING SKILL TREE...',
      'COMPILING QUEST LOG...',
      'SPAWNING PROJECTS...',
      'UNLOCKING ACHIEVEMENTS...',
      'READY.',
    ];
    let progress = 0;
    const interval = CONFIG.loadingDuration / messages.length;
    const loadTimer = setInterval(() => {
      progress++;
      const pct = Math.min((progress / messages.length) * 100, 100);
      barFill.style.width = pct + '%';
      if (progress - 1 < messages.length) {
        loaderText.textContent = messages[progress - 1];
      }
      if (progress >= messages.length) {
        clearInterval(loadTimer);
        setTimeout(() => {
          screen.classList.add('hidden');
          document.body.style.overflow = '';
          startAnimations();
        }, 400);
      }
    }, interval);
    document.body.style.overflow = 'hidden';
  }
  /* ═══════════════════════════════════════════════════
     TYPING ANIMATION
     ═══════════════════════════════════════════════════ */
  function initTypingAnimation() {
    const el = document.getElementById('hero-tagline');
    if (!el) return;
    let lineIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let currentText = '';
    // Create cursor element
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    cursor.textContent = '';
    el.appendChild(cursor);
    function type() {
      const fullText = CONFIG.taglines[lineIndex];
      if (!isDeleting) {
        currentText = fullText.substring(0, charIndex + 1);
        charIndex++;
      } else {
        currentText = fullText.substring(0, charIndex - 1);
        charIndex--;
      }
      el.textContent = currentText;
      el.appendChild(cursor);
      let speed = CONFIG.typingSpeed;
      if (!isDeleting && charIndex === fullText.length) {
        speed = CONFIG.typingPause;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        lineIndex = (lineIndex + 1) % CONFIG.taglines.length;
        speed = 400;
      } else if (isDeleting) {
        speed = 30;
      }
      setTimeout(type, speed);
    }
    type();
  }
  /* ═══════════════════════════════════════════════════
     XP BAR & SCROLL PROGRESS
     ═══════════════════════════════════════════════════ */
  function initXPBar() {
    const xpBar = document.getElementById('xp-bar');
    const xpText = document.getElementById('xp-text');
    function updateXP() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      xpBar.style.setProperty('--xp-progress', progress + '%');
      // Update level text
      let currentLevel = CONFIG.xpLevels[0].label;
      for (const level of CONFIG.xpLevels) {
        if (progress >= level.threshold) {
          currentLevel = level.label;
        }
      }
      xpText.textContent = currentLevel;
    }
    window.addEventListener('scroll', updateXP, { passive: true });
    updateXP();
  }
  /* ═══════════════════════════════════════════════════
     SIDE NAVIGATION
     ═══════════════════════════════════════════════════ */
  function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');
    const mobileToggle = document.getElementById('mobile-nav-toggle');
    const sideNav = document.getElementById('side-nav');
    // Click to scroll
    navItems.forEach((item) => {
      item.addEventListener('click', () => {
        const targetId = item.dataset.target;
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
        // Close mobile nav
        if (sideNav.classList.contains('mobile-open')) {
          sideNav.classList.remove('mobile-open');
          mobileToggle.classList.remove('active');
        }
      });
    });
    // Scroll spy
    function updateActiveNav() {
      let currentSection = 'hero';
      const scrollPos = window.scrollY + window.innerHeight / 3;
      sections.forEach((section) => {
        if (scrollPos >= section.offsetTop) {
          currentSection = section.id;
        }
      });
      navItems.forEach((item) => {
        item.classList.toggle('active', item.dataset.target === currentSection);
      });
    }
    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();
    // Mobile toggle
    if (mobileToggle) {
      mobileToggle.addEventListener('click', () => {
        sideNav.classList.toggle('mobile-open');
        mobileToggle.classList.toggle('active');
      });
    }
  }
  /* ═══════════════════════════════════════════════════
     THEME TOGGLE
     ═══════════════════════════════════════════════════ */
  function initThemeToggle() {
    const toggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    // Check saved preference
    const saved = localStorage.getItem('portfolio-theme');
    if (saved) {
      html.setAttribute('data-theme', saved);
    }
    toggle.addEventListener('click', () => {
      const current = html.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('portfolio-theme', next);
    });
  }
  /* ═══════════════════════════════════════════════════
     SCROLL REVEAL
     ═══════════════════════════════════════════════════ */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal-item');
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      items.forEach((item) => item.classList.add('revealed'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    );
    items.forEach((item) => observer.observe(item));
  }
  /* ═══════════════════════════════════════════════════
     COUNTER ANIMATION (Hero Stats)
     ═══════════════════════════════════════════════════ */
  function initCounters() {
    const counters = document.querySelectorAll('.stat-value[data-count]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((counter) => observer.observe(counter));
  }
  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    const isDecimal = target % 1 !== 0;
    const duration = 1500;
    const start = performance.now();
    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = isDecimal ? current.toFixed(2) : Math.floor(current);
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = isDecimal ? target.toFixed(2) : target;
      }
    }
    requestAnimationFrame(update);
  }
  /* ═══════════════════════════════════════════════════
     SKILL BARS ANIMATION
     ═══════════════════════════════════════════════════ */
  function initSkillBars() {
    const bars = document.querySelectorAll('.bar-fill[data-width]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const width = entry.target.dataset.width;
            entry.target.style.setProperty('--fill-width', width + '%');
            entry.target.classList.add('animated');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    bars.forEach((bar) => observer.observe(bar));
  }
  /* ═══════════════════════════════════════════════════
     SKILL NODES — Level bars & Filter & Popup
     ═══════════════════════════════════════════════════ */
  function initSkillNodes() {
    const nodes = document.querySelectorAll('.skill-node');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const popup = document.getElementById('skill-popup');
    const popupIcon = document.getElementById('popup-icon');
    const popupName = document.getElementById('popup-name');
    const popupBar = document.getElementById('popup-bar');
    const popupLevel = document.getElementById('popup-level');
    const popupClose = document.querySelector('.skill-popup-close');
    // Animate skill level bars on scroll
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const levelEl = entry.target.querySelector('.skill-level');
            if (levelEl) {
              const level = levelEl.dataset.level;
              levelEl.style.setProperty('--skill-level', level + '%');
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    nodes.forEach((node) => observer.observe(node));
    // Filter
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        const filter = btn.dataset.filter;
        nodes.forEach((node) => {
          if (filter === 'all' || node.dataset.category === filter) {
            node.classList.remove('hidden-node');
          } else {
            node.classList.add('hidden-node');
          }
        });
      });
    });
    // Popup on click
    function openPopup(node) {
      const icon = node.querySelector('.skill-icon').textContent;
      const name = node.querySelector('.skill-name').textContent;
      const levelEl = node.querySelector('.skill-level');
      const level = levelEl ? levelEl.dataset.level : 0;
      popupIcon.textContent = icon;
      popupName.textContent = name;
      popupLevel.textContent = 'Proficiency: ' + level + '%';
      popup.classList.add('visible');
      popup.setAttribute('aria-hidden', 'false');
      setTimeout(() => {
        popupBar.style.width = level + '%';
      }, 100);
    }
    function closePopup() {
      popup.classList.remove('visible');
      popup.setAttribute('aria-hidden', 'true');
      popupBar.style.width = '0%';
    }
    nodes.forEach((node) => {
      node.addEventListener('click', () => openPopup(node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPopup(node);
        }
      });
    });
    if (popupClose) popupClose.addEventListener('click', closePopup);
    popup.addEventListener('click', (e) => {
      if (e.target === popup) closePopup();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && popup.classList.contains('visible')) closePopup();
    });
  }
  /* ═══════════════════════════════════════════════════
     PROJECT CARD EXPANSION
     ═══════════════════════════════════════════════════ */
  function initProjectCards() {
    const cards = document.querySelectorAll('.project-card');
    cards.forEach((card) => {
      const front = card.querySelector('.project-card-front');
      const collapseBtn = card.querySelector('.project-collapse');
      function toggleExpand() {
        card.classList.toggle('expanded');
      }
      if (front) {
        front.addEventListener('click', toggleExpand);
      }
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !card.classList.contains('expanded')) {
          e.preventDefault();
          toggleExpand();
        }
      });
      if (collapseBtn) {
        collapseBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          card.classList.remove('expanded');
        });
      }
    });
  }
  /* ═══════════════════════════════════════════════════
     PARTICLE BACKGROUND
     ═══════════════════════════════════════════════════ */
  function initParticles() {
    // Skip if reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;
    let width, height;
    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    function createParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
      };
    }
    function init() {
      resize();
      particles = [];
      for (let i = 0; i < CONFIG.particleCount; i++) {
        particles.push(createParticle());
      }
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const color = isDark ? '0, 240, 255' : '0, 136, 204';
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        // Wrap around
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${p.opacity})`;
        ctx.fill();
      });
      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${color}, ${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animationId = requestAnimationFrame(draw);
    }
    window.addEventListener('resize', () => {
      resize();
    });
    init();
    draw();
  }
  /* ═══════════════════════════════════════════════════
     SMOOTH ANCHOR SCROLL
     ═══════════════════════════════════════════════════ */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href').substring(1);
        const target = document.getElementById(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }
  /* ═══════════════════════════════════════════════════
     START ALL POST-LOAD ANIMATIONS
     ═══════════════════════════════════════════════════ */
  function startAnimations() {
    initTypingAnimation();
    initScrollReveal();
    initCounters();
    initSkillBars();
    initSkillNodes();
    initProjectCards();
    initParticles();
  }
  /* ═══════════════════════════════════════════════════
     INITIALIZATION
     ═══════════════════════════════════════════════════ */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initXPBar();
    initNavigation();
    initThemeToggle();
    initSmoothScroll();
  });
})();
