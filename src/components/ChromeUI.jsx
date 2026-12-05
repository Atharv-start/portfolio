import { useEffect, useState } from 'react';
import { NAV_ITEMS, XP_LEVELS } from '../data/portfolioData';

const LOADER_MESSAGES = [
  'BOOTING WORKSPACE...',
  'LOADING STACK INDEX...',
  'CALIBRATING ORBITS...',
  'MOUNTING SPIRAL STAGE...',
  'READY.',
];

export function LoadingScreen({ onReady }) {
  const [step, setStep] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const reduceMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduceMotion) {
      setStep(LOADER_MESSAGES.length);
      setHidden(true);
      onReady?.();
      return undefined;
    }

    let current = 0;
    const timer = setInterval(() => {
      current++;
      setStep(current);
      if (current >= LOADER_MESSAGES.length) {
        clearInterval(timer);
        setTimeout(() => {
          setHidden(true);
          onReady?.();
        }, 260);
      }
    }, 240);

    return () => clearInterval(timer);
  }, [onReady]);

  const pct = Math.min((step / LOADER_MESSAGES.length) * 100, 100);
  const text = LOADER_MESSAGES[Math.min(step, LOADER_MESSAGES.length - 1)];

  return (
    <div
      id="loading-screen"
      className={hidden ? 'hidden' : ''}
      aria-hidden="true"
    >
      <div className="loader-content">
        <div className="loader-logo">
          ATHARV<span className="accent">.EXE</span>
        </div>
        <div className="loader-bar-track">
          <div
            className="loader-bar-fill"
            id="loader-bar-fill"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="loader-text" id="loader-text">
          {text}
        </div>
      </div>
    </div>
  );
}

export function XPBar() {
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState(XP_LEVELS[0].label);
  const [sector, setSector] = useState('SEC 01/07');

  useEffect(() => {
    const updateXP = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);
      let currentLabel = XP_LEVELS[0].label;
      for (const level of XP_LEVELS) {
        if (pct >= level.threshold) currentLabel = level.label;
      }
      setLabel(currentLabel);

      const sections = document.querySelectorAll('.section');
      const scrollPos = scrollTop + window.innerHeight / 2.6;
      let activeIdx = 1;
      sections.forEach((sec, idx) => {
        if (scrollPos >= sec.offsetTop) activeIdx = idx + 1;
      });
      const total = Math.max(1, sections.length || 7);
      setSector(`SEC ${String(activeIdx).padStart(2, '0')}/${String(total).padStart(2, '0')}`);
    };

    window.addEventListener('scroll', updateXP, { passive: true });
    updateXP();
    return () => window.removeEventListener('scroll', updateXP);
  }, []);

  return (
    <div id="xp-bar-container" aria-label="Exploration progress">
      <span className="xp-sector">{sector}</span>
      <div id="xp-bar" style={{ '--xp-progress': `${progress}%` }} />
      <span className="xp-pct">{Math.round(progress)}%</span>
      <span id="xp-text">{label}</span>
    </div>
  );
}

function NavIcon({ id }) {
  switch (id) {
    case 'hero':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      );
    case 'about':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case 'skills':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case 'experience':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
    case 'projects':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      );
    case 'achievements':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="8" r="7" />
          <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      );
  }
}

export function SideNav() {
  const [activeId, setActiveId] = useState('hero');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateActive = () => {
      const sections = document.querySelectorAll('.section');
      const scrollPos = window.scrollY + window.innerHeight / 2.6;
      let current = 'hero';
      sections.forEach((sec) => {
        if (scrollPos >= sec.offsetTop) current = sec.id;
      });
      setActiveId(current);
    };

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  const jumpTo = (id) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setMobileOpen(false);
  };

  return (
    <>
      <nav
        id="side-nav"
        className={mobileOpen ? 'mobile-open' : ''}
        aria-label="Main navigation"
      >
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeId === item.id ? 'active' : ''}`}
            data-target={item.id}
            aria-label={item.label}
            onClick={() => jumpTo(item.id)}
          >
            <NavIcon id={item.id} />
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
      <button
        id="mobile-nav-toggle"
        className={mobileOpen ? 'active' : ''}
        aria-label="Toggle navigation menu"
        onClick={() => setMobileOpen((prev) => !prev)}
      />
    </>
  );
}

export function ThemeToggle({ theme, onToggle }) {
  return (
    <button
      id="theme-toggle"
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title="Toggle theme"
      onClick={onToggle}
    >
      <svg
        className="icon-sun"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="5" />
        <line x1="12" y1="1" x2="12" y2="3" />
        <line x1="12" y1="21" x2="12" y2="23" />
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        <line x1="1" y1="12" x2="3" y2="12" />
        <line x1="21" y1="12" x2="23" y2="12" />
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
      </svg>
      <svg
        className="icon-moon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}

export function Footer() {
  return (
    <footer id="footer">
      <div className="footer-inner">
        <p className="footer-text">
          <span className="footer-code" aria-hidden="true">
            &lt;/&gt;
          </span>{' '}
          Designed &amp; built by <strong>Atharv Raj Pandab</strong> &middot; 2026
        </p>
        <p className="footer-sub">
          React + Vite &middot; Scroll or use Tab to navigate sectors.
        </p>
      </div>
    </footer>
  );
}
