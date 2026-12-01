import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

function useIsCompactViewport() {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return compact;
}

/**
 * 3D helical/spiral section wrapper driven by scroll progress.
 * Enters from deep space along one orbital arc into sharp foreground focus,
 * then exits smoothly around the opposite side of the helix.
 */
export function SpiralStage({
  id,
  ariaLabel,
  index = 0,
  isHero = false,
  className = '',
  children,
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const isCompact = useIsCompactViewport();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.45,
  });

  const side = index % 2 === 0 ? 1 : -1;
  const xAmp = isCompact ? 18 : 88;
  const rotY = isCompact ? 5 : 13;
  const rotX = isCompact ? 3 : 8;

  const x = useTransform(
    smoothProgress,
    isHero ? [0, 0.52, 1] : [0, 0.17, 0.83, 1],
    isHero ? [0, 0, -side * xAmp] : [side * xAmp, 0, 0, -side * xAmp]
  );

  const scale = useTransform(
    smoothProgress,
    isHero ? [0, 0.55, 1] : [0, 0.17, 0.83, 1],
    isHero ? [1, 1, 0.86] : [0.85, 1, 1, 0.85]
  );

  const rotateY = useTransform(
    smoothProgress,
    isHero ? [0, 0.55, 1] : [0, 0.17, 0.83, 1],
    isHero ? [0, 0, side * rotY] : [-side * rotY, 0, 0, side * rotY]
  );

  const rotateX = useTransform(
    smoothProgress,
    isHero ? [0, 0.55, 1] : [0, 0.17, 0.83, 1],
    isHero ? [0, 0, -rotX] : [rotX, 0, 0, -rotX]
  );

  const opacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.58, 1] : [0, 0.16, 0.84, 1],
    isHero ? [1, 1, 0.44] : [0.42, 1, 1, 0.42]
  );

  const filter = useTransform(
    smoothProgress,
    isHero ? [0, 0.62, 1] : [0, 0.15, 0.85, 1],
    isHero
      ? ['blur(0px)', 'blur(0px)', 'blur(2px)']
      : ['blur(2.2px)', 'blur(0px)', 'blur(0px)', 'blur(2.2px)']
  );

  const zIndex = useTransform(
    smoothProgress,
    isHero ? [0, 0.68, 1] : [0, 0.14, 0.86, 1],
    isHero ? [30, 30, 6] : [6, 30, 30, 6]
  );

  const spiralClass =
    index % 2 === 0 ? 'spiral-arc-right' : 'spiral-arc-left';

  return (
    <section
      ref={ref}
      id={id}
      className={`section spiral-stage ${spiralClass} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <motion.div
        className="spiral-stage-inner"
        style={
          reduceMotion
            ? undefined
            : {
                x,
                scale,
                rotateY,
                rotateX,
                opacity,
                filter,
                zIndex,
                transformPerspective: 1200,
              }
        }
      >
        {children}
      </motion.div>
    </section>
  );
}

/**
 * Per-card 3D helical arc wrapper so cards inside Experience, Projects,
 * About, and Achievements spiral smoothly across alternating left/right arcs.
 */
export function SpiralArcCard({ index = 0, className = '', children }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const isCompact = useIsCompactViewport();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 24,
    mass: 0.35,
  });

  const side = index % 2 === 0 ? -1 : 1;
  const xAmp = isCompact ? 14 : 52;
  const rotY = isCompact ? 4 : 11;

  const x = useTransform(smooth, [0, 0.2, 0.8, 1], [side * xAmp, 0, 0, -side * xAmp]);
  const scale = useTransform(smooth, [0, 0.2, 0.8, 1], [0.88, 1, 1, 0.9]);
  const rotateY = useTransform(smooth, [0, 0.2, 0.8, 1], [-side * rotY, 0, 0, side * rotY]);
  const opacity = useTransform(smooth, [0, 0.18, 0.82, 1], [0.55, 1, 1, 0.55]);
  const zIndex = useTransform(smooth, [0, 0.18, 0.82, 1], [5, 25, 25, 5]);

  return (
    <motion.div
      ref={ref}
      className={`spiral-arc-card ${className}`.trim()}
      style={
        reduceMotion
          ? undefined
          : {
              x,
              scale,
              rotateY,
              opacity,
              zIndex,
              transformPerspective: 1000,
            }
      }
    >
      {children}
    </motion.div>
  );
}
