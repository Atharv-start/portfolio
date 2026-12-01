(function () {
  "use strict";
  /* ─── CONFIGURATION ─── */
  const CONFIG = {
    loadingDuration: 2200,
    typingSpeed: 55,
    typingPause: 1800,
    particleCount: 50,
    xpLevels: [
      { threshold: 0, label: "LVL 1 — Explorer" },
      { threshold: 15, label: "LVL 2 — Apprentice" },
      { threshold: 35, label: "LVL 3 — Developer" },
      { threshold: 55, label: "LVL 4 — Architect" },
      { threshold: 75, label: "LVL 5 — Veteran" },
      { threshold: 90, label: "LVL MAX — Legend" },
    ],
    taglines: [
      "Full-Stack Developer · Systems Integrator · Open-Source Contributor",
      "Building reliable systems, one commit at a time.",
      "JavaScript & C++ across enterprise and open-source battlegrounds.",
      "CS undergrad with real-world production battle scars.",
    ],
  };
  /* ═══════════════════════════════════════════════════
     LOADING SCREEN
     ═══════════════════════════════════════════════════ */
  function initLoader() {
    const screen = document.getElementById("loading-screen");
    const barFill = document.getElementById("loader-bar-fill");
    const loaderText = document.getElementById("loader-text");
    const messages = [
      "INITIALIZING SYSTEMS...",
      "LOADING SKILL TREE...",
      "COMPILING QUEST LOG...",
      "SPAWNING PROJECTS...",
      "UNLOCKING ACHIEVEMENTS...",
      "READY.",
    ];
    let progress = 0;
    const interval = CONFIG.loadingDuration / messages.length;
    const loadTimer = setInterval(() => {
      progress++;
      const pct = Math.min((progress / messages.length) * 100, 100);
      barFill.style.width = pct + "%";
      if (progress - 1 < messages.length) {
        loaderText.textContent = messages[progress - 1];
      }
      if (progress >= messages.length) {
        clearInterval(loadTimer);
        setTimeout(() => {
          screen.classList.add("hidden");
          document.body.style.overflow = "";
          startAnimations();
        }, 400);
      }
    }, interval);
    document.body.style.overflow = "hidden";
  }
  /* ═══════════════════════════════════════════════════
     TYPING ANIMATION
     ═══════════════════════════════════════════════════ */
  function initTypingAnimation() {
    const el = document.getElementById("hero-tagline");
    if (!el) return;
    let lineIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let currentText = "";
    // Create cursor element
    const cursor = document.createElement("span");
    cursor.className = "cursor";
    cursor.textContent = "";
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
    const xpBar = document.getElementById("xp-bar");
    const xpText = document.getElementById("xp-text");
    function updateXP() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      xpBar.style.setProperty("--xp-progress", progress + "%");
      // Update level text
      let currentLevel = CONFIG.xpLevels[0].label;
      for (const level of CONFIG.xpLevels) {
        if (progress >= level.threshold) {
          currentLevel = level.label;
        }
      }
      xpText.textContent = currentLevel;
    }
    window.addEventListener("scroll", updateXP, { passive: true });
    updateXP();
  }
  /* ═══════════════════════════════════════════════════
     SIDE NAVIGATION
     ═══════════════════════════════════════════════════ */
  function initNavigation() {
    const navItems = document.querySelectorAll(".nav-item");
    const sections = document.querySelectorAll(".section");
    const mobileToggle = document.getElementById("mobile-nav-toggle");
    const sideNav = document.getElementById("side-nav");
    // Click to scroll
    navItems.forEach((item) => {
      item.addEventListener("click", () => {
        const targetId = item.dataset.target;
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
        // Close mobile nav
        if (sideNav.classList.contains("mobile-open")) {
          sideNav.classList.remove("mobile-open");
          mobileToggle.classList.remove("active");
        }
      });
    });
    // Scroll spy
    function updateActiveNav() {
      let currentSection = "hero";
      const scrollPos = window.scrollY + window.innerHeight / 3;
      sections.forEach((section) => {
        if (scrollPos >= section.offsetTop) {
          currentSection = section.id;
        }
      });
      navItems.forEach((item) => {
        item.classList.toggle("active", item.dataset.target === currentSection);
      });
    }
    window.addEventListener("scroll", updateActiveNav, { passive: true });
    updateActiveNav();
    // Mobile toggle
    if (mobileToggle) {
      mobileToggle.addEventListener("click", () => {
        sideNav.classList.toggle("mobile-open");
        mobileToggle.classList.toggle("active");
      });
    }
  }
  /* ═══════════════════════════════════════════════════
     THEME TOGGLE
     ═══════════════════════════════════════════════════ */
  function initThemeToggle() {
    const toggle = document.getElementById("theme-toggle");
    const html = document.documentElement;
    // Check saved preference
    const saved = localStorage.getItem("portfolio-theme");
    if (saved) {
      html.setAttribute("data-theme", saved);
    }
    toggle.addEventListener("click", () => {
      const current = html.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      localStorage.setItem("portfolio-theme", next);
    });
  }
  /* ═══════════════════════════════════════════════════
     SCROLL REVEAL
     ═══════════════════════════════════════════════════ */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal-item");
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) {
      items.forEach((item) => item.classList.add("revealed"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -50px 0px" },
    );
    items.forEach((item) => observer.observe(item));
  }
  /* ═══════════════════════════════════════════════════
     COUNTER ANIMATION (Hero Stats)
     ═══════════════════════════════════════════════════ */
  function initCounters() {
    const counters = document.querySelectorAll(".stat-value[data-count], .hud-value[data-count]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 },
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
    const bars = document.querySelectorAll(".bar-fill[data-width]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const width = entry.target.dataset.width;
            entry.target.style.setProperty("--fill-width", width + "%");
            entry.target.classList.add("animated");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 },
    );
    bars.forEach((bar) => observer.observe(bar));
  }
  /* ═══════════════════════════════════════════════════
     SKILL NODES — Level bars & Filter & Popup
     ═══════════════════════════════════════════════════ */
  function initSkillNodes() {
    const nodes = document.querySelectorAll(".skill-node");
    const filterBtns = document.querySelectorAll(".filter-btn");
    const popup = document.getElementById("skill-popup");
    const popupIcon = document.getElementById("popup-icon");
    const popupName = document.getElementById("popup-name");
    const popupBar = document.getElementById("popup-bar");
    const popupLevel = document.getElementById("popup-level");
    const popupClose = document.querySelector(".skill-popup-close");
    // Animate skill level bars on scroll
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const levelEl = entry.target.querySelector(".skill-level");
            if (levelEl) {
              const level = levelEl.dataset.level;
              levelEl.style.setProperty("--skill-level", level + "%");
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    nodes.forEach((node) => observer.observe(node));
    // Filter
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        const filter = btn.dataset.filter;
        nodes.forEach((node) => {
          if (filter === "all" || node.dataset.category === filter) {
            node.classList.remove("hidden-node");
          } else {
            node.classList.add("hidden-node");
          }
        });
      });
    });
    // Popup on click
    function openPopup(node) {
      const icon = node.querySelector(".skill-icon").textContent;
      const name = node.querySelector(".skill-name").textContent;
      const levelEl = node.querySelector(".skill-level");
      const level = levelEl ? levelEl.dataset.level : 0;
      popupIcon.textContent = icon;
      popupName.textContent = name;
      popupLevel.textContent = "Proficiency: " + level + "%";
      popup.classList.add("visible");
      popup.setAttribute("aria-hidden", "false");
      setTimeout(() => {
        popupBar.style.width = level + "%";
      }, 100);
    }
    function closePopup() {
      popup.classList.remove("visible");
      popup.setAttribute("aria-hidden", "true");
      popupBar.style.width = "0%";
    }
    nodes.forEach((node) => {
      node.addEventListener("click", () => openPopup(node));
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPopup(node);
        }
      });
    });
    if (popupClose) popupClose.addEventListener("click", closePopup);
    popup.addEventListener("click", (e) => {
      if (e.target === popup) closePopup();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && popup.classList.contains("visible"))
        closePopup();
    });
  }
  /* ═══════════════════════════════════════════════════
     PROJECT CARD EXPANSION
     ═══════════════════════════════════════════════════ */
  function initProjectCards() {
    const cards = document.querySelectorAll(".project-card");
    cards.forEach((card) => {
      const front = card.querySelector(".project-card-front");
      const collapseBtn = card.querySelector(".project-collapse");
      function toggleExpand() {
        card.classList.toggle("expanded");
      }
      if (front) {
        front.addEventListener("click", toggleExpand);
      }
      card.addEventListener("keydown", (e) => {
        if (
          (e.key === "Enter" || e.key === " ") &&
          !card.classList.contains("expanded")
        ) {
          e.preventDefault();
          toggleExpand();
        }
      });
      if (collapseBtn) {
        collapseBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          card.classList.remove("expanded");
        });
      }
    });
  }
  /* ═══════════════════════════════════════════════════
     PARTICLE BACKGROUND
     ═══════════════════════════════════════════════════ */
  function initParticles() {
    // Skip if reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.getElementById("particles-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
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
      const isDark =
        document.documentElement.getAttribute("data-theme") !== "light";
      const color = isDark ? "0, 240, 255" : "0, 136, 204";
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
    window.addEventListener("resize", () => {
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
      anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href").substring(1);
        const target = document.getElementById(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth" });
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
    initBugGame();
  }
  /* ═══════════════════════════════════════════════════
     INITIALIZATION
     ═══════════════════════════════════════════════════ */
  document.addEventListener("DOMContentLoaded", () => {
    initLoader();
    initXPBar();
    initNavigation();
    initThemeToggle();
    initSmoothScroll();
  });
  /* ═══════════════════════════════════════════════════
     BUG SQUASHER — Terminal game
     Replaces the hero description + HUD stats strip.
     Grid: 26 cols × 9 rows of monospace chars.
     Player (@) squashes rogue processes (*%$#).
     Bugs chase the player; overflow = game over.
     ═══════════════════════════════════════════════════ */
  function initBugGame() {
    const COLS = 26, ROWS = 9;
    const screenEl = document.getElementById("tg-screen");
    const killsEl  = document.getElementById("tg-kills");
    const msgEl    = document.getElementById("tg-msg");
    const pwrEl    = document.getElementById("tg-pwr");
    const gameEl   = document.getElementById("term-game");
    if (!screenEl || !gameEl) return;

    /* ── constants ── */
    const EMPTY     = "\u00B7"; // middle dot ·
    const PLAYER    = "@";
    const SQUASH    = "\u2717"; // ✗
    const BUG_POOL  = ["*", "%", "$", "#", "&"];
    const MAX_BUGS  = 7;
    const WIN_KILLS = 15;
    const PWR_CHARS = ["\u2588\u2588\u2588", "\u2588\u2588\u2591", "\u2588\u2591\u2591", "\u2591\u2591\u2591"];
    /* directions for idle wandering animation */
    const DIRS = [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];

    /* ── state ── */
    let phase      = "idle";   // idle | playing | dead | win
    let player     = { x: Math.floor(COLS/2), y: Math.floor(ROWS/2) };
    let bugs       = [];
    let kills      = 0;
    let lives      = 3;
    let flash      = {};       // { "x,y": ticksRemaining }
    let bugLoop    = null;
    let spawnLoop  = null;
    let idleLoop   = null;
    let idleBugs   = [];

    /* ── helpers ── */
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    function key(x, y) { return x + "," + y; }
    function rnd(n) { return Math.floor(Math.random() * n); }
    function randDir() { return DIRS[rnd(DIRS.length)]; }

    function buildGrid() {
      const g = [];
      for (let r = 0; r < ROWS; r++) g.push(Array(COLS).fill(EMPTY));
      return g;
    }

    function renderGrid(g) {
      let out = "";
      for (let r = 0; r < ROWS; r++) {
        out += g[r].join(" ") + "\n";
      }
      screenEl.textContent = out;
    }

    /* ── idle screen: a handful of wandering dots ── */
    function idleScene() {
      // init a few drifting chars
      idleBugs = [];
      const labels = ["@","*","*","%","$"];
      labels.forEach((ch, i) => {
        idleBugs.push({ x: rnd(COLS), y: rnd(ROWS), ch, dx: 0, dy: 0, t: 0 });
      });
      if (idleLoop) clearInterval(idleLoop);
      idleLoop = setInterval(() => {
        if (phase !== "idle") { clearInterval(idleLoop); return; }
        const g = buildGrid();
        idleBugs.forEach(b => {
          b.t++;
          if (b.t % 4 === 0) {
            const d = randDir();
            b.x = clamp(b.x + d.x, 0, COLS - 1);
            b.y = clamp(b.y + d.y, 0, ROWS - 1);
          }
          g[b.y][b.x] = b.ch;
        });
        // centre prompt
        const prompt = "[ CLICK TO HUNT BUGS ]";
        const px = Math.floor((COLS - prompt.length / 2 - 1) / 2);
        const py = Math.floor(ROWS / 2);
        if (py >= 0 && py < ROWS) {
          for (let i = 0; i < prompt.length && px + Math.floor(i/2) < COLS; i += 2) {
            const col = px + Math.floor(i/2);
            if (col >= 0 && col < COLS) g[py][col] = prompt[i] || " ";
          }
        }
        renderGrid(g);
      }, 200);
    }

    /* ── start a new game ── */
    function startGame() {
      phase  = "playing";
      kills  = 0;
      lives  = 3;
      bugs   = [];
      flash  = {};
      player = { x: Math.floor(COLS/2), y: Math.floor(ROWS/2) };
      if (idleLoop)  clearInterval(idleLoop);
      if (bugLoop)   clearInterval(bugLoop);
      if (spawnLoop) clearInterval(spawnLoop);

      killsEl.textContent = "0";
      pwrEl.textContent   = PWR_CHARS[0];
      msgEl.textContent   = "WASD / ARROWS — SQUASH PROCESSES";

      // seed 3 bugs off the edges
      for (let i = 0; i < 3; i++) spawnBug();

      // bug-movement tick
      bugLoop = setInterval(tick, 420);

      // bug-spawn tick
      spawnLoop = setInterval(() => {
        if (phase === "playing" && bugs.length < MAX_BUGS) spawnBug();
      }, 1600);

      render();
      gameEl.focus();
    }

    /* ── spawn one bug on a random edge cell ── */
    function spawnBug() {
      const edges = [];
      for (let x = 0; x < COLS; x++) {
        edges.push({ x, y: 0 }, { x, y: ROWS - 1 });
      }
      for (let y = 1; y < ROWS - 1; y++) {
        edges.push({ x: 0, y }, { x: COLS - 1, y });
      }
      const free = edges.filter(
        p => !(p.x === player.x && p.y === player.y) &&
             !bugs.find(b => b.x === p.x && b.y === p.y)
      );
      if (!free.length) return;
      const pos = free[rnd(free.length)];
      bugs.push({ x: pos.x, y: pos.y, ch: BUG_POOL[rnd(BUG_POOL.length)] });
    }

    /* ── game tick: move bugs ── */
    function tick() {
      if (phase !== "playing") return;

      bugs.forEach(bug => {
        const dx = player.x - bug.x;
        const dy = player.y - bug.y;
        let mx = 0, my = 0;
        if (Math.random() < 0.6) {
          if (Math.abs(dx) >= Math.abs(dy)) mx = dx > 0 ? 1 : -1;
          else                              my = dy > 0 ? 1 : -1;
        } else {
          const d = randDir(); mx = d.x; my = d.y;
        }
        const nx = clamp(bug.x + mx, 0, COLS - 1);
        const ny = clamp(bug.y + my, 0, ROWS - 1);
        const occupied = bugs.find(b => b !== bug && b.x === nx && b.y === ny);
        if (!occupied) { bug.x = nx; bug.y = ny; }
        // bug reaches player
        if (bug.x === player.x && bug.y === player.y) takeDamage(bug);
      });

      // decay flash cells
      Object.keys(flash).forEach(k => { flash[k]--; if (flash[k] <= 0) delete flash[k]; });

      render();
    }

    /* ── player takes a hit ── */
    function takeDamage(hitBug) {
      if (phase !== "playing") return;
      lives = Math.max(0, lives - 1);
      flash[key(player.x, player.y)] = 4;
      bugs = bugs.filter(b => b !== hitBug);
      pwrEl.textContent = PWR_CHARS[3 - lives];
      if (lives <= 0) { gameOver(); return; }
      msgEl.textContent = "BREACH! PWR:" + lives + "/3 — REGROUP!";
    }

    /* ── game over ── */
    function gameOver() {
      phase = "dead";
      clearInterval(bugLoop);
      clearInterval(spawnLoop);
      pwrEl.textContent   = PWR_CHARS[3];
      msgEl.textContent   = kills + " KILLS — SYSTEM FAIL — [R] RESTART";
      render();
    }

    /* ── win ── */
    function winGame() {
      phase = "win";
      clearInterval(bugLoop);
      clearInterval(spawnLoop);
      msgEl.textContent   = "ALL " + WIN_KILLS + " PROCESSES KILLED — [R] REPLAY";
      render();
    }

    /* ── move player ── */
    function movePlayer(dx, dy) {
      if (phase !== "playing") return;
      const nx = clamp(player.x + dx, 0, COLS - 1);
      const ny = clamp(player.y + dy, 0, ROWS - 1);
      const bi = bugs.findIndex(b => b.x === nx && b.y === ny);
      if (bi !== -1) {
        flash[key(nx, ny)] = 2;
        bugs.splice(bi, 1);
        kills++;
        killsEl.textContent = kills;
        msgEl.textContent = kills % 5 === 0
          ? "PID_" + (rnd(9000)+1000) + " TERMINATED ×" + kills
          : "WASD / ARROWS — SQUASH PROCESSES";
        if (kills >= WIN_KILLS) { winGame(); return; }
      }
      player.x = nx;
      player.y = ny;
      render();
    }

    /* ── render game grid ── */
    function render() {
      const g = buildGrid();
      bugs.forEach(bug => {
        const k = key(bug.x, bug.y);
        g[bug.y][bug.x] = flash[k] ? SQUASH : bug.ch;
      });
      // flash cells not overlapping a bug (squash residue)
      Object.keys(flash).forEach(k => {
        const [fx, fy] = k.split(",").map(Number);
        if (!bugs.find(b => b.x === fx && b.y === fy) && fy < ROWS && fx < COLS)
          g[fy][fx] = SQUASH;
      });
      // player — flicker if hit
      const pk = key(player.x, player.y);
      g[player.y][player.x] = flash[pk] ? "!" : PLAYER;
      renderGrid(g);
    }

    /* ── keyboard handler ── */
    const KEYMAP = {
      ArrowUp: [0,-1], w:[0,-1], W:[0,-1],
      ArrowDown:[0,1], s:[0,1], S:[0,1],
      ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],
      ArrowRight:[1,0],d:[1,0], D:[1,0],
    };
    function onKey(e) {
      if (phase === "idle") { startGame(); return; }
      if (phase === "dead" || phase === "win") {
        if (e.key === "r" || e.key === "R" || e.key === " " || e.key === "Enter") startGame();
        return;
      }
      const dir = KEYMAP[e.key];
      if (dir) { e.preventDefault(); movePlayer(dir[0], dir[1]); }
    }

    gameEl.addEventListener("keydown", onKey);
    gameEl.addEventListener("click",   () => {
      gameEl.focus();
      if (phase === "idle") startGame();
    });
    // also listen on document so arrows work without explicit focus on the widget
    document.addEventListener("keydown", e => {
      if (phase === "playing" && document.activeElement !== gameEl &&
          KEYMAP[e.key]) {
        e.preventDefault();
        movePlayer(KEYMAP[e.key][0], KEYMAP[e.key][1]);
      }
    });

    /* ── boot into idle scene ── */
    idleScene();
  }
})();

/* ═══════════════════════════════════════════════════
   HERO PHOTO ENCRYPTION / DECRYPTION REVEAL
   ═══════════════════════════════════════════════════ */
function initHeroPhotoEncryption() {
  const frame = document.getElementById("hero-photo-frame");
  const grid = document.getElementById("photo-cipher-grid");
  const tag = document.getElementById("photo-cipher-tag");
  if (!frame || !grid) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const HEX_CHUNKS = [
    "01", "A9", "F4", "7E", "10", "C2", "00", "9B",
    "D7", "3A", "11", "8F", "E1", "4C", "01", "B5",
  ];

  function renderCipherText() {
    const frag = document.createDocumentFragment();
    for (let row = 0; row < 15; row++) {
      let line = "";
      for (let col = 0; col < 10; col++) {
        line += HEX_CHUNKS[(Math.random() * HEX_CHUNKS.length) | 0] + " ";
      }
      if (row % 3 === 1) {
        const hot = document.createElement("span");
        hot.className = "cipher-hot";
        hot.textContent =
          HEX_CHUNKS[(Math.random() * HEX_CHUNKS.length) | 0] + " ";
        frag.appendChild(document.createTextNode(line.slice(0, 12)));
        frag.appendChild(hot);
        frag.appendChild(document.createTextNode(line.slice(15) + "\n"));
      } else {
        frag.appendChild(document.createTextNode(line + "\n"));
      }
    }
    grid.replaceChildren(frag);
  }

  let scrambleTimer = null;
  let resolveTimer = null;
  let lastTriggerAt = 0;
  let wasNear = false;

  function clearTimers() {
    if (scrambleTimer) {
      clearInterval(scrambleTimer);
      scrambleTimer = null;
    }
    if (resolveTimer) {
      clearTimeout(resolveTimer);
      resolveTimer = null;
    }
  }

  function triggerDecryptReveal() {
    if (prefersReducedMotion) return;
    const now = performance.now();
    if (now - lastTriggerAt < 900) return;
    lastTriggerAt = now;

    clearTimers();
    frame.classList.remove("is-decrypted");
    frame.classList.add("is-encrypting");
    renderCipherText();
    if (tag) tag.textContent = "HASH // 0x" + ((Math.random() * 0xffff) | 0).toString(16).toUpperCase().padStart(4, "0");

    let step = 0;
    scrambleTimer = setInterval(() => {
      step++;
      renderCipherText();
      if (tag && step === 2) {
        tag.textContent = "AES-256 // DECRYPTING";
      }
    }, 85);

    resolveTimer = setTimeout(() => {
      clearTimers();
      if (tag) tag.textContent = "KEY // VERIFIED";
      frame.classList.remove("is-encrypting");
      frame.classList.add("is-decrypted");
    }, 340);
  }

  frame.addEventListener("pointerenter", triggerDecryptReveal);
  frame.addEventListener("pointerdown", triggerDecryptReveal);
  frame.addEventListener("pointerleave", () => {
    clearTimers();
    frame.classList.remove("is-encrypting", "is-decrypted");
  });

  // Proximity trigger when cursor approaches within 65px of the frame
  document.addEventListener(
    "pointermove",
    (e) => {
      if (prefersReducedMotion) return;
      const rect = frame.getBoundingClientRect();
      const pad = 65;
      const near =
        e.clientX >= rect.left - pad &&
        e.clientX <= rect.right + pad &&
        e.clientY >= rect.top - pad &&
        e.clientY <= rect.bottom + pad;
      if (near && !wasNear) {
        triggerDecryptReveal();
      } else if (!near && wasNear) {
        clearTimers();
        frame.classList.remove("is-encrypting", "is-decrypted");
      }
      wasNear = near;
    },
    { passive: true }
  );
}

/* ═══════════════════════════════════════════════════
   CYBER CAT AI & PARALLAX ENGINE
   ═══════════════════════════════════════════════════ */
function initGameEnvironment() {
  const cat = document.getElementById("cyber-cat");
  if (!cat) return;

  const tiltEl = cat.querySelector(".cat-tilt");
  const emoteEl = document.getElementById("cat-emote");
  const rocketLayer = document.getElementById("rocket-parallax-layer");
  const scorePlay = document.getElementById("score-play");
  const catStatus = document.getElementById("cat-status");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const getPadX = () => (window.innerWidth <= 768 ? 32 : 44);
  const getPadY = () => (window.innerWidth <= 768 ? 42 : 52);

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  const EMOTE_SVG = {
    love: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4L12 2z"/></svg>',
    curious: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M9.5 9a2.8 2.8 0 0 1 5.4 1c0 1.8-2.4 2.4-2.4 4"/><circle cx="12.5" cy="18" r="1" fill="currentColor" stroke="none"/></svg>',
  };

  let activeEmote = "";
  function setEmote(type) {
    if (!emoteEl || activeEmote === type) return;
    activeEmote = type;
    emoteEl.classList.remove(
      "visible",
      "emote-love",
      "emote-sparkle",
      "emote-curious",
      "emote-zzz"
    );
    if (!type) {
      emoteEl.replaceChildren();
      return;
    }
    if (type === "zzz") {
      emoteEl.textContent = "Zzz";
      emoteEl.classList.add("visible", "emote-zzz");
      return;
    }
    const markup = EMOTE_SVG[type];
    if (markup) {
      emoteEl.innerHTML = markup;
      emoteEl.classList.add("visible", `emote-${type}`);
    }
  }

  const state = {
    x: clamp(window.innerWidth - 110, 60, window.innerWidth - 60),
    y: clamp(window.innerHeight - 76, 70, window.innerHeight - 54),
    vx: 0,
    vy: 0,
    mode: "prowling", // prowling, curious, loving, playing, sleeping, fleeing
    idleTimer: 0,
    playfulness: 0,
    hasPointer: false,
    hoveringInteractive: false,
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight / 2,
    lastMouseX: window.innerWidth / 2,
    lastMouseY: window.innerHeight / 2,
    pointerSpeed: 0,
    wanderX: clamp(window.innerWidth * 0.72, 80, window.innerWidth - 80),
    wanderY: window.innerHeight - 72,
    wanderCooldown: 2.2,
    facing: 1,
    tiltX: 0,
    tiltY: 0,
    tiltZ: 0,
    bobPhase: 0,
    playPulseUntil: 0,
    curiousUntil: 0,
  };

  function setStatus(mode, label) {
    if (state.mode !== mode) {
      state.mode = mode;
      cat.classList.remove(
        "prowling",
        "curious",
        "loving",
        "playing",
        "sleeping",
        "fleeing"
      );
      cat.classList.add(mode);
    }
    if (catStatus && catStatus.textContent !== label) {
      catStatus.textContent = label;
    }
  }

  function triggerRocketLaunch() {
    setStatus("fleeing", "Zoomies!");
    setEmote("sparkle");
    document.body.classList.add("rocket-launching");

    setTimeout(() => {
      document.body.classList.remove("rocket-launching");
      state.playfulness = 0;
      if (scorePlay) scorePlay.textContent = "0";
      state.x = clamp(window.innerWidth - 110, 60, window.innerWidth - 60);
      state.y = clamp(window.innerHeight - 76, 70, window.innerHeight - 54);
      state.vx = 0;
      state.vy = 0;
      setStatus("prowling", "Prowling");
      setEmote("");
    }, 3200);
  }

  const INTERACTIVE_SELECTOR =
    "a, button, .btn, .project-card, .achievement-card, .skill-node, .hero-photo-frame";

  // Passive pointer tracking (cat never blocks clicks)
  document.addEventListener(
    "pointermove",
    (e) => {
      const dx = e.clientX - state.lastMouseX;
      const dy = e.clientY - state.lastMouseY;
      state.pointerSpeed = Math.hypot(dx, dy);
      state.lastMouseX = state.mouseX;
      state.lastMouseY = state.mouseY;
      state.mouseX = e.clientX;
      state.mouseY = e.clientY;
      state.hasPointer = true;
      state.idleTimer = 0;
      state.hoveringInteractive = Boolean(
        e.target && e.target.closest && e.target.closest(INTERACTIVE_SELECTOR)
      );
      if (state.pointerSpeed > 26) {
        state.curiousUntil = performance.now() + 900;
      }

      if (rocketLayer && state.mode !== "fleeing" && !prefersReducedMotion) {
        const xOffset = (e.clientX / window.innerWidth - 0.5) * 36;
        const yOffset = (e.clientY / window.innerHeight - 0.5) * 36;
        rocketLayer.style.transform = `translate3d(${-xOffset.toFixed(1)}px, ${-yOffset.toFixed(1)}px, 0)`;
      }
    },
    { passive: true }
  );

  // Non-blocking Easter-egg pet reaction on click near the cat
  document.addEventListener("pointerdown", (e) => {
    if (state.mode === "fleeing") return;
    if (
      e.target &&
      e.target.closest &&
      e.target.closest(
        "a, button, input, textarea, select, [role='button'], .term-game, .skill-node, .project-card"
      )
    ) {
      return;
    }
    const dist = Math.hypot(e.clientX - state.x, e.clientY - state.y);
    if (dist < 68) {
      state.idleTimer = 0;
      state.playfulness += 10;
      if (scorePlay) scorePlay.textContent = String(state.playfulness);

      if (state.playfulness > 50) {
        triggerRocketLaunch();
      } else {
        state.playPulseUntil = performance.now() + 2000;
        state.vy -= 170;
        setStatus("playing", "Purring!");
        setEmote("sparkle");
      }
    }
  });

  window.addEventListener("resize", () => {
    const padX = getPadX();
    const padY = getPadY();
    state.x = clamp(state.x, padX, window.innerWidth - padX);
    state.y = clamp(state.y, padY, window.innerHeight - padY);
  });

  if (prefersReducedMotion) {
    cat.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`;
    setStatus("prowling", "Chilling");
    return;
  }

  let lastTime = performance.now();

  function animateCat(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    state.idleTimer += dt;
    state.bobPhase += dt * 3.4;

    const padX = getPadX();
    const padY = getPadY();

    // Determine behavioral mode + dynamic emote
    if (state.mode !== "fleeing") {
      if (state.idleTimer > 8.5) {
        setStatus("sleeping", "Sleeping Zzz...");
        setEmote("zzz");
      } else if (now < state.playPulseUntil) {
        setStatus("playing", "Purring!");
        setEmote("sparkle");
      } else if (state.hoveringInteractive && state.idleTimer < 3.5) {
        setStatus("loving", "Admiring");
        setEmote("love");
      } else if (state.hasPointer && now < state.curiousUntil) {
        setStatus("curious", "Curious");
        setEmote("curious");
      } else if (state.hasPointer && state.idleTimer < 3.5) {
        setStatus("curious", "Following");
        setEmote("");
      } else {
        setStatus("prowling", "Prowling");
        setEmote("");
      }
    }

    state.pointerSpeed *= Math.pow(0.08, dt);

    // Choose target based on mode
    let targetX = state.x;
    let targetY = state.y;
    let stiffness = 18;
    let damping = 7.5;

    if (state.mode === "fleeing") {
      targetX =
        state.x > window.innerWidth / 2
          ? window.innerWidth + 120
          : -120;
      targetY = window.innerHeight - padY;
      stiffness = 38;
      damping = 6;
    } else if (state.mode === "sleeping") {
      stiffness = 6;
      damping = 9;
    } else if (state.hasPointer && state.idleTimer < 3.5) {
      // Compact companion offset beside & slightly below cursor
      const sideOffset = state.mouseX > window.innerWidth * 0.68 ? -62 : 62;
      targetX = clamp(state.mouseX + sideOffset, padX, window.innerWidth - padX);
      targetY = clamp(state.mouseY + 38, padY + 22, window.innerHeight - padY);
      stiffness = state.mode === "playing" ? 28 : 17;
      damping = 7.8;
    } else {
      state.wanderCooldown -= dt;
      if (state.wanderCooldown <= 0) {
        state.wanderCooldown = 2.4 + Math.random() * 2.6;
        state.wanderX = clamp(
          padX + Math.random() * (window.innerWidth - padX * 2),
          padX,
          window.innerWidth - padX
        );
        state.wanderY = clamp(
          window.innerHeight - padY - Math.random() * 90,
          padY,
          window.innerHeight - padY
        );
      }
      targetX = state.wanderX;
      targetY = state.wanderY;
      stiffness = 6.5;
      damping = 6.2;
    }

    // Spring-damper physics integration
    const ax = (targetX - state.x) * stiffness - state.vx * damping;
    const ay = (targetY - state.y) * stiffness - state.vy * damping;
    state.vx += ax * dt;
    state.vy += ay * dt;
    state.x += state.vx * dt;
    state.y += state.vy * dt;

    if (state.mode !== "fleeing") {
      state.x = clamp(state.x, padX, window.innerWidth - padX);
      state.y = clamp(state.y, padY, window.innerHeight - padY);
    }

    // Cursor-responsive 3D parallax tilt + directional facing
    const lookDx = state.hasPointer ? state.mouseX - state.x : state.vx;
    const lookDy = state.hasPointer ? state.mouseY - state.y : state.vy;

    if (Math.abs(lookDx) > 14) {
      const targetFacing = lookDx < 0 ? -1 : 1;
      state.facing += (targetFacing - state.facing) * Math.min(1, dt * 10);
    }
    const facingSign = state.facing >= 0 ? 1 : -1;

    const normX = clamp(lookDx / 260, -1, 1);
    const normY = clamp(lookDy / 260, -1, 1);
    const velLean = clamp(state.vx / 420, -1, 1);

    const targetTiltY = state.mode === "sleeping" ? 0 : normX * 16;
    const targetTiltX = state.mode === "sleeping" ? 6 : -normY * 12;
    const targetTiltZ =
      state.mode === "sleeping"
        ? 4
        : velLean * 8 + normX * 4;

    const tiltBlend = Math.min(1, dt * 12);
    state.tiltX += (targetTiltX - state.tiltX) * tiltBlend;
    state.tiltY += (targetTiltY - state.tiltY) * tiltBlend;
    state.tiltZ += (targetTiltZ - state.tiltZ) * tiltBlend;

    const speedNorm = Math.min(1, Math.hypot(state.vx, state.vy) / 260);
    const bobY =
      state.mode === "sleeping"
        ? Math.sin(state.bobPhase * 0.45) * 1.2
        : Math.sin(state.bobPhase) * (1.8 + speedNorm * 3.6);
    const breathScale =
      state.mode === "sleeping"
        ? 1 + Math.sin(state.bobPhase * 0.5) * 0.015
        : 1 + speedNorm * 0.04;

    // GPU-composited transforms only
    cat.style.transform = `translate3d(${state.x.toFixed(2)}px, ${(
      state.y + bobY
    ).toFixed(2)}px, 0)`;

    if (tiltEl) {
      tiltEl.style.transform = `perspective(520px) rotateX(${state.tiltX.toFixed(
        2
      )}deg) rotateY(${state.tiltY.toFixed(2)}deg) rotateZ(${state.tiltZ.toFixed(
        2
      )}deg) scaleX(${facingSign}) scale(${breathScale.toFixed(3)})`;
    }

    requestAnimationFrame(animateCat);
  }

  requestAnimationFrame(animateCat);
}

document.addEventListener("DOMContentLoaded", function () {
  initHeroPhotoEncryption();
  initGameEnvironment();
});
