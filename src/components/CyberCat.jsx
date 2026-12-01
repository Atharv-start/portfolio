import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, .btn, .project-card, .achievement-card, .skill-node, .hero-photo-frame';

/**
 * Compact, cursor-responsive companion cat with GPU-only spring tracking,
 * 3D parallax tilt, idle blink, and expressive dynamic SVG emotes.
 */
export default function CyberCat() {
  const catRef = useRef(null);
  const tiltRef = useRef(null);
  const [playfulness, setPlayfulness] = useState(0);
  const [statusLabel, setStatusLabel] = useState('Prowling');
  const [modeClass, setModeClass] = useState('prowling');
  const [emote, setEmote] = useState(''); // '', 'love', 'sparkle', 'curious', 'zzz'

  useEffect(() => {
    const cat = catRef.current;
    const tiltEl = tiltRef.current;
    if (!cat) return undefined;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const getPadX = () => (window.innerWidth <= 768 ? 32 : 44);
    const getPadY = () => (window.innerWidth <= 768 ? 42 : 52);
    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    const state = {
      x: clamp(window.innerWidth - 110, 60, window.innerWidth - 60),
      y: clamp(window.innerHeight - 76, 70, window.innerHeight - 54),
      vx: 0,
      vy: 0,
      mode: 'prowling',
      emote: '',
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

    const applyStatus = (nextMode, nextLabel, nextEmote) => {
      if (state.mode !== nextMode) {
        state.mode = nextMode;
        setModeClass(nextMode);
      }
      setStatusLabel((prev) => (prev === nextLabel ? prev : nextLabel));
      if (state.emote !== nextEmote) {
        state.emote = nextEmote;
        setEmote(nextEmote);
      }
    };

    let launchTimeout = null;
    const triggerZoomies = () => {
      applyStatus('fleeing', 'Zoomies!', 'sparkle');
      launchTimeout = setTimeout(() => {
        state.playfulness = 0;
        setPlayfulness(0);
        state.x = clamp(window.innerWidth - 110, 60, window.innerWidth - 60);
        state.y = clamp(window.innerHeight - 76, 70, window.innerHeight - 54);
        state.vx = 0;
        state.vy = 0;
        applyStatus('prowling', 'Prowling', '');
      }, 2800);
    };

    const onPointerMove = (e) => {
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
    };

    const onPointerDown = (e) => {
      if (state.mode === 'fleeing') return;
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
        setPlayfulness(state.playfulness);
        if (state.playfulness > 50) {
          triggerZoomies();
        } else {
          state.playPulseUntil = performance.now() + 2000;
          state.vy -= 170;
          applyStatus('playing', 'Purring!', 'sparkle');
        }
      }
    };

    const onResize = () => {
      const padX = getPadX();
      const padY = getPadY();
      state.x = clamp(state.x, padX, window.innerWidth - padX);
      state.y = clamp(state.y, padY, window.innerHeight - padY);
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);

    if (prefersReducedMotion) {
      cat.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(
        1
      )}px, 0)`;
      applyStatus('prowling', 'Chilling', '');
      return () => {
        clearTimeout(launchTimeout);
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('resize', onResize);
      };
    }

    let raf = 0;
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      state.idleTimer += dt;
      state.bobPhase += dt * 3.4;

      const padX = getPadX();
      const padY = getPadY();

      if (state.mode !== 'fleeing') {
        if (state.idleTimer > 8.5) {
          applyStatus('sleeping', 'Sleeping Zzz...', 'zzz');
        } else if (now < state.playPulseUntil) {
          applyStatus('playing', 'Purring!', 'sparkle');
        } else if (state.hoveringInteractive && state.idleTimer < 3.5) {
          applyStatus('loving', 'Admiring', 'love');
        } else if (state.hasPointer && now < state.curiousUntil) {
          applyStatus('curious', 'Curious', 'curious');
        } else if (state.hasPointer && state.idleTimer < 3.5) {
          applyStatus('curious', 'Following', '');
        } else {
          applyStatus('prowling', 'Prowling', '');
        }
      }

      state.pointerSpeed *= Math.pow(0.08, dt);

      let targetX = state.x;
      let targetY = state.y;
      let stiffness = 18;
      let damping = 7.5;

      if (state.mode === 'fleeing') {
        targetX =
          state.x > window.innerWidth / 2 ? window.innerWidth + 120 : -120;
        targetY = window.innerHeight - padY;
        stiffness = 38;
        damping = 6;
      } else if (state.mode === 'sleeping') {
        stiffness = 6;
        damping = 9;
      } else if (state.hasPointer && state.idleTimer < 3.5) {
        const sideOffset = state.mouseX > window.innerWidth * 0.68 ? -62 : 62;
        targetX = clamp(state.mouseX + sideOffset, padX, window.innerWidth - padX);
        targetY = clamp(state.mouseY + 38, padY + 22, window.innerHeight - padY);
        stiffness = state.mode === 'playing' ? 28 : 17;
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

      const ax = (targetX - state.x) * stiffness - state.vx * damping;
      const ay = (targetY - state.y) * stiffness - state.vy * damping;
      state.vx += ax * dt;
      state.vy += ay * dt;
      state.x += state.vx * dt;
      state.y += state.vy * dt;

      if (state.mode !== 'fleeing') {
        state.x = clamp(state.x, padX, window.innerWidth - padX);
        state.y = clamp(state.y, padY, window.innerHeight - padY);
      }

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

      const targetTiltY = state.mode === 'sleeping' ? 0 : normX * 16;
      const targetTiltX = state.mode === 'sleeping' ? 6 : -normY * 12;
      const targetTiltZ =
        state.mode === 'sleeping' ? 4 : velLean * 8 + normX * 4;

      const tiltBlend = Math.min(1, dt * 12);
      state.tiltX += (targetTiltX - state.tiltX) * tiltBlend;
      state.tiltY += (targetTiltY - state.tiltY) * tiltBlend;
      state.tiltZ += (targetTiltZ - state.tiltZ) * tiltBlend;

      const speedNorm = Math.min(1, Math.hypot(state.vx, state.vy) / 260);
      const bobY =
        state.mode === 'sleeping'
          ? Math.sin(state.bobPhase * 0.45) * 1.2
          : Math.sin(state.bobPhase) * (1.8 + speedNorm * 3.6);
      const breathScale =
        state.mode === 'sleeping'
          ? 1 + Math.sin(state.bobPhase * 0.5) * 0.015
          : 1 + speedNorm * 0.04;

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

      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(launchTimeout);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const emoteClass = emote ? `visible emote-${emote}` : '';

  return (
    <>
      <div id="game-metrics" aria-hidden="true">
        <div className="metric">
          Playfulness: <span id="score-play">{playfulness}</span>
        </div>
        <div className="metric">
          Status: <span id="cat-status">{statusLabel}</span>
        </div>
      </div>
      <div id="cyber-cat" ref={catRef} className={modeClass} aria-hidden="true">
        <div className="cat-rig">
          <div className="cat-aura" />
          <div className={`cat-emote ${emoteClass}`.trim()} id="cat-emote">
            {emote === 'love' && (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            )}
            {emote === 'sparkle' && (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4L12 2z" />
              </svg>
            )}
            {emote === 'curious' && (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M9.5 9a2.8 2.8 0 0 1 5.4 1c0 1.8-2.4 2.4-2.4 4" />
                <circle cx="12.5" cy="18" r="1" fill="currentColor" stroke="none" />
              </svg>
            )}
            {emote === 'zzz' && 'Zzz'}
          </div>
          <div className="cat-tilt" ref={tiltRef}>
            <img
              src="assets/cyber-cat.png"
              className="cat-sprite"
              alt=""
              decoding="async"
              draggable="false"
            />
            <div className="cat-blink-overlay" />
          </div>
          <div className="cat-shadow" />
        </div>
      </div>
    </>
  );
}
