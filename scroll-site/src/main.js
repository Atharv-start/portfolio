/**
 * ═══════════════════════════════════════════════════════════════
 *  SCROLL-DRIVEN ANIMATIONS — main.js
 *  Engine: anime.js v3.2.x
 *
 *  Architecture:
 *    1. ScrollEngine     — RAF-based scroll tracker with direction
 *    2. ProgressBar      — scroll percentage top-bar
 *    3. ParallaxEngine   — continuous scroll-linked layer transforms
 *    4. SectionObserver  — IntersectionObserver-based section state
 *    5. Section Animators (hero, about, skills, work, testimonials, contact)
 *    6. CounterEngine    — number count-up animations
 *    7. Utilities        — text splitter, arc path generator
 *
 *  Customization guide:
 *    • Change easing: replace string like "easeOutExpo" with
 *      "easeOutElastic(1, 0.5)" or "spring(1, 80, 10, 0)"
 *    • Change duration: search `duration:` and adjust ms values
 *    • Change trigger threshold: SECTION_THRESHOLD constant
 *    • Change parallax speeds: PARALLAX_SPEEDS object
 * ═══════════════════════════════════════════════════════════════
 */

import anime from 'animejs/lib/anime.es.js';

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS — edit these to tune the entire experience
═══════════════════════════════════════════════════════════════ */

// Fraction of section height that must be visible to trigger in-animation
const SECTION_THRESHOLD = 0.28;

// Speed multipliers for parallax layers (lower = slower, more "far away")
const PARALLAX_SPEEDS = {
  slow:   0.10,   // background orbs
  mid:    0.25,   // grid lines
  fast:   0.50,   // floating shapes
  hero:   0.38,   // hero content moves up as user scrolls past
};

// Animation durations (ms) — scale up for slower/grander feel
const DUR = {
  xs:   300,
  sm:   500,
  md:   700,
  lg:   900,
  xl:  1200,
};

// Easing presets
// Customize these to change the "feel" of every animation
const EASE = {
  outExpo:    'easeOutExpo',
  outQuart:   'easeOutQuart',
  outBack:    'easeOutBack(1.3)',
  outElastic: 'easeOutElastic(1, 0.55)',
  inOutQuart: 'easeInOutQuart',
  spring:     'spring(1, 100, 12, 0)',  // mass, stiffness, damping, velocity
};

/* ═══════════════════════════════════════════════════════════════
   ACCESSIBILITY — prefers-reduced-motion
   If user requests reduced motion, skip all animations and
   immediately show everything at full opacity.
═══════════════════════════════════════════════════════════════ */
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function applyReducedMotion() {
  // Add a class that CSS uses to override hidden states
  document.querySelectorAll('.anim-hidden').forEach(el => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
  console.log('[AnimEngine] Reduced motion mode: all animations skipped.');
}

/* ═══════════════════════════════════════════════════════════════
   UTILITY: TEXT SPLITTER
   Wraps each character in a <span class="char"> for per-letter
   animation. Preserves spaces as non-breaking space.
═══════════════════════════════════════════════════════════════ */
function splitTextIntoChars() {
  document.querySelectorAll('.split-chars').forEach(el => {
    const rawText = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', rawText); // preserve accessibility
    [...rawText].forEach(char => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = char === ' ' ? '\u00A0' : char;
      if (char === ' ') span.style.marginRight = '0.25em';
      el.appendChild(span);
    });
  });
}

/* ═══════════════════════════════════════════════════════════════
   UTILITY: ARC/ORBITAL PATH KEYFRAME GENERATOR
   Creates keyframes that simulate a curved (arc) entry trajectory.
   The element moves along a sine-wave-influenced path from
   (fromX, fromY) to (0, 0), making it appear to orbit into place.

   Parameters:
     fromX, fromY  — starting offset in pixels
     arcHeight     — how high/deep the arc dips (negative = upward arc)
     steps         — keyframe resolution (more = smoother curve)
═══════════════════════════════════════════════════════════════ */
function arcKeyframes(fromX, fromY, arcHeight = 60, steps = 8) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;

    // Ease-out cubic for position
    const eased = 1 - Math.pow(1 - t, 3);

    // Sine arc: peaks at t=0.5, then falls back to 0
    const arc = Math.sin(t * Math.PI) * arcHeight;

    return {
      translateX: fromX * (1 - eased),
      translateY: fromY * (1 - eased) + arc,
      opacity:    Math.min(1, t * 1.8),                // fade in first half
      scale:      0.45 + eased * 0.55,                 // grow in
      rotate:     (fromX > 0 ? 1 : -1) * 20 * (1 - eased), // slight spin
    };
  });
}

/* Origin offsets for each arc direction */
const ARC_ORIGINS = {
  'left':         { x: -400, y:    0, arc:  40 },
  'right':        { x:  400, y:    0, arc: -40 },
  'top':          { x:    0, y: -350, arc:  60 },
  'bottom':       { x:    0, y:  350, arc: -60 },
  'bottom-left':  { x: -300, y:  250, arc:  80 },
  'bottom-right': { x:  300, y:  250, arc: -80 },
  'top-left':     { x: -300, y: -250, arc:  60 },
  'top-right':    { x:  300, y: -250, arc: -60 },
};

/* ═══════════════════════════════════════════════════════════════
   SCROLL ENGINE
   Tracks scrollY, calculates direction, and runs RAF loop.
   Other systems subscribe via addListener().
═══════════════════════════════════════════════════════════════ */
const ScrollEngine = (() => {
  let scrollY      = 0;
  let lastScrollY  = 0;
  let direction    = 'down';
  let ticking      = false;
  const listeners  = [];

  function update() {
    scrollY     = window.scrollY;
    direction   = scrollY > lastScrollY ? 'down' : 'up';
    listeners.forEach(fn => fn({ scrollY, direction, lastScrollY }));
    lastScrollY = scrollY;
    ticking     = false;
  }

  function onScroll() {
    if (!ticking) {
      // requestAnimationFrame batches scroll events → smooth 60fps
      requestAnimationFrame(update);
      ticking = true;
    }
  }

  function init() {
    // passive:true → browser can optimize scroll performance
    window.addEventListener('scroll', onScroll, { passive: true });

    // Mobile: also watch touchmove for direction changes
    let touchStartY = 0;
    window.addEventListener('touchstart', e => {
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    window.addEventListener('touchmove', e => {
      direction = e.touches[0].clientY < touchStartY ? 'down' : 'up';
    }, { passive: true });

    // Run once immediately
    update();
  }

  function addListener(fn) { listeners.push(fn); }
  function getDirection()  { return direction; }
  function getScrollY()    { return scrollY; }

  return { init, addListener, getDirection, getScrollY };
})();

/* ═══════════════════════════════════════════════════════════════
   SCROLL PROGRESS BAR
   Reads total document height and sets the width of #progress-bar
   proportionally. Also highlights the active section dot.
═══════════════════════════════════════════════════════════════ */
function setupProgressBar() {
  const bar  = document.getElementById('progress-bar');
  const dots = document.querySelectorAll('.dot');
  const sectionEls = ['hero','about','skills','work','testimonials','contact']
    .map(id => document.getElementById(id));

  ScrollEngine.addListener(({ scrollY }) => {
    const totalH  = document.documentElement.scrollHeight - window.innerHeight;
    const pct     = totalH > 0 ? (scrollY / totalH) * 100 : 0;
    bar.style.width = `${Math.min(pct, 100)}%`;

    // Highlight the dot for whichever section is most in view
    let activeId = 'hero';
    sectionEls.forEach(sec => {
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.5) activeId = sec.id;
    });
    dots.forEach(dot => {
      dot.classList.toggle('active', dot.dataset.section === activeId);
    });
  });
}

/* ═══════════════════════════════════════════════════════════════
   PARALLAX ENGINE
   Moves hero background layers at different speeds tied directly
   to scrollY — no transitions, pure transform. Updated via RAF.
═══════════════════════════════════════════════════════════════ */
function setupParallax() {
  const heroSection  = document.getElementById('hero');
  const heroContent  = heroSection?.querySelector('.hero-content');
  const heroRings    = heroSection?.querySelector('.hero-rings');
  const layers       = heroSection?.querySelectorAll('.parallax-layer[data-speed]');

  ScrollEngine.addListener(({ scrollY }) => {
    if (!heroSection) return;

    const heroH   = heroSection.offsetHeight;
    const prog    = scrollY / heroH; // 0 → 1 as hero exits viewport
    const inHero  = scrollY < heroH;

    // Each layer moves at its own speed — "data-speed" from HTML
    if (layers) {
      layers.forEach(layer => {
        const speed = parseFloat(layer.dataset.speed) || 0.2;
        // will-change set in CSS — just update transform
        layer.style.transform = `translateY(${scrollY * speed}px)`;
      });
    }

    // Hero content: fades out and drifts up as hero exits
    if (heroContent && inHero) {
      const fade    = Math.max(0, 1 - prog * 1.6);
      const drift   = scrollY * PARALLAX_SPEEDS.hero;
      heroContent.style.opacity   = fade;
      heroContent.style.transform = `translateY(${drift}px)`;
    }

    // Counter-rotate rings slightly as scroll advances
    if (heroRings && inHero) {
      heroRings.style.transform = `translateY(-50%) rotate(${scrollY * 0.02}deg)`;
    }
  });
}

/* ═══════════════════════════════════════════════════════════════
   NAV — add .scrolled class after user passes hero
═══════════════════════════════════════════════════════════════ */
function setupNav() {
  const nav = document.getElementById('main-nav');
  ScrollEngine.addListener(({ scrollY }) => {
    nav?.classList.toggle('scrolled', scrollY > 80);
  });
}

/* ═══════════════════════════════════════════════════════════════
   SECTION OBSERVER
   Uses IntersectionObserver to track when sections enter/leave
   the viewport, then fires the correct in/out animation.
   Tracks "hasAnimated" per-section to avoid repeating entrance
   when barely scrolling; but DOES replay when re-entering from top.
═══════════════════════════════════════════════════════════════ */
function setupSectionObserver(sections) {
  /*
   * sections: Array of { id, animateIn, animateOut }
   * Each element gets a Map entry: { animated: bool, animation: Timeline | null }
   */
  const stateMap = new Map();

  sections.forEach(({ id, animateIn, animateOut }) => {
    const el = document.getElementById(id);
    if (!el) return;
    stateMap.set(id, { animated: false, currentAnim: null });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          const state = stateMap.get(id);
          const dir   = ScrollEngine.getDirection();

          if (entry.isIntersecting) {
            // Section entering viewport
            if (!state.animated || dir === 'down') {
              // Cancel any running exit animation first
              if (state.currentAnim) {
                state.currentAnim.pause();
              }
              // Play entrance animation
              const anim = animateIn();
              state.currentAnim = anim;
              state.animated    = true;
            }
          } else {
            // Section leaving viewport — reverse animate if scrolling back UP
            if (state.animated && dir === 'up') {
              if (state.currentAnim) {
                state.currentAnim.pause();
              }
              const anim = animateOut();
              state.currentAnim = anim;
              state.animated    = false;  // allow re-triggering when re-entering
            }
          }
        });
      },
      {
        // Trigger when SECTION_THRESHOLD of section is visible
        threshold: SECTION_THRESHOLD,
        // Negative rootMargin: don't trigger at very top/bottom edges
        rootMargin: '-5% 0px -5% 0px',
      }
    );

    observer.observe(el);
  });
}

/* ═══════════════════════════════════════════════════════════════
   COUNTER ENGINE
   Animates number elements (.orbit-number) from 0 to their
   data-count value with a custom tween using anime.js.
═══════════════════════════════════════════════════════════════ */
function animateCounters(scope = document) {
  scope.querySelectorAll('.orbit-number[data-count]').forEach(el => {
    const target   = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const obj      = { val: 0 };

    anime({
      targets:  obj,
      val:      target,
      duration: DUR.xl,
      easing:   EASE.outQuart,
      round:    decimals === 0 ? 1 : 0,
      update() {
        el.textContent = obj.val.toFixed(decimals);
      },
    });
  });
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 1: HERO ANIMATIONS
   Strategy: Staggered character-by-character entrance.
             Each character in the title animates from below
             with rotateX perspective flip for 3D depth feel.
             Scroll-linked parallax handled by ParallaxEngine.
═══════════════════════════════════════════════════════════════ */
function heroAnimateIn() {
  // Hero plays on page load — not IntersectionObserver driven
  // Returns a timeline for consistency with the section API
  const tl = anime.timeline({ autoplay: true });

  // 1. Eyebrow line fades + slides up
  tl.add({
    targets:   '.hero-eyebrow',
    opacity:   [0, 1],
    translateY:[20, 0],
    duration:  DUR.sm,
    easing:    EASE.outExpo,
  });

  // 2. First name — per-character from below with rotateX (3D flip)
  //    Each char staggers 45ms after previous
  tl.add({
    targets:   '.hero-name-first .char',
    opacity:   [0, 1],
    translateY:['110%', '0%'],   // starts buried below the line
    rotateX:   [-90, 0],         // 3D perspective flip
    duration:  DUR.lg,
    // Stagger: 45ms between chars, with ease on the delay itself
    delay:     anime.stagger(45, { easing: 'easeOutQuad' }),
    easing:    EASE.outExpo,
  }, '-=100'); // overlap slightly with previous

  // 3. Last name — same but 50ms per char, shorter duration
  tl.add({
    targets:   '.hero-name-last .char',
    opacity:   [0, 1],
    translateY:['80%', '0%'],
    rotateX:   [-60, 0],
    duration:  DUR.md,
    delay:     anime.stagger(35, { easing: 'easeOutQuad' }),
    easing:    EASE.outExpo,
  }, '-=600');

  // 4. Tagline chars
  tl.add({
    targets:  '.hero-tagline .char',
    opacity:  [0, 1],
    translateX: [-12, 0],
    duration:  DUR.xs,
    delay:     anime.stagger(18),
    easing:    EASE.outQuart,
  }, '-=500');

  // 5. Tagline sub-text and pipe
  tl.add({
    targets:  ['.hero-tagline-pipe', '.hero-tagline-sub'],
    opacity:  [0, 1],
    translateX: [20, 0],
    duration:  DUR.sm,
    delay:     anime.stagger(80),
    easing:    EASE.outExpo,
  }, '-=300');

  // 6. CTA buttons spring in
  tl.add({
    targets:  '.hero-cta .btn',
    opacity:  [0, 1],
    translateY: [24, 0],
    scale:    [0.82, 1],
    duration:  DUR.md,
    delay:     anime.stagger(100),
    easing:    EASE.outBack,
  }, '-=300');

  // 7. Scroll cue
  tl.add({
    targets:  '.hero-scroll-cue',
    opacity:  [0, 0.4],
    translateY: [10, 0],
    duration:  DUR.md,
    easing:    EASE.outExpo,
  }, '-=100');

  // 8. Rings fade in
  tl.add({
    targets:  ['.ring-outer', '.ring-mid', '.ring-inner'],
    opacity:  [0, 1],
    scale:    [0.7, 1],
    duration:  DUR.xl,
    delay:     anime.stagger(150),
    easing:    EASE.outQuart,
  }, '-=800');

  return tl;
}

function heroAnimateOut() {
  // When user scrolls back up to top — reverse hero text out
  return anime.timeline({ autoplay: true })
    .add({
      targets:   ['.hero-cta .btn', '.hero-tagline .char', '.hero-tagline-pipe', '.hero-tagline-sub'],
      opacity:   [null, 0],
      translateY:[null, -10],
      duration:  DUR.xs,
      delay:     anime.stagger(20),
      easing:    EASE.inOutQuart,
    })
    .add({
      targets:   '.hero-name-first .char',
      opacity:   [null, 0],
      translateY:[null, '-80%'],
      duration:  DUR.sm,
      delay:     anime.stagger(25),
      easing:    EASE.inOutQuart,
    }, '-=100');
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 2: ABOUT — Scale & Depth Emergence
   Strategy: Avatar frame + text blocks scale up from 30% with
             opacity. Orbit stat items enter on circular arc paths.
             Numbers count up once the orbit items are visible.
═══════════════════════════════════════════════════════════════ */
function aboutAnimateIn() {
  const tl = anime.timeline({ autoplay: true, easing: EASE.outExpo });

  // Avatar frame: emerges from bg — scale 0.3→1, slight Y rotation
  tl.add({
    targets:   '.about-avatar-frame',
    opacity:   [0, 1],
    scale:     [0.3, 1],
    translateY:[30, 0],
    duration:  DUR.xl,
    easing:    EASE.outBack,  // slight overshoot — feels physical
  });

  // Avatar initials pop in after frame
  tl.add({
    targets:  '.avatar-initials',
    opacity:  [0, 1],
    scale:    [1.5, 1],
    duration:  DUR.md,
    easing:    EASE.outElastic,
  }, '-=400');

  // Orbit items: each enters from its compass point on a small arc
  //   orbit-item-1: from above (top)
  //   orbit-item-2: from right
  //   orbit-item-3: from below (bottom)
  //   orbit-item-4: from left
  const orbitOrigins = [
    { translateY: [-60, 0] },   // item-1: top
    { translateX: [ 60, 0] },   // item-2: right
    { translateY: [ 60, 0] },   // item-3: bottom
    { translateX: [-60, 0] },   // item-4: left
  ];

  orbitOrigins.forEach((origin, i) => {
    tl.add({
      targets:  `.orbit-item-${i + 1}`,
      opacity:  [0, 1],
      scale:    [0.4, 1],
      ...origin,
      duration:  DUR.lg,
      easing:    EASE.outElastic,
    }, `-=${DUR.lg - 80}`); // cascade: each starts 80ms after previous
  });

  // Count up numbers once orbit items land
  tl.add({
    targets:  '.orbit-number',
    opacity:  [0, 1],
    duration:  100,
    complete() { animateCounters(document.getElementById('about')); },
  }, `-=${DUR.md}`);

  // Section label
  tl.add({
    targets:  '#about .section-label',
    opacity:  [0, 1],
    translateX:[-20, 0],
    duration:  DUR.sm,
    easing:    EASE.outExpo,
  }, '-=1000');

  // Section title: scale from 0.7
  tl.add({
    targets:  '#about .section-title',
    opacity:  [0, 1],
    scale:    [0.75, 1],
    translateY:[20, 0],
    duration:  DUR.lg,
    easing:    EASE.outBack,
  }, '-=700');

  // Text blocks stagger in from right
  tl.add({
    targets:  '.about-text-block',
    opacity:  [0, 1],
    translateX:[50, 0],
    duration:  DUR.md,
    delay:     anime.stagger(120),
    easing:    EASE.outExpo,
  }, '-=500');

  // Chips spring in with stagger
  tl.add({
    targets:  '.chip',
    opacity:  [0, 1],
    scale:    [0.7, 1],
    translateY:[10, 0],
    duration:  DUR.sm,
    delay:     anime.stagger(60),
    easing:    EASE.outBack,
  }, '-=300');

  return tl;
}

function aboutAnimateOut() {
  // Reverse: elements scale back down and fade
  return anime.timeline({ autoplay: true })
    .add({
      targets:   ['.about-avatar-frame', '.about-text-block', '.chip', '#about .section-title', '#about .section-label'],
      opacity:   [null, 0],
      scale:     [null, 0.85],
      translateY:[null, -20],
      duration:  DUR.sm,
      delay:     anime.stagger(40, { direction: 'reverse' }),
      easing:    EASE.inOutQuart,
    })
    .add({
      targets:  '.orbit-item',
      opacity:  [null, 0],
      scale:    [null, 0.3],
      duration:  DUR.xs,
      delay:     anime.stagger(50),
      easing:    EASE.inOutQuart,
    }, 0);
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 3: SKILLS — Alternating Left/Right Slide Cascade
   Strategy: Odd-index cards slide in from left (-220px),
             even-index from right (+220px).
             After cards land, skill bars fill with a sweep.
             Spring easing gives a bouncy, physical feel.
═══════════════════════════════════════════════════════════════ */
function skillsAnimateIn() {
  const cards = document.querySelectorAll('.skill-card');
  const tl    = anime.timeline({ autoplay: true });

  // Section header fades from top
  tl.add({
    targets:  '#skills .section-label',
    opacity:  [0, 1],
    translateY:[-15, 0],
    duration:  DUR.sm,
    easing:    EASE.outExpo,
  });
  tl.add({
    targets:  '#skills .section-title',
    opacity:  [0, 1],
    scale:    [0.85, 1],
    duration:  DUR.md,
    easing:    EASE.outBack,
  }, '-=200');

  // Cards — alternate left/right based on index
  cards.forEach((card, i) => {
    const fromX = i % 2 === 0 ? -260 : 260;  // even: left, odd: right
    tl.add({
      targets:   card,
      opacity:   [0, 1],
      translateX:[fromX, 0],
      // Slight vertical stagger so cards don't land perfectly flat
      translateY:[i % 3 === 0 ? 20 : -10, 0],
      duration:  DUR.lg,
      easing:    EASE.outElastic,
    }, i === 0 ? `-=${DUR.sm}` : `-=${DUR.lg - 90}`);  // cascade timing
  });

  // Skill bars fill after all cards have landed
  // data-width attribute holds the target percentage
  const fills = document.querySelectorAll('.skill-fill');
  fills.forEach((fill, i) => {
    const targetWidth = fill.dataset.width || '0%';
    tl.add({
      targets:  fill,
      width:    ['0%', targetWidth],
      duration:  DUR.xl,
      easing:    EASE.outQuart,
    }, `-=${DUR.lg * 0.9}`);  // start filling while last cards are still landing
  });

  return tl;
}

function skillsAnimateOut() {
  // Cards slide back to their respective sides
  const cards = document.querySelectorAll('.skill-card');
  return anime.timeline({ autoplay: true })
    .add({
      targets:   Array.from(cards),
      opacity:   [null, 0],
      translateX:(el, i) => [0, i % 2 === 0 ? -120 : 120],
      duration:  DUR.sm,
      delay:     anime.stagger(30, { direction: 'reverse' }),
      easing:    EASE.inOutQuart,
    })
    .add({
      targets:  '.skill-fill',
      width:    [null, '0%'],
      duration:  DUR.xs,
      delay:     anime.stagger(20),
      easing:    EASE.inOutQuart,
    }, 0)
    .add({
      targets:  ['#skills .section-label', '#skills .section-title'],
      opacity:  [null, 0],
      duration:  DUR.sm,
      easing:    EASE.inOutQuart,
    }, 0);
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 4: WORK — Circular Arc Orbital Entry
   Strategy: Each card enters along a unique arc trajectory
             defined by its data-arc-from attribute.
             arcKeyframes() generates smooth curved paths.
             Cards arrive in sequence with 120ms stagger.
═══════════════════════════════════════════════════════════════ */
function workAnimateIn() {
  const tl    = anime.timeline({ autoplay: true });
  const cards = document.querySelectorAll('.work-card');

  // Section header
  tl.add({
    targets:  '#work .section-label',
    opacity:  [0, 1],
    translateX:[-20, 0],
    duration:  DUR.sm,
    easing:    EASE.outExpo,
  });
  tl.add({
    targets:  '#work .section-title',
    opacity:  [0, 1],
    translateY:[25, 0],
    scale:    [0.88, 1],
    duration:  DUR.md,
    easing:    EASE.outBack,
  }, '-=200');

  // Cards with orbital arcs
  cards.forEach((card, i) => {
    const arcFrom  = card.dataset.arcFrom || 'bottom';
    const origin   = ARC_ORIGINS[arcFrom] || ARC_ORIGINS.bottom;
    const kframes  = arcKeyframes(origin.x, origin.y, origin.arc, 10);

    tl.add({
      targets:   card,
      keyframes: kframes,
      duration:  DUR.xl + i * 30,  // slightly longer for later cards
      // Custom easing for the arc: easeOutExpo on overall, but arc shape handles curve
      easing:    EASE.outExpo,
    }, i === 0 ? `-=${DUR.xs}` : `-=${DUR.lg}`); // 120ms cascade between cards
  });

  return tl;
}

function workAnimateOut() {
  // Cards retract back toward their arc origins
  const cards = document.querySelectorAll('.work-card');
  return anime.timeline({ autoplay: true })
    .add({
      targets:  Array.from(cards).reverse(), // reverse order for exit
      opacity:  [null, 0],
      scale:    [null, 0.5],
      translateY:[null, 60],
      duration:  DUR.sm,
      delay:     anime.stagger(50),
      easing:    EASE.inOutQuart,
    })
    .add({
      targets:  ['#work .section-label', '#work .section-title'],
      opacity:  [null, 0],
      duration:  DUR.xs,
      easing:    EASE.inOutQuart,
    }, 0);
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 5: TESTIMONIALS — Elastic Wave Cascade
   Strategy: Cards cascade in from below with elastic easing,
             creating a "wave" effect where later cards bounce
             higher before settling.
             Quote marks spin in with a 180° rotation.
═══════════════════════════════════════════════════════════════ */
function testimonialsAnimateIn() {
  const tl = anime.timeline({ autoplay: true });

  // Section header
  tl.add({
    targets:  '#testimonials .section-label',
    opacity:  [0, 1],
    translateY:[-15, 0],
    duration:  DUR.sm,
    easing:    EASE.outExpo,
  });
  tl.add({
    targets:  '#testimonials .section-title',
    opacity:  [0, 1],
    scale:    [0.8, 1],
    duration:  DUR.md,
    easing:    EASE.outBack,
  }, '-=100');

  // Cards: wave cascade from below
  // Higher stagger delay for later cards creates wave feel
  tl.add({
    targets:  '.testimonial-card',
    opacity:  [0, 1],
    translateY:[140, 0],
    scale:    [0.82, 1],
    duration:  DUR.lg,
    delay:     anime.stagger(160, { easing: 'easeInOutQuad' }),
    easing:    EASE.outElastic,
  }, `-=${DUR.xs}`);

  // Quote marks: spin in (0° → -180° → 0° for a fun double-spin)
  tl.add({
    targets:  '.quote-icon',
    opacity:  [0, 0.15],
    rotate:   ['-180deg', '0deg'],
    scale:    [0, 1],
    duration:  DUR.md,
    delay:     anime.stagger(160),
    easing:    EASE.outElastic,
  }, `-=${DUR.lg}`);  // overlap with card animation

  // Author avatars pop in last
  tl.add({
    targets:  '.author-avatar',
    opacity:  [0, 1],
    scale:    [0, 1],
    duration:  DUR.sm,
    delay:     anime.stagger(100),
    easing:    EASE.outBack,
  }, `-=${DUR.md}`);

  return tl;
}

function testimonialsAnimateOut() {
  return anime.timeline({ autoplay: true })
    .add({
      targets:  '.testimonial-card',
      opacity:  [null, 0],
      translateY:[null, 80],
      duration:  DUR.sm,
      delay:     anime.stagger(80, { direction: 'reverse' }),
      easing:    EASE.inOutQuart,
    })
    .add({
      targets:  '.quote-icon',
      opacity:  [null, 0],
      rotate:   [null, '180deg'],
      duration:  DUR.xs,
      delay:     anime.stagger(50),
      easing:    EASE.inOutQuart,
    }, 0)
    .add({
      targets:  ['#testimonials .section-label', '#testimonials .section-title'],
      opacity:  [null, 0],
      duration:  DUR.xs,
      easing:    EASE.inOutQuart,
    }, 0);
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 6: CONTACT — Corner Convergence
   Strategy: 4 decorative corner elements fly inward from the
             corners of the viewport. Form fields converge from
             their respective sides (left info, right form).
             Submit button bursts in last with overshoot scale.
═══════════════════════════════════════════════════════════════ */
function contactAnimateIn() {
  const tl = anime.timeline({ autoplay: true });

  // Corner elements fly in from viewport corners
  tl.add({
    targets:  '.corner-tl',
    opacity:  [0, 0.7],
    translateX:[-80, 0],
    translateY:[-80, 0],
    duration:  DUR.md,
    easing:    EASE.outExpo,
  });
  tl.add({
    targets:  '.corner-tr',
    opacity:  [0, 0.7],
    translateX:[80, 0],
    translateY:[-80, 0],
    duration:  DUR.md,
    easing:    EASE.outExpo,
  }, 0);  // same start time as corner-tl
  tl.add({
    targets:  '.corner-bl',
    opacity:  [0, 0.7],
    translateX:[-80, 0],
    translateY:[ 80, 0],
    duration:  DUR.md,
    easing:    EASE.outExpo,
  }, 0);
  tl.add({
    targets:  '.corner-br',
    opacity:  [0, 0.7],
    translateX:[ 80, 0],
    translateY:[ 80, 0],
    duration:  DUR.md,
    easing:    EASE.outExpo,
  }, 0);

  // Title clip-path reveal (text wipes in from left)
  tl.add({
    targets:  '#contact .section-label',
    opacity:  [0, 1],
    translateX:[-25, 0],
    duration:  DUR.sm,
    easing:    EASE.outExpo,
  }, `-=${DUR.xs}`);

  tl.add({
    targets:  '.contact-title',
    opacity:  [0, 1],
    translateX:[-35, 0],
    duration:  DUR.md,
    easing:    EASE.outBack,
  }, `-=${DUR.xs}`);

  // Contact info items: stagger from left
  tl.add({
    targets:  '.contact-info-item',
    opacity:  [0, 1],
    translateX:[-50, 0],
    scale:    [0.92, 1],
    duration:  DUR.md,
    delay:     anime.stagger(90),
    easing:    EASE.outExpo,
  }, '-=300');

  // Form container slides in from right
  tl.add({
    targets:  '.contact-form-wrap',
    opacity:  [0, 1],
    translateX:[60, 0],
    scale:    [0.94, 1],
    duration:  DUR.lg,
    easing:    EASE.outBack,
  }, '-=500');

  // Individual form groups converge from right in sequence
  tl.add({
    targets:  '.form-group',
    opacity:  [0, 1],
    translateX:[40, 0],
    duration:  DUR.sm,
    delay:     anime.stagger(70),
    easing:    EASE.outExpo,
  }, `-=${DUR.md}`);

  // Submit button: scale burst from 0 with strong overshoot
  tl.add({
    targets:  '.submit-btn',
    opacity:  [0, 1],
    scale:    [0, 1],
    rotate:   ['-8deg', '0deg'],
    duration:  DUR.md,
    easing:    'easeOutBack(2.0)',  // strong overshoot — dramatic
  }, `-=${DUR.xs}`);

  return tl;
}

function contactAnimateOut() {
  return anime.timeline({ autoplay: true })
    .add({
      targets:  ['.submit-btn', '.form-group', '.contact-form-wrap'],
      opacity:  [null, 0],
      translateX:[null, 40],
      duration:  DUR.sm,
      delay:     anime.stagger(30, { direction: 'reverse' }),
      easing:    EASE.inOutQuart,
    })
    .add({
      targets:  ['.contact-info-item', '.contact-title', '#contact .section-label'],
      opacity:  [null, 0],
      translateX:[null, -30],
      duration:  DUR.sm,
      delay:     anime.stagger(40),
      easing:    EASE.inOutQuart,
    }, 0)
    .add({
      targets:  '.corner-el',
      opacity:  [null, 0],
      translateX:(el) => el.classList.contains('corner-tr') || el.classList.contains('corner-br') ? [null, 60] : [null, -60],
      translateY:(el) => el.classList.contains('corner-bl') || el.classList.contains('corner-br') ? [null, 60] : [null, -60],
      duration:  DUR.xs,
      easing:    EASE.inOutQuart,
    }, 0);
}

/* ═══════════════════════════════════════════════════════════════
   SCROLL-LINKED CONTINUOUS ANIMATION
   Ties hero floating shapes' rotation and scale directly to
   scrollY — no IntersectionObserver, runs in the RAF loop.
   This creates a sense that the page "breathes" as you scroll.
═══════════════════════════════════════════════════════════════ */
function setupContinuousScrollAnims() {
  const shapes = document.querySelectorAll('.float-shape');
  const orbs   = document.querySelectorAll('.orb');

  ScrollEngine.addListener(({ scrollY }) => {
    const hero = document.getElementById('hero');
    if (!hero) return;
    const heroH   = hero.offsetHeight;
    if (scrollY > heroH) return; // only inside hero

    const norm = scrollY / heroH; // 0→1

    // Shapes rotate and scale based on scroll progress
    shapes.forEach((shape, i) => {
      const r = norm * 360 * (i % 2 === 0 ? 1 : -1.3); // alternating rotation
      const s = 1 + norm * 0.4;
      shape.style.transform = `rotate(${r}deg) scale(${s})`;
    });

    // Orbs pulse slightly
    orbs.forEach((orb, i) => {
      const pulse = 1 + Math.sin(norm * Math.PI * 2 + i * 1.2) * 0.08;
      orb.style.transform = `scale(${pulse})`;
    });
  });
}

/* ═══════════════════════════════════════════════════════════════
   HERO WORK-CARD HOVER — anime.js micro-interactions
   When a work card is hovered, the glow and border animate in
   with anime.js for smoother-than-CSS transitions.
═══════════════════════════════════════════════════════════════ */
function setupCardMicroInteractions() {
  document.querySelectorAll('.work-card').forEach(card => {
    const glow = card.querySelector('.work-card-glow');

    card.addEventListener('mouseenter', () => {
      anime.remove(glow);
      anime({
        targets:  glow,
        opacity:  [0, 1],
        scale:    [0.8, 1],
        duration:  DUR.sm,
        easing:    EASE.outExpo,
      });
    });

    card.addEventListener('mouseleave', () => {
      anime.remove(glow);
      anime({
        targets:  glow,
        opacity:  [null, 0],
        duration:  DUR.md,
        easing:    EASE.outQuart,
      });
    });
  });
}

/* ═══════════════════════════════════════════════════════════════
   SMOOTH DOT NAV CLICK
   Clicking a section dot animates to that section rather than
   jumping. Uses anime.js to tween window.scrollY.
═══════════════════════════════════════════════════════════════ */
function setupDotNavigation() {
  document.querySelectorAll('.dot').forEach(dot => {
    dot.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById(dot.dataset.section);
      if (!target) return;

      const targetY = target.getBoundingClientRect().top + window.scrollY;
      const startY  = window.scrollY;
      const obj     = { y: startY };

      anime({
        targets:  obj,
        y:        targetY,
        duration:  900,
        easing:    EASE.inOutQuart,
        update()  { window.scrollTo(0, obj.y); },
      });
    });
  });
}

/* ═══════════════════════════════════════════════════════════════
   SUBMIT BUTTON — animated click feedback
═══════════════════════════════════════════════════════════════ */
function setupFormInteractions() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('.submit-btn');

    // Squish then expand — satisfying press feedback
    anime.timeline()
      .add({ targets: btn, scale: [1, 0.92], duration: 120, easing: 'easeInQuad' })
      .add({ targets: btn, scale: [0.92, 1.06], duration: 200, easing: EASE.outBack })
      .add({ targets: btn, scale: [1.06, 1],   duration: 150, easing: EASE.outExpo });

    const text = btn.querySelector('.btn-text');
    if (text) {
      setTimeout(() => { text.textContent = 'TRANSMITTED ✓'; }, 300);
      setTimeout(() => { text.textContent = 'TRANSMIT MESSAGE'; }, 2500);
    }
  });
}

/* ═══════════════════════════════════════════════════════════════
   INITIAL STATE SETUP
   Before any scroll, set all animated elements to their
   "before" state (opacity 0, transforms set) so they're
   invisible until animation runs.
   For hero, this is immediate; for other sections, CSS handles
   the initial hidden state via .anim-hidden class.
═══════════════════════════════════════════════════════════════ */
function setInitialStates() {
  // Hero elements — set via anime to ensure consistency
  anime.set('.hero-eyebrow', { opacity: 0, translateY: 20 });
  anime.set('.hero-name .char', { opacity: 0, translateY: '110%', rotateX: -90 });
  anime.set('.hero-tagline .char', { opacity: 0, translateX: -12 });
  anime.set(['.hero-tagline-pipe', '.hero-tagline-sub'], { opacity: 0, translateX: 20 });
  anime.set('.hero-cta .btn', { opacity: 0, translateY: 24, scale: 0.82 });
  anime.set('.hero-scroll-cue', { opacity: 0, translateY: 10 });
  anime.set(['.ring-outer', '.ring-mid', '.ring-inner'], { opacity: 0, scale: 0.7 });
  anime.set('.avatar-initials', { opacity: 0, scale: 1.5 });

  // About
  anime.set('.about-avatar-frame', { opacity: 0, scale: 0.3, translateY: 30 });
  anime.set('.orbit-item', { opacity: 0, scale: 0.4 });
  anime.set('#about .section-label', { opacity: 0, translateX: -20 });
  anime.set('#about .section-title', { opacity: 0, scale: 0.75, translateY: 20 });
  anime.set('.about-text-block', { opacity: 0, translateX: 50 });
  anime.set('.chip', { opacity: 0, scale: 0.7, translateY: 10 });

  // Skills
  anime.set('#skills .section-label', { opacity: 0, translateY: -15 });
  anime.set('#skills .section-title', { opacity: 0, scale: 0.85 });
  anime.set('.skill-card', { opacity: 0 });
  anime.set('.skill-fill', { width: '0%' });

  // Work
  anime.set('#work .section-label', { opacity: 0, translateX: -20 });
  anime.set('#work .section-title', { opacity: 0, translateY: 25, scale: 0.88 });
  anime.set('.work-card', { opacity: 0, scale: 0.45 });

  // Testimonials
  anime.set('#testimonials .section-label', { opacity: 0, translateY: -15 });
  anime.set('#testimonials .section-title', { opacity: 0, scale: 0.8 });
  anime.set('.testimonial-card', { opacity: 0, translateY: 140, scale: 0.82 });
  anime.set('.quote-icon', { opacity: 0, rotate: '-180deg', scale: 0 });
  anime.set('.author-avatar', { opacity: 0, scale: 0 });

  // Contact
  anime.set('.corner-el', { opacity: 0 });
  anime.set('#contact .section-label', { opacity: 0, translateX: -25 });
  anime.set('.contact-title', { opacity: 0, translateX: -35 });
  anime.set('.contact-info-item', { opacity: 0, translateX: -50, scale: 0.92 });
  anime.set('.contact-form-wrap', { opacity: 0, translateX: 60, scale: 0.94 });
  anime.set('.form-group', { opacity: 0, translateX: 40 });
  anime.set('.submit-btn', { opacity: 0, scale: 0, rotate: '-8deg' });
}

/* ═══════════════════════════════════════════════════════════════
   MAIN INIT
   Called on DOMContentLoaded. Wires up all systems in order.
═══════════════════════════════════════════════════════════════ */
function init() {
  // ① Accessibility: if reduced motion is requested, show everything immediately
  if (REDUCED_MOTION) {
    applyReducedMotion();
    return;
  }

  // ② Split hero text into per-character spans for stagger animation
  splitTextIntoChars();

  // ③ Set all elements to their pre-animation "hidden" state
  setInitialStates();

  // ④ Start the scroll engine (RAF loop + event listeners)
  ScrollEngine.init();

  // ⑤ Wire up progress bar + active dot indicator
  setupProgressBar();

  // ⑥ Nav scroll state
  setupNav();

  // ⑦ Parallax engine (moves hero layers at different scroll speeds)
  setupParallax();

  // ⑧ Continuous scroll-linked shape animations
  setupContinuousScrollAnims();

  // ⑨ Section IntersectionObserver — triggers in/out per section
  setupSectionObserver([
    // Hero is handled separately (page load), but include for scroll-back-up reverse
    { id: 'hero',         animateIn: heroAnimateIn,         animateOut: heroAnimateOut         },
    { id: 'about',        animateIn: aboutAnimateIn,        animateOut: aboutAnimateOut        },
    { id: 'skills',       animateIn: skillsAnimateIn,       animateOut: skillsAnimateOut       },
    { id: 'work',         animateIn: workAnimateIn,         animateOut: workAnimateOut         },
    { id: 'testimonials', animateIn: testimonialsAnimateIn, animateOut: testimonialsAnimateOut },
    { id: 'contact',      animateIn: contactAnimateIn,      animateOut: contactAnimateOut      },
  ]);

  // ⑩ Micro-interactions on work cards
  setupCardMicroInteractions();

  // ⑪ Smooth dot nav click
  setupDotNavigation();

  // ⑫ Form submit animation
  setupFormInteractions();

  // ⑬ Play hero animation immediately (not IO-driven)
  heroAnimateIn();

  console.log('[AnimEngine] Initialized — anime.js v3 scroll showcase');
}

// Entry point
document.addEventListener('DOMContentLoaded', init);
