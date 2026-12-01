import { useEffect, useRef, useState } from 'react';
import TiltedCard from './reactbits/TiltedCard';

const HEX_CHUNKS = [
  '01', 'A9', 'F4', '7E', '10', 'C2', '00', '9B',
  'D7', '3A', '11', '8F', 'E1', '4C', '01', 'B5',
];

function buildCipherLines() {
  const rows = [];
  for (let r = 0; r < 15; r++) {
    const tokens = [];
    for (let c = 0; c < 10; c++) {
      tokens.push(HEX_CHUNKS[(Math.random() * HEX_CHUNKS.length) | 0]);
    }
    const hotIndex = r % 3 === 1 ? 3 : -1;
    rows.push({ id: r, tokens, hotIndex });
  }
  return rows;
}

/**
 * Hero profile portrait combining React Bits TiltedCard 3D glare/tilt physics
 * with the GPU-accelerated encryption/decryption matrix-glitch hover reveal.
 */
export default function HeroPhotoFrame() {
  const frameRef = useRef(null);
  const [phase, setPhase] = useState('idle'); // idle | encrypting | decrypted
  const [cipherTag, setCipherTag] = useState('NODE // 0xA9F2');
  const [cipherRows, setCipherRows] = useState(() => buildCipherLines());

  const timersRef = useRef({ scramble: null, resolve: null, lastTrigger: 0, wasNear: false });

  useEffect(() => {
    const reduceMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const t = timersRef.current;

    const clearAll = () => {
      if (t.scramble) {
        clearInterval(t.scramble);
        t.scramble = null;
      }
      if (t.resolve) {
        clearTimeout(t.resolve);
        t.resolve = null;
      }
    };

    const triggerReveal = () => {
      if (reduceMotion) return;
      const now = performance.now();
      if (now - t.lastTrigger < 900) return;
      t.lastTrigger = now;

      clearAll();
      setPhase('encrypting');
      setCipherRows(buildCipherLines());
      setCipherTag(
        'HASH // 0x' +
          ((Math.random() * 0xffff) | 0).toString(16).toUpperCase().padStart(4, '0')
      );

      let step = 0;
      t.scramble = setInterval(() => {
        step++;
        setCipherRows(buildCipherLines());
        if (step === 2) setCipherTag('AES-256 // DECRYPTING');
      }, 85);

      t.resolve = setTimeout(() => {
        clearAll();
        setCipherTag('KEY // VERIFIED');
        setPhase('decrypted');
      }, 340);
    };

    const frame = frameRef.current;
    if (!frame) return undefined;

    const onLeave = () => {
      clearAll();
      setPhase('idle');
    };

    const onMove = (e) => {
      if (reduceMotion) return;
      const rect = frame.getBoundingClientRect();
      const pad = 65;
      const near =
        e.clientX >= rect.left - pad &&
        e.clientX <= rect.right + pad &&
        e.clientY >= rect.top - pad &&
        e.clientY <= rect.bottom + pad;
      if (near && !t.wasNear) {
        triggerReveal();
      } else if (!near && t.wasNear) {
        clearAll();
        setPhase('idle');
      }
      t.wasNear = near;
    };

    frame.addEventListener('pointerenter', triggerReveal);
    frame.addEventListener('pointerdown', triggerReveal);
    frame.addEventListener('pointerleave', onLeave);
    document.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      clearAll();
      frame.removeEventListener('pointerenter', triggerReveal);
      frame.removeEventListener('pointerdown', triggerReveal);
      frame.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('pointermove', onMove);
    };
  }, []);

  const stateClass =
    phase === 'encrypting'
      ? 'is-encrypting'
      : phase === 'decrypted'
        ? 'is-decrypted'
        : '';

  return (
    <div className="hero-photo-wrap">
      <TiltedCard
        className="hero-tilted-shell"
        containerWidth="100%"
        containerHeight="auto"
        imageWidth="100%"
        imageHeight="100%"
        scaleOnHover={1.03}
        rotateAmplitude={9}
        glare={0.35}
        glareColor="#22d3ee"
        shadow={0.45}
        showTooltip={false}
        radius={18}
        intro={false}
      >
        <div
          ref={frameRef}
          className={`hero-photo-frame ${stateClass}`.trim()}
          id="hero-photo-frame"
        >
          <img
            src="assets/hero-photo.jpg"
            alt="Atharv Raj Pandab — Developer"
            className="hero-photo"
            loading="eager"
            decoding="async"
            draggable="false"
          />
          <div className="photo-cipher-overlay" aria-hidden="true">
            <div className="photo-cipher-grid" id="photo-cipher-grid">
              {cipherRows.map((row) => (
                <span key={row.id} className="cipher-row">
                  {row.tokens.map((tok, idx) =>
                    idx === row.hotIndex ? (
                      <span key={idx} className="cipher-hot">
                        {tok}{' '}
                      </span>
                    ) : (
                      <span key={idx}>{tok} </span>
                    )
                  )}
                  {'\n'}
                </span>
              ))}
            </div>
            <div className="photo-cipher-sweep" />
            <div className="photo-cipher-tag" id="photo-cipher-tag">
              {cipherTag}
            </div>
          </div>
          <span className="photo-corner tl" aria-hidden="true" />
          <span className="photo-corner tr" aria-hidden="true" />
          <span className="photo-corner bl" aria-hidden="true" />
          <span className="photo-corner br" aria-hidden="true" />
          <div className="photo-scanline" aria-hidden="true" />
          <div className="photo-status-badge">
            <span className="status-dot" aria-hidden="true" />
            <span>ONLINE &mdash; OPEN TO WORK</span>
          </div>
        </div>
      </TiltedCard>
    </div>
  );
}
