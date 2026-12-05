import { useEffect, useRef } from 'react';
import Galaxy from './reactbits/Galaxy';

const PLANETS = [
  {
    name: 'solaris-inner',
    radiusRatio: 0.14,
    size: 4.5,
    speed: 0.56,
    phase: 0.4,
    color: '#ff6b4a',
    glow: 'rgba(255, 107, 74, 0.55)',
    ring: false,
    moon: false,
  },
  {
    name: 'mint-terran',
    radiusRatio: 0.21,
    size: 7.2,
    speed: 0.38,
    phase: 2.1,
    color: '#00f5d4',
    glow: 'rgba(0, 245, 212, 0.5)',
    ring: false,
    moon: true,
  },
  {
    name: 'cyan-ringed',
    radiusRatio: 0.30,
    size: 11.5,
    speed: 0.25,
    phase: 4.2,
    color: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.45)',
    ring: true,
    moon: false,
  },
  {
    name: 'indigo-giant',
    radiusRatio: 0.40,
    size: 14.0,
    speed: 0.16,
    phase: 1.15,
    color: '#818cf8',
    glow: 'rgba(129, 140, 248, 0.45)',
    ring: false,
    moon: true,
  },
  {
    name: 'amber-comet',
    radiusRatio: 0.50,
    size: 6.2,
    speed: 0.11,
    phase: 5.3,
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.55)',
    ring: false,
    moon: false,
  },
  {
    name: 'outer-ice',
    radiusRatio: 0.60,
    size: 8.5,
    speed: 0.07,
    phase: 3.1,
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.38)',
    ring: true,
    moon: false,
  },
];

const BELT_PARTICLES = Array.from({ length: 78 }, (_, idx) => ({
  angle: (idx / 78) * Math.PI * 2 + (idx % 5) * 0.04,
  radiusRatio: 0.345 + ((idx * 17) % 100) * 0.00024,
  size: 0.8 + (idx % 3) * 0.45,
  speed: 0.19 + (idx % 7) * 0.006,
  alpha: 0.18 + (idx % 4) * 0.08,
}));

/**
 * Fixed deep-space solar system background combining React Bits' WebGL Galaxy
 * starfield with a 60fps orbital planetary canvas driven by scroll & pointer.
 */
export default function SolarSystemBackground({ theme }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduceMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const state = {
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: Math.min(window.devicePixelRatio || 1, 1.75),
      mouseX: 0,
      mouseY: 0,
      targetMouseX: 0,
      targetMouseY: 0,
      scrollProgress: 0,
      lastScrollY: window.scrollY,
      scrollVelocity: 0,
      orbitTime: 18,
    };

    const resize = () => {
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      state.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.round(state.width * state.dpr));
      canvas.height = Math.max(1, Math.round(state.height * state.dpr));
    };

    const onPointerMove = (e) => {
      state.targetMouseX = (e.clientX / Math.max(1, state.width) - 0.5) * 2;
      state.targetMouseY = (e.clientY / Math.max(1, state.height) - 0.5) * 2;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - state.lastScrollY;
      state.lastScrollY = y;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      state.scrollProgress = maxScroll > 0 ? y / maxScroll : 0;
      state.scrollVelocity = Math.max(
        -4,
        Math.min(4, state.scrollVelocity + dy * 0.012)
      );
    };

    resize();
    onScroll();

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let raf = 0;
    let lastNow = performance.now();

    const drawFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      // Smooth cursor parallax and scroll-velocity orbital momentum
      const blend = reduceMotion ? 1 : 1 - Math.exp(-dt * 4.5);
      state.mouseX += (state.targetMouseX - state.mouseX) * blend;
      state.mouseY += (state.targetMouseY - state.mouseY) * blend;
      state.scrollVelocity *= Math.exp(-dt * 3.5);

      if (!reduceMotion) {
        state.orbitTime += dt * (1 + Math.abs(state.scrollVelocity) * 1.4);
      }

      const isLight = themeRef.current === 'light';
      const w = state.width;
      const h = state.height;

      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle deep-space nebula wash (keeps bluish base crisp)
      const nebX = w * (0.52 + state.mouseX * 0.03);
      const nebY = h * (0.48 - state.scrollProgress * 0.14 + state.mouseY * 0.03);
      const baseScale = Math.min(w, h) * 0.92;

      const nebula = ctx.createRadialGradient(
        nebX,
        nebY,
        baseScale * 0.04,
        nebX,
        nebY,
        baseScale * 0.85
      );
      if (isLight) {
        nebula.addColorStop(0, 'rgba(3, 105, 161, 0.05)');
        nebula.addColorStop(0.45, 'rgba(79, 70, 229, 0.03)');
        nebula.addColorStop(1, 'rgba(238, 241, 248, 0)');
      } else {
        nebula.addColorStop(0, 'rgba(34, 211, 238, 0.05)');
        nebula.addColorStop(0.4, 'rgba(24, 34, 86, 0.10)');
        nebula.addColorStop(0.75, 'rgba(255, 107, 74, 0.02)');
        nebula.addColorStop(1, 'rgba(5, 6, 14, 0)');
      }
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, w, h);

      // Solar system center shifts gracefully on scroll & pointer
      const cx = w * (0.5 + state.mouseX * 0.025);
      const cy = h * (0.52 - state.scrollProgress * 0.12 + state.mouseY * 0.025);
      const ellipseTilt = 0.34 + state.mouseY * 0.05 + state.scrollProgress * 0.08;
      const planeAngle = -0.22 + state.mouseX * 0.05;
      const cosP = Math.cos(planeAngle);
      const sinP = Math.sin(planeAngle);

      const project = (rx, ry, theta) => {
        const lx = Math.cos(theta) * rx;
        const ly = Math.sin(theta) * ry;
        return {
          x: cx + lx * cosP - ly * sinP,
          y: cy + lx * sinP + ly * cosP,
          depth: Math.sin(theta),
        };
      };

      // Draw orbital paths
      ctx.lineWidth = 1;
      PLANETS.forEach((planet, index) => {
        const rx = baseScale * planet.radiusRatio;
        const ry = rx * ellipseTilt;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(planeAngle);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isLight
          ? `rgba(3, 105, 161, ${0.12 - index * 0.01})`
          : index % 2 === 0
            ? 'rgba(34, 211, 238, 0.13)'
            : 'rgba(129, 140, 248, 0.11)';
        ctx.stroke();
        ctx.restore();
      });

      // Draw asteroid / Kuiper dust dots along mid-orbit
      BELT_PARTICLES.forEach((rock) => {
        const rx = baseScale * rock.radiusRatio;
        const ry = rx * ellipseTilt;
        const pos = project(rx, ry, rock.angle + state.orbitTime * rock.speed);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, rock.size, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(15, 118, 110, ${rock.alpha * 0.7})`
          : `rgba(0, 245, 212, ${rock.alpha})`;
        ctx.fill();
      });

      // Collect planets + central sun and depth-sort (back to front)
      const renderQueue = [];

      // Central celestial sun/star core (contained bloom so foreground text stays crisp)
      renderQueue.push({
        depth: 0,
        draw: () => {
          const sunRadius = Math.max(14, baseScale * 0.034);
          const coronaRadius = sunRadius * 2.5;
          const corona = ctx.createRadialGradient(
            cx,
            cy,
            sunRadius * 0.2,
            cx,
            cy,
            coronaRadius
          );
          if (isLight) {
            corona.addColorStop(0, 'rgba(245, 158, 11, 0.42)');
            corona.addColorStop(0.38, 'rgba(255, 107, 74, 0.14)');
            corona.addColorStop(0.72, 'rgba(3, 105, 161, 0.05)');
            corona.addColorStop(1, 'rgba(238, 241, 248, 0)');
          } else {
            corona.addColorStop(0, 'rgba(255, 234, 190, 0.68)');
            corona.addColorStop(0.28, 'rgba(245, 158, 11, 0.26)');
            corona.addColorStop(0.62, 'rgba(255, 107, 74, 0.08)');
            corona.addColorStop(1, 'rgba(5, 6, 14, 0)');
          }
          ctx.beginPath();
          ctx.arc(cx, cy, coronaRadius, 0, Math.PI * 2);
          ctx.fillStyle = corona;
          ctx.fill();

          // Crisp solar core
          const core = ctx.createRadialGradient(
            cx - sunRadius * 0.22,
            cy - sunRadius * 0.22,
            1,
            cx,
            cy,
            sunRadius
          );
          core.addColorStop(0, '#fff7ed');
          core.addColorStop(0.5, '#f59e0b');
          core.addColorStop(1, '#ff6b4a');
          ctx.beginPath();
          ctx.arc(cx, cy, sunRadius, 0, Math.PI * 2);
          ctx.fillStyle = core;
          ctx.fill();
        },
      });

      PLANETS.forEach((planet) => {
        const rx = baseScale * planet.radiusRatio;
        const ry = rx * ellipseTilt;
        const theta =
          planet.phase +
          state.orbitTime * planet.speed +
          state.scrollProgress * Math.PI * 0.85 * planet.speed * 3;
        const pos = project(rx, ry, theta);
        const depthScale = 0.82 + (pos.depth + 1) * 0.18;

        renderQueue.push({
          depth: pos.depth,
          draw: () => {
            const r = planet.size * depthScale;

            // Planet glow
            ctx.save();
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, r * 2.5, 0, Math.PI * 2);
            const g = ctx.createRadialGradient(
              pos.x,
              pos.y,
              r * 0.2,
              pos.x,
              pos.y,
              r * 2.5
            );
            g.addColorStop(0, planet.glow);
            g.addColorStop(1, 'transparent');
            ctx.fillStyle = g;
            ctx.globalAlpha = isLight ? 0.36 : 0.62;
            ctx.fill();
            ctx.restore();

            // Planet sphere with subtle directional shading
            const sphere = ctx.createRadialGradient(
              pos.x - r * 0.35,
              pos.y - r * 0.35,
              r * 0.1,
              pos.x,
              pos.y,
              r
            );
            sphere.addColorStop(0, '#ffffff');
            sphere.addColorStop(0.35, planet.color);
            sphere.addColorStop(1, isLight ? '#1e293b' : '#090d22');

            ctx.beginPath();
            ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
            ctx.fillStyle = sphere;
            ctx.fill();

            // Optional Saturnian ring
            if (planet.ring) {
              ctx.save();
              ctx.translate(pos.x, pos.y);
              ctx.rotate(planeAngle - 0.35);
              ctx.beginPath();
              ctx.ellipse(0, 0, r * 2.1, r * 0.58, 0, 0, Math.PI * 2);
              ctx.strokeStyle = isLight
                ? 'rgba(3, 105, 161, 0.45)'
                : 'rgba(34, 211, 238, 0.55)';
              ctx.lineWidth = 1.4;
              ctx.stroke();
              ctx.restore();
            }

            // Optional orbiting moon
            if (planet.moon) {
              const moonTheta = state.orbitTime * 1.9 + planet.phase * 2;
              const mx = pos.x + Math.cos(moonTheta) * r * 2.1;
              const my = pos.y + Math.sin(moonTheta) * r * 1.05;
              ctx.beginPath();
              ctx.arc(mx, my, Math.max(1.8, r * 0.26), 0, Math.PI * 2);
              ctx.fillStyle = isLight ? '#475569' : '#e8edf8';
              ctx.fill();
            }
          },
        });
      });

      renderQueue.sort((a, b) => a.depth - b.depth);
      renderQueue.forEach((item) => item.draw());

      if (!reduceMotion) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    if (reduceMotion) {
      drawFrame(performance.now());
    } else {
      raf = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const isLight = theme === 'light';

  return (
    <div id="solar-system-bg" aria-hidden="true">
      <Galaxy
        className="solar-galaxy-layer"
        starColors={
          isLight
            ? ['#0369a1', '#0f766e', '#4338ca', '#c2381c']
            : ['#e8edf8', '#22d3ee', '#00f5d4', '#f59e0b']
        }
        backgroundColor={isLight ? '#eef1f8' : '#05060e'}
        transparent={false}
        lightMode={isLight}
        density={0.95}
        starSpeed={0.38}
        speed={0.85}
        glowIntensity={0.28}
        twinkleIntensity={0.38}
        rotationSpeed={0.035}
        mouseInteraction={true}
        mouseRepulsion={true}
        repulsionStrength={1.2}
        clickWarp={false}
        intro={false}
        opacity={isLight ? 0.5 : 0.92}
      />
      <canvas ref={canvasRef} className="solar-orbits-canvas" />
    </div>
  );
}
