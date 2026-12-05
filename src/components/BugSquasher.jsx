import { useEffect, useRef, useState } from 'react';
import { TAGLINES } from '../data/portfolioData';

const COLS = 26;
const ROWS = 9;
const EMPTY = '\u00B7';
const PLAYER = '@';
const SQUASH = '\u2717';
const BUG_POOL = ['*', '%', '$', '#', '&'];
const MAX_BUGS = 7;
const WIN_KILLS = 15;
const PWR_CHARS = [
  '\u2588\u2588\u2588',
  '\u2588\u2588\u2591',
  '\u2588\u2591\u2591',
  '\u2591\u2591\u2591',
];
const DIRS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

const KEYMAP = {
  ArrowUp: [0, -1],
  w: [0, -1],
  W: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
  S: [0, 1],
  ArrowLeft: [-1, 0],
  a: [-1, 0],
  A: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
  D: [1, 0],
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rnd = (n) => Math.floor(Math.random() * n);
const cellKey = (x, y) => `${x},${y}`;

function buildGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
}

function formatGrid(g) {
  return g.map((row) => row.join(' ')).join('\n') + '\n';
}

export default function BugSquasher() {
  const gameRef = useRef(null);
  const [typedText, setTypedText] = useState('');
  const [screenText, setScreenText] = useState('');
  const [killsDisplay, setKillsDisplay] = useState(0);
  const [pwrDisplay, setPwrDisplay] = useState(PWR_CHARS[0]);
  const [msgDisplay, setMsgDisplay] = useState('[ CLICK OR PRESS ANY KEY ]');

  useEffect(() => {
    let lineIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timeoutId = null;

    const tick = () => {
      const full = TAGLINES[lineIndex];
      if (!isDeleting) {
        charIndex++;
        setTypedText(full.slice(0, charIndex));
      } else {
        charIndex--;
        setTypedText(full.slice(0, charIndex));
      }

      let delay = 55;
      if (!isDeleting && charIndex === full.length) {
        delay = 1800;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        lineIndex = (lineIndex + 1) % TAGLINES.length;
        delay = 400;
      } else if (isDeleting) {
        delay = 28;
      }

      timeoutId = setTimeout(tick, delay);
    };

    tick();
    return () => clearTimeout(timeoutId);
  }, []);

  const stateRef = useRef({
    phase: 'idle',
    player: { x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) },
    bugs: [],
    kills: 0,
    lives: 3,
    flash: {},
    bugLoop: null,
    spawnLoop: null,
    idleLoop: null,
  });

  useEffect(() => {
    const s = stateRef.current;

    const clearLoops = () => {
      if (s.idleLoop) clearInterval(s.idleLoop);
      if (s.bugLoop) clearInterval(s.bugLoop);
      if (s.spawnLoop) clearInterval(s.spawnLoop);
      s.idleLoop = null;
      s.bugLoop = null;
      s.spawnLoop = null;
    };

    const renderGame = () => {
      const g = buildGrid();
      s.bugs.forEach((bug) => {
        const k = cellKey(bug.x, bug.y);
        g[bug.y][bug.x] = s.flash[k] ? SQUASH : bug.ch;
      });
      Object.keys(s.flash).forEach((k) => {
        const [fx, fy] = k.split(',').map(Number);
        if (!s.bugs.find((b) => b.x === fx && b.y === fy) && fy < ROWS && fx < COLS) {
          g[fy][fx] = SQUASH;
        }
      });
      const pk = cellKey(s.player.x, s.player.y);
      g[s.player.y][s.player.x] = s.flash[pk] ? '!' : PLAYER;
      setScreenText(formatGrid(g));
    };

    const spawnBug = () => {
      const edges = [];
      for (let x = 0; x < COLS; x++) {
        edges.push({ x, y: 0 }, { x, y: ROWS - 1 });
      }
      for (let y = 1; y < ROWS - 1; y++) {
        edges.push({ x: 0, y }, { x: COLS - 1, y });
      }
      const free = edges.filter(
        (p) =>
          !(p.x === s.player.x && p.y === s.player.y) &&
          !s.bugs.find((b) => b.x === p.x && b.y === p.y)
      );
      if (!free.length) return;
      const pos = free[rnd(free.length)];
      s.bugs.push({ x: pos.x, y: pos.y, ch: BUG_POOL[rnd(BUG_POOL.length)] });
    };

    const gameOver = () => {
      s.phase = 'dead';
      clearLoops();
      setPwrDisplay(PWR_CHARS[3]);
      setMsgDisplay(`${s.kills} KILLS — SYSTEM FAIL — [R] RESTART`);
      renderGame();
    };

    const winGame = () => {
      s.phase = 'win';
      clearLoops();
      setMsgDisplay(`ALL ${WIN_KILLS} PROCESSES KILLED — [R] REPLAY`);
      renderGame();
    };

    const takeDamage = (hitBug) => {
      if (s.phase !== 'playing') return;
      s.lives = Math.max(0, s.lives - 1);
      s.flash[cellKey(s.player.x, s.player.y)] = 4;
      s.bugs = s.bugs.filter((b) => b !== hitBug);
      setPwrDisplay(PWR_CHARS[3 - s.lives]);
      if (s.lives <= 0) {
        gameOver();
        return;
      }
      setMsgDisplay(`BREACH! PWR:${s.lives}/3 — REGROUP!`);
    };

    const tick = () => {
      if (s.phase !== 'playing') return;
      s.bugs.forEach((bug) => {
        const dx = s.player.x - bug.x;
        const dy = s.player.y - bug.y;
        let mx = 0;
        let my = 0;
        if (Math.random() < 0.6) {
          if (Math.abs(dx) >= Math.abs(dy)) mx = dx > 0 ? 1 : -1;
          else my = dy > 0 ? 1 : -1;
        } else {
          const d = DIRS[rnd(DIRS.length)];
          mx = d.x;
          my = d.y;
        }
        const nx = clamp(bug.x + mx, 0, COLS - 1);
        const ny = clamp(bug.y + my, 0, ROWS - 1);
        const occupied = s.bugs.find((b) => b !== bug && b.x === nx && b.y === ny);
        if (!occupied) {
          bug.x = nx;
          bug.y = ny;
        }
        if (bug.x === s.player.x && bug.y === s.player.y) takeDamage(bug);
      });
      Object.keys(s.flash).forEach((k) => {
        s.flash[k]--;
        if (s.flash[k] <= 0) delete s.flash[k];
      });
      renderGame();
    };

    const startGame = () => {
      clearLoops();
      s.phase = 'playing';
      s.kills = 0;
      s.lives = 3;
      s.bugs = [];
      s.flash = {};
      s.player = { x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) };

      setKillsDisplay(0);
      setPwrDisplay(PWR_CHARS[0]);
      setMsgDisplay('WASD / ARROWS — SQUASH PROCESSES');

      for (let i = 0; i < 3; i++) spawnBug();
      s.bugLoop = setInterval(tick, 420);
      s.spawnLoop = setInterval(() => {
        if (s.phase === 'playing' && s.bugs.length < MAX_BUGS) spawnBug();
      }, 1600);

      renderGame();
      gameRef.current?.focus();
    };

    const movePlayer = (dx, dy) => {
      if (s.phase !== 'playing') return;
      const nx = clamp(s.player.x + dx, 0, COLS - 1);
      const ny = clamp(s.player.y + dy, 0, ROWS - 1);
      const bi = s.bugs.findIndex((b) => b.x === nx && b.y === ny);
      if (bi !== -1) {
        s.flash[cellKey(nx, ny)] = 2;
        s.bugs.splice(bi, 1);
        s.kills++;
        setKillsDisplay(s.kills);
        setMsgDisplay(
          s.kills % 5 === 0
            ? `PID_${rnd(9000) + 1000} TERMINATED ×${s.kills}`
            : 'WASD / ARROWS — SQUASH PROCESSES'
        );
        if (s.kills >= WIN_KILLS) {
          winGame();
          return;
        }
      }
      s.player.x = nx;
      s.player.y = ny;
      renderGame();
    };

    // Idle scene
    const idleBugs = ['@', '*', '*', '%', '$'].map((ch) => ({
      x: rnd(COLS),
      y: rnd(ROWS),
      ch,
      t: 0,
    }));

    const drawIdle = () => {
      if (s.phase !== 'idle') return;
      const g = buildGrid();
      idleBugs.forEach((b) => {
        b.t++;
        if (b.t % 4 === 0) {
          const d = DIRS[rnd(DIRS.length)];
          b.x = clamp(b.x + d.x, 0, COLS - 1);
          b.y = clamp(b.y + d.y, 0, ROWS - 1);
        }
        g[b.y][b.x] = b.ch;
      });
      const prompt = '[ CLICK TO HUNT BUGS ]';
      const px = Math.floor((COLS - prompt.length / 2 - 1) / 2);
      const py = Math.floor(ROWS / 2);
      for (let i = 0; i < prompt.length && px + Math.floor(i / 2) < COLS; i += 2) {
        const col = px + Math.floor(i / 2);
        if (col >= 0 && col < COLS) g[py][col] = prompt[i] || ' ';
      }
      setScreenText(formatGrid(g));
    };

    drawIdle();
    s.idleLoop = setInterval(drawIdle, 200);

    const onElementKey = (e) => {
      if (s.phase === 'idle') {
        startGame();
        return;
      }
      if (s.phase === 'dead' || s.phase === 'win') {
        if (e.key === 'r' || e.key === 'R' || e.key === ' ' || e.key === 'Enter') {
          startGame();
        }
        return;
      }
      const dir = KEYMAP[e.key];
      if (dir) {
        e.preventDefault();
        movePlayer(dir[0], dir[1]);
      }
    };

    const onDocumentKey = (e) => {
      if (
        s.phase === 'playing' &&
        document.activeElement !== gameRef.current &&
        KEYMAP[e.key]
      ) {
        e.preventDefault();
        movePlayer(KEYMAP[e.key][0], KEYMAP[e.key][1]);
      }
    };

    const onClick = () => {
      gameRef.current?.focus();
      if (s.phase === 'idle') startGame();
    };

    const el = gameRef.current;
    el?.addEventListener('keydown', onElementKey);
    el?.addEventListener('click', onClick);
    document.addEventListener('keydown', onDocumentKey);

    return () => {
      clearLoops();
      el?.removeEventListener('keydown', onElementKey);
      el?.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onDocumentKey);
    };
  }, []);

  return (
    <div
      className="term-game"
      id="term-game"
      ref={gameRef}
      tabIndex={0}
      role="application"
      aria-label="Bug Squasher — terminal game. Use WASD or arrow keys to move."
    >
      <div className="tg-titlebar">
        <span className="tg-dot tg-r" />
        <span className="tg-dot tg-y" />
        <span className="tg-dot tg-g" />
        <span className="tg-name">atharv@portfolio — debug.exe</span>
        <span className="tg-blinker" aria-hidden="true">
          █
        </span>
      </div>
      <div className="tg-terminal-feed" id="hero-tagline" aria-live="polite">
        <div className="tg-cmd-line">
          <span className="tg-prompt" aria-hidden="true">
            atharv@portfolio ~ %
          </span>
          <span className="tg-cmd-text">cat profile.status</span>
        </div>
        <div className="tg-output-line">
          <span className="tg-output-prefix" aria-hidden="true">
            &gt;
          </span>
          <span className="tg-typed">
            {typedText}
            <span className="cursor" aria-hidden="true" />
          </span>
        </div>
      </div>
      <pre className="tg-screen" id="tg-screen" aria-live="polite" aria-atomic="true">
        {screenText}
      </pre>
      <div className="tg-statusbar">
        <span className="tg-stat">
          KILLS:<b id="tg-kills">{killsDisplay}</b>
        </span>
        <span className="tg-msg" id="tg-msg">
          {msgDisplay}
        </span>
        <span className="tg-stat">
          PWR:<b id="tg-pwr">{pwrDisplay}</b>
        </span>
      </div>
    </div>
  );
}
